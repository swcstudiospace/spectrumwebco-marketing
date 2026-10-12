import { cardPath } from "@/convex/lib/draft";
import { site } from "@/lib/content";
import { mailMeetingIssue, mailMeetingLink } from "@/lib/mailers";
import { getMeeting, sendAttendeePdf, sendPlanLinkText, sendRecap } from "@/lib/meetings";
import { whenLabel, ZONE } from "@/lib/slots";
import { sameKey, siteKey } from "@/lib/tavus";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameKey(request.headers.get("x-site-key") ?? "", siteKey("notify"))) return new Response(null, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { id?: string; kind?: string };
  if (
    !body.id ||
    (body.kind !== "confirmed" &&
      body.kind !== "failed" &&
      body.kind !== "recap" &&
      body.kind !== "attendee-pdf" &&
      body.kind !== "plan-sms")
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
  if (body.kind === "attendee-pdf") {
    const sent = await sendAttendeePdf(meeting);
    return Response.json({ ok: sent });
  }
  if (body.kind === "plan-sms") {
    // The WR-01 ambiguity record earns the text like a sent marker does —
    // pinned to "sent_unconfirmed", the only value ever written after the
    // mail landed. This kind texts only — it can never resend the email.
    if (!meeting.buildPlanPdfSentAt && meeting.buildPlanPdfError !== "sent_unconfirmed")
      return Response.json({ ok: true });
    await sendPlanLinkText(meeting);
    return Response.json({ ok: true });
  }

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
