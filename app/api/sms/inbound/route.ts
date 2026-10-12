import { createHmac, timingSafeEqual } from "node:crypto";
import { convexCall } from "@/lib/convex/server";
import { auMobile } from "@/lib/phone";
import { isStopMessage } from "@/lib/sms";
import { toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024;
const FRESHNESS_SECONDS = 5 * 60;

const ack = () => Response.json({ ok: true });

export async function POST(request: Request) {
  // Fail closed when the provider secret is not provisioned: every request
  // is an empty 401 and Convex is never touched (D-02).
  const secret = process.env.MOBILE_MESSAGE_WEBHOOK_SECRET ?? "";
  if (!secret) return unauthorised();
  // Bound the raw-body read first: content-length pre-check, then measure
  // the read body. Over 8 KiB answers 413 before any crypto (T-29-33).
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return new Response(null, { status: 413 });
  const raw = await request.text().catch(() => "");
  if (Buffer.byteLength(raw) > MAX_BYTES) return new Response(null, { status: 413 });
  // Freshness: the timestamp must be a numeric unix-seconds integer within
  // 5 minutes of the server clock; missing, non-numeric, stale and
  // future-beyond-5-minutes values are an empty 401 (T-29-31).
  const timestamp = request.headers.get("x-mm-timestamp") ?? "";
  if (!/^\d+$/.test(timestamp)) return unauthorised();
  const moment = Number(timestamp);
  if (!Number.isSafeInteger(moment) || Math.abs(Math.floor(Date.now() / 1000) - moment) > FRESHNESS_SECONDS) {
    return unauthorised();
  }
  // Signature: lowercase hex HMAC-SHA256 of timestamp dot raw body, keyed
  // with the webhook secret and compared in constant time on equal-length
  // buffers, never with string equality (T-29-30, T-29-32).
  const signature = request.headers.get("x-mm-signature") ?? "";
  const expected = createHmac("sha256", secret).update(`${timestamp}.${raw}`).digest("hex");
  const actual = Buffer.from(signature, "utf8");
  const wanted = Buffer.from(expected, "utf8");
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return unauthorised();
  let event: { type?: unknown; sender?: unknown; message?: unknown };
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
  // Sender only: the provider-owned recipient number never identifies the
  // visitor, so a sender that is not an AU mobile is ignored with a 200.
  const phone = typeof event.sender === "string" ? auMobile(event.sender) : null;
  if (!phone) return ack();
  try {
    await convexCall("mutation", "sms:recordStop", { secret: toolSecret(), phone });
  } catch {
    console.error("sms inbound failed", { hop: "convex" });
  }
  return ack();
}
