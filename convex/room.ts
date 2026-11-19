import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { action, internalMutation, query, type ActionCtx, type QueryCtx } from "./lib/fn";
import { siteKey } from "./lib/keys";
import { emailKeyMatches, parseChapterDocuments, ROOM_LEASE_MS, roomAccess, type JoinResult, type RoomFacts, type RoomInfo } from "./lib/room";
import { findRoom, firstName, roomMarker, startRoom, tavusReady } from "./lib/tavus";

// The browser room: the visitor opens the draft-notes page (the card token is the only credential, like publicCard) and
// meets Ming in a Tavus video room. It is the same intro call, so the
// conversation id lands in tavusConversationId and the webhook, transcript and recap pipeline are untouched.

type Id = GenericId<"meetings">;

const TOKEN = /^[a-f0-9]{32}$/;

async function byToken(ctx: QueryCtx, token: string) {
  if (!TOKEN.test(token)) return null;
  return await ctx.db
    .query("meetings")
    .withIndex("by_card", (q) => q.eq("cardToken", token))
    .first();
}

type Meeting = NonNullable<Awaited<ReturnType<typeof byToken>>>;

const factsOf = (m: Meeting): RoomFacts => ({
  status: m.status,
  startsAt: m.startsAt,
  endsAt: m.endsAt,
  hasRoom: Boolean(m.roomUrl),
});

type Brief = {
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
  // WR-01: the lease stamp this claim holds; releaseRoom and saveRoom clear
  // the lease only while it still equals this stamp.
  claimedAt: number;
  // Whether an earlier attempt may already own a room: the action reconciles
  // against Tavus before creating again.
  roomUncertainAt?: number;
  // Whether the visitor proved email ownership for this meeting: a matching
  // emailKey marked emailVerifiedAt, or the mark already existed.
  verified: boolean;
};

type Claim =
  | { state: "missing" }
  | { state: "blocked"; reason: "early" | "over"; opensAt?: number }
  | { state: "open"; url: string; name: string; conversationId: string }
  | { state: "pending" }
  | { state: "claimed"; meeting: Brief };

const claimRoomRef = makeFunctionReference<"mutation", { token: string; emailKey?: string }, Claim>("room:claimRoom");
const releaseRoomRef = makeFunctionReference<"mutation", { id: Id; claimedAt?: number }, null>("room:releaseRoom");
const saveRoomRef = makeFunctionReference<"mutation", { id: Id; conversationId: string; url: string; claimedAt?: number }, null>("room:saveRoom");
const markUncertainRef = makeFunctionReference<"mutation", { id: Id }, { retry: boolean }>("meetings:markRoomUncertain");
const clearUncertainRef = makeFunctionReference<"mutation", { id: Id }, null>("meetings:clearRoomUncertain");

const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 300);

// Mutations are serialised, so two overlapping clicks cannot both see an unclaimed meeting: the first claims it and
// creates the room, the second is told the room is already on its way.
export const claimRoom = internalMutation({
  args: { token: v.string(), emailKey: v.optional(v.string()) },
  handler: async (ctx, args): Promise<Claim> => {
    const meeting = await byToken(ctx, args.token);
    if (!meeting) return { state: "missing" };
    const now = Date.now();
    const access = roomAccess(factsOf(meeting), now);
    const proven = emailKeyMatches(meeting.emailKey, args.emailKey);
    if (access.state === "rejoin" && meeting.roomUrl) {
      if (proven && meeting.emailVerifiedAt === undefined) {
        await ctx.db.patch(meeting._id, { emailVerifiedAt: now });
      }
      return { state: "open", url: meeting.roomUrl, name: firstName(meeting.name), conversationId: meeting.tavusConversationId ?? "" };
    }
    if (access.state === "early") return { state: "blocked", reason: "early", opensAt: access.opensAt };
    if (access.state !== "open") return { state: "blocked", reason: "over" };
    // A live lease means a summon claim or a visitor join is creating the room
    // right now — the visitor waits and rejoins instead of opening a second
    // paid conversation. A lapsed lease is the recovery: the summon died, so
    // the visitor claims.
    if ((meeting.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS) return { state: "pending" };
    await ctx.db.patch(meeting._id, { roomClaimedAt: now, ...(proven && meeting.emailVerifiedAt === undefined ? { emailVerifiedAt: now } : {}) });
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
        claimedAt: now,
        roomUncertainAt: meeting.roomUncertainAt,
        verified: proven || typeof meeting.emailVerifiedAt === "number",
      },
    };
  },
});

export const releaseRoom = internalMutation({
  args: { id: v.id("meetings"), claimedAt: v.optional(v.number()) },
  handler: async (ctx, args) => {
    // WR-01: clear exactly the caller's claim, mirroring releaseVoiceRecap.
    const meeting = await ctx.db.get(args.id);
    if (meeting && meeting.roomClaimedAt === args.claimedAt) await ctx.db.patch(args.id, { roomClaimedAt: undefined });
    return null;
  },
});

export const saveRoom = internalMutation({
  args: { id: v.id("meetings"), conversationId: v.string(), url: v.string(), claimedAt: v.optional(v.number()) },
  handler: async (ctx, args) => {
    // D-02: the visitor's room wins — it always stores the visitor's
    // conversation even when a summon id exists. WR-01: the lease clear is
    // compare-and-clear, so a stale save never wipes a newer claim's lease.
    const meeting = await ctx.db.get(args.id);
    await ctx.db.patch(args.id, {
      tavusConversationId: args.conversationId,
      roomUrl: args.url,
      ...(meeting && meeting.roomClaimedAt === args.claimedAt ? { roomClaimedAt: undefined as undefined } : {}),
      status: "live",
      // A stored room resolves any uncertainty: the canonical room exists.
      roomUncertainAt: undefined,
      lastError: "",
    });
    return null;
  },
});

export const joinRoom = action({
  args: { token: v.string(), emailKey: v.optional(v.string()) },
  handler: async (ctx: ActionCtx, args): Promise<JoinResult> => {
    // The provisioning script prints this map from the chapter documents it
    // uploads. It rides every ok return below and stays absent when unset,
    // so the existing exact join assertions keep matching.
    const chapters = parseChapterDocuments(process.env.TAVUS_CHAPTER_DOCUMENTS);
    const chapterMap = Object.keys(chapters).length > 0 ? { chapterDocuments: chapters } : {};
    const claim = await ctx.runMutation(claimRoomRef, { token: args.token, emailKey: args.emailKey });
    if (claim.state === "missing") return { ok: false, reason: "missing" };
    if (claim.state === "blocked") return { ok: false, reason: claim.reason, ...(claim.opensAt ? { opensAt: claim.opensAt } : {}) };
    if (claim.state === "open") return { ok: true, url: claim.url, name: claim.name, conversationId: claim.conversationId, ...chapterMap };
    if (claim.state === "pending") return { ok: false, reason: "pending" };
    const meeting = claim.meeting;
    // An earlier attempt may have created the room before its reply was lost:
    // reconcile against Tavus before creating again.
    if (meeting.roomUncertainAt) {
      let found: { id: string; url: string } | null = null;
      let lookedUp = false;
      try {
        found = await findRoom(roomMarker(String(meeting._id)));
        lookedUp = true;
      } catch (err) {
        console.error("room lookup failed", { id: meeting._id, error: errorText(err) });
      }
      // A failed lookup is still uncertain: create nothing and keep the
      // lease — the visitor retries into pending and reconciles again.
      if (!lookedUp) return { ok: false, reason: "pending" };
      if (found) {
        // Adopt the room this meeting already owns through the existing save
        // path and winner rules. No create.
        await ctx.runMutation(saveRoomRef, { id: meeting._id, conversationId: found.id, url: found.url, claimedAt: meeting.claimedAt });
        return { ok: true, url: found.url, name: firstName(meeting.name), conversationId: found.id, ...chapterMap };
      }
      await ctx.runMutation(clearUncertainRef, { id: meeting._id });
    }
    if (!tavusReady()) {
      await ctx.runMutation(releaseRoomRef, { id: meeting._id, claimedAt: meeting.claimedAt });
      return { ok: false, reason: "not_configured" };
    }
    const base = (process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "");
    const seconds = Math.max(600, Math.min(3600, Math.round((meeting.endsAt - Math.max(Date.now(), meeting.startsAt)) / 1000) + 300));
    let conversation: { id: string; url: string };
    try {
      conversation = await startRoom({
        name: meeting.name,
        email: meeting.email,
        company: meeting.company,
        topic: meeting.topic,
        notes: meeting.notes,
        mode: meeting.mode,
        startsAt: meeting.startsAt,
        endsAt: meeting.endsAt,
        timezone: meeting.timezone,
        meetingId: String(meeting._id),
        verified: meeting.verified,
        callbackUrl: `${base}/api/tavus/webhook?key=${await siteKey("tavus-webhook")}`,
        maxSeconds: seconds,
      });
    } catch (err) {
      console.error("room start failed", { id: meeting._id, error: errorText(err) });
      if (err instanceof Error && err.message === "tavus_timeout") {
        // Uncertain, not failed: the room may exist without an id. Keep the
        // lease and mark the uncertainty — the visitor retries into pending
        // while the lease is live and reconciles after it lapses.
        await ctx.runMutation(markUncertainRef, { id: meeting._id });
        return { ok: false, reason: "pending" };
      }
      await ctx.runMutation(releaseRoomRef, { id: meeting._id, claimedAt: meeting.claimedAt });
      return { ok: false, reason: "failed" };
    }
    // If this save throws, the claim lapses after ROOM_LEASE_MS and the unjoined room is closed by Tavus's absent timeout.
    await ctx.runMutation(saveRoomRef, { id: meeting._id, conversationId: conversation.id, url: conversation.url, claimedAt: meeting.claimedAt });
    return { ok: true, url: conversation.url, name: firstName(meeting.name), conversationId: conversation.id, ...chapterMap };
  },
});
// What the draft-notes page needs to decide whether to offer the button. The time window is applied on the page with the
// same roomAccess rules, because a query does not re-run as the clock moves.
export const roomInfo = query({
  args: { token: v.string() },
  handler: async (ctx, args): Promise<RoomInfo | null> => {
    const meeting = await byToken(ctx, args.token);
    if (!meeting) return null;
    return { ...factsOf(meeting), ready: tavusReady() };
  },
});
