// Pure and client-safe: every function takes `now` in milliseconds, so the clock belongs to the caller.

// UX only; the real values are the Supabase dashboard (OTP length 6, expiry 300 s) and its per-user limit of one
// code every 60 s. The dashboard length must stay 6 or SMS_OTP_LENGTH changes with it. A test pins the expiry to
// the "expires in N minutes" in the text lib/sms.ts sends.
export const SMS_OTP_LENGTH = 6;
export const SMS_OTP_EXPIRY_SECONDS = 300;
export const SMS_RESEND_SECONDS = 60;
// The server limit is Supabase's per-IP /verify limit; this counter only stops a visitor guessing blindly.
export const SMS_MAX_ATTEMPTS = 5;

const MAX_RETRY_SECONDS = 3600;

// A pasted "482 915", "482-915" or an autofilled "G-482915" all become 482915. The input must not carry
// maxLength, or a browser would cut a spaced paste before this runs.
export function normalizeCode(input: string): string {
  return input.normalize("NFKC").replace(/\D/g, "").slice(0, SMS_OTP_LENGTH);
}

// auth-js exposes no Retry-After header on AuthApiError, so the wait comes from GoTrue's wording
// ("...you can only request this after 42 seconds"). Best effort: null when the message has no number.
export function parseRetryAfter(message: string | undefined): number | null {
  const seconds = Number(/after\s+(\d{1,6})\s+seconds?/i.exec(message ?? "")?.[1]);
  return Number.isFinite(seconds) && seconds >= 1 ? Math.min(seconds, MAX_RETRY_SECONDS) : null;
}

export type OtpStep = "entry" | "sending" | "code" | "verifying";

export type OtpState = {
  step: OtpStep;
  // E.164, in memory only: never stored, logged or put in a URL.
  phone: string | null;
  sentAt: number | null;
  resendAvailableAt: number;
  expiresAt: number | null;
  attempts: number;
  locked: boolean;
  // Where a failed send goes back to.
  returnTo: "entry" | "code";
};

export const initialOtp: OtpState = { step: "entry", phone: null, sentAt: null, resendAvailableAt: 0, expiresAt: null, attempts: 0, locked: false, returnTo: "entry" };

export type OtpEvent =
  | { type: "send_started"; phone: string }
  | { type: "send_succeeded" }
  | { type: "send_failed"; retryAfterSeconds?: number }
  // The code step of a flow whose send happened before this panel mounted: the clock of that send is unknown.
  | { type: "restore"; phone: string }
  | { type: "verify_started" }
  // "other" is a network or server failure: the guess was not judged, so it costs no attempt.
  | { type: "verify_failed"; kind: "invalid" | "expired" | "other" }
  | { type: "edit_number" };

export function reduceOtp(state: OtpState, event: OtpEvent, now: number): OtpState {
  switch (event.type) {
    case "send_started":
      if (state.step === "sending" || state.step === "verifying") return state;
      return { ...state, step: "sending", phone: event.phone, returnTo: state.step === "code" ? "code" : "entry" };
    case "send_succeeded":
      return {
        ...state,
        step: "code",
        sentAt: now,
        resendAvailableAt: now + SMS_RESEND_SECONDS * 1000,
        expiresAt: now + SMS_OTP_EXPIRY_SECONDS * 1000,
        attempts: 0,
        locked: false,
        returnTo: "code",
      };
    case "send_failed":
      return {
        ...state,
        step: state.returnTo,
        resendAvailableAt: event.retryAfterSeconds === undefined ? state.resendAvailableAt : now + event.retryAfterSeconds * 1000,
      };
    case "restore":
      return { ...initialOtp, step: "code", phone: event.phone, returnTo: "code" };
    case "verify_started":
      return state.step === "code" ? { ...state, step: "verifying" } : state;
    case "verify_failed": {
      const attempts = event.kind === "invalid" ? state.attempts + 1 : state.attempts;
      return {
        ...state,
        step: "code",
        attempts,
        locked: state.locked || attempts >= SMS_MAX_ATTEMPTS,
        expiresAt: event.kind === "expired" ? now : state.expiresAt,
      };
    }
    case "edit_number":
      return initialOtp;
  }
}

const seconds = (ms: number) => Math.max(0, Math.ceil(ms / 1000));

export function resendInSeconds(state: OtpState, now: number): number {
  return seconds(state.resendAvailableAt - now);
}

// Null before a send, and for a restored code step whose send time is unknown.
export function expiresInSeconds(state: OtpState, now: number): number | null {
  return state.expiresAt === null ? null : seconds(state.expiresAt - now);
}

export function isExpired(state: OtpState, now: number): boolean {
  return state.expiresAt !== null && now >= state.expiresAt;
}

export function attemptsLeft(state: OtpState): number {
  return Math.max(0, SMS_MAX_ATTEMPTS - state.attempts);
}

export function canVerify(state: OtpState, code: string, now: number): boolean {
  return state.step === "code" && !state.locked && !isExpired(state, now) && code.length === SMS_OTP_LENGTH;
}

export function canResend(state: OtpState, now: number): boolean {
  const idle = state.step === "code" || (state.step === "entry" && state.phone !== null);
  return idle && now >= state.resendAvailableAt;
}
