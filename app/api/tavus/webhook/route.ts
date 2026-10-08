import { convexCall } from "@/lib/convex/server";
import { sendRecap, serverSecret, type Meeting } from "@/lib/meetings";
import { readTavusEvent } from "@/lib/recap";
import { legacyTavusKey, sameKey, siteKey } from "@/lib/tavus";

export const dynamic = "force-dynamic";

function authorised(request: Request) {
  const key = new URL(request.url).searchParams.get("key") ?? "";
  return sameKey(key, siteKey("tavus")) || sameKey(key, legacyTavusKey());
}

export async function POST(request: Request) {
  if (!authorised(request)) return new Response(null, { status: 401 });
  const event = readTavusEvent(await request.json().catch(() => ({})));
  if (!event) return Response.json({ ok: true });

  let out: { duplicate: boolean; recap: boolean; meeting: Meeting } | null;
  try {
    out = await convexCall("mutation", "meetings:tavusEvent", { secret: serverSecret(), ...event });
  } catch (err) {
    console.error("tavus webhook failed", { hop: "convex", error: err instanceof Error ? err.message : String(err) });
    return Response.json({ ok: false }, { status: 500 });
  }

  if (out?.recap && !out.duplicate && !(await sendRecap(out.meeting))) {
    console.error("tavus webhook failed", { hop: "mail", id: out.meeting._id });
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
