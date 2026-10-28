export const smsCodes = [
  "invalid_phone",
  "country_unsupported",
  "otp_expired",
  "otp_invalid",
  "otp_attempts_exceeded",
  "sms_unavailable",
  "captcha_failed",
] as const;
export type SmsCode = (typeof smsCodes)[number];

// Supabase Auth error codes (AuthError.code) for text sign-in. validation_failed also appears in the
// wallet lane; the method in the error context picks which one applies.
export const supabaseCodes: Partial<Record<string, SmsCode>> = {
  otp_expired: "otp_expired",
  otp_disabled: "sms_unavailable",
  sms_send_failed: "sms_unavailable",
  captcha_failed: "captcha_failed",
  validation_failed: "invalid_phone",
};
