import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  intakeEvents: defineTable({
    kind: v.union(
      v.literal("contact"),
      v.literal("newsletter"),
      v.literal("repo-access"),
    ),
    payload: v.any(),
    createdAt: v.number(),
  }).index("by_kind", ["kind"]),

  inboundEmails: defineTable({
    messageId: v.string(),
    threadId: v.optional(v.string()),
    from: v.string(),
    subject: v.optional(v.string()),
    snippet: v.optional(v.string()),
    receivedAt: v.number(),
  }).index("by_messageId", ["messageId"]),
});
