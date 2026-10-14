import { afterEach, describe, expect, it, vi } from "vitest";
import { BANNED, SAY } from "@/convex/lib/draft";
import { booking } from "./content";
import { auMobile } from "./phone";
import { DEFAULT_SENDER, SMS_ENDPOINT, SMS_OPTIN_REF, SMS_OPTOUT_TOKEN, expandOptOutToken, isGsm7, isStopMessage, isYesMessage, sendSms, smsConfig, smsFitsBudget, smsInviteText, smsOptinText, smsPlanPdfText, smsQuietHours, smsSegments, smsText } from "./sms";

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
    expect(JSON.parse(init.body)).toEqual({ shorten_urls: false, messages: [{ to: "61412345678", message: "hi", sender: "SpectrumWeb" }] });
  });

  it("posts both real builders with the literal token unmodified", async () => {
    const fetcher = vi.fn().mockImplementation(() =>
      Promise.resolve(
        Response.json({ status: "complete", total_cost: 1, results: [{ to: "61412345678", status: "success", cost: 1, message_id: "abc-123" }] }),
      ),
    );
    vi.stubGlobal("fetch", fetcher);
    const token = "ab".repeat(16);
    for (const text of [
      smsInviteText(`https://www.spectrumweb.co/meeting/${token}`),
      smsPlanPdfText(`https://www.spectrumweb.co/meeting/${token}/plan.pdf`),
    ]) {
      expect(text.endsWith(SMS_OPTOUT_TOKEN)).toBe(true);
      fetcher.mockClear();
      expect(await sendSms("61412345678", text, CONFIG)).toEqual({ ok: true, id: "abc-123" });
      const posted = JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body)).messages[0];
      expect(posted.message).toBe(text);
      expect(posted.message.endsWith(SMS_OPTOUT_TOKEN)).toBe(true);
    }
  });

  it("reports provider rejections and network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ results: [{ status: "error", error: "Invalid sender" }] })));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 200, reason: "Invalid sender", blocked: false });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: "Unauthorised" }, { status: 401 })));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 401, reason: "Unauthorised", blocked: false });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 0, reason: "TypeError", blocked: false });
  });

  it("passes custom_ref only when given and pins shorten_urls false", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({ status: "complete", total_cost: 1, results: [{ to: "61412345678", status: "success", cost: 1, message_id: "abc-123" }] }),
    );
    vi.stubGlobal("fetch", fetcher);
    await sendSms("61412345678", "hi", CONFIG, "msg_1", SMS_OPTIN_REF);
    expect(JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body))).toEqual({
      shorten_urls: false,
      messages: [{ to: "61412345678", message: "hi", sender: "SpectrumWeb", custom_ref: SMS_OPTIN_REF }],
    });
    expect(SMS_OPTIN_REF).toBe("swc-optin");
  });

  it("reports blocked only on a blocked result status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ results: [{ status: "blocked" }] })));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 200, reason: "blocked", blocked: true });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ results: [{ status: "error", error: "Invalid sender" }] })));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 200, reason: "Invalid sender", blocked: false });
  });
});

describe("non-OTP templates", () => {
  it("detects non-GSM text and STOP words", () => {
    expect(isGsm7("caf\u00e9 \u2615")).toBe(false);
    expect(smsSegments("caf\u00e9")).toBe(null);
    expect(isStopMessage("STOP")).toBe(true);
    expect(isStopMessage(" stopall ")).toBe(true);
    expect(isStopMessage("please stop now")).toBe(false);
  });

  it("treats punctuated STOP words as opt-out without matching STOP inside other words", () => {
    for (const text of ["STOP!", "Stop.", "END!!", "stop,", "QUIT?", "Cancel...", "STOP!! please", "reply stop", "Reply STOP"]) {
      expect(isStopMessage(text), text).toBe(true);
    }
    for (const text of ["please stop now", "don't stop", "stopwatch", "unstop", "hello there"]) {
      expect(isStopMessage(text), text).toBe(false);
    }
  });

  it("keeps the invite text name-free and inside one GSM segment on the expanded form", () => {
    const token = "ab".repeat(16);
    const text = smsInviteText(`https://www.spectrumweb.co/meeting/${token}`);
    expect(text).toBe(`Your Spectrum Web Co meeting is booked: https://www.spectrumweb.co/meeting/${token}${SMS_OPTOUT_TOKEN}`);
    expect(text).not.toContain("Hi ");
    expect(text).toContain(SMS_OPTOUT_TOKEN);
    expect(text).not.toMatch(/reply stop/i);
    const expanded = expandOptOutToken(text);
    expect(expanded.length).toBe(127);
    expect(isGsm7(expanded)).toBe(true);
    expect(smsSegments(expanded)).toBe(1);
    expect(smsFitsBudget(expanded, 1)).toBe(true);
  });

  it("keeps the plan link text name-free and inside one GSM segment on the expanded form", () => {
    const token = "ab".repeat(16);
    const text = smsPlanPdfText(`https://www.spectrumweb.co/meeting/${token}/plan.pdf`);
    expect(text).toBe(
      `Your Spectrum Web Co build plan is ready: https://www.spectrumweb.co/meeting/${token}/plan.pdf${SMS_OPTOUT_TOKEN}`,
    );
    expect(text).not.toContain("Hi ");
    expect(text).toContain(SMS_OPTOUT_TOKEN);
    expect(text).not.toMatch(/reply stop/i);
    const expanded = expandOptOutToken(text);
    expect(expanded.length).toBe(138);
    expect(isGsm7(expanded)).toBe(true);
    expect(smsSegments(expanded)).toBe(1);
    expect(smsFitsBudget(expanded, 1)).toBe(true);
  });

  it("proves budgeting the raw token under-counts because braces cost two septets", () => {
    const token = "ab".repeat(16);
    const padded = `https://www.spectrumweb.co/meeting/${token}?ref=${"r".repeat(35)}`;
    const text = smsInviteText(padded);
    expect(text).toContain(SMS_OPTOUT_TOKEN);
    // The raw 8-character token looks like one segment...
    expect(smsSegments(text)).toBe(1);
    expect(smsFitsBudget(text, 1)).toBe(true);
    // ...but the provider-expanded form needs two, so call sites budget expanded.
    expect(smsSegments(expandOptOutToken(text))).toBe(2);
    expect(smsFitsBudget(expandOptOutToken(text), 1)).toBe(false);
  });

  it("flags over-budget and non-GSM invite input so the call site can skip", () => {
    const longUrl = `https://www.spectrumweb.co/meeting/${"cdefgh34".repeat(9)}`;
    const long = expandOptOutToken(smsInviteText(longUrl));
    expect(long.length).toBeGreaterThan(160);
    expect(smsSegments(long)).toBe(2);
    expect(smsFitsBudget(long, 1)).toBe(false);
    const unicode = expandOptOutToken(smsInviteText(`https://www.spectrumweb.co/meeting/caf\u00e9-${"ab".repeat(16)}`));
    expect(isGsm7(unicode)).toBe(false);
    expect(smsSegments(unicode)).toBe(null);
    expect(smsFitsBudget(unicode, 1)).toBe(false);
  });

  it("carries the /meeting/<token> link in one GSM-7 segment with the token tail", () => {
    const token = "ab".repeat(16);
    const text = smsInviteText(`https://www.spectrumweb.co/meeting/${token}`);
    expect(text).toMatch(/\/meeting\/[a-f0-9]{32}/);
    const expanded = expandOptOutToken(text);
    expect(isGsm7(expanded)).toBe(true);
    expect(smsSegments(expanded)).toBe(1);
    expect(smsFitsBudget(expanded, 1)).toBe(true);
    expect(text.endsWith(SMS_OPTOUT_TOKEN)).toBe(true);
    expect(text).not.toContain("Priya");
    expect(text).not.toContain("Jordan");
  });

  it("holds quiet hours overnight in Sydney", () => {
    expect(smsQuietHours(new Date("2026-10-09T03:00:00Z"))).toBe(false);
    expect(smsQuietHours(new Date("2026-10-09T12:00:00Z"))).toBe(true);
    expect(smsQuietHours(new Date("2026-10-08T20:30:00Z"))).toBe(true);
  });
});

describe("sms double opt-in copy", () => {
  it("keeps the checkbox label while the hint names the one confirmation text", () => {
    expect(booking.states.smsOptIn.label).toBe("Text me the meeting link");
    expect(booking.states.smsOptIn.hint).toBe(
      "We’ll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do. After that: your meeting link, and your Build Plan link after the call. Texts go out between 8am and 8pm Sydney time, and you can reply STOP at any time to opt out.",
    );
  });

  it("keeps the meeting confirmation to one link-free GSM-7 segment", () => {
    const text = smsOptinText();
    expect(text).toBe(
      `Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this.${SMS_OPTOUT_TOKEN}`,
    );
    expect(text).toContain("Spectrum Web Co");
    expect(text).toContain("YES");
    expect(text).not.toMatch(/http/);
    expect(text.split(SMS_OPTOUT_TOKEN)[0]).not.toMatch(/[0-9$/]/);
    const expanded = expandOptOutToken(text);
    expect(expanded.length).toBe(122);
    expect(isGsm7(expanded)).toBe(true);
    expect(smsSegments(expanded)).toBe(1);
    expect(smsFitsBudget(expanded, 1)).toBe(true);
  });

  it("keeps the plan-only confirmation to one link-free GSM-7 segment", () => {
    const text = smsOptinText("plan");
    expect(text).toBe(
      `Spectrum Web Co: reply YES to get your Build Plan link by text. If you did not book with us, ignore this.${SMS_OPTOUT_TOKEN}`,
    );
    expect(text).toContain("Spectrum Web Co");
    expect(text).toContain("YES");
    expect(text).toContain("Build Plan");
    expect(text).not.toMatch(/http/);
    expect(text.split(SMS_OPTOUT_TOKEN)[0]).not.toMatch(/[0-9$/]/);
    const expanded = expandOptOutToken(text);
    expect(expanded.length).toBe(125);
    expect(isGsm7(expanded)).toBe(true);
    expect(smsSegments(expanded)).toBe(1);
    expect(smsFitsBudget(expanded, 1)).toBe(true);
  });

  it("matches exactly yes or y, never a STOP-charged message", () => {
    for (const text of ["YES", "yes", " Yes! ", "y", "Y.", "YES \u{1F44B}"]) {
      expect(isYesMessage(text), text).toBe(true);
    }
    for (const text of ["yes please", "yeah", "ok", "yes stop", "stop", ""]) {
      expect(isYesMessage(text), text).toBe(false);
    }
  });

  it("keeps price, date, effort and team size off the consent surfaces", () => {
    expect(BANNED.test(booking.states.smsOptIn.hint)).toBe(false);
    expect(BANNED.test(smsOptinText())).toBe(false);
    expect(BANNED.test(smsOptinText("plan"))).toBe(false);
    expect(SAY.smsConsent).toBe("I can only text a number you've confirmed by replying YES to our text. Ove confirms it in writing.");
    expect(BANNED.test(SAY.smsConsent)).toBe(false);
  });
});

describe("sms opt-out token", () => {
  it("is the literal provider token the send API expands", () => {
    expect(SMS_OPTOUT_TOKEN).toBe("{optout}");
  });

  it("expands to exactly 20 ASCII characters for budget checks", () => {
    const token = "ab".repeat(16);
    for (const text of [
      smsInviteText(`https://www.spectrumweb.co/meeting/${token}`),
      smsPlanPdfText(`https://www.spectrumweb.co/meeting/${token}/plan.pdf`),
    ]) {
      const expanded = expandOptOutToken(text);
      expect(expanded).not.toContain(SMS_OPTOUT_TOKEN);
      expect(expanded.length - text.length).toBe(12);
      expect(/^[\x20-\x7E]*$/.test(expanded)).toBe(true);
    }
  });
});