import { makeFunctionReference } from "convex/server";
import { v, type GenericId } from "convex/values";
import { action, internalAction, internalMutation, internalQuery, mutation, query, type ActionCtx } from "./lib/fn";
import { busyTimes, createMeetEvent, googleReady } from "./lib/google";
import { hexId, siteKey } from "./lib/keys";
import { findMeetingByConversation } from "./lib/conversation";
import { fillFromDraft, type DraftCard } from "./lib/draft";
import { RECAP_EVENT, recapFields, type Recap } from "./lib/recap";
import { ROOM_LEASE_MS } from "./lib/room";
import { AGENT, BRAND } from "./lib/site";
import { joinMeeting, tavusReady, voiceReady } from "./lib/tavus";

type Id = GenericId<"meetings">;

export const LEAD_MS = 60_000;
export const RETRY_MS = 30_000;
export const MAX_JOIN_ATTEMPTS = 4;
export const MAX_PROVISION_ATTEMPTS = 12;
export const MAX_LIVE = 3;
export const EMAIL_LIMIT = 3;
export const IP_LIMIT = 5;
export const RECAP_WAIT_MS = 10 * 60_000;
export const RECAP_RETRY_MS = 10 * 60_000;
export const RECAP_LEASE_MS = 90_000;
export const MAX_RECAP_ATTEMPTS = 6;
const DAY_MS = 24 * 3_600_000;
const ACTIVE = ["requested", "scheduled", "joining", "live"] as const;
const isActive = (status: string) => (ACTIVE as readonly string[]).includes(status);

const ref = {
  get: makeFunctionReference<"query", { id: Id }, MeetingDoc | null>("meetings:getInternal"),
  create: makeFunctionReference<
    "mutation",
    CreateArgs,
    { ok: true; id: Id; existing?: boolean } | { ok: false; reason: "slot_taken" | "rate_limited" | "busy" }
  >("meetings:create"),
  patch: makeFunctionReference<"mutation", { id: Id; fields: Patch }, null>("meetings:patch"),
  claim: makeFunctionReference<"mutation", { id: Id }, MeetingDoc | null>("meetings:claimSummon"),
  fail: makeFunctionReference<"mutation", { id: Id; error: string }, boolean>("meetings:failSummon"),
  finish: makeFunctionReference<"mutation", { id: Id; conversationId?: string; error?: string }, { retry: boolean }>("meetings:finishSummon"),
  taken: makeFunctionReference<"query", { from: number; to: number }, { start: number; end: number }[]>("meetings:takenInternal"),
  summon: makeFunctionReference<"action", { id: Id }, string>("meetings:summon"),
  provision: makeFunctionReference<"action", { id: Id; notify: boolean }, null>("meetings:provision"),
  notify: makeFunctionReference<"action", { id: Id; kind: "confirmed" | "failed" | "recap" }, null>("meetings:notify"),
};

type MeetingDoc = {
  _id: Id;
  _creationTime: number;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  topic: string;
  notes?: string;
  mode: "now" | "scheduled";
  startsAt: number;
  endsAt: number;
  timezone: string;
  siteUrl: string;
  ipHash?: string;
  status: "requested" | "scheduled" | "joining" | "live" | "completed" | "failed";
  meetUrl?: string;
  calendarEventId?: string;
  tavusConversationId?: string;
  voiceConversationId?: string;
  voiceUrl?: string;
  voiceClaimedAt?: number;
  voiceStartsAt?: number;
  voiceEndsAt?: number;
  roomUrl?: string;
  roomClaimedAt?: number;
  cardToken?: string;
  draft?: DraftCard;
  transcript?: { role: "user" | "assistant"; content: string }[];
  recap?: Recap;
  recapError?: string;
  recapDueAt?: number;
  recapClaimedAt?: number;
  recapAttempts?: number;
  attempts: number;
  provisionAttempts: number;
  provisionTriedAt?: number;
  joiningAt?: number;
  recapSentAt?: number;
  voiceTranscript?: { role: "user" | "assistant"; content: string }[];
  voiceRecap?: Recap;
  voiceRecapError?: string;
  voiceRecapSentAt?: number;
  voiceRecapClaimedAt?: number;
  resourcesSent?: string[];
  perceptionAnalysis?: string;
  lastError: string;
  createdAt: number;
};

type CreateArgs = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  topic: string;
  notes?: string;
  mode: "now" | "scheduled";
  startsAt: number;
  endsAt: number;
  timezone: string;
  siteUrl: string;
  ipHash?: string;
};

type Patch = Partial<
  Pick<MeetingDoc, "status" | "meetUrl" | "calendarEventId" | "tavusConversationId" | "lastError" | "provisionTriedAt" | "provisionAttempts">
>;

const patchFields = v.object({
  status: v.optional(
    v.union(v.literal("requested"), v.literal("scheduled"), v.literal("joining"), v.literal("live"), v.literal("completed"), v.literal("failed")),
  ),
  meetUrl: v.optional(v.string()),
  calendarEventId: v.optional(v.string()),
  tavusConversationId: v.optional(v.string()),
  lastError: v.optional(v.string()),
  provisionTriedAt: v.optional(v.number()),
  provisionAttempts: v.optional(v.number()),
});

function newToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function guard(secret: string) {
  const expected = process.env.SITE_SERVER_SECRET ?? "";
  if (!expected || secret.length !== expected.length) throw new Error("unauthorized");
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  if (diff !== 0) throw new Error("unauthorized");
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 300);

export const status = action({
  args: { secret: v.string() },
  handler: async (_ctx, args) => {
    guard(args.secret);
    return { calendar: googleReady(), tavus: tavusReady(), voice: voiceReady(), agent: AGENT };
  },
});

export const takenInternal = internalQuery({
  args: { from: v.number(), to: v.number() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("meetings")
      .withIndex("by_start", (q) => q.gte("startsAt", args.from - 24 * 3_600_000).lt("startsAt", args.to))
      .collect();
    return rows
      .filter((m) => isActive(m.status) && m.endsAt > args.from)
      .map((m) => ({ start: m.startsAt, end: m.endsAt }));
  },
});

export const busy = action({
  args: { secret: v.string(), from: v.number(), to: v.number() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const taken = await ctx.runQuery(ref.taken, { from: args.from, to: args.to });
    let google: { start: number; end: number }[] = [];
    let calendarError = "";
    if (googleReady()) {
      try {
        google = await busyTimes(args.from, args.to);
      } catch (err) {
        calendarError = errorText(err);
        console.error("meetings busy: google freebusy failed", calendarError);
      }
    }
    return { busy: [...taken, ...google], calendar: googleReady(), calendarError };
  },
});

export const create = internalMutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    topic: v.string(),
    notes: v.optional(v.string()),
    mode: v.union(v.literal("now"), v.literal("scheduled")),
    startsAt: v.number(),
    endsAt: v.number(),
    timezone: v.string(),
    siteUrl: v.string(),
    ipHash: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const mine = await ctx.db
      .query("meetings")
      .withIndex("by_email", (q) => q.eq("email", args.email).gt("createdAt", now - DAY_MS))
      .collect();
    const near =
      args.mode === "scheduled"
        ? await ctx.db
            .query("meetings")
            .withIndex("by_start", (q) => q.gte("startsAt", args.startsAt - DAY_MS).lt("startsAt", args.endsAt))
            .collect()
        : [];
    const same =
      args.mode === "scheduled"
        ? near.find((m) => m.email === args.email && m.mode === "scheduled" && m.startsAt === args.startsAt && isActive(m.status))
        : mine.find((m) => m.mode === "now" && isActive(m.status) && m.endsAt > now);
    if (same) {
      if (!same.cardToken) await ctx.db.patch(same._id, { cardToken: newToken() });
      return { ok: true as const, id: same._id, existing: true };
    }
    if (mine.length >= EMAIL_LIMIT) return { ok: false as const, reason: "rate_limited" as const };
    const ipHash = args.ipHash;
    if (ipHash) {
      const fromIp = await ctx.db
        .query("meetings")
        .withIndex("by_ip", (q) => q.eq("ipHash", ipHash).gt("createdAt", now - DAY_MS))
        .take(IP_LIMIT);
      if (fromIp.length >= IP_LIMIT) return { ok: false as const, reason: "rate_limited" as const };
    }
    if (args.mode === "now") {
      const current = await ctx.db
        .query("meetings")
        .withIndex("by_start", (q) => q.gte("startsAt", now - 2 * 3_600_000).lte("startsAt", now + 2 * LEAD_MS))
        .collect();
      const inCall = current.filter(
        (m) =>
          m.endsAt > now &&
          (m.status === "joining" || m.status === "live" || (m.mode === "now" && (m.status === "requested" || m.status === "scheduled"))),
      );
      if (inCall.length >= MAX_LIVE) return { ok: false as const, reason: "busy" as const };
    } else {
      const clash = near.some((m) => m.mode === "scheduled" && isActive(m.status) && m.startsAt < args.endsAt && m.endsAt > args.startsAt);
      if (clash) return { ok: false as const, reason: "slot_taken" as const };
    }
    const id = await ctx.db.insert("meetings", {
      ...args,
      cardToken: newToken(),
      status: "requested",
      attempts: 0,
      provisionAttempts: 0,
      lastError: "",
      createdAt: now,
    });
    return { ok: true as const, id };
  },
});

export const getInternal = internalQuery({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => ctx.db.get(args.id),
});

export const get = query({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    return id ? await ctx.db.get(id) : null;
  },
});

export const patch = internalMutation({
  args: { id: v.id("meetings"), fields: patchFields },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, args.fields);
    return null;
  },
});

export const claimSummon = internalMutation({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => {
    const m = await ctx.db.get(args.id);
    const now = Date.now();
    if (!m || m.status !== "scheduled" || !m.meetUrl || m.tavusConversationId || now >= m.endsAt) return null;
    // The visitor chose the browser room (or is opening it right now): Ming must not also join the Meet.
    if (m.roomUrl || (m.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS) return null;
    if (m.attempts > 0 && m.joiningAt && now - m.joiningAt < RETRY_MS) return null;
    await ctx.db.patch(args.id, { status: "joining", joiningAt: now, attempts: m.attempts + 1 });
    return { ...m, status: "joining" as const, attempts: m.attempts + 1 };
  },
});

export const finishSummon = internalMutation({
  args: { id: v.id("meetings"), conversationId: v.optional(v.string()), error: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const m = await ctx.db.get(args.id);
    if (!m) return { retry: false };
    if (args.conversationId) {
      await ctx.db.patch(args.id, { status: "live", tavusConversationId: args.conversationId, lastError: "" });
      return { retry: false };
    }
    const retry = m.attempts < MAX_JOIN_ATTEMPTS && Date.now() < m.endsAt - 2 * 60_000;
    await ctx.db.patch(args.id, { status: retry ? "scheduled" : "failed", lastError: args.error ?? "unknown" });
    return { retry };
  },
});

export const failSummon = internalMutation({
  args: { id: v.id("meetings"), error: v.string() },
  handler: async (ctx, args) => {
    const m = await ctx.db.get(args.id);
    if (!m || m.status !== "scheduled") return false;
    await ctx.db.patch(args.id, { status: "failed", lastError: args.error });
    await ctx.scheduler.runAfter(0, ref.notify, { id: args.id, kind: "failed" });
    return true;
  },
});

async function summonMeeting(ctx: ActionCtx, id: Id): Promise<"joined" | "skipped" | "failed"> {
  if (!tavusReady()) return (await ctx.runMutation(ref.fail, { id, error: "tavus_not_configured" })) ? "failed" : "skipped";
  const meeting = await ctx.runMutation(ref.claim, { id });
  if (!meeting || !meeting.meetUrl) return "skipped";
  const base = (process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "");
  try {
    const conversation = await joinMeeting({
      meetingUrl: meeting.meetUrl,
      name: meeting.name,
      email: meeting.email,
      company: meeting.company,
      topic: meeting.topic,
      notes: meeting.notes,
      mode: meeting.mode,
      startsAt: meeting.startsAt,
      endsAt: meeting.endsAt,
      timezone: meeting.timezone,
      callbackUrl: `${base}/api/tavus/webhook?key=${await siteKey("tavus")}`,
      maxSeconds: Math.max(600, Math.min(3600, Math.round((meeting.endsAt - Math.max(Date.now(), meeting.startsAt)) / 1000) + 300)),
    });
    await ctx.runMutation(ref.finish, { id, conversationId: conversation.id });
    return "joined";
  } catch (err) {
    const error = errorText(err);
    console.error("meetings summon failed", { id, attempt: meeting.attempts, error });
    const { retry } = await ctx.runMutation(ref.finish, { id, error });
    if (retry) await ctx.scheduler.runAfter(RETRY_MS, ref.summon, { id });
    else await ctx.scheduler.runAfter(0, ref.notify, { id, kind: "failed" });
    return "failed";
  }
}

export const summon = internalAction({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => summonMeeting(ctx, args.id),
});

async function provisionMeeting(ctx: ActionCtx, id: Id) {
  const meeting = await ctx.runQuery(ref.get, { id });
  if (!meeting) return null;
  if (meeting.meetUrl) return meeting;
  const tried = { provisionTriedAt: Date.now(), provisionAttempts: meeting.provisionAttempts + 1 };
  if (!googleReady()) {
    await ctx.runMutation(ref.patch, { id, fields: { ...tried, lastError: "calendar_not_configured" } });
    return await ctx.runQuery(ref.get, { id });
  }
  try {
    const event = await createMeetEvent({
      eventId: hexId(id),
      requestId: `${id}-${meeting.provisionAttempts}`,
      summary: `Intro call — ${meeting.name}${meeting.company ? ` (${meeting.company})` : ""} × ${BRAND}`,
      description: [
        `Topic: ${meeting.topic}`,
        "",
        `This intro call is hosted by ${AGENT}, our AI video agent (powered by Tavus), in Google Meet. The conversation is transcribed and shared with Ove at ${BRAND}, who follows up personally. Video isn’t recorded.`,
        "",
        `Privacy: ${(process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "")}/privacy`,
      ].join("\n"),
      start: meeting.startsAt,
      end: meeting.endsAt,
      attendees: [meeting.email],
    });
    await ctx.runMutation(ref.patch, {
      id,
      fields: {
        ...tried,
        meetUrl: event.meetUrl,
        calendarEventId: event.id,
        status: "scheduled",
        lastError: event.open ? "" : "meet_space_not_open",
      },
    });
  } catch (err) {
    const error = errorText(err);
    console.error("meetings provision failed", { id, error });
    await ctx.runMutation(ref.patch, { id, fields: { ...tried, lastError: error } });
  }
  return await ctx.runQuery(ref.get, { id });
}

async function arrange(ctx: ActionCtx, meeting: MeetingDoc) {
  if (!meeting.meetUrl) return;
  if (!tavusReady()) {
    await ctx.runMutation(ref.patch, { id: meeting._id, fields: { lastError: "tavus_not_configured" } });
    return;
  }
  if (meeting.mode === "now") {
    await summonMeeting(ctx, meeting._id);
    return;
  }
  await ctx.scheduler.runAt(Math.max(Date.now(), meeting.startsAt - LEAD_MS), ref.summon, { id: meeting._id });
}

export const provision = internalAction({
  args: { id: v.id("meetings"), notify: v.boolean() },
  handler: async (ctx, args) => {
    const before = await ctx.runQuery(ref.get, { id: args.id });
    if (!before || before.meetUrl || before.status !== "requested") return null;
    const meeting = await provisionMeeting(ctx, args.id);
    if (meeting?.meetUrl) {
      await arrange(ctx, meeting);
      if (args.notify) await ctx.runAction(ref.notify, { id: args.id, kind: "confirmed" });
    }
    return null;
  },
});

export const book = action({
  args: {
    secret: v.string(),
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    topic: v.string(),
    notes: v.optional(v.string()),
    mode: v.union(v.literal("now"), v.literal("scheduled")),
    startsAt: v.number(),
    endsAt: v.number(),
    timezone: v.string(),
    siteUrl: v.string(),
    ipHash: v.optional(v.string()),
  },
  handler: async (ctx, { secret, ...rest }) => {
    guard(secret);
    const created = await ctx.runMutation(ref.create, rest);
    if (!created.ok) return { ok: false as const, reason: created.reason };
    const meeting = await provisionMeeting(ctx, created.id);
    if (meeting?.meetUrl) await arrange(ctx, meeting);
    const final = await ctx.runQuery(ref.get, { id: created.id });
    return {
      ok: true as const,
      id: created.id as string,
      status: final?.status ?? "requested",
      meetUrl: final?.meetUrl ?? "",
      cardToken: final?.cardToken ?? "",
      error: final?.lastError ?? "",
    };
  },
});

export const notify = internalAction({
  args: { id: v.id("meetings"), kind: v.union(v.literal("confirmed"), v.literal("failed"), v.literal("recap")) },
  handler: async (ctx, args) => {
    const meeting = await ctx.runQuery(ref.get, { id: args.id });
    if (!meeting) return null;
    const base = (process.env.SITE_URL || meeting.siteUrl).replace(/\/$/, "");
    try {
      const res = await fetch(`${base}/api/meetings/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-site-key": await siteKey("notify") },
        body: JSON.stringify({ id: args.id, kind: args.kind }),
      });
      if (!res.ok) console.error("meetings notify rejected", { id: args.id, status: res.status });
    } catch (err) {
      console.error("meetings notify failed", { id: args.id, error: errorText(err) });
    }
    return null;
  },
});

export const tavusEvent = mutation({
  args: {
    secret: v.string(),
    conversationId: v.string(),
    event: v.string(),
    transcript: v.optional(v.array(v.object({ role: v.union(v.literal("user"), v.literal("assistant")), content: v.string() }))),
    recap: v.optional(recapFields),
    recapError: v.optional(v.string()),
    perception: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    guard(args.secret);
    const found = await findMeetingByConversation(ctx, args.conversationId);
    if (!found) return null;
    const { meeting, channel } = found;
    if (channel === "voice") {
      // The audio-only follow-up never touches the Meet transcript, recap or status. Like the Meet path, one callback
      // claims the send for RECAP_LEASE_MS before the email goes out, so a transcript and a recap arriving together
      // cannot both mail; a failed send is retried by Tavus once the lease has lapsed.
      const now = Date.now();
      const duplicate = Boolean(meeting.voiceRecapSentAt);
      const claimable = !duplicate && (meeting.voiceRecapClaimedAt ?? 0) <= now - RECAP_LEASE_MS;
      if (args.event === "application.transcription_ready") {
        const voiceTranscript = meeting.voiceTranscript ?? args.transcript ?? [];
        const fields = {
          ...(meeting.voiceTranscript ? {} : { voiceTranscript }),
          ...(claimable ? { voiceRecapClaimedAt: now } : {}),
        };
        if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);
        return { duplicate, recap: claimable, channel, meeting: { ...meeting, ...fields, voiceTranscript } };
      }
      if (args.event === RECAP_EVENT) {
        const voiceRecap = meeting.voiceRecap ?? fillFromDraft(args.recap, meeting.draft);
        const voiceRecapError = voiceRecap ? undefined : (meeting.voiceRecapError ?? args.recapError ?? "recap_empty");
        const send = Boolean(meeting.voiceTranscript) && claimable;
        const fields = {
          ...(voiceRecap && !meeting.voiceRecap ? { voiceRecap } : {}),
          ...(voiceRecapError && !meeting.voiceRecapError ? { voiceRecapError } : {}),
          ...(send ? { voiceRecapClaimedAt: now } : {}),
        };
        if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);
        return { duplicate, recap: send, channel, meeting: { ...meeting, ...fields } };
      }
      return { duplicate: false, recap: false, channel, meeting };
    }
    const now = Date.now();
    const claimable = (m: { recapSentAt?: number; recapClaimedAt?: number }) => !m.recapSentAt && (m.recapClaimedAt ?? 0) <= now - RECAP_LEASE_MS;
    if (args.event === "application.transcription_ready") {
      const transcript = meeting.transcript ?? args.transcript ?? [];
      const analysed = Boolean(meeting.recap || meeting.recapError);
      const send = analysed && claimable(meeting);
      const fields = {
        ...(meeting.transcript ? {} : { transcript, status: "completed" as const }),
        ...(send ? { recapClaimedAt: now } : {}),
        ...(!meeting.transcript || send ? { recapDueAt: now + (analysed ? RECAP_RETRY_MS : RECAP_WAIT_MS) } : {}),
      };
      if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);
      return { duplicate: Boolean(meeting.recapSentAt), recap: send, channel, meeting: { ...meeting, ...fields, transcript, status: "completed" as const } };
    }
    if (args.event === RECAP_EVENT) {
      const recap = meeting.recap ?? fillFromDraft(args.recap, meeting.draft);
      const recapError = recap ? undefined : (meeting.recapError ?? args.recapError ?? "recap_empty");
      const send = Boolean(meeting.transcript) && claimable(meeting);
      const fields = {
        ...(recap && !meeting.recap ? { recap } : {}),
        ...(recapError && !meeting.recapError ? { recapError } : {}),
        ...(send ? { recapClaimedAt: now, recapDueAt: now + RECAP_RETRY_MS } : {}),
      };
      if (Object.keys(fields).length) await ctx.db.patch(meeting._id, fields);
      return { duplicate: Boolean(meeting.recapSentAt), recap: send, channel, meeting: { ...meeting, ...fields } };
    }
    if (args.event === "application.perception_analysis" && args.perception) {
      const perceptionAnalysis = meeting.perceptionAnalysis ?? args.perception;
      if (!meeting.perceptionAnalysis) await ctx.db.patch(meeting._id, { perceptionAnalysis });
      return { duplicate: false, recap: false, channel, meeting: { ...meeting, perceptionAnalysis } };
    }
    if (args.event === "system.shutdown" && meeting.status === "live") {
      await ctx.db.patch(meeting._id, { status: "completed" });
    }
    return { duplicate: false, recap: false, channel, meeting };
  },
});

export const markVoiceRecapSent = mutation({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    if (id) await ctx.db.patch(id, { voiceRecapSentAt: Date.now() });
    return null;
  },
});

// A failed voice recap email hands the send back, so Tavus's retry can mail even inside the lease. Only the claim that
// send held is cleared: a newer callback that claimed after the lease lapsed keeps its claim while its email goes out.
export const releaseVoiceRecap = mutation({
  args: { secret: v.string(), id: v.string(), claimedAt: v.number() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    const meeting = id ? await ctx.db.get(id) : null;
    if (meeting && meeting.voiceRecapClaimedAt === args.claimedAt) await ctx.db.patch(meeting._id, { voiceRecapClaimedAt: undefined });
    return null;
  },
});

export const markRecapSent = mutation({
  args: { secret: v.string(), id: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.id);
    if (id) await ctx.db.patch(id, { recapSentAt: Date.now() });
    return null;
  },
});

export const sweep = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    let summoned = 0;
    let provisioned = 0;
    const due = await ctx.db
      .query("meetings")
      .withIndex("by_status_start", (q) => q.eq("status", "scheduled").lte("startsAt", now + LEAD_MS))
      .take(50);
    for (const m of due) {
      if (m.endsAt + 15 * 60_000 < now) {
        await ctx.db.patch(m._id, { status: "failed", lastError: m.lastError || "missed_window" });
        await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "failed" });
        continue;
      }
      if (m.meetUrl && !m.tavusConversationId && !m.roomUrl) {
        await ctx.scheduler.runAfter(0, ref.summon, { id: m._id });
        summoned++;
      }
    }
    const joining = await ctx.db.query("meetings").withIndex("by_status_start", (q) => q.eq("status", "joining")).take(50);
    for (const m of joining) {
      if ((m.joiningAt ?? 0) < now - 3 * 60_000) {
        await ctx.db.patch(m._id, { status: "scheduled", lastError: m.lastError || "join_stalled" });
        await ctx.scheduler.runAfter(0, ref.summon, { id: m._id });
        summoned++;
      }
    }
    const live = await ctx.db.query("meetings").withIndex("by_status_start", (q) => q.eq("status", "live")).take(50);
    for (const m of live) {
      if (m.endsAt + 45 * 60_000 < now) await ctx.db.patch(m._id, { status: "completed" });
    }
    let recapped = 0;
    const completed = await ctx.db
      .query("meetings")
      .withIndex("by_status_start", (q) => q.eq("status", "completed").gte("startsAt", now - 2 * DAY_MS))
      .take(100);
    for (const m of completed) {
      if (!m.transcript || m.recapSentAt || !m.recapDueAt || m.recapDueAt > now) continue;
      if ((m.recapAttempts ?? 0) >= MAX_RECAP_ATTEMPTS || (m.recapClaimedAt ?? 0) > now - RECAP_LEASE_MS) continue;
      await ctx.db.patch(m._id, { recapClaimedAt: now, recapDueAt: now + RECAP_RETRY_MS, recapAttempts: (m.recapAttempts ?? 0) + 1 });
      await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "recap" });
      recapped++;
    }
    const requested = await ctx.db.query("meetings").withIndex("by_status_start", (q) => q.eq("status", "requested")).take(50);
    for (const m of requested) {
      if (m.endsAt < now) {
        await ctx.db.patch(m._id, { status: "failed", lastError: m.lastError || "never_provisioned" });
        continue;
      }
      if (m.provisionAttempts >= MAX_PROVISION_ATTEMPTS || (m.provisionTriedAt ?? 0) > now - 5 * 60_000 || m.createdAt > now - 2 * 60_000) continue;
      await ctx.db.patch(m._id, { provisionTriedAt: now });
      await ctx.scheduler.runAfter(0, ref.provision, { id: m._id, notify: true });
      provisioned++;
    }
    return { summoned, provisioned, recapped };
  },
});
