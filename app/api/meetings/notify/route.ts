import { cardPath } from "@/convex/lib/draft";
import { site } from "@/lib/content";
import { convexCall } from "@/lib/convex/server";
import { mailMeetingIssue, mailMeetingLink } from "@/lib/mailers";
import { getMeeting, sendRecap, serverSecret } from "@/lib/meetings";
import { auMobile } from "@/lib/phone";
import {
  sendSms,
  smsConfig,
  smsFitsBudget,
  smsIdempotencyKey,
  smsInviteText,
  smsQuietHours,
} from "@/lib/sms";
import { whenLabel, ZONE } from "@/lib/slots";
import { sameKey, siteKey } from "@/lib/tavus";

export const dynamic = "force-dynamic";

type Consent = { phone: string; consentedAt: number; kinds: string[]; stopped: boolean } | null;

// Best-effort booking invite: a stored express opt-in for the AU mobile gets the
// room link by text at confirmation. Never throws: an SMS failure must not block
// the email path, and every log line carries the name only, never the number.
async function sendSmsInvite(meetingId: string, name: string, phone: string | undefined, roomUrl: string) {
  try {
    const to = auMobile(phone ?? "");
    if (!to) return;
    const secret = serverSecret();
    const consent = await convexCall<Consent>("query", "sms:consentFor", { secret, phone: to });
    if (!consent || consent.stopped || consent.kinds.length === 0) return;
    if (smsQuietHours()) return;
    const text = smsInviteText(name, roomUrl);
    if (!smsFitsBudget(text, 1)) return;
    const config = smsConfig();
    if (!config) return;
    // Claim first: insert-if-absent, so a duplicate confirmed notification can
    // never double-send even when two confirms race.
    const claimed = await convexCall<{ ok: boolean; duplicate: boolean }>("mutation", "sms:recordInviteSms", {
      secret,
      meetingId,
      phone: to,
    });
    if (!claimed.ok || claimed.duplicate) return;
    const result = await sendSms(to, text, config, smsIdempotencyKey("invite", meetingId));
    if (result.ok) console.log("sms invite sent", { name });
    else console.error("sms invite failed", { name, reason: result.reason });
  } catch (err) {
    console.error("sms invite failed", { name, reason: err instanceof Error ? err.message : String(err) });
  }
}

function authorised(request: Request) {
  return sameKey(request.headers.get("x-site-key") ?? "", siteKey("notify"));
}

export async function POST(request: Request) {
  if (!authorised(request)) return new Response(null, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { id?: string; kind?: string };
  if (!body.id || (body.kind !== "confirmed" && body.kind !== "failed" && body.kind !== "recap")) {
    return Response.json({ ok: false }, { status: 400 });
  }
  const meeting = await getMeeting(body.id).catch(() => null);
  if (!meeting) return Response.json({ ok: false }, { status: 404 });
  if (body.kind === "recap") return Response.json({ ok: meeting.recapSentAt ? true : await sendRecap(meeting) });

  const start = new Date(meeting.startsAt);
  const when = whenLabel(start, meeting.timezone);
  if (body.kind === "confirmed" && meeting.roomUrl) {
    const token = meeting.cardToken ?? "";
    const origin = (meeting.siteUrl || site.url).replace(/\/$/, "");
    const cardUrl = /^[a-f0-9]{32}$/.test(token) ? `${origin}${cardPath(token)}` : undefined;
    const sent = await mailMeetingLink({
      name: meeting.name,
      email: meeting.email,
      when,
      timezone: meeting.timezone,
      roomUrl: meeting.roomUrl,
      mode: meeting.mode,
      topic: meeting.topic,
      cardUrl,
    });
    // The email already went (or failed on its own); the text invite is additive
    // and its outcome never changes this response.
    await sendSmsInvite(meeting._id, meeting.name, meeting.phone, meeting.roomUrl);
    return Response.json({ ok: sent });
  }
  const sent = await mailMeetingIssue({
    name: meeting.name,
    email: meeting.email,
    phone: meeting.phone,
    company: meeting.company,
    topic: meeting.topic,
    notes: meeting.notes,
    when: whenLabel(start, ZONE),
    roomUrl: meeting.roomUrl,
    mode: meeting.mode,
    issue: meeting.lastError || `no response from the video agent at ${site.brand}`,
  });
  return Response.json({ ok: sent });
}
