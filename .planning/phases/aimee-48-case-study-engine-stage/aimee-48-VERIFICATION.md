---
phase: aimee-48-case-study-engine-stage
verified: 2026-11-02T12:33:14Z
status: human_needed
score: 2/5 must-haves verified at HEAD (CSE-03, CSE-04); CSE-01 and CSE-02 partial; CSE-05 unverified on this host
covered_files:
  - .planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-PLAN.md
  - .planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-SUMMARY.md
  - e2e/case-study-stage.spec.ts
  - lib/case-study-engine.test.ts
  - lib/case-study-stage.ts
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
covered_digest: "v3:sha256:4636287bbf5c0911b707ea228c8c8317a9844a4ae157d83feb087105e87caf45"
covered_digest_status: stale (e2e/case-study-stage.spec.ts changed in 0e67f98 after this digest was made; not regenerated in this lane)
behavior_unverified: 5
overrides_applied: 0
behavior_unverified_items:
  - truth: "CSE-05 click ping on the case study stage rings and the readout reports the hit"
    test: "e2e/case-study-stage.spec.ts:230 'clicking the stage pings the engine and the readout reports the hit'"
    expected: "Readout matches /ping · x .* units ok/ within 20 s after a click on the empty stage"
    why_human: "FAILED on this host in the serial rerun (30 s test timeout at spec line 232, waitForOrbit, before the click at line 234). No passing run exists for this test. Needs a quiet-host rerun."
  - truth: "Each study paints the engine in its own accent colour"
    test: "e2e/case-study-stage.spec.ts:196"
    expected: "Own-accent saturated share above the other study's share and above 0.02"
    why_human: "FAILED on this host: no complete camera readout within 20 s (spec line 202). Needs a quiet-host rerun."
  - truth: "Scrolling through a study turns the camera and redraws the stage"
    test: "e2e/case-study-stage.spec.ts:213"
    expected: "A new frame at each new camera angle, and distinct angles across the scroll"
    why_human: "FAILED on this host: redrawnAt predicate timed out (spec line 225). Needs a quiet-host rerun."
  - truth: "Reduced motion draws one complete still frame and stays still"
    test: "e2e/case-study-stage.spec.ts:243"
    expected: "Engine paints over the bare stage; no change after 60 frames"
    why_human: "FAILED on this host: screenshot timed out at 30 s (spec line 249). The same behaviour passes in e2e/stage.spec.ts for /case-studies/ompos (see Evidence logs). Needs a quiet-host rerun."
  - truth: "The case study engine boots with its own variant (ompos)"
    test: "e2e/case-study-stage.spec.ts:186"
    expected: "data-rig=casestudy and the study's variant on .stage"
    why_human: "FAILED on this host: 30 s test budget exhausted before the data-rig assertion (33.7 s). The purple-team variant of the same test passed. The /case-studies/ompos boot in e2e/stage.spec.ts also passed. Needs a quiet-host rerun."
re_verification:
  previous_status: passed
  previous_score: 5/5 (1 present, behavior-unverified)
  head: 0d65dbb
  gaps_closed: []
  gaps_remaining:
    - "CSE-05 click ping: no passing e2e run exists; the test fails on this host"
    - "Playwright case-study-stage spec: 5 of 6 tests fail on this host at HEAD"
    - "tsc, lint and keyless build: not re-run at HEAD; last recorded before the spec change"
    - "'Larger than the old plinth' (CSE-01): not measured by any test or render"
  regressions: []
  regression_note: "No regression is confirmed. Four case-study-stage tests passed in the older run (e2e-30-working.log) and fail now on this host. The spec was rewritten in 0e67f98, so host load and the rewritten waits cannot be separated without a control run (Note 7)."
---

# Phase 48: Case Study Engine Stage Verification Report

**Phase Goal:** The case study stage is a Case Study Engine in the landing engine's family, and its cubes move on every beat instead of sitting in one formation (CSE-01 through CSE-05)
**Verified:** 2026-11-02T12:33:14Z
**Status:** human_needed
**Re-verification:** Yes. The previous record (passed, 5/5) was made at HEAD 3cfd21a and carried forward to 6fa66c2. Current HEAD is 0d65dbb. Since 3cfd21a the only committed change to a covered source file is `e2e/case-study-stage.spec.ts` (commit 0e67f98, +38/-7), which adds the CSE-05 click-ping test and rewires the spec's waits. This record checks the code at HEAD, reruns the phase's vitest files, and re-reads the e2e evidence. It does not pass CSE-05.

## Scope and evidence rules

- Code read at HEAD 0d65dbb. Changed-since-3cfd21a check over the covered files, plus the modules the rig imports (`lib/engine/parts.ts`, `lib/engine/palette.ts`, `lib/rigs/registry.ts`, `lib/rigs/states/util.ts`, `lib/rigs/types.ts`, `lib/rigs/book.ts`, `lib/rigs/catalogue.ts`, `lib/case-study-reading.ts`): only `e2e/case-study-stage.spec.ts` changed. Its helper `e2e/support/stage.ts` is new since 3cfd21a (+55, 0e67f98).
- Vitest was run in this lane on the seven phase test files at HEAD (command in Evidence logs). Playwright was not run here, and neither were tsc, lint or the keyless build. The Playwright results come from the serial rerun log, which was not rerun here.
- Uncommitted change, not part of this record: `lib/motion/spine.ts` has working-tree edits (+30/-7: `SCRUB_IDLE` 0.72 to 0.9, and a reduced-motion tone sync added inside `startEngine`). They are not in HEAD and are not in the covered set. The file was last modified at 02:45 on 2026-11-02, before the e2e rerun log (12:21), so the rerun probably ran with those edits present. The evidence below is for HEAD and the rerun is not clean HEAD evidence. Other working-tree edits (`app/globals.css`, `app/news/news.css`, `lib/motion/reveal.ts`, `.claude/`, `convex/_generated/`, `scripts/responsive-rest-contrast.mjs`) were not touched.
- Gate logs at 3c3ffd4 and 7cf99ec predate commit 0e67f98 (`git merge-base --is-ancestor 0e67f98 <sha>` is false for both). The repo as a whole differs from 3c3ffd4 in 92 files under `lib`, `e2e`, `components` and `app`. For the phase's covered source files that difference is nil, because only the spec changed.
- `covered_digest` is stale because the spec changed. It was not regenerated in this lane.

## Evidence logs

| Log | What it shows | Used for |
| --- | --- | --- |
| `/tmp/gates/p48-vitest.log` (job bg_104, HEAD 0d65dbb, command `npx vitest run` on the 7 phase files with `--testTimeout=180000 --hookTimeout=180000`, run via `/tmp/gates/heavy.sh`) | 7 files, 202 tests passed, rc=0, 154.6 s | CSE-01 to CSE-04 unit and contract evidence at HEAD; dispose (kit-dispose) |
| `/tmp/gates/e2e-rerun.log` (serial Playwright rerun of `stage.spec.ts`, `case-study-stage.spec.ts`, `motion-recovery.spec.ts`; load average 26 to 35 at the time, 65 at 12:24 when checked; `E2E_EXIT=1`) | 14 passed, 27 failed (41 tests). Phase tests: `case-study-stage.spec.ts` 1 of 6 passed (purple-team boot); `stage.spec.ts` /case-studies/ompos boot passed, /case-studies boot failed; WebGL fallback for /case-studies and /case-studies/ompos passed (items 21, 22); reduced-motion still frame for /case-studies and /case-studies/ompos passed (items 18, 19); /case-studies catalogue test failed (item 25) | E2E evidence, host-dependent |
| `/tmp/swc-orch/e2e-30-working.log` (older HEAD, 6fa66c2 per the previous record) | 115 passed; five case-study-stage tests passed at lines 28 to 32. No CSE-05 click test: it did not exist then | Historical green run only |
| `/tmp/swc-orch/ci-parity-7cf99ec.log` | install, lint, typegen, tsc, test and build all rc=0; "CI PARITY OK" | tsc and lint, recorded at 7cf99ec (predates 0e67f98) |
| `/tmp/swc-orch/preflight-3c3ffd4.log` | lint ok (1 unrelated warning), test 196 files and 4032 tests passed, build ok | Full-suite vitest and keyless build, recorded at 3c3ffd4 (predates 0e67f98) |

`/tmp/swc-orch/tsc-30.log` is 0 bytes and is not cited.

Earlier in this lane the vitest command was launched as a background service from a working directory that was not the repo root. All seven files then failed at import resolution (`Cannot find package '@/lib/...'`). That was a harness problem, not a test result. The rerun from the repo root passed. The result above is the rerun.

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP SC / requirement) | Status | Evidence |
|---|---|---|---|
| 1 | CSE-01: core column, counter-rotating rotors, rising pylons, crown and label bays from the landing part builders, in the study's accent; larger on screen than the old plinth | PARTIAL | Built at HEAD from `lib/engine/parts.ts` (`lib/rigs/casestudy.ts:5`): chassis (`:33`), core (`:35`), three rotors (`:39-44`), ten pylons (`:48-59`), crown (`:61-62`), four bays (`:64-73`). Accent tint at `:24-30` (`ACCENT_MIX` `:16`). Contract test "keeps the engine's 27 cubes" (`lib/rigs/casestudy-stage-contract.test.ts:165`) and "tints the machine in each study's accent" (`:171`) pass in `p48-vitest.log`. Pylon rise is tested at `:96` and `:111`. "Larger than the old plinth" is not measured by any test or render: the only basis is source values (Note 4) |
| 2 | CSE-02: 27 cubes change formation on every beat along arcs; each study's motif selects choreography and tempo; cubes drift while idle; amplitudes bounded; reduced motion shows one still frame | PARTIAL | Every beat changes preset (`lib/rigs/choreography.test.ts:107`). Arcs and rest pose (`:144`). Motif sequences distinct, including the wrap (`:72`, `:78`). Orbit fallback (`:89`). Bounds, finite and inside the field (`:114`); turn at most 45 degrees and travel at most 1.25 units (`:128`). Formation changes per beat (`casestudy-stage-contract.test.ts:139`). Cubes alive without scrolling (`:185`). All pass at HEAD. Reduced-motion still frame: `stage.spec.ts` reduced motion for /case-studies/ompos passed (rerun item 19), but the phase's own test `case-study-stage.spec.ts:243` failed on this host (screenshot timeout, line 249) |
| 3 | CSE-03: `lib/case-study-stage.ts` is the one scene contract; every key it can emit resolves to a non-hero state; beats capped | VERIFIED | `lib/case-study-stage.ts:8` (`CASESTUDY_MAX_BEATS = 48`), `:28-31` (`beatIndex`: NaN and negatives to 0, overflow to 47), `:33-35` (`beatScene`), `:38-41` (`litModules`). Contract test "maps any number to a numbered beat inside the cap" (`casestudy-stage-contract.test.ts:39`) and "gives every emitted scene its own state, never the hero fallback" (`:50`) pass at HEAD. The page binds through `beatScene` at `app/case-studies/[slug]/page.tsx:54` |
| 4 | CSE-04: zero text intrusion for every non-hero beat at 1280x800, 1366x768, 1440x900, 1920x1080; hero never worse than blog reference; at 390x844 the object lies inside the stage band | VERIFIED (on the test's re-implemented camera chain) | `lib/rigs/casestudy-stage-geometry.test.ts:200-212` (non-hero scenes, machine and cubes, for each desktop size), `:214-219` (hero against the blog book), `:222-230` (1024x768 against the book), `:249` (phone band, "fills the stage band on a phone and never leaves it"). All pass at HEAD. Caveat: the test re-implements `cameraFor` (Note 5) |
| 5 | CSE-05: click ping, WebGL fallback, DPR cap, off-screen pause and dispose behave exactly as before; vitest, Playwright stage spec, tsc, lint and keyless build pass | UNVERIFIED at HEAD | Sub-results in the Requirements Coverage and criteria below. The click ping has no passing run. The Playwright case-study spec is not green on this host. tsc, lint and build were last recorded before the spec change. Dispose is additive, not byte-identical (Note 2) |

**Score:** 2/5 truths verified at HEAD (CSE-03, CSE-04); CSE-01 and CSE-02 partial; CSE-05 unverified. Not passed.

### Required Artifacts

| Artifact | Status | Details |
|---|---|---|
| `lib/case-study-stage.ts` | VERIFIED | Pure scene contract; imported by page, rig, states and tests. Contract tests pass at HEAD |
| `lib/rigs/casestudy.ts` | VERIFIED | Built from `lib/engine/parts.ts`. Hero, 48 beats and five fixed formations registered (`:81-83`). Idle starters wrapped in `k.loop` (`:85-90`). Surface defaults to 0 (`:22`, see Note 1) |
| `lib/rigs/states/casestudy.ts` | VERIFIED | States cover every emitted key; contract tests pass |
| `lib/rigs/choreography.ts` | VERIFIED | Presets, motif sequences, arcs. Choreography tests pass at HEAD |
| `lib/rigs/kit.ts` | VERIFIED, additive change | `loops` and `loop` (`:88`, `:242-245`); `dispose()` cancels loops and frees swarm (`:270-274`); `kit-dispose.test.ts:45-66` pass at HEAD. Additive, see Note 2 |
| Test files (7 in covered set) | VERIFIED | `p48-vitest.log`: 7 files, 202 tests passed at HEAD |
| `e2e/case-study-stage.spec.ts` | UNVERIFIED (not green on this host) | Six tests. One passed (purple-team boot) in the serial rerun. The other five failed on this host (Note 7). The CSE-05 test (`:230`) has never passed in any recorded log. Changed in 0e67f98 |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `app/case-studies/[slug]/page.tsx` | `lib/case-study-stage.ts` | `beatScene`, `CASESTUDY_SCENES`, `bayLabels` | WIRED | `page.tsx:15`, `:54` |
| `lib/rigs/casestudy.ts` | `lib/rigs/choreography.ts` | `choreographyFor`, `beatMove`, `fixedMove` | WIRED | `casestudy.ts:6`, `:76-83` |
| `lib/rigs/states/casestudy.ts` | `lib/case-study-stage.ts` | `litModules`, `bayKey`, `CASESTUDY_MAX_BEATS` | WIRED | `states/casestudy.ts:1` |
| `lib/rigs/kit.ts` `loop` | rig `dispose()` | `loops.forEach(cancel)` | WIRED | `kit.ts:270-272`; covered by `kit-dispose.test.ts` |
| `lib/motion/live.ts` click ping | case study rig | floor plane at `rig.surface` (`live.ts:138`), ping rings at `:199` and `:214`; `setupLive` from `spine.ts` | WIRED, click not exercised at HEAD | `casestudy.ts:22` passes no `surface`, so `kit.ts:257` gives 0 (floor). The click listener is not exercised for this rig: CSE-05 e2e fails before the click (Note 1) |

### Requirements Coverage

| Req | Verdict | Evidence |
|---|---|---|
| CSE-01 | PARTIAL | Truth 1: build and accent verified; "larger than the old plinth" unmeasured |
| CSE-02 | PARTIAL | Truth 2: choreography and drift verified by vitest; reduced-motion still frame passes in `stage.spec.ts` and fails in `case-study-stage.spec.ts` on this host |
| CSE-03 | VERIFIED | Truth 3 |
| CSE-04 | VERIFIED | Truth 4 (vitest, including the re-implemented camera chain) |
| CSE-05 | NOT SATISFIED at HEAD (UNVERIFIED) | Click ping unverified (no passing run); WebGL fallback passed in `stage.spec.ts` (rerun items 21, 22); DPR cap and off-screen pause are code-only (`lib/engine/viewport.ts:47`, `:97`, `:108-114`, `:154`) with no test; dispose passes but is additive; Playwright case-study spec not green; tsc, lint and build not re-run at HEAD |

### Owner and Operator Items

1. **Quiet-host rerun at HEAD 0d65dbb** of `e2e/case-study-stage.spec.ts` and the case-study rows of `e2e/stage.spec.ts`, with load under control. Add a control run of the pre-0e67f98 spec on the same host, so that host load can be separated from the rewritten waits (Note 7). Owner or integrator work.
2. **CSE-05 click ping.** The test cannot count as passed until it passes on a quiet host. If it still times out at `waitForOrbit` (spec line 232) after that, the failure is real and needs investigation.
3. **tsc, lint and keyless build at HEAD.** Not run in this lane. The last recorded passes are at 7cf99ec and 3c3ffd4, both before 0e67f98.
4. **Stale planning text.** PLAN aimee-48-01 Task 3 says `surface` is set to the deck height so the ping rings on the deck, and CONTEXT D-08 says the ping-surface test expects `casestudy` to be positive. HEAD does neither: `casestudy.ts:22` uses the floor (surface 0) after `ede0145`, which matches the owner decision recorded in REQUIREMENTS NST-05 ("owner decisions q1 and q6, 2026-11-01"). `lib/rigs/news-rigs.test.ts:170-175` asserts 0 for casestudy and passes. The owner should confirm and the planning text should be updated. Not edited here.
5. **Uncommitted `lib/motion/spine.ts` edits** in the working tree (`SCRUB_IDLE` 0.9, reduced-motion tone sync). They change the runtime for every stage. The owner must decide whether they land, and they are not part of this evidence.

### Gaps Summary

No code gap is shown at HEAD. The unit and contract tests pass, and the rig matches the plan's structure: builders, accent, scene contract, choreography and geometry. The phase is not passed because CSE-05 is unverified. The click ping has no passing run, the phase's Playwright case-study spec is not green on this host, and tsc, lint and the keyless build were not re-run at HEAD. "Larger than the old plinth" is also unmeasured. The status is `human_needed` because the next step is a quiet-host rerun, which only an owner or integrator can do.

## Notes (not gaps)

1. **Click ping (CSE-05), current code and current evidence.** Code: `lib/rigs/casestudy.ts:22` calls `createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE })` with no `surface`, so `lib/rigs/kit.ts:257` sets `surface` to 0. The floor plane (`lib/motion/live.ts:138`) and the ping rings (`:199`, `:214`) sit at `rig.surface`. `news-rigs.test.ts:170-175` asserts 0 for casestudy. Evidence: the CSE-05 test (`case-study-stage.spec.ts:230`) passed `openEngine` (line 231), then timed out in `waitForOrbit` at line 232 after 30 s, before the click at line 234. The brief for this lane described the failure as a timeout waiting for `.stage.is-engine`. The log does not show that for this test. That timeout is in `stage.spec.ts:42` for `/case-studies` (rerun item 9). The click-to-ping path has no passing run.
2. **Dispose (CSE-05) is additive, not byte-identical.** `kit.ts` `dispose()` gained `loops.forEach(cancel)` and `swarm?.dispose()` (`kit.ts:270-274`), added by review fixes CR-03 and CR-04 (`aimee-48-REVIEW.md`). Nothing was removed. The change applies to every rig built by `createKit`. `kit-dispose.test.ts:45-66` pass at HEAD. The ROADMAP word "unchanged" is inexact for dispose.
3. **Digest.** `covered_digest` was made before 0e67f98 changed the spec and is stale. It was not regenerated here.
4. **Larger than the old plinth (CSE-01)** is established from pre-phase and current source values, not a rendered comparison. No test measures the old plinth. The footprint test compares against the blog book engine only (`casestudy-stage-geometry.test.ts:232-247`).
5. **Geometry mirror.** `casestudy-stage-geometry.test.ts` re-implements the camera chain (`cameraFor`) and canvas bounds. It matches current `spine.ts` and the CSS, but drift in those files would not fail the test by itself.
6. **Reduced motion under scroll.** At HEAD the reduced branch in `lib/motion/spine.ts` (`:381-409` per the previous record) returns before the scroll timeline (`:451`), the render loop, `setupLive` and the idle starters, so scrolling does not redraw the stage. The uncommitted working-tree edits add a scroll listener inside that branch, so this note holds for HEAD only.
7. **Previously green tests now fail on this host.** Four case-study-stage tests (boot, colour, scroll, reduced motion) passed in `e2e-30-working.log` at the older commit and fail in the serial rerun at HEAD. The spec was rewritten in 0e67f98 (`waitForOrbit`, `redrawnAt`, `frames`, `recordReadouts`), and `stage.spec.ts` was also changed there. The cause is not isolated. It could be host load (load average 26 to 35 in the rerun, 65 at 12:24 when checked) or the rewritten waits. A control run of the old and new specs on a quiet host separates the two. `REQUIREMENTS.md` (AID-06 note) records a 2026-10-29 control run in which three older stage tests failed identically on origin/main. That record was not re-verified here.
8. **Vitest at HEAD.** Seven phase files, 202 tests, rc=0 (`p48-vitest.log`). The full suite (196 files) was not re-run in this lane. The last full run was at 3c3ffd4 (4032 tests, `preflight-3c3ffd4.log`).
9. **Security record.** No `aimee-48-SECURITY.md` exists in this phase directory (prior note 8). Still absent. Not created.

---

_Verified: 2026-11-02T12:33:14Z_
_Verifier: UpsetBobolink.CrowdedReptile (lane P2, wave 2)_
