"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { detectEnvironment, probeCapabilities, uaClass, type Capabilities } from "@/lib/auth/core/environment";
import { reportAuthEvent } from "@/lib/auth/core/report";
import type { AuthFailure } from "@/lib/auth/core/types";
import type { AuthFlow, AuthStatusValue } from "@/lib/auth/core/use-auth-flow";
import { auth } from "@/lib/content";

type Snapshot = { device: string; capabilities: Capabilities };

const yesNo = (value: boolean) => (value ? "yes" : "no");

// Allow-listed fields only: never an address, email, phone, token, code, signature or the raw user agent.
function textOf(failure: AuthFailure, snapshot: Snapshot | null) {
  const lines = [`${auth.support.reference}: ${failure.ref}`, `${auth.support.method}: ${failure.method ?? "none"}`, `${auth.support.code}: ${failure.code}`];
  if (snapshot) {
    lines.push(`${auth.support.device}: ${snapshot.device}`);
    for (const [name, value] of Object.entries(snapshot.capabilities)) lines.push(`${name}: ${yesNo(value)}`);
  }
  return lines.join("\n");
}

// Read once per page load (the probe writes and removes a test key in storage). Null on the server and during
// hydration, so the first client render matches the server HTML.
let cachedSnapshot: Snapshot | null = null;
const readSnapshot = () => (cachedSnapshot ??= { device: uaClass(detectEnvironment(navigator.userAgent)), capabilities: probeCapabilities(window) });
const noSubscription = () => () => undefined;

function SupportDetails({ failure }: { failure: AuthFailure }) {
  const snapshot = useSyncExternalStore(noSubscription, readSnapshot, () => null);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const list = useRef<HTMLDListElement>(null);

  // One report per failure shown, with the allow-listed fields the reporter accepts.
  useEffect(() => {
    reportAuthEvent({ event: "support", ...(failure.method ? { method: failure.method } : {}), outcome: "info", code: failure.code, ref: failure.ref });
  }, [failure.ref, failure.method, failure.code]);

  const onCopy = async () => {
    const text = textOf(failure, snapshot);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(text);
      setCopy("copied");
    } catch {
      // Old WebViews and insecure contexts refuse scripted clipboard writes: select the list so a long-press copies it.
      const range = document.createRange();
      if (list.current) range.selectNodeContents(list.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setCopy(typeof document.execCommand === "function" && document.execCommand("copy") ? "copied" : "failed");
    }
  };

  return (
    <details className="auth__support">
      <summary>{auth.support.summary}</summary>
      <dl ref={list} className="auth__support-list">
        <dt>{auth.support.reference}</dt>
        <dd>
          <code>{failure.ref}</code>
        </dd>
        <dt>{auth.support.method}</dt>
        <dd>{failure.method ?? "none"}</dd>
        <dt>{auth.support.code}</dt>
        <dd>
          <code>{failure.code}</code>
        </dd>
        {snapshot ? (
          <>
            <dt>{auth.support.device}</dt>
            <dd>{snapshot.device}</dd>
            <dt>{auth.support.capabilities}</dt>
            <dd>
              {Object.entries(snapshot.capabilities)
                .map(([name, value]) => `${name} ${yesNo(value)}`)
                .join(", ")}
            </dd>
          </>
        ) : null}
      </dl>
      <button type="button" className="btn btn--secondary auth__support-copy" onClick={onCopy}>
        {auth.support.copy}
      </button>
      {copy === "idle" ? null : <p className="auth__support-note">{copy === "copied" ? auth.support.copied : auth.support.copyFailed}</p>}
    </details>
  );
}

// The one live region of the sign-in screen. Lanes announce through the flow, never with a region of their own
// (the wallet sheet keeps a scoped one while its dialog is open). The reference sits beside the region, not in it,
// so a screen reader reads the message once.
// `idle` is what the region says before anything has happened (no method is switched on).
export function AuthStatus({ flow, idle }: { flow: AuthFlow; idle?: AuthStatusValue }) {
  const status = flow.status ?? idle ?? null;
  const failure = flow.state.failure;
  const tone = status && status.tone !== "neutral" ? ` auth__status--${status.tone}` : "";
  return (
    <>
      <p className={`auth__status${tone}`} role="status" aria-live="polite" aria-atomic="true" data-ref={status?.ref}>
        {status?.text}
      </p>
      {failure ? (
        <>
          <p className="auth__ref">
            {auth.support.reference} <code>{failure.ref}</code>
          </p>
          <SupportDetails key={failure.ref} failure={failure} />
        </>
      ) : null}
    </>
  );
}
