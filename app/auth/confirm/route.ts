import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { origin, safeNext } from "@/lib/http";
import { ensureMember } from "@/lib/members";
import { serverSupabase } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const base = origin(request);
  const tokenHash = url.searchParams.get("token_hash");
  const type = (url.searchParams.get("type") ?? "email") as EmailOtpType;
  if (!tokenHash) return NextResponse.redirect(`${base}/login?error=confirm`);
  const supabase = await serverSupabase();
  const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error || !data.user) return NextResponse.redirect(`${base}/login?error=confirm&next=${encodeURIComponent(next)}`);
  await ensureMember(supabase, data.user);
  return NextResponse.redirect(`${base}${next}`);
}
