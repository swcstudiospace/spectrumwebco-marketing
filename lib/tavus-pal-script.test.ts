import { execFileSync } from "node:child_process";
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
