import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { mutation, query } from "./lib/fn";
import { guard } from "./lib/guard";
import {
  OPTIN_COUNT_WINDOW_MS,
  OPTIN_MAX_FAILURES,
  OPTIN_MAX_UNANSWERED,
  OPTIN_PENDING_MAX,
  OPTIN_TTL_MS,
  newOptinCode,
  OPTIN_SID_MEMORY,
  nextSmsWindow,
  normalizeAuMobile,
} from "./lib/sms";

export const consentFor = query({
  args: { secret: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (!found) return null;
    return {
      phone: found.phone,
      consentedAt: found.consentedAt,
      kinds: found.kinds,
      stopped: found.stopped,
      confirmedAt: found.confirmedAt,
      optinDueAt: found.optinDueAt,
      optinSentAt: found.optinSentAt,
      pendingMeetings: found.pendingMeetings,
    };
  },
});

// The outstanding opt-in code, read only by the confirmation-text sender.
// consentFor feeds every consent check, so the code stays out of it.
export const optinCodeFor = query({
  args: { secret: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    return found?.optinCode === undefined ? null : { code: found.optinCode };
  },
});

// Double opt-in state machine (OPTIN-02/03/05): a ticked booking calls
// requestOptin with the meeting id only, so the text always goes to the
// meeting's stored phone. STOP is sticky: the only stopped:false write in
// this file is the fresh-row insert below, and requestOptin checks stopped
// before any write while confirmOptin ignores YES after STOP.
const notifyRef = makeFunctionReference<
  "action",
  { id: GenericId<"meetings">; kind: "optin-sms" | "invite-sms" },
  null
>("meetings:notify");

// The start of the current request's 24 h window. A sent mark belongs to
// the current request only when it is at or after the current due time:
// after an expired cycle a new booking sets a fresh unsent due while the
// old sent mark is still stored, and that stale mark must neither start
// the window nor lift the hold.
function currentSentAt(row: { optinSentAt?: number; optinDueAt?: number } | null | undefined): number | undefined {
  return row?.optinSentAt !== undefined && row?.optinDueAt !== undefined && row.optinSentAt >= row.optinDueAt
    ? row.optinSentAt
    : undefined;
}
function currentWindowStart(row: { optinSentAt?: number; optinDueAt?: number } | null | undefined): number | undefined {
  return currentSentAt(row) ?? row?.optinDueAt;
}
// The YES window start. The due-time fallback stays only while no earlier
// send exists (a first-cycle lost mark): once a text has gone out, a YES
// can only answer a marked send, never an unsent due, or a late YES to an
// expired text would confirm the new request before its text goes out.
function confirmWindowStart(row: { optinSentAt?: number; optinDueAt?: number } | null | undefined): number | undefined {
  return currentSentAt(row) ?? (row?.optinSentAt === undefined ? row?.optinDueAt : undefined);
}
export const requestOptin = mutation({
  args: { secret: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.meetingId);
    const meeting = id ? await ctx.db.get(id) : null;
    const phone =
      meeting?.smsOptIn === true && meeting.phone ? normalizeAuMobile(meeting.phone) : null;
    if (!meeting || !phone) return { action: "none" as const };
    const now = Date.now();
    const row = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", phone))
      .first();
    if (row?.stopped) return { action: "stopped" as const };
    const due = nextSmsWindow(now);
    if (due === null) return { action: "none" as const };
    if (typeof row?.confirmedAt === "number") {
      await ctx.scheduler.runAt(due, notifyRef, { id: meeting._id, kind: "invite-sms" });
      return { action: "invite" as const };
    }
    const meetingKey = meeting._id as string;
    const pending = [meetingKey, ...(row?.pendingMeetings ?? []).filter((entry) => entry !== meetingKey)].slice(
      0,
      OPTIN_PENDING_MAX,
    );
    if (!row) {
      await ctx.db.insert("smsConsents", {
        phone,
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: due,
        optinCode: newOptinCode(),
        optinFailures: 0,
        optinCount: 0,
        pendingMeetings: pending,
        updatedAt: now,
      });
      await ctx.scheduler.runAt(due, notifyRef, { id: meeting._id, kind: "optin-sms" });
      return { action: "request" as const };
    }
    await ctx.db.patch(row._id, { pendingMeetings: pending, updatedAt: now });
    // The hold runs from the current request's window start: a sent text
    // holds re-requests for its full 24 h, and an unsent future due holds
    // as pending so overlapping schedules never double-send.
    const start = currentWindowStart(row);
    if (start !== undefined && now < start + OPTIN_TTL_MS) {
      return { action: "pending" as const };
    }
    if (
      (row.optinCount ?? 0) >= OPTIN_MAX_UNANSWERED &&
      now - (row.optinSentAt ?? 0) < OPTIN_COUNT_WINDOW_MS
    ) {
      return { action: "capped" as const };
    }
    await ctx.db.patch(row._id, { optinDueAt: due, optinCode: newOptinCode(), optinFailures: 0, updatedAt: now });
    await ctx.scheduler.runAt(due, notifyRef, { id: meeting._id, kind: "optin-sms" });
    return { action: "request" as const };
  },
});

export const confirmOptin = mutation({
  args: { secret: v.string(), phone: v.string(), code: v.string(), sid: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const now = Date.now();
    const row = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    const confirmed = typeof row?.confirmedAt === "number";
    // One inbound message applies at most once: a Twilio retry reuses its
    // MessageSid, and a replayed request repeats it. A signed YES bound to
    // the code proves the text reached the handset, so a first-cycle lost
    // mark still counts through the due time. Once any text has gone out,
    // only a marked send opens the window: a late YES to an expired text
    // cannot confirm an unmarked newer request.
    const seen = row?.inboundSids ?? [];
    if (!row || seen.includes(args.sid)) return { ok: true as const, confirmed };
    const sids = [...seen, args.sid].slice(-OPTIN_SID_MEMORY);
    // Four digits are guessable: each wrong echo against a live code counts,
    // and the OPTIN_MAX_FAILURES-th withdraws the code, so no later YES (even
    // the right one) confirms until a new request issues a fresh code.
    const failures = row.optinFailures ?? 0;
    const live = row.optinCode !== undefined && failures < OPTIN_MAX_FAILURES && !row.stopped && !confirmed;
    if (live && row.optinCode !== args.code) {
      const next = failures + 1;
      await ctx.db.patch(row._id, {
        inboundSids: sids,
        optinFailures: next,
        ...(next >= OPTIN_MAX_FAILURES ? { optinCode: undefined } : {}),
        updatedAt: now,
      });
      return { ok: true as const, confirmed };
    }
    await ctx.db.patch(row._id, { inboundSids: sids, updatedAt: now });
    const start = confirmWindowStart(row);
    if (!live || start === undefined || now < start || now - start > OPTIN_TTL_MS) {
      return { ok: true as const, confirmed };
    }
    await ctx.db.patch(row._id, {
      confirmedAt: now,
      consentedAt: now,
      kinds: [...new Set([...row.kinds, "invite", "plan"])],
      optinCount: 0,
      optinCode: undefined,
      optinFailures: undefined,
      pendingMeetings: [],
      updatedAt: now,
    });
    const due = nextSmsWindow(now);
    if (due === null) return { ok: true as const, confirmed: true as const };
    for (const entry of row.pendingMeetings ?? []) {
      const id = ctx.db.normalizeId("meetings", entry);
      if (!id) continue;
      await ctx.scheduler.runAt(due, notifyRef, { id, kind: "invite-sms" });
    }
    return { ok: true as const, confirmed: true as const };
  },
});

export const markOptinSent = mutation({
  args: { secret: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const now = Date.now();
    const row = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (!row || row.stopped || typeof row.confirmedAt === "number") return { ok: true as const };
    const fresh = row.optinSentAt === undefined || now - row.optinSentAt >= OPTIN_COUNT_WINDOW_MS;
    await ctx.db.patch(row._id, {
      optinSentAt: now,
      optinCount: fresh ? 1 : (row.optinCount ?? 0) + 1,
      updatedAt: now,
    });
    return { ok: true as const };
  },
});

export const releaseOptin = mutation({
  args: { secret: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const row = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (!row || row.stopped || typeof row.confirmedAt === "number") return { ok: true as const };
    await ctx.db.patch(row._id, { optinDueAt: undefined, updatedAt: Date.now() });
    return { ok: true as const };
  },
});
// Quiet-hours hold for the opt-in confirmation text (WR-04): mirror the
// plan path (voice:schedulePlanSms). The due time moves to the next Sydney
// window and the optin-sms notify is rescheduled there, instead of
// releaseOptin clearing the due time and losing the text overnight. Null
// means no time-zone data: hold (keep the due time, schedule nothing).
export const scheduleOptinSms = mutation({
  args: { secret: v.string(), phone: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const now = Date.now();
    const id = ctx.db.normalizeId("meetings", args.meetingId);
    if (!id || !(await ctx.db.get(id))) return { ok: false as const, at: null as number | null };
    const row = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (!row || row.stopped || typeof row.confirmedAt === "number") return { ok: false as const, at: null as number | null };
    const at = nextSmsWindow(now);
    if (at === null) return { ok: false as const, at: null as number | null };
    await ctx.db.patch(row._id, { optinDueAt: at, updatedAt: now });
    await ctx.scheduler.runAt(at, notifyRef, { id, kind: "optin-sms" });
    return { ok: true as const, at };
  },
});

// Quiet-hours hold for the post-YES invite text (WR-04), mirroring
// voice:schedulePlanSms: reschedule the invite-sms notify at the next
// Sydney window instead of dropping the text. Delivery re-checks consent
// and call end, so a held invite for a meeting that has since ended sends
// nothing. Null means no time-zone data: hold (schedule nothing).
export const scheduleInviteSms = mutation({
  args: { secret: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const now = Date.now();
    const id = ctx.db.normalizeId("meetings", args.meetingId);
    if (!id || !(await ctx.db.get(id))) return { ok: false as const, at: null as number | null };
    const at = nextSmsWindow(now);
    if (at === null) return { ok: false as const, at: null as number | null };
    await ctx.scheduler.runAt(at, notifyRef, { id, kind: "invite-sms" });
    return { ok: true as const, at };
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
    // A STOP drops the code too, so nothing can confirm after it even if a later YES arrives.
    await ctx.db.patch(found._id, { stopped: true, stoppedAt: now, updatedAt: now, optinCode: undefined });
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
// A stuck unconfirmed claim therefore blocks its key; the sweep skips such
// meetings silently for that pass instead of retrying them.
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
