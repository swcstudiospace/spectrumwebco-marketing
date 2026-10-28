"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { OsClass } from "@/lib/auth/core/environment";
import { noticeCopy } from "@/lib/auth/oauth/messages";
import { androidChromeIntent, handoffUrl } from "@/lib/auth/oauth/notice";

function toast(tone: "ok" | "error", message: string) {
  window.dispatchEvent(new CustomEvent("swc:toast", { detail: { tone, message } }));
}

// Google refuses embedded browsers, and the refusal appears on Google's page after the redirect, so the visitor is
// told before the tap. It is advice, not a gate: "Show the keys anyway" is the way out of a false positive.
export function InAppBrowserNotice({ os, next, onShowKeys }: { os: OsClass; next: string; onShowKeys: () => void }) {
  const headingId = useId();
  const field = useRef<HTMLInputElement>(null);
  const [manual, setManual] = useState(false);
  const url = handoffUrl(window.location.origin, next);
  const intent = os === "android" ? androidChromeIntent(url) : null;

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(url);
      toast("ok", noticeCopy.copied);
    } catch {
      // Show the link selected so a long-press copies it even when scripted copying is refused.
      flushSync(() => setManual(true));
      field.current?.focus();
      field.current?.select();
      field.current?.setSelectionRange(0, url.length);
      const copied = typeof document.execCommand === "function" && document.execCommand("copy");
      toast(copied ? "ok" : "error", copied ? noticeCopy.copied : noticeCopy.copyFailed);
    }
  };

  return (
    <section className="oauth-notice" aria-labelledby={headingId}>
      <h3 className="oauth-notice__title" id={headingId}>
        {noticeCopy.title}
      </h3>
      <p className="oauth-notice__intro">{noticeCopy.intro}</p>
      <ol className="oauth-notice__steps">
        {noticeCopy.steps[os].map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="oauth-notice__fallback">{noticeCopy.fallback}</p>
      <div className="oauth-notice__actions">
        <button type="button" className="btn btn--secondary" onClick={copy}>
          {noticeCopy.copy}
        </button>
        {intent ? (
          <a className="btn btn--primary" href={intent}>
            {noticeCopy.openInChrome}
          </a>
        ) : null}
      </div>
      {manual ? <input ref={field} className="field__input oauth-notice__link" readOnly value={url} aria-label={noticeCopy.linkLabel} /> : null}
      <button type="button" className="text-link oauth-notice__override" onClick={onShowKeys}>
        {noticeCopy.showKeys}
      </button>
    </section>
  );
}
