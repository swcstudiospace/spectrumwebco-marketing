import { timingSafeEqual } from "node:crypto";
import { convexCall } from "@/lib/convex/server";
import { mailMeetingRecap } from "@/lib/mailers";
import { serverSecret, type Meeting } from "@/lib/meetings";
import { whenLabel, ZONE } from "@/lib/slots";
import { webhookKey } from "@/lib/tavus";

export const dynamic = "force-dynamic";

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
  if (!event.conversation_id || !event.event_type) return Response.json({ ok: true });

  const transcript =
    event.event_type === "application.transcription_ready"
      ? (event.properties?.transcript ?? [])
          .filter((t) => (t.role === "user" || t.role === "assistant") && t.content)
          .map((t) => ({ role: t.role as "user" | "assistant", content: String(t.content) }))
      : undefined;

  let out: { duplicate: boolean; recap: boolean; meeting: Meeting } | null;
  try {
    out = await convexCall("mutation", "meetings:tavusEvent", {
      secret: serverSecret(),
      conversationId: event.conversation_id,
      event: event.event_type,
      ...(transcript ? { transcript } : {}),
    });
  } catch (err) {
    console.error("tavus webhook failed", { hop: "convex", error: err instanceof Error ? err.message : String(err) });
    return Response.json({ ok: false }, { status: 500 });
  }

  if (out?.recap && !out.duplicate) {
    const m = out.meeting;
    await mailMeetingRecap({
      name: m.name,
      email: m.email,
      topic: m.topic,
      when: whenLabel(new Date(m.startsAt), ZONE),
      transcript: m.transcript ?? [],
    });
  }
  return Response.json({ ok: true });
}
