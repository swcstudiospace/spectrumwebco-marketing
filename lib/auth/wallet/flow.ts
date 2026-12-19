import type { AuthErrorCode } from "@/lib/auth/core/errors";
import { clearPending, defaultStorage, loadPending, newPending, PENDING_KEY, savePending, type PendingDeps, type PendingFlow } from "@/lib/auth/core/pending";
import type { AuthFlowPhase, AuthMethod } from "@/lib/auth/core/types";
import type { Chain } from "./links";

// "ready" is the relay's pause between its two taps: connected, message prepared, waiting for the visitor to tap Sign in.
export type WalletStep = "detecting" | "nothing" | "choose" | "connecting" | "handoff" | "ready" | "signing" | "resuming" | "verifying" | "done" | "failed";

// The component owns the setTimeouts; the reducer only receives `timeout` events, so tests need no real clock.
export const CONNECT_TIMEOUT_MS = 90_000;
export const HANDOFF_TIMEOUT_MS = 120_000;
export const SIGN_TIMEOUT_MS = 90_000;
// A wallet app that opens takes the page to the background within about this long.
export const APP_DIDNT_OPEN_MS = 2_000;
// GoTrue accepts "Issued At" within ten minutes, so a message prepared ahead is rebuilt long before that.
export const PREPARED_MESSAGE_MAX_AGE_MS = 240_000;
// How long the picker waits for late EIP-6963 announcements before it says there is no wallet here.
export const DETECT_GRACE_MS = 400;

const TIMERS: Partial<Record<WalletStep, number>> = { connecting: CONNECT_TIMEOUT_MS, handoff: HANDOFF_TIMEOUT_MS, signing: SIGN_TIMEOUT_MS };

export function timerFor(step: WalletStep): number | null {
  return TIMERS[step] ?? null;
}

export type WalletState = {
  step: WalletStep;
  chain: Chain;
  // A registry id or "other": the one thing about the wallet that survives a reload.
  walletId: string | null;
  // Wallets detected for the current chain.
  available: number;
  failure: AuthErrorCode | null;
  // The page left the foreground while a wallet app was opening.
  hidden: boolean;
  // The wallet app has not taken the page to the background yet.
  missed: boolean;
  // Said once after a saved flow was found expired or unreadable.
  notice: "restart" | null;
};

export const initialWalletState: WalletState = { step: "detecting", chain: "ethereum", walletId: null, available: 0, failure: null, hidden: false, missed: false, notice: null };

export type WalletEvent =
  | { type: "detected"; count: number }
  | { type: "chain"; chain: Chain; count: number }
  | { type: "pick"; walletId: string }
  | { type: "handoff_started"; walletId: string }
  | { type: "connected" }
  | { type: "relay_ready" }
  | { type: "sign_started" }
  // The relay session vanished while the page was away.
  | { type: "relay_lost" }
  | { type: "signed" }
  | { type: "verified" }
  | { type: "hidden" }
  | { type: "visible" }
  | { type: "app_didnt_open" }
  | { type: "timeout"; step: WalletStep }
  | { type: "fail"; code: AuthErrorCode }
  | { type: "cancel" }
  | { type: "reset" }
  | { type: "resume"; walletId: string | null; chain: Chain }
  | { type: "restart" };

const BUSY: readonly WalletStep[] = ["connecting", "handoff", "ready", "signing", "resuming", "verifying"];
const CANCELLABLE: readonly WalletStep[] = ["connecting", "handoff", "ready", "signing", "resuming"];
const IDLE: readonly WalletStep[] = ["detecting", "nothing", "choose"];
// Steps a wallet can be picked from: the list, the list after a failure, and the page after coming back from a wallet app.
const CHOOSABLE: readonly WalletStep[] = ["nothing", "choose", "failed", "resuming"];

export function isBusyStep(step: WalletStep): boolean {
  return BUSY.includes(step);
}

// What leaving the panel does to an attempt that is still running. Giving up is only safe while nothing can
// create a session: once the signature is posted to Supabase (`verifying`) the grant is in flight and may still
// save one, so the run is left to finish and act on its own result (navigate, or fail the shared flow). The shared
// flow is the second witness: only a wallet attempt that is busy and not already succeeded is ours to give up.
export function mayGiveUpOnUnmount(input: { verifying: boolean; flow: { busy: boolean; method?: AuthMethod; phase: AuthFlowPhase } }): boolean {
  const { verifying, flow } = input;
  return flow.busy && flow.method === "wallet" && flow.phase !== "success" && !verifying;
}

// The lifetime of "a grant is in flight" is the lifetime of the run that posted it, so it cannot go stale: the
// flag lives on the run's own handle, and a run that ends, is abandoned or is replaced stops being the current one,
// which drops the flag with it. Every way an attempt starts (a connect, the relay, an open-in-wallet hand-off)
// calls begin(); every way it ends calls end() on its handle, or abandon() when the visitor gives up. A handle that
// is no longer current is inert: a late answer from a superseded run can neither mark the new one nor end it.
export type WalletRun = {
  live: () => boolean;
  // The signed message has gone to Supabase: from here the run is left to finish.
  verifying: () => void;
  end: () => void;
};

export type WalletRuns = {
  begin: () => WalletRun;
  // Gives up whatever is running: its handle is no longer live.
  abandon: () => void;
  mayGiveUp: (flow: { busy: boolean; method?: AuthMethod; phase: AuthFlowPhase }) => boolean;
};

export function createWalletRuns(): WalletRuns {
  let current: { verifying: boolean } | null = null;
  return {
    begin() {
      const run = { verifying: false };
      current = run;
      return {
        live: () => current === run,
        verifying() {
          if (current === run) run.verifying = true;
        },
        end() {
          if (current === run) current = null;
        },
      };
    },
    abandon() {
      current = null;
    },
    mayGiveUp: (flow) => mayGiveUpOnUnmount({ verifying: current?.verifying ?? false, flow }),
  };
}

function home(state: WalletState): WalletStep {
  return state.available > 0 ? "choose" : "nothing";
}

const CLEAN = { failure: null, hidden: false, missed: false } as const;

export function reduceWallet(state: WalletState, event: WalletEvent): WalletState {
  switch (event.type) {
    case "detected": {
      const next = { ...state, available: event.count };
      return IDLE.includes(state.step) ? { ...next, step: home(next) } : next;
    }
    case "chain": {
      if (!IDLE.includes(state.step) && state.step !== "failed") return state;
      const next = { ...state, ...CLEAN, chain: event.chain, available: event.count };
      return { ...next, step: home(next) };
    }
    case "pick":
      return CHOOSABLE.includes(state.step) ? { ...state, ...CLEAN, step: "connecting", walletId: event.walletId, notice: null } : state;
    // Tapping a link again (after "didn't open", or on return) restarts the wait.
    case "handoff_started":
      return CHOOSABLE.includes(state.step) || state.step === "handoff" ? { ...state, ...CLEAN, step: "handoff", walletId: event.walletId, notice: null } : state;
    case "connected":
      return state.step === "connecting" ? { ...state, step: "signing" } : state;
    case "relay_ready":
      return state.step === "connecting" ? { ...state, step: "ready" } : state;
    case "sign_started":
      return state.step === "ready" ? { ...state, step: "signing" } : state;
    case "relay_lost":
      return state.step === "ready" || state.step === "signing" ? { ...state, ...CLEAN, step: "resuming" } : state;
    case "signed":
      return state.step === "signing" ? { ...state, step: "verifying" } : state;
    case "verified":
      return state.step === "verifying" ? { ...state, step: "done" } : state;
    case "hidden":
      return state.step === "handoff" ? { ...state, hidden: true } : state;
    case "visible":
      // Back from the wallet app: the page is still here, so offer to carry on.
      return state.step === "handoff" && state.hidden ? { ...state, step: "resuming", hidden: false, missed: false } : state;
    case "app_didnt_open":
      return state.step === "handoff" && !state.hidden ? { ...state, missed: true } : state;
    case "timeout":
      // A timer for a step the flow already left is stale.
      return event.step === state.step && timerFor(state.step) !== null ? { ...state, ...CLEAN, step: "failed", failure: "connection_timeout" } : state;
    case "fail":
      return state.step === "done" ? state : { ...state, ...CLEAN, step: "failed", failure: event.code };
    case "cancel":
      return CANCELLABLE.includes(state.step) ? { ...state, ...CLEAN, step: home(state) } : state;
    case "reset":
      return state.step === "verifying" || state.step === "done" ? state : { ...state, ...CLEAN, step: home(state), notice: null };
    case "resume":
      return IDLE.includes(state.step) ? { ...state, ...CLEAN, step: "resuming", walletId: event.walletId, chain: event.chain } : state;
    case "restart":
      return IDLE.includes(state.step) ? { ...state, notice: "restart" } : state;
  }
}

// What the shared sign-in flow (the one live region) should believe about the picker.
export function toAuthPhase(step: WalletStep): AuthFlowPhase {
  switch (step) {
    case "detecting":
    case "nothing":
    case "choose":
      return "idle";
    case "connecting":
    case "ready":
    case "signing":
    case "verifying":
      return "initiating";
    case "handoff":
      return "handoff";
    case "resuming":
      return "returning";
    case "done":
      return "success";
    case "failed":
      return "unexpected";
  }
}

// One line per step, shown in the picker's own live region while the dialog is open.
// `canContinue` is false when this browser has no provider to carry on with (the sign-in happened in the wallet app's own browser).
export function stepText(step: WalletStep, walletName: string, canContinue = true): string {
  switch (step) {
    case "detecting":
      return "Looking for your wallets…";
    case "nothing":
      return "No wallet is open on this page yet.";
    case "choose":
      return "Choose a wallet to sign in with.";
    case "connecting":
      return `Approve the connection in ${walletName}.`;
    case "handoff":
      return `Waiting for ${walletName}…`;
    case "ready":
      return "Connected. Tap Sign in to finish. It’s free, and no funds move.";
    case "signing":
      return `Sign the message in ${walletName}. It’s free, and no funds move.`;
    case "resuming":
      return canContinue ? `Welcome back. Continue to finish signing in with ${walletName}.` : `Did ${walletName} open and sign you in? Carry on in the app. Otherwise open it again.`;
    case "verifying":
      return "Signing you in…";
    case "done":
      return "You’re signed in.";
    case "failed":
      return "That didn’t work.";
  }
}

// The relay's wallet list is a modal of its own. While it is open our sheet is closed, so the two never fight over
// focus and aria-modal; the sheet comes back as soon as the wallet answers, fails or is cancelled.
export function relayListOpen(relayOn: boolean, step: WalletStep): boolean {
  return relayOn && step === "connecting";
}

export const RESTART_TEXT = "That sign-in took too long, so we started again. Choose a wallet to try again.";

// True when the shared live line already announced the "nothing" sentence, so the chooser's empty-state note
// is only the follow-up ("Open it inside your wallet app, or pick one below.") instead of the standalone
// sentence. Keyed to the step state, never to the rendered text: a copy edit to either sentence must not flip
// which note shows. A restart notice replaces the announced sentence, so it needs the standalone note.
export function nothingAnnounced(state: WalletState): boolean {
  return state.step === "nothing" && state.notice !== "restart";
}

export function shouldAutoStart(input: { autoOpen: boolean; list: readonly unknown[]; resumed: boolean; signedIn: boolean }): boolean {
  return input.autoOpen && input.list.length > 0 && !input.resumed && !input.signedIn;
}

// True only when the page is still in the foreground a moment after the link was tapped, which means the
// wallet app did not take over.
export function appDidntOpen(visibility: "visible" | "hidden", elapsedMs: number): boolean {
  return visibility === "visible" && elapsedMs >= APP_DIDNT_OPEN_MS;
}

export type PendingRead = { status: "none" } | { status: "stale" } | { status: "fresh"; flow: PendingFlow };

// core loadPending removes an expired or unreadable record and then answers null, the same as no record, so the
// store is looked at first to tell the two apart. Only a wallet record is this module's to read.
export function readPending(deps: PendingDeps = {}): PendingRead {
  const present = (deps.storage ?? defaultStorage()).some((store) => {
    try {
      return store.getItem(PENDING_KEY) !== null;
    } catch {
      return false;
    }
  });
  const flow = loadPending(deps);
  if (flow) return flow.method === "wallet" ? { status: "fresh", flow } : { status: "none" };
  return { status: present ? "stale" : "none" };
}

// Only routing facts are saved: the step, a registry id and the chain. Never an address, nonce, message or signature.
export function persistStep(input: { step: WalletStep; walletId: string; chain: Chain; returnTo: string }, deps: PendingDeps = {}): boolean {
  const pending = newPending({ method: "wallet", returnTo: input.returnTo, data: { step: input.step, wallet: input.walletId, chain: input.chain } }, deps);
  if (!pending) return false;
  const phase = toAuthPhase(input.step);
  return savePending({ ...pending, phase: phase === "handoff" || phase === "returning" ? phase : "initiating" }, deps);
}

// What to do with what a reload found. A saved hand-off whose wallet is available resumes; an expired or
// unreadable record restarts with a notice; anything else is cleared and the picker starts clean.
export function resumeFrom(read: PendingRead, hasWallet: boolean, deps: PendingDeps = {}): WalletEvent | null {
  if (read.status === "none") return null;
  if (read.status === "stale") return { type: "restart" };
  const { data } = read.flow;
  const chain = data?.chain === "solana" ? "solana" : "ethereum";
  if (data?.step === "handoff" && hasWallet) return { type: "resume", walletId: typeof data.wallet === "string" ? data.wallet : null, chain };
  clearPending(deps);
  return null;
}
