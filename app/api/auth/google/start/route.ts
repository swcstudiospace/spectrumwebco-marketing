import { ownerEmail } from "@/lib/email";
import { googleAuthUrl, signOAuthState } from "@/lib/google";
import { currentUser } from "@/lib/supabase/server";

// Owner-only entry to the Google OAuth flow. Sign in on the site first, open
// this URL, approve as ove@spectrumweb.co, and the callback shows a refresh
// token to paste into Vercel. Run on production only: the redirect URI is the
// exact registered value, not the request origin.
export async function GET() {
  const user = await currentUser();
  if (!user) return Response.json({ ok: false, message: "Sign in first." }, { status: 401 });
  if ((user.email ?? "").toLowerCase() !== ownerEmail().toLowerCase()) {
    return Response.json({ ok: false, message: "Owner only." }, { status: 403 });
  }
  const id = process.env.GOOGLE_CLIENT_ID ?? "";
  const secret = process.env.SITE_SERVER_SECRET ?? "";
  if (!id || !secret) return Response.json({ ok: false, message: "Google OAuth not configured." }, { status: 503 });
  return Response.redirect(googleAuthUrl(id, signOAuthState(secret)), 302);
}
