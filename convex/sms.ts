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

// Booking-time invite claim-then-confirm: recordInviteSms inserts an
// insert-if-absent claim row with sentAt unset before the provider call, so
// two racing sends still collapse to one row. Only a provider success moves
// to confirmInviteSms (sets sentAt); a failed send releases the claim by
// deleting the row, so a retry can claim and send again.
// Deliberate at-most-once trade-off: ANY existing row — confirmed or still
// unconfirmed — reads duplicate and is never reclaimed, because the provider
// may already have accepted the text while only the confirm write failed.
// A stuck unconfirmed claim therefore blocks its key for good; the sweep
// treats that as terminal for the plan-text key instead of retrying it.
export const recordInviteSms = mutation({
  args: { secret: v.string(), meetingId: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await ctx.db
      .query("smsInvites")
      .withIndex("by_meeting", (q) => q.eq("meetingId", args.meetingId))
      .first();
    if (found) return { ok: true as const, duplicate: true as const };
    await ctx.db.insert("smsInvites", { meetingId: args.meetingId, phone: args.phone });
    return { ok: true as const, duplicate: false as const };
  },
});

export const confirmInviteSms = mutation({
  args: { secret: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await ctx.db
      .query("smsInvites")
      .withIndex("by_meeting", (q) => q.eq("meetingId", args.meetingId))
      .first();
    if (found && found.sentAt === undefined) await ctx.db.patch(found._id, { sentAt: Date.now() });
    return { ok: true as const };
  },
});

export const releaseInviteSms = mutation({
  args: { secret: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await ctx.db
      .query("smsInvites")
      .withIndex("by_meeting", (q) => q.eq("meetingId", args.meetingId))
      .first();
    if (found && found.sentAt === undefined) await ctx.db.delete(found._id);
    return { ok: true as const };
  },
});
