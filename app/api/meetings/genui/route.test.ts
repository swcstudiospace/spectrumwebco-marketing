import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({
  convexCall: vi.fn(),
  ConvexUnavailable: class ConvexUnavailable extends Error {},
}));
vi.mock("@/lib/call-scene-ai", () => ({
  refineCallScene: vi.fn(async (scene: unknown) => scene),
}));

import { convexCall } from "@/lib/convex/server";
import { refineCallScene } from "@/lib/call-scene-ai";
import { buildCallScene, type CallScene } from "@/lib/call-scene";
import {
  clearGenuiSceneCache,
  GENUI_MIN_INTERVAL_MS,
  GENUI_SCENE_CACHE_MAX,
  GENUI_SCENE_TTL_MS,
  genuiSceneCacheSizesForTest,
  POST,
} from "./route";

const call = vi.mocked(convexCall);
const refine = vi.mocked(refineCallScene);
const TOKEN = "a".repeat(32);
const OTHER = "b".repeat(32);

// The per-IP limiter is module-scoped and survives across tests, so each request gets its own client address;
// the limiter tests below pin one address on purpose.
let client = 0;
function address() {
  client += 1;
  return `10.${(client >> 16) & 255}.${(client >> 8) & 255}.${client & 255}`;
}

function request(body: Record<string, unknown>, ip = address()) {
  return new Request("https://www.spectrumweb.co/api/meetings/genui", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

function tokenAt(index: number): string {
  return index.toString(16).padStart(32, "0");
}

// A safe model scene with a recognisable ordering: the catalogue slides
// reversed and marked as model output, so a replay is distinguishable from
// a freshly built deterministic scene.
function modelSceneFor(planId: string): CallScene {
  const deck = buildCallScene({ planId });
  return { ...deck, source: "model", slides: [...deck.slides].reverse() };
}

beforeEach(() => {
  vi.useRealTimers();
  call.mockReset();
  refine.mockReset();
  refine.mockImplementation(async (scene) => scene);
  clearGenuiSceneCache();
  delete process.env.AI_GATEWAY_API_KEY;
  delete process.env.VERCEL;
});

afterEach(() => {
  delete process.env.AI_GATEWAY_API_KEY;
  delete process.env.VERCEL;
  vi.useRealTimers();
});

describe("POST /api/meetings/genui", () => {
  it("rejects a token that is not a meeting card", async () => {
    const res = await POST(request({ token: "nope" }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, reason: "token" });
    expect(call).not.toHaveBeenCalled();
    expect(refine).not.toHaveBeenCalled();
  });

  it("answers 429 after 90 requests a minute from one client, before any Convex read", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    call.mockResolvedValue(null);
    const ip = "203.0.113.90";
    for (let index = 0; index < 90; index += 1) expect((await POST(request({ token: TOKEN }, ip))).status).toBe(200);
    expect(call).toHaveBeenCalledTimes(90);
    const refused = await POST(request({ token: TOKEN }, ip));
    expect(refused.status).toBe(429);
    expect(await refused.json()).toEqual({ ok: false, reason: "rate_limited" });
    expect(call).toHaveBeenCalledTimes(90);
    // Another client is unaffected, and the same client recovers once the window has passed.
    expect((await POST(request({ token: TOKEN }))).status).toBe(200);
    vi.setSystemTime(Date.now() + 60_000);
    expect((await POST(request({ token: TOKEN }, ip))).status).toBe(200);
  });

  it("does not spend the quota on a malformed token", async () => {
    const ip = "203.0.113.91";
    for (let index = 0; index < 100; index += 1) expect((await POST(request({ token: "nope" }, ip))).status).toBe(400);
    call.mockResolvedValue(null);
    expect((await POST(request({ token: TOKEN }, ip))).status).toBe(200);
  });

  it("returns the deterministic catalogue scene for an unknown token", async () => {
    call.mockResolvedValue(null);
    const secret = "visitor-only phrase about the recap inbox";
    const res = await POST(request({ token: TOKEN, lines: [{ who: "visitor", text: secret }] }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.source).toBe("catalogue");
    expect(JSON.stringify(body)).not.toContain(secret);
    expect(refine).not.toHaveBeenCalled();
  });

  it("never reaches the model for a malformed array card", async () => {
    call.mockResolvedValue([]);
    const res = await POST(request({ token: TOKEN }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.source).toBe("catalogue");
    expect(refine).not.toHaveBeenCalled();
  });

  it("returns the catalogue scene when the model call itself rejects", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    refine.mockRejectedValueOnce(new Error("gateway down"));
    const res = await POST(request({ token: TOKEN }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.source).toBe("catalogue");
    expect(body.planId).toBe("video-intake");
    expect(refine).toHaveBeenCalledTimes(1);
    // The failed call cached nothing: the throttled follow-up replays the
    // deterministic scene with no further model call.
    const replay = await POST(request({ token: TOKEN }));
    const replayBody = await replay.json();
    expect(refine).toHaveBeenCalledTimes(1);
    expect(replayBody.source).toBe("catalogue");
  });

  it("builds the deck from the card and does not echo the transcript", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    const secret = "visitor-only phrase about the recap inbox";
    const res = await POST(request({ token: TOKEN, lines: [{ who: "visitor", text: secret }] }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.planId).toBe("video-intake");
    expect(body.slides.map((slide: { kind: string }) => slide.kind)).toContain("architecture");
    expect(body.slides.find((slide: { kind: string }) => slide.kind === "outcome")?.lines).toEqual(["One recap lands"]);
    expect(JSON.stringify(body)).not.toContain(secret);
    expect(JSON.stringify(body)).not.toMatch(/\bprice\b/i);
  });

  it("prefers the staged plan, ignores a bad plan id, and still answers if Convex is down", async () => {
    call.mockRejectedValue(new Error("down"));
    const res = await POST(request({ token: TOKEN, planId: "rag-assistant", chapterSlug: "how-we-build" }));
    const body = await res.json();
    expect(body.planId).toBe("rag-assistant");
    expect(body.whiteboard.some((item: { id: string }) => item.id === "chapter")).toBe(true);
    const ignored = await POST(request({ token: TOKEN, planId: "not-a-plan" }));
    expect((await ignored.json()).planId).toBeNull();
    // Convex threw, so the card stayed null: no model call on either request.
    expect(refine).not.toHaveBeenCalled();
  });

  it("resolves legacy agent-swarm/agent-substrate plan ids like their renamed plans", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    const res = await POST(request({ token: TOKEN, planId: "agent-swarm" }));
    expect(res.status).toBe(200);
    expect((await res.json()).planId).toBe("swarm");
    // A stored card carrying a pre-rename id resolves the same way.
    call.mockResolvedValue({ planId: "agent-substrate", goal: "One recap lands" });
    const stored = await POST(request({ token: TOKEN }));
    expect(stored.status).toBe(200);
    expect((await stored.json()).planId).toBe("substrate");
  });

  it("calls the model exactly once for a real card past the interval", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    const res = await POST(request({ token: TOKEN }));
    expect(res.status).toBe(200);
    expect((await res.json()).planId).toBe("video-intake");
    expect(refine).toHaveBeenCalledTimes(1);
  });

  it("throttles at 4999 ms and refines at exactly 5000 ms", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    await POST(request({ token: TOKEN, planId: "video-intake" }));
    expect(refine).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(GENUI_MIN_INTERVAL_MS - 1);
    await POST(request({ token: TOKEN, planId: "video-intake" }));
    expect(refine).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    await POST(request({ token: TOKEN, planId: "video-intake" }));
    expect(refine).toHaveBeenCalledTimes(2);
  });

  it("replays the cached model scene while throttled instead of calling again", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    const modelScene = modelSceneFor("video-intake");
    refine.mockResolvedValueOnce(modelScene);
    const first = await POST(request({ token: TOKEN }));
    expect(await first.json()).toEqual(modelScene);
    expect(refine).toHaveBeenCalledTimes(1);
    const second = await POST(request({ token: TOKEN }));
    const replay = await second.json();
    expect(refine).toHaveBeenCalledTimes(1);
    expect(replay).toEqual(modelScene);
    expect(replay.source).toBe("model");
  });
  it("calls the model for the new scene on a plan switch inside the throttle", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    refine.mockResolvedValueOnce(modelSceneFor("video-intake"));
    const first = await POST(request({ token: TOKEN, planId: "video-intake" }));
    expect((await first.json()).planId).toBe("video-intake");
    expect(refine).toHaveBeenCalledTimes(1);
    // A different plan is a different scene key: never the previous plan's
    // cached scene, so the model runs again for the new plan.
    refine.mockResolvedValueOnce(modelSceneFor("rag-assistant"));
    const switched = await POST(request({ token: TOKEN, planId: "rag-assistant" }));
    const body = await switched.json();
    expect(refine).toHaveBeenCalledTimes(2);
    expect(body.planId).toBe("rag-assistant");
    expect(body.source).toBe("model");
  });

  it("calls the model for the new scene on a chapter switch inside the throttle", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    refine.mockResolvedValueOnce(modelSceneFor("video-intake"));
    await POST(request({ token: TOKEN, planId: "video-intake", chapterSlug: "how-we-build" }));
    expect(refine).toHaveBeenCalledTimes(1);
    // A different chapter is a different scene key: the model runs again
    // instead of replaying the other chapter's scene.
    refine.mockResolvedValueOnce(modelSceneFor("video-intake"));
    await POST(request({ token: TOKEN, planId: "video-intake", chapterSlug: "video-intake" }));
    expect(refine).toHaveBeenCalledTimes(2);
  });

  it("returns the fresh deterministic scene when the shape is picked inside the throttle", async () => {
    call.mockResolvedValueOnce({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "b" });
    refine.mockResolvedValueOnce(modelSceneFor("video-intake"));
    const first = await POST(request({ token: TOKEN }));
    expect((await first.json()).source).toBe("model");
    expect(refine).toHaveBeenCalledTimes(1);
    // Same plan and chapter, new shape pick: still throttled, so no new
    // model call, but the cached scene was computed from the old shape and
    // must not replay. The deterministic scene shows the new shape.
    const second = await POST(request({ token: TOKEN }));
    const body = await second.json();
    expect(refine).toHaveBeenCalledTimes(1);
    expect(body.source).toBe("catalogue");
    const shapes = body.slides.find((slide: { kind: string }) => slide.kind === "shapes");
    expect(shapes?.shapes.map((shape: { chosen: boolean }) => shape.chosen)).toEqual([false, true]);
  });

  it("returns the fresh deterministic scene when a beat lands inside the throttle", async () => {
    call.mockResolvedValueOnce({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    call.mockResolvedValue({ planId: "video-intake", goal: "Two recaps land", shapeChoice: "a" });
    refine.mockResolvedValueOnce(modelSceneFor("video-intake"));
    await POST(request({ token: TOKEN }));
    expect(refine).toHaveBeenCalledTimes(1);
    // Same plan, chapter and shape, new goal beat: throttled with no new
    // model call, and the cached scene carries the old goal, so the
    // deterministic scene with the new goal answers instead.
    const second = await POST(request({ token: TOKEN }));
    const body = await second.json();
    expect(refine).toHaveBeenCalledTimes(1);
    expect(body.source).toBe("catalogue");
    const outcome = body.slides.find((slide: { kind: string }) => slide.kind === "outcome");
    expect(outcome?.lines).toEqual(["Two recaps land"]);
  });

  it("calls the model for a new plan while the previous plan's call is still in flight", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    // The model echoes the scene it was given, so every plan id in a reply
    // comes from the route's own scene, never from the mock.
    refine.mockImplementation(async (scene) => ({ ...scene, source: "model" }));
    const held = Promise.withResolvers<void>();
    refine.mockImplementationOnce(async (scene) => {
      await held.promise;
      return { ...scene, source: "model" };
    });
    const first = POST(request({ token: TOKEN, planId: "video-intake" }));
    await vi.waitFor(() => expect(refine).toHaveBeenCalledTimes(1));
    const switched = await (await POST(request({ token: TOKEN, planId: "rag-assistant" }))).json();
    expect(refine).toHaveBeenCalledTimes(2);
    expect(switched).toMatchObject({ planId: "rag-assistant", source: "model" });
    held.resolve();
    expect(await (await first).json()).toMatchObject({ planId: "video-intake", source: "model" });
  });

  it("replays each plan's own scene when the visitor switches back inside the throttle", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    refine.mockImplementation(async (scene) => ({ ...scene, source: "model", slides: [...scene.slides].reverse() }));
    const intake = await (await POST(request({ token: TOKEN, planId: "video-intake" }))).json();
    const rag = await (await POST(request({ token: TOKEN, planId: "rag-assistant" }))).json();
    const back = await (await POST(request({ token: TOKEN, planId: "video-intake" }))).json();
    const again = await (await POST(request({ token: TOKEN, planId: "rag-assistant" }))).json();
    expect(refine).toHaveBeenCalledTimes(2);
    expect(back).toEqual(intake);
    expect(again).toEqual(rag);
    expect(back.planId).toBe("video-intake");
    expect(again.planId).toBe("rag-assistant");
  });

  it("treats a plan stored on the card mid-call as a new scene inside the throttle", async () => {
    refine.mockImplementation(async (scene) => ({ ...scene, source: "model" }));
    call.mockResolvedValueOnce({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    expect(await (await POST(request({ token: TOKEN }))).json()).toMatchObject({ planId: "video-intake", source: "model" });
    // Ming's setPlan moves the card to another plan; the room asks again
    // with no staged plan of its own.
    call.mockResolvedValueOnce({ planId: "rag-assistant", goal: "One recap lands" });
    const moved = await (await POST(request({ token: TOKEN }))).json();
    expect(refine).toHaveBeenCalledTimes(2);
    expect(moved).toMatchObject({ planId: "rag-assistant", source: "model" });
  });

  it("returns the deterministic scene when throttled with no cached scene", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    await POST(request({ token: TOKEN }));
    expect(refine).toHaveBeenCalledTimes(1);
    const res = await POST(request({ token: TOKEN }));
    const body = await res.json();
    expect(refine).toHaveBeenCalledTimes(1);
    expect(body.source).toBe("catalogue");
    expect(body.planId).toBe("video-intake");
  });

  it("calls the model again after the cache TTL expires and replaces the entry", async () => {
    vi.useFakeTimers();
    const start = Date.now();
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    const firstScene = modelSceneFor("video-intake");
    refine.mockResolvedValueOnce(firstScene);
    const first = await POST(request({ token: TOKEN }));
    expect(await first.json()).toEqual(firstScene);
    expect(refine).toHaveBeenCalledTimes(1);
    // Past the TTL the interval has passed too, so the next request passes
    // the gate, calls the model again, and replaces the cache entry.
    vi.setSystemTime(start + GENUI_SCENE_TTL_MS + 1000);
    expect(Date.now() - start).toBeGreaterThan(GENUI_MIN_INTERVAL_MS);
    const secondScene = { ...firstScene, slides: [...firstScene.slides].reverse() };
    refine.mockResolvedValueOnce(secondScene);
    const second = await POST(request({ token: TOKEN }));
    expect(refine).toHaveBeenCalledTimes(2);
    expect(await second.json()).toEqual(secondScene);
    // The replaced entry is what a throttled request replays afterwards.
    const third = await POST(request({ token: TOKEN }));
    expect(refine).toHaveBeenCalledTimes(2);
    expect(await third.json()).toEqual(secondScene);
  });

  it("never caches or replays an unsafe model scene", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    refine.mockResolvedValue({
      source: "model",
      planId: null,
      slides: [{ kind: "brand", title: "Spectrum Web Co", lines: ["The price is $500"] }],
      whiteboard: [],
    });
    const first = await POST(request({ token: TOKEN }));
    const firstBody = await first.json();
    expect(refine).toHaveBeenCalledTimes(1);
    expect(firstBody.source).toBe("catalogue");
    expect(JSON.stringify(firstBody)).not.toContain("$500");
    const second = await POST(request({ token: TOKEN }));
    const secondBody = await second.json();
    expect(refine).toHaveBeenCalledTimes(1);
    expect(secondBody.source).toBe("catalogue");
    expect(JSON.stringify(secondBody)).not.toContain("$500");
  });

  it("isolates the cache per token", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    const modelScene = modelSceneFor("video-intake");
    refine.mockResolvedValueOnce(modelScene);
    const cached = await POST(request({ token: TOKEN }));
    expect(await cached.json()).toEqual(modelScene);
    // The other token builds its deterministic scene and records its own
    // last-call timestamp without touching the first token's entry.
    const miss = await POST(request({ token: OTHER }));
    expect((await miss.json()).source).toBe("catalogue");
    // Throttled with no cache of its own, it replays nothing: never the
    // first token's scene.
    const replay = await POST(request({ token: OTHER }));
    const replayBody = await replay.json();
    expect(replayBody.source).toBe("catalogue");
    expect(replayBody).not.toEqual(modelScene);
    expect(refine).toHaveBeenCalledTimes(2);
  });

  // Each loop makes GENUI_SCENE_CACHE_MAX + 1 requests, so its cost is linear in the cap. Give it an explicit budget.
  it("evicts the oldest entry when the cache is full", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    refine.mockImplementation(async () => modelSceneFor("video-intake"));
    for (let index = 0; index < GENUI_SCENE_CACHE_MAX + 1; index += 1) {
      const res = await POST(request({ token: tokenAt(index) }));
      expect((await res.json()).source).toBe("model");
    }
    expect(refine).toHaveBeenCalledTimes(GENUI_SCENE_CACHE_MAX + 1);
    // The oldest token was evicted, so its next request passes the gate and
    // calls the model again instead of replaying a stale entry.
    refine.mockClear();
    refine.mockImplementation(async (scene) => scene);
    const res = await POST(request({ token: tokenAt(0) }));
    expect(refine).toHaveBeenCalledTimes(1);
    expect((await res.json()).source).toBe("catalogue");
  }, 30_000);

  it("never grows either map past the cap after many failed-then-successful keys", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    // Failed calls stamp the throttle but cache no scene.
    refine.mockRejectedValue(new Error("gateway down"));
    for (let index = 0; index < GENUI_SCENE_CACHE_MAX + 1; index += 1) {
      await POST(request({ token: tokenAt(index) }));
    }
    expect(refine).toHaveBeenCalledTimes(GENUI_SCENE_CACHE_MAX + 1);
    expect(genuiSceneCacheSizesForTest()).toEqual({ lastCall: GENUI_SCENE_CACHE_MAX, scenes: 0, inFlight: 0 });
    // Past the interval every key succeeds and caches its scene. Each map
    // evicts its own oldest entry, so neither grows past the cap even
    // though the throttle stamps never had scenes to delete.
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + GENUI_MIN_INTERVAL_MS + 1000);
    refine.mockReset();
    refine.mockImplementation(async () => modelSceneFor("video-intake"));
    for (let index = 0; index < GENUI_SCENE_CACHE_MAX + 1; index += 1) {
      await POST(request({ token: tokenAt(index) }));
    }
    expect(refine).toHaveBeenCalledTimes(GENUI_SCENE_CACHE_MAX + 1);
    const sizes = genuiSceneCacheSizesForTest();
    expect(sizes.lastCall).toBeLessThanOrEqual(GENUI_SCENE_CACHE_MAX);
    expect(sizes.scenes).toBeLessThanOrEqual(GENUI_SCENE_CACHE_MAX);
    expect(sizes.inFlight).toBe(0);
  }, 30_000);

  it("keeps a recently used key while older ones go", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    refine.mockImplementation(async () => modelSceneFor("video-intake"));
    for (let index = 0; index < GENUI_SCENE_CACHE_MAX + 1; index += 1) {
      await POST(request({ token: tokenAt(index) }));
    }
    expect(refine).toHaveBeenCalledTimes(GENUI_SCENE_CACHE_MAX + 1);
    refine.mockClear();
    refine.mockImplementation(async (scene) => scene);
    // The newest key replays its cached model scene with no new model call.
    const newest = await POST(request({ token: tokenAt(GENUI_SCENE_CACHE_MAX) }));
    expect(refine).not.toHaveBeenCalled();
    expect((await newest.json()).source).toBe("model");
    // The oldest key was evicted, so the model runs again instead of
    // replaying a stale entry.
    const oldest = await POST(request({ token: tokenAt(0) }));
    expect(refine).toHaveBeenCalledTimes(1);
    expect((await oldest.json()).source).toBe("catalogue");
  }, 30_000);

  it("attaches the scene-model scene for a known plan", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    const res = await POST(request({ token: TOKEN }));
    const body = await res.json();
    expect(body.planId).toBe("video-intake");
    expect(body.sceneModel?.planId).toBe("video-intake");
    expect(body.sceneModel?.nodes).toHaveLength(4);
    expect(body.sceneModel?.patterns.length).toBeGreaterThan(0);
    expect(body.sceneModel?.alternatives.map((alt: { id: string }) => alt.id)).toEqual(["a", "b"]);
  });

  it("omits the scene-model scene when the plan is unknown", async () => {
    call.mockResolvedValue(null);
    const res = await POST(request({ token: TOKEN, planId: "not-a-plan" }));
    const body = await res.json();
    expect(body.planId).toBeNull();
    expect(body.sceneModel).toBeUndefined();
    expect(refine).not.toHaveBeenCalled();
  });

  it("still builds a catalogue scene-model scene when Convex is down", async () => {
    call.mockRejectedValue(new Error("down"));
    const res = await POST(request({ token: TOKEN, planId: "rag-assistant" }));
    const body = await res.json();
    expect(body.planId).toBe("rag-assistant");
    expect(body.sceneModel?.planId).toBe("rag-assistant");
    expect(body.sceneModel?.draftLines).toEqual([]);
    expect(refine).not.toHaveBeenCalled();
  });

  it("omits the scene-model scene when a banned card line blocks it", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "The price is $500 a week" });
    const res = await POST(request({ token: TOKEN }));
    const body = await res.json();
    expect(body.sceneModel).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain("$500");
  });
});

describe("C18 bounded GenUI input", () => {
  const limit = 256 * 1024;
  const encoder = new TextEncoder();

  function streamed(chunks: Uint8Array[], headers: Record<string, string> = {}) {
    let sent = 0;
    const cancelled = vi.fn();
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        const chunk = chunks[sent++];
        if (chunk) controller.enqueue(chunk);
        else controller.close();
      },
      cancel: cancelled,
    }, { highWaterMark: 0 });
    const req = new Request("https://www.spectrumweb.co/api/meetings/genui", {
      method: "POST", headers, body, duplex: "half",
    } as RequestInit);
    return { req, cancelled };
  }

  it.each([undefined, "text/plain", "multipart/form-data; boundary=not-json"])(
    "accepts exactly 256 KiB of native JSON regardless of content-type %s",
    async (contentType) => {
      call.mockResolvedValue({ planId: "video-intake", shapeChoice: "a" });
      const scene = modelSceneFor("video-intake");
      refine.mockResolvedValue(scene);
      // Native JSON consumes a split BOM and decodes escaped token units.
      const json = `\uFEFF{"token":"\\u0061${"a".repeat(31)}"}`;
      const bytes = encoder.encode(json + " ".repeat(limit - encoder.encode(json).byteLength));
      expect(bytes.byteLength).toBe(limit);
      const { req } = streamed(
        [bytes.subarray(0, 1), bytes.subarray(1, 2), bytes.subarray(2, 64), bytes.subarray(64)],
        contentType ? { "content-type": contentType } : {},
      );
      const res = await POST(req);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual(scene);
      expect(call).toHaveBeenCalledWith("query", "draft:publicCard", { token: TOKEN });
      expect(refine).toHaveBeenCalledTimes(1);
      expect(genuiSceneCacheSizesForTest()).toEqual({ lastCall: 1, scenes: 1, inFlight: 0 });
    },
  );

  it("retains native UTF-8 replacement semantics for a valid token with malformed line bytes", async () => {
    const prefix = encoder.encode(`{"token":"${TOKEN}","lines":[{"who":"visitor","text":"`);
    const { req } = streamed([prefix, Uint8Array.of(0xff), encoder.encode('"}]}')]);
    call.mockResolvedValue(null);
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(buildCallScene({ planId: null }));
    expect(call).toHaveBeenCalledWith("query", "draft:publicCard", { token: TOKEN });
    expect(refine).not.toHaveBeenCalled();
    expect(genuiSceneCacheSizesForTest()).toEqual({ lastCall: 0, scenes: 0, inFlight: 0 });
  });

  it.each(["single chunk", "chunked", "understated length", "invalid length"])(
    "refuses 256 KiB plus one actual byte before card, cache or model work: %s",
    async (delivery) => {
      const json = JSON.stringify({ token: TOKEN, planId: "video-intake" });
      const bytes = encoder.encode(json + " ".repeat(limit + 1 - encoder.encode(json).byteLength));
      expect(bytes.byteLength).toBe(limit + 1);
      const headers: Record<string, string> = {};
      if (delivery === "understated length") headers["content-length"] = "1";
      if (delivery === "invalid length") headers["content-length"] = "not-a-number";
      const chunks = delivery === "single chunk" ? [bytes] : [bytes.subarray(0, limit), bytes.subarray(limit)];
      const { req, cancelled } = streamed(chunks, headers);
      const res = await POST(req);
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ ok: false, reason: "too_large" });
      expect(call).not.toHaveBeenCalled();
      expect(refine).not.toHaveBeenCalled();
      expect(genuiSceneCacheSizesForTest()).toEqual({ lastCall: 0, scenes: 0, inFlight: 0 });
      expect(cancelled).toHaveBeenCalledTimes(1);
      expect(req.body?.locked).toBe(false);
    },
  );

  it("counts UTF-8 bytes rather than string units before accepting a token", async () => {
    const json = JSON.stringify({ token: TOKEN, lines: [{ who: "visitor", text: "€".repeat(90000) }] });
    expect(json.length).toBeLessThan(limit);
    expect(encoder.encode(json).byteLength).toBeGreaterThan(limit);
    const { req } = streamed([encoder.encode(json)]);
    const res = await POST(req);
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ ok: false, reason: "too_large" });
    expect(call).not.toHaveBeenCalled();
    expect(refine).not.toHaveBeenCalled();
    expect(genuiSceneCacheSizesForTest()).toEqual({ lastCall: 0, scenes: 0, inFlight: 0 });
  });

  it.each(["", "{", "null", "[]", "42", "true", JSON.stringify(TOKEN), '{"token":32}', '{"token":{}}'])(
    "keeps the token 400 boundary for malformed or nonrecord input %s",
    async (json) => {
      const { req } = streamed([encoder.encode(json)]);
      const res = await POST(req);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ ok: false, reason: "token" });
      expect(call).not.toHaveBeenCalled();
      expect(refine).not.toHaveBeenCalled();
      expect(genuiSceneCacheSizesForTest()).toEqual({ lastCall: 0, scenes: 0, inFlight: 0 });
    },
  );

  it("keeps a transport failure on the token 400 path without scene work", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull() { throw new Error("disconnected"); },
    }, { highWaterMark: 0 });
    const req = new Request("https://www.spectrumweb.co/api/meetings/genui", {
      method: "POST", body, duplex: "half",
    } as RequestInit);
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, reason: "token" });
    expect(call).not.toHaveBeenCalled();
    expect(refine).not.toHaveBeenCalled();
    expect(genuiSceneCacheSizesForTest()).toEqual({ lastCall: 0, scenes: 0, inFlight: 0 });
  });

  it("fits eight 4000-unit escaped and multibyte lines without reflecting their content", async () => {
    const text = "\u0000".repeat(3994) + "é€😀\\\"";
    expect(text.length).toBe(4000);
    const lines = Array.from({ length: 8 }, (_, index) => ({
      who: index % 2 ? "ming" : "visitor",
      text,
    }));
    const bytes = encoder.encode(JSON.stringify({ token: TOKEN, lines }));
    expect(bytes.byteLength).toBeGreaterThan(192000);
    expect(bytes.byteLength).toBeLessThan(limit);
    // Split the first multibyte character between reads, not just ASCII padding.
    const split = bytes.indexOf(0xc3) + 1;
    const { req } = streamed([bytes.subarray(0, split), bytes.subarray(split)]);
    call.mockResolvedValue({ planId: "video-intake", shapeChoice: "a" });
    const scene = modelSceneFor("video-intake");
    refine.mockResolvedValue(scene);
    const res = await POST(req);
    expect(res.status).toBe(200);
    const result = await res.json();
    expect(result).toEqual(scene);
    expect(JSON.stringify(result)).not.toContain("é€😀");
    expect(refine).toHaveBeenCalledTimes(1);
    expect(genuiSceneCacheSizesForTest()).toEqual({ lastCall: 1, scenes: 1, inFlight: 0 });
  });

  it("leaves a cached scene and its throttle untouched when a later body is oversized", async () => {
    call.mockResolvedValue({ planId: "video-intake", shapeChoice: "a" });
    const scene = modelSceneFor("video-intake");
    refine.mockResolvedValue(scene);
    expect(await (await POST(request({ token: TOKEN }))).json()).toEqual(scene);
    call.mockClear();
    refine.mockClear();
    const json = JSON.stringify({ token: TOKEN });
    const { req } = streamed([encoder.encode(json + " ".repeat(limit + 1 - json.length))]);
    const res = await POST(req);
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ ok: false, reason: "too_large" });
    expect(call).not.toHaveBeenCalled();
    expect(refine).not.toHaveBeenCalled();
    expect(genuiSceneCacheSizesForTest()).toEqual({ lastCall: 1, scenes: 1, inFlight: 0 });
    expect(await (await POST(request({ token: TOKEN }))).json()).toEqual(scene);
    expect(refine).not.toHaveBeenCalled();
  });
});
