import { Buffer } from "node:buffer";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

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

const PAYLOAD = { user: { id: "8a1c2f9e-0000-4000-8000-000000000001", phone: "61412345678" }, sms: { otp: "482915" } };

describe("send SMS hook", () => {
  beforeEach(() => {
    vi.stubEnv("SEND_SMS_HOOK_SECRET", SECRET);
    vi.stubEnv("TWILIO_ACCOUNT_SID", "ACtest");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubEnv("TWILIO_FROM", "0412000000");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("texts the code to an Australian mobile", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "SM1", status: "queued" }, { status: 201 }));
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request(PAYLOAD));
    expect(res.status).toBe(200);
    const sent = new URLSearchParams(fetcher.mock.calls[0][1].body);
    expect(sent.get("To")).toBe("+61412345678");
    expect(sent.get("Body")).toContain("482915");
    expect(fetcher.mock.calls[0][1].headers["idempotency-key"]).toBe("msg_sms_1");
  });

  it("rejects bad signatures without sending", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request(PAYLOAD, Buffer.from("wrong-key")));
    expect(res.status).toBe(401);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("refuses numbers outside Australia with a readable message", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const res = await POST(request({ ...PAYLOAD, user: { ...PAYLOAD.user, phone: "14155550123" } }));
    expect(res.status).toBe(400);
    expect((await res.json()).error.message).toMatch(/Australian mobile/);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("fails clearly when the provider is not configured or rejects the message", async () => {
    vi.stubEnv("TWILIO_AUTH_TOKEN", "");
    expect((await POST(request(PAYLOAD))).status).toBe(500);
    vi.stubEnv("TWILIO_AUTH_TOKEN", "api-pass");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: "Unauthorised" }, { status: 401 })));
    const res = await POST(request(PAYLOAD));
    expect(res.status).toBe(502);
    expect((await res.json()).error.http_code).toBe(502);
  });
});
