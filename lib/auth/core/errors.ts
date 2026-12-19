import { callbackCodes, supabaseCodes as oauthTable, type OAuthCode } from "@/lib/auth/oauth/codes";
import { oauthMessages } from "@/lib/auth/oauth/messages";
import { supabaseCodes as smsTable, type SmsCode } from "@/lib/auth/sms/codes";
import { smsMessages } from "@/lib/auth/sms/messages";
import type { WalletCode } from "@/lib/auth/wallet/codes";
import { refId } from "./log";
import { commonMessages, emailQuotaMessage } from "./messages";
import type { AuthFailure, AuthMessage, AuthMethod } from "./types";

// This module is part of the /login client graph. Wallet codes, their table and their copy live in ./catalog, which
// is reached only through the dynamic imports below. Those are dynamic on purpose: a static import would put the
// wallet catalog into the /login chunk, which is the thing AWL-07 forbids.
export const commonCodes = ["not_configured", "rate_limited", "network", "offline", "timeout", "unsupported_env", "cancelled", "unexpected"] as const;
export type CommonCode = (typeof commonCodes)[number];
export type AuthErrorCode = CommonCode | OAuthCode | WalletCode | SmsCode;

export type Settled<T> = T | Promise<T>;

// Copy for the non-wallet lanes. A wallet code is absent here by design.
const syncMessages: Partial<Record<string, AuthMessage>> = { ...commonMessages, ...oauthMessages, ...smsMessages };

export function hasSyncCopy(code: string): boolean {
  return Object.prototype.hasOwnProperty.call(syncMessages, code);
}

export function failure(code: AuthErrorCode, method?: AuthMethod, retryAfterSeconds?: number): AuthFailure {
  return {
    code,
    ...(method ? { method } : {}),
    ref: refId(),
    ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
  };
}

function withWait(f: AuthFailure, message: AuthMessage): AuthMessage {
  if (f.retryAfterSeconds === undefined) return message;
  return { ...message, action: { kind: "wait", label: `Try again in ${f.retryAfterSeconds} seconds` } };
}

// Copy that is already here: a non-wallet code, or a failure that carries its copy (a wallet failure the server
// resolved). Undefined means a wallet code whose copy is still in the catalog chunk; see describeLazy.
export function describe(f: AuthFailure): AuthMessage | undefined {
  if (f.code === "rate_limited" && f.retryAfterSeconds === undefined && (f.method === "email" || f.method === "recovery")) return emailQuotaMessage;
  const message = f.message ?? syncMessages[f.code];
  return message && withWait(f, message);
}

// Dynamic on purpose (see the header): only a wallet failure with no carried copy reaches it.
export async function describeLazy(f: AuthFailure): Promise<AuthMessage> {
  const known = describe(f);
  if (known) return known;
  const { authMessages } = await import("./catalog");
  return withWait(f, authMessages[f.code]);
}

const commonTable: Partial<Record<string, CommonCode>> = {
  over_request_rate_limit: "rate_limited",
  over_email_send_rate_limit: "rate_limited",
  over_sms_send_rate_limit: "rate_limited",
  request_timeout: "timeout",
  hook_timeout: "timeout",
  provider_disabled: "not_configured",
  email_provider_disabled: "not_configured",
  phone_provider_disabled: "not_configured",
  oauth_provider_not_supported: "not_configured",
  unexpected_failure: "unexpected",
};

export type LaneTable = Partial<Record<string, AuthErrorCode>>;

const LANE_OF_METHOD: Record<AuthMethod, "oauth" | "wallet" | "sms"> = { google: "oauth", x: "oauth", email: "oauth", recovery: "oauth", wallet: "wallet", phone: "sms" };
const SYNC_LANES: Record<"oauth" | "sms", LaneTable> = { oauth: oauthTable, sms: smsTable };

const NEEDS_WALLET = Symbol("needs-wallet-table");

// The lane for the method first, then the common table, then the other lanes, but only when exactly one of them
// knows the code: validation_failed lives in two lanes and means nothing without a method. The wallet table is
// consulted only when no earlier step answers, so a code the sync lanes or the common table answer never waits.
function lookup(code: string, method: AuthMethod | undefined, wallet: LaneTable | undefined): AuthErrorCode | undefined | typeof NEEDS_WALLET {
  const lane = method ? LANE_OF_METHOD[method] : undefined;
  if (lane && lane !== "wallet") {
    const own = SYNC_LANES[lane][code];
    if (own) return own;
  }
  if (lane !== "wallet") {
    const common = commonTable[code];
    if (common) return common;
  }
  if (!wallet) return NEEDS_WALLET;
  const tables: Record<"oauth" | "wallet" | "sms", LaneTable> = { oauth: oauthTable, wallet, sms: smsTable };
  const own = lane ? tables[lane][code] : undefined;
  if (own) return own;
  const common = commonTable[code];
  if (common) return common;
  const others = new Set<AuthErrorCode>();
  for (const [name, table] of Object.entries(tables)) {
    const hit = table[code];
    if (hit && (!lane || name !== lane)) others.add(hit);
  }
  return others.size === 1 ? [...others][0] : undefined;
}

// Dynamic on purpose (see the header): only a code that the sync lanes cannot decide reaches it.
async function loadWalletTable(): Promise<LaneTable> {
  const { walletSupabaseCodes } = await import("./catalog");
  return walletSupabaseCodes;
}

export type SupabaseErrorContext = { method?: AuthMethod; online?: boolean };

type ErrorLike = { name?: unknown; message?: unknown; code?: unknown; status?: unknown; retryAfterSeconds?: unknown };

const UNAVAILABLE_TEXT = /not enabled|disabled|unsupported|provider/i;
const MAX_RETRY_SECONDS = 3600;

// GoTrue words its limit as "...you can only request this after 52 seconds"; only the number is used, never the text.
function retryAfter(error: ErrorLike): number | undefined {
  const parsed = typeof error.message === "string" ? Number(/after (\d{1,5}) seconds?/i.exec(error.message)?.[1]) : NaN;
  const seconds = typeof error.retryAfterSeconds === "number" ? error.retryAfterSeconds : Number.isFinite(parsed) ? parsed : undefined;
  if (seconds === undefined || !Number.isFinite(seconds) || seconds < 1) return undefined;
  return Math.min(Math.ceil(seconds), MAX_RETRY_SECONDS);
}

// With the wallet table the mapping always answers. Without it, it answers undefined when only the wallet table
// could decide the code.
function mapSupabaseError(error: unknown, ctx: SupabaseErrorContext, wallet: LaneTable): AuthFailure;
function mapSupabaseError(error: unknown, ctx: SupabaseErrorContext, wallet: undefined): AuthFailure | undefined;
function mapSupabaseError(error: unknown, ctx: SupabaseErrorContext, wallet: LaneTable | undefined): AuthFailure | undefined {
  if (ctx.online === false) return failure("offline", ctx.method);
  if (!error || typeof error !== "object") return failure("unexpected", ctx.method);
  const e = error as ErrorLike;
  const name = typeof e.name === "string" ? e.name : "";
  const message = typeof e.message === "string" ? e.message : "";
  const status = typeof e.status === "number" ? e.status : undefined;
  const code = typeof e.code === "string" ? e.code : undefined;

  if (name === "TimeoutError" || name === "AbortError" || status === 504) return failure("timeout", ctx.method);
  if (name === "AuthRetryableFetchError" || name === "TypeError" || status === 0 || status === 502 || status === 503) return failure("network", ctx.method);
  if (status === 429 || (code && commonTable[code] === "rate_limited")) return failure("rate_limited", ctx.method, retryAfter(e));

  if (!code) return failure(UNAVAILABLE_TEXT.test(message) ? "not_configured" : "unexpected", ctx.method);
  const mapped = lookup(code, ctx.method, wallet);
  if (mapped === NEEDS_WALLET) return undefined;
  return failure(mapped ?? "unexpected", ctx.method);
}

// For callers that hold the wallet table statically (the wallet lane): always synchronous.
export function supabaseFailure(error: unknown, ctx: SupabaseErrorContext, wallet: LaneTable): AuthFailure {
  return mapSupabaseError(error, ctx, wallet);
}

// Synchronous for every code the sync lanes or the common table answer. Otherwise the wallet table is loaded first.
// Structural (no instanceof) so it works across bundles. The error message is read only for the legacy
// "provider is off" regex and is never copied into the result.
export function fromSupabaseError(error: unknown, ctx: SupabaseErrorContext = {}): Settled<AuthFailure> {
  const now = mapSupabaseError(error, ctx, undefined);
  if (now) return now;
  return loadWalletTable().then((wallet) => mapSupabaseError(error, ctx, wallet));
}

export type CallbackParams = { error?: string | null; error_code?: string | null; error_description?: string | null };

function mapCallbackParams(params: CallbackParams, wallet: LaneTable): AuthFailure;
function mapCallbackParams(params: CallbackParams, wallet: undefined): AuthFailure | undefined;
function mapCallbackParams(params: CallbackParams, wallet: LaneTable | undefined): AuthFailure | undefined {
  const { error, error_code: errorCode, error_description: description } = params;
  const lookupCode = (value: string | null | undefined): AuthErrorCode | undefined | typeof NEEDS_WALLET => {
    if (!value) return undefined;
    return callbackCodes[value] ?? lookup(value, undefined, wallet);
  };
  const first = lookupCode(errorCode);
  const code = first === undefined ? lookupCode(error) : first;
  if (code === NEEDS_WALLET) return undefined;
  if (code) return failure(code);
  if (description && /code verifier|flow state/i.test(description)) return failure("interrupted_flow");
  return failure(error || errorCode || description ? "provider_error" : "unexpected");
}

// GoTrue redirects a provider failure back to the site with these query parameters.
export function fromCallbackParams(params: CallbackParams): Settled<AuthFailure> {
  const now = mapCallbackParams(params, undefined);
  if (now) return now;
  return loadWalletTable().then((wallet) => mapCallbackParams(params, wallet));
}
