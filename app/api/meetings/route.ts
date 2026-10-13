import { cardPath } from "@/convex/lib/draft";
import { AGENT } from "@/convex/lib/site";
import { booking, contact, site } from "@/lib/content";
import { convexCall, ConvexUnavailable } from "@/lib/convex/server";
import { EMAIL, PHONE, origin, readBody, reply, text } from "@/lib/http";
import { icsInvite } from "@/lib/ics";
import { mailMeeting } from "@/lib/mailers";
import { bookingStatus, clientHash, openSlots, serverSecret } from "@/lib/meetings";
import { auMobile } from "@/lib/phone";
import {
  expandOptOutToken,
  sendSms,
  smsConfig,
  smsFitsBudget,
  smsIdempotencyKey,
  smsInviteText,
  smsQuietHours,
} from "@/lib/sms";
import { SLOT_MINUTES, ZONE, validZone, whenLabel } from "@/lib/slots";

export const dynamic = "force-dynamic";

type Booked =
  | { ok: false; reason: "slot_taken" | "rate_limited" | "busy" }
  | { ok: true; id: string; status: string; cardToken?: string; cardUrl?: string; error: string };

const notice = {
  rate_limited: "You’ve booked a few calls already today. Reply to your confirmation email or send us a message and we’ll find a time.",
  busy: `${AGENT} is on other calls right now. Pick a time and she’ll join you then.`,
  unavailable: "Starting a call right now isn’t available at the moment. Pick a time instead.",
};

type Consent = { phone: string; consentedAt: number; kinds: string[]; stopped: boolean } | null;

// Fresh express consent from the booking checkbox: an explicitly checked
// opt-in for a valid AU mobile saves the "invite" and "plan" kinds
// (re-enabling a saved STOP is deliberate — the visitor has just consented
// again). The plan kind authorises only the post-call build-plan PDF link
// text (never attachments, never marketing); the booking checkbox hint names
// both texts (the meeting link, and the Build Plan link after the call).
// An unchecked booking never writes anything here, so a saved STOP always
// survives a re-booking. Best-effort: never throws and never blocks the
// booking; the log line carries no number.
async function recordSmsInviteConsent(phone: string | undefined, optedIn: boolean) {
  if (!optedIn) return;
  try {
    const to = auMobile(phone ?? "");
    if (!to) return;
    await convexCall<{ ok: boolean }>("mutation", "sms:recordConsent", {
      secret: serverSecret(),
      phone: to,
      kinds: ["invite", "plan"],
    });
  } catch (err) {
    console.error("sms invite consent failed", { reason: err instanceof Error ? err.message : String(err) });
  }
}

// Best-effort booking invite after the email lands: this booking's express
// opt-in (the checkbox on THIS request) plus the stored invite consent for the
// AU mobile earns the /meeting/ card link by text at confirmation. The
// checkbox gates every send, so a later unchecked booking is never texted even
// though consent is still on file. Never throws and never blocks the email
// path; every log line carries the name only, never the number.
async function sendSmsInvite(
  meetingId: string,
  name: string,
  phone: string | undefined,
  cardUrl: string | undefined,
  optedIn: boolean,
) {
  try {
    if (!optedIn) return;
    if (!cardUrl) return;
    const to = auMobile(phone ?? "");
    if (!to) return;
    const secret = serverSecret();
    const consent = await convexCall<Consent>("query", "sms:consentFor", { secret, phone: to });
    if (!consent || consent.stopped || !consent.kinds.includes("invite")) return;
    if (smsQuietHours()) return;
    // D-01 (amended): the literal {optout} token rides in the provider
    // request body and the platform expands it; the budget runs on the
    // 20-character expanded form.
    const text = smsInviteText(cardUrl);
    if (!smsFitsBudget(expandOptOutToken(text), 1)) return;
    const config = smsConfig();
    if (!config) return;
    // Claim first: insert-if-absent with sentAt unset, so a duplicate booking
    // can never double-send even when two sends race. sentAt is set only on
    // provider success; a failed send releases the claim so a retry works.
    const claimed = await convexCall<{ ok: boolean; duplicate: boolean }>("mutation", "sms:recordInviteSms", {
      secret,
      meetingId,
      phone: to,
    });
    if (!claimed.ok || claimed.duplicate) return;
    const result = await sendSms(to, text, config, smsIdempotencyKey("invite", meetingId));
    if (result.ok) {
      await convexCall<{ ok: boolean }>("mutation", "sms:confirmInviteSms", { secret, meetingId }).catch((err) =>
        console.error("sms invite confirm failed", {
          name,
          reason: err instanceof Error ? err.message : String(err),
        }),
      );
      console.log("sms invite sent", { name });
    } else {
      await convexCall<{ ok: boolean }>("mutation", "sms:releaseInviteSms", { secret, meetingId }).catch((err) =>
        console.error("sms invite release failed", {
          name,
          reason: err instanceof Error ? err.message : String(err),
        }),
      );
      console.error("sms invite failed", { name, reason: result.reason });
    }
  } catch (err) {
    console.error("sms invite failed", { name, reason: err instanceof Error ? err.message : String(err) });
  }
}



export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readBody(request);
  } catch {
    return reply({ ok: false, message: booking.states.failed }, 400);
  }
  if (text(body.website, 200)) return reply({ ok: true, message: booking.states.pending });

  const name = text(body.name, 120);
  const email = text(body.email, 200).toLowerCase();
  const company = text(body.company, 120);
  const phone = text(body.phone, 40);
  const notes = text(body.notes, 2000);
  const need = contact.needs.find((n) => n.value === text(body.topic, 40)) ?? contact.needs[contact.needs.length - 1];
  const mode = text(body.mode, 20) === "now" ? "now" : "scheduled";
  const zone = validZone(text(body.timezone, 60)) ? text(body.timezone, 60) : ZONE;
  const consent = ["yes", "true", "on"].includes(text(body.consent, 10));
  const smsOptIn = body.smsOptIn === true || ["yes", "true", "on"].includes(text(body.smsOptIn, 10));

  if (name.length < 2 || !EMAIL.test(email) || (phone && !PHONE.test(phone)) || !consent) {
    return reply({ ok: false, message: booking.states.failed }, 422);
  }

  const status = await bookingStatus();
  if (!status.db) return reply({ ok: false, message: booking.states.failed }, 503);
  if (mode === "now" && !status.now) return reply({ ok: false, reason: "unavailable", message: notice.unavailable }, 503);

  let start = new Date();
  if (mode === "scheduled") {
    start = new Date(text(body.starts_at, 40));
    let open: Date[];
    try {
      open = await openSlots();
    } catch (err) {
      console.error("meetings slots failed", { reason: err instanceof Error ? err.message : String(err) });
      return reply({ ok: false, message: booking.states.failed }, 503);
    }
    if (Number.isNaN(start.getTime()) || !open.some((s) => s.getTime() === start.getTime())) {
      return reply({ ok: false, message: booking.states.taken }, 409);
    }
  }
  const end = new Date(start.getTime() + SLOT_MINUTES * 60000);
  const base = origin(request);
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
    });
  } catch (err) {
    console.error("meeting book failed", {
      hop: "convex",
      unavailable: err instanceof ConvexUnavailable,
      error: err instanceof Error ? err.message : String(err),
    });
    return reply({ ok: false, message: booking.states.failed }, 500);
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
  if (result.error) console.error("meeting needs attention", { hop: "convex", id: result.id, state: result.status, error: result.error });

  const mailed = await mailMeeting(
    {
      name,
      email,
      when,
      timezone: zone,
      mode,
      topic: need.label,
      cardUrl,
      ics: {
        filename: "intro-call.ics",
        content: icsInvite({
          uid: result.id,
          start,
          end,
          summary: `Intro call with ${site.brand}`,
          description: `Topic: ${need.label}. Hosted by ${AGENT}, our SI video host, in the embedded video room on this site.${cardUrl ? ` Join and follow the draft notes (not a quote): ${cardUrl}` : ""}`,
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
  if (mailed.some((sent) => !sent)) {
    console.error("meeting mail failed", { hop: "mail", id: result.id, state: result.status, sent: mailed });
  }

  // The booking checkbox is the fresh express consent: record it first —
  // only when the box was explicitly checked, so an unchecked booking never
  // writes and a saved STOP always survives a re-booking — then send the
  // best-effort invite, which re-reads the gate (consent kind, quiet hours,
  // budget, config) before texting the /meeting/ card link. Neither step
  // ever changes this response.
  await recordSmsInviteConsent(phone, smsOptIn);
  await sendSmsInvite(result.id, name, phone, cardUrl, smsOptIn);

  return reply({
    ok: true,
    status: result.status,
    cardUrl,
    when,
    message: cardUrl ? (mode === "now" ? booking.states.joinNow : booking.confirm.title) : booking.states.pending,
  });
}
