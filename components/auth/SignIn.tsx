"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { AuthMethods } from "@/lib/auth/core/methods";
import { failure } from "@/lib/auth/core/errors";
import { clearPending, loadPending } from "@/lib/auth/core/pending";
import type { AuthFailure, AuthMethod } from "@/lib/auth/core/types";
import { useAuthFlow } from "@/lib/auth/core/use-auth-flow";
import type { OAuthProvider } from "@/lib/auth/oauth/codes";
import { isLeftoverOAuthRecord, openingStatus, scriptsPendingNotice, stuckHandoffFailure } from "@/lib/auth/screen";
import { auth } from "@/lib/content";
import { AuthKeys, panelId, type AuthPanel } from "./AuthKeys";
import { AuthStatus } from "./AuthStatus";
import { EmailPanel } from "./EmailPanel";
import { PhonePanel } from "./phone/PhonePanel";
import { RecoveryPanel } from "./RecoveryPanel";
import { WalletPanel } from "./wallet/WalletPanel";
import "./auth.css";

const KEY_ORDER = ["google", "x", "email", "phone", "wallet"] as const;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const noSubscription = () => () => undefined;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Where focus goes after a failure: the failed method's primary action, else its first control, else its key.
// The OAuth keys live in AuthKeys, so only the in-app notice is looked up by class; the panel keys are the last three.
// Exported for its unit test: the key set follows the settings, so the fallback index must clamp to what rendered.
export function focusTarget(root: HTMLElement, method: AuthMethod): HTMLElement | null {
  if (method === "recovery") return root.querySelector<HTMLElement>(".auth__trouble");
  const container = method === "google" || method === "x" ? root.querySelector<HTMLElement>(".oauth-notice") : root.querySelector<HTMLElement>(`[data-auth-slot="${method}"]`);
  const inside = container?.querySelector<HTMLElement>("[data-auth-primary]") ?? container?.querySelector<HTMLElement>("button[type=submit]") ?? container?.querySelector<HTMLElement>(FOCUSABLE);
  if (inside) return inside;
  const keys = root.querySelectorAll<HTMLElement>(".auth__keys .auth-key");
  const index = (KEY_ORDER as readonly string[]).indexOf(method) - (KEY_ORDER.length - keys.length);
  return keys[Math.min(Math.max(index, 0), keys.length - 1)] ?? null;
}

export function SignIn({ next, methods, failure: initialFailure, openWallet = false, walletLinks }: { next: string; methods: AuthMethods; failure?: AuthFailure; openWallet?: boolean; walletLinks?: ReactNode }) {
  const [panel, setPanel] = useState<AuthPanel | null>(openWallet && methods.wallet ? "wallet" : null);
  const [phone, setPhone] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const flow = useAuthFlow(initialFailure);
  const root = useRef<HTMLDivElement>(null);
  // False in the server HTML and during hydration: the server-rendered wallet links are for a phone whose scripts never start.
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const usable = KEY_ORDER.some((id) => methods[id]);

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const toggle = (id: AuthPanel) => setPanel((current) => (current === id ? null : id));

  // Layout effects run before the passive effect in AuthKeys that turns a saved record into the return hint.
  useLayoutEffect(() => {
    const [navigation] = typeof performance.getEntriesByType === "function" ? (performance.getEntriesByType("navigation") as PerformanceNavigationTiming[]) : [];
    if (isLeftoverOAuthRecord(loadPending(), navigation?.type)) clearPending();
  }, []);

  // A failure moves focus to the failed method. A modal wallet sheet manages its own focus, and the status is never focused.
  const failedRef = flow.state.failure?.ref;
  const failedMethod = flow.state.failure?.method;
  useEffect(() => {
    if (!failedRef || !failedMethod || !root.current || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
    const target = focusTarget(root.current, failedMethod);
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [failedRef, failedMethod]);

  // Back from a provider or a wallet app with nothing left to resume the hand-off: end it instead of staying busy.
  const { phase, method } = flow.state;
  const { fail } = flow;
  useEffect(() => {
    if (phase !== "handoff") return;
    // Stays true only while this phase lasts: the cleanup on a later phase stops a copy still loading for this one.
    let live = true;
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      void stuckHandoffFailure({ phase, method }, loadPending())
        .then((stuck) => {
          if (live && stuck) fail(stuck);
        })
        .catch(() => {
          if (live) fail(failure("interrupted_flow", method));
        });
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [phase, method, fail]);

  useEffect(() => {
    if (openWallet) root.current?.querySelector('[data-auth-slot="wallet"]')?.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [openWallet]);

  const onOpening = (provider: OAuthProvider | null) => {
    // Reset first: a failure left on screen must not sit beside "Opening Google…".
    flow.reset();
    if (provider) flow.settle(openingStatus(provider));
  };

  const pendingNotice = hydrated ? null : scriptsPendingNotice(methods, Boolean(walletLinks));

  return (
    <div className="auth" ref={root}>
      <AuthKeys methods={methods} panel={panel} busy={flow.busy} next={next} onPanel={toggle} onOpening={onOpening} onConfirm={flow.settle} />

      {panel === "email" ? (
        <div id={panelId("email")} data-auth-slot="email">
          <EmailPanel flow={flow} redirectTo={redirectTo} />
        </div>
      ) : null}
      {panel === "phone" ? (
        <div id={panelId("phone")} data-auth-slot="phone">
          <PhonePanel flow={flow} next={next} phone={phone} onPhone={setPhone} codeSent={codeSent} onCodeSent={() => setCodeSent(true)} onEditNumber={() => setCodeSent(false)} />
        </div>
      ) : null}
      {panel === "wallet" ? (
        <div id={panelId("wallet")} data-auth-slot="wallet">
          <WalletPanel flow={flow} next={next} autoOpen={openWallet} />
        </div>
      ) : null}

      {pendingNotice ? <p className="auth__pending">{pendingNotice}</p> : null}

      {walletLinks && methods.wallet && !hydrated ? (
        <details className="auth__wallet-links" open>
          <summary>{auth.walletLinks}</summary>
          {walletLinks}
        </details>
      ) : null}

      <button type="button" className="auth__trouble text-link" onClick={() => toggle("recovery")} aria-expanded={panel === "recovery"} aria-controls={panel === "recovery" ? panelId("recovery") : undefined}>
        Trouble signing in?
      </button>

      {panel === "recovery" ? (
        <div id={panelId("recovery")} data-auth-slot="recovery">
          <RecoveryPanel flow={flow} />
        </div>
      ) : null}

      <AuthStatus flow={flow} idle={usable ? undefined : { text: auth.states.keyless, tone: "neutral" }} />
      <p className="auth__terms">
        {auth.terms}{" "}
        <Link href="/terms" className="text-link">
          Terms
        </Link>
        {" and "}
        <Link href="/privacy" className="text-link">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
