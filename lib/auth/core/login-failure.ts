import { authMessages, isAuthErrorCode } from "./catalog";
import { failure, hasSyncCopy } from "./errors";
import { REF_PATTERN } from "./log";
import type { AuthErrorCode } from "./errors";
import type { AuthFailure } from "./types";

type LoginParams = URLSearchParams | Record<string, string | string[] | undefined>;

function firstValue(params: LoginParams, key: string): string | undefined {
  if (params instanceof URLSearchParams) return params.get(key) ?? undefined;
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

// Server-only: it runs in the login page, which imports the full catalog. A wallet failure leaves here with its copy
// attached, so the client never needs the wallet table to show it on the first render.
// /login?error=<code>&ref=<id>. Only a known code or a well-formed reference is accepted, so a hand-edited
// URL can never put its own text on the page. The only legacy value mapped is `confirm`, which /auth/confirm
// still writes; any other unknown value, including the old `callback`, falls through to unexpected.
export function parseLoginFailure(params: LoginParams): AuthFailure | null {
  const raw = firstValue(params, "error");
  if (!raw) return null;
  const code: AuthErrorCode = isAuthErrorCode(raw) ? raw : raw === "confirm" ? "callback_invalid" : "unexpected";
  const made = failure(code);
  const ref = firstValue(params, "ref");
  const withRef = ref && REF_PATTERN.test(ref) ? { ...made, ref } : made;
  return hasSyncCopy(code) ? withRef : { ...withRef, message: authMessages[code] };
}
