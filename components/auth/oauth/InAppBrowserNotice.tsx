"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { OsClass } from "@/lib/auth/core/environment";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";
import { noticeCopy } from "@/lib/auth/oauth/messages";
import { androidChromeIntent, handoffUrl } from "@/lib/auth/oauth/notice";

// Google refuses embedded browsers, and the refusal appears on Google's page after the redirect, so the visitor is
// told before the tap. It is advice, not a gate: "Show the keys anyway" is the way out of a false positive.
// The copy result is announced through the auth flow's one live region (onConfirm), never a second region.
export function InAppBrowserNotice({ os, next, onShowKeys, onConfirm }: { os: OsClass; next: string; onShowKeys: () => void; onConfirm: AuthFlow["settle"] }) {
  const headingId = useId();
  const field = useRef<HTMLInputElement>(null);
  const [manual, setManual] = useState(false);
  const url = handoffUrl(window.location.origin, next);
  const intent = os === "android" ? androidChromeIntent(url) : null;

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(url);
      onConfirm({ text: noticeCopy.copied, tone: "ok" });
    } catch {
      // Show the link selected so a long-press copies it even when scripted copying is refused.
      flushSync(() => setManual(true));
      field.current?.focus();
      field.current?.select();
      field.current?.setSelectionRange(0, url.length);
      const copied = typeof document.execCommand === "function" && document.execCommand("copy");
      onConfirm(copied ? { text: noticeCopy.copied, tone: "ok" } : { text: noticeCopy.copyFailed, tone: "error" });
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
