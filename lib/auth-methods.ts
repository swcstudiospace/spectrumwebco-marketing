import { supabaseKey, supabaseReady, supabaseUrl } from "@/lib/supabase/config";

export type AuthMethods = { google: boolean; x: boolean; email: boolean; phone: boolean; wallet: boolean };

const NONE: AuthMethods = { google: false, x: false, email: false, phone: false, wallet: false };

export async function authMethods(): Promise<AuthMethods> {
  if (!supabaseReady) return NONE;
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseKey }, next: { revalidate: 300 } });
    if (!res.ok) return { ...NONE, email: true };
    const data = (await res.json()) as { external?: Record<string, boolean> };
    const ext = data.external ?? {};
    const web3 = Object.entries(ext).some(([k, v]) => k.startsWith("web3") && v);
    const web3Known = Object.keys(ext).some((k) => k.startsWith("web3"));
    return {
      google: Boolean(ext.google),
      x: Boolean(ext.x || ext.twitter),
      email: ext.email !== false,
      phone: Boolean(ext.phone),
      // Unknown Web3 settings state must render as unavailable ("Soon") rather than lit-but-failing; when the dashboard Web3 toggles are on, settings expose `web3*` keys and the flag is exact.
      wallet: web3Known ? web3 : false,
    };
  } catch {
    return { ...NONE, email: true };
  }
}
