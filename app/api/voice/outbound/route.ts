import { convexCall } from "@/lib/convex/server";
import { placeOutboundCall } from "@/lib/outbound-call";
import { smsConfig } from "@/lib/sms";
import { authorised, toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Claim =
  | { ok: true; phone: string; name: string; topic: string }
  | { ok: false; reason: string };

function refused(reason: string) {
  const status = reason === "config" ? 503 : reason === "quiet" || reason === "open" ? 409 : 422;
  return Response.json({ ok: false, reason }, { status });
}

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return refused("missing");
  }
  if (!body || typeof body !== "object" || !("consent" in body) || body.consent !== true) return refused("consent");
  const meetingId = "meetingId" in body && typeof body.meetingId === "string" ? body.meetingId : "";
  if (!meetingId) return refused("missing");

  let claimed: Claim;
  try {
    claimed = await convexCall<Claim>("mutation", "voice:claimOutbound", { secret: toolSecret(), meetingId });
  } catch {
    console.error("outbound call failed", { hop: "claim" });
    return refused("config");
  }
  if (!claimed.ok) return refused(claimed.reason);

  const config = smsConfig();
  if (!config) {
    await convexCall("mutation", "voice:finishOutbound", { secret: toolSecret(), meetingId, status: "failed" }).catch(() => undefined);
    console.error("outbound call failed", { hop: "config" });
    return refused("config");
  }

  const placed = await placeOutboundCall(claimed.phone, meetingId, config);
  if (!placed.ok) {
    // A timeout or a 5xx can still mean Twilio created the call. Keep the claim open so a retry cannot ring the same number again; the lease expires on its own.
    if (placed.status === 0 || placed.status >= 500) {
      console.error("outbound call outcome unknown", { hop: "dial", status: placed.status });
      return Response.json({ ok: false, reason: "dial_unknown" }, { status: 502 });
    }
    await convexCall("mutation", "voice:finishOutbound", { secret: toolSecret(), meetingId, status: "failed" }).catch(() => undefined);
    console.error("outbound call failed", { hop: "dial", status: placed.status });
    return Response.json({ ok: false, reason: "dial" }, { status: 502 });
  }
  await convexCall("mutation", "voice:markDialed", { secret: toolSecret(), meetingId, callSid: placed.id }).catch(() => undefined);
  return Response.json({ ok: true, id: placed.id });
}
