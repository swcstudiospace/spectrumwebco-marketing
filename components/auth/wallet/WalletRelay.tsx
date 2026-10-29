"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { relayCopy } from "@/lib/auth/wallet/messages";
import { createRelay, shortAddress } from "@/lib/auth/wallet/relay";
import { createRelaySession, type RelayEvent, type RelaySession } from "@/lib/auth/wallet/relay-session";
import { auth } from "@/lib/content";
import { browserSupabase } from "@/lib/supabase/browser";

// Inlined at build time; the picker only offers the catch-all when it is set.
const PROJECT_ID = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID ?? "";

// Above the sheet (90) and the site header, below the toasts (200), so the wallet list is never hidden under us.
const MODAL_Z_INDEX = 150;
const FALLBACK_ACCENT = "#7137ea";

// The library draws its own modal, so it is given the site's accent as a literal colour (a var() would be
// resolved inside its shadow tree) and told to inherit the page font: its default font is fetched from
// fonts.reown.com, a request we would rather not make.
function themeVariables(): Record<string, string | number> {
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--violet-600").trim();
  return { "--apkt-accent": accent || FALLBACK_ACCENT, "--apkt-font-family": "inherit", "--apkt-z-index": MODAL_Z_INDEX };
}

export type WalletRelayControls = {
  // Tap 1. Imports the library, so call it from the click handler.
  start: () => void;
  // Tap 2. Sends the wallet request in the same tick.
  sign: () => void;
  cancel: () => void;
  // The account of the connected session, short enough to read: null until the message is ready to sign.
  account: string | null;
};

type Args = { origin: string; onEvent: (event: RelayEvent) => void };

// Owns one relay session at a time. The events go to the picker, which owns the step state; this hook only adds
// what the picker should not know: the session object, the visibility re-check and the clean-up on unmount.
export function useWalletRelay({ origin, onEvent }: Args): WalletRelayControls {
  const [account, setAccount] = useState<string | null>(null);
  const sessionRef = useRef<RelaySession | null>(null);
  const eventRef = useRef(onEvent);
  useEffect(() => {
    eventRef.current = onEvent;
  });

  const start = useCallback(() => {
    const session = createRelaySession({
      load: () => createRelay({ projectId: PROJECT_ID, origin, pageUrl: window.location.href, themeVariables: themeVariables() }),
      client: browserSupabase(),
      origin,
      statement: auth.statement,
      online: () => navigator.onLine,
      emit: (event) => {
        setAccount(event.type === "ready" ? shortAddress(event.address) : null);
        eventRef.current(event);
      },
    });
    sessionRef.current = session;
    void session.start();
  }, [origin]);

  const sign = useCallback(() => sessionRef.current?.sign(), []);

  const cancel = useCallback(() => {
    const session = sessionRef.current;
    sessionRef.current = null;
    setAccount(null);
    void session?.cancel();
  }, []);

  // Back from the wallet app: the connection may be gone, and then the visitor is offered a fresh start.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") sessionRef.current?.recheck();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // A page that goes into the back/forward cache (persisted) can come back with its in-memory session, so only
  // a page that is really being unloaded is cleared.
  useEffect(() => {
    const onPageHide = (event: PageTransitionEvent) => {
      if (!event.persisted) sessionRef.current?.leave();
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  useEffect(() => () => void sessionRef.current?.cancel(), []);

  return useMemo(() => ({ start, sign, cancel, account }), [start, sign, cancel, account]);
}

// The notice and licence copies Reown's licences require beside anything that runs on their library.
function RelayLicence() {
  return (
    <p className="wallet-note wallet-licence" data-relay="licence">
      {relayCopy.licenceNotice} {relayCopy.licenceLabel}{" "}
      {relayCopy.licences.map((licence, index) => (
        <span key={licence.href}>
          {index > 0 ? ", " : ""}
          <a href={licence.href} target="_blank" rel="noopener noreferrer">
            {licence.label}
          </a>
        </span>
      ))}
      .
    </p>
  );
}

// The "Other wallets" entry. The notice is beside the button because the list that opens is a third party's.
export function RelayEntry({ onOpen, disabled }: { onOpen: () => void; disabled: boolean }) {
  return (
    <section className="wallet-section">
      <h3 className="wallet-section__title">More</h3>
      <button type="button" className="btn btn--secondary" onClick={onOpen} disabled={disabled} data-relay="open">
        {relayCopy.open}
      </button>
      <p className="wallet-note" data-relay="notice">
        {relayCopy.notice}
      </p>
      <RelayLicence />
    </section>
  );
}

// Tap 2: the message is already prepared, so this click only signs.
export function RelayReady({ account, onSign }: { account: string; onSign: () => void }) {
  return (
    <section className="wallet-section">
      <p className="wallet-note" data-relay="account">
        {relayCopy.signInAs(account)}
      </p>
      <button type="button" className="btn btn--primary" onClick={onSign} data-relay="sign">
        {relayCopy.signIn}
      </button>
      <p className="wallet-note" data-relay="notice">
        {relayCopy.notice}
      </p>
      <RelayLicence />
    </section>
  );
}

// After a lost session: one tap starts again (and opens the list or picks up the stored session).
export function RelayLost({ onAgain }: { onAgain: () => void }) {
  return (
    <section className="wallet-section">
      <p className="wallet-note">{relayCopy.lost}</p>
      <button type="button" className="btn btn--primary" onClick={onAgain} data-relay="again">
        {relayCopy.signInAgain}
      </button>
    </section>
  );
}
