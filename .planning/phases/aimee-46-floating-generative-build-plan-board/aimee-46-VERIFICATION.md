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

## Historical evidence from the incoming branch

The following excerpts preserve the incoming branch’s conflicting report text as historical evidence. Dates, commits, digests, findings and any approvals in these excerpts apply only to their original context; they do not verify the merged tree or close any outstanding human or security gate.

### Incoming report excerpt (original conflict at line 3)

````````text
verified: 2026-11-02T11:59:07Z
status: passed
score: 7/7 observable truths verified; 5/5 roadmap success criteria met; BOARD-01..04 satisfied
````````

### Incoming report excerpt (original conflict at line 43)

````````text
covered_digest: "v3:sha256:929af6f4c5f3a0eb25945e3374db93f011e0983cd42c9470f6fa565b1f05197f"
behavior_unverified: 4
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 7/7
  previous_head: 8121cfa
  verified_head: 0973438
  gaps_closed: []
  gaps_remaining:
    - "Test depth (no behaviour test, verified by code reading): hide leaves mute/camera/leave untouched; 900 ms client debounce and 5 s server throttle; cross-plan rejection at the MingRoom call site; per-viewer state never written to Convex. See Gaps Summary."
````````

### Incoming report excerpt (original conflict at line 89)

````````text
**Phase Goal:** While a visitor and Ming discuss a catalogue build plan, the joined video stage shows that plan as a floating board on Ming's right by default, or on her left, or on both sides, and the video, captions and call controls stay usable
**Verified:** 2026-11-02T11:59:07Z
**Status:** passed
**Re-verification:** Yes. The previous report verified HEAD 8121cfa. This pass re-verifies at HEAD 0973438 (186 commits later). No SUMMARY.md claim is trusted; every line reference below was re-read at HEAD.

Change since the previous verification: the six phase-46 lib/board files and `components/draft/BuildPlanBoard.tsx` are byte-identical to 8121cfa (`git diff 8121cfa HEAD` is empty for them). The one covered file that changed is `components/draft/MingRoom.tsx`, changed by lane D commit 1255083 (+8/-2 in two hunks, at lines 561 and 1562; the board wiring at 1287-1319, 1377-1399 and 1658-1662 is outside both hunks). That change explains why the covered_digest moved from `v3:sha256:8555e8…` to `v3:sha256:929af6…`. The digest was recomputed with `gsd-tools verification.fingerprint` over the covered list above. Working-tree and HEAD copies match (`git diff HEAD` is empty for every covered file).
````````

### Incoming report excerpt (original conflict at line 107)

````````text
|---|-------|--------|----------|
| 1 | On join the board is visible on Ming's right in a listening state until a catalogue plan or stored beat exists, and hide changes nothing about mute, camera, or leave (SC-1) | ✓ VERIFIED | `useFloatingBoard` defaults `initialShown ?? true` and `initialPreference ?? "right"` (`components/draft/BuildPlanBoard.tsx:278-279`). `!input.joined` returns nulls after the hooks run (:368). The listening line renders when `projection.listening` is true (:201; `lib/build-plan-board.ts:258`). Hide is `onHide={() => setShown(false)}` (:191, :394) and touches only local state. `BuildPlanBoard.tsx`, `lib/build-plan-board.ts` and `lib/board-layout.ts` contain no mute, camera, leave or Daily reference (grep). Tests: `lib/build-plan-board-ui.test.ts:56` (starts on the right, no call controls), `:65` (listens without inventing a plan), `lib/board-layout.test.ts:93` (hides without a rect). The hide-isolation half has no behaviour test; see Gaps 1. |
| 2 | The same control places one plan left, right, or both; both shows structure left and live right (SC-2) | ✓ VERIFIED | `solveBoardLayout` defaults to `"right"` (`lib/board-layout.ts:117`). `left` returns `live: columns.left` (:135). `both` returns `structure: columns.left, live: columns.right` (:136-137). `right` returns `live: columns.right` (:139). The three-way control is `["right","left","both"]` (`BuildPlanBoard.tsx:179-190`). Lane-distinct labels are "Build plan structure" and "Build plan live" (:383). Render branches are at :453-455. Tests: `lib/board-layout.test.ts:10` (default right column), `:21` (left and both columns), `lib/build-plan-board-ui.test.ts:138` (both-mode names distinct). |
| 3 | Every visible string comes from the catalogue scene or a draft-card beat that passed the banned-content guard; the model names allowlisted ids only; pins and dismissals survive the next emphasis update (SC-3) | ✓ VERIFIED | `allowed()` drops text matching `BANNED` or the secret pattern (`lib/build-plan-board.ts:71-76`). `block()` applies it to every row, including beats and the checklist line (:90-99, :211-224). Focus node ids are pruned to `scene.nodes` ids (:116-120). Every row is built from `scene.nodes`, `scene.edges`, `scene.alternatives`, `scene.confirmations`, `scene.openQuestions` or beats (:126-224). Pin and dismiss id sets are independent of focus (:238-241). Pinned rows are sticky past `BOARD_CAP = 8` (:9, :254-255). Pin and dismiss state is `useState` (`BuildPlanBoard.tsx:280-281`) and is not reset by focus changes. Tests: `lib/build-plan-board.test.ts:35` (unknown focus id and banned line), `:47` (secret-shaped beat), `:54` (pin and dismissal survive next focus); `lib/build-plan-board-ui.test.ts:81` (pin and dismiss past cap), `:128` (escaping). |
| 4 | Grounding is mentioned (a final line contains the block label, case-insensitive trimmed), catalogue, or tentative, with speaker and line id; only final lines move the board (SC-3) | ✓ VERIFIED | `mention()` lowercases and trims the needle (`lib/build-plan-board.ts:79`), skips non-final lines (:82), and returns speaker and line id on a match (:83-84). `block()` sets grounding to mentioned, tentative (focused) or catalogue (:97). Labels are `Mentioned by Ming/You`, `Tentative`, `Catalogue` (`BuildPlanBoard.tsx:56-63`). Tests: `lib/build-plan-board.test.ts:80` (grounds from a final line only), `:88` (tentative when focused), `lib/build-plan-board-ui.test.ts:59` (catalogue label). |
| 5 | A narrow stage, a shared slide or a missing Ming tile docks or collapses the board and says so in text; the board is DOM over the stage, not part of the visitor camera (SC-4) | ✓ VERIFIED | Fallback branch at `lib/board-layout.ts:123-131` yields `stage-docked`, `shared-content` or `narrow`. `presenting = sharing \|\| chapter !== null` (`components/draft/MingRoom.tsx:709`) feeds the solver (:1315). Status sentences are at `BuildPlanBoard.tsx:44-54` and render in the body at :195 via `statusLine` (:372-375). The dock is `data-zone="board-dock"` (`MingRoom.tsx:1658-1662`), with a pointer-transparent zone and an interactive content wrapper. The board files contain no canvas, `getUserMedia`, `getDisplayMedia` or `attachTrack`. `attachTrack` in MingRoom receives only PAL tracks (:1222-1224). Tests: `lib/board-layout.test.ts:36` (narrow, shared and missing-Ming docks), `:61` (caption clamp leaves a side rail), `:86` (collapsed rail width), `lib/build-plan-board-ui.test.ts:71` (dock with text status). Nuance: a collapsed rail shows the visible text "Plan"; the status sentence sits in its aria-label (`BuildPlanBoard.tsx:440`) and becomes visible text once expanded (:451). |
| 6 | Tests cover unknown ids, pin and dismiss preservation, layout fallback, and a cross-plan scene being ignored (SC-5) | ✓ VERIFIED | Unknown id and banned line: `lib/build-plan-board.test.ts:35`. Pin and dismiss preservation: `:54`. Layout fallback: `lib/board-layout.test.ts:36`, `:61`. Cross-plan denial: `lib/build-plan-board-ui.test.ts:122-125` (`acceptGenuiScene("video-intake","member-dashboard")` is false). The call site that applies this rule is `components/draft/MingRoom.tsx:1178`; it is verified by reading, not by a render test (Gaps 3). Suite run at HEAD: 26/26 pass (see Behavioral Spot-Checks). |
| 7 | The emphasis path is intact (900 ms debounce, 5 s server interval, last accepted scene kept on failure), and no new dependency, Convex table, PAL script edit or second microphone was introduced (BOARD-04; SC-5 scope) | ✓ VERIFIED | Client genui effect: 900 ms `setTimeout` (`components/draft/MingRoom.tsx:1164`, cleared :1188), POST to `/api/meetings/genui` (:1168). Server `GENUI_MIN_INTERVAL_MS = 5000` (`app/api/meetings/genui/route.ts:16`). Superseded replies return silently (MingRoom.tsx:1177). A reply that is empty, invalid or fails `acceptGenuiScene` sets the error notice and does not call `setRemote` (:1178-1181). A network failure keeps the previous scene (:1185-1186). Updating status at :1167, notice text at `BuildPlanBoard.tsx:371`. Freeze when ended (`MingRoom.tsx:1313`). Board modules import only existing modules: `BANNED` from `@/convex/lib/draft`, glass tokens, `PanelShell`, `CallWhiteboard` helper and type-only scene, focus and line types. Phase-46 commit `8121cfa` touched no `package.json`, lockfile, `scripts/tavus-pal.mjs` or `convex/` (`git show --stat 8121cfa`). Changes to those paths since then come from other phases and are not imported by the board modules. |

**Score:** 7/7 truths verified.
````````

### Incoming report excerpt (original conflict at line 133)

````````text
| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/build-plan-board.ts` | Pure board model; no mic, fetch or Convex | ✓ VERIFIED | 260 lines. Imports `BANNED` and type-only scene, focus and line types (:1-4). Exports `BOARD_CAP` (:9), `projectBoard` (:105), `boardDraftBeats`, `boardChecklistLine`, `boardNoticeKey`. Zero fetch, Convex, mic or console matches. |
| `lib/build-plan-board.test.ts` (9 tests) | Rejection, pin and dismissal survival, grounding | ✓ VERIFIED | 9 `it` blocks (:35, :47, :54, :80, :101, :109, :123, :132, :140). Suite passed at HEAD. |
| `lib/board-layout.ts` | Pure solver on `stageLayout` rects | ✓ VERIFIED | 152 lines. Imports `COLUMN_MAX` and `StageLayoutResult` types from `lib/stage-float` only (:1). `solveBoardLayout` (:108), `rectClearsCallBar` (:144). |
| `lib/board-layout.test.ts` (6 tests) | Right, left, both, dock and rail fallbacks | ✓ VERIFIED | Right default (:10), left and both (:21), dock statuses (:36), caption-clamped rail (:61), collapsed rail width (:86), hide and reduced motion (:93). `rectClearsCallBar` asserted at :18, :31-32, :42, :57, :69, :82. |
| `lib/build-plan-board-ui.test.ts` (11 tests) | Cross-plan denial, fallback rendering, pin and dismiss, escaping, both-mode names | ✓ VERIFIED | Join-right with no call controls (:56), listening (:65), dock fallback (:71), pin and dismiss past cap (:81), Escape scoping (:94), focus memory (:100-106), failure keeps plan (:116), cross-plan denial (:122-125), escaping (:128), both-mode names (:138). |
| `components/draft/BuildPlanBoard.tsx` | Floating board on glass tokens and `PanelShell`, inline styles | ✓ VERIFIED | 456 lines. `useFloatingBoard` (:250). Focus-scoped Escape via `boardKeyAction` (:14-16) and the board's own `onKeyDown` (:170-176). Lane-distinct `ariaLabel` (:383). Zero mute, Daily, fetch, Convex or TODO matches. |
| `components/draft/MingRoom.tsx` | Joined-stage wiring through the unchanged genui path | ✓ VERIFIED | `useFloatingBoard` imported (:16) and called with `boardScene`, `lines`, `focus`, `layout` and `presenting` (:1303-1319). Panels wired (:1379, :1399). Dock zone (:1658-1662). Genui effect (:1157-1190). The only change since phase 46 is lane D's (1255083), outside the board code. |
| `components/draft/BuildPlanBoard.test.tsx` | Named in 02-PLAN as a must-have artifact | ✗ NOT PRESENT | The file does not exist. Behaviour coverage that 02-PLAN assigned to it lives in `lib/build-plan-board-ui.test.ts`, as 02-SUMMARY records. Vitest includes `lib/` and `app/` only. This is a plan-artifact deviation. It is not a roadmap success criterion, and the behaviour it was meant to prove is covered (truths 5 and 6). |
````````

### Incoming report excerpt (original conflict at line 150)

````````text
| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `BuildPlanBoard.tsx` | `lib/build-plan-board.ts` | `projectBoard(...)` (:358-367) | ✓ WIRED | Projection plus pin, dismiss and restore wired to `BoardBody`. |
| `BuildPlanBoard.tsx` | `lib/board-layout.ts` | `solveBoardLayout(...)` (:288-296) | ✓ WIRED | Placement drives the left, right and dock branches (:429-455). `!joined` returns nulls (:368). |
| `MingRoom.tsx` | `BuildPlanBoard.tsx` | `useFloatingBoard` import (:16) and call (:1303-1319) | ✓ WIRED | Joined-stage only. `ended` freezes the board (:1313). `updating` and `failed` come from `genuiNotice` (:1311-1312). |
| `MingRoom.tsx` panels | board output | `floatingBoard.left` (:1379) and `floatingBoard.right` (:1399) | ✓ WIRED | Columns, sheets and tabs fallback all render the board through these two slots. |
| `MingRoom.tsx` dock | stage DOM | `data-zone="board-dock"` (:1658-1662) | ✓ WIRED | Zone is `pointer-events: none`; the content wrapper is `auto`. The Daily video, screen and PAL tracks are not in this zone. |
| `MingRoom.tsx` genui effect | `/api/meetings/genui` | 900 ms `setTimeout` (:1164), POST (:1168), `acceptGenuiScene` gate (:1178) | ✓ WIRED | Emphasis path intact. Last accepted scene kept on failure (:1178-1186). Superseded replies return silently (:1177). |
| `board-layout.ts` | `stageLayout` result | `layout` from `stageLayout({W,H,narrow,presenting,alertOpen})` (MingRoom.tsx:711), passed at :1314 | ✓ WIRED | The solver never invents rects. `rectClearsCallBar` enforces call-bar and face-band clearance. |
| Board model | `BuildPlanScene`, `TranscriptLine`, `SceneFocus` | Type-only imports (`lib/build-plan-board.ts:2-4`) | ✓ WIRED | Read-only derivation. No mutation of inputs. |
````````

### Incoming report excerpt (original conflict at line 172)

````````text
| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|-------------------|--------|
| `BuildPlanBoard.tsx` body | `projection.blocks` | `projectBoard({scene, lines, focus, pinnedIds, dismissedIds, checklistLine, beats, changed})` (:358-367) | ✓ FLOWING | `scene` is `scene?.sceneModel` or `buildPlanScene(...)` (MingRoom.tsx:1287-1289). `beats` is `boardDraftBeats(card)` (:1290). `lines` is the room transcript (:1306). |
| Change notice | `changed` → "Plan emphasis updated." | Focus-key change via `boardNoticeKey` (MingRoom.tsx:1291-1297), cleared after 4000 ms (:1298-1302) | ✓ FLOWING | Fixed chrome string, not model prose. |
| Grounding labels | `mentioned` / `catalogue` / `tentative` | Final-line match plus focus membership (`lib/build-plan-board.ts:78-99`) | ✓ FLOWING | Speaker and line id come from the matched final line. |
````````

### Incoming report excerpt (original conflict at line 188)

````````text
Run at HEAD 0973438 through the heavy-process gate:

- Command: `source /tmp/gates/env.sh; /tmp/gates/heavy.sh npx vitest run lib/build-plan-board.test.ts lib/board-layout.test.ts lib/build-plan-board-ui.test.ts --testTimeout=180000 --hookTimeout=180000`
- Result: 3 test files passed, 26 tests passed (9 + 6 + 11), exit 0, duration 11.0 s.

Not run in this pass: the headless-Chrome run against the phase 28 room harness that 02-SUMMARY cites (right, left, both, hide, narrow dock, shared-stage dock). That evidence is carried from 2026-10-15 and is not a HEAD observation. No `tsc`, lint, build, preflight or Playwright run was made, because no criterion requires one and the brief forbids Playwright.
````````

### Incoming report excerpt (original conflict at line 201)

````````text
No phase-declared or conventional probes apply to this UI phase. Skipped.
````````

### Incoming report excerpt (original conflict at line 209)

````````text
| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| BOARD-01 | aimee-46-01 | Visible on join right in listening state; hide, left, right and both; hide spares mute, camera and leave | ✓ SATISFIED | Truths 1-2. Hide isolation by code reading only (Gaps 1). |
| BOARD-02 | aimee-46-01 | Transcript and catalogue or beat grounding; mentioned vs tentative in text; model adds no sentence, owner, date, price or scope | ✓ SATISFIED | Truths 3-4. |
| BOARD-03 | aimee-46-02 | Pin, dismiss and restore survive updates; narrow, shared and missing docks with text; captions and call bar usable; not in camera | ✓ SATISFIED | Truths 3, 5. Captions and call bar clearance via `rectClearsCallBar` tests. |
| BOARD-04 | aimee-46-02 | Unknown id, banned line and cross-plan scene never render; last scene kept on failure; tests green; no new dependency; no PAL change | ✓ SATISFIED | Truths 6-7. Cross-plan call site by reading (Gaps 3). |

Roadmap success criteria 1-5 map to truths 1, 2, 3-4, 5 and 6-7 respectively. All are verified. No requirement is orphaned.
````````

### Incoming report excerpt (original conflict at line 226)

````````text
| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| 7 phase files | — | `TODO`, `FIXME`, `XXX`, `TBD`, `PLACEHOLDER`, `console.log`, `dangerouslySetInnerHTML` | None | Zero matches. |
| `lib/build-plan-board.ts` | 132-133, 189-191, 197-199, 210 | Row ids for patterns, confirmations, questions and the draft-line fallback are positional (`pattern:${index}`, `confirm:${index}`, `question:${index}`, `beat:${index}`). | Info | A pin or dismissal survives focus changes (the criterion), but could move to a different row if a plan's list shape changes within the same plan. Node ids and draft-card beats are keyed by stable name (`beat:${field}`, :24). |
| `app/api/meetings/genui/route.ts` and `lib/call-scene.ts` | `acceptGenuiScene` at `lib/call-scene.ts:107-110` | A reply with `planId: null` is accepted for any requested plan. | Info | By design. `buildCallScene` returns `planId: null` for a plan-less catalogue scene (`lib/call-scene.ts:182`), and `lib/build-plan-board-ui.test.ts:125` asserts it. A reply that names a different non-null plan is rejected. |
| `components/draft/MingRoom.tsx` | 561-566 | Lane D added a `console.warn` for non-abort `play()` rejections. | Info | Logs an error name and a hop label only. No transcript or beat text. Outside board code. |
| `components/draft/BuildPlanBoard.tsx` | 440 | The collapsed rail's visible text is "Plan". The status sentence is in its `aria-label` only. | Info | Accessible to assistive technology. Visible status text appears once the rail is expanded (:451). |

The board's `Ask Ming` button (`components/draft/BuildPlanBoard.tsx:112`) passes `whiteboardAskText(block.text)` to the room's existing `ask` callback. The board files contain no Convex, Daily or PAL write of their own. The downstream behaviour of that existing `ask` callback is outside this phase and was not traced here.
````````

### Incoming report excerpt (original conflict at line 242)

````````text
No live Tavus call was run. It is out of scope for this phase: the phase type is Code, the CONTEXT says there is no live provider write, and the headless harness plus unit tests are the proof. This limitation does not drive `human_needed`. The owner-blocked live phases 38-42, the phase 44 spoken grade and phase 45 EX-03 are separate phases. ROADMAP says phase 46 does not close them.

### Gaps Summary

No gaps against the ROADMAP success criteria 1-5 or BOARD-01 to BOARD-04. All seven observable truths hold at HEAD 0973438.

Four must-haves are proven by code reading rather than by a behaviour test. These are the reason `behavior_unverified: 4`. They match the open items in `aimee-46-VALIDATION.md` (`nyquist_compliant: false`). This re-verification does not edit VALIDATION.md, which is out of scope:

1. **Hide isolation (SC-1, truth 1).** `BuildPlanBoard.tsx:394` sets only `shown` to false. The board files contain no mute, camera or leave reference, and the Daily controller handlers in MingRoom are outside the phase's diff. No test asserts that hiding leaves them untouched.
2. **Emphasis timing (truth 7).** The 900 ms debounce (`components/draft/MingRoom.tsx:1164`) and the 5 s server throttle (`app/api/meetings/genui/route.ts:16`) have no test.
3. **Cross-plan rejection at the call site (SC-5, truth 6).** The helper is tested (`lib/build-plan-board-ui.test.ts:122-125`). The call that applies it, `components/draft/MingRoom.tsx:1178`, is verified by reading only.
4. **Per-viewer state never written to Convex (truth 7).** No Convex import or mutation exists in the board files (grep). The MingRoom wiring is verified by reading only.

Deviations recorded, not gaps:
- `components/draft/BuildPlanBoard.test.tsx` named in 02-PLAN does not exist. Its coverage is in `lib/build-plan-board-ui.test.ts`, as 02-SUMMARY records.
- The phase-28 headless-Chrome run in 02-SUMMARY is not re-run at HEAD.

Status is `passed` because every criterion is supported by code and passing tests at HEAD. The four test-depth items above are documented, not hidden.

---

_Verified: 2026-11-02T11:59:07Z_
_Verifier: Claude (gsd-verifier, re-verification at HEAD 0973438)_
````````

