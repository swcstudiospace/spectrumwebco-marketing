import { failure } from "./core/errors";
import type { PendingFlow } from "./core/pending";
import type { AuthFailure, AuthFlowState } from "./core/types";
import { isOAuthProvider } from "./oauth/start";

// Google and X finish on the server, so nothing on the client ever sees a success and the record the tap saved is
// still there when the member signs out and opens /login again. A return from a provider arrives as a back,
// forward or reload navigation; a fresh navigation is a new visit, so the leftover is dropped instead of shown as
// a "you came back without finishing" hint.
export function isLeftoverOAuthRecord(pending: PendingFlow | null, navigationType: string | undefined): boolean {
  return pending !== null && isOAuthProvider(pending.method) && navigationType === "navigate";
}

// The page left for a provider or a wallet app and is visible again, but the record that would resume the flow is
// gone or expired: nothing will ever finish it, so it ends with the lane's timeout code instead of staying busy.
export function stuckHandoffFailure(state: AuthFlowState, pending: PendingFlow | null): AuthFailure | null {
  if (state.phase !== "handoff" || pending) return null;
  return failure(state.method === "wallet" ? "connection_timeout" : "interrupted_flow", state.method);
}

// The recovery route answers 200 whatever the address, and 429 with no body once an address is over its limit.
export function recoveryFailure(status: number): AuthFailure | null {
  if (status >= 200 && status < 300) return null;
  return failure(status === 429 ? "rate_limited" : "unexpected", "recovery");
}
