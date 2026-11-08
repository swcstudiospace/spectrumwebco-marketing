import { describe, expect, it } from "vitest";
import { authMessages } from "../core/catalog";
import { describe as describeFailure } from "../core/errors";
import { smsCodes, type SmsCode } from "./codes";
import { smsFailure, type SmsStep } from "./errors";
import { SMS_RESEND_SECONDS } from "./otp";

type Shape = { message?: string; status?: number; code?: string; name?: string };

const RATE_LIMIT = "For security purposes, you can only request this after 42 seconds.";

describe("smsFailure", () => {
  const rows: [string, Shape, SmsStep, string, number | undefined][] = [
    ["provider disabled", { code: "phone_provider_disabled", status: 400 }, "send", "sms_unavailable", undefined],
    ["provider send failed", { code: "sms_send_failed", status: 500 }, "send", "sms_unavailable", undefined],
    ["otp disabled", { code: "otp_disabled", status: 400 }, "send", "sms_unavailable", undefined],
    ["sms rate limit with seconds", { code: "over_sms_send_rate_limit", status: 429, message: RATE_LIMIT }, "send", "rate_limited", 42],
    ["sms rate limit without seconds", { code: "over_sms_send_rate_limit", status: 429, message: "Too many" }, "send", "rate_limited", SMS_RESEND_SECONDS],
    ["request rate limit", { code: "over_request_rate_limit", status: 429, message: RATE_LIMIT }, "verify", "rate_limited", 42],
    ["bare 429", { status: 429 }, "send", "rate_limited", SMS_RESEND_SECONDS],
    ["captcha", { code: "captcha_failed", status: 400 }, "send", "captcha_failed", undefined],
    ["invalid phone on send", { code: "validation_failed", status: 400 }, "send", "invalid_phone", undefined],
    ["invalid token on verify", { code: "validation_failed", status: 400 }, "verify", "otp_invalid", undefined],
    ["bare 403 on verify", { status: 403 }, "verify", "otp_invalid", undefined],
    ["bare 400 on verify", { status: 400 }, "verify", "otp_invalid", undefined],
    ["bare 500", { status: 500 }, "send", "unexpected", undefined],
    ["bare 403 on send is not a wrong code", { status: 403 }, "send", "unexpected", undefined],
    ["failed fetch", { name: "AuthRetryableFetchError", message: "Failed to fetch", status: 0 }, "send", "network", undefined],
    ["timeout", { name: "TimeoutError" }, "verify", "timeout", undefined],
  ];

  it.each(rows)("%s", async (_name, error, step, code, retryAfterSeconds) => {
    const result = await smsFailure(error, step);
    expect(result.code).toBe(code);
    expect(result.method).toBe("phone");
    expect(result.retryAfterSeconds).toBe(retryAfterSeconds);
  });

  it("tells a wrong code from an expired one with the client clock", async () => {
    const error = { code: "otp_expired", status: 403, message: "Token has expired or is invalid" };
    expect((await smsFailure(error, "verify")).code).toBe("otp_invalid");
    expect((await smsFailure(error, "verify", { clientExpired: false })).code).toBe("otp_invalid");
    expect((await smsFailure(error, "verify", { clientExpired: true })).code).toBe("otp_expired");
  });

  it("reports offline whatever the error", async () => {
    expect((await smsFailure({ code: "sms_send_failed" }, "send", { online: false })).code).toBe("offline");
  });

  it("copes with values that are not error objects", async () => {
    for (const value of [undefined, null, "boom", 7]) expect((await smsFailure(value, "send")).code).toBe("unexpected");
  });

  it("carries a fresh reference every time", async () => {
    const refs = new Set<string>();
    for (let i = 0; i < 5; i += 1) refs.add((await smsFailure({ status: 500 }, "send")).ref);
    expect(refs.size).toBe(5);
    for (const ref of refs) expect(ref).not.toBe("");
  });
});

describe("text sign-in messages", () => {
  it.each([...smsCodes])("%s is an error that never leaves a dead end", (code: SmsCode) => {
    const message = authMessages[code];
    expect(message.tone).toBe("error");
    expect(message.text).not.toBe("");
    if (!message.retryable) expect(message.action?.kind).toBeDefined();
  });

  it("offers another method when text itself is unavailable", () => {
    const message = authMessages.sms_unavailable;
    expect(message.retryable).toBe(false);
    expect(message.action?.kind).toBe("other_method");
  });

  it("shows the wait on a rate limit instead of the generic action", async () => {
    const message = describeFailure(await smsFailure({ status: 429, message: RATE_LIMIT }, "send"));
    expect(message?.action?.kind).toBe("wait");
    expect(message?.action?.label).toContain("42");
  });
});
