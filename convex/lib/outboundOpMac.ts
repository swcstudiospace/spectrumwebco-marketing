// Per-operation MAC for outbound-call state mutations. The Next routes sign each Convex call under OUTBOUND_OP_KEY,
// which is distinct from SITE_SERVER_SECRET, so a leaked bearer alone cannot settle, bind, bridge or finish an
// attempt. The MAC covers the operation name, the meeting, and every identifier the mutation acts on, plus a
// timestamp. Verification fails closed when the key is missing.

export const OP_KEY_ENV = "OUTBOUND_OP_KEY";
export const OP_WINDOW_MS = 5 * 60 * 1000;

export type OutboundOpFields = {
  op: string;
  meetingId: string;
  claimId?: string;
  callSid?: string;
  xaiCallId?: string;
  status?: string;
};

function canonical(fields: OutboundOpFields, ts: number): string {
  return JSON.stringify([
    fields.op,
    fields.meetingId,
    fields.claimId ?? "",
    fields.callSid ?? "",
    fields.xaiCallId ?? "",
    fields.status ?? "",
    ts,
  ]);
}

async function hmacKey(): Promise<CryptoKey> {
  const secret = process.env[OP_KEY_ENV] ?? "";
  if (!secret) throw new Error("unauthorized");
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}

export async function signOutboundOp(fields: OutboundOpFields, now = Date.now()): Promise<{ opMac: string; opTs: number }> {
  const mac = await crypto.subtle.sign("HMAC", await hmacKey(), new TextEncoder().encode(canonical(fields, now)));
  const opMac = Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
  return { opMac, opTs: now };
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Returns true only when the MAC matches the fields and the timestamp is inside the window. Missing key throws.
export async function verifyOutboundOp(
  fields: OutboundOpFields,
  opMac: string,
  opTs: number,
  now = Date.now(),
): Promise<boolean> {
  if (!Number.isFinite(opTs) || Math.abs(now - opTs) > OP_WINDOW_MS) return false;
  const expected = await signOutboundOp(fields, opTs);
  return constantTimeEqual(expected.opMac, opMac);
}
