import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { action, internalMutation, type ActionCtx } from "./lib/fn";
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
