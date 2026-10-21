import { mutation } from "./_generated/server";
import { v } from "convex/values";

function guard(secret: string) {
  const expected = process.env.SITE_SERVER_SECRET ?? "";
  if (!expected || secret.length !== expected.length) throw new Error("unauthorized");
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  if (diff !== 0) throw new Error("unauthorized");
}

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
      subject: args.subject,
      snippet: args.snippet,
      receivedAt: args.receivedAt,
    });
  },
});
