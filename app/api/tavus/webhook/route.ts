import { readBoundedBytes } from "@/lib/auth/core/body";
import { convexCall } from "@/lib/convex/server";
import { sendAttendeePdf, sendRecap, sendVoiceRecap, serverSecret, type Meeting } from "@/lib/meetings";
import { readTavusEvent } from "@/lib/recap";
import { authorised } from "@/lib/tavus-tool-body";

export const dynamic = "force-dynamic";
// Tavus authenticates with the x-site-key header; the key query is accepted for this route only, because Tavus callbacks are registered with ?key=.

export async function POST(request: Request) {
  if (!authorised(request, { allowQueryKey: true })) return new Response(null, { status: 401 });
  let body: unknown = {};
  try {
    // Full-call transcripts have a separate 1 MiB budget, not the 32 KiB tool cap.
    const bounded = await readBoundedBytes(request, 1024 * 1024);
    if (!bounded.ok) return Response.json({ ok: false, reason: "too_large" }, { status: 413 });
    body = await new Response(bounded.bytes).json();
  } catch {
    // Preserve native JSON/BOM decoding and the malformed/failed-read ACK path.
  }
  const event = readTavusEvent(body);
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
