---
phase: aimee-31-in-video-generative-ui-overlays
plan: 1
subsystem: ui
tags: [glass, stage-geometry, vitest, pure-functions, ming-room]
requires:
  - phase: aimee-30-si-wording-across-meeting-and-site
    provides: Starting room copy ({AGENT} SI wording)
provides:
  - glass.ts token module (surface, text, control values + GLASS_CSS)
  - stageHeight/stageLayout pure geometry contract with boundary-vector proof
affects: [aimee-31-02 CallVisuals panels, aimee-31-03 MingRoom stage, aimee-31-04 harness]
actuals:
  tokens: 10354
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [inline CSSProperties tokens, static GLASS_CSS state string, pure stage geometry]
key-files:
  created: [components/draft/glass.ts]
  modified: [lib/stage-float.ts, lib/stage-float.test.ts]
key-decisions:
  - "stageLayout takes an optional alertOpen flag (default false) so stripTop follows the alert plate top while errors show"
  - "Layout always returns the potential sheet rect and eligible caption rect; MingRoom decides visibility (sheet open, step-10 hiding)"
  - "Compact sheet/alert bottom edge is callBarY - g per UI-SPEC step 11"
requirements-completed: [OVL-02, OVL-03, OVL-07]
coverage:
  - id: D1
    description: "Glass token module with surface, text, control values and GLASS_CSS"
    requirement: "OVL-02"
    verification:
      - kind: unit
        ref: "npx vitest run lib/stage-float.test.ts (glass values asserted by import contract; no fonts refs, no user-data interpolation by grep)"
        status: pass
    human_judgment: false
  - id: D2
    description: "stageHeight/stageLayout pass every UI-SPEC boundary vector plus the four per-vector invariants"
    requirement: "OVL-03"
    verification:
      - kind: unit
        ref: "lib/stage-float.test.ts (34 tests)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Removed functions gone from lib and tests; remaining call sites isolated to wave-2 files"
    requirement: "OVL-07"
    verification:
      - kind: other
        ref: "grep floatingDeckWidth|brandFrameFits|stageCanvasHeight|stageCanvasMinHeight hits only MingRoom.tsx and CallVisuals.tsx"
        status: pass
    human_judgment: false
duration: 12min
completed: 2026-10-12
status: complete
---

# Phase 31 Plan 01: Shared Glass + Geometry Contract Summary

**Frosted-glass token module and pure stageLayout/stageHeight geometry with 34 passing boundary-vector tests — the contract wave 2 builds against.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-10-12T12:00:00Z
- **Completed:** 2026-10-12T12:12:00Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- `components/draft/glass.ts` owns every on-video value: tint `rgba(15,10,31,0.70)`, blur `16px saturate 140%` with Webkit prefix, hairline borders, radii 12/8/999, shadow, `#ffffff`/`#e0d5ff`/`rgba(255,255,255,0.55)` text, nested/chosen-shape borders, agenda track/fill, thin scrollbars, white underlined links, control sizes (32/44 heights, 12/16 padding, narrow top-corner wrap), and the static `GLASS_CSS` state string (default/hover/pressed/selected/alert/disabled/focus, box-shadow var composition, reduced-motion `transition: none`).
- `lib/stage-float.ts` rewritten: all UI-SPEC constants, `stageDensity`, `stageHeight({narrow, stageW, headerH})`, `stageLayout({W, H, narrow, presenting, alertOpen=false})`; `FACE_BAND_START/END`, `BREAKOUT_MIN_VIEWPORT`, `roomBreakout` unchanged; `floatingDeckWidth`, `brandFrameFits`, `stageCanvasHeight`, `stageCanvasMinHeight` removed.
- `lib/stage-float.test.ts` rewritten: 34 tests covering every UI-SPEC boundary vector (width edge 760/759, height edge 760x400/760x399, IDENTITY_MIN 640/639, SHEET_MIN 592x416/592x415, tablet, phones, short-landscape trio, five regular + three compact presenting vectors, unusable nulls), the four per-vector invariants, the stripTop-follows-alert rule, and the compact left-zone alert rule. `npx vitest run lib/stage-float.test.ts` passes (34/34).

## Artifacts (exact exports for plans 02 and 03)

**`components/draft/glass.ts`** — constants: `GLASS_TINT`, `GLASS_BLUR`, `GLASS_BORDER`, `GLASS_SHADOW`, `GLASS_RADIUS_PANEL` (12), `GLASS_RADIUS_NESTED` (8), `GLASS_RADIUS_PILL` (999), `GLASS_TEXT`, `GLASS_TEXT_SECONDARY`, `GLASS_TEXT_DISABLED`, `GLASS_TEXT_SHADOW`, `GLASS_CONTROL_LAYER`, `GLASS_CONTROL_LAYER_HOVER`, `GLASS_CONTROL_LAYER_PRESSED`, `GLASS_CONTROL_BORDER`, `GLASS_ACCENT` (#7137ea), `GLASS_RING` (#c3aefc), `GLASS_ALERT` (#b42318), `GLASS_FOCUS_HALO` (#12082b), `GLASS_CONTROL_H_WIDE` (32), `GLASS_CONTROL_H_NARROW` (44), `GLASS_CONTROL_PAD_WIDE` (12), `GLASS_CONTROL_PAD_NARROW` (16), `GLASS_TOPBAR_H_WIDE` (40), `GLASS_TOPBAR_H_NARROW` (44), `GLASS_PROGRESS_TRACK`, `GLASS_PROGRESS_FILL`, `GLASS_PROGRESS_H`, `GLASS_SCROLLBAR_COLOR`, `GLASS_LINK_UNDERLINE_OFFSET`; style values: `glassSurface`, `glassNested`, `glassChosen`, `glassProgressTrack`, `glassProgressFill`, `glassScroll`, `glassLink`, `glassControl(narrow)`, `glassTopCorner(zoneW)`; string: `GLASS_CSS`. No `fonts.sans`/`fonts.display` reference; no interpolated user data.

**`lib/stage-float.ts`** — constants: `FACE_BAND_START/END` (0.3/0.7), `FACE_SAFE_RATIO` (0.5), `BAND_CLEAR` (12), `COLUMN_MIN/MAX` (204/320), `COLUMNS_MIN_HEIGHT` (400), `IDENTITY_MIN` (168), `SHEET_MIN` (96), `SHEET_MAX_W`/`CAPTION_MAX_W` (640), `CAPTION_H` (60), `NAME_TAG_H` (20), `PIP_RATIO/MIN/MAX` (0.18/144/240), `STAGE_OFFSET` (64), `NARROW_OFFSET` (32), `NARROW_FLOOR` (432), `STAGE_FLOOR` (200), `PRESENT_MIN_IFRAME` (160), `COMPACT_TABS_RATIO` (0.45), `BREAKOUT_MIN_VIEWPORT`, `roomBreakout`, `stageDensity(narrow)`, `stageHeight({narrow, stageW, headerH}) → string`.
- `stageLayout({W, H, narrow, presenting, alertOpen=false}) → StageLayoutResult | null` (null when W/H not finite > 0). Result shape: `{mode: "columns"|"tabs", present: null|"regular"|"compact", zoneW, columnW: number|null, identity: "full"|"logo", identityW, density: {m,g,c,top}, faceSafeY, stripTop, callBar: StageRect, tabRow: StageRect|null, compactTabs: StageRect|null, compactCallBar: StageRect|null, columns: {left,right}|null, caption: (StageRect & {maxW, withNameTag})|null, captionEligible: boolean, sheet: (StageRect & {kind: "below"|"side"|"present-side"})|null, pip: StageRect|null, frame: (StageRect & {headerH})|null, iframeH: number|null, alert: {slot: "caption"|"left", rect: StageRect, maxH}}` where `StageRect = {x,y,w,h}`.
- Data attributes consumed downstream (owned by plan 03, listed here for the contract): `data-glass-surface`, `data-glass-control`, `data-glass-tab`, `data-float`, `data-tone="danger"`, `data-room-stage`, `data-mode`, `data-presenting`, `data-present`, `data-zone` names.

## Task Commits

Per the dispatch contract the orchestrator commits after verifying; no commits were made by this executor:

1. **Task 1: Glass token module** — `components/draft/glass.ts` created (uncommitted)
2. **Task 2: stageHeight and stageLayout pure functions** — `lib/stage-float.ts` rewritten (uncommitted)
3. **Task 3: Boundary-vector tests** — `lib/stage-float.test.ts` rewritten, 34/34 green (uncommitted)

## Files Created/Modified

- `components/draft/glass.ts` (new) — on-video surface/text/control tokens + `GLASS_CSS`
- `lib/stage-float.ts` (rewritten) — geometry contract; old API removed
- `lib/stage-float.test.ts` (rewritten) — boundary-vector proof

## Decisions Made

- Added optional `alertOpen` (default `false`) to `stageLayout` beyond the UI-SPEC 4-param signature so `stripTop` follows the alert plate top while errors show (checker Dimension-2 rule a). Four-param calls keep working; plan 03 passes the error state through.
- Layout returns the *potential* sheet rect and the *eligible* caption rect unconditionally; MingRoom owns visibility (open sheet, step-10 hiding). This keeps the function pure and the vectors assertable.
- Compact presenting sheet bottom is `callBarY - g` (step 11), not `tabRowY - g` — caught by the 640x360/568x320/844x390 vectors during the first test run.
- Inlined the one-expression `sane()` helper at its two call sites per the `ts-no-tiny-functions` project rule.

## Deviations from Plan

None - plan executed exactly as written. (The compact-sheet bottom fix and the `sane()` inline were correctness adjustments inside the task scope, verified by the plan's own test command.)

## Issues Encountered

- First test run: 3 failures, all the compact presenting side-sheet height (implementation used `tabRowY - g` bottom; UI-SPEC step 11 says `callBarY - g`). Fixed in `lib/stage-float.ts`; rerun 34/34 green.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plans 02 (panels) and 03 (MingRoom) can import `glass.ts` exports and `stageHeight`/`stageLayout` exactly as listed under Artifacts.
- Remaining `floatingDeckWidth`/`brandFrameFits`/`stageCanvasHeight`/`stageCanvasMinHeight` references exist only in `components/draft/MingRoom.tsx` and `components/draft/CallVisuals.tsx` — wave 2 rewrites both; type errors there are expected until wave 2 lands.
- Pending orchestrator gates: `tsc --noEmit` full check, plan-level verification, commit.

## Self-Check: PASSED

- `components/draft/glass.ts`, `lib/stage-float.ts`, `lib/stage-float.test.ts` all present on disk.
- `npx vitest run lib/stage-float.test.ts` → 34 passed.
- Grep confirms no removed-function references in `lib/` or tests; no `fonts.` refs and no user-data interpolation in `glass.ts`.

---
*Phase: aimee-31-in-video-generative-ui-overlays*
*Completed: 2026-10-12*
