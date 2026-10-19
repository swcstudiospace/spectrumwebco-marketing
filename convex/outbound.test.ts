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
const claim = makeFunctionReference<"mutation", { secret: string; meetingId: string }, { ok: boolean; reason?: string; phone?: string }>("voice:claimOutbound");
const bind = makeFunctionReference<"mutation", { secret: string; meetingId: string; xaiCallId: string }, { ok: boolean; name?: string }>("voice:bindPhoneCall");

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
});
