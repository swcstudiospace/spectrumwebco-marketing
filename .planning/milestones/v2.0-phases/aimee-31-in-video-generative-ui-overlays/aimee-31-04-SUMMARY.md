---
phase: aimee-31-in-video-generative-ui-overlays
plan: 4
subsystem: testing
tags: [docs, qa-harness, in-video-overlays, ming-room, puppeteer]
requires:
  - phase: aimee-31-01
    provides: [glass tokens, stageHeight/stageLayout geometry]
  - phase: aimee-31-02
    provides: [Call deck aria-label, glass panel headings]
  - phase: aimee-31-03
    provides: [data-room-root/stage/zone attributes, Close room label, PiP]
provides:
  - In-video position wording across the KB docs and QA script
  - QA harness checking stage/zone geometry, band invariant, sheets, PiP, alerts, call bar, glass and keyboard
affects: [phase-31-task-3-sweep, tavus-recrawl, human-qa-script]
actuals:
  tokens: 14874
  tasks: 2
  commits: 0
tech-stack:
  added: []
  patterns: [zone-rect-inside-stage-geometry-checks, stripTop-band-invariant]
key-files:
  created: []
  modified:
    - docs/ming/27-call-visuals.md
    - docs/ming/09-tools-slides-and-voice.md
    - MEETINGS-SETUP.md
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
key-decisions:
  - "entry.tsx left unchanged: chapter/sharing/tab-sheet drives need only run.mjs clicks, no fixture change"
  - "Legacy face-rect overlap fields dropped in favor of zone-based band/PiP checks"
  - "Chapter-open resize step asserts PiP live track plus session identity, not the full media pass"
patterns-established:
  - "stripTop band invariant: alert top while shown, else below-sheet, caption, tab row"
requirements-completed: []
coverage:
  - id: D1
    description: "KB docs and QA script describe in-video positions with allowed words only"
    requirement: "OVL-07"
    verification:
      - kind: other
        ref: "grep -n -i \"under the video\\|beside the video\" docs/ming/27-call-visuals.md docs/ming/09-tools-slides-and-voice.md MEETINGS-SETUP.md (no matches)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Harness checks the in-video geometry and selectors (no second harness)"
    requirement: "OVL-07"
    verification:
      - kind: other
        ref: "node --check qa-harness/checks.mjs and node --check qa-harness/run.mjs (both pass)"
        status: pass
    human_judgment: false
duration: 40min
completed: 2026-10-12
status: halted
---

# Phase 31 Plan 04: Docs and Harness Summary

**In-video position wording across the KB docs and a rewritten QA harness for stage/zone geometry; gates and sweep left pending for the orchestrator after wave 2 lands.**

## Performance

- **Duration:** ~40 min
- **Started:** 2026-10-12 (phase-31 wave-3 dispatch)
- **Completed:** 2026-10-12
- **Tasks:** 2 of 3 (task 3 pending orchestrator per dispatch)
- **Files modified:** 6

## Accomplishments

- `docs/ming/27-call-visuals.md`, `docs/ming/09-tools-slides-and-voice.md` and `MEETINGS-SETUP.md` describe the in-video room with allowed position words only (top corner, left/right column, bottom strip, caption, call bar, tab row, sheet, picture-in-picture, chapter frame); no under/beside-the-video wording remains.
- `qa-harness/checks.mjs` rewritten for the phase-31 contract: every `data-zone` rect inside the stage rect, `flowHits` for room elements in page flow, `bandHits` per the band invariant with presenting exemptions and `stripTop` (alert top while shown, else below-sheet/caption/tab row), below-sheet `ceil(0.5H)` tops, left-zone side sheets, sheet/alert vs PiP intersection, 96px alert cap with internal scroll, bounded scrolling columns, call-bar-in-viewport, 44px corner controls, glass alpha 0.70 with recomputed contrast ratios, one agenda live region, `Call deck` selector, 160px iframe floor with allowlisted src, and the sticky-root `pin` rule.
- `qa-harness/run.mjs` extended: `844x390` live-only viewport, Agenda-sheet drive captures on narrow portrait live-plan cells, 600/1200px scrolled captures on all four narrow live viewports, chapter open/close survival plus 640/1100 crossings in `QA_RESIZE`, Escape-closes-sheet plus tab-row-first DOM order in `QA_KEYBOARD`.
- `qa-harness/README.md` updated to match (68-cell matrix, new geometry fields, extended env flows).

## Task Commits

No per-task commits: the wave-3 dispatch forbids committing, staging or pushing; the orchestrator commits after verifying the wave.

1. **Task 1: Position wording in docs and QA script** — done, uncommitted.
2. **Task 2: Harness update for in-video geometry and selectors** — done, uncommitted.
3. **Task 3: Full gates and visual QA sweep with evidence** — pending orchestrator (not run per dispatch).

## Files Created/Modified

- `docs/ming/27-call-visuals.md` — identity plate in the top corner (name line kept, wordmark/tagline moved to About panel), deck in the right column, board in the right column / Board sheet, whiteboard and agenda tab-row wording, deck-in-the-room send note.
- `docs/ming/09-tools-slides-and-voice.md` — floating-deck wording dropped; board in the right column as frosted glass with tab-row sheets and PiP presenting sentence.
- `MEETINGS-SETUP.md` — venue paragraph rewritten for columns/strip/tab-row/sheet; human QA phone and laptop steps rewritten; harness paragraph rewritten for the new checks.
- `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs` — full rewrite (see Accomplishments); old `Deck beside` selector, floating-deck/BrandFrame band definition, face-rect `overlayHits`/`videoHits`, `scrollMargin` and `data-compact` fields gone.
- `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs` — viewport, sheet drive, scrolled viewports, resize/keyboard flows (see Accomplishments); states and env filters unchanged.
- `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md` — cell matrix, viewport list, geometry field docs, env flows.
- `.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-04-SUMMARY.md` — this file.
- `entry.tsx` intentionally unchanged (see Decisions Made).

## Decisions Made

- `entry.tsx` left unchanged: the chapter/sharing drives were already click-driven, the Agenda-sheet drive needs only a tab click, and the `QA_RESIZE` chapter open/close plus `QA_KEYBOARD` Escape scenario need no new fixture. The plan allowed extending "only as needed"; nothing was needed.
- Legacy face-rect overlap fields (`faceRect`, `overlayHits`, `videoHits`) dropped instead of kept: the band invariant plus explicit sheet/alert-vs-PiP checks supersede them, and the old fields measured the pre-31 floating layout.
- Chapter-open resize step asserts PiP live camera track plus session identity (`joinCount === 1`, `destroyCount === 0`) rather than the full media pass, because the main video carries no track while a chapter holds the stage by design.
- Stale viewport stage measurements removed from the README (they described the pre-31 layout); actuals now come from `results.json`.
- `requirements-completed` left empty and status set to `halted`: OVL-07 closes with the task-3 sweep evidence, which the orchestrator runs after wave 2 lands.
- vitest files not run: doc edits cannot break unit tests, and wave-2 agents were mid-edit on the tested components (failures there would be sibling-owned, explicitly expected per the wave contract).

## Deviations from Plan

None — plan executed exactly as written for tasks 1 and 2. Task 3 omitted by dispatch directive, not by executor choice.

## Issues Encountered

- `run.mjs` edit anchoring: the edit tool required two straight retries after line shifts from prior edits (viewport insert, comment growth). Resolved by re-reading the region and re-anchoring; no content impact.
- Long-line truncation in tool output while reading the full task-2 action and doc lines; worked around with `fold -w` and chunked printing. No content impact.

## User Setup Required

None — no external service configuration required. The Tavus recrawl stays owner-run (unchanged, per plan non-artifacts).

## Task 3 — Pending Orchestrator

Not run per dispatch (`Do NOT run task 3`). When wave 2 (plans 02, 03) lands, run the full gates (`npm test`, `npm run lint`, `npx tsc --noEmit -p .`, `npm run build`) then the harness sweep (`node shell.mjs`, `node build.mjs`, `node run.mjs`) across live-empty, live-plan, chapter and sharing, saving screenshots and `results.json` in `.planning/phases/aimee-31-in-video-generative-ui-overlays/`. Expected signals: `zonesOutsideStage` and `flowHits` empty, `bandHits` empty outside presenting exemptions, call bar inside viewport per the fit table, `pin.pinned` while the notes extend else `pin.released`, iframe `meetsMin`, corner controls `is44` at 360x740, alert `maxOk`, `agendaLive === 1`, glass `alphaOk` with white ratio ~4.68 and lilac ratio ~5.34. Real video, iOS Safari and Android Chrome stay human checks per the backstop rows.

## Follow-up Fix (post-sweep, orchestrator-requested)

- Chapter-open `pipLive` read `video[aria-label^="Video of"]`, which matches the empty main video first; now selects `video[data-zone="pip"]` explicitly and additionally asserts no other visible, non-aria-hidden video carries Ming's label while a chapter holds the stage (`mainLabelOk` in the resize step, `run.mjs` only, `node --check` passes, uncommitted).
- `checks.mjs` aligned the same way: `pip.liveCameraTrack` reads `video[data-zone="pip"]`, and the main-video rect comes from the video without that attribute (`checks.mjs` only, `node --check` passes, uncommitted).

## Self-Check: PASSED

- `grep -n -i "under the video\|beside the video"` over the three docs: no matches.
- `node --check` passes on edited `checks.mjs` and `run.mjs`.
- Changed files are exactly the six assigned files; no sibling, wave-1, untracked-user or planning-state file touched.
- No price, date, effort or team-size wording added; SI wording and third-party names untouched; GenUI scene-contract description unchanged; chapter iframe src pattern untouched.

---
*Phase: aimee-31-in-video-generative-ui-overlays*
*Completed: 2026-10-12*
