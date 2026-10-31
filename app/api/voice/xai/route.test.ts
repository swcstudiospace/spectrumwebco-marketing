import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as OutboundCall from "@/lib/outbound-call";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => fn() }));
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
    call.mockReset();
    bearer.mockReset();
    run.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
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
    call.mockResolvedValueOnce({ ok: true, name: "Sam", topic: "intake" });
    call.mockResolvedValueOnce(undefined);
    expect((await POST(request(PAYLOAD))).status).toBe(200);
    expect(call).toHaveBeenCalledWith("mutation", "voice:finishOutbound", expect.objectContaining({ meetingId: "k1", status: "failed" }));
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
});
