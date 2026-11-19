import { guard } from "./lib/guard";
import { mutation } from "./lib/fn";
import { v } from "convex/values";

// Subject and snippet come from whoever sent the email, so each is cut to a display-sized length before storage.
export const INBOUND_SUBJECT_MAX = 300;
export const INBOUND_SNIPPET_MAX = 1000;

export const recordInbound = mutation({
  args: {
    secret: v.string(),
    messageId: v.string(),
    threadId: v.optional(v.string()),
    from: v.string(),
    subject: v.optional(v.string()),
    snippet: v.optional(v.string()),
    receivedAt: v.number(),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
    const existing = await ctx.db
      .query("inboundEmails")
      .withIndex("by_messageId", (q) => q.eq("messageId", args.messageId))
      .first();
    if (existing) return existing._id;
    return await ctx.db.insert("inboundEmails", {
      messageId: args.messageId,
      threadId: args.threadId,
      from: args.from,
      subject: args.subject?.slice(0, INBOUND_SUBJECT_MAX),
      snippet: args.snippet?.slice(0, INBOUND_SNIPPET_MAX),
      receivedAt: args.receivedAt,
    });
  },
});
