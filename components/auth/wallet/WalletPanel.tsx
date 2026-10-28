"use client";

import type { Web3Credentials } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { failure, fromProviderError, fromSupabaseError } from "@/lib/auth/core/errors";
import type { AuthFlow } from "@/lib/auth/core/use-auth-flow";
import { auth } from "@/lib/content";
import { browserSupabase } from "@/lib/supabase/browser";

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

export function WalletPanel({ flow, next }: { flow: AuthFlow; next: string }) {
  const [announced, setAnnounced] = useState<AnnounceDetail[]>([]);

  useEffect(() => {
    const onAnnounce = (e: Event) => {
      const detail = (e as CustomEvent<AnnounceDetail>).detail;
      if (!detail?.info?.uuid || !detail.provider) return;
      setAnnounced((prev) => (prev.some((a) => a.info.uuid === detail.info.uuid) ? prev : [...prev, detail]));
    };
    window.addEventListener("eip6963:announceProvider", onAnnounce);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    return () => window.removeEventListener("eip6963:announceProvider", onAnnounce);
  }, []);
  const wallets = detectInjectedWallets(announced);

  const wallet = async (chain: Chain, provider?: unknown) => {
    const w = window as unknown as { solana?: unknown; ethereum?: unknown };
    if (!provider && (chain === "solana" ? !w.solana : !w.ethereum)) {
      flow.fail(failure("no_wallet_detected", "wallet"));
      return;
    }
    if (!flow.begin("wallet")) return;
    // TypeScript cannot correlate `chain` with the wallet type, and auth-js duck-types an injected provider
    // at runtime, so the credentials are asserted once here instead of branching per chain.
    const credentials = { chain, statement: auth.statement, ...(provider ? { wallet: provider } : {}) } as Web3Credentials;
    try {
      const { error } = await browserSupabase().auth.signInWithWeb3(credentials);
      if (error) {
        flow.fail(fromSupabaseError(error, { method: "wallet", online: navigator.onLine }));
        return;
      }
      flow.succeed();
      window.location.assign(next);
    } catch (thrown) {
      flow.fail(fromProviderError(thrown, { online: navigator.onLine }));
    }
  };

  return (
    <div className="auth__panel auth__panel--row">
      {wallets.length === 0 ? <p className="auth__hint">{auth.states.noWallet}</p> : null}
      {wallets.map((item) => (
        <button key={item.id} type="button" className="btn btn--secondary" onClick={() => wallet(item.chain, item.provider)} disabled={flow.busy} title={item.label}>
          <span className="btn__label">{item.label}</span>
        </button>
      ))}
      {wallets.some((item) => item.chain === "solana") ? null : (
        <button type="button" className="btn btn--secondary" onClick={() => wallet("solana")} disabled={flow.busy}>
          <span className="btn__label">{auth.methods.solana}</span>
        </button>
      )}
      {wallets.some((item) => item.chain === "ethereum") ? null : (
        <button type="button" className="btn btn--secondary" onClick={() => wallet("ethereum")} disabled={flow.busy}>
          <span className="btn__label">{auth.methods.ethereum}</span>
        </button>
      )}
    </div>
  );
}
