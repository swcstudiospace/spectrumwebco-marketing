/// <reference types="vite/client" />
import { convexTest, type TestConvex } from "convex-test";
import { makeFunctionReference } from "convex/server";
import type { GenericId } from "convex/values";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import schema from "./schema";
import { VOICE_EXPIRED_GRACE_MS, VOICE_LEASE_MS } from "./voice";
import { TAVUS_BILLING, TAVUS_RATE_LIMITED } from "./lib/draft";
import { signOutboundOp, type OutboundOpFields } from "./lib/outboundOpMac";

type T = TestConvex<typeof schema>;
const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./voice.ts"]),
};

const SECRET = "voice-test-secret";
const OP_KEY = "voice-test-op-key";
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

type SettleOutcome = { status: "accepted"; callSid: string } | { status: "definitely_failed" };
type OpArgs = {
  meetingId: string;
  claimId?: string;
  callSid?: string;
  xaiCallId?: string;
  status?: "ended" | "failed";
  outcome?: SettleOutcome;
};

// Signs exactly the values each mutation verifies, as the edge does. settle carries its status and provider id inside outcome.
async function signed<A extends OpArgs>(op: string, args: A): Promise<A & { opMac: string; opTs: number; opNonce: string }> {
  const outcome: SettleOutcome | undefined = args.outcome;
  const fields: OutboundOpFields = outcome
    ? { op, meetingId: args.meetingId, claimId: args.claimId, status: outcome.status, callSid: outcome.status === "accepted" ? outcome.callSid : undefined }
    : { op, meetingId: args.meetingId, claimId: args.claimId, callSid: args.callSid, xaiCallId: args.xaiCallId, status: args.status };
  return { ...args, ...(await signOutboundOp(fields)) };
}

type ActiveRow = { conversation_id: string; conversation_name: string; conversation_url: string };
type CreateMode = "ok" | "timeout" | "http" | "429" | "402";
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
  vi.stubEnv("OUTBOUND_OP_KEY", OP_KEY);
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
        if (createMode === "429") return new Response("busy detail from provider", { status: 429 });
        if (createMode === "402") return new Response("billing detail from provider", { status: 402 });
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

  it("creates nothing and writes no claim when the meeting expired past the grace window", async () => {
    const t = convexTest(schema, modules);
    const id = await t.run((ctx) =>
      ctx.db.insert("meetings", {
        name: "Ada Lovelace",
        email: "ada@example.com",
        topic: "Ship a Product",
        mode: "now",
        startsAt: Date.now() - 60 * 60_000,
        endsAt: Date.now() - VOICE_EXPIRED_GRACE_MS - 60_000,
        timezone: "Australia/Sydney",
        siteUrl: "https://example.test",
        status: "scheduled",
        attempts: 0,
        lastError: "",
        createdAt: Date.now(),
      }),
    );
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({ ok: false, reason: "expired" });
    expect(posts).toBe(0);
    const row = await meetingRow(t, id);
    expect(row?.voiceClaimedAt).toBeUndefined();
    expect(row?.voiceUncertainAt).toBeUndefined();
  });

  it("keeps the lease without uncertain on a 429 create, so a retry after the lease can run", async () => {
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    createMode = "429";
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow(TAVUS_RATE_LIMITED);
    const row = await meetingRow(t, id);
    expect(row?.voiceClaimedAt).toBeGreaterThan(0);
    expect(row?.voiceUncertainAt).toBeUndefined();
    // The lease holds, so an immediate retry waits rather than hammering a rate-limited account.
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({ ok: true, pending: true });
    await expireLease(t, id);
    createMode = "ok";
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({
      ok: true,
      url: "https://tavus.daily.co/v-new",
    });
  });

  it("releases the claim on a 402 create with the typed billing code", async () => {
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    createMode = "402";
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow(TAVUS_BILLING);
    const row = await meetingRow(t, id);
    expect(row?.voiceClaimedAt).toBeUndefined();
    expect(row?.voiceUncertainAt).toBeUndefined();
  });

  it.each([401, 403])("releases a definitive lookup %s instead of wedging behind uncertain", async (status) => {
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    createMode = "timeout";
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow("tavus_timeout");
    await expireLease(t, id);
    listStatus = status;
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow(`tavus_lookup_${status}`);
    expect(posts).toBe(1);
    const released = await meetingRow(t, id);
    expect(released?.voiceClaimedAt).toBeUndefined();
    expect(released?.voiceUncertainAt).toBeUndefined();
    // The next attempt is not answered pending: the wedge is gone.
    listStatus = 200;
    createMode = "ok";
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({
      ok: true,
      url: "https://tavus.daily.co/v-new",
    });
  });

  it("releases a lookup with no room URL instead of wedging behind uncertain", async () => {
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    createMode = "timeout";
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow("tavus_timeout");
    await expireLease(t, id);
    listRows = [
      {
        conversation_id: "v-orphan",
        conversation_name: `Voice follow-up — Ada · voice:${id}`,
        conversation_url: "",
      },
    ];
    await expect(t.action(startVoice, { secret: SECRET, id, consent: true })).rejects.toThrow("tavus_lookup_no_url");
    expect(posts).toBe(1);
    const released = await meetingRow(t, id);
    expect(released?.voiceClaimedAt).toBeUndefined();
    expect(released?.voiceUncertainAt).toBeUndefined();
    listRows = [];
    createMode = "ok";
    expect(await t.action(startVoice, { secret: SECRET, id, consent: true })).toEqual({
      ok: true,
      url: "https://tavus.daily.co/v-new",
    });
  });

  it("clears only the caller's lease: a stale release or save never wipes a newer claim", async () => {
    const claimVoice = makeFunctionReference<"mutation", { id: string }, { state: string; meeting?: { claimedAt: number } }>("voice:claimVoice");
    const releaseVoice = makeFunctionReference<"mutation", { id: string; claimedAt: number }, null>("voice:releaseVoice");
    const saveVoice = makeFunctionReference<
      "mutation",
      { id: string; voiceConversationId: string; voiceUrl: string; voiceStartsAt: number; voiceEndsAt: number; claimedAt: number },
      null
    >("voice:saveVoice");
    const t = convexTest(schema, modules);
    const id = await seedMeeting(t);
    const start = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(start);
    try {
      const first = await t.mutation(claimVoice, { id });
      expect(first.state).toBe("claimed");
      // The first attempt stalls past the lease, so a second request claims afresh.
      clock.mockReturnValue(start + VOICE_LEASE_MS + 1);
      const second = await t.mutation(claimVoice, { id });
      expect(second.state).toBe("claimed");
      const stale = first.meeting!.claimedAt;
      const live = second.meeting!.claimedAt;
      expect(live).not.toBe(stale);

      await t.run((ctx) => ctx.db.patch(id, { voiceUncertainAt: live }));
      await t.mutation(releaseVoice, { id, claimedAt: stale });
      expect(await meetingRow(t, id)).toMatchObject({ voiceClaimedAt: live, voiceUncertainAt: live });

      await t.mutation(saveVoice, {
        id,
        voiceConversationId: "v-stale",
        voiceUrl: "https://tavus.daily.co/v-stale",
        voiceStartsAt: start,
        voiceEndsAt: start + 600_000,
        claimedAt: stale,
      });
      expect(await meetingRow(t, id)).toMatchObject({ voiceClaimedAt: live, voiceUrl: "https://tavus.daily.co/v-stale" });

      await t.mutation(releaseVoice, { id, claimedAt: live });
      const released = await meetingRow(t, id);
      expect(released?.voiceClaimedAt).toBeUndefined();
      expect(released?.voiceUncertainAt).toBeUndefined();
    } finally {
      clock.mockRestore();
    }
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
      await t.mutation(settleOutboundClaim, await signed("settle", {
        secret: SECRET,
        meetingId: meetingA,
        claimId: String(claimA),
        outcome: { status: "accepted", callSid: "CA-shared" },
      })),
    ).toEqual({ ok: false, reason: "callSid" });
    expect(
      await t.mutation(finishOutbound, await signed("finish", {
        secret: SECRET,
        meetingId: meetingA,
        claimId: String(claimA),
        status: "failed",
        callSid: "CA-shared",
      })),
    ).toEqual({ ok: false, reason: "identity" });
    expect((await t.run((ctx) => ctx.db.get(claimA)))?.callSid).toBeUndefined();
  });
});
