import { auth } from "@/lib/content";
import type { CommonCode } from "./errors";
import type { AuthMessage } from "./types";

// not_configured, network and unexpected reuse today's login copy by reference; rate limits, being offline
// and timeouts are the intended new wording.
export const commonMessages: Record<CommonCode, AuthMessage> = {
  not_configured: {
    text: auth.states.unavailable,
    tone: "error",
    action: { kind: "other_method", label: "Pick another method" },
    retryable: false,
  },
  rate_limited: {
    text: "Too many attempts for now. Wait a minute, then try again.",
    tone: "error",
    action: { kind: "wait", label: "Wait a minute" },
    retryable: true,
  },
  network: {
    text: auth.states.failed,
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  offline: {
    text: "You look to be offline. Reconnect and try again.",
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  timeout: {
    text: "That took too long. Try again.",
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  unsupported_env: {
    text: "This browser can’t finish sign-in here. Open spectrumweb.co in Safari or Chrome.",
    tone: "error",
    action: { kind: "open_browser", label: "Open in your browser" },
    retryable: false,
  },
  cancelled: {
    text: "Sign-in was cancelled. Try again when you’re ready.",
    tone: "neutral",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  unexpected: {
    text: auth.states.failed,
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
};

// GoTrue's project-wide hourly email quota carries no wait time, so a minute's wait would be a false promise.
export const emailQuotaMessage: AuthMessage = {
  text: "Too many sign-in emails right now. Use another method, or try again later.",
  tone: "error",
  action: { kind: "other_method", label: "Pick another method" },
  retryable: true,
};

export const workingMessage: AuthMessage = { text: auth.states.working, tone: "ok", retryable: false };
