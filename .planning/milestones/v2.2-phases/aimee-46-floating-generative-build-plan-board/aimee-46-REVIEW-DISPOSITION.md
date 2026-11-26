---
phase: aimee-46-floating-generative-build-plan-board
review: aimee-46-REVIEW.md
reviewed: 2026-11-26T00:00:00Z
findings: 6
---

# Phase 46: Review Disposition

Reviewer-disposition contract: every finding in `aimee-46-REVIEW.md` carries exactly one disposition row below. **Default is `open`.** A row closes only against a recorded fix (commit or patch reference) or an explicit owner acceptance; absent either, the finding stays open and blocks nothing implicitly — the orchestrator's wave gates decide gate impact. Severity uses the contract scale (HIGH/MEDIUM/LOW): WARNING → MEDIUM, INFO → LOW; there are no HIGH findings in this review.

| ID | Severity | Title | File | Disposition | Fix reference / owner decision | Notes |
|----|----------|-------|------|-------------|--------------------------------|-------|
| WR-01 | MEDIUM | Stale fetch failure still flashes the error notice ( sibling of fixed IN-04) | `components/draft/MingRoom.tsx:1221-1223` | **open** | — (open) | `.then` path is stale-guarded (line 1201); `.catch` is not. Non-abort stale rejection sets `error` over a fresh `idle`. Fix in REVIEW.md. |
| WR-02 | MEDIUM | Frozen snapshot ignores hide and freezes the transient attention notice | `components/draft/BuildPlanBoard.tsx:426-430` | **open** | — (open) | Capture ignores `shown` and copies the 4 s `change:notice` row into the permanent ended board. No harness case combines hide with ended. Fix in REVIEW.md. |
| WR-03 | MEDIUM | Secret-shaped beat filter has two bypasses | `lib/build-plan-board.ts:69` | **open** | — (open) | `api key` (space) and `sk_live_…` (underscore) slip past `SECRET`; existing test passes via the hyphen branch only. Self-disclosure, hence MEDIUM not HIGH. Fix in REVIEW.md. |
| WR-04 | MEDIUM | Pre-rename plan ids orphan the board at HEAD | `lib/ming-build-plan-scene.ts:82,107`; `app/api/meetings/genui/route.ts:123-124` | **open** | — (open) | `canonicalPlanId` exists (`convex/lib/draft.ts:210`) but HEAD lookups and `samePlan` use raw ids. Uncommitted working-tree edits canonicalise lookups only; `samePlan` still strict. Fix in REVIEW.md; closes on commit covering `samePlan`. |
| IN-01 | LOW | Dead `_layout` parameter on `railRect` | `lib/board-layout.ts:102` | **open** | — (open) | Cosmetic. Delete or use the parameter. |
| IN-02 | LOW | Overly broad catch in `buildPlanScene` hides programmer errors as an empty board | `lib/ming-build-plan-scene.ts:81-156` | **open** | — (open) | Expected-empty cases already return null explicitly. Concurrent uncommitted edits remove the catch; closes on commit. |

## Verified repairs (not findings — presence confirmed at HEAD)

All five findings from the stale 2026-10-15 report were re-read at HEAD `220ce92` and hold fixed; they are recorded for continuity, not re-litigated.

| Identity | Evidence at HEAD | Status |
|----------|------------------|--------|
| Prior WR-01 (notice latch) | `components/draft/MingRoom.tsx:1334-1338` — 4 s reset with cleanup restart | fixed at HEAD |
| Prior IN-01 (dead ternary) | `components/draft/BuildPlanBoard.tsx:417` — direct `scene: input.scene` | fixed at HEAD |
| Prior IN-02 (duplicate region name) | `components/draft/BuildPlanBoard.tsx:446` — distinct structure/live `ariaLabel` | fixed at HEAD |
| Prior IN-03 (hide drops focus) | `components/draft/BuildPlanBoard.tsx:396-399` — focus to show control once per hide | fixed at HEAD |
| Prior IN-04 (superseded reply as error) | `components/draft/MingRoom.tsx:1201` — early return before error branch | fixed at HEAD (sibling hole in `.catch` is WR-01) |
| Plan 03 frozen board | `components/draft/BuildPlanBoard.tsx:309-430` session-scoped snapshot wired to `components/draft/MingRoom.tsx:677,1341,1920`; `QA_BOARD_ENDED` harness case present in `run.mjs` | implemented at HEAD (WR-02 covers its hide/notice edges) |
| Plan 04 authoritative acceptance | `components/draft/MingRoom.tsx:39-50` `validSceneFocus` plus slides/whiteboard/sceneModel equality at lines 1205-1214; 5 s throttle boundary test at `route.test.ts:175-188` | implemented at HEAD |

## Known open items (carried, not dispositions of this review)

- **Human visual acceptance** (VERIFICATION.md `human_needed`): legibility/operability at 1440×900 and 390×844, including reduced motion. Not closed here.
- **Live Tavus/Daily and real-device acceptance** (phases 40/41), **phase 34 security/runtime holds**, and **phase 35 hold**: unchanged and out of scope.
- **Uncommitted working-tree edits** (`lib/ming-build-plan-scene.ts`, `app/api/meetings/genui/route.ts`, `route.test.ts`): concurrent canonical-id work observed but not attested; WR-04/IN-02 close only on commit.
- **Promised `components/draft/BuildPlanBoard.test.tsx`**: absent; behaviour covered at `lib/build-plan-board-ui.test.ts` and harness level. Plan-vs-delivered drift, not a dispositioned defect.

This disposition sheet records review findings only; it does not mint or imply gate verdicts for any of the above.

---

_Disposition for `aimee-46-REVIEW.md` (2026-11-26, deep, HEAD 220ce92)._
_Reviewer: omp code-reviewer (gsd-code-review)_
