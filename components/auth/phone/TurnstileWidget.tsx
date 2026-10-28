"use client";

import { useEffect, useRef } from "react";
import { loadTurnstile, type TurnstileApi } from "@/lib/auth/sms/captcha";

// Next inlines only this literal form, at build time. With no key the widget renders nothing and loads nothing.
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export const turnstileEnabled = SITE_KEY !== "";

// Below this width the flexible widget (300 px minimum) would overflow the panel.
const FLEXIBLE_MIN_WIDTH = 300;

// Mounted only while the phone panel is open, so the Cloudflare script is fetched only when text sign-in is
// used. A token is single use: the panel bumps `resetSignal` after every send attempt to get a fresh one.
export function TurnstileWidget({ onToken, onError, resetSignal }: { onToken: (token: string | null) => void; onError: () => void; resetSignal: number }) {
  const container = useRef<HTMLDivElement>(null);
  const api = useRef<TurnstileApi | null>(null);
  const widget = useRef<string | null>(null);
  // The callbacks change on every render; the widget is rendered once.
  const handlers = useRef({ onToken, onError });
  useEffect(() => {
    handlers.current = { onToken, onError };
  });

  useEffect(() => {
    const target = container.current;
    if (!SITE_KEY || !target) return;
    let cancelled = false;
    loadTurnstile({ document, window: window as Window & { turnstile?: TurnstileApi } }).then(
      (turnstile) => {
        if (cancelled) return;
        api.current = turnstile;
        widget.current = turnstile.render(target, {
          sitekey: SITE_KEY,
          callback: (token) => handlers.current.onToken(token),
          "error-callback": () => handlers.current.onError(),
          "expired-callback": () => handlers.current.onToken(null),
          theme: "light",
          size: target.clientWidth >= FLEXIBLE_MIN_WIDTH ? "flexible" : "compact",
        });
      },
      () => {
        if (!cancelled) handlers.current.onError();
      },
    );
    return () => {
      cancelled = true;
      if (api.current && widget.current) api.current.remove(widget.current);
      api.current = null;
      widget.current = null;
    };
  }, []);

  useEffect(() => {
    if (resetSignal > 0 && api.current && widget.current) api.current.reset(widget.current);
  }, [resetSignal]);

  return SITE_KEY ? <div ref={container} className="auth-phone__captcha" /> : null;
}
