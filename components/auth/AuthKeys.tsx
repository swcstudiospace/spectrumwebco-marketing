"use client";

import type { ReactNode } from "react";
import type { AuthMethods } from "@/lib/auth/core/methods";
import { auth } from "@/lib/content";

export type AuthPanel = "email" | "phone" | "wallet" | "recovery";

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

export function AuthKeys({
  methods,
  panel,
  busy,
  onOAuth,
  onPanel,
}: {
  methods: AuthMethods;
  panel: AuthPanel | null;
  busy: boolean;
  onOAuth: (provider: "google" | "x") => void;
  onPanel: (panel: "email" | "phone" | "wallet") => void;
}) {
  const keys: { id: string; label: string; on: boolean; act: () => void }[] = [
    { id: "google", label: auth.methods.google, on: methods.google, act: () => onOAuth("google") },
    { id: "x", label: auth.methods.x, on: methods.x, act: () => onOAuth("x") },
    { id: "email", label: auth.methods.email, on: methods.email, act: () => onPanel("email") },
    { id: "phone", label: auth.methods.phone, on: methods.phone, act: () => onPanel("phone") },
    { id: "wallet", label: auth.methods.wallet, on: methods.wallet, act: () => onPanel("wallet") },
  ];

  return (
    <div className="auth__keys">
      {keys.map((k, n) => (
        <button
          key={k.id}
          type="button"
          className={panel === k.id ? "auth-key is-open" : "auth-key"}
          onClick={k.act}
          disabled={busy || !k.on}
          aria-expanded={k.id === "email" || k.id === "phone" || k.id === "wallet" ? panel === k.id : undefined}
        >
          <span className="auth-key__index">{String(n + 1).padStart(2, "0")}</span>
          <Emblem name={k.id} />
          <span className="auth-key__label">{k.label}</span>
          {k.on ? null : <span className="auth-key__soon">Soon</span>}
        </button>
      ))}
    </div>
  );
}
