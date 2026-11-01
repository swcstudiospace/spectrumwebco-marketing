---
phase: aimee-48-case-study-engine-stage
verified: 2026-11-01T01:27:21Z
status: passed
score: 5/5 must-haves verified (1 present, behavior-unverified)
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
behavior_unverified: 1
overrides_applied: 0
behavior_unverified_items:
  - truth: "CSE-05 click ping on the case study stage still rings when the stage is clicked"
    test: "Desktop viewport, open /case-studies/ompos, click the stage canvas, then click rapidly"
    expected: "A ping ring appears on the floor (rig.surface 0) and the telemetry readout shows ping; rapid clicks keep the busy window and the readout clears after about 1.3 s"
    why_human: "No e2e test clicks the case study stage. The ping specs in e2e/stage.spec.ts:83-86 cover /news and /news/e2e-lead-story only. The surface value is asserted in lib/rigs/news-rigs.test.ts:171-177, but the click path is not exercised for the case study rig"
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 48: Case Study Engine Stage Verification Report

**Phase Goal:** The case study stage is a Case Study Engine in the landing engine's family, and its cubes move on every beat instead of sitting in one formation (CSE-01 through CSE-05)
**Verified:** 2026-11-01T01:27:21Z
**Status:** passed
**Re-verification:** Yes. Refresh after the stored digest went stale (e29d4fa5 became stale when ede0145 changed `casestudy.ts`, the contract test and `news-rigs.test.ts`). Code-level truths were re-read against HEAD 3cfd21a. The click ping was checked against the current code because ede0145 changed its surface.

## Scope and evidence rules

- Read-only for code: no vitest, playwright, next build, tsc, eslint or preflight was run by this verifier. Evidence is the existing logs listed below.
- Covered files have no uncommitted changes (`git status` clean for `lib`, `e2e`, `app`, `components`).
- Code at HEAD 3cfd21a equals code at 3c3ffd4 (since then only `.planning/`, `README.md` and `docs/` changed). Covered files have not changed since 6fa66c2.

## Evidence logs

| Log | What it shows | Used for |
| --- | --- | --- |
| `/tmp/swc-orch/preflight-3c3ffd4.log` | lint ok (0 errors, 1 unrelated warning), `typecheck:convex` ok, `test` 196 files and 4032 tests passed, `build` ok | vitest, keyless build, lint |
| `/tmp/swc-orch/ci-parity-7cf99ec.log` | install, lint, typegen, `tsc` rc=0, test, build rc=0, "CI PARITY OK" | tsc (main app) |
| `/tmp/swc-orch/e2e-30-working.log` | HEAD 6fa66c2 (after ede0145): 115 passed. Includes the five `e2e/case-study-stage.spec.ts` tests at lines 165, 175, 192 and 212 | Playwright stage spec |
| `/tmp/swc-orch/vitest-after-swarm15.log` | 196 files, 4031 tests passed (earlier run, before ede0145) | supporting only |

`/tmp/swc-orch/tsc-30.log` is 0 bytes and carries no exit marker. It is not cited. The `tsc rc=0` line in `ci-parity-7cf99ec.log` is used instead.

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP SC / requirement) | Status | Evidence |
|---|---|---|---|
| 1 | CSE-01: core column, counter-rotating rotors, rising pylons, crown and label bays from the landing part builders, in the study's accent, larger on screen than the old plinth | ✓ VERIFIED (old-plinth size from source values) | Builders imported from `lib/engine/parts.ts` (`lib/rigs/casestudy.ts:5`): `buildChassis`, `buildCore`, `buildRotor` (x3, `:39-44`), `buildPiston` (x10 pylons, `:50-59`), `buildCrown` (`:61-62`), `buildCartridge` (x4 bays, `:64-73`). Accent: `ACCENT_MIX = 0.55` (`:16`) and tint on crystal, violet, unit (`:24-30`). Counter-rotation: `spin()` gives rotor0 +90, rotor1 -140, rotor2 +210 (`lib/rigs/states/casestudy.ts:57-59`). Pylon rise: `litModules` (`lib/case-study-stage.ts:38-41`), tested "raises pylons cumulatively and never lowers one" (`lib/rigs/casestudy-stage-contract.test.ts:96`). Size: old rig used `k.plinth(plinth, 2.1, 8)` with pylons at radius 1.5 and camera distances 37-39 (`git show 914669a^:lib/rigs/casestudy.ts:40-42`, `:44-45`, `git show 914669a^:lib/rigs/states/casestudy.ts:19-27`). Now bays sit at radius 2.86 and poles reach 3.1 (`lib/rigs/states/casestudy.ts:15`, `lib/rigs/casestudy.ts:15`), with camera distances 23.4-24.5 (`lib/rigs/states/casestudy.ts:23-30`). No test measures the old plinth (see Notes). |
| 2 | CSE-02: 27 cubes change formation on every beat along arcs; each study's motif selects choreography and tempo; cubes drift while idle; amplitudes bounded; reduced motion shows one still frame | ✓ VERIFIED | Every beat changes preset: `lib/rigs/choreography.test.ts:107` ("changes preset on every beat from the hero to the last beat"). Each motif sequence is 7 distinct presets, so neighbours differ, including the wrap (`MOTIFS` `lib/rigs/choreography.ts:111-117`; test `:78`). Arcs: `transit()` with `ARC_LIFT` and swirl (`lib/rigs/choreography.ts:168-194`), test "leaves each beat exactly in the next beat's rest pose" (`choreography.test.ts:144`). Motif and tempo: `choreographyFor` (`choreography.ts:151-156`), tests `lib/case-study-engine.test.ts:39-44` and `choreography.test.ts:94`. Bounds: "turns a cube at most 45 degrees and moves it at most 1.25 units per keyframe" (`choreography.test.ts:128`). Idle drift: `CASESTUDY_IDLE` sway, spin, hover (`lib/rigs/casestudy.ts:12`) and four `k.loop` idle starters (`:85-90`); contract test "keeps the cubes alive without scrolling" (`casestudy-stage-contract.test.ts:185`) checks only that these values are present. Reduced motion: `spine.ts:381-409` returns before the scroll timeline (`:451`), `setupLive` (`:561`) and idle starters (`:567`); e2e "draws one complete still frame and stays still" (`e2e/case-study-stage.spec.ts:209-225`, passed in log). |
| 3 | CSE-03: `lib/case-study-stage.ts` is the one scene contract; every emitted key resolves to a non-hero state; beats capped | ✓ VERIFIED | `lib/case-study-stage.ts` is pure (no three import, `:4`). `CASESTUDY_MAX_BEATS = 48` (`:8`). `beatIndex` clamps NaN and negatives to 0 and overflow to 47 (`:28-31`). States `s0..s47` (`lib/rigs/states/casestudy.ts:85-86`) and fixed scenes `faq`, `sources`, `related`, `download`, `back` (`:102-136`). `stateFor` falls back to hero on a missing key (`lib/rigs/states/index.ts:76-80`). The contract test asserts `state(scene)` is not the hero state for every emitted key (`casestudy-stage-contract.test.ts:50-57`, `EMITTED` at `:19`). The page routes beats through `beatScene` (`app/case-studies/[slug]/page.tsx:54`). |
| 4 | CSE-04: zero text intrusion for every non-hero beat at 1280x800, 1366x768, 1440x900, 1920x1080; hero never worse than blog reference; at 390x844 the object lies inside the stage band | ✓ VERIFIED | Geometry test on the real camera chain: `describe.each(DESKTOP)` at `lib/rigs/casestudy-stage-geometry.test.ts:28-33` and `:200-212` (offenders must be empty for every non-hero scene, machine and cubes). Hero vs blog book engine: `:214-219`. Phone band: "fills the stage band on a phone and never leaves it" (`:249-`), with bounds inside 4 px margins of the canvas (`:27`, `:38`) and width share at least 0.6. The mirrored canvas matches the CSS: desktop `.stage__engine` inset `var(--header-h) 0 0 34%` (`app/globals.css:614-617`), phone inset `60px` top and `34%` bottom (`app/globals.css:2422`, `:2445-2446`). Camera mirror: fov 24 and the narrow-aspect zoom match `lib/motion/spine.ts:205` and `:276-277`. The geometry test passed in `preflight-3c3ffd4.log`. |
| 5 | CSE-05: click ping, WebGL fallback, DPR cap, off-screen pause and dispose behave exactly as before; vitest, Playwright stage spec, tsc, lint and keyless build pass | ✓ VERIFIED (ping: unchanged baseline, not click-tested; dispose: additive, see Notes 1-2) | See Notes 1 and 2 for the ping and dispose details. WebGL fallback: `is-fallback` at `lib/motion/spine.ts:176`, `:206`, `:395`, `:592`, and `viewport.ts:44` returns null without WebGL. DPR cap: `viewport.ts:47` and `:97`, `Math.min(devicePixelRatio, 2)`. Off-screen pause: `IntersectionObserver` sets `inView` (`viewport.ts:108-114`), and render is held while out of view (`viewport.ts:154`). `lib/engine/viewport.ts`, `lib/motion/live.ts` and `components/EngineStage.tsx` (rig-agnostic stage code) have no change in phase scope since before 914669a. Gates: lint, typecheck:convex, vitest 196/4032 and build (`preflight-3c3ffd4.log`), tsc rc=0 (`ci-parity-7cf99ec.log`), Playwright 115 passed including the five case study stage tests (`e2e-30-working.log`). |

**Score:** 5/5 truths verified (1 present, behavior-unverified: the case study click ping, see `behavior_unverified_items`)

### Required Artifacts

| Artifact | Status | Details |
|---|---|---|
| `lib/case-study-stage.ts` | ✓ VERIFIED | Pure scene contract; imported by page, rig, states and tests |
| `lib/rigs/casestudy.ts` | ✓ VERIFIED | Built from `lib/engine/parts.ts`; registers hero, 48 beats and 5 fixed formations; `k.loop` idle starters (`:85-90`); default surface 0 (`:22`) |
| `lib/rigs/states/casestudy.ts` | ✓ VERIFIED | `casestudyStates` covers every emitted key (`:92-137`) |
| `lib/rigs/choreography.ts` | ✓ VERIFIED | 10 presets (`:44-104`), 5 motif sequences of length 7 (`:111-117`), `transit`/`beatMove` arcs (`:168-199`) |
| `lib/rigs/kit.ts` | ✓ VERIFIED | `loops` (`:88`) and `loop` (`:242-245`), `dispose()` cancels loops and frees swarm (`:270-274`); additive, see Note 2 |
| Test files (7 in covered set) | ✓ VERIFIED | Passed in `preflight-3c3ffd4.log`. No `.skip`, `.only`, TODO or debt markers |
| `e2e/case-study-stage.spec.ts` | ✓ VERIFIED | Five tests (`:165`, `:175`, `:192`, `:212`); all passed in `e2e-30-working.log`. Changed in 8aa3114, which is in HEAD's history |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `app/case-studies/[slug]/page.tsx` | `lib/case-study-stage.ts` | `beatScene`, `CASESTUDY_SCENES`, `bayLabels` | ✓ WIRED | page.tsx:15, 54, 117, 120-209 |
| `lib/rigs/casestudy.ts` | `lib/rigs/choreography.ts` | `choreographyFor`, `beatMove`, `fixedMove` registered per scene | ✓ WIRED | casestudy.ts:76-83 |
| `lib/rigs/states/casestudy.ts` | `lib/case-study-stage.ts` | `litModules`, `bayKey`, `CASESTUDY_MAX_BEATS` | ✓ WIRED | states/casestudy.ts:1 |
| `lib/rigs/kit.ts` `loop` | rig `dispose()` | `loops.forEach(cancel)` | ✓ WIRED | kit.ts:270-272; covered by kit-dispose.test.ts |
| `lib/motion/live.ts` click ping | case study rig | `setupLive` (`spine.ts:561`), click listener (`live.ts:486`), floor plane at `rig.surface` (`live.ts:138`) | ⚠️ WIRED, click not exercised for this rig | See behavior_unverified_items |

### Requirements Coverage

| Req | Verdict | Evidence |
|---|---|---|
| CSE-01 | ✓ SATISFIED | Truth 1 |
| CSE-02 | ✓ SATISFIED | Truth 2 |
| CSE-03 | ✓ SATISFIED | Truth 3 |
| CSE-04 | ✓ SATISFIED | Truth 4 |
| CSE-05 | ✓ SATISFIED with the notes below | Truth 5 |

### Owner and Operator Items

None. ROADMAP marks phase 48 as Type: Code with "No Tavus, PAL, Convex or env write". The owner decision in ede0145 is recorded in Note 1.

### Gaps Summary

No gaps. All five CSE criteria pass on the evidence above. One behavior is present and wired but not exercised by any test (the case study click ping), recorded as behavior_unverified: 1.

## Notes (not gaps)

1. **Click ping (CSE-05), checked against current code.** The ping was not removed from the case study stage. At 914669a the rig passed `surface: CASESTUDY.deck` (deck 0.62), which lifted the ping to the deck. ede0145 removed that argument. The rig now calls `createKit({ floor: 4.2, unitIdle: CASESTUDY_IDLE })` (`lib/rigs/casestudy.ts:22`), so `surface` defaults to 0 (`lib/rigs/kit.ts:257`). Before phase 48 the rig called `createKit({ floor: 4.2 })` (`git show 914669a^:lib/rigs/casestudy.ts:39`), which is also surface 0. So the ping now matches the pre-phase baseline, which is what "unchanged" in CSE-05 asks for. The ping code is untouched: `live.ts` has no change since before 914669a, and the ping, click listener and floor plane are at `live.ts:191`, `:486` and `:138`. The guard is `lib/rigs/news-rigs.test.ts:171-177`, which expects surface 0 for casestudy. The deck assertion was removed from `casestudy-stage-contract.test.ts:178`. Two things remain stale. `aimee-48-01-PLAN.md:103` ("the click ping reaches every cube from the deck") and `aimee-48-01-SUMMARY.md:66` ("surface = CASESTUDY.deck") describe the reverted state. Both are covered files and were not edited here. The ede0145 commit message cites "phase 47 SC5" as the owner decision, not "q1". `aimee-47-VERIFICATION.md:50` records the same change.
2. **Dispose (CSE-05) is additive, not byte-identical.** `kit.ts` `dispose()` gained `loops.forEach(cancel)` and `swarm?.dispose()` (`kit.ts:270-274`), added by review fixes CR-03 and CR-04 (`aimee-48-REVIEW.md`). Nothing was removed. The change applies to every rig built by `createKit`. The spine cleanup order is unchanged (`spine.ts:368-378`: live, scanner, rig, viewport). `kit-dispose.test.ts` covers the new behaviour for casestudy and realm (3 tests). The ROADMAP word "unchanged" for dispose could be tightened. This verifier did not treat it as a failure.
3. **Digest.** Regenerated with `verification.fingerprint` over the 13 implementation files. The command added the PLAN and SUMMARY automatically. The covered set does not include `spine.ts`, `viewport.ts`, `live.ts` or `globals.css`, so a change to those files would not mark this record stale. They were checked by hand: `spine.ts` has phase hunks only from 914669a (`holdPoints`, `SCRUB_IDLE`), and `globals.css` gained only link-padding rules after the phase (826fb39, d297ee2, at `globals.css:2644+`), none on stage selectors.
4. **Larger than old plinth (CSE-01)** is established from pre-phase and current source values, not a rendered comparison. No test measures the old plinth. The footprint test compares against the blog book engine only (at least 0.85 of book area at 1440x900 and 1280x800, `casestudy-stage-geometry.test.ts:232-247`).
5. **Geometry mirror.** `casestudy-stage-geometry.test.ts` re-implements the camera chain (`cameraFor`) and canvas bounds. It matches current `spine.ts` and the CSS, but drift in those files would not fail the test by itself.
6. **Reduced motion under scroll.** The reduced branch in `lib/motion/spine.ts:381-409` returns before the scroll timeline (`:451`), the render loop, `setupLive` and the idle starters. Scrolling does not redraw the stage under reduced motion. The e2e reduced-motion test checks stillness without scrolling, which is what this path guarantees.
7. **e2e per-test lines.** `e2e-30-working.log` lists the five case-study-stage tests by name (lines 1-5 of the matches) and the total of 115 passed. The earlier `local://` artifacts cited by the previous record are not reachable from this verifier and are not cited here.
8. **SECURITY.md gap.** No `aimee-48-SECURITY.md` exists in this phase directory. Recorded as a gap. Not created.

---

_Verified: 2026-11-01T01:27:21Z_
_Verifier: the agent (gsd-verifier)_
