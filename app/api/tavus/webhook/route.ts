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
    if (!sent) {
      console.error("tavus webhook failed", { hop: "mail", id: out.meeting._id, channel: out.channel });
      return Response.json({ ok: false }, { status: 500 });
    }
  }
  // The attendee Build Plan PDF never changes the response: owner 500s come
  // only from the owner send above, and sendAttendeePdf never throws.
  // Automatic delivery fires only on the end-of-call signal that makes the
  // owner recap claimable (both transcript and analysis present) — never on
  // mid-call callbacks such as canvas.interaction, which would email an
  // unfinished draft and block the completed one.
  if (out && out.channel === "meet" && out.recap && !out.duplicate) await sendAttendeePdf(out.meeting);
  return Response.json({ ok: true });
}
