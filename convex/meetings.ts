import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { action, internalAction, internalMutation, internalQuery, mutation, query, type ActionCtx, type MutationCtx } from "./lib/fn";
import { siteKey } from "./lib/keys";
import { guard } from "./lib/guard";
import { findMeetingByConversation } from "./lib/conversation";
import { BEATS, fillFromDraft, hasRecapCardContent, type DraftCard } from "./lib/draft";
import { SMS_MAX_PER_CALL, SMS_QUIET_END_HOUR, SMS_QUIET_START_HOUR, normalizeAuMobile, sydneyHour, smsAllowed } from "./lib/sms";
import { RECAP_EVENT, capTranscript, recapFields, sanitiseRecap, type Recap } from "./lib/recap";
import { AGENT } from "./lib/site";
import { ROOM_LEASE_MS } from "./lib/room";
import { findRoom, roomMarker, startRoom, tavusReady, voiceReady } from "./lib/tavus";

type Id = GenericId<"meetings">;

export const LEAD_MS = 60_000;
export const RETRY_MS = 30_000;
export const MAX_JOIN_ATTEMPTS = 4;
export const MAX_LIVE = 3;
export const EMAIL_LIMIT = 3;
export const IP_LIMIT = 5;
export const RECAP_WAIT_MS = 10 * 60_000;
export const RECAP_RETRY_MS = 10 * 60_000;
export const RECAP_LEASE_MS = 90_000;
export const MAX_RECAP_ATTEMPTS = 6;
// Post-email plan text retry window: never texts a visitor days later.
export const PLAN_SMS_MAX_AGE_MS = 2 * 24 * 3_600_000;
const DAY_MS = 24 * 3_600_000;
const SWEEP_CALL_BATCH = 200;
const ENDED_CALLS_CURSOR = "ended-calls";
const COMPLETED_MEETINGS_CURSOR = "completed-meetings";
const ACTIVE = ["requested", "scheduled", "joining", "live"] as const;
const isActive = (status: string) => (ACTIVE as readonly string[]).includes(status);

const ref = {
  get: makeFunctionReference<"query", { id: Id }, MeetingDoc | null>("meetings:getInternal"),
  create: makeFunctionReference<
    "mutation",
    CreateArgs,
    { ok: true; id: Id; existing?: boolean } | { ok: false; reason: "slot_taken" | "rate_limited" | "busy" }
  >("meetings:create"),
  patch: makeFunctionReference<"mutation", { id: Id; fields: Patch }, null>("meetings:patch"),
  claim: makeFunctionReference<"mutation", { id: Id }, MeetingDoc | null>("meetings:claimSummon"),
  fail: makeFunctionReference<"mutation", { id: Id; error: string }, boolean>("meetings:failSummon"),
  finish: makeFunctionReference<"mutation", { id: Id; conversationId?: string; roomUrl?: string; error?: string; claimedAt?: number }, { retry: boolean }>("meetings:finishSummon"),
  markUncertain: makeFunctionReference<"mutation", { id: Id }, { retry: boolean }>("meetings:markRoomUncertain"),
  clearUncertain: makeFunctionReference<"mutation", { id: Id }, null>("meetings:clearRoomUncertain"),
  taken: makeFunctionReference<"query", { from: number; to: number }, { start: number; end: number }[]>("meetings:takenInternal"),
  summon: makeFunctionReference<"action", { id: Id }, string>("meetings:summon"),
  notify: makeFunctionReference<"action", { id: Id; kind: "failed" | "recap" | "voice-recap" | "attendee-pdf" | "plan-sms" | "optin-sms" | "invite-sms" }, null>("meetings:notify"),
  sweep: makeFunctionReference<"mutation", { continuationCursor?: string }, { summoned: number; recapped: number }>("meetings:sweep"),
  sweepEndedCalls: makeFunctionReference<"mutation", Record<string, never>, null>("meetings:sweepEndedCalls"),
  remember: makeFunctionReference<"action", { id: Id; attempt?: number }, null>("memory:remember"),
};

type MeetingDoc = {
  _id: Id;
  _creationTime: number;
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
  siteUrl: string;
  ipHash?: string;
  status: "requested" | "scheduled" | "joining" | "live" | "completed" | "failed";
  // Room-only since the Meet fallback was removed: the intro call lives in the
  // Tavus browser room (roomUrl), never on a Calendar event or Meet link.
  tavusConversationId?: string;
  voiceConversationId?: string;
  voiceUrl?: string;
  voiceClaimedAt?: number;
  voiceStartsAt?: number;
  voiceEndsAt?: number;
  roomUrl?: string;
  roomClaimedAt?: number;
  roomUncertainAt?: number;
  cardToken?: string;
  emailKey?: string;
  emailVerifiedAt?: number;
  draft?: DraftCard;
  transcript?: { role: "user" | "assistant"; content: string }[];
  recap?: Recap;
  recapError?: string;
  recapDueAt?: number;
  recapClaimedAt?: number;
  recapAttempts?: number;
  attempts: number;
  joiningAt?: number;
  recapSentAt?: number;
  buildPlanPdfClaimedAt?: number;
  buildPlanPdfSentAt?: number;
  buildPlanPdfError?: string;
  buildPlanPdfAttempts?: number;
  buildPlanPdfDueAt?: number;
  planSmsSentAt?: number;
  planSmsAttempts?: number;
  planSmsDueAt?: number;
  voiceRecapError?: string;
  voiceRecapSentAt?: number;
  voiceRecapClaimedAt?: number;
  voiceRecapDueAt?: number;
  voiceRecapAttempts?: number;
  resourcesSent?: string[];
  perceptionAnalysis?: string;
  lastError: string;
  createdAt: number;
};

type CreateArgs = {
  name: string;
  email: string;
  phone?: string;
  // D-03: this booking's SMS opt-in checkbox, forwarded by the booking route.
  smsOptIn?: boolean;
  company?: string;
  topic: string;
  notes?: string;
  mode: "now" | "scheduled";
  startsAt: number;
  endsAt: number;
  timezone: string;
  siteUrl: string;
  ipHash?: string;
};

type Patch = Partial<Pick<MeetingDoc, "status" | "tavusConversationId" | "lastError">>;

const patchFields = v.object({
  status: v.optional(
    v.union(v.literal("requested"), v.literal("scheduled"), v.literal("joining"), v.literal("live"), v.literal("completed"), v.literal("failed")),
  ),
  tavusConversationId: v.optional(v.string()),
  lastError: v.optional(v.string()),
});

function newToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 300);

// At least one stored draft beat exists: the sweep's attendee leg mirrors
// the sendAttendeePdf email gate without importing server code.
function hasDraftBeat(draft: DraftCard | undefined): boolean {
  return BEATS.some((beat) => typeof draft?.[beat] === "string" && (draft[beat] ?? "").length > 0);
}

export const status = action({
  args: { secret: v.string() },
  handler: async (_ctx, args) => {
    guard(args.secret);
    return { tavus: tavusReady(), voice: voiceReady(), agent: AGENT };
  },
});

export const takenInternal = internalQuery({
  args: { from: v.number(), to: v.number() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("meetings")
      .withIndex("by_start", (q) => q.gte("startsAt", args.from - 24 * 3_600_000).lt("startsAt", args.to))
      .collect();
    return rows
      .filter((m) => isActive(m.status) && m.endsAt > args.from)
      .map((m) => ({ start: m.startsAt, end: m.endsAt }));
  },
});

export const busy = action({
  args: { secret: v.string(), from: v.number(), to: v.number() },
  handler: async (ctx, args) => {
    guard(args.secret);
    // Room-only: no Calendar freebusy. GOOGLE_* creds now gate Gmail inbound only.
    const taken = await ctx.runQuery(ref.taken, { from: args.from, to: args.to });
    return { busy: taken };
  },
});

export const create = internalMutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    smsOptIn: v.optional(v.boolean()),
    company: v.optional(v.string()),
    topic: v.string(),
    notes: v.optional(v.string()),
    mode: v.union(v.literal("now"), v.literal("scheduled")),
    startsAt: v.number(),
    endsAt: v.number(),
    timezone: v.string(),
    siteUrl: v.string(),
    ipHash: v.optional(v.string()),
  },
  handler: async (ctx, input) => {
    // Keyed in one normalised form, so the rate limit and the same-slot match cannot be dodged by case or spacing.
    const args = { ...input, email: input.email.trim().toLowerCase() };
    const now = Date.now();
    const mine = await ctx.db
      .query("meetings")
      .withIndex("by_email", (q) => q.eq("email", args.email).gt("createdAt", now - DAY_MS))
      .collect();
    const near =
      args.mode === "scheduled"
        ? await ctx.db
            .query("meetings")
            .withIndex("by_start", (q) => q.gte("startsAt", args.startsAt - DAY_MS).lt("startsAt", args.endsAt))
            .collect()
        : [];
    const same =
      args.mode === "scheduled"
        ? near.find((m) => m.email === args.email && m.mode === "scheduled" && m.startsAt === args.startsAt && isActive(m.status))
        : mine.find((m) => m.mode === "now" && isActive(m.status) && m.endsAt > now);
    if (same) {
      if (!same.cardToken) await ctx.db.patch(same._id, { cardToken: newToken() });
      // Latest-checkbox-wins (D-03), but only from the same phone: the
      // request matches on email and slot alone, so a different (or
      // missing) phone must not flip the stored opt-in (U-2). Both sides
      // normalise through the same helper, so formatting differences do
      // not block a genuine same-phone repeat.
      if (args.smsOptIn !== undefined && same.smsOptIn !== args.smsOptIn) {
        const asked = args.phone ? normalizeAuMobile(args.phone) : null;
        const stored = same.phone ? normalizeAuMobile(same.phone) : null;
        if (asked && stored && asked === stored) {
          await ctx.db.patch(same._id, { smsOptIn: args.smsOptIn });
        }
      }
      return { ok: true as const, id: same._id, existing: true };
    }
    if (mine.length >= EMAIL_LIMIT) return { ok: false as const, reason: "rate_limited" as const };
    const ipHash = args.ipHash;
    if (ipHash) {
      const fromIp = await ctx.db
        .query("meetings")
        .withIndex("by_ip", (q) => q.eq("ipHash", ipHash).gt("createdAt", now - DAY_MS))
        .take(IP_LIMIT);
      if (fromIp.length >= IP_LIMIT) return { ok: false as const, reason: "rate_limited" as const };
    }
    if (args.mode === "now") {
      const current = await ctx.db
        .query("meetings")
        .withIndex("by_start", (q) => q.gte("startsAt", now - 2 * 3_600_000).lte("startsAt", now + 2 * LEAD_MS))
        .collect();
      const inCall = current.filter(
        (m) =>
          m.endsAt > now &&
          (m.status === "joining" || m.status === "live" || (m.mode === "now" && (m.status === "requested" || m.status === "scheduled"))),
      );
      if (inCall.length >= MAX_LIVE) return { ok: false as const, reason: "busy" as const };
    } else {
      const clash = near.some((m) => m.mode === "scheduled" && isActive(m.status) && m.startsAt < args.endsAt && m.endsAt > args.startsAt);
      if (clash) return { ok: false as const, reason: "slot_taken" as const };
    }
    const id = await ctx.db.insert("meetings", {
      ...args,
      cardToken: newToken(),
      emailKey: newToken(),
      status: "scheduled",
      attempts: 0,
      lastError: "",
      createdAt: now,
    });
    return { ok: true as const, id };
  },
});

export const getInternal = internalQuery({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => ctx.db.get(args.id),
});

export const get = query({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    const meeting = id ? await ctx.db.get(id) : null;
    // The per-meeting email key is the visitor's proof of their email. No server reader of this query needs it, so it
    // is withheld. cardToken stays: sendPlanLinkText builds the visitor's link from it.
    return meeting ? { ...meeting, emailKey: undefined } : null;
  },
});

// Public-safe Build Plan source for the token-addressed PDF route: no
// secret, strict token shape, and only the fields the attendee document
// needs. Email, phone, transcript, recap and perception never leave Convex.
export const buildPlanForToken = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    if (!/^[a-f0-9]{32}$/.test(args.token)) return null;
    const meeting = await ctx.db
      .query("meetings")
      .withIndex("by_card", (q) => q.eq("cardToken", args.token))
      .first();
    if (!meeting) return null;
    return { name: meeting.name, planId: meeting.draft?.planId, draft: meeting.draft, siteUrl: meeting.siteUrl };
  },
});

// Post-call Build Plan link text: stamped only on provider success, so a
// failed text stays retryable while a sent one is never repeated. The
// confirm also records `sms:plan` in resourcesSent, so the automatic text
// counts in the same two-text per-call budget as the in-call card/deck/plan
// texts (and the in-call sms-plan duplicate check sees it).
export const markPlanSmsSent = mutation({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    if (!id) return null;
    const meeting = await ctx.db.get(id);
    if (!meeting) return null;
    const seen = new Set<string>(meeting.resourcesSent ?? []);
    seen.add("sms:plan");
    await ctx.db.patch(id, { planSmsSentAt: Date.now(), resourcesSent: [...seen] });
    return null;
  },
});

export const patch = internalMutation({
  args: { id: v.id("meetings"), fields: patchFields },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.fields);
    return null;
  },
});

export const claimSummon = internalMutation({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => {
    const m = await ctx.db.get(args.id);
    const now = Date.now();
    // D-01: the roomClaimedAt lease is the single conversation-creation lease
    // shared with the visitor join (claimRoom stamps the same field), and a
    // stored roomUrl means the room already exists. Either blocks a second
    // paid Tavus conversation; the lease expiry is the recovery.
    if (!m || m.status !== "scheduled" || m.tavusConversationId || m.roomUrl || (m.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS) return null;
    if (m.attempts > 0 && m.joiningAt && now - m.joiningAt < RETRY_MS) return null;
    await ctx.db.patch(args.id, { status: "joining", joiningAt: now, attempts: m.attempts + 1, roomClaimedAt: now });
    // WR-01: hand the stamped lease back so the caller clears exactly this
    // claim — a stale attempt must never wipe a newer attempt's lease.
    return { ...m, status: "joining" as const, attempts: m.attempts + 1, roomClaimedAt: now };
  },
});

export const finishSummon = internalMutation({
  args: { id: v.id("meetings"), conversationId: v.optional(v.string()), roomUrl: v.optional(v.string()), error: v.optional(v.string()), claimedAt: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const m = await ctx.db.get(args.id);
    if (!m) return { retry: false };
    // WR-01: clear exactly the caller's claim, mirroring releaseVoiceRecap —
    // a stale attempt whose lease already lapsed and was re-claimed keeps the
    // newer attempt's lease intact.
    const release = m.roomClaimedAt === args.claimedAt ? { roomClaimedAt: undefined as undefined } : {};
    if (args.conversationId) {
      // D-02: the visitor's room wins. Never overwrite a different stored
      // conversation id (saveRoom already put a person in that room); the
      // losing summon no-ops. The losing conversation ends on its own
      // participant_absent_timeout.
      if (m.tavusConversationId && m.tavusConversationId !== args.conversationId) {
        if (Object.keys(release).length) await ctx.db.patch(args.id, release);
        return { retry: false };
      }
      await ctx.db.patch(args.id, {
        status: "live",
        tavusConversationId: args.conversationId,
        ...(args.roomUrl ? { roomUrl: args.roomUrl } : {}),
        ...release,
        // A stored room resolves any uncertainty: the canonical room exists.
        roomUncertainAt: undefined,
        lastError: "",
      });
      return { retry: false };
    }
    const retry = m.attempts < MAX_JOIN_ATTEMPTS && Date.now() < m.endsAt - 2 * 60_000;
    // Clearing the caller's lease lets the retry (or the visitor join) claim
    // at once; the RETRY_MS brake still paces the summon path.
    await ctx.db.patch(args.id, { status: retry ? "scheduled" : "failed", lastError: args.error ?? "unknown", ...release });
    return { retry };
  },
});

// An ambiguous room creation: the create request timed out (or the reconcile
// lookup failed), so the room may exist without an id. The lease is kept and
// the row is marked uncertain with the same attempt bounds as a failure; the
// next claim reconciles against Tavus instead of creating blindly. Status
// returns to scheduled under the live lease, so nothing creates again before
// the lease expires.
export const markRoomUncertain = internalMutation({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => {
    const m = await ctx.db.get(args.id);
    if (!m) return { retry: false };
    const retry = m.attempts < MAX_JOIN_ATTEMPTS && Date.now() < m.endsAt - 2 * 60_000;
    await ctx.db.patch(args.id, { roomUncertainAt: Date.now(), status: retry ? "scheduled" : "failed", lastError: "tavus_timeout" });
    return { retry };
  },
});

export const clearRoomUncertain = internalMutation({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { roomUncertainAt: undefined });
    return null;
  },
});

export const failSummon = internalMutation({
  args: { id: v.id("meetings"), error: v.string() },
  handler: async (ctx, args) => {
    const m = await ctx.db.get(args.id);
    if (!m || m.status !== "scheduled") return false;
    await ctx.db.patch(args.id, { status: "failed", lastError: args.error });
    await ctx.scheduler.runAfter(0, ref.notify, { id: args.id, kind: "failed" });
    return true;
  },
});

// Room-only summon: Ming opens the Tavus browser room (via startRoom) instead of
// joining a Meet. The room URL lands on the meeting so the draft-notes page rejoins
// the same room; the transcript/recap/webhook pipeline is transport-agnostic.
async function summonMeeting(ctx: ActionCtx, id: Id): Promise<"joined" | "skipped" | "failed"> {
  if (!tavusReady()) return (await ctx.runMutation(ref.fail, { id, error: "tavus_not_configured" })) ? "failed" : "skipped";
  const meeting = await ctx.runMutation(ref.claim, { id });
  if (!meeting) return "skipped";
  // An earlier attempt may have created the room before its reply was lost:
  // reconcile against Tavus before creating again.
  if (meeting.roomUncertainAt) {
    let found: { id: string; url: string } | null = null;
    let lookedUp = false;
    try {
      found = await findRoom(roomMarker(String(id)));
      lookedUp = true;
    } catch (err) {
      console.error("meetings room lookup failed", { id, error: errorText(err) });
    }
    if (!lookedUp) {
      // Still uncertain: create nothing, keep the lease, retry after the lease.
      const uncertain = await ctx.runMutation(ref.markUncertain, { id });
      if (uncertain.retry) await ctx.scheduler.runAfter(ROOM_LEASE_MS, ref.summon, { id });
      else await ctx.scheduler.runAfter(0, ref.notify, { id, kind: "failed" });
      return "failed";
    }
    if (found) {
      // Adopt the room this meeting already owns through the existing finish
      // path and winner rules. No create.
      await ctx.runMutation(ref.finish, { id, conversationId: found.id, roomUrl: found.url, claimedAt: meeting.roomClaimedAt });
      return "joined";
    }
    await ctx.runMutation(ref.clearUncertain, { id });
  }
  const base = (process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "");
  try {
    const conversation = await startRoom({
      name: meeting.name,
      email: meeting.email,
      company: meeting.company,
      topic: meeting.topic,
      notes: meeting.notes,
      mode: meeting.mode,
      startsAt: meeting.startsAt,
      endsAt: meeting.endsAt,
      timezone: meeting.timezone,
      meetingId: String(id),
      verified: typeof meeting.emailVerifiedAt === "number",
      callbackUrl: `${base}/api/tavus/webhook?key=${await siteKey("tavus-webhook")}`,
      maxSeconds: Math.max(600, Math.min(3600, Math.round((meeting.endsAt - Math.max(Date.now(), meeting.startsAt)) / 1000) + 300)),
    });
    await ctx.runMutation(ref.finish, { id, conversationId: conversation.id, roomUrl: conversation.url, claimedAt: meeting.roomClaimedAt });
    return "joined";
  } catch (err) {
    const error = errorText(err);
    console.error("meetings summon failed", { id, attempt: meeting.attempts, error });
    if (err instanceof Error && err.message === "tavus_timeout") {
      // Uncertain, not failed: the room may exist without an id. Keep the
      // lease, record the uncertainty, and retry after the lease lapses.
      const uncertain = await ctx.runMutation(ref.markUncertain, { id });
      if (uncertain.retry) await ctx.scheduler.runAfter(ROOM_LEASE_MS, ref.summon, { id });
      else await ctx.scheduler.runAfter(0, ref.notify, { id, kind: "failed" });
      return "failed";
    }
    const { retry } = await ctx.runMutation(ref.finish, { id, error, claimedAt: meeting.roomClaimedAt });
    if (retry) await ctx.scheduler.runAfter(RETRY_MS, ref.summon, { id });
    else await ctx.scheduler.runAfter(0, ref.notify, { id, kind: "failed" });
    return "failed";
  }
}

export const summon = internalAction({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => summonMeeting(ctx, args.id),
});

async function arrange(ctx: ActionCtx, meeting: MeetingDoc) {
  if (!tavusReady()) {
    await ctx.runMutation(ref.patch, { id: meeting._id, fields: { lastError: "tavus_not_configured" } });
    return;
  }
  if (meeting.mode === "now") {
    await summonMeeting(ctx, meeting._id);
    return;
  }
  await ctx.scheduler.runAt(Math.max(Date.now(), meeting.startsAt - LEAD_MS), ref.summon, { id: meeting._id });
}

export const book = action({
  args: {
    secret: v.string(),
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    smsOptIn: v.optional(v.boolean()),
    company: v.optional(v.string()),
    topic: v.string(),
    notes: v.optional(v.string()),
    mode: v.union(v.literal("now"), v.literal("scheduled")),
    startsAt: v.number(),
    endsAt: v.number(),
    timezone: v.string(),
    siteUrl: v.string(),
    ipHash: v.optional(v.string()),
  },
  handler: async (ctx, { secret, ...rest }) => {
    guard(secret);
    const created = await ctx.runMutation(ref.create, rest);
    if (!created.ok) return { ok: false as const, reason: created.reason };
    const meeting = await ctx.runQuery(ref.get, { id: created.id });
    if (meeting) await arrange(ctx, meeting);
    const final = await ctx.runQuery(ref.get, { id: created.id });
    return {
      ok: true as const,
      id: created.id as string,
      status: final?.status ?? "scheduled",
      cardToken: final?.cardToken ?? "",
      emailKey: final?.emailKey ?? "",
      error: final?.lastError ?? "",
      existing: created.existing === true,
    };
  },
});

export const notify = internalAction({
  args: { id: v.id("meetings"), kind: v.union(v.literal("failed"), v.literal("recap"), v.literal("voice-recap"), v.literal("attendee-pdf"), v.literal("plan-sms"), v.literal("optin-sms"), v.literal("invite-sms")) },
  handler: async (ctx, args) => {
    const meeting = await ctx.runQuery(ref.get, { id: args.id });
    if (!meeting) return null;
    const base = (process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "");
    try {
      const res = await fetch(`${base}/api/meetings/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-site-key": await siteKey("notify") },
        body: JSON.stringify({ id: args.id, kind: args.kind }),
      });
      if (!res.ok) console.error("meetings notify rejected", { id: args.id, status: res.status });
    } catch (err) {
      console.error("meetings notify failed", { id: args.id, error: errorText(err) });
    }
    return null;
  },
});

export const tavusEvent = mutation({
  args: {
    secret: v.string(),
    conversationId: v.string(),
    event: v.string(),
    transcript: v.optional(v.array(v.object({ role: v.union(v.literal("user"), v.literal("assistant")), content: v.string() }))),
    recap: v.optional(recapFields),
    recapError: v.optional(v.string()),
    perception: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await findMeetingByConversation(ctx, args.conversationId);
    if (!found) return null;
    const { meeting, channel } = found;
    // Phone calls are keyed by their xAI call id and never arrive through Tavus. An event naming one is ignored rather
    // than read as an intro-call event.
    if (channel === "phone") return { duplicate: false, recap: false, channel, meeting };
    if (channel === "voice") {
      // The audio-only follow-up never touches the intro transcript, recap or status. Like the intro path, one callback
      // claims the send for RECAP_LEASE_MS before the email goes out, so a transcript and a recap arriving together
      // cannot both mail; a failed send is retried by the sweep after voiceRecapDueAt, bounded by voiceRecapAttempts.
      const now = Date.now();
      const duplicate = Boolean(meeting.voiceRecapSentAt);
      const claimable = !duplicate && (meeting.voiceRecapClaimedAt ?? 0) <= now - RECAP_LEASE_MS;
      if (args.event === "application.transcription_ready") {
        // D-05: mirror of the meet branch. The transcript is stored; when the
        // analysis already landed it sends straight away when claimable,
        // otherwise the sweep's transcript-only fallback is armed — the due
        // date is stamped only if unset, and nothing sends yet.
        const incoming = capTranscript(args.transcript ?? []);
        // An empty transcript records arrival (the sweep's fallback gate) but never locks the field: a later event
        // with real turns replaces it. Stored turns are never replaced.
        const store = !meeting.voiceTranscript || (incoming.turns.length > 0 && !meeting.voiceTranscript.length);
        const voiceTranscript = store ? incoming.turns : (meeting.voiceTranscript ?? []);
        const analysed = Boolean(meeting.voiceRecap || meeting.voiceRecapError);
        const send = analysed && claimable;
        const fields = {
          ...(store ? { voiceTranscript } : {}),
          ...(store && incoming.truncated ? { voiceTranscriptTruncated: true } : {}),
          ...(send ? { voiceRecapClaimedAt: now } : {}),
          ...(!meeting.voiceRecapDueAt ? { voiceRecapDueAt: now + RECAP_WAIT_MS } : {}),
        };
        if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);
        return { duplicate, recap: send, channel, meeting: { ...meeting, ...fields, voiceTranscript } };
      }
      if (args.event === RECAP_EVENT) {
        const voiceRecap = meeting.voiceRecap ?? fillFromDraft(sanitiseRecap(args.recap), meeting.draft);
        const voiceRecapError = voiceRecap ? undefined : (meeting.voiceRecapError ?? args.recapError ?? "recap_empty");
        const send = Boolean(meeting.voiceTranscript) && claimable;
        const fields = {
          ...(voiceRecap && !meeting.voiceRecap ? { voiceRecap } : {}),
          ...(voiceRecapError && !meeting.voiceRecapError ? { voiceRecapError } : {}),
          ...(send ? { voiceRecapClaimedAt: now } : {}),
        };
        if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);
        return { duplicate, recap: send, channel, meeting: { ...meeting, ...fields } };
      }
      return { duplicate: false, recap: false, channel, meeting };
    }
    const now = Date.now();
    const claimable = (m: { recapSentAt?: number; recapClaimedAt?: number }) => !m.recapSentAt && (m.recapClaimedAt ?? 0) <= now - RECAP_LEASE_MS;
    if (args.event === "application.transcription_ready") {
      const incoming = capTranscript(args.transcript ?? []);
      const arrived = meeting.transcript !== undefined;
      // An empty transcript records arrival (status, the sweep's fallback gate) but never locks the field: a later
      // event with real turns replaces it. Stored turns are never replaced.
      const store = !arrived || (incoming.turns.length > 0 && !meeting.transcript?.length);
      const transcript = store ? incoming.turns : (meeting.transcript ?? []);
      const analysed = Boolean(meeting.recap || meeting.recapError);
      const send = analysed && claimable(meeting);
      const fields = {
        ...(store ? { transcript } : {}),
        ...(store && incoming.truncated ? { transcriptTruncated: true } : {}),
        ...(!arrived ? { status: "completed" as const } : {}),
        ...(send ? { recapClaimedAt: now } : {}),
        ...(!arrived || send ? { recapDueAt: now + (analysed ? RECAP_RETRY_MS : RECAP_WAIT_MS) } : {}),
      };
      if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);
      // D-01: the post-call writer runs after this mutation commits, so the
      // recap and attendee sends never wait on Hindsight. It runs on first
      // arrival and again when real turns replace an empty arrival; a
      // duplicate transcription_ready never schedules another write.
      if (store) await ctx.scheduler.runAfter(0, ref.remember, { id: meeting._id });
      return { duplicate: Boolean(meeting.recapSentAt), recap: send, channel, meeting: { ...meeting, ...fields, transcript, status: "completed" as const } };
    }
    if (args.event === RECAP_EVENT) {
      const recap = meeting.recap ?? fillFromDraft(sanitiseRecap(args.recap), meeting.draft);
      const recapError = recap ? undefined : (meeting.recapError ?? args.recapError ?? "recap_empty");
      const send = Boolean(meeting.transcript) && claimable(meeting);
      const fields = {
        ...(recap && !meeting.recap ? { recap } : {}),
        ...(recapError && !meeting.recapError ? { recapError } : {}),
        ...(send ? { recapClaimedAt: now, recapDueAt: now + RECAP_RETRY_MS } : {}),
      };
      if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);
      return { duplicate: Boolean(meeting.recapSentAt), recap: send, channel, meeting: { ...meeting, ...fields } };
    }
    if (args.event === "application.perception_analysis" && args.perception) {
      const perceptionAnalysis = meeting.perceptionAnalysis ?? args.perception;
      if (!meeting.perceptionAnalysis) await ctx.db.patch(meeting._id, { perceptionAnalysis });
      return { duplicate: false, recap: false, channel, meeting: { ...meeting, perceptionAnalysis } };
    }
    if (args.event === "system.shutdown" && meeting.status === "live") {
      await ctx.db.patch(meeting._id, { status: "completed" });
    }
    return { duplicate: false, recap: false, channel, meeting };
  },
});

export const markVoiceRecapSent = mutation({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    if (id) await ctx.db.patch(id, { voiceRecapSentAt: Date.now() });
    return null;
  },
});

// A failed voice recap email hands the send back, so Tavus's retry can mail even inside the lease. Only the claim that
// send held is cleared: a newer callback that claimed after the lease lapsed keeps its claim while its email goes out.
export const releaseVoiceRecap = mutation({
  args: { secret: v.string(), id: v.string(), claimedAt: v.number() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    const meeting = id ? await ctx.db.get(id) : null;
    if (meeting && meeting.voiceRecapClaimedAt === args.claimedAt) await ctx.db.patch(meeting._id, { voiceRecapClaimedAt: undefined });
    return null;
  },
});

export const markRecapSent = mutation({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    if (id) await ctx.db.patch(id, { recapSentAt: Date.now() });
    return null;
  },
});

// Post-call Build Plan PDF for the attendee: the same claim-then-confirm
// shape as the owner recap. claimBuildPlanPdf stamps a lease before the
// email goes out so a duplicate webhook and a sweep retry collapse to one
// sender; markBuildPlanPdfSent is sticky once the mail lands; a failed send
// hands the claim back via releaseBuildPlanPdf so the next retry can claim
// again. Only the claim the failing send held is cleared.
export const claimBuildPlanPdf = mutation({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    const meeting = id ? await ctx.db.get(id) : null;
    if (!meeting) return { claimed: false as const, duplicate: false as const, claimedAt: 0 };
    if (meeting.buildPlanPdfSentAt) return { claimed: false as const, duplicate: true as const, claimedAt: 0 };
    // D-07: a sent-but-unconfirmed email (the mail landed; only the marker
    // write failed) is never claimed again — a retry falls through to the
    // link text instead of resending.
    if (meeting.buildPlanPdfError === "sent_unconfirmed")
      return { claimed: false as const, duplicate: true as const, claimedAt: 0 };
    const now = Date.now();
    // The lease is returned so the holder releases exactly what it stamped;
    // no re-read is needed on the failure path (WR-03).
    if ((meeting.buildPlanPdfClaimedAt ?? 0) > now - RECAP_LEASE_MS)
      return { claimed: false as const, duplicate: false as const, claimedAt: 0 };
    await ctx.db.patch(meeting._id, { buildPlanPdfClaimedAt: now });
    return { claimed: true as const, duplicate: false as const, claimedAt: now };
  },
});
export const markBuildPlanPdfSent = mutation({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    if (id) await ctx.db.patch(id, { buildPlanPdfSentAt: Date.now(), buildPlanPdfDueAt: undefined });
    return null;
  },
});

// The optional error records a landed-but-unconfirmed send (WR-01): the mail
// went out but the sent marker write failed, so the sweep must not resend.
// A plain mail failure releases without an error and stays retryable.
export const releaseBuildPlanPdf = mutation({
  args: { secret: v.string(), id: v.string(), claimedAt: v.number(), error: v.optional(v.string()) },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    const meeting = id ? await ctx.db.get(id) : null;
    if (meeting && meeting.buildPlanPdfClaimedAt === args.claimedAt) {
      await ctx.db.patch(meeting._id, {
        buildPlanPdfClaimedAt: undefined,
        ...(args.error ? { buildPlanPdfError: args.error } : {}),
      });
    }
    return null;
  },
});

export const sweep = internalMutation({
  args: { continuationCursor: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const now = Date.now();
    let summoned = 0;
    const completedCycle = await ctx.db
      .query("sweepCursors")
      .withIndex("by_name", (q) => q.eq("name", COMPLETED_MEETINGS_CURSOR))
      .unique();
    if (args.continuationCursor && completedCycle?.cursor !== args.continuationCursor) return { summoned, recapped: 0 };
    if (!args.continuationCursor) {
    const due = await ctx.db
      .query("meetings")
      .withIndex("by_status_start", (q) => q.eq("status", "scheduled").lte("startsAt", now + LEAD_MS))
      .take(50);
    for (const m of due) {
      if (m.endsAt + 15 * 60_000 < now) {
        await ctx.db.patch(m._id, { status: "failed", lastError: m.lastError || "missed_window" });
        await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "failed" });
        continue;
      }
      // D-01: a live lease means the visitor join or a summon claim is in
      // flight — do not schedule a second conversation. The lease expiry is
      // the recovery; the stalled-joining leg below already waits 3 min.
      if ((m.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS) continue;
      // Room-only: summon when no room exists yet. (Legacy "requested" rows from the
      // Calendar era fail closed below instead of provisioning a Meet.)
      if (!m.tavusConversationId && !m.roomUrl) {
        await ctx.scheduler.runAfter(0, ref.summon, { id: m._id });
        summoned++;
      }
    }
    const joining = await ctx.db.query("meetings").withIndex("by_status_start", (q) => q.eq("status", "joining")).take(50);
    for (const m of joining) {
      if ((m.joiningAt ?? 0) < now - 3 * 60_000) {
        await ctx.db.patch(m._id, { status: "scheduled", lastError: m.lastError || "join_stalled" });
        await ctx.scheduler.runAfter(0, ref.summon, { id: m._id });
        summoned++;
      }
    }
    const live = await ctx.db.query("meetings").withIndex("by_status_start", (q) => q.eq("status", "live")).take(50);
    for (const m of live) {
      if (m.endsAt + 45 * 60_000 < now) await ctx.db.patch(m._id, { status: "completed" });
    }
    }
    let recapped = 0;
    // Each transaction handles one page; continuations promptly finish the
    // cycle rather than waiting one cron interval per page.
    const completedWindow = completedCycle?.windowStart ?? now - 2 * DAY_MS;
    const completedPage = await ctx.db
      .query("meetings")
      .withIndex("by_status_start", (q) => q.eq("status", "completed").gte("startsAt", completedWindow))
      .order("desc")
      .paginate({ cursor: completedCycle?.cursor ?? null, numItems: 100 });
    // A long-running cycle must not extend the existing two-day retry window.
    const completed = completedPage.page.filter((m) => m.startsAt >= now - 2 * DAY_MS);
    const completedNext = completedPage.isDone
      ? { cursor: undefined, windowStart: now - 2 * DAY_MS }
      : { cursor: completedPage.continueCursor, windowStart: completedWindow };
    if (completedCycle) await ctx.db.patch(completedCycle._id, { ...completedNext, updatedAt: now });
    else await ctx.db.insert("sweepCursors", { name: COMPLETED_MEETINGS_CURSOR, ...completedNext, updatedAt: now });
    if (!completedPage.isDone) {
      await ctx.scheduler.runAfter(0, ref.sweep, { continuationCursor: completedPage.continueCursor });
    }
    for (const m of completed) {
      if (!m.transcript || m.recapSentAt || !m.recapDueAt || m.recapDueAt > now) continue;
      // IN-03: arrival gates the fallback, and content decides whether there
      // is anything to send — transcript turns, a stored recap, or any card
      // field the owner recap renders (hasRecapCardContent shares its field
      // list with the email's cardFrom, so the two can't drift).
      if (!m.transcript.length && !m.recap && !hasRecapCardContent(m.draft, m.voiceUrl)) continue;
      if ((m.recapAttempts ?? 0) >= MAX_RECAP_ATTEMPTS || (m.recapClaimedAt ?? 0) > now - RECAP_LEASE_MS) continue;
      await ctx.db.patch(m._id, { recapClaimedAt: now, recapDueAt: now + RECAP_RETRY_MS, recapAttempts: (m.recapAttempts ?? 0) + 1 });
      await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "recap" });
      recapped++;
    }
    // Voice recap fallback (D-05): field-for-field mirror of the intro leg
    // over the same completed meetings — a voice room is a follow-up after
    // the intro, so waiting for the intro to complete is accepted. Past
    // voiceRecapDueAt the sweep sends the transcript-only variant through
    // the voice-recap notify kind (voice only, never the attendee PDF),
    // bounded by MAX_RECAP_ATTEMPTS through voiceRecapAttempts.
    for (const m of completed) {
      if (!m.voiceTranscript || m.voiceRecapSentAt || !m.voiceRecapDueAt || m.voiceRecapDueAt > now) continue;
      // IN-03: arrival gates the fallback; draft beats belong to the intro
      // call and can't be attributed to the voice room, so only voice turns
      // or a stored voice recap count as reportable.
      if (!m.voiceTranscript.length && !m.voiceRecap) continue;
      if ((m.voiceRecapAttempts ?? 0) >= MAX_RECAP_ATTEMPTS || (m.voiceRecapClaimedAt ?? 0) > now - RECAP_LEASE_MS) continue;
      await ctx.db.patch(m._id, { voiceRecapClaimedAt: now, voiceRecapDueAt: now + RECAP_RETRY_MS, voiceRecapAttempts: (m.voiceRecapAttempts ?? 0) + 1 });
      await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "voice-recap" });
    }
    // Attendee Build Plan PDF retry (CR-01): bounded like the owner recap and
    // independent of it — an owner-recap-done meeting still retries its
    // attendee email. It schedules the attendee-only `attendee-pdf` notify
    // kind, which runs sendAttendeePdf alone: the owner `recap` handler, its
    // recapDueAt wait and its claim are never reached by an attendee retry,
    // so the two loops can never schedule two owner sends. The email gate
    // inside still skips meetings with no email, plan or content. A
    // landed-but-unconfirmed send (WR-01, buildPlanPdfError) never
    // reschedules.
    for (const m of completed) {
      if (!m.draft?.planId || m.buildPlanPdfSentAt || m.buildPlanPdfError) continue;
      if (!m.transcript?.length && !hasDraftBeat(m.draft)) continue;
      if ((m.buildPlanPdfAttempts ?? 0) >= MAX_RECAP_ATTEMPTS) continue;
      if ((m.buildPlanPdfClaimedAt ?? 0) > now - RECAP_LEASE_MS) continue;
      if (m.buildPlanPdfDueAt != null && m.buildPlanPdfDueAt > now) continue;
      await ctx.db.patch(m._id, {
        buildPlanPdfDueAt: now + RECAP_RETRY_MS,
        buildPlanPdfAttempts: (m.buildPlanPdfAttempts ?? 0) + 1,
      });
      await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "attendee-pdf" });
    }
    // Build Plan link text retry through the `plan-sms` notify kind (text only,
    // never resends the email). Two independent sources feed it:
    //   1. Completed meetings whose attendee email landed (buildPlanPdfSentAt
    //      or WR-01 "sent_unconfirmed").
    //   2. Ended outbound phone calls, selected from outboundCalls by status
    //      — never from the video meeting's status. bindPhoneCall / finishOutbound
    //      only touch the phone row, so a successful phone after a failed video
    //      booking still retries, and a completed booking whose phone call is
    //      still live cannot enter until the call ends.
    // Bounded by attempts and age; quiet hours and permanent ineligibility
    // (STOP, no `plan` consent, budget already used) hold without consuming an
    // attempt. Consent/budget pre-checks mirror the send path.
    for (const m of completed) {
      const emailLanded = Boolean(m.buildPlanPdfSentAt) || m.buildPlanPdfError === "sent_unconfirmed";
      if (!emailLanded) continue;
      await schedulePlanSmsRetry(ctx, now, m, m.endsAt);
    }
    if (!args.continuationCursor) {
    // A separate transaction owns the other pagination cursor: Convex permits
    // only one paginated query per function execution.
    await ctx.scheduler.runAfter(0, ref.sweepEndedCalls, {});
    // Legacy "requested" rows predate room-only booking (no Calendar step creates them
    // anymore): fail them closed once the window passes instead of provisioning.
    const requested = await ctx.db.query("meetings").withIndex("by_status_start", (q) => q.eq("status", "requested")).take(50);
    for (const m of requested) {
      if (m.endsAt < now) await ctx.db.patch(m._id, { status: "failed", lastError: m.lastError || "never_provisioned" });
    }
    }
    return { summoned, recapped };
  },
});

async function schedulePlanSmsRetry(ctx: MutationCtx, now: number, m: MeetingDoc, anchorAt: number) {
      if (m.planSmsSentAt) return;
      if ((m.resourcesSent ?? []).includes("sms:plan")) return;
      if (!m.draft?.planId || !m.phone) return;
      if ((m.planSmsAttempts ?? 0) >= MAX_RECAP_ATTEMPTS) return;
      // Deliberate at-most-once trade-off: if ANY claim row exists for the
      // shared plan key — in flight, confirmed, or stuck — this pass cannot
      // know whether the text went out, so it skips silently without spending
      // an attempt, writing a marker, or logging.
      const planClaim = await ctx.db
        .query("smsInvites")
        .withIndex("by_meeting", (q) => q.eq("meetingId", `${m._id}:plan-pdf`))
        .first();
      if (planClaim) return;
      if ((m.resourcesSent ?? []).filter((entry) => entry.startsWith("sms:")).length >= SMS_MAX_PER_CALL) return;
      const to = normalizeAuMobile(m.phone);
      if (!to) return;
      const consent = await ctx.db
        .query("smsConsents")
        .withIndex("by_phone", (q) => q.eq("phone", to))
        .first();
      if (!smsAllowed(consent, "plan")) return;
      if (m.smsOptIn !== true) return;
      // Retry window anchors on the call/email, never the booking.
      if (now - (m.buildPlanPdfSentAt ?? m.buildPlanPdfClaimedAt ?? anchorAt) > PLAN_SMS_MAX_AGE_MS) return;
      if ((m.planSmsDueAt ?? 0) > now) return;
      const hour = sydneyHour(now);
      if (hour === null || hour >= SMS_QUIET_START_HOUR || hour < SMS_QUIET_END_HOUR) return;
      if ((m.buildPlanPdfClaimedAt ?? 0) > now - RECAP_LEASE_MS) return;
      await ctx.db.patch(m._id, {
        planSmsDueAt: now + RECAP_RETRY_MS,
        planSmsAttempts: (m.planSmsAttempts ?? 0) + 1,
      });
      await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "plan-sms" });
}

export const sweepEndedCalls = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    // Ended calls, newest first, one page of SWEEP_CALL_BATCH per run. Convex allows one .paginate() per function
    // execution, so the saved cursor carries the walk from run to run. A cycle fixes its window start when it begins,
    // so the query and the cursor stay valid together. When a cycle finishes, the next one starts at the newest calls.
    const phoneSeen = new Set<string>();
    const cycle = await ctx.db
      .query("sweepCursors")
      .withIndex("by_name", (q) => q.eq("name", ENDED_CALLS_CURSOR))
      .unique();
    const windowStart = cycle?.windowStart ?? now - 2 * DAY_MS;
    const page = await ctx.db
      .query("outboundCalls")
      .withIndex("by_status_updated", (q) => q.eq("status", "ended").gte("updatedAt", windowStart))
      .order("desc")
      .paginate({ cursor: cycle?.cursor ?? null, numItems: SWEEP_CALL_BATCH });
    for (const call of page.page) {
      if (phoneSeen.has(call.meetingId)) continue;
      phoneSeen.add(call.meetingId);
      const id = ctx.db.normalizeId("meetings", call.meetingId);
      const m = id ? await ctx.db.get(id) : null;
      if (!m) continue;
      await schedulePlanSmsRetry(ctx, now, m, call.updatedAt);
    }
    const next = page.isDone
      ? { cursor: undefined, windowStart: now - 2 * DAY_MS }
      : { cursor: page.continueCursor, windowStart };
    if (cycle) await ctx.db.patch(cycle._id, { ...next, updatedAt: now });
    else await ctx.db.insert("sweepCursors", { name: ENDED_CALLS_CURSOR, ...next, updatedAt: now });
    return null;
  },
});
