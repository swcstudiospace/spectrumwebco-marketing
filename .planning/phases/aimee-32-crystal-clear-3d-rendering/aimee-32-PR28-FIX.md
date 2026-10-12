# Phase 32: PR #28 Review Fix Report

**Source:** Greptile review of PR #28 (3 × P2 findings)
**Branch:** `gsd/v2.0-in-video-room`
**Scope kept:** fixed `min(devicePixelRatio, 2)`, no adaptive resolution, no layout reads or new allocations inside per-frame `draw`, render-only-when-visible, idle sleep, reduced-motion still frame, no new dependency.

## Finding 1 — Screen changes erase still frames (`lib/engine/viewport.ts`)

**Problem:** with reduced motion, a density change while the stage was off-screen resized and cleared the canvas, but both render paths skipped drawing (not in view); returning to the stage only updated `inView`, so the scene stayed missing until another resize or density change.

**Change** (`lib/engine/viewport.ts`):
- Lines 82–93: new `pendingRedraw` flag + `flushPending()` helper, which renders once and fires the same `options.onDensity` hook path (so reduced-motion labels redraw too). It no-ops unless the flag is set, the stage is intersecting, and the tab is visible.
- Line 103 (`resize`): sets `pendingRedraw = true` whenever a resize lands while not visible or hidden.
- Lines 112, 116: the `IntersectionObserver` callback calls `flushPending()` after updating `inView`; a `visibilitychange` listener calls it too.
- Lines 123–131 (`onDensityChange`): renders + fires `onDensity` only when visible (clearing the flag); while hidden it relies on `resize()` having set the flag, so the hook fires once on re-entry instead of doing wasted off-screen measure/draw work.
- Line 155 (`render`): a successful render clears `pendingRedraw` so a re-entry does not duplicate work the frame loop already did.
- Line 177 (`dispose`): removes the `visibilitychange` listener.

## Finding 2 — Late fonts leave labels off-center (`lib/motion/spine.ts`)

**Problem:** in reduced motion, the `document.fonts.ready` re-measure refreshed cached label sizes without calling `draw`, so labels kept offsets computed from the old font sizes.

**Change** (`lib/motion/spine.ts`, lines 264–270): after re-measuring, call `draw()` when `reduce`, guarded by an early `disposed` return. The animated path redraws on the next frame anyway, so it is left untouched. No TDZ issue: the `.then` callback runs post-mount, after `draw` is defined (same pattern as the existing `onDensity` closure).

## Finding 3 — Labels still miss screen pixels (`lib/motion/spine.ts`)

**Problem:** snapping happened inside the host, but the host `.stage__engine` (`position: absolute; inset: var(--header-h) 0 0 34%`) starts at a fractional screen offset (≈ 489.6 px at a 1440 px stage), so labels still landed between device pixels.

**Positioning check:** `.stage` is `position: sticky; top: 0; height: 100vh` (`app/globals.css`), so the host's screen origin is constant while stuck but moves with the page outside the stuck range. The labels layer (`.stage__labels`) is `inset: 0` of the host with no border/padding on either, so both origins coincide.

**Change** (`lib/motion/spine.ts`):
- Lines 212–228: `hostLeft`/`hostTop` cache + `measureHostScreen()` (single `getBoundingClientRect` read, `disposed`-guarded). Refreshed on mount paths after `is-engine` (lines 344 reduce, 542 animated), on host resize (line 315 shared observer; line 354 reduce observer), on density-driven redraws (line 162 `onDensity` closure), and on window `scroll` (passive listener, line 320 — one read per scroll event, never per frame). Removed in `cleanup` (line 324, alongside the restored `measureObserver?.disconnect()` at line 325).
- Lines 295–300 (`draw`): `sx = snapToDevicePixel(hostLeft + x - w / 2, dpr) - hostLeft` (same for y), so the label's final screen box starts on a whole device pixel by construction. `draw` itself performs zero layout reads — only cache reads.

## Proof script (`/tmp/gfx32-proof.mjs`, throwaway, not committed)

Phase 4 now samples a label's **final screen bounds** (`getBoundingClientRect().left * devicePixelRatio` and `.top * devicePixelRatio` are whole numbers, tolerance 1e-6) instead of only the host-relative transform values. Not run here — the orchestrator runs it.

## Verification

- `npx vitest run lib/motion/snap.test.ts` → 1 file, 7 tests, all passed.
- `npx tsc --noEmit -p .` → no output, exit 0; no errors in the touched files.
- `grep -n "getBoundingClientRect\|offsetLeft\|offsetTop" lib/motion/spine.ts` → single hit: line 226 (`measureHostScreen`, a measurement function). Full layout-read grep also shows only `offsetWidth/offsetHeight` in `measureLabels` (lines 195–196) and one-time setup reads (`spine.offsetHeight`, `el.offsetHeight`, lines 366–368). Nothing inside `draw` (lines ~273–306).

## Files and lines changed

- `lib/engine/viewport.ts`: lines 82–93 (flag + helper), 103, 112, 116, 123–131, 155, 177.
- `lib/motion/spine.ts`: lines 157–162 (density closure), 212–228 (screen-origin cache), 264–270 (fonts redraw), 295–300 (screen-space snap), 315, 320, 324, 344, 354, 542.
- `/tmp/gfx32-proof.mjs`: phase 4 rewritten to assert on final screen bounds.
- `lib/motion/snap.ts`, `lib/motion/snap.test.ts`: unchanged (helper math already correct; tests pass as-is).

Not committed, staged, or stashed per instructions; nothing outside the allowed file set was touched.
