import { timingSafeEqual } from "node:crypto";
import { readBoundedText } from "@/lib/auth/core/body";
import { convexCall } from "@/lib/convex/server";
import { outboundTwiml, twimlUrl } from "@/lib/outbound-call";
import { smsConfig, twilioSignature } from "@/lib/sms";
import { toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const hangup = () =>
  new Response('<?xml version="1.0" encoding="UTF-8"?><Response><Hangup/></Response>', {
    headers: { "content-type": "text/xml" },
  });

function formParams(raw: string) {
  const params: Record<string, string> = {};
  for (const [key, value] of new URLSearchParams(raw)) params[key] = value;
  return params;
}

export async function POST(request: Request) {
  const config = smsConfig();
  if (!config) return unauthorised();
  const url = new URL(request.url);
  const meetingId = url.searchParams.get("meeting") ?? "";
  if (!meetingId) return hangup();
  const bounded = await readBoundedText(request, 32 * 1024);
  if (!bounded.ok) return Response.json({ ok: false, reason: bounded.reason }, { status: 413 });
  const raw = bounded.text;
  const params = formParams(raw);
  const signature = request.headers.get("x-twilio-signature") ?? "";
  const expected = twilioSignature(twimlUrl(meetingId), params, config.authToken);
  const actual = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return unauthorised();
  try {
    await convexCall("mutation", "voice:markBridging", { secret: toolSecret(), meetingId });
  } catch {
    // The bridge still answers. A missed status write must not drop the call.
  }
  return new Response(outboundTwiml(`+${config.sender}`, meetingId), { headers: { "content-type": "text/xml" } });
}
