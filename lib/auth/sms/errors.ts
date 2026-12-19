import { failure, fromSupabaseError } from "@/lib/auth/core/errors";
import type { AuthFailure } from "@/lib/auth/core/types";
import { supabaseCodes } from "./codes";
import { SMS_RESEND_SECONDS, parseRetryAfter } from "./otp";

export type SmsStep = "send" | "verify";

export type SmsFailureOptions = {
  online?: boolean;
  // GoTrue answers a wrong code and an expired one alike (403 otp_expired); only the client clock can tell.
  clientExpired?: boolean;
};

const RATE_LIMIT_CODES = ["over_sms_send_rate_limit", "over_request_rate_limit"];

type ErrorShape = { message?: unknown; status?: unknown; code?: unknown };

// Text sign-in failures. Message text is read only to take the retry wait out of a rate-limit answer. Async because
// the last fallback can be a wallet code, whose table is loaded on demand.
export async function smsFailure(error: unknown, step: SmsStep, options: SmsFailureOptions = {}): Promise<AuthFailure> {
  const shaped = (error && typeof error === "object" ? error : {}) as ErrorShape;
  const code = typeof shaped.code === "string" ? shaped.code : undefined;
  const status = typeof shaped.status === "number" ? shaped.status : undefined;
  const message = typeof shaped.message === "string" ? shaped.message : undefined;

  if (options.online === false) return failure("offline", "phone");
  if (status === 429 || (code && RATE_LIMIT_CODES.includes(code))) return failure("rate_limited", "phone", parseRetryAfter(message) ?? SMS_RESEND_SECONDS);
  if (code === "validation_failed") return failure(step === "send" ? "invalid_phone" : "otp_invalid", "phone");
  if (step === "verify" && code === "otp_expired") return failure(options.clientExpired ? "otp_expired" : "otp_invalid", "phone");
  const mapped = code ? supabaseCodes[code] : undefined;
  if (mapped) return failure(mapped, "phone");
  if (step === "verify" && !code && (status === 400 || status === 401 || status === 403)) return failure("otp_invalid", "phone");
  return fromSupabaseError(error, { method: "phone" });
}
