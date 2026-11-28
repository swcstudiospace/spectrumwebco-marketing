/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { makeFunctionReference } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import schema from "./schema";
import { participantTag } from "./lib/tavus";
const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./draft.ts", "./lib/*.ts"]),
};

const SECRET = "draft-test-secret";
const captureBeat = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; reason?: string; text?: string }>(
  "draft:captureBeat",
);
const readCard = makeFunctionReference<
  "query",
  Record<string, unknown>,
  { ok: boolean; endsAt?: number; draft?: { goal?: string; constraints?: string } }
>("draft:readCard");
const chooseShape = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; reason?: string }>("draft:chooseShape");
const setPlan = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; reason?: string }>("draft:setPlan");
const publicCard = makeFunctionReference<"query", { token: string }, Record<string, string> | null>("draft:publicCard");
const contactForResource = makeFunctionReference<"query", Record<string, unknown>, Record<string, unknown> | null>(
  "draft:contactForResource",
);
const markResourceSent = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; reason?: string }>(
  "draft:markResourceSent",
);
const notePreference = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; reason?: string }>(
  "draft:notePreference",
);
const observeScreen = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; reason?: string }>(
  "draft:observeScreen",
);
const confirmCard = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; reason?: string }>(
  "draft:confirmCard",
);
const visitorTag = makeFunctionReference<"query", Record<string, unknown>, { tag: string; id: string } | null>("draft:visitorTag");
const TOKEN = "ab".repeat(16);

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", SECRET);
  vi.stubEnv("TAVUS_MEMORY", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

async function seed() {
  const t = convexTest(schema, modules);
  await t.run((ctx) =>
    ctx.db.insert("meetings", {
      name: "Ada Lovelace",
      email: "ada@example.com",
      phone: "0400000000",
      topic: "Ship a Product",
      notes: "secret notes",
      mode: "scheduled",
      startsAt: Date.now(),
      endsAt: Date.now() + 30 * 60_000,
      timezone: "Australia/Sydney",
      siteUrl: "https://example.test",
      status: "live",
      emailVerifiedAt: Date.now(),
      tavusConversationId: "conv1",
      voiceConversationId: "voice1",
      cardToken: TOKEN,
      voiceUrl: "https://tavus.daily.co/voice-room",
      attempts: 0,
      lastError: "",
      createdAt: Date.now(),
    }),
  );
  return t;
}

describe("draft card", () => {
  it("merges beats and rejects a team size", async () => {
    const t = await seed();
    expect(await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" })).toEqual({
      ok: true,
      beat: "goal",
      text: "Ship the intake",
    });
    expect(
      await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "constraints", text: "One calendar" }),
    ).toMatchObject({ ok: true, text: "One calendar" });
    const card = await t.query(readCard, { secret: SECRET, conversationId: "conv1" });
    expect(card.draft).toMatchObject({ goal: "Ship the intake", constraints: "One calendar" });
    expect(await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "team of 4 engineers" })).toEqual({
      ok: false,
      reason: "blocked",
    });
    expect(await t.mutation(captureBeat, { secret: SECRET, conversationId: "missing", beat: "goal", text: "Hi" })).toEqual({
      ok: false,
      reason: "missing",
    });
  });

  it("captures beats and reads the card through the voice-room conversation id", async () => {
    const t = await seed();
    expect(await t.mutation(captureBeat, { secret: SECRET, conversationId: "voice1", beat: "goal", text: "Ship the intake" })).toEqual({
      ok: true,
      beat: "goal",
      text: "Ship the intake",
    });
    const card = await t.query(readCard, { secret: SECRET, conversationId: "voice1" });
    expect(card.draft).toMatchObject({ goal: "Ship the intake" });
    expect(await t.query(readCard, { secret: SECRET, conversationId: "conv1" })).toMatchObject({ draft: { goal: "Ship the intake" } });
    // Until the voice room has its own clock the intro's end is used; afterwards each conversation reports its own end.
    const intro = (await t.query(readCard, { secret: SECRET, conversationId: "conv1" })).endsAt;
    expect(card.endsAt).toBe(intro);
    const voiceEndsAt = Date.now() + 10 * 60_000;
    await t.run(async (ctx) => {
      const meeting = await ctx.db.query("meetings").withIndex("by_card", (q) => q.eq("cardToken", TOKEN)).first();
      if (!meeting) throw new Error("missing");
      await ctx.db.patch(meeting._id, { voiceStartsAt: Date.now(), voiceEndsAt });
    });
    expect((await t.query(readCard, { secret: SECRET, conversationId: "voice1" })).endsAt).toBe(voiceEndsAt);
    expect((await t.query(readCard, { secret: SECRET, conversationId: "conv1" })).endsAt).toBe(intro);
    expect(await t.mutation(captureBeat, { secret: SECRET, conversationId: "", beat: "goal", text: "Hi" })).toEqual({ ok: false, reason: "missing" });
  });

  it("shows the card without email or phone", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    const card = await t.query(publicCard, { token: TOKEN });
    expect(card).toMatchObject({ goal: "Ship the intake", voiceUrl: "https://tavus.daily.co/voice-room" });
    const raw = JSON.stringify(card);
    expect(raw).not.toContain("ada@example.com");
    expect(raw).not.toContain("0400000000");
    expect(raw).not.toContain("secret notes");
    expect(await t.query(publicCard, { token: "abc" })).toBeNull();
    expect(await t.query(publicCard, { token: "" })).toBeNull();
  });

  it("stores shape a", async () => {
    const t = await seed();
    expect(await t.mutation(chooseShape, { secret: SECRET, conversationId: "conv1", planId: "video-intake", choice: "a" })).toEqual({
      ok: true,
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({ planId: "video-intake", shapeChoice: "a" });
    await expect(t.mutation(captureBeat, { secret: "wrong", conversationId: "conv1", beat: "goal", text: "Hi" })).rejects.toThrow(
      /unauthorized/,
    );
  });

  it("stores planId via setPlan", async () => {
    const t = await seed();
    expect(await t.mutation(setPlan, { secret: SECRET, conversationId: "conv1", planId: "convex-and-supabase" })).toEqual({
      ok: true,
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({ planId: "convex-and-supabase" });
    expect(await t.mutation(setPlan, { secret: SECRET, conversationId: "conv1", planId: "invalid-plan" })).toEqual({
      ok: false,
      reason: "plan",
    });
    expect(await t.mutation(setPlan, { secret: SECRET, conversationId: "nonexistent", planId: "convex-and-supabase" })).toEqual({
      ok: false,
      reason: "missing",
    });
  });

  it("drops shapeChoice and confirmed on a plan switch while beats survive", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "constraints", text: "One calendar" });
    await t.mutation(chooseShape, { secret: SECRET, conversationId: "conv1", planId: "video-intake", choice: "a" });
    await t.mutation(confirmCard, { secret: SECRET, conversationId: "conv1", text: "Yes, the draft stack looks right" });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({
      planId: "video-intake",
      shapeChoice: "a",
      confirmed: "Yes, the draft stack looks right",
    });
    expect(await t.mutation(setPlan, { secret: SECRET, conversationId: "conv1", planId: "rag-assistant" })).toEqual({
      ok: true,
    });
    const card = await t.query(publicCard, { token: TOKEN });
    expect(card).toMatchObject({ planId: "rag-assistant", goal: "Ship the intake", constraints: "One calendar" });
    expect(card).not.toMatchObject({ shapeChoice: expect.anything(), confirmed: expect.anything() });
    expect(card?.shapeChoice).toBeUndefined();
    expect(card?.confirmed).toBeUndefined();
  });

  it("keeps shapeChoice and confirmed on a same-plan setPlan", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    await t.mutation(chooseShape, { secret: SECRET, conversationId: "conv1", planId: "video-intake", choice: "b" });
    await t.mutation(confirmCard, { secret: SECRET, conversationId: "conv1", text: "Yes, the draft stack looks right" });
    expect(await t.mutation(setPlan, { secret: SECRET, conversationId: "conv1", planId: "video-intake" })).toEqual({
      ok: true,
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({
      planId: "video-intake",
      shapeChoice: "b",
      confirmed: "Yes, the draft stack looks right",
      goal: "Ship the intake",
    });
  });

  it("reads a draft saved under a pre-rename plan id as the renamed plan and keeps its shape", async () => {
    const t = await seed();
    await t.run(async (ctx) => {
      const meeting = await ctx.db.query("meetings").first();
      await ctx.db.patch(meeting!._id, { draft: { planId: "agent-swarm", shapeChoice: "b", confirmed: "Yes" } });
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({ planId: "swarm", shapeChoice: "b", confirmed: "Yes" });
    expect((await t.query(readCard, { secret: SECRET, conversationId: "conv1" })).draft).toMatchObject({ planId: "swarm" });
    expect(await t.mutation(setPlan, { secret: SECRET, conversationId: "conv1", planId: "swarm" })).toEqual({ ok: true });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({ planId: "swarm", shapeChoice: "b", confirmed: "Yes" });
  });

  it("drops confirmed and the old shape on a chooseShape plan change while beats survive", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    await t.mutation(chooseShape, { secret: SECRET, conversationId: "conv1", planId: "video-intake", choice: "a" });
    await t.mutation(confirmCard, { secret: SECRET, conversationId: "conv1", text: "Yes, the draft stack looks right" });
    expect(await t.mutation(chooseShape, { secret: SECRET, conversationId: "conv1", planId: "rag-assistant", choice: "b" })).toEqual({
      ok: true,
    });
    const card = await t.query(publicCard, { token: TOKEN });
    expect(card).toMatchObject({ planId: "rag-assistant", shapeChoice: "b", goal: "Ship the intake" });
    expect(card?.shapeChoice).toBe("b");
    expect(card?.confirmed).toBeUndefined();
  });

  it("keeps confirmed on a same-plan chooseShape", async () => {
    const t = await seed();
    await t.mutation(chooseShape, { secret: SECRET, conversationId: "conv1", planId: "video-intake", choice: "a" });
    await t.mutation(confirmCard, { secret: SECRET, conversationId: "conv1", text: "Yes, the draft stack looks right" });
    expect(await t.mutation(chooseShape, { secret: SECRET, conversationId: "conv1", planId: "video-intake", choice: "b" })).toEqual({
      ok: true,
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({
      planId: "video-intake",
      shapeChoice: "b",
      confirmed: "Yes, the draft stack looks right",
    });
  });

  it("returns the seven-field contact shape or null", async () => {
    const t = await seed();
    expect(await t.query(contactForResource, { secret: SECRET, conversationId: "missing" })).toBeNull();
    expect(await t.query(contactForResource, { secret: SECRET, conversationId: "conv1" })).toEqual({
      id: expect.anything(),
      name: "Ada Lovelace",
      email: "ada@example.com",
      phone: "0400000000",
      cardToken: TOKEN,
      resourcesSent: [],
      siteUrl: "https://example.test",
    });
  });

  it("appends the plan to resourcesSent without touching the draft", async () => {
    const t = await seed();
    expect(await t.mutation(markResourceSent, { secret: SECRET, conversationId: "conv1", plan: "video-intake" })).toEqual({ ok: true });
    expect(await t.query(contactForResource, { secret: SECRET, conversationId: "conv1" })).toMatchObject({
      resourcesSent: ["video-intake"],
    });
    expect(await t.query(publicCard, { token: TOKEN })).not.toMatchObject({ planId: "video-intake" });
  });

  it("deduplicates repeated intro and voice marks while preserving distinct resource and SMS identities", async () => {
    const t = await seed();
    for (const [conversationId, plan] of [
      ["conv1", "video-intake"], ["voice1", "video-intake"], ["conv1", "sms:plan"],
      ["voice1", "pdf:video-intake"], ["conv1", "overview:how-we-build"], ["voice1", "card"],
      ["voice1", "sms:plan"],
    ]) {
      expect(await t.mutation(markResourceSent, { secret: SECRET, conversationId, plan })).toEqual({ ok: true });
    }
    expect(await t.query(contactForResource, { secret: SECRET, conversationId: "conv1" })).toMatchObject({
      resourcesSent: ["video-intake", "sms:plan", "pdf:video-intake", "overview:how-we-build", "card"],
    });
    expect(await t.query(contactForResource, { secret: SECRET, conversationId: "voice1" }))
      .toEqual(await t.query(contactForResource, { secret: SECRET, conversationId: "conv1" }));
  });

  it("serializes overlapping marks into a unique ledger without changing the meeting or public draft", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    const before = await t.run(async (ctx) => {
      const meeting = await ctx.db.query("meetings").withIndex("by_card", (q) => q.eq("cardToken", TOKEN)).first();
      if (!meeting) throw new Error("missing fixture");
      await ctx.db.patch(meeting._id, { resourcesSent: ["sms:deck", "card", "sms:deck", "card", "video-intake"] });
      return ctx.db.get(meeting._id);
    });
    if (!before) throw new Error("missing fixture");
    const publicBefore = await t.query(publicCard, { token: TOKEN });
    const marks = await Promise.all(
      ["conv1", "voice1", "conv1", "voice1"].map((conversationId) =>
        t.mutation(markResourceSent, { secret: SECRET, conversationId, plan: "pdf:video-intake" }),
      ),
    );
    expect(marks).toEqual([{ ok: true }, { ok: true }, { ok: true }, { ok: true }]);
    expect(await t.run((ctx) => ctx.db.get(before._id))).toEqual({
      ...before, resourcesSent: ["sms:deck", "card", "video-intake", "pdf:video-intake"],
    });
    expect(await t.query(publicCard, { token: TOKEN })).toEqual(publicBefore);
  });

  it("refuses missing and unauthorized marks without touching any ledger or draft", async () => {
    const t = await seed();
    const before = await t.run((ctx) => ctx.db.query("meetings").collect());
    expect(await t.mutation(markResourceSent, { secret: SECRET, conversationId: "missing", plan: "card" }))
      .toEqual({ ok: false, reason: "missing" });
    await expect(t.mutation(markResourceSent, { secret: "wrong", conversationId: "conv1", plan: "card" }))
      .rejects.toThrow(/unauthorized/);
    expect(await t.run((ctx) => ctx.db.query("meetings").collect())).toEqual(before);
  });

  it("rejects ledger keys outside the resource catalogue", async () => {
    const t = await seed();
    const before = await t.run((ctx) => ctx.db.query("meetings").collect());
    for (const plan of ["not-a-plan", "pdf:not-a-plan", "sms:deck", "x".repeat(10_000), ""]) {
      expect(await t.mutation(markResourceSent, { secret: SECRET, conversationId: "conv1", plan }))
        .toEqual({ ok: false, reason: "resource" });
    }
    expect(await t.run((ctx) => ctx.db.query("meetings").collect())).toEqual(before);
  });

  it("admits the invite text key so it counts against the per-call SMS budget", async () => {
    const t = await seed();
    expect(await t.mutation(markResourceSent, { secret: SECRET, conversationId: "conv1", plan: "sms:invite" })).toEqual({
      ok: true,
    });
    const contact = await t.query(contactForResource, { secret: SECRET, conversationId: "conv1" });
    expect(contact).toMatchObject({ resourcesSent: ["sms:invite"] });
    // The budget checks count every sms: entry, so the recorded invite
    // occupies one of the SMS_MAX_PER_CALL slots.
    const smsSent = (contact!.resourcesSent as string[]).filter((entry) => entry.startsWith("sms:"));
    expect(smsSent).toEqual(["sms:invite"]);
  });

  it("never grows a legacy-filled ledger past its bound", async () => {
    const t = await seed();
    const legacy = Array.from({ length: 23 }, (_, i) => `sms:legacy-${i}`);
    await t.run(async (ctx) => {
      const meeting = await ctx.db.query("meetings").withIndex("by_card", (q) => q.eq("cardToken", TOKEN)).first();
      if (!meeting) throw new Error("missing fixture");
      await ctx.db.patch(meeting._id, { resourcesSent: [...legacy, "card"] });
    });
    expect(await t.mutation(markResourceSent, { secret: SECRET, conversationId: "conv1", plan: "video-intake" }))
      .toEqual({ ok: false, reason: "full" });
    expect(await t.mutation(markResourceSent, { secret: SECRET, conversationId: "conv1", plan: "card" })).toEqual({ ok: true });
    expect(await t.query(contactForResource, { secret: SECRET, conversationId: "conv1" })).toMatchObject({
      resourcesSent: [...legacy, "card"],
    });
  });

  it("stores the follow-up preference and leaves other draft keys intact", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    expect(
      await t.mutation(notePreference, {
        secret: SECRET,
        conversationId: "conv1",
        channel: "email",
        windows: "Tuesday afternoon",
      }),
    ).toEqual({ ok: true });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({
      goal: "Ship the intake",
      preferredContact: "email",
      preferredTimes: "Tuesday afternoon",
    });
  });

  it("stores the screen observation verbatim and exposes the new public keys", async () => {
    const t = await seed();
    expect(await t.mutation(observeScreen, { secret: SECRET, conversationId: "conv1", text: "dashboard: revenue chart" })).toEqual({
      ok: true,
    });
    await t.mutation(notePreference, { secret: SECRET, conversationId: "conv1", channel: "phone", windows: "Thursday" });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({
      observedOnScreen: "dashboard: revenue chart",
      preferredContact: "phone",
      preferredTimes: "Thursday",
    });
  });

  it("stores the confirmation line and exposes it on the public card", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    expect(await t.mutation(confirmCard, { secret: SECRET, conversationId: "conv1", text: "Yes, the draft stack looks right" })).toEqual({
      ok: true,
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({
      goal: "Ship the intake",
      confirmed: "Yes, the draft stack looks right",
    });
  });

  it("refuses banned preference windows and leaves prior draft content intact", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    for (const windows of ["$50 fixed price", "2026-11-01", "two engineers", "per week"]) {
      expect(await t.mutation(notePreference, { secret: SECRET, conversationId: "conv1", channel: "email", windows })).toEqual({
        ok: false,
        reason: "blocked",
      });
    }
    expect(await t.mutation(notePreference, { secret: SECRET, conversationId: "conv1", channel: "email", windows: "" })).toEqual({
      ok: false,
      reason: "empty",
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({ goal: "Ship the intake" });
    expect(await t.query(publicCard, { token: TOKEN })).not.toMatchObject({ preferredTimes: expect.anything() });
    expect(await t.mutation(notePreference, { secret: SECRET, conversationId: "missing", channel: "email", windows: "Tuesday afternoon" })).toEqual({
      ok: false,
      reason: "missing",
    });
  });

  it("refuses banned screen observations and leaves prior draft content intact", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    for (const text of ["$50 fixed price", "2026-11-01", "two engineers", "per week"]) {
      expect(await t.mutation(observeScreen, { secret: SECRET, conversationId: "conv1", text })).toEqual({
        ok: false,
        reason: "blocked",
      });
    }
    expect(await t.mutation(observeScreen, { secret: SECRET, conversationId: "conv1", text: "" })).toEqual({
      ok: false,
      reason: "empty",
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({ goal: "Ship the intake" });
    expect(await t.query(publicCard, { token: TOKEN })).not.toMatchObject({ observedOnScreen: expect.anything() });
    expect(await t.mutation(observeScreen, { secret: SECRET, conversationId: "missing", text: "dashboard: revenue chart" })).toEqual({
      ok: false,
      reason: "missing",
    });
  });

  it("refuses banned confirmation text and leaves prior draft content intact", async () => {
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    for (const text of ["$50 fixed price", "2026-11-01", "two engineers", "per week"]) {
      expect(await t.mutation(confirmCard, { secret: SECRET, conversationId: "conv1", text })).toEqual({
        ok: false,
        reason: "blocked",
      });
    }
    expect(await t.mutation(confirmCard, { secret: SECRET, conversationId: "conv1", text: "" })).toEqual({
      ok: false,
      reason: "empty",
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({ goal: "Ship the intake" });
    expect(await t.query(publicCard, { token: TOKEN })).not.toMatchObject({ confirmed: expect.anything() });
    expect(await t.mutation(confirmCard, { secret: SECRET, conversationId: "missing", text: "Yes, the draft stack looks right" })).toEqual({
      ok: false,
      reason: "missing",
    });
  });

  it("resolves the same visitor tag through either conversation id", async () => {
    const t = await seed();
    const expected = await participantTag("ada@example.com");
    const first = await t.query(visitorTag, { secret: SECRET, conversationId: "conv1" });
    const second = await t.query(visitorTag, { secret: SECRET, conversationId: "voice1" });
    expect(first).toMatchObject({ tag: expected });
    expect(second).toMatchObject({ tag: expected });
    expect(typeof first?.id).toBe("string");
    expect(second?.id).toBe(first?.id);
  });

  it("returns null when memory is off", async () => {
    const t = await seed();
    vi.stubEnv("TAVUS_MEMORY", "off");
    expect(await t.query(visitorTag, { secret: SECRET, conversationId: "conv1" })).toBeNull();
  });

  it("returns null for an unknown conversation and rejects a wrong secret", async () => {
    const t = await seed();
    expect(await t.query(visitorTag, { secret: SECRET, conversationId: "unknown" })).toBeNull();
    await expect(t.query(visitorTag, { secret: "wrong", conversationId: "conv1" })).rejects.toThrow(/unauthorized/);
  });

  it("keeps each visitor's recall tag apart and the same visitor's tag stable across meetings", async () => {
    const t = await seed();
    for (const [email, conversationId] of [
      ["grace@example.com", "conv-grace"],
      [" ADA@Example.com ", "conv-ada-later"],
    ] as const) {
      await t.run((ctx) =>
        ctx.db.insert("meetings", {
          name: "Visitor",
          email,
          topic: "Ship a Product",
          mode: "scheduled",
          startsAt: Date.now(),
          endsAt: Date.now() + 30 * 60_000,
          timezone: "Australia/Sydney",
          siteUrl: "https://example.test",
          status: "completed",
          emailVerifiedAt: Date.now(),
          tavusConversationId: conversationId,
          attempts: 0,
          lastError: "",
          createdAt: Date.now(),
        }),
      );
    }
    const ada = await t.query(visitorTag, { secret: SECRET, conversationId: "conv1" });
    const grace = await t.query(visitorTag, { secret: SECRET, conversationId: "conv-grace" });
    const adaLater = await t.query(visitorTag, { secret: SECRET, conversationId: "conv-ada-later" });
    expect(ada?.tag).toMatch(/^swc-[0-9a-f]{24}$/);
    expect(grace?.tag).not.toBe(ada?.tag);
    expect(adaLater?.tag).toBe(ada?.tag);
    expect(JSON.stringify([ada, grace, adaLater])).not.toContain("@");
  });

  it("returns null for an unverified meeting on either conversation id", async () => {
    const t = await seed();
    await t.run((ctx) =>
      ctx.db.insert("meetings", {
        name: "Unverified Visitor",
        email: "unverified@example.com",
        topic: "Ship a Product",
        mode: "scheduled",
        startsAt: Date.now(),
        endsAt: Date.now() + 30 * 60_000,
        timezone: "Australia/Sydney",
        siteUrl: "https://example.test",
        status: "live",
        tavusConversationId: "conv-unverified",
        voiceConversationId: "voice-unverified",
        attempts: 0,
        lastError: "",
        createdAt: Date.now(),
      }),
    );
    expect(await t.query(visitorTag, { secret: SECRET, conversationId: "conv-unverified" })).toBeNull();
    expect(await t.query(visitorTag, { secret: SECRET, conversationId: "voice-unverified" })).toBeNull();
    const expected = await participantTag("ada@example.com");
    expect(await t.query(visitorTag, { secret: SECRET, conversationId: "conv1" })).toMatchObject({ tag: expected });
    expect(await t.query(visitorTag, { secret: SECRET, conversationId: "voice1" })).toMatchObject({ tag: expected });
  });

  it("keeps emailKey and emailVerifiedAt out of the public card", async () => {
    const t = await seed();
    expect(await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" })).toMatchObject({
      ok: true,
    });
    await t.run(async (ctx) => {
      const meeting = await ctx.db
        .query("meetings")
        .withIndex("by_card", (q) => q.eq("cardToken", TOKEN))
        .first();
      if (!meeting) throw new Error("missing");
      await ctx.db.patch(meeting._id, { emailKey: "b".repeat(32) });
    });
    const card = await t.query(publicCard, { token: TOKEN });
    expect(card).toMatchObject({ goal: "Ship the intake" });
    const serialised = JSON.stringify(card);
    expect(serialised).not.toContain("b".repeat(32));
    expect(serialised).not.toContain("emailKey");
    expect(serialised).not.toContain("emailVerifiedAt");
  });

  it("refuses banned split text in any part and leaves the card without a split", async () => {
    const noteSplit = makeFunctionReference<"mutation", Record<string, unknown>, { ok: boolean; reason?: string }>("draft:noteSplit");
    const t = await seed();
    await t.mutation(captureBeat, { secret: SECRET, conversationId: "conv1", beat: "goal", text: "Ship the intake" });
    const clean = { secret: SECRET, conversationId: "conv1", askNext: "Sam", positionA: "Ship the form", positionB: "Wait for Ove" };
    for (const banned of ["$50 fixed price", "2026-11-01", "two engineers", "per week"]) {
      for (const part of ["askNext", "positionA", "positionB"]) {
        expect(await t.mutation(noteSplit, { ...clean, [part]: banned })).toEqual({ ok: false, reason: "blocked" });
      }
    }
    expect(await t.mutation(noteSplit, { ...clean, positionB: "   " })).toEqual({ ok: false, reason: "empty" });
    const card = await t.query(publicCard, { token: TOKEN });
    expect(card).toMatchObject({ goal: "Ship the intake" });
    expect(card).not.toHaveProperty("askNext");
    expect(card).not.toHaveProperty("splitA");
    expect(card).not.toHaveProperty("splitB");
    expect(await t.mutation(noteSplit, clean)).toEqual({ ok: true });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({ askNext: "Sam", splitA: "Ship the form", splitB: "Wait for Ove" });
  });

  it("has no checklist mutation and no stored checklist field", async () => {
    const noteChecklist = makeFunctionReference<"mutation", Record<string, unknown>, unknown>("draft:noteChecklist");
    const t = await seed();
    await expect(t.mutation(noteChecklist, { secret: SECRET, conversationId: "conv1", text: "3 of 8 answered" })).rejects.toThrow(/noteChecklist/);
    // A draft written with the removed field fails schema validation (a
    // non-literal object, so the compiler allows the extra key through).
    const stale = { goal: "Ship the intake", checklistProgress: "3 of 8 answered" };
    await expect(
      t.run(async (ctx) => {
        const meeting = await ctx.db.query("meetings").withIndex("by_card", (q) => q.eq("cardToken", TOKEN)).first();
        if (!meeting) throw new Error("missing");
        await ctx.db.patch(meeting._id, { draft: stale });
      }),
    ).rejects.toThrow(/checklistProgress/);
    expect(await t.query(publicCard, { token: TOKEN })).not.toHaveProperty("checklistProgress");
  });

  it("refuses an unknown preference channel and stores nothing", async () => {
    const t = await seed();
    expect(
      await t.mutation(notePreference, { secret: SECRET, conversationId: "conv1", channel: "$50 fixed price", windows: "Tuesday afternoon" }),
    ).toEqual({ ok: false, reason: "channel" });
    const card = await t.query(publicCard, { token: TOKEN });
    expect(card).not.toHaveProperty("preferredContact");
    expect(card).not.toHaveProperty("preferredTimes");
    expect(await t.mutation(notePreference, { secret: SECRET, conversationId: "conv1", channel: "video", windows: "Tuesday afternoon" })).toEqual({
      ok: true,
    });
    expect(await t.query(publicCard, { token: TOKEN })).toMatchObject({ preferredContact: "video", preferredTimes: "Tuesday afternoon" });
  });
});
