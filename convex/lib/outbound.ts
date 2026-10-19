// Shared by the Convex claim and the Next dial route. No I/O: the caller
// supplies the consent row and whether a call is already open.

export const OUTBOUND_STALE_MS = 15 * 60 * 1000;
export const OUTBOUND_LIVE_MS = 2 * 60 * 60 * 1000;

export type OutboundBlock = "phone" | "consent" | "stopped" | "unconfirmed" | "quiet" | "open";

export function outboundBlock(input: {
  phone: string | null;
  smsOptIn: boolean;
  stopped: boolean;
  confirmed: boolean;
  quiet: boolean;
  open: boolean;
}): OutboundBlock | null {
  if (!input.phone) return "phone";
  if (!input.smsOptIn) return "consent";
  if (input.stopped) return "stopped";
  if (!input.confirmed) return "unconfirmed";
  if (input.quiet) return "quiet";
  if (input.open) return "open";
  return null;
}

export function outboundStillOpen(status: string, updatedAt: number, now: number) {
  if (status === "ended" || status === "failed") return false;
  const age = now - updatedAt;
  if (status === "live") return age < OUTBOUND_LIVE_MS;
  return age < OUTBOUND_STALE_MS;
}
