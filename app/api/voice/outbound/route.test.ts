import * as ConvexSms from "@/convex/lib/sms";
import { signOutboundOp } from "@/convex/lib/outboundOpMac";
import { callsUrl } from "@/lib/outbound-call";
import { once } from "node:events";
import { createServer } from "node:http";
import { convexTest } from "convex-test";
import { makeFunctionReference } from "convex/server";
import schema from "@/convex/schema";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const call = vi.mocked(convexCall);
const nativeFetch = globalThis.fetch;

function request(body: unknown, key = siteKey("tavus")) {
  return new Request("https://www.spectrumweb.co/api/voice/outbound", {
    method: "POST",
    headers: { "content-type": "application/json", "x-site-key": key },
    body: JSON.stringify(body),
  });
}

const LIMIT = 8 * 1024;
const CLAIM = { ok: true, claimId: "claim-1", phone: "61412345678", name: "Ada", topic: "intake" };

function rawRequest(body: BodyInit, headers: HeadersInit = {}, key = siteKey("tavus")) {
  return new Request("https://www.spectrumweb.co/api/voice/outbound", {
    method: "POST",
    headers: { "x-site-key": key, ...Object.fromEntries(new Headers(headers)) },
    body,
    ...(body instanceof ReadableStream ? { duplex: "half" } : {}),
  });
}

function chunked(raw: string, ends: number[]) {
  const bytes = new TextEncoder().encode(raw);
  const boundaries = [...ends, bytes.length];
  let offset = 0;
  const cancel = vi.fn();
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const end = boundaries.shift();
      if (end === undefined) return controller.close();
      controller.enqueue(bytes.subarray(offset, end));
      offset = end;
    },
    cancel,
  }, { highWaterMark: 0 });
  return { body, cancel };
}

const OUTBOUND_OP: Record<string, string> = {
  "voice:claimOutbound": "claim",
  "voice:settleOutboundClaim": "settle",
  "voice:markBridging": "bridge",
  "voice:bindPhoneCall": "bind",
  "voice:finishOutbound": "finish",
};

// Signs an outbound mutation as the routes do: same op name, same identifiers the mutation receives.
async function withOpMac(name: string, args: Record<string, unknown>) {
  const op = OUTBOUND_OP[name];
  if (!op) return args;
  const unsigned: Record<string, unknown> = { ...args };
  delete unsigned.opMac;
  delete unsigned.opTs;
  delete unsigned.opNonce;
  const outcome = unsigned.outcome as { status: string; callSid?: string } | undefined;
  const fields = {
    op,
    meetingId: unsigned.meetingId as string,
    claimId: unsigned.claimId as string | undefined,
    callSid: outcome ? (outcome.status === "accepted" ? outcome.callSid : undefined) : (unsigned.callSid as string | undefined),
    xaiCallId: unsigned.xaiCallId as string | undefined,
    status: outcome ? outcome.status : (unsigned.status as string | undefined),
  };
  return { ...unsigned, ...(await signOutboundOp(fields)) };
}

async function realMeeting(fault: "none" | "throw" | "negative" | "lost-claim" = "none") {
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
  const mutate = async (name: string, args: Record<string, unknown> = {}) =>
    t.mutation(makeFunctionReference<"mutation", Record<string, unknown>, unknown>(name), { secret: "test-secret", ...(await withOpMac(name, { meetingId, ...args })) });
  call.mockImplementation(async <T>(kind: "query" | "mutation" | "action", name: string, args: Record<string, unknown>) => {
    if (kind !== "mutation") throw new Error("unexpected RPC kind");
    if (name === "voice:settleOutboundClaim" && fault === "throw") throw new Error("settlement unavailable");
    // Inject a real rejected settlement, not a fabricated successful claim.
    const result = await t.mutation(makeFunctionReference<"mutation", Record<string, unknown>, unknown>(name),
      name === "voice:settleOutboundClaim" && fault === "negative" ? await withOpMac(name, { ...args, claimId: "missing-claim" }) : args);
    if (name === "voice:claimOutbound" && fault === "lost-claim" && result && typeof result === "object" && "ok" in result && result.ok === true) {
      throw new Error("claim acknowledgement lost after commit");
    }
    return result as T;
  });
  const snapshot = () => t.run(async (ctx) => ({
    rows: await ctx.db.query("outboundCalls").withIndex("by_meeting", (q) => q.eq("meetingId", meetingId)).collect(),
    meeting: await ctx.db.get(meetingId),
    scheduler: await ctx.db.system.query("_scheduled_functions").collect(),
  }));
  return { t, meetingId, mutate, snapshot };
}

async function localRedirectServer(status: 303 | 307 | 308) {
  const state = { requests: [] as { path: string; method: string; body: string }[], acceptedPosts: 0 };
  const server = createServer(async (request, response) => {
    try {
      let body = "";
      for await (const chunk of request) body += String(chunk);
      const path = request.url ?? "";
      const method = request.method ?? "";
      state.requests.push({ path, method, body });
      if (method === "POST") state.acceptedPosts++;
      if (path === "/calls") {
        response.writeHead(status, { location: "/destination", "content-type": "application/json", connection: "close" });
        response.end(JSON.stringify({ accepted: true }));
      } else {
        response.writeHead(404, { "content-type": "application/json", connection: "close" });
        response.end(JSON.stringify({ message: "receipt missing" }));
      }
    } catch {
      response.destroy();
    }
  });
  const listening = once(server, "listening");
  server.listen(0, "127.0.0.1");
  await listening;
  const address = server.address();
  if (!address || typeof address === "string") {
    server.close();
    server.closeAllConnections();
    throw new Error("missing loopback port");
  }
  return {
    state,
    origin: `http://127.0.0.1:${address.port}`,
    async close() {
      const closed = Promise.withResolvers<void>();
      server.close((error) => error ? closed.reject(error) : closed.resolve());
      server.closeAllConnections();
      await closed.promise;
    },
  };
}

describe("outbound dial route", () => {
  beforeEach(() => {
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
    vi.stubEnv("OUTBOUND_OP_KEY", "outbound-op-test-key");
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    call.mockReset();
    vi.stubEnv("XAI_SUPER_HEAVY", "");
    vi.stubEnv("XAI_VOICE_PROVIDER", "grok-super-heavy");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("refuses a call without native consent and without a confirmed number", async () => {
    expect((await POST(request({ meetingId: "k1", consent: "true" }))).status).toBe(422);
    expect(call).not.toHaveBeenCalled();
    call.mockResolvedValueOnce({ ok: false, reason: "unconfirmed" });
    const refused = await POST(request({ meetingId: "k1", consent: true }));
    expect(refused.status).toBe(422);
    expect(await refused.json()).toEqual({ ok: false, reason: "unconfirmed" });
  });

  it("places one Twilio call and does not return the number", async () => {
    call.mockResolvedValueOnce(CLAIM);
    call.mockResolvedValue({ ok: true });
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "CA1" }));
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request({ meetingId: "k1", consent: true }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ ok: true, id: "CA1" });
    expect(JSON.stringify(body)).not.toContain("61412345678");
    expect(String(fetcher.mock.calls[0]?.[0])).toContain("/Calls.json");
    const form = new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body));
    expect(form.get("Url")).toBe("https://www.spectrumweb.co/api/voice/twiml?meeting=k1&claim=claim-1");
    expect(call).toHaveBeenLastCalledWith("mutation", "voice:settleOutboundClaim", { secret: "test-secret", meetingId: "k1", claimId: "claim-1", outcome: { status: "accepted", callSid: "CA1" }, opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
  });

  it("keeps the claim open when Twilio's outcome is unknown, so a retry cannot ring twice", async () => {
    call.mockResolvedValueOnce(CLAIM);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(Object.assign(new Error("timed out"), { name: "TimeoutError" })));
    const res = await POST(request({ meetingId: "k1", consent: true }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, reason: "dial_unknown" });
    expect(call).toHaveBeenCalledTimes(1);
  });

  it("marks a definite Twilio refusal as failed", async () => {
    call.mockResolvedValueOnce(CLAIM);
    call.mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ code: 21211, message: "Invalid To" }, { status: 400 })));
    const res = await POST(request({ meetingId: "k1", consent: true }));
    expect(res.status).toBe(502);
    expect(call).toHaveBeenLastCalledWith("mutation", "voice:settleOutboundClaim", { secret: "test-secret", meetingId: "k1", claimId: "claim-1", outcome: { status: "definitely_failed" }, opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
  });

  it.each([401, 402, 403, 404, 422, 429])("releases the claim for Twilio's documented refusal %i", async (status) => {
    call.mockResolvedValueOnce(CLAIM);
    call.mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ message: "refused" }, { status })));
    const res = await POST(request({ meetingId: "k1", consent: true }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, reason: "dial" });
    expect(call).toHaveBeenLastCalledWith("mutation", "voice:settleOutboundClaim", { secret: "test-secret", meetingId: "k1", claimId: "claim-1", outcome: { status: "definitely_failed" }, opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
  });

  it.each([405, 408, 425, 500, 503])("keeps undocumented status %i pending, with no release and no second dial", async (status) => {
    call.mockResolvedValueOnce(CLAIM);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ message: "unclear" }, { status })));
    const res = await POST(request({ meetingId: "k1", consent: true }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, reason: "dial_unknown" });
    expect(call).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["throws", () => call.mockRejectedValueOnce(new Error("claim acknowledgement lost"))],
    ["is not an object", () => call.mockResolvedValueOnce(null)],
    ["claims ok without a claimId", () => call.mockResolvedValueOnce({ ...CLAIM, claimId: " " })],
  ] as const)("reports a claim whose outcome is unknown as claim_unknown when the claim %s", async (_, arrange) => {
    arrange();
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request({ meetingId: "k1", consent: true }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, reason: "claim_unknown" });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("C11 authenticates before reading even an oversized failing stream", async () => {
    const pull = vi.fn(() => { throw new Error("body must remain unread"); });
    const stream = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(rawRequest(stream, { "content-length": String(LIMIT + 1) }, "wrong-key"));
    expect(res.status).toBe(401);
    expect(pull).not.toHaveBeenCalled();
    expect(call).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each([undefined, "application/json", "text/plain", "application/x-www-form-urlencoded"])("C11 accepts exactly 8KiB native JSON independently of content type %s", async (contentType) => {
    const empty = JSON.stringify({ meetingId: "k1", consent: true, padding: "" });
    const raw = JSON.stringify({ meetingId: "k1", consent: true, padding: "x".repeat(LIMIT - Buffer.byteLength(empty)) });
    const stream = chunked(raw, [LIMIT - 1]);
    call.mockResolvedValueOnce({ ok: false, reason: "unconfirmed" });
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(rawRequest(stream.body, contentType ? { "content-type": contentType } : {}));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ ok: false, reason: "unconfirmed" });
    expect(call).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledWith("mutation", "voice:claimOutbound", { secret: "test-secret", meetingId: "k1", opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
    expect(stream.cancel).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each([undefined, "1", "invalid"])("C11 rejects 8KiB+1 streamed bytes with declared length %s before claim/provider", async (length) => {
    const raw = JSON.stringify({ meetingId: "k1", consent: true, padding: "x".repeat(LIMIT) });
    const stream = chunked(raw, [LIMIT - 1, LIMIT + 1]);
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(rawRequest(stream.body, length ? { "content-length": length } : {}));
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ ok: false, reason: "too_large" });
    expect(stream.cancel).toHaveBeenCalledOnce();
    expect(call).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("C11 rejects excessive declared size before acquiring the body", async () => {
    const pull = vi.fn(() => { throw new Error("body must remain unread"); });
    const stream = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    expect((await POST(rawRequest(stream, { "content-length": String(LIMIT + 1) }))).status).toBe(413);
    expect(pull).not.toHaveBeenCalled();
    expect(call).not.toHaveBeenCalled();
  });

  it("C11 retains native BOM/UTF-8 JSON semantics across split bytes", async () => {
    const raw = '\uFEFF{\n"meetingId":"meeting-雪","consent":true\n}';
    const at = Buffer.byteLength(raw.slice(0, raw.indexOf("雪"))) + 1;
    const stream = chunked(raw, [1, 2, at, at + 1]);
    call.mockResolvedValueOnce({ ok: false, reason: "unconfirmed" });
    expect((await POST(rawRequest(stream.body))).status).toBe(422);
    expect(call).toHaveBeenCalledWith("mutation", "voice:claimOutbound", { secret: "test-secret", meetingId: "meeting-雪", opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
  });

  it.each([
    { raw: "{", reason: "missing" }, { raw: "", reason: "missing" },
    { raw: "null", reason: "consent" }, { raw: "[]", reason: "consent" },
    { raw: "true", reason: "consent" }, { raw: '"text"', reason: "consent" },
    { raw: '{"meetingId":"k1","consent":"true"}', reason: "consent" },
    { raw: '{"meetingId":"k1","consent":false}', reason: "consent" },
    { raw: '{"consent":true}', reason: "missing" }, { raw: '{"meetingId":7,"consent":true}', reason: "missing" },
  ])("C11 keeps current native malformed/missing/consent422: $raw", async ({ raw, reason }) => {
    const res = await POST(rawRequest(raw));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ ok: false, reason });
    expect(call).not.toHaveBeenCalled();
  });

  it.each([null, undefined, {}, { ok: true }, { ...CLAIM, claimId: "" }])("C11 never dials after a malformed/lost claim acknowledgement %j", async (value) => {
    call.mockResolvedValueOnce(value);
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect((await POST(request({ meetingId: "k1", consent: true }))).status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
    expect(call).toHaveBeenCalledTimes(1);
  });

  it.each(["terminal", "expired-live"] as const)("C11 real %s A, accepted B, failed settlement and delayed A callbacks cannot permit another dial", async (prior) => {
    vi.useFakeTimers();
    for (const fault of ["throw", "negative"] as const) {
      vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
      const fixture = await realMeeting(fault);
      const first = await fixture.mutate("voice:claimOutbound");
      if (!first || typeof first !== "object" || !("claimId" in first) || typeof first.claimId !== "string") throw new Error("missing real first claim");
      const oldId = first.claimId;
      await fixture.mutate("voice:markBridging", { claimId: oldId, callSid: "CA-A" });
      await fixture.mutate("voice:bindPhoneCall", { claimId: oldId, xaiCallId: "xai-A" });
      if (prior === "terminal") await fixture.mutate("voice:finishOutbound", { claimId: oldId, xaiCallId: "xai-A", status: "failed" });
      vi.setSystemTime(Date.now() + (prior === "terminal" ? 1 : 2 * 3_600_000));
      const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "CA-B" }));
      vi.stubGlobal("fetch", fetcher);
      const res = await POST(request({ meetingId: fixture.meetingId, consent: true }));
      expect(res.status).toBe(202);
      expect(await res.json()).toEqual({ ok: true, id: "CA-B", persistence: "pending" });
      const before = await fixture.snapshot();
      const next = before.rows.find((row) => row._id !== oldId)!;
      expect(next).toMatchObject({ status: "dialing" });
      expect(next.callSid).toBeUndefined();
      const form = new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body));
      const target = new URL(form.get("Url")!);
      expect(target.searchParams.get("claim")).toBe(next._id);
      expect(target.searchParams.get("meeting")).toBe(fixture.meetingId);
      expect(target.origin).toBe("https://www.spectrumweb.co");
      vi.setSystemTime(Date.now() + 16 * 60_000);
      for (const explicit of [true, false]) {
        const identity = explicit ? { claimId: oldId } : {};
        expect(await fixture.mutate("voice:markBridging", { ...identity, callSid: "CA-A" })).toEqual({ ok: false, reason: "stale" });
        expect(await fixture.mutate("voice:bindPhoneCall", { ...identity, xaiCallId: "xai-A" })).toEqual({ ok: false, reason: "stale" });
        for (const status of ["ended", "failed"]) expect(await fixture.mutate("voice:finishOutbound", { ...identity, xaiCallId: "xai-A", status })).toEqual({ ok: false, reason: "stale" });
      }
      expect(await fixture.snapshot()).toEqual(before);
      const again = await POST(request({ meetingId: fixture.meetingId, consent: true }));
      expect(again.status).toBe(409);
      expect(await again.json()).toEqual({ ok: false, reason: "open" });
      expect(fetcher).toHaveBeenCalledTimes(1);
    }
  });

  it("C11 real confirmed accepted settlement persists the exact provider id and returns200", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const fixture = await realMeeting();
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "CA-confirmed" }));
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request({ meetingId: fixture.meetingId, consent: true }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, id: "CA-confirmed" });
    expect((await fixture.snapshot()).rows).toMatchObject([{ status: "dialing", callSid: "CA-confirmed" }]);
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it.each(["timeout", "5xx", "303-no-location", "missing-sid", "blank-sid", "nonstring-sid"] as const)("C11 real ambiguous provider outcome %s stays blocked without settlement", async (outcome) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const fixture = await realMeeting();
    const fetcher = vi.fn();
    if (outcome === "timeout") fetcher.mockRejectedValue(new Error("network timeout"));
    else if (outcome === "303-no-location") fetcher.mockResolvedValue(new Response(null, { status: 303 }));
    else fetcher.mockResolvedValue(Response.json(outcome === "blank-sid" ? { sid: "  " } : outcome === "nonstring-sid" ? { sid: 42 } : {}, { status: outcome === "5xx" ? 503 : 201 }));
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request({ meetingId: fixture.meetingId, consent: true }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, reason: "dial_unknown" });
    expect(call.mock.calls.some(([, name]) => name === "voice:settleOutboundClaim")).toBe(false);
    const before = await fixture.snapshot();
    expect(before.rows).toMatchObject([{ status: "dialing" }]);
    vi.setSystemTime(Date.now() + 16 * 60_000);
    expect((await POST(request({ meetingId: fixture.meetingId, consent: true }))).status).toBe(409);
    expect(await fixture.snapshot()).toEqual(before);
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it.each(["none", "throw", "negative"] as const)("C11 real definite refusal checks %s failure settlement and reports retained intent honestly", async (fault) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const fixture = await realMeeting(fault);
    const fetcher = vi.fn().mockResolvedValue(Response.json({ message: "Invalid To" }, { status: 400 }));
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request({ meetingId: fixture.meetingId, consent: true }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, reason: "dial", ...(fault === "none" ? {} : { persistence: "pending" }) });
    expect((await fixture.snapshot()).rows).toMatchObject([{ status: fault === "none" ? "failed" : "dialing" }]);
    if (fault !== "none") {
      vi.setSystemTime(Date.now() + 16 * 60_000);
      expect((await POST(request({ meetingId: fixture.meetingId, consent: true }))).status).toBe(409);
    }
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it.each(["none", "throw", "negative"] as const)("C11 real missing configuration never dials and checks %s settlement", async (fault) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const fixture = await realMeeting(fault);
    vi.stubEnv("TWILIO_AUTH_TOKEN", "");
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request({ meetingId: fixture.meetingId, consent: true }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, reason: "config", ...(fault === "none" ? {} : { persistence: "pending" }) });
    expect((await fixture.snapshot()).rows).toMatchObject([{ status: fault === "none" ? "failed" : "dialing" }]);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("C11 real lost committed claim acknowledgement never dials or reclaims by age", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const fixture = await realMeeting("lost-claim");
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect((await POST(request({ meetingId: fixture.meetingId, consent: true }))).status).toBe(503);
    expect((await fixture.snapshot()).rows).toMatchObject([{ status: "dialing" }]);
    vi.setSystemTime(Date.now() + 16 * 60_000);
    expect((await POST(request({ meetingId: fixture.meetingId, consent: true }))).status).toBe(409);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("C11 real operator finish of an unbridged dialing row frees the meeting for the next dial", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const fixture = await realMeeting();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ sid: "CA1" }, { status: 201 })));
    expect((await POST(request({ meetingId: fixture.meetingId, consent: true }))).status).toBe(200);
    const [unbridged] = (await fixture.snapshot()).rows;
    if (!unbridged) throw new Error("missing accepted attempt");
    expect(unbridged).toMatchObject({ status: "dialing", callSid: "CA1" });
    expect(await fixture.mutate("voice:finishOutbound", { claimId: unbridged._id, callSid: "CA1", status: "failed" })).toEqual({ ok: true, claimId: unbridged._id, duplicate: false });
    expect((await fixture.snapshot()).rows).toMatchObject([{ status: "failed", callSid: "CA1" }]);
    const nextDial = vi.fn().mockResolvedValueOnce(Response.json({ sid: "CA2" }, { status: 201 }));
    vi.stubGlobal("fetch", nextDial);
    expect((await POST(request({ meetingId: fixture.meetingId, consent: true }))).status).toBe(200);
    expect(nextDial).toHaveBeenCalledOnce();
    expect((await fixture.snapshot()).rows).toMatchObject([{ status: "failed" }, { status: "dialing", callSid: "CA2" }]);
  });

  it.each(["phone", "consent", "stopped", "unconfirmed", "quiet"] as const)("C11 real %s gate refuses before a durable claim or provider call", async (reason) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const fixture = await realMeeting();
    await fixture.t.run(async (ctx) => {
      if (reason === "phone") await ctx.db.patch(fixture.meetingId, { phone: "not-a-number" });
      if (reason === "consent") await ctx.db.patch(fixture.meetingId, { smsOptIn: false });
      const consent = await ctx.db.query("smsConsents").first();
      if (reason === "stopped") await ctx.db.patch(consent!._id, { stopped: true });
      if (reason === "unconfirmed") await ctx.db.patch(consent!._id, { confirmedAt: undefined });
    });
    if (reason === "quiet") vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request({ meetingId: fixture.meetingId, consent: true }));
    expect(res.status).toBe(reason === "quiet" ? 409 : 422);
    expect(await res.json()).toEqual({ ok: false, reason });
    expect((await fixture.snapshot()).rows).toEqual([]);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each([303, 307, 308] as const)("REV-F56-01 native %i cannot release a real claim, replay POST or dial again", async (status) => {
    vi.useRealTimers();
    // A01-authorized eligibility seam only: real wall clock/timers and all
    // consent/history/claim/settlement mutations remain actual. This probe does
    // not test quiet policy; the existing quiet-window cases remain unchanged.
    vi.spyOn(ConvexSms, "sydneyHour").mockReturnValue(12);
    const local = await localRedirectServer(status);
    const loopbackFetch: typeof fetch = (input, init) => {
      if (String(input) !== callsUrl("ACtest")) return Promise.reject(new Error("unexpected external URL"));
      return nativeFetch(`${local.origin}/calls`, init);
    };
    vi.stubGlobal("fetch", loopbackFetch);
    try {
      const fixture = await realMeeting();
      const first = await POST(request({ meetingId: fixture.meetingId, consent: true }));
      const firstBody: unknown = await first.json();
      const firstState = await fixture.snapshot();
      const firstId = firstState.rows[0]!._id;
      // Exercise a real second request before assertions. Default native follow
      // can expose final404, settle failed and admit/ring a second real claim.
      const again = await POST(request({ meetingId: fixture.meetingId, consent: true }));
      const againBody: unknown = await again.json();
      const againState = await fixture.snapshot();
      expect({
        firstStatus: first.status,
        firstBody,
        firstRows: firstState.rows.map(({ _id, status, callSid }) => ({ id: _id, status, callSid })),
        repeatStatus: again.status,
        repeatBody: againBody,
        repeatRows: againState.rows.map(({ _id, status, callSid }) => ({ id: _id, status, callSid })),
        requests: local.state.requests.map(({ path, method }) => ({ path, method })),
        acceptedPosts: local.state.acceptedPosts,
      }).toEqual({
        firstStatus: 502,
        firstBody: { ok: false, reason: "dial_unknown" },
        firstRows: [{ id: firstId, status: "dialing", callSid: undefined }],
        repeatStatus: 409,
        repeatBody: { ok: false, reason: "open" },
        repeatRows: [{ id: firstId, status: "dialing", callSid: undefined }],
        requests: [{ path: "/calls", method: "POST" }],
        acceptedPosts: 1,
      });
      expect(againState).toEqual(firstState);
    } finally {
      await local.close();
    }
  });
});
