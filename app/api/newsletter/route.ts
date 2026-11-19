import { createLimiter } from "@/lib/auth/core/rate-limit";
import { recordIntake } from "@/lib/convex/server";
import { newsletterPage } from "@/lib/content";
import { emailReady } from "@/lib/email";
import { BodyError, canonicalOrigin, EMAIL, readBody, reply, text } from "@/lib/http";
import { subscribe } from "@/lib/newsletter";
import { dbReady } from "@/lib/supabase/rpc";

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const MAX_TRACKED = 5000;
// One limiter per route. It runs after validation so an invalid address never uses up the quota.
const limited = createLimiter({ windowMs: WINDOW_MS, max: MAX_PER_WINDOW, maxTracked: MAX_TRACKED });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readBody(request);
  } catch (error) {
    return reply({ ok: false, message: newsletterPage.states.failed }, error instanceof BodyError && error.reason === "too_large" ? 413 : 400);
  }
  if (text(body.company, 200)) return reply({ ok: true, message: newsletterPage.states.pending });
  const email = text(body.email, 200).toLowerCase();
  if (!EMAIL.test(email)) return reply({ ok: false, message: newsletterPage.states.failed }, 422);
  if (!dbReady()) return reply({ ok: false, message: newsletterPage.states.failed }, 503);
  if (limited(request, Date.now())) return reply({ ok: false, message: newsletterPage.states.failed }, 429);
  try {
    const source = text(body.source, 40) || "site";
    const status = await subscribe(email, source, canonicalOrigin());
    recordIntake("newsletter", { email, source, status });
    // Anyone can post any address, so a confirmed subscriber must read exactly like a new one: no status in the
    // body, and the message an unconfirmed address would get from the same sender configuration.
    const shown = status === "already" ? (emailReady() ? "pending" : "saved") : status;
    return reply({ ok: true, message: newsletterPage.states[shown] });
  } catch {
    return reply({ ok: false, message: newsletterPage.states.failed }, 500);
  }
}
