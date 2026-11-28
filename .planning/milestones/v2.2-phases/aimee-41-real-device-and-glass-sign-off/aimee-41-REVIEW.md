---
phase: aimee-41-real-device-and-glass-sign-off
reviewed: 2026-11-26T00:00:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - e2e/room-hermetic.spec.ts
  - components/draft/glass.ts
  - lib/stage-float.ts
  - components/draft/MingRoom.tsx
  - e2e/support/fake-supabase.mjs
  - e2e/support/env.mjs
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-03-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-CONTEXT.md
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RUNBOOK.md
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-VERIFICATION.md
findings:
  critical: 1
  warning: 5
  info: 4
  total: 10
status: issues_found
---

# Phase 41: Code Review Report

**Reviewed:** 2026-11-26T00:00:00Z
**HEAD:** 7976e0c
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

Fresh adversarial review of the phase 41 hermetic leg (Wave 3 Unit 3C) against the three SUMMARY claims: stage/call-bar layout pinned, 44px targets, glass-tint readability asserts against the fake harness, and the e2e room-hermetic spec. The core geometry and constants check out — `GLASS_TINT` is `rgba(15,10,31,0.70)`, blur carries the `-webkit-` prefix, narrow density is exactly 44, `stageLayout` columns mathematically clear the 0.30–0.70 face band by construction, and PiP exists only in the presenting branch (so the spec's presenting-only PiP gate is complete). The spec's static test count is 26 (3 glass + 18 geometry + 5 offline), matching the SUMMARY. No product-code defect was found in the reviewed surface. One critical finding concerns evidence state (the whole hermetic leg is uncommitted at HEAD), and five warnings are test-strength/scope gaps plus the honestly non-green full suite. All seven real-device/glass legs remain genuinely owner-blocked and are recorded as `human_needed`, never waived or narrowed.

## Critical Issues

### CR-01: Hermetic leg is uncommitted at HEAD 7976e0c — claims not reviewable from the commit

**File:** `e2e/room-hermetic.spec.ts` (untracked), `.planning/.../aimee-41-03-PLAN.md` (untracked), `.planning/.../aimee-41-SUMMARY.md` (untracked)
**Issue:** `git status` at HEAD 7976e0c shows the spec, `-03-PLAN.md` and `-SUMMARY.md` as `??` (untracked) and `-CONTEXT.md`/`-RESULTS.md` as modified but uncommitted. `git log -- e2e/room-hermetic.spec.ts` returns nothing and `git ls-files` lists no entry: the file exists only in the working tree, not in HEAD. The SUMMARY's hermetic results are therefore not evidence at the reviewed commit, and a workspace reset would silently lose the entire Unit 3C leg. The SUMMARY text itself does not claim a commit, but any downstream consumer resolving "phase 41 at HEAD" will find none of it.
**Fix:** Commit the spec and the three planning files (plus the CONTEXT/RESULTS modifications) before the wave-end gate; until then the phase correctly syncs only as `blocked`.

## Warnings

### WR-01: Contrast model ignores the control-layer fill it claims to cover

**File:** `e2e/room-hermetic.spec.ts:89-97` (`contrastForegroundOnTint`)
**Issue:** The test is named "surface and control text meet WCAG AA" but the helper composites text only over `GLASS_TINT`. Control text in `GLASS_CSS` (glass.ts:175) sits on `linear-gradient(GLASS_CONTROL_LAYER) GLASS_TINT`, i.e. an extra rgba(255,255,255,0.14) lightening. Recomputed over a white frame: tint composite L=0.0918, control composite L=0.1533; white-on-control = 5.16:1 (passes), but the model would not catch a regression that pushes control text under 4.5:1. Verified at HEAD that the hypothetical lilac-on-control combination (3.72:1) is never rendered — `GLASS_CSS` forces controls to `GLASS_TEXT` and `GLASS_TEXT_SECONDARY` is used only on surfaces — so the current assertion is true but under-models the fill it names.
**Fix:** Add a control-composite assert: `GLASS_TEXT` ≥4.5:1 over layer+tint, keep lilac assert on tint only, and comment that lilac-on-control is never rendered (point at glass.ts:175).

### WR-02: Offline-shell test asserts non-empty text, not the claimed fallback copy

**File:** `e2e/room-hermetic.spec.ts:183-195`
**Issue:** The SUMMARY claims "visible fallback copy, no blank" but the test only asserts `innerText.replace(/\s+/g," ").length > 0` on `main[data-meeting-page]`. A header or nav string would pass identically, so a regression that drops the fallback message (leaving chrome with no explanation) stays green. Sideways-scroll and no-page-error legs are adequately asserted. Neither token case distinguishes the offline fallback from a generic not-found shell either.
**Fix:** Assert on a known fallback string, role, or test-id for the fallback copy; keep the non-empty check as a supplement, not the proof.

### WR-03: Geometry matrix skips the narrow/columns boundaries it claims to pin

**File:** `e2e/room-hermetic.spec.ts:108-118`
**Issue:** Widths jump 414→768, so the `NARROW_QUERY` 640px boundary (MingRoom.tsx:135, correctly mirrored as `width <= 640`) is never exercised at 640/641 where density flips 44↔32. Heights are only 432/640/844 — nothing below `COLUMNS_MIN_HEIGHT` (400), so the columns→tabs flip (stage-float.ts:146) is untested, and nothing short enough to hit the degenerate `Math.max(0, belowH)` sheet backstop. The SUMMARY phrase "across 320–1920px" overstates a 3-height matrix.
**Fix:** Add 640/641 widths and heights 380/399/400 vectors; assert mode flips and no negative rects.

### WR-04: Column-clearance asserts carry ±1px slack against the PLAN's exact bound

**File:** `e2e/room-hermetic.spec.ts:145-146`
**Issue:** PLAN Task 1 requires left edge ≤ `0.30W−12` / right edge ≥ `0.70W+12`; the test allows `−12+1` / `+12−1`. The implementation itself is exact (`zoneW = floor(0.3W − m − 12)`, stage-float.ts:141), so this is test-strength only — but a 1px regression in the 12px band gap would pass the pin.
**Fix:** Assert the exact bounds (`+0` / `−0`).

### WR-05: Full e2e suite leg is honestly non-green and still owed

**File:** `.planning/.../aimee-41-SUMMARY.md` (verification-matrix table)
**Issue:** `npm run test:e2e` did not complete (3600s tool timeout, non-zero). The SUMMARY correctly refuses to claim it green and defers to the wave-end gate — this is not a code defect, but the "e2e room-hermetic" leg cannot read `passed` until that re-run completes. The targeted 26/26 spec result is claimed at exit 0; this review did not re-run it (wave gates are orchestrator-owned), so the count is verified statically (3+18+5=26) only.
**Fix:** Wave-end gate re-runs the full suite; record command/exit/counts in the SUMMARY before any `passed` status.

## Info

### IN-01: `contrastForegroundOnTint` assumes light-on-dark

**File:** `e2e/room-hermetic.spec.ts:52-54`
**Issue:** Ratio is `(L_fg+0.05)/(L_bg+0.05)` without max/min, correct only because both asserted texts are lighter than the composite. A future dark text would report a sub-1 ratio instead of the WCAG ratio. **Fix:** `const [hi, lo] = L_fg >= L_bg ? [L_fg, L_bg] : [L_bg, L_fg]`.

### IN-02: Density asserts cover `c` (and narrow `top`) only

**File:** `e2e/room-hermetic.spec.ts:99-107`
**Issue:** `m`/`g` and wide `top` are unasserted; a drift there would shift zone geometry without failing the "44px floor" pin. **Fix:** assert full `stageDensity(true/false)` objects.

### IN-03: RESULTS DEV-04..07 notes still say "Covered by a later plan"

**File:** `.planning/.../aimee-41-RESULTS.md:14-17`
**Issue:** Stale since `-03-PLAN.md` now exists and the appendix references it. Verdicts correctly stay `pending`. **Fix:** Point the notes at RUNBOOK + 03-PLAN.

### IN-04: RUNBOOK still lacks DEV-04..07 sections

**File:** `.planning/.../aimee-41-RUNBOOK.md` (ends at section 3)
**Issue:** `-02-PLAN` (glass/sign-off/sharpness/screen-reader sections) is unexecuted; already tracked as a gap in VERIFICATION.md. Restated here only so the resume is not lost: owner runbook completion is part of the `human_needed` block below, not a new code defect.

---

_LIVE legs — owner-blocked, recorded as human_needed (not passed, not waived):_

| DEV | Leg | Status |
|---|---|---|
| DEV-01 | Real iPhone (iOS Safari) email + text joins | human_needed |
| DEV-02 | Real Android (Android Chrome) email + text joins | human_needed |
| DEV-03 | Laptop columns clear of face band, caption bottom strip | human_needed |
| DEV-04 | Glass over real Tavus video, busy frames, backdrop-filter | human_needed |
| DEV-05 | Owner 0.70 sign-off or change request | human_needed |
| DEV-06 | Real devicePixelRatio 3 sharpness | human_needed |
| DEV-07 | VoiceOver/TalkBack "Chapter deck: How we build, page 6" | human_needed |

The joined room cannot mount offline (Convex offline, no Daily session); the joined DOM and the EC-40 unsupported-browser fallback DOM are unreachable hermetically and stay blocked, not assumed. The phase is not complete.

_Reviewed: 2026-11-26T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
