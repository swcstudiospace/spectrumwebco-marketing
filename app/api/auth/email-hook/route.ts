import { AuthEmailError, planAuthEmails, type AuthEmail, type SendEmailHookPayload } from "@/lib/auth-email";
import { emailReady } from "@/lib/email";
import { origin } from "@/lib/http";
import { mailAuth } from "@/lib/mailers";
import { supabaseUrl } from "@/lib/supabase/config";
import { verifyWebhook } from "@/lib/webhook";

export const runtime = "nodejs";

function failure(status: number, message: string) {
  return Response.json({ error: { http_code: status, message } }, { status });
}

export async function POST(request: Request) {
  const body = await request.text();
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
    emails = planAuthEmails(payload ?? {}, { appUrl: origin(request), supabaseUrl });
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
