import { NextResponse } from "next/server";
import { origin } from "@/lib/http";
import { serverSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await serverSupabase();
  await supabase.auth.signOut();
  return NextResponse.redirect(`${origin(request)}/`, { status: 303 });
}
