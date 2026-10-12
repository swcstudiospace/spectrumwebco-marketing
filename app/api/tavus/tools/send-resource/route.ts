import { createHash } from "node:crypto";
import { cardPath, isPlanId, SAY, type DraftCard } from "@/convex/lib/draft";
import { site } from "@/lib/content";
import { mailBuildPlanPdf, mailCardLink, mailResource, mailResourceOverview } from "@/lib/mailers";
import { auMobile } from "@/lib/phone";
import {
  SMS_MAX_PER_CALL,
  sendSms,
  smsCardLinkText,
  smsConfig,
  smsDeckText,
  smsFitsBudget,
  smsIdempotencyKey,
  smsOptOutLine,
  smsPlanPdfText,
  smsQuietHours,
  warnSmsOptOutMissingOnce,
} from "@/lib/sms";
import { authorised, loadTool, readToolBody, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OVERVIEW_KEY = "overview:how-we-build";
const CARD_KEY = "card";
const OVERVIEW_DECK = "how-we-build.pdf";

const SMS_KINDS: Record<string, { key: string; smsKind: string }> = {
  "sms-card": { key: "sms:card", smsKind: "card" },
  "sms-deck": { key: "sms:deck", smsKind: "deck" },
  "sms-plan": { key: "sms:plan", smsKind: "plan" },
};

type Contact = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  cardToken?: string;
  resourcesSent: string[];
  siteUrl: string;
  draft?: DraftCard;
} | null;

type Consent = {
  phone: string;
  consentedAt: number;
  kinds: string[];
  stopped: boolean;
} | null;

function cardUrlFor(meeting: NonNullable<Contact>, origin: string) {
  if (!meeting.cardToken || !/^[a-f0-9]{32}$/.test(meeting.cardToken)) return undefined;
  return `${origin}${cardPath(meeting.cardToken)}`;
}

function resourceEmailKey(meetingId: string, resourceKey: string): string {
  const digest = createHash("sha256")
    .update(JSON.stringify(["swc-resource-email-v1", meetingId, resourceKey]))
    .digest("hex");
  return `swc-resource-${digest}`;
}

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const { conversationId, args } = readToolBody(await request.json().catch(() => null));
  const plan = toolText(args.plan);
  const rawKind = toolText(args.kind).trim();
  // An omitted kind is substituted by Tavus as the "{kind}" template. That is
  // the chapter deck, same as a plan with no kind. Any other unknown kind stays
  // unknown so a typo is refused.
  const kind = !rawKind || (rawKind.startsWith("{") && rawKind.endsWith("}")) ? (plan ? "plan-deck" : "") : rawKind;
  if ((kind === "plan-deck" || kind === "plan-pdf" || kind === "pdf") && !isPlanId(plan)) {
    return speak({ ok: false, reason: "plan", say: SAY.compareNone });
  }
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (!kind) return speak({ ok: false, reason: "kind", say: SAY.sendUnknown });

  if (kind === "plan-deck" || kind === "overview" || kind === "card" || kind === "plan-pdf" || kind === "pdf") {
    return sendEmailKind(kind, toolText(args.plan), conversationId);
  }
  if (SMS_KINDS[kind]) {
    return sendSmsKind(kind, conversationId);
  }
  return speak({ ok: false, reason: "kind", say: SAY.sendUnknown });
}

async function sendEmailKind(kind: string, plan: string, conversationId: string) {
  const found = await loadTool<Contact>("query", "draft:contactForResource", { secret: toolSecret(), conversationId });
  if (!found.ok || !found.value) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const meeting = found.value;
  const origin = (meeting.siteUrl || site.url).replace(/\/$/, "");
  const cardUrl = cardUrlFor(meeting, origin);

  if (kind === "plan-deck") {
    if (!isPlanId(plan)) return speak({ ok: false, reason: "plan", say: SAY.compareNone });
    if (meeting.resourcesSent.includes(plan)) return speak({ ok: true, duplicate: true, say: SAY.resourceDuplicate });
    const deckUrl = `${origin}/ming/presentations/${plan}.pdf`;
    let sent = false;
    try {
      sent = await mailResource({
        name: meeting.name, email: meeting.email, planId: plan, deckUrl, cardUrl,
        idempotencyKey: resourceEmailKey(meeting.id, plan),
      });
    } catch {
      sent = false;
    }
    if (!sent) return speak({ ok: false, reason: "mail", say: SAY.resourceFailed });
    return markSent(conversationId, plan, SAY.resourceSent);
  }

  if (kind === "overview") {
    if (meeting.resourcesSent.includes(OVERVIEW_KEY)) return speak({ ok: true, duplicate: true, say: SAY.overviewDuplicate });
    const deckUrl = `${origin}/ming/presentations/${OVERVIEW_DECK}`;
    let sent = false;
    try {
      sent = await mailResourceOverview({
        name: meeting.name, email: meeting.email, deckUrl, cardUrl,
        idempotencyKey: resourceEmailKey(meeting.id, OVERVIEW_KEY),
      });
    } catch {
      sent = false;
    }
    if (!sent) return speak({ ok: false, reason: "mail", say: SAY.overviewFailed });
    return markSent(conversationId, OVERVIEW_KEY, SAY.overviewSent);
  }

  if (kind === "plan-pdf" || kind === "pdf") {
    if (!isPlanId(plan)) return speak({ ok: false, reason: "plan", say: SAY.compareNone });
    const key = `pdf:${plan}`;
    if (meeting.resourcesSent.includes(key)) return speak({ ok: true, duplicate: true, say: SAY.pdfDuplicate });
    const deckUrl = `${origin}/ming/presentations/${plan}.pdf`;
    let sent = false;
    try {
      sent = await mailBuildPlanPdf({
        name: meeting.name,
        email: meeting.email,
        planId: plan,
        deckUrl,
        draft: meeting.draft,
        cardUrl,
        idempotencyKey: resourceEmailKey(meeting.id, key),
      });
    } catch {
      sent = false;
    }
    if (!sent) return speak({ ok: false, reason: "mail", say: SAY.pdfFailed });
    return markSent(conversationId, key, SAY.pdfSent);
  }

  if (!cardUrl) return speak({ ok: false, reason: "mail", say: SAY.cardFailed });
  if (meeting.resourcesSent.includes(CARD_KEY)) return speak({ ok: true, duplicate: true, say: SAY.cardDuplicate });
  let sent = false;
  try {
    sent = await mailCardLink({
      name: meeting.name, email: meeting.email, cardUrl,
      idempotencyKey: resourceEmailKey(meeting.id, CARD_KEY),
    });
  } catch {
    sent = false;
  }
  if (!sent) return speak({ ok: false, reason: "mail", say: SAY.cardFailed });
  return markSent(conversationId, CARD_KEY, SAY.cardSent);
}

async function sendSmsKind(kind: string, conversationId: string) {
  const found = await loadTool<Contact>("query", "draft:contactForResource", { secret: toolSecret(), conversationId });
  if (!found.ok || !found.value) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const meeting = found.value;
  // Voice stays in the Tavus audio room: this path only texts a link, never dials or transfers.
  const to = auMobile(meeting.phone ?? "");
  if (!to) return speak({ ok: false, reason: "phone", say: SAY.smsNoPhone });

  const consent = await loadTool<Consent>("query", "sms:consentFor", { secret: toolSecret(), phone: to });
  if (!consent.ok) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  if (!consent.value || consent.value.stopped || !consent.value.kinds.includes(SMS_KINDS[kind].smsKind)) {
    if (consent.value?.stopped) return speak({ ok: false, reason: "stopped", say: SAY.smsStopped });
    return speak({ ok: false, reason: "consent", say: SAY.smsConsent });
  }
  // The plan link is dead without a stored, supported plan on the meeting's
  // draft (the PDF route 404s without draft.planId): refuse before quiet,
  // claiming or texting, telling Ming to pull up a build plan first — the
  // actionable blocker, not the hold.
  if (kind === "sms-plan" && !isPlanId(meeting.draft?.planId ?? "")) {
    return speak({ ok: false, reason: "plan", say: SAY.smsPlanMissing });
  }
  if (smsQuietHours()) return speak({ ok: false, reason: "quiet", say: SAY.smsQuiet });

  const key = SMS_KINDS[kind].key;
  if (meeting.resourcesSent.includes(key)) return speak({ ok: true, duplicate: true, say: SAY.smsDuplicate });
  if (meeting.resourcesSent.filter((entry) => entry.startsWith("sms:")).length >= SMS_MAX_PER_CALL) {
    return speak({ ok: false, reason: "limited", say: SAY.smsLimit });
  }

  const origin = (meeting.siteUrl || site.url).replace(/\/$/, "");
  const cardUrl = cardUrlFor(meeting, origin);
  // D-01: the plan text needs a configured opt-out channel. Resolve it
  // before the shared plan-pdf claim so a no-channel config burns no key.
  const planOptOut = kind === "sms-plan" ? (smsOptOutLine() ?? "") : "";
  if (kind === "sms-plan" && !planOptOut) {
    warnSmsOptOutMissingOnce();
    return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  }
  const text =
    kind === "sms-deck"
      ? smsDeckText(`${origin}/ming/presentations/${OVERVIEW_DECK}`)
      : kind === "sms-plan" && cardUrl
        ? smsPlanPdfText(`${cardUrl}/plan.pdf`, planOptOut)
        : cardUrl
          ? smsCardLinkText(cardUrl)
          : "";
  // The plan link must stay a single segment; the card and deck kinds keep
  // the existing two-segment budget untouched.
  const withinBudget = kind === "sms-plan" ? smsFitsBudget(text, 1) : smsFitsBudget(text);
  if (!text || !withinBudget) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  const config = smsConfig();
  if (!config) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  // CR-02: sms-plan shares its once-only marker with the automatic post-call
  // text through the invite-claim table under a plan-scoped meeting key, so
  // whichever path texts first wins and the other reads duplicate.
  const planClaimKey = kind === "sms-plan" ? `${meeting.id}:plan-pdf` : null;
  if (planClaimKey) {
    const planClaim = await loadTool<{ ok: boolean; duplicate: boolean }>("mutation", "sms:recordInviteSms", {
      secret: toolSecret(),
      meetingId: planClaimKey,
      phone: to,
    });
    // A failed claim sent nothing: answer the failure line. Only a
    // successful claim reporting a duplicate answers "already texted".
    if (!planClaim.ok || !planClaim.value.ok) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
    if (planClaim.value.duplicate) return speak({ ok: true, duplicate: true, say: SAY.smsDuplicate });
  }
  let sent = false;
  try {
    sent = (await sendSms(to, text, config, smsIdempotencyKey(kind, conversationId))).ok;
  } catch {
    sent = false;
  }
  if (planClaimKey) {
    // Settle writes still log with a short reason and no number; at-most-once
    // means a lost write blocks the key, which the sweep then skips silently.
    if (sent) {
      await loadTool("mutation", "sms:confirmInviteSms", { secret: toolSecret(), meetingId: planClaimKey }).catch((err) =>
        console.error("send-resource plan sms confirm failed", {
          reason: err instanceof Error ? err.message : String(err),
        }),
      );
    } else {
      await loadTool("mutation", "sms:releaseInviteSms", { secret: toolSecret(), meetingId: planClaimKey }).catch((err) =>
        console.error("send-resource plan sms release failed", {
          reason: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  }
  if (!sent) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  return markSent(conversationId, key, SAY.smsSent);
}

async function markSent(conversationId: string, plan: string, say: string) {
  const marked = await loadTool<{ ok: true } | { ok: false; reason: string }>("mutation", "draft:markResourceSent", {
    secret: toolSecret(),
    conversationId,
    plan,
  });
  if (!marked.ok || !marked.value.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  return speak({ ok: true, say });
}
