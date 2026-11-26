import { v } from "convex/values";
import { findMeetingByConversation } from "./lib/conversation";
import {
  cleanBeat,
  cleanFollowupWindow,
  isBeat,
  canonicalPlanId,
  isPreferenceChannel,
  isShapeChoice,
  PLAN_IDS,
  TEXT_MAX,
  type DraftCard,
} from "./lib/draft";
import { memoryOff, participantTag } from "./lib/tavus";
import { guard } from "./lib/guard";
import { mutation, query, type MutationCtx, type QueryCtx } from "./lib/fn";

async function byConversation(ctx: QueryCtx | MutationCtx, conversationId: string) {
  const found = await findMeetingByConversation(ctx, conversationId);
  return found?.meeting ?? null;
}

function mergeDraft(current: DraftCard | undefined, patch: DraftCard): DraftCard {
  return { ...current, ...patch };
}

// D-06: the chosen shape and the visitor's confirmation belong to the stored
// plan, so a plan switch drops them. Plan-agnostic beats (goal, constraints,
// candidate architecture, first slice, seen on screen, open question,
// preferences) stay. A Convex patch on the nested draft object replaces it,
// so deleting the keys removes them. Shared by setPlan and chooseShape so a
// stale confirmation from another plan can never survive a plan change and
// print as "What you confirmed" on the new plan's PDF and recap (T-29-18).
function withPlan(current: DraftCard | undefined, planId: string, patch: DraftCard): DraftCard {
  // A draft saved before the phase 59 rename holds the legacy id of the same plan: not a plan change.
  if (current?.planId && canonicalPlanId(current.planId) !== planId) {
    const kept: DraftCard = { ...current, planId };
    delete kept.shapeChoice;
    delete kept.confirmed;
    return { ...kept, ...patch };
  }
  return { ...current, ...patch, planId };
}

const PUBLIC_KEYS = [
  "goal",
  "constraints",
  "candidateArchitecture",
  "firstSlice",
  "openQuestion",
  "planId",
  "shapeChoice",
  "askNext",
  "splitA",
  "splitB",
  "observedOnScreen",
  "preferredContact",
  "preferredTimes",
  "confirmed",
] as const;

export const captureBeat = mutation({
  args: { secret: v.string(), conversationId: v.string(), beat: v.string(), text: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting) return { ok: false as const, reason: "missing" as const };
    if (!isBeat(args.beat)) return { ok: false as const, reason: "beat" as const };
    const cleaned = cleanBeat(args.text);
    if (!cleaned.ok) return { ok: false as const, reason: cleaned.reason };
    await ctx.db.patch(meeting._id, { draft: mergeDraft(meeting.draft, { [args.beat]: cleaned.text }) });
    return { ok: true as const, beat: args.beat, text: cleaned.text };
  },
});

export const readCard = query({
  args: { secret: v.string(), conversationId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await findMeetingByConversation(ctx, args.conversationId);
    if (!found) return { ok: false as const, reason: "missing" as const };
    const { meeting, channel } = found;
    const draft: DraftCard = {};
    for (const key of PUBLIC_KEYS) {
      const value = meeting.draft?.[key];
      if (value) draft[key] = value;
    }
    if (draft.planId) draft.planId = canonicalPlanId(draft.planId) ?? draft.planId;
    // The voice room runs on its own clock, so pace checks from that room must not use the intro call's end.
    const endsAt = channel === "voice" ? (meeting.voiceEndsAt ?? meeting.endsAt) : meeting.endsAt;
    return { ok: true as const, endsAt, draft };
  },
});

export const setPlan = mutation({
  args: { secret: v.string(), conversationId: v.string(), planId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const planId = canonicalPlanId(args.planId);
    if (!planId) return { ok: false as const, reason: "plan" as const };
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting) return { ok: false as const, reason: "missing" as const };
    await ctx.db.patch(meeting._id, { draft: withPlan(meeting.draft, planId, {}) });
    return { ok: true as const };
  },
});

export const chooseShape = mutation({
  args: { secret: v.string(), conversationId: v.string(), planId: v.string(), choice: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const planId = canonicalPlanId(args.planId);
    if (!planId) return { ok: false as const, reason: "plan" as const };
    if (!isShapeChoice(args.choice)) return { ok: false as const, reason: "choice" as const };
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting) return { ok: false as const, reason: "missing" as const };
    await ctx.db.patch(meeting._id, { draft: withPlan(meeting.draft, planId, { shapeChoice: args.choice }) });
    return { ok: true as const };
  },
});

export const noteSplit = mutation({
  args: {
    secret: v.string(),
    conversationId: v.string(),
    askNext: v.string(),
    positionA: v.string(),
    positionB: v.string(),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting) return { ok: false as const, reason: "missing" as const };
    const who = cleanBeat(args.askNext, 80);
    const left = cleanBeat(args.positionA);
    const right = cleanBeat(args.positionB);
    if (!who.ok || !left.ok || !right.ok) {
      const reason = [who, left, right].some((part) => !part.ok && part.reason === "blocked") ? "blocked" : "empty";
      return { ok: false as const, reason };
    }
    await ctx.db.patch(meeting._id, {
      draft: mergeDraft(meeting.draft, { askNext: who.text, splitA: left.text, splitB: right.text }),
    });
    return { ok: true as const };
  },
});

export const contactForResource = query({
  args: { secret: v.string(), conversationId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting) return null;
    return {
      id: meeting._id,
      name: meeting.name,
      email: meeting.email,
      phone: meeting.phone,
      cardToken: meeting.cardToken,
      resourcesSent: meeting.resourcesSent ?? [],
      siteUrl: meeting.siteUrl,
      draft: meeting.draft,
    };
  },
});

// The ledger keys send-resource writes: a plan deck (plan id), a plan PDF
// (pdf:<plan id>), the overview deck, the card link and the sms-plan and
// sms-invite texts. Anything else is refused, so a tool caller cannot grow
// the meeting row with arbitrary strings; the catalogue size bounds the
// ledger. The sms: keys are how the invite counts against SMS_MAX_PER_CALL.
const RESOURCE_KEYS: ReadonlySet<string> = new Set([
  ...PLAN_IDS,
  ...PLAN_IDS.map((id) => `pdf:${id}`),
  "overview:how-we-build",
  "card",
  "sms:plan",
  "sms:invite",
]);
export const RESOURCES_SENT_MAX = RESOURCE_KEYS.size;

export const markResourceSent = mutation({
  args: { secret: v.string(), conversationId: v.string(), plan: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    if (!RESOURCE_KEYS.has(args.plan)) return { ok: false as const, reason: "resource" as const };
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting) return { ok: false as const, reason: "missing" as const };
    const current = meeting.resourcesSent ?? [];
    const next = [...new Set([...current, args.plan])];
    // Legacy rows may hold keys outside today's catalogue; a new key never
    // pushes the ledger past the bound.
    if (!current.includes(args.plan) && next.length > RESOURCES_SENT_MAX) {
      return { ok: false as const, reason: "full" as const };
    }
    await ctx.db.patch(meeting._id, { resourcesSent: next });
    return { ok: true as const };
  },
});

export const notePreference = mutation({
  args: { secret: v.string(), conversationId: v.string(), channel: v.string(), windows: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting) return { ok: false as const, reason: "missing" as const };
    if (!isPreferenceChannel(args.channel)) return { ok: false as const, reason: "channel" as const };
    const cleaned = cleanFollowupWindow(args.windows, TEXT_MAX);
    if (!cleaned.ok) return { ok: false as const, reason: cleaned.reason };
    await ctx.db.patch(meeting._id, { draft: mergeDraft(meeting.draft, { preferredContact: args.channel, preferredTimes: cleaned.text }) });
    return { ok: true as const };
  },
});

export const observeScreen = mutation({
  args: { secret: v.string(), conversationId: v.string(), text: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting) return { ok: false as const, reason: "missing" as const };
    const cleaned = cleanBeat(args.text, TEXT_MAX);
    if (!cleaned.ok) return { ok: false as const, reason: cleaned.reason };
    await ctx.db.patch(meeting._id, { draft: mergeDraft(meeting.draft, { observedOnScreen: cleaned.text }) });
    return { ok: true as const };
  },
});

export const confirmCard = mutation({
  args: { secret: v.string(), conversationId: v.string(), text: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting) return { ok: false as const, reason: "missing" as const };
    const cleaned = cleanBeat(args.text, TEXT_MAX);
    if (!cleaned.ok) return { ok: false as const, reason: cleaned.reason };
    await ctx.db.patch(meeting._id, { draft: mergeDraft(meeting.draft, { confirmed: cleaned.text }) });
    return { ok: true as const };
  },
});

export const meetingForVoice = query({
  args: { secret: v.string(), conversationId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const meeting = await byConversation(ctx, args.conversationId);
    return meeting ? { id: meeting._id } : null;
  },
});

export const visitorTag = query({
  args: { secret: v.string(), conversationId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    // D-08: memory off keeps every call stateless, so no tag leaves Convex.
    if (memoryOff()) return null;
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting?.email || typeof meeting.emailVerifiedAt !== "number") return null;
    return { tag: await participantTag(meeting.email), id: meeting._id };
  },
});

export const publicCard = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    if (!/^[a-f0-9]{32}$/.test(args.token)) return null;
    const meeting = await ctx.db
      .query("meetings")
      .withIndex("by_card", (q) => q.eq("cardToken", args.token))
      .first();
    if (!meeting) return null;
    const card: Record<string, string> = {};
    for (const key of PUBLIC_KEYS) {
      const value = meeting.draft?.[key];
      if (value) card[key] = value;
    }
    // Drafts saved before the phase 59 rename keep the legacy plan id; every reader sees the canonical one.
    if (card.planId) card.planId = canonicalPlanId(card.planId) ?? card.planId;
    if (meeting.voiceUrl) card.voiceUrl = meeting.voiceUrl;
    return card;
  },
});
