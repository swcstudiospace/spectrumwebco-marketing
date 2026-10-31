import { AuthEmailError, planAuthEmails, type AuthEmail, type SendEmailHookPayload } from "@/lib/auth-email";
import { readBoundedText } from "@/lib/auth/core/body";
import { emailReady } from "@/lib/email";
import { canonicalOrigin } from "@/lib/http";
import { mailAuth } from "@/lib/mailers";
import { supabaseUrl } from "@/lib/supabase/config";
import { verifyWebhook } from "@/lib/webhook";

export const runtime = "nodejs";

// The hook body is the user record plus email_data (two tokens, two hashes, the redirect and site urls), a few KB
// at most; 32 KiB is roughly ten times a realistic payload and far below the platform limit.
const MAX_BODY_BYTES = 32 * 1024;

function failure(status: number, message: string) {
  return Response.json({ error: { http_code: status, message } }, { status });
}

export async function POST(request: Request) {
  // 413 before the signature check, so an unsigned caller cannot make the function buffer a large body.
  const read = await readBoundedText(request, MAX_BODY_BYTES);
  if (!read.ok) {
    console.error("auth email hook rejected", { reason: read.reason });
    return failure(413, "Payload too large");
  }
  const body = read.text;
  const verdict = verifyWebhook(body, request.headers, process.env.SEND_EMAIL_HOOK_SECRET);
  if (verdict !== "ok") {
    console.error("auth email hook rejected", { reason: verdict });
    return failure(401, "Invalid webhook signature");
  }

  let payload: SendEmailHookPayload;
  try {
    payload = JSON.parse(body) as SendEmailHookPayload;
  } catch {
    return failure(400, "Invalid JSON payload");
  }
  const type = payload?.email_data?.email_action_type ?? "";

  let emails: AuthEmail[];
  try {
    emails = planAuthEmails(payload ?? {}, { appUrl: canonicalOrigin(), supabaseUrl });
  } catch (err) {
    if (!(err instanceof AuthEmailError)) throw err;
    console.error("auth email hook failed", { hop: "plan", type, error: err.message });
    return failure(400, err.message);
  }

  if (!emailReady()) {
    console.error("auth email hook failed", { hop: "config", type });
    return failure(500, "Email sending is not configured");
  }

  const sent = await Promise.all(emails.map(mailAuth));
  const failed = sent.filter((ok) => !ok).length;
  if (failed > 0) {
    console.error("auth email hook failed", { hop: "send", type, failed, total: sent.length });
    return failure(500, "Failed to send email");
  }
  return Response.json({});
}
