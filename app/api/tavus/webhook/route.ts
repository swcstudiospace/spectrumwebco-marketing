import { convexCall } from "@/lib/convex/server";
import { sendAttendeePdf, sendRecap, sendVoiceRecap, serverSecret, type Meeting } from "@/lib/meetings";
import { readTavusEvent } from "@/lib/recap";
import { authorised } from "@/lib/tavus-tool-body";

export const dynamic = "force-dynamic";
// Tavus authenticates with the x-site-key header or the key query; both are checked by the shared helper.

export async function POST(request: Request) {
  if (!authorised(request)) return new Response(null, { status: 401 });
  const event = readTavusEvent(await request.json().catch(() => ({})));
  if (!event) return Response.json({ ok: true });

  let out: { duplicate: boolean; recap: boolean; channel: "meet" | "voice"; meeting: Meeting } | null;
  try {
    out = await convexCall("mutation", "meetings:tavusEvent", { secret: serverSecret(), ...event });
  } catch (err) {
    console.error("tavus webhook failed", { hop: "convex", error: err instanceof Error ? err.message : String(err) });
    return Response.json({ ok: false }, { status: 500 });
  }

  if (out?.recap && !out.duplicate) {
    const sent = await (out.channel === "voice" ? sendVoiceRecap : sendRecap)(out.meeting);
    // Attendee delivery is independent of the owner result: the end-of-call
    // signal fires the attendee leg even when the owner send failed (the
    // 500 below still signals the owner retry). Mid-call callbacks never
    // reach here — only the recap-claimable signal does.
    if (out.channel === "meet") await sendAttendeePdf(out.meeting);
    if (!sent) {
      console.error("tavus webhook failed", { hop: "mail", id: out.meeting._id, channel: out.channel });
      return Response.json({ ok: false }, { status: 500 });
    }
  }
  return Response.json({ ok: true });
}
