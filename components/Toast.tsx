"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { consumePendingToasts } from "@/components/ToastLazy";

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
  const timersRef = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<ToastDetail>).detail;
      if (!detail || typeof detail.message !== "string" || detail.message.trim() === "") return;
      const tone: ToastTone = detail.tone === "error" ? "error" : "ok";
      idRef.current += 1;
      const id = idRef.current;
      setItems((prev) => [...prev.slice(-(MAX_VISIBLE - 1)), { id, tone, message: detail.message as string }]);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        dismiss(id);
      }, DISMISS_MS);
      timers.set(timer, id);
    };
    window.addEventListener("swc:toast", onToast);
    for (const detail of consumePendingToasts()) {
      onToast(new CustomEvent("swc:toast", { detail }));
    }
    return () => {
      window.removeEventListener("swc:toast", onToast);
      timers.forEach((_, timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, [dismiss]);

  if (items.length === 0) return null;

  return (
    <div className="swc-toasts" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className="swc-toast" data-tone={item.tone} role="status">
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
