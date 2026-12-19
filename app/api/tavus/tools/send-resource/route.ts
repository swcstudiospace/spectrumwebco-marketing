import { createHash } from "node:crypto";
import { canonicalPlanId, cardPath, isPlanId, SAY, type DraftCard } from "@/convex/lib/draft";
import { site } from "@/lib/content";
import { must } from "@/lib/must";
import { mailBuildPlanPdf, mailCardLink, mailResource, mailResourceOverview } from "@/lib/mailers";
import { auMobile } from "@/lib/phone";
import {
  SMS_MAX_PER_CALL,

  sendSms,
  smsAllowed,
  smsConfig,
  smsFitsBudget,
  smsIdempotencyKey,
  smsPlanPdfText,
  smsQuietHours,
} from "@/lib/sms";
import { authorised, loadTool, readToolRequest, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OVERVIEW_KEY = "overview:how-we-build";
const CARD_KEY = "card";
const OVERVIEW_DECK = "how-we-build.pdf";

// D-04: sms-plan is the only in-call text kind. sms-card and sms-deck needed
// consent kinds that are never stored, so they always failed.
const SMS_KINDS: Record<string, { key: string; smsKind: string }> = {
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
  confirmedAt?: number;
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
  const body = await readToolRequest(request);
  if (!body.ok) return speak({ ok: false, reason: body.reason }, 413);
  const { conversationId, args } = body;
  // The PAL may still emit pre-rename ids; unknown ids stay raw and are refused below.
  const rawPlan = toolText(args.plan);
  const plan = canonicalPlanId(rawPlan) ?? rawPlan;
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
    return sendEmailKind(kind, plan, conversationId);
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
    let sent: boolean;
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
    let sent: boolean;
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
    let sent: boolean;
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
  let sent: boolean;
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
  if (consent.value?.stopped) return speak({ ok: false, reason: "stopped", say: SAY.smsStopped });
  if (!smsAllowed(consent.value, must(SMS_KINDS[kind], "sms kind").smsKind)) {
    return speak({ ok: false, reason: "consent", say: SAY.smsConsent });
  }
  // Per-booking opt-in (D-03, T6): this booking's checkbox, read through the
  // existing meetings:get query — draft:contactForResource stays on its
  // seven-field shape. Rows created before the field read as not opted in.
  const stored = await loadTool<{ smsOptIn?: boolean }>("query", "meetings:get", { secret: toolSecret(), id: meeting.id });
  if (!stored.ok) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  if (stored.value?.smsOptIn !== true) return speak({ ok: false, reason: "consent", say: SAY.smsConsent });
  // The plan link is dead without a stored, supported plan on the meeting's
  // draft (the PDF route 404s without draft.planId): refuse before quiet,
  // claiming or texting, telling Ming to pull up a build plan first — the
  // actionable blocker, not the hold.
  if (!canonicalPlanId(meeting.draft?.planId)) {
    return speak({ ok: false, reason: "plan", say: SAY.smsPlanMissing });
  }
  if (smsQuietHours()) return speak({ ok: false, reason: "quiet", say: SAY.smsQuiet });

  const key = must(SMS_KINDS[kind], "sms kind").key;
  if (meeting.resourcesSent.includes(key)) return speak({ ok: true, duplicate: true, say: SAY.smsDuplicate });
  if (meeting.resourcesSent.filter((entry) => entry.startsWith("sms:")).length >= SMS_MAX_PER_CALL) {
    return speak({ ok: false, reason: "limited", say: SAY.smsLimit });
  }

  const origin = (meeting.siteUrl || site.url).replace(/\/$/, "");
  const cardUrl = cardUrlFor(meeting, origin);
  // D-01 (amended): the sms-plan text ends with the literal SMS_OPTOUT_SUFFIX,
  // which Twilio sends as written, so the one-segment budget runs on this exact text.
  const text = cardUrl ? smsPlanPdfText(`${cardUrl}/plan.pdf`) : "";
  // The plan link must stay a single segment.
  const withinBudget = smsFitsBudget(text, 1);
  if (!text || !withinBudget) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  const config = smsConfig();
  if (!config) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  // CR-02: sms-plan shares its once-only marker with the automatic post-call
  // text through the invite-claim table under a plan-scoped meeting key, so
  // whichever path texts first wins and the other reads duplicate.
  const planClaimKey = `${meeting.id}:plan-pdf`;
  const planClaim = await loadTool<{ ok: boolean; duplicate: boolean }>("mutation", "sms:recordInviteSms", {
    secret: toolSecret(),
    meetingId: planClaimKey,
    phone: to,
  });
  // A failed claim sent nothing: answer the failure line. Only a
  // successful claim reporting a duplicate answers "already texted".
  if (!planClaim.ok || !planClaim.value.ok) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  if (planClaim.value.duplicate) return speak({ ok: true, duplicate: true, say: SAY.smsDuplicate });
  let sent: boolean;
  let blocked = false;
  try {
    const result = await sendSms(to, text, config, smsIdempotencyKey(kind, conversationId));
    sent = result.ok;
    blocked = !result.ok && result.blocked;
  } catch {
    sent = false;
  }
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
    // A provider block means the number opted out: record STOP the way the
    // invite and opt-in paths do. The visitor still hears the failure line.
    if (blocked) {
      await loadTool("mutation", "sms:recordStop", { secret: toolSecret(), phone: to }).catch(() => undefined);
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
