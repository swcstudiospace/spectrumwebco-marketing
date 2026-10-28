import type { AuthMessage } from "../core/types";
import type { OAuthCode } from "./codes";

export const oauthMessages: Record<OAuthCode, AuthMessage> = {
  interrupted_flow: {
    text: "That sign-in was interrupted before it finished. Start again from this page.",
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  provider_error: {
    text: "Google or X couldn’t complete that sign-in. Try again, or pick another method.",
    tone: "error",
    action: { kind: "other_method", label: "Pick another method" },
    retryable: true,
  },
  email_needs_verification: {
    text: "That account’s email isn’t verified with the provider yet. Verify it there, or use another method.",
    tone: "error",
    action: { kind: "other_method", label: "Pick another method" },
    retryable: false,
  },
  signup_disabled: {
    text: "New sign-ups are paused right now. Use a method you’ve signed in with before.",
    tone: "error",
    action: { kind: "other_method", label: "Pick another method" },
    retryable: false,
  },
  callback_invalid: {
    text: "That sign-in link didn’t check out. Start again from this page.",
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
};
