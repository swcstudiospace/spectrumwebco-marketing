import { NextResponse } from "next/server";
import { origin } from "@/lib/http";
import { serverSupabase } from "@/lib/supabase/server";

// Scope stays auth-js's default (global): it revokes the member's sessions on every device. Which devices to
// sign out is a product decision, not this route's.
export async function POST(request: Request) {
  try {
    const supabase = await serverSupabase();
    await supabase.auth.signOut();
  } catch {
    // Home either way: the next request's getUser() decides whether the session is still good.
  }
  return NextResponse.redirect(`${origin(request)}/`, { status: 303, headers: { "Cache-Control": "no-store" } });
}
