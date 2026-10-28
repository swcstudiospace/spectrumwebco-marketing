import { callbackCodes, oauthCodes, supabaseCodes as oauthTable, type OAuthCode } from "../oauth/codes";
import { oauthMessages } from "../oauth/messages";
import { smsCodes, supabaseCodes as smsTable, type SmsCode } from "../sms/codes";
import { smsMessages } from "../sms/messages";
import { providerErrorCodes, supabaseCodes as walletTable, walletCodes, type WalletCode } from "../wallet/codes";
import { walletMessages } from "../wallet/messages";
import { REF_PATTERN, refId } from "./log";
import { commonMessages } from "./messages";
import type { AuthFailure, AuthMessage, AuthMethod } from "./types";

export const commonCodes = ["not_configured", "rate_limited", "network", "offline", "timeout", "unsupported_env", "cancelled", "unexpected"] as const;
export type CommonCode = (typeof commonCodes)[number];
export type AuthErrorCode = CommonCode | OAuthCode | WalletCode | SmsCode;

export const authErrorCodes = [...commonCodes, ...oauthCodes, ...walletCodes, ...smsCodes] as const;

// Spread order is irrelevant for typing: a code missing from any lane fails to compile here.
export const authMessages: Record<AuthErrorCode, AuthMessage> = { ...commonMessages, ...oauthMessages, ...walletMessages, ...smsMessages };

export function isAuthErrorCode(value: string): value is AuthErrorCode {
  return (authErrorCodes as readonly string[]).includes(value);
}

export function failure(code: AuthErrorCode, method?: AuthMethod, retryAfterSeconds?: number): AuthFailure {
  return {
    code,
    ...(method ? { method } : {}),
    ref: refId(),
    ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
  };
}

export function describe(f: AuthFailure): AuthMessage {
  const message = authMessages[f.code];
  if (f.retryAfterSeconds === undefined) return message;
  return { ...message, action: { kind: "wait", label: `Try again in ${f.retryAfterSeconds} seconds` } };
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

type LaneTable = Partial<Record<string, AuthErrorCode>>;

const LANES: Record<"oauth" | "wallet" | "sms", LaneTable> = { oauth: oauthTable, wallet: walletTable, sms: smsTable };
const LANE_OF_METHOD: Record<AuthMethod, keyof typeof LANES> = { google: "oauth", x: "oauth", email: "oauth", recovery: "oauth", wallet: "wallet", phone: "sms" };

// The lane for the method first, then the common table, then the other lanes, but only when exactly one
// of them knows the code: validation_failed lives in two lanes and means nothing without a method.
function lookup(code: string, method?: AuthMethod): AuthErrorCode | undefined {
  const own = method ? LANES[LANE_OF_METHOD[method]][code] : undefined;
  if (own) return own;
  const common = commonTable[code];
  if (common) return common;
  const others = new Set<AuthErrorCode>();
  for (const [name, table] of Object.entries(LANES)) {
    const hit = table[code];
    if (hit && (!method || name !== LANE_OF_METHOD[method])) others.add(hit);
  }
  return others.size === 1 ? [...others][0] : undefined;
}

export type SupabaseErrorContext = { method?: AuthMethod; online?: boolean };

type ErrorLike = { name?: unknown; message?: unknown; code?: unknown; status?: unknown; retryAfterSeconds?: unknown; cause?: unknown };

const UNAVAILABLE_TEXT = /not enabled|disabled|unsupported|provider/i;
const MAX_RETRY_SECONDS = 3600;

// GoTrue words its limit as "...you can only request this after 52 seconds"; only the number is used, never the text.
function retryAfter(error: ErrorLike): number | undefined {
  const parsed = typeof error.message === "string" ? Number(/after (\d{1,5}) seconds?/i.exec(error.message)?.[1]) : NaN;
  const seconds = typeof error.retryAfterSeconds === "number" ? error.retryAfterSeconds : Number.isFinite(parsed) ? parsed : undefined;
  if (seconds === undefined || !Number.isFinite(seconds) || seconds < 1) return undefined;
  return Math.min(Math.ceil(seconds), MAX_RETRY_SECONDS);
}

// Structural (no instanceof) so it works across bundles. The error message is read only for the legacy
// "provider is off" regex and is never copied into the result.
export function fromSupabaseError(error: unknown, ctx: SupabaseErrorContext = {}): AuthFailure {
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

  const mapped = code ? lookup(code, ctx.method) : undefined;
  if (mapped) return failure(mapped, ctx.method);
  if (!code && UNAVAILABLE_TEXT.test(message)) return failure("not_configured", ctx.method);
  return failure("unexpected", ctx.method);
}

export type CallbackParams = { error?: string | null; error_code?: string | null; error_description?: string | null };

// GoTrue redirects a provider failure back to the site with these query parameters.
export function fromCallbackParams(params: CallbackParams): AuthFailure {
  const { error, error_code: errorCode, error_description: description } = params;
  const fromTables = (value: string) => callbackCodes[value] ?? lookup(value);
  const code = (errorCode ? fromTables(errorCode) : undefined) ?? (error ? fromTables(error) : undefined);
  if (code) return failure(code);
  if (description && /code verifier|flow state/i.test(description)) return failure("interrupted_flow");
  return failure(error || errorCode || description ? "provider_error" : "unexpected");
}

function numericCode(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;
  const { code, cause } = error as ErrorLike;
  if (typeof code === "number") return code;
  return cause && typeof cause === "object" && typeof (cause as ErrorLike).code === "number" ? (cause as { code: number }).code : undefined;
}

// A numeric EIP-1193 code is a wallet answer; anything Supabase-shaped goes to fromSupabaseError.
export function fromProviderError(error: unknown, ctx: { online?: boolean } = {}): AuthFailure {
  const numeric = numericCode(error);
  const mapped = numeric === undefined ? undefined : providerErrorCodes[numeric];
  if (mapped) return failure(mapped, "wallet");
  const shaped = error && typeof error === "object" ? (error as ErrorLike) : null;
  const supabaseShaped = shaped && (typeof shaped.code === "string" || typeof shaped.status === "number" || (typeof shaped.name === "string" && shaped.name.startsWith("Auth")));
  return supabaseShaped ? fromSupabaseError(error, { method: "wallet", ...ctx }) : failure("unexpected", "wallet");
}

type LoginParams = URLSearchParams | Record<string, string | string[] | undefined>;

function firstValue(params: LoginParams, key: string): string | undefined {
  if (params instanceof URLSearchParams) return params.get(key) ?? undefined;
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

// /login?error=<code>&ref=<id>. Only a known code or a well-formed reference is accepted, so a hand-edited
// URL can never put its own text on the page. The legacy values written by /auth/callback and /auth/confirm
// are mapped here.
export function parseLoginFailure(params: LoginParams): AuthFailure | null {
  const raw = firstValue(params, "error");
  if (!raw) return null;
  const code: AuthErrorCode = isAuthErrorCode(raw) ? raw : raw === "confirm" ? "interrupted_flow" : "unexpected";
  const made = failure(code);
  const ref = firstValue(params, "ref");
  return ref && REF_PATTERN.test(ref) ? { ...made, ref } : made;
}
