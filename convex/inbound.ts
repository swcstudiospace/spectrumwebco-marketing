import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const recordInbound = mutation({
  args: {
    messageId: v.string(),
    threadId: v.optional(v.string()),
    from: v.string(),
    subject: v.optional(v.string()),
    snippet: v.optional(v.string()),
    receivedAt: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("inboundEmails")
      .withIndex("by_messageId", (q) => q.eq("messageId", args.messageId))
      .first();
    if (existing) return existing._id;
    return await ctx.db.insert("inboundEmails", {
      messageId: args.messageId,
      threadId: args.threadId,
      from: args.from,
      subject: args.subject,
      snippet: args.snippet,
      receivedAt: args.receivedAt,
    });
  },
});

export const recentInbound = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(args.limit ?? 20, 1), 100);
    return await ctx.db.query("inboundEmails").order("desc").take(limit);
  },
});
