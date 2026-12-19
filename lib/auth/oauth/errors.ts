import { failure, fromCallbackParams, fromSupabaseError } from "@/lib/auth/core/errors";
import type { AuthFailure } from "@/lib/auth/core/types";
import type { OAuthProvider } from "./codes";
import { isOAuthProvider } from "./start";

export type CallbackParams = {
  code: string | null;
  error: string | null;
  errorCode: string | null;
  errorDescription: string | null;
  provider: OAuthProvider | null;
};

const MAX_PARAM_CHARS = 512;

function clean(value: string | null): string | null {
  const trimmed = value?.trim().slice(0, MAX_PARAM_CHARS);
  return trimmed ? trimmed : null;
}

export function readCallbackParams(url: URL): CallbackParams {
  const get = (name: string) => clean(url.searchParams.get(name));
  const provider = get("provider");
  return {
    code: get("code"),
    error: get("error"),
    errorCode: get("error_code"),
    errorDescription: get("error_description"),
    provider: provider && isOAuthProvider(provider) ? provider : null,
  };
}

// Null means "go and exchange the code". Otherwise the first rule that matches wins:
//  1. a specific error_code (lost verifier or flow state, unverified email, sign-ups closed, a rate limit, an
//     expired email link); a return with no provider is the email link, so its codes are read in the oauth lane
//  2. access_denied, which is both a cancel and a deny, even when GoTrue labels it unexpected_failure
//  3. a description that names the code verifier or the flow state
//  4. any other error or error_code
//  5. neither an error nor a code
// Core's own order tries error_code before error, so rule 2 cannot be expressed through its tables alone.
export async function callbackFailure(params: CallbackParams): Promise<AuthFailure | null> {
  const method = params.provider ?? undefined;
  const { error, errorCode, errorDescription } = params;
  if (!error && !errorCode) {
    if (errorDescription && /code verifier|flow state/i.test(errorDescription)) return failure("interrupted_flow", method);
    return params.code ? null : failure("callback_invalid", method);
  }
  if (errorCode) {
    const specific = await fromSupabaseError({ code: errorCode }, { method: params.provider ?? "email" });
    if (specific.code !== "unexpected") return failure(specific.code, method, specific.retryAfterSeconds);
  }
  if (error === "access_denied" || errorCode === "access_denied") return failure("cancelled", method);
  if (errorDescription && /code verifier|flow state/i.test(errorDescription)) return failure("interrupted_flow", method);
  const mapped = await fromCallbackParams({ error, error_code: errorCode });
  return { ...mapped, ...(method ? { method } : {}) };
}

export function loginRedirect(base: string, failed: AuthFailure, next: string): string {
  return `${base}/login?error=${failed.code}&ref=${failed.ref}&next=${encodeURIComponent(next)}`;
}
