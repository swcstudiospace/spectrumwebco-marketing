---
phase: aimee-46-floating-generative-build-plan-board
verified: 2026-11-10T14:48:17Z
status: human_needed
score: 7/7 observable truths verified by offline evidence
behavior_unverified: 0
overrides_applied: 0
covered_files:
  - .planning/REQUIREMENTS.md
  - .planning/ROADMAP.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/dist/bundle.js
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/shell.html
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-01-PLAN.md
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-01-SUMMARY.md
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-02-PLAN.md
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-02-SUMMARY.md
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-03-PLAN.md
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-03-SUMMARY.md
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-04-PLAN.md
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-04-SUMMARY.md
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-CONTEXT.md
  - .planning/phases/aimee-46-floating-generative-build-plan-board/aimee-46-VALIDATION.md
  - app/api/meetings/genui/route.test.ts
  - app/api/meetings/genui/route.ts
  - components/draft/BuildPlanBoard.tsx
  - components/draft/MingRoom.tsx
  - convex/lib/draft.ts
  - lib/board-layout.test.ts
  - lib/board-layout.ts
  - lib/build-plan-board-ui.test.ts
  - lib/build-plan-board.test.ts
  - lib/build-plan-board.ts
  - lib/call-scene.test.ts
  - lib/call-scene.ts
  - lib/ming-build-plan-scene.test.ts
  - lib/ming-build-plan-scene.ts
  - lib/must.ts
  - lib/room-events.test.ts
  - lib/room-events.ts
  - lib/stage-float.ts
covered_digest: "v3:sha256:b53604b71f9360dcfb0a6580ae7b479ad526c95e43c4d2b7308e35a74fe49cc9"
decision_coverage:
  honored: 13
  total: 13
  not_honored: []
re_verification:
  previous_status: gaps_found
  previous_score: 2/7
  previous_head: c169ad73e6fb99714860255fa58f3db28e1b2406
  verified_tree: "Uncommitted working tree based on c169ad73e6fb99714860255fa58f3db28e1b2406; see covered digest."
  gaps_closed:
    - "Frozen ended board and session isolation have implementation and offline joined-room lifecycle evidence."
    - "Prior four room interaction and async behavior evidence gaps have focused offline harness evidence."
    - "Unfocused catalogue grounding has a direct assertion."
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Visually assess the current joined-room board in the phase-28 harness at desktop and narrow widths, including left, right, both, hide, shared slide, chapter, missing Ming, keyboard focus and reduced motion."
    expected: "Board and status are legible, focus is understandable, and video, captions or transcript, and call controls remain usable and visually clear."
    why_human: "Geometry, hit testing and screenshots do not establish visual quality or usability, and no human review was supplied."
---

# Phase 46: Floating generative build-plan board — Working-Tree Verification

**Goal:** While a visitor and Ming discuss a catalogue build plan, the joined video stage shows that plan as a floating board on Ming's right by default, or on her left, or on both sides, and the video, captions and call controls stay usable.

**Status:** `human_needed`. **Score:** 7/7 observable truths have offline behavioral evidence. This is not human visual approval, live acceptance, or a phase transition. The checked implementation and plans 03–04 are **uncommitted working-tree changes**, not committed HEAD. The covered_digest (v3, gsd-tools 1.18.0) binds the listed input bytes, not test results or security approval.

**History:** The 2026-11-02 report recorded `passed`, 7/7, at `0973438`, digest `v3:sha256:929af6f4c5f3a0eb25945e3374db93f011e0983cd42c9470f6fa565b1f05197f`, while recording four behavior-unverified items. The 2026-11-10 initial re-verification at `c169ad73e6fb99714860255fa58f3db28e1b2406` changed that verdict to `gaps_found`, 2/7, because the ended notice was unreachable and four room behaviors lacked proof; its digest was `v4:sha256:bf652513e1623211d77b3a319b240ff0dca8bfc2edf6f7de8b44049c4b3d00dd`. Plans 03–04 subsequently changed the working tree and supplied the evidence below. Historical 2026-10-15 browser, review and security findings are not current approvals. The prior working-tree digest `v4:sha256:0154e1c3a31e4fc7c1b6b3d9d21e2c94a3705d29200a30fb23c7dad5ecd1a2ef` is retained as historical; the current `covered_digest` is the v3 value over the 36 declared covered files, as emitted by gsd-tools 1.18.0.

## Observable truths

| # | Truth | Status | Evidence |
|---|---|---|---|
| 1 | Right/listening default and hide isolation (SC-1, BOARD-01) | VERIFIED offline | Board defaults shown/right and projects listening; harness `run.mjs:1900-1919` exercises hide/reopen and checks controls and layout. Parent reports `QA_BOARD_INTERACTIONS` passed; its JSON records zero errors. |
| 2 | One plan can be placed left, right or both (SC-2) | VERIFIED offline | `lib/board-layout.test.ts` exercises placement; the joined-room harness operates side buttons and keyboard. Visual quality remains a human item. |
| 3 | Guarded catalogue/beat rows and pin/dismiss persistence (SC-3) | VERIFIED offline | `lib/build-plan-board.ts:71-120` filters forbidden text and unknown focus; `run.mjs:1934-2016` tests pin, dismiss, focus updates, rejected responses and restore in a joined fake room. |
| 4 | Final transcript grounding and speaker/line IDs (BOARD-02) | VERIFIED offline | `lib/build-plan-board.test.ts:80` onward asserts unfocused catalogue, partial tentative and final mentioned; the harness checks final-only request lines. |
| 5 | Narrow, shared and missing-Ming fallback and usable controls (SC-4, BOARD-03) | VERIFIED offline | Parent reports `QA_BOARD_LAYOUT` passed; result JSON records zero errors and eight successful initial/share/missing/chapter cases across 1440×900 and 390×844. Harness checks clipped geometry, hit targets, keyboard and reduced motion. A presenting layout may omit the caption and exposes the transcript instead; human visual review remains open. |
| 6 | Failed, unsafe, mismatched and superseded replies retain the accepted board and edits (SC-5, BOARD-04) | VERIFIED offline | `MingRoom.tsx:1165-1220` checks abort, generation, plan, slides, scene model and focus before `setRemote`. `run.mjs:1950-2016` exercises failure, cross-plan, banned, unknown and fabricated replies, stale content and edits. Controlled debounce at 899/900 ms and abort-on-leave also pass offline. |
| 7 | Last displayed board freezes with an ended notice after joining ends (D-08/D-11) | VERIFIED offline | `BuildPlanBoard.tsx:250` onward captures the session-scoped projection and renders `EndedBoard`; `MingRoom.tsx:1038-1042,1332-1334,1911-1912` resets ownership and renders the frozen result. Lifecycle harness `run.mjs:1636` onward exercises cancelled join, close/teardown, retention, late replies, fallback and fresh-session isolation. Parent reports `QA_BOARD_ENDED` passed; its JSON records zero errors. |

The plan-named `components/draft/BuildPlanBoard.test.tsx` remains absent. Its old static-render substitute did not prove interaction, but the actual joined-room phase-28 harness now supplies that behavioral evidence. No filename-only gap is asserted. No later-phase deferral was used to close an original truth.

## Artifacts, links and data flow

The substantive board projection and solver are wired through `useFloatingBoard` into the room overlay. `MingRoom` derives the model and card beats, uses existing transcript and scene focus, and guards responses before state replacement. The board presents React text from guarded scene/card rows plus fixed status chrome. Layout uses existing `stageLayout` geometry. `EndedBoard` consumes a joined-session projection captured before teardown. The harness mounts the real room against fake Daily/Convex and intercepted GenUI; it is not a real provider call.

`route.test.ts:143-155` tests the server throttle at 4999/5000 ms. `lib/build-plan-board.test.ts` asserts the previously missing unfocused catalogue label. Plans 01–04 collectively declare BOARD-01 through BOARD-04; no mapped requirement is orphaned.

## Requirements

| Requirement | Assessment |
|---|---|
| BOARD-01 | Offline room interaction evidence supports default, side and hide isolation; human visual acceptance remains open. |
| BOARD-02 | Pure grounding/guard and offline final-only response evidence supplied; real provider behavior is not inferred. |
| BOARD-03 | Offline interaction, layout and hit-target evidence supplied; human visual/device assessment remains open. |
| BOARD-04 | Offline rejection, scene retention, throttle and parent-reported final-tree test, lint and typecheck evidence supplied. |

## Parent-executed checks

- Seven-file requirement-linked Vitest selection: **133 passed, 0 failed**, on the same working source, as reported by the parent. The earlier 132/132 result preceded the gap-closure changes and is not final-tree evidence.
- `npm run lint`: passed with no issues; `npx tsc --noEmit`: passed, both parent-reported. Parent also reported 57/57 focused Vitest and changed-file lint passed.
- Offline production build using Node 24.22.2 passed without Convex deployment. Two dynamic tracing warnings at `lib/blog.ts:149` occurred both before and after these changes, per the parent's reproduction; they were not suppressed or fixed in this phase.
- Parent reports fresh shell/bundle harness runs `QA_BOARD_ENDED`, `QA_BOARD_INTERACTIONS`, and `QA_BOARD_LAYOUT` passed. Their result JSON files show zero errors; layout reports eight passing cases. Parent reports independent review found no actionable findings.
- Staleness disclosure: the tracked `qa-harness/dist/bundle.js` and `qa-harness/shell.html` were restored to their tracked versions and predate the committed `entry.tsx` and `run.mjs`. They must be regenerated by `shell.mjs` and `build.mjs` before any `QA_BOARD_*` run is relied on for the current harness sources, so the bundle and shell runs reported above must be re-confirmed after regeneration.

This verifier did not run tests, build, lint, formatters, browser automation or provider calls. Human visual assessment remains required; do not infer approval from screenshots or automated geometry.

### Test quality and anti-patterns

The older `lib/build-plan-board-ui.test.ts` cross-plan case checks a helper only and is not treated as room-state proof; the newer harness exercises the real room boundary. No `TBD`, `FIXME`, `XXX`, `TODO`, `HACK` or `PLACEHOLDER` markers were found in inspected changed implementation and harness sources. `aimee-46-VALIDATION.md` still says `nyquist_compliant: false`; this verification does not silently update that historical audit. No phase-declared probe script was found; the parent-executed QA harness is not mislabeled as a separately run verifier probe.

### Decision coverage

The read-only decision-coverage query reported 13/13 trackable decisions honored. This heuristic is non-blocking and is not a substitute for direct evidence.

### Advisory (new scope, unevidenced)

None raised in this re-verification.

## Human and external gates

Human visual assessment is required before a `passed` verdict. Real Tavus/Daily and real-device/owner acceptance remain separately scoped to phases 40 and 41. Phase 34 remains `gaps_found` with formal security, runtime and review holds, and the phase 35 hold remains. The old phase-46 `SECURED` audit does not approve the new response-validation and frozen-snapshot changes. No provider write, live call, human approval, security approval, commit or phase/milestone transition is claimed.

_Verified: 2026-11-10T14:48:17Z — current uncommitted input bytes and subsequently supplied parent evidence._
