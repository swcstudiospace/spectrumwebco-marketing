import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { action, internalMutation, type ActionCtx } from "./lib/fn";
import { siteKey } from "./lib/keys";
import { startConsentedVoice } from "./lib/tavus";

type Id = GenericId<"meetings">;

type Meeting = {
  _id: Id;
  name: string;
  company?: string;
  topic: string;
  notes?: string;
  mode: "now" | "scheduled";
  startsAt: number;
  endsAt: number;
  timezone: string;
  siteUrl: string;
  voiceUrl?: string;
};

const getMeeting = makeFunctionReference<"query", { secret: string; id: string }, Meeting | null>("meetings:get");
const saveVoiceRef = makeFunctionReference<
  "mutation",
  { id: Id; voiceConversationId: string; voiceUrl: string },
  null
>("voice:saveVoice");

function guard(secret: string) {
  const expected = process.env.SITE_SERVER_SECRET ?? "";
  if (!expected || secret.length !== expected.length) throw new Error("unauthorized");
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  if (diff !== 0) throw new Error("unauthorized");
}

export const saveVoice = internalMutation({
  args: { id: v.id("meetings"), voiceConversationId: v.string(), voiceUrl: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { voiceConversationId: args.voiceConversationId, voiceUrl: args.voiceUrl });
    return null;
  },
});

function maxSeconds(meeting: Pick<Meeting, "startsAt" | "endsAt">) {
  return Math.max(600, Math.min(3600, Math.round((meeting.endsAt - Math.max(Date.now(), meeting.startsAt)) / 1000) + 300));
}

export const startVoice = action({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx: ActionCtx, args) => {
    guard(args.secret);
    const meeting = await ctx.runQuery(getMeeting, { secret: args.secret, id: args.id });
    if (!meeting) return { ok: false as const, reason: "missing" as const };
    if (meeting.voiceUrl) return { ok: true as const, url: meeting.voiceUrl, duplicate: true as const };
    const base = (process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "");
    const conversation = await startConsentedVoice({
      name: meeting.name,
      company: meeting.company,
      topic: meeting.topic,
      notes: meeting.notes,
      mode: meeting.mode,
      startsAt: meeting.startsAt,
      endsAt: meeting.endsAt,
      timezone: meeting.timezone,
      callbackUrl: `${base}/api/tavus/webhook?key=${await siteKey("tavus")}`,
      maxSeconds: maxSeconds(meeting),
    });
    await ctx.runMutation(saveVoiceRef, {
      id: meeting._id,
      voiceConversationId: conversation.id,
      voiceUrl: conversation.url,
    });
    return { ok: true as const, url: conversation.url };
  },
});
