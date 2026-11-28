"use client";

import { useCallback, useMemo, useReducer, useRef, useState } from "react";
import { describe, describeLazy } from "./errors";
import { initialFlow, isBusy, reduceFlow } from "./flow";
import { commonMessages, workingMessage } from "./messages";
import { reportAuthEvent } from "./report";
import type { AuthFailure, AuthFlowState, AuthMessage, AuthMethod } from "./types";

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
  settle: (message: { text: string; tone: AuthStatusValue["tone"] }) => void;
  cancel: () => void;
  reset: () => void;
};

function statusFrom(failure: AuthFailure, message: Pick<AuthMessage, "text" | "tone">): AuthStatusValue {
  return { text: message.text, tone: message.tone, ref: failure.ref };
}

// `initial` seeds the screen from /login?error=... without reporting: the server already logged it. The server
// attaches the copy of a wallet failure (lib/auth/core/login-failure.ts), so a seed always has its copy here.
export function useAuthFlow(initial?: AuthFailure): AuthFlow {
  const [state, dispatch] = useReducer(reduceFlow, initial, (seed) => (seed ? reduceFlow(initialFlow, { type: "fail", failure: seed }) : initialFlow));
  const [status, setStatusNow] = useState<AuthStatusValue | null>(() => {
    if (!initial) return null;
    const copy = describe(initial);
    if (!copy) throw new Error(`seeded failure ${initial.code} arrived without its copy`);
    return statusFrom(initial, copy);
  });
  // Every status change goes through setStatus. A copy still loading for an earlier failure is dropped when a newer
  // status lands, so it cannot overwrite it.
  const statusGen = useRef(0);
  const setStatus = useCallback((next: AuthStatusValue | null) => {
    statusGen.current += 1;
    setStatusNow(next);
  }, []);
  // Mirrors isBusy synchronously: state only updates on the next render.
  const busyRef = useRef(false);
  const methodRef = useRef<AuthMethod | undefined>(undefined);

  // Copy that is already here shows at once. A runtime wallet failure waits for the wallet catalog. If that chunk
  // cannot load, the status shows the generic unexpected message rather than nothing.
  const showFailure = useCallback(
    (failure: AuthFailure) => {
      const copy = describe(failure);
      if (copy) {
        setStatus(statusFrom(failure, copy));
        return;
      }
      const gen = statusGen.current;
      describeLazy(failure).then(
        (message) => {
          if (statusGen.current === gen) setStatus(statusFrom(failure, message));
        },
        () => {
          if (statusGen.current === gen) setStatus(statusFrom(failure, commonMessages.unexpected));
        },
      );
    },
    [setStatus],
  );

  const begin = useCallback(
    (method: AuthMethod) => {
      if (busyRef.current) return false;
      busyRef.current = true;
      methodRef.current = method;
      dispatch({ type: "begin", method });
      setStatus({ text: workingMessage.text, tone: workingMessage.tone });
      reportAuthEvent({ event: "sign_in", method, outcome: "start" });
      return true;
    },
    [setStatus],
  );
  const handoff = useCallback(() => dispatch({ type: "handoff" }), []);
  const fail = useCallback(
    (failure: AuthFailure) => {
      busyRef.current = false;
      dispatch({ type: "fail", failure });
      showFailure(failure);
      reportAuthEvent({ event: "sign_in", ...(failure.method ? { method: failure.method } : {}), outcome: "failure", code: failure.code, ref: failure.ref });
    },
    [showFailure],
  );
  // Releases busy like every other completion path: Back from /account to /login must not leave the screen inert.
  const succeed = useCallback(() => {
    busyRef.current = false;
    dispatch({ type: "succeed" });
    reportAuthEvent({ event: "sign_in", ...(methodRef.current ? { method: methodRef.current } : {}), outcome: "success" });
  }, []);
  const settle = useCallback(
    (message: { text: string; tone: AuthStatusValue["tone"] }) => {
      busyRef.current = false;
      dispatch({ type: "settle" });
      setStatus(message);
    },
    [setStatus],
  );
  const cancel = useCallback(() => {
    busyRef.current = false;
    dispatch({ type: "cancel" });
    setStatus({ text: commonMessages.cancelled.text, tone: commonMessages.cancelled.tone });
    reportAuthEvent({ event: "sign_in", ...(methodRef.current ? { method: methodRef.current } : {}), outcome: "cancel" });
  }, [setStatus]);
  const reset = useCallback(() => {
    busyRef.current = false;
    dispatch({ type: "reset" });
    setStatus(null);
  }, [setStatus]);

  return useMemo(
    () => ({ state, status, busy: isBusy(state), begin, handoff, fail, succeed, settle, cancel, reset }),
    [state, status, begin, handoff, fail, succeed, settle, cancel, reset],
  );
}
