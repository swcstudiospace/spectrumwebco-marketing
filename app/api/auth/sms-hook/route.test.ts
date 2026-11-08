import { Buffer } from "node:buffer";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock, type MockInstance } from "vitest";
import type * as SmsModule from "@/lib/sms";
import { sendSms } from "@/lib/sms";
import { must } from "@/lib/must";
import { POST } from "./route";

vi.mock("@/lib/sms", async (importOriginal) => {
  const actual = await importOriginal<typeof SmsModule>();
  return { ...actual, sendSms: vi.fn(actual.sendSms) };
});

const KEY = Buffer.from("spectrum-web-co-send-sms-hook-test-key");
const SECRET = `v1,whsec_${KEY.toString("base64")}`;

function request(payload: unknown, secret = KEY) {
  const body = JSON.stringify(payload);
  const id = "msg_sms_1";
  const ts = String(Math.floor(Date.now() / 1000));
  const signature = `v1,${createHmac("sha256", secret).update(`${id}.${ts}.${body}`).digest("base64")}`;
  return new Request("https://www.spectrumweb.co/api/auth/sms-hook", {
    method: "POST",
    headers: { "webhook-id": id, "webhook-timestamp": ts, "webhook-signature": signature, "content-type": "application/json" },
    body,
  });
}

// A Response body can be read once, so every call gets a fresh one.
const accepted = () => vi.fn().mockImplementation(() => Promise.resolve(Response.json({ sid: "SM1", status: "queued" }, { status: 201 })));

const USER_ID = "8a1c2f9e-0000-4000-8000-000000000001";
const PAYLOAD = { user: { id: USER_ID, phone: "61412345678" }, sms: { otp: "482915" }, metadata: { uuid: "6f1d3c2a-hook-invocation" } };
const withPhone = (phone: string) => ({ ...PAYLOAD, user: { ...PAYLOAD.user, phone } });
const withOtp = (otp: string) => ({ ...PAYLOAD, sms: { otp } });

describe("send SMS hook", () => {
  let logs: MockInstance[];

  const output = () => logs.flatMap((spy) => spy.mock.calls.flat().map(String)).join("\n");

  beforeEach(() => {
    vi.stubEnv("SEND_SMS_HOOK_SECRET", SECRET);
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    vi.stubEnv("AUTH_SMS_SENDER", "");
    logs = (["log", "info", "warn", "error"] as const).map((level) => vi.spyOn(console, level).mockImplementation(() => {}));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  const sentForm = (fetcher: Mock) => new URLSearchParams(must(fetcher.mock.calls[0], "fetch call")[1].body);

  it("texts the code to an Australian mobile and dedupes on the hook invocation, not on the attempt", async () => {
    const fetcher = accepted();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request(PAYLOAD));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(sentForm(fetcher).get("To")).toBe("+61412345678");
    expect(sentForm(fetcher).get("Body")).toContain("482915");
    expect(must(fetcher.mock.calls[0], "fetch call")[1].headers["idempotency-key"]).toBe("6f1d3c2a-hook-invocation");
  });

  it("sends no idempotency key when the payload has none", async () => {
    const fetcher = accepted();
    vi.stubGlobal("fetch", fetcher);
    const bare = { user: PAYLOAD.user, sms: PAYLOAD.sms };
    expect((await POST(request(bare))).status).toBe(200);
    expect(must(fetcher.mock.calls[0], "fetch call")[1].headers).not.toHaveProperty("idempotency-key");
    expect((await POST(request({ ...PAYLOAD, metadata: { uuid: "x".repeat(65) } }))).status).toBe(200);
    expect(must(fetcher.mock.calls[1], "fetch call")[1].headers).not.toHaveProperty("idempotency-key");
  });

  it("sends from AUTH_SMS_SENDER when set and from TWILIO_FROM otherwise", async () => {
    const fetcher = accepted();
    vi.stubGlobal("fetch", fetcher);
    expect((await POST(request(PAYLOAD))).status).toBe(200);
    expect(sentForm(fetcher).get("From")).toBe("+61412000000");
    vi.stubEnv("AUTH_SMS_SENDER", "SpectrumWeb");
    fetcher.mockClear();
    expect((await POST(request(PAYLOAD))).status).toBe(200);
    expect(sentForm(fetcher).get("From")).toBe("SpectrumWeb");
  });

  it("rejects bad signatures without sending", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request(PAYLOAD, Buffer.from("wrong-key")));
    expect(res.status).toBe(401);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each(["14155550123", "+447700900123", "61291234567", "0291234567", "", "hello"])("refuses the number %j without sending", async (phone) => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request(withPhone(phone)));
    expect(res.status).toBe(400);
    expect((await res.json()).error.http_code).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each(["", "123", "12345678901", "48291a", "482 915"])("refuses the code shape %j without sending", async (otp) => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect((await POST(request(withOtp(otp)))).status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("accepts a six-digit code and refuses every other length", async () => {
    const fetcher = accepted();
    vi.stubGlobal("fetch", fetcher);
    for (const otp of ["1234", "48291", "4829150", "48291503", "482915034", "4829150345"]) {
      expect((await POST(request(withOtp(otp)))).status).toBe(400);
    }
    expect(fetcher).not.toHaveBeenCalled();
    expect((await POST(request(PAYLOAD))).status).toBe(200);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("refuses an unreadable body", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const body = "not json";
    const id = "msg_sms_1";
    const ts = String(Math.floor(Date.now() / 1000));
    const signature = `v1,${createHmac("sha256", KEY).update(`${id}.${ts}.${body}`).digest("base64")}`;
    const res = await POST(new Request("https://www.spectrumweb.co/api/auth/sms-hook", { method: "POST", headers: { "webhook-id": id, "webhook-timestamp": ts, "webhook-signature": signature }, body }));
    expect(res.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("fails clearly when the provider is not configured or rejects the message", async () => {
    vi.stubEnv("TWILIO_AUTH_TOKEN", "");
    expect((await POST(request(PAYLOAD))).status).toBe(500);
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("AUTH_SMS_SENDER", "Spectrum Web Co");
    expect((await POST(request(PAYLOAD))).status).toBe(500);
    vi.stubEnv("AUTH_SMS_SENDER", "");
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(Response.json({ error: "Unauthorised" }, { status: 401 }))));
    const res = await POST(request(PAYLOAD));
    expect(res.status).toBe(502);
    expect((await res.json()).error.http_code).toBe(502);
  });

  it("gives the provider call the 3500 ms budget and an abort signal", async () => {
    const fetcher = accepted();
    vi.stubGlobal("fetch", fetcher);
    await POST(request(PAYLOAD));
    expect(must(vi.mocked(sendSms).mock.calls[0], "sendSms call")[4]).toBe(3500);
    expect(must(fetcher.mock.calls[0], "fetch call")[1].signal).toBeInstanceOf(AbortSignal);
  });

  it("logs one redacted line per outcome and never the code, the number or the user", async () => {
    vi.stubGlobal("fetch", accepted());
    await POST(request(PAYLOAD));
    const success = output();
    expect(success).toContain("+61 4** *** 678");

    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(Response.json({ message: "Authenticate" }, { status: 401 }))));
    await POST(request(PAYLOAD));
    await POST(request(withPhone("+447700900123")));
    await POST(request(withOtp("12")));
    await POST(request(PAYLOAD, Buffer.from("wrong-key")));
    vi.stubEnv("TWILIO_AUTH_TOKEN", "");
    await POST(request(PAYLOAD));

    const all = output();
    for (const secret of ["482915", "61412345678", "0412345678", "412345678", "447700900123", USER_ID, "6f1d3c2a-hook-invocation", "api-pass"]) expect(all).not.toContain(secret);
    const lines = all.split("\n").filter(Boolean);
    expect(lines.length).toBeGreaterThanOrEqual(6);
    for (const line of lines) expect(JSON.parse(line)).toMatchObject({ scope: "auth", method: "phone" });
  });
});

describe("send SMS hook body limit", () => {
  const LIMIT = 32 * 1024;
  const sized = (bytes: number) => {
    const pad = bytes - Buffer.byteLength(JSON.stringify({ ...PAYLOAD, pad: "" }));
    return { ...PAYLOAD, pad: "x".repeat(pad) };
  };

  beforeEach(() => {
    vi.stubEnv("SEND_SMS_HOOK_SECRET", SECRET);
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    vi.spyOn(console, "info").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("verifies the signature over the exact body at the limit and refuses one byte more with 413 before verifying", async () => {
    const fetcher = accepted();
    vi.stubGlobal("fetch", fetcher);
    expect((await POST(request(sized(LIMIT)))).status).toBe(200);
    const over = await POST(request(sized(LIMIT + 1)));
    expect(over.status).toBe(413);
    expect((await over.json()).error.http_code).toBe(413);
    // The refusal comes first: a wrongly signed oversize body is 413, not 401.
    expect((await POST(request(sized(LIMIT + 1), Buffer.from("wrong-key")))).status).toBe(413);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("refuses a chunked oversize body that declares no length", async () => {
    const chunk = new TextEncoder().encode("x".repeat(LIMIT / 2 + 1));
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(chunk);
        controller.enqueue(chunk);
        controller.close();
      },
    });
    const res = await POST(new Request("https://www.spectrumweb.co/api/auth/sms-hook", { method: "POST", body, duplex: "half" } as RequestInit));
    expect(res.status).toBe(413);
  });
});
