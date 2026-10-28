import { describe, expect, it } from "vitest";
import { SMS_CODE_MINUTES } from "@/lib/sms";
import {
  SMS_MAX_ATTEMPTS,
  SMS_OTP_EXPIRY_SECONDS,
  SMS_OTP_LENGTH,
  SMS_RESEND_SECONDS,
  attemptsLeft,
  canResend,
  canVerify,
  expiresInSeconds,
  initialOtp,
  isExpired,
  normalizeCode,
  parseRetryAfter,
  reduceOtp,
  resendInSeconds,
  type OtpEvent,
  type OtpState,
} from "./otp";

const PHONE = "+61412345678";
const T0 = 1_000_000;
const CODE = "482915";

function run(events: OtpEvent[], start: OtpState = initialOtp, at = T0): OtpState {
  return events.reduce((state, event) => reduceOtp(state, event, at), start);
}

const sent = () => run([{ type: "send_started", phone: PHONE }, { type: "send_succeeded" }]);

describe("constants", () => {
  it("keep the client expiry equal to the minutes the text promises", () => {
    expect(SMS_OTP_EXPIRY_SECONDS).toBe(SMS_CODE_MINUTES * 60);
  });
});

describe("normalizeCode", () => {
  it.each([
    ["482 915", CODE],
    ["482-915", CODE],
    ["G-482915", CODE],
    ["\uFF14\uFF18\uFF12\uFF19\uFF11\uFF15", CODE],
    ["482915", CODE],
    ["4829151234", CODE],
    ["abc", ""],
    ["", ""],
  ])("turns %j into %j", (input, expected) => {
    expect(normalizeCode(input)).toBe(expected);
  });

  it("never returns more digits than the code has", () => {
    expect(normalizeCode("1".repeat(40))).toHaveLength(SMS_OTP_LENGTH);
  });
});

describe("parseRetryAfter", () => {
  it("reads the seconds from the GoTrue wording", () => {
    expect(parseRetryAfter("For security purposes, you can only request this after 42 seconds.")).toBe(42);
    expect(parseRetryAfter("request this after 1 second")).toBe(1);
  });

  it("returns null when there is no usable number", () => {
    expect(parseRetryAfter("Too many requests")).toBeNull();
    expect(parseRetryAfter("request this after 0 seconds")).toBeNull();
    expect(parseRetryAfter(undefined)).toBeNull();
  });

  it("clamps an absurd wait", () => {
    expect(parseRetryAfter("you can only request this after 99999 seconds")).toBe(3600);
  });
});

describe("send", () => {
  it("opens the code step with a cooldown and an expiry", () => {
    const state = sent();
    expect(state).toMatchObject({ step: "code", phone: PHONE, attempts: 0, locked: false, sentAt: T0 });
    expect(expiresInSeconds(state, T0)).toBe(SMS_OTP_EXPIRY_SECONDS);
  });

  it("allows a resend after exactly the cooldown", () => {
    const state = sent();
    expect(canResend(state, T0 + (SMS_RESEND_SECONDS - 1) * 1000)).toBe(false);
    expect(resendInSeconds(state, T0 + (SMS_RESEND_SECONDS - 1) * 1000)).toBe(1);
    expect(canResend(state, T0 + SMS_RESEND_SECONDS * 1000)).toBe(true);
    expect(resendInSeconds(state, T0 + SMS_RESEND_SECONDS * 1000)).toBe(0);
  });

  it("does not offer a resend while a request is in flight", () => {
    const sending = reduceOtp(sent(), { type: "send_started", phone: PHONE }, T0 + 90_000);
    expect(sending.step).toBe("sending");
    expect(canResend(sending, T0 + 90_000)).toBe(false);
  });

  it("returns a failed first send to the entry step with the number kept for a retry", () => {
    const failed = run([{ type: "send_started", phone: PHONE }, { type: "send_failed" }]);
    expect(failed.step).toBe("entry");
    expect(failed.phone).toBe(PHONE);
    expect(canResend(failed, T0)).toBe(true);
  });

  it("returns a failed resend to the code step", () => {
    const state = sent();
    const failed = run([{ type: "send_started", phone: PHONE }, { type: "send_failed" }], state, T0 + 90_000);
    expect(failed.step).toBe("code");
    expect(failed.expiresAt).toBe(state.expiresAt);
  });

  it("seeds the cooldown from a rate limit answer", () => {
    const limited = run([{ type: "send_started", phone: PHONE }, { type: "send_failed", retryAfterSeconds: 42 }]);
    expect(canResend(limited, T0 + 41_000)).toBe(false);
    expect(canResend(limited, T0 + 42_000)).toBe(true);
  });

  it("ignores a second send while one is running", () => {
    const sending = reduceOtp(initialOtp, { type: "send_started", phone: PHONE }, T0);
    expect(reduceOtp(sending, { type: "send_started", phone: "+61400000000" }, T0)).toBe(sending);
  });
});

describe("expiry", () => {
  it("expires at the configured time and blocks verification", () => {
    const state = sent();
    const end = T0 + SMS_OTP_EXPIRY_SECONDS * 1000;
    expect(isExpired(state, end - 1)).toBe(false);
    expect(canVerify(state, CODE, end - 1)).toBe(true);
    expect(isExpired(state, end)).toBe(true);
    expect(canVerify(state, CODE, end)).toBe(false);
    expect(expiresInSeconds(state, end + 5000)).toBe(0);
  });

  it("has no clock for a restored code step, and still lets the code be tried", () => {
    const restored = run([{ type: "restore", phone: PHONE }]);
    expect(expiresInSeconds(restored, T0)).toBeNull();
    expect(isExpired(restored, T0 + 10 ** 9)).toBe(false);
    expect(canVerify(restored, CODE, T0)).toBe(true);
    expect(canResend(restored, T0)).toBe(true);
  });

  it("marks the code expired when the server says so", () => {
    const state = reduceOtp(reduceOtp(sent(), { type: "verify_started" }, T0 + 1000), { type: "verify_failed", kind: "expired" }, T0 + 2000);
    expect(isExpired(state, T0 + 2000)).toBe(true);
    expect(state.step).toBe("code");
  });
});

describe("canVerify", () => {
  it("needs a full code", () => {
    expect(canVerify(sent(), "48291", T0)).toBe(false);
    expect(canVerify(sent(), "", T0)).toBe(false);
    expect(canVerify(sent(), CODE, T0)).toBe(true);
  });

  it("needs the code step", () => {
    expect(canVerify(initialOtp, CODE, T0)).toBe(false);
    expect(canVerify(reduceOtp(sent(), { type: "verify_started" }, T0), CODE, T0)).toBe(false);
  });
});

describe("wrong codes", () => {
  const wrong = (state: OtpState) => run([{ type: "verify_started" }, { type: "verify_failed", kind: "invalid" }], state, T0 + 1000);

  it("lock the field at the attempt limit and a new send unlocks it", () => {
    let state = sent();
    for (let n = 1; n < SMS_MAX_ATTEMPTS; n += 1) {
      state = wrong(state);
      expect(state.locked).toBe(false);
      expect(attemptsLeft(state)).toBe(SMS_MAX_ATTEMPTS - n);
    }
    state = wrong(state);
    expect(state.locked).toBe(true);
    expect(attemptsLeft(state)).toBe(0);
    expect(canVerify(state, CODE, T0 + 2000)).toBe(false);

    const again = run([{ type: "send_started", phone: PHONE }, { type: "send_succeeded" }], state, T0 + 90_000);
    expect(again).toMatchObject({ locked: false, attempts: 0 });
    expect(canVerify(again, CODE, T0 + 90_000)).toBe(true);
  });

  it("do not cost an attempt when the failure was not a judgement of the code", () => {
    const state = run([{ type: "verify_started" }, { type: "verify_failed", kind: "other" }], sent(), T0 + 1000);
    expect(state).toMatchObject({ step: "code", attempts: 0, locked: false });
  });
});

describe("edit_number", () => {
  it("forgets the number and the whole code context", () => {
    expect(reduceOtp(sent(), { type: "edit_number" }, T0 + 5000)).toEqual(initialOtp);
  });
});

describe("purity", () => {
  it("returns new objects and never mutates its input", () => {
    const events: OtpEvent[] = [
      { type: "send_started", phone: PHONE },
      { type: "send_succeeded" },
      { type: "send_failed", retryAfterSeconds: 5 },
      { type: "verify_started" },
      { type: "verify_failed", kind: "invalid" },
      { type: "edit_number" },
      { type: "restore", phone: PHONE },
    ];
    for (const event of events) {
      const state = sent();
      const frozen = JSON.stringify(state);
      const next = reduceOtp(state, event, T0 + 1000);
      expect(JSON.stringify(state)).toBe(frozen);
      expect(next).not.toBe(state);
    }
  });
});
