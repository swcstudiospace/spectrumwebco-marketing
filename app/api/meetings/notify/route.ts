import { cardPath } from "@/convex/lib/draft";
import { site } from "@/lib/content";
import { mailMeetingIssue, mailMeetingLink } from "@/lib/mailers";
import { getMeeting, sendRecap } from "@/lib/meetings";
import { whenLabel, ZONE } from "@/lib/slots";
import { sameKey, siteKey } from "@/lib/tavus";

export const dynamic = "force-dynamic";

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
  if (body.kind === "confirmed" && meeting.meetUrl) {
    const token = meeting.cardToken ?? "";
    const origin = (meeting.siteUrl || site.url).replace(/\/$/, "");
    const cardUrl = /^[a-f0-9]{32}$/.test(token) ? `${origin}${cardPath(token)}` : undefined;
    const sent = await mailMeetingLink({
      name: meeting.name,
      email: meeting.email,
      when,
      timezone: meeting.timezone,
      meetUrl: meeting.meetUrl,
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
    meetUrl: meeting.meetUrl,
    mode: meeting.mode,
    issue: meeting.lastError || `no response from the video agent at ${site.brand}`,
  });
  return Response.json({ ok: sent });
}
