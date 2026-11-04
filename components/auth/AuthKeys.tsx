"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { detectEnvironment } from "@/lib/auth/core/environment";
import type { AuthMethods } from "@/lib/auth/core/methods";
import { clearPending, loadPending, newPending, savePending } from "@/lib/auth/core/pending";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";
import type { OAuthProvider } from "@/lib/auth/oauth/codes";
import { returnHints } from "@/lib/auth/oauth/messages";
import { isOAuthProvider, startHref } from "@/lib/auth/oauth/start";
import { auth } from "@/lib/content";
import { InAppBrowserNotice } from "./oauth/InAppBrowserNotice";
import "./oauth/oauth.css";

export type AuthPanel = "email" | "phone" | "wallet" | "recovery";

// The id of the panel a key or the trouble link opens, for aria-controls.
export const panelId = (panel: AuthPanel) => `auth-panel-${panel}`;

const EMBLEMS: Record<string, ReactNode> = {
  google: <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />,
  x: <path d="M8 2.5 13.5 8 8 13.5 2.5 8Z" fill="none" stroke="currentColor" strokeWidth="1.6" />,
  email: <path d="M2.5 4.5h11v7h-11Zm0 0L8 9l5.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />,
  phone: (
    <g fill="currentColor">
      <rect x="3" y="3" width="2.4" height="2.4" />
      <rect x="6.8" y="3" width="2.4" height="2.4" />
      <rect x="10.6" y="3" width="2.4" height="2.4" />
      <rect x="3" y="6.8" width="2.4" height="2.4" />
      <rect x="6.8" y="6.8" width="2.4" height="2.4" />
      <rect x="10.6" y="6.8" width="2.4" height="2.4" />
      <rect x="6.8" y="10.6" width="2.4" height="2.4" />
    </g>
  ),
  wallet: <path d="M8 2 13.2 5v6L8 14 2.8 11V5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
};

function Emblem({ name }: { name: string }) {
  return (
    <svg className="auth-key__emblem" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {EMBLEMS[name]}
    </svg>
  );
}

// The user agent never changes, so there is nothing to subscribe to. The server snapshot is empty: the first client
// render matches the static HTML (anchors for everyone) and the notice swaps in after hydration.
const noSubscription = () => () => undefined;

export function AuthKeys({
  methods,
  panel,
  busy,
  next,
  onPanel,
  onOpening,
  onConfirm,
}: {
  methods: AuthMethods;
  panel: AuthPanel | null;
  busy: boolean;
  next: string;
  onPanel: (panel: "email" | "phone" | "wallet") => void;
  // A provider key was tapped (the page is about to leave for it), or the page came back from one.
  onOpening: (provider: OAuthProvider | null) => void;
  // The in-app notice announces its copy result through the auth flow's one live region.
  onConfirm: AuthFlow["settle"];
}) {
  const [starting, setStarting] = useState<OAuthProvider | null>(null);
  const startedRef = useRef(false);
  // The effect below runs once, so it reads the latest callback through a ref.
  const openingRef = useRef(onOpening);
  useEffect(() => {
    openingRef.current = onOpening;
  });
  const [hint, setHint] = useState<OAuthProvider | null>(null);
  const [keysForced, setKeysForced] = useState(false);
  const userAgent = useSyncExternalStore(noSubscription, () => navigator.userAgent, () => "");
  const env = useMemo(() => detectEnvironment(userAgent), [userAgent]);

  // Back from a provider restores the page from the bfcache with `starting` still set, and a return that never
  // passed through the callback (an app switch, a closed tab) leaves the pending record behind.
  useEffect(() => {
    const recover = (restored: boolean) => {
      if (restored) {
        setStarting(null);
        if (startedRef.current) openingRef.current(null);
        startedRef.current = false;
      }
      const pending = loadPending();
      if (!pending || !isOAuthProvider(pending.method)) return;
      clearPending();
      if (!new URLSearchParams(window.location.search).has("error")) setHint(pending.method);
    };
    recover(false);
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) recover(true);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const locked = busy || starting !== null;
  const noticeShown = env.inApp !== null && !keysForced && (methods.google || methods.x);

  // A same-tab link: the browser follows it, so this only records the hand-off and blocks a second start, because
  // two flows in one browser overwrite each other's PKCE verifier.
  const onStart = (provider: OAuthProvider) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (locked) {
      event.preventDefault();
      return;
    }
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setStarting(provider);
    startedRef.current = true;
    onOpening(provider);
    setHint(null);
    const pending = newPending({ method: provider, returnTo: next, data: { provider } });
    if (pending) savePending({ ...pending, phase: "handoff" });
  };

  const oauthKeys: { id: OAuthProvider; label: string; on: boolean }[] = [
    { id: "google", label: auth.methods.google, on: methods.google },
    { id: "x", label: auth.methods.x, on: methods.x },
  ];
  const panelKeys: { id: "email" | "phone" | "wallet"; label: string; on: boolean }[] = [
    { id: "email", label: auth.methods.email, on: methods.email },
    { id: "phone", label: auth.methods.phone, on: methods.phone },
    { id: "wallet", label: auth.methods.wallet, on: methods.wallet },
  ];
  const content = (id: string, label: string, on: boolean, n: number) => (
    <>
      <span className="auth-key__index" aria-hidden="true">
        {String(n + 1).padStart(2, "0")}
      </span>
      <Emblem name={id} />
      <span className="auth-key__label">{label}</span>
      {on ? null : <span className="auth-key__soon">Soon</span>}
    </>
  );

  return (
    <>
      <div className="auth__keys">
        {noticeShown
          ? <InAppBrowserNotice os={env.os} next={next} onShowKeys={() => setKeysForced(true)} onConfirm={onConfirm} />
          : oauthKeys.map((k, n) =>
              k.on ? (
                <a key={k.id} className="auth-key" href={startHref(k.id, next)} onClick={onStart(k.id)} aria-disabled={locked || undefined} aria-busy={starting === k.id || undefined}>
                  {content(k.id, k.label, k.on, n)}
                </a>
              ) : (
                <button key={k.id} type="button" className="auth-key" disabled>
                  {content(k.id, k.label, k.on, n)}
                </button>
              ),
            )}
        {panelKeys.map((k, n) => (
          <button
            key={k.id}
            type="button"
            className={panel === k.id ? "auth-key is-open" : "auth-key"}
            onClick={() => onPanel(k.id)}
            disabled={locked || !k.on}
            aria-expanded={panel === k.id}
            aria-controls={panel === k.id ? panelId(k.id) : undefined}
          >
            {content(k.id, k.label, k.on, n + oauthKeys.length)}
          </button>
        ))}
      </div>
      {hint ? (
        <p className="oauth-hint" role="note">
          {returnHints[hint]}
        </p>
      ) : null}
    </>
  );
}
