/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { makeFunctionReference } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import schema from "./schema";
const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./sms.ts", "./lib/*.ts"]),
};

const SECRET = "sms-test-secret";
const consentFor = makeFunctionReference<"query", Record<string, unknown>, Record<string, unknown> | null>("sms:consentFor");
const recordConsent = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:recordConsent");
const recordStop = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:recordStop");
const recordInviteSms = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; duplicate: boolean }>("sms:recordInviteSms");
const confirmInviteSms = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:confirmInviteSms");
const releaseInviteSms = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:releaseInviteSms");

beforeEach(() => {
  process.env.SITE_SERVER_SECRET = SECRET;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("sms express opt-in", () => {
  it("returns null before any opt-in is stored", async () => {
    const t = convexTest(schema, modules);
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toBeNull();
  });

  it("stores kinds per number and keeps STOP sticky until a fresh opt-in", async () => {
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordConsent, { secret: SECRET, phone: "61412345678", kinds: ["card"] })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toMatchObject({
      phone: "61412345678",
      kinds: ["card"],
      stopped: false,
    });
    expect(await t.mutation(recordStop, { secret: SECRET, phone: "61412345678" })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toMatchObject({ stopped: true });
    expect(await t.mutation(recordConsent, { secret: SECRET, phone: "61412345678", kinds: ["deck"] })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toMatchObject({
      kinds: ["card", "deck"],
      stopped: false,
    });
  });

  it("records STOP even for numbers that never opted in", async () => {
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordStop, { secret: SECRET, phone: "61499999999" })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61499999999" })).toMatchObject({ stopped: true, kinds: [] });
  });

  it("merges the plan kind through the existing store and honours STOP", async () => {
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordConsent, { secret: SECRET, phone: "61412345678", kinds: ["invite"] })).toEqual({
      ok: true,
    });
    expect(await t.mutation(recordConsent, { secret: SECRET, phone: "61412345678", kinds: ["plan"] })).toEqual({
      ok: true,
    });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toMatchObject({
      kinds: ["invite", "plan"],
      stopped: false,
    });
    expect(await t.mutation(recordStop, { secret: SECRET, phone: "61412345678" })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toMatchObject({ stopped: true });
  });
});

describe("sms invite claim-then-confirm", () => {
  it("claims once per meeting so a racing second claim never double-sends", async () => {
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m1", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m1", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: true,
    });
  });

  it("releases an unconfirmed claim so a failed send stays retryable", async () => {
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m2", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
    expect(await t.mutation(releaseInviteSms, { secret: SECRET, meetingId: "m2" })).toEqual({ ok: true });
    // The claim is gone: a retry claims and sends again.
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m2", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
  });

  it("keeps a confirmed claim sticky even after release", async () => {
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m3", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
    expect(await t.mutation(confirmInviteSms, { secret: SECRET, meetingId: "m3" })).toEqual({ ok: true });
    // sentAt is set, so release must not delete the row: the invite stays sent.
    expect(await t.mutation(releaseInviteSms, { secret: SECRET, meetingId: "m3" })).toEqual({ ok: true });
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m3", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: true,
    });
  });
  it("reclaims a stale unconfirmed claim after the lease so a lost settle never blocks the key", async () => {
    vi.useFakeTimers();
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m4", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
    // Inside the lease the live send still owns the key.
    vi.setSystemTime(Date.now() + 9 * 60_000);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m4", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: true,
    });
    // Past the lease the orphaned claim is reclaimed: the retry sends again.
    vi.setSystemTime(Date.now() + 2 * 60_000);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m4", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
  });

  it("reclaims a legacy row with neither field and keeps a confirmed row sticky past the lease", async () => {
    vi.useFakeTimers();
    const t = convexTest(schema, modules);
    await t.run(async (ctx) => {
      await ctx.db.insert("smsInvites", { meetingId: "legacy", phone: "61412345678" });
    });
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "legacy", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m5", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
    await t.mutation(confirmInviteSms, { secret: SECRET, meetingId: "m5" });
    vi.setSystemTime(Date.now() + 60 * 60_000);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m5", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: true,
    });
  });
});
