import { createHmac, timingSafeEqual } from "node:crypto";
import { convexCall } from "@/lib/convex/server";
import { auMobile } from "@/lib/phone";
import { SMS_OPTIN_REF, isStopMessage, isYesMessage } from "@/lib/sms";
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
  // Bound the raw-body read first: content-length pre-check (optimisation),
  // then a streaming bounded read that cancels and answers 413 as soon as
  // the running total exceeds the cap, so a missing or lying header cannot
  // force a multi-megabyte allocation. A null body reads as empty.
  // The HMAC below runs over these exact received bytes (CR-01, WR-01).
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return new Response(null, { status: 413 });
  const chunks: Uint8Array[] = [];
  let seen = 0;
  let oversize = false;
  try {
    const reader = request.body?.getReader();
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          seen += value.length;
          if (seen > MAX_BYTES) {
            oversize = true;
            await reader.cancel().catch(() => {});
            break;
          }
          chunks.push(value);
        }
      }
      if (!oversize) reader.releaseLock();
    }
  } catch {
    return ack();
  }
  if (oversize || seen > MAX_BYTES) return new Response(null, { status: 413 });
  const bytes = Buffer.concat(chunks);
  // Freshness: the timestamp must be a numeric unix-seconds integer within
  // 5 minutes of the server clock; missing, non-numeric, stale and
  // future-beyond-5-minutes values are an empty 401 (T-29-31).
  const timestamp = request.headers.get("x-mm-timestamp") ?? "";
  if (!/^\d+$/.test(timestamp)) return unauthorised();
  const moment = Number(timestamp);
  if (!Number.isSafeInteger(moment) || Math.abs(Math.floor(Date.now() / 1000) - moment) > FRESHNESS_SECONDS) {
    return unauthorised();
  }
  // Signature: lowercase hex HMAC-SHA256 of timestamp dot raw bytes, keyed
  // with the webhook secret and compared in constant time on equal-length
  // buffers, never with string equality (T-29-30, T-29-32). Hex is
  // case-insensitive, so the received signature is lowercased first.
  const signature = (request.headers.get("x-mm-signature") ?? "").toLowerCase();
  const expected = createHmac("sha256", secret)
    .update(Buffer.concat([Buffer.from(`${timestamp}.`, "utf8"), bytes]))
    .digest("hex");
  const actual = Buffer.from(signature, "utf8");
  const wanted = Buffer.from(expected, "utf8");
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return unauthorised();
  let event: { type?: unknown; sender?: unknown; message?: unknown; original_custom_ref?: unknown };
  try {
    event = JSON.parse(new TextDecoder("utf-8").decode(bytes));
  } catch {
    return ack();
  }
  if (!event || typeof event !== "object" || Array.isArray(event)) return ack();
  const type = typeof event.type === "string" ? event.type : "";
  const message = typeof event.message === "string" ? event.message : "";
  const ref = typeof event.original_custom_ref === "string" ? event.original_custom_ref : "";
  // STOP first: an unsubscribe, or an inbound STOP word, records the
  // opt-out. Otherwise an inbound YES bound to our confirmation text
  // confirms; anything else is acknowledged and ignored.
  const stop = type === "unsubscribe" || (type === "inbound" && isStopMessage(message));
  const yes = !stop && type === "inbound" && isYesMessage(message) && ref === SMS_OPTIN_REF;
  if (!stop && !yes) return ack();
  // Sender only: the provider-owned recipient number never identifies the
  // visitor, so a sender that is not an AU mobile is ignored with a 200.
  const phone = typeof event.sender === "string" ? auMobile(event.sender) : null;
  if (!phone) return ack();
  try {
    await convexCall("mutation", stop ? "sms:recordStop" : "sms:confirmOptin", { secret: toolSecret(), phone });
  } catch {
    // The provider retries non-2xx up to 10 times re-signed: a lost YES or
    // STOP is redelivered, and both mutations are idempotent. The log
    // carries no number or text.
    console.error("sms inbound failed", { hop: "convex" });
    return new Response(null, { status: 503 });
  }
  return ack();
}
