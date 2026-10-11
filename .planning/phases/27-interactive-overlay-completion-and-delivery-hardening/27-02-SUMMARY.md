# Phase 27 Plan 02: Gateway Gating and Genui Throttle — Summary

**One-liner:** `refineCallScene` runs on an exported key-or-Vercel predicate, and `POST /api/meetings/genui` calls it only for a real card past a 5 s per-token interval, replaying a fresh cached safe model scene while throttled; response shape unchanged.

## What changed

- `lib/call-scene-ai.ts` — added and exported `isGatewayAvailable()` (true when `AI_GATEWAY_API_KEY?.trim()` is non-empty OR `process.env.VERCEL === "1"` exact match; `"true"`/`"0"` stay unavailable). `refineCallScene`'s line-53 key-only early return is now `if (!isGatewayAvailable()) return scene;`. 4 s timeout, `Output.object` schema, transcript sanitising, untrusted-transcript instruction, `applyFocus`/`applyEmphasis`, and the catch-returns-scene path untouched.
- `lib/call-scene-ai.test.ts` — `beforeEach`/`afterEach` delete `AI_GATEWAY_API_KEY`, `GENUI_MODEL`, and `VERCEL`. New `isGatewayAvailable` block (false when both absent; true with key; true with `VERCEL "1"` and no key; false with whitespace-only key; false with `VERCEL "true"`) plus a gating block (identical catalogue scene with no model call when neither is set; model attempted on `VERCEL "1"` with no key). Existing tests set the key explicitly and pass unchanged.
- `app/api/meetings/genui/route.ts` — token-regex 400, convexCall try/catch, plan resolution, `buildCallScene` + `buildPlanScene` attach, and the `sceneIsSafe` fallback kept as-is; the gate wraps only the `refineCallScene` call. Module-level `GENUI_MIN_INTERVAL_MS = 5000` (comment: above the 900 ms client debounce so normal bursts run, at/above the 4 s model timeout so a second request cannot fire while the first is in flight), `GENUI_SCENE_TTL_MS = 30000` (comment: covers several debounce cycles so the deck does not flicker), `GENUI_SCENE_CACHE_MAX = 200` (comment: Map insertion-order eviction of the oldest key, best effort across serverless instances), two maps (last-call timestamp, scene+timestamp), an in-flight set, and exported `clearGenuiSceneCache()` for tests. Gated path writes the last-call stamp synchronously before the await and holds the in-flight flag until `finally`, so overlapping requests for one token cannot both reach the model. Only scenes that came back from the model (`!== scene`) and pass `sceneIsSafe` are cached — never the deterministic fallback, never an unsafe scene. Throttled requests replay the fresh cached scene for that token or fall back to the deterministic scene. Single `Response.json(safe)` return; MingRoom untouched.
- `app/api/meetings/genui/route.test.ts` — `beforeEach` resets to real timers, resets both mocks (identity refine), clears the cache, and deletes both env vars; `afterEach` deletes both env vars and restores real timers. Covers: malformed token (400, neither called); null card (200 catalogue, refine not called, no secret echoed); Convex-down staged plan (deterministic, refine not called); real card past interval (refine exactly once); throttled-with-cache (deep-equal replay, one model call); throttled-without-cache (deterministic catalogue); TTL expiry (past-TTL request passes the gate since the interval passed too, calls refine again, replaces the entry, and the replaced entry is replayed next); unsafe-never-cached (banned model output returned as catalogue once, never replayed); per-token isolation; cache bound (201 tokens evict the oldest, whose next request calls refine again). Existing scene-model-attach/omit and banned-card tests kept, with refine-not-called assertions where the card is null.

## Files

- Modified: `lib/call-scene-ai.ts`, `lib/call-scene-ai.test.ts`, `app/api/meetings/genui/route.ts`, `app/api/meetings/genui/route.test.ts`
- Created: none

## Test evidence

- `npm test -- 'lib/call-scene-ai.test.ts'` — 15 passed
- `npm test -- 'app/api/meetings/genui/route.test.ts'` — 15 passed
- `npm test` — 64 files, 832 tests, all passed
- `npm run lint` — 0 errors (5 warnings, all in untouched `convex/_generated/*`, not mine)
- `npx tsc --noEmit --incremental false` — exit 0
- `npm run build` not run (orchestrator runs it once at the end); no files under `convex/` changed, so no esbuild bundle check applied
- Grep verification: `isGatewayAvailable` exported from `lib/call-scene-ai.ts`; `GENUI_MIN_INTERVAL_MS` / `GENUI_SCENE_TTL_MS` / `GENUI_SCENE_CACHE_MAX` / `clearGenuiSceneCache` in the route; success path is a single `Response.json(safe)` (the only other `Response.json` is the pre-existing 400 token-rejection); `git show --stat` on my four commits lists only the four owned files

## Accepted behaviour (per checker corrections)

- **Per-token (not per-input) cache replay:** a throttled request replays the token's last fresh model scene even if the current request carries a different `planId`/`chapterSlug`/transcript. This is accepted: the entry is at most 30 s old, already passed `sceneIsSafe`, and keeps the deck from flickering between two orderings; the next past-interval request re-runs the model with current inputs.
- **TTL-expiry recalls the model:** because the TTL (30 s) exceeds the interval (5 s), any request past the TTL is also past the interval, so it passes the gate, calls `refineCallScene` again, and replaces the cache entry. There is no "throttled with expired cache returns deterministic" case; the TTL test pins recall-and-replace instead.
- **Overlap protection:** the last-call stamp is written synchronously before the await (never after resolve) with an in-flight flag cleared in `finally`; a second overlapping request for the same token is throttled to cache-or-deterministic.

## Deviations

- **Single-return refactor:** collapsed the three `Response.json` sites (gated / cached / deterministic) into one `let safe` + single `return Response.json(safe)` so the response shape is literally one call site, matching the plan's verification grep. Behaviour identical; committed as `48f18db`.
- **Banned-guard sentinel reuse:** the unsafe-never-cached test resolves a model scene with lines `["The price is $500"]` — the exact sentinel literal from the pre-existing banned-guard test it replaces (net zero new occurrences of that string; the other `price`/`$500` lines are pre-existing assertions and fixtures). A BANNED-matching string is unavoidable here: the test must feed the guard something the guard rejects, and the invariant (no banned text reaches the response) is what it pins. Not product content; no price, date, effort, or team-size text in any new fixture otherwise.
- None of the sibling-owned files, `.planning/STATE.md`, `ROADMAP.md`, `state.json`, or untracked user files were touched; concurrent-sibling failures: none observed (full suite green first run).

## Commits

- `7906c87` feat(27-02): export gateway-available predicate gating refineCallScene … Refs SPE-10237
- `066e987` feat(27-02): gate genui model call on real card plus per-token interval … Refs SPE-10237
- `fb7ae12` test(27-02): cover every genui gate branch with mocked model … Refs SPE-10237
- `48f18db` refactor(27-02): single Response.json return keeps MingRoom shape … Refs SPE-10237

## Review fixes (27-REVIEW-AB INFO-03, INFO-04)

- **INFO-03:** `hasCard` is now `card !== null && typeof card === "object" && !Array.isArray(card)`, so a malformed array return from `draft:publicCard` (unreachable today — the typed query returns object-or-null) can never pass the card gate. Pinned by "never reaches the model for a malformed array card" (200 catalogue, refine not called).
- **INFO-04:** the gated model branch is now `try { refined = await refineCallScene(...) } catch { refined = scene; } finally { genuiInFlight.delete(token); }`, so the route independently guarantees the catalogue fallback instead of relying solely on `refineCallScene`'s internal catch-all. A caught rejection assigns the identical deterministic scene, so `refined !== scene` is false and nothing is cached; the in-flight flag is still released via `finally`. Pinned by "returns the catalogue scene when the model call itself rejects" (200 catalogue with the staged plan, refine called once, throttled follow-up replays deterministic with no further call).
- Re-verified: route suite 17 passed; full `npm test` 64 files / 835 tests passed; `npx tsc` exit 0; `npx eslint` on the four owned files clean. Full `npm run lint` reports 1 error in `components/draft/MingRoom.tsx:274` (synchronous setState in effect) — a 27-04-owned file under concurrent sibling edit, re-run once to confirm persistence, left untouched per wave rules.

- `b856c80` fix(27-02): reject array cards and guarantee catalogue fallback … Refs SPE-10237
