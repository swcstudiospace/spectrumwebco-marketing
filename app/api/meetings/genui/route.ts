import { readBoundedBytes } from "@/lib/auth/core/body";
import { createLimiter } from "@/lib/auth/core/rate-limit";
import { canonicalPlanId } from "@/convex/lib/draft";
import { convexCall } from "@/lib/convex/server";
import { buildCallScene, callSceneCardSignature, sceneIsSafe, type CallScene } from "@/lib/call-scene";
import { refineCallScene } from "@/lib/call-scene-ai";
import { chapterSlug as knownChapter } from "@/lib/camera-deck";
import { lookupPlan } from "@/lib/ming-plans";
import { buildPlanScene } from "@/lib/ming-build-plan-scene";

// 5 s per-scene (token, plan, chapter) minimum interval between model calls:
// comfortably above the client's 900 ms debounce
// (components/draft/MingRoom.tsx), so a normal settled-transcript burst
// never trips the throttle and the model actually runs, and at or above the
// 4 s model timeout (lib/call-scene-ai.ts), so a second request for the same
// scene cannot fire while the first model call is still in flight and stack
// cost.
export const GENUI_MIN_INTERVAL_MS = 5000;
// 30 s scene TTL: covers several debounce cycles, so a throttled request
// with unchanged card inputs replays the last model ordering instead of
// flickering back to catalogue.
export const GENUI_SCENE_TTL_MS = 30000;
// 2000-entry cap with per-map insertion-order eviction of the oldest key
// when full. One meeting can address dozens of scene keys (every plan ×
// chapter combination plus the null halves — on the order of seventy), so
// 200 holds only a few concurrent meetings before eviction re-runs the
// model inside the 5 s throttle. 2000 holds roughly 28 meetings' full key
// spaces per serverless instance, comfortably above the handful sharing one
// instance, while each entry stays a small scene object. Best effort across
// serverless instances per the fixed contract: each instance holds its own
// bounded maps of scenes that already passed sceneIsSafe, never a promise
// to share state.
export const GENUI_SCENE_CACHE_MAX = 2000;

const genuiLastCall = new Map<string, number>();
const genuiScenes = new Map<string, { scene: CallScene; at: number; input: string }>();
// Needs no eviction: an entry is added only on model-call entry and removed
// in the finally when that call settles, so the size never exceeds the
// concurrent in-flight requests. Evicting a live key would wrongly let a
// second model call for the same scene through the overlap guard.
const genuiInFlight = new Set<string>();

// Bound one map by its own oldest key, so a map that never received an
// entry for an evicted key (scenes after failed calls, which stamp the
// throttle but cache nothing) can never grow without bound.
function boundSceneMap<K, V>(map: Map<K, V>, key: K): void {
  if (!map.has(key) && map.size >= GENUI_SCENE_CACHE_MAX) {
    const oldest = map.keys().next();
    if (!oldest.done) map.delete(oldest.value);
  }
}

export function clearGenuiSceneCache(): void {
  genuiLastCall.clear();
  genuiScenes.clear();
  genuiInFlight.clear();
}

// Test seam (mirrors clearGenuiSceneCache): current entry counts, so the
// cap tests can prove each map stays bounded without reading internals.
export function genuiSceneCacheSizesForTest(): { lastCall: number; scenes: number; inFlight: number } {
  return { lastCall: genuiLastCall.size, scenes: genuiScenes.size, inFlight: genuiInFlight.size };
}

// A joined room posts at most once per settled transcript burst (900 ms client debounce), so a real call stays
// at or under about 66 requests a minute. 90 leaves room for a shared office address while still refusing a
// client that hammers the route to drive Convex reads.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 90;
const MAX_TRACKED = 5000;
// One limiter per route. It runs after token validation so a malformed request never uses up the quota.
const limited = createLimiter({ windowMs: WINDOW_MS, max: MAX_PER_WINDOW, maxTracked: MAX_TRACKED });

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Card = {
  goal?: string;
  constraints?: string;
  candidateArchitecture?: string;
  firstSlice?: string;
  openQuestion?: string;
  observedOnScreen?: string;
  preferredContact?: string;
  preferredTimes?: string;
  confirmed?: string;
  planId?: string;
  shapeChoice?: string;
};

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  let body: Record<string, unknown> | null = null;
  try {
    // Eight 4000-unit browser lines fit even with six-byte JSON escapes.
    const bounded = await readBoundedBytes(request, 256 * 1024);
    if (!bounded.ok) return Response.json({ ok: false, reason: "too_large" }, { status: 413 });
    // Keep Request.json() semantics: header-independent UTF-8 and BOM handling.
    const parsed: unknown = await new Response(bounded.bytes).json();
    if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    // Malformed JSON and transport failures retain the existing token refusal.
  }
  const token = text(body?.token);
  if (!/^[a-f0-9]{32}$/.test(token)) {
    return Response.json({ ok: false, reason: "token" }, { status: 400 });
  }
  if (limited(request, Date.now())) {
    return Response.json({ ok: false, reason: "rate_limited" }, { status: 429 });
  }

  let card: Card | null = null;
  try {
    card = await convexCall<Card | null>("query", "draft:publicCard", { token });
  } catch {
    card = null;
  }

  // The client may still stage pre-rename ids (and stored cards may carry
  // them); unknown ids stay raw and fall through to no plan below.
  const requestedId = text(body?.planId);
  const requested = lookupPlan(canonicalPlanId(requestedId) ?? requestedId);
  const stored = card?.planId ? lookupPlan(canonicalPlanId(card.planId) ?? card.planId) : null;
  const plan = requested ?? stored;
  // Scene identity: a plan or chapter switch is a new scene, so the
  // throttle, in-flight set and scene cache all key on it, never the token
  // alone. A repeat of the same request still replays the cached scene.
  const key = `${token}|${plan?.id ?? "-"}|${knownChapter(body?.chapterSlug) ?? "-"}`;
  const shape = plan && stored && plan.id === stored.id && (card?.shapeChoice === "a" || card?.shapeChoice === "b") ? card.shapeChoice : undefined;
  // Input signature: the scene also depends on the card's shape pick and
  // beats, so a shape or beat change inside the throttle must not replay a
  // scene computed from the old card. The key stays token|plan|chapter per
  // D-06 and keeps its bounds; the signature gates the replay instead of
  // widening the key space.
  const input = `${plan?.id ?? "-"}|${shape ?? "-"}|${knownChapter(body?.chapterSlug) ?? "-"}|${callSceneCardSignature(card ?? undefined)}`;
  const scene = buildCallScene({
    planId: plan?.id ?? null,
    shapeChoice: shape,
    chapterSlug: knownChapter(body?.chapterSlug),
    beats: card ?? undefined,
  });
  // The scene-model allowlist the AI selection may name: read from the Phase
  // 22 builder (never edited here), so patterns and node ids the model
  // returns are validated against this plan and card, not trusted blindly.
  // Null when the plan is unknown or a banned line blocks the scene.
  const model = plan ? buildPlanScene(plan.id, card ?? undefined) : null;
  if (model) scene.sceneModel = model;
  const lines = Array.isArray(body?.lines) ? body.lines.slice(0, 8).flatMap((line) => {
    if (!line || typeof line !== "object") return [];
    const row = line as { who?: unknown; text?: unknown };
    return [{ who: text(row.who), text: text(row.text) }];
  }) : [];
  const now = Date.now();
  const hasCard = card !== null && typeof card === "object" && !Array.isArray(card);
  const lastCall = genuiLastCall.get(key) ?? Number.NEGATIVE_INFINITY;
  const throttled = genuiInFlight.has(key) || now - lastCall < GENUI_MIN_INTERVAL_MS;
  let safe: CallScene;
  if (hasCard && !throttled) {
    // The last-call timestamp is written synchronously before the await
    // (never after it resolves) and the in-flight flag is held until the
    // call settles, so two overlapping requests for one scene cannot both
    // reach the model: the second is throttled to the cached scene or the
    // deterministic scene below.
    boundSceneMap(genuiLastCall, key);
    genuiLastCall.set(key, now);
    genuiInFlight.add(key);
    let refined: CallScene;
    try {
      refined = await refineCallScene(scene, lines);
    } catch {
      refined = scene;
    } finally {
      genuiInFlight.delete(key);
    }
    // Cache only scenes that came back from the model (a failed call
    // returns the identical deterministic scene) and already passed
    // sceneIsSafe, so a banned model output can never be replayed.
    if (refined !== scene && sceneIsSafe(refined)) {
      boundSceneMap(genuiScenes, key);
      genuiScenes.set(key, { scene: refined, at: now, input });
    }
    safe = sceneIsSafe(refined) ? refined : scene;
  } else if (throttled) {
    const cached = genuiScenes.get(key);
    safe = cached && now - cached.at < GENUI_SCENE_TTL_MS && cached.input === input && sceneIsSafe(cached.scene) ? cached.scene : scene;
  } else {
    safe = scene;
  }
  return Response.json(safe);
}
