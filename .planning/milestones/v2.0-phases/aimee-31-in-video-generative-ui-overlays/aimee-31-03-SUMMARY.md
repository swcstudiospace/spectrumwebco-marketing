---
phase: aimee-31-in-video-generative-ui-overlays
plan: 3
subsystem: ui
tags: [ming-room, stage-layout, glass-overlays, presenting, pip, captions, vitest, tsc]
requires:
  - phase: aimee-31-in-video-generative-ui-overlays
    provides: glass.ts token module and stageHeight/stageLayout geometry contract (plan 01)
  - phase: aimee-31-in-video-generative-ui-overlays
    provides: restyled glass panels with new prop shapes (plan 02, landed in-tree during this execution)
provides:
  - Single in-video stage branch in MingRoom (zones, tab row and sheets, sticky root, captions, transcript panel, presenting/compact with PiP, alert plate, call-bar group, contract copy)
  - Track-attachment effect keyed on presenting (PiP always gets Ming's camera while presenting)
  - camera-deck.ts position-comment reword (no logic change)
affects: [aimee-31-04 harness checks and docs]
actuals:
  tokens: 15068
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [single stage branch with absolute zones from stageLayout, disclosure-button tab row, hidden-vs-visually-hidden panel wrappers, same column containers across modes]
key-files:
  created: []
  modified: [components/draft/MingRoom.tsx, lib/camera-deck.ts]
key-decisions:
  - "MingRoom-owned RoomPanel/ChaptersPanel/NotesPanel/TranscriptPanel headers instead of importing PanelShell: sheets need a bare (no-toggle) mode and PanelShell always renders its toggle"
  - "BrandPanel/PlanPanel consumed as separate named exports with optional bare (coordinated with plan-02 agent, confirmed twice)"
  - "Identity logo mode rendered locally in MingRoom (square glass plate + visually-hidden name); BrandFrame stays full-only, peer drops its aria-hidden so the full-mode name reads once"
  - "WIDE_QUERY inlined at 1100px: wave 1 removed BREAKOUT_MIN_VIEWPORT from lib/stage-float.ts"
requirements-completed: [OVL-01, OVL-03, OVL-04, OVL-05, OVL-06]
coverage:
  - id: D1
    description: "Single stage branch with every zone inside the stage rect (identity, close, columns/sheet, tabs, caption, alert, callbar, pip, frame)"
    requirement: "OVL-01"
    verification:
      - kind: other
        ref: "grep banned refs (floatingDeckWidth, brandFrameFits, stageCanvasHeight, stageCanvasMinHeight, aside, floatingWidth, ChapterStage, pinStage, Deck beside, Close the room, under/beside the video): no hits"
        status: pass
      - kind: other
        ref: "npx tsc --noEmit -p . passes with zero errors"
        status: pass
    human_judgment: false
  - id: D2
    description: "Presenting/compact presenting with Ming in PiP; track effect keyed on presenting; stage geometry vectors green"
    requirement: "OVL-05"
    verification:
      - kind: unit
        ref: "npx vitest run lib/stage-float.test.ts (34/34 pass)"
        status: pass
    human_judgment: true
    rationale: "PiP-track attachment and resize/call survival need a live Daily session plus the plan-04 harness PiP-track and QA_RESIZE evidence; unit vectors prove geometry only"
  - id: D3
    description: "Caption plate (latest line only), transcript panel (role=log, follow-unless-scrolled-up), alert plate, call-bar group and contract copy"
    requirement: "OVL-06"
    verification:
      - kind: other
        ref: "npx tsc --noEmit -p . passes with zero errors; copy strings match the UI-SPEC table verbatim"
        status: pass
    human_judgment: false
duration: 20min
completed: 2026-10-12
status: complete
---

# Phase 31 Plan 03: MingRoom Restructure Summary

**Whole room moved inside Ming's video: one measured stage branch with glass zones, tab row and sheets, sticky narrow root, captions, transcript panel, presenting/compact PiP, alert plate and call-bar group.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-10-12T12:12:00Z
- **Completed:** 2026-10-12T12:32:08Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- `components/draft/MingRoom.tsx` rewritten around a single stage branch: the stage measures its own width and height (`useStageSize`, ResizeObserver in a layout effect before paint), sizes with `stageHeight({narrow, stageW, headerH})`, and lays out with `stageLayout({W, H, narrow, presenting, alertOpen})`. Pinned/unpinned duplicate branches, the `<aside>` orbit column, the in-flow fallbacks, the post-room Transcript section (while a session exists) and the dead props (`floating`, `floatingWidth`, `compact` agenda variant) are gone.
- Zones per contract: identity plate top-left (full `BrandFrame`, logo-only square plate with visually-hidden name, name-only in compact), Close room / Cancel joining top-right (single labels at every width, narrow wrap via `glassTopCorner`), left column (Call agenda, Chapters, Live transcript, Room notes, About) and right column (Deck, Build plan shapes, On the board, On the whiteboard) in columns mode, one-at-a-time sheet from the seven-tab disclosure row in tabs mode, caption/alert in the bottom strip, call-bar group, PiP, chapter frame.
- Presenting: shared slide wins over chapter; regular glass frame (padding 8, Hide chapter + ellipsized title header, allowlisted `/ming/presentations/<slug>.pdf` iframe) or compact frameless frame in short landscape with floating Hide chapter and tabs folded into the call-bar row. Track effect attaches screen/camera/nothing to the main element and always gives the mounted PiP Ming's camera while presenting; audio element never unmounts during the session.
- Captions (latest line only, name tag in logo mode, interim/interrupted styling, waiting/joining note while her video is missing), transcript panel (role=log, 90px follow rule, nested glass blocks, reworded privacy note), alert plate (caption slot or left zone, max 4 lines with internal scroll, keyboard-scrollable region), call bar (`Call controls` group, `data-tone="danger"` pressed states from GLASS_CSS only), and every copy string from the contract table. Focus rules (manual-pick to frame Hide, cue never steals, Hide back to chip/tab, Escape closes sheet to its tab), join scroll-into-view, polite live regions and the phase-30 SI copy kept.
- `lib/camera-deck.ts`: one comment reworded ("ChapterStage stays the fallback under the video" → chapter frame fills the stage with Ming in picture-in-picture); no logic change.

## Task Commits

Per the dispatch contract the orchestrator commits after verifying; no commits were made by this executor:

1. **Task 1: Single stage branch with zones, tabs and sticky root** — `components/draft/MingRoom.tsx` stage/columns/tabs/sheet structure (uncommitted)
2. **Task 2: Presenting, PiP and track attachment** — frame variants, PiP, track effect + `lib/camera-deck.ts` comment (uncommitted)
3. **Task 3: Captions, transcript panel, alert plate, call bar and copy** — caption/alert/call-bar/copy, outer-return and join-card updates (uncommitted)

## Files Created/Modified

- `components/draft/MingRoom.tsx` — single stage branch renderRoom; new `useStageSize`, `RoomPanel`, `ChaptersPanel`, `NotesPanel`, `TranscriptPanel`, tab map, focus refs/effects; track effect on presenting; sticky `data-room-root`; contract copy
- `lib/camera-deck.ts` — one comment line reworded, no logic change

## Final data attributes and visible labels (for the plan-04 harness)

- Root: `data-room-root` (sticky `top: headerH` on narrow while a session exists).
- Stage: `section[aria-label="Video call with Ming"]`, `data-room-stage`, `data-mode="columns|tabs"`, `data-presenting="true|false"`, `data-present="regular|compact"` (presenting only).
- Zones: `data-zone="identity|close|column-left|column-right|sheet|caption|alert|tabs|callbar|pip|frame"`.
- Glass: `data-glass-surface`, `data-glass-control`, `data-glass-tab`, `data-float`, `data-tone="danger"`; one `<style>{GLASS_CSS}</style>` inside the stage.
- Tab row: `role="group" aria-label="Room panels"`, tabs Agenda · Deck · Plan · Board · Chapters · Transcript · About (`aria-expanded`, `aria-controls`: `room-panel-agenda`, `room-panel-deck`, `room-panel-plan`, `room-panel-board room-panel-whiteboard`, `room-panel-chapters`, `room-panel-transcript`, `room-panel-notes room-panel-about`).
- Panel wrappers always mounted with ids `room-panel-agenda|deck|plan|board|whiteboard|chapters|transcript|notes|about`.
- Column groups: `role="group" aria-label="Agenda, chapters and transcript"` / `"Deck, plan and board"`.
- Call bar: `role="group" aria-label="Call controls"`, buttons Leave · Mute/Unmute · Camera off/on.
- Close: `Close room` (joined) / `Cancel joining` (joining); frame/panel: `Hide chapter`.
- PiP: `aria-label="Video of Ming"`. Transcript: `section[aria-label="Live transcript"]` + `role="log" aria-label="Live transcript of your call with Ming"`. Alert: `role="region" aria-label="Room alerts"`, lines `role="alert"`. Identity/caption name: `Ming · SI Solutions Architect`.
- Panel headings: Call agenda · Chapters · Live transcript · Room notes · About Spectrum Web Co · Deck · Build plan shapes · On the board · On the whiteboard.

## Decisions Made

- MingRoom-owned panel headers (`RoomPanel`) instead of importing peer's `PanelShell`: sheets must render heading + expanded body with no toggle, and `PanelShell` always renders its toggle. Same glass tokens/typography so headers match visually.
- `BrandPanel` / `PlanPanel` consumed as separate named exports with optional `bare` (sheet mode), plus `BrandFrame` prop-less with no `aria-hidden` (full-mode name is the only SR-readable copy) — proposed to `ExecPhase31P02`, confirmed twice, recorded here.
- Identity logo mode handled locally in MingRoom; peer keeps `BrandFrame` full-only.
- `WIDE_QUERY` inlined at 1100px: wave 1 removed `BREAKOUT_MIN_VIEWPORT` from `lib/stage-float.ts` (verified the old value from git HEAD before inlining).
- `compact`/`compactTabs`/`compactCallBar`/`present="compact"` names stay: they are `stageLayout` contract values (`StageLayoutResult.present`), not the removed CallAgenda `compact` variant — no `compact=` prop is passed anywhere.
- Deck/Board empty fallbacks in MingRoom render only when `scene` is null; populated-but-empty states are peer components' empty lines.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Restored `sharing` declaration clobbered by a range edit**
- **Found during:** Task 1 (self-review before verification)
- **Issue:** A `PUT N.=M` edit replaced the `const sharing = screen !== "off"` line instead of inserting after it (same for `leaveRef`, caught immediately)
- **Fix:** Re-inserted both lines with gap inserts; re-ran tsc to confirm
- **Files modified:** components/draft/MingRoom.tsx
- **Verification:** `npx tsc --noEmit -p .` passes with zero errors

**2. [Rule 3 - Blocking] Inlined removed `BREAKOUT_MIN_VIEWPORT`**
- **Found during:** Task 1 (tsc triage)
- **Issue:** Wave 1 removed `BREAKOUT_MIN_VIEWPORT` from `lib/stage-float.ts`; the old import broke the build
- **Fix:** `WIDE_QUERY` hardcoded to `(min-width: 1100px)` with a comment citing the removal; old value verified from git HEAD (1100)
- **Files modified:** components/draft/MingRoom.tsx
- **Verification:** `npx tsc --noEmit -p .` passes; `useWide`/breakout behavior unchanged

**3. [Rule 3 - Blocking] Moved `modeRef` declaration above the layout derivation**
- **Found during:** Task 1 (tsc triage: used before declaration)
- **Issue:** The derivation block assigns `modeRef.current = mode` but the `useRef` declaration sat further down
- **Fix:** Declaration moved next to the derivation (hook order static, all unconditional)
- **Files modified:** components/draft/MingRoom.tsx
- **Verification:** `npx tsc --noEmit -p .` passes

**4. [Rule 2 - Missing critical] Added missing `glassScroll` import**
- **Found during:** Task 1 (tsc triage)
- **Issue:** Column/sheet/alert scroll styles spread `glassScroll`, which was never imported
- **Fix:** Added to the glass import
- **Files modified:** components/draft/MingRoom.tsx
- **Verification:** `npx tsc --noEmit -p .` passes

---

**Total deviations:** 4 auto-fixed (1 bug, 2 blockers, 1 missing critical — all edit-mechanical, no scope change).
**Impact on plan:** All required for a compiling stage; no behavior beyond the plan.

## Issues Encountered

- Plan-02 and plan-04 agents landed in the shared tree mid-execution (CallVisuals/OrbitPanels/CallAgenda/CallWhiteboard restyles, harness/docs). The final `tsc` run therefore verifies my file against the real new panel contracts, not the old ones — zero errors. Cross-plan interfaces (`BrandPanel`/`PlanPanel`/`bare`, `GenDeck({scene, narrow, onAsk})`, `CallAgenda({agenda, narrow})`, `BrandFrame()` prop-less) match what the peer implemented.
- The plan's `compact` grep cannot return zero hits: `present === "compact"`, `compactTabs`/`compactCallBar` are `stageLayout` contract values required by the UI-SPEC. No removed-variant usage remains.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 04 (harness + docs) can select on the data attributes and labels listed above; PiP-track and QA_RESIZE survival evidence is its deciding proof (recorded as coverage D2, human judgment required).
- Pending orchestrator gates: wave verify (build/lint/harness), commit.
- Known limitation: before first measurement (server render / first paint) the room renders the tabs fallback with CSS insets and no sheet; Deck/Board fallbacks cover only the null-scene case.

## Self-Check: PASSED

- `components/draft/MingRoom.tsx`, `lib/camera-deck.ts` modified on disk; SUMMARY written at `.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-03-SUMMARY.md`.
- `npx vitest run lib/stage-float.test.ts` → 34/34 pass.
- `npx tsc --noEmit -p .` → zero errors.
- Grep for removed refs/banned wording in owned files → no hits; `compact` hits are layout-contract values only.

## Post-Gate Fix (orchestrator lint gate, 2026-10-12)

- `react-hooks/refs` error: `modeRef.current = mode` wrote a ref during render. Fixed by writing it in the file's hydration-safe `useIsoLayoutEffect` (before paint); the sole reader (Hide-chapter passive focus effect) never sees a stale mode. Behavior unchanged. Verified: `npx eslint components/draft/MingRoom.tsx` 0 errors, `npx tsc --noEmit -p .` zero errors. Only `components/draft/MingRoom.tsx` touched; no commit (orchestrator owns commits).

## Post-Gate Fix 2 (orchestrator harness sweep, 2026-10-12)

- Keyboard order (OVL-06): the `data-zone="tabs"` group moved above the sheet/column containers in DOM (`{mode === "tabs" ? … : null}` immediately before the containers fragment, so the null keeps the containers at a stable child index in columns mode and panels never remount on a switch). Visual position unchanged (all zones absolute). Compact keeps tab group → sheet → call bar. Verified: eslint 0 errors, tsc zero errors.
- Empty main video label: while a chapter holds the stage (`presenting && !sharing`) the trackless main `<video>` is now `aria-hidden` with no `aria-label` (was duplicating the PiP's "Video of Ming"); "The slide Ming is sharing" while sharing and "Video of Ming" otherwise are unchanged. Verified: eslint 0 errors, tsc zero errors. Only `components/draft/MingRoom.tsx` touched; no commit (orchestrator owns commits).

## Post-Gate Fix 3 (orchestrator harness sweep, 2026-10-12)

- Glass hook (harness glass check found 0): bare `data-glass-surface` added to all 9 elements in MingRoom.tsx that spread `glassSurface` — RoomPanel sections (Chapters, Room notes), the Live transcript section, the Call deck and Resource board empty states, the identity logo plate, the regular chapter frame, the caption plate, and both alert plates (layout + pre-measure fallback). No style changes; tab sheets are transparent holders and correctly carry no hook. Peer adds the same hook in the panel components. Verified: 9 hooks by grep, tsc zero errors, eslint 0 errors.
- Clipped frame title (390x844 showed a 29px stub): when the title's available width (`frame.w - 16 - pipW - g`) is under 64px, the title renders as `.visually-hidden` text (stays in the accessibility tree) instead of an ellipsized stub; the iframe keeps its full title attribute. Verified: tsc zero errors, eslint 0 errors. Only `components/draft/MingRoom.tsx` touched; no commit (orchestrator owns commits).

## Post-Gate Fix 4 (orchestrator visual re-sweep, 2026-10-12)

- Empty caption plate: the plate now renders only with content — `{captionRect && !showAlert && (lastLine || !palId)}` — so with Ming present and no transcript line yet no empty glass box paints over the lower stage. Slot geometry (`stripTop`, layout rects) and alert behavior unchanged. Verified: tsc zero errors, eslint 0 errors.
- Clipped frame title (29px stub at 390x844): the width test subtracted the header row but not the Hide chapter button sharing it. Now a `useIsoLayoutEffect` measures the real slot (`frameHeaderRef.row.clientWidth - frameHideRef.btn.offsetWidth - 8` into `frameTitleW` state) and the title visually hides under 64px (`.visually-hidden`, stays in the accessibility tree; iframe title attribute untouched). Pre-measurement fallback assumes ~132px for the button so a stub never paints on first paint. Stable: hidden title is absolute-positioned, so measurement never loops. Verified: tsc zero errors, eslint 0 errors. Only `components/draft/MingRoom.tsx` touched; no commit (orchestrator owns commits).

---
*Phase: aimee-31-in-video-generative-ui-overlays*
*Completed: 2026-10-12*
