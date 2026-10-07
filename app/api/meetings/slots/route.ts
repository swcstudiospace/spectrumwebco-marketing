import { bookingStatus, openSlots } from "@/lib/meetings";
import { ZONE } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET() {
  const [status, slots] = await Promise.all([bookingStatus(), openSlots()]);
  return Response.json(
    { slots: slots.map((s) => s.toISOString()), now: status.now, live: status.calendar, zone: ZONE },
    { headers: { "Cache-Control": "no-store" } },
  );
}
