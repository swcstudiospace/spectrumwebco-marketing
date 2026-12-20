---
phase: 23-reactive-genui-whiteboard-and-branded-call-stage
plan: 01
subsystem: meeting-room-genui
tags: [genui, whiteboard, ai-sdk, branded-deck, ming-room]
requires: [22-build-plan-scene-model, 22-discovery-checklist]
provides: [scene-focus-selection, call-whiteboard, token-branded-deck]
affects: [24-attendee-pdf]
tech-stack:
  added: []
  patterns: [enums-only-structured-output, catalogue-fallback, static-markup-component-tests]
key-files:
  created:
    - components/draft/CallWhiteboard.tsx
    - lib/call-whiteboard.test.ts
    - lib/call-visuals.test.ts
  modified:
    - lib/call-scene.ts
    - lib/call-scene-ai.ts
    - lib/call-scene-ai.test.ts
    - app/api/meetings/genui/route.ts
    - app/api/meetings/genui/route.test.ts
    - components/draft/CallVisuals.tsx
    - components/draft/MingRoom.tsx
decisions:
  - "Focus selection rides the scene as optional sceneModel/focus fields; existing builders and guards untouched"
  - "Pattern/node allowlists derive per-request from the attached scene-model scene, never from the model"
  - "Whiteboard pin state stays local useState with initial props as the static-markup test seam"
  - "Plain img (with justified disable) for the 22x24 email logo instead of next/image remote config"
metrics:
  duration: ~30m
  completed: 2026-10-11
  tasks: 4
  commits: 5
status: complete
actuals:
  tokens: 42000
  tasks: 4
  commits: 5
---

# Phase 23 Plan 01: Reactive GenUI Whiteboard and Branded Call Stage Summary

AI SDK structured output selects among allowlisted scene elements, the whiteboard renders the scene-model diagram as interactive SVG, and the deck plus brand frame carry the email tokens on narrow and wide paths.

## What changed

**Task 1 — Enums-only scene focus (`19619e0`, `45fac5e`)**
- `lib/call-scene.ts`: `CallScene` gains two optional data-only fields — `sceneModel?: BuildPlanScene` (imported Phase 22 type, never redefined) and `focus?: SceneFocus` (plan/pattern/alternative/nodes/checklist/chapter). `buildCallScene`, `applyEmphasis`, `sceneIsSafe` and `sceneStrings` are byte-identical in behaviour.
- `lib/call-scene-ai.ts`: new exported `applyFocus(scene, focus)` validates each value against allowlists (five `BUILD_PLANS` ids, scene-model patterns/nodes, `a`/`b`/null, checklist -1..7, `CAMERA_CHAPTERS` slugs), drops unknowns with the rest still applying, and carries the pick as `source: "model"` through the same `sceneIsSafe` guard. `refineCallScene(scene, lines)` keeps its signature, key check, 6-line/200-char caps, BANNED exclusion, untrusted-transcript instructions and 4000ms race; the Focus schema is enums/numbers/arrays-of-enums only (`z.never` when an allowlist is empty) and the prompt lists the per-request allowlists.
- `app/api/meetings/genui/route.ts`: reads `buildPlanScene(plan.id, card)` (Phase 22 module imported, not edited) and attaches the non-null scene as `scene.sceneModel` before refinement. Token check, null-on-error card load, plan-first resolution, 8-line cap and safety guard unchanged.
- Tests: focus carry, unknown-id filtering, no-sceneModel narrowing, timeout fallback, non-object focus; route sceneModel attach/omit (unknown plan, Convex-down catalogue scene, banned-card block).

**Task 2 — Interactive whiteboard (`0ceb069`)**
- `components/draft/CallWhiteboard.tsx`: renders `scene.sceneModel` (or `buildPlanScene(scene.planId)`) nodes as real buttons (44px targets on narrow, aria-label/pressed), edges as SVG lines with a visually-hidden text list, tap-for-role in an `aria-live` region, pin-to-first with marker, and `Ask Ming` via `whiteboardAskText(label)` (`Can we look at <label>?`), absent when `onAsk` is null. BANNED-tripping nodes/edges are dropped; imports are React, scene model, BANNED pattern and content tokens only.
- `lib/call-whiteboard.test.ts`: 8 static-markup tests (node buttons, role reveal, pin reorder, ask channel + null, banned drop, null scene, narrow/wide, layout helper).

**Task 3 — Token-branded visuals (`f3dcbc7`, `45fac5e`)**
- `components/draft/CallVisuals.tsx`: every hex replaced with `emails/theme.ts` tokens, display/sans stacks applied, `BrandFrame` shows `brand.logo` + `site.brand`/`site.tagline` (plain `img` with a justified `no-img-element` disable — a fixed 22x24 email asset). New exported `deckSignature` folds beats, plan, shape choice, board ids, chapter and focus into the deck reset; `SlideBody` exported for the case-slide test. Case rendering stays consented-only via `caseStudyForPlan`.
- `lib/call-visuals.test.ts`: token-brand markup, signature movement on beat/plan/shape/chapter/focus change, floating caps vs normal flow, narrow 44px nav, empty-catalogue silence plus consented/unconsented/banned study rows.

**Task 4 — Room wiring (`ce947a5`)**
- `components/draft/MingRoom.tsx`: mounts `<CallWhiteboard scene narrow onAsk>` in normal flow below the chapter stage (wide) and below the narrow deck (390px path), from the same scene object as `GenDeck`, rendering nothing when scene is null. Daily lifecycle, tracks, transcript, chapter and join flows untouched. Covered by Tasks 2–3 tests plus lint; no new test file per the plan.

## Test evidence

- Targeted: `lib/call-scene-ai.test.ts` + `app/api/meetings/genui/route.test.ts` + `lib/call-whiteboard.test.ts` + `lib/call-visuals.test.ts` → 31 passed.
- Full `npm test` → 58 files, 746 tests, all green.
- `npm run lint` → 0 errors; 4 warnings, all pre-existing unused `eslint-disable` directives in untracked `convex/_generated/`.
- Greps: no `z.string` in the AI module; no Tavus/Daily in the whiteboard; zero hex literals in the touched components; brand/tagline/logo from token imports; `CASE_STUDIES` untouched and empty.
- Not run per assignment rules: `npm run build` (orchestrator runs it once afterwards).

## Deviations from Plan

None — plan executed exactly as written, with two auto-fixed edit slips (a dropped import and a JSX span, both caught by tests/lint before committing) and one rule-driven adjustment (plain `img` + disable instead of `next/image`, which would need remote config for the logo URL).

## Foreign failure (not mine, resolved by owner)

- Full-suite run surfaced 4 failures in `app/api/tavus/webhook/route.test.ts`: `ReferenceError: voiceRecapEmail is not defined` at `lib/meetings.ts:105`, landed with peer commit `7f006a2` (Phase 24). Re-ran once in isolation to confirm, flagged to Exec24, did not touch the file. Peer restored the import in `c36511a`; final full suite is green.

## Known Stubs

None. No TODOs, placeholders, or unwired copy.

## Threat Flags

None. No new endpoints, auth paths, or schema changes; the model writes no free text and transcript text never enters a response (asserted).

## Self-Check: PASSED

Summary file on disk; all eight plan commits present (19619e0, 0ceb069, f3dcbc7, ce947a5, 45fac5e, 1befabf, 1e60bb8, e3e9843); only plan-scoped files committed.

## Review fixes (23-REVIEW.md, 4 HIGH + cheap INFO)

- **HIGH-01 — focus selection now renders (`1e60bb8`).** Every focus field drives the screen from catalogue text keyed by the validated id: the whiteboard shows `Talking about: <plan title>` (via `lookupPlan`), pattern chips with an `On the call` marker, `Up next: <checklist question>` (via `DISCOVERY_CHECKLIST`), and `Chapter on the call: <title>` (via allowlisted `chapterSlug`/`chapterTitle`); focused nodes sort after pins with the `On the call` badge; the deck shapes slide marks the focused alternative. Hand-built out-of-allowlist values resolve to nothing and render nothing. Covered by new static-markup tests.
- **HIGH-02 — pins/selection revalidated on scene change (`1e60bb8`, `e3e9843`).** Exported pure `revalidateSelection` (stable-ref bail, unit-tested) applied as a render-phase adjustment keyed on the node id list — same pattern as the deck signature reset — after the lint rule rejected the effect form.
- **HIGH-03 — node glyphs (`1e60bb8`).** One numbered circle plus label per node at its layout point inside the SVG (`aria-hidden`; buttons stay the operable targets), so every edge visibly terminates; hidden edge list gains `clip-path: inset(50%)` (IN-03).
- **HIGH-04 — hydration (`1e60bb8`, `e3e9843`).** `useNarrow` now reads `useSyncExternalStore` with a `false` server snapshot: the first client render matches the served wide tree and mobile shifts in an update. Reworked from a mounted flag after the lint rule rejected setState-in-effect.
- **IN-01/IN-02 (`1e60bb8`).** `ResourceBoard` open row follows the item list (render-phase correction, keeps the visitor's row while it exists); node buttons use `aria-current` (pins keep `aria-pressed`).
- **IN-04 skipped:** projecting `sceneModel` would change the genui response shape; left as is.
- Verification: 38 targeted tests green; lint 0 errors (4 pre-existing `convex/_generated` warnings). Full `npm test` shows 6 failures in `convex/meetings.test.ts` + `lib/meetings-attendee.test.ts` — Phase 24 in-flight edits in the shared tree (uncommitted at review time), none in this plan's files; flagged, not touched. `npm run build` not run per instruction (Exec24 owns the concurrent plan.pdf type errors).
