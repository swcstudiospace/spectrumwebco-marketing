import { createHash, randomBytes } from "node:crypto";

export const XAI_ISSUER = "https://auth.x.ai";
export const XAI_AUTHORIZE = "https://auth.x.ai/oauth2/authorize";
export const XAI_TOKEN = "https://auth.x.ai/oauth2/token";
export const XAI_CLIENT_ID = "b1a00492-073a-47ea-816f-4c329264a828";
export const XAI_REDIRECT = "http://127.0.0.1:56121/callback";
export const XAI_SCOPES = "openid profile email offline_access grok-cli:access api:access";

const cache = new Map<string, { token: string; exp: number }>();

export function clearVoiceBearerCache() {
  cache.clear();
}

export function pkcePair() {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge, state: randomBytes(16).toString("base64url"), nonce: randomBytes(16).toString("base64url") };
}

export function authorizeUrl(input: { challenge: string; state: string; nonce: string; redirectUri?: string }) {
  const url = new URL(XAI_AUTHORIZE);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", XAI_CLIENT_ID);
  url.searchParams.set("redirect_uri", input.redirectUri ?? XAI_REDIRECT);
  url.searchParams.set("scope", XAI_SCOPES);
  url.searchParams.set("code_challenge", input.challenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("state", input.state);
  url.searchParams.set("nonce", input.nonce);
  url.searchParams.set("plan", "generic");
  return url.toString();
}
// provider-enforcement-component (maps to discovered xai-auth per scouts; file-disjoint from outbound-caller-state-machine)
export const GROK_SUPER_HEAVY = "grok-super-heavy";
const RUNTIME_PROVIDER_FLAG = "XAI_SUPER_HEAVY";

let lastProviderValidation = 0;

export function getProvider(env: Record<string, string | undefined> = process.env): string {
  const v = env[RUNTIME_PROVIDER_FLAG]?.trim() || env.XAI_VOICE_PROVIDER?.trim() || GROK_SUPER_HEAVY;
  return v.toLowerCase() === "true" || v === "1" ? GROK_SUPER_HEAVY : v;
}

export function assertProvider(envOrAny: any = process.env, useHeavy?: boolean) {
  // q1/q4: support env or (bearer, useHeavy) call sig from integration; runtime flag
  let env = process.env;
  let heavy = useHeavy;
  if (envOrAny && typeof envOrAny === "object" && !("XAI_SUPER_HEAVY" in envOrAny) && "token" in envOrAny) {
    env = process.env;
    heavy = useHeavy;
  } else if (envOrAny && typeof envOrAny === "object") {
    env = envOrAny;
  }
  const p = getProvider(env);
  const effective = heavy === true ? GROK_SUPER_HEAVY : p;
  if (effective !== GROK_SUPER_HEAVY) {
    throw new Error(`provider_enforcement_failed: ${effective} != ${GROK_SUPER_HEAVY} (SPE-16281 n4)`);
  }
  lastProviderValidation = Date.now();
  return { provider: effective, asserted: true };
}

export function revalidateOnCall(envOrAny: any = process.env, useHeavy?: boolean) {
  // q4 re-eval per call and after transients/failures; supports mixed call from route
  lastProviderValidation = 0;
  clearVoiceBearerCache();
  return assertProvider(envOrAny, useHeavy);
}

export function sanitizeTTSInput(text: unknown): string {
  // sanitize TTS input; handle string or obj for integration; security
  let s = "";
  if (typeof text === "string") s = text;
  else if (text && typeof text === "object") {
    const o = text as any;
    s = [o.name, o.topic, o.text, o.say].filter((v) => typeof v === "string").join(" ");
  }
  return s
    .replace(/[\x00-\x1F\x7F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1800);
}


export function providerStatus() {
  return { lastValidated: lastProviderValidation, provider: getProvider() };
}

function stringField(value: unknown, key: string) {
  if (!value || typeof value !== "object" || !(key in value)) return "";
  const field = value[key as keyof typeof value];
  return typeof field === "string" ? field : "";
}

function numberField(value: unknown, key: string) {
  if (!value || typeof value !== "object" || !(key in value)) return 0;
  const field = value[key as keyof typeof value];
  return typeof field === "number" ? field : 0;
}

async function tokenRequest(body: URLSearchParams) {
  const res = await fetch(XAI_TOKEN, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body,
    signal: AbortSignal.timeout(8000),
  });
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`xai_token_${res.status}`);
  const access = stringField(data, "access_token");
  if (!access) throw new Error("xai_token_missing");
  return {
    access,
    refresh: stringField(data, "refresh_token"),
    expiresIn: numberField(data, "expires_in") || 3600,
  };
}

export function exchangeCode(input: { code: string; verifier: string; redirectUri?: string }) {
  return tokenRequest(new URLSearchParams({
    grant_type: "authorization_code",
    code: input.code,
    redirect_uri: input.redirectUri ?? XAI_REDIRECT,
    client_id: XAI_CLIENT_ID,
    code_verifier: input.verifier,
  }));
}

export function refreshAccessToken(refreshToken: string) {
  return tokenRequest(new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: XAI_CLIENT_ID,
  }));
}

export async function resolveVoiceBearer(env: Record<string, string | undefined> = process.env) {
  // enforce at every resolve (before calls); reval on transient failure paths
  try {
    revalidateOnCall(env);
  } catch (e) {
    console.error("provider enforcement blocked", { reason: e instanceof Error ? e.message : "assert" });
    return null; // graceful degradation: no bearer if provider not asserted
  }
  // credential isolation: prefer oauth exclusively when present; never expose both sources together
  const refresh = env.XAI_OAUTH_REFRESH_TOKEN?.trim() ?? "";
  if (refresh) {
    const stamp = createHash("sha256").update(refresh).digest("hex").slice(0, 16);
    const hit = cache.get(stamp);
    if (hit && hit.exp > Date.now() + 60_000) return { token: hit.token, source: "oauth" as const, provider: getProvider(env) };
    try {
      const next = await refreshAccessToken(refresh);
      cache.set(stamp, { token: next.access, exp: Date.now() + next.expiresIn * 1000 });
      return { token: next.access, source: "oauth" as const, provider: getProvider(env) };
    } catch (err) {
      console.error("xai oauth refresh failed", { hop: "refresh", reason: err instanceof Error ? err.name : "refresh" });
      // revalidate after transient
      revalidateOnCall(env);
    }
  }
  const key = env.XAI_API_KEY?.trim() ?? "";
  if (key) {
    // isolate: api-key path only when no oauth; still asserted
    return { token: key, source: "api-key" as const, provider: getProvider(env) };
  }
  return null;
}
