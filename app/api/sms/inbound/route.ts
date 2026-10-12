import { convexCall } from "@/lib/convex/server";
import { auMobile } from "@/lib/phone";
import { isStopMessage } from "@/lib/sms";
import { sameKey } from "@/lib/tavus";
import { toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024;

// Read per request, never at import: the env is unset in tests and unset means
// "every request is 401" (sameKey returns false for an empty expected key).
function keyOk(request: Request) {
  const expected = process.env.SMS_INBOUND_SECRET ?? "";
  if (!expected) return false;
  const header = request.headers.get("x-sms-key") ?? "";
  const query = new URL(request.url).searchParams.get("key") ?? "";
  return sameKey(header, expected) || sameKey(query, expected);
}

const ack = () => Response.json({ ok: true });

export async function POST(request: Request) {
  if (!keyOk(request)) return unauthorised();
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return new Response(null, { status: 413 });
  const raw = await request.text().catch(() => "");
  if (Buffer.byteLength(raw) > MAX_BYTES) return new Response(null, { status: 413 });
  let event: { type?: unknown; sender?: unknown; to?: unknown; message?: unknown };
  try {
    event = JSON.parse(raw);
  } catch {
    return ack();
  }
  if (!event || typeof event !== "object" || Array.isArray(event)) return ack();
  const type = typeof event.type === "string" ? event.type : "";
  const message = typeof event.message === "string" ? event.message : "";
  const shouldRecord = type === "unsubscribe" || (type === "inbound" && isStopMessage(message));
  if (!shouldRecord) return ack();
  const sender = typeof event.sender === "string" ? auMobile(event.sender) : null;
  const to = typeof event.to === "string" ? auMobile(event.to) : null;
  const phone = sender ?? to;
  if (!phone) return ack();
  try {
    await convexCall("mutation", "sms:recordStop", { secret: toolSecret(), phone });
  } catch {
    console.error("sms inbound failed", { hop: "convex" });
  }
  return ack();
}
