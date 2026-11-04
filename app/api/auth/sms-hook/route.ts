import { readBoundedText } from "@/lib/auth/core/body";
import type { AuthErrorCode } from "@/lib/auth/core/errors";
import { authLog, refId } from "@/lib/auth/core/log";
import { SMS_OTP_LENGTH } from "@/lib/auth/sms/otp";
import { SMS_ALLOWED_COUNTRIES, maskPhone, normalizePhone } from "@/lib/auth/sms/phone";
import { authSmsConfig, sendSms, smsText, type SendSmsHookPayload } from "@/lib/sms";
import { verifyWebhook } from "@/lib/webhook";

export const runtime = "nodejs";

// Supabase gives a Send SMS hook 5 s in total; this leaves room for a cold start to answer with our own error.
const PROVIDER_TIMEOUT_MS = 3500;
// Exactly the dashboard OTP length (D-04); the constant mirrors the dashboard, so a change there is a change here.
const OTP_SHAPE = new RegExp(`^\\d{${SMS_OTP_LENGTH}}$`);
const MAX_IDEMPOTENCY_KEY = 64;
// The hook body is the user record (id, phone, identities, metadata of a few hundred bytes to a few KB) plus a
// short otp and uuid; 32 KiB is roughly ten times a realistic payload and far below the platform limit.
const MAX_BODY_BYTES = 32 * 1024;

function failure(status: number, message: string) {
  return Response.json({ error: { http_code: status, message } }, { status });
}

type Step = "signature" | "payload" | "code" | "country" | "config" | "send" | "sent";

// One redacted line per outcome. The note holds the step and, once known, the masked number: never the code,
// the full number or the user id.
function log(step: Step, outcome: "success" | "failure", code?: AuthErrorCode, extra: { status?: number; e164?: string } = {}) {
  authLog({
    event: "sign_in",
    method: "phone",
    outcome,
    ...(code ? { code } : {}),
    ref: refId(),
    ...(extra.status !== undefined ? { status: extra.status } : {}),
    note: extra.e164 ? `${step} ${maskPhone(extra.e164)}` : step,
  });
}

export async function POST(request: Request) {
  // 413 before the signature check, so an unsigned caller cannot make the function buffer a large body.
  const read = await readBoundedText(request, MAX_BODY_BYTES);
  if (!read.ok) {
    log("payload", "failure", "unexpected", { status: 413 });
    return failure(413, "Payload too large");
  }
  const body = read.text;
  const verdict = verifyWebhook(body, request.headers, process.env.SEND_SMS_HOOK_SECRET);
  if (verdict !== "ok") {
    log("signature", "failure", "unexpected", { status: 401 });
    return failure(401, "Invalid webhook signature");
  }

  let payload: SendSmsHookPayload;
  try {
    payload = JSON.parse(body) as SendSmsHookPayload;
  } catch {
    log("payload", "failure", "unexpected", { status: 400 });
    return failure(400, "Invalid JSON payload");
  }

  const otp = payload?.sms?.otp ?? "";
  if (!OTP_SHAPE.test(otp)) {
    log("code", "failure", "unexpected", { status: 400 });
    return failure(400, "Missing one-time code");
  }

  // The hook runner turns any 400 into a 500 for the visitor, so the panel pre-checks with this same function;
  // this message is for the logs and direct callers.
  const phone = normalizePhone(payload?.user?.phone ?? "", SMS_ALLOWED_COUNTRIES);
  if (!phone.ok) {
    log("country", "failure", phone.code, { status: 400 });
    return failure(400, "We can only text Australian mobile numbers at the moment.");
  }

  const config = authSmsConfig();
  if (!config) {
    log("config", "failure", "not_configured", { status: 500, e164: phone.e164 });
    return failure(500, "SMS sending is not configured");
  }

  // metadata.uuid is set once per hook invocation; webhook-id is a fresh value on every retry, so it cannot dedupe.
  const uuid = payload.metadata?.uuid;
  const idempotencyKey = typeof uuid === "string" && uuid.length > 0 && uuid.length <= MAX_IDEMPOTENCY_KEY ? uuid : undefined;
  const sent = await sendSms(phone.digits, smsText(otp), config, idempotencyKey, PROVIDER_TIMEOUT_MS);
  if (!sent.ok) {
    log("send", "failure", "sms_unavailable", { status: sent.status, e164: phone.e164 });
    return failure(502, "Failed to send the text message");
  }
  log("sent", "success", undefined, { e164: phone.e164 });
  return Response.json({});
}
