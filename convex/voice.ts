import { outboundBlock, outboundStillOpen } from "./lib/outbound";
import { nextSmsWindow, normalizeAuMobile, SMS_QUIET_END_HOUR, SMS_QUIET_START_HOUR, sydneyHour } from "./lib/sms";
import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { action, internalMutation, mutation, type ActionCtx, type MutationCtx } from "./lib/fn";
import { siteKey } from "./lib/keys";
import { guard } from "./lib/guard";
import { OP_WINDOW_MS, verifyOutboundOp } from "./lib/outboundOpMac";
import { findRoom, roomMarker, startConsentedVoice, voiceMarker } from "./lib/tavus";
import { TAVUS_BILLING, TAVUS_RATE_LIMITED } from "./lib/draft";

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
  // Set when a create may have reached Tavus without a reply. The next claim reconciles against Tavus before it may create.
  voiceUncertainAt?: number;
  // The lease stamp this claim holds; releaseVoice and saveVoice clear the lease only while it still equals this stamp,
  // so a stale attempt never wipes a newer claim's lease.
  claimedAt: number;
};

// A claim older than this is treated as abandoned (the action died between claim and save), so the next request may create the room.
export const VOICE_LEASE_MS = 90_000;

// A meeting that ended more than this long ago is expired: a stale card must not spend allocation on a new room.
export const VOICE_EXPIRED_GRACE_MS = 10 * 60_000;

type Claim = { state: "missing" } | { state: "open"; url: string } | { state: "pending" } | { state: "expired" } | { state: "claimed"; meeting: Meeting };

const claimVoiceRef = makeFunctionReference<"mutation", { id: string }, Claim>("voice:claimVoice");
const releaseVoiceRef = makeFunctionReference<"mutation", { id: Id; claimedAt: number }, null>("voice:releaseVoice");
const markVoiceUncertainRef = makeFunctionReference<"mutation", { id: Id }, null>("voice:markVoiceUncertain");
const saveVoiceRef = makeFunctionReference<
  "mutation",
  { id: Id; voiceConversationId: string; voiceUrl: string; voiceStartsAt: number; voiceEndsAt: number; claimedAt: number },
  null
>("voice:saveVoice");
const notifyRef = makeFunctionReference<"action", { id: Id; kind: "plan-sms" }, null>("meetings:notify");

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
    if (meeting.endsAt + VOICE_EXPIRED_GRACE_MS < now) return { state: "expired" };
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
        voiceUncertainAt: meeting.voiceUncertainAt,
        claimedAt: now,
      },
    };
  },
});

export const releaseVoice = internalMutation({
  args: { id: v.id("meetings"), claimedAt: v.number() },
  handler: async (ctx, args) => {
    // Clear exactly the caller's claim, mirroring releaseRoom: a stale attempt whose lease lapsed and was re-claimed
    // leaves the newer claim's lease and uncertainty intact.
    const meeting = await ctx.db.get(args.id);
    if (meeting && meeting.voiceClaimedAt === args.claimedAt) {
      await ctx.db.patch(args.id, { voiceClaimedAt: undefined, voiceUncertainAt: undefined });
    }
    return null;
  },
});

// A create that may have reached Tavus without a reply. The lease stays, so nothing creates again until it lapses;
// the next claim reconciles against Tavus before it may create.
export const markVoiceUncertain = internalMutation({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { voiceUncertainAt: Date.now() });
    return null;
  },
});

export const saveVoice = internalMutation({
  args: {
    id: v.id("meetings"),
    voiceConversationId: v.string(),
    voiceUrl: v.string(),
    voiceStartsAt: v.number(),
    voiceEndsAt: v.number(),
    claimedAt: v.number(),
  },
  handler: async (ctx, args) => {
    // The room is stored whichever attempt saves it, like saveRoom; only the lease clear is compare-and-clear.
    const meeting = await ctx.db.get(args.id);
    await ctx.db.patch(args.id, {
      voiceConversationId: args.voiceConversationId,
      voiceUrl: args.voiceUrl,
      voiceStartsAt: args.voiceStartsAt,
      voiceEndsAt: args.voiceEndsAt,
      ...(meeting && meeting.voiceClaimedAt === args.claimedAt ? { voiceClaimedAt: undefined as undefined } : {}),
      // A stored room resolves any uncertainty: the canonical room exists.
      voiceUncertainAt: undefined,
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
    if (claim.state === "expired") return { ok: false as const, reason: "expired" as const };
    if (claim.state === "pending") return { ok: true as const, pending: true as const };
    const meeting = claim.meeting;
    const base = (process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "");
    // The voice room has its own clock: it opens now and Tavus ends it after max_call_duration.
    const voiceStartsAt = Date.now();
    const seconds = maxSeconds(meeting);
    const voiceEndsAt = voiceStartsAt + seconds * 1000;
    // The lease outlives the work: a reconcile lookup and a create are each bounded by TAVUS_REQUEST_MS, inside VOICE_LEASE_MS.
    let conversation: { id: string; url: string };
    let phase: "lookup" | "create" = "lookup";
    try {
      // An earlier create may have reached Tavus without a reply: adopt the room it left behind rather than create twice.
      const found = meeting.voiceUncertainAt !== undefined
        ? await findRoom(voiceMarker(String(meeting._id)), { legacyMarker: roomMarker(String(meeting._id)) })
        : null;
      phase = "create";
      conversation =
        found ??
        (await startConsentedVoice({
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
          callbackUrl: `${base}/api/tavus/webhook?key=${await siteKey("tavus-webhook")}`,
          maxSeconds: seconds,
          meetingId: String(meeting._id),
        }));
    } catch (err) {
      // Classify by the status token before the optional provider detail after the colon, so detail cannot defeat the match.
      const code = err instanceof Error ? err.message.split(":")[0].trim() : "";
      if (phase === "lookup") {
        // A deterministic auth/shape lookup failure will never succeed on retry: release loudly instead of wedging behind uncertain.
        const definitive = code === "tavus_lookup_401" || code === "tavus_lookup_403" || code === "tavus_lookup_no_url";
        if (definitive) {
          console.error("voice lookup failed definitively", { code });
          await ctx.runMutation(releaseVoiceRef, { id: meeting._id, claimedAt: meeting.claimedAt });
        } else {
          // Timeout, truncated, 429, 5xx and transport failures may have left a room behind: keep the claim and mark uncertain.
          await ctx.runMutation(markVoiceUncertainRef, { id: meeting._id });
        }
        throw err;
      }
      // Create phase: 429 is retry-safe (no room exists, keep the lease, no uncertain marker); 402 is a billing failure.
      if (code === "tavus_429") throw new Error(TAVUS_RATE_LIMITED, { cause: err });
      if (code === "tavus_402") {
        console.error("voice create failed: billing", { code: TAVUS_BILLING });
        await ctx.runMutation(releaseVoiceRef, { id: meeting._id, claimedAt: meeting.claimedAt });
        throw new Error(TAVUS_BILLING, { cause: err });
      }
      // A create that timed out may have left a room behind: keep the claim and mark it uncertain.
      // Any other create failure is definitive, so the claim is released for the next attempt.
      const ambiguous = code === "tavus_timeout";
      if (ambiguous) await ctx.runMutation(markVoiceUncertainRef, { id: meeting._id });
      else await ctx.runMutation(releaseVoiceRef, { id: meeting._id, claimedAt: meeting.claimedAt });
      throw err;
    }
    await ctx.runMutation(saveVoiceRef, {
      id: meeting._id,
      voiceConversationId: conversation.id,
      voiceUrl: conversation.url,
      voiceStartsAt,
      voiceEndsAt,
      claimedAt: meeting.claimedAt,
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

type CallbackIdentity = { meetingId: string; claimId?: string; callSid?: string; xaiCallId?: string };
type CallbackReason = "missing" | "mismatch" | "stale" | "terminal" | "ambiguous" | "identity" | "state";

function callbackFailure(reason: CallbackReason) {
  return { ok: false as const, reason };
}

// A provider call id names one outbound attempt across every meeting. The by_call_sid index sees every row that
// holds the id, so a write checks the whole table rather than only the meeting being settled.
async function callSidFree(ctx: MutationCtx, callSid: string, rowId: string) {
  const holders = await ctx.db.query("outboundCalls").withIndex("by_call_sid", (q) => q.eq("callSid", callSid)).take(2);
  return holders.every((holder) => holder._id === rowId);
}

// The same rule for xaiCallId: one provider id names one attempt across every meeting. The by_xai_call_id index sees
// every row that holds the id, so a write checks the whole table rather than only the meeting being settled.
async function xaiCallIdFree(ctx: MutationCtx, xaiCallId: string, rowId: string) {
  const holders = await ctx.db.query("outboundCalls").withIndex("by_xai_call_id", (q) => q.eq("xaiCallId", xaiCallId)).take(2);
  return holders.every((holder) => holder._id === rowId);
}

// An authenticated event is not necessarily about the latest call. Resolve
// against complete history before permitting any row, meeting or SMS effect.
async function resolveOutboundCallback(ctx: MutationCtx, args: CallbackIdentity) {
  for (const value of [args.claimId, args.callSid, args.xaiCallId]) {
    if (value !== undefined && !value.trim()) return callbackFailure("identity");
  }
  const meetingId = ctx.db.normalizeId("meetings", args.meetingId);
  const meeting = meetingId ? await ctx.db.get(meetingId) : null;
  if (!meeting) return callbackFailure("missing");
  const claimId = args.claimId === undefined ? null : ctx.db.normalizeId("outboundCalls", args.claimId);
  const explicit = claimId ? await ctx.db.get(claimId) : null;
  if (args.claimId !== undefined && !explicit) return callbackFailure("missing");
  if (explicit && explicit.meetingId !== args.meetingId) return callbackFailure("mismatch");
  const history = await ctx.db.query("outboundCalls").withIndex("by_meeting", (q) => q.eq("meetingId", args.meetingId)).order("desc").collect();
  const first = history[0];
  if (!first) return callbackFailure("missing");
  const sids = new Set<string>();
  const xaiIds = new Set<string>();
  let matched: (typeof history)[number] | undefined;
  for (const row of history) {
    // Namespaces stay separate, and duplicate stored identities never select a
    // convenient latest match, even when a caller also supplied an explicit id.
    if (row.callSid) {
      if (sids.has(row.callSid)) return callbackFailure("ambiguous");
      sids.add(row.callSid);
    }
    if (row.xaiCallId) {
      if (xaiIds.has(row.xaiCallId)) return callbackFailure("ambiguous");
      xaiIds.add(row.xaiCallId);
    }
    if ((args.callSid !== undefined && row.callSid === args.callSid) || (args.xaiCallId !== undefined && row.xaiCallId === args.xaiCallId)) {
      if (matched && matched._id !== row._id) return callbackFailure("identity");
      matched = row;
    }
  }
  if (explicit && matched && explicit._id !== matched._id) return callbackFailure("identity");
  if (!explicit && !matched && history.length !== 1) return callbackFailure("ambiguous");
  const row = explicit ?? matched ?? first;
  if ((args.callSid !== undefined && row.callSid && row.callSid !== args.callSid) ||
      (args.xaiCallId !== undefined && row.xaiCallId && row.xaiCallId !== args.xaiCallId)) {
    return callbackFailure("identity");
  }
  if (row._id !== first._id) return callbackFailure("stale");
  return { ok: true as const, meeting, row };
}

// A verified MAC proves the operation, not that it is new. Each nonce is spent once, so a captured signed call
// replayed inside the timestamp window is refused before any read or write.
async function consumeOpNonce(ctx: MutationCtx, nonce: string) {
  const now = Date.now();
  const spent = await ctx.db.query("outboundOpNonces").withIndex("by_nonce", (q) => q.eq("nonce", nonce)).first();
  if (spent) throw new Error("unauthorized");
  await ctx.db.insert("outboundOpNonces", { nonce, createdAt: now });
  // A MAC older than OP_WINDOW_MS is refused by verifyOutboundOp, so its nonce can no longer be replayed and is pruned.
  const stale = await ctx.db.query("outboundOpNonces").withIndex("by_created", (q) => q.lt("createdAt", now - OP_WINDOW_MS)).take(50);
  for (const row of stale) await ctx.db.delete(row._id);
}

export const claimOutbound = mutation({
  args: { secret: v.string(), meetingId: v.string(), opMac: v.string(), opTs: v.number(), opNonce: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    if (!(await verifyOutboundOp({ op: "claim", meetingId: args.meetingId }, args.opMac, args.opTs, args.opNonce))) throw new Error("unauthorized");
    await consumeOpNonce(ctx, args.opNonce);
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
    opMac: v.string(),
    opTs: v.number(),
    opNonce: v.string(),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
    if (!(await verifyOutboundOp({
      op: "settle", meetingId: args.meetingId, claimId: args.claimId, status: args.outcome.status,
      callSid: args.outcome.status === "accepted" ? args.outcome.callSid : undefined,
    }, args.opMac, args.opTs, args.opNonce))) throw new Error("unauthorized");
    await consumeOpNonce(ctx, args.opNonce);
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
      if (!(await callSidFree(ctx, callSid, row._id))) {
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
  args: {
    secret: v.string(),
    meetingId: v.string(),
    status: v.union(v.literal("failed"), v.literal("ended")),
    claimId: v.optional(v.string()),
    xaiCallId: v.optional(v.string()),
    callSid: v.optional(v.string()),
    opMac: v.string(),
    opTs: v.number(),
    opNonce: v.string(),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
    if (!(await verifyOutboundOp({
      op: "finish", meetingId: args.meetingId, claimId: args.claimId ?? undefined, callSid: args.callSid ?? undefined,
      xaiCallId: args.xaiCallId ?? undefined, status: args.status,
    }, args.opMac, args.opTs, args.opNonce))) throw new Error("unauthorized");
    await consumeOpNonce(ctx, args.opNonce);
    const resolved = await resolveOutboundCallback(ctx, args);
    if (!resolved.ok) return resolved;
    const { row } = resolved;
    if (row.status === "ended" || row.status === "failed") {
      return row.status === args.status
        ? { ok: true as const, claimId: row._id, duplicate: true as const }
        : callbackFailure("terminal");
    }
    if (args.callSid !== undefined && args.callSid !== row.callSid && !(await callSidFree(ctx, args.callSid, row._id))) {
      return callbackFailure("identity");
    }
    if (args.xaiCallId !== undefined && args.xaiCallId !== row.xaiCallId && !(await xaiCallIdFree(ctx, args.xaiCallId, row._id))) {
      return callbackFailure("identity");
    }
    // The admission clock does not authorize completion: a unique current live
    // call may legitimately finish after two hours, but can only schedule once.
    await ctx.db.patch(row._id, {
      status: args.status,
      updatedAt: Date.now(),
      callSid: args.callSid ?? row.callSid,
      xaiCallId: args.xaiCallId ?? row.xaiCallId,
    });
    if (args.status === "ended") await enqueuePlanSms(ctx, args.meetingId);
    return { ok: true as const, claimId: row._id, duplicate: false as const };
  },
});

export const markBridging = mutation({
  args: { secret: v.string(), meetingId: v.string(), claimId: v.optional(v.string()), callSid: v.optional(v.string()), opMac: v.string(), opTs: v.number(), opNonce: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    if (!(await verifyOutboundOp({ op: "bridge", meetingId: args.meetingId, claimId: args.claimId ?? undefined, callSid: args.callSid ?? undefined }, args.opMac, args.opTs, args.opNonce))) throw new Error("unauthorized");
    await consumeOpNonce(ctx, args.opNonce);
    const resolved = await resolveOutboundCallback(ctx, args);
    if (!resolved.ok) return resolved;
    const { row } = resolved;
    if (row.status === "failed" || row.status === "ended") return callbackFailure("terminal");
    if (args.callSid !== undefined && args.callSid !== row.callSid && !(await callSidFree(ctx, args.callSid, row._id))) {
      return callbackFailure("identity");
    }
    if (row.status === "dialing") {
      await ctx.db.patch(row._id, { status: "bridging", updatedAt: Date.now(), callSid: args.callSid ?? row.callSid });
    } else if (args.callSid && !row.callSid) {
      await ctx.db.patch(row._id, { callSid: args.callSid });
    }
    return { ok: true as const, claimId: row._id, bridge: row.status !== "live" };
  },
});

export const bindPhoneCall = mutation({
  args: { secret: v.string(), meetingId: v.string(), xaiCallId: v.string(), claimId: v.optional(v.string()), opMac: v.string(), opTs: v.number(), opNonce: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    if (!(await verifyOutboundOp({ op: "bind", meetingId: args.meetingId, claimId: args.claimId ?? undefined, xaiCallId: args.xaiCallId }, args.opMac, args.opTs, args.opNonce))) throw new Error("unauthorized");
    await consumeOpNonce(ctx, args.opNonce);
    const resolved = await resolveOutboundCallback(ctx, args);
    if (!resolved.ok) return resolved;
    const { row, meeting } = resolved;
    if (row.status === "failed" || row.status === "ended") return callbackFailure("terminal");
    if (row.status === "live") {
      return row.xaiCallId === args.xaiCallId
        ? { ok: true as const, claimId: row._id, duplicate: true as const }
        : callbackFailure("state");
    }
    if (!(await xaiCallIdFree(ctx, args.xaiCallId, row._id))) {
      return callbackFailure("identity");
    }
    await ctx.db.patch(meeting._id, { phoneCallId: args.xaiCallId });
    await ctx.db.patch(row._id, { status: "live", xaiCallId: args.xaiCallId, updatedAt: Date.now() });
    return { ok: true as const, claimId: row._id, duplicate: false as const, name: meeting.name, topic: meeting.topic };
  },
});
