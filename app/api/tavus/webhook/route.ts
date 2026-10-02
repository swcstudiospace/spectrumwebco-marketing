import { timingSafeEqual } from "node:crypto";
import { mailMeetingRecap } from "@/lib/mailers";
import type { Meeting } from "@/lib/meetings";
import { whenLabel, ZONE } from "@/lib/slots";
import { rpc } from "@/lib/supabase/rpc";
import { webhookKey } from "@/lib/tavus";

type Turn = { role?: string; content?: string };
type Callback = { conversation_id?: string; event_type?: string; properties?: { transcript?: Turn[] } };

function authorised(request: Request) {
  const key = new URL(request.url).searchParams.get("key") ?? "";
  const expected = webhookKey();
  return key.length === expected.length && timingSafeEqual(Buffer.from(key), Buffer.from(expected));
}

export async function POST(request: Request) {
  if (!authorised(request)) return new Response(null, { status: 401 });
  const event = (await request.json().catch(() => ({}))) as Callback;
  if (!event.conversation_id) return Response.json({ ok: true });
  const meeting = await rpc<Meeting | null>("site_meeting_by_conversation", { p_conversation: event.conversation_id }).catch(() => null);
  if (!meeting) return Response.json({ ok: true });

  if (event.event_type === "application.transcription_ready") {
    const transcript = (event.properties?.transcript ?? [])
      .filter((t) => (t.role === "user" || t.role === "assistant") && t.content)
      .map((t) => ({ role: t.role as "user" | "assistant", content: String(t.content) }));
    await rpc("site_meeting_update", { p_id: meeting.id, p: { transcript, status: "completed" } }).catch(() => null);
    await mailMeetingRecap({
      name: meeting.name,
      email: meeting.email,
      topic: meeting.topic ?? "Intro call",
      when: whenLabel(new Date(meeting.starts_at), ZONE),
      transcript,
    });
  } else if (event.event_type === "system.shutdown" && meeting.status === "live") {
    await rpc("site_meeting_update", { p_id: meeting.id, p: { status: "completed" } }).catch(() => null);
  }
  return Response.json({ ok: true });
}
