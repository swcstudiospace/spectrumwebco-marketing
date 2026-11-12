---
phase: aimee-48-case-study-engine-stage
verified: 2026-11-12T08:45:04Z
status: gaps_found
score: 2/5 roadmap success criteria verified at HEAD 9cb727a (SC3, SC4); SC1, SC2 and SC5 partial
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
behavior_unverified: 3
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 2/5 (SC3, SC4 verified; SC1, SC2, SC5 partial)
  previous_head: 69d2a54
  verified_head: 9cb727a
  gaps_closed:
    - "Playwright :213 test-helper defect: the steady-readout wait and redraw check from 9a30960 are present in the HEAD tree (e2e/case-study-stage.spec.ts lines ~120-160). Closed in code only; no run at HEAD (see gap 1)."
  gaps_remaining:
    - "e2e/case-study-stage.spec.ts :213 and :243 have no passing run at HEAD; last recorded runs failed (see gap 1)."
    - "'Larger than the old plinth' (CSE-01, SC1): not measured by any test or log."
    - "DPR cap and off-screen pause (SC5): code present, no test exercises them."
    - "tsc --noEmit, lint and keyless build: not run to a result at HEAD (see Notes)."
    - "Plan/SUMMARY say casestudy surface = CASESTUDY.deck (0.62); code and news-rigs test pin 0."
    - "SC5 wording 'behave exactly as before': dispose is additive."
  regressions: []
  regression_note: "The seven vitest files pass at HEAD (232 tests, up from 202 at 69d2a54; the added tests cover code changed since 69d2a54). No passing test was shown to have turned red. The covered set changed by 722 insertions and 254 deletions since 69d2a54 across 16 files (spine.ts, live.ts, kit.ts, choreography.ts and the geometry test are the largest). Those diffs were not re-audited line by line in this run; the status rests on the test results and the grep anchors below."
gaps:
  - truth: "SC5: the Playwright case-study-stage spec passes at HEAD (scroll redraw at :213 and reduced-motion still frame at :243 included)"
    status: failed
    reason: "Last recorded runs of :213 failed on an assertion (no redrawn frame within 20 s, e18d0aa and a quiet rerun). The test-helper fix is in the HEAD tree, but no run at 9cb727a shows it passing. This verifier cannot run Playwright (server-dependent). :243 has no run since 488a767 (timeout)."
    artifacts:
      - path: "e2e/case-study-stage.spec.ts"
        issue: "Fix present in tree; :213 unproven. :243 result unknown at HEAD."
    missing:
      - "Run e2e/case-study-stage.spec.ts at 9cb727a on a quiet host (orchestrator or CI). All 6 tests must pass, or failures must be assertion-classified and recorded."
deferred: []
behavior_unverified_items:
  - truth: "SC1: the engine is larger on screen than the old plinth"
    test: "Render /case-studies/ompos at 1440x900 at 9cb727a and at baseline 1338ff1, same study, side by side; compare bounding boxes of the engine canvas"
    expected: "Engine bounding box visibly larger than the plinth baseline"
    why_human: "No test or log measures on-screen size"
  - truth: "SC2: reduced-motion visitor sees a complete still frame that stays still"
    test: "Run e2e/case-study-stage.spec.ts:243 at 9cb727a on a quiet host"
    expected: "Still-frame hash matches across two captures; no idle animation"
    why_human: "Only an e2e test covers it; not run at HEAD; prior runs timed out"
  - truth: "SC5: DPR cap at 2 and off-screen/hidden frame-loop pause"
    test: "Real device or emulated DPR 3 page, scroll the stage out of view and switch tabs; observe render loop and canvas pixel ratio"
    expected: "Pixel ratio capped at 2; frame loop pauses off-screen and when hidden"
    why_human: "No unit or e2e test exercises devicePixelRatio, IntersectionObserver or document.hidden"
---

# Phase 48: Case Study Engine Stage Verification Report

**Phase Goal:** The case study stage is a Case Study Engine in the landing engine's family, and its cubes move on every beat instead of sitting in one formation (CSE-01 through CSE-05)
**Verified:** 2026-11-12 at committed HEAD `9cb727a` (branch `chore/roadmap-depends-text-pr`, working tree clean)
**Status:** gaps_found
**Re-verification:** Yes. Supersedes the 2026-11-04 record (HEAD `69d2a54`). Verdicts are re-derived from the HEAD tree.

## Commit 9a30960

`9a30960` is **not an ancestor of HEAD**. It sits on the sibling branch `chore/roadmap-depends-text`. The change it makes to the stage spec is present in the HEAD tree: `git diff 9a30960 HEAD -- e2e/case-study-stage.spec.ts` does not touch the `waitForOrbit` (steady for 1.5 s) or `redrawnAt` (steady across the screenshot, changed frame) hunks. HEAD also carries later spec changes (the contents-link test, typed pixel reads, `must` import). Nothing was cherry-picked or merged, because the verifier does not edit source.

## Verification scope

- Read-only: `git`, `grep`, file reads, `gsd_run query verification.fingerprint`.
- Ran `node_modules/.bin/vitest run` on the seven targeted files: **7 files passed, 232 tests passed, exit 0** (`/root/.hermes/cache/scratch/f48-vitest.log`).
- Not run: Playwright (needs a server; out of method), full vitest suite, lint, keyless build. `tsc --noEmit` was blocked by the environment's lifecycle guard (it scanned `node_modules/typescript/lib/_tsc.js`, over the 1 MiB cap), so it has no result.
- Playwright was not run at all, so no e2e result below is a pass at HEAD.

## Success criteria (ROADMAP Phase 48)

| # | Criterion | Status | Evidence at 9cb727a |
|---|---|---|---|
| 1 | Core column, rotors, rising pylons, crown and label bays from the shared landing part builders; larger on screen than the old plinth; in each study's accent | PARTIAL | Built from `lib/engine/parts.ts` builders, imported at `lib/rigs/casestudy.ts`. Accent tint test passes in the 232/232 run. "Larger than the old plinth" is not measured by any test or log. See behavior item 1 |
| 2 | 27 cubes change formation on every beat along arcs; motif selects choreography; cubes drift while idle; reduced-motion visitor sees a complete still frame | PARTIAL | Choreography, arc, motif and idle-drift tests pass in the 232/232 run. Reduced motion in code: `lib/motion/spine.ts:160-208` gates the scanner on `!reduce` and returns before the live setup. The still-frame check is e2e `case-study-stage.spec.ts:243`, not run at HEAD |
| 3 | `lib/case-study-stage.ts` is the one scene contract; every emitted key resolves to a non-hero state; beats capped | VERIFIED | `lib/case-study-stage.ts:8` (`CASESTUDY_MAX_BEATS = 48`), `beatIndex` and `beatScene` at :29-33. `lib/rigs/states/casestudy.ts` defines a state per scene key. `stateFor` falls back to hero only on a missing key (`lib/rigs/states/index.ts:77`). Contract test passes |
| 4 | Zero text intrusion for non-hero beats at 4 desktop widths; hero never worse than the blog reference; 1024x768 at or under the book; object inside the stage band at 390x844 | VERIFIED (caveat) | `lib/rigs/casestudy-stage-geometry.test.ts` passes in the 232/232 run. Caveat: the test mirrors `cameraFor` and the canvas bounds rather than importing `spine.ts` and `viewport.ts`, so drift in those files would not fail it |
| 5 | Click ping, WebGL fallback, DPR cap, off-screen pause and dispose behave exactly as before; vitest, Playwright stage spec, tsc, lint and keyless build pass | PARTIAL | Dispose: `kit-dispose.test.ts` passes; the change is additive (`lib/rigs/kit.ts` loop handles and dispose). DPR and pause are code-only (`lib/engine/viewport.ts:47, 97, 89, 103, 152-154`). Playwright, tsc, lint and build have no passing result at HEAD |

Score: 2 of 5 verified (SC3, SC4). SC1, SC2, SC5 partial. Not passed.

## Required artifacts

| Artifact | Status | Details |
|---|---|---|
| `lib/case-study-stage.ts` | VERIFIED | Exports `CASESTUDY_MAX_BEATS`, `CASESTUDY_SCENES`, `CASESTUDY_MODULES`, `CASESTUDY_BAYS`, `beatIndex`, `beatScene`, `litModules`, `bayKey`, `bayLabels` |
| `lib/rigs/casestudy.ts` | VERIFIED (build, accent); surface not set | `createKit({...})` passes no `surface`; grep for `surface` in this file returns nothing at HEAD |
| `lib/rigs/states/casestudy.ts` | VERIFIED | State keys match the contract (SC3) |
| `lib/rigs/choreography.ts` | VERIFIED | Choreography tests pass in the 232/232 run |
| `lib/rigs/kit.ts` | VERIFIED, additive | Loop-handle tracking and dispose; `kit-dispose.test.ts` passes |
| `lib/engine/viewport.ts` | PRESENT, not exercised | DPR cap and visibility/pause logic; no unit or e2e test exercises them |
| `e2e/case-study-stage.spec.ts` | NOT RUN at 9cb727a | Fix from 9a30960 present in the tree; no passing run at HEAD. Last recorded runs: :213 assertion failure, :243 timeout |
| Seven phase test files | PASSED | 7 files, 232 tests, exit 0 |

## Findings (not code gaps)

1. **Surface drift (owner decision).** Plan `aimee-48-01` Task 3, D-08 and the SUMMARY say `surface = CASESTUDY.deck` (0.62). HEAD's `lib/rigs/casestudy.ts` sets no surface, so the rig uses 0. The news-rigs test pins 0. Code and test agree; the planning text does not.
2. **SC5 wording.** "Behave exactly as before" does not describe the additive dispose change. Owner accepts or restates.
3. **Mirrored camera chain.** The geometry test checks its own copy of `cameraFor`, not `spine.ts`/`viewport.ts`.
4. **Out-of-phase churn.** `lib/motion/spine.ts` and `lib/motion/live.ts` changed substantially since 69d2a54 (about 180 and 157 lines). Not re-audited line by line here. The owner should confirm that the changes belong to phase 48 or to later phases.
5. **Untested runtime guards.** DPR cap and off-screen pause have no test.

## Notes

1. `behavior_unverified` is 3: SC1 size on screen, SC2 reduced-motion still frame (e2e only, not run), SC5 DPR and pause (no test).
2. Earlier orchestrator notes on the `:213` investigation are summarised here, not repeated. The tighter steady-readout check (`6f51692`) was reverted after live timeouts. The committed check does not prove that the frame is at the landed angle; proving that needs an ungated camera readout, which is in `spine.ts` (owner-held).
3. Security: no `aimee-48-SECURITY.md` in this phase directory. Not created.
4. No source, plan or summary file was edited by this verifier.

---

_Verified: 2026-11-12 at HEAD 9cb727a_
_Verifier: gsd-verifier (re-derivation at committed HEAD 9cb727a; Playwright and tsc not run)_
