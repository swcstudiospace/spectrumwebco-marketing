import type { MutationCtx, QueryCtx } from "./fn";

// A Tavus conversation id belongs either to the Meet intro call (tavusConversationId)
// or to the audio-only follow-up room (voiceConversationId). A Grok phone call
// uses phoneCallId. Meet is checked first.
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
  if (voice) return { meeting: voice, channel: "voice" as const };
  const phone = await ctx.db
    .query("meetings")
    .withIndex("by_phone_call", (q) => q.eq("phoneCallId", conversationId))
    .first();
  return phone ? { meeting: phone, channel: "phone" as const } : null;
}
