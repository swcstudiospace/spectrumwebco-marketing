import { mutation, query } from "./lib/fn";
import { guard } from "./lib/guard";
import { v } from "convex/values";

const kindValidator = v.union(
  v.literal("contact"),
  v.literal("newsletter"),
  v.literal("repo-access"),
);

// Each kind's payload is the exact object its route records. Convex validators are strict: a renamed or extra field
// fails the write, and the routes fire and forget, so these must stay in step with the recordIntake callers.
const contactPayload = v.object({
  name: v.string(),
  email: v.string(),
  phone: v.string(),
  preferred: v.union(v.literal("call"), v.literal("email")),
  need: v.string(),
  message: v.string(),
  needLabel: v.string(),
});
const newsletterPayload = v.object({ email: v.string(), source: v.string(), status: v.string() });
const repoAccessPayload = v.object({ userId: v.string(), github: v.string() });

// A field only its own kind's payload carries. The union above accepts any one of the three shapes, so the handler
// also refuses a payload whose shape belongs to a different kind rather than storing it under the wrong kind.
const KIND_FIELD = { contact: "needLabel", newsletter: "source", "repo-access": "userId" } as const;

export const recordIntake = mutation({
  args: {
    secret: v.string(),
    kind: kindValidator,
    payload: v.union(contactPayload, newsletterPayload, repoAccessPayload),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
    if (!(KIND_FIELD[args.kind] in args.payload)) throw new Error("intake_kind_mismatch");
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
