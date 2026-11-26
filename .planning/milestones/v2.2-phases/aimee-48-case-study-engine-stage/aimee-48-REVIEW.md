---
phase: aimee-48-case-study-engine-stage
reviewed: 2026-11-26T00:00:00Z
depth: deep
head: 448276c
files_reviewed: 18
files_reviewed_list:
  - lib/case-study-stage.ts
  - lib/rigs/choreography.ts
  - lib/rigs/casestudy.ts
  - lib/rigs/states/casestudy.ts
  - lib/rigs/kit.ts
  - lib/case-study-engine.test.ts
  - lib/rigs/casestudy-stage-contract.test.ts
  - lib/rigs/casestudy-stage-geometry.test.ts
  - lib/rigs/choreography.test.ts
  - lib/rigs/kit-dispose.test.ts
  - lib/rigs/news-rigs.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - e2e/case-study-stage.spec.ts
  - lib/motion/spine.ts
  - lib/engine/viewport.ts
  - lib/motion/live.ts
  - app/case-studies/[slug]/page.tsx
  - lib/rigs/states/index.ts
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
status: issues_found
---

# Phase 48: Code Review Report

**Reviewed:** 2026-11-26
**Depth:** deep
**HEAD:** `448276c`
**Files Reviewed:** 18 (13 from the SUMMARY key-files, 5 cross-checked runtime/page files)
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This refresh re-reviews phase 48 (Case Study Engine Stage, CSE-01..05) at HEAD `448276c`, because the prior REVIEW.md (2026-10-26, HEAD `1338ff1`) is stale: the rig has since been rebuilt from the landing-engine family into an assembly gantry (`lib/rigs/casestudy.ts`, bridge crane, hoist, robot arms, dispatch gate — PLAN D-08 and the 2026-11-12 VERIFICATION already reflect `448276c`-era source; the behaviour deltas that followed (phases 58-63 listing/content rig work, `fitOnDesktop`, `RELATED_CEILING`, slot-handover `fieldHold`) are present at HEAD).

Verdict: no BLOCKERs. The scene contract, choreography math, rig construction, slot handover, clearance solver, kit lifecycle and runtime wiring all trace clean at HEAD (details under "Verified clean"). Three WARNINGs and two INFOs remain, none of them a crash, data-loss or injection risk:

- **WR-01** — `surface` drift: code pins 0, plan/SUMMARY promise `CASESTUDY.deck` (0.62). Owner decision; matches VERIFICATION Finding 1.
- **WR-02** — geometry test mirrors the spine/live camera constants with a stale spine line citation; the mirrored values still match HEAD, but the citation is now wrong (`spine.ts:536-537` is label code, not the orbit step).
- **WR-03** — the DPR cap / off-screen pause code is present but unexercised by any test (inherited from VERIFICATION `behavior_unverified`).
- **IN-01 / IN-02** — stale field comment ("5.3 tall engine"); `transit` scale follows the from-preset and is silently discarded by the rig.

The two prior findings (CR-03 idle loops, CR-04 swarm buffers) were re-verified at HEAD and remain fixed; prior IN-01/IN-02 dispositions carry over. Each disposition is in `aimee-48-REVIEW-DISPOSITION.md`.

## Warnings

### WR-01: Ping surface drift — code pins 0, plan promises the deck (0.62)

**File:** `lib/rigs/casestudy.ts:261`
**Issue:**
```ts
const k = createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE });
```
No `surface` is passed, so `Rig.surface` is `options.surface ?? 0` (`lib/rigs/kit.ts:281`). The phase PLAN (Task 3, D-08), SUMMARY and CONTEXT repeatedly promise `surface = CASESTUDY.deck` (0.62) so the click ping rings on the deck. At HEAD the code and the test agree with each other — `lib/rigs/news-rigs.test.ts:180-187` ("lifts the ping only on the news rigs and leaves every other rig on the floor") pins `casestudy` at 0 — but the planning text does not. If the owner rules 0.62 is a must-have, the ping plane is wrong (the click readout reports the floor rather than the platform the reader sees); if 0 is intended, the plan/SUMMARY text must be restated.
**Fix:** owner picks one side: either `createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE, surface: CASESTUDY.deck })` with the test updated, or restate the PLAN/SUMMARY surface lines as 0. Either way, one of the two artifacts currently lies.

### WR-02: Geometry test mirrors spine/live constants with a now-stale citation

**File:** `lib/rigs/casestudy-stage-geometry.test.ts:34-41`
**Issue:** The clearance proof (`case study stage at %ix%i`, `…stage frame`) does not import the camera facts it depends on; it mirrors them as literals (`HEADER`, `DESKTOP`, `HERO_YAW`, `HERO_PITCH`, `HERO_TOUCH_YAW`, `FRAME_DRIFTS`) with in-file citations of the lines they came from. At HEAD the spine citation is wrong: the comment cites `spine.ts:536-537` for the orbit hold turn (0 to 12), but lines 536-537 are now `label.style.transform` label-centering code — the actual `orbitRot += 12` step lives near `spine.ts:792`. The mirrored *values* still check out at HEAD (hold drift 12 at `spine.ts:792`, sway ±5 at `lib/motion/live.ts:68-69`, pointer aim ±7 yaw / ±3 pitch at `lib/motion/live.ts:473-477`), so the proof holds today; but a future spine change will now silently invalidate the test's citation, and a maintainer following the citation will land in unrelated label code. (VERIFICATION Finding 3 — mirrored camera chain — is the same root.)
**Fix:** correct the citation (`spine.ts:792` area) and, on the next touch, hoist the shared facts (hold drift, sway span, aim span) into an importable constant so the test cannot drift from the runtime.

### WR-03: DPR cap and off-screen/hidden pause are present but unexercised

**File:** `lib/engine/viewport.ts:50,101-122` (code present); no test exercises it
**Issue:** The runtime guards from plan D-02 are all in the code — `renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))` (`:50`, repeated in `resize`), the `inView && document.hidden` draw gate (`:101-115`), `IntersectionObserver` tracking (`:120-122`) — and spine's `cleanup()` calls `vp.dispose()`. But no vitest or Playwright test sets `devicePixelRatio`, scrolls the stage out of view, or hides the document: nothing would fail if the cap were deleted or the pause inverted. This is VERIFICATION's `behavior_unverified` item 2, recorded here as a review finding because the stale REVIEW listed these guards as "unchanged" without the coverage caveat.
**Fix:** one e2e test that opens a study page with `devicePixelRatio: 3`, asserts the canvas backing store uses a pixel ratio of 2, scrolls the stage out of view, and asserts drawing stops (no `draw()` calls / frozen animation frames). Until then this stays a human-verification item, not a verified claim.

## Info

### IN-01: Stale field comment ("5.3 tall engine", "2.7 wide")

**File:** `lib/rigs/choreography.ts:18-20`
**Issue:** The comment justifying `FIELD_RADIUS`/`FIELD_FLOOR`/`FIELD_CEIL` says "The machine is about 2.7 wide and 5.3 tall." At HEAD the gantry is `halfLength: 2.7` — i.e. 5.4 *long* (not 2.7 wide) — and its tallest points are the bridge underside at 4.4 plus trolley/grip geometry, about 4.9, not 5.3. The bounds themselves are still correct (preset radii ≤ 2.95 vs `FIELD_RADIUS = 3`, `y` ≤ 5.5 clamped to `FIELD_CEIL = 5.7`, body text clearance covered by the geometry test), so this is purely a comment drift from the engine-era wording. A future bounds change would mislead against this comment.
**Fix:** update the comment to the gantry's real silhouette (5.4 long, ~4.9 tall) or drop the machine-size claim.

### IN-02: `transit` scale follows the from-preset; the rig discards scale entirely

**File:** `lib/rigs/choreography.ts:199`
**Issue:** `transit` returns `scale: pa.scale` — the *from*-preset scale (0.62 for `converge`, 0.9 for `fountain`/`pillars`) — so a transit ends with the from-preset scale rather than the to-preset's rest scale `pb.scale`. This is internally consistent ("scale stays fixed" per the function's own docstring) and currently unobservable in production because `fieldHold` (`lib/rigs/casestudy.ts:155`) overrides every unit to `scale: 1` and spine's `holdPoints` (`lib/motion/spine.ts:180-183`) drops scale from the keyframes anyway. It only matters if `transit` is ever used as a standalone move, where a `converge → ring` hop would end at 0.62 instead of the ring's 1.0.
**Fix:** no change needed while `fieldHold` overrides scale; if `transit` gains another consumer, return the blended scale or document the from-preset contract in the type.

## Prior findings (carried, re-verified at HEAD)

| ID | Severity | Title | HEAD status |
|----|----------|-------|-------------|
| CR-03 | medium | Idle loops never cancelled on unmount | **still fixed** — all 7 casestudy starters wrap `k.loop` (`lib/rigs/casestudy.ts:448-454`), `k.ripple` wraps its loops (`lib/rigs/kit.ts:241-242`), `kit.dispose()` cancels loops first (`lib/rigs/kit.ts:291-293`), `lib/rigs/kit-dispose.test.ts` covers casestudy+realm including double-dispose. Residual follow-up (other rigs still discard handles) remains accepted, out of phase scope — see disposition. |
| CR-04 | low | `kit.dispose()` never freed InstancedMesh buffers | **still fixed** — `swarm?.dispose()` at `lib/rigs/kit.ts:294`, asserted by the dispose event test. |
| IN-01 (prior) | info | No dead scenes or exports in the contract | **still accepted** — all 54 keys (`hero`, `s0..s47`, 5 fixed) registered; `app/case-studies/[slug]/page.tsx` emits only contract keys; `beatScene` clamping to `s47` by design. |
| IN-02 (prior) | info | Duplicated URL helper (schema/feed) | **accepted, not a phase 48 file** — owned by phase 50 as before. |

## Verified clean (no finding)

- **Scene contract:** `beatIndex` NaN/negative → 0, `Infinity` → 47, fractional floors (T-48-01 holds at HEAD); `litModules` hero 1 / else `min(10, 2 + floor(beat/2))`; page emits only `hero` + `s0..s47` + the five fixed keys (`app/case-studies/[slug]/page.tsx:54-56,121-210`); `casestudyStates` has all 54; `stateFor` hero fallback unreachable from the page.
- **Choreography:** `choreographyFor` unknown motif → orbit; stride ∈ {1,2,3} on prime-7 sequences keeps neighbours distinct; preset radii ≤ 2.95 vs `FIELD_RADIUS` 3, `y` clamped to `FIELD_CEIL`; sweep-turned yaw chain is continuous across beats and across the fixed scenes (traced arithmetically: `transit` rotateY returns to `rest(n)` at both ends, so no seam snap; `fixedMove` carried equals the yaw the last numbered beat leaves).
- **Rig construction:** `PRODUCT_BLOCKS[lit-1]` is in-bounds for every `lit ∈ [2,10]`; `pairUp` terminates (every trade strictly increases the total beyond the 1e-9 guard); the slot chains `slots[b+1] → slots[b+2]` are continuous at hero/fixed seams; `apart` index `j = i + UNIT_COUNT*3` is in-bounds at `t = 1` (last frame). The `kit.finish()` snapshot happens after `k.units()`, so `swarm` is non-null in the returned `Rig`.
- **Lifecycle:** `lib/motion/spine.ts:614-631` `cleanup()` cancels loans before freeing (`engineScope.revert()`, `live`/`scanner`/`rig`/`vp` dispose); reduced-motion path returns before the idle starters (`:655-687`) and draws one still frame; malformed `data-variant` JSON falls back to no variant (`readVariant`, `spine.ts:199-207`); all anchoring bays `bay0..bay3` are registered and `facingBay` only returns those keys.
- **Security:** no `eval`, `innerHTML`, secrets, or SQL/command surface in scope; `data-variant` is shape-guarded by `isRigVariant` and server-rendered from the code-owned `CASE_STUDY_VARIANTS`; labels are React-escaped; no unauthenticated input reaches the renderer beyond the planned trust boundary. No finding.
- **Hook geometry:** the two-run hoist stays continuous at both drop extremes (`CABLE_HOOK` 1.38 vs `CABLE_FIXED` reach, verified arithmetically at drop 1.3 and 2.6).

---

_Reviewed: 2026-11-26_
_Reviewer: adversarial re-review at HEAD `448276c` (replaces 2026-10-26 review at `1338ff1`)_
_Depth: deep_
