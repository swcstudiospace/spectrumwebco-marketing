import { createHash } from "node:crypto";
import { BEATS, canonicalPlanId, cardPath } from "@/convex/lib/draft";
import type { Recap } from "@/convex/lib/recap";
import { convexCall, convexReady } from "@/lib/convex/server";
import { site } from "@/lib/content";
import { mailBuildPlanPdf, mailMeetingRecap } from "@/lib/mailers";
import { recapEmail, voiceRecapEmail } from "@/lib/recap";
import { candidateSlots, overlaps, SLOT_MINUTES } from "@/lib/slots";
import { auMobile } from "@/lib/phone";
import { must } from "@/lib/must";
import {
  SMS_MAX_PER_CALL,

  sendSms,
  smsAllowed,
  smsConfig,
  smsFitsBudget,
  smsIdempotencyKey,
  smsInviteText,
  smsOptinText,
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
  emailKey?: string;
  tavusConversationId?: string;
  voiceUrl?: string;
  // Grok phone-call meeting: set by voice:bindPhoneCall, the voice-origin signal.
  phoneCallId?: string;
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

// Logs carry the error name only: messages can echo payloads or contact details.
const errorName = (err: unknown) => (err instanceof Error ? err.name : "unknown");

// Trust boundary: a client can send its own x-forwarded-for, so the leftmost entry is spoofable.
// The rightmost entry is the one the platform appended for the connecting client.
// That is correct when the platform appends exactly one hop for the connecting client; a deployment with extra proxies must revisit this.
export function clientHash(request: Request) {
  const forwarded = (request.headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const ip = forwarded[forwarded.length - 1] ?? "";
  return ip && serverSecret() ? createHash("sha256").update(`${serverSecret()}:${ip}`).digest("hex") : "";
}

export async function bookingStatus() {
  if (!convexReady()) return { db: false, tavus: false, voice: false, now: false };
  try {
    const s = await convexCall<{ tavus: boolean; voice: boolean }>("action", "meetings:status", { secret: serverSecret() });
    // Room-only: starting a call right now needs the video room, nothing else.
    return { db: true, tavus: s.tavus, voice: s.voice, now: s.tavus };
  } catch (err) {
    console.error("meetings status failed", errorName(err));
    return { db: false, tavus: false, voice: false, now: false };
  }
}

export async function openSlots() {
  const slots = candidateSlots();
  if (!slots.length || !convexReady()) return [];
  const from = must(slots[0], "first open slot");
  const to = new Date(must(slots[slots.length - 1], "last open slot").getTime() + SLOT_MINUTES * 60000);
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
    console.error("meeting recap failed", { hop: "convex", id: meeting._id, channel, error: errorName(err) });
  }
}

async function deliverRecap(meeting: Meeting, channel: "meet" | "voice") {
  const sent = await mailMeetingRecap(channel === "voice" ? voiceRecapEmail(meeting) : recapEmail(meeting));
  if (!sent) {
    console.error("meeting recap failed", { hop: "mail", id: meeting._id, channel });
    // The sweep retries a voice recap after voiceRecapDueAt, and a Tavus callback retry may come back inside the send
    // lease, so hand back the claim this send held (and no newer one). The intro recap keeps its claim: the sweep retries it after the lease.
    // A meeting with no voice claim has nothing to hand back.
    if (channel === "voice" && meeting.voiceRecapClaimedAt !== undefined) {
      await settle(meeting, channel, "meetings:releaseVoiceRecap", { claimedAt: meeting.voiceRecapClaimedAt });
    }
    return false;
  }
  // The mail has landed, so this recap counts as delivered and this request never resends it. A failed marker write leaves
  // the row unmarked, which the sweep may see again, so it is logged on its own rather than as a mail failure.
  try {
    await convexCall("mutation", channel === "voice" ? "meetings:markVoiceRecapSent" : "meetings:markRecapSent", {
      secret: serverSecret(),
      id: meeting._id,
    });
  } catch (err) {
    console.error("meeting recap sent but marker write failed", { hop: "recap-marker", id: meeting._id, channel, error: errorName(err) });
  }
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
    const planId = canonicalPlanId(meeting.draft?.planId);
    const hasBeat = BEATS.some(
      (beat) => typeof meeting.draft?.[beat] === "string" && (meeting.draft[beat] ?? "").length > 0,
    );
    if (!meeting.email || !planId || !(meeting.transcript?.length || hasBeat)) return true;
    const claimed = await convexCall<{ claimed: boolean; duplicate: boolean; claimedAt: number }>(
      "mutation",
      "meetings:claimBuildPlanPdf",
      { secret: serverSecret(), id: meeting._id },
    ).catch((err) => {
      console.error("meeting build plan pdf claim write failed", { hop: "build-plan-pdf-claim", id: meeting._id, error: errorName(err) });
      return null;
    });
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
          draft: meeting.draft ? { ...meeting.draft, planId } : meeting.draft,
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
        }).catch((err) =>
          console.error("meeting build plan pdf release write failed", { hop: "build-plan-pdf-release", id: meeting._id, error: errorName(err) }),
        );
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
        }).catch((err) =>
          console.error("meeting build plan pdf unconfirmed release write failed", { hop: "build-plan-pdf-release-sent-unconfirmed", id: meeting._id, error: errorName(err) }),
        );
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
    if (!canonicalPlanId(m.draft?.planId)) return;
    const to = auMobile(m.phone ?? "");
    if (!to) return;
    const secret = serverSecret();
    const consent = await convexCall<{
      kinds: string[];
      stopped: boolean;
      confirmedAt?: number;
      optinDueAt?: number;
      optinSentAt?: number;
      pendingMeetings?: string[];
    } | null>("query", "sms:consentFor", {
      secret,
      phone: to,
    }).catch((err) => {
      console.error("meeting plan sms consent query failed", { hop: "plan-sms-consent", id: meeting._id, error: errorName(err) });
      return undefined;
    });
    // A transport failure stays fail-closed, but it is an outage rather
    // than genuine non-consent, so it logs (id only, never the number).
    if (consent === undefined) {
      console.error("meeting plan sms consent lookup failed", { hop: "plan-sms", id: meeting._id });
      return;
    }
    if (!smsAllowed(consent, "plan")) return;
    // Delivery-time quiet check: a call ending just before 20:00 Sydney can
    // schedule an immediate notify that then lands after quiet hours start.
    // Hold until the next window instead of returning silently — the sweep
    // also skips phone-only meetings without buildPlanPdfSentAt, so a silent
    // return here would lose the text overnight.
    if (smsQuietHours()) {
      await convexCall("mutation", "voice:schedulePlanSms", { secret, meetingId: m._id }).catch((err) =>
        console.error("meeting plan sms quiet hold failed", { hop: "plan-sms-quiet-hold", id: meeting._id, error: errorName(err) }),
      );
      return;
    }
    if ((m.resourcesSent ?? []).filter((entry) => entry.startsWith("sms:")).length >= SMS_MAX_PER_CALL) return;
    const token = m.cardToken ?? "";
    if (!/^[a-f0-9]{32}$/.test(token)) return;
    const origin = (m.siteUrl || site.url).replace(/\/$/, "");
    // D-01 (amended): the text ends with the literal SMS_OPTOUT_SUFFIX, which
    // Twilio sends as written, so the budget runs on this exact text.
    const text = smsPlanPdfText(`${origin}${cardPath(token)}/plan.pdf`);
    if (!smsFitsBudget(text, 1)) return;
    const config = smsConfig();
    if (!config) return;
    const key = `${m._id}:plan-pdf`;
    const claim = await convexCall<{ ok: boolean; duplicate: boolean }>("mutation", "sms:recordInviteSms", {
      secret,
      meetingId: key,
      phone: to,
    }).catch((err) => {
      console.error("meeting plan sms claim write failed", { hop: "plan-sms-claim", id: meeting._id, error: errorName(err) });
      return null;
    });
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
    let result: { ok: boolean; blocked?: boolean } | null = null;
    try {
      result = await sendSms(to, text, config, smsIdempotencyKey("plan-pdf", m.tavusConversationId ?? m._id));
    } catch {
      result = null;
    }
    if (!result?.ok) {
      await convexCall("mutation", "sms:releaseInviteSms", { secret, meetingId: key }).catch((err) =>
        console.error("meeting plan sms release failed", {
          hop: "plan-sms",
          id: meeting._id,
          reason: errorName(err),
        }),
      );
      if (result && !result.ok && result.blocked) {
        await convexCall("mutation", "sms:recordStop", { secret, phone: to }).catch((err) =>
          console.error("meeting plan sms stop write failed", { hop: "plan-sms-stop", id: meeting._id, error: errorName(err) }),
        );
      }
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
        reason: errorName(err),
      }),
    );
    await convexCall("mutation", "meetings:markPlanSmsSent", { secret, id: meeting._id }).catch((err) =>
      console.error("meeting plan sms marker failed", {
        hop: "plan-sms",
        id: meeting._id,
        reason: errorName(err),
      }),
    );
  } catch {
    console.error("meeting plan sms failed", { hop: "plan-sms", id: meeting._id });
  }
}

// Double opt-in confirmation send (OPTIN-02): exactly one link-free text
// per outstanding request, claimed on optin:<id>:<due> so a retried notify
// never texts twice. Quiet hours holds the due time to the next Sydney
// window (sms:scheduleOptinSms) instead of dropping the text; a missing
// config or an alphanumeric sender releases the due time instead of holding
// the number for 24 h on a text that never went out.
let optinSenderWarned = false;

type OptinConsent = {
  kinds: string[];
  stopped: boolean;
  confirmedAt?: number;
  optinDueAt?: number;
  optinSentAt?: number;
  pendingMeetings?: string[];
} | null;

const MEETING_ACTIVE = ["requested", "scheduled", "joining", "live"];

export async function sendOptinText(meeting: Meeting): Promise<void> {
  try {
    const m = (await getMeeting(meeting._id).catch(() => null)) ?? meeting;
    if (m.smsOptIn !== true) return;
    const to = auMobile(m.phone ?? "");
    if (!to) return;
    const secret = serverSecret();
    const consent: OptinConsent | undefined = await convexCall<OptinConsent>("query", "sms:consentFor", {
      secret,
      phone: to,
    }).catch((err) => {
      console.error("meeting optin sms consent query failed", { hop: "optin-sms-consent", id: meeting._id, error: errorName(err) });
      return undefined;
    });
    if (consent === undefined) {
      console.error("meeting optin sms consent lookup failed", { hop: "optin-sms", id: meeting._id });
      return;
    }
    // A stopped or already-confirmed row returns without writing: STOP stays
    // sticky and a confirmed number never gets a second confirmation.
    if (!consent || consent.stopped || typeof consent.confirmedAt === "number") return;
    const due = consent.optinDueAt;
    // Only the outstanding request sends: nothing due, or this due already
    // marked sent, means another notify owns the text.
    if (due === undefined || (consent.optinSentAt !== undefined && consent.optinSentAt >= due)) return;
    if (smsQuietHours()) {
      await convexCall("mutation", "sms:scheduleOptinSms", { secret, phone: to, meetingId: m._id }).catch((err) =>
        console.error("meeting optin sms quiet hold failed", { hop: "optin-sms-quiet-hold", id: meeting._id, error: errorName(err) }),
      );
      return;
    }
    const config = smsConfig();
    if (!config || !auMobile(config.sender)) {
      if (!optinSenderWarned) {
        optinSenderWarned = true;
        console.error("sms optin needs a number sender", { hop: "optin-sms", id: meeting._id });
      }
      await convexCall("mutation", "sms:releaseOptin", { secret, phone: to }).catch((err) =>
        console.error("meeting optin sms release write failed", { hop: "optin-sms-release-no-sender", id: meeting._id, error: errorName(err) }),
      );
      return;
    }
    // A1 variant: the meeting copy is false when every pending meeting has
    // ended before the text goes out (a night-time Start-now whose
    // confirmation waits for the morning), so those numbers get the
    // plan-only text instead. Pending ids are read from the consentFor
    // result only; an unreadable meeting counts as ended.
    const ids = consent.pendingMeetings ?? [];
    if (!ids.includes(m._id)) ids.unshift(m._id);
    let active = false;
    for (const entry of ids) {
      const pending = await getMeeting(entry).catch(() => null);
      if (pending && MEETING_ACTIVE.includes(pending.status) && pending.endsAt > Date.now()) {
        active = true;
        break;
      }
    }
    // The text carries the code the YES must echo. A request without one (made
    // before the code existed, or withdrawn after too many wrong codes) cannot
    // be confirmed, so it does not send. consentFor never carries the code.
    const outstanding = await convexCall<{ code: string } | null>("query", "sms:optinCodeFor", { secret, phone: to }).catch(
      (err) => {
        console.error("meeting optin sms code query failed", { hop: "optin-sms-code", id: meeting._id, error: errorName(err) });
        return undefined;
      },
    );
    if (outstanding === undefined) return;
    const code = outstanding?.code;
    if (code === undefined) {
      await convexCall("mutation", "sms:releaseOptin", { secret, phone: to }).catch((err) =>
        console.error("meeting optin sms release write failed", { hop: "optin-sms-release-no-code", id: meeting._id, error: errorName(err) }),
      );
      return;
    }
    const text = smsOptinText({ code, variant: active ? "meeting" : "plan" });
    if (!smsFitsBudget(text, 1)) {
      await convexCall("mutation", "sms:releaseOptin", { secret, phone: to }).catch((err) =>
        console.error("meeting optin sms release write failed", { hop: "optin-sms-release-budget", id: meeting._id, error: errorName(err) }),
      );
      return;
    }
    const key = `optin:${m._id}:${due}`;
    const claim = await convexCall<{ ok: boolean; duplicate: boolean }>("mutation", "sms:recordInviteSms", {
      secret,
      meetingId: key,
      phone: to,
    }).catch((err) => {
      console.error("meeting optin sms claim write failed", { hop: "optin-sms-claim", id: meeting._id, error: errorName(err) });
      return null;
    });
    if (!claim) {
      console.error("meeting optin sms claim failed", { hop: "optin-sms", id: meeting._id });
      return;
    }
    if (!claim.ok) {
      console.error("meeting optin sms claim rejected", { hop: "optin-sms", id: meeting._id });
      return;
    }
    if (claim.duplicate) return;
    const result = await sendSms(to, text, config, smsIdempotencyKey("optin", `${m._id}-${due}`)).catch(
      () => null,
    );
    if (!result) {
      await convexCall("mutation", "sms:releaseInviteSms", { secret, meetingId: key }).catch((err) =>
        console.error("meeting optin sms release failed", {
          hop: "optin-sms",
          id: meeting._id,
          reason: errorName(err),
        }),
      );
      await convexCall("mutation", "sms:releaseOptin", { secret, phone: to }).catch((err) =>
        console.error("meeting optin sms release write failed", { hop: "optin-sms-release-send-failed", id: meeting._id, error: errorName(err) }),
      );
      console.error("meeting optin sms failed", { hop: "optin-sms", id: meeting._id });
      return;
    }
    if (!result.ok) {
      await convexCall("mutation", "sms:releaseInviteSms", { secret, meetingId: key }).catch((err) =>
        console.error("meeting optin sms release failed", {
          hop: "optin-sms",
          id: meeting._id,
          reason: errorName(err),
        }),
      );
      await convexCall("mutation", "sms:releaseOptin", { secret, phone: to }).catch((err) =>
        console.error("meeting optin sms release write failed", { hop: "optin-sms-release-rejected", id: meeting._id, error: errorName(err) }),
      );
      if (result.blocked) {
        await convexCall("mutation", "sms:recordStop", { secret, phone: to }).catch((err) =>
          console.error("meeting optin sms stop write failed", { hop: "optin-sms-stop", id: meeting._id, error: errorName(err) }),
        );
      }
      console.error("meeting optin sms failed", { hop: "optin-sms", id: meeting._id });
      return;
    }
    await convexCall("mutation", "sms:markOptinSent", { secret, phone: to }).catch((err) =>
      console.error("meeting optin sms mark failed", {
        hop: "optin-sms",
        id: meeting._id,
        reason: errorName(err),
      }),
    );
  } catch {
    console.error("meeting optin sms failed", { hop: "optin-sms", id: meeting._id });
  }
}

// Post-YES meeting link send (OPTIN-03): the stored phone, the stored
// checkbox and the stored token replace the request values, so a repeat
// booking can never divert the link. Once per meeting under the meeting-id
// claim; silent holds in quiet hours and past the call end.
export async function sendInviteText(meeting: Meeting): Promise<void> {
  try {
    const m = (await getMeeting(meeting._id).catch(() => null)) ?? meeting;
    if (!MEETING_ACTIVE.includes(m.status) || m.endsAt <= Date.now()) return;
    if (m.smsOptIn !== true) return;
    const to = auMobile(m.phone ?? "");
    if (!to) return;
    const secret = serverSecret();
    const consent: OptinConsent | undefined = await convexCall<OptinConsent>("query", "sms:consentFor", {
      secret,
      phone: to,
    }).catch((err) => {
      console.error("meeting invite sms consent query failed", { hop: "invite-sms-consent", id: meeting._id, error: errorName(err) });
      return undefined;
    });
    if (consent === undefined) {
      console.error("meeting invite sms consent lookup failed", { hop: "invite-sms", id: meeting._id });
      return;
    }
    if (!smsAllowed(consent, "invite")) return;
    if (smsQuietHours()) {
      await convexCall("mutation", "sms:scheduleInviteSms", { secret, meetingId: m._id }).catch((err) =>
        console.error("meeting invite sms quiet hold failed", { hop: "invite-sms-quiet-hold", id: meeting._id, error: errorName(err) }),
      );
      return;
    }
    // The invite shares the per-call SMS budget with the plan texts: every
    // sms: ledger entry counts, including a recorded sms:invite.
    if ((m.resourcesSent ?? []).filter((entry) => entry.startsWith("sms:")).length >= SMS_MAX_PER_CALL) return;
    const token = m.cardToken ?? "";
    if (!/^[a-f0-9]{32}$/.test(token)) return;
    const origin = (m.siteUrl || site.url).replace(/\/$/, "");
    const text = smsInviteText(`${origin}${cardPath(token)}`);
    if (!smsFitsBudget(text, 1)) return;
    const config = smsConfig();
    if (!config) return;
    const claim = await convexCall<{ ok: boolean; duplicate: boolean }>("mutation", "sms:recordInviteSms", {
      secret,
      meetingId: m._id,
      phone: to,
    }).catch((err) => {
      console.error("meeting invite sms claim write failed", { hop: "invite-sms-claim", id: meeting._id, error: errorName(err) });
      return null;
    });
    if (!claim) {
      console.error("meeting invite sms claim failed", { hop: "invite-sms", id: meeting._id });
      return;
    }
    if (!claim.ok) {
      console.error("meeting invite sms claim rejected", { hop: "invite-sms", id: meeting._id });
      return;
    }
    if (claim.duplicate) return;
    const result = await sendSms(to, text, config, smsIdempotencyKey("invite", m._id)).catch(() => null);
    if (!result?.ok) {
      await convexCall("mutation", "sms:releaseInviteSms", { secret, meetingId: m._id }).catch((err) =>
        console.error("meeting invite sms release failed", {
          hop: "invite-sms",
          id: meeting._id,
          reason: errorName(err),
        }),
      );
      if (result && !result.ok && result.blocked) {
        await convexCall("mutation", "sms:recordStop", { secret, phone: to }).catch((err) =>
          console.error("meeting invite sms stop write failed", { hop: "invite-sms-stop", id: meeting._id, error: errorName(err) }),
        );
      }
      console.error("meeting invite sms failed", { hop: "invite-sms", id: meeting._id });
      return;
    }
    await convexCall("mutation", "sms:confirmInviteSms", { secret, meetingId: m._id }).catch((err) =>
      console.error("meeting invite sms confirm failed", {
        hop: "invite-sms",
        id: meeting._id,
        reason: errorName(err),
      }),
    );
    // Record the invite against the per-call budget. Best-effort like every
    // other marker write: the text already went out, so a lost mark only
    // weakens the budget, never re-sends. Without a Tavus conversation
    // there is no ledger row to mark (pre-call invite).
    const conversationId = m.tavusConversationId;
    if (conversationId) {
      await convexCall("mutation", "draft:markResourceSent", { secret, conversationId, plan: "sms:invite" }).catch((err) =>
        console.error("meeting invite sms budget mark failed", {
          hop: "invite-sms",
          id: meeting._id,
          reason: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  } catch {
    console.error("meeting invite sms failed", { hop: "invite-sms", id: meeting._id });
  }
}
