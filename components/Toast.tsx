"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { consumePendingToasts } from "@/components/ToastLazy";
import { createDismissals } from "@/lib/toast-dismissals";

type ToastTone = "ok" | "error";

type ToastItem = {
  id: number;
  tone: ToastTone;
  message: string;
};

type ToastDetail = {
  tone?: ToastTone;
  message?: string;
};

const DISMISS_MS = 4000;
const MAX_VISIBLE = 4;

export function Toast() {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const [dismissals] = useState(() =>
    createDismissals(
      { set: (fn, ms) => window.setTimeout(fn, ms), clear: (handle) => window.clearTimeout(handle) },
      DISMISS_MS,
      (id) => setItems((prev) => prev.filter((item) => item.id !== id)),
    ),
  );

  // Arms a timer for every shown toast that lacks one. This also re-arms
  // toasts kept across a Strict Mode cleanup and setup.
  useEffect(() => {
    dismissals.sync(items.map((item) => item.id));
  }, [dismissals, items]);

  useEffect(() => () => dismissals.clearAll(), [dismissals]);

  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<ToastDetail>).detail;
      if (!detail || typeof detail.message !== "string" || detail.message.trim() === "") return;
      const tone: ToastTone = detail.tone === "error" ? "error" : "ok";
      const message = detail.message;
      idRef.current += 1;
      const id = idRef.current;
      setItems((prev) => [...prev.slice(-(MAX_VISIBLE - 1)), { id, tone, message }]);
    };
    window.addEventListener("swc:toast", onToast);
    for (const detail of consumePendingToasts()) {
      onToast(new CustomEvent("swc:toast", { detail }));
    }
    return () => window.removeEventListener("swc:toast", onToast);
  }, []);

  // The live region stays mounted even when empty: screen readers only announce
  // changes to a region that already existed, so mounting it with the first toast
  // would drop that toast. The region announces each toast, so the toasts carry no
  // role of their own, which would announce them twice.
  return (
    <div className="swc-toasts" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className="swc-toast" data-tone={item.tone}>
          <span className="swc-toast__dot" aria-hidden="true" />
          <p className="swc-toast__message">{item.message}</p>
          <button type="button" className="swc-toast__close" onClick={() => dismiss(item.id)} aria-label="Dismiss notification">
            <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d="M2 2l8 8M10 2l-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
