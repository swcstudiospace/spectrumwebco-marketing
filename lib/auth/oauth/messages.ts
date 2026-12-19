import type { AuthMessage } from "@/lib/auth/core/types";
import type { OAuthCode, OAuthProvider } from "./codes";

export const oauthMessages: Record<OAuthCode, AuthMessage> = {
  interrupted_flow: {
    text: "That sign-in didn’t finish. It has to end in the same browser it started in, so start again from this page.",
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

// Shown when a visitor comes back from a provider without passing through the callback (Back, an app switch, a closed tab).
export const returnHints: Record<OAuthProvider, string> = {
  x: "X asks you to be logged in to x.com in this browser first. If X said the page doesn’t exist, log in at x.com, then tap X again.",
  google: "Google may ask you to approve on your phone in the Gmail or Google app. Finish there and come back, or tap Google again.",
};

export const noticeCopy = {
  title: "Open this page in your browser",
  intro: "Google and X don’t allow sign-in inside this app. Open the page in Safari or Chrome to use them. Email, text and wallet still work here.",
  steps: {
    ios: ["Tap the share or menu button.", "Choose Open in browser (it may read Safari, Chrome or external browser).", "Tap Google or X there."],
    android: ["Tap the menu button.", "Choose Open in browser (it may read Chrome or external browser).", "Tap Google or X there."],
    other: ["Open the menu of this app.", "Choose Open in browser (it may read Safari, Chrome or external browser).", "Tap Google or X there."],
  },
  fallback: "No such menu item? Tap Copy link, then paste the link into your browser.",
  copy: "Copy link",
  copied: "Link copied. Paste it into your browser.",
  copyFailed: "Couldn’t copy. Press and hold the link to copy it.",
  linkLabel: "Page link",
  openInChrome: "Open in Chrome",
  showKeys: "Show the keys anyway",
} as const;
