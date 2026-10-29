import type { AuthErrorCode } from "./errors";
import type { AuthFailure, AuthFlowPhase, AuthFlowState, AuthMethod } from "./types";

export type FlowEvent =
  | { type: "begin"; method: AuthMethod }
  // The browser is leaving for a provider or a wallet; the page may be gone before the next event.
  | { type: "handoff" }
  | { type: "returning"; method?: AuthMethod }
  | { type: "succeed" }
  // A request finished with an announcement and no navigation (a link or a code was sent).
  | { type: "settle" }
  | { type: "fail"; failure: AuthFailure }
  | { type: "cancel" }
  | { type: "reset" };

export const initialFlow: AuthFlowState = { phase: "idle" };

// "success" counts as busy: the page is about to navigate and a second tap must not start another flow.
export function isBusy(state: AuthFlowState): boolean {
  return state.phase === "initiating" || state.phase === "handoff" || state.phase === "returning" || state.phase === "success";
}

const PHASE_BY_CODE: Partial<Record<AuthErrorCode, AuthFlowPhase>> = {
  rate_limited: "rate_limited",
  not_configured: "not_configured",
  unsupported_env: "unsupported_env",
  timeout: "timeout",
  offline: "offline",
  cancelled: "cancelled",
};

export function phaseForCode(code: AuthErrorCode): AuthFlowPhase {
  return PHASE_BY_CODE[code] ?? "unexpected";
}

export function reduceFlow(state: AuthFlowState, event: FlowEvent): AuthFlowState {
  switch (event.type) {
    case "begin":
      return isBusy(state) ? state : { phase: "initiating", method: event.method };
    case "handoff":
      return state.phase === "initiating" ? { ...state, phase: "handoff" } : state;
    case "returning":
      if (state.phase !== "idle" && state.phase !== "handoff") return state;
      return { phase: "returning", ...((event.method ?? state.method) ? { method: event.method ?? state.method } : {}) };
    case "succeed":
      return state.phase === "initiating" || state.phase === "handoff" || state.phase === "returning" ? { ...state, phase: "success" } : state;
    case "settle":
      return state.phase === "initiating" ? { phase: "idle", ...(state.method ? { method: state.method } : {}) } : state;
    case "fail":
      return { phase: phaseForCode(event.failure.code), ...(event.failure.method ? { method: event.failure.method } : {}), failure: event.failure };
    case "cancel":
      return state.phase === "initiating" || state.phase === "handoff" ? { ...state, phase: "cancelled" } : state;
    case "reset":
      return initialFlow;
  }
}
