/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeFunctionReference } from "convex/server";
import schema from "./schema";

const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./meetings.ts", "./lib/*.ts", "./crons.ts"]),
};

const book = makeFunctionReference<"action", Record<string, unknown>, any>("meetings:book");
const busy = makeFunctionReference<"action", Record<string, unknown>, any>("meetings:busy");
const status = makeFunctionReference<"action", Record<string, unknown>, any>("meetings:status");
const tavusEvent = makeFunctionReference<"mutation", Record<string, unknown>, any>("meetings:tavusEvent");
const get = makeFunctionReference<"query", Record<string, unknown>, any>("meetings:get");
const sweep = makeFunctionReference<"mutation", Record<string, never>, any>("meetings:sweep");

const SECRET = "test-secret";
const WEEK = 7 * 24 * 3_600_000;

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

type Call = { url: string; init?: RequestInit };
let calls: Call[];
let tavusFails = 0;

function installFetch() {
  calls = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      const u = String(url);
      if (u.includes("oauth2.googleapis.com")) return Response.json({ access_token: "tok", expires_in: 3600 });
      if (u.includes("/freeBusy")) return Response.json({ calendars: { primary: { busy: [{ start: "2030-01-01T00:00:00Z", end: "2030-01-01T01:00:00Z" }] } } });
      if (u.includes("calendar/v3") && init?.method === "POST")
        return Response.json({ id: "evt1", hangoutLink: "https://meet.google.com/abc-defg-hij", conferenceData: { conferenceId: "abc-defg-hij" } });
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
  });

  it("books a scheduled call, creates the Meet link and queues Griffen", async () => {
    const t = convexTest(schema, modules);
    const res = await t.action(book, input());
    expect(res).toMatchObject({ ok: true, status: "scheduled", meetUrl: "https://meet.google.com/abc-defg-hij" });
    const event = calls.find((c) => c.url.includes("/events?"));
    expect(event?.url).toContain("sendUpdates=all");
    expect(JSON.parse(String(event?.init?.body)).attendees).toEqual([{ email: "ada@example.com" }]);
    expect(calls.some((c) => c.url.includes("tavusapi.com"))).toBe(false);

    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const tavus = calls.find((c) => c.url.includes("tavusapi.com"));
    const body = JSON.parse(String(tavus?.init?.body));
    expect(body).toMatchObject({ pal_id: "pal_1", meeting_url: "https://meet.google.com/abc-defg-hij" });
    expect(body.conversational_context).toContain("Griffen");
    expect(body.callback_url).toContain("https://example.test/api/tavus/webhook?key=");
    const doc = await t.query(get, { secret: SECRET, id: res.id });
    expect(doc).toMatchObject({ status: "live", tavusConversationId: "conv1" });
  });

  it("sends Griffen straight in for a call right now", async () => {
    const t = convexTest(schema, modules);
    const res = await t.action(book, input({ mode: "now", startsAt: Date.now(), endsAt: Date.now() + 1_800_000 }));
    expect(res.status).toBe("live");
    expect(calls.filter((c) => c.url.includes("tavusapi.com"))).toHaveLength(1);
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

  it("keeps the booking when Google is not configured and records why", async () => {
    delete process.env.GOOGLE_REFRESH_TOKEN;
    const t = convexTest(schema, modules);
    const res = await t.action(book, input());
    expect(res).toMatchObject({ ok: true, status: "requested", meetUrl: "", error: "calendar_not_configured" });
  });

  it("retries Tavus and then gives up with a failed status", async () => {
    tavusFails = 99;
    const t = convexTest(schema, modules);
    const res = await t.action(book, input({ mode: "now", startsAt: Date.now(), endsAt: Date.now() + 1_800_000 }));
    expect(res.status).toBe("scheduled");
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const doc = await t.query(get, { secret: SECRET, id: res.id });
    expect(doc.status).toBe("failed");
    expect(doc.lastError).toContain("tavus_500");
    expect(calls.some((c) => c.url.includes("/api/meetings/notify"))).toBe(true);
  });

  it("stores the transcript once and flags duplicates", async () => {
    const t = convexTest(schema, modules);
    await t.action(book, input({ mode: "now", startsAt: Date.now(), endsAt: Date.now() + 1_800_000 }));
    const transcript = [{ role: "assistant", content: "Hi" }, { role: "user", content: "Hello" }];
    const first = await t.mutation(tavusEvent, { secret: SECRET, conversationId: "conv1", event: "application.transcription_ready", transcript });
    const again = await t.mutation(tavusEvent, { secret: SECRET, conversationId: "conv1", event: "application.transcription_ready", transcript });
    expect(first).toMatchObject({ duplicate: false, recap: true });
    expect(again).toMatchObject({ duplicate: true });
    expect(await t.mutation(tavusEvent, { secret: SECRET, conversationId: "missing", event: "system.shutdown" })).toBeNull();
  });

  it("sweep re-queues a due meeting whose scheduled summon was lost", async () => {
    const t = convexTest(schema, modules);
    const res = await t.action(book, input({ startsAt: Date.now() + 30_000, endsAt: Date.now() + 1_830_000 }));
    expect(res.status).toBe("scheduled");
    const out = await t.mutation(sweep, {});
    expect(out.summoned).toBe(1);
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect((await t.query(get, { secret: SECRET, id: res.id })).status).toBe("live");
    expect(calls.filter((c) => c.url.includes("tavusapi.com"))).toHaveLength(1);
  });
});
