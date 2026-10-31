---
phase: aimee-48-case-study-engine-stage
verified: 2026-10-31T11:55:18Z
status: passed
score: 5/5 must-haves verified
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
covered_digest: "v3:sha256:e29d4fa5f01f1726be6099848894ffe563dc89d1c1a8925b5275dfa32c7e6b43"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 48: Case Study Engine Stage Verification Report

**Phase Goal:** The case study stage is a Case Study Engine in the landing engine's family, and its cubes move on every beat instead of sitting in one formation (CSE-01 through CSE-05)
**Verified:** 2026-10-31T11:55:18Z
**Status:** passed
**Re-verification:** Yes. Refresh after the stored digest went stale. The only covered file changed since the 2026-10-26 verification is `e2e/case-study-stage.spec.ts` (commit 8aa3114, an ancestor of HEAD dea6f92). No test was removed; the scroll helper and the orbit reader changed. Code-level truths were re-read against the current tree.

## Scope and evidence rules

- Read-only: no vitest, playwright, next build, tsc, eslint, npm install or preflight was run by this verifier.
- Test evidence is the stored preflight log `local://ut-mvvqwxsa-84f89805-post-review-preflight.log` (196 files, 4032 tests passed at dea6f92) and the stored e2e summary `local://ut-mvvqwxsa-84f89805-e2e-full-run-summary.json` (379 passed, 5 failed; none of the five is in this phase).
- Working tree: the phase's covered files have no uncommitted changes.

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP SC / requirement) | Status | Evidence |
|---|---|---|---|
| 1 | CSE-01: core column, crystal, counter-rotating rotors, rising pylons, crown and label bays from the landing part builders, accent-tinted, larger on screen than the old plinth | ✓ VERIFIED (old-plinth size from source values) | `lib/rigs/casestudy.ts:3-8` imports `buildChassis/buildCore/buildRotor/buildPiston/buildCrown/buildCartridge` from `lib/engine/parts.ts` and builds chassis+core, `rotor0..2`, `module0..9` pylons, crown, `bay0..3` (`:22-64`). Accent tint: `ACCENT_MIX = 0.55` (`:16`). Counter-rotation: `spin()` returns `rotor0 +90x`, `rotor1 -140x`, `rotor2 +210x` (`lib/rigs/states/casestudy.ts:57-58`). Pylon rise: `litModules` (`lib/case-study-stage.ts:38-41`), tested by "raises pylons cumulatively". "Larger than old plinth" rests on source values, not a rendered measurement. Pre-phase chapter cameras sat at dist 37–39 (faq 48) (`git show 914669a^:lib/rigs/states/casestudy.ts`). Current chapter cameras are at dist 23.4–24.5 with the same fov 24 (`lib/motion/spine.ts:205`, `BEAT_VIEWS` in `lib/rigs/states/casestudy.ts`). Old cube ring: `ring(3.5, 2.3)` (`git show 914669a^:lib/rigs/casestudy.ts`). New machine: about 2.7 wide and 5.3 tall (`lib/rigs/choreography.ts` header comment). [INFERENCE] At the same fov the new object spans roughly 52% of the view height against roughly 17% for the old one. No test measures the old plinth directly (see Notes). |
| 2 | CSE-02: 27 cubes change formation on every beat, travel on arcs, study motif selects choreography and tempo, drift while idle, bounded amplitudes, reduced motion shows one still frame | ✓ VERIFIED | Every beat changes preset: `lib/rigs/choreography.test.ts` "changes preset on every beat from the hero to the last beat" (every sequence is 7 distinct presets and strides are 1–3, so neighbours and the wrap always differ). Contract test "changes the cubes' formation on every beat" (mean travel > 0.5). Arcs: `transit()` in `lib/rigs/choreography.ts` (sweep, `ARC_LIFT`, swirl blend), tested by "leaves each beat exactly in the next beat's rest pose". Motif selects sequence and tempo: `MOTIFS` table and `choreographyFor`, tested by "makes the eight studies play different opening beats" and "gives every motif its own order". Bounded: "turns a cube at most 45 degrees and moves it at most 1.25 units per keyframe" and "keeps every cube finite and inside the field at every keyframe". Idle drift: `CASESTUDY_IDLE` (`lib/rigs/casestudy.ts:12`) plus `rig.idle` loops started at `lib/motion/spine.ts:567` in the non-reduced path; contract "keeps the cubes alive without scrolling". Reduced motion: the `if (reduce)` branch (`spine.ts:381-409`) returns before `onScroll`, the scanner and `rig.idle` (`spine.ts:552-567`), so a reduced visitor gets one `draw()` after prepare, plus resize, font-load and density redraws. e2e "reduced motion draws one complete still frame and stays still" checks that the canvas hash is unchanged after 1s (passes per the e2e summary). |
| 3 | CSE-03: `lib/case-study-stage.ts` is the one scene contract; every emitted key resolves to a non-hero state; beats capped | ✓ VERIFIED | `lib/case-study-stage.ts` is pure (no three import); `CASESTUDY_MAX_BEATS = 48`; `beatIndex` clamps NaN/negatives to 0 and overflow to 47. `lib/rigs/states/casestudy.ts:85-137` defines `s0..s47` (loop at `:85`), `casestudyStates` (`:92`) with `hero` and `faq/sources/related/download/back`. `stateFor` (`lib/rigs/states/index.ts:76-80`) falls back to `hero` on a missing key, so the contract test "gives every emitted scene its own state, never the hero fallback" is a real guard. The page emits only these keys: `app/case-studies/[slug]/page.tsx:54` routes every card and breather through `beatScene`, and fixed scenes use `CASESTUDY_SCENES`. The page has no other `data-scene` values (`problem` and `toc` were removed). |
| 4 | CSE-04: zero non-hero intrusion at 1280x800, 1366x768, 1440x900, 1920x1080; hero never worse than blog book; 1024x768 at or under book; 390x844 object inside stage band | ✓ VERIFIED | `lib/rigs/casestudy-stage-geometry.test.ts` (12 tests) passed in the preflight log: "case study stage at 1920x1080 / 1440x900 / 1366x768 / 1280x800" (zero offenders, cubes and machine, every study, every non-hero scene), "never intrudes more than the blog book engine on the hero", "keeps its cubes no further into the text than the book engine" at 1024x768, and "fills the stage band on a phone and never leaves it". The camera chain is mirrored, not imported, and the mirror matches current source: zoom `1+(1.05-aspect)*0.95*span` (`lib/motion/spine.ts:277`, `rigMeta.casestudy.span 0.2`), fov 24 (`spine.ts:205`), canvas `inset: var(--header-h) 0 0 34%` (`app/globals.css:613-615`), `--header-h` 64px (`globals.css:22`) and 60px in the phone query (`globals.css:2422`), phone bottom inset 34% (`globals.css:2446`). |
| 5 | CSE-05: click ping, WebGL fallback, DPR cap, off-screen pause and dispose unchanged; choreography and contract vitest; Playwright stage spec; tsc, lint, vitest, keyless build pass | ✓ VERIFIED (see Notes on "dispose") | Unchanged: phase commit 914669a touched no `components/EngineStage.tsx` or `lib/engine/viewport.ts` code. The DPR cap (`lib/engine/viewport.ts:47,97`), IntersectionObserver pause (`viewport.ts:108-116`) and `is-fallback` path (`lib/motion/spine.ts:176,206,395,592`) lie outside the phase's hunks; the spine hunks are `holdPoints` and `SCRUB_IDLE` only. Vitest (preflight log): choreography 74, contract 15, geometry 12, kit-dispose 6, case-study-engine 32, news-rigs 17, news-stage-geometry 46, all passed. Gates from the preflight log: `SWC_FRONTEND_TSC_PASS`; `ok lint` (0 errors; 2 warnings in a /tmp review copy, none in phase files); `ok test` (196 files, 4032 tests); `ok build` (keyless, `CONVEX_DEPLOY_KEY not set`); `SWC_PREFLIGHT_PASS`. Playwright: `e2e/case-study-stage.spec.ts` defines boot (ompos, purple-team), own-colour paint, scrolling camera, reduced motion, and an auto fixture that fails on page or console errors. The full e2e summary does not list `e2e/case-study-stage.spec.ts` among its five failures, and its `specs_not_in_failure_list` says the failure list is complete. Per-test pass lines are elided in that summary. |

**Score:** 5/5 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Status | Details |
|---|---|---|
| `lib/case-study-stage.ts` | ✓ VERIFIED | Pure scene contract; imported by page, rig, states and tests |
| `lib/rigs/casestudy.ts` | ✓ VERIFIED | Built from `lib/engine/parts.ts`; registers hero, 48 beats and 5 fixed formations; `k.loop` idle starters |
| `lib/rigs/states/casestudy.ts` | ✓ VERIFIED | `casestudyStates` covers every emitted key |
| `lib/rigs/choreography.ts` | ✓ VERIFIED | 10 presets, 5 motif sequences, `transit`/`beatMove` arcs |
| `lib/rigs/kit.ts` | ✓ VERIFIED | Additive `k.loop` and `swarm?.dispose()` in `dispose()` (see Notes) |
| Test files (7) | ✓ VERIFIED | Passed in preflight log; no `.skip`, `.only` or debt markers |
| `e2e/case-study-stage.spec.ts` | ✓ VERIFIED | Present; not in the e2e failure list. Changed in 8aa3114, which is in dea6f92's history |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `app/case-studies/[slug]/page.tsx` | `lib/case-study-stage.ts` | `beatScene`, `CASESTUDY_SCENES`, `bayLabels` | ✓ WIRED | page.tsx:15, 54, 120-209 |
| `lib/rigs/casestudy.ts` | `lib/rigs/choreography.ts` | `choreographyFor`, `beatMove`, `fixedMove` registered per scene | ✓ WIRED | casestudy.ts:81-83 |
| `lib/rigs/states/casestudy.ts` | `lib/case-study-stage.ts` | `litModules`, `bayKey`, `CASESTUDY_MAX_BEATS` | ✓ WIRED | states/casestudy.ts:1 |
| `lib/rigs/kit.ts` `loop` | rig `dispose()` | `loops.forEach(cancel)` | ✓ WIRED | kit.ts dispose; covered by kit-dispose.test.ts |

### Requirements Coverage

| Requirement | Plan | Status | Evidence |
|---|---|---|---|
| CSE-01 | aimee-48-01 | ✓ SATISFIED | Truth 1 |
| CSE-02 | aimee-48-01 | ✓ SATISFIED | Truth 2 |
| CSE-03 | aimee-48-01 | ✓ SATISFIED | Truth 3 |
| CSE-04 | aimee-48-01 | ✓ SATISFIED | Truth 4 |
| CSE-05 | aimee-48-01 | ✓ SATISFIED | Truth 5 |

All five REQUIREMENTS.md entries for Phase 48 are covered. No orphaned requirement IDs.

### Anti-Patterns

Scan of the 13 implementation and test files: no `TODO`, `FIXME`, `XXX`, `TBD`, `HACK`, `PLACEHOLDER`, `coming soon`, `not implemented`, `.only(`, `.skip(`, `xit(`, `xdescribe` or `console.log`. Zero matches. No stub returns.

### Human Verification Required

None required for the code-level criteria. Owner-live and device checks belong to phases 39, 40 and 41 and were not used as evidence.

### Gaps Summary

No gaps. All five CSE criteria pass on the evidence above.

## Notes (not gaps)

1. **Dispose wording (CSE-05).** The ROADMAP text says dispose is "unchanged". The rig-level `dispose()` gained two additive steps in `lib/rigs/kit.ts` (cancel recorded loops, `swarm?.dispose()`), added by review fixes CR-03 and CR-04 (`aimee-48-REVIEW.md`). Nothing was removed. The viewport dispose and the spine cleanup order are unchanged. `kit-dispose.test.ts` covers the new behaviour. The owner may wish to tighten the wording of CSE-05. This verifier did not treat it as a failure.
2. **"Larger than old plinth" (CSE-01)** is established from pre-phase and current source values, not a rendered comparison. No test measures the old plinth. The footprint test compares against the blog book engine only (at least 0.85 of book area at 1440x900 and 1280x800).
3. **Geometry mirror.** `casestudy-stage-geometry.test.ts` re-implements the camera chain (`cameraFor`) and canvas bounds. It matches current `spine.ts` and `globals.css`, but drift in those files would not fail the test by itself.
4. **Reduced motion under scroll.** The reduced branch in `lib/motion/spine.ts:381-409` returns before the scroll timeline (`timeline = tl`, `spine.ts:451`), the render loop, the scanner and `rig.idle` are created. Scrolling therefore does not redraw the stage; the only draws are the initial one, resize, font-load and density redraws. The e2e reduced-motion test checks stillness without scrolling, which is what this path guarantees.
5. **Digest change.** The stored `covered_digest` was stale because of 8aa3114 (spec scroll helper). The fingerprint was recomputed with the 13 implementation files plus the phase's own PLAN and SUMMARY.
6. **SECURITY.md gap.** No `aimee-48-SECURITY.md` exists in this phase directory. Recorded as a gap. Not created.
7. **e2e per-test lines.** The e2e run summary does not store per-test pass lines for `case-study-stage.spec.ts`; the pass is established by the summary's complete failure list. The summary also reports an earlier isolated rerun of targeted tests (pings, scramble sinks, scrolling camera) passing 4 of 4 on this tree.

---

_Verified: 2026-10-31T11:55:18Z_
_Verifier: the agent (gsd-verifier)_
