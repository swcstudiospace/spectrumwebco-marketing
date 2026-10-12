import { booking } from "@/lib/content";
import { bookingStatus, openSlots } from "@/lib/meetings";
import { ZONE } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [status, slots] = await Promise.all([bookingStatus(), openSlots()]);
    return Response.json(
      { slots: slots.map((s) => s.toISOString()), now: status.now, live: status.tavus, zone: ZONE },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    // Generic 503 for the visitor, but the cause stays in the server logs:
    // reason string only, never visitor data or secrets.
    console.error("meetings slots failed", err instanceof Error ? err.message : err);
    return Response.json(
      { ok: false, message: booking.states.failed },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
