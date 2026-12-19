import type { AuthMessage } from "@/lib/auth/core/types";
import type { WalletCode } from "./codes";

export const walletMessages: Record<WalletCode, AuthMessage> = {
  no_wallet_detected: {
    text: "We couldn’t find a wallet on this page. Open it in your wallet app’s browser, or choose another wallet.",
    tone: "error",
    action: { kind: "open_wallet", label: "Open in your wallet app" },
    retryable: false,
  },
  wallet_locked: {
    text: "Your wallet is locked. Unlock it, then try again.",
    tone: "error",
    action: { kind: "unlock_wallet", label: "Unlock your wallet" },
    retryable: true,
  },
  request_rejected: {
    text: "The signature request was declined in your wallet. Try again when you’re ready.",
    tone: "neutral",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  request_pending: {
    text: "Your wallet already has a request open. Finish or close it, then try again.",
    tone: "error",
    action: { kind: "wait", label: "Finish it in your wallet" },
    retryable: true,
  },
  connection_timeout: {
    text: "Your wallet didn’t answer in time. Open it and try again.",
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  unsupported_account: {
    text: "We can only sign in with a standard wallet account. Try a different account or wallet.",
    tone: "error",
    action: { kind: "other_method", label: "Try another wallet" },
    retryable: false,
  },
  signature_invalid: {
    text: "We couldn’t verify that signature. Try again, or use another wallet.",
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  device_clock_off: {
    text: "Your phone’s date or time looks wrong, so we couldn’t check the sign-in. Check that they are set automatically, then try again.",
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  wallet_server_failed: {
    text: "We couldn’t finish the wallet sign-in. Try again in a moment.",
    tone: "error",
    action: { kind: "retry", label: "Try again" },
    retryable: true,
  },
  wallet_env_unsupported: {
    text: "This browser can’t talk to wallets here. Open this page in your wallet app’s browser.",
    tone: "error",
    action: { kind: "open_wallet", label: "Open in your wallet app" },
    retryable: false,
  },
  wallet_library_failed: {
    text: "The wallet connector didn’t load. Check your connection, or use another way in.",
    tone: "error",
    action: { kind: "other_method", label: "Pick another method" },
    retryable: true,
  },
};

// The "Other wallets" catch-all runs through a third party: it sends the wallet list requests and some usage
// events to WalletConnect's servers whether or not our analytics switch is off, so the screen says so.
export const relayCopy = {
  open: "Other wallets",
  notice: "Connects through WalletConnect, a third-party service.",
  // Both licences (@reown/appkit and @walletconnect/core) require this exact notice, and a copy of the licence,
  // where the product shows its notices; public/licenses holds the verbatim copies. Reown's logo and branding
  // (also required) are not bundled: see docs/auth/wallets.md.
  licenceNotice: "Portions © 2025 Reown, Inc. All Rights Reserved.",
  licenceLabel: "Licences:",
  licences: [
    { label: "Reown AppKit", href: "/licenses/reown-appkit-license.md" },
    { label: "WalletConnect", href: "/licenses/walletconnect-community-license.md" },
  ],
  signIn: "Sign in",
  signInAgain: "Sign in again",
  // The sheet is closed while the wallet list is open, so the one live line says what to do.
  listOpen: "Choose your wallet from the list, then approve the connection.",
  lost: "Your wallet connection didn’t survive the trip to the app. Sign in again, then return to this page in your browser.",
  signInAs: (account: string) => `Sign in as ${account}`,
} as const;

// What the first tab says while the wallet app has the page. The app opens the link in its own browser, where the
// session cookies are set, so this tab can stay signed out after a successful sign-in.
export const handoffCopy = {
  signInThere: (name: string) => `You’ll sign in inside ${name} and stay signed in there. If this page still asks you to sign in, carry on in the app.`,
  didntOpen: (name: string) => `${name} didn’t open? Check it’s installed, then open it again.`,
  // After "No wallet is open on this page yet." has already been said by the live line.
  nothingFollowUp: "Open it inside your wallet app, or pick one below.",
  nothingStandalone: "No wallet is open on this page yet. Open it inside your wallet app, or pick one below.",
} as const;
