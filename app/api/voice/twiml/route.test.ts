import { convexTest } from "convex-test";
import { makeFunctionReference } from "convex/server";
import schema from "@/convex/schema";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { twilioSignature } from "@/lib/sms";
import { signOutboundOp } from "@/convex/lib/outboundOpMac";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const URL = "https://www.spectrumweb.co/api/voice/twiml?meeting=k1";
const call = vi.mocked(convexCall);
const LIMIT = 32 * 1024;

function request(signature: string, body: BodyInit = "CallSid=CA1", headers: HeadersInit = {}, url = URL) {
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "x-twilio-signature": signature, ...Object.fromEntries(new Headers(headers)) },
    body,
    ...(body instanceof ReadableStream ? { duplex: "half" } : {}),
  });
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

function signed(raw: string, url = URL) {
  return twilioSignature(url, Object.fromEntries(new URLSearchParams(raw)), "api-pass");
}

const OUTBOUND_OP: Record<string, string> = {
  "voice:claimOutbound": "claim",
  "voice:bindPhoneCall": "bind",
  "voice:finishOutbound": "finish",
};

// Signs an outbound mutation as the routes do: same op name, same identifiers the mutation receives.
async function withOpMac(name: string, args: Record<string, unknown>) {
  const op = OUTBOUND_OP[name];
  if (!op) return args;
  const fields = {
    op,
    meetingId: args.meetingId as string,
    claimId: args.claimId as string | undefined,
    xaiCallId: args.xaiCallId as string | undefined,
    status: args.status as string | undefined,
  };
  return { ...args, ...(await signOutboundOp(fields)) };
}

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
  const mutate = async (name: string, args: Record<string, unknown>) =>
    t.mutation(makeFunctionReference<"mutation", Record<string, unknown>, unknown>(name), { secret: "test-secret", ...(await withOpMac(name, { meetingId, ...args })) });
  call.mockImplementation(async <T>(kind: "query" | "mutation" | "action", name: string, args: Record<string, unknown>) => {
    if (kind !== "mutation") throw new Error("unexpected RPC kind");
    return await t.mutation(makeFunctionReference<"mutation", Record<string, unknown>, unknown>(name), args) as T;
  });
  const claim = async () => {
    const result = await mutate("voice:claimOutbound", {});
    expect(result).toMatchObject({ ok: true, claimId: expect.any(String) });
    if (!result || typeof result !== "object" || !("claimId" in result) || typeof result.claimId !== "string") throw new Error("missing real claim");
    return result.claimId;
  };
  const claimId = await claim();
  const answer = (sid: string, claim?: string) => {
    const url = `https://www.spectrumweb.co/api/voice/twiml?meeting=${encodeURIComponent(meetingId)}${claim === undefined ? "" : `&claim=${encodeURIComponent(claim)}`}`;
    const raw = new URLSearchParams({ CallSid: sid }).toString();
    return POST(request(signed(raw, url), raw, {}, url));
  };
  const snapshot = () => t.run(async (ctx) => ({
    rows: await ctx.db.query("outboundCalls").withIndex("by_meeting", (q) => q.eq("meetingId", meetingId)).collect(),
    meeting: await ctx.db.get(meetingId),
    scheduler: await ctx.db.system.query("_scheduled_functions").collect(),
  }));
  return { meetingId, claimId, claim, mutate, answer, snapshot };
}

describe("outbound TwiML", () => {
  beforeEach(() => {
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.spectrumweb.co");
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
    vi.stubEnv("OUTBOUND_OP_KEY", "outbound-op-test-key");
    call.mockReset();
    call.mockResolvedValue({ ok: true, claimId: "resolved-claim", bridge: true });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("hangs up on a bad signature and bridges a signed answer to xAI", async () => {
    expect((await POST(request("nope"))).status).toBe(401);
    expect(call).not.toHaveBeenCalled();
    const signature = twilioSignature(URL, { CallSid: "CA1" }, "api-pass");
    const res = await POST(request(signature));
    expect(res.status).toBe(200);
    const xml = await res.text();
    expect(res.headers.get("content-type")).toBe("text/xml");
    expect(call).toHaveBeenCalledWith("mutation", "voice:markBridging", { secret: "test-secret", meetingId: "k1", callSid: "CA1", opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
    expect(xml).toContain("sip:+61412000000@sip.voice.x.ai;transport=tls");
    expect(xml).toContain("?X-Meeting-Id=k1");
  });

  it("AC-1: accepts exactly 32KiB of signed form data and returns the bridge XML", async () => {
    const prefix = "CallSid=CA1&Padding=";
    const raw = prefix + "x".repeat(LIMIT - prefix.length);
    const stream = chunked(raw, [LIMIT - 1]);
    const res = await POST(request(signed(raw), stream.body));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/xml");
    expect(await res.text()).toContain("<Sip>sip:+61412000000@sip.voice.x.ai;transport=tls?X-Meeting-Id=k1&amp;X-Outbound-Claim-Id=resolved-claim</Sip>");
    expect(call).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledWith("mutation", "voice:markBridging", { secret: "test-secret", meetingId: "k1", callSid: "CA1", opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
    expect(stream.cancel).not.toHaveBeenCalled();
  });

  it.each([undefined, "1", "invalid"])(
    "AC-2: rejects 32KiB+1 actual bytes with length header %s without marking a bridge",
    async (contentLength) => {
      const headers: HeadersInit = contentLength ? { "content-length": contentLength } : {};
      const prefix = "CallSid=CA1&Padding=";
      const raw = prefix + "x".repeat(LIMIT + 1 - prefix.length);
      const stream = chunked(raw, [LIMIT - 1]);
      const res = await POST(request(signed(raw), stream.body, headers));
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ ok: false, reason: "too_large" });
      expect(stream.cancel).toHaveBeenCalledOnce();
      expect(call).not.toHaveBeenCalled();
    },
  );

  it("AC-2: counts raw UTF-8 bytes and rejects size before an invalid signature", async () => {
    const raw = `CallSid=CA1&Padding=${"é".repeat(LIMIT / 2)}`;
    const res = await POST(request("invalid", raw));
    expect(res.status).toBe(413);
    expect(call).not.toHaveBeenCalled();
  });

  it("AC-2: refuses excessive declared size without acquiring the body stream", async () => {
    const pull = vi.fn(() => { throw new Error("body must remain unread"); });
    const body = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    const res = await POST(request("invalid", body, { "content-length": String(LIMIT + 1) }));
    expect(res.status).toBe(413);
    expect(pull).not.toHaveBeenCalled();
    expect(call).not.toHaveBeenCalled();
  });

  it("AC-1: preserves parsed form signatures, duplicate last-wins values and the canonical signing URL", async () => {
    const raw = "CallSid=old&CallSid=CA1&From=%2B61412000000&Note=hello+%E9%9B%AA%0A%26%3D";
    const signature = twilioSignature(URL, { CallSid: "CA1", From: "+61412000000", Note: "hello 雪\n&=" }, "api-pass");
    const stream = chunked(raw, [raw.indexOf("%E9") + 1, raw.indexOf("%E9") + 5]);
    const res = await POST(request(signature, stream.body, {}, "https://hostile.example/api/voice/twiml?meeting=k1"));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/xml");
    expect(await res.text()).toContain("?X-Meeting-Id=k1");
    expect(call).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledWith("mutation", "voice:markBridging", { secret: "test-secret", meetingId: "k1", callSid: "CA1", opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
  });

  it("AC-1: retains split UTF-8 and a signed leading BOM in the parsed parameter names", async () => {
    const raw = "\uFEFFCallSid=CA1&Note=雪";
    const signature = twilioSignature(URL, { "\uFEFFCallSid": "CA1", Note: "雪" }, "api-pass");
    const stream = chunked(raw, [1, 2, Buffer.byteLength(raw) - 1]);
    const res = await POST(request(signature, stream.body));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/xml");
    expect(call).toHaveBeenCalledWith("mutation", "voice:markBridging", { secret: "test-secret", meetingId: "k1", opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
  });

  it("AC-2: rejects a changed signed form value without marking a bridge", async () => {
    const res = await POST(request(signed("CallSid=CA1"), "CallSid=CA2"));
    expect(res.status).toBe(401);
    expect(call).not.toHaveBeenCalled();
  });

  it("AC-1: preserves the XML hangup for missing meetings without reading even an oversized body", async () => {
    const pull = vi.fn(() => { throw new Error("body must remain unread"); });
    const body = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    const res = await POST(request("invalid", body, { "content-length": String(LIMIT + 1) }, "https://www.spectrumweb.co/api/voice/twiml"));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/xml");
    expect(await res.text()).toBe('<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>');
    expect(pull).not.toHaveBeenCalled();
    expect(call).not.toHaveBeenCalled();
  });

  it("AC-1: preserves configuration rejection before meeting or body processing", async () => {
    vi.stubEnv("TWILIO_AUTH_TOKEN", "");
    const pull = vi.fn(() => { throw new Error("body must remain unread"); });
    const body = new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 });
    const res = await POST(request("invalid", body, { "content-length": String(LIMIT + 1) }, "https://www.spectrumweb.co/api/voice/twiml"));
    expect(res.status).toBe(401);
    expect(pull).not.toHaveBeenCalled();
    expect(call).not.toHaveBeenCalled();
  });

  it("CB11 conservatively hangs up when the authenticated status mutation fails", async () => {
    call.mockRejectedValueOnce(new Error("store unavailable"));
    const res = await POST(request(signed("CallSid=CA1")));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/xml");
    expect(await res.text()).toBe('<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>');
    expect(call).toHaveBeenCalledTimes(1);
  });

  it("CB11 authenticates the new canonical claim URL and forwards signed CallSid and exact claim", async () => {
    const canonical = `${URL}&claim=claim-1`;
    call.mockResolvedValueOnce({ ok: true, claimId: "claim-1", bridge: true });
    const res = await POST(request(signed("CallSid=CA1", canonical), "CallSid=CA1", {}, "https://hostile.test/api/voice/twiml?meeting=k1&claim=claim-1"));
    expect(res.status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "voice:markBridging", { secret: "test-secret", meetingId: "k1", claimId: "claim-1", callSid: "CA1", opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
    expect(await res.text()).toContain("?X-Meeting-Id=k1&amp;X-Outbound-Claim-Id=claim-1");
  });

  it("CB11 rejects a changed claim or legacy signature on the new URL without mutation", async () => {
    for (const signature of [signed("CallSid=CA1", `${URL}&claim=claim-A`), signed("CallSid=CA1")]) {
      expect((await POST(request(signature, "CallSid=CA1", {}, `${URL}&claim=claim-B`))).status).toBe(401);
    }
    expect(call).not.toHaveBeenCalled();
  });

  it.each(["&claim=", "&claim=++", "&claim=c1&claim=c1", "&claim=c1&claim=c2"])("CB11 never downgrades malformed/duplicate present claim to legacy: %s", async (query) => {
    expect((await POST(request(signed("CallSid=CA1"), "CallSid=CA1", {}, URL + query))).status).toBe(401);
    expect(call).not.toHaveBeenCalled();
  });

  it.each([
    null, undefined, {}, { ok: false, reason: "stale" }, { ok: false, reason: "identity" },
    { ok: true }, { ok: true, claimId: "", bridge: true }, { ok: true, claimId: "  ", bridge: true },
    { ok: true, claimId: 42, bridge: true }, { ok: true, claimId: "resolved", bridge: false },
    { ok: true, claimId: "resolved", bridge: "true" },
  ])("CB11 emits only Hangup for rejected/live-duplicate/malformed bridge result %j", async (result) => {
    call.mockResolvedValueOnce(result);
    const res = await POST(request(signed("CallSid=CA1")));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/xml");
    expect(await res.text()).toBe('<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>');
  });

  it("CB11 real Convex legacy signed bridge emits resolved claim and a live duplicate never rebridges", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const fixture = await realAttempt();
    const res = await fixture.answer("CA-legacy");
    expect(res.status).toBe(200);
    expect(await res.text()).toContain(`X-Outbound-Claim-Id=${fixture.claimId}`);
    expect((await fixture.snapshot()).rows).toMatchObject([{ status: "bridging", callSid: "CA-legacy" }]);
    const bridged = await fixture.snapshot();
    vi.setSystemTime(Date.now() + 60_000);
    expect(await (await fixture.answer("CA-legacy")).text()).toContain("<Sip>");
    expect(await fixture.snapshot()).toEqual(bridged);
    await fixture.mutate("voice:bindPhoneCall", { claimId: fixture.claimId, xaiCallId: "xai-legacy" });
    const live = await fixture.snapshot();
    vi.setSystemTime(Date.now() + 60_000);
    const duplicate = await fixture.answer("CA-legacy");
    expect(await duplicate.text()).toContain("<Hangup/>");
    expect(await fixture.snapshot()).toEqual(live);
  });

  it.each(["terminal", "expired-live"] as const)("CB11 real signed delayed %s A cannot bridge or release newer pending B", async (prior) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const fixture = await realAttempt();
    await fixture.answer("CA-A", fixture.claimId);
    await fixture.mutate("voice:bindPhoneCall", { claimId: fixture.claimId, xaiCallId: "xai-A" });
    if (prior === "terminal") await fixture.mutate("voice:finishOutbound", { claimId: fixture.claimId, xaiCallId: "xai-A", status: "failed" });
    vi.setSystemTime(Date.now() + (prior === "terminal" ? 1 : 2 * 3_600_000));
    const nextId = await fixture.claim();
    const before = await fixture.snapshot();
    for (const claimId of [undefined, fixture.claimId, nextId]) {
      const res = await fixture.answer("CA-A", claimId);
      expect(res.status).toBe(200);
      expect(await res.text()).toContain("<Hangup/>");
    }
    expect(await (await fixture.answer("CA-unknown")).text()).toContain("<Hangup/>");
    expect(await fixture.snapshot()).toEqual(before);
    expect(await fixture.mutate("voice:claimOutbound", {})).toEqual({ ok: false, reason: "open" });
  });
});
