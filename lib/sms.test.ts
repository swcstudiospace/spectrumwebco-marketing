import { afterEach, describe, expect, it, vi } from "vitest";
import { auMobile } from "./phone";
import { DEFAULT_SENDER, SMS_ENDPOINT, sendSms, smsConfig, smsText } from "./sms";

const CONFIG = { username: "api-user", password: "api-pass", sender: "SpectrumWeb" };

describe("auMobile", () => {
  it("normalises Australian mobile formats", () => {
    for (const input of ["0412 345 678", "+61 412 345 678", "61412345678", "+61412345678", "(04) 1234-5678", "+61 0412 345 678"]) {
      expect(auMobile(input)).toBe("61412345678");
    }
  });

  it("rejects landlines, short numbers and other countries", () => {
    for (const input of ["02 9123 4567", "+61 2 9123 4567", "0412 345 67", "+14155550123", "+447700900123", "", "hello"]) {
      expect(auMobile(input)).toBe(null);
    }
  });
});

describe("smsText", () => {
  it("fits one GSM segment and ends with a WebOTP line", () => {
    const text = smsText("482915");
    expect(text.length).toBeLessThanOrEqual(160);
    expect(text).toMatch(/^482915 is your Spectrum Web Co sign-in code\./);
    expect(text.split("\n").pop()).toBe("@www.spectrumweb.co #482915");
    expect(/^[\x20-\x7E\n]*$/.test(text)).toBe(true);
  });
});

describe("smsConfig", () => {
  it("needs both API credentials and defaults the sender", () => {
    expect(smsConfig({})).toBe(null);
    expect(smsConfig({ MOBILE_MESSAGE_API_USERNAME: "u" })).toBe(null);
    expect(smsConfig({ MOBILE_MESSAGE_API_USERNAME: "u", MOBILE_MESSAGE_API_PASSWORD: "p" })).toEqual({ username: "u", password: "p", sender: DEFAULT_SENDER });
    expect(smsConfig({ MOBILE_MESSAGE_API_USERNAME: "u", MOBILE_MESSAGE_API_PASSWORD: "p", MOBILE_MESSAGE_SENDER: "0400111222" })?.sender).toBe("0400111222");
  });
});

describe("sendSms", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("posts one message with basic auth and an idempotency key", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({ status: "complete", total_cost: 1, results: [{ to: "61412345678", status: "success", cost: 1, message_id: "abc-123" }] }),
    );
    vi.stubGlobal("fetch", fetcher);
    const result = await sendSms("61412345678", "hi", CONFIG, "msg_1");
    expect(result).toEqual({ ok: true, id: "abc-123" });
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe(SMS_ENDPOINT);
    expect(init.headers.authorization).toBe(`Basic ${btoa("api-user:api-pass")}`);
    expect(init.headers["idempotency-key"]).toBe("msg_1");
    expect(JSON.parse(init.body)).toEqual({ messages: [{ to: "61412345678", message: "hi", sender: "SpectrumWeb" }] });
  });

  it("reports provider rejections and network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ results: [{ status: "error", error: "Invalid sender" }] })));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 200, reason: "Invalid sender" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: "Unauthorised" }, { status: 401 })));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 401, reason: "Unauthorised" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 0, reason: "TypeError" });
  });
});
