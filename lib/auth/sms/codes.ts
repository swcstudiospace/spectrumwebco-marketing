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
// wallet lane; the method in the error context picks which one applies, and lib/auth/sms/errors.ts
// overrides it for the verify step. phone_provider_disabled would be a common not_configured, but a
// phone key that is live in the settings and then refused is the visitor's "text is unavailable".
export const supabaseCodes: Partial<Record<string, SmsCode>> = {
  phone_provider_disabled: "sms_unavailable",
  otp_disabled: "sms_unavailable",
  sms_send_failed: "sms_unavailable",
  otp_expired: "otp_expired",
  captcha_failed: "captcha_failed",
  validation_failed: "invalid_phone",
};
