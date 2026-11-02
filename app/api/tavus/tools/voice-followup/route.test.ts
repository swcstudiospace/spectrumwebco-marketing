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

  it("acknowledges a failed body read as unconsented without lookup or voice action", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull() { throw new Error("transport failed"); },
    }, { highWaterMark: 0 });
    const res = await POST(new Request(call(null).url, {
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
});
