import { afterEach, describe, expect, it, vi } from "vitest";
import { auMobile } from "./phone";
import { DEFAULT_SENDER, SMS_ENDPOINT, isGsm7, isStopMessage, sendSms, smsCardLinkText, smsConfig, smsDeckText, smsFitsBudget, smsInviteText, smsPlanPdfText, smsQuietHours, smsSegments, smsText } from "./sms";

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

describe("non-OTP templates", () => {
  it("fits one GSM-7 segment with an opt-out line and no WebOTP line", () => {
    const cardUrl = `https://example.test/meeting/${"ab".repeat(16)}`;
    for (const text of [smsCardLinkText(cardUrl), smsDeckText("https://example.test/ming/presentations/how-we-build.pdf")]) {
      expect(isGsm7(text)).toBe(true);
      expect(smsSegments(text)).toBe(1);
      expect(smsFitsBudget(text)).toBe(true);
      expect(text).toContain("Reply STOP to end.");
      expect(text).not.toContain("@");
    }
    expect(isGsm7("caf\u00e9 \u2615")).toBe(false);
    expect(smsSegments("caf\u00e9")).toBe(null);
    expect(isStopMessage("STOP")).toBe(true);
    expect(isStopMessage(" stopall ")).toBe(true);
    expect(isStopMessage("please stop now")).toBe(false);
  });

  it("keeps the invite text name-free and inside one GSM segment", () => {
    const token = "ab".repeat(16);
    const text = smsInviteText(`https://www.spectrumweb.co/meeting/${token}`);
    expect(text).toBe(`Your Spectrum Web Co meeting room is ready: https://www.spectrumweb.co/meeting/${token} Reply STOP to end.`);
    expect(text).not.toContain("Hi ");
    expect(isGsm7(text)).toBe(true);
    expect(smsSegments(text)).toBe(1);
    expect(text.length).toBeLessThanOrEqual(160);
    expect(smsFitsBudget(text, 1)).toBe(true);
    expect(text).toContain("Reply STOP to end.");
  });

  it("keeps the plan link text name-free and inside one GSM segment", () => {
    const token = "ab".repeat(16);
    const text = smsPlanPdfText(`https://www.spectrumweb.co/meeting/${token}/plan.pdf`);
    expect(text).toBe(
      `Your Spectrum Web Co build plan is ready: https://www.spectrumweb.co/meeting/${token}/plan.pdf Reply STOP to end.`,
    );
    expect(text).not.toContain("Hi ");
    expect(isGsm7(text)).toBe(true);
    expect(smsSegments(text)).toBe(1);
    expect(text.length).toBeLessThanOrEqual(160);
    expect(smsFitsBudget(text, 1)).toBe(true);
    expect(text).toContain("Reply STOP to end.");
  });

  it("flags over-budget and non-GSM invite input so the call site can skip", () => {
    const longUrl = `https://www.spectrumweb.co/meeting/${"cdefgh34".repeat(9)}`;
    const long = smsInviteText(longUrl);
    expect(long.length).toBeGreaterThan(160);
    expect(smsSegments(long)).toBe(2);
    expect(smsFitsBudget(long, 1)).toBe(false);
    const unicode = smsInviteText(`https://www.spectrumweb.co/meeting/caf\u00e9-${"ab".repeat(16)}`);
    expect(isGsm7(unicode)).toBe(false);
    expect(smsSegments(unicode)).toBe(null);
    expect(smsFitsBudget(unicode, 1)).toBe(false);
  });

  it("carries the /meeting/<token> link in one GSM-7 segment with STOP wording", () => {
    const token = "ab".repeat(16);
    const text = smsInviteText(`https://www.spectrumweb.co/meeting/${token}`);
    expect(text).toMatch(/\/meeting\/[a-f0-9]{32}/);
    expect(isGsm7(text)).toBe(true);
    expect(smsSegments(text)).toBe(1);
    expect(smsFitsBudget(text, 1)).toBe(true);
    expect(text).toContain("Reply STOP to end");
    expect(text).not.toContain("Priya");
    expect(text).not.toContain("Jordan");
  });

  it("holds quiet hours overnight in Sydney", () => {
    expect(smsQuietHours(new Date("2026-10-09T03:00:00Z"))).toBe(false);
    expect(smsQuietHours(new Date("2026-10-09T12:00:00Z"))).toBe(true);
    expect(smsQuietHours(new Date("2026-10-08T20:30:00Z"))).toBe(true);
  });
});
