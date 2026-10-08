import { site } from "@/lib/content";

export const SMS_CODE_MINUTES = 5;
export const SMS_ENDPOINT = "https://api.mobilemessage.com.au/v1/messages";
export const DEFAULT_SENDER = "SpectrumWeb";

export type SendSmsHookPayload = { user?: { id?: string; phone?: string }; sms?: { otp?: string } };

export type SmsConfig = { username: string; password: string; sender: string };

export type SmsResult = { ok: true; id: string } | { ok: false; status: number; reason: string };

const HOST = new URL(site.url).hostname;

export function smsText(otp: string) {
  return `${otp} is your Spectrum Web Co sign-in code. It expires in ${SMS_CODE_MINUTES} minutes. Never share it.\n\n@${HOST} #${otp}`;
}

export function smsConfig(env: Record<string, string | undefined> = process.env): SmsConfig | null {
  const username = env.MOBILE_MESSAGE_API_USERNAME?.trim();
  const password = env.MOBILE_MESSAGE_API_PASSWORD?.trim();
  const sender = env.MOBILE_MESSAGE_SENDER?.trim() || DEFAULT_SENDER;
  return username && password ? { username, password, sender } : null;
}

export async function sendSms(to: string, message: string, config: SmsConfig, key?: string): Promise<SmsResult> {
  try {
    const res = await fetch(SMS_ENDPOINT, {
      method: "POST",
      headers: {
        authorization: `Basic ${btoa(`${config.username}:${config.password}`)}`,
        "content-type": "application/json",
        accept: "application/json",
        ...(key ? { "idempotency-key": key } : {}),
      },
      body: JSON.stringify({ messages: [{ to, message, sender: config.sender }] }),
      signal: AbortSignal.timeout(4500),
    });
    const data = (await res.json().catch(() => ({}))) as { results?: { status?: string; message_id?: string | number; error?: string }[]; error?: string; message?: string };
    const result = data.results?.[0];
    if (res.ok && result?.status === "success") return { ok: true, id: String(result.message_id ?? "") };
    return { ok: false, status: res.status, reason: String(result?.error ?? result?.status ?? data.error ?? data.message ?? res.statusText) };
  } catch (err) {
    return { ok: false, status: 0, reason: err instanceof Error ? err.name : "network" };
  }
}
