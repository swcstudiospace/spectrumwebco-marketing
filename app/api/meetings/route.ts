import { cardPath, emailCardPath } from "@/convex/lib/draft";
import { AGENT } from "@/convex/lib/site";
import { TAVUS_REQUEST_MS } from "@/convex/lib/tavus";
import { booking, contact, site } from "@/lib/content";
import { convexCall, convexErrorName, ConvexTimeout, ConvexUnavailable } from "@/lib/convex/server";
import { BodyError, EMAIL, PHONE, canonicalOrigin, readBody, reply, text } from "@/lib/http";
import { icsInvite } from "@/lib/ics";
import { mailMeeting } from "@/lib/mailers";
import { must } from "@/lib/must";
import { bookingStatus, clientHash, openSlots, serverSecret } from "@/lib/meetings";
import { SLOT_MINUTES, ZONE, validZone, whenLabel } from "@/lib/slots";

export const dynamic = "force-dynamic";

// A Start-now retry on an uncertain room can wait on a Tavus lookup and then
// a Tavus create, each bounded by TAVUS_REQUEST_MS, plus Convex overhead.
// Cutting it shorter returns 500 while Convex still opens the room and
// skips the confirmation email.
const BOOK_DEADLINE_MS = 2 * TAVUS_REQUEST_MS + 10_000;
// Keep the function alive past the booking deadline and the mail send.
export const maxDuration = 90;

type Booked =
  | { ok: false; reason: "slot_taken" | "rate_limited" | "busy" }
  | { ok: true; id: string; status: string; cardToken?: string; emailKey?: string; cardUrl?: string; existing?: boolean; error: string };

const notice = {
  rate_limited: "You’ve booked a few calls already today. Reply to your confirmation email or send us a message and we’ll find a time.",
  busy: `${AGENT} is on other calls right now. Pick a time and she’ll join you then.`,
  unavailable: "Starting a call right now isn’t available at the moment. Pick a time instead.",
};

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readBody(request);
  } catch (error) {
    return reply({ ok: false, message: booking.states.failed }, error instanceof BodyError ? error.status : 400);
  }
  if (text(body.website, 200)) return reply({ ok: true, message: booking.states.pending });

  const name = text(body.name, 120);
  const email = text(body.email, 200).toLowerCase();
  const company = text(body.company, 120);
  const phone = text(body.phone, 40);
  const notes = text(body.notes, 2000);
  const need = must(contact.needs.find((n) => n.value === text(body.topic, 40)) ?? contact.needs[contact.needs.length - 1], "contact need");
  const mode = text(body.mode, 20) === "now" ? "now" : "scheduled";
  const zone = validZone(text(body.timezone, 60)) ? text(body.timezone, 60) : ZONE;
  const consent = ["yes", "true", "on"].includes(text(body.consent, 10));
  const smsOptIn = body.smsOptIn === true || ["yes", "true", "on"].includes(text(body.smsOptIn, 10));

  // EC-04/REG-04: missing or malformed email/consent (and a malformed
  // phone, when one is supplied) is rejected before any Convex call.
  // Missing phone is valid: the form labels it "Phone (optional)".
  if (name.length < 2 || !EMAIL.test(email) || (phone && !PHONE.test(phone)) || !consent) {
    console.error("meetings validation failed", { hop: "meetings-validate", error: "ValidationError" });
    return reply({ ok: false, message: booking.states.failed }, 422);
  }

  const status = await bookingStatus();
  if (!status.db) {
    console.error("meetings booking status unavailable", { hop: "convex", error: "ConvexUnavailable" });
    return reply({ ok: false, message: booking.states.failed }, 503);
  }
  if (mode === "now" && !status.now) return reply({ ok: false, reason: "unavailable", message: notice.unavailable }, 503);

  let start = new Date();
  if (mode === "scheduled") {
    start = new Date(text(body.starts_at, 40));
    let open: Date[];
    try {
      open = await openSlots();
    } catch (err) {
      console.error("meetings slots failed", { hop: "convex", error: convexErrorName(err) });
      return reply({ ok: false, message: booking.states.failed }, 503);
    }
    if (Number.isNaN(start.getTime()) || !open.some((s) => s.getTime() === start.getTime())) {
      return reply({ ok: false, message: booking.states.taken }, 409);
    }
  }
  const end = new Date(start.getTime() + SLOT_MINUTES * 60000);
  const base = canonicalOrigin();
  const ipHash = clientHash(request);

  let result: Booked;
  try {
    result = await convexCall<Booked>("action", "meetings:book", {
      secret: serverSecret(),
      name,
      email,
      ...(phone ? { phone } : {}),
      ...(company ? { company } : {}),
      topic: need.label,
      ...(notes ? { notes } : {}),
      mode,
      startsAt: start.getTime(),
      endsAt: end.getTime(),
      timezone: zone,
      siteUrl: base,
      ...(ipHash ? { ipHash } : {}),
      // D-03: this request's checkbox as an explicit boolean, so the
      // repeat-booking latest-wins rule sees false too.
      smsOptIn,
    }, { timeoutMs: BOOK_DEADLINE_MS });
  } catch (err) {
    // EC-19/20: the strict convexCall path maps ConvexUnavailable and
    // ConvexTimeout (never retried) to an explicit 503. The log carries
    // the error name only; instanceof is authoritative because the
    // ConvexUnavailable class does not set Error.name.
    const unavailable = err instanceof ConvexUnavailable;
    const timedOut = err instanceof ConvexTimeout;
    console.error("meeting book failed", {
      hop: "convex",
      error: convexErrorName(err),
    });
    return reply({ ok: false, message: booking.states.failed }, unavailable || timedOut ? 503 : 500);
  }
  if (!result.ok) {
    if (result.reason === "rate_limited") return reply({ ok: false, reason: result.reason, message: notice.rate_limited }, 429);
    if (result.reason === "busy") return reply({ ok: false, reason: result.reason, message: notice.busy }, 503);
    return reply({ ok: false, reason: result.reason, message: booking.states.taken }, 409);
  }

  // D-03: book never returns a roomUrl (the room opens at slot start or on
  // join), so the dead contract is gone from the type, the mails and the reply.
  const when = whenLabel(start, zone);
  const cardUrl = result.cardToken && /^[a-f0-9]{32}$/.test(result.cardToken) ? `${base}${cardPath(result.cardToken)}` : undefined;
  // The visitor's invitation mail alone carries the key, inside the URL
  // fragment. The ICS, the reply and the owner mail keep the plain cardUrl.
  const visitorUrl = cardUrl && result.cardToken ? `${base}${emailCardPath(result.cardToken, result.emailKey)}` : undefined;
  if (result.error) console.error("meeting needs attention", { hop: "convex", id: result.id, state: result.status, error: result.error });

  const mailed = await mailMeeting(
    {
      name,
      email,
      when,
      timezone: zone,
      mode,
      topic: need.label,
      cardUrl: visitorUrl,
      ics: {
        filename: "intro-call.ics",
        content: icsInvite({
          uid: result.id,
          start,
          end,
          summary: `Intro call with ${site.brand}`,
          description: `Topic: ${need.label}. Hosted by ${AGENT} in the embedded video room on this site.${cardUrl ? ` Join and follow the draft notes (not a quote): ${cardUrl}` : ""}`,
          ...(cardUrl ? { url: cardUrl } : {}),
          organizer: site.email,
        }),
      },
    },
    {
      name,
      email,
      phone: phone || undefined,
      company: company || undefined,
      topic: need.label,
      notes: notes || undefined,
      when: whenLabel(start, ZONE),
      mode,
      issue: result.error ? result.error : undefined,
    },
  );
  // EC-23/REG-22: a failed mail leg never claims "email sent". The
  // booking persists and the reply carries the emailed flag for the
  // visitor leg; the log carries hop + error name only, no PII.
  const emailed = Boolean(mailed[1]);
  if (mailed.some((sent) => !sent)) {
    console.error("meeting mail failed", { hop: "mail", error: "MailSendFailed" });
  }

  // Double opt-in (OPTIN-02): after the mail, and only when this request's
  // box was ticked, ask for one link-free confirmation through the
  // meeting's stored phone. Best-effort: the mutation reads the row, so
  // only the meeting id crosses the boundary; the log carries no number
  // and the response never changes, for fresh and repeat bookings alike.
  if (smsOptIn) {
    try {
      await convexCall<{ action: string }>("mutation", "sms:requestOptin", {
        secret: serverSecret(),
        meetingId: result.id,
      });
    } catch (err) {
      console.error("sms optin request failed", {
        hop: "sms-optin",
        id: result.id,
        error: convexErrorName(err),
      });
    }
  }

  // Repeat bookings (FIX-07) answer exactly like the honeypot path, so the
  // reply never carries the card link. An email-only Start-now probe can still
  // tell an active call from none against a fresh reply or a 409/429/503 (AR-36-02).
  if (result.existing) return reply({ ok: true, message: booking.states.pending });
  return reply({
    ok: true,
    status: result.status,
    cardUrl,
    when,
    emailed,
    message: cardUrl ? (mode === "now" ? booking.states.joinNow : booking.confirm.title) : booking.states.pending,
  });
}
