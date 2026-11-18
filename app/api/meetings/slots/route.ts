import { createLimiter } from "@/lib/auth/core/rate-limit";
import { booking } from "@/lib/content";
import { bookingStatus, openSlots } from "@/lib/meetings";
import { ZONE } from "@/lib/slots";

export const dynamic = "force-dynamic";

// The booking flow reads inventory once per open and on retry, so 30 a minute is far above a visitor's use while
// stopping one client from turning the public route into a Convex read loop.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const MAX_TRACKED = 5000;
// One limiter per route.
const limited = createLimiter({ windowMs: WINDOW_MS, max: MAX_PER_WINDOW, maxTracked: MAX_TRACKED });

export async function GET(request: Request) {
  if (limited(request, Date.now())) {
    return Response.json({ ok: false, message: booking.states.failed }, { status: 429, headers: { "Cache-Control": "no-store" } });
  }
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
