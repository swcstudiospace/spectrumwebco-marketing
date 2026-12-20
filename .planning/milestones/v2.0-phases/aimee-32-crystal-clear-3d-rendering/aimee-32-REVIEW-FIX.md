---
phase: 32-crystal-clear-3d-rendering
fixed_at: 2026-10-12T11:30:00Z
review_path: .planning/phases/aimee-32-crystal-clear-3d-rendering/aimee-32-REVIEW.md
against_commit: 77b7f88
findings_in_scope: 5
fixed: 5
declined: 0
status: all_fixed
---

# Phase 32: Code Review Fix Report

**Source review:** `.planning/phases/aimee-32-crystal-clear-3d-rendering/aimee-32-REVIEW.md` (against `77b7f88`)
**Scope:** 2 warnings + 3 info — all fixed, none declined.
**Verification:** `npx vitest run lib/motion/snap.test.ts` → 1 file, 7 tests, all passed.

## WR-01: `queueMeasure` rAF callback unguarded after dispose — fixed

**File:** `lib/motion/spine.ts:203-209` (guard at line 207)
**Change:** added `if (disposed) return;` as the first statement of the queued
rAF callback, mirroring the existing `document.fonts.ready` guard
(`lib/motion/spine.ts:248`). `grep -n "disposed" lib/motion/spine.ts` shows
the guard inside the queued re-measure (line 207) alongside the fonts guard
(line 248). Post-dispose the callback now returns before touching
`offsetWidth`/`offsetHeight` or the orphaned label-size caches — no forced
layout read after unmount.
**Note:** per the review, `measureQueued` is intentionally *not* reset on the
disposed path; the arrays are orphaned after dispose so the stale flag is harmless.

## WR-02: Reduced-motion still frame leaves labels on the old DPR grid — fixed

**Files:**
- `lib/engine/viewport.ts:39` (new `onDensity?: () => void` option),
  `lib/engine/viewport.ts:109-114` (hook invocation in `onDensityChange`)
- `lib/motion/spine.ts:157-161` (reduce path subscribes via the hook)

**Change:** `createViewport` accepts an optional `onDensity` callback, invoked
at the end of `onDensityChange` (after `resize()` + still-frame render +
re-arm). The reduce path in `startEngine` passes
`onDensity: () => { if (reduce) { measureLabels(); draw(); } }`, reusing the
existing `measureLabels` + `draw` (which re-snaps every label with the new DPR
and re-renders). The `if (reduce)` gate keeps the main path untouched — it
already redraws every frame and self-heals. Listener removal in
`viewport.dispose` (`lib/engine/viewport.ts:158`) is unchanged, so create/dispose
stays balanced across engine restarts.
**Call-path trace (density change, no CSS resize, reduce mode):**
`densityQuery "change"` → `onDensityChange` (viewport.ts:109)
→ `resize()` (re-applies pinned `min(dpr, 2)`, updates camera)
→ still-frame `renderer.render` (kept, so non-subscribed hosts behave as before)
→ `options.onDensity?.()` (viewport.ts:112)
→ spine closure (spine.ts:161) → `measureLabels()` (re-cache, zeros never cached)
→ `draw()` (re-snaps `translate3d` with new DPR via `snapToDevicePixel`, `vp.render()`)
→ `armDensityListener()` (viewport.ts:113, re-arms for the next swap).

## IN-01: `cleanup` references `measureObserver` before its declaration — fixed

**File:** `lib/motion/spine.ts:286-303`
**Change:** moved the `measureObserver` declaration (with its comment, plus a
"declared before cleanup so the order is not TDZ-fragile" note) and the
`observe(host)` call above the `cleanup` definition. Pure reorder — no behavior
change; `cleanup` body is byte-identical.

## IN-02: Redundant double `setPixelRatio` on the density path — fixed

**File:** `lib/engine/viewport.ts:109-114`
**Change:** removed the standalone
`renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))` from
`onDensityChange`; `resize()` on the next line applies the identical value
before `setSize`. Behavior-preserving: same ratio, same size, same render —
one buffer realloc instead of two. (The three.js internal `setSize` inside
`setPixelRatio` noted in the review disappears along with the redundant call.)

## IN-03: `snapToDevicePixel` guard + fractional-DPR tests — fixed

**Files:** `lib/motion/snap.ts:1-6`, `lib/motion/snap.test.ts:35-48`
**Change:** `snapToDevicePixel` now passes non-finite `value` through unchanged
and falls back to a ratio of 1 for non-finite or non-positive `dpr`
(`Number.isFinite(dpr) && dpr > 0 ? dpr : 1`), so `dpr = 0` returns
`Math.round(value)` instead of `NaN` — no `translate3d(NaNpx, …)` path. (The
review's draft returned `value` for bad dpr; the ticket asked for "treating it
as 1", so bad dpr snaps to whole CSS pixels, which also covers
`dpr = Infinity` where `!(dpr > 0)` alone would still produce `NaN`.)
Added two tests to the existing `describe`: fractional-DPR snaps at 1.25
(`13/1.25`), 1.5 (`15/1.5`), 2.625 (`27/2.625`), and the dpr-0/negative/NaN/
Infinity fallback plus NaN-value passthrough.

## Phase decisions kept

Fixed `min(devicePixelRatio, 2)`, no adaptive resolution, no layout reads or
new allocations inside `draw`, render-only-when-visible, idle sleep and the
reduced-motion still frame unchanged, no new dependency (`onDensity` is a plain
callback option).

---

_Fixed: 2026-10-12_
_Fixer: Claude (FixPhase32)_
_Status: all_fixed (5/5)_
