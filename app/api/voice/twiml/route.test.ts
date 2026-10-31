import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { twilioSignature } from "@/lib/sms";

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

function signed(raw: string) {
  return twilioSignature(URL, Object.fromEntries(new URLSearchParams(raw)), "api-pass");
}

describe("outbound TwiML", () => {
  beforeEach(() => {
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.spectrumweb.co");
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
    call.mockReset();
    call.mockResolvedValue(undefined);
  });
  afterEach(() => {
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
    expect(call).toHaveBeenCalledWith("mutation", "voice:markBridging", { secret: "test-secret", meetingId: "k1" });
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
    expect(await res.text()).toContain("<Sip>sip:+61412000000@sip.voice.x.ai;transport=tls?X-Meeting-Id=k1</Sip>");
    expect(call).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledWith("mutation", "voice:markBridging", { secret: "test-secret", meetingId: "k1" });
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
    expect(call).toHaveBeenCalledWith("mutation", "voice:markBridging", { secret: "test-secret", meetingId: "k1" });
  });

  it("AC-1: retains split UTF-8 and a signed leading BOM in the parsed parameter names", async () => {
    const raw = "\uFEFFCallSid=CA1&Note=雪";
    const signature = twilioSignature(URL, { "\uFEFFCallSid": "CA1", Note: "雪" }, "api-pass");
    const stream = chunked(raw, [1, 2, Buffer.byteLength(raw) - 1]);
    const res = await POST(request(signature, stream.body));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/xml");
    expect(call).toHaveBeenCalledWith("mutation", "voice:markBridging", { secret: "test-secret", meetingId: "k1" });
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

  it("AC-1: still answers with bridge XML when the status mutation fails", async () => {
    call.mockRejectedValueOnce(new Error("store unavailable"));
    const res = await POST(request(signed("CallSid=CA1")));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/xml");
    expect(await res.text()).toContain("<Dial");
    expect(call).toHaveBeenCalledTimes(1);
  });
});
