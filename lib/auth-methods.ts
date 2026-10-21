import { supabaseKey, supabaseReady, supabaseUrl } from "@/lib/supabase/config";

export type AuthMethods = { google: boolean; x: boolean; email: boolean; phone: boolean; wallet: boolean };

const NONE: AuthMethods = { google: false, x: false, email: false, phone: false, wallet: false };
const CACHE = { next: { revalidate: 300 } };

async function providerLive(provider: string) {
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/authorize?provider=${provider}`, { headers: { apikey: supabaseKey }, redirect: "manual", signal: AbortSignal.timeout(3000), ...CACHE });
    return res.status >= 300 && res.status < 400;
  } catch {
    return false;
  }
}

async function web3Live() {
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=web3`, {
      method: "POST",
      headers: { apikey: supabaseKey, "content-type": "application/json" },
      body: JSON.stringify({ chain: "solana", message: "probe", signature: "probe" }),
      signal: AbortSignal.timeout(3000),
      ...CACHE,
    });
    const data = (await res.json().catch(() => ({}))) as { msg?: string; error_code?: string };
    const text = `${data.error_code ?? ""} ${data.msg ?? ""}`.toLowerCase();
    return res.status === 400 && !/disabled|not enabled|unsupported/.test(text);
  } catch {
    return false;
  }
}

export async function authMethods(): Promise<AuthMethods> {
  if (!supabaseReady) return NONE;
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseKey }, signal: AbortSignal.timeout(3000), ...CACHE });
    if (!res.ok) return { ...NONE, email: true };
    const data = (await res.json()) as { external?: Record<string, boolean> };
    const ext = data.external ?? {};
    const web3Keys = Object.keys(ext).filter((k) => k.startsWith("web3"));
    const [x, wallet] = await Promise.all([
      "x" in ext || ext.twitter ? Boolean(ext.x || ext.twitter) : providerLive("x"),
      web3Keys.length ? web3Keys.some((k) => ext[k]) : web3Live(),
    ]);
    return { google: Boolean(ext.google), x, email: ext.email !== false, phone: Boolean(ext.phone), wallet };
  } catch {
    return { ...NONE, email: true };
  }
}
