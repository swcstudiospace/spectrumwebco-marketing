---
phase: 32-crystal-clear-3d-rendering
reviewed: 2026-10-12T12:00:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - lib/engine/viewport.ts
  - lib/motion/spine.ts
  - lib/motion/snap.ts
  - lib/motion/snap.test.ts
findings:
  critical: 0
  warning: 2
  info: 3
  total: 5
status: issues_found
---

# Phase 32: Code Review Report

**Reviewed:** 2026-10-12
**Depth:** standard
**Files Reviewed:** 4 (diff `77b7f88` against `c04b185`)
**Status:** issues_found

## Summary

Reviewed the crystal-clear-3D-rendering diff: `adapt` removal and pinned
`min(devicePixelRatio, 2)` density in `lib/engine/viewport.ts`, the
re-armed resolution media-query listener with resize fallback, the
device-pixel-snapped labels with out-of-band size cache in
`lib/motion/spine.ts`, and the new pure `snapToDevicePixel` helper plus
vitest coverage. Verified each focus area from the assignment against the
actual source (including the full `startEngine` lifecycle, both ready
paths, and the `.stage-label` CSS at `app/globals.css:678-697`).

What holds up: the density listener is re-armed on every change and
removed in `dispose` (balanced create/dispose across engine restarts, no
leak); the reduced-motion resize observer is present and redraws; no
layout reads remain inside `draw`; zeros are never cached; the
`document.fonts.ready` re-measure is `disposed`-guarded; the measurement
observer is disconnected in shared cleanup; no new per-frame allocation
was introduced (one `dpr` number plus arithmetic per `draw`, template
string and `project()` object are pre-existing); `snapToDevicePixel` is
correct for fractional DPR by construction (`Math.round(v*dpr)/dpr`
lands on whole device pixels for 1.25, 1.5, 2.625 as well as integers);
the label math `snap(x - w/2) / snap(y - h - 10)` is exactly equivalent
to the old `translate(-50%, calc(-100% - 10px))` given labels are
absolutely positioned at `left: 0; top: 0` and both bases are border-box;
and repo-wide grep finds no remaining `adapt` callers (only the
`animejs/adapters/three` import and the explanatory comment).

No BLOCKERs. Two WARNINGs below (one unguarded post-dispose re-measure,
one stale label snap in the reduced-motion density-swap edge case), plus
three INFO notes.

## Blockers

None.

## Warnings

### WR-01: `queueMeasure` rAF callback is not guarded against a disposed engine

**File:** `lib/motion/spine.ts:199-206`
**Issue:** The `document.fonts.ready` re-measure is guarded
(`if (!disposed) measureLabels()`, line 243), but the rAF-queued
re-measure is not:

```ts
requestAnimationFrame(() => {
  measureQueued = false;
  measureLabels();   // runs even after cleanup() set disposed = true
});
```

If `cleanup()` runs between the `queueMeasure()` call in `draw` and the
rAF fire, the callback still reads `offsetWidth`/`offsetHeight` on every
label and writes into the orphaned `labelWidths`/`labelHeights` arrays.
Harmless in practice (no crash; detached/hidden reads just yield zeros
that are never cached), but it is a forced layout read after unmount and
directly contradicts the phase's own "guarded against a disposed engine"
requirement, which currently holds for only one of the two re-measures.
**Fix:**

```ts
requestAnimationFrame(() => {
  if (disposed) return;
  measureQueued = false;
  measureLabels();
});
```

(Note: `measureQueued` should arguably be reset even when disposed so a
reused closure state stays consistent; either order is fine since the
arrays are orphaned after dispose.)

### WR-02: Reduced-motion still frame refreshes the canvas on density change but leaves labels snapped to the old grid

**File:** `lib/engine/viewport.ts` (`onDensityChange`), `lib/motion/spine.ts` (reduce path, ~line 299)
**Issue:** `onDensityChange` re-applies the ratio, resizes, and renders
once so the reduced-motion still frame updates with no CSS size change
(GFX-02, correct). But nothing re-runs `draw`, so stage labels keep
transforms snapped to the *previous* DPR grid. A same-CSS-size density
swap (dragging the window between 1x and 2x monitors, the exact case the
listener was built for) in reduced-motion mode leaves labels on stale
snap points — e.g. values snapped to the 0.5 grid at dpr 2 persist after
moving to dpr 1, where they sit half a device pixel off and blur,
violating GFX-03 until the next host resize. The main path self-heals on
the next frame; only the still-frame path is affected.
**Fix (one option):** expose a density-change hook from the viewport
(e.g. an `onDensity` callback option) and have the reduce path call
`measureLabels(); draw();` from it, mirroring the existing resize
observer:

```ts
// viewport.ts
export function createViewport(host, options: { ...; onDensity?: () => void } = {}) {
  const onDensityChange = () => {
    ...
    options.onDensity?.();
    ...
  };
}
// spine.ts reduce path
const vp2 = host ? createViewport(host, { fov: 24, onDensity: () => { measureLabels(); draw(); } }) : null;
```

Alternatively, register a matching resolution listener in `startEngine`
for the reduce path only. Either way the canvas refresh and the label
re-snap stay in lockstep.

## Info

### IN-01: `cleanup` references `measureObserver` before its `const` declaration in source order

**File:** `lib/motion/spine.ts:281-297`
**Issue:** `cleanup` (line 281) calls `measureObserver?.disconnect()`,
but `measureObserver` is declared at line 296, after `cleanup`. This is
runtime-safe today — `startEngine` runs synchronously through line 297
before any callback (rAF, promise, ResizeObserver delivery, scroll) can
invoke `cleanup`, so the TDZ is always exited first — but it is a
refactor hazard: moving `cleanup` invocation earlier, or adding an early
`return cleanup` path above line 296, would turn it into a
`ReferenceError`.
**Fix:** Move the `measureObserver` declaration (and its comment) above
the `cleanup` definition.

### IN-02: Redundant `setPixelRatio` calls on the density/resize path

**File:** `lib/engine/viewport.ts` (`onDensityChange` + `resize`)
**Issue:** `onDensityChange` calls `renderer.setPixelRatio(...)` and then
`resize()`, which calls `setPixelRatio(...)` again with the same value;
additionally, three.js `setPixelRatio` internally re-applies `setSize`
with cached dimensions, so every host resize performs two canvas buffer
reallocations (plus clears) instead of one. On the blank-frame question:
no persistent blank frame results — the viewport observer is registered
before spine's redraw observers, so the clear is always followed by a
repaint (`draw` in the reduce path, the next timer tick in the main
path) — but the double realloc is wasted work on every resize.
**Fix (optional):** drop the standalone `setPixelRatio` in
`onDensityChange` and let `resize()` be the single place that applies
it:

```ts
const onDensityChange = () => {
  resize(); // already re-applies setPixelRatio
  if (inView && !document.hidden) renderer.render(scene, camera);
  armDensityListener();
};
```

### IN-03: `snapToDevicePixel` has no guard for non-positive DPR and tests skip fractional DPRs

**File:** `lib/motion/snap.ts:2`, `lib/motion/snap.test.ts`
**Issue:** `snapToDevicePixel(v, 0)` returns `NaN` (division by zero),
which would render as `translate3d(NaNpx, ...)` and make the label
disappear. All current callers pass `window.devicePixelRatio || 1`, so
this is latent only — but the helper is exported pure and invites reuse.
Separately, the test matrix covers dpr 1/2/3 and negatives but not the
fractional DPRs in scope for this review (1.25, 1.5, 2.625), where the
snap step is a repeating binary fraction.
**Fix (optional):**

```ts
export function snapToDevicePixel(value: number, dpr: number): number {
  if (!Number.isFinite(value) || !(dpr > 0)) return value;
  return Math.round(value * dpr) / dpr;
}
```

plus one test pinning e.g. `snapToDevicePixel(10.3, 1.5)` to the 2/3-px
grid.

---

_Reviewed: 2026-10-12_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
