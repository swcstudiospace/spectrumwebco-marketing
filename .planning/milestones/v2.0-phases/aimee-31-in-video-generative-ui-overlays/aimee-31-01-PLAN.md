---
phase: 31
plan: 1
type: execute
wave: 1
depends_on: []
files_modified:
  - components/draft/glass.ts
  - lib/stage-float.ts
  - lib/stage-float.test.ts
autonomous: true
requirements:
  - OVL-02
  - OVL-03
  - OVL-07
---

<objective>
Shared contract for the in-video room: one glass token module and the pure stage geometry functions with boundary-vector tests. Plans 02 and 03 build against these exports in parallel.

Purpose: Every overlay uses identical surface, text and control values, and every zone rect comes from tested pure functions, so parallel executors cannot drift apart.
Output: components/draft/glass.ts, rewritten lib/stage-float.ts and lib/stage-float.test.ts.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-CONTEXT.md
@.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-UI-SPEC.md
@lib/stage-float.ts
@lib/stage-float.test.ts
@components/draft/MingRoom.tsx
@components/draft/CallVisuals.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Glass token module</name>
  <files>components/draft/glass.ts</files>
  <read_first>UI-SPEC On-Video Glass Tokens (surface table, controls table, box-shadow composition, contrast proof); MingRoom.tsx barBtn constant; emails/theme.ts token names</read_first>
  <action>Create components/draft/glass.ts exporting the surface values as inline CSSProperties (tint rgba(15,10,31,0.70), backdrop blur 16px saturate 140 percent with Webkit prefix, 1px rgba(255,255,255,0.24) border, radii 12/8/999, shadow 0 8px 24px -12px rgba(0,0,0,0.5), text #ffffff, textSecondary #e0d5ff, textDisabled rgba(255,255,255,0.55), textShadow aid, nested-block/chosen-shape border styles, agenda progress track/fill, thin scrollbar colors, white underlined links), the control shape values (pill 999 vs row 8, heights 32 wide / 44 narrow, inline padding 12 wide / 16 narrow, narrow top-corner wrap rules with maxWidth zoneW and minHeight 44), and one exported GLASS_CSS static string built from the same constants covering default/hover/pressed/selected/alert/disabled/focus-visible states per the controls table, the three-slot box-shadow composition via --glass-ring/--glass-halo/--glass-lift custom properties, data-float lift, the two-tone focus ring, control-only transition 120ms with a prefers-reduced-motion none rule, and badge styles. GLASS_CSS interpolates constants only, never props, arguments or user data. Set fontFamily inherit on overlay text; do not reference fonts.sans or fonts.display. Per D-glass in CONTEXT (frosted glass, one shared token module, inline CSSProperties convention, no new dependency).</action>
  <acceptance_criteria>glass.ts exports surface, text and control values plus GLASS_CSS; every color, radius, height and padding matches the UI-SPEC token tables; no fonts.sans/fonts.display reference; no interpolated user data in GLASS_CSS.</acceptance_criteria>
  <verify>
    <automated>npx tsc --noEmit -p .</automated>
    <fails_when>TypeScript reports missing exports, type errors in glass.ts, or stale imports elsewhere.</fails_when>
  </verify>
  <done>Token module compiles; plans 02 and 03 import it.</done>
</task>

<task type="auto">
  <name>Task 2: stageHeight and stageLayout pure functions</name>
  <files>lib/stage-float.ts</files>
  <read_first>UI-SPEC Stage and Zone Geometry (constants table, stageHeight rules, stageLayout steps 1-13, invariants, checker rules a and b); current lib/stage-float.ts; MingRoom.tsx useStageWidth, headerOffset, BREAKOUT_MIN_VIEWPORT usage</read_first>
  <action>Rewrite lib/stage-float.ts keeping FACE_BAND_START 0.3 and FACE_BAND_END 0.7 and BREAKOUT_MIN_VIEWPORT plus roomBreakout unchanged, and adding the UI-SPEC constants (FACE_SAFE_RATIO 0.5, BAND_CLEAR 12, COLUMN_MIN 204, COLUMN_MAX 320, COLUMNS_MIN_HEIGHT 400, IDENTITY_MIN 168, SHEET_MIN 96, SHEET_MAX_W 640, CAPTION_MAX_W 640, CAPTION_H 60, NAME_TAG_H 20, PIP_RATIO 0.18 with PIP_MIN 144 and PIP_MAX 240, STAGE_OFFSET 64, NARROW_OFFSET 32, NARROW_FLOOR 432, STAGE_FLOOR 200, PRESENT_MIN_IFRAME 160, COMPACT_TABS_RATIO 0.45, wide density m 12 g 12 c 32 top 40, narrow density m 8 g 8 c 44 top 44). Implement stageHeight({narrow, stageW, headerH}) returning the narrow min(calc(100svh minus headerH plus 32), max(432px, 62svh)) rule and the wide min(stageW times ratio, max(200px, calc(100svh minus headerH plus 64))) rule with ratio 9/16 at stageW at or above 760 else 3/4, and stageLayout({W, H, narrow, presenting}) returning null for unusable W/H and otherwise the mode (columns iff not narrow, not presenting, zoneW at or above 204, H at or above 400), columnW, identity full/logo, callBarY, tabRowY, faceSafeY, caption rect and eligibility, below/side sheet rects, PiP rect, regular vs compact presenting frame rects with iframeH, compact controls-row split via COMPACT_TABS_RATIO, alert-plate slot and stripTop, applying checker rule (a) stripTop is the alert plate top while it shows and rule (b) compact presenting always uses the left-zone alert slot. Remove floatingDeckWidth, brandFrameFits, stageCanvasHeight and stageCanvasMinHeight. Do not touch MingRoom.tsx or CallVisuals.tsx imports here; plans 02 and 03 remove those call sites.</action>
  <acceptance_criteria>stageHeight and stageLayout implement every UI-SPEC geometry step; removed functions are gone from the module; roomBreakout and BREAKOUT_MIN_VIEWPORT unchanged.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/stage-float.test.ts</automated>
    <fails_when>Vitest fails because task 3 tests are not yet rewritten; after task 3 it must pass.</fails_when>
  </verify>
  <done>Geometry functions match the contract; old API removed.</done>
</task>

<task type="auto">
  <name>Task 3: Boundary-vector tests for the new geometry</name>
  <files>lib/stage-float.test.ts</files>
  <read_first>UI-SPEC boundary test vectors table and invariants; lib/stage-float.ts from task 2</read_first>
  <action>Rewrite lib/stage-float.test.ts to cover every UI-SPEC boundary vector (1440x900, 1280x720, 1024x768, width edge 760 in/out, height edge 400 in/out, IDENTITY_MIN 640 in / 639 out, SHEET_MIN 592x416 in / 592x415 out, 768x1024 tablet, 390x844, 360x740, 640x360, 568x320, 844x390 landscape, the five regular presenting vectors, the three compact presenting vectors, unusable 0/-10/NaN returning null) asserting the exact rects the table lists, plus the four invariants on every vector (band rule with presenting exemptions and stripTop, no sheet or alert plate intersecting PiP, iframeH at or above 160 on presenting vectors, call bar inside the stage). Delete tests pinning floatingDeckWidth, brandFrameFits, stageCanvasHeight and stageCanvasMinHeight. Keep roomBreakout tests. No source-text assertions; only pure-function vectors.</action>
  <acceptance_criteria>Every UI-SPEC vector asserted with its table rects; all four invariants checked per vector; no test references a removed function.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/stage-float.test.ts</automated>
    <fails_when>Any vector rect, invariant, or null case fails, or a removed-function import remains.</fails_when>
  </verify>
  <done>Geometry proven at the boundaries; harness checks the pixels later.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Test fixtures → assertions | Fixture widths only; no user or model text enters these files |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-31-01 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
| T-31-02 | Information disclosure | GLASS_CSS string | low | accept | Static constant from module constants only; no interpolated user, transcript or model data |
</threat_model>

<verification>
npx vitest run lib/stage-float.test.ts passes; npx tsc --noEmit -p . passes; grep for floatingDeckWidth, brandFrameFits, stageCanvasHeight, stageCanvasMinHeight returns hits only in MingRoom.tsx and CallVisuals.tsx (removed by plans 02/03) and their tests.
</verification>

<success_criteria>
glass.ts exports the full token set; stageHeight/stageLayout pass every boundary vector; removed functions have no remaining references in lib or tests.
</success_criteria>

<output>
Create `.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- components/draft/glass.ts (new): single source for on-video surface, text and control styles plus the GLASS_CSS string.
- lib/stage-float.ts (rewritten): stageHeight/stageLayout contract; removed-function call sites in MingRoom.tsx and CallVisuals.tsx are plans 02/03.
- lib/stage-float.test.ts (rewritten): boundary-vector proof for the geometry.
- Interface consumed downstream: glass.ts export names and values; stageLayout input/output shape and null rule; data attributes data-glass-surface, data-glass-control, data-glass-tab, data-float, data-tone danger, data-room-stage, data-mode, data-presenting, data-present, data-zone names.

## must_haves

truths:
  - Every overlay surface uses tint rgba(15,10,31,0.70) with blur 16px saturate 140 percent, so white text keeps at least 4.68 contrast on a worst-case white frame.
  - The central 40 percent band stays clear above the bottom strip outside presenting; columns never cross it.
  - stageLayout returns null for unusable widths and tabs-mode insets apply, so nothing can cross the band before measurement.
  - While the alert plate shows, stripTop is the alert plate top, so the band rule holds.
  - Compact presenting always puts the alert plate in the left zone.
artifacts:
  - components/draft/glass.ts exists with surface, text, control values and GLASS_CSS.
  - lib/stage-float.ts exports stageHeight and stageLayout and no longer exports floatingDeckWidth, brandFrameFits, stageCanvasHeight or stageCanvasMinHeight.
  - lib/stage-float.test.ts asserts every UI-SPEC boundary vector and the four invariants.
key_links:
  - glass.ts export names to plan 02/03 imports.
  - stageLayout output shape to MingRoom zone rects in plan 03.
