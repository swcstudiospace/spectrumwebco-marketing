import { ownerEmail } from "@/lib/email";
import { googleOAuthRedirectUri, verifyOAuthState } from "@/lib/google";
import { currentUser } from "@/lib/supabase/server";

const shell = (title: string, body: string) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} — Spectrum Web Co</title><style>body{margin:0;background:#f6f3ff;color:#12082b;font:16px/1.6 -apple-system,"Segoe UI",Roboto,sans-serif}main{max-width:640px;margin:8vh auto;padding:32px;background:#fff;border:1px solid #e4dafe;border-radius:16px}h1{font-size:22px;margin:0 0 12px}p{margin:0 0 12px}pre{background:#12082b;color:#f6f3ff;padding:16px;border-radius:12px;overflow-x:auto;font-size:13px}a{color:#7137ea}ol{padding-left:20px;margin:0 0 12px}code{background:#ece6fb;padding:1px 6px;border-radius:6px;font-size:14px}</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

// Completes the owner-only Google OAuth flow started at
// /api/auth/google/start. Shows a refresh token once — it is never logged.
// Run on production only.
export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ ok: false, message: "Sign in first." }, { status: 401 });
  if ((user.email ?? "").toLowerCase() !== ownerEmail().toLowerCase()) {
    return Response.json({ ok: false, message: "Owner only." }, { status: 403 });
  }
  const params = new URL(request.url).searchParams;
  if (params.get("error")) {
    return shell(
      "Access declined",
      "<p>Google sometimes needs the account picked explicitly — start again and choose <code>ove@spectrumweb.co</code> when asked.</p>",
    );
  }
  const secret = process.env.SITE_SERVER_SECRET ?? "";
  const id = process.env.GOOGLE_CLIENT_ID ?? "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? "";
  if (!secret || !id || !clientSecret) {
    return Response.json({ ok: false, message: "Google OAuth not configured." }, { status: 503 });
  }
  if (!verifyOAuthState(secret, params.get("state") ?? "")) {
    return shell("Link expired", "<p>That approval link is older than 10 minutes or was already used. Start again from <code>/api/auth/google/start</code>.</p>");
  }
  const code = params.get("code") ?? "";
  if (!code) return shell("Missing code", "<p>Google did not return an authorization code. Start again from <code>/api/auth/google/start</code>.</p>");
  const token = (await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: id,
      client_secret: clientSecret,
      redirect_uri: googleOAuthRedirectUri(),
      grant_type: "authorization_code",
    }),
  })
    .then((r) => r.json())
    .catch(() => null)) as { refresh_token?: string; error?: string } | null;
  const refresh = token?.refresh_token ?? "";
  if (!refresh) {
    const detail = token?.error ? ` (Google said: ${token.error})` : "";
    return shell("No refresh token", `<p>Google did not return a refresh token${detail}. Start again and make sure to tick every consent checkbox.</p>`);
  }
  return shell(
    "Google connected",
    `<p>Copy this into Vercel as <code>GOOGLE_REFRESH_TOKEN</code> (Production, then redeploy):</p><pre>GOOGLE_REFRESH_TOKEN=${refresh}</pre><ol><li>Vercel Dashboard → project → Settings → Environment Variables.</li><li>Save, redeploy, then book a test meeting and confirm the visitor gets a Meet link.</li><li>Close this tab — this page is the only place the token is shown.</li></ol>`,
  );
}
