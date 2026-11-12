---
phase: aimee-48-case-study-engine-stage
verified: 2026-11-12T08:50:00Z
status: human_needed
score: 3/5 roadmap success criteria verified at HEAD cb6418b (SC2, SC3, SC4); SC1 and SC5 partial, human/owner checks remain
covered_files:
  - .planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-PLAN.md
  - .planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-SUMMARY.md
  - app/case-studies/[slug]/page.tsx
  - e2e/case-study-stage.spec.ts
  - e2e/stage.spec.ts
  - lib/case-study-engine.test.ts
  - lib/case-study-stage.ts
  - lib/engine/viewport.ts
  - lib/motion/live.ts
  - lib/motion/spine.ts
  - lib/rigs/casestudy-stage-contract.test.ts
  - lib/rigs/casestudy-stage-geometry.test.ts
  - lib/rigs/casestudy.ts
  - lib/rigs/choreography.test.ts
  - lib/rigs/choreography.ts
  - lib/rigs/kit-dispose.test.ts
  - lib/rigs/kit.ts
  - lib/rigs/news-rigs.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - lib/rigs/states/casestudy.ts
  - lib/rigs/states/index.ts
covered_digest: "v3:sha256:e978c36fda13d696a2d0bf23937f4e51f70a8c751c9392d8372aabc1eafd160e"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 2/5 (SC3, SC4 verified; SC1, SC2, SC5 partial)
  previous_head: 9cb727a
  verified_head: cb6418b
  gaps_closed:
    - "SC5 Playwright clause: e2e/case-study-stage.spec.ts passes at HEAD, 9 of 9 tests, exit 0, including the :213 scroll redraw test and the :243 reduced-motion still-frame test (log: /root/.hermes/cache/scratch/pw-48.log)."
    - "SC2 reduced-motion still frame: evidenced by the passing e2e test at :243."
    - "tsc --noEmit: exit 0, no diagnostics at HEAD cb6418b."
  gaps_remaining:
    - "'Larger than the old plinth' (CSE-01, SC1): not measured by any test or log."
    - "DPR cap and off-screen/hidden frame-loop pause (SC5): code present, no test exercises them."
    - "Lint and keyless build: not run at HEAD."
    - "Plan/SUMMARY say casestudy surface = CASESTUDY.deck (0.62); code and news-rigs test pin 0 (owner decision, Findings 1)."
    - "SC5 wording 'behave exactly as before': dispose is additive (owner decision, Findings 2)."
  regressions: []
  regression_note: "HEAD cb6418b differs from 9cb727a only in aimee-48-VERIFICATION.md (git diff --stat). Source and the Playwright spec are byte-identical to 9cb727a, so covered_digest is unchanged and the 9cb727a test results still apply to source. Seven vitest files passed at 9cb727a (232 tests, /root/.hermes/cache/scratch/f48-vitest.log)."
gaps: []
deferred: []
behavior_unverified_items:
  - truth: "SC1: the engine is larger on screen than the old plinth"
    test: "Render /case-studies/ompos at 1440x900 at HEAD and at baseline 1338ff1, same study, side by side; compare bounding boxes of the engine canvas"
    expected: "Engine bounding box visibly larger than the plinth baseline"
    why_human: "No test or log measures on-screen size"
  - truth: "SC5: DPR cap at 2 and off-screen/hidden frame-loop pause"
    test: "Real device or emulated DPR 3 page, scroll the stage out of view and switch tabs; observe render loop and canvas pixel ratio"
    expected: "Pixel ratio capped at 2; frame loop pauses off-screen and when hidden"
    why_human: "No unit or e2e test exercises devicePixelRatio, IntersectionObserver or document.hidden"
human_verification:
  - "Confirm SC1 on-screen size (see behavior_unverified_items)."
  - "Confirm SC5 DPR cap and off-screen pause (see behavior_unverified_items)."
  - "Owner: decide surface drift (Findings 1) and the SC5 'exactly as before' wording (Findings 2)."
---

# Phase 48: Case Study Engine Stage Verification Report

**Phase Goal:** The case study stage is a Case Study Engine in the landing engine's family, and its cubes move on every beat instead of sitting in one formation (CSE-01 through CSE-05)
**Verified:** 2026-11-12 at committed HEAD `cb6418b` (branch `chore/roadmap-depends-text-pr`, working tree clean)
**Status:** human_needed
**Re-verification:** Yes. Supersedes the record at HEAD `9cb727a`. Source is unchanged between the two commits (only this report differs).

## Verification scope

- Playwright: `npx playwright test e2e/case-study-stage.spec.ts --reporter=line` at HEAD `cb6418b`: **9 passed, EXIT=0** (`/root/.hermes/cache/scratch/pw-48.log`). Log checked directly: all 9 tests listed and passed, no failures.
- Vitest (carried from 9cb727a, source unchanged): 7 files, 232 tests passed (`/root/.hermes/cache/scratch/f48-vitest.log`).
- `npx tsc --noEmit` at HEAD: exit 0, no output.
- Not run: lint, keyless build, full vitest suite.
- Fingerprint from `gsd_run query verification.fingerprint` over the covered set; digest matches the 9cb727a value.
- No source, plan, summary or commit changes by this verifier.

## Success criteria (ROADMAP Phase 48)

| # | Criterion | Status | Evidence at cb6418b |
|---|---|---|---|
| 1 | Core column, rotors, rising pylons, crown and label bays from the shared landing part builders; larger on screen than the old plinth; in each study's accent | PARTIAL | Built from `lib/engine/parts.ts` builders via `lib/rigs/casestudy.ts`. Accent tint test passes (232/232). "Larger than the old plinth" is not measured by any test or log. See behavior item 1 |
| 2 | 27 cubes change formation on every beat along arcs; motif selects choreography; cubes drift while idle; reduced-motion visitor sees a complete still frame | VERIFIED | Choreography, arc, motif and idle-drift tests pass (232/232). Reduced-motion still frame: e2e `case-study-stage.spec.ts:243` passed at HEAD. Reduced-motion gate in code at `lib/motion/spine.ts:160-208` |
| 3 | `lib/case-study-stage.ts` is the one scene contract; every emitted key resolves to a non-hero state; beats capped | VERIFIED | `lib/case-study-stage.ts:8` (`CASESTUDY_MAX_BEATS = 48`), `beatIndex` and `beatScene` at :29-33. `lib/rigs/states/casestudy.ts` defines a state per scene key. Fallback to hero only on a missing key (`lib/rigs/states/index.ts:77`). Contract test passes |
| 4 | Zero text intrusion for non-hero beats at 4 desktop widths; hero never worse than the blog reference; 1024x768 at or under the book; object inside the stage band at 390x844 | VERIFIED (caveat) | `lib/rigs/casestudy-stage-geometry.test.ts` passes (232/232). Caveat: the test mirrors `cameraFor` and the canvas bounds rather than importing `spine.ts` and `viewport.ts`, so drift there would not fail it. Playwright `contents links land below the stage at 390x844` also passed |
| 5 | Click ping, WebGL fallback, DPR cap, off-screen pause and dispose behave exactly as before; vitest, Playwright stage spec, tsc, lint and keyless build pass | PARTIAL | Playwright stage spec 9/9 passed, including click ping (`:291`). tsc passed. Dispose: `kit-dispose.test.ts` passes; the change is additive (`lib/rigs/kit.ts`). DPR cap and pause are code-only (`lib/engine/viewport.ts:47, 97, 89, 103, 152-154`), no test. Lint and keyless build not run |

Score: 3 of 5 verified (SC2, SC3, SC4). SC1 and SC5 partial. Status is `human_needed`: no failed truths remain, but two behaviors need a human check and the owner has two open decisions.

## Required artifacts

| Artifact | Status | Details |
|---|---|---|
| `lib/case-study-stage.ts` | VERIFIED | Exports `CASESTUDY_MAX_BEATS`, `CASESTUDY_SCENES`, `CASESTUDY_MODULES`, `CASESTUDY_BAYS`, `beatIndex`, `beatScene`, `litModules`, `bayKey`, `bayLabels` |
| `lib/rigs/casestudy.ts` | VERIFIED (build, accent); surface not set | `createKit({...})` passes no `surface`; see Findings 1 |
| `lib/rigs/states/casestudy.ts` | VERIFIED | State keys match the contract (SC3) |
| `lib/rigs/choreography.ts` | VERIFIED | Choreography tests pass |
| `lib/rigs/kit.ts` | VERIFIED, additive | Loop-handle tracking and dispose; `kit-dispose.test.ts` passes |
| `lib/engine/viewport.ts` | PRESENT, not exercised | DPR cap and visibility/pause logic; no unit or e2e test exercises them |
| `e2e/case-study-stage.spec.ts` | VERIFIED | 9/9 passed at HEAD cb6418b (`pw-48.log`) |
| Seven phase test files | PASSED | 7 files, 232 tests (run at 9cb727a; source unchanged) |

## Findings (not code gaps)

1. **Surface drift (owner decision).** Plan `aimee-48-01` Task 3, D-08 and the SUMMARY say `surface = CASESTUDY.deck` (0.62). HEAD's `lib/rigs/casestudy.ts` sets no surface, so the rig uses 0. The news-rigs test pins 0. Code and test agree; the planning text does not. If the owner rules that 0.62 is a must-have, this becomes a gap and the status becomes `gaps_found`.
2. **SC5 wording.** "Behave exactly as before" does not describe the additive dispose change. Owner accepts or restates.
3. **Mirrored camera chain.** The geometry test checks its own copy of `cameraFor`, not `spine.ts`/`viewport.ts`.
4. **Out-of-phase churn.** `lib/motion/spine.ts` and `lib/motion/live.ts` changed substantially since 69d2a54. Not re-audited line by line here. Owner should confirm those changes belong to phase 48.
5. **Untested runtime guards.** DPR cap and off-screen pause have no test (see behavior item 2).

## Notes

1. `behavior_unverified` is 2: SC1 size on screen, SC5 DPR and pause. The former SC2 reduced-motion item is now covered by the passing e2e test.
2. The `:213` steady-readout check proves the redraw happens, not that the frame sits at the landed angle. Proving the angle needs an ungated camera readout in `spine.ts` (owner-held).
3. Security: no `aimee-48-SECURITY.md` in this phase directory. Not created.
4. No source, plan or summary file was edited by this verifier.

---

_Verified: 2026-11-12 at HEAD cb6418b_
_Verifier: gsd-verifier (re-derivation at committed HEAD cb6418b; Playwright 9/9 and tsc run at HEAD)_
