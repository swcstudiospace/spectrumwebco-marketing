import { readBoundedBytes } from "@/lib/auth/core/body";
import { convexCall } from "@/lib/convex/server";
import { signOutboundOp } from "@/convex/lib/outboundOpMac";
import { placeOutboundCall } from "@/lib/outbound-call";
import { smsConfig } from "@/lib/sms";
import { authorised, toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Claim =
  | { ok: true; claimId: string; phone: string; name: string; topic: string }
  | { ok: false; reason: string };

function refused(reason: string, pending = false) {
  const status = reason === "config" || reason === "claim_unknown" ? 503 : reason === "quiet" || reason === "open" ? 409 : 422;
  return Response.json({ ok: false, reason, ...(pending ? { persistence: "pending" } : {}) }, { status });
}

// Twilio documents these as rejected or unprocessed requests (429 is not processed), so the claim may be released.
// Everything else, including 405, 408, 425, redirects, 5xx and nominal success without a usable SID, stays pending.
// 402 means the account cannot dial at all (billing/usage cap): a do-not-retry refusal that must release the claim.
const DEFINITE_REFUSAL = new Set([400, 401, 402, 403, 404, 422, 429]);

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
    const signed = await signOutboundOp({ op: "claim", meetingId });
    claimed = await convexCall<Claim>("mutation", "voice:claimOutbound", { secret: toolSecret(), meetingId, opMac: signed.opMac, opTs: signed.opTs, opNonce: signed.opNonce });
  } catch {
    console.error("outbound call failed", { hop: "claim" });
    return refused("claim_unknown");
  }
  if (!claimed || typeof claimed !== "object" || typeof claimed.ok !== "boolean") return refused("claim_unknown");
  if (!claimed.ok) return refused(typeof claimed.reason === "string" ? claimed.reason : "config");
  if (typeof claimed.claimId !== "string" || !claimed.claimId.trim() || typeof claimed.phone !== "string" || !claimed.phone.trim()) return refused("claim_unknown");
  const claimId = claimed.claimId;

  const settle = async (outcome: { status: "accepted"; callSid: string } | { status: "definitely_failed" }) => {
    try {
      const fields = { op: "settle", meetingId, claimId, status: outcome.status, callSid: outcome.status === "accepted" ? outcome.callSid : undefined };
      const signed = await signOutboundOp(fields);
      const result = await convexCall<unknown>("mutation", "voice:settleOutboundClaim", {
        secret: toolSecret(), meetingId, claimId, outcome, opMac: signed.opMac, opTs: signed.opTs, opNonce: signed.opNonce,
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
    // Only a documented refusal may release the intent. Timeout, redirects, 5xx and
    // nominal success without a usable id keep it pending.
    if (!DEFINITE_REFUSAL.has(placed.status)) {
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
