import { auth } from "@/lib/content";
import type { AuthMessage } from "../core/types";
import type { WalletCode } from "./codes";

export const walletMessages: Record<WalletCode, AuthMessage> = {
  no_wallet_detected: {
    text: auth.states.noWallet,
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
