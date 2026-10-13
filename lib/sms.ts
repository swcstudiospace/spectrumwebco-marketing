import { site } from "@/lib/content";

export const SMS_CODE_MINUTES = 5;
export const SMS_ENDPOINT = "https://api.mobilemessage.com.au/v1/messages";
export const DEFAULT_SENDER = "SpectrumWeb";

export type SendSmsHookPayload = { user?: { id?: string; phone?: string }; sms?: { otp?: string } };

export type SmsConfig = { username: string; password: string; sender: string };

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

export function isGsm7(text: string) {
  return septets(text) !== null;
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

// Provider opt-out token (D-01, amended): the Mobile Message send API
// replaces this literal token with exactly 20 characters chosen for the
// sender type (` Opt out: Reply Stop` for dedicated or shared numbers,
// ` OptOut mb.st/XXXXXX` for alphanumeric or own-number senders). The
// replacement carries its own leading space, so the token sits directly
// after the link with no separating space. Consent texts always carry the
// literal token; sign-in code texts never do.
export const SMS_OPTOUT_TOKEN = "{optout}";

// 20-character ASCII stand-in for the provider expansion. Every length,
// GSM-7 and one-segment check on a token text MUST run on the expanded form
// (expandOptOutToken): braces count double in GSM-7, so counting the raw
// 8-character token under-counts by 10 septets.
const OPTOUT_EXPANDED_STANDIN = "XXXXXXXXXXXXXXXXXXXX";

export function expandOptOutToken(text: string) {
  return text.split(SMS_OPTOUT_TOKEN).join(OPTOUT_EXPANDED_STANDIN);
}

// Booking-time invite: the room link by text at confirmation, fixed copy so a
// name never lands in the text (keeps GSM-7 and the one-segment budget). No
// WebOTP line here; the call site checks smsFitsBudget on the expanded form
// before sending.
export function smsInviteText(meetingUrl: string) {
  return `Your Spectrum Web Co meeting is booked: ${meetingUrl}${SMS_OPTOUT_TOKEN}`;
}

// Double opt-in confirmation: one link-free text naming Spectrum Web Co and
// asking for YES, sent with custom_ref swc-optin so the inbound YES matcher
// can bind the reply to this message. The plan-only variant goes out when,
// at send time, no meeting in the number's pendingMeetings is still active:
// a night-time Start-now booking has ended before its morning confirmation.
export const SMS_OPTIN_REF = "swc-optin";

export function smsOptinText(variant: "meeting" | "plan" = "meeting") {
  const link = variant === "plan" ? "your Build Plan link" : "your meeting link";
  return `Spectrum Web Co: reply YES to get ${link} by text. If you did not book with us, ignore this.${SMS_OPTOUT_TOKEN}`;
}

// Post-call build-plan link: the PDF travels by email and this text carries
// only its link, fixed copy so a name never lands in the text (keeps GSM-7
// and the one-segment budget). No WebOTP line here; same D-01 contract as
// the invite: the caller budgets the expanded form and sends the literal
// token text.
export function smsPlanPdfText(pdfUrl: string) {
  return `Your Spectrum Web Co build plan is ready: ${pdfUrl}${SMS_OPTOUT_TOKEN}`;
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

// Double opt-in YES: exactly yes or y after NFKC, lowercase and collapsing
// every run of non-letters to one space. Yes with an emoji or a bang
// matches; yes please, yeah and yes stop do not. The STOP check runs first.
export function isYesMessage(text: string) {
  const normalised = text.normalize("NFKC").toLowerCase().replace(/[^a-z]+/g, " ").trim();
  return normalised === "yes" || normalised === "y";
}

export function smsIdempotencyKey(kind: string, conversationId: string) {
  return `swc-sms-${kind}-${conversationId}`;
}

export function smsConfig(env: Record<string, string | undefined> = process.env): SmsConfig | null {
  const username = env.MOBILE_MESSAGE_API_USERNAME?.trim();
  const password = env.MOBILE_MESSAGE_API_PASSWORD?.trim();
  const sender = env.MOBILE_MESSAGE_SENDER?.trim() || DEFAULT_SENDER;
  return username && password ? { username, password, sender } : null;
}

export async function sendSms(to: string, message: string, config: SmsConfig, key?: string, customRef?: string): Promise<SmsResult> {
  try {
    const res = await fetch(SMS_ENDPOINT, {
      method: "POST",
      headers: {
        authorization: `Basic ${btoa(`${config.username}:${config.password}`)}`,
        "content-type": "application/json",
        accept: "application/json",
        ...(key ? { "idempotency-key": key } : {}),
      },
      body: JSON.stringify({ shorten_urls: false, messages: [{ to, message, sender: config.sender, ...(customRef ? { custom_ref: customRef } : {}) }] }),
      signal: AbortSignal.timeout(4500),
    });
    const data = (await res.json().catch(() => ({}))) as { results?: { status?: string; message_id?: string | number; error?: string }[]; error?: string; message?: string };
    const result = data.results?.[0];
    if (res.ok && result?.status === "success") return { ok: true, id: String(result.message_id ?? "") };
    return { ok: false, status: res.status, reason: String(result?.error ?? result?.status ?? data.error ?? data.message ?? res.statusText), blocked: result?.status === "blocked" };
  } catch (err) {
    return { ok: false, status: 0, reason: err instanceof Error ? err.name : "network", blocked: false };
  }
}
