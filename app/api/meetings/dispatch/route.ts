import { timingSafeEqual } from "node:crypto";
import { convexCall } from "@/lib/convex/server";
import { serverSecret } from "@/lib/meetings";
import { webhookKey } from "@/lib/tavus";

export const dynamic = "force-dynamic";

function authorised(request: Request) {
  const key = request.headers.get("x-site-key") ?? new URL(request.url).searchParams.get("key") ?? "";
  const expected = webhookKey();
  return key.length === expected.length && timingSafeEqual(Buffer.from(key), Buffer.from(expected));
}

export async function POST(request: Request) {
  if (!authorised(request)) return new Response(null, { status: 401 });
  try {
    const out = await convexCall<{ summoned: number; provisioned: number }>("action", "meetings:sweepNow", { secret: serverSecret() });
    return Response.json({ ok: true, ...out });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
