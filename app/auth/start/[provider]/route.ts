import { NextResponse } from "next/server";
import { failure, fromSupabaseError } from "@/lib/auth/core/errors";
import { authLog, userAgentClass } from "@/lib/auth/core/log";
import type { AuthFailure } from "@/lib/auth/core/types";
import { loginRedirect } from "@/lib/auth/oauth/errors";
import { isOAuthProvider, oauthOptions } from "@/lib/auth/oauth/start";
import { origin, safeNext } from "@/lib/http";
import { supabaseReady } from "@/lib/supabase/config";
import { serverSupabase } from "@/lib/supabase/server";

const NO_STORE = "private, no-store";

// Starts Google or X on the server so the key is a plain same-tab link that works before (or without) client
// JavaScript. The PKCE verifier cookie is written on this response; the visitor's own browser must finish the flow.
// The user agent is read for the log line only: a server-side block would have no escape hatch for a false positive.
export async function GET(request: Request, { params }: RouteContext<"/auth/start/[provider]">) {
  const { provider } = await params;
  if (!isOAuthProvider(provider)) return new Response(null, { status: 404, headers: { "Cache-Control": NO_STORE } });

  const next = safeNext(new URL(request.url).searchParams.get("next"));
  const base = origin(request);
  const sink = new Headers();
  const uaClass = userAgentClass(request.headers);

  const redirect = (location: string, status: 302 | 303) => {
    const response = NextResponse.redirect(location, status);
    sink.forEach((value, name) => response.headers.set(name, value));
    response.headers.set("Cache-Control", NO_STORE);
    return response;
  };
  const refuse = (failed: AuthFailure) => {
    authLog({ event: "sign_in", method: provider, outcome: "failure", code: failed.code, uaClass, ref: failed.ref, status: 303 });
    return redirect(loginRedirect(base, failed, next), 303);
  };

  if (!supabaseReady) return refuse(failure("not_configured", provider));
  try {
    const supabase = await serverSupabase(sink);
    const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: oauthOptions(provider, base, next) });
    if (error || !data.url) return refuse(error ? await fromSupabaseError(error, { method: provider }) : failure("unexpected", provider));
    authLog({ event: "sign_in", method: provider, outcome: "start", uaClass, status: 302 });
    return redirect(data.url, 302);
  } catch (thrown) {
    return refuse(await fromSupabaseError(thrown, { method: provider }));
  }
}
