---
phase: aimee-48-case-study-engine-stage
disposition: 2026-11-26
head: 448276c
review: aimee-48-REVIEW.md (2026-11-26 refresh at HEAD 448276c, depth deep)
---

# Phase 48: Review Disposition

This file is the disposition beside `aimee-48-REVIEW.md`: one row per finding, with the accepted resolution, what is still open, and who owns it. The review itself is evidence only — this file is the decision. Nothing here edits source.

## Open findings

| ID | Severity | Finding | Disposition | Owner / next step |
|----|----------|---------|-------------|-------------------|
| WR-01 | WARNING | Ping surface drift — code pins 0 (`lib/rigs/casestudy.ts:261`), PLAN D-08/SUMMARY promise `CASESTUDY.deck` (0.62); test pins 0 | **owner decision pending (human)** — owner rules which side changes; then either one-line code fix or a plan/SUMMARY restatement. Carries VERIFICATION Finding 1. | Owner, then whichever of casestudy.ts / PLAN / SUMMARY changes |
| WR-02 | WARNING | Geometry-test mirror with stale spine citation (`spine.ts:536-537` is label code; orbit step now ~`spine.ts:792`). Values still match HEAD. | **fix on next phase-48 touch** — correct the citations; hoist shared facts into an importable constant when convenient | Maintainer (not blocking) |
| WR-03 | WARNING | DPR cap / off-screen+hidden pause present in `lib/engine/viewport.ts` but unexercised by any test | **human verification carried** — kept as a `human_needed` item per the 2026-11-12 VERIFICATION (`behavior_unverified`); do not mark verified until the proposed e2e exists | Verifier / owner |
| IN-01 | INFO | Stale field comment ("5.3 tall", "2.7 wide") in `lib/rigs/choreography.ts:18-20` | **accepted** — cosmetic while the bounds themselves are correct; fix alongside any future bounds change | Maintainer |
| IN-02 | INFO | `transit` scale follows the from-preset; discarded by `fieldHold` | **accepted** — unobservable at HEAD; revisit only if `transit` gains a standalone consumer | Maintainer |

## Carried findings (from the 2026-10-26 review, re-verified at HEAD)

| ID (prior) | Severity (prior) | Finding | Disposition |
|------------|------------------|---------|-------------|
| CR-03 | medium | Idle loops never cancelled on unmount | **fixed, still holds at HEAD** — all 7 casestudy starters + `k.ripple` go through `k.loop`; `kit.dispose()` cancels first; `kit-dispose.test.ts` covers casestudy+realm and double-dispose. Residual follow-up **accepted, out of phase scope**: other rigs (`hub`, `gate`, `lens`, `cipher`, `dish`, `constellation`, `grid`, …) still push raw `animate(..., { loop: true })` into `k.idle` and discard handles. Should be fixed where those rigs are next touched; not a phase-48 debt. |
| CR-04 | low | `kit.dispose()` never freed InstancedMesh buffers | **fixed, still holds at HEAD** — `swarm?.dispose()`; event-asserted in tests. |
| IN-01 (prior) | INFO | No dead scenes or exports in the stage contract | **accepted** — re-verified: all 54 keys registered; page emits only contract keys; 48-beat cap clamps by design. |
| IN-02 (prior) | INFO | Duplicated URL helper (`lib/schema.ts` vs `lib/feed.ts`) | **accepted** — not a phase 48 file; owned by phase 50. |

## What this does not claim

- **No status uplift.** The phase remains `human_needed` per the 2026-11-12 VERIFICATION (3/5 criteria; SC1 size and SC5 DPR/pause unverified, plus the WR-01 surface decision above). This review found no BLOCKER and changed no status.
- **No test runs.** Per the batch constraints, no suites were run for this review; every claim above is from reading HEAD `448276c` only (file reads + grep). `tsc`, lint, vitest and Playwright claim coverage belongs to the verification lane.
- **No source edits.** Both review files are the only writes (`aimee-48-REVIEW.md` + this file). No PLAN, SUMMARY, VERIFICATION, source or test file was touched; no Linear/Notion rows were created.

## Rolling back this refresh

If the stale 2026-10-26 review is ever wanted back, it exists in git history (`git log --follow -- .planning/milestones/v2.2-phases/aimee-48-case-study-engine-stage/aimee-48-REVIEW.md`); nothing else was overwritten.
