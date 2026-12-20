---
phase: 32-crystal-clear-3d-rendering
plan: 01
subsystem: 3d-rendering
tags: [webgl, threejs, pixel-ratio, device-pixel, labels, animejs]

# Dependency graph
requires:
  - phase: engine-stage
    provides: [shared WebGL stage via createViewport and spine render loop]
provides:
  - Fixed full-density WebGL rendering pinned at min(devicePixelRatio, 2)
  - Density-change follow without reload plus still-frame refresh
  - Device-pixel-snapped stage labels with sizes cached outside the frame loop
  - Pure snapToDevicePixel helper with unit coverage
affects: [any phase touching lib/engine/viewport.ts, lib/motion/spine.ts, stage labels]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 5200
  tasks: 3
  commits: 0

# Tech tracking
tech-stack:
  added: []
  patterns: ["density follow via re-armed resolution matchMedia plus resize fallback", "label size cache guarded against display:none zeros", "out-of-band re-measure instead of layout reads in draw"]

key-files:
  created: [lib/motion/snap.ts, lib/motion/snap.test.ts]
  modified: [lib/engine/viewport.ts, lib/motion/spine.ts]

key-decisions:
  - "Inlined min(devicePixelRatio, 2) at each use instead of a tiny density helper (project ts-no-tiny-functions rule)"
  - "Zero sizes never cached; a surviving zero schedules one rAF re-measure outside draw"
  - "Shared host ResizeObserver for label re-measure with disconnect in the shared cleanup"

patterns-established:
  - "draw reads cached numbers only; all layout reads live in measureLabels/queueMeasure"

requirements-completed: [GFX-01, GFX-02, GFX-03]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "WebGL stage pinned at min(devicePixelRatio, 2) with adapter removed and density follow"
    requirement: "GFX-01"
    verification:
      - kind: other
        ref: "grep adapt/viewport identifiers: only the explanatory comment and the pre-existing animejs/adapters import remain"
        status: pass
    human_judgment: true
    rationale: "Backing-store ratio under throttling needs the real-browser proof (orchestrator gate)"
  - id: D2
    description: "Density change followed without reload, still frame refreshed"
    requirement: "GFX-02"
    verification: []
    human_judgment: true
    rationale: "Needs the real-browser density-emulation proof (orchestrator gate)"
  - id: D3
    description: "snapToDevicePixel rounds to whole device pixels at dpr 1, 2, 3 and negatives"
    requirement: "GFX-03"
    verification:
      - kind: unit
        ref: "lib/motion/snap.test.ts (5 tests)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Stage labels write one snapped translate3d with no layout reads in draw"
    requirement: "GFX-03"
    verification:
      - kind: other
        ref: "draw closure read: no offsetWidth/offsetHeight/clientWidth/clientHeight/getBoundingClientRect"
        status: pass
    human_judgment: true
    rationale: "Integer device-pixel offsets need the real-browser label proof (orchestrator gate)"

# Metrics
duration: 12min
completed: 2026-10-12
status: complete
---

# Phase 32 Plan 01: Crystal-Clear 3D Rendering Summary

**WebGL stage pinned at full screen density with density-change follow, and stage labels snapped to whole device pixels via cached sizes**

## Performance

- **Duration:** 12 min
- **Started:** 2026-10-12T11:00:00Z
- **Completed:** 2026-10-12T11:12:56Z
- **Tasks:** 3 (2 implemented, 1 proof script written but not run per instructions)
- **Files modified:** 4

## Accomplishments

- Removed the frame-time adaptive resolution from `lib/engine/viewport.ts`; the renderer stays at `min(devicePixelRatio, 2)` for the whole visit (GFX-01)
- Density changes (other screen, browser zoom) re-apply ratio plus size and render once via a re-armed resolution `matchMedia` listener with a resize fallback; listeners removed in `dispose` (GFX-02)
- Stage labels land on whole device pixels: one snapped `translate3d`, sizes cached outside the frame loop, never read inside `draw` (GFX-03)
- New pure `snapToDevicePixel` helper with 5 passing vitest cases (dpr 1, 2, 3, negatives, round-down and round-up fractions)
- Throwaway real-browser proof written to `/tmp/gfx32-proof.mjs` (outside the repo), asserting ratio 2.0 through throttle plus scroll plus calm, 1-to-2 density follow without reload, and integer label device-pixel offsets

## Task Commits

Tasks were **not committed** per the wave contract (the orchestrator commits after verifying). Files changed:

1. **Task 1: Fixed full density plus density-change follow in viewport** — `lib/engine/viewport.ts` (uncommitted)
2. **Task 2: Snapped labels with cached sizes plus snap helper and unit test** — `lib/motion/snap.ts`, `lib/motion/snap.test.ts`, `lib/motion/spine.ts` (uncommitted)
3. **Task 3: Throwaway real-browser proof** — `/tmp/gfx32-proof.mjs` (written, **not run**: no `npm run build`, `npm run start`, or script execution, per instructions)

## Files Created/Modified

- `lib/engine/viewport.ts` — removed `adapt` from the `Viewport` type and its implementation, all adapter constants (`STEP`, `SLOW_MS`, `FAST_MS`, `DROP_COOLDOWN_MS`, `RISE_COOLDOWN_MS`, `WARMUP_FRAMES`, `SETTLE_FRAMES`, `MAX_CHANGES`) and state (`ratio`, `average`, `changedAt`, `sampled`, `settle`, `changes`); ratio derives only from `min(devicePixelRatio || 1, 2)`; added the owner-requirement comment (motion-playbook adapt rule superseded); resolution listener plus resize fallback re-apply ratio and size and render once (guarded by in-view and not hidden); `dispose` removes the density listener
- `lib/motion/spine.ts` — removed `lastDraw` bookkeeping and the `vp.adapt` call; label write is one `translate3d` built from `snapToDevicePixel(x - width/2)` / `snapToDevicePixel(y - height - 10)`; sizes cached in `labelWidths`/`labelHeights` via `measureLabels` (zeros never cached) called right after `is-engine` in both ready paths and on host resize; surviving zeros schedule one out-of-band `queueMeasure` instead of layout reads in `draw`
- `lib/motion/snap.ts` — pure `snapToDevicePixel(value, dpr)` (`Math.round(value * dpr) / dpr`)
- `lib/motion/snap.test.ts` — vitest coverage: dpr 1 whole/rounding, dpr 2 halves, dpr 3 thirds, negatives, down- and up-rounding fractions
- `/tmp/gfx32-proof.mjs` — throwaway proof only (puppeteer-core, `PORT` env override, `BASE_URL` default `http://127.0.0.1:${PORT}`); not in the repo

## Decisions Made

- Inlined `Math.min(window.devicePixelRatio || 1, 2)` at its three use sites instead of a `density()` helper, to comply with the project's ts-no-tiny-functions rule (a system reminder fired on the first attempt; three lockstep call sites would have allowed it, but inlining is simpler and equally searchable).
- A shared host `ResizeObserver` (`measureObserver`, disconnected in the shared `cleanup`) covers label re-measure on all paths; the reduced-motion observer additionally measures before its redraw.
- Corrected two of my own test expectations before running: `10.5` is not a device-pixel boundary at dpr 3, and `Math.round` rounds halves up (not away from zero) for negatives; renamed the test accordingly.

## Deviations from Plan

None - plan executed exactly as written, plus the three orchestrator findings which were implemented as specified:

- Label sizes measured right after `is-engine` in both `.then` paths and on resize; zeros never cached; `draw` reads the cache only (no `offsetWidth`/`offsetHeight`/`clientWidth`/`clientHeight`/`getBoundingClientRect` in the `draw` closure — verified by read).
- Density listener renders once after re-applying ratio and size, guarded by in-view and not hidden, so the reduced-motion still frame updates with no CSS size change.
- Grepped for `\.adapt\(` and `adapt:` callers: only `spine.ts` referenced `adapt`; `lib/motion/live.ts` does not. Its `offsetWidth`/`offsetHeight` reads are pre-existing reticle/hover code, untouched per the file contract.

**Total deviations:** 0 auto-fixed. **Impact on plan:** none.

## Issues Encountered

- `edit` rejections on stale snapshot tags (parallel peers editing the same tree): resolved by re-reading the anchor region and retrying; no content lost.
- Acceptance grep note: `grep -n "adapt..."` still hits two pre-existing, out-of-scope lines — the `animejs/adapters/three` package import in `spine.ts:2` (a module specifier, required for the build) and the allowed explanatory comment in `viewport.ts`. No adapter code remains.

## Verification Results (executor-run)

- `npx vitest run lib/motion/snap.test.ts` — **pass** (1 file, 5 tests)
- `grep adapt|SLOW_MS|FAST_MS|MAX_CHANGES|lastDraw` over both files — only the allowed comment wording and the pre-existing `adapters` import (see above)
- `draw` closure read — no layout reads; single snapped `translate3d`
- `/tmp/gfx32-proof.mjs` exists; repo contains no proof files
- Orchestrator gates (2026-10-12, phases 30 and 32 together): `npx tsc --noEmit -p .` 0 errors; `npm run lint` 0 errors (4 pre-existing warnings in untracked `convex/_generated`); `npm test` 76 files, 1044 tests passed (1039 baseline plus the 5 snap tests); `npm run build` passed.
- Browser proof (`/tmp/gfx32-proof.mjs` against `next start` of this build, headless Chrome 1440x900 at deviceScaleFactor 2): canvas ratio 2.00 in all 27 samples through 8 s of scrolling under 4x CPU throttling and 12 s calm (the live site before the change: 2.0 at load, 1.5 after 6 s idle, 1.0 after the same throttled scroll, still 1.0 after 12 s calm); density followed 2 -> 1 (ratio 1.00) -> 2 (ratio 2.00) with no reload (window marker kept); a stage label at `translate3d(482px, 456px, 0px)` sits on whole device pixels.
- Emulation limit found while proving GFX-02: Chrome's `Emulation.setDeviceMetricsOverride` with an unchanged size changes `devicePixelRatio` but dispatches no media-query change and no resize to any page code (a fresh page listener saw nothing), so the proof drives the change through `page.setViewport` with a size change, the way browser zoom changes both. With that dispatch the resolution query fired and the canvas followed.
- Visual evidence: `gfx32-before-live.png` (live site after its drop to 1.0x) and `gfx32-after-local.png` (this build at 2.0x), the same 420x300 crop of the stage after the same throttled scroll: thin rings, blades and edge lines are soft and stair-stepped before and crisp after.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for orchestrator gates (tsc, browser proof, lint, build) and commit.
- Before/after proof numbers for the summary record: expected 2.0 throughout (before the change the live site measured 2.0 then 1.5 then 1.0 then 1.0).

## Review fixes (orchestrator review, 2026-10-12)

1. **Reduced-motion resize regression** — the reduce-path rewrite had dropped `if (host) observer.observe(host);`, so the still frame was never redrawn after a resize (blank stage, since the viewport resize clears the canvas). Restored the observe call right after the new `measureLabels(); draw();` observer in `lib/motion/spine.ts`.
2. **Font-load label sizes** — added a one-shot `document.fonts?.ready.then(() => { if (!disposed) measureLabels(); })` after the `disposed` declaration in `lib/motion/spine.ts`, so sizes cached before the web font finishes loading are re-cached once fonts settle; a disposed engine never touches labels.

---
*Phase: 32-crystal-clear-3d-rendering*
*Completed: 2026-10-12*
