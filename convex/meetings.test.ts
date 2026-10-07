/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeFunctionReference } from "convex/server";
import { hexId, siteKey } from "./lib/keys";
import schema from "./schema";

const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./meetings.ts", "./lib/*.ts", "./crons.ts"]),
};

type Booked = { ok: boolean; id: string; status: string; meetUrl: string; error: string; reason?: string };
type Doc = { status: string; lastError: string; attempts: number; tavusConversationId?: string; transcript?: { role: string; content: string }[] };
type TavusOut = { duplicate: boolean; recap: boolean; meeting: Doc } | null;

const book = makeFunctionReference<"action", Record<string, unknown>, Booked>("meetings:book");
const busy = makeFunctionReference<"action", Record<string, unknown>, { busy: { start: number; end: number }[] }>("meetings:busy");
const status = makeFunctionReference<"action", Record<string, unknown>, unknown>("meetings:status");
const tavusEvent = makeFunctionReference<"mutation", Record<string, unknown>, TavusOut>("meetings:tavusEvent");
const markRecapSent = makeFunctionReference<"mutation", Record<string, unknown>, null>("meetings:markRecapSent");
const get = makeFunctionReference<"query", Record<string, unknown>, Doc>("meetings:get");
const sweep = makeFunctionReference<"mutation", Record<string, never>, { summoned: number; provisioned: number }>("meetings:sweep");
const summon = makeFunctionReference<"action", Record<string, unknown>, string>("meetings:summon");

const SECRET = "test-secret";
const HOUR = 3_600_000;
const WEEK = 7 * 24 * HOUR;

const input = (over: Record<string, unknown> = {}) => ({
  secret: SECRET,
  name: "Ada Lovelace",
  email: "ada@example.com",
  topic: "Ship a Product",
  mode: "scheduled",
  startsAt: Date.now() + WEEK,
  endsAt: Date.now() + WEEK + 1_800_000,
  timezone: "Australia/Sydney",
  siteUrl: "https://example.test",
  ...over,
});

const at = (offset: number, over: Record<string, unknown> = {}) =>
  input({ startsAt: Date.now() + offset, endsAt: Date.now() + offset + 1_800_000, ...over });
const now = (over: Record<string, unknown> = {}) => at(0, { mode: "now", ...over });

type Call = { url: string; init?: RequestInit };
let calls: Call[];
let tavusFails = 0;
let calendarConflict = false;

const tavusCalls = () => calls.filter((c) => c.url.includes("tavusapi.com"));
const eventPosts = () => calls.filter((c) => c.url.includes("/events?"));

function installFetch() {
  calls = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      const u = String(url);
      const event = { id: "evt1", hangoutLink: "https://meet.google.com/abc-defg-hij", conferenceData: { conferenceId: "abc-defg-hij" } };
      if (u.includes("oauth2.googleapis.com")) return Response.json({ access_token: "tok", expires_in: 3600 });
      if (u.includes("/freeBusy")) return Response.json({ calendars: { primary: { busy: [{ start: "2030-01-01T00:00:00Z", end: "2030-01-01T01:00:00Z" }] } } });
      if (u.includes("calendar/v3") && init?.method === "POST") {
        if (calendarConflict) return Response.json({ error: { status: "ALREADY_EXISTS" } }, { status: 409 });
        return Response.json(event);
      }
      if (u.includes("calendar/v3") && !init?.method) return Response.json(event);
      if (u.includes("meet.googleapis.com") && !init?.method) return Response.json({ name: "spaces/xyz" });
      if (u.includes("meet.googleapis.com")) return Response.json({});
      if (u.includes("tavusapi.com")) {
        if (tavusFails > 0) {
          tavusFails--;
          return new Response("nope", { status: 500 });
        }
        return Response.json({ conversation_id: "conv1" });
      }
      if (u.includes("/api/meetings/notify")) return Response.json({ ok: true });
      return new Response("unexpected", { status: 500 });
    }),
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  tavusFails = 0;
  calendarConflict = false;
  process.env.SITE_SERVER_SECRET = SECRET;
  process.env.GOOGLE_CLIENT_ID = "id";
  process.env.GOOGLE_CLIENT_SECRET = "secret";
  process.env.GOOGLE_REFRESH_TOKEN = "refresh";
  process.env.TAVUS_API_KEY = "tavus-key";
  process.env.TAVUS_PAL_ID = "pal_1";
  delete process.env.SITE_URL;
  installFetch();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("meetings", () => {
  it("rejects calls without the server secret", async () => {
    const t = convexTest(schema, modules);
    await expect(t.action(book, input({ secret: "wrong" }))).rejects.toThrow(/unauthorized/);
    await expect(t.action(status, { secret: "" })).rejects.toThrow(/unauthorized/);
    await expect(t.mutation(markRecapSent, { secret: "wrong", id: "x" })).rejects.toThrow(/unauthorized/);
  });

  it("books a scheduled call, creates the Meet link and queues Griffen", async () => {
    const t = convexTest(schema, modules);
    const res = await t.action(book, input({ notes: "visit http://phish.example" }));
    expect(res).toMatchObject({ ok: true, status: "scheduled", meetUrl: "https://meet.google.com/abc-defg-hij" });
    const event = eventPosts()[0];
    expect(event?.url).toContain("sendUpdates=all");
    const sent = JSON.parse(String(event?.init?.body));
    expect(sent.attendees).toEqual([{ email: "ada@example.com" }]);
    expect(sent.id).toBe(hexId(res.id));
    expect(sent.id).toMatch(/^[0-9a-f]+$/);
    expect(sent.description).not.toContain("phish");
    expect(tavusCalls()).toHaveLength(0);

    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const body = JSON.parse(String(tavusCalls()[0]?.init?.body));
    expect(body).toMatchObject({ pal_id: "pal_1", meeting_url: "https://meet.google.com/abc-defg-hij" });
    expect(body.conversational_context).toContain("Griffen");
    expect(body.callback_url).toBe(`https://example.test/api/tavus/webhook?key=${await siteKey("tavus")}`);
    const doc = await t.query(get, { secret: SECRET, id: res.id });
    expect(doc).toMatchObject({ status: "live", tavusConversationId: "conv1" });
  });

  it("reuses the existing Calendar event when Google reports a conflict", async () => {
    calendarConflict = true;
    const t = convexTest(schema, modules);
    const res = await t.action(book, input());
    expect(res).toMatchObject({ ok: true, status: "scheduled", meetUrl: "https://meet.google.com/abc-defg-hij" });
    expect(eventPosts()).toHaveLength(1);
    expect(calls.some((c) => c.url.endsWith(`/events/${hexId(res.id)}`))).toBe(true);
  });

  it("sends Griffen straight in for a call right now", async () => {
    const t = convexTest(schema, modules);
    const res = await t.action(book, now());
    expect(res.status).toBe("live");
    expect(tavusCalls()).toHaveLength(1);
  });

  it("refuses a double booking of the same slot", async () => {
    const t = convexTest(schema, modules);
    const first = await t.action(book, input());
    const second = await t.action(book, input({ email: "grace@example.com" }));
    expect(first.ok).toBe(true);
    expect(second).toEqual({ ok: false, reason: "slot_taken" });
    const out = await t.action(busy, { secret: SECRET, from: Date.now(), to: Date.now() + 2 * WEEK });
    expect(out.busy.length).toBeGreaterThanOrEqual(1);
  });

  it("returns the existing meeting when the same booking is submitted twice", async () => {
    const t = convexTest(schema, modules);
    const first = await t.action(book, input());
    const again = await t.action(book, input());
    expect(again).toMatchObject({ ok: true, id: first.id, status: "scheduled" });
    expect(eventPosts()).toHaveLength(1);

    const live = await t.action(book, now({ email: "grace@example.com" }));
    const liveAgain = await t.action(book, now({ email: "grace@example.com" }));
    expect(liveAgain.id).toBe(live.id);
    expect(tavusCalls()).toHaveLength(1);
  });

  it("limits bookings per email and per IP over 24 hours", async () => {
    const t = convexTest(schema, modules);
    for (let n = 0; n < 3; n++) expect((await t.action(book, at(WEEK + n * HOUR))).ok).toBe(true);
    expect(await t.action(book, at(WEEK + 3 * HOUR))).toEqual({ ok: false, reason: "rate_limited" });

    for (let n = 0; n < 5; n++) {
      expect((await t.action(book, at(2 * WEEK + n * HOUR, { email: `v${n}@example.com`, ipHash: "ip-1" }))).ok).toBe(true);
    }
    expect(await t.action(book, at(2 * WEEK + 5 * HOUR, { email: "v5@example.com", ipHash: "ip-1" }))).toEqual({ ok: false, reason: "rate_limited" });
    expect((await t.action(book, at(2 * WEEK + 5 * HOUR, { email: "v5@example.com", ipHash: "ip-2" }))).ok).toBe(true);
  });

  it("caps concurrent live calls for start-now bookings", async () => {
    const t = convexTest(schema, modules);
    for (let n = 0; n < 3; n++) expect((await t.action(book, now({ email: `live${n}@example.com` }))).status).toBe("live");
    expect(await t.action(book, now({ email: "live3@example.com" }))).toEqual({ ok: false, reason: "busy" });
    expect(tavusCalls()).toHaveLength(3);
  });

  it("retries Tavus and then gives up with a failed status", async () => {
    tavusFails = 99;
    const t = convexTest(schema, modules);
    const res = await t.action(book, now());
    expect(res.status).toBe("scheduled");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const doc = await t.query(get, { secret: SECRET, id: res.id });
    expect(doc.status).toBe("failed");
    expect(doc.lastError).toContain("tavus_500");
    expect(tavusCalls()).toHaveLength(4);
    expect(calls.some((c) => c.url.includes("/api/meetings/notify"))).toBe(true);
  });

  it("waits out the retry delay before claiming another join attempt", async () => {
    tavusFails = 1;
    const t = convexTest(schema, modules);
    const res = await t.action(book, now());
    expect(res.status).toBe("scheduled");
    expect((await t.mutation(sweep, {})).summoned).toBe(1);
    expect(await t.action(summon, { id: res.id })).toBe("skipped");
    expect(tavusCalls()).toHaveLength(1);
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect((await t.query(get, { secret: SECRET, id: res.id })).status).toBe("live");
    expect(tavusCalls()).toHaveLength(2);
  });

  it("fails the call and alerts Ove when Tavus is not configured", async () => {
    delete process.env.TAVUS_API_KEY;
    const t = convexTest(schema, modules);
    const res = await t.action(book, at(30_000));
    expect(res).toMatchObject({ status: "scheduled", error: "tavus_not_configured" });
    expect((await t.mutation(sweep, {})).summoned).toBe(1);
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await t.query(get, { secret: SECRET, id: res.id })).toMatchObject({ status: "failed", lastError: "tavus_not_configured" });
    expect(tavusCalls()).toHaveLength(0);
    expect(calls.some((c) => c.url.includes("/api/meetings/notify"))).toBe(true);
  });

  it("alerts Ove when a scheduled call misses its window", async () => {
    const t = convexTest(schema, modules);
    const id = await t.run((ctx) =>
      ctx.db.insert("meetings", {
        name: "Ada Lovelace",
        email: "ada@example.com",
        topic: "Ship a Product",
        mode: "scheduled",
        startsAt: Date.now() - 2 * HOUR,
        endsAt: Date.now() - 90 * 60_000,
        timezone: "Australia/Sydney",
        siteUrl: "https://example.test",
        status: "scheduled",
        meetUrl: "https://meet.google.com/abc-defg-hij",
        attempts: 0,
        provisionAttempts: 1,
        lastError: "",
        createdAt: Date.now() - 24 * HOUR,
      }),
    );
    await t.mutation(sweep, {});
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await t.query(get, { secret: SECRET, id })).toMatchObject({ status: "failed", lastError: "missed_window" });
    const notify = calls.find((c) => c.url.includes("/api/meetings/notify"));
    expect((notify?.init?.headers as Record<string, string>)["x-site-key"]).toBe(await siteKey("notify"));
    expect(JSON.parse(String(notify?.init?.body))).toEqual({ id, kind: "failed" });
  });

  it("keeps the booking when Google is not configured and records why", async () => {
    delete process.env.GOOGLE_REFRESH_TOKEN;
    const t = convexTest(schema, modules);
    const res = await t.action(book, input());
    expect(res).toMatchObject({ ok: true, status: "requested", meetUrl: "", error: "calendar_not_configured" });
  });

  it("stores the transcript once and treats the recap as a duplicate only after it was sent", async () => {
    const t = convexTest(schema, modules);
    const res = await t.action(book, now());
    const transcript = [{ role: "assistant", content: "Hi" }, { role: "user", content: "Hello" }];
    const ready = { secret: SECRET, conversationId: "conv1", event: "application.transcription_ready" };
    const first = await t.mutation(tavusEvent, { ...ready, transcript });
    expect(first).toMatchObject({ duplicate: false, recap: true });
    const retried = await t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Different" }] });
    expect(retried).toMatchObject({ duplicate: false, recap: true });
    expect(retried?.meeting.transcript).toEqual(transcript);

    await t.mutation(markRecapSent, { secret: SECRET, id: res.id });
    expect(await t.mutation(tavusEvent, { ...ready, transcript })).toMatchObject({ duplicate: true });
    expect((await t.query(get, { secret: SECRET, id: res.id })).transcript).toEqual(transcript);
    expect(await t.mutation(tavusEvent, { secret: SECRET, conversationId: "missing", event: "system.shutdown" })).toBeNull();
  });

  it("sweep re-queues a due meeting whose scheduled summon was lost", async () => {
    const t = convexTest(schema, modules);
    const res = await t.action(book, at(30_000));
    expect(res.status).toBe("scheduled");
    const out = await t.mutation(sweep, {});
    expect(out.summoned).toBe(1);
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect((await t.query(get, { secret: SECRET, id: res.id })).status).toBe("live");
    expect(tavusCalls()).toHaveLength(1);
  });
});
