import { NextResponse } from "next/server";
import { failure, fromSupabaseError } from "@/lib/auth/core/errors";
import { authLog, userAgentClass } from "@/lib/auth/core/log";
import type { AuthFailure } from "@/lib/auth/core/types";
import { callbackFailure, loginRedirect, readCallbackParams } from "@/lib/auth/oauth/errors";
import { origin, safeNext } from "@/lib/http";
import { ensureMember } from "@/lib/members";
import { serverSupabase } from "@/lib/supabase/server";

const NO_STORE = "private, no-store";
const DUPLICATE_DELIVERY_CODES = ["flow_state_not_found", "pkce_code_verifier_not_found"];

function isDuplicateDelivery(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("code" in error)) return false;
  return typeof error.code === "string" && DUPLICATE_DELIVERY_CODES.includes(error.code);
}

// Shared by Google, X, the email link and recovery (the last two send no `provider`). The `code` is exchanged at
// most once: auth-js drops the stored verifier after every attempt, so a repeat of the same URL cannot succeed.
// Nothing from the query string is logged.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const base = origin(request);
  const params = readCallbackParams(url);
  const method = params.provider ?? undefined;
  const uaClass = userAgentClass(request.headers);
  const sink = new Headers();

  const redirect = (location: string) => {
    const response = NextResponse.redirect(location);
    sink.forEach((value, name) => response.headers.set(name, value));
    response.headers.set("Cache-Control", NO_STORE);
    return response;
  };
  const refuse = (failed: AuthFailure) => {
    authLog({ event: "callback", ...(method ? { method } : {}), outcome: failed.code === "cancelled" ? "cancel" : "failure", code: failed.code, uaClass, ref: failed.ref, status: 307 });
    return redirect(loginRedirect(base, failed, next));
  };

  const reported = await callbackFailure(params);
  if (reported) return refuse(reported);
  const { code } = params;
  if (!code) return refuse(failure("callback_invalid", method));

  const supabase = await serverSupabase(sink);
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  let user = error ? null : data.user;
  // A reload or a duplicate delivery of this URL arrives after the first request already signed the visitor in. Only
  // that lost-verifier shape may fall back to the session: any other refusal is reported even if someone is signed in.
  if (!user && isDuplicateDelivery(error)) user = (await supabase.auth.getUser()).data.user;
  if (!user) return refuse(await fromSupabaseError(error, { method }));

  await ensureMember(supabase, user);
  authLog({ event: "callback", ...(method ? { method } : {}), outcome: "success", uaClass, status: 307 });
  return redirect(`${base}${next}`);
}
