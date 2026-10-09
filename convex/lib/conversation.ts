import type { MutationCtx, QueryCtx } from "./fn";

// A Tavus conversation id belongs either to the Meet intro call (tavusConversationId)
// or to the audio-only follow-up room (voiceConversationId). Meet is checked first.
export async function findMeetingByConversation(ctx: QueryCtx | MutationCtx, conversationId: string) {
  if (!conversationId) return null;
  const meet = await ctx.db
    .query("meetings")
    .withIndex("by_conversation", (q) => q.eq("tavusConversationId", conversationId))
    .first();
  if (meet) return { meeting: meet, channel: "meet" as const };
  const voice = await ctx.db
    .query("meetings")
    .withIndex("by_voice_conversation", (q) => q.eq("voiceConversationId", conversationId))
    .first();
  return voice ? { meeting: voice, channel: "voice" as const } : null;
}
