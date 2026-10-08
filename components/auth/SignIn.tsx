"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { AuthMethods } from "@/lib/auth-methods";
import { auth } from "@/lib/content";
import { auMobile } from "@/lib/phone";
import { browserSupabase } from "@/lib/supabase/browser";

type Panel = "email" | "phone" | "wallet" | "recovery" | null;
type Status = { text: string; tone: "ok" | "error" } | null;
type Chain = "solana" | "ethereum";

type InjectedWallet = { id: string; label: string; chain: Chain; provider: unknown };

type AnnounceDetail = { info: { uuid: string; name: string; rdns?: string }; provider: unknown };

function evmName(p: Record<string, unknown>, fallback: string) {
  if (typeof p.isMetaMask === "boolean" && p.isMetaMask && !p.isBraveWallet) return "MetaMask";
  if (p.isCoinbaseWallet) return "Coinbase Wallet";
  if (p.isBraveWallet) return "Brave Wallet";
  if (p.isPhantom) return "Phantom";
  if (p.isRabby) return "Rabby";
  if (p.isTrust) return "Trust Wallet";
  if (typeof p.providerName === "string" && p.providerName) return p.providerName;
  return fallback;
}

function detectInjectedWallets(announced: AnnounceDetail[]): InjectedWallet[] {
  if (typeof window === "undefined") return [];
  const w = window as unknown as Record<string, unknown>;
  const out: InjectedWallet[] = [];
  const seen = new Set<unknown>();
  const pushEvm = (p: unknown, fallback: string, announcedName?: string) => {
    if (!p || typeof p !== "object" || seen.has(p)) return;
    seen.add(p);
    const name = announcedName || undefined;
    out.push({ id: `evm-${out.length}`, label: name ? name : evmName(p as Record<string, unknown>, fallback), chain: "ethereum", provider: p });
  };
  const eth = w.ethereum as (Record<string, unknown> & { providers?: unknown[] }) | undefined;
  if (eth) {
    if (Array.isArray(eth.providers) && eth.providers.length > 0) eth.providers.forEach((p, n) => pushEvm(p, `Ethereum wallet ${n + 1}`));
    else pushEvm(eth, "Ethereum wallet");
  }
  for (const a of announced) pushEvm(a.provider, a.info.name || "Ethereum wallet", a.info.name || undefined);
  const pushSol = (p: unknown, label: string) => {
    if (!p || typeof p !== "object" || seen.has(p)) return;
    seen.add(p);
    out.push({ id: `sol-${out.length}`, label, chain: "solana", provider: p });
  };
  const phantomSol = (w.phantom as Record<string, unknown> | undefined)?.solana;
  pushSol(w.solana, typeof (w.solana as Record<string, unknown> | undefined)?.isPhantom !== "undefined" ? "Phantom" : "Solana wallet");
  pushSol(phantomSol, "Phantom");
  pushSol(w.braveSolana, "Brave Wallet");
  pushSol(w.solflare, "Solflare");
  pushSol(w.backpack, "Backpack");
  return out;
}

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

function unavailable(message?: string) {
  return /not enabled|disabled|unsupported|provider/i.test(message ?? "");
}

const RECOVERY_BODY = "Enter the email on your account and we'll send you a recovery link to get back in. No password needed.";
const RECOVERY_SENT = "Check your inbox — we've sent you a recovery link.";

function toast(tone: "ok" | "error", message: string) {
  window.dispatchEvent(new CustomEvent("swc:toast", { detail: { tone, message } }));
}

export function SignIn({ next, methods, error }: { next: string; methods: AuthMethods; error?: boolean }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [status, setStatus] = useState<Status>(error ? { text: auth.states.failed, tone: "error" } : null);
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [announced, setAnnounced] = useState<AnnounceDetail[]>([]);

  useEffect(() => {
    if (panel !== "wallet") return;
    const onAnnounce = (e: Event) => {
      const detail = (e as CustomEvent<AnnounceDetail>).detail;
      if (!detail?.info?.uuid || !detail.provider) return;
      setAnnounced((prev) => (prev.some((a) => a.info.uuid === detail.info.uuid) ? prev : [...prev, detail]));
    };
    window.addEventListener("eip6963:announceProvider", onAnnounce);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    return () => window.removeEventListener("eip6963:announceProvider", onAnnounce);
  }, [panel]);
  const wallets = panel === "wallet" ? detectInjectedWallets(announced) : [];

  const callback = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const fail = (message?: string) => setStatus({ text: unavailable(message) ? auth.states.unavailable : auth.states.failed, tone: "error" });
  const begin = () => {
    setBusy(true);
    setStatus({ text: auth.states.working, tone: "ok" });
  };

  const oauth = async (provider: "google" | "x") => {
    begin();
    const { error: err } = await browserSupabase().auth.signInWithOAuth({ provider, options: { redirectTo: callback() } });
    if (err) {
      fail(err.message);
      setBusy(false);
    }
  };

  const sendLink = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!email) return;
    begin();
    const { error: err } = await browserSupabase().auth.signInWithOtp({ email, options: { emailRedirectTo: callback(), shouldCreateUser: true } });
    setBusy(false);
    if (err) fail(err.message);
    else setStatus({ text: auth.states.emailSent, tone: "ok" });
  };

  const requestRecovery = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("recovery-email") ?? "").trim();
    if (!email) return;
    begin();
    try {
      const res = await fetch("/api/auth/recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("recovery failed");
      setBusy(false);
      setStatus({ text: RECOVERY_SENT, tone: "ok" });
      toast("ok", RECOVERY_SENT);
    } catch {
      setBusy(false);
      setStatus({ text: auth.states.failed, tone: "error" });
      toast("error", auth.states.failed);
    }
  };

  const e164 = (v: string) => {
    const n = auMobile(v);
    return n ? `+${n}` : "";
  };

  const sendCode = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const to = e164(phone);
    if (!to) { setBusy(false); setStatus({ text: auth.states.phoneFormat, tone: "error" }); return; }
    begin();
    const { error: err } = await browserSupabase().auth.signInWithOtp({ phone: to });
    setBusy(false);
    if (err) {
      fail(err.message);
      return;
    }
    setCodeSent(true);
    setStatus({ text: auth.states.codeSent, tone: "ok" });
  };

  const verifyCode = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const token = String(new FormData(e.currentTarget).get("code") ?? "").trim();
    if (!token) return;
    begin();
    const to = e164(phone);
    if (!to) { setBusy(false); fail(undefined); return; }
    const { error: err } = await browserSupabase().auth.verifyOtp({ phone: to, token, type: "sms" });
    if (err) {
      setBusy(false);
      fail(err.message);
      return;
    }
    window.location.assign(next);
  };

  const wallet = async (chain: Chain, provider?: unknown) => {
    const w = window as unknown as { solana?: unknown; ethereum?: unknown };
    if (!provider && (chain === "solana" ? !w.solana : !w.ethereum)) {
      setStatus({ text: auth.states.noWallet, tone: "error" });
      return;
    }
    begin();
    try {
      const client = browserSupabase().auth;
      const { error: err } =
        chain === "solana"
          ? await client.signInWithWeb3(
              provider
                ? { chain: "solana", statement: auth.statement, wallet: provider as never }
                : { chain: "solana", statement: auth.statement },
            )
          : await client.signInWithWeb3(
              provider
                ? { chain: "ethereum", statement: auth.statement, wallet: provider as never }
                : { chain: "ethereum", statement: auth.statement },
            );
      if (err) {
        setBusy(false);
        fail(err.message);
        return;
      }
      window.location.assign(next);
    } catch (err) {
      setBusy(false);
      fail(err instanceof Error ? err.message : undefined);
    }
  };

  const keys: { id: string; label: string; on: boolean; act: () => void }[] = [
    { id: "google", label: auth.methods.google, on: methods.google, act: () => oauth("google") },
    { id: "x", label: auth.methods.x, on: methods.x, act: () => oauth("x") },
    { id: "email", label: auth.methods.email, on: methods.email, act: () => setPanel(panel === "email" ? null : "email") },
    { id: "phone", label: auth.methods.phone, on: methods.phone, act: () => setPanel(panel === "phone" ? null : "phone") },
    { id: "wallet", label: auth.methods.wallet, on: methods.wallet, act: () => setPanel(panel === "wallet" ? null : "wallet") },
  ];

  return (
    <div className="auth" data-reveal>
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

      {panel === "email" ? (
        <form className="auth__panel" onSubmit={sendLink}>
          <label className="field" htmlFor="auth-email">
            <span className="field__label">{auth.fields.email}</span>
            <input id="auth-email" className="field__input" type="email" name="email" autoComplete="email" required maxLength={200} />
          </label>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            <span className="btn__label">{auth.methods.email}</span>
          </button>
        </form>
      ) : null}

      {panel === "phone" ? (
        codeSent ? (
          <form className="auth__panel" onSubmit={verifyCode}>
            <label className="field" htmlFor="auth-code">
              <span className="field__label">{auth.fields.code}</span>
              <input id="auth-code" className="field__input auth__code" type="text" name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={10} />
            </label>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              <span className="btn__label">{auth.states.verify}</span>
            </button>
          </form>
        ) : (
          <form className="auth__panel" onSubmit={sendCode}>
            <label className="field" htmlFor="auth-phone">
              <span className="field__label">{auth.fields.phone}</span>
              <input
                id="auth-phone"
                className="field__input"
                type="tel"
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                placeholder="04xx xxx xxx"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              <span className="btn__label">{auth.methods.phone}</span>
            </button>
          </form>
        )
      ) : null}

      {panel === "wallet" ? (
        <div className="auth__panel auth__panel--row">
          {wallets.length === 0 ? <p className="auth__hint">{auth.states.noWallet}</p> : null}
          {wallets.map((item) => (
            <button
              key={item.id}
              type="button"
              className="btn btn--secondary"
              onClick={() => wallet(item.chain, item.provider)}
              disabled={busy}
              title={item.label}
            >
              <span className="btn__label">{item.label}</span>
            </button>
          ))}
          {wallets.some((item) => item.chain === "solana") ? null : (
            <button type="button" className="btn btn--secondary" onClick={() => wallet("solana")} disabled={busy}>
              <span className="btn__label">{auth.methods.solana}</span>
            </button>
          )}
          {wallets.some((item) => item.chain === "ethereum") ? null : (
            <button type="button" className="btn btn--secondary" onClick={() => wallet("ethereum")} disabled={busy}>
              <span className="btn__label">{auth.methods.ethereum}</span>
            </button>
          )}
        </div>
      ) : null}

      <button
        type="button"
        className="auth__trouble text-link"
        onClick={() => setPanel(panel === "recovery" ? null : "recovery")}
        aria-expanded={panel === "recovery"}
      >
        Trouble signing in?
      </button>

      {panel === "recovery" ? (
        <form className="auth__panel" onSubmit={requestRecovery}>
          <p className="auth__hint">{RECOVERY_BODY}</p>
          <label className="field" htmlFor="auth-recovery-email">
            <span className="field__label">{auth.fields.email}</span>
            <input
              id="auth-recovery-email"
              className="field__input"
              type="email"
              name="recovery-email"
              autoComplete="email"
              required
              maxLength={200}
            />
          </label>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            <span className="btn__label">Send recovery link</span>
          </button>
        </form>
      ) : null}

      <p className={status ? `auth__status auth__status--${status.tone}` : "auth__status"} role="status" aria-live="polite">
        {status?.text}
      </p>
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
