import { execFileSync, spawn } from "node:child_process";
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PREFERENCE_CHANNELS } from "@/convex/lib/draft";
import { dryRunArgs, offlineEnv, PROMPT_TOKEN_LIMIT, promptTokens } from "./preflight";

type MeetingTool = { name?: unknown; parameters?: { properties?: { channel?: { enum?: unknown } } } };

// A dry run is offline and takes seconds; this bound only ends a hang.
const DRY_RUN_TIMEOUT_MS = 60_000;

// The child runs under the Node that runs the tests, not whatever "node" the PATH happens to resolve to.
const dryRun = (args: string[], env: NodeJS.ProcessEnv) =>
  execFileSync(process.execPath, args, { cwd: process.cwd(), env, encoding: "utf8", timeout: DRY_RUN_TIMEOUT_MS, maxBuffer: 16 * 1024 * 1024 });

// Each test spawns one dry run, so a loaded machine cannot push a single test past its own budget.
const PROFILES: [string, boolean][] = [
  ["inbound", false],
  ["outbound", true],
];

// The dry run prints each meeting tool as pretty JSON under "--- meeting tools".
// A top-level object closes on a line that holds only "}".
const meetingToolsFrom = (output: string): MeetingTool[] => {
  const header = "--- meeting tools\n";
  const start = output.indexOf(header);
  if (start < 0) throw new Error("meeting tools section missing");
  const section = output.slice(start + header.length, output.indexOf("\n--- capabilities", start));
  const tools: MeetingTool[] = [];
  let chunk = "";
  for (const line of section.split("\n")) {
    chunk += `${line}\n`;
    if (line !== "}") continue;
    tools.push(JSON.parse(chunk) as MeetingTool);
    chunk = "";
  }
  return tools;
};

describe("tavus-pal.mjs dry-run contracts", () => {
  // The script's own chars/4 estimate is the source of truth; --skip-documents
  // keeps the dry run offline, and a keyless env keeps it from reaching Tavus.
  it.each(PROFILES)("keeps the %s dry-run prompt under the 5,000-token budget", (_label, outbound) => {
    const args = dryRunArgs(outbound);
    const output = dryRun(args, offlineEnv(process.env));
    const tokens = promptTokens(output);
    if (tokens === null) throw new Error(`budget line missing for ${args.join(" ")}`);
    expect(tokens).toBeLessThan(PROMPT_TOKEN_LIMIT);
  });

  // The removed switches are set on purpose: a script that still read them
  // would put a conferencing identity back into the PAL it builds.
  it.each(PROFILES)("omits the conferencing provider layer in the %s profile even with the old switches set", (_label, outbound) => {
    const env = offlineEnv(process.env);
    env.TAVUS_CONFERENCING = "on";
    env.TAVUS_CONFERENCING_USERNAME = "spectrumweb-ming";
    env.TAVUS_INVITE_ALLOWLIST = "hello@spectrumwebco.com.au";
    const args = dryRunArgs(outbound);
    const output = dryRun(args, env);
    const palStart = output.indexOf("--- pal (system_prompt above)\n");
    if (palStart < 0) throw new Error(`pal section missing for ${args.join(" ")}`);
    const palText = output.slice(palStart).split("\n").slice(1).join("\n");
    const pal: unknown = JSON.parse(palText.slice(0, palText.indexOf("\n--- ")));
    if (!pal || typeof pal !== "object" || !("layers" in pal) || !pal.layers || typeof pal.layers !== "object") {
      throw new Error("pal layers missing");
    }
    expect(Object.keys(pal.layers)).not.toContain("conferencing");
  });

  it("offers exactly the PREFERENCE_CHANNELS the mutation accepts", () => {
    // Read from the dry run's own meeting-tool output, the list Ming is offered.
    // The mutation and route refuse anything outside PREFERENCE_CHANNELS.
    const env = offlineEnv(process.env);
    const output = dryRun(dryRunArgs(false), env);
    const preference = meetingToolsFrom(output).find((tool) => tool.name === "swc_followup_preference");
    expect(preference?.parameters?.properties?.channel?.enum).toEqual([...PREFERENCE_CHANNELS]);
  });
});


type StubRequest = { method: string; url: string; body: string };

// Local stub standing in for Tavus + the /ming/kb manifest (via
// TAVUS_API_BASE/SITE_URL). No live provider call leaves the loopback.
async function startStub(
  handle: (req: StubRequest & { json: () => unknown }) => { status: number; json?: unknown },
): Promise<{ url: string; requests: StubRequest[]; close: () => Promise<void> }> {
  const requests: StubRequest[] = [];
  const server: Server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      const body = Buffer.concat(chunks).toString("utf8");
      const entry: StubRequest = { method: req.method ?? "GET", url: req.url ?? "/", body };
      requests.push(entry);
      let parsed: unknown = null;
      try {
        parsed = body ? JSON.parse(body) : null;
      } catch {
        parsed = null;
      }
      const { status, json } = handle({ ...entry, json: () => parsed });
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(json ?? {}));
    });
  });
  const ready = Promise.withResolvers<void>();
  server.listen(0, "127.0.0.1", () => ready.resolve());
  await ready.promise;
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("stub server did not bind");
  return {
    url: `http://127.0.0.1:${address.port}`,
    requests,
    close: () => {
      const done = Promise.withResolvers<void>();
      server.close(() => done.resolve());
      return done.promise;
    },
  };
}

// Async spawn (never sync): the loopback stub server must answer the child
// while it runs, so a blocking spawn would deadlock until the API timeout.
function runScript(args: string[], extraEnv: NodeJS.ProcessEnv): Promise<{ status: number; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["scripts/tavus-pal.mjs", ...args], {
      cwd: process.cwd(),
      env: { ...extraEnv, PATH: process.env.PATH },
    });
    let stdout = "";
    let stderr = "";
    // Bound only: the await below is the child's close event, not the clock.
    const timer = setTimeout(() => child.kill(), DRY_RUN_TIMEOUT_MS);
    child.stdout.on("data", (chunk) => (stdout += chunk.toString()));
    child.stderr.on("data", (chunk) => (stderr += chunk.toString()));
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (status) => {
      clearTimeout(timer);
      resolve({ status: status ?? -1, stdout, stderr });
    });
  });
}

describe("tavus-pal.mjs CR-01 / WR-01 / WR-06 stub runs", () => {
  it("fails loudly (non-zero, no Updated) when presentation upserts fail (CR-01)", { timeout: 120_000 }, async () => {
    let docLists = 0;
    const stub = await startStub((req) => {
      const url = new URL(req.url, "http://stub");
      const path = url.pathname;
      if (path === "/ming/kb") return { status: 200, json: { documents: [{ slug: "00-ming-brief", url: "http://stub/ming/kb/00-ming-brief.md" }] } };
      if (req.method === "GET" && path === "/v2/pals/p1") return { status: 200, json: { pal_id: "p1", pal_name: "p", layers: {}, objectives_id: "o-old", guardrail_ids: [] } };
      if (req.method === "GET" && path === "/v2/guardrails") return { status: 200, json: [] };
      if (req.method === "POST" && path === "/v2/objectives") return { status: 200, json: { objectives_id: "o-new" } };
      if (req.method === "GET" && path === "/v2/pronunciation-dictionaries") return { status: 200, json: [] };
      if (req.method === "POST" && path === "/v2/pronunciation-dictionaries") return { status: 200, json: { pronunciation_dictionary_id: "d1" } };
      if (req.method === "GET" && path === "/v2/documents") {
        docLists += 1;
        // First list (upsertDocuments) succeeds; the presentations list fails transiently.
        return docLists === 1 ? { status: 200, json: [] } : { status: 500, json: { error: "boom" } };
      }
      if (req.method === "POST" && path === "/v2/documents") return { status: 200, json: { document_id: "doc-1" } };
      return { status: 200, json: {} };
    });
    try {
      const result = await runScript(["--apply"], {
        NODE_ENV: "test",
        TAVUS_API_BASE: stub.url,
        SITE_URL: stub.url,
        TAVUS_API_KEY: "test",
        TAVUS_PAL_ID: "p1",
        SITE_SERVER_SECRET: "test",
      });
      expect(result.status).not.toBe(0);
      expect(result.stdout + result.stderr).not.toContain("Updated Ming");
    } finally {
      await stub.close();
    }
  });

  it("PATCH-removes a live layers.mcp only under --apply when connectors are unset (WR-01)", { timeout: 120_000 }, async () => {
    const stub = await startStub((req) => {
      const url = new URL(req.url, "http://stub");
      const path = url.pathname;
      if (req.method === "GET" && path === "/v2/pals/p1")
        return { status: 200, json: { pal_id: "p1", pal_name: "p", layers: { mcp: { connectors: ["cb-1"], connector_tools: { "cb-1": ["save_issue"] } } }, objectives_id: "o-old", guardrail_ids: [] } };
      if (req.method === "GET" && path === "/v2/guardrails") return { status: 200, json: [] };
      if (req.method === "POST" && path === "/v2/objectives") return { status: 200, json: { objectives_id: "o-new" } };
      if (req.method === "GET" && path === "/v2/pronunciation-dictionaries") return { status: 200, json: [] };
      if (req.method === "POST" && path === "/v2/pronunciation-dictionaries") return { status: 200, json: { pronunciation_dictionary_id: "d1" } };
      if (req.method === "GET" && path === "/v2/documents") return { status: 200, json: [] };
      if (req.method === "DELETE" && path.startsWith("/v2/pals/p1/skills/")) return { status: 404, json: {} };
      if (req.method === "GET" && path === "/v2/tools") return { status: 200, json: [] };
      if (req.method === "POST" && path === "/v2/tools") return { status: 200, json: { tool_id: "t-1" } };
      return { status: 200, json: {} };
    });
    try {
      // TAVUS_CONNECTORS deliberately unset: config names no layers.mcp.
      const result = await runScript(["--apply", "--skip-documents"], {
        NODE_ENV: "test",
        TAVUS_API_BASE: stub.url,
        SITE_URL: stub.url,
        TAVUS_API_KEY: "test",
        TAVUS_PAL_ID: "p1",
        SITE_SERVER_SECRET: "test",
      });
      expect(result.status).toBe(0);
      const removals = stub.requests.filter((r) => r.method === "PATCH" && r.body.includes("/layers/mcp"));
      expect(removals.length).toBe(1);
      expect(removals[0]?.body).toContain('"remove"');
    } finally {
      await stub.close();
    }
  });

  it("paginates past a full first guardrail page instead of truncating (WR-06)", { timeout: 120_000 }, async () => {
    const stub = await startStub((req) => {
      const url = new URL(req.url, "http://stub");
      const path = url.pathname;
      if (req.method === "GET" && path === "/v2/pals/p1") return { status: 200, json: { pal_id: "p1", pal_name: "p", layers: {}, objectives_id: "o-old", guardrail_ids: [] } };
      if (req.method === "GET" && path === "/v2/guardrails") {
        const offset = Number(url.searchParams.get("offset") ?? "0");
        if (offset === 0) {
          return {
            status: 200,
            json: Array.from({ length: 50 }, (_v, i) => ({ uuid: `sg-${i}`, guardrail_name: `stub-${i}` })),
          };
        }
        return { status: 200, json: [{ uuid: "sg-50", guardrail_name: "stub-50" }] };
      }
      if (req.method === "POST" && path === "/v2/guardrails") return { status: 200, json: { uuid: "g-new" } };
      if (req.method === "POST" && path === "/v2/objectives") return { status: 200, json: { objectives_id: "o-new" } };
      if (req.method === "GET" && path === "/v2/pronunciation-dictionaries") return { status: 200, json: [] };
      if (req.method === "POST" && path === "/v2/pronunciation-dictionaries") return { status: 200, json: { pronunciation_dictionary_id: "d1" } };
      if (req.method === "GET" && path === "/v2/documents") return { status: 200, json: [] };
      if (req.method === "DELETE" && path.startsWith("/v2/pals/p1/skills/")) return { status: 404, json: {} };
      if (req.method === "GET" && path === "/v2/tools") return { status: 200, json: [] };
      if (req.method === "POST" && path === "/v2/tools") return { status: 200, json: { tool_id: "t-1" } };
      return { status: 200, json: {} };
    });
    try {
      const result = await runScript(["--apply", "--skip-documents"], {
        NODE_ENV: "test",
        TAVUS_API_BASE: stub.url,
        SITE_URL: stub.url,
        TAVUS_API_KEY: "test",
        TAVUS_PAL_ID: "p1",
        SITE_SERVER_SECRET: "test",
      });
      expect(result.status).toBe(0);
      const guardrailGets = stub.requests.filter((r) => r.method === "GET" && r.url.includes("/v2/guardrails"));
      expect(guardrailGets.some((r) => r.url.includes("offset=50"))).toBe(true);
    } finally {
      await stub.close();
    }
  });

  it("keeps presentation failures loud in source: no swallow branch remains (CR-01)", () => {
    const source = readFileSync(resolve(process.cwd(), "scripts/tavus-pal.mjs"), "utf8");
    expect(source).not.toContain("Presentation documents skipped");
    expect(source).toContain("Chapter deck ${name} was not provisioned");
  });
});
