import { auMobile } from "@/lib/phone";
import { sendSms, smsConfig, smsText, type SendSmsHookPayload } from "@/lib/sms";
import { verifyWebhook } from "@/lib/webhook";

export const runtime = "nodejs";

function failure(status: number, message: string) {
  return Response.json({ error: { http_code: status, message } }, { status });
}

export async function POST(request: Request) {
  const body = await request.text();
  const verdict = verifyWebhook(body, request.headers, process.env.SEND_SMS_HOOK_SECRET);
  if (verdict !== "ok") {
    console.error("auth sms hook rejected", { reason: verdict });
    return failure(401, "Invalid webhook signature");
  }

  let payload: SendSmsHookPayload;
  try {
    payload = JSON.parse(body) as SendSmsHookPayload;
  } catch {
    return failure(400, "Invalid JSON payload");
  }

  const otp = payload?.sms?.otp ?? "";
  if (!/^\d{4,10}$/.test(otp)) return failure(400, "Missing one-time code");
  const to = auMobile(payload?.user?.phone ?? "");
  if (!to) return failure(400, "We can only text Australian mobile numbers at the moment.");

  const config = smsConfig();
  if (!config) {
    console.error("auth sms hook failed", { hop: "config" });
    return failure(500, "SMS sending is not configured");
  }

  const sent = await sendSms(to, smsText(otp), config, request.headers.get("webhook-id") ?? undefined);
  if (!sent.ok) {
    console.error("auth sms hook failed", { hop: "send", status: sent.status, reason: sent.reason });
    return failure(502, "Failed to send the text message");
  }
  return Response.json({});
}
