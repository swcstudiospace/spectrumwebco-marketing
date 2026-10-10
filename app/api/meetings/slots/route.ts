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
  } catch {
    return Response.json(
      { ok: false, message: booking.states.failed },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
