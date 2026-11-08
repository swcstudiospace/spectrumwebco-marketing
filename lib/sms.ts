import { createHmac } from "node:crypto";
import { site } from "@/lib/content";
import { auMobile } from "@/lib/phone";

export const SMS_CODE_MINUTES = 5;

export function twilioMessagesUrl(accountSid: string) {
  return `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`;
}

export function smsInboundUrl(origin = site.url) {
  return new URL("/api/sms/inbound", origin).toString();
}

export type SendSmsHookPayload = { user?: { id?: string; phone?: string }; sms?: { otp?: string }; metadata?: { uuid?: string } };

export type SmsConfig = { accountSid: string; authToken: string; sender: string };

export type SmsResult = { ok: true; id: string } | { ok: false; status: number; reason: string; blocked: boolean };

const HOST = new URL(site.url).hostname;

export function smsText(otp: string) {
  return `${otp} is your Spectrum Web Co sign-in code. It expires in ${SMS_CODE_MINUTES} minutes. Never share it.\n\n@${HOST} #${otp}`;
}

export const SMS_SINGLE_SEGMENT = 160;
export const SMS_CONCAT_SEGMENT = 153;
export const SMS_MAX_CONCAT_SEGMENTS = 2;
export const SMS_TIME_ZONE = "Australia/Sydney";
// Single source of truth lives in convex/lib/sms.ts so the Convex sweep can
import { SMS_QUIET_END_HOUR, SMS_QUIET_START_HOUR } from "@/convex/lib/sms";
export { SMS_MAX_PER_CALL, SMS_QUIET_END_HOUR, SMS_QUIET_START_HOUR, smsAllowed } from "@/convex/lib/sms";

const GSM_BASIC = "@£$¥èùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const GSM_EXTENDED = "^{}\\[~]|€";

function septets(text: string): number | null {
  let count = 0;
  for (const char of text) {
    if (GSM_BASIC.includes(char)) count += 1;
    else if (GSM_EXTENDED.includes(char)) count += 2;
    else return null;
  }
  return count;
}

export function smsSegments(text: string) {
  const count = septets(text);
  if (count === null) return null;
  if (count <= SMS_SINGLE_SEGMENT) return 1;
  return 1 + Math.ceil((count - SMS_SINGLE_SEGMENT) / SMS_CONCAT_SEGMENT);
}

export function smsFitsBudget(text: string, segments = SMS_MAX_CONCAT_SEGMENTS) {
  const count = smsSegments(text);
  return count !== null && count <= segments;
}

// Twilio does not expand a token. Consent texts carry this literal GSM-7
// suffix, and every length check budgets that same string. Sign-in codes
// do not carry it.
export const SMS_OPTOUT_SUFFIX = " Reply STOP to opt out";



// Booking-time invite: the room link by text at confirmation, fixed copy so a
// name never lands in the text (keeps GSM-7 and the one-segment budget). No
// WebOTP line here; the call site checks smsFitsBudget on this exact text
// before sending.
export function smsInviteText(meetingUrl: string) {
  return `Your Spectrum Web Co meeting is booked: ${meetingUrl}${SMS_OPTOUT_SUFFIX}`;
}

// Double opt-in confirmation: one link-free text naming Spectrum Web Co and
// asking for YES with the four-digit code. Twilio inbound has no reference to
// this message, so the code is the binding: confirmOptin matches it, and it
// ignores unknown numbers, STOP, and expired windows.
export function smsOptinText({ code, variant }: { code: string; variant: "meeting" | "plan" }) {
  const link = variant === "plan" ? "your Build Plan link" : "your meeting link";
  return `Spectrum Web Co: reply YES ${code} to get ${link} by text. If you did not book with us, ignore this.${SMS_OPTOUT_SUFFIX}`;
}

// Post-call build-plan link: the PDF travels by email and this text carries
// only its link, fixed copy so a name never lands in the text (keeps GSM-7
// and the one-segment budget).
export function smsPlanPdfText(pdfUrl: string) {
  return `Your Spectrum Web Co build plan is ready: ${pdfUrl}${SMS_OPTOUT_SUFFIX}`;
}

export function smsQuietHours(now: Date = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-AU", { timeZone: SMS_TIME_ZONE, hour: "numeric", hour12: false }).format(now),
  );
  return hour >= SMS_QUIET_START_HOUR || hour < SMS_QUIET_END_HOUR;
}

const STOP_WORDS = ["stop", "stopall", "unsubscribe", "cancel", "end", "quit", "opt out", "optout", "remove", "reply stop"];

export function isStopMessage(text: string) {
  const normalised = text.trim().toLowerCase().replace(/\s+/g, " ").replace(/[^a-z ]/g, "");
  return STOP_WORDS.some((word) => normalised === word || normalised.startsWith(`${word} `));
}

// Double opt-in YES: "yes" or "y" and then the four-digit code from our
// confirmation text, after NFKC, lowercase and collapsing every run of
// non-alphanumerics to one space. The space before the code is optional. A bare
// YES does not confirm, and yes please or yes stop do not match. The STOP check runs first.
export function yesCode(text: string): string | null {
  const normalised = text.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return /^(?:yes|y) ?\d{4}$/.test(normalised) ? normalised.slice(-4) : null;
}

export function smsIdempotencyKey(kind: string, conversationId: string) {
  return `swc-sms-${kind}-${conversationId}`;
}

export function smsConfig(env: Record<string, string | undefined> = process.env): SmsConfig | null {
  const accountSid = env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = env.TWILIO_AUTH_TOKEN?.trim();
  const sender = auMobile(env.TWILIO_FROM ?? "");
  if (!accountSid || !authToken || !sender) return null;
  return { accountSid, authToken, sender };
}

const PROVIDER_TIMEOUT_MS = 4500;

// Sign-in codes may leave from an alphanumeric sender such as "SpectrumWeb"; meeting texts may not (a double
// opt-in needs replies), which is why smsConfig() above still refuses one.
export type AuthSmsConfig = SmsConfig & { kind: "numeric" | "alphanumeric" };

const NUMBER_SHAPE = /^\+?[\d\s\-.()]+$/;
const ALPHANUMERIC_SENDER = /^(?![ _])[\x20-\x7E]{2,11}(?<![ _])$/;

// Rules of the ACMA SMS Sender ID Register: 2 to 11 printable ASCII characters, not all digits, no leading or
// trailing space or underscore, not the word "unverified". Surrounding whitespace is refused rather than trimmed.
function authSender(value: string): { sender: string; kind: AuthSmsConfig["kind"] } | null {
  if (NUMBER_SHAPE.test(value)) {
    const local = auMobile(value);
    if (local) return { sender: local, kind: "numeric" };
    const digits = value.replace(/\D/g, "");
    return /^[1-9]\d{7,14}$/.test(digits) ? { sender: digits, kind: "numeric" } : null;
  }
  if (!ALPHANUMERIC_SENDER.test(value) || /^\d+$/.test(value) || value.toLowerCase() === "unverified") return null;
  return { sender: value, kind: "alphanumeric" };
}

// AUTH_SMS_SENDER, falling back to TWILIO_FROM only when it is unset or blank (a malformed value is an error,
// not a reason to send from another number).
export function authSmsConfig(env: Record<string, string | undefined> = process.env): AuthSmsConfig | null {
  const accountSid = env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = env.TWILIO_AUTH_TOKEN?.trim();
  const own = env.AUTH_SMS_SENDER;
  const raw = own !== undefined && own.trim() !== "" ? own : env.TWILIO_FROM;
  const parsed = raw === undefined ? null : authSender(raw);
  if (!accountSid || !authToken || !parsed) return null;
  return { accountSid, authToken, ...parsed };
}

export async function sendSms(to: string, message: string, config: SmsConfig, key?: string, timeoutMs = PROVIDER_TIMEOUT_MS): Promise<SmsResult> {
  const toNumber = to.startsWith("+") ? to : `+${to}`;
  // Only a number takes a plus: "+SpectrumWeb" would be an invalid From.
  const fromNumber = /^\d+$/.test(config.sender) ? `+${config.sender}` : config.sender;
  try {
    const res = await fetch(twilioMessagesUrl(config.accountSid), {
      method: "POST",
      headers: {
        authorization: `Basic ${btoa(`${config.accountSid}:${config.authToken}`)}`,
        "content-type": "application/x-www-form-urlencoded",
        accept: "application/json",
        // Twilio documents no idempotency header for POST /Messages (its error 20500 page says sending an SMS is not
        // idempotent); I-Twilio-Idempotency-Token is one Twilio sends on webhooks, not one it reads. This is sent for
        // the providers that honour it and is expected to be ignored by Twilio: do not rely on it to stop a duplicate.
        ...(key ? { "idempotency-key": key } : {}),
      },
      body: new URLSearchParams({ To: toNumber, From: fromNumber, Body: message }).toString(),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const data = (await res.json().catch(() => ({}))) as { sid?: string; message?: string; code?: number; error?: string };
    if (res.ok && data.sid) return { ok: true, id: data.sid };
    const code = typeof data.code === "number" ? data.code : 0;
    return {
      ok: false,
      status: res.status,
      reason: String(data.message ?? data.error ?? res.statusText),
      blocked: code === 21610,
    };
  } catch (err) {
    return { ok: false, status: 0, reason: err instanceof Error ? err.name : "network", blocked: false };
  }
}

export function twilioSignature(url: string, params: Record<string, string>, token: string) {
  const data = Object.keys(params).sort().reduce((acc, name) => acc + name + params[name], url);
  return createHmac("sha1", token).update(data).digest("base64");
}
