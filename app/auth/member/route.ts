import { NextResponse } from "next/server";
import { authLog } from "@/lib/auth/core/log";
import { sameOriginRequest } from "@/lib/http";
import { ensureMember } from "@/lib/members";
import { serverSupabase } from "@/lib/supabase/server";

const NO_STORE = { "Cache-Control": "private, no-store" };

// A text code and a wallet sign-in finish in the browser (verifyOtp, signInWithWeb3), so no server callback sees them.
// The browser calls this once before it leaves the sign-in screen, so the member row exists from the first sign-in and
// not only after a visit to /account. ensureMember is idempotent: an existing row is left alone and the welcome mail
// goes only with the call that creates it. The response carries no member data.
export async function POST(request: Request) {
  if (!sameOriginRequest(request)) return new NextResponse(null, { status: 403, headers: NO_STORE });
  const supabase = await serverSupabase();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return new NextResponse(null, { status: 401, headers: NO_STORE });
  try {
    await ensureMember(supabase, data.user);
  } catch {
    // Only the early create is lost: the account page creates the row on arrival. The user id is never logged.
    authLog({ event: "callback", outcome: "failure", note: "member route" });
  }
  return new NextResponse(null, { status: 204, headers: NO_STORE });
}
