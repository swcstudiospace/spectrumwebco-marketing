import { NextResponse } from "next/server";
import { origin, sameOriginRequest } from "@/lib/http";
import { serverSupabase } from "@/lib/supabase/server";

// Scope stays auth-js's default (global): it revokes the member's sessions on every device. Which devices to
// sign out is a product decision, not this route's.
export async function POST(request: Request) {
  // A cross-site form post would otherwise sign the member out everywhere with their own cookies.
  if (!sameOriginRequest(request)) return new NextResponse(null, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  try {
    const supabase = await serverSupabase();
    const { error } = await supabase.auth.signOut();
    if (error) logSignOutFailure(error);
  } catch (error) {
    logSignOutFailure(error);
  }
  // Home either way: the next request's getUser() decides whether the session is still good.
  return NextResponse.redirect(`${origin(request)}/`, { status: 303, headers: { "Cache-Control": "no-store" } });
}

// auth-js reports a refused sign-out as a returned error, not a throw, so both paths are logged. Never the token.
function logSignOutFailure(error: unknown) {
  console.error("global sign-out failed", { hop: "signout", reason: error instanceof Error ? error.name : "unknown" });
}
