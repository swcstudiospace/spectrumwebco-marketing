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

export const SMS_SINGLE_SEGMENT = 160;
export const SMS_CONCAT_SEGMENT = 153;
export const SMS_MAX_CONCAT_SEGMENTS = 2;
export const SMS_QUIET_START_HOUR = 20;
export const SMS_QUIET_END_HOUR = 8;
export const SMS_TIME_ZONE = "Australia/Sydney";
// Single source of truth lives in convex/lib/sms.ts so the Convex sweep can
// share the budget without importing server-only code.
export { SMS_MAX_PER_CALL } from "@/convex/lib/sms";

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

export function smsCardLinkText(cardUrl: string) {
  return `Spectrum Web Co draft notes: ${cardUrl} Reply STOP to end.`;
}

export function smsDeckText(deckUrl: string) {
  return `Spectrum Web Co overview deck: ${deckUrl} Reply STOP to end.`;
}

// Booking-time invite: the room link by text at confirmation, fixed copy so a
// name never lands in the text (keeps GSM-7 and the one-segment budget). No
// WebOTP line here; the call site checks smsFitsBudget before sending. The
// opt-out line comes from smsOptOutLine (D-01): the caller resolves it first
// and refuses to send when it is null, so the text never promises an
// opt-out channel that does not exist.
export function smsInviteText(meetingUrl: string, optOut: string) {
  return `Your Spectrum Web Co meeting is booked: ${meetingUrl} ${optOut}`;
}

// Post-call build-plan link: the PDF travels by email and this text carries
// only its link, fixed copy so a name never lands in the text (keeps GSM-7
// and the one-segment budget). No WebOTP line here; the call site checks
// smsFitsBudget before sending. Same D-01 contract as the invite: the caller
// passes the resolved opt-out line and skips the send when it is null.
export function smsPlanPdfText(pdfUrl: string, optOut: string) {
  return `Your Spectrum Web Co build plan is ready: ${pdfUrl} ${optOut}`;
}

export function smsQuietHours(now: Date = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-AU", { timeZone: SMS_TIME_ZONE, hour: "numeric", hour12: false }).format(now),
  );
  return hour >= SMS_QUIET_START_HOUR || hour < SMS_QUIET_END_HOUR;
}

const STOP_WORDS = ["stop", "stopall", "unsubscribe", "cancel", "end", "quit", "opt out", "optout", "remove"];

export function isStopMessage(text: string) {
  const normalised = text.trim().toLowerCase().replace(/\s+/g, " ");
  return STOP_WORDS.some((word) => normalised === word || normalised.startsWith(`${word} `));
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

// Opt-out line for consent texts (D-01), resolved from configuration: a
// numeric MOBILE_MESSAGE_SENDER (a dedicated or shared number, the only kind
// the provider processes STOP replies for) yields the reply line; otherwise a
// valid https MOBILE_MESSAGE_OPT_OUT_URL (the account opt-out link for custom
// senders that cannot receive replies) yields its host plus path. Neither
// configured means there is no opt-out channel and the consent texts must
// not be sent. Pure and env-injected like smsConfig; no work at import time.
export function smsOptOutLine(env: Record<string, string | undefined> = process.env): string | null {
  const sender = env.MOBILE_MESSAGE_SENDER?.trim() ?? "";
  if (/^\+?\d{8,15}$/.test(sender)) return "Reply STOP to end.";
  const raw = env.MOBILE_MESSAGE_OPT_OUT_URL?.trim() ?? "";
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    const path = url.pathname === "/" ? "" : url.pathname.replace(/\/+$/, "");
    return `Opt out: ${url.host}${path}`;
  } catch {
    return null;
  }
}

// One console warning per process when a consent sender finds no opt-out
// channel. The payload names only the env vars, never a phone number
// (T-29-02). Tests reset it through resetSmsOptOutWarning.
let smsOptOutWarned = false;

export function warnSmsOptOutMissingOnce() {
  if (smsOptOutWarned) return;
  smsOptOutWarned = true;
  console.warn("sms opt-out channel missing", { env: "MOBILE_MESSAGE_SENDER or MOBILE_MESSAGE_OPT_OUT_URL" });
}

export function resetSmsOptOutWarning() {
  smsOptOutWarned = false;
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
