import { timingSafeEqual } from "node:crypto";
import { readBoundedText } from "@/lib/auth/core/body";
import { convexCall } from "@/lib/convex/server";
import { outboundTwiml, twimlUrl } from "@/lib/outbound-call";
import { smsConfig, twilioSignature } from "@/lib/sms";
import { toolSecret, unauthorised } from "@/lib/tavus-tool-body";
import { signOutboundOp } from "@/convex/lib/outboundOpMac";
import { must } from "@/lib/must";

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
  const claims = url.searchParams.getAll("claim");
  if (claims.length > 1 || (claims.length === 1 && !must(claims[0], "claim").trim())) return unauthorised();
  const claimId = claims[0];
  const bounded = await readBoundedText(request, 32 * 1024);
  if (!bounded.ok) return Response.json({ ok: false, reason: bounded.reason }, { status: 413 });
  const raw = bounded.text;
  const params = formParams(raw);
  const signature = request.headers.get("x-twilio-signature") ?? "";
  const expected = twilioSignature(twimlUrl(meetingId, undefined, claimId), params, config.authToken);
  const actual = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return unauthorised();
  try {
    const signed = await signOutboundOp({ op: "bridge", meetingId, claimId, callSid: params.CallSid });
    const result = await convexCall<unknown>("mutation", "voice:markBridging", {
      secret: toolSecret(),
      meetingId,
      ...(claimId === undefined ? {} : { claimId }),
      ...(params.CallSid === undefined ? {} : { callSid: params.CallSid }),
      opMac: signed.opMac,
      opTs: signed.opTs,
      opNonce: signed.opNonce,
    });
    if (!result || typeof result !== "object" || !("ok" in result) || result.ok !== true ||
        !("bridge" in result) || result.bridge !== true ||
        !("claimId" in result) || typeof result.claimId !== "string" || !result.claimId.trim() ||
        (claimId !== undefined && result.claimId !== claimId)) return hangup();
    return new Response(outboundTwiml(`+${config.sender}`, meetingId, result.claimId), { headers: { "content-type": "text/xml" } });
  } catch {
    return hangup();
  }
}
