/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeFunctionReference } from "convex/server";
import schema from "./schema";
import { hindsightConfig, recallNotes } from "./lib/hindsight";
import { participantTag } from "./lib/tavus";

const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./memory.ts", "./meetings.ts", "./lib/*.ts"]),
};

const SECRET = "memory-test-secret";

type TavusOut = {
  duplicate: boolean;
  recap: boolean;
  channel: string;
  meeting: Record<string, unknown>;
} | null;

const tavusEvent = makeFunctionReference<"mutation", Record<string, unknown>, TavusOut>("meetings:tavusEvent");
const remember = makeFunctionReference<"action", Record<string, unknown>, null>("memory:remember");
const notes = makeFunctionReference<
  "query",
  Record<string, unknown>,
  { tag: string; items: { bank: string; content: string }[] } | null
>("memory:notes");

type Call = { url: string; init?: RequestInit };
type Stored = { bank: string; documentId: string; content: string; tags: string[] };

let calls: Call[];
let stored: Stored[];
let recalls: { url: string; body: Record<string, unknown> }[];
// Failure injection for retain/recall URLs: a status fails closed, an error
// name is thrown from the stub.
let failNext: { status: number } | { error: string } | null;
// Per-bank failure injection: fails one bank's retain `times` times, then
// lets it succeed (mixed per-bank outcomes for the retry scope test).
let failForBank: { bank: string; status: number; times: number } | null;
const HINDSIGHT_URL = "https://hindsight.example.test";

const hindsightCalls = () => calls.filter((c) => c.url.includes("/v1/default/banks/"));
const retainCalls = () => calls.filter((c) => c.url.includes("/v1/default/banks/") && c.url.endsWith("/memories"));

function installFetch() {
  calls = [];
  stored = [];
  recalls = [];
  failNext = null;
  failForBank = null;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      const u = String(url);
      if (u.includes("/v1/default/banks/")) {
        if (failForBank && failForBank.times > 0 && u.includes(`/banks/${failForBank.bank}/`)) {
          failForBank.times -= 1;
          return new Response("stubbed failure", { status: failForBank.status });
        }
        if (failNext && "error" in failNext) {
          const err = new Error("stubbed transport failure");
          err.name = failNext.error;
          throw err;
        }
        if (failNext && "status" in failNext) return new Response("stubbed failure", { status: failNext.status });
        if (u.includes("/memories/recall")) {
          const bank = u.split("/banks/")[1].split("/")[0];
          const body = JSON.parse(String(init?.body)) as { tags?: string[] };
          recalls.push({ url: u, body });
          const tags = body.tags ?? [];
          const results = stored
            .filter((s) => s.bank === bank && s.tags.length > 0 && s.tags.some((t) => tags.includes(t)))
            .map((s) => ({ text: s.content, tags: s.tags }));
          return Response.json({ results });
        }
        const bank = u.split("/banks/")[1].split("/")[0];
        const body = JSON.parse(String(init?.body)) as {
          items?: { content: string; document_id: string; tags: string[] }[];
        };
        for (const item of body.items ?? []) {
          stored.push({ bank, documentId: item.document_id, content: item.content, tags: item.tags });
        }
        return Response.json({});
      }
      return new Response("unexpected", { status: 500 });
    }),
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("SITE_SERVER_SECRET", SECRET);
  vi.stubEnv("HINDSIGHT_API_URL", HINDSIGHT_URL);
  vi.stubEnv("HINDSIGHT_API_KEY", "hindsight-key");
  vi.stubEnv("TAVUS_MEMORY", "");
  installFetch();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const FULL_DRAFT = {
  goal: "Shape the draft card during the call",
  constraints: "One shared surface for notes",
  openQuestion: "Which slice lands first",
  confirmed: "The draft stays editable",
  candidateArchitecture: "A Convex backend with a Next.js surface",
  firstSlice: "A booking flow that writes to Convex",
  splitA: "SPLIT-A marker text never retained",
  observedOnScreen: "ONSCREEN marker text never retained",
};

async function seedMeeting(over: Record<string, unknown> = {}) {
  const t = convexTest(schema, modules);
  const id = await t.run((ctx) =>
    ctx.db.insert("meetings", {
      name: "Ada Lovelace",
      email: "ada@example.com",
      topic: "Ship a Product",
      mode: "scheduled",
      startsAt: Date.now(),
      endsAt: Date.now() + 30 * 60_000,
      timezone: "Australia/Sydney",
      siteUrl: "https://example.test",
      status: "live",
      emailVerifiedAt: Date.now(),
      tavusConversationId: "conv1",
      draft: FULL_DRAFT,
      attempts: 0,
      lastError: "",
      createdAt: Date.now(),
      ...over,
    }),
  );
  return { t, id };
}

const ready = { secret: SECRET, conversationId: "conv1", event: "application.transcription_ready" };

describe("memory writer", () => {
  it("retains one POST per surviving bank with tag, document id and unset timestamp", async () => {
    const { t, id } = await seedMeeting();
    const first = await t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Hello" }] });
    expect(first).toMatchObject({ duplicate: false, recap: false, channel: "meet" });

    await t.finishAllScheduledFunctions(vi.runAllTimers);

    const posts = retainCalls();
    expect(posts).toHaveLength(2);
    expect(posts.map((p) => p.url.split("/banks/")[1].split("/")[0]).sort()).toEqual([
      "swc-customer-communication",
      "swc-solutions-architect",
    ]);
    const tag = await participantTag("ada@example.com");
    for (const post of posts) {
      expect(post.init?.headers).toMatchObject({ Authorization: "Bearer hindsight-key" });
      const body = JSON.parse(String(post.init?.body)) as {
        items: { content: string; tags: string[]; document_id: string; timestamp: string }[];
      };
      expect(body.items).toHaveLength(1);
      expect(body.items[0].tags).toEqual([tag]);
      expect(body.items[0].document_id).toBe(`call-${String(id)}`);
      expect(body.items[0].timestamp).toBe("unset");
      const serialised = JSON.stringify(body);
      expect(serialised).not.toContain("@");
      expect(serialised).not.toContain("Lovelace");
      expect(serialised).not.toContain("SPLIT-A");
      expect(serialised).not.toContain("ONSCREEN");
    }
  });

  it("computes the visitor tag inside notes and stays dormant when memory is off", async () => {
    const { t, id } = await seedMeeting();
    const found = await t.query(notes, { id });
    expect(found?.tag).toBe(await participantTag("ada@example.com"));
    expect(found?.items).toHaveLength(2);

    vi.stubEnv("TAVUS_MEMORY", "off");
    expect(await t.query(notes, { id })).toBeNull();
  });

  it("logs a 503 with one retry and a 401 with none", async () => {
    const { t, id } = await seedMeeting({ draft: { goal: "Shape the draft card during the call" } });
    failNext = { status: 503 };
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Hello" }] });
      await t.finishAllScheduledFunctions(vi.runAllTimers);
      // Initial write plus the single transient retry, then silence.
      expect(retainCalls()).toHaveLength(2);
      expect(logged).toHaveBeenCalledWith("hindsight retain failed", { id, reason: "status_503" });
      expect(logged).toHaveBeenCalledTimes(2);
      const serialised = JSON.stringify(logged.mock.calls);
      expect(serialised).not.toMatch(/ada@example\.com/);
      expect(serialised).not.toContain("swc-customer-communication");
      expect(serialised).not.toContain(HINDSIGHT_URL);
      expect(serialised).not.toContain("Shape the draft card");
    } finally {
      logged.mockRestore();
    }

    installFetch();
    failNext = { status: 401 };
    const denied = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const again = convexTest(schema, modules);
      const other = await again.run((ctx) =>
        ctx.db.insert("meetings", {
          name: "Grace Hopper",
          email: "grace@example.com",
          topic: "Ship a Product",
          mode: "scheduled",
          startsAt: Date.now(),
          endsAt: Date.now() + 30 * 60_000,
          timezone: "Australia/Sydney",
          siteUrl: "https://example.test",
          status: "live",
          emailVerifiedAt: Date.now(),
          tavusConversationId: "conv2",
          draft: { goal: "Shape the draft card during the call" },
          attempts: 0,
          lastError: "",
          createdAt: Date.now(),
        }),
      );
      await again.mutation(tavusEvent, {
        secret: SECRET,
        conversationId: "conv2",
        event: "application.transcription_ready",
        transcript: [{ role: "user", content: "Hello" }],
      });
      await again.finishAllScheduledFunctions(vi.runAllTimers);
      expect(retainCalls()).toHaveLength(1);
      expect(denied).toHaveBeenCalledWith("hindsight retain failed", { id: other, reason: "status_401" });
      expect(denied).toHaveBeenCalledTimes(1);
    } finally {
      denied.mockRestore();
    }
  });

  it("retries only the bank that failed transiently, never re-posting a retained bank", async () => {
    const { t } = await seedMeeting();
    failForBank = { bank: "swc-solutions-architect", status: 503, times: 1 };
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Hello" }] });
      await t.finishAllScheduledFunctions(vi.runAllTimers);
      const posts = retainCalls();
      // Two banks on attempt 0, then a single retry POST for the one
      // transiently-failed bank only (the retained bank is not re-POSTed).
      expect(posts).toHaveLength(3);
      expect(posts.map((p) => p.url.split("/banks/")[1].split("/")[0]).sort()).toEqual([
        "swc-customer-communication",
        "swc-solutions-architect",
        "swc-solutions-architect",
      ]);
      expect(logged).toHaveBeenCalledTimes(1);
      expect(logged).toHaveBeenCalledWith("hindsight retain failed", expect.objectContaining({ reason: "status_503" }));
      expect(stored.map((s) => s.bank).sort()).toEqual(["swc-customer-communication", "swc-solutions-architect"]);
    } finally {
      logged.mockRestore();
    }
  });

  it("maps a timeout to the timeout reason with a retry", async () => {
    const { t } = await seedMeeting({ draft: { goal: "Shape the draft card during the call" } });
    failNext = { error: "TimeoutError" };
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Hello" }] });
      await t.finishAllScheduledFunctions(vi.runAllTimers);
      expect(retainCalls()).toHaveLength(2);
      expect(logged).toHaveBeenCalledWith("hindsight retain failed", expect.objectContaining({ reason: "timeout" }));
    } finally {
      logged.mockRestore();
    }
  });

  it("fetches and logs nothing when memory is off or env is blank", async () => {
    const off = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const first = await seedMeeting();
      vi.stubEnv("TAVUS_MEMORY", "off");
      await first.t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Hello" }] });
      await first.t.finishAllScheduledFunctions(vi.runAllTimers);
      expect(hindsightCalls()).toHaveLength(0);
      expect(off).not.toHaveBeenCalled();
    } finally {
      off.mockRestore();
    }

    installFetch();
    vi.stubEnv("TAVUS_MEMORY", "");
    vi.stubEnv("HINDSIGHT_API_URL", "");
    const noUrl = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const second = await seedMeeting();
      await second.t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Hello" }] });
      await second.t.finishAllScheduledFunctions(vi.runAllTimers);
      expect(hindsightCalls()).toHaveLength(0);
      expect(noUrl).not.toHaveBeenCalled();
    } finally {
      noUrl.mockRestore();
    }
    installFetch();
    vi.stubEnv("HINDSIGHT_API_URL", HINDSIGHT_URL);
    vi.stubEnv("HINDSIGHT_API_KEY", "   ");
    const noKey = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const third = await seedMeeting();
      await third.t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Hello" }] });
      await third.t.finishAllScheduledFunctions(vi.runAllTimers);
      expect(hindsightCalls()).toHaveLength(0);
      expect(noKey).not.toHaveBeenCalled();
    } finally {
      noKey.mockRestore();
    }
  });

  it("schedules nothing for a duplicate event or the voice branch", async () => {
    const { t } = await seedMeeting();
    await t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Hello" }] });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(retainCalls()).toHaveLength(2);

    await t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Different" }] });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(retainCalls()).toHaveLength(2);

    installFetch();
    const voice = await seedMeeting({
      tavusConversationId: "conv1",
      voiceConversationId: "voice1",
      voiceUrl: "https://tavus.daily.co/voice1",
    });
    await voice.t.mutation(tavusEvent, {
      secret: SECRET,
      conversationId: "voice1",
      event: "application.transcription_ready",
      transcript: [{ role: "user", content: "Voice words" }],
    });
    await voice.t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(hindsightCalls()).toHaveLength(0);
  });

  it("never blocks the recap path and the action always resolves null", async () => {
    const { t, id } = await seedMeeting();
    failNext = { status: 503 };
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const first = await t.mutation(tavusEvent, { ...ready, transcript: [{ role: "user", content: "Hello" }] });
      expect(first).toMatchObject({ duplicate: false, recap: false, channel: "meet" });
      // The mutation returns its recap decision before any Hindsight fetch.
      expect(hindsightCalls()).toHaveLength(0);

      await t.finishAllScheduledFunctions(vi.runAllTimers);
      const meeting = await t.run((ctx) => ctx.db.get(id));
      expect(meeting?.recap).toBeUndefined();
      expect(meeting?.recapError).toBeUndefined();
      expect(await t.action(remember, { id })).toBeNull();
    } finally {
      logged.mockRestore();
    }
  });

  it("isolates visitors by tag on a fake-Hindsight round trip", async () => {
    const ada = await seedMeeting({ draft: { goal: "Ada wants the intake shaped" } });
    const adaTag = await participantTag("ada@example.com");
    const grace = await seedMeeting({
      email: "grace@example.com",
      tavusConversationId: "conv2",
      draft: { goal: "Grace wants the dashboard rebuilt" },
    });
    const graceTag = await participantTag("grace@example.com");

    await ada.t.action(remember, { id: ada.id });
    await grace.t.action(remember, { id: grace.id });
    expect(retainCalls()).toHaveLength(2);

    const config = hindsightConfig();
    expect(config).not.toBeNull();
    const adaOnly = await recallNotes(config!, "swc-customer-communication", "What did we discuss", adaTag);
    if (!adaOnly.ok) throw new Error("expected Ada recall to succeed");
    expect(adaOnly.text).toContain("Ada wants the intake shaped");
    expect(adaOnly.text).not.toContain("Grace wants the dashboard rebuilt");

    const graceOnly = await recallNotes(config!, "swc-customer-communication", "What did we discuss", graceTag);
    if (!graceOnly.ok) throw new Error("expected Grace recall to succeed");
    expect(graceOnly.text).toContain("Grace wants the dashboard rebuilt");
    expect(graceOnly.text).not.toContain("Ada wants the intake shaped");

    const stranger = await recallNotes(config!, "swc-customer-communication", "What did we discuss", "swc-000000000000000000000000");
    expect(stranger).toEqual({ ok: true, text: null });

    expect(recalls).not.toHaveLength(0);
    for (const recall of recalls) {
      expect(recall.body).toMatchObject({ tags_match: "any_strict" });
    }
  });

  it("retains nothing for an unverified meeting and logs nothing new", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const { t, id } = await seedMeeting({ emailVerifiedAt: undefined, tavusConversationId: "conv-unverified" });
      expect(await t.query(notes, { id })).toBeNull();
      await t.mutation(tavusEvent, {
        secret: SECRET,
        conversationId: "conv-unverified",
        event: "application.transcription_ready",
        transcript: [{ role: "user", content: "Hello" }],
      });
      await t.finishAllScheduledFunctions(vi.runAllTimers);
      expect(hindsightCalls()).toHaveLength(0);
      expect(logged).not.toHaveBeenCalled();
    } finally {
      logged.mockRestore();
    }
  });

  it("retains nothing for an impersonator call while the verified meeting recalls its notes", async () => {
    const ada = await seedMeeting({ draft: { goal: "Ada wants the intake shaped" } });
    const impostor = await seedMeeting({
      email: "ada@example.com",
      tavusConversationId: "conv-impostor",
      emailVerifiedAt: undefined,
      draft: { goal: "Impostor plants a false note" },
    });
    expect(await impostor.t.query(notes, { id: impostor.id })).toBeNull();
    await impostor.t.action(remember, { id: impostor.id });
    await ada.t.action(remember, { id: ada.id });
    expect(retainCalls()).toHaveLength(1);
    const config = hindsightConfig();
    expect(config).not.toBeNull();
    const adaTag = await participantTag("ada@example.com");
    const recalled = await recallNotes(config!, "swc-customer-communication", "What did we discuss", adaTag);
    if (!recalled.ok) throw new Error("expected Ada recall to succeed");
    expect(recalled.text).toContain("Ada wants the intake shaped");
    expect(recalled.text).not.toContain("Impostor plants");
  });
});
