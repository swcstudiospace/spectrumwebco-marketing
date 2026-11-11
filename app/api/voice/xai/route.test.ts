import { convexTest } from "convex-test";
import { makeFunctionReference } from "convex/server";
import schema from "@/convex/schema";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as OutboundCall from "@/lib/outbound-call";
import { must } from "@/lib/must";

const afterMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("next/server", () => ({ after: afterMock }));
vi.mock("@/lib/xai-auth", async (importOriginal) => ({
  ...(await importOriginal()),
  resolveVoiceBearer: vi.fn(),
}));
vi.mock("@/lib/outbound-call", async (importOriginal) => {
  const actual = await importOriginal<typeof OutboundCall>();
  return { ...actual, runPhoneSession: vi.fn() };
});

import { convexCall } from "@/lib/convex/server";
import { runPhoneSession } from "@/lib/outbound-call";
import { resolveVoiceBearer } from "@/lib/xai-auth";
import { POST } from "./route";

const call = vi.mocked(convexCall);
const run = vi.mocked(runPhoneSession);
const bearer = vi.mocked(resolveVoiceBearer);
const LIMIT = 64 * 1024;
const KEY = Buffer.from("spectrum-web-co-xai-sip-test-key");
const SECRET = `whsec_${KEY.toString("base64")}`;

function request(body: unknown, secret = KEY) {
  return rawRequest(JSON.stringify(body), secret);
}

function rawRequest(raw: string, secret = KEY, body: BodyInit = raw, extraHeaders: HeadersInit = { "content-type": "application/json" }) {
  const id = "msg_xai_1";
  const ts = String(Math.floor(Date.now() / 1000));
  const signature = `v1,${createHmac("sha256", secret).update(`${id}.${ts}.${raw}`).digest("base64")}`;
  return new Request("https://www.spectrumweb.co/api/voice/xai", {
    method: "POST",
    headers: { "webhook-id": id, "webhook-timestamp": ts, "webhook-signature": signature, ...Object.fromEntries(new Headers(extraHeaders)) },
    body,
    ...(body instanceof ReadableStream ? { duplex: "half" } : {}),
  });
}

const PAYLOAD = { type: "realtime.call.incoming", data: { call_id: "call-1", sip_headers: [{ name: "X-Meeting-Id", value: "k1" }] } };

async function realAttempt() {
  const t = convexTest(schema, {
    "./_generated/api.js": async () => ({}),
    "./voice.ts": () => import("@/convex/voice"),
  });
  const meetingId = await t.run(async (ctx) => {
    const id = await ctx.db.insert("meetings", {
      name: "Ada", email: "ada@example.test", topic: "intake", phone: "0412345678", smsOptIn: true,
      mode: "scheduled", startsAt: Date.now(), endsAt: Date.now() + 1_800_000,
      timezone: "Australia/Sydney", siteUrl: "https://www.spectrumweb.co", status: "scheduled",
      attempts: 0, lastError: "", createdAt: Date.now(),
    });
    await ctx.db.insert("smsConsents", { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["invite", "plan"], stopped: false, updatedAt: Date.now() });
    return id;
  });
  const mutate = (name: string, args: Record<string, unknown>) =>
    t.mutation(makeFunctionReference<"mutation", Record<string, unknown>, unknown>(name), { secret: "test-secret", meetingId, ...args });
  const finishes: unknown[] = [];
  call.mockImplementation(async <T>(kind: "query" | "mutation" | "action", name: string, args: Record<string, unknown>) => {
    if (kind !== "mutation") throw new Error("unexpected RPC kind");
    const result = await t.mutation(makeFunctionReference<"mutation", Record<string, unknown>, unknown>(name), args);
    if (name === "voice:finishOutbound") finishes.push(result);
    return result as T;
  });
  const claim = async () => {
    const result = await mutate("voice:claimOutbound", {});
    expect(result).toMatchObject({ ok: true, claimId: expect.any(String) });
    if (!result || typeof result !== "object" || !("claimId" in result) || typeof result.claimId !== "string") throw new Error("missing real claim");
    return result.claimId;
  };
  const anotherAttempt = async () => {
    const otherId = await t.run((ctx) => ctx.db.insert("meetings", {
      name: "Grace", email: "grace@example.test", topic: "intake", phone: "0412345678", smsOptIn: true,
      mode: "scheduled", startsAt: Date.now(), endsAt: Date.now() + 1_800_000,
      timezone: "Australia/Sydney", siteUrl: "https://www.spectrumweb.co", status: "scheduled",
      attempts: 0, lastError: "", createdAt: Date.now(),
    }));
    const result = await t.mutation(makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; claimId?: string }>("voice:claimOutbound"), {
      secret: "test-secret", meetingId: otherId,
    });
    if (!result.ok || !result.claimId) throw new Error("missing second claim");
    return { meetingId: otherId, claimId: result.claimId };
  };
  const claimId = await claim();
  const payload = (callId: string, claim?: string) => ({
    type: "realtime.call.incoming",
    data: { call_id: callId, sip_headers: [
      { name: "X-Meeting-Id", value: meetingId },
      ...(claim === undefined ? [] : [{ name: "X-Outbound-Claim-Id", value: claim }]),
    ] },
  });
  const snapshot = () => t.run(async (ctx) => ({
    rows: await ctx.db.query("outboundCalls").withIndex("by_meeting", (q) => q.eq("meetingId", meetingId)).collect(),
    meeting: await ctx.db.get(meetingId),
    scheduler: await ctx.db.system.query("_scheduled_functions").collect(),
  }));
  return { meetingId, claimId, claim, mutate, payload, snapshot, finishes, anotherAttempt };
}

function chunked(raw: string, boundaries: number[]) {
  const bytes = new TextEncoder().encode(raw);
  const ends = [...boundaries, bytes.byteLength];
  let offset = 0;
  const cancel = vi.fn();
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const end = ends.shift();
      if (end === undefined) return controller.close();
      controller.enqueue(bytes.subarray(offset, end));
      offset = end;
    },
    cancel,
  }, { highWaterMark: 0 });
  return { body, cancel };
}

function paddedPayload(bytes: number) {
  const empty = JSON.stringify({ ...PAYLOAD, padding: "" });
  return JSON.stringify({ ...PAYLOAD, padding: "x".repeat(bytes - Buffer.byteLength(empty)) });
}

describe("xAI SIP webhook", () => {
  beforeEach(() => {
    vi.stubEnv("XAI_SIP_WEBHOOK_SECRET", SECRET);
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
    vi.stubEnv("XAI_API_KEY", "");
    vi.stubEnv("XAI_OAUTH_REFRESH_TOKEN", "");
    vi.stubEnv("XAI_SUPER_HEAVY", "");
    vi.stubEnv("XAI_HEAVY_PROVIDER", "");
    vi.stubEnv("XAI_VOICE_PROVIDER", "grok-super-heavy");
    afterMock.mockReset();
    afterMock.mockImplementation((fn: () => unknown) => fn());
    call.mockReset();
    bearer.mockReset();
    run.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("rejects a bad signature and does not join a call that was not dialed", async () => {
    expect((await POST(request(PAYLOAD, Buffer.from("other-key")))).status).toBe(401);
    expect(call).not.toHaveBeenCalled();
    call.mockResolvedValueOnce({ ok: false, reason: "missing" });
    const ignored = await POST(request(PAYLOAD));
    expect(ignored.status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "voice:bindPhoneCall", expect.objectContaining({ meetingId: "k1", xaiCallId: "call-1" }));
  });

  it("finishes a bound call as failed when the voice bearer is unavailable", async () => {
    vi.mocked(resolveVoiceBearer).mockResolvedValueOnce(null);
    call.mockResolvedValueOnce({ ok: true, claimId: "bound-claim", duplicate: false, name: "Sam", topic: "intake" });
    call.mockResolvedValueOnce(undefined);
    expect((await POST(request(PAYLOAD))).status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "voice:finishOutbound", { secret: "test-secret", meetingId: "k1", claimId: "bound-claim", xaiCallId: "call-1", status: "failed" });
  });

  it.each([undefined, "application/json", "text/plain", "application/x-www-form-urlencoded"])(
    "AC-1: accepts exactly 64KiB of signed JSON regardless of content-type %s",
    async (contentType) => {
      const raw = paddedPayload(LIMIT);
      const headers: HeadersInit = contentType ? { "content-type": contentType } : {};
      const stream = chunked(raw, [LIMIT - 1]);
      call.mockResolvedValueOnce({ ok: false, reason: "missing" });
      const res = await POST(rawRequest(raw, KEY, stream.body, headers));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
      expect(call).toHaveBeenCalledTimes(1);
      expect(call).toHaveBeenCalledWith("mutation", "voice:bindPhoneCall", {
        secret: "test-secret", meetingId: "k1", xaiCallId: "call-1",
      });
      expect(bearer).not.toHaveBeenCalled();
      expect(run).not.toHaveBeenCalled();
    },
  );

  it.each([undefined, "1", "invalid"])(
    "AC-2: rejects an actual 64KiB+1 stream with length header %s before binding or starting a session",
    async (contentLength) => {
      const headers: HeadersInit = contentLength ? { "content-length": contentLength } : {};
      const raw = paddedPayload(LIMIT + 1);
      const stream = chunked(raw, [LIMIT - 1]);
      const res = await POST(rawRequest(raw, KEY, stream.body, headers));
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ ok: false, reason: "too_large" });
      expect(stream.cancel).toHaveBeenCalledOnce();
      expect(call).not.toHaveBeenCalled();
      expect(bearer).not.toHaveBeenCalled();
      expect(run).not.toHaveBeenCalled();
    },
  );

  it("AC-2: bounds unsigned requests before signature verification and counts UTF-8 bytes", async () => {
    const raw = JSON.stringify({ ...PAYLOAD, padding: "é".repeat(LIMIT / 2) });
    const res = await POST(new Request("https://www.spectrumweb.co/api/voice/xai", { method: "POST", body: raw }));
    expect(res.status).toBe(413);
    expect(call).not.toHaveBeenCalled();
    expect(bearer).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
  });

  it("AC-2: refuses an excessive declared size without acquiring the stream", async () => {
    const pull = vi.fn(() => { throw new Error("body must remain unread"); });
    const body = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    const res = await POST(rawRequest(JSON.stringify(PAYLOAD), KEY, body, { "content-length": String(LIMIT + 1) }));
    expect(res.status).toBe(413);
    expect(pull).not.toHaveBeenCalled();
    expect(call).not.toHaveBeenCalled();
    expect(bearer).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
  });

  it("AC-1: verifies original whitespace, newlines and escapes across split UTF-8 chunks", async () => {
    const raw = '{\n "type": "realtime.call.incoming", "data": { "call_id": "call-雪", "sip_headers": [{ "name": "X-Meeting-Id", "value": "k\\u0031" }] }\n}\n';
    const split = Buffer.byteLength(raw.slice(0, raw.indexOf("雪"))) + 1;
    const stream = chunked(raw, [split, split + 1]);
    call.mockResolvedValueOnce({ ok: false, reason: "missing" });
    const res = await POST(rawRequest(raw, KEY, stream.body));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledWith("mutation", "voice:bindPhoneCall", {
      secret: "test-secret", meetingId: "k1", xaiCallId: "call-雪",
    });
    expect(stream.cancel).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
  });

  it.each(["{", "null", "[]", '{"type":"unrelated"}', `\uFEFF${JSON.stringify(PAYLOAD)}`])(
    "AC-1: ACKs signed malformed or irrelevant JSON without binding: %s",
    async (raw) => {
      const res = await POST(rawRequest(raw));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
      expect(call).not.toHaveBeenCalled();
      expect(bearer).not.toHaveBeenCalled();
      expect(run).not.toHaveBeenCalled();
    },
  );

  it.each([
    [`\uFEFF${JSON.stringify(PAYLOAD)}`, JSON.stringify(PAYLOAD)],
    [`${JSON.stringify(PAYLOAD)}\n`, JSON.stringify(PAYLOAD)],
    [JSON.stringify(PAYLOAD), JSON.stringify(PAYLOAD, null, 2)],
  ])("AC-1: rejects signature text normalization without binding", async (signed, actual) => {
    const res = await POST(rawRequest(signed, KEY, actual));
    expect(res.status).toBe(401);
    expect(call).not.toHaveBeenCalled();
    expect(bearer).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
  });

  it.each([
    null, undefined, {}, { ok: false, reason: "stale" }, { ok: false, reason: "ambiguous" },
    { ok: true, claimId: "claim-1", duplicate: true },
    { ok: true, name: "Ada", topic: "intake" },
    { ok: true, claimId: "", duplicate: false, name: "Ada", topic: "intake" },
    { ok: true, claimId: " ", duplicate: false, name: "Ada", topic: "intake" },
    { ok: true, claimId: "claim-1", duplicate: false },
  ])("CB11 ACKs rejected/duplicate/malformed binding without bearer, session, after or cleanup: %j", async (result) => {
    call.mockResolvedValueOnce(result);
    const res = await POST(request(PAYLOAD));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(call).toHaveBeenCalledTimes(1);
    expect(bearer).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(afterMock).not.toHaveBeenCalled();
  });

  it("CB11 ACKs a thrown bind without bearer/session/cleanup", async () => {
    call.mockRejectedValueOnce(new Error("store unavailable"));
    expect((await POST(request(PAYLOAD))).status).toBe(200);
    expect(call).toHaveBeenCalledTimes(1);
    expect(bearer).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(afterMock).not.toHaveBeenCalled();
  });

  it.each(["", " ", "different"])("CB11 rejects signed claim mismatch or invalid metadata without session: %s", async (claimId) => {
    const payload = { ...PAYLOAD, data: { ...PAYLOAD.data, sip_headers: [...PAYLOAD.data.sip_headers, { name: "X-Outbound-Claim-Id", value: claimId }] } };
    call.mockResolvedValueOnce({ ok: true, claimId: "resolved-other", duplicate: false, name: "Ada", topic: "intake" });
    expect((await POST(request(payload))).status).toBe(200);
    expect(call).toHaveBeenCalledTimes(claimId.trim() ? 1 : 0);
    expect(bearer).not.toHaveBeenCalled();
    expect(run).not.toHaveBeenCalled();
    expect(afterMock).not.toHaveBeenCalled();
  });

  it.each([false, true])("CB11 real legacy/new claim delivery grants one session and one terminal SMS (claim=%s)", async (withClaim) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    vi.stubEnv("XAI_API_KEY", "isolated-test-key");
    bearer.mockResolvedValue({ token: "isolated-test-key", source: "api-key", provider: "grok-super-heavy" });
    const starts: (() => unknown)[] = [];
    afterMock.mockImplementation((fn: () => unknown) => { starts.push(fn); });
    run.mockResolvedValue(undefined);
    const fixture = await realAttempt();
    const payload = fixture.payload("xai-1", withClaim ? fixture.claimId : undefined);
    expect((await POST(request(payload))).status).toBe(200);
    const live = await fixture.snapshot();
    expect(live.rows).toMatchObject([{ status: "live", xaiCallId: "xai-1" }]);
    expect(live.meeting?.phoneCallId).toBe("xai-1");
    expect((await POST(request(payload))).status).toBe(200);
    expect(await fixture.snapshot()).toEqual(live);
    expect(starts).toHaveLength(1);
    expect(bearer).toHaveBeenCalledTimes(1);
    await must(starts[0], "scheduled start")();
    expect(run).toHaveBeenCalledTimes(1);
    const ended = await fixture.snapshot();
    expect(ended.rows).toMatchObject([{ status: "ended" }]);
    expect(ended.scheduler).toHaveLength(1);
    expect((await POST(request(payload))).status).toBe(200);
    expect(starts).toHaveLength(1);
    expect(await fixture.snapshot()).toEqual(ended);
  });

  it("ACKs a signed callback with a different meeting's xAI ID without starting a second session", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    vi.stubEnv("XAI_API_KEY", "isolated-test-key");
    bearer.mockResolvedValue({ token: "isolated-test-key", source: "api-key", provider: "grok-super-heavy" });
    const starts: (() => unknown)[] = [];
    afterMock.mockImplementation((fn: () => unknown) => { starts.push(fn); });
    const fixture = await realAttempt();
    const other = await fixture.anotherAttempt();
    expect((await POST(request(fixture.payload("shared-xai", fixture.claimId)))).status).toBe(200);
    const payload = {
      type: "realtime.call.incoming",
      data: { call_id: "shared-xai", sip_headers: [
        { name: "X-Meeting-Id", value: other.meetingId },
        { name: "X-Outbound-Claim-Id", value: other.claimId },
      ] },
    };
    expect((await POST(request(payload))).status).toBe(200);
    expect(starts).toHaveLength(1);
    expect(bearer).toHaveBeenCalledTimes(1);
  });

  it.each([
    { prior: "terminal", completion: "ended", afterThrows: false },
    { prior: "terminal", completion: "failed", afterThrows: false },
    { prior: "expired-live", completion: "ended", afterThrows: false },
    { prior: "expired-live", completion: "failed", afterThrows: false },
    { prior: "terminal", completion: "ended", afterThrows: true },
    { prior: "expired-live", completion: "failed", afterThrows: true },
  ])("CB11 held A cleanup cannot affect B ($prior/$completion/afterThrows=$afterThrows)", async ({ prior, completion, afterThrows }) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    vi.stubEnv("XAI_API_KEY", "isolated-test-key");
    bearer.mockResolvedValue({ token: "isolated-test-key", source: "api-key", provider: "grok-super-heavy" });
    const { promise: held, resolve: release, reject: fail } = Promise.withResolvers<void>();
    run.mockReturnValue(held);
    const starts: Promise<unknown>[] = [];
    afterMock.mockImplementation((fn: () => unknown) => {
      if (afterThrows) throw new Error("outside request scope");
      starts.push(Promise.resolve(fn()));
    });
    const fixture = await realAttempt();
    const payloadA = fixture.payload("xai-A", fixture.claimId);
    expect((await POST(request(payloadA))).status).toBe(200);
    await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(1));
    if (prior === "terminal") await fixture.mutate("voice:finishOutbound", { claimId: fixture.claimId, xaiCallId: "xai-A", status: "failed" });
    vi.setSystemTime(Date.parse("2026-10-09T03:00:00Z") + (prior === "terminal" ? 1 : 2 * 3_600_000));
    const nextId = await fixture.claim();
    const before = await fixture.snapshot();
    for (const payload of [payloadA, fixture.payload("xai-A"), fixture.payload("xai-unknown")]) {
      expect((await POST(request(payload))).status).toBe(200);
    }
    expect(await fixture.snapshot()).toEqual(before);
    expect(run).toHaveBeenCalledTimes(1);
    if (completion === "ended") release();
    else fail(new Error("session failed"));
    if (!afterThrows) await Promise.all(starts);
    // Wait for actual backend completion, including both harmless cleanup
    // attempts on the error path, rather than only observing RPC invocation.
    await vi.waitFor(() => expect(fixture.finishes).toHaveLength(completion === "ended" ? 1 : 2));
    expect(await fixture.snapshot()).toEqual(before);
    expect(await fixture.mutate("voice:claimOutbound", {})).toEqual({ ok: false, reason: "open" });
    expect(nextId).not.toBe(fixture.claimId);
  });

  it.each([
    { prior: "terminal", failure: "config" }, { prior: "expired-live", failure: "config" },
    { prior: "terminal", failure: "isolation" }, { prior: "expired-live", failure: "isolation" },
    { prior: "terminal", failure: "orchestrator" }, { prior: "expired-live", failure: "orchestrator" },
  ])("CB11 pre-session $failure cleanup stays on A after $prior permits B", async ({ prior, failure }) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const credential = Promise.withResolvers<{ token: string; source: "api-key"; provider: string } | null>();
    bearer.mockReturnValueOnce(credential.promise);
    const starts: (() => unknown)[] = [];
    afterMock.mockImplementation((fn: () => unknown) => { starts.push(fn); });
    const fixture = await realAttempt();
    const pending = POST(request(fixture.payload("xai-A", fixture.claimId)));
    await vi.waitFor(() => expect(bearer).toHaveBeenCalledTimes(1));
    const boundAttempt = (await fixture.snapshot()).rows.find((row) => row._id === fixture.claimId)!;
    expect(boundAttempt).toMatchObject({ status: "live", xaiCallId: "xai-A" });
    if (prior === "terminal") await fixture.mutate("voice:finishOutbound", { claimId: fixture.claimId, xaiCallId: "xai-A", status: "failed" });
    vi.setSystemTime(prior === "terminal" ? Date.now() + 1 : boundAttempt.updatedAt + 2 * 3_600_000);
    await fixture.claim();
    const before = await fixture.snapshot();
    if (failure === "orchestrator") {
      vi.stubEnv("XAI_API_KEY", "isolated-test-key");
      vi.stubEnv("XAI_VOICE_PROVIDER", "invalid-test-provider");
    }
    credential.resolve(failure === "config" ? null : { token: "isolated-test-key", source: "api-key", provider: "grok-super-heavy" });
    expect((await pending).status).toBe(200);
    if (failure === "orchestrator") {
      expect(starts).toHaveLength(1);
      await must(starts[0], "scheduled start")();
    } else expect(starts).toHaveLength(0);
    expect(fixture.finishes).toHaveLength(failure === "orchestrator" ? 2 : 1);
    expect(await fixture.snapshot()).toEqual(before);
    expect(run).not.toHaveBeenCalled();
    expect(await fixture.mutate("voice:claimOutbound", {})).toEqual({ ok: false, reason: "open" });
  });
});
