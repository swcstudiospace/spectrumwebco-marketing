import { readBoundedText } from "@/lib/auth/core/body";
import { site } from "@/lib/content";
import { mailMeetingIssue } from "@/lib/mailers";
import { getMeeting, sendAttendeePdf, sendInviteText, sendOptinText, sendPlanLinkText, sendRecap, sendVoiceRecap } from "@/lib/meetings";
import { whenLabel, ZONE } from "@/lib/slots";
import { sameKey, siteKey } from "@/lib/tavus";

export const dynamic = "force-dynamic";

// Notify requests carry only a meeting id and a notification kind.
const MAX_BODY_BYTES = 1024;

export async function POST(request: Request) {
  if (!sameKey(request.headers.get("x-site-key") ?? "", siteKey("notify"))) return new Response(null, { status: 401 });
  let json: unknown;
  try {
    const read = await readBoundedText(request, MAX_BODY_BYTES);
    if (!read.ok) return Response.json({ ok: false }, { status: 413 });
    json = JSON.parse(read.text.replace(/^\uFEFF/, ""));
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (!json || typeof json !== "object" || Array.isArray(json)) {
    return Response.json({ ok: false }, { status: 400 });
  }
  const body = json as { id?: unknown; kind?: unknown };
  if (
    typeof body.id !== "string" ||
    !body.id.trim() ||
    (body.kind !== "failed" &&
      body.kind !== "recap" &&
      body.kind !== "voice-recap" &&
      body.kind !== "attendee-pdf" &&
      body.kind !== "plan-sms" &&
      body.kind !== "optin-sms" &&
      body.kind !== "invite-sms")
  ) {
    return Response.json({ ok: false }, { status: 400 });
  }
  const meeting = await getMeeting(body.id).catch(() => null);
  if (!meeting) return Response.json({ ok: false }, { status: 404 });
  // The owner result stands alone: the attendee send never changes {ok}, and
  // a sweep retry arriving after the owner mail still attempts the attendee.
  // The owner `recap` kind is unchanged: attendee retries use `attendee-pdf`
  // (email only) and `plan-sms` (text only), so they never reach the owner
  // handler, its recapDueAt wait or its claim.
  if (body.kind === "recap") {
    const ok = meeting.recapSentAt ? true : await sendRecap(meeting);
    await sendAttendeePdf(meeting);
    return Response.json({ ok });
  }
  if (body.kind === "voice-recap") {
    // D-05: the sweep's voice fallback sends the voice recap only — never
    // the attendee PDF, which is meet-only.
    const ok = meeting.voiceRecapSentAt ? true : await sendVoiceRecap(meeting);
    return Response.json({ ok });
  }
  if (body.kind === "attendee-pdf") {
    const sent = await sendAttendeePdf(meeting);
    return Response.json({ ok: sent });
  }
  if (body.kind === "plan-sms") {
    // The WR-01 ambiguity record earns the text like a sent marker does —
    // pinned to "sent_unconfirmed", the only value ever written after the
    // mail landed. This kind texts only — it can never resend the email.
    // A phone-call meeting never gets the attendee email, so its text is not gated on it:
    // phoneCallId (set by voice:bindPhoneCall) marks voice origin. sendPlanLinkText still
    // enforces consent, quiet hours, SMS budget and once-only.
    const voiceOrigin = Boolean(meeting.phoneCallId);
    if (!voiceOrigin && !meeting.buildPlanPdfSentAt && meeting.buildPlanPdfError !== "sent_unconfirmed")
      return Response.json({ ok: true });
    await sendPlanLinkText(meeting);
    return Response.json({ ok: true });
  }

  if (body.kind === "optin-sms") {
    await sendOptinText(meeting);
    return Response.json({ ok: true });
  }
  if (body.kind === "invite-sms") {
    await sendInviteText(meeting);
    return Response.json({ ok: true });
  }

  const start = new Date(meeting.startsAt);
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
