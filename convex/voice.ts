import { outboundBlock, outboundStillOpen } from "./lib/outbound";
import { nextSmsWindow, normalizeAuMobile, SMS_QUIET_END_HOUR, SMS_QUIET_START_HOUR, sydneyHour } from "./lib/sms";
import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { action, internalMutation, mutation, type ActionCtx, type MutationCtx } from "./lib/fn";
import { siteKey } from "./lib/keys";
import { startConsentedVoice } from "./lib/tavus";

type Id = GenericId<"meetings">;

type Meeting = {
  _id: Id;
  name: string;
  email: string;
  company?: string;
  topic: string;
  notes?: string;
  mode: "now" | "scheduled";
  startsAt: number;
  endsAt: number;
  timezone: string;
  siteUrl: string;
  // Whether the originating meeting was email-verified when claimed;
  // the voice room never marks verification itself.
  verified: boolean;
};

// A claim older than this is treated as abandoned (the action died between claim and save), so the next request may create the room.
export const VOICE_LEASE_MS = 90_000;

type Claim = { state: "missing" } | { state: "open"; url: string } | { state: "pending" } | { state: "claimed"; meeting: Meeting };

const claimVoiceRef = makeFunctionReference<"mutation", { id: string }, Claim>("voice:claimVoice");
const releaseVoiceRef = makeFunctionReference<"mutation", { id: Id }, null>("voice:releaseVoice");
const saveVoiceRef = makeFunctionReference<
  "mutation",
  { id: Id; voiceConversationId: string; voiceUrl: string; voiceStartsAt: number; voiceEndsAt: number },
  null
>("voice:saveVoice");
const notifyRef = makeFunctionReference<"action", { id: Id; kind: "plan-sms" }, null>("meetings:notify");

function guard(secret: string) {
  const expected = process.env.SITE_SERVER_SECRET ?? "";
  if (!expected || secret.length !== expected.length) throw new Error("unauthorized");
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  if (diff !== 0) throw new Error("unauthorized");
}

// Mutations are serialised, so two overlapping tool calls cannot both see an unclaimed meeting:
// the first claims it and creates the room, the second is told the room is already on its way.
export const claimVoice = internalMutation({
  args: { id: v.string() },
  handler: async (ctx, args): Promise<Claim> => {
    const id = ctx.db.normalizeId("meetings", args.id);
    const meeting = id ? await ctx.db.get(id) : null;
    if (!meeting) return { state: "missing" };
    if (meeting.voiceUrl) return { state: "open", url: meeting.voiceUrl };
    const now = Date.now();
    if ((meeting.voiceClaimedAt ?? 0) > now - VOICE_LEASE_MS) return { state: "pending" };
    await ctx.db.patch(meeting._id, { voiceClaimedAt: now });
    return {
      state: "claimed",
      meeting: {
        _id: meeting._id,
        name: meeting.name,
        email: meeting.email,
        company: meeting.company,
        topic: meeting.topic,
        notes: meeting.notes,
        mode: meeting.mode,
        startsAt: meeting.startsAt,
        endsAt: meeting.endsAt,
        timezone: meeting.timezone,
        siteUrl: meeting.siteUrl,
        verified: typeof meeting.emailVerifiedAt === "number",
      },
    };
  },
});

export const releaseVoice = internalMutation({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { voiceClaimedAt: undefined });
    return null;
  },
});

export const saveVoice = internalMutation({
  args: { id: v.id("meetings"), voiceConversationId: v.string(), voiceUrl: v.string(), voiceStartsAt: v.number(), voiceEndsAt: v.number() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      voiceConversationId: args.voiceConversationId,
      voiceUrl: args.voiceUrl,
      voiceStartsAt: args.voiceStartsAt,
      voiceEndsAt: args.voiceEndsAt,
      voiceClaimedAt: undefined,
    });
    return null;
  },
});

function maxSeconds(meeting: Pick<Meeting, "startsAt" | "endsAt">) {
  return Math.max(600, Math.min(3600, Math.round((meeting.endsAt - Math.max(Date.now(), meeting.startsAt)) / 1000) + 300));
}

export const startVoice = action({
  args: { secret: v.string(), id: v.string(), consent: v.boolean() },
  handler: async (ctx: ActionCtx, args) => {
    guard(args.secret);
    if (args.consent !== true) return { ok: false as const, reason: "consent" as const };
    const claim = await ctx.runMutation(claimVoiceRef, { id: args.id });
    if (claim.state === "missing") return { ok: false as const, reason: "missing" as const };
    if (claim.state === "open") return { ok: true as const, url: claim.url, duplicate: true as const };
    if (claim.state === "pending") return { ok: true as const, pending: true as const };
    const meeting = claim.meeting;
    const base = (process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "");
    // The voice room has its own clock: it opens now and Tavus ends it after max_call_duration.
    const voiceStartsAt = Date.now();
    const seconds = maxSeconds(meeting);
    const voiceEndsAt = voiceStartsAt + seconds * 1000;
    let conversation: { id: string; url: string };
    try {
      conversation = await startConsentedVoice({
        name: meeting.name,
        email: meeting.email,
        company: meeting.company,
        topic: meeting.topic,
        notes: meeting.notes,
        mode: meeting.mode,
        startsAt: voiceStartsAt,
        endsAt: voiceEndsAt,
        timezone: meeting.timezone,
        verified: meeting.verified,
        callbackUrl: `${base}/api/tavus/webhook?key=${await siteKey("tavus")}`,
        maxSeconds: seconds,
      });
    } catch (err) {
      await ctx.runMutation(releaseVoiceRef, { id: meeting._id });
      throw err;
    }
    await ctx.runMutation(saveVoiceRef, {
      id: meeting._id,
      voiceConversationId: conversation.id,
      voiceUrl: conversation.url,
      voiceStartsAt,
      voiceEndsAt,
    });
    return { ok: true as const, url: conversation.url };
  },
});

function quietNow(now: number) {
  const hour = sydneyHour(now);
  if (hour === null) return true;
  return hour >= SMS_QUIET_START_HOUR || hour < SMS_QUIET_END_HOUR;
}

async function latestOutbound(ctx: MutationCtx, meetingId: string) {
  // Attempt identity follows insertion order, not a late callback's updatedAt.
  return ctx.db.query("outboundCalls").withIndex("by_meeting", (q) => q.eq("meetingId", meetingId)).order("desc").first();
}

export const claimOutbound = mutation({
  args: { secret: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.meetingId);
    const meeting = id ? await ctx.db.get(id) : null;
    const phone = meeting?.phone ? normalizeAuMobile(meeting.phone) : null;
    const consent = phone
      ? await ctx.db.query("smsConsents").withIndex("by_phone", (q) => q.eq("phone", phone)).first()
      : null;
    const now = Date.now();
    const open = await latestOutbound(ctx, args.meetingId);
    const block = outboundBlock({
      phone,
      smsOptIn: meeting?.smsOptIn === true,
      stopped: consent?.stopped === true,
      confirmed: typeof consent?.confirmedAt === "number",
      quiet: quietNow(now),
      open: !!open && outboundStillOpen(open.status, open.updatedAt, now),
    });
    if (!meeting || block) return { ok: false as const, reason: block ?? ("missing" as const) };
    const claimId = await ctx.db.insert("outboundCalls", {
      meetingId: args.meetingId,
      phone: phone ?? "",
      status: "dialing",
      createdAt: now,
      updatedAt: now,
    });
    return { ok: true as const, claimId, phone: phone ?? "", name: meeting.name, topic: meeting.topic };
  },
});

// The durable claim precedes the irreversible provider call. Bookkeeping must
// address that exact attempt, not whichever attempt is newest when it arrives.
export const settleOutboundClaim = mutation({
  args: {
    secret: v.string(),
    meetingId: v.string(),
    claimId: v.string(),
    outcome: v.union(
      v.object({ status: v.literal("accepted"), callSid: v.string() }),
      v.object({ status: v.literal("definitely_failed") }),
    ),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("outboundCalls", args.claimId);
    const row = id ? await ctx.db.get(id) : null;
    if (!row) return { ok: false as const, reason: "missing" as const };
    if (row.meetingId !== args.meetingId) return { ok: false as const, reason: "mismatch" as const };
    if (row.status === "ended" || row.status === "failed") return { ok: false as const, reason: "terminal" as const };
    const latest = await latestOutbound(ctx, args.meetingId);
    if (latest?._id !== row._id) return { ok: false as const, reason: "stale" as const };
    if (args.outcome.status === "accepted") {
      const callSid = args.outcome.callSid;
      if (!callSid.trim() || (row.callSid && row.callSid !== callSid)) {
        return { ok: false as const, reason: "callSid" as const };
      }
      // Do not reset the live clock or regress a callback's status. A repeated
      // acknowledgement of the same sid is idempotent, including its timestamp.
      if (!row.callSid) await ctx.db.patch(row._id, { callSid });
      return { ok: true as const };
    }
    // Provider acceptance or an observed answered call cannot be undone by a late
    // refusal/config result. Ambiguous provider outcomes never use this branch.
    if (row.callSid || row.xaiCallId || row.status !== "dialing") {
      return { ok: false as const, reason: "state" as const };
    }
    await ctx.db.patch(row._id, { status: "failed", updatedAt: Date.now() });
    return { ok: true as const };
  },
});

// Hold a call-end plan text until the next allowed Sydney window. nextSmsWindow
// returns `now` when the window is open, so one path covers immediate send and
// overnight hold. sendPlanLinkText rechecks at delivery and calls this again
// when a race crosses 20:00 after scheduling, so the text cannot vanish.
async function enqueuePlanSms(ctx: MutationCtx, meetingId: string, now = Date.now()) {
  const id = ctx.db.normalizeId("meetings", meetingId);
  if (!id || !(await ctx.db.get(id))) return { ok: false as const, at: null as number | null };
  const at = nextSmsWindow(now);
  if (at === null) return { ok: false as const, at: null };
  await ctx.scheduler.runAt(at, notifyRef, { id, kind: "plan-sms" });
  return { ok: true as const, at };
}

export const schedulePlanSms = mutation({
  args: { secret: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    return enqueuePlanSms(ctx, args.meetingId);
  },
});

export const finishOutbound = mutation({
  args: { secret: v.string(), meetingId: v.string(), status: v.union(v.literal("failed"), v.literal("ended")) },
  handler: async (ctx, args) => {
    guard(args.secret);
    const row = await latestOutbound(ctx, args.meetingId);
    if (row && outboundStillOpen(row.status, row.updatedAt, Date.now())) {
      await ctx.db.patch(row._id, { status: args.status, updatedAt: Date.now() });
    }
    // Schedule only: sendPlanLinkText enforces consent, quiet hours, SMS budget and once-only when the notify runs.
    if (args.status === "ended") await enqueuePlanSms(ctx, args.meetingId);
    return { ok: true as const };
  },
});

export const markDialed = mutation({
  args: { secret: v.string(), meetingId: v.string(), callSid: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const row = await latestOutbound(ctx, args.meetingId);
    if (!row) return { ok: false as const, reason: "missing" as const };
    await ctx.db.patch(row._id, { callSid: args.callSid, updatedAt: Date.now() });
    return { ok: true as const };
  },
});

export const markBridging = mutation({
  args: { secret: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const row = await latestOutbound(ctx, args.meetingId);
    if (!row || row.status === "failed" || row.status === "ended") return { ok: false as const, reason: "missing" as const };
    await ctx.db.patch(row._id, { status: "bridging", updatedAt: Date.now() });
    return { ok: true as const };
  },
});

export const bindPhoneCall = mutation({
  args: { secret: v.string(), meetingId: v.string(), xaiCallId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.meetingId);
    const meeting = id ? await ctx.db.get(id) : null;
    const row = await latestOutbound(ctx, args.meetingId);
    if (!meeting || !row || (row.status !== "dialing" && row.status !== "bridging")) return { ok: false as const, reason: "missing" as const };
    const now = Date.now();
    await ctx.db.patch(meeting._id, { phoneCallId: args.xaiCallId });
    await ctx.db.patch(row._id, { status: "live", xaiCallId: args.xaiCallId, updatedAt: now });
    return { ok: true as const, name: meeting.name, topic: meeting.topic };
  },
});
