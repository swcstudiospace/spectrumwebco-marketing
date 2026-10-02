import { origin } from "@/lib/http";
import type { Meeting } from "@/lib/meetings";
import { dbReady, rpc } from "@/lib/supabase/rpc";
import { joinMeeting, tavusReady, webhookKey } from "@/lib/tavus";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!dbReady()) return Response.json({ ok: false }, { status: 503 });
  const due = await rpc<Meeting[]>("site_meetings_claim_due").catch(() => [] as Meeting[]);
  const base = origin(request);
  let joined = 0;
  for (const m of due ?? []) {
    if (!m.meet_url || !tavusReady()) {
      await rpc("site_meeting_update", { p_id: m.id, p: { status: "failed" } }).catch(() => null);
      continue;
    }
    try {
      const conversation = await joinMeeting({
        meetingUrl: m.meet_url,
        name: m.name,
        company: m.company ?? undefined,
        topic: m.topic ?? "Intro call",
        notes: m.notes ?? undefined,
        callbackUrl: `${base}/api/tavus/webhook?key=${webhookKey()}`,
      });
      await rpc("site_meeting_update", { p_id: m.id, p: { tavus_conversation_id: conversation.id, status: "live" } });
      joined++;
    } catch {
      await rpc("site_meeting_update", { p_id: m.id, p: { status: "failed" } }).catch(() => null);
    }
  }
  return Response.json({ ok: true, claimed: due?.length ?? 0, joined });
}
