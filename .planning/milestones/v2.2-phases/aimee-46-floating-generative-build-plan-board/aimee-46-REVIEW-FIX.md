---
phase: aimee-46-floating-generative-build-plan-board
fixed_at: 2026-11-26T15:53:44Z
review_path: .planning/milestones/v2.2-phases/aimee-46-floating-generative-build-plan-board/aimee-46-REVIEW.md
iteration: 1
findings_in_scope: 4
fixed: 4
skipped: 0
status: all_fixed
---

# Phase 46: Code Review Fix Report

**Fixed at:** 2026-11-26T15:53:44Z
**Source review:** aimee-46-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 4 (WR-01..WR-04; IN-01/IN-02 informational, carried with no code)
- Fixed: 4
- Skipped: 0

## Fixed Issues

### WR-01: Stale fetch failure still flashes the error notice

**Files modified:** `components/draft/MingRoom.tsx`, `lib/ming-room-scene-focus.test.ts`
**Commit:** bb36f64
**Applied fix:** `.catch` now gates on the new exported `isCurrentGenuiRequest({aborted, joined, mine, current})` helper — the error notice surfaces only for the fresh current request of a still-joined call, matching the `.then` staleness guard. New tests cover fresh/stale/not-joined/aborted cases.

### WR-02: Frozen snapshot ignores hide and freezes the transient attention notice

**Files modified:** `components/draft/BuildPlanBoard.tsx`, `lib/build-plan-board-ui.test.ts`
**Commit:** bb36f64
**Applied fix:** Snapshot capture records `shown` and recomputes the frozen projection with `changed: false` (so the 4 s `change:notice` row and its grouping never freeze); `makeFrozenBoard`/`stripTransientNotice` defensively strip `change:notice` and `EndedBoard` renders only via `endedBoardSnapshot`, which returns null when the captured board was hidden, for a different session, or when there is no frozen board. New tests cover notice stripping and hide-on-ended.

### WR-03: Secret-shaped beat filter has two bypasses

**Files modified:** `lib/build-plan-board.ts`, `lib/build-plan-board.test.ts`
**Commit:** bb36f64
**Applied fix:** `allowed()` normalises the scrub input (all whitespace collapsed to single spaces) before testing; `SECRET` widened to `sk[_-]`/spaced `sk live` canonical shapes, `api[ _-]?key`, and `token <value>`. New tests cover `"api key alone"`, multi-space/tab `api key`, `"sk_live_x42"` (asserting the scrubbed output contains no `sk_live` key), `"sk live spaced"`, and `"token hunter2"`.

### WR-04: Pre-rename plan ids orphan the board at HEAD

**Files modified:** `lib/ming-build-plan-scene.ts` (`samePlan` canonicalisation, landed in concurrent commit 430f29a), `lib/ming-build-plan-scene.test.ts` (new legacy stored-fields test, bb36f64); lookups in `lib/ming-build-plan-scene.ts` and `app/api/meetings/genui/route.ts` were already canonicalised in the working tree and landed in 430f29a.
**Commit:** 430f29a (source) + bb36f64 (tests)
**Applied fix:** `samePlan` compares `(canonicalPlanId(draft?.planId) ?? draft?.planId) === plan.id`, so legacy `agent-substrate`/`agent-swarm` stored ids keep the chosen shape, confirmations, and open question for the renamed `substrate`/`swarm` plans. New test builds both `substrate` and `agent-substrate` against a legacy-id draft and asserts the plan-bound fields survive.

## Carried (no code)

- **IN-01** (dead `_layout` parameter on `railRect`): informational, carried.
- **IN-02** (broad `try/catch` in `buildPlanScene`): the concurrent uncommitted removal landed in commit 430f29a; no further code from this ticket.

---

_Fixed: 2026-11-26T15:53:44Z_
_Fixer: Fix46 (gsd-code-fixer)_
_Iteration: 1_
