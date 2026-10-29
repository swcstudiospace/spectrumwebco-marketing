import type { AuthErrorCode } from "./errors";
import type { AuthEventName, AuthOutcome } from "./log";
import type { AuthMethod } from "./types";

export const AUTH_EVENT_PATH = "/api/auth/event";
const MAX_BODY_CHARS = 1024;

export type ReportableEvent = { event: AuthEventName; method?: AuthMethod; outcome: AuthOutcome; code?: AuthErrorCode; ref?: string };

export type ReportDeps = {
  beacon?: (url: string, data: BodyInit) => boolean;
  fetch?: typeof fetch;
  url?: string;
};

// Fire and forget. Telemetry must never break a sign-in, so nothing here throws, rejects or returns a promise.
// An old browser without Blob or keepalive just drops the event.
export function reportAuthEvent(event: ReportableEvent, deps: ReportDeps = {}): void {
  try {
    const json = JSON.stringify(event);
    if (json.length > MAX_BODY_CHARS) return;
    const url = deps.url ?? AUTH_EVENT_PATH;
    const beacon = deps.beacon ?? (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function" ? (u: string, data: BodyInit) => navigator.sendBeacon(u, data) : undefined);
    try {
      if (beacon?.(url, new Blob([json], { type: "application/json" }))) return;
    } catch {
      // Blocked or unsupported beacon: fall through to fetch.
    }
    const send = deps.fetch ?? (typeof fetch === "function" ? (u: string, init: RequestInit) => fetch(u, init) : undefined);
    if (send) void Promise.resolve(send(url, { method: "POST", body: json, headers: { "content-type": "application/json" }, keepalive: true })).catch(() => undefined);
  } catch {
    // Swallowed on purpose: see above.
  }
}
