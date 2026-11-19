import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { origin, safeNext } from "@/lib/http";
import { ensureMember } from "@/lib/members";
import { serverSupabase } from "@/lib/supabase/server";

// The types the email links from lib/auth-email.ts carry. Any other type is refused before verification.
const EMAIL_OTP_TYPES = ["email", "magiclink", "recovery", "email_change", "signup", "invite"] as const satisfies readonly EmailOtpType[];
const NO_STORE = "private, no-store";

// Every redirect carries the sink's headers and no-store, as /auth/callback does: a success sets the session
// cookie, and a CDN must never cache a response that carries one.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const base = origin(request);
  const sink = new Headers();
  const redirect = (location: string) => {
    const response = NextResponse.redirect(location);
    sink.forEach((value, name) => response.headers.set(name, value));
    response.headers.set("Cache-Control", NO_STORE);
    return response;
  };

  const tokenHash = url.searchParams.get("token_hash");
  const requested = url.searchParams.get("type") ?? "email";
  const type = EMAIL_OTP_TYPES.find((allowed) => allowed === requested);
  if (!tokenHash || !type) return redirect(`${base}/login?error=confirm`);
  const supabase = await serverSupabase(sink);
  const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error || !data.user) return redirect(`${base}/login?error=confirm&next=${encodeURIComponent(next)}`);
  await ensureMember(supabase, data.user);
  return redirect(`${base}${next}`);
}
