/// <reference types="vite/client" />
import { convexTest, type TestConvex } from "convex-test";
import { makeFunctionReference } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import schema from "./schema";

type T = TestConvex<typeof schema>;
const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./sms.ts", "./meetings.ts", "./lib/*.ts"]),
};

const SECRET = "sms-test-secret";
const consentFor = makeFunctionReference<"query", Record<string, unknown>, Record<string, unknown> | null>("sms:consentFor");
const optinCodeFor = makeFunctionReference<"query", Record<string, unknown>, { code: string } | null>("sms:optinCodeFor");
const recordStop = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:recordStop");
const requestOptin = makeFunctionReference<"mutation", Record<string, unknown>, { action: string }>("sms:requestOptin");
const confirmOptin = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; confirmed: boolean }>("sms:confirmOptin");
const markOptinSent = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:markOptinSent");
const releaseOptin = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:releaseOptin");
const scheduleOptinSms = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; at: number | null }>("sms:scheduleOptinSms");
const scheduleInviteSms = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; at: number | null }>("sms:scheduleInviteSms");
const recordInviteSms = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; duplicate: boolean }>("sms:recordInviteSms");
const confirmInviteSms = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:confirmInviteSms");
const releaseInviteSms = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean }>("sms:releaseInviteSms");

type Call = { url: string; init?: RequestInit };
let calls: Call[];
const notifyBodies = () =>
  calls.filter((c) => c.url.includes("/api/meetings/notify")).map((c) => JSON.parse(String(c.init?.body)));

const rowFor = async (t: T, phone: string) =>
  t.run((ctx) => ctx.db.query("smsConsents").withIndex("by_phone", (q) => q.eq("phone", phone)).first());

const seedMeeting = (t: T, over: Record<string, unknown> = {}) =>
  t.run(async (ctx) => {
    const now = Date.now();
    const id = await ctx.db.insert("meetings", {
      name: "Ada Lovelace",
      email: "ada@example.com",
      topic: "Ship a Product",
      mode: "scheduled",
      startsAt: now + 7 * 24 * 3_600_000,
      endsAt: now + 7 * 24 * 3_600_000 + 1_800_000,
      timezone: "Australia/Sydney",
      siteUrl: "https://example.test",
      status: "scheduled",
      attempts: 0,
      lastError: "",
      createdAt: now,
      ...over,
    });
    return String(id);
  });

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", SECRET);
  calls = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return Response.json({ ok: true });
    }),
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("sms express opt-in", () => {
  it("returns null before any opt-in is stored", async () => {
    const t = convexTest(schema, modules);
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toBeNull();
  });

  it("records STOP even for numbers that never opted in", async () => {
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordStop, { secret: SECRET, phone: "61499999999" })).toEqual({ ok: true });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61499999999" })).toMatchObject({ stopped: true, kinds: [] });
  });
});

describe("sms requestOptin", () => {
  it("returns none for a missing meeting, an unticked box or an unparseable phone, writing nothing", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: "missing" })).toEqual({ action: "none" });
    const unticked = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: false });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: unticked })).toEqual({ action: "none" });
    const badPhone = await seedMeeting(t, { phone: "not-a-number", smsOptIn: true });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: badPhone })).toEqual({ action: "none" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await rowFor(t, "61412345678")).toBeNull();
    expect(notifyBodies()).toEqual([]);
  });

  it("reads the meeting's stored phone, so a repeat caller's number is never texted", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    // The mutation takes only the meeting id: there is no phone argument to divert.
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "request" });
    expect(await rowFor(t, "61412345678")).toMatchObject({ phone: "61412345678", pendingMeetings: [id] });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61400000000" })).toBeNull();
  });

  it("returns stopped with no write and no schedule after a stored STOP", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    await t.mutation(recordStop, { secret: SECRET, phone: "61412345678" });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "stopped" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await rowFor(t, "61412345678")).toMatchObject({ stopped: true });
    expect((await rowFor(t, "61412345678"))?.optinDueAt).toBeUndefined();
    expect(notifyBodies()).toEqual([]);
  });

  it("returns stopped for a confirmed number that later replied STOP, scheduling no invite", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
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
    await t.mutation(recordStop, { secret: SECRET, phone: "61412345678" });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "stopped" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await rowFor(t, "61412345678")).toMatchObject({ stopped: true });
    expect(notifyBodies()).toEqual([]);
  });

  it("no longer serves sms:recordConsent, so no caller can clear a STOP through it", async () => {
    const t = convexTest(schema, modules);
    const recordConsent = makeFunctionReference<"mutation", Record<string, unknown>, unknown>("sms:recordConsent");
    await t.mutation(recordStop, { secret: SECRET, phone: "61412345678" });
    await expect(
      t.mutation(recordConsent, { secret: SECRET, phone: "61412345678", kinds: ["invite", "plan"] }),
    ).rejects.toThrow();
    expect(await rowFor(t, "61412345678")).toMatchObject({ stopped: true, kinds: [] });
  });

  it("returns invite and schedules invite-sms at the window for a confirmed row", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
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
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "invite" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toContainEqual({ id, kind: "invite-sms" });
    expect(notifyBodies().filter((b) => b.kind === "optin-sms")).toEqual([]);
  });

  it("returns pending with no second schedule while a request is outstanding", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const first = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "first@example.com" });
    const second = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "second@example.com" });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: first })).toEqual({ action: "request" });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: second })).toEqual({ action: "pending" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    // One YES covers both bookings: a single confirmation text went out.
    expect(notifyBodies().filter((b) => b.kind === "optin-sms")).toHaveLength(1);
    expect(await rowFor(t, "61412345678")).toMatchObject({ pendingMeetings: [second, first] });
  });

  it("keeps at most three pending meetings, newest first", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const ids: string[] = [];
    for (const email of ["a@example.com", "b@example.com", "c@example.com", "d@example.com"]) {
      ids.push(await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email }));
    }
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: ids[0] })).toEqual({ action: "request" });
    for (const id of ids.slice(1)) {
      expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "pending" });
    }
    expect(await rowFor(t, "61412345678")).toMatchObject({ pendingMeetings: [ids[3], ids[2], ids[1]] });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies().filter((b) => b.kind === "optin-sms")).toHaveLength(1);
  });

  it("returns capped past the unanswered cap, scheduling nothing", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now - 24 * 3_600_000 - 1_000,
        optinSentAt: now - 24 * 3_600_000 - 1_000,
        optinCount: 3,
        pendingMeetings: [],
        updatedAt: now,
      });
    });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "capped" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toEqual([]);
    // The cap holds: no new due time was written.
    expect((await rowFor(t, "61412345678"))?.optinDueAt).toBeLessThan(now);
  });

  it("refuses a re-request inside 24 h of a late first text", async () => {
    // The first confirmation went out 20 h after it was due; a new ticked
    // booking one second inside the new window must not send again.
    const due0 = Date.parse("2026-07-01T02:00:00Z");
    const sentAt = due0 + 20 * 3_600_000;
    vi.useFakeTimers();
    vi.setSystemTime(new Date(sentAt + 24 * 3_600_000 - 1_000));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: due0,
        optinSentAt: sentAt,
        optinCount: 1,
        pendingMeetings: [],
        updatedAt: sentAt,
      });
    });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "pending" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toEqual([]);
    // The late text earns its full window: the due time stands.
    expect((await rowFor(t, "61412345678"))?.optinDueAt).toBe(due0);
    expect(now - sentAt).toBeLessThan(24 * 3_600_000);
  });

  it("holds a second booking as pending when a new night due follows an expired send", async () => {
    // Expired cycle first: text sent at its due weeks ago, never answered.
    const oldDue = Date.parse("2026-06-20T02:00:00Z");
    // Night booking sets a fresh unsent due for 08:00 Sydney.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T12:00:00Z"));
    const t = convexTest(schema, modules);
    const first = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "first@example.com" });
    const second = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "second@example.com" });
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: oldDue,
        optinSentAt: oldDue,
        optinCount: 1,
        pendingMeetings: [],
        updatedAt: oldDue,
      });
    });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: first })).toEqual({ action: "request" });
    const due = Date.parse("2026-07-01T22:00:00Z");
    expect(await rowFor(t, "61412345678")).toMatchObject({ optinDueAt: due });
    // A second booking before the new due holds: the stale sent mark must
    // not lift the hold, or two morning jobs would double-send.
    vi.setSystemTime(new Date(due - 3_600_000));
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: second })).toEqual({ action: "pending" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies().filter((b) => b.kind === "optin-sms")).toHaveLength(1);
    expect(await rowFor(t, "61412345678")).toMatchObject({ optinDueAt: due, pendingMeetings: [second, first] });
  });

  it("returns request and schedules optin-sms at once for a midday booking", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "request" });
    expect(await rowFor(t, "61412345678")).toMatchObject({
      consentedAt: 0,
      kinds: [],
      stopped: false,
      optinDueAt: Date.parse("2026-07-01T02:00:00Z"),
      optinCount: 0,
      pendingMeetings: [id],
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toContainEqual({ id, kind: "optin-sms" });
  });

  it("schedules a 22:00 AEST booking at the next 08:00 Sydney", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T12:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "request" });
    expect(await rowFor(t, "61412345678")).toMatchObject({ optinDueAt: Date.parse("2026-07-01T22:00:00Z") });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toContainEqual({ id, kind: "optin-sms" });
  });

  it("schedules a 21:00 AEDT booking at the next 08:00 Sydney", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "request" });
    expect(await rowFor(t, "61412345678")).toMatchObject({ optinDueAt: Date.parse("2026-12-01T21:00:00Z") });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toContainEqual({ id, kind: "optin-sms" });
  });

  it("pins the opt-in fields on a consentFor read-back", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    await t.mutation(requestOptin, { secret: SECRET, meetingId: id });
    expect(await t.query(consentFor, { secret: SECRET, phone: "61412345678" })).toMatchObject({
      phone: "61412345678",
      optinDueAt: Date.parse("2026-07-01T02:00:00Z"),
      pendingMeetings: [id],
    });
  });
});

describe("sms confirmOptin", () => {
  it("confirms within 24 h, unions the kinds and schedules invite-sms for each pending meeting", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const first = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "first@example.com" });
    const second = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "second@example.com" });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinSentAt: now,
        optinCount: 2,
        pendingMeetings: [second, first],
        updatedAt: now,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SM1" })).toEqual({
      ok: true,
      confirmed: true,
    });
    expect(await rowFor(t, "61412345678")).toMatchObject({
      confirmedAt: now,
      consentedAt: now,
      kinds: ["invite", "plan"],
      optinCount: 0,
      pendingMeetings: [],
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toContainEqual({ id: first, kind: "invite-sms" });
    expect(notifyBodies()).toContainEqual({ id: second, kind: "invite-sms" });
  });

  it("changes no consent state for expired, stopped, already-confirmed and missing rows", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const now = Date.now();
    const expired = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "expired@example.com" });
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now - 24 * 3_600_000 - 1_000,
        optinSentAt: now - 24 * 3_600_000 - 1_000,
        optinCount: 1,
        pendingMeetings: [expired],
        updatedAt: now,
      });
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61400000001",
        consentedAt: 0,
        kinds: [],
        stopped: true,
        stoppedAt: now,
        optinDueAt: now,
        optinSentAt: now,
        optinCount: 1,
        pendingMeetings: [],
        updatedAt: now,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SM2" })).toEqual({
      ok: true,
      confirmed: false,
    });
    // The expired YES changed nothing: the window, count and pending list stand.
    expect(await rowFor(t, "61412345678")).toMatchObject({ optinCount: 1, pendingMeetings: [expired] });
    expect((await rowFor(t, "61412345678"))?.confirmedAt).toBeUndefined();
    // A YES after STOP stays stopped.
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61400000001", code: "4821", sid: "SM3" })).toEqual({
      ok: true,
      confirmed: false,
    });
    expect(await rowFor(t, "61400000001")).toMatchObject({ stopped: true });
    expect((await rowFor(t, "61400000001"))?.confirmedAt).toBeUndefined();
    // A YES for an unknown number is a no-op.
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61499999999", code: "4821", sid: "SM4" })).toEqual({
      ok: true,
      confirmed: false,
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toEqual([]);
  });

  it("confirms a YES inside the window when the sent mark never landed", async () => {
    // The text went out but markOptinSent was lost: the bound YES still
    // proves the handset got it, so the due time starts the window.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const first = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "first@example.com" });
    const second = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "second@example.com" });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinCount: 1,
        pendingMeetings: [second, first],
        updatedAt: now,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SM5" })).toEqual({
      ok: true,
      confirmed: true,
    });
    expect(await rowFor(t, "61412345678")).toMatchObject({
      confirmedAt: now,
      kinds: ["invite", "plan"],
      optinCount: 0,
      pendingMeetings: [],
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toContainEqual({ id: first, kind: "invite-sms" });
    expect(notifyBodies()).toContainEqual({ id: second, kind: "invite-sms" });
  });

  it("ignores a YES past the due window when the sent mark never landed", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now - 24 * 3_600_000 - 1_000,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now - 24 * 3_600_000 - 1_000,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SM6" })).toEqual({
      ok: true,
      confirmed: false,
    });
    expect((await rowFor(t, "61412345678"))?.confirmedAt).toBeUndefined();
    expect(await rowFor(t, "61412345678")).toMatchObject({ pendingMeetings: [id] });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toEqual([]);
  });

  it("ignores a YES to the old message while the new request is still unsent", async () => {
    // The old text went out an hour ago, but the current due is two hours
    // out and unsent: a YES now answers the old message, not the new one.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now + 2 * 3_600_000,
        optinSentAt: now - 3_600_000,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SM7" })).toEqual({
      ok: true,
      confirmed: false,
    });
    expect((await rowFor(t, "61412345678"))?.confirmedAt).toBeUndefined();
    expect(await rowFor(t, "61412345678")).toMatchObject({ pendingMeetings: [id] });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toEqual([]);
  });

  it("ignores a late YES to the expired text once a newer due has passed unmarked", async () => {
    // The old text went out long ago; the new due passed an hour ago with
    // no mark. The YES answers the expired text, so the unmarked request
    // must not confirm.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    const due = now - 3_600_000;
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: due,
        optinSentAt: due - 30 * 3_600_000,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: due,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SM8" })).toEqual({
      ok: true,
      confirmed: false,
    });
    expect((await rowFor(t, "61412345678"))?.confirmedAt).toBeUndefined();
    expect(await rowFor(t, "61412345678")).toMatchObject({ pendingMeetings: [id], optinDueAt: due });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toEqual([]);
  });

  it("schedules nothing on a second YES for an already-confirmed row", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinSentAt: now,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SM9" })).toEqual({
      ok: true,
      confirmed: true,
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const scheduled = notifyBodies().length;
    expect(scheduled).toBeGreaterThan(0);
    // A retried webhook re-confirms idempotently: no new schedule, no rewrite.
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SM10" })).toEqual({
      ok: true,
      confirmed: true,
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toHaveLength(scheduled);
    expect(await rowFor(t, "61412345678")).toMatchObject({ confirmedAt: now, pendingMeetings: [] });
  });

  it("ignores a YES whose code does not match", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinSentAt: now,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "0000", sid: "SMWRONG" })).toEqual({
      ok: true,
      confirmed: false,
    });
    expect((await rowFor(t, "61412345678"))?.confirmedAt).toBeUndefined();
    expect(await rowFor(t, "61412345678")).toMatchObject({ optinCode: "4821", pendingMeetings: [id] });
  });

  it("applies a MessageSid once", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinSentAt: now,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SMREPLAY" })).toEqual({
      ok: true,
      confirmed: true,
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SMREPLAY" })).toEqual({
      ok: true,
      confirmed: true,
    });
    expect(await rowFor(t, "61412345678")).toMatchObject({ inboundSids: ["SMREPLAY"], confirmedAt: now });
  });

  it("keeps the code when a second booking waits inside the window", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const first = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "first@example.com" });
    const second = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true, email: "second@example.com" });
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: first })).toEqual({ action: "request" });
    const code = (await rowFor(t, "61412345678"))?.optinCode;
    expect(code).toMatch(/^\d{4}$/);
    expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: second })).toEqual({ action: "pending" });
    expect(await rowFor(t, "61412345678")).toMatchObject({ optinCode: code });
  });

  it("clears the code on confirmation, so a replayed YES cannot confirm anything later", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinSentAt: now,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SMFIRST" })).toEqual({ ok: true, confirmed: true });
    expect((await rowFor(t, "61412345678"))?.optinCode).toBeUndefined();
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SMREPLAY2" })).toEqual({ ok: true, confirmed: true });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await rowFor(t, "61412345678")).toMatchObject({ pendingMeetings: [] });
  });

  it("spends a wrong-code YES's MessageSid without blocking the right code later", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinSentAt: now,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "0000", sid: "SMWRONG2" })).toEqual({ ok: true, confirmed: false });
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SMRIGHT" })).toEqual({ ok: true, confirmed: true });
  });

  it("a STOP clears the stored code, and a YES after it cannot confirm", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinSentAt: now,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    expect(await t.mutation(recordStop, { secret: SECRET, phone: "61412345678" })).toEqual({ ok: true });
    expect(await rowFor(t, "61412345678")).toMatchObject({ stopped: true });
    expect((await rowFor(t, "61412345678"))?.optinCode).toBeUndefined();
    expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SMAFTERSTOP" })).toEqual({ ok: true, confirmed: false });
  });

  describe("wrong-code lockout", () => {
    const seedOutstanding = async (t: T, id: string, now: number) =>
      t.run(async (ctx) => {
        await ctx.db.insert("smsConsents", {
          optinCode: "4821",
          phone: "61412345678",
          consentedAt: 0,
          kinds: [],
          stopped: false,
          optinDueAt: now,
          optinSentAt: now,
          optinCount: 1,
          pendingMeetings: [id],
          updatedAt: now,
        });
      });
    const wrong = (t: T, n: number) =>
      t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "0000", sid: `SMWRONG-${n}` });

    it("still accepts the right code after four wrong ones", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
      const t = convexTest(schema, modules);
      const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
      await seedOutstanding(t, id, Date.now());
      for (let n = 1; n <= 4; n++) expect(await wrong(t, n)).toEqual({ ok: true, confirmed: false });
      expect(await rowFor(t, "61412345678")).toMatchObject({ optinFailures: 4, optinCode: "4821" });
      expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SMRIGHT" }))
        .toEqual({ ok: true, confirmed: true });
      expect((await rowFor(t, "61412345678"))?.optinFailures).toBeUndefined();
    });

    it("withdraws the code at the fifth wrong code, so the right code no longer confirms", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
      const t = convexTest(schema, modules);
      const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
      await seedOutstanding(t, id, Date.now());
      for (let n = 1; n <= 5; n++) expect(await wrong(t, n)).toEqual({ ok: true, confirmed: false });
      expect(await rowFor(t, "61412345678")).toMatchObject({ optinFailures: 5, pendingMeetings: [id] });
      expect((await rowFor(t, "61412345678"))?.optinCode).toBeUndefined();
      expect(await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SMRIGHT" }))
        .toEqual({ ok: true, confirmed: false });
      // Further guesses stop counting: the code is gone.
      expect(await wrong(t, 6)).toEqual({ ok: true, confirmed: false });
      const row = await rowFor(t, "61412345678");
      expect(row?.optinFailures).toBe(5);
      expect(row?.confirmedAt).toBeUndefined();
      expect(await t.query(optinCodeFor, { secret: SECRET, phone: "61412345678" })).toBeNull();
    });

    it("a new request after the window issues a fresh code and resets the counter", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
      const t = convexTest(schema, modules);
      const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
      await seedOutstanding(t, id, Date.now());
      for (let n = 1; n <= 5; n++) await wrong(t, n);
      vi.setSystemTime(new Date("2026-07-02T03:00:00Z"));
      expect(await t.mutation(requestOptin, { secret: SECRET, meetingId: id })).toEqual({ action: "request" });
      const row = await rowFor(t, "61412345678");
      expect(row?.optinFailures).toBe(0);
      expect(row?.optinCode).toMatch(/^\d{4}$/);
    });
  });

  it("holds (schedules nothing) when nextSmsWindow is null instead of sending now", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinSentAt: now,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    const spy = vi.spyOn(Intl, "DateTimeFormat").mockImplementation((() => {
      throw new Error("no tz data");
    }) as unknown as typeof Intl.DateTimeFormat);
    let result: { ok: boolean; confirmed: boolean };
    try {
      result = await t.mutation(confirmOptin, { secret: SECRET, phone: "61412345678", code: "4821", sid: "SMNULL" });
    } finally {
      spy.mockRestore();
    }
    expect(result).toEqual({ ok: true, confirmed: true });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toEqual([]);
  });
});

describe("sms opt-in code projection", () => {
  it("keeps the code out of consentFor and serves it only through optinCodeFor", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T02:00:00Z"));
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    await t.mutation(requestOptin, { secret: SECRET, meetingId: id });
    const code = (await rowFor(t, "61412345678"))?.optinCode;
    expect(code).toMatch(/^\d{4}$/);
    const consent = await t.query(consentFor, { secret: SECRET, phone: "61412345678" });
    expect(consent).not.toHaveProperty("optinCode");
    expect(consent).not.toHaveProperty("optinFailures");
    expect(await t.query(optinCodeFor, { secret: SECRET, phone: "61412345678" })).toEqual({ code });
    expect(await t.query(optinCodeFor, { secret: SECRET, phone: "61499999999" })).toBeNull();
    await expect(t.query(optinCodeFor, { secret: "wrong", phone: "61412345678" })).rejects.toThrow(/unauthorized/);
  });
});

describe("sms opt-in send bookkeeping", () => {
  it("marks the send, counting once per window, and releases the due time", async () => {
    const t = convexTest(schema, modules);
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinCount: 0,
        pendingMeetings: [],
        updatedAt: now,
      });
    });
    expect(await t.mutation(markOptinSent, { secret: SECRET, phone: "61412345678" })).toEqual({ ok: true });
    expect(await rowFor(t, "61412345678")).toMatchObject({ optinCount: 1 });
    expect((await rowFor(t, "61412345678"))?.optinSentAt).toBeGreaterThanOrEqual(now);
    expect(await t.mutation(releaseOptin, { secret: SECRET, phone: "61412345678" })).toEqual({ ok: true });
    expect((await rowFor(t, "61412345678"))?.optinDueAt).toBeUndefined();
  });

  it("resets the unanswered count when the last send is older than the count window", async () => {
    const t = convexTest(schema, modules);
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinSentAt: now - 30 * 24 * 3_600_000 - 1_000,
        optinCount: 3,
        pendingMeetings: [],
        updatedAt: now,
      });
    });
    expect(await t.mutation(markOptinSent, { secret: SECRET, phone: "61412345678" })).toEqual({ ok: true });
    expect(await rowFor(t, "61412345678")).toMatchObject({ optinCount: 1 });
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
  it("never resends on a stale unconfirmed claim: any row is a duplicate", async () => {
    vi.useFakeTimers();
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m4", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
    // The provider may already have accepted the text while only the confirm
    // write failed, so even an hours-old unconfirmed claim stays a duplicate.
    vi.setSystemTime(Date.now() + 60 * 60_000);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m4", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: true,
    });
  });

  it("keeps a confirmed row a duplicate forever", async () => {
    vi.useFakeTimers();
    const t = convexTest(schema, modules);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m5", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: false,
    });
    await t.mutation(confirmInviteSms, { secret: SECRET, meetingId: "m5" });
    vi.setSystemTime(Date.now() + 24 * 60 * 60_000);
    expect(await t.mutation(recordInviteSms, { secret: SECRET, meetingId: "m5", phone: "61412345678" })).toEqual({
      ok: true,
      duplicate: true,
    });
  });
});

describe("sms: scheduleOptinSms / scheduleInviteSms quiet-hours hold (WR-04)", () => {
  const QUIET = new Date("2026-10-09T12:00:00Z");
  const NEXT_OPEN = Date.parse("2026-10-09T21:00:00Z");

  it("holds the opt-in text to 08:00 Sydney, moving the due time instead of releasing it", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(QUIET);
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        optinCode: "4821",
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    expect(await t.mutation(scheduleOptinSms, { secret: SECRET, phone: "61412345678", meetingId: id })).toEqual({
      ok: true,
      at: NEXT_OPEN,
    });
    expect((await rowFor(t, "61412345678"))?.optinDueAt).toBe(NEXT_OPEN);
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toContainEqual({ id, kind: "optin-sms" });
  });

  it("holds the invite text to 08:00 Sydney instead of dropping it", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(QUIET);
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    expect(await t.mutation(scheduleInviteSms, { secret: SECRET, meetingId: id })).toEqual({
      ok: true,
      at: NEXT_OPEN,
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toContainEqual({ id, kind: "invite-sms" });
  });

  it("holds (schedules nothing, keeps the due time) when there is no tz data", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(QUIET);
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    const now = Date.now();
    await t.run(async (ctx) => {
      await ctx.db.insert("smsConsents", {
        phone: "61412345678",
        consentedAt: 0,
        kinds: [],
        stopped: false,
        optinDueAt: now,
        optinCount: 1,
        pendingMeetings: [id],
        updatedAt: now,
      });
    });
    const spy = vi.spyOn(Intl, "DateTimeFormat").mockImplementation((() => {
      throw new Error("no tz data");
    }) as unknown as typeof Intl.DateTimeFormat);
    let optin: { ok: boolean; at: number | null };
    let invite: { ok: boolean; at: number | null };
    try {
      optin = await t.mutation(scheduleOptinSms, { secret: SECRET, phone: "61412345678", meetingId: id });
      invite = await t.mutation(scheduleInviteSms, { secret: SECRET, meetingId: id });
    } finally {
      spy.mockRestore();
    }
    expect(optin).toEqual({ ok: false, at: null });
    expect(invite).toEqual({ ok: false, at: null });
    expect((await rowFor(t, "61412345678"))?.optinDueAt).toBe(now);
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toEqual([]);
  });

  it("refuses a stopped or confirmed row and an unknown meeting", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(QUIET);
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t, { phone: "0412 345 678", smsOptIn: true });
    expect(await t.mutation(scheduleInviteSms, { secret: SECRET, meetingId: "missing" })).toEqual({ ok: false, at: null });
    await t.mutation(recordStop, { secret: SECRET, phone: "61412345678" });
    expect(await t.mutation(scheduleOptinSms, { secret: SECRET, phone: "61412345678", meetingId: id })).toEqual({
      ok: false,
      at: null,
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toEqual([]);
  });
});
