import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const kindValidator = v.union(
  v.literal("contact"),
  v.literal("newsletter"),
  v.literal("repo-access"),
);

export const recordIntake = mutation({
  args: {
    kind: kindValidator,
    payload: v.any(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("intakeEvents", {
      kind: args.kind,
      payload: args.payload,
      createdAt: Date.now(),
    });
  },
});

export const recentIntake = query({
  args: {
    kind: v.optional(kindValidator),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(args.limit ?? 20, 1), 100);
    if (args.kind) {
      return await ctx.db
        .query("intakeEvents")
        .withIndex("by_kind", (q) => q.eq("kind", args.kind!))
        .order("desc")
        .take(limit);
    }
    return await ctx.db.query("intakeEvents").order("desc").take(limit);
  },
});
