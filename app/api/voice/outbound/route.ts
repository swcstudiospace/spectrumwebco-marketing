import { readBoundedBytes } from "@/lib/auth/core/body";
import { convexCall } from "@/lib/convex/server";
import { placeOutboundCall } from "@/lib/outbound-call";
import { smsConfig } from "@/lib/sms";
import { authorised, toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Claim =
  | { ok: true; claimId: string; phone: string; name: string; topic: string }
  | { ok: false; reason: string };

function refused(reason: string, pending = false) {
  const status = reason === "config" ? 503 : reason === "quiet" || reason === "open" ? 409 : 422;
  return Response.json({ ok: false, reason, ...(pending ? { persistence: "pending" } : {}) }, { status });
}

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  let body: unknown;
  try {
    const bounded = await readBoundedBytes(request, 8 * 1024);
    if (!bounded.ok) return Response.json({ ok: false, reason: bounded.reason }, { status: 413 });
    body = await new Response(bounded.bytes).json();
  } catch {
    return refused("missing");
  }
  if (!body || typeof body !== "object" || Array.isArray(body) || !("consent" in body) || body.consent !== true) return refused("consent");
  const meetingId = "meetingId" in body && typeof body.meetingId === "string" ? body.meetingId : "";
  if (!meetingId) return refused("missing");

  let claimed: Claim;
  try {
    claimed = await convexCall<Claim>("mutation", "voice:claimOutbound", { secret: toolSecret(), meetingId });
  } catch {
    console.error("outbound call failed", { hop: "claim" });
    return refused("config");
  }
  if (!claimed || typeof claimed !== "object" || typeof claimed.ok !== "boolean") return refused("config");
  if (!claimed.ok) return refused(typeof claimed.reason === "string" ? claimed.reason : "config");
  if (typeof claimed.claimId !== "string" || !claimed.claimId.trim() || typeof claimed.phone !== "string" || !claimed.phone.trim()) return refused("config");
  const claimId = claimed.claimId;

  const settle = async (outcome: { status: "accepted"; callSid: string } | { status: "definitely_failed" }) => {
    try {
      const result = await convexCall<unknown>("mutation", "voice:settleOutboundClaim", {
        secret: toolSecret(), meetingId, claimId, outcome,
      });
      return !!result && typeof result === "object" && "ok" in result && result.ok === true;
    } catch {
      return false;
    }
  };

  const config = smsConfig();
  if (!config) {
    const settled = await settle({ status: "definitely_failed" });
    console.error("outbound call failed", { hop: "config" });
    return refused("config", !settled);
  }

  const placed = await placeOutboundCall(claimed.phone, meetingId, config, undefined, undefined, claimId);
  if (!placed.ok) {
    // Only an explicit provider refusal may release the intent. Timeout, 5xx,
    // redirects or nominal success without a usable id do not prove nonplacement.
    if (placed.status < 400 || placed.status >= 500) {
      console.error("outbound call outcome unknown", { hop: "dial", status: placed.status });
      return Response.json({ ok: false, reason: "dial_unknown" }, { status: 502 });
    }
    const settled = await settle({ status: "definitely_failed" });
    console.error("outbound call failed", { hop: "dial", status: placed.status });
    return Response.json({ ok: false, reason: "dial", ...(!settled ? { persistence: "pending" } : {}) }, { status: 502 });
  }
  const settled = await settle({ status: "accepted", callSid: placed.id });
  return Response.json({ ok: true, id: placed.id, ...(!settled ? { persistence: "pending" } : {}) }, { status: settled ? 200 : 202 });
}
