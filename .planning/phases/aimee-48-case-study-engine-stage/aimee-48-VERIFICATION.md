---
phase: aimee-48-case-study-engine-stage
verified: 2026-11-03
status: human_needed
score: 2/5 roadmap success criteria verified at HEAD 488a767 (SC3, SC4); SC1, SC2 and SC5 partial; no code gap shown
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
covered_digest: "v3:sha256:fcc3bac3ca7456448c1131a2d0c295f4b43a39c380b1b16389a5da71817bd563"
behavior_unverified: 5
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 2/5 (CSE-03, CSE-04 verified; CSE-01, CSE-02 partial; CSE-05 unverified)
  previous_head: 0d65dbb
  verified_head: 488a767
  gaps_closed:
    - "CSE-05 click ping: passes at HEAD in the chain e2e run (case-study-stage.spec.ts:230, 15.6 s, one worker)"
    - "CSE-01 accent colour: 'each study paints the engine in its own colour' passes at HEAD (spec line 196)"
    - "Case study boot with its own variant passes for ompos and purple-team at HEAD (spec line 186)"
    - "lint and keyless build pass at HEAD (chain-preflight.log); previously not re-run"
  gaps_remaining:
    - "Playwright case-study-stage spec: 2 of 6 fail at HEAD (scroll redraw, line 213; reduced-motion still frame, line 243); both fail identically at de54c2a"
    - "'Larger than the old plinth' (CSE-01): not measured by any test or log"
    - "DPR cap and off-screen pause (CSE-05): code present, never exercised"
    - "Standalone tsc --noEmit at HEAD: not run in the cited evidence"
    - "Dispose is additive (kit.ts loop cancel and swarm dispose), not 'unchanged' as ROADMAP SC5 states"
  regressions: []
  regression_note: "No regression shown. All 17 HEAD e2e failures also fail at de54c2a; none passes at de54c2a and fails at HEAD. The control spec carries the same two case-study failures, so they predate the 0e67f98 spec rewrite. The cause (host load or product) is not isolated and no pass is inferred from the control."
---

# Phase 48: Case Study Engine Stage Verification Report

**Phase Goal:** The case study stage is a Case Study Engine in the landing engine's family, and its cubes move on every beat instead of sitting in one formation (CSE-01 through CSE-05)
**Verified:** 2026-11-03 at HEAD `488a767` (detached worktree `/tmp/swc-verify3`)
**Status:** human_needed
**Re-verification:** Yes. Supersedes the 2026-11-02 record (HEAD `0d65dbb`). Between `0d65dbb` and `488a767` no covered source, spec or helper path changed (`git diff --stat` over the covered set is empty, including `e2e/case-study-stage.spec.ts`, `e2e/stage.spec.ts`, `lib/motion/spine.ts`, `lib/engine/viewport.ts`, `lib/motion/live.ts`, `lib/engine/parts.ts`). The e2e evidence is a clean-checkout run at `488a767`. The prior record's run included uncommitted `lib/motion/spine.ts` edits, which are not in this worktree and are not part of this evidence.

## Verification scope

- The verifier ran no commands beyond read-only git and file reads (`git cat-file`, `git log`, `git diff`, `git show --stat`, `git status`, `ls`, `grep`, `sed`). No npm, npx, node, Playwright, vitest, build, install or server was run. The only files written are this record and the Phase 50 record.
- Evidence is the four logs below, all produced for commit `488a767`. The e2e logs cite `/tmp/swc-chain/e2e/...` paths from a chain checkout that has since been removed. Its spec line numbers (186, 196, 213, 230, 243) match `e2e/case-study-stage.spec.ts` in this worktree.
- Not cited: `/tmp/chain-tsc*.log` and `/tmp/chain-test*.log`. The tsc logs predate the chain (02:40 to 02:50, the chain started at 06:35) and report only `node_modules/fast-check` TS2307 errors. `chain-test*.log` is from a different repository (`agent-realm-lanes`).
- Host condition during the chain is not recorded in the logs. The load figures in the prior record belong to a different run and are not used here.
- The worktree has an untracked `convex/_generated/` directory (`git status`). This verification did not create or read it, and it is not on any covered path.

## Evidence logs

| Log | What it shows | Used for |
| --- | --- | --- |
| `/tmp/chain.log` | Timeline. `PREFLIGHT_EXIT=0 head=488a7679...`; `E2E_HEAD_EXIT=1`; `E2E_CONTROL_EXIT=1`; "gated commit 488a767" | Gate exit codes at HEAD |
| `/tmp/chain-preflight.log` | lint ok; typecheck:convex ok; dry runs ok; `Test Files 204 passed (204)`, `Tests 4139 passed (4139)`; keyless build (`CONVEX_DEPLOY_KEY not set: building Next.js only`), Next's TypeScript step finished, `ok build` | Unit and contract tests (inference from totals); lint; keyless build |
| `/tmp/chain-e2e-head.log` and `chain-e2e-head.failing.txt` | 41 tests, one worker, `24 passed`, `17 failed` (24.4 m), at `488a767` | CSE-05 click ping pass; WebGL fallback pass; case-study spec 4 of 6; the two failing phase tests and their errors |
| `/tmp/chain-e2e-control.log` and `chain-e2e-control.failing.txt` | Same three specs at `de54c2a` (pre-wave-2): 40 tests, `20 passed`, `20 failed` (27.8 m) | Regression control |

Inferences from totals: all 4139 tests pass, so the seven phase test files (the contract, geometry, choreography, case-study engine, kit-dispose, news-rigs and news-stage-geometry tests) pass at `488a767`. Per-file counts are not in the cited logs. Lint and the keyless build passed at `488a767` (`chain-preflight.log`). A standalone `tsc --noEmit` is not in the cited logs. Next's TypeScript step inside the keyless build finished without error. That is not the same check, and it is not counted as a pass for `tsc`.

## Regression control (`de54c2a` against `488a767`)

- Comparing the two `.failing.txt` lists as sets: every HEAD failure also fails at `de54c2a`. HEAD-only failures: none. The control fails three further titles that pass at HEAD: `stage.spec.ts` "ping › /news/e2e-lead-story pings on click and survives rapid clicks", "screens › e2e-lead-story at 390x844", and "label sweep e2e-lead-story at 1024x768".
- The two phase-specific failures have the same shape at both commits. Scroll: `Timeout 20000ms exceeded while waiting on the predicate` (HEAD at `redrawnAt`, line 138, called from line 225; control at line 203). Reduced motion: `Test timeout of 30000ms exceeded` (HEAD inside `page.evaluate` in `saturatedShares`; control at the test level).
- The control spec at `de54c2a` predates the `0e67f98` spec rewrite and carries the same two failing tests, so the rewrite does not explain them. The control does not separate host load from product behaviour, so the cause remains unisolated. No regression is shown and no pass is inferred from the control.

## Goal Achievement

### Success Criteria (ROADMAP Phase 48)

| # | Success criterion | Status | Evidence |
|---|---|---|---|
| 1 | Core column, rotors, rising pylons, crown and label bays from the shared landing part builders; larger on screen than the old plinth; in each study's accent | PARTIAL | Built from `lib/engine/parts.ts` (`lib/rigs/casestudy.ts`: chassis, core, `rotor0..2`, `module0..9`, crown, `bay0..3`; accent tint). Contract tests inside the 4139/4139 run. Accent: "each study paints the engine in its own colour" PASSED at HEAD (`chain-e2e-head`, `✓ 3`). Boot with own variant PASSED for ompos and purple-team (`✓ 1`, `✓ 2`). "Larger than the old plinth" is not measured by any test or log: UNVERIFIED |
| 2 | 27 cubes change formation on every beat along arcs; motif selects choreography; cubes drift while idle; reduced-motion visitor sees a complete still frame | PARTIAL | Formation per beat, arcs, bounds, idle drift: `lib/rigs/choreography.test.ts` and `casestudy-stage-contract.test.ts` inside the 4139/4139 run. Reduced motion on real pages: `stage.spec.ts` "/case-studies renders a still frame without the live layer" PASSED (`✓ 18`) and "/case-studies/ompos" PASSED (`✓ 19`). That test asserts only that the live class is absent and no ping readout appears. The phase's own test "draws one complete still frame and stays still" (`case-study-stage.spec.ts:243`) FAILED at HEAD and at control, so complete-and-stationary is not shown |
| 3 | `lib/case-study-stage.ts` is the one scene contract; every emitted key resolves to a non-hero state; beats capped | VERIFIED | `lib/case-study-stage.ts:8` (`CASESTUDY_MAX_BEATS = 48`), `:29-30` (`beatIndex`: NaN to 0, clamp to 47), `:33` (`beatScene`), `:38` (`litModules`). Page binds at `app/case-studies/[slug]/page.tsx:54` (`beatScene(flow.length)`), `:15`, `:117`. Contract tests inside the 4139/4139 run (inference from totals) |
| 4 | Zero text intrusion for non-hero beats at 1280x800, 1366x768, 1440x900, 1920x1080; hero never worse than the blog reference; object inside the stage band at 390x844 | VERIFIED (caveat) | `lib/rigs/casestudy-stage-geometry.test.ts` inside the 4139/4139 run (inference from totals). Caveat: the test re-implements `cameraFor` and the canvas bounds (record Note 5), so it proves the rule on its own copy of the camera chain |
| 5 | Click ping, WebGL fallback, DPR cap, off-screen pause and dispose behave exactly as before; vitest, Playwright stage spec, tsc, lint and keyless build pass | PARTIAL | See sub-items below. The Playwright stage spec is not green, so this criterion is not met as written |

Score: 2 of 5 verified (SC3, SC4). SC1, SC2 and SC5 partial. Not passed.

SC5 sub-items:

- **Click ping: PASSED at HEAD.** `case-study-stage.spec.ts:230` "clicking the stage pings the engine and the readout reports the hit", `✓ 5`, 15.6 s. The spec asserts the readout matches `/ping · x .* units ok/i`. The prior record's timeout at `waitForOrbit` (line 232) did not recur in this run.
- **WebGL fallback: PASSED** for `/case-studies` (`stage.spec.ts`, `✓ 21`) and `/case-studies/ompos` (`✓ 22`). The news page fallback also passed (`✓ 20`).
- **DPR cap: code only, not exercised.** `lib/engine/viewport.ts:47` and `:97` (`Math.min(window.devicePixelRatio || 1, 2)`). No test or log exercises it. UNVERIFIED at runtime.
- **Off-screen pause: code only, not exercised.** `lib/engine/viewport.ts:89`, `:103` (`!inView || document.hidden` gate), `:108-116` (`IntersectionObserver`, `visibilitychange`). UNVERIFIED at runtime.
- **Dispose: additive, not "unchanged".** `lib/rigs/kit.ts:242-245` (`loop`), `:270-274` (`loops.forEach(cancel)`, `swarm?.dispose()`). `kit-dispose.test.ts` is inside the 4139/4139 run (inference). The wording "behave exactly as before" does not match an additive change.
- **Playwright stage spec: not green.** `case-study-stage.spec.ts`: 4 of 6 passed at HEAD (`✓ 1`, `✓ 2`, `✓ 3`, `✓ 5`); 2 failed (`✘ 4` scroll, `✘ 6` reduced motion). `stage.spec.ts` case-study rows pass (see above). The fifteen other HEAD failures are outside this phase's spec; see Notes 6.
- **Lint: ok; keyless build: ok** (`chain-preflight.log`).
- **tsc: not verified standalone.** No `tsc --noEmit` at `488a767` in the cited logs.

### Required Artifacts

| Artifact | Status | Details |
|---|---|---|
| `lib/case-study-stage.ts` | VERIFIED | Pure contract; anchors checked at HEAD; contract tests inside the 4139/4139 run |
| `lib/rigs/casestudy.ts` | VERIFIED (build and accent) | Built from parts. `createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE })` at `:22` passes no `surface`, so surface is 0 (Note 2). Accent render PASSED |
| `lib/rigs/states/casestudy.ts` | VERIFIED (inference) | Imports `bayLabels`, `beatScene`, `CASESTUDY_SCENES` and `litModules` from the contract; tests inside the 4139/4139 run |
| `lib/rigs/choreography.ts` | VERIFIED (inference) | `choreographyFor` called from `lib/rigs/casestudy.ts:76`; choreography tests inside the 4139/4139 run |
| `lib/rigs/kit.ts` | VERIFIED, additive change | `loop` at `:242`; `dispose()` at `:270-274`; `kit-dispose.test.ts` inside the 4139/4139 run |
| `lib/engine/viewport.ts` | PRESENT, not exercised | DPR cap `:47`, `:97`; pause `:89-124`. No run |
| Seven phase test files | PASSED (inference from totals) | Inside the 4139/4139 run at `488a767`; per-file counts not in the cited logs |
| `e2e/case-study-stage.spec.ts` | PARTIAL | 4 of 6 pass at HEAD; scroll and reduced-motion fail |
| `e2e/stage.spec.ts` (case-study rows) | PASSED for boot, reduced motion, WebGL fallback | `✓ 13`, `✓ 14`, `✓ 18`, `✓ 19`, `✓ 21`, `✓ 22` |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `app/case-studies/[slug]/page.tsx` | `lib/case-study-stage.ts` | `beatScene`, `CASESTUDY_SCENES`, `bayLabels` | WIRED | `:15`, `:54`, `:117`, `:120`, `:136`; unchanged since `0d65dbb` |
| `lib/rigs/casestudy.ts` | `lib/rigs/choreography.ts` | `choreographyFor`, `beatMove`, `fixedMove` | WIRED | `:6`, `:76` |
| `lib/rigs/states/casestudy.ts` | `lib/case-study-stage.ts` | `bayLabels`, `beatScene`, `litModules`, `CASESTUDY_MAX_BEATS` | WIRED | `:1` (import list) |
| `lib/rigs/kit.ts` `loop` | rig `dispose()` | `loops.forEach(cancel)` | WIRED | `:270-274`; `kit-dispose.test.ts` inside the 4139/4139 run |
| `lib/motion/live.ts` click ping | case study rig | floor plane at `rig.surface` (`:138`); rings at `:199` and `:214` | WIRED, exercised | Surface is 0 for casestudy, so the ping lands on the floor. The click test passes with this wiring |

### Requirements Coverage

| Req | Verdict | Evidence |
|---|---|---|
| CSE-01 | PARTIAL | Build and accent verified; accent render PASSED. "Larger than the old plinth" unmeasured |
| CSE-02 | PARTIAL | Choreography and drift by inference from totals. Reduced-motion still frame passes on real pages (`stage.spec.ts`) but not in the phase's own assertion (`case-study-stage.spec.ts:243`, FAILED). Scroll redraw FAILED (`:213`) |
| CSE-03 | VERIFIED | Truth 3 |
| CSE-04 | VERIFIED | Truth 4 (inference from totals; re-implemented camera chain, Note 5) |
| CSE-05 | PARTIAL | Click ping PASSED and WebGL fallback PASSED. Dispose is additive. DPR cap and off-screen pause not exercised. Playwright stage spec not green. Standalone tsc not run. Lint and keyless build PASSED |

### Owner and Operator Items

1. **Quiet-host rerun of the two failing phase tests** at `488a767`: `case-study-stage.spec.ts:213` (scroll redraw) and `:243` (reduced-motion still frame). Pair it with a rerun of the `de54c2a` control on the same host, so host load and the rewritten waits can be separated. If either test fails on an assertion (not a timeout) on a quiet host, the status moves to `gaps_found`.
2. **Measure "larger than the old plinth"** (CSE-01 and ROADMAP SC1). No test or render compares the two sizes.
3. **Standalone `tsc --noEmit` at `488a767`.** ROADMAP SC5 lists tsc. Not in the cited logs.
4. **DPR cap and off-screen pause** (SC5). Either exercise them in a run or accept them as code-verified.
5. **Planning text drift.** PLAN `aimee-48-01` Task 3 and SUMMARY "Built" say `surface = CASESTUDY.deck` (0.62) so the ping rings on the deck. HEAD passes no `surface` (`lib/rigs/casestudy.ts:22`), so surface is 0. The click test passes at surface 0. `lib/rigs/news-rigs.test.ts:170-175` asserts 0. The owner should confirm the decision recorded in REQUIREMENTS NST-05 and update the planning text. Not edited here.
6. **SC5 wording.** "Behave exactly as before" does not match the additive dispose change (`kit.ts:270-274`). The owner should accept the wording or restate it.
7. **Weaker reduced-motion check in `stage.spec.ts`.** Its reduced-motion test (`:93-108`) asserts the absence of the live class and of a ping readout. It does not assert a complete, unchanging frame. Only `case-study-stage.spec.ts:243` does, and it fails.

### Gaps Summary

No code gap is shown at HEAD. The two failing phase-specific tests fail on timeouts (a 20 s redraw predicate and a 30 s test budget). Both fail the same way at `de54c2a`. No assertion failure in the cited logs points at product code.

The status is `human_needed` because the open criteria need a quiet-host rerun or a measurement that the cited evidence cannot give: the scroll and reduced-motion tests, the size comparison, DPR and off-screen behaviour, and a standalone tsc. What would change the status: a quiet-host assertion failure in either of the two tests moves it to `gaps_found`. Quiet-host passes of both tests, plus the size, DPR, off-screen and tsc evidence, would allow `passed`.

## Notes (not gaps)

1. **Click ping (CSE-05) is now evidenced.** The `case-study-stage.spec.ts:230` test passed at HEAD. The prior record's Note 1 timeout claim is superseded for this run.
2. **Surface drift.** See owner item 5. Click ping works at surface 0, so the drift does not block the criterion. It does mean the planning text describes a surface value the code does not set.
3. **Dispose.** `kit.ts` gained `loops.forEach(cancel)` and `swarm?.dispose()` from review fixes CR-03 and CR-04 (`aimee-48-REVIEW.md`). Nothing was removed. `kit-dispose.test.ts` is inside the 4139/4139 run.
4. **Geometry mirror.** `casestudy-stage-geometry.test.ts` re-implements `cameraFor` and the canvas bounds. It matches current `spine.ts` and the CSS. Drift in those files would not fail the test by itself.
5. **Digest computed.** `covered_digest` is the output of `query verification.fingerprint` over the 17 implementation files at HEAD 488a767 (the tool adds the PLAN and SUMMARY). Those files are unmodified in the working tree, so the digest is the HEAD digest.
6. **Non-phase e2e failures at HEAD.** Fifteen further HEAD failures are outside the phase 48 criteria: thirteen in `stage.spec.ts` (`screens`, `label sweep`, `scramble sinks` rows for news and e2e-lead-story) and two in `motion-recovery.spec.ts`. All fifteen also fail at `de54c2a`. They are noted, not assessed.
7. **Security record.** No `aimee-48-SECURITY.md` exists in this phase directory. Not created.

---

_Verified: 2026-11-03_
_Verifier: gsd-verifier (read-only re-verification at HEAD 488a767)_
