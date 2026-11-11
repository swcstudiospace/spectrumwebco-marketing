/// <reference types="vite/client" />
import { convexTest, type TestConvex } from "convex-test";
import { makeFunctionReference } from "convex/server";
import type { GenericId } from "convex/values";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import schema from "./schema";
import { VOICE_LEASE_MS } from "./voice";

type T = TestConvex<typeof schema>;
const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./voice.ts"]),
};

const SECRET = "voice-test-secret";
const startVoice = makeFunctionReference<
  "action",
  { secret: string; id: string; consent: boolean },
  Record<string, unknown>
>("voice:startVoice");
const settleOutboundClaim = makeFunctionReference<
  "mutation",
  Record<string, unknown>,
  Record<string, unknown>
>("voice:settleOutboundClaim");
const finishOutbound = makeFunctionReference<"mutation", Record<string, unknown>, Record<string, unknown>>(
  "voice:finishOutbound",
);
const bindPhoneCall = makeFunctionReference<"mutation", Record<string, unknown>, Record<string, unknown>>(
  "voice:bindPhoneCall",
);

type ActiveRow = { conversation_id: string; conversation_name: string; conversation_url: string };
type CreateMode = "ok" | "timeout" | "http";

// The Tavus side of a voice start: a create that succeeds, times out or is refused, and a List Conversations answer
// the reconcile reads. posts counts creates so a test can assert that no second paid conversation was made.
let createMode: CreateMode = "ok";
let listRows: ActiveRow[] = [];
let listStatus = 200;
let posts = 0;

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", SECRET);
  vi.stubEnv("TAVUS_API_KEY", "key");
  vi.stubEnv("TAVUS_OUTBOUND_PAL_ID", "voice-pal");
  vi.stubEnv("TAVUS_MEMORY", "off");
  createMode = "ok";
  listRows = [];
  listStatus = 200;
  posts = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        posts += 1;
        if (createMode === "timeout") {
          const timedOut = new Error("The operation timed out");
          timedOut.name = "TimeoutError";
          throw timedOut;
        }
        if (createMode === "http") return new Response("nope", { status: 400 });
        return Response.json({ conversation_id: "v-new", conversation_url: "https://tavus.daily.co/v-new" });
      }
      if (listStatus !== 200) return new Response("nope", { status: listStatus });
      return Response.json({ data: listRows, total_count: listRows.length });
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const seedMeeting = (t: T, name = "Ada Lovelace") =>
  t.run((ctx) =>
    ctx.db.insert("meetings", {
      name,
      email: "ada@example.com",
      topic: "Ship a Product",
      mode: "now",
      startsAt: Date.now(),
      endsAt: Date.now() + 30 * 60_000,
      timezone: "Australia/Sydney",
      siteUrl: "https://example.test",
      status: "scheduled",
      attempts: 0,
      lastError: "",
      createdAt: Date.now(),
    }),
  );

const meetingRow = (t: T, id: GenericId<"meetings">) => t.run((ctx) => ctx.db.get(id));

const expireLease = (t: T, id: GenericId<"meetings">) =>
  t.run((ctx) => ctx.db.patch(id, { voiceClaimedAt: Date.now() - VOICE_LEASE_MS - 1 }));

describe("voice:startVoice", () => {
  it("keeps the lease and marks an aborted create uncertain, then adopts the room it left behind", async () => {
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    createMode = "timeout";
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow("tavus_timeout");
    const uncertain = await meetingRow(t, id);
    expect(uncertain?.voiceUncertainAt).toBeGreaterThan(0);
    expect(uncertain?.voiceClaimedAt).toBeGreaterThan(0);

    // While the lease holds, a second start waits rather than creating.
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({ ok: true, pending: true });

    // The lease lapses and the room the create left behind is on the active list under the meeting marker.
    await expireLease(t, id);
    listRows = [
      {
        conversation_id: "v-left",
        conversation_name: `Voice follow-up — Ada · m:${id}`,
        conversation_url: "https://tavus.daily.co/v-left",
      },
    ];
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({
      ok: true,
      url: "https://tavus.daily.co/v-left",
    });
    expect(posts).toBe(1);
    const saved = await meetingRow(t, id);
    expect(saved).toMatchObject({ voiceConversationId: "v-left", voiceUrl: "https://tavus.daily.co/v-left" });
    expect(saved?.voiceUncertainAt).toBeUndefined();
    expect(saved?.voiceClaimedAt).toBeUndefined();
  });

  it("recovers a kind-marked voice room even when the video room appears first", async () => {
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    createMode = "timeout";
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow("tavus_timeout");
    await expireLease(t, id);
    listRows = [
      { conversation_id: "video", conversation_name: `Browser call — Ada · m:${id}`, conversation_url: "https://tavus.daily.co/video" },
      { conversation_id: "voice", conversation_name: `Voice follow-up — Ada · voice:${id}`, conversation_url: "https://tavus.daily.co/voice" },
    ];
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({ ok: true, url: "https://tavus.daily.co/voice" });
    expect(posts).toBe(1);
    expect(await meetingRow(t, id)).toMatchObject({ voiceConversationId: "voice", voiceUrl: "https://tavus.daily.co/voice" });
  });

  it("creates a voice room instead of adopting the same meeting's video room", async () => {
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    createMode = "timeout";
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow("tavus_timeout");
    await expireLease(t, id);
    listRows = [
      { conversation_id: "video", conversation_name: `Browser call — Ada · m:${id}`, conversation_url: "https://tavus.daily.co/video" },
    ];
    createMode = "ok";
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({ ok: true, url: "https://tavus.daily.co/v-new" });
    expect(posts).toBe(2);
    expect(await meetingRow(t, id)).toMatchObject({ voiceConversationId: "v-new", voiceUrl: "https://tavus.daily.co/v-new" });
  });
  it("keeps the claim and creates nothing when the reconcile lookup fails", async () => {
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    createMode = "timeout";
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow("tavus_timeout");
    await expireLease(t, id);
    listStatus = 500;
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow("tavus_lookup_500");
    expect(posts).toBe(1);
    expect((await meetingRow(t, id))?.voiceUncertainAt).toBeGreaterThan(0);
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({ ok: true, pending: true });
  });

  it("releases the claim on a definitive create failure, so the next attempt can run", async () => {
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    createMode = "http";
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow("tavus_400");
    const released = await meetingRow(t, id);
    expect(released?.voiceClaimedAt).toBeUndefined();
    expect(released?.voiceUncertainAt).toBeUndefined();
    createMode = "ok";
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({
      ok: true,
      url: "https://tavus.daily.co/v-new",
    });
  });
});

describe("voice call id uniqueness", () => {
  it("refuses to write a provider call id already held by another meeting's attempt", async () => {
    const t = convexTest(schema, modules);
    const meetingA = String(await seedMeeting(t, "Ada"));
    const meetingB = String(await seedMeeting(t, "Grace"));
    const now = Date.now();
    await t.run((ctx) =>
      ctx.db.insert("outboundCalls", {
        meetingId: meetingB,
        phone: "+61412345678",
        status: "live",
        callSid: "CA-shared",
        createdAt: now,
        updatedAt: now,
      }),
    );
    const claimA = await t.run((ctx) =>
      ctx.db.insert("outboundCalls", {
        meetingId: meetingA,
        phone: "+61412345679",
        status: "dialing",
        createdAt: now,
        updatedAt: now,
      }),
    );
    expect(
      await t.mutation(settleOutboundClaim, {
        secret: SECRET,
        meetingId: meetingA,
        claimId: String(claimA),
        outcome: { status: "accepted", callSid: "CA-shared" },
      }),
    ).toEqual({ ok: false, reason: "callSid" });
    expect(
      await t.mutation(finishOutbound, {
        secret: SECRET,
        meetingId: meetingA,
        claimId: String(claimA),
        status: "failed",
        callSid: "CA-shared",
      }),
    ).toEqual({ ok: false, reason: "identity" });
    expect((await t.run((ctx) => ctx.db.get(claimA)))?.callSid).toBeUndefined();
  });

  it("rejects a second meeting binding or finishing with an already-owned xAI call ID", async () => {
    const t = convexTest(schema, modules);
    const meetingA = String(await seedMeeting(t, "Ada"));
    const meetingB = String(await seedMeeting(t, "Grace"));
    const now = Date.now();
    const claimA = await t.run((ctx) => ctx.db.insert("outboundCalls", {
      meetingId: meetingA, phone: "+61412345678", status: "bridging", createdAt: now, updatedAt: now,
    }));
    const claimB = await t.run((ctx) => ctx.db.insert("outboundCalls", {
      meetingId: meetingB, phone: "+61412345679", status: "bridging", createdAt: now, updatedAt: now,
    }));
    const argsA = { secret: SECRET, meetingId: meetingA, claimId: String(claimA), xaiCallId: "xai-shared" };
    const argsB = { secret: SECRET, meetingId: meetingB, claimId: String(claimB), xaiCallId: "xai-shared" };
    expect(await t.mutation(bindPhoneCall, argsA)).toMatchObject({ ok: true, duplicate: false });
    expect(await t.mutation(bindPhoneCall, argsA)).toMatchObject({ ok: true, duplicate: true });
    expect(await t.mutation(bindPhoneCall, argsB)).toEqual({ ok: false, reason: "identity" });
    expect(await t.mutation(finishOutbound, { ...argsB, status: "ended" })).toEqual({ ok: false, reason: "identity" });
    expect(await t.run((ctx) => ctx.db.get(claimB))).toMatchObject({ status: "bridging" });
    expect((await meetingRow(t, meetingB as GenericId<"meetings">))?.phoneCallId).toBeUndefined();
  });

  it("rejects an xAI call ID held by a legacy meeting even without an attempt ID", async () => {
    const t = convexTest(schema, modules);
    const owner = await seedMeeting(t, "Ada");
    const other = await seedMeeting(t, "Grace");
    await t.run((ctx) => ctx.db.patch(owner, { phoneCallId: "legacy-xai" }));
    const now = Date.now();
    const claim = await t.run((ctx) => ctx.db.insert("outboundCalls", {
      meetingId: String(other), phone: "+61412345679", status: "bridging", createdAt: now, updatedAt: now,
    }));
    expect(await t.mutation(bindPhoneCall, {
      secret: SECRET, meetingId: String(other), claimId: String(claim), xaiCallId: "legacy-xai",
    })).toEqual({ ok: false, reason: "identity" });
    expect((await t.run((ctx) => ctx.db.get(claim)))?.xaiCallId).toBeUndefined();
  });

  it("does not bind a meeting-only legacy ID to a later attempt on the same meeting", async () => {
    const t = convexTest(schema, modules);
    const meeting = await seedMeeting(t);
    await t.run((ctx) => ctx.db.patch(meeting, { phoneCallId: "old-xai" }));
    const now = Date.now();
    const claim = await t.run((ctx) => ctx.db.insert("outboundCalls", {
      meetingId: String(meeting), phone: "+61412345678", status: "bridging", createdAt: now, updatedAt: now,
    }));
    const args = { secret: SECRET, meetingId: String(meeting), claimId: String(claim), xaiCallId: "old-xai" };
    expect(await t.mutation(bindPhoneCall, args)).toEqual({ ok: false, reason: "identity" });
    expect(await t.mutation(finishOutbound, { ...args, status: "ended" })).toEqual({ ok: false, reason: "identity" });
    expect(await t.run((ctx) => ctx.db.get(claim))).toMatchObject({ status: "bridging" });
  });
});
