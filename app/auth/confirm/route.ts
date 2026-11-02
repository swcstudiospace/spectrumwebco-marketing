import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { origin, safeNext } from "@/lib/http";
import { ensureMember } from "@/lib/members";
import { serverSupabase } from "@/lib/supabase/server";

// The types the email links from lib/auth-email.ts carry. Any other type is refused before verification.
const EMAIL_OTP_TYPES = ["email", "magiclink", "recovery", "email_change", "signup", "invite"] as const satisfies readonly EmailOtpType[];

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const base = origin(request);
  const tokenHash = url.searchParams.get("token_hash");
  const requested = url.searchParams.get("type") ?? "email";
  const type = EMAIL_OTP_TYPES.find((allowed) => allowed === requested);
  if (!tokenHash || !type) return NextResponse.redirect(`${base}/login?error=confirm`);
  const supabase = await serverSupabase();
  const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error || !data.user) return NextResponse.redirect(`${base}/login?error=confirm&next=${encodeURIComponent(next)}`);
  await ensureMember(supabase, data.user);
  return NextResponse.redirect(`${base}${next}`);
}
