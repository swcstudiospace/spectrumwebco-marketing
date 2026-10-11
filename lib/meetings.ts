import { createHash } from "node:crypto";
import { BEATS, cardPath, isPlanId } from "@/convex/lib/draft";
import type { Recap } from "@/convex/lib/recap";
import { convexCall, convexReady } from "@/lib/convex/server";
import { site } from "@/lib/content";
import { mailBuildPlanPdf, mailMeetingRecap } from "@/lib/mailers";
import { recapEmail, voiceRecapEmail } from "@/lib/recap";
import { candidateSlots, overlaps, SLOT_MINUTES } from "@/lib/slots";

export type MeetingStatus = "requested" | "scheduled" | "joining" | "live" | "completed" | "failed";

export type Meeting = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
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
    // Only Tavus's callback retry resends a voice recap, and it may come back inside the send lease, so hand back the
    // claim this send held (and no newer one). The intro recap keeps its claim: the sweep retries it after the lease.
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
    const claimed = await convexCall<{ claimed: boolean }>("mutation", "meetings:claimBuildPlanPdf", {
      secret: serverSecret(),
      id: meeting._id,
    }).catch(() => null);
    // Someone else sends, or already sent: not our mail to send.
    if (!claimed?.claimed) return true;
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
    if (sent) {
      try {
        await convexCall("mutation", "meetings:markBuildPlanPdfSent", { secret: serverSecret(), id: meeting._id });
      } catch {
        console.error("meeting build plan pdf failed", { hop: "build-plan-pdf", id: meeting._id });
        return false;
      }
      return true;
    }
    const fresh = await getMeeting(meeting._id).catch(() => null);
    await convexCall("mutation", "meetings:releaseBuildPlanPdf", {
      secret: serverSecret(),
      id: meeting._id,
      claimedAt: fresh?.buildPlanPdfClaimedAt ?? 0,
    }).catch(() => undefined);
    console.error("meeting build plan pdf failed", { hop: "build-plan-pdf", id: meeting._id });
    return false;
  } catch {
    console.error("meeting build plan pdf failed", { hop: "build-plan-pdf", id: meeting._id });
    return false;
  }
}
