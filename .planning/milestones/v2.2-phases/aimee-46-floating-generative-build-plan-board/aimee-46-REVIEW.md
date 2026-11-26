---
phase: aimee-46-floating-generative-build-plan-board
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 18
files_reviewed_list:
  - lib/build-plan-board.ts
  - lib/build-plan-board.test.ts
  - lib/board-layout.ts
  - lib/board-layout.test.ts
  - components/draft/BuildPlanBoard.tsx
  - lib/build-plan-board-ui.test.ts
  - components/draft/MingRoom.tsx
  - lib/call-scene.ts
  - lib/call-scene-ai.ts
  - lib/ming-build-plan-scene.ts
  - lib/room-events.ts
  - lib/must.ts
  - convex/lib/draft.ts
  - app/api/meetings/genui/route.ts
  - app/api/meetings/genui/route.test.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
findings:
  critical: 0
  warning: 4
  info: 2
  total: 6
status: issues_found
---

# Phase 46: Code Review Report

**Reviewed:** 2026-11-26 (HEAD `220ce92`)
**Depth:** deep
**Files Reviewed:** 18
**Status:** issues_found

## Summary

Refresh of the stale 2026-10-15 review (which attested HEAD `8121cfa`). This review re-reads every plan 01–04 source change at current HEAD `220ce92`, including the plan 03 frozen-board repair, the plan 04 genui acceptance hardening, the expanded `BANNED` calendar classes, the per-IP genui rate limiter, and the phase-28 harness `QA_BOARD_*` probes. The five findings from the stale report are all re-verified fixed at HEAD (see below); no regressions of those fixes were found. Four new Warnings and two Info items are recorded below. No source files were modified and no test suites were run.

HEAD containment note: the working tree carries uncommitted edits to `lib/ming-build-plan-scene.ts` and `app/api/meetings/genui/route.ts` (canonical-plan-id lookups plus removal of the broad `try/catch`, from concurrent work). This review attests HEAD only; line citations are HEAD line numbers. Where the uncommitted edits already move toward a fix, the finding says so but stays open until committed.

Scope exclusions honoured: no new dependency, Convex table, PAL edit, or second microphone appears anywhere in the diff since `8121cfa`; camera uplink remains the Daily track; board text stays React-escaped catalogue/beat text. The promised `components/draft/BuildPlanBoard.test.tsx` (plan 02) remains absent; behaviour is covered at `lib/build-plan-board-ui.test.ts` and harness level (recorded as plan-vs-delivered drift, not a behaviour defect).

## Disposition of prior findings (all re-verified fixed at HEAD)

- **WR-01 (FIXED, re-verified) — "Plan emphasis updated" notice latched permanently:** `components/draft/MingRoom.tsx:1334-1338` still resets after 4 s with cleanup restarting the window (`setTimeout` + `clearTimeout`, early return when unset).
- **IN-01 (FIXED, re-verified) — Dead `ended ? scene : scene` ternary:** gone. `components/draft/BuildPlanBoard.tsx:417` passes `scene: input.scene` directly into `projectBoard`.
- **IN-02 (FIXED, re-verified) — Duplicate accessible name for the two board regions:** `components/draft/BuildPlanBoard.tsx:446` still passes distinct `ariaLabel` values for structure/live lanes.
- **IN-03 (FIXED, re-verified) — Hiding dropped focus to `<body>`:** `components/draft/BuildPlanBoard.tsx:396-399` still moves focus to the show control once per shown→hidden transition; restore path remains guarded by `shouldRestoreBoardFocus`.
- **IN-04 (FIXED, re-verified) — Superseded reply classified as error:** `components/draft/MingRoom.tsx:1201` still returns early (`!controller.joined(call) || mine !== sceneReq.current`) before the error branch. Genuine failures still set the error notice and success still resets to idle. (A sibling hole in the `catch` path is new finding WR-01 below.)

## Warnings

### WR-01: Stale fetch failure still flashes the error notice (sibling of fixed IN-04)

**File:** `components/draft/MingRoom.tsx:1221-1223`
**Issue:** The `.then` handler guards staleness (`if (!controller.joined(call) || mine !== sceneReq.current) return;` at line 1201), but the `.catch` handler only checks `!abort.signal.aborted`. A fetch rejection that is non-abort but stale — for example the in-flight request invalidated by the closing handler's `sceneReq.current += 1` (line 1077) without an abort, or a late network failure after supersession — therefore calls `setGenuiNotice("error")` even though a newer request already succeeded (idle) or the session has left. The board then shows "Showing the last plan." for a scene that is in fact the freshest accepted one. The in-flight abort path is unaffected (cleanup aborts, so `aborted` is true and the branch is skipped), which is why this is easy to miss: only the non-abort stale path leaks.
**Fix:**
```tsx
.catch(() => {
  if (!abort.signal.aborted && controller.joined(call) && mine === sceneReq.current) setGenuiNotice("error");
});
```

### WR-02: Frozen snapshot ignores hide and freezes the transient attention notice

**File:** `components/draft/BuildPlanBoard.tsx:426-430`
**Issue:** `capture` stores `{ projection, pinnedIds, groupedOpen }` on every joined render regardless of `shown`, and `EndedBoard` renders unconditionally when `frozen` matches. Two consequences: (1) a visitor who hid the board before leaving still gets a frozen board on the ended stage, contradicting the D-06 contract that hide is pure per-viewer visibility; (2) `projection` includes the transient `change:notice` row (`lib/build-plan-board.ts:227-230`, `CHANGE_TEXT` at line 68) whenever leave lands inside the 4 s `emphasisChanged` window (`components/draft/MingRoom.tsx:1347`), so "Plan emphasis updated." becomes a permanent row on the frozen board instead of expiring. The harness `QA_BOARD_ENDED` cases never combine hide with ended, so neither is covered.
**Fix:** Capture `shown` alongside the snapshot and render `EndedBoard` only when the captured board was shown; exclude the `change:notice` row from the frozen snapshot (capture with `changed: false`, or filter `id === "change:notice"` in `EndedBoard`).

### WR-03: Secret-shaped beat filter has two bypasses

**File:** `lib/build-plan-board.ts:69`
**Issue:** `SECRET = /(?:\bsk-[a-z0-9]|api[_-]?key\b|bearer\s+\S|\btoken\s*[:=])/i` misses (a) `api key` with a space (`[_-]?` allows nothing, hyphen, or underscore — never a space), and (b) underscore-prefixed keys such as `sk_live_…` (`sk-` requires a hyphen). The existing test (`lib/build-plan-board.test.ts`, "drops a secret-shaped beat") passes only because its fixture `"api key sk-live-secret"` also matches the hyphen branch. A beat containing just `"api key"` or `"sk_live_…"` therefore renders on the board. Impact is self-disclosure (the visitor's own note shown back to the visitor), not cross-user leakage, so this is a Warning rather than Critical — but it defeats the T-46-02/T-46-05 filter the security audit closed against this line.
**Fix:**
```ts
const SECRET = /(?:\bsk[_-][a-z0-9]|api[ _-]?key\b|bearer\s+\S|\btoken\s*[:=]|\btoken\s+\S)/i;
```
plus tests for `"api key alone"` and `"sk_live_x"` rendering nothing.

### WR-04: Pre-rename plan ids orphan the board at HEAD

**File:** `lib/ming-build-plan-scene.ts:82,107` and `app/api/meetings/genui/route.ts:123-124`
**Issue:** Since the phase 59 rename, meetings stored on the card may carry `agent-substrate` / `agent-swarm`, while the catalogue now uses `substrate` / `swarm`. `canonicalPlanId` exists (`convex/lib/draft.ts:210`) but neither HEAD call site uses it: `lookupPlan(planId)` returns null for a legacy id, so `buildPlanScene` returns null and the board falls into the listening state for a plan that does exist; in the route, a stored legacy `planId` resolves to null, so `plan = requested ?? stored` silently drops the stored plan whenever the client omits `planId`. Additionally `samePlan` (`draft?.planId === plan.id` at line 107) compares raw ids, so even a canonicalised plan lookup would still lose the chosen shape, confirmations, and open question for legacy cards. (Uncommitted working-tree edits already canonicalise the route and scene lookups but leave `samePlan` strict; the finding stays open until committed and `samePlan` is covered.)
**Fix:**
```ts
const plan = lookupPlan(canonicalPlanId(planId) ?? planId);
const samePlan = (canonicalPlanId(draft?.planId) ?? draft?.planId) === plan.id;
```
and mirror the lookup canonicalisation in `route.ts:123-124`. Add a legacy-id test alongside the renamed-plan tests.

## Info

### IN-01: Dead `_layout` parameter on `railRect`

**File:** `lib/board-layout.ts:102`
**Issue:** `railRect(_layout: StageLayoutResult, dock: StageRect)` takes a layout it never reads. Harmless, but it suggests an abandoned intent (e.g. snapping the rail to a layout edge) and costs a parameter at every call site (line 130). Delete the parameter or use it.
**Fix:** `railRect(dock: StageRect)` and update the call at line 130.

### IN-02: Overly broad catch in `buildPlanScene` hides programmer errors as an empty board

**File:** `lib/ming-build-plan-scene.ts:81-156`
**Issue:** The whole builder is wrapped in `try { … } catch { return null; }`. Expected-empty cases (unknown plan, missing flow, BANNED-blocked scene) already return null explicitly; the catch additionally converts any throw — e.g. a future malformed `plan.shapes` entry or a `must()` violation — into a silent listening board with no diagnostic. Data-quality bugs in catalogue entries become indistinguishable from "no plan selected". (Concurrent uncommitted edits remove this catch; that direction is right — this item closes when committed.)
**Fix:** Remove the catch; let programmer errors surface, keeping the explicit null returns for expected-empty cases.

---

_Reviewed: 2026-11-26 at HEAD 220ce92_
_Reviewer: omp code-reviewer (gsd-code-review)_
_Depth: deep_
