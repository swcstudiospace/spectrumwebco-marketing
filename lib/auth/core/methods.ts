import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";

export type AuthMethods = {
  google: boolean;
  x: boolean;
  email: boolean;
  phone: boolean;
  wallet: boolean;
  // The WalletConnect-style catch-all for other wallets is configured.
  relay: boolean;
  // A CAPTCHA site key is configured.
  captcha: boolean;
};

export type MethodsEnv = { url: string; key: string; reownProjectId?: string; turnstileSiteKey?: string };

export type MethodsDeps = {
  fetch?: (url: string, init?: RequestInit) => Promise<Response>;
  env?: MethodsEnv;
  // Next data-cache window in seconds; defaults to AUTH_SETTINGS_REVALIDATE_SECONDS, else five minutes.
  revalidate?: number;
};

const DEFAULT_REVALIDATE_SECONDS = 300;
const WEB3_DISABLED = /disabled|not enabled|unsupported/;
// A hung auth server must not hang the login page render: a timed-out call counts as any other network failure.
const FETCH_TIMEOUT_MS = 3000;

// Production never sets the variable. The hermetic e2e sets it to 0 so the fake Supabase's settings can
// change between tests instead of staying in the data cache for five minutes.
function revalidateSeconds(explicit?: number) {
  if (explicit !== undefined && Number.isInteger(explicit) && explicit >= 0) return explicit;
  const raw = process.env.AUTH_SETTINGS_REVALIDATE_SECONDS;
  return raw !== undefined && /^\d+$/.test(raw) ? Number(raw) : DEFAULT_REVALIDATE_SECONDS;
}

// Literal process.env reads so Next can inline the public variables.
function defaultEnv(): MethodsEnv {
  return {
    url: supabaseUrl,
    key: supabaseKey,
    reownProjectId: process.env.NEXT_PUBLIC_REOWN_PROJECT_ID,
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  };
}

type Ctx = { fetch: NonNullable<MethodsDeps["fetch"]>; url: string; key: string; cache: { next: { revalidate: number } } };

// A 3xx to the provider means it is on. A redirect to an error page (an absolute Location carrying an
// error parameter, or no usable Location at all) does not count.
async function providerLive(ctx: Ctx, provider: string) {
  try {
    const res = await ctx.fetch(`${ctx.url}/auth/v1/authorize?provider=${provider}`, { headers: { apikey: ctx.key }, redirect: "manual", signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), ...ctx.cache });
    if (res.status < 300 || res.status >= 400) return false;
    const target = new URL(res.headers.get("location") ?? "");
    return !target.searchParams.has("error") && !new URLSearchParams(target.hash.slice(1)).has("error");
  } catch {
    return false;
  }
}

// Used only when settings list no web3 keys. A bad payload gets a 400 validation error when the provider is
// on and a disabled error otherwise, so the probe never needs a valid signature. It still spends one call of
// the project's web3 rate limit per cache window, which is why it is the fallback and not the default.
async function web3Live(ctx: Ctx) {
  try {
    const res = await ctx.fetch(`${ctx.url}/auth/v1/token?grant_type=web3`, {
      method: "POST",
      headers: { apikey: ctx.key, "content-type": "application/json" },
      body: JSON.stringify({ chain: "solana", message: "probe", signature: "probe" }),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      ...ctx.cache,
    });
    const data = (await res.json().catch(() => ({}))) as { msg?: string; error_code?: string };
    const text = `${data.error_code ?? ""} ${data.msg ?? ""}`.toLowerCase();
    return res.status === 400 && !WEB3_DISABLED.test(text);
  } catch {
    return false;
  }
}

export async function authMethods(deps: MethodsDeps = {}): Promise<AuthMethods> {
  const env = deps.env ?? defaultEnv();
  const flags = { relay: Boolean(env.reownProjectId), captcha: Boolean(env.turnstileSiteKey) };
  const none = { google: false, x: false, email: false, phone: false, wallet: false, ...flags };
  if (!env.url || !env.key) return none;

  const ctx: Ctx = {
    fetch: deps.fetch ?? ((input, init) => fetch(input, init)),
    url: env.url,
    key: env.key,
    cache: { next: { revalidate: revalidateSeconds(deps.revalidate) } },
  };
  try {
    const res = await ctx.fetch(`${env.url}/auth/v1/settings`, { headers: { apikey: env.key }, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), ...ctx.cache });
    if (!res.ok) return { ...none, email: true };
    const data = (await res.json()) as { external?: Record<string, boolean> } | null;
    const ext = data && typeof data === "object" ? (data.external ?? {}) : {};
    const web3Keys = Object.keys(ext).filter((k) => k.startsWith("web3"));
    const [x, wallet] = await Promise.all([
      // Hosted settings list only the legacy `twitter` key (false even while X OAuth2 is on), so an explicit
      // `x` or a true `twitter` decides and a false `twitter` alone falls through to the authorize probe.
      "x" in ext || ext.twitter ? Boolean(ext.x || ext.twitter) : providerLive(ctx, "x"),
      web3Keys.length ? web3Keys.some((k) => ext[k]) : web3Live(ctx),
    ]);
    return { google: Boolean(ext.google), x, email: ext.email !== false, phone: Boolean(ext.phone), wallet, ...flags };
  } catch {
    // Settings unreachable or not JSON: email is the one method that works without provider config.
    return { ...none, email: true };
  }
}
