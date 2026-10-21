import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const kindValidator = v.union(
  v.literal("contact"),
  v.literal("newsletter"),
  v.literal("repo-access"),
);

function guard(secret: string) {
  const expected = process.env.SITE_SERVER_SECRET ?? "";
  if (!expected || secret.length !== expected.length) throw new Error("unauthorized");
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  if (diff !== 0) throw new Error("unauthorized");
}

export const recordIntake = mutation({
  args: {
    secret: v.string(),
    kind: kindValidator,
    payload: v.any(),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
    await ctx.db.insert("intakeEvents", {
      kind: args.kind,
      payload: args.payload,
      createdAt: Date.now(),
    });
  },
});

export const recentIntake = query({
  args: {
    secret: v.string(),
    kind: v.optional(kindValidator),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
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
