"use client";

import { useCallback, useMemo, useReducer, useRef, useState } from "react";
import { authMessages, describe } from "./errors";
import { initialFlow, isBusy, reduceFlow } from "./flow";
import { workingMessage } from "./messages";
import { reportAuthEvent } from "./report";
import type { AuthFailure, AuthFlowState, AuthMethod } from "./types";

export type AuthStatusValue = { text: string; tone: "ok" | "error" | "neutral"; ref?: string };

export type AuthFlow = {
  state: AuthFlowState;
  // What the one live region says.
  status: AuthStatusValue | null;
  busy: boolean;
  // False when a flow is already running, so a second tap that lands before React re-renders is ignored.
  begin: (method: AuthMethod) => boolean;
  handoff: () => void;
  fail: (failure: AuthFailure) => void;
  succeed: () => void;
  // A request ended with an announcement and no navigation (link sent, code sent).
  settle: (message: { text: string; tone: "ok" | "neutral" }) => void;
  cancel: () => void;
  reset: () => void;
};

function statusOf(failure: AuthFailure): AuthStatusValue {
  const { text, tone } = describe(failure);
  return { text, tone, ref: failure.ref };
}

// `initial` seeds the screen from /login?error=... without reporting: the server already logged it.
export function useAuthFlow(initial?: AuthFailure): AuthFlow {
  const [state, dispatch] = useReducer(reduceFlow, initial, (seed) => (seed ? reduceFlow(initialFlow, { type: "fail", failure: seed }) : initialFlow));
  const [status, setStatus] = useState<AuthStatusValue | null>(() => (initial ? statusOf(initial) : null));
  // Mirrors isBusy synchronously: state only updates on the next render.
  const busyRef = useRef(false);
  const methodRef = useRef<AuthMethod | undefined>(undefined);

  const begin = useCallback((method: AuthMethod) => {
    if (busyRef.current) return false;
    busyRef.current = true;
    methodRef.current = method;
    dispatch({ type: "begin", method });
    setStatus({ text: workingMessage.text, tone: workingMessage.tone });
    reportAuthEvent({ event: "sign_in", method, outcome: "start" });
    return true;
  }, []);
  const handoff = useCallback(() => dispatch({ type: "handoff" }), []);
  const fail = useCallback((failure: AuthFailure) => {
    busyRef.current = false;
    dispatch({ type: "fail", failure });
    setStatus(statusOf(failure));
    reportAuthEvent({ event: "sign_in", ...(failure.method ? { method: failure.method } : {}), outcome: "failure", code: failure.code, ref: failure.ref });
  }, []);
  // Stays busy: the page is about to navigate.
  const succeed = useCallback(() => {
    dispatch({ type: "succeed" });
    reportAuthEvent({ event: "sign_in", ...(methodRef.current ? { method: methodRef.current } : {}), outcome: "success" });
  }, []);
  const settle = useCallback((message: { text: string; tone: "ok" | "neutral" }) => {
    busyRef.current = false;
    dispatch({ type: "settle" });
    setStatus(message);
  }, []);
  const cancel = useCallback(() => {
    busyRef.current = false;
    dispatch({ type: "cancel" });
    setStatus({ text: authMessages.cancelled.text, tone: authMessages.cancelled.tone });
    reportAuthEvent({ event: "sign_in", ...(methodRef.current ? { method: methodRef.current } : {}), outcome: "cancel" });
  }, []);
  const reset = useCallback(() => {
    busyRef.current = false;
    dispatch({ type: "reset" });
    setStatus(null);
  }, []);

  return useMemo(
    () => ({ state, status, busy: isBusy(state), begin, handoff, fail, succeed, settle, cancel, reset }),
    [state, status, begin, handoff, fail, succeed, settle, cancel, reset],
  );
}
