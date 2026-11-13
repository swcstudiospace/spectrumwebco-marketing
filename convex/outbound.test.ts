/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeFunctionReference } from "convex/server";
import type { GenericId } from "convex/values";
import type { TestConvex } from "convex-test";
import schema from "./schema";
import { OP_WINDOW_MS, signOutboundOp, type OutboundOpFields } from "./lib/outboundOpMac";

const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./voice.ts", "./lib/*.ts"]),
};

const SECRET = "test-secret";
const OP_KEY = "test-op-key";
const BAD_MAC = "0".repeat(64);
const BAD_NONCE = "bad-mac-nonce";
const MISSING_MAC = /opMac|unauthorized/;

type SettleOutcome = { status: "accepted"; callSid: string } | { status: "definitely_failed" };
type Signed = { opMac: string; opTs: number; opNonce: string };
type OpInput = {
  meetingId: string;
  claimId?: string;
  callSid?: string;
  xaiCallId?: string;
  status?: "ended" | "failed";
  outcome?: SettleOutcome;
};

const claim = makeFunctionReference<"mutation", { secret: string; meetingId: string; opMac: string; opTs: number; opNonce: string }, { ok: boolean; reason?: string; phone?: string; claimId?: string }>("voice:claimOutbound");
const bind = makeFunctionReference<"mutation", { secret: string; meetingId: string; xaiCallId: string; claimId?: string; opMac: string; opTs: number; opNonce: string }, { ok: boolean; reason?: string; name?: string; claimId?: string; duplicate?: boolean }>("voice:bindPhoneCall");
const bridge = makeFunctionReference<"mutation", { secret: string; meetingId: string; claimId?: string; callSid?: string; opMac: string; opTs: number; opNonce: string }, { ok: boolean; reason?: string; claimId?: string; bridge?: boolean }>("voice:markBridging");
const finish = makeFunctionReference<"mutation", { secret: string; meetingId: string; status: "ended" | "failed"; claimId?: string; callSid?: string; xaiCallId?: string; opMac: string; opTs: number; opNonce: string }, { ok: boolean; reason?: string; claimId?: string; duplicate?: boolean }>("voice:finishOutbound");
const settle = makeFunctionReference<
  "mutation",
  { secret: string; meetingId: string; claimId: string; outcome: SettleOutcome; opMac: string; opTs: number; opNonce: string },
  { ok: boolean; reason?: string }
>("voice:settleOutboundClaim");

// Signs exactly the values each mutation receives, as the edge does. settle carries its status and provider id inside outcome.
async function signed<A extends OpInput>(op: string, args: A): Promise<A & Signed> {
  const outcome = args.outcome as SettleOutcome | undefined;
  const fields: OutboundOpFields = outcome
    ? { op, meetingId: args.meetingId, claimId: args.claimId, status: outcome.status, callSid: outcome.status === "accepted" ? outcome.callSid : undefined }
    : { op, meetingId: args.meetingId, claimId: args.claimId, callSid: args.callSid, xaiCallId: args.xaiCallId, status: args.status };
  return { ...args, ...(await signOutboundOp(fields)) };
}

async function meeting(t: { run: <T>(fn: (ctx: { db: { insert: (table: "meetings", doc: Record<string, unknown>) => Promise<T> } }) => Promise<T>) => Promise<T> }, phone = "0412345678", smsOptIn = true) {
  return t.run(async (ctx) => {
    const now = Date.now();
    return ctx.db.insert("meetings", {
      name: "Ada",
      email: "ada@example.com",
      phone,
      smsOptIn,
      topic: "intake",
      mode: "scheduled",
      startsAt: now,
      endsAt: now + 1_800_000,
      timezone: "Australia/Sydney",
      siteUrl: "https://www.spectrumweb.co",
      status: "scheduled",
      attempts: 0,
      lastError: "",
      createdAt: now,
    });
  });
}

async function confirmedMeeting() {
  const t = convexTest(schema, modules);
  const id = await meeting(t);
  await t.run(async (ctx) => {
    await ctx.db.insert("smsConsents", {
      phone: "61412345678",
      consentedAt: Date.now(),
      confirmedAt: Date.now(),
      kinds: ["invite", "plan"],
      stopped: false,
      updatedAt: Date.now(),
    });
  });
  const attempt = async () => {
    const result = await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }));
    expect(result).toMatchObject({ ok: true, claimId: expect.any(String) });
    if (!result.claimId) throw new Error("missing claimId");
    return result.claimId;
  };
  const row = (claimId: string) => t.run(async (ctx) => {
    const rowId = ctx.db.normalizeId("outboundCalls", claimId);
    return rowId ? ctx.db.get(rowId) : null;
  });
  return { t, id, attempt, row };
}

// Everything a refused mutation could touch: the attempt table, the meeting and the scheduler.
async function snapshot(t: TestConvex<typeof schema>, id: GenericId<"meetings">) {
  return t.run(async (ctx) => ({
    calls: await ctx.db.query("outboundCalls").collect(),
    meeting: await ctx.db.get(id),
    scheduled: await ctx.db.system.query("_scheduled_functions").collect(),
  }));
}

describe("outbound claim", () => {
  beforeEach(() => {
    vi.stubEnv("SITE_SERVER_SECRET", SECRET);
    vi.stubEnv("OUTBOUND_OP_KEY", OP_KEY);
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("refuses a confirmed booking outside 8am to 8pm Sydney", async () => {
    vi.setSystemTime(new Date("2026-10-09T12:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await meeting(t);
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        phone: "61412345678",
        consentedAt: Date.now(),
        confirmedAt: Date.now(),
        kinds: ["invite", "plan"],
        stopped: false,
        updatedAt: Date.now(),
      });
    });
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toMatchObject({ ok: false, reason: "quiet" });
  });

  it("dials only a YES-confirmed number and binds the xAI call onto that meeting", async () => {
    const t = convexTest(schema, modules);
    const id = await meeting(t);
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toMatchObject({ ok: false, reason: "unconfirmed" });
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        phone: "61412345678",
        consentedAt: Date.now(),
        confirmedAt: Date.now(),
        kinds: ["invite", "plan"],
        stopped: false,
        updatedAt: Date.now(),
      });
    });
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toMatchObject({ ok: true, phone: "61412345678", name: "Ada" });
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "call-1" }))).toMatchObject({ ok: true, name: "Ada" });
    const stored = await t.run(async (ctx) => ctx.db.get(id));
    expect(stored?.phoneCallId).toBe("call-1");
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toMatchObject({ ok: false, reason: "open" });
  });

  it("refuses an xAI call id already held by another meeting's attempt", async () => {
    const { t, id, attempt } = await confirmedMeeting();
    const claimId = await attempt();
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, claimId, xaiCallId: "xai-shared" }))).toMatchObject({ ok: true, duplicate: false });
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, claimId, xaiCallId: "xai-shared" }))).toMatchObject({ ok: true, duplicate: true });
    const otherId = await meeting(t, "0498765432");
    const otherClaim = await t.run((ctx) => ctx.db.insert("outboundCalls", { meetingId: otherId, phone: "61498765432", status: "dialing", createdAt: Date.now(), updatedAt: Date.now() }));
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: otherId, claimId: otherClaim, xaiCallId: "xai-shared" }))).toEqual({ ok: false, reason: "identity" });
    expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: otherId, status: "ended", claimId: otherClaim, xaiCallId: "xai-shared" }))).toEqual({ ok: false, reason: "identity" });
  });

  it("does not clear a STOP by ticking a later booking", async () => {
    const t = convexTest(schema, modules);
    const id = await meeting(t);
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        phone: "61412345678",
        consentedAt: Date.now(),
        confirmedAt: Date.now(),
        kinds: ["invite"],
        stopped: true,
        updatedAt: Date.now(),
      });
    });
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toMatchObject({ ok: false, reason: "stopped" });
  });

  it("AC-1 admits exactly one concurrent claim and returns its durable row id", async () => {
    const { t, id, row } = await confirmedMeeting();
    const results = await Promise.all(Array.from({ length: 4 }, async () => t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))));
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results.filter((result) => !result.ok)).toEqual(Array.from({ length: 3 }, () => ({ ok: false, reason: "open" })));
    const winner = results.find((result) => result.ok);
    expect(winner?.claimId).toEqual(expect.any(String));
    expect(await row(winner!.claimId!)).toMatchObject({ meetingId: id, status: "dialing" });
    expect(await t.run(async (ctx) => ctx.db.query("outboundCalls").collect())).toHaveLength(1);
  });

  it.each(["dialing", "bridging"] as const)("AC-1 retains %s without a callSid beyond the former deadline and for days", async (status) => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    if (status === "bridging") expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id }))).toEqual({ ok: true, claimId, bridge: true });
    for (const age of [16 * 60_000, 3 * 86_400_000]) {
      vi.setSystemTime(new Date(Date.parse("2026-10-09T03:00:00Z") + age));
      expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toEqual({ ok: false, reason: "open" });
      expect(await row(claimId)).toMatchObject({ status });
      expect((await row(claimId))?.callSid).toBeUndefined();
    }
    expect(await t.run(async (ctx) => ctx.db.query("outboundCalls").collect())).toHaveLength(1);
  });

  it("AC-2 keeps an accepted call blocked after an unconfirmed settlement beyond fifteen minutes", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    // The provider accepted, but the bookkeeping write could not authenticate.
    // This exercises a real rejected mutation rather than a successful claim mock.
    await expect(t.mutation(settle, await signed("settle", { secret: "wrong", meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-accepted" } }))).rejects.toThrow("unauthorized");
    vi.setSystemTime(new Date("2026-10-09T03:16:00Z"));
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toEqual({ ok: false, reason: "open" });
    expect((await row(claimId))?.callSid).toBeUndefined();
    expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-accepted" } }))).toEqual({ ok: true });
    expect(await row(claimId)).toMatchObject({ status: "dialing", callSid: "CA-accepted" });
  });

  it("AC-2 allows callbacks to progress durable pending and settlement does not regress live", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    vi.setSystemTime(new Date("2026-10-09T03:16:00Z"));
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id }))).toEqual({ ok: true, claimId, bridge: true });
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-1" }))).toMatchObject({ ok: true });
    const live = await row(claimId);
    expect(live).toMatchObject({ status: "live", xaiCallId: "xai-1" });
    vi.setSystemTime(new Date("2026-10-09T03:20:00Z"));
    expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-1" } }))).toEqual({ ok: true });
    expect(await row(claimId)).toMatchObject({ status: "live", callSid: "CA-1", updatedAt: live!.updatedAt });
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toEqual({ ok: false, reason: "open" });
  });

  it("AC-1 retains the exact two-hour live policy without extending it on accepted settlement retries", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-1" }));
    const liveAt = Date.now();
    vi.setSystemTime(liveAt + 60_000);
    const accepted = { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted" as const, callSid: "CA-1" } };
    expect(await t.mutation(settle, await signed("settle", accepted))).toEqual({ ok: true });
    vi.setSystemTime(liveAt + 2 * 3_600_000 - 1);
    expect(await t.mutation(settle, await signed("settle", accepted))).toEqual({ ok: true });
    expect((await row(claimId))?.updatedAt).toBe(liveAt);
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toEqual({ ok: false, reason: "open" });
    vi.setSystemTime(liveAt + 2 * 3_600_000);
    const nextId = await attempt();
    expect(nextId).not.toBe(claimId);
  });

  it("AC-2 fences late settlement of an expired live claim from a newer attempt", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-old" }));
    vi.setSystemTime(new Date("2026-10-09T05:00:00Z"));
    const nextId = await attempt();
    const beforeOld = await row(oldId);
    const beforeNext = await row(nextId);
    for (const outcome of [{ status: "accepted" as const, callSid: "CA-old" }, { status: "definitely_failed" as const }]) {
      expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId: oldId, outcome }))).toEqual({ ok: false, reason: "stale" });
      expect(await row(oldId)).toEqual(beforeOld);
      expect(await row(nextId)).toEqual(beforeNext);
    }
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toEqual({ ok: false, reason: "open" });
  });

  it.each(["failed", "ended"] as const)("AC-2 refuses delayed settlement or callback revival of terminal %s", async (status) => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, status }));
    const terminal = await row(claimId);
    expect(terminal?.status).toBe(status);
    for (const outcome of [{ status: "accepted" as const, callSid: "CA-late" }, { status: "definitely_failed" as const }]) {
      expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId, outcome }))).toEqual({ ok: false, reason: "terminal" });
    }
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id }))).toEqual({ ok: false, reason: "terminal" });
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-late" }))).toEqual({ ok: false, reason: "terminal" });
    expect(await row(claimId)).toEqual(terminal);
    vi.setSystemTime(Date.now() + 1);
    const nextId = await attempt();
    expect(nextId).not.toBe(claimId);
  });

  it("AC-2 settles a definite pre-acceptance failure and fences that old claim after a new attempt", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId: oldId, outcome: { status: "definitely_failed" } }))).toEqual({ ok: true });
    const terminal = await row(oldId);
    expect(terminal?.status).toBe("failed");
    vi.setSystemTime(Date.now() + 1);
    const nextId = await attempt();
    expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId: oldId, outcome: { status: "accepted", callSid: "CA-late" } }))).toEqual({ ok: false, reason: "terminal" });
    expect(await row(oldId)).toEqual(terminal);
    expect(await row(nextId)).toMatchObject({ status: "dialing" });
    expect((await row(nextId))?.callSid).toBeUndefined();
  });

  it("AC-2 rejects missing, wrong-table and mismatched claim ids without modifying either meeting", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    const before = await row(claimId);
    const other = await meeting(t);
    const outcome = { status: "accepted" as const, callSid: "CA-1" };
    for (const missingId of ["not-an-id", id]) {
      expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId: missingId, outcome }))).toEqual({ ok: false, reason: "missing" });
    }
    expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: other, claimId, outcome }))).toEqual({ ok: false, reason: "mismatch" });
    expect(await row(claimId)).toEqual(before);
  });

  it("AC-2 rejects an empty or conflicting provider id and never releases an accepted claim", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    for (const callSid of ["", "   "]) {
      expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid } }))).toEqual({ ok: false, reason: "callSid" });
    }
    expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-1" } }))).toEqual({ ok: true });
    const accepted = await row(claimId);
    expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-2" } }))).toEqual({ ok: false, reason: "callSid" });
    expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId, outcome: { status: "definitely_failed" } }))).toEqual({ ok: false, reason: "state" });
    expect(await row(claimId)).toEqual(accepted);
  });

  it.each(["bridging", "live"] as const)("AC-2 refuses definite failure after a %s callback even before callSid persistence", async (status) => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    if (status === "bridging") await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id }));
    else await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-1" }));
    const observed = await row(claimId);
    expect(observed?.status).toBe(status);
    expect(await t.mutation(settle, await signed("settle", { secret: SECRET, meetingId: id, claimId, outcome: { status: "definitely_failed" } }))).toEqual({ ok: false, reason: "state" });
    expect(await row(claimId)).toEqual(observed);
  });

  it("AC-1 preserves secret refusal for claim, settlement and lifecycle callbacks", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    const before = await row(claimId);
    await expect(t.mutation(claim, await signed("claim", { secret: "wrong", meetingId: id }))).rejects.toThrow("unauthorized");
    await expect(t.mutation(settle, await signed("settle", { secret: "wrong", meetingId: id, claimId, outcome: { status: "definitely_failed" } }))).rejects.toThrow("unauthorized");
    await expect(t.mutation(bridge, await signed("bridge", { secret: "wrong", meetingId: id }))).rejects.toThrow("unauthorized");
    await expect(t.mutation(bind, await signed("bind", { secret: "wrong", meetingId: id, xaiCallId: "xai-1" }))).rejects.toThrow("unauthorized");
    await expect(t.mutation(finish, await signed("finish", { secret: "wrong", meetingId: id, status: "failed" }))).rejects.toThrow("unauthorized");
    expect(await row(claimId)).toEqual(before);
  });

  it.each(["ended", "expired-live"] as const)("CB10 fences all delayed A callbacks when %s A has a newer pending B", async (prior) => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId: oldId, callSid: "CA-A" }));
    await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, claimId: oldId, xaiCallId: "xai-A" }));
    if (prior === "ended") await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, claimId: oldId, xaiCallId: "xai-A", status: "ended" }));
    vi.setSystemTime(Date.now() + (prior === "ended" ? 1 : 2 * 3_600_000));
    const nextId = await attempt();
    const oldBefore = await row(oldId);
    const nextBefore = await row(nextId);
    const meetingBefore = await t.run((ctx) => ctx.db.get(id));
    const scheduledBefore = await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect());
    for (const explicit of [true, false]) {
      const identity = { secret: SECRET, meetingId: id, ...(explicit ? { claimId: oldId } : {}) };
      expect(await t.mutation(bridge, await signed("bridge", { ...identity, callSid: "CA-A" }))).toEqual({ ok: false, reason: "stale" });
      expect(await t.mutation(bind, await signed("bind", { ...identity, xaiCallId: "xai-A" }))).toEqual({ ok: false, reason: "stale" });
      for (const status of ["ended", "failed"] as const) {
        expect(await t.mutation(finish, await signed("finish", { ...identity, xaiCallId: "xai-A", status }))).toEqual({ ok: false, reason: "stale" });
        expect(await t.mutation(finish, await signed("finish", { ...identity, callSid: "CA-A", status }))).toEqual({ ok: false, reason: "stale" });
      }
    }
    expect(await row(oldId)).toEqual(oldBefore);
    expect(await row(nextId)).toEqual(nextBefore);
    expect(await t.run((ctx) => ctx.db.get(id))).toEqual(meetingBefore);
    expect(await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect())).toEqual(scheduledBefore);
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toEqual({ ok: false, reason: "open" });
  });

  it("CB10 makes reordered/concurrent bridge and bind callbacks monotone and grants one session", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    const identity = { secret: SECRET, meetingId: id, claimId };
    vi.setSystemTime(Date.now() + 1000);
    const bridges = await Promise.all(Array.from({ length: 3 }, async () => t.mutation(bridge, await signed("bridge", { ...identity, callSid: "CA-1" }))));
    expect(bridges).toEqual(Array.from({ length: 3 }, () => ({ ok: true, claimId, bridge: true })));
    const bridged = await row(claimId);
    vi.setSystemTime(Date.now() + 1000);
    expect(await t.mutation(bridge, await signed("bridge", { ...identity, callSid: "CA-1" }))).toEqual({ ok: true, claimId, bridge: true });
    expect(await row(claimId)).toEqual(bridged);
    const bindings = await Promise.all(Array.from({ length: 3 }, async () => t.mutation(bind, await signed("bind", { ...identity, xaiCallId: "xai-1" }))));
    expect(bindings.filter((result) => result.ok && result.duplicate === false)).toEqual([{ ok: true, claimId, duplicate: false, name: "Ada", topic: "intake" }]);
    expect(bindings.filter((result) => result.duplicate === true)).toEqual(Array.from({ length: 2 }, () => ({ ok: true, claimId, duplicate: true })));
    const live = await row(claimId);
    const meetingBefore = await t.run((ctx) => ctx.db.get(id));
    vi.setSystemTime(Date.now() + 60_000);
    expect(await t.mutation(bridge, await signed("bridge", { ...identity, callSid: "CA-1" }))).toEqual({ ok: true, claimId, bridge: false });
    expect(await t.mutation(bind, await signed("bind", { ...identity, xaiCallId: "xai-1" }))).toEqual({ ok: true, claimId, duplicate: true });
    expect(await t.mutation(bind, await signed("bind", { ...identity, xaiCallId: "xai-other" }))).toEqual({ ok: false, reason: "identity" });
    expect(await row(claimId)).toEqual(live);
    expect(await t.run((ctx) => ctx.db.get(id))).toEqual(meetingBefore);
  });

  it("CB10 fills a signed SID on live without regressing its state or refreshing its clock", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, claimId, xaiCallId: "xai-1" }));
    const live = await row(claimId);
    vi.setSystemTime(Date.now() + 60_000);
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId, callSid: "CA-1" }))).toEqual({ ok: true, claimId, bridge: false });
    expect(await row(claimId)).toEqual({ ...live, callSid: "CA-1" });
  });

  it("CB10 resolves a genuine single-attempt legacy bridge/bind then legacy provider-ID cleanup", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, callSid: "CA-legacy" }))).toEqual({ ok: true, claimId, bridge: true });
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-legacy" }))).toEqual({ ok: true, claimId, duplicate: false, name: "Ada", topic: "intake" });
    expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, xaiCallId: "xai-legacy", status: "failed" }))).toEqual({ ok: true, claimId, duplicate: false });
    expect(await row(claimId)).toMatchObject({ status: "failed", callSid: "CA-legacy", xaiCallId: "xai-legacy" });
  });

  it("CB10 refuses unknown-ID and identityless legacy fallback across complete multiattempt history", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, status: "failed" }));
    vi.setSystemTime(Date.now() + 1);
    const nextId = await attempt();
    const before = await row(nextId);
    const scheduled = await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect());
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, callSid: "CA-unknown" }))).toEqual({ ok: false, reason: "ambiguous" });
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-unknown" }))).toEqual({ ok: false, reason: "ambiguous" });
    expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, status: "ended" }))).toEqual({ ok: false, reason: "ambiguous" });
    expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, xaiCallId: "xai-unknown", status: "ended" }))).toEqual({ ok: false, reason: "ambiguous" });
    expect(await row(nextId)).toEqual(before);
    expect((await row(oldId))?.status).toBe("failed");
    expect(await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect())).toEqual(scheduled);
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toEqual({ ok: false, reason: "open" });
  });

  it("CB10 rejects malformed/present identity, wrong-table/meeting claims and conflicts atomically", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    const otherId = await meeting(t);
    const before = await row(claimId);
    for (const badId of ["", "  ", "not-an-id", id]) {
      const reason = badId.trim() ? "missing" : "identity";
      expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId: badId }))).toEqual({ ok: false, reason });
      expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, claimId: badId, xaiCallId: "xai-1" }))).toEqual({ ok: false, reason });
      expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, claimId: badId, status: "ended" }))).toEqual({ ok: false, reason });
    }
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: otherId, claimId }))).toEqual({ ok: false, reason: "mismatch" });
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: otherId, claimId, xaiCallId: "xai-1" }))).toEqual({ ok: false, reason: "mismatch" });
    expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: otherId, claimId, status: "ended" }))).toEqual({ ok: false, reason: "mismatch" });
    for (const callSid of ["", "   "]) {
      expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId, callSid }))).toEqual({ ok: false, reason: "identity" });
      expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, claimId, callSid, status: "ended" }))).toEqual({ ok: false, reason: "identity" });
    }
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, claimId, xaiCallId: " " }))).toEqual({ ok: false, reason: "identity" });
    expect(await row(claimId)).toEqual(before);
    expect(await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect())).toEqual([]);
  });

  it("CB10 never assigns historical provider identity to an explicit newer empty claim", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId: oldId, callSid: "CA-A" }));
    await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, claimId: oldId, xaiCallId: "xai-A" }));
    await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, claimId: oldId, status: "failed" }));
    vi.setSystemTime(Date.now() + 1);
    const nextId = await attempt();
    const before = await row(nextId);
    const identity = { secret: SECRET, meetingId: id, claimId: nextId };
    expect(await t.mutation(bridge, await signed("bridge", { ...identity, callSid: "CA-A" }))).toEqual({ ok: false, reason: "identity" });
    expect(await t.mutation(bind, await signed("bind", { ...identity, xaiCallId: "xai-A" }))).toEqual({ ok: false, reason: "identity" });
    expect(await t.mutation(finish, await signed("finish", { ...identity, callSid: "CA-A", xaiCallId: "xai-A", status: "ended" }))).toEqual({ ok: false, reason: "identity" });
    expect(await t.mutation(settle, await signed("settle", { ...identity, outcome: { status: "accepted", callSid: "CA-A" } }))).toEqual({ ok: false, reason: "callSid" });
    expect(await row(nextId)).toEqual(before);
  });

  it("CB10 rejects a pair of provider IDs that identifies different attempts", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId: oldId, callSid: "CA-A" }));
    await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, claimId: oldId, status: "failed" }));
    vi.setSystemTime(Date.now() + 1);
    const nextId = await attempt();
    await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, claimId: nextId, xaiCallId: "xai-B" }));
    const before = await row(nextId);
    expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, callSid: "CA-A", xaiCallId: "xai-B", status: "ended" }))).toEqual({ ok: false, reason: "identity" });
    expect(await row(nextId)).toEqual(before);
    expect(await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect())).toEqual([]);
  });

  it.each(["callSid", "xaiCallId"] as const)("CB10 refuses duplicated stored %s identity instead of picking the newest match", async (field) => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, status: "failed" }));
    vi.setSystemTime(Date.now() + 1);
    const nextId = await attempt();
    await t.run(async (ctx) => {
      for (const claimId of [oldId, nextId]) {
        const rowId = ctx.db.normalizeId("outboundCalls", claimId)!;
        await ctx.db.patch(rowId, { [field]: "duplicate-id" });
      }
    });
    const before = await row(nextId);
    const identity = { secret: SECRET, meetingId: id, [field]: "duplicate-id" };
    expect(await t.mutation(finish, await signed("finish", { ...identity, status: "ended" }))).toEqual({ ok: false, reason: "ambiguous" });
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId: nextId }))).toEqual({ ok: false, reason: "ambiguous" });
    expect(await row(nextId)).toEqual(before);
    expect(await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect())).toEqual([]);
  });

  it("CB10 keeps Twilio and xAI identity namespaces distinct even for equal strings", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, callSid: "same-text" }));
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "same-text" }))).toMatchObject({ ok: true, claimId, duplicate: false });
    expect(await row(claimId)).toMatchObject({ callSid: "same-text", xaiCallId: "same-text" });
  });

  it("CB10 returns explicit missing for deleted claim/meeting and schedules nothing", async () => {
    const { t, id, attempt } = await confirmedMeeting();
    const claimId = await attempt();
    await t.run(async (ctx) => ctx.db.delete(ctx.db.normalizeId("outboundCalls", claimId)!));
    expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, claimId, status: "ended" }))).toEqual({ ok: false, reason: "missing" });
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id }))).toEqual({ ok: false, reason: "missing" });
    await t.run((ctx) => ctx.db.delete(id));
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-1" }))).toEqual({ ok: false, reason: "missing" });
    expect(await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect())).toEqual([]);
  });

  it("CB10 recognizes unique stored current provider IDs across history, without a latest fallback", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, status: "failed" }));
    vi.setSystemTime(Date.now() + 1);
    const claimId = await attempt();
    await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId, callSid: "CA-current" }));
    await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, claimId, xaiCallId: "xai-current" }));
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, callSid: "CA-current" }))).toEqual({ ok: true, claimId, bridge: false });
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-current" }))).toEqual({ ok: true, claimId, duplicate: true });
    expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, callSid: "CA-current", xaiCallId: "xai-current", status: "failed" }))).toEqual({ ok: true, claimId, duplicate: false });
    expect((await row(oldId))?.status).toBe("failed");
    expect(await row(claimId)).toMatchObject({ status: "failed", callSid: "CA-current", xaiCallId: "xai-current" });
  });

  it("CB10 rejects current SID conflicts without changing rows, phone ownership or scheduler", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId, callSid: "CA-current" }));
    const before = await row(claimId);
    const meetingBefore = await t.run((ctx) => ctx.db.get(id));
    expect(await t.mutation(bridge, await signed("bridge", { secret: SECRET, meetingId: id, claimId, callSid: "CA-conflict" }))).toEqual({ ok: false, reason: "identity" });
    expect(await t.mutation(finish, await signed("finish", { secret: SECRET, meetingId: id, claimId, callSid: "CA-conflict", status: "ended" }))).toEqual({ ok: false, reason: "identity" });
    expect(await row(claimId)).toEqual(before);
    expect(await t.run((ctx) => ctx.db.get(id))).toEqual(meetingBefore);
    expect(await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect())).toEqual([]);
  });

  it("CB10 advances a compatible legacy pending row carrying the same xAI identity only once", async () => {
    const { t, id, attempt } = await confirmedMeeting();
    const claimId = await attempt();
    await t.run(async (ctx) => ctx.db.patch(ctx.db.normalizeId("outboundCalls", claimId)!, { xaiCallId: "xai-legacy" }));
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-legacy" }))).toMatchObject({ ok: true, claimId, duplicate: false, name: "Ada" });
    expect(await t.mutation(bind, await signed("bind", { secret: SECRET, meetingId: id, xaiCallId: "xai-legacy" }))).toEqual({ ok: true, claimId, duplicate: true });
  });

  // A wrong, missing or stale MAC is refused before any read or write. A missing field fails argument validation,
  // which runs before the handler, so the attempt table, meeting and scheduler must be unchanged afterwards.
  it("claimOutbound refuses a wrong, missing or stale MAC and writes nothing", async () => {
    const { t, id } = await confirmedMeeting();
    const before = await snapshot(t, id);
    const args = { secret: SECRET, meetingId: id };
    await expect(t.mutation(claim, { ...args, opMac: BAD_MAC, opTs: Date.now(), opNonce: BAD_NONCE })).rejects.toThrow("unauthorized");
    await expect(t.mutation(claim, args as never)).rejects.toThrow(MISSING_MAC);
    const stale = await signed("claim", args);
    vi.setSystemTime(Date.now() + OP_WINDOW_MS + 1);
    await expect(t.mutation(claim, stale)).rejects.toThrow("unauthorized");
    expect(await snapshot(t, id)).toEqual(before);
  });

  // A signed call is good once. Replaying the same MAC and opNonce inside the window is refused before any read or write.
  it("refuses a replayed signed call carrying the same opNonce and writes nothing", async () => {
    const { t, id } = await confirmedMeeting();
    const signedClaim = await signed("claim", { secret: SECRET, meetingId: id });
    expect(await t.mutation(claim, signedClaim)).toMatchObject({ ok: true, claimId: expect.any(String) });
    const before = await snapshot(t, id);
    await expect(t.mutation(claim, signedClaim)).rejects.toThrow("unauthorized");
    expect(await snapshot(t, id)).toEqual(before);
  });

  it("markBridging refuses a wrong, missing or stale MAC and writes nothing", async () => {
    const { t, id, attempt } = await confirmedMeeting();
    const claimId = await attempt();
    const before = await snapshot(t, id);
    const args = { secret: SECRET, meetingId: id, claimId, callSid: "CA-mac" };
    await expect(t.mutation(bridge, { ...args, opMac: BAD_MAC, opTs: Date.now(), opNonce: BAD_NONCE })).rejects.toThrow("unauthorized");
    await expect(t.mutation(bridge, args as never)).rejects.toThrow(MISSING_MAC);
    const stale = await signed("bridge", args);
    vi.setSystemTime(Date.now() + OP_WINDOW_MS + 1);
    await expect(t.mutation(bridge, stale)).rejects.toThrow("unauthorized");
    expect(await snapshot(t, id)).toEqual(before);
  });

  it("bindPhoneCall refuses a wrong, missing or stale MAC and writes nothing", async () => {
    const { t, id, attempt } = await confirmedMeeting();
    const claimId = await attempt();
    const before = await snapshot(t, id);
    const args = { secret: SECRET, meetingId: id, claimId, xaiCallId: "xai-mac" };
    await expect(t.mutation(bind, { ...args, opMac: BAD_MAC, opTs: Date.now(), opNonce: BAD_NONCE })).rejects.toThrow("unauthorized");
    await expect(t.mutation(bind, args as never)).rejects.toThrow(MISSING_MAC);
    const stale = await signed("bind", args);
    vi.setSystemTime(Date.now() + OP_WINDOW_MS + 1);
    await expect(t.mutation(bind, stale)).rejects.toThrow("unauthorized");
    expect(await snapshot(t, id)).toEqual(before);
  });

  it("finishOutbound refuses a wrong, missing or stale MAC and writes nothing", async () => {
    const { t, id, attempt } = await confirmedMeeting();
    const claimId = await attempt();
    const before = await snapshot(t, id);
    const args = { secret: SECRET, meetingId: id, claimId, status: "failed" as const };
    await expect(t.mutation(finish, { ...args, opMac: BAD_MAC, opTs: Date.now(), opNonce: BAD_NONCE })).rejects.toThrow("unauthorized");
    await expect(t.mutation(finish, args as never)).rejects.toThrow(MISSING_MAC);
    const stale = await signed("finish", args);
    vi.setSystemTime(Date.now() + OP_WINDOW_MS + 1);
    await expect(t.mutation(finish, stale)).rejects.toThrow("unauthorized");
    expect(await snapshot(t, id)).toEqual(before);
  });

  it("settleOutboundClaim refuses a wrong, missing or stale MAC and writes nothing", async () => {
    const { t, id, attempt } = await confirmedMeeting();
    const claimId = await attempt();
    const before = await snapshot(t, id);
    const args = { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted" as const, callSid: "CA-mac" } };
    await expect(t.mutation(settle, { ...args, opMac: BAD_MAC, opTs: Date.now(), opNonce: BAD_NONCE })).rejects.toThrow("unauthorized");
    await expect(t.mutation(settle, args as never)).rejects.toThrow(MISSING_MAC);
    const stale = await signed("settle", args);
    vi.setSystemTime(Date.now() + OP_WINDOW_MS + 1);
    await expect(t.mutation(settle, stale)).rejects.toThrow("unauthorized");
    expect(await snapshot(t, id)).toEqual(before);
  });

  it("claimOutbound prunes nonces older than the MAC window and keeps fresh ones", async () => {
    const { t, id } = await confirmedMeeting();
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("outboundOpNonces", { nonce: "stale-nonce", createdAt: now - OP_WINDOW_MS - 60_000 });
      await ctx.db.insert("outboundOpNonces", { nonce: "fresh-nonce", createdAt: now });
    });
    expect(await t.mutation(claim, await signed("claim", { secret: SECRET, meetingId: id }))).toMatchObject({ ok: true, claimId: expect.any(String) });
    const nonces = await t.run(async (ctx) => (await ctx.db.query("outboundOpNonces").collect()).map((row) => row.nonce));
    expect(nonces).not.toContain("stale-nonce");
    expect(nonces).toContain("fresh-nonce");
  });
});
