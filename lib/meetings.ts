import { createHash } from "node:crypto";
import { BEATS, cardPath, isPlanId } from "@/convex/lib/draft";
import type { Recap } from "@/convex/lib/recap";
import { convexCall, convexReady } from "@/lib/convex/server";
import { site } from "@/lib/content";
import { mailBuildPlanPdf, mailMeetingRecap } from "@/lib/mailers";
import { recapEmail, voiceRecapEmail } from "@/lib/recap";
import { candidateSlots, overlaps, SLOT_MINUTES } from "@/lib/slots";
import { auMobile } from "@/lib/phone";
import {
  SMS_MAX_PER_CALL,
  expandOptOutToken,
  sendSms,
  smsConfig,
  smsFitsBudget,
  smsIdempotencyKey,
  smsPlanPdfText,
  smsQuietHours,
} from "@/lib/sms";

export type MeetingStatus = "requested" | "scheduled" | "joining" | "live" | "completed" | "failed";

export type Meeting = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  // D-03: this booking's SMS opt-in checkbox; undefined on rows created
  // before the field reads as not opted in.
  smsOptIn?: boolean;
  company?: string;
  topic: string;
  notes?: string;
  mode: "now" | "scheduled";
  startsAt: number;
  endsAt: number;
  timezone: string;
  roomUrl?: string;
  siteUrl?: string;
  cardToken?: string;
  tavusConversationId?: string;
  voiceUrl?: string;
  draft?: {
    goal?: string;
    constraints?: string;
    candidateArchitecture?: string;
    firstSlice?: string;
    openQuestion?: string;
    planId?: string;
    shapeChoice?: string;
    askNext?: string;
    splitA?: string;
    splitB?: string;
    observedOnScreen?: string;
    preferredContact?: string;
    preferredTimes?: string;
    // Visitor's confirmation of the draft card (29-05 cross-plan need:
    // lib/recap.ts reads it through this shared type).
    confirmed?: string;
  };
  perceptionAnalysis?: string;
  resourcesSent?: string[];
  status: MeetingStatus;
  lastError: string;
  transcript?: { role: "user" | "assistant"; content: string }[];
  recap?: Recap;
  recapError?: string;
  recapSentAt?: number;
  buildPlanPdfClaimedAt?: number;
  buildPlanPdfSentAt?: number;
  buildPlanPdfError?: string;
  planSmsSentAt?: number;
  planSmsAttempts?: number;
  planSmsDueAt?: number;
  voiceConversationId?: string;
  voiceStartsAt?: number;
  voiceTranscript?: { role: "user" | "assistant"; content: string }[];
  voiceRecap?: Recap;
  voiceRecapError?: string;
  voiceRecapSentAt?: number;
  voiceRecapClaimedAt?: number;
};

export const serverSecret = () => process.env.SITE_SERVER_SECRET ?? "";

export function clientHash(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  return ip && serverSecret() ? createHash("sha256").update(`${serverSecret()}:${ip}`).digest("hex") : "";
}

export async function bookingStatus() {
  if (!convexReady()) return { db: false, tavus: false, voice: false, now: false };
  try {
    const s = await convexCall<{ tavus: boolean; voice: boolean }>("action", "meetings:status", { secret: serverSecret() });
    // Room-only: starting a call right now needs the video room, nothing else.
    return { db: true, tavus: s.tavus, voice: s.voice, now: s.tavus };
  } catch (err) {
    console.error("meetings status failed", err instanceof Error ? err.message : err);
    return { db: false, tavus: false, voice: false, now: false };
  }
}

export async function openSlots() {
  const slots = candidateSlots();
  if (!slots.length || !convexReady()) return [];
  const from = slots[0];
  const to = new Date(slots[slots.length - 1].getTime() + SLOT_MINUTES * 60000);
  const out = await convexCall<{ busy: { start: number; end: number }[] }>("action", "meetings:busy", {
    secret: serverSecret(),
    from: from.getTime(),
    to: to.getTime(),
  });
  return slots.filter((s) => !overlaps(s, out.busy.map((b) => ({ start: new Date(b.start), end: new Date(b.end) }))));
}

export async function getMeeting(id: string) {
  return convexCall<Meeting | null>("query", "meetings:get", { secret: serverSecret(), id });
}

async function settle(meeting: Meeting, channel: "meet" | "voice", name: string, args: Record<string, unknown> = {}) {
  try {
    await convexCall("mutation", name, { secret: serverSecret(), id: meeting._id, ...args });
  } catch (err) {
    console.error("meeting recap failed", { hop: "convex", id: meeting._id, channel, error: err instanceof Error ? err.message : String(err) });
  }
}

async function deliverRecap(meeting: Meeting, channel: "meet" | "voice") {
  const sent = await mailMeetingRecap(channel === "voice" ? voiceRecapEmail(meeting) : recapEmail(meeting));
  if (!sent) {
    console.error("meeting recap failed", { hop: "mail", id: meeting._id, channel });
  // The sweep retries a voice recap after voiceRecapDueAt, and a Tavus callback retry may come back inside the send
  // lease, so hand back the claim this send held (and no newer one). The intro recap keeps its claim: the sweep retries it after the lease.
  if (channel === "voice") await settle(meeting, channel, "meetings:releaseVoiceRecap", { claimedAt: meeting.voiceRecapClaimedAt ?? 0 });
    return false;
  }
  await settle(meeting, channel, channel === "voice" ? "meetings:markVoiceRecapSent" : "meetings:markRecapSent");
  return true;
}

export const sendRecap = (meeting: Meeting) => deliverRecap(meeting, "meet");

// The audio-only follow-up gets its own one-shot recap; voiceRecapSentAt stops a second send.
export const sendVoiceRecap = (meeting: Meeting) => deliverRecap(meeting, "voice");

// Automatic post-call Build Plan PDF for the attendee (meet channel only;
// the callers invoke this on the meet channel). Never throws: every failure
// logs {hop:"build-plan-pdf", id} with no email, name or number, and returns
// false. Skips silently (true, no Convex write) unless the meeting has an
// email, a catalogue planId on the draft card, and a transcript or at least
// one stored draft beat. Otherwise the send is claimed before the mail goes
// out, confirmed only on mail success, and released on mail failure, so a
// duplicate webhook and a sweep retry collapse to exactly one email.
export async function sendAttendeePdf(meeting: Meeting): Promise<boolean> {
  try {
    const planId = meeting.draft?.planId;
    const hasBeat = BEATS.some(
      (beat) => typeof meeting.draft?.[beat] === "string" && (meeting.draft[beat] ?? "").length > 0,
    );
    if (!meeting.email || !planId || !isPlanId(planId) || !(meeting.transcript?.length || hasBeat)) return true;
    const claimed = await convexCall<{ claimed: boolean; duplicate: boolean; claimedAt: number }>(
      "mutation",
      "meetings:claimBuildPlanPdf",
      { secret: serverSecret(), id: meeting._id },
    ).catch(() => null);
    // Someone else holds a live claim: its send owns the link text too. An
    // already-sent email (duplicate) still falls through to the link text
    // below, which carries its own sent marker and claim.
    if (!claimed?.claimed && !claimed?.duplicate) return true;
    if (claimed.claimed) {
      const origin = (meeting.siteUrl || site.url).replace(/\/$/, "");
      const token = meeting.cardToken ?? "";
      const cardUrl = /^[a-f0-9]{32}$/.test(token) ? `${origin}${cardPath(token)}` : undefined;
      let sent = false;
      try {
        sent = await mailBuildPlanPdf({
          name: meeting.name,
          email: meeting.email,
          planId,
          deckUrl: `${origin}/ming/presentations/${planId}.pdf`,
          draft: meeting.draft,
          cardUrl,
          idempotencyKey: `swc-build-plan-${meeting._id}`,
        });
      } catch {
        sent = false;
      }
      const ownClaimedAt = claimed.claimedAt;
      if (!sent) {
        // Release exactly the lease this send stamped — no re-read, so a
        // failed read can never leak the claim into the lease window (WR-03).
        await convexCall("mutation", "meetings:releaseBuildPlanPdf", {
          secret: serverSecret(),
          id: meeting._id,
          claimedAt: ownClaimedAt,
        }).catch(() => undefined);
        console.error("meeting build plan pdf failed", { hop: "build-plan-pdf", id: meeting._id });
        return false;
      }
      try {
        await convexCall("mutation", "meetings:markBuildPlanPdfSent", { secret: serverSecret(), id: meeting._id });
      } catch {
        // WR-01: the mail landed but the marker write failed. Release the
        // claim with an ambiguity record so the sweep never resends a
        // delivered email, then still attempt the link text below: the email
        // result stands either way.
        await convexCall("mutation", "meetings:releaseBuildPlanPdf", {
          secret: serverSecret(),
          id: meeting._id,
          claimedAt: ownClaimedAt,
          error: "sent_unconfirmed",
        }).catch(() => undefined);
        console.error("meeting build plan pdf marker failed after send", { hop: "build-plan-pdf", id: meeting._id });
        await sendPlanLinkText(meeting);
        return true;
      }
    }
    // The email result stands: the link text below never throws and never
    // changes the return value.
    await sendPlanLinkText(meeting);
    return true;
  } catch {
    console.error("meeting build plan pdf failed", { hop: "build-plan-pdf", id: meeting._id });
    return false;
  }
}

// Post-email Build Plan link text, attempted after the attendee email lands
// (or was already sent). Never throws and never changes the email result:
// every skip is silent and every failure logs {hop:"plan-sms", id} with no
// number. The text goes out only with a stored opt-in of kind plan, outside
// quiet hours, within the per-call SMS budget and in one GSM-7 segment, and
// STOP always wins. Once-only across a racing webhook and sweep retry comes
// from the sent marker plus a claim-then-confirm-or-release through the
// invite claim table under a plan-scoped key: the claim row is inserted
// before the provider call, confirmed only on provider success (alongside
// markPlanSmsSent), and released on failure so a retry can claim again.
// Exported for the `plan-sms` notify kind: the sweep schedules text-only
// retries for email-sent meetings, and the route runs exactly this path.
export async function sendPlanLinkText(meeting: Meeting): Promise<void> {
  try {
    // Fresh snapshot: the caller read this meeting before the owner send
    // ran, and an in-call sms-plan may have landed since. The in-call text
    // and this text share once-only state: the in-call marker
    // ("sms:plan" in resourcesSent) plus the sent marker and the shared
    // invite-claim key below (CR-02, WR-04).
    const m = (await getMeeting(meeting._id).catch(() => null)) ?? meeting;
    if (m.planSmsSentAt) return;
    if ((m.resourcesSent ?? []).includes("sms:plan")) return;
    // Per-booking opt-in (D-03): this booking's checkbox, stored as
    // meetings.smsOptIn. Rows created before the field read as not opted in.
    if (m.smsOptIn !== true) return;
    // The plan link is dead without a stored, supported plan (the PDF route
    // 404s without draft.planId): refuse before claiming, mirroring the
    // in-call sms-plan gate.
    if (!isPlanId(m.draft?.planId ?? "")) return;
    const to = auMobile(m.phone ?? "");
    if (!to) return;
    const secret = serverSecret();
    const consent = await convexCall<{ kinds: string[]; stopped: boolean } | null>("query", "sms:consentFor", {
      secret,
      phone: to,
    }).catch(() => undefined);
    // A transport failure stays fail-closed, but it is an outage rather
    // than genuine non-consent, so it logs (id only, never the number).
    if (consent === undefined) {
      console.error("meeting plan sms consent lookup failed", { hop: "plan-sms", id: meeting._id });
      return;
    }
    if (!consent || consent.stopped || !consent.kinds.includes("plan")) return;
    if (smsQuietHours()) return;
    if ((m.resourcesSent ?? []).filter((entry) => entry.startsWith("sms:")).length >= SMS_MAX_PER_CALL) return;
    const token = m.cardToken ?? "";
    if (!/^[a-f0-9]{32}$/.test(token)) return;
    const origin = (m.siteUrl || site.url).replace(/\/$/, "");
    // D-01 (amended): the literal {optout} token rides in the provider
    // request body and the platform expands it; the budget runs on the
    // 20-character expanded form.
    const text = smsPlanPdfText(`${origin}${cardPath(token)}/plan.pdf`);
    if (!smsFitsBudget(expandOptOutToken(text), 1)) return;
    const config = smsConfig();
    if (!config) return;
    const key = `${m._id}:plan-pdf`;
    const claim = await convexCall<{ ok: boolean; duplicate: boolean }>("mutation", "sms:recordInviteSms", {
      secret,
      meetingId: key,
      phone: to,
    }).catch(() => null);
    // Transport failure, claim rejection and a real duplicate are distinct:
    // the first two burn a scheduled attempt with nothing sent, so they log
    // (id only, never the number); only a duplicate is silent.
    if (!claim) {
      console.error("meeting plan sms claim failed", { hop: "plan-sms", id: meeting._id });
      return;
    }
    if (!claim.ok) {
      console.error("meeting plan sms claim rejected", { hop: "plan-sms", id: meeting._id });
      return;
    }
    if (claim.duplicate) return;
    let ok = false;
    try {
      ok = (await sendSms(to, text, config, smsIdempotencyKey("plan-pdf", m.tavusConversationId ?? m._id))).ok;
    } catch {
      ok = false;
    }
    if (!ok) {
      await convexCall("mutation", "sms:releaseInviteSms", { secret, meetingId: key }).catch((err) =>
        console.error("meeting plan sms release failed", {
          hop: "plan-sms",
          id: meeting._id,
          reason: err instanceof Error ? err.message : String(err),
        }),
      );
      console.error("meeting plan sms failed", { hop: "plan-sms", id: meeting._id });
      return;
    }
    // Confirm the claim even if the marker write fails: the text already went
    // out, so a retry must see the duplicate rather than text again. Settle
    // failures log but never throw; at-most-once means a lost confirm blocks
    // the key, which the sweep then skips silently.
    await convexCall("mutation", "sms:confirmInviteSms", { secret, meetingId: key }).catch((err) =>
      console.error("meeting plan sms confirm failed", {
        hop: "plan-sms",
        id: meeting._id,
        reason: err instanceof Error ? err.message : String(err),
      }),
    );
    await convexCall("mutation", "meetings:markPlanSmsSent", { secret, id: meeting._id }).catch((err) =>
      console.error("meeting plan sms marker failed", {
        hop: "plan-sms",
        id: meeting._id,
        reason: err instanceof Error ? err.message : String(err),
      }),
    );
  } catch {
    console.error("meeting plan sms failed", { hop: "plan-sms", id: meeting._id });
  }
}
