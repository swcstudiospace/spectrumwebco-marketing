export const walletCodes = [
  "no_wallet_detected",
  "wallet_locked",
  "request_rejected",
  "request_pending",
  "connection_timeout",
  "unsupported_account",
  "signature_invalid",
  "device_clock_off",
  "wallet_server_failed",
  "wallet_env_unsupported",
  "wallet_library_failed",
] as const;
export type WalletCode = (typeof walletCodes)[number];

// Supabase Auth error codes (AuthError.code) for wallet sign-in. validation_failed also appears in the
// sms lane; the method in the error context picks which one applies. The two web3_* strings are GoTrue's
// (supabase/auth apierrors/errorcode.go) and are not in the auth-js ErrorCode union, which is why the
// table is keyed by plain strings.
export const supabaseCodes: Partial<Record<string, WalletCode>> = {
  validation_failed: "signature_invalid",
  bad_json: "signature_invalid",
  web3_provider_disabled: "wallet_server_failed",
  web3_unsupported_chain: "wallet_server_failed",
  unexpected_failure: "wallet_server_failed",
};

// EIP-1193 numeric provider error codes. Wallet-library error names are left to the wallet lane.
export const providerErrorCodes: Partial<Record<number, WalletCode | "cancelled">> = {
  4001: "request_rejected",
  4100: "wallet_locked",
  4200: "wallet_env_unsupported",
  [-32002]: "request_pending",
};
