import { afterEach, describe, expect, it, vi } from "vitest";
import { BANNED, SAY } from "@/convex/lib/draft";
import { must } from "@/lib/must";
import { booking } from "./content";
import { auMobile } from "./phone";
import { SMS_OPTOUT_SUFFIX, authSmsConfig, isStopMessage, yesCode, sendSms, smsConfig, smsFitsBudget, smsInviteText, smsOptinText, smsPlanPdfText, smsQuietHours, smsSegments, smsText, twilioMessagesUrl } from "./sms";

const CONFIG = { accountSid: "ACtest", authToken: "api-pass", sender: "61412000000" };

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
  it("needs the account, token and an Australian mobile sender", () => {
    expect(smsConfig({})).toBe(null);
    expect(smsConfig({ TWILIO_ACCOUNT_SID: "ACtest", TWILIO_AUTH_TOKEN: "api-pass" })).toBe(null);
    expect(smsConfig({ TWILIO_ACCOUNT_SID: "ACtest", TWILIO_AUTH_TOKEN: "api-pass", TWILIO_FROM: "SpectrumWeb" })).toBe(null);
    expect(smsConfig({ TWILIO_ACCOUNT_SID: "ACtest", TWILIO_AUTH_TOKEN: "api-pass", TWILIO_FROM: "0412000000" })).toEqual(CONFIG);
  });
});

describe("authSmsConfig", () => {
  const BASE = { TWILIO_ACCOUNT_SID: "ACtest", TWILIO_AUTH_TOKEN: "api-pass" };

  it("prefers AUTH_SMS_SENDER and falls back to TWILIO_FROM when it is blank or absent", () => {
    expect(authSmsConfig({ ...BASE, AUTH_SMS_SENDER: "SpectrumWeb", TWILIO_FROM: "0412000000" })).toMatchObject({ sender: "SpectrumWeb" });
    expect(authSmsConfig({ ...BASE, AUTH_SMS_SENDER: "", TWILIO_FROM: "0412000000" })).toMatchObject({ sender: "61412000000" });
    expect(authSmsConfig({ ...BASE, AUTH_SMS_SENDER: "  ", TWILIO_FROM: "0412000000" })).toMatchObject({ sender: "61412000000" });
    expect(authSmsConfig({ ...BASE, TWILIO_FROM: "0412000000" })).toMatchObject({ sender: "61412000000" });
  });

  it("tells numbers from names", () => {
    expect(authSmsConfig({ ...BASE, AUTH_SMS_SENDER: "SpectrumWeb" })).toEqual({ accountSid: "ACtest", authToken: "api-pass", sender: "SpectrumWeb", kind: "alphanumeric" });
    expect(authSmsConfig({ ...BASE, AUTH_SMS_SENDER: "0412000000" })).toEqual({ accountSid: "ACtest", authToken: "api-pass", sender: "61412000000", kind: "numeric" });
    expect(authSmsConfig({ ...BASE, AUTH_SMS_SENDER: "+14155550123" })).toEqual({ accountSid: "ACtest", authToken: "api-pass", sender: "14155550123", kind: "numeric" });
  });

  it.each(["Spectrum Web Co", "12345", " Spectrum", "Spectrum ", "_x", "x_", "Unverified", "UNVERIFIED", "S", "Spectrumé", "Spectrum\u200B", "..."])("refuses the sender %j", (sender) => {
    expect(authSmsConfig({ ...BASE, AUTH_SMS_SENDER: sender })).toBeNull();
  });

  it("does not fall back to TWILIO_FROM when AUTH_SMS_SENDER is set but malformed", () => {
    expect(authSmsConfig({ ...BASE, AUTH_SMS_SENDER: "Spectrum Web Co", TWILIO_FROM: "0412000000" })).toBeNull();
  });

  it("needs the account and the token", () => {
    expect(authSmsConfig({})).toBeNull();
    expect(authSmsConfig({ TWILIO_AUTH_TOKEN: "api-pass", AUTH_SMS_SENDER: "SpectrumWeb" })).toBeNull();
    expect(authSmsConfig({ TWILIO_ACCOUNT_SID: "ACtest", AUTH_SMS_SENDER: "SpectrumWeb" })).toBeNull();
  });

  it("leaves meeting texts refusing an alphanumeric sender", () => {
    const env = { ...BASE, TWILIO_FROM: "SpectrumWeb" };
    expect(smsConfig(env)).toBeNull();
    expect(authSmsConfig(env)).not.toBeNull();
  });
});

describe("sendSms", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("posts one E.164 message with basic auth and an idempotency key", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "SM123", status: "queued" }, { status: 201 }));
    vi.stubGlobal("fetch", fetcher);
    const result = await sendSms("61412345678", "hi", CONFIG, "msg_1");
    expect(result).toEqual({ ok: true, id: "SM123" });
    const [url, init] = must(fetcher.mock.calls[0], "fetch call");
    expect(url).toBe(twilioMessagesUrl("ACtest"));
    expect(init.headers.authorization).toBe(`Basic ${btoa("ACtest:api-pass")}`);
    expect(init.headers["idempotency-key"]).toBe("msg_1");
    expect(new URLSearchParams(init.body).get("To")).toBe("+61412345678");
    expect(new URLSearchParams(init.body).get("From")).toBe("+61412000000");
    expect(new URLSearchParams(init.body).get("Body")).toBe("hi");
  });

  it("sends only To, From and Body, so no shortening or reference field reaches Twilio", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "SM123", status: "queued" }, { status: 201 }));
    vi.stubGlobal("fetch", fetcher);
    await sendSms("61412345678", "hi", CONFIG, "msg_1");
    const [, init] = must(fetcher.mock.calls[0], "fetch call");
    expect([...new URLSearchParams(init.body).keys()].sort()).toEqual(["Body", "From", "To"]);
  });

  it("sends an alphanumeric sender as it is and a number with a plus", async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(Response.json({ sid: "SM1", status: "queued" }, { status: 201 })));
    vi.stubGlobal("fetch", fetcher);
    await sendSms("61412345678", "hi", { ...CONFIG, sender: "SpectrumWeb" });
    expect(new URLSearchParams(must(fetcher.mock.calls[0], "first sms call")[1].body).get("From")).toBe("SpectrumWeb");
    await sendSms("61412345678", "hi", CONFIG);
    expect(new URLSearchParams(must(fetcher.mock.calls[1], "second sms call")[1].body).get("From")).toBe("+61412000000");
  });

  it("aborts the provider call after the budget it is given", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((_url: string, init: RequestInit) => new Promise((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(init.signal?.reason)))),
    );
    expect(await sendSms("61412345678", "hi", CONFIG, undefined, 1)).toEqual({ ok: false, status: 0, reason: "TimeoutError", blocked: false });
  });

  it("posts the real builders with the STOP suffix unmodified", async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(Response.json({ sid: "SM123", status: "queued" }, { status: 201 })));
    vi.stubGlobal("fetch", fetcher);
    const token = "ab".repeat(16);
    for (const text of [
      smsInviteText(`https://www.spectrumweb.co/meeting/${token}`),
      smsPlanPdfText(`https://www.spectrumweb.co/meeting/${token}/plan.pdf`),
    ]) {
      expect(text.endsWith(SMS_OPTOUT_SUFFIX)).toBe(true);
      fetcher.mockClear();
      expect(await sendSms("61412345678", text, CONFIG)).toEqual({ ok: true, id: "SM123" });
      expect(new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body)).get("Body")).toBe(text);
    }
  });

  it("reports provider rejections and network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ code: 21211, message: "Invalid To" }, { status: 400 })));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 400, reason: "Invalid To", blocked: false });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ message: "Authenticate" }, { status: 401 })));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 401, reason: "Authenticate", blocked: false });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({ ok: false, status: 0, reason: "TypeError", blocked: false });
  });

  it("reports an unsubscribed recipient as blocked", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ code: 21610, message: "Attempt to send to unsubscribed recipient" }, { status: 400 })),
    );
    expect(await sendSms("61412345678", "hi", CONFIG)).toEqual({
      ok: false,
      status: 400,
      reason: "Attempt to send to unsubscribed recipient",
      blocked: true,
    });
  });
});

describe("non-OTP templates", () => {
  it("detects non-GSM text and STOP words", () => {
    expect(smsSegments("caf\u00e9 \u2615")).toBe(null);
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

  it("keeps the invite text name-free and inside one GSM segment", () => {
    const token = "ab".repeat(16);
    const text = smsInviteText(`https://www.spectrumweb.co/meeting/${token}`);
    expect(text).toBe(`Your Spectrum Web Co meeting is booked: https://www.spectrumweb.co/meeting/${token}${SMS_OPTOUT_SUFFIX}`);
    expect(text).not.toContain("Hi ");
    expect(text.endsWith(SMS_OPTOUT_SUFFIX)).toBe(true);
    expect(text.length).toBe(129);
    expect(smsSegments(text)).toBe(1);
    expect(smsFitsBudget(text, 1)).toBe(true);

  });

  it("keeps the plan link text name-free and inside one GSM segment", () => {
    const token = "ab".repeat(16);
    const text = smsPlanPdfText(`https://www.spectrumweb.co/meeting/${token}/plan.pdf`);
    expect(text).toBe(
      `Your Spectrum Web Co build plan is ready: https://www.spectrumweb.co/meeting/${token}/plan.pdf${SMS_OPTOUT_SUFFIX}`,
    );
    expect(text).not.toContain("Hi ");
    expect(text.length).toBe(140);
    expect(smsSegments(text)).toBe(1);
    expect(smsFitsBudget(text, 1)).toBe(true);
  });

  it("flags over-budget and non-GSM invite input so the call site can skip", () => {
    const longUrl = `https://www.spectrumweb.co/meeting/${"cdefgh34".repeat(9)}`;
    const long = smsInviteText(longUrl);
    expect(long.length).toBeGreaterThan(160);
    expect(smsSegments(long)).toBe(2);
    expect(smsFitsBudget(long, 1)).toBe(false);
    const unicode = smsInviteText(`https://www.spectrumweb.co/meeting/caf\u00e9-${"ab".repeat(16)}`);
    expect(smsSegments(unicode)).toBe(null);
    expect(smsFitsBudget(unicode, 1)).toBe(false);
  });

  it("carries the /meeting/<token> link in one GSM-7 segment with the STOP suffix", () => {
    const token = "ab".repeat(16);
    const text = smsInviteText(`https://www.spectrumweb.co/meeting/${token}`);
    expect(text).toMatch(/\/meeting\/[a-f0-9]{32}/);
    expect(smsSegments(text)).toBe(1);
    expect(text.endsWith(SMS_OPTOUT_SUFFIX)).toBe(true);
    expect(text).not.toContain("Priya");
    expect(text).not.toContain("Jordan");
  });

  it("holds quiet hours overnight in Sydney", () => {
    expect(smsQuietHours(new Date("2026-10-09T03:00:00Z"))).toBe(false);
    expect(smsQuietHours(new Date("2026-10-09T12:00:00Z"))).toBe(true);
    expect(smsQuietHours(new Date("2026-10-08T20:30:00Z"))).toBe(true);
  });

  it("fails closed as quiet when the runtime has no Sydney tz data (sydneyHour null)", () => {
    const spy = vi.spyOn(Intl, "DateTimeFormat").mockImplementation((() => {
      throw new Error("no tz data");
    }) as unknown as typeof Intl.DateTimeFormat);
    try {
      expect(smsQuietHours(new Date("2026-10-09T03:00:00Z"))).toBe(true);
    } finally {
      spy.mockRestore();
    }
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
    const text = smsOptinText({ code: "4821", variant: "meeting" });
    expect(text).toBe(
      `Spectrum Web Co: reply YES 4821 to get your meeting link by text. If you did not book with us, ignore this.${SMS_OPTOUT_SUFFIX}`,
    );
    expect(text).toContain("Spectrum Web Co");
    expect(text).toContain("YES");
    expect(text).not.toMatch(/http/);
    expect(text.split(SMS_OPTOUT_SUFFIX)[0].replace("4821", "")).not.toMatch(/[0-9$/]/);
    expect(text.length).toBe(129);
    expect(smsSegments(text)).toBe(1);
    expect(smsFitsBudget(text, 1)).toBe(true);
  });

  it("keeps the plan-only confirmation to one link-free GSM-7 segment", () => {
    const text = smsOptinText({ code: "4821", variant: "plan" });
    expect(text).toBe(
      `Spectrum Web Co: reply YES 4821 to get your Build Plan link by text. If you did not book with us, ignore this.${SMS_OPTOUT_SUFFIX}`,
    );
    expect(text).toContain("Spectrum Web Co");
    expect(text).toContain("YES");
    expect(text).toContain("Build Plan");
    expect(text).not.toMatch(/http/);
    expect(text.split(SMS_OPTOUT_SUFFIX)[0].replace("4821", "")).not.toMatch(/[0-9$/]/);
    expect(text.length).toBe(132);
    expect(smsSegments(text)).toBe(1);
    expect(smsFitsBudget(text, 1)).toBe(true);
  });

  it("accepts a YES that echoes the four-digit code, and nothing else", () => {
    for (const text of ["yes 4821", " Yes! 4821 ", "y 4821", "Y 4821.", "yes-4821", "yes4821"]) {
      expect(yesCode(text), text).toBe("4821");
    }
    for (const text of ["YES", "yes", "y", "yes please 4821", "yeah 4821", "yes 48210", "yes 482", "4821", "yes stop 4821", "stop", ""]) {
      expect(yesCode(text), text).toBeNull();
    }
  });

  it("keeps price, date, effort and team size off the consent surfaces", () => {
    expect(BANNED.test(booking.states.smsOptIn.hint)).toBe(false);
    expect(BANNED.test(smsOptinText({ code: "4821", variant: "meeting" }))).toBe(false);
    expect(BANNED.test(smsOptinText({ code: "4821", variant: "plan" }))).toBe(false);
    expect(SAY.smsConsent).toBe("I can only text a number you've confirmed by replying YES to our text. Ove confirms it in writing.");
    expect(BANNED.test(SAY.smsConsent)).toBe(false);
  });
});

describe("sms opt-out suffix", () => {
  it("is the literal STOP instruction Twilio sends", () => {
    expect(SMS_OPTOUT_SUFFIX).toBe(" Reply STOP to opt out");
    expect(smsSegments(SMS_OPTOUT_SUFFIX)).toBe(1);
  });

  it("is already the budgeted text, with no hidden expansion", () => {
    const token = "ab".repeat(16);
    for (const text of [
      smsInviteText(`https://www.spectrumweb.co/meeting/${token}`),
      smsPlanPdfText(`https://www.spectrumweb.co/meeting/${token}/plan.pdf`),
    ]) {

      expect(text.endsWith(SMS_OPTOUT_SUFFIX)).toBe(true);
      expect(/^[\x20-\x7E]*$/.test(text)).toBe(true);
    }
  });
});