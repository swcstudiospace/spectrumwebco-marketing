// Read-only auth doctor (D-13). One pass of a few requests, every result a fixed
// PASS|WARN|FAIL line made of a stable check id and a reason code from a closed union.
// Nothing read from a response or the environment is ever copied into a result.

import { isRedirectAllowed } from "./redirect-glob";

export type DoctorLevel = "PASS" | "WARN" | "FAIL";

export type DoctorReason =
  | "ok"
  | "network"
  | "timeout"
  | "http_status"
  | "bad_payload"
  | "field_not_reported"
  | "provider_off"
  | "settings_report_off"
  | "no_provider_redirect"
  | "no_es256_key"
  | "not_deployed"
  | "accepts_unsigned"
  | "unexpected_status"
  | "skipped_no_token"
  | "no_project_ref"
  | "management_denied"
  | "phone_off_hook_on"
  | "phone_on_hook_off"
  | "phone_off_hook_off"
  | "below_floor"
  | "above_ceiling"
  | "x_users_without_email_fail"
  | "captcha_on_email_wallet_no_token"
  | "site_key_set_captcha_off"
  | "canonical_host_missing"
  | "callback_url_not_allowed"
  | "confirm_url_not_allowed"
  | "return_urls_not_allowed"
  | "chain_off"
  | "email_hook_off"
  | "sms_hook_off"
  | "missing_supabase_url"
  | "missing_supabase_key"
  | "invalid_supabase_url"
  | "invalid_site_url"
  | "internal_error";

export type DoctorResult = { level: DoctorLevel; id: string; reason: DoctorReason };

export type DoctorDeps = {
  fetch: typeof fetch;
  env: Record<string, string | undefined>;
  site?: string;
};

// Below this the shared project's email limit makes magic links unreliable (live value on 2026-10-28: 2).
export const EMAIL_RATE_FLOOR = 10;
// Above this a text-bombing run costs real money (docs/auth/sms-decision.md).
export const SMS_RATE_CEILING = 30;

const DEFAULT_SITE = "https://www.spectrumweb.co";
const TIMEOUT_MS = 8000;
const MANAGEMENT_HOST = "api.supabase.com";
const GOOGLE_HOSTS = ["accounts.google.com"];
const X_HOSTS = ["x.com", "twitter.com"];
// A bad payload gets a 400 validation error when Web3 is on and a "disabled" error otherwise (same rule as authMethods).
const WEB3_DISABLED = /disabled|not enabled|unsupported/;

export type DoctorConfig = { supabase: string; key: string; site: string; ref?: string; token?: string; turnstile: boolean };
export type DoctorConfigError = { error: "missing_supabase_url" | "missing_supabase_key" | "invalid_supabase_url" | "invalid_site_url" };

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function origin(raw: string): string | undefined {
  try {
    return new URL(raw).origin;
  } catch {
    return undefined;
  }
}

export function readConfig(env: DoctorDeps["env"], site?: string): DoctorConfig | DoctorConfigError {
  const rawUrl = clean(env.NEXT_PUBLIC_SUPABASE_URL);
  if (!rawUrl) return { error: "missing_supabase_url" };
  const key = clean(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!key) return { error: "missing_supabase_key" };
  const supabase = origin(rawUrl);
  if (!supabase) return { error: "invalid_supabase_url" };
  const siteOrigin = origin(clean(site) ?? clean(env.NEXT_PUBLIC_SITE_URL) ?? DEFAULT_SITE);
  if (!siteOrigin) return { error: "invalid_site_url" };
  const host = new URL(supabase).hostname;
  return {
    supabase,
    key,
    site: siteOrigin,
    ref: host.endsWith(".supabase.co") ? host.split(".")[0] : undefined,
    token: clean(env.SUPABASE_ACCESS_TOKEN),
    turnstile: Boolean(clean(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)),
  };
}

// --- the single request path -------------------------------------------------

type Req = { method?: "GET" | "POST"; url: string; headers?: Record<string, string>; body?: string; manual?: boolean };
type Reply = { ok: true; res: Response } | { ok: false; reason: "network" | "timeout" };

type Ctx = {
  cfg: DoctorConfig;
  fetch: typeof fetch;
  // The only POSTs the doctor may ever send.
  posts: ReadonlySet<string>;
  hosts: ReadonlySet<string>;
};

function makeCtx(cfg: DoctorConfig, doFetch: typeof fetch): Ctx {
  return {
    cfg,
    fetch: doFetch,
    posts: new Set([`${cfg.site}/api/auth/email-hook`, `${cfg.site}/api/auth/sms-hook`, `${cfg.supabase}/auth/v1/token?grant_type=web3`]),
    hosts: new Set([new URL(cfg.supabase).host, new URL(cfg.site).host, MANAGEMENT_HOST]),
  };
}

// A violation is a bug in this file, not a runtime condition, so it throws instead of returning a result.
function assertAllowed(ctx: Ctx, req: Req) {
  const method = req.method ?? "GET";
  const url = new URL(req.url);
  if (!ctx.hosts.has(url.host)) throw new Error("doctor: host not allowed");
  if (method === "POST" && !ctx.posts.has(req.url)) throw new Error("doctor: POST not allowed");
  const names = Object.keys(req.headers ?? {}).map((n) => n.toLowerCase());
  if (names.includes("authorization") && (url.host !== MANAGEMENT_HOST || method !== "GET")) throw new Error("doctor: token not allowed here");
  if (names.includes("apikey") && url.host !== new URL(ctx.cfg.supabase).host) throw new Error("doctor: key not allowed here");
}

async function send(ctx: Ctx, req: Req): Promise<Reply> {
  assertAllowed(ctx, req);
  try {
    const res = await ctx.fetch(req.url, {
      method: req.method ?? "GET",
      headers: req.headers,
      body: req.body,
      redirect: req.manual ? "manual" : "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return { ok: true, res };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    return { ok: false, reason: name === "TimeoutError" || name === "AbortError" ? "timeout" : "network" };
  }
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return undefined;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const pass = (id: string): DoctorResult => ({ level: "PASS", id, reason: "ok" });
const warn = (id: string, reason: DoctorReason): DoctorResult => ({ level: "WARN", id, reason });
const fail = (id: string, reason: DoctorReason): DoctorResult => ({ level: "FAIL", id, reason });

function netFail(id: string, reply: { reason: "network" | "timeout" }): DoctorResult {
  return fail(id, reply.reason);
}

// --- Management API (optional) ------------------------------------------------

type Management =
  | { state: "skipped"; result: DoctorResult }
  | { state: "unavailable"; result: DoctorResult }
  | { state: "ok"; data: Record<string, unknown> };

async function loadManagement(ctx: Ctx): Promise<Management> {
  const id = "config.management";
  const { token, ref } = ctx.cfg;
  if (!token) return { state: "skipped", result: warn(id, "skipped_no_token") };
  if (!ref) return { state: "skipped", result: warn(id, "no_project_ref") };
  const reply = await send(ctx, { url: `https://${MANAGEMENT_HOST}/v1/projects/${ref}/config/auth`, headers: { authorization: `Bearer ${token}` } });
  if (!reply.ok) return { state: "unavailable", result: netFail(id, reply) };
  if (reply.res.status === 401 || reply.res.status === 403) return { state: "unavailable", result: warn(id, "management_denied") };
  if (!reply.res.ok) return { state: "unavailable", result: warn(id, "http_status") };
  const data = await readJson(reply.res);
  if (!isRecord(data)) return { state: "unavailable", result: warn(id, "bad_payload") };
  return { state: "ok", data };
}

const flag = (data: Record<string, unknown>, name: string): boolean | undefined => (typeof data[name] === "boolean" ? (data[name] as boolean) : undefined);
const count = (data: Record<string, unknown>, name: string): number | undefined => (typeof data[name] === "number" ? (data[name] as number) : undefined);

function hostOfPattern(entry: string): string | undefined {
  try {
    // Wildcards are not valid in a URL host; swap them for a letter so the rest still parses.
    return new URL(entry.trim().replace(/\*+/g, "x")).host;
  } catch {
    return undefined;
  }
}

// The two URLs the app sends Supabase as return addresses, checked the way Supabase checks them: the Site URL is
// always accepted, anything else needs an allow-list entry that matches the whole URL, query string included.
// The callback is what OAuth and the email link return to (the query is the shape SignIn and /auth/start build);
// without it the visitor lands on the Site URL and the sign-in cannot finish. The confirm URL is the email hook's link target.
function redirectsResult(site: string, siteUrl: string, allowList: string): DoctorResult {
  const callback = isRedirectAllowed(`${site}/auth/callback?next=%2Faccount&provider=google`, siteUrl, allowList);
  const confirm = isRedirectAllowed(`${site}/auth/confirm`, siteUrl, allowList);
  if (callback && confirm) return pass("config.redirects");
  if (!callback && !confirm) return fail("config.redirects", "return_urls_not_allowed");
  return callback ? warn("config.redirects", "confirm_url_not_allowed") : fail("config.redirects", "callback_url_not_allowed");
}

function managementChecks(ctx: Ctx, mgmt: Management): DoctorResult[] {
  if (mgmt.state !== "ok") return [mgmt.result];
  const { data } = mgmt;
  const out: DoctorResult[] = [pass("config.management")];
  const siteHost = new URL(ctx.cfg.site).host;

  const phone = flag(data, "external_phone_enabled");
  const hook = flag(data, "hook_send_sms_enabled");
  if (phone === undefined || hook === undefined) out.push(warn("config.phone_hook", "field_not_reported"));
  else if (phone && hook) out.push(pass("config.phone_hook"));
  else if (!phone && hook) out.push(warn("config.phone_hook", "phone_off_hook_on"));
  else if (phone && !hook) out.push(warn("config.phone_hook", "phone_on_hook_off"));
  else out.push(warn("config.phone_hook", "phone_off_hook_off"));

  const email = count(data, "rate_limit_email_sent");
  out.push(email === undefined ? warn("config.email_rate", "field_not_reported") : email < EMAIL_RATE_FLOOR ? warn("config.email_rate", "below_floor") : pass("config.email_rate"));

  const sms = count(data, "rate_limit_sms_sent");
  out.push(sms === undefined ? warn("config.sms_rate", "field_not_reported") : sms > SMS_RATE_CEILING ? warn("config.sms_rate", "above_ceiling") : pass("config.sms_rate"));

  const xOptional = flag(data, "external_x_email_optional");
  out.push(xOptional === undefined ? warn("config.x_email_optional", "field_not_reported") : xOptional ? pass("config.x_email_optional") : warn("config.x_email_optional", "x_users_without_email_fail"));

  const captcha = flag(data, "security_captcha_enabled");
  if (captcha === undefined) out.push(warn("config.captcha", "field_not_reported"));
  // Only the text panel sends a Turnstile token: with CAPTCHA on, Supabase refuses email and wallet sign-in, with or without a site key.
  else if (captcha) out.push(fail("config.captcha", "captcha_on_email_wallet_no_token"));
  else if (!captcha && ctx.cfg.turnstile) out.push(warn("config.captcha", "site_key_set_captcha_off"));
  else out.push(pass("config.captcha"));

  const siteUrl = typeof data.site_url === "string" ? data.site_url : undefined;
  if (siteUrl === undefined) out.push(warn("config.site_url", "field_not_reported"));
  else out.push(hostOfPattern(siteUrl) === siteHost ? pass("config.site_url") : fail("config.site_url", "canonical_host_missing"));

  const allow = typeof data.uri_allow_list === "string" ? data.uri_allow_list : undefined;
  if (allow === undefined) out.push(warn("config.redirects", "field_not_reported"));
  else out.push(redirectsResult(ctx.cfg.site, siteUrl ?? "", allow));

  out.push(web3Config(data));

  const emailHook = flag(data, "hook_send_email_enabled");
  if (emailHook === undefined || hook === undefined) out.push(warn("config.hooks", "field_not_reported"));
  else if (!emailHook) out.push(warn("config.hooks", "email_hook_off"));
  else if (!hook) out.push(warn("config.hooks", "sms_hook_off"));
  else out.push(pass("config.hooks"));
  return out;
}

function web3Flags(data: Record<string, unknown>): [boolean | undefined, boolean | undefined] {
  return [flag(data, "external_web3_ethereum_enabled"), flag(data, "external_web3_solana_enabled")];
}

function web3Config(data: Record<string, unknown>): DoctorResult {
  const [eth, sol] = web3Flags(data);
  if (eth === undefined || sol === undefined) return warn("config.web3", "field_not_reported");
  if (eth && sol) return pass("config.web3");
  return warn("config.web3", eth || sol ? "chain_off" : "provider_off");
}

// --- public settings -----------------------------------------------------------

type Web3Answer = boolean | undefined;

function web3FromSettings(ext: Record<string, unknown>): Web3Answer {
  const keys = Object.keys(ext).filter((k) => k.startsWith("web3"));
  return keys.length ? keys.some((k) => ext[k] === true) : undefined;
}

function web3FromManagement(mgmt: Management): Web3Answer {
  if (mgmt.state !== "ok") return undefined;
  const [eth, sol] = web3Flags(mgmt.data);
  return eth === undefined && sol === undefined ? undefined : Boolean(eth || sol);
}

async function web3Probe(ctx: Ctx): Promise<DoctorResult> {
  const id = "wallet.enabled";
  const reply = await send(ctx, {
    method: "POST",
    url: `${ctx.cfg.supabase}/auth/v1/token?grant_type=web3`,
    headers: { apikey: ctx.cfg.key, "content-type": "application/json" },
    body: JSON.stringify({ chain: "solana", message: "probe", signature: "probe" }),
  });
  if (!reply.ok) return netFail(id, reply);
  const body = await readJson(reply.res);
  const text = isRecord(body) ? `${String(body.error_code ?? "")} ${String(body.msg ?? "")}`.toLowerCase() : "";
  return reply.res.status === 400 && !WEB3_DISABLED.test(text) ? pass(id) : warn(id, "provider_off");
}

function providerCheck(id: string, value: unknown): DoctorResult {
  if (typeof value !== "boolean") return warn(id, "field_not_reported");
  return value ? pass(id) : fail(id, "provider_off");
}

async function settingsChecks(ctx: Ctx, mgmt: Promise<Management>): Promise<DoctorResult[]> {
  const reply = await send(ctx, { url: `${ctx.cfg.supabase}/auth/v1/settings`, headers: { apikey: ctx.cfg.key } });
  if (!reply.ok) return [netFail("settings.reachable", reply)];
  if (!reply.res.ok) return [fail("settings.reachable", "http_status")];
  const body = await readJson(reply.res);
  if (!isRecord(body) || !isRecord(body.external)) return [fail("settings.reachable", "bad_payload")];
  const ext = body.external;
  const out: DoctorResult[] = [pass("settings.reachable"), providerCheck("google.enabled", ext.google)];

  // Hosted settings list the legacy `twitter` flag, not the OAuth 2.0 `x` provider, and report it false while X works.
  // authMethods() reads the same two keys, so a false here means the site shows X as off.
  const xFlags = [ext.x, ext.twitter].filter((v) => typeof v === "boolean");
  out.push(xFlags.length === 0 ? warn("x.enabled", "field_not_reported") : xFlags.includes(true) ? pass("x.enabled") : warn("x.enabled", "settings_report_off"));

  out.push(providerCheck("email.enabled", ext.email));
  out.push(typeof ext.phone !== "boolean" ? warn("phone.enabled", "field_not_reported") : ext.phone ? pass("phone.enabled") : warn("phone.enabled", "provider_off"));

  const answer = web3FromSettings(ext) ?? web3FromManagement(await mgmt);
  if (answer === undefined) out.push(await web3Probe(ctx));
  else out.push(answer ? pass("wallet.enabled") : warn("wallet.enabled", "provider_off"));
  return out;
}

// --- redirects, jwks, site, hooks ------------------------------------------------

async function redirectCheck(ctx: Ctx, provider: "google" | "x", hosts: string[]): Promise<DoctorResult> {
  const id = `${provider}.redirect`;
  const to = encodeURIComponent(`${ctx.cfg.site}/auth/callback`);
  const reply = await send(ctx, {
    url: `${ctx.cfg.supabase}/auth/v1/authorize?provider=${provider}&redirect_to=${to}`,
    headers: { apikey: ctx.cfg.key },
    manual: true,
  });
  if (!reply.ok) return netFail(id, reply);
  if (reply.res.status !== 302 && reply.res.status !== 303) return fail(id, "no_provider_redirect");
  let host = "";
  try {
    host = new URL(reply.res.headers.get("location") ?? "").hostname;
  } catch {
    return fail(id, "no_provider_redirect");
  }
  return hosts.some((h) => host === h || host.endsWith(`.${h}`)) ? pass(id) : fail(id, "no_provider_redirect");
}

async function jwksCheck(ctx: Ctx): Promise<DoctorResult> {
  const id = "jwt.jwks";
  const reply = await send(ctx, { url: `${ctx.cfg.supabase}/auth/v1/.well-known/jwks.json` });
  if (!reply.ok) return netFail(id, reply);
  if (!reply.res.ok) return fail(id, "http_status");
  const body = await readJson(reply.res);
  const keys = isRecord(body) && Array.isArray(body.keys) ? body.keys : [];
  return keys.some((k) => isRecord(k) && k.alg === "ES256") ? pass(id) : warn(id, "no_es256_key");
}

async function loginCheck(ctx: Ctx): Promise<DoctorResult> {
  const id = "site.login";
  const reply = await send(ctx, { url: `${ctx.cfg.site}/login`, manual: true });
  if (!reply.ok) return netFail(id, reply);
  const { status } = reply.res;
  return status >= 200 && status < 400 ? pass(id) : fail(id, "http_status");
}

// Unsigned on purpose: 401 is the only healthy answer (lib/webhook.ts rejects a missing signature).
async function hookCheck(ctx: Ctx, id: string, path: string): Promise<DoctorResult> {
  const reply = await send(ctx, { method: "POST", url: `${ctx.cfg.site}${path}`, headers: { "content-type": "application/json" }, body: "{}" });
  if (!reply.ok) return netFail(id, reply);
  const { status } = reply.res;
  if (status === 401) return pass(id);
  if (status === 404) return fail(id, "not_deployed");
  if (status >= 200 && status < 300) return fail(id, "accepts_unsigned");
  return warn(id, "unexpected_status");
}

// --- entry points ---------------------------------------------------------------

export async function runDoctor(deps: DoctorDeps): Promise<DoctorResult[]> {
  const cfg = readConfig(deps.env, deps.site);
  if ("error" in cfg) return [fail("config.env", cfg.error)];
  const ctx = makeCtx(cfg, deps.fetch);
  const mgmt = loadManagement(ctx);
  const groups = await Promise.all([
    settingsChecks(ctx, mgmt),
    redirectCheck(ctx, "google", GOOGLE_HOSTS),
    redirectCheck(ctx, "x", X_HOSTS),
    jwksCheck(ctx),
    loginCheck(ctx),
    hookCheck(ctx, "email.hook", "/api/auth/email-hook"),
    hookCheck(ctx, "sms.hook", "/api/auth/sms-hook"),
    mgmt.then((m) => managementChecks(ctx, m)),
  ]);
  return groups.flat();
}

export function renderResults(results: DoctorResult[]): string[] {
  const lines = results.map((r) => `${r.level.padEnd(4)}  ${r.id.padEnd(24)}  ${r.reason}`);
  const n = (level: DoctorLevel) => results.filter((r) => r.level === level).length;
  return [...lines, `summary  pass=${n("PASS")} warn=${n("WARN")} fail=${n("FAIL")}`];
}

// 2: the doctor could not run at all. 1: a FAIL, or any WARN under --strict. 0: otherwise.
export function exitCode(results: DoctorResult[], opts: { strict: boolean }): 0 | 1 | 2 {
  if (results.some((r) => r.id === "config.env")) return 2;
  if (results.some((r) => r.level === "FAIL")) return 1;
  return opts.strict && results.some((r) => r.level === "WARN") ? 1 : 0;
}
