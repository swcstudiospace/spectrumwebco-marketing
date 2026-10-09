import { v } from "convex/values";
import { mutation, query } from "./lib/fn";

function guard(secret: string) {
  const expected = process.env.SITE_SERVER_SECRET ?? "";
  if (!expected || secret.length !== expected.length) throw new Error("unauthorized");
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  if (diff !== 0) throw new Error("unauthorized");
}

export const consentFor = query({
  args: { secret: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (!found) return null;
    return { phone: found.phone, consentedAt: found.consentedAt, kinds: found.kinds, stopped: found.stopped };
  },
});

export const recordConsent = mutation({
  args: { secret: v.string(), phone: v.string(), kinds: v.array(v.string()) },
  handler: async (ctx, args) => {
    guard(args.secret);
    const now = Date.now();
    const found = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (!found) {
      await ctx.db.insert("smsConsents", {
        phone: args.phone,
        consentedAt: now,
        kinds: args.kinds,
        stopped: false,
        updatedAt: now,
      });
      return { ok: true as const };
    }
    await ctx.db.patch(found._id, {
      kinds: [...new Set([...found.kinds, ...args.kinds])],
      stopped: false,
      updatedAt: now,
    });
    return { ok: true as const };
  },
});

export const recordStop = mutation({
  args: { secret: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const now = Date.now();
    const found = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (!found) {
      await ctx.db.insert("smsConsents", {
        phone: args.phone,
        consentedAt: 0,
        kinds: [],
        stopped: true,
        stoppedAt: now,
        updatedAt: now,
      });
      return { ok: true as const };
    }
    await ctx.db.patch(found._id, { stopped: true, stoppedAt: now, updatedAt: now });
    return { ok: true as const };
  },
});

// Booking-time invite idempotency: one invite text per meeting, ever.
// inviteFor lets the notify route skip a repeat; recordInviteSms is
// insert-if-absent so two racing confirms still collapse to one row.
export const inviteFor = query({
  args: { secret: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await ctx.db
      .query("smsInvites")
      .withIndex("by_meeting", (q) => q.eq("meetingId", args.meetingId))
      .first();
    return found ? { meetingId: found.meetingId, phone: found.phone, sentAt: found.sentAt } : null;
  },
});

export const recordInviteSms = mutation({
  args: { secret: v.string(), meetingId: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await ctx.db
      .query("smsInvites")
      .withIndex("by_meeting", (q) => q.eq("meetingId", args.meetingId))
      .first();
    if (found) return { ok: true as const, duplicate: true as const };
    await ctx.db.insert("smsInvites", { meetingId: args.meetingId, phone: args.phone, sentAt: Date.now() });
    return { ok: true as const, duplicate: false as const };
  },
});
