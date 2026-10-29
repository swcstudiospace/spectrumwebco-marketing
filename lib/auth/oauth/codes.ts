// Google and X; the allow-list for the start route's path segment and the callback's attribution parameter.
export const OAUTH_PROVIDERS = ["google", "x"] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

export const oauthCodes = ["interrupted_flow", "provider_error", "email_needs_verification", "signup_disabled", "callback_invalid"] as const;
export type OAuthCode = (typeof oauthCodes)[number];

// Supabase Auth error codes (AuthError.code) for the Google, X and email-link lane.
export const supabaseCodes: Partial<Record<string, OAuthCode>> = {
  flow_state_not_found: "interrupted_flow",
  flow_state_expired: "interrupted_flow",
  pkce_code_verifier_not_found: "interrupted_flow",
  bad_oauth_state: "callback_invalid",
  bad_oauth_callback: "callback_invalid",
  provider_email_needs_verification: "email_needs_verification",
  signup_disabled: "signup_disabled",
  // An expired or already-used email link; the sms lane owns the same code for text codes, picked by method.
  otp_expired: "callback_invalid",
};

// GoTrue error_code and OAuth `error` values that arrive as callback query parameters.
export const callbackCodes: Partial<Record<string, OAuthCode | "cancelled">> = {
  ...supabaseCodes,
  access_denied: "cancelled",
  server_error: "provider_error",
  temporarily_unavailable: "provider_error",
  unauthorized_client: "provider_error",
  invalid_scope: "provider_error",
  unexpected_failure: "provider_error",
  invalid_request: "callback_invalid",
};
