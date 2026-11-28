import { execFileSync } from "node:child_process";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY, TAVUS_BILLING, TAVUS_RATE_LIMITED } from "@/convex/lib/draft";
import { must } from "@/lib/must";
import { dryRunArgs, offlineEnv } from "@/lib/preflight";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/voice-followup");
  return new Request(url, { method: "POST", headers: { "x-site-key": siteKey("tavus") }, body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/tavus/tools/voice-followup", () => {
  it("does not return the room URL", async () => {
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: true, url: "https://tavus.daily.co/secret-room" }));
    const res = await POST(call({ conversation_id: "conv1", consent: true }));
    const body = await res.json();
    expect(body).toEqual({ ok: true, say: SAY.voiceReady });
    expect(body.url).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain("http");
    expect(callTool).toHaveBeenCalledWith("action", "voice:startVoice", { secret: "route-test-secret", id: "meet1", consent: true }, { timeoutMs: 35000 });
  });

  it("says the room is on its way when voice:startVoice outlives the deadline", async () => {
    const { ConvexTimeout } = await vi.importActual<typeof import("@/lib/convex/server")>("@/lib/convex/server");
    callTool.mockImplementation(async (kind) => {
      if (kind === "query") return { id: "meet1" };
      throw new ConvexTimeout();
    });
    const res = await POST(call({ conversation_id: "conv1", consent: true }));
    expect(await res.json()).toEqual({ ok: true, pending: true, say: SAY.voicePending });
  });

  it("still reports a failure that is not a deadline", async () => {
    callTool.mockImplementation(async (kind) => {
      if (kind === "query") return { id: "meet1" };
      throw new Error("tavus_500");
    });
    const res = await POST(call({ conversation_id: "conv1", consent: true }));
    expect(await res.json()).toEqual({ ok: false, reason: "voice", say: SAY.voiceFailed });
  });

  it("says the card is missing when no meeting matches the conversation", async () => {
    callTool.mockResolvedValue(null);
    const res = await POST(call({ conversation_id: "unknown", consent: true }));
    expect(await res.json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).toHaveBeenCalledTimes(1);
  });

  it("says the link is already on the card without repeating the URL", async () => {
    callTool.mockImplementation(async (kind) =>
      kind === "query" ? { id: "meet1" } : { ok: true, url: "https://tavus.daily.co/secret-room", duplicate: true },
    );
    const res = await POST(call({ conversation_id: "conv1", consent: true }));
    const body = await res.json();
    expect(body).toEqual({ ok: true, duplicate: true, say: SAY.voiceDuplicate });
    expect(JSON.stringify(body)).not.toContain("http");
  });

  it("says the room is on its way when another request already claimed it", async () => {
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: true, pending: true }));
    const res = await POST(call({ conversation_id: "conv1", consent: true }));
    expect(await res.json()).toEqual({ ok: true, pending: true, say: SAY.voicePending });
  });

  it.each([
    ["absent", undefined],
    ["false", false],
    ["null", null],
    ["string true", "true"],
    ["string false", "false"],
    ["yes", "yes"],
    ["one", 1],
    ["zero", 0],
    ["empty string", ""],
    ["object", {}],
    ["array", [true]],
    ["unresolved placeholder", "{consent}"],
  ])("refuses %s consent before resolving even an existing room", async (_label, consent) => {
    callTool.mockImplementation(async (kind) =>
      kind === "query"
        ? { id: "meet1", email: "private@example.test", phone: "+61400000000" }
        : { ok: true, duplicate: true, url: "https://tavus.daily.co/private-room" },
    );
    const res = await POST(call({ conversation_id: "conv1", consent }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "consent", say: SAY.voiceConsent });
    expect(callTool).not.toHaveBeenCalled();
  });

  it.each([
    null,
    [],
    { arguments: "{malformed" },
    { arguments: "null" },
    { arguments: "[true]" },
  ])("refuses an unusable body without backend work: %j", async (body) => {
    const res = await POST(call(body));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "consent", say: SAY.voiceConsent });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("refuses malformed request JSON without backend work", async () => {
    const request = call(null);
    const res = await POST(new Request(request, { method: "POST", body: "{malformed" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "consent", say: SAY.voiceConsent });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("acknowledges a failed body read as unconsented without lookup or voice action", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull() { throw new Error("transport failed"); },
    }, { highWaterMark: 0 });
    const res = await POST(new Request(call(null), {
      method: "POST", body, duplex: "half",
    } as RequestInit));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: false, reason: "consent" });
    expect(callTool).not.toHaveBeenCalled();
  });

  it.each([
    { conversation_id: "conv1", consent: true },
    { conversationId: "conv1", consent: true },
    { conversation_id: "conv1", arguments: { consent: true } },
    { arguments: { conversation_id: "conv1", consent: true } },
    { arguments: JSON.stringify({ conversation_id: "conv1", consent: true }) },
    { args: { conversation_id: "conv1", consent: true } },
    { args: JSON.stringify({ conversation_id: "conv1", consent: true }) },
    { conversation_id: "old", consent: false, arguments: { conversation_id: "conv1", consent: true } },
  ])("forwards native true from the supported body %j", async (body) => {
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: true }));
    const res = await POST(call(body));
    expect(await res.json()).toEqual({ ok: true, say: SAY.voiceReady });
    expect(callTool.mock.calls).toEqual([
      ["query", "draft:meetingForVoice", { secret: "route-test-secret", conversationId: "conv1" }],
      ["action", "voice:startVoice", { secret: "route-test-secret", id: "meet1", consent: true }, { timeoutMs: 35000 }],
    ]);
  });

  it.each([
    { arguments: { consent: false } },
    { arguments: JSON.stringify({ consent: false }) },
    { args: { consent: false } },
    { args: JSON.stringify({ consent: false }) },
    { arguments: { consent: "{consent}" } },
  ])("honours nested refusal over top-level true: %j", async (envelope) => {
    const res = await POST(call({ conversation_id: "conv1", consent: true, ...envelope }));
    expect(await res.json()).toEqual({ ok: false, reason: "consent", say: SAY.voiceConsent });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("maps an independent action consent refusal without exposing sensitive fields", async () => {
    callTool.mockImplementation(async (kind) =>
      kind === "query"
        ? { id: "meet1" }
        : { ok: false, reason: "consent", url: "https://tavus.daily.co/private-room", email: "private@example.test", phone: "+61400000000" },
    );
    const res = await POST(call({ conversation_id: "conv1", consent: true }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "consent", say: SAY.voiceConsent });
  });

  it("retains the missing-conversation response for consented requests", async () => {
    const res = await POST(call({ consent: true }));
    expect(await res.json()).toEqual({ ok: false, reason: "missing", say: SAY.missing });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("retains the missing-meeting action response", async () => {
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: false, reason: "missing" }));
    expect(await (await POST(call({ conversation_id: "conv1", consent: true }))).json()).toEqual({
      ok: false, reason: "missing", say: SAY.missing,
    });
  });

  it("retains the spoken provider-failure response without leaking its error", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      callTool.mockImplementation(async (kind) => {
        if (kind === "query") return { id: "meet1" };
        throw new Error("provider failure https://private.example.test");
      });
      const res = await POST(call({ conversation_id: "conv1", consent: true }));
      expect(await res.json()).toEqual({ ok: false, reason: "voice", say: SAY.voiceFailed });
    } finally {
      log.mockRestore();
    }
  });

  it("speaks the expired message only for the expired reason", async () => {
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: false, reason: "expired" }));
    const res = await POST(call({ conversation_id: "conv1", consent: true }));
    expect(await res.json()).toEqual({ ok: false, reason: "expired", say: SAY.voiceExpired });
  });

  it("speaks the retry message when the action is rate-limited", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      callTool.mockImplementation(async (kind) => {
        if (kind === "query") return { id: "meet1" };
        throw new Error(TAVUS_RATE_LIMITED);
      });
      const res = await POST(call({ conversation_id: "conv1", consent: true }));
      expect(await res.json()).toEqual({ ok: false, reason: "voice", say: SAY.voiceRateLimited });
    } finally {
      log.mockRestore();
    }
  });

  it("keeps the generic failure message when the action reports billing", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      callTool.mockImplementation(async (kind) => {
        if (kind === "query") return { id: "meet1" };
        throw new Error(TAVUS_BILLING);
      });
      const res = await POST(call({ conversation_id: "conv1", consent: true }));
      expect(await res.json()).toEqual({ ok: false, reason: "voice", say: SAY.voiceFailed });
    } finally {
      log.mockRestore();
    }
  });
});

describe("authored voice tool configuration (no PAL execution)", () => {
  // Renders a delivery body_template the way the Tavus tool-delivery page documents it
  // ("Request body"): a string that is exactly one placeholder keeps the argument's native
  // type, a placeholder inside a longer string becomes String(value), and non-string
  // template values pass through unchanged.
  // https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery
  const EXACT_PLACEHOLDER = /^\{([A-Za-z_][A-Za-z0-9_]*)\}$/;
  function renderTemplate(template: unknown, values: Record<string, unknown>, dropMissing = false): unknown {
    if (typeof template === "string") {
      const exact = EXACT_PLACEHOLDER.exec(template);
      if (exact) {
        const key = must(exact[1], "placeholder name");
        return key in values ? values[key] : dropMissing ? undefined : template;
      }
      return template.replace(
        /\{([A-Za-z_][A-Za-z0-9_]*)\}/g,
        (all: string, key: string) => (key in values ? String(values[key]) : all),
      );
    }
    if (template && typeof template === "object" && !Array.isArray(template)) {
      return Object.fromEntries(
        Object.entries(template)
          .map(([key, value]) => [key, renderTemplate(value, values, dropMissing)] as [string, unknown])
          .filter(([, value]) => value !== undefined),
      );
    }
    return template;
  }
  // The authored tool is the one the dry run prints under "--- meeting tools": the script's own contract. The
  // script is not imported, because its module body runs the live sync entry point. One child serves every test.
  let authored: unknown;
  function authoredVoiceTool(): unknown {
    if (authored !== undefined) return authored;
    const output = execFileSync(process.execPath, dryRunArgs(false), {
      cwd: process.cwd(),
      env: offlineEnv(process.env),
      encoding: "utf8",
      timeout: 120_000,
      maxBuffer: 16 * 1024 * 1024,
    });
    const header = "--- meeting tools\n";
    const start = output.indexOf(header);
    if (start < 0) throw new Error("meeting tools section missing");
    const section = output.slice(start + header.length, output.indexOf("\n--- capabilities", start));
    // A top-level tool object closes on a line that holds only "}".
    let chunk = "";
    for (const line of section.split("\n")) {
      chunk += `${line}\n`;
      if (line !== "}") continue;
      const tool = JSON.parse(chunk) as { name?: unknown };
      chunk = "";
      if (tool.name === "swc_prepare_voice_followup") {
        authored = tool;
        return tool;
      }
    }
    throw new Error("Voice tool definition missing");
  }
  // The dry run is one slow child process shared by every test. Warm it here, under an explicit budget, so the first
  // test that needs the tool is not charged for the spawn.
  beforeAll(() => {
    authoredVoiceTool();
  }, 120_000);
  function renderedVoiceBody(options: { consent?: unknown; includeConsent?: boolean; dropMissing?: boolean }): unknown {
    const { consent, includeConsent = true, dropMissing = false } = options;
    const tool = authoredVoiceTool() as { delivery: { api: { body_template: unknown } } };
    const values: Record<string, unknown> = { tavus_conversation_id: "conv1" };
    if (includeConsent) values.consent = consent;
    return renderTemplate(tool.delivery.api.body_template, values, dropMissing);
  }
  it("constructs a required boolean attestation with a sole typed placeholder and no default", () => {
    const tool: unknown = authoredVoiceTool();
    expect(tool).toMatchObject({
      name: "swc_prepare_voice_followup",
      parameters: {
        type: "object",
        properties: { consent: { type: "boolean", description: expect.any(String) } },
        required: ["consent"],
      },
      delivery: {
        api: {
          url: expect.stringMatching(/\/api\/tavus\/tools\/voice-followup$/),
          body_template: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" },
        },
      },
    });
    expect(tool).not.toHaveProperty("parameters.properties.consent.default");
  });
  it("forwards native true rendered from the authored template to voice:startVoice", async () => {
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: true }));
    const rendered = renderedVoiceBody({ consent: true });
    expect(rendered, "the authored template renders consent as a native boolean").toMatchObject({ consent: true });
    const res = await POST(call(rendered));
    expect(await res.json()).toEqual({ ok: true, say: SAY.voiceReady });
    expect(callTool.mock.calls).toEqual([
      ["query", "draft:meetingForVoice", { secret: "route-test-secret", conversationId: "conv1" }],
      ["action", "voice:startVoice", { secret: "route-test-secret", id: "meet1", consent: true }, { timeoutMs: 35000 }],
    ]);
  });
  it.each([
    ["string true", "true", true, false],
    ["false", false, true, false],
    ["yes", "yes", true, false],
    ["missing with the placeholder left verbatim", undefined, false, false],
    ["missing with the key dropped", undefined, false, true],
  ])("refuses rendered %s consent before any backend work", async (_label, consent, includeConsent, dropMissing) => {
    callTool.mockImplementation(async (kind) =>
      kind === "query"
        ? { id: "meet1", email: "private@example.test", phone: "+61400000000" }
        : { ok: true, duplicate: true, url: "https://tavus.daily.co/private-room" },
    );
    const res = await POST(call(renderedVoiceBody({ consent, includeConsent, dropMissing })));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "consent", say: SAY.voiceConsent });
    expect(callTool).not.toHaveBeenCalled();
  });
});
