import { isAuthErrorCode, walletSupabaseCodes } from "@/lib/auth/core/catalog";
import { supabaseFailure, type AuthErrorCode } from "@/lib/auth/core/errors";
import { providerErrorCodes, type WalletCode } from "./codes";

export type WalletStep = "connecting" | "handoff" | "signing" | "verifying";
export type WalletErrorContext = { step: WalletStep; online: boolean };

// A failure our own modules raise (a signature shape no EOA produces, a missing crypto, an expired timer).
// It carries the code, so the normalizer never has to match wording that we wrote ourselves.
export class WalletFlowError extends Error {
  readonly walletCode: AuthErrorCode;
  constructor(code: AuthErrorCode) {
    super(code);
    this.name = "WalletFlowError";
    this.walletCode = code;
  }
}

// WalletConnect session errors (getSdkError): 5000 to 5003 are the user saying no, 5100 to 5104 are
// chains, methods, events, accounts or namespaces the wallet does not support.
const WALLET_CONNECT_CODES: Partial<Record<number, WalletCode>> = {
  5000: "request_rejected",
  5001: "request_rejected",
  5002: "request_rejected",
  5003: "request_rejected",
  5100: "unsupported_account",
  5101: "unsupported_account",
  5102: "unsupported_account",
  5103: "unsupported_account",
  5104: "unsupported_account",
};

// The fixed strings @supabase/auth-js throws from signInWithWeb3 (2.117.2), matched as written there.
// "an recognized" is the library's own typo.
const AUTH_JS_TEXT: readonly (readonly [string, WalletCode])[] = [
  ["No compatible Ethereum wallet interface", "no_wallet_detected"],
  ["No compatible Solana wallet interface", "no_wallet_detected"],
  ["No accounts available", "wallet_locked"],
  ["eth_requestAccounts is missing or invalid", "wallet_env_unsupported"],
  ["Wallet does not have a compatible signMessage()", "unsupported_account"],
  ["API returned an recognized value", "unsupported_account"],
  ["returned unrecognized value", "unsupported_account"],
  ["API returned object without signedMessage and signature", "unsupported_account"],
];

const LIBRARY_LOAD = /ChunkLoadError|Loading (CSS )?chunk \S+ failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i;

// GoTrue (internal/api/web3.go) rejects a message whose Issued At is more than ten minutes from its own clock,
// as an OAuth invalid_grant error whose description is the whole message. The Issued At comes from the phone,
// so these two mean the phone's clock is wrong. Other Ethereum and Solana invalid_grant texts are not mapped.
const CLOCK_SKEW = /message was issued too (long ago|far in the future)/;

type Shape = Record<string, unknown>;

// Every field is read through typeof, so the loose record type is the honest one.
function shapeOf(value: unknown): Shape | null {
  return value && typeof value === "object" ? (value as Shape) : null;
}

function numericCode(shape: Shape): number | undefined {
  if (typeof shape.code === "number") return shape.code;
  const cause = shapeOf(shape.cause);
  return typeof cause?.code === "number" ? cause.code : undefined;
}

function classify(input: unknown, ctx: WalletErrorContext): AuthErrorCode {
  const shape = shapeOf(input);
  const name = typeof shape?.name === "string" ? shape.name : "";
  const message = typeof shape?.message === "string" ? shape.message : "";

  if (shape && name === "WalletFlowError" && typeof shape.walletCode === "string" && isAuthErrorCode(shape.walletCode)) return shape.walletCode;
  if (LIBRARY_LOAD.test(`${name} ${message}`)) return "wallet_library_failed";
  if (!ctx.online) return "offline";
  if (!shape) return "unexpected";

  const numeric = numericCode(shape);
  if (numeric !== undefined) {
    const mapped = providerErrorCodes[numeric] ?? WALLET_CONNECT_CODES[numeric];
    if (mapped) return mapped;
  }
  if (ctx.step === "verifying" && CLOCK_SKEW.test(message)) return "device_clock_off";
  const text = AUTH_JS_TEXT.find(([needle]) => message.includes(needle));
  if (text) return text[1];

  const verifying = ctx.step === "verifying";
  const timer = name === "AbortError" || name === "TimeoutError";
  if (timer && !verifying) return "connection_timeout";
  // Only the request to Supabase can fail with a Supabase-shaped error or a dropped connection.
  const supabaseShaped = typeof shape.code === "string" || name.startsWith("Auth") || (verifying && (timer || name === "TypeError"));
  return supabaseShaped ? supabaseFailure(input, { method: "wallet", online: ctx.online }, walletSupabaseCodes).code : "unexpected";
}

// Never throws (a hostile getter included) and never copies the input into the result: the code comes from a fixed table.
export function normalizeWalletError(input: unknown, ctx: WalletErrorContext): AuthErrorCode {
  try {
    return classify(input, ctx);
  } catch {
    return "unexpected";
  }
}

// A declined request is the user's own choice: the picker goes back to the list instead of showing an error.
export function isUserCancel(code: AuthErrorCode): boolean {
  return code === "request_rejected" || code === "cancelled";
}
