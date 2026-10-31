/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeFunctionReference } from "convex/server";
import schema from "./schema";

const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./voice.ts", "./lib/*.ts"]),
};

const SECRET = "test-secret";
const claim = makeFunctionReference<"mutation", { secret: string; meetingId: string }, { ok: boolean; reason?: string; phone?: string; claimId?: string }>("voice:claimOutbound");
const bind = makeFunctionReference<"mutation", { secret: string; meetingId: string; xaiCallId: string }, { ok: boolean; name?: string }>("voice:bindPhoneCall");
const bridge = makeFunctionReference<"mutation", { secret: string; meetingId: string }, { ok: boolean; reason?: string }>("voice:markBridging");
const finish = makeFunctionReference<"mutation", { secret: string; meetingId: string; status: "ended" | "failed" }, { ok: boolean }>("voice:finishOutbound");
const settle = makeFunctionReference<
  "mutation",
  { secret: string; meetingId: string; claimId: string; outcome: { status: "accepted"; callSid: string } | { status: "definitely_failed" } },
  { ok: boolean; reason?: string }
>("voice:settleOutboundClaim");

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
    const result = await t.mutation(claim, { secret: SECRET, meetingId: id });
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

describe("outbound claim", () => {
  beforeEach(() => {
    vi.stubEnv("SITE_SERVER_SECRET", SECRET);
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
    expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toMatchObject({ ok: false, reason: "quiet" });
  });

  it("dials only a YES-confirmed number and binds the xAI call onto that meeting", async () => {
    const t = convexTest(schema, modules);
    const id = await meeting(t);
    expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toMatchObject({ ok: false, reason: "unconfirmed" });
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
    expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toMatchObject({ ok: true, phone: "61412345678", name: "Ada" });
    expect(await t.mutation(bind, { secret: SECRET, meetingId: id, xaiCallId: "call-1" })).toMatchObject({ ok: true, name: "Ada" });
    const stored = await t.run(async (ctx) => ctx.db.get(id));
    expect(stored?.phoneCallId).toBe("call-1");
    expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toMatchObject({ ok: false, reason: "open" });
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
    expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toMatchObject({ ok: false, reason: "stopped" });
  });

  it("AC-1 admits exactly one concurrent claim and returns its durable row id", async () => {
    const { t, id, row } = await confirmedMeeting();
    const results = await Promise.all(Array.from({ length: 4 }, () => t.mutation(claim, { secret: SECRET, meetingId: id })));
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
    if (status === "bridging") expect(await t.mutation(bridge, { secret: SECRET, meetingId: id })).toEqual({ ok: true });
    for (const age of [16 * 60_000, 3 * 86_400_000]) {
      vi.setSystemTime(new Date(Date.parse("2026-10-09T03:00:00Z") + age));
      expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toEqual({ ok: false, reason: "open" });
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
    await expect(t.mutation(settle, { secret: "wrong", meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-accepted" } })).rejects.toThrow("unauthorized");
    vi.setSystemTime(new Date("2026-10-09T03:16:00Z"));
    expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toEqual({ ok: false, reason: "open" });
    expect((await row(claimId))?.callSid).toBeUndefined();
    expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-accepted" } })).toEqual({ ok: true });
    expect(await row(claimId)).toMatchObject({ status: "dialing", callSid: "CA-accepted" });
  });

  it("AC-2 allows callbacks to progress durable pending and settlement does not regress live", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    vi.setSystemTime(new Date("2026-10-09T03:16:00Z"));
    expect(await t.mutation(bridge, { secret: SECRET, meetingId: id })).toEqual({ ok: true });
    expect(await t.mutation(bind, { secret: SECRET, meetingId: id, xaiCallId: "xai-1" })).toMatchObject({ ok: true });
    const live = await row(claimId);
    expect(live).toMatchObject({ status: "live", xaiCallId: "xai-1" });
    vi.setSystemTime(new Date("2026-10-09T03:20:00Z"));
    expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-1" } })).toEqual({ ok: true });
    expect(await row(claimId)).toMatchObject({ status: "live", callSid: "CA-1", updatedAt: live!.updatedAt });
    expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toEqual({ ok: false, reason: "open" });
  });

  it("AC-1 retains the exact two-hour live policy without extending it on accepted settlement retries", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    await t.mutation(bind, { secret: SECRET, meetingId: id, xaiCallId: "xai-1" });
    const liveAt = Date.now();
    vi.setSystemTime(liveAt + 60_000);
    const accepted = { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted" as const, callSid: "CA-1" } };
    expect(await t.mutation(settle, accepted)).toEqual({ ok: true });
    vi.setSystemTime(liveAt + 2 * 3_600_000 - 1);
    expect(await t.mutation(settle, accepted)).toEqual({ ok: true });
    expect((await row(claimId))?.updatedAt).toBe(liveAt);
    expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toEqual({ ok: false, reason: "open" });
    vi.setSystemTime(liveAt + 2 * 3_600_000);
    const nextId = await attempt();
    expect(nextId).not.toBe(claimId);
  });

  it("AC-2 fences late settlement of an expired live claim from a newer attempt", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    await t.mutation(bind, { secret: SECRET, meetingId: id, xaiCallId: "xai-old" });
    vi.setSystemTime(new Date("2026-10-09T05:00:00Z"));
    const nextId = await attempt();
    const beforeOld = await row(oldId);
    const beforeNext = await row(nextId);
    for (const outcome of [{ status: "accepted" as const, callSid: "CA-old" }, { status: "definitely_failed" as const }]) {
      expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId: oldId, outcome })).toEqual({ ok: false, reason: "stale" });
      expect(await row(oldId)).toEqual(beforeOld);
      expect(await row(nextId)).toEqual(beforeNext);
    }
    expect(await t.mutation(claim, { secret: SECRET, meetingId: id })).toEqual({ ok: false, reason: "open" });
  });

  it.each(["failed", "ended"] as const)("AC-2 refuses delayed settlement or callback revival of terminal %s", async (status) => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    await t.mutation(finish, { secret: SECRET, meetingId: id, status });
    const terminal = await row(claimId);
    expect(terminal?.status).toBe(status);
    for (const outcome of [{ status: "accepted" as const, callSid: "CA-late" }, { status: "definitely_failed" as const }]) {
      expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId, outcome })).toEqual({ ok: false, reason: "terminal" });
    }
    expect(await t.mutation(bridge, { secret: SECRET, meetingId: id })).toEqual({ ok: false, reason: "missing" });
    expect(await t.mutation(bind, { secret: SECRET, meetingId: id, xaiCallId: "xai-late" })).toEqual({ ok: false, reason: "missing" });
    expect(await row(claimId)).toEqual(terminal);
    vi.setSystemTime(Date.now() + 1);
    const nextId = await attempt();
    expect(nextId).not.toBe(claimId);
  });

  it("AC-2 settles a definite pre-acceptance failure and fences that old claim after a new attempt", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const oldId = await attempt();
    expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId: oldId, outcome: { status: "definitely_failed" } })).toEqual({ ok: true });
    const terminal = await row(oldId);
    expect(terminal?.status).toBe("failed");
    vi.setSystemTime(Date.now() + 1);
    const nextId = await attempt();
    expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId: oldId, outcome: { status: "accepted", callSid: "CA-late" } })).toEqual({ ok: false, reason: "terminal" });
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
      expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId: missingId, outcome })).toEqual({ ok: false, reason: "missing" });
    }
    expect(await t.mutation(settle, { secret: SECRET, meetingId: other, claimId, outcome })).toEqual({ ok: false, reason: "mismatch" });
    expect(await row(claimId)).toEqual(before);
  });

  it("AC-2 rejects an empty or conflicting provider id and never releases an accepted claim", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    for (const callSid of ["", "   "]) {
      expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid } })).toEqual({ ok: false, reason: "callSid" });
    }
    expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-1" } })).toEqual({ ok: true });
    const accepted = await row(claimId);
    expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId, outcome: { status: "accepted", callSid: "CA-2" } })).toEqual({ ok: false, reason: "callSid" });
    expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId, outcome: { status: "definitely_failed" } })).toEqual({ ok: false, reason: "state" });
    expect(await row(claimId)).toEqual(accepted);
  });

  it.each(["bridging", "live"] as const)("AC-2 refuses definite failure after a %s callback even before callSid persistence", async (status) => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    if (status === "bridging") await t.mutation(bridge, { secret: SECRET, meetingId: id });
    else await t.mutation(bind, { secret: SECRET, meetingId: id, xaiCallId: "xai-1" });
    const observed = await row(claimId);
    expect(observed?.status).toBe(status);
    expect(await t.mutation(settle, { secret: SECRET, meetingId: id, claimId, outcome: { status: "definitely_failed" } })).toEqual({ ok: false, reason: "state" });
    expect(await row(claimId)).toEqual(observed);
  });

  it("AC-1 preserves secret refusal for claim, settlement and lifecycle callbacks", async () => {
    const { t, id, attempt, row } = await confirmedMeeting();
    const claimId = await attempt();
    const before = await row(claimId);
    await expect(t.mutation(claim, { secret: "wrong", meetingId: id })).rejects.toThrow("unauthorized");
    await expect(t.mutation(settle, { secret: "wrong", meetingId: id, claimId, outcome: { status: "definitely_failed" } })).rejects.toThrow("unauthorized");
    await expect(t.mutation(bridge, { secret: "wrong", meetingId: id })).rejects.toThrow("unauthorized");
    await expect(t.mutation(bind, { secret: "wrong", meetingId: id, xaiCallId: "xai-1" })).rejects.toThrow("unauthorized");
    await expect(t.mutation(finish, { secret: "wrong", meetingId: id, status: "failed" })).rejects.toThrow("unauthorized");
    expect(await row(claimId)).toEqual(before);
  });
});
