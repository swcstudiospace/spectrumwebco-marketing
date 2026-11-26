"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useReducer, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { detectEnvironment } from "@/lib/auth/core/environment";
import { authMessages } from "@/lib/auth/core/catalog";
import { failure } from "@/lib/auth/core/errors";
import { clearPending } from "@/lib/auth/core/pending";
import { recordMember } from "@/lib/auth/core/record-member";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";
import { walletBrowserAction, watchWallets, type DetectedWallet } from "@/lib/auth/wallet/detect";
import { normalizeWalletError, isUserCancel, WalletFlowError, type WalletStep as ErrorStep } from "@/lib/auth/wallet/errors";
import { signInEvm } from "@/lib/auth/wallet/evm";
import {
  appDidntOpen,
  APP_DIDNT_OPEN_MS,
  createWalletRuns,
  DETECT_GRACE_MS,
  initialWalletState,
  isBusyStep,
  nothingAnnounced,
  type WalletRun,
  persistStep,
  readPending,
  reduceWallet,
  RESTART_TEXT,
  relayListOpen as isRelayListOpen,
  resumeFrom,
  shouldAutoStart,
  stepText,
  timerFor,
} from "@/lib/auth/wallet/flow";
import { walletLinkOrigin, type Chain } from "@/lib/auth/wallet/links";
import { entryById, registryLinks, type WalletEntry } from "@/lib/auth/wallet/registry";
import { handoffCopy, relayCopy } from "@/lib/auth/wallet/messages";
import { relayConfigured } from "@/lib/auth/wallet/relay";
import type { RelayEvent } from "@/lib/auth/wallet/relay-session";
import { fromLegacyProvider, fromWalletStandard, signInSolana } from "@/lib/auth/wallet/solana";
import { auth, site } from "@/lib/content";
import { browserSupabase } from "@/lib/supabase/browser";
import { DetectedWalletButtons, ExcludedWalletNotes, WalletLinks } from "./WalletList";
import { RelayEntry, RelayLost, RelayReady, useWalletRelay } from "./WalletRelay";
import "./wallet.css";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function visible(element: HTMLElement): boolean {
  return element.getClientRects().length > 0;
}

// A modal on every browser, by hand: the native <dialog> (Safari below 15.4) and `inert` (Safari below 15.5) are
// not safe to lean on for an old phone. Tab stays inside, Escape closes, the page behind stops scrolling and the
// element that had focus gets it back.
function useSheet(onClose: () => void, settled: unknown) {
  const ref = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // Mounted only while the sheet is open, so mount is open and unmount is close. A layout effect, not a passive one:
  // the dialog takes focus before the browser paints or handles input, so a Tab can never reach the page behind it.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // aria-modal alone does not stop a VoiceOver or TalkBack swipe from leaving the dialog, so the page regions
    // behind it are hidden from assistive tech while it is open. That also makes this sheet's status line the one
    // announcement of a step or failure: the screen's own status region is behind it and says the same thing. The
    // toast stack's live region stays mounted on the body, so it is hidden with them.
    const behind = Array.from(document.body.children).filter(
      (element) =>
        (/^(HEADER|MAIN|FOOTER)$/.test(element.tagName) || element.classList.contains("swc-toasts")) && !element.hasAttribute("aria-hidden"),
    );
    for (const element of behind) element.setAttribute("aria-hidden", "true");
    // The dialog itself first, so a screen reader reads its name before the controls.
    root.focus();
    return () => {
      for (const element of behind) element.removeAttribute("aria-hidden");
      document.body.style.overflow = overflow;
      if (returnTo?.isConnected) returnTo.focus();
    };
  }, []);

  // A step change replaces the buttons under the cursor: put focus back inside before a Tab can leave. It lands on
  // the wallet list when there is one, else on the step's own action (Cancel, try again), never on the header's
  // Close button, which would make Enter after a failure dismiss the sheet the visitor is trying to retry in.
  useEffect(() => {
    const root = ref.current;
    if (!root || root.contains(document.activeElement)) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(visible);
    const target = items.find((element) => element.matches(".wallet-item")) ?? items.find((element) => !element.matches(".wallet-close")) ?? items[0];
    (target ?? root).focus();
  }, [settled]);

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    const root = ref.current;
    if (event.key === "Escape") {
      event.stopPropagation();
      closeRef.current();
      return;
    }
    if (event.key !== "Tab" || !root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(visible);
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) {
      event.preventDefault();
      return;
    }
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === root || !root.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !root.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }, []);

  return { ref, onKeyDown };
}

function Sheet({ title, children, onClose, settled }: { title: string; children: ReactNode; onClose: () => void; settled: unknown }) {
  const titleId = useId();
  const { ref, onKeyDown } = useSheet(onClose, settled);
  return createPortal(
    <div
      className="wallet-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={ref} className="wallet-sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onKeyDown={onKeyDown}>
        <div className="wallet-sheet__head">
          <h2 className="wallet-sheet__title" id={titleId}>
            {title}
          </h2>
          <button type="button" className="wallet-close" onClick={onClose} aria-label="Close">
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

const CHAINS: readonly { chain: Chain; label: string }[] = [
  { chain: "ethereum", label: auth.methods.ethereum },
  { chain: "solana", label: auth.methods.solana },
];

type Props = { flow: AuthFlow; next: string; autoOpen?: boolean };

export function WalletPicker({ flow, next, autoOpen = false }: Props) {
  const [state, dispatch] = useReducer(reduceWallet, initialWalletState);
  const [wallets, setWallets] = useState<DetectedWallet[]>([]);
  const [env] = useState(() => detectEnvironment(navigator.userAgent));
  const [open, setOpen] = useState(true);
  const [forceList, setForceList] = useState(false);
  const [graceOver, setGraceOver] = useState(false);
  // The "Other wallets" relay owns the current attempt: its steps have their own buttons and its list is a third party's modal.
  const [relayOn, setRelayOn] = useState(false);
  const [label, setLabel] = useState("your wallet");
  const [origin] = useState(() => {
    try {
      return walletLinkOrigin(site.url);
    } catch {
      return null;
    }
  });
  // The one owner of "which attempt is current and whether its grant is in flight": see createWalletRuns.
  const [runs] = useState(createWalletRuns);
  // The relay reports through events, so its run handle is kept for them.
  const relayRun = useRef<WalletRun | null>(null);
  const resumedRef = useRef(false);
  const chosenRef = useRef(false);
  const flowRef = useRef(flow);
  useEffect(() => {
    flowRef.current = flow;
  });

  const onRelayEvent = (event: RelayEvent) => {
    switch (event.type) {
      case "connecting":
        return;
      case "ready":
        dispatch({ type: "relay_ready" });
        return;
      case "signing":
        dispatch({ type: "sign_started" });
        return;
      case "verifying":
        relayRun.current?.verifying();
        dispatch({ type: "signed" });
        return;
      case "verified":
        relayRun.current?.end();
        dispatch({ type: "verified" });
        void recordMember();
        flow.succeed();
        window.location.assign(next);
        return;
      case "lost":
        relayRun.current?.end();
        dispatch({ type: "relay_lost" });
        return;
      case "declined":
        relayRun.current?.end();
        setRelayOn(false);
        dispatch({ type: "cancel" });
        flow.reset();
        return;
      case "failed":
        relayRun.current?.end();
        setRelayOn(false);
        dispatch({ type: "fail", code: event.code });
        flow.fail(failure(event.code, "wallet"));
        return;
    }
  };
  const relay = useWalletRelay({ origin: origin ?? "", onEvent: onRelayEvent });
  const relayRef = useRef(relay);
  useEffect(() => {
    relayRef.current = relay;
  });

  const forChain = wallets.filter((wallet) => wallet.chain === state.chain);
  const other = wallets.filter((wallet) => wallet.chain !== state.chain);
  const busy = isBusyStep(state.step);
  const single = walletBrowserAction(env, wallets);
  const wantsSingle = env.walletBrowser !== null || shouldAutoStart({ autoOpen, list: wallets, resumed: state.step === "resuming", signedIn: false });
  const singleMode = single !== null && wantsSingle && !forceList && (state.step === "choose" || state.step === "nothing" || state.step === "failed");
  // A wallet browser or an auto-open link already says what the user wants, so the sheet waits for detection.
  const deferring = state.step === "detecting" && (env.walletBrowser !== null || autoOpen);
  // While the relay's wallet list is open our sheet steps aside, so two modals never fight over focus and
  // aria-modal: it comes back when the wallet answers.
  const relayListOpen = isRelayListOpen(relayOn, state.step);
  const sheetOpen = open && !singleMode && !deferring && !relayListOpen;
  const relayAvailable = relayConfigured(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID);
  const brave = "brave" in navigator;

  useEffect(() => watchWallets(window, setWallets), []);

  useEffect(() => {
    const id = setTimeout(() => setGraceOver(true), DETECT_GRACE_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (forChain.length > 0 || graceOver) dispatch({ type: "detected", count: forChain.length });
  }, [forChain.length, graceOver]);

  // Once, when detection has settled: a saved hand-off resumes, a stale one restarts with a notice.
  useEffect(() => {
    if (!graceOver || resumedRef.current) return;
    resumedRef.current = true;
    const event = resumeFrom(readPending(), wallets.length > 0);
    if (event) dispatch(event);
  }, [graceOver, wallets.length]);

  // Wallets found only for the other chain: show them rather than an empty list, until the user picks a chain.
  useEffect(() => {
    if (!graceOver || chosenRef.current || state.step !== "nothing" || other.length === 0) return;
    const chain: Chain = state.chain === "ethereum" ? "solana" : "ethereum";
    dispatch({ type: "chain", chain, count: other.length });
  }, [graceOver, state.step, state.chain, other.length]);

  useEffect(() => {
    const ms = timerFor(state.step);
    if (ms === null) return;
    const step = state.step;
    const id = setTimeout(() => {
      runs.abandon();
      relayRef.current.cancel();
      setRelayOn(false);
      dispatch({ type: "timeout", step });
      flowRef.current.fail(failure("connection_timeout", "wallet"));
    }, ms);
    return () => clearTimeout(id);
  }, [state.step, runs]);

  useEffect(() => {
    if (state.step !== "handoff") return;
    const started = Date.now();
    const id = setTimeout(() => {
      if (appDidntOpen(document.visibilityState === "visible" ? "visible" : "hidden", Date.now() - started)) dispatch({ type: "app_didnt_open" });
    }, APP_DIDNT_OPEN_MS);
    return () => clearTimeout(id);
  }, [state.step]);

  // Back from the wallet app: the page may be the same one (bfcache, a tab switch) or a reload.
  useEffect(() => {
    const onVisibility = () => dispatch({ type: document.visibilityState === "visible" ? "visible" : "hidden" });
    const onHide = () => dispatch({ type: "hidden" });
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) dispatch({ type: "visible" });
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onHide);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onHide);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);

  // The shared flow was left in hand-off when the link was tapped; coming back, the next tap must be able to begin.
  useEffect(() => {
    if (state.step === "resuming") flowRef.current.reset();
  }, [state.step]);

  const giveUp = useCallback(() => {
    runs.abandon();
    relayRef.current.cancel();
    setRelayOn(false);
    clearPending();
    dispatch({ type: "cancel" });
    flowRef.current.reset();
  }, [runs]);

  // The picker is unmounted when its panel closes or another panel replaces it ("Trouble signing in?"). An attempt
  // still waiting on a wallet that never answers would leave the shared flow busy, and with it every other key,
  // for good: leaving the panel gives the attempt up like Cancel does. Once the signature is on its way to Supabase
  // the run is left alone: it may still save a session, and it navigates or fails the shared flow by itself.
  useEffect(
    () => () => {
      const { busy: flowBusy, state: flowState } = flowRef.current;
      if (runs.mayGiveUp({ busy: flowBusy, method: flowState.method, phase: flowState.phase })) giveUp();
    },
    [giveUp, runs],
  );

  const start = async (wallet: DetectedWallet) => {
    if (!origin) {
      flow.fail(failure("unexpected", "wallet"));
      return;
    }
    if (!flow.begin("wallet")) return;
    const run = runs.begin();
    setLabel(wallet.name);
    dispatch({ type: "chain", chain: wallet.chain, count: wallets.filter((w) => w.chain === wallet.chain).length });
    dispatch({ type: "pick", walletId: wallet.registryId ?? "other" });

    let step: ErrorStep = "connecting";
    // A step callback that finds the run cancelled ends it before the wallet's answer can reach Supabase.
    const alive = () => {
      if (!run.live()) throw new WalletFlowError("cancelled");
    };
    try {
      const client = browserSupabase();
      let result: { error: unknown };
      if (wallet.chain === "ethereum") {
        result = await signInEvm({
          provider: wallet.provider,
          client,
          origin,
          statement: auth.statement,
          onStep: (next) => {
            alive();
            if (next === "signing") {
              step = "signing";
              dispatch({ type: "connected" });
            } else if (next === "verifying") {
              step = "verifying";
              run.verifying();
              dispatch({ type: "signed" });
            }
          },
        });
      } else {
        const adapter = wallet.source === "wallet-standard" ? await fromWalletStandard(wallet.provider) : await fromLegacyProvider(wallet.provider);
        alive();
        step = "signing";
        dispatch({ type: "connected" });
        result = await signInSolana({
          adapter,
          client,
          origin,
          statement: auth.statement,
          onStep: (next) => {
            alive();
            if (next === "verifying") {
              step = "verifying";
              run.verifying();
              dispatch({ type: "signed" });
            }
          },
        });
      }
      if (result.error) throw result.error;
      alive();
      dispatch({ type: "verified" });
      clearPending();
      void recordMember();
      flow.succeed();
      window.location.assign(next);
    } catch (thrown) {
      if (!run.live()) return;
      const code = normalizeWalletError(thrown, { step, online: navigator.onLine });
      clearPending();
      if (isUserCancel(code)) {
        dispatch({ type: "cancel" });
        flow.reset();
        return;
      }
      dispatch({ type: "fail", code });
      flow.fail(failure(code, "wallet"));
    } finally {
      run.end();
    }
  };

  const openInWallet = (entry: WalletEntry) => {
    // The link is followed whatever happens here; this only records where the user went.
    if (flow.begin("wallet")) {
      runs.begin();
      flow.handoff();
    }
    persistStep({ step: "handoff", walletId: entry.id, chain: state.chain, returnTo: next });
    setLabel(entry.name);
    dispatch({ type: "handoff_started", walletId: entry.id });
  };

  // Tap 1 of the relay: the library is imported from inside this click.
  const startRelay = () => {
    if (!origin) {
      flow.fail(failure("unexpected", "wallet"));
      return;
    }
    if (!flow.begin("wallet")) return;
    relayRun.current = runs.begin();
    setLabel("your wallet");
    setRelayOn(true);
    dispatch({ type: "chain", chain: "ethereum", count: wallets.filter((wallet) => wallet.chain === "ethereum").length });
    dispatch({ type: "pick", walletId: "walletconnect" });
    relay.start();
  };

  const chooseChain = (chain: Chain) => {
    chosenRef.current = true;
    dispatch({ type: "chain", chain, count: wallets.filter((wallet) => wallet.chain === chain).length });
  };

  const handoffLink = origin ? registryLinks(state.chain, origin, next).find((link) => link.entry.id === state.walletId) : undefined;
  const resumable = forChain.find((wallet) => (wallet.registryId ?? "other") === state.walletId) ?? (forChain.length === 1 ? forChain[0] : undefined);
  const name = entryById(state.walletId)?.name ?? label;
  const failureMessage = state.failure ? authMessages[state.failure] : null;
  const liveText =
    state.notice === "restart" && !busy
      ? RESTART_TEXT
      : state.step === "failed" && failureMessage
        ? failureMessage.text
        : relayListOpen
          ? relayCopy.listOpen
          : stepText(state.step, name, resumable !== undefined || relayOn);

  const actions = (
    <>
      {state.step === "handoff" ? (
        <>
          <p className="wallet-note">{handoffCopy.signInThere(name)}</p>
          {state.missed ? <p className="wallet-note">{handoffCopy.didntOpen(name)}</p> : null}
          <div className="wallet-actions">
            {state.missed && handoffLink ? (
              <a className="btn btn--primary" href={handoffLink.href} rel="noopener noreferrer" onClick={() => openInWallet(handoffLink.entry)}>
                Open {name} again
              </a>
            ) : null}
            <button type="button" className="btn btn--secondary" onClick={giveUp}>
              Cancel
            </button>
          </div>
        </>
      ) : null}
      {state.step === "ready" && relay.account ? <RelayReady account={relay.account} onSign={relay.sign} /> : null}
      {state.step === "resuming" && relayOn ? <RelayLost onAgain={startRelay} /> : null}
      {state.step === "resuming" && !relayOn ? (
        <div className="wallet-actions">
          {resumable ? (
            <button type="button" className="btn btn--primary" onClick={() => void start(resumable)}>
              Continue with {resumable.name}
            </button>
          ) : handoffLink ? (
            <a className="btn btn--primary" href={handoffLink.href} rel="noopener noreferrer" onClick={() => openInWallet(handoffLink.entry)}>
              Open {name} again
            </a>
          ) : null}
          <button type="button" className="btn btn--secondary" onClick={giveUp}>
            Choose another wallet
          </button>
        </div>
      ) : null}
      {state.step === "connecting" || state.step === "ready" || state.step === "signing" || (state.step === "resuming" && relayOn) ? (
        <div className="wallet-actions">
          <button type="button" className="btn btn--secondary" onClick={giveUp}>
            Cancel
          </button>
        </div>
      ) : null}
    </>
  );

  const chooser = (
    <>
      <div className="wallet-segment" role="group" aria-label="Wallet type">
        {CHAINS.map(({ chain, label: text }) => (
          <button key={chain} type="button" aria-pressed={state.chain === chain} disabled={busy} onClick={() => chooseChain(chain)}>
            {text}
          </button>
        ))}
      </div>

      {forChain.length > 0 ? (
        <section className="wallet-section">
          <h3 className="wallet-section__title">On this device</h3>
          <DetectedWalletButtons wallets={forChain} busy={busy} onPick={(wallet) => void start(wallet)} />
        </section>
      ) : (
        <p className="wallet-note">
          {brave
            ? "Brave only shows a wallet here once you’ve created one in Brave Wallet. Set one up, or open this page in your wallet app."
            : nothingAnnounced(state)
              ? handoffCopy.nothingFollowUp
              : handoffCopy.nothingStandalone}
        </p>
      )}

      {origin ? (
        <section className="wallet-section">
          <h3 className="wallet-section__title">Open in a wallet app</h3>
          <p className="wallet-note">This opens the page inside the app, where you sign in. Signing is free and moves no funds.</p>
          <WalletLinks chain={state.chain} next={next} onOpen={openInWallet} />
          <ExcludedWalletNotes />
        </section>
      ) : null}

      {relayAvailable && state.chain === "ethereum" ? <RelayEntry onOpen={startRelay} disabled={busy} /> : null}
    </>
  );

  const body = (
    <>
      <p className={state.step === "failed" ? "wallet-live wallet-banner" : "wallet-live"} role="status">
        {liveText}
      </p>
      {busy ? actions : chooser}
    </>
  );

  return (
    <div className="auth__panel wallet-inline">
      {state.step === "detecting" ? <p className="wallet-note">{stepText("detecting", name)}</p> : null}
      {singleMode && single ? (
        <div className="wallet-actions">
          <button type="button" className="btn btn--primary" onClick={() => void start(single)} disabled={busy}>
            Continue with {single.name}
          </button>
          <button type="button" className="wallet-link-button" onClick={() => setForceList(true)}>
            Other wallets and options
          </button>
        </div>
      ) : null}
      {!sheetOpen && !singleMode && state.step !== "detecting" && !busy ? (
        <button type="button" className="btn btn--secondary" onClick={() => setOpen(true)}>
          Choose a wallet
        </button>
      ) : null}
      {!sheetOpen && busy ? (
        <div className="wallet-inline">
          <p className="wallet-note">{liveText}</p>
          {actions}
        </div>
      ) : null}
      {sheetOpen ? (
        <Sheet title={auth.methods.wallet} onClose={() => setOpen(false)} settled={state.step}>
          {body}
        </Sheet>
      ) : null}
    </div>
  );
}
