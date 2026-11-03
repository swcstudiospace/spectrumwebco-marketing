import type { AuthErrorCode } from "./errors";

// One source for the method ids so the pending-flow schema and the event route share it.
export const AUTH_METHOD_IDS = ["google", "x", "email", "phone", "wallet", "recovery"] as const;
export type AuthMethod = (typeof AUTH_METHOD_IDS)[number];

export type AuthFlowPhase =
  | "idle"
  | "initiating"
  | "handoff"
  | "returning"
  | "success"
  | "cancelled"
  | "timeout"
  | "offline"
  | "rate_limited"
  | "not_configured"
  | "unsupported_env"
  | "unexpected";

// Optional keys stay absent rather than undefined: an AuthFailure crosses from the server page to a client component as a prop.
// `message` is set only for a wallet failure the server resolved: its copy then travels with the failure, so the client never loads the wallet catalog to show it.
export type AuthFailure = { code: AuthErrorCode; method?: AuthMethod; ref: string; retryAfterSeconds?: number; message?: AuthMessage };
export type AuthFlowState = { phase: AuthFlowPhase; method?: AuthMethod; failure?: AuthFailure };
export type AuthAction = {
  kind: "retry" | "other_method" | "open_browser" | "open_wallet" | "unlock_wallet" | "wait" | "none";
  label: string;
};
export type AuthMessage = { text: string; tone: "ok" | "error" | "neutral"; action?: AuthAction; retryable: boolean };
