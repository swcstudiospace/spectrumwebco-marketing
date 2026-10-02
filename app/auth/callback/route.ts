import { NextResponse } from "next/server";
import { origin, safeNext } from "@/lib/http";
import { ensureMember } from "@/lib/members";
import { serverSupabase } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const base = origin(request);
  const code = url.searchParams.get("code");
  if (!code) return NextResponse.redirect(`${base}/login?error=callback&next=${encodeURIComponent(next)}`);
  const supabase = await serverSupabase();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(`${base}/login?error=callback&next=${encodeURIComponent(next)}`);
  await ensureMember(supabase, data.user);
  return NextResponse.redirect(`${base}${next}`);
}
