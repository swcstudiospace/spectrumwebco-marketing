import { timingSafeEqual } from "node:crypto";
import { convexCall } from "@/lib/convex/server";
import { auMobile } from "@/lib/phone";
import { isStopMessage, smsConfig, twilioSignature, yesCode } from "@/lib/sms";
import { toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024;
// Twilio's webhook budget is short. A Convex call past this deadline answers
// 503 so Twilio retries rather than holding the connection open.
const CONVEX_DEADLINE_MS = 8000;
const DEADLINE = Symbol("convex-deadline");

const ack = () => Response.json({ ok: true });

function formParams(raw: string) {
  const params: Record<string, string> = {};
  for (const [key, value] of new URLSearchParams(raw)) params[key] = value;
  return params;
}

export async function POST(request: Request) {
  // Fail closed when Twilio is not provisioned: every request is an empty
  // 401 and Convex is never touched. The auth token is also the webhook key.
  const token = smsConfig()?.authToken ?? process.env.TWILIO_AUTH_TOKEN?.trim() ?? "";
  if (!token) return unauthorised();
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
        seen += value.byteLength;
        if (seen > MAX_BYTES) {
          oversize = true;
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
    }
  } catch {
    return ack();
  }
  if (oversize || seen > MAX_BYTES) return new Response(null, { status: 413 });
  const raw = new TextDecoder("utf-8").decode(Buffer.concat(chunks));
  const params = formParams(raw);
  const signature = request.headers.get("x-twilio-signature") ?? "";
  // Twilio signs the URL it POSTed to, query string included (the standard
  // Twilio pattern). Binding to the request URL keeps a drifted site.url
  // from silently dropping every reply. An attacker still cannot forge a
  // signature without the token, so an attacker-chosen host gains nothing.
  const expected = twilioSignature(request.url, params, token);
  const actual = Buffer.from(signature, "utf8");
  const wanted = Buffer.from(expected, "utf8");
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) {
    // No number or text in the log. A mismatch right after an env change
    // is almost always a webhook-URL misconfiguration, not a forged request.
    console.error("sms inbound signature mismatch", { route: "/api/sms/inbound" });
    return unauthorised();
  }
  const from = params.From ?? "";
  const body = params.Body ?? "";
  const optOut = (params.OptOutType ?? "").toUpperCase();
  const stop = optOut === "STOP" || isStopMessage(body);
  const code = stop ? null : yesCode(body);
  if (!stop && code === null) return ack();
  const phone = auMobile(from);
  if (!phone) return ack();
  // A YES applies once per Twilio MessageSid, so a YES without one is ignored.
  const sid = params.MessageSid ?? "";
  if (!stop && sid === "") return ack();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<typeof DEADLINE>((resolve) => {
    timer = setTimeout(() => resolve(DEADLINE), CONVEX_DEADLINE_MS);
  });
  try {
    // The Convex mutation is idempotent, so a late completion after the
    // deadline is harmless: Twilio's retry replays the same write.
    const outcome = await Promise.race([
      stop || code === null
        ? convexCall("mutation", "sms:recordStop", { secret: toolSecret(), phone })
        : convexCall("mutation", "sms:confirmOptin", { secret: toolSecret(), phone, code, sid }),
      deadline,
    ]);
    if (outcome === DEADLINE) {
      // The log carries no number or text.
      console.error("sms inbound failed", { route: "/api/sms/inbound", reason: "convex-deadline" });
      return new Response(null, { status: 503 });
    }
  } catch {
    // Twilio retries non-2xx. Both mutations are idempotent. The log
    // carries no number or text.
    console.error("sms inbound failed", { hop: "convex" });
    return new Response(null, { status: 503 });
  } finally {
    clearTimeout(timer);
  }
  return ack();
}
