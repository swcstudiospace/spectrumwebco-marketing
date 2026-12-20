---
phase: aimee-46-floating-generative-build-plan-board
verified: 2026-11-26T15:56:00Z
status: human_needed
score: 7/7 observable truths have offline behavioral or direct code evidence; human visual acceptance pending
behavior_unverified: 0
overrides_applied: 0
covered_files:
  - .planning/milestones/v2.2-REQUIREMENTS.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-01-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-02-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-02-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-03-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-03-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-04-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-04-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-CONTEXT.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-REVIEW-DISPOSITION.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-REVIEW-FIX.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-REVIEW.md
  - .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-VALIDATION.md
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
  - lib/ming-room-scene-focus.test.ts
  - lib/room-events.test.ts
  - lib/room-events.ts
  - lib/stage-float.ts
covered_digest: "v3:sha256:f525eb393fb28889cffcbdb698e0bee88d5e8fc1de83a79a36d7dcae3ac6cba2"
behavior_unverified_items: []
re_verification:
  previous_status: human_needed
  previous_score: 7/7 (2026-11-26T15:49:00Z, digest v3:sha256:c0cf3ebd...)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  notes: "Re-verified at HEAD bb36f64 (review-fix commits 430f29a + bb36f64 on top of 220ce92). WR-01..WR-04 confirmed closed with file:line evidence below; IN-01 carried (dead _layout param, informational); IN-02 closed by 430f29a (broad try/catch removed from buildPlanScene). All 7 offline truths still hold after the fix changes; focused Vitest 8 files / 150 tests pass (up from 141: new WR-01..WR-04 tests). Joined-room visual assessment remains human-only; no harness or live provider run in this pass."
human_verification:
  - test: "Visually assess the joined-room board in the phase-28 harness at 1440x900 and 390x844, including left, right, both, hide, shared slide, chapter, missing Ming, keyboard focus and reduced motion."
    expected: "Board and status are legible, focus is understandable, and video, captions or transcript, and call controls remain usable and visually clear."
    why_human: "Geometry, hit testing and screenshots do not establish visual quality or usability. No live joined-room board was observed in this offline pass."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 46: Floating generative build-plan board — Verification Report

**Phase Goal:** While a visitor and Ming discuss a catalogue build plan, the joined video stage shows that plan as a floating board on Ming's right by default, or on her left, or on both sides, and the video, captions and call controls stay visible and usable.

**Verified:** 2026-11-26T15:56:00Z
**Status:** `human_needed`
**Re-verification:** Yes. Prior report 2026-11-26T15:49:00Z (`human_needed`, 7/7) at `220ce92`. This pass re-verified every truth against HEAD `bb36f64` after review-fix commits `430f29a` (aimee-45 WR-01..WR-05, incl. `samePlan` canonicalisation + broad-catch removal shared with phase 46) and `bb36f64` (aimee-46 WR-01..WR-04), with file:line evidence and a focused Vitest run (8 files, 150 tests, all passing). Browser-harness runs were not executed in this pass.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Right/listening default and hide isolation (BOARD-01) | ✓ VERIFIED (offline) | `components/draft/BuildPlanBoard.tsx:323` defaults `preference` to `"right"`; `lib/board-layout.ts:118-119` same default in solver; `:191-193` Hide button calls `onHide` only (local visibility, no Daily/media call); `:179-188` Right/Left/Both switch buttons; `lib/board-layout.test.ts` passes. Hide-then-ended interaction now respects hide via WR-02 fix (see Truth 7). |
| 2 | One plan placed left, right or both (BOARD-01) | ✓ VERIFIED (offline) | `lib/board-layout.ts:135-139` `solveBoardLayout` returns left (`live: columns.left`), both (`structure: columns.left`, `live: columns.right`), right (`live: columns.right`); `components/draft/BuildPlanBoard.tsx:179-188` renders the three controls; `lib/board-layout.test.ts` + `lib/build-plan-board-ui.test.ts` pass. Untouched by fix commits — holds. |
| 3 | Guarded catalogue/beat rows; pin/dismiss persistence (BOARD-01/BOARD-02) | ✓ VERIFIED (offline) | `lib/build-plan-board.ts:73` widened `SECRET` (`sk[_-]`/spaced `sk live`, `api[ _-]?key`, `token <value>`); `:75-79` `allowed()` whitespace-normalises before testing (WR-03 fix); `:99` `block()` drops disallowed text; pinned/dismissed survival logic unchanged and tested. `lib/build-plan-board.test.ts` (incl. new `drops spaced and non-canonical secret-shaped beats`) passes. |
| 4 | Final-transcript grounding and speaker/line IDs; legacy plan-id canonicalisation (BOARD-02) | ✓ VERIFIED (offline) | `lib/build-plan-board.ts:81-96` `mention()` yields mentioned/catalogue/tentative with speaker+lineId, final-line-only; `lib/ming-build-plan-scene.ts:84` `lookupPlan(canonicalPlanId(planId) ?? planId)`; `:112` `samePlan = (canonicalPlanId(draft?.planId) ?? draft?.planId) === plan.id` (WR-04 fix in `430f29a`); `app/api/meetings/genui/route.ts:127-128` canonicalised requested+stored lookups. New legacy-id test in `lib/ming-build-plan-scene.test.ts` passes for both `substrate` and `agent-substrate`. |
| 5 | Narrow, shared and missing-Ming fallback; usable controls (BOARD-03) | ✓ VERIFIED (offline) | `lib/board-layout.ts:123-130` fallback branch docks with text status (`stage-docked` / `shared-content` / `narrow`) via `dockRect`; `:144` `rectClearsCallBar` keeps rects clear of face band + call bar; `components/draft/BuildPlanBoard.tsx:457-460` renders status text for the three dock statuses. `lib/board-layout.test.ts` passes. IN-01 carried: `lib/board-layout.ts:102` `railRect(_layout, dock)` dead param still present — informational, does not affect behaviour. |
| 6 | Failed, unsafe, mismatched and stale replies keep the accepted board; stale fetch failure no longer flashes error (BOARD-04) | ✓ VERIFIED (offline) | `components/draft/MingRoom.tsx:55-57` new exported `isCurrentGenuiRequest` (WR-01 fix); `:1229` `.catch` now gates `setGenuiNotice("error")` on `isCurrentGenuiRequest({aborted, joined, mine, current})`, matching the `.then` staleness guard at `:1202-1226`; `lib/call-scene.ts:107` `acceptGenuiScene`; `app/api/meetings/genui/route.ts:18` 5 s throttle (`GENUI_MIN_INTERVAL_MS = 5000`), `:161` enforcement. New `isCurrentGenuiRequest` tests in `lib/ming-room-scene-focus.test.ts` (fresh/stale/not-joined/aborted) pass; throttle boundary tests pass. |
| 7 | Last displayed board freezes with an ended notice after joining ends; hidden board and transient notice never freeze (BOARD-04) | ✓ VERIFIED (offline) | `components/draft/BuildPlanBoard.tsx:250` `FrozenBoard` now carries `shown: boolean`; `:254-262` `stripTransientNotice` + `makeFrozenBoard`; `:267-268` `endedBoardSnapshot` returns null unless `frozen.board.shown` and key matches; `:271-272` `EndedBoard` double-strips `change:notice`; `:449-453` capture recomputes with `changed: false` and records `shown` (WR-02 fix). New tests (`does not freeze the transient change notice…`, `respects hide on the ended stage`) in `lib/build-plan-board-ui.test.ts` pass. |

**Score:** 7/7 truths verified offline (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/build-plan-board.ts` | Pure board projection + secret/banned guard | ✓ VERIFIED | WR-03 widening present; substantive, imported by tests + component. |
| `lib/board-layout.ts` | Layout solver (left/right/both/dock) | ✓ VERIFIED | Fallback + clear-of-call-bar present; IN-01 dead param carried (info). |
| `lib/ming-build-plan-scene.ts` | Catalogue scene builder | ✓ VERIFIED | Canonicalised lookups + `samePlan`; broad catch removed (IN-02 closed). |
| `lib/call-scene.ts` | Scene acceptance | ✓ VERIFIED | `acceptGenuiScene` at `:107`; wired in MingRoom. |
| `components/draft/BuildPlanBoard.tsx` | Board UI + frozen snapshot | ✓ VERIFIED | WR-02 helpers exported + wired; substantive. |
| `components/draft/MingRoom.tsx` | Genui fetch + freshness gate | ✓ VERIFIED | WR-01 `isCurrentGenuiRequest` exported + wired at catch site. |
| `app/api/meetings/genui/route.ts` | Throttled scene generation | ✓ VERIFIED | Canonicalised plan lookups at `:127-128`; 5 s throttle. |
| `app/api/meetings/genui/route.test.ts`, `lib/*.test.ts` (7 files) | Behavioural coverage | ✓ VERIFIED | 150/150 pass in focused run (8 files incl. `ming-room-scene-focus.test.ts`). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `MingRoom.tsx` | `/api/meetings/genui` | debounced POST + `acceptGenuiScene`/validators before `setRemote` | ✓ WIRED | `MingRoom.tsx:1198-1229`. |
| Genui fetch failures | Error notice | `isCurrentGenuiRequest` gate | ✓ WIRED | `MingRoom.tsx:55-57, 1229` (WR-01 closed). |
| `BuildPlanBoard.tsx` | `projectBoard` | `project(changed)` helper, frozen capture with `changed:false` | ✓ WIRED | `BuildPlanBoard.tsx:435-453` (WR-02 closed). |
| `build-plan-board.ts` | Beat rendering | `allowed()` whitespace-normalised `SECRET` | ✓ WIRED | `lib/build-plan-board.ts:73-79, 99` (WR-03 closed). |
| Draft card | Scene | `samePlan` canonicalisation | ✓ WIRED | `lib/ming-build-plan-scene.ts:112-113` + route `:127-128` (WR-04 closed). |
| `BuildPlanBoard.tsx` | Layout | `solveBoardLayout` placement | ✓ WIRED | Unchanged by fixes; tests pass. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Board blocks | `projection.blocks/grouped` | `projectBoard({scene, lines, focus, beats})` | Yes — catalogue + draft beats + final-line grounding | ✓ FLOWING |
| Frozen board | `EndedBoard snapshot` | `snapshotStore.capture` → `makeFrozenBoard` → `endedBoardSnapshot` | Yes — shown-gated, notice-stripped | ✓ FLOWING |
| Error notice | `genuiNotice` | `isCurrentGenuiRequest` | Yes — only fresh current rejection | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Focused Vitest (8 requirement-linked files) | `npx vitest run lib/build-plan-board.test.ts lib/build-plan-board-ui.test.ts lib/board-layout.test.ts lib/ming-build-plan-scene.test.ts lib/call-scene.test.ts lib/room-events.test.ts lib/ming-room-scene-focus.test.ts app/api/meetings/genui/route.test.ts` | 8 files, 150 tests, all passed (~8.7 s) | ✓ PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` declared for this phase — skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| BOARD-01 | 01, 02, 04 | Default right board; hide isolation; left/right/both | ✓ SATISFIED (offline); visual pending | Truths 1–2; human item. |
| BOARD-02 | 01, 03, 04 | Grounding from final lines; catalogue labelling; legacy ids | ✓ SATISFIED (offline) | Truths 3–4; new secret-scrub + legacy-id tests pass. |
| BOARD-03 | 01, 02, 04 | Narrow/shared/missing-Ming fallback; usable controls | ✓ SATISFIED (offline); visual pending | Truth 5; human item. IN-01 carried (info). |
| BOARD-04 | 02, 03, 04 | Stale/unsafe replies keep scene; ended state | ✓ SATISFIED (offline) | Truths 6–7; WR-01/WR-02 tests pass. |

No orphaned requirements: BOARD-01 through BOARD-04 are each claimed by at least one plan (confirmed in `.planning/milestones/v2.2-REQUIREMENTS.md:82-85`, `Phase 46 | Complete` at `:408-411`).

### Anti-Patterns Found

No `TBD`, `FIXME`, `XXX` markers in the covered implementation files (`grep` exit 1, no matches).

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `aimee-46-VALIDATION.md` | 5 | `nyquist_compliant: false` | ℹ️ Info | Historical audit flag; unchanged. |
| `lib/board-layout.ts` | 102 | Dead `_layout` param on `railRect` (IN-01) | ℹ️ Info | Carried informational finding; no behavioural effect. |
| `components/draft/BuildPlanBoard.test.tsx` | — | Absent (named in plan 02) | ℹ️ Info | Behaviour covered at lib level (`build-plan-board-ui.test.ts`); plan-vs-delivered drift, not a defect. |

### Human Verification Required

### 1. Joined-room board visual and usability review

**Test:** Visually assess the joined-room board in the phase-28 harness at 1440x900 and 390x844: left, right, both, hide, shared slide, chapter, missing Ming, keyboard focus and reduced motion.
**Expected:** Board and status are legible, focus is understandable, and video, captions or transcript, and call controls remain usable and visually clear.
**Why human:** Geometry and screenshots do not establish visual quality. This verifier ran offline only and did not observe the joined-room board.

### Gaps Summary

No blocking gaps. Every observable truth holds at HEAD `bb36f64` after the review fixes — the four fix areas (error-notice freshness, hide snapshot, secret scrub, plan-id canonicalisation) strengthen the existing truths rather than destabilise them, and the focused Vitest set passes 150/150 including the new WR-01..WR-04 tests. WR-01..WR-04 are closed with file:line evidence above; IN-02 is closed (broad catch removed in `430f29a`); IN-01 is carried as informational. Status is `human_needed` because the visual/usability review is outstanding, not because a truth failed.

Out of scope and still open: live Tavus/Daily and real-device acceptance, phase 34 security and runtime holds, and the phase 35 hold.

This verifier did not commit, did not run the browser harness or live provider calls, and did not modify plans, summaries or source code.

---
_Verified: 2026-11-26T15:56:00Z_
_Verifier: Claude (gsd-verifier)_
