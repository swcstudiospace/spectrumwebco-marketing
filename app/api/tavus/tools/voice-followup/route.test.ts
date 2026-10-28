import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/voice-followup");
  url.searchParams.set("key", siteKey("tavus"));
  return new Request(url, { method: "POST", body: JSON.stringify(body) });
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
    const res = await POST(new Request(request.url, { method: "POST", body: "{malformed" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "consent", say: SAY.voiceConsent });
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

  it.each([true, false, "true", undefined])("authenticates before parsing consent %j", async (consent) => {
    for (const key of [undefined, "wrong"]) {
      const url = new URL("https://www.spectrumweb.co/api/tavus/tools/voice-followup");
      if (key !== undefined) url.searchParams.set("key", key);
      const request = new Request(url, { method: "POST", body: JSON.stringify({ conversation_id: "conv1", consent }) });
      const parse = vi.spyOn(request, "json");
      const res = await POST(request);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
      expect(parse).not.toHaveBeenCalled();
      expect(callTool).not.toHaveBeenCalled();
    }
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
});

describe("source voice tool configuration (no PAL execution)", () => {
  // Renders a delivery body_template the way the Tavus tool-delivery page documents it
  // ("Request body"): a string that is exactly one placeholder keeps the argument's native
  // type, a placeholder inside a longer string becomes String(value), and non-string
  // template values pass through unchanged.
  // https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery
  const EXACT_PLACEHOLDER = /^\{([A-Za-z_][A-Za-z0-9_]*)\}$/;
  function renderTemplate(template: unknown, values: Record<string, unknown>, dropMissing = false): unknown {
    if (typeof template === "string") {
      const exact = EXACT_PLACEHOLDER.exec(template);
      if (exact) return exact[1] in values ? values[exact[1]] : dropMissing ? undefined : template;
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
  // Evaluate only the factory and this tool expression, never the script's live sync entry point.
  function authoredVoiceTool(): unknown {
    const path = `${process.cwd()}/scripts/tavus-pal.mjs`;
    const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const factory = source.statements.find(
      (node): node is ts.FunctionDeclaration => ts.isFunctionDeclaration(node) && node.name?.text === "midCallTool",
    );
    let voiceTool: ts.CallExpression | undefined;
    for (const statement of source.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const declaration of statement.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name) || declaration.name.text !== "meetingTools") continue;
        if (!declaration.initializer || !ts.isArrayLiteralExpression(declaration.initializer)) continue;
        for (const element of declaration.initializer.elements) {
          if (!ts.isCallExpression(element) || !ts.isIdentifier(element.expression) || element.expression.text !== "midCallTool") continue;
          const spec = element.arguments[0];
          if (!spec || !ts.isObjectLiteralExpression(spec)) continue;
          if (spec.properties.some((property) =>
            ts.isPropertyAssignment(property) && property.name.getText(source) === "name" &&
            ts.isStringLiteral(property.initializer) && property.initializer.text === "swc_prepare_voice_followup",
          )) voiceTool = element;
        }
      }
    }
    if (!factory || !voiceTool) throw new Error("Voice tool definition missing");
    const generated: unknown = runInNewContext(
      `${factory.getText(source)}\nJSON.stringify(${voiceTool.getText(source)})`,
      { siteUrl: "https://example.test", hookKey: "fixture-key" },
      { timeout: 1000 },
    );
    if (typeof generated !== "string") throw new Error("Tool configuration was not serialized");
    return JSON.parse(generated);
  }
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
          url: "https://example.test/api/tavus/tools/voice-followup",
          body_template: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" },
        },
      },
    });
    expect(tool).not.toHaveProperty("parameters.properties.consent.default");
  });
  it("forwards native true rendered from the authored template to voice:startVoice", async () => {
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: true }));
    const res = await POST(call(renderedVoiceBody({ consent: true })));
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
