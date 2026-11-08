import { createClient } from "@supabase/supabase-js";
import { after, NextResponse } from "next/server";
import { readBoundedText } from "@/lib/auth/core/body";
import { authLog, refId } from "@/lib/auth/core/log";
import { createLimiter } from "@/lib/auth/core/rate-limit";
import { canonicalOrigin } from "@/lib/http";
import { mailPasswordRecovery } from "@/lib/mailers";
import { supabaseUrl } from "@/lib/supabase/config";
import { serverSupabase } from "@/lib/supabase/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const MAX_TRACKED = 5000;
const MAX_BODY_BYTES = 1024;

// The limiter runs first so a client cannot use oversized bodies to dodge its quota; a refused request reads nothing.
const limited = createLimiter({ windowMs: WINDOW_MS, max: MAX_PER_WINDOW, maxTracked: MAX_TRACKED });

// The note is fixed text: never the address, the link or the provider's error message.
function logFailure(note: string) {
  authLog({ event: "sign_in", method: "recovery", outcome: "failure", code: "unexpected", ref: refId(), note });
}

// A misconfigured site URL cannot produce a safe link. The fixed note is the only trace; nothing is sent.
function redirectBase(): string | null {
  try {
    return canonicalOrigin();
  } catch {
    logFailure("recovery config");
    return null;
  }
}

// Runs after the response has gone, so how long it takes cannot tell a caller whether the account exists.
async function sendWithServiceRole(email: string, base: string, serviceKey: string) {
  try {
    const admin = createClient(supabaseUrl, serviceKey);
    const { data, error } = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo: `${base}/auth/confirm` },
    });
    // An unknown address is the normal case for this endpoint, so it is not a failure.
    if (error && error.code !== "user_not_found") return logFailure("recovery link");
    const actionLink = data?.properties?.action_link;
    if (actionLink && !(await mailPasswordRecovery(email, actionLink))) logFailure("recovery mail");
  } catch {
    logFailure("recovery threw");
  }
}

// Without the service role key GoTrue sends the mail and the PKCE verifier goes out as a cookie on this very
// response, so this must finish before the response does: cookies cannot be set once it has been sent.
async function sendWithPkce(email: string, base: string) {
  try {
    const supabase = await serverSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${base}/auth/callback` });
    if (error) logFailure("recovery reset");
  } catch {
    logFailure("recovery threw");
  }
}

export async function POST(req: Request) {
  if (limited(req, Date.now())) return new Response(null, { status: 429 });

  try {
    // The redirect target comes from the configured site origin, never the request: the Origin header is
    // forgeable by any client, and the mail is sent from our domain with a real recovery link.
    const base = redirectBase();
    if (!base) return NextResponse.json({ ok: true });

    // An address is at most 254 characters, so 1 KiB leaves room for the JSON around it and nothing more.
    const read = await readBoundedText(req, MAX_BODY_BYTES);
    if (!read.ok) return new Response(null, { status: 413 });
    let body: { email?: unknown } | null = null;
    try {
      body = JSON.parse(read.text) as { email?: unknown } | null;
    } catch {
      // Not JSON: answered like any other bad address.
    }
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    // The answer is always { ok: true }, even for a bad address or a failed send: telling callers whether an
    // account exists would let anyone enumerate members. Failures go to the log instead.
    if (EMAIL_RE.test(email) && supabaseUrl) {
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (serviceKey) after(() => sendWithServiceRole(email, base, serviceKey));
      else await sendWithPkce(email, base);
    }
  } catch {
    // Same answer as every other outcome.
  }
  return NextResponse.json({ ok: true });
}
