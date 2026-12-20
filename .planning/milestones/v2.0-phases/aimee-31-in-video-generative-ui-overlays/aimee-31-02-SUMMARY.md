---
phase: aimee-31-in-video-generative-ui-overlays
plan: 2
subsystem: ui
tags: [glass, frosted-glass, vitest, ming-room, panels]
requires:
  - phase: aimee-31-01
    provides: glass.ts token module (surface, text, control values + GLASS_CSS)
provides:
  - Restyled glass panels (CallVisuals, OrbitPanels, CallAgenda, CallWhiteboard)
  - Exported PanelShell (keepMounted, bare), BrandPanel, PlanPanel for plan 03
  - Updated lib/call-visuals.test.ts for the new contract
affects: [aimee-31-03 MingRoom stage, aimee-31-04 harness]
actuals:
  tokens: 14194
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [inline CSSProperties glass tokens, data-glass-control buttons with stage-level GLASS_CSS states, exported bare-capable panel shells]
key-files:
  created: []
  modified: [components/draft/CallVisuals.tsx, components/draft/OrbitPanels.tsx, components/draft/CallAgenda.tsx, components/draft/CallWhiteboard.tsx, lib/call-visuals.test.ts]
key-decisions:
  - "ResourceBoard owns the Board empty line; whiteboard stays null-on-empty (no cross-props, no duplicated copy)"
  - "PanelShell/BrandPanel/PlanPanel exported with keepMounted + bare per live P03 agreements"
  - "BrandFrame drops aria-hidden so the full-mode name label is the SR-readable copy"
patterns-established:
  - "Glass panels: glassSurface + padding 12 section, Label 11/600 secondary heading, Body 13/400 content, data-glass-control + glassControl(narrow) buttons"
  - "Strong elements always carry fontWeight 600 (never UA-default 700) on the stage"
requirements-completed: [OVL-02, OVL-06]
coverage:
  - id: D1
    description: "Glass CallVisuals panels (identity plate, Call deck, On the board) with removed props and 11/13/16 + 400/600 typography"
    requirement: "OVL-02"
    verification:
      - kind: unit
        ref: "npx vitest run lib/call-visuals.test.ts (12 tests)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Glass OrbitPanels/Agenda/Whiteboard with PanelShell keepMounted, deleted compact variant, always-stacked whiteboard"
    requirement: "OVL-06"
    verification:
      - kind: unit
        ref: "npx vitest run lib/call-visuals.test.ts (12 tests); tsc --noEmit clean for all four components"
        status: pass
    human_judgment: false
  - id: D3
    description: "Glass legibility over live video frames (contrast table, iOS Safari / Android Chrome backdrop-filter)"
    verification: []
    human_judgment: true
    rationale: "Static markup and computed-style checks cannot prove legibility over a live video frame; needs the plan-04 harness contrast reads plus the human QA script on real browsers and real video."
duration: 25min
completed: 2026-10-12
status: complete
---

# Phase 31 Plan 02: Panels Restyled for Glass Summary

**Four panel components restyled as frosted-glass HUD surfaces on the plan-01 tokens — removed props gone, `Call deck` aria-label, `keepMounted` + `bare` panel shells, always-stacked whiteboard, 12/12 tests green.**

## Performance

- **Duration:** 25 min
- **Started:** 2026-10-12T12:10:00Z
- **Completed:** 2026-10-12T12:35:00Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- `CallVisuals.tsx`: prop-less `BrandFrame` identity plate (mark + `{AGENT} · SI Solutions Architect`, uppercase by CSS, maxWidth 320, no wordmark/tagline, no `aria-hidden`); `GenDeck({scene, narrow, onAsk})` as a plain glass panel with `aria-label="Call deck"`, `Deck` heading, slide title/counter/Previous/Next/Ask-this, polite live body, glass empty state; `ResourceBoard` with glass rows (radius 8), nested expanded detail, and the Board empty line instead of null.
- `OrbitPanels.tsx`: exported `PanelShell` with `keepMounted` (collapsed live-region body stays mounted `.visually-hidden`) and `bare` (sheet rule: heading + expanded body, no toggle); exported `BrandPanel` (About, default collapsed) and `PlanPanel` (Build plan shapes) with `bare` passthrough; 16/600 white titles, 13/600 shape titles, accent badges, white underlined links, new Plan empty copy.
- `CallAgenda.tsx`: glass agenda, `compact` deleted, polite count line unconditional, null agenda renders the not-available empty panel (with its own polite live line) instead of `""`.
- `CallWhiteboard.tsx`: always the stacked layout path with glass ink (ring edges, accent nodes with ring stroke, 11/600 stroked numbers, white labels, no SVG `fontFamily`), glass controls, nested selected detail, BANNED filter untouched, null-on-empty kept.
- `lib/call-visuals.test.ts`: contract-break fixes only — floating/width/pinned cases deleted, `Call deck` + 44px-narrow assertions, all behavior coverage kept; `npx vitest run lib/call-visuals.test.ts` → 12/12 pass.

## Task Commits

Per the wave-2 dispatch contract the orchestrator commits after verifying; no commits were made by this executor:

1. **Task 1: CallVisuals glass restyle and prop changes** — `components/draft/CallVisuals.tsx` rewritten (uncommitted)
2. **Task 2: OrbitPanels, CallAgenda and CallWhiteboard glass restyle** — three files rewritten (uncommitted)
3. **Task 3: Update component tests to the new contract** — `lib/call-visuals.test.ts` rewritten, 12/12 green (uncommitted)

## Files Created/Modified

- `components/draft/CallVisuals.tsx` (rewritten) — glass identity plate, deck, board; `floating`/`floatingWidth` removed
- `components/draft/OrbitPanels.tsx` (rewritten) — glass `PanelShell` + `keepMounted`/`bare`; exported `BrandPanel`/`PlanPanel`; About collapsed by default
- `components/draft/CallAgenda.tsx` (rewritten) — glass agenda; `compact` deleted; null-agenda empty panel
- `components/draft/CallWhiteboard.tsx` (rewritten) — always stacked, glass ink; `data-layout="stacked"`
- `lib/call-visuals.test.ts` (rewritten) — new-contract assertions only
- `.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-02-SUMMARY.md` (this file)

## Decisions Made

- **ResourceBoard owns the Board empty line; whiteboard keeps null-on-empty (design D).** The UI-SPEC gives the Board empty copy for "no items and no whiteboard" and assigns the both-empty line to the whiteboard, but the authored plan-02 interface has no cross-component props, so neither panel can know the other's state. ResourceBoard with 0 items always renders `On the board` + `Nothing on the board yet. {AGENT} adds topics here as you talk.`; a null/empty whiteboard model returns null. Every Board-tab state shows visible text with no duplicated copy and no new props for plan 03 to thread.
- **P03 agreement 1 (recorded): export `BrandPanel`, `PlanPanel`, `PanelShell`.** `OrbitPanels` itself untouched; the two panels render in plan-03's left/right column containers.
- **P03 agreement 2 (recorded): `bare=false` on `BrandPanel`/`PlanPanel`, forwarded to `PanelShell`.** Bare renders heading + expanded body with no toggle (UI-SPEC sheet rule). `PanelShell` stays exported although P03 ended up not needing it (harmless, useful for plan-03 sheets if revisited).
- **P03 agreement 3 (recorded): `BrandFrame` drops `aria-hidden`.** In full mode the visible name label is the only SR-readable copy (caption plate is `aria-hidden`; the name tag exists only in logo mode, which P03 owns locally), so hiding the plate would silence the name for SR users.
- **Call-site shapes held for plan 03:** `GenDeck({scene, narrow, onAsk})`, `CallAgenda({agenda, narrow})`, `ResourceBoard({items, narrow, onAsk, initialOpenId?})`, `CallWhiteboard({scene, narrow, onAsk, initialSelectedId?, initialPinnedIds?})`, `BrandFrame()`.
- **Subordinate metadata renders secondary (`#e0d5ff`), primary content white.** Counters, minutes, `Next:`, status, service lines, facts, open-questions/boundary follow the UI-SPEC secondary list; body copy, titles, values stay white. Both pass the contrast table.
- **Kept `data-layout` on agenda/whiteboard and `aria-label="Resource board"`.** Viewport-derived values preserved for parity; the whiteboard reports the truthful constant `"stacked"`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Restored `meta`/`strong`/`badge` consts clobbered by a mis-ranged patch**
- **Found during:** Task 2 (tsc check of `OrbitPanels.tsx`)
- **Issue:** The `bare`-mode patch used a wrong line range and deleted the shared style consts, leaving 9 `Cannot find name` type errors
- **Fix:** Deleted the orphaned old-function tail, then re-inserted the three consts before `PanelShell`
- **Files modified:** components/draft/OrbitPanels.tsx
- **Verification:** `npx tsc --noEmit -p .` reports zero errors in all owned files; vitest still 12/12

**2. [Rule 3 - Blocking] Renamed test title/negation that referenced removed strings**
- **Found during:** Task 3 (acceptance grep for `floating|compact|Deck beside`)
- **Issue:** New test title contained "floating" and a `not.toContain("Deck beside")` negation — literal violations of the plan acceptance "no test references floating, floatingWidth, compact or Deck beside"
- **Fix:** Renamed to "no absolute positioning"; dropped the negation (the positive `aria-label="Call deck"` assertion covers the rename)
- **Files modified:** lib/call-visuals.test.ts
- **Verification:** grep returns zero hits; 12/12 green

---

**Total deviations:** 2 auto-fixed (1 bug, 1 blocking)
**Impact on plan:** Both required for the plan's own acceptance criteria. No scope creep; no new dependencies; threat mitigations hold (text-only rendering, BANNED guard untouched, no `dangerouslySetInnerHTML`, iframe src untouched).

## Issues Encountered

- **Sibling test files pin the deleted contract (not mine — flagged, not fixed).** `lib/call-agenda-view.test.ts` (4 failures: brand-token colors, null→`""`, 2 compact-variant cases) and `lib/call-whiteboard.test.ts` (2 failures: wide `data-layout="side"`, wide glyph positions) fail against the new UI-SPEC-mandated rendering. Both files are outside this plan's `files_modified` and owned by parallel agents' surface, so per the wave contract they were left untouched. Whoever owns the wave verification (orchestrator / plan 04) should update them to the glass contract. Evidence: `npx vitest run lib/call-whiteboard.test.ts lib/call-agenda-view.test.ts` → 6 failed / 22 passed.
- **Remaining `tsc` errors are all in `components/draft/MingRoom.tsx`** (ExecPhase31P03's active edit: `compact` usage, `floatingWidth`, and an `OrbitPanels` import already switched to `{ BrandPanel, PlanPanel }` per our agreement). Expected per the dispatch contract; they clear when plan 03 lands.
- **Unrelated `compact` props** (`NewsletterForm`, `GuideCard`, `PostCard`) are independent components and were not touched.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 03 can consume the agreed interface exactly as recorded above; P03 confirmed all three agreements plus the two follow-ups and will record them in its own SUMMARY.
- Plan 04 harness updates needed: GenDeck selector `aria-label^="Deck beside"` → `section[aria-label="Call deck"]` (per UI-SPEC component map); one `[aria-label="Call agenda"] [aria-live="polite"]` per cell holds in every agenda state (including the null-agenda empty panel).
- Pending orchestrator gates: full `tsc --noEmit` after plan 03 lands, plan-level verification, commit. (Sibling test files `call-agenda-view`/`call-whiteboard` done in the Test contract updates section below.)

## Self-Check: PASSED

- All five files present on disk; `lib/call-visuals.test.ts` → 12 passed.
- `npx tsc --noEmit -p .` → zero errors in owned files (only MingRoom.tsx, owned by P03).
- grep confirms zero `floating|floatingWidth|compact|Deck beside`, zero `colors.|fonts.`, zero 700 weights, zero 9/10/12/14px sizes in owned files.

## Test contract updates (Main follow-up, 2026-10-12)

Ownership of `lib/call-agenda-view.test.ts` and `lib/call-whiteboard.test.ts` transferred from the wave-verification flag to this plan. No source changes needed except test updates — the narrow 44px targets were already correct via `glassControl(true)` (`height: 44`, not `min-height`), so item 5 was an assertion update, not a product fix.

| # | Test | Disposition | Reason |
|---|------|-------------|--------|
| 1 | agenda-view "uses brand tokens and marks both layouts" → "marks both layouts" | updated | Dropped `#7137ea`/`white`/`line` styling pins; kept the `data-layout="stacked"/"side"` contract assertions plus the `Call agenda` heading |
| 2 | agenda-view "renders empty markup without data" → "renders the not-available empty state without data" | updated | Null agenda now renders the UI-SPEC empty panel; asserts `aria-label="Call agenda"` + "The agenda appears once the call is under way." on narrow and wide |
| 3 | agenda-view compact "keeps phase and count in the live region…" | deleted | `compact` variant deleted by the UI-SPEC; implementation-detail pin with no surviving contract |
| 4 | agenda-view compact "drops the minutes part…" + compact "renders empty markup…" | deleted | Same: deleted variant, no surviving contract |
| 5 | whiteboard "marks narrow and wide layouts…" → "stacks every layout with 44px targets on narrow" | updated | Panel is always stacked (`data-layout="stacked"` both densities); 44px narrow targets verified present via `height:44px` (glassControl), wide asserts their absence. No product change required |
| 6 | whiteboard "draws one glyph per node at the layout points" | updated | Now asserts against `whiteboardPoints(4, true)` (the rendered stacked layout) with both `cx` and `cy` coordinates instead of the old wide numbers |

**Verification:** `npx vitest run lib/call-agenda-view.test.ts lib/call-whiteboard.test.ts lib/call-visuals.test.ts` → 3 files, 37/37 pass. `npx tsc --noEmit -p .` → zero errors in both test files. grep → zero `compact` references in owned components and tests.

## Glass-surface hook (harness sweep follow-up, 2026-10-12)

Added the bare `data-glass-surface` attribute to all 9 elements spreading `glassSurface` — `CallVisuals.tsx` BrandFrame plate + 2 deck + 2 board sections (5), `CallAgenda.tsx` 2 sections, `CallWhiteboard.tsx` 1 section, `OrbitPanels.tsx` PanelShell section (1). Styles unchanged. `npx vitest run lib/call-visuals.test.ts lib/call-agenda-view.test.ts lib/call-whiteboard.test.ts` → 37/37 pass. MingRoom-side hooks belong to ExecPhase31P03.

---
*Phase: aimee-31-in-video-generative-ui-overlays*
*Completed: 2026-10-12*
