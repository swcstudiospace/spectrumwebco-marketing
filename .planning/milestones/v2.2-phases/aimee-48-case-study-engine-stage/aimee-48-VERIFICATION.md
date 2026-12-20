---
phase: aimee-48-case-study-engine-stage
verified: 2026-11-26T16:20:00Z
status: human_needed
score: 2/5 roadmap success criteria verified at HEAD 448276c (SC2, SC3); SC1, SC4, SC5 present but behavior-unverified, human/owner checks remain
covered_files:
  - .planning/milestones/v2.2-phases/aimee-48-case-study-engine-stage/aimee-48-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-48-case-study-engine-stage/aimee-48-01-SUMMARY.md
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
covered_digest: "v3:sha256:1ecf0b35e770839314b65fe68020a02353464d917c78fa730c7d1f39c7587cf7"
behavior_unverified: 3
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 3/5 at HEAD cb6418b (SC2, SC3, SC4)
  previous_head: cb6418b
  verified_head: 448276c
  gaps_closed:
    - "Test-helper defect at e2e/case-study-stage.spec.ts:213 is closed at HEAD: commit 9a30960 rewrote waitForOrbit (:120) to require a 1.5 s steady readout and redrawnAt (:145) to hold still across the screenshot; SC5 playwright evidence at cb6418b no longer applies but the fixed helper is present and correct in source."
    - "SC2 re-proved at HEAD with a fresh run: lib/rigs/choreography.test.ts, 74 passed, single-file vitest at 448276c."
    - "SC3 re-proved at HEAD with a fresh run: lib/rigs/casestudy-stage-contract.test.ts + lib/rigs/kit-dispose.test.ts, 23 passed, at 448276c."
  gaps_remaining:
    - "SC1 on-screen size versus the old plinth (CSE-01): footprint/frame tests exist but no old-plinth bounding-box comparison was run at HEAD and single-viewport visual comparison was not done."
    - "SC4 geometry pass (CSE-04): casestudy-stage-geometry.test.ts exists and covers the four desktop widths, but its single-file run at HEAD timed out at 240 s with no pass observed; not counted as verified."
    - "SC5 gates (CSE-05): lint, tsc, full vitest, Playwright spec and keyless build were not run at HEAD (assignment forbids full suites; orchestrator wave gates own them). DPR cap and off-screen/hidden pause, though present in lib/engine/viewport.ts:50,109,101,115,122-137, have no device-level test."
    - "Ping-surface decision (owner): lib/rigs/casestudy.ts:261 calls createKit({floor, unitIdle}) with no surface, so the ping ring does not target CASESTUDY.deck (0.62) as plan D-08/SUMMARY state; code and news-rigs tests agree on no-surface, planning text does not."
    - "SC5 wording 'behave exactly as before' does not describe the additive k.loop/dispose change (owner decision, unchanged from the prior verification)."
  regressions: []
  regression_note: "Sources moved since cb6418b (phases 58-63 redesigned the casestudy rig from core-column engine to assembly gantry and repriced footprint/frame gates). Covered digest changed from e978c36f... to 1ecf0b35..., so the cb6418b Playwright 9/9 and tsc results were not reused. Only the targeted single-file vitest runs above were executed at HEAD."
gaps: []
deferred: []
behavior_unverified_items:
  - truth: "SC1: the engine is larger on screen than the old plinth (CSE-01)"
    test: "Render /case-studies/ompos at 1440x900 at HEAD 448276c and measure the engine canvas bounding box against the pre-phase-48 plinth baseline at 1338ff1, same study, side by side; also record whether the assembly-gantry part set is accepted as the Case Study Engine."
    expected: "Engine bounding box visibly larger than the plinth baseline; owner rules whether the gantry (platform, crane, arms, product blocks, four bays) satisfies the SC1 part list, superseded by phase 63."
    why_human: "No test compares on-screen size to the old plinth; the literal SC1 part list (core column, rotors, pylons, crown) is superseded by the gantry at HEAD and needs an owner ruling, which no grep can supply."
  - truth: "SC4: zero text intrusion at 1280x800, 1366x768, 1440x900, 1920x1080 and 390x844 stage-band containment (CSE-04)"
    test: "Run lib/rigs/casestudy-stage-geometry.test.ts to completion at HEAD and, if green, open one case-study page at 1280x800 scrolled mid-page to confirm cubes clear the chapter text visually"
    expected: "Geometry suite passes; mid-page view shows the object clear of the text column"
    why_human: "The single-file run timed out at 240 s at HEAD with no pass observed; the test's own verdict was not obtained, and the full-page visual check needs a human."
  - truth: "SC5: DPR cap at 2 and off-screen/hidden frame-loop pause (CSE-05)"
    test: "Emulated DPR 3 page plus scrolling the stage out of view and tab-switching; observe canvas pixel ratio and render loop"
    expected: "Pixel ratio capped at 2; frame loop pauses off-screen and when hidden"
    why_human: "Code at lib/engine/viewport.ts:50,109,101,115,122-137 is present, but no unit or e2e test exercises devicePixelRatio, IntersectionObserver or document.hidden."
human_verification:
  - "Confirm SC1 on-screen size versus the old plinth and rule on the gantry part set (see behavior_unverified_items)."
  - "Confirm SC4 geometry pass and visual text clearance (see behavior_unverified_items)."
  - "Confirm SC5 DPR cap and off-screen pause (see behavior_unverified_items)."
  - "Owner: decide ping-surface drift (no surface set at lib/rigs/casestudy.ts:261 versus CASESTUDY.deck 0.62 in plan D-08) and the SC5 'exactly as before' wording versus additive dispose."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 48: Case Study Engine Stage Verification Report

**Phase Goal:** The case study stage is a Case Study Engine in the landing engine's family, and its cubes move on every beat instead of sitting in one formation
**Verified:** 2026-11-26 at HEAD 448276c
**Status:** human_needed
**Re-verification:** Yes — after source motion since cb6418b; fresh fingerprint; targeted single-file vitest runs at HEAD; full suites deliberately not run per assignment (orchestrator wave gates own them).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / CSE-01: the stage builds an engine in the landing family, larger than the old plinth, in each study's accent | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Rig builds via `createKit` (`lib/rigs/casestudy.ts:261`), accent tint at `:267,269`, four bays at `:313,319,334`, 27-unit swarm (`UNIT_COUNT = 27`, `lib/engine/parts.ts:85`). On-screen size vs the old plinth is not measured at HEAD. Literal SC1 parts (core column, rotors, pylons, crown) are superseded by the phase-63 assembly gantry — see Findings. |
| 2 | SC2 / CSE-02: the 27 cubes change formation on every beat along arcs, per-study choreography, idle drift, reduced-motion still frame | ✓ VERIFIED | Choreography at HEAD: `CUBES = 27` (`lib/rigs/choreography.ts:10`), `FIELD_RADIUS` `:15`, `MOTIFS` `:120`, `choreographyFor` `:160`, `beatPreset` `:167`, arc `transit` `:178`, `beatMove` `:219`, `fixedMove` `:228`; idle `CASESTUDY_IDLE` (`lib/rigs/casestudy.ts:27`) with `k.loop` starters at `:448-454`; still frame via `scanner = null` when reduced (`lib/motion/spine.ts:316`), `draw()` at `:489`, `writeUnits(..., 0)` at `:556`. Fresh run: `lib/rigs/choreography.test.ts` 74 passed at HEAD. |
| 3 | SC3 / CSE-03: `lib/case-study-stage.ts` is the one scene contract; every emitted key resolves to a defined non-hero state; beat count capped | ✓ VERIFIED | Contract: `CASESTUDY_MAX_BEATS = 48` (`lib/case-study-stage.ts:8`), `CASESTUDY_SCENES` `:10`, `CASESTUDY_MODULES = 10` `:20`, `CASESTUDY_BAYS = 4` `:26`, `beatIndex` clamp `:29-30`, `beatScene` `:33`, `litModules` `:38`, `bayKey` `:43`, `bayLabels` `:46-47`. States: `casestudyStates` (`lib/rigs/states/casestudy.ts:262`) with `heroParts` `:251`, `beatMachine` `:159`, per-scene formations `:266,274,281,288,296,304`; page binds via `beatScene(flow.length)` (`app/case-studies/[slug]/page.tsx:54`). Fresh run: contract + dispose suites 23 passed at HEAD. |
| 4 | SC4 / CSE-04: zero text intrusion at four desktop sizes, hero never worse than the blog reference, 390x844 inside the stage band, proven on the real camera chain | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Geometry suite exists (`lib/rigs/casestudy-stage-geometry.test.ts`): desktop widths `1280/1366/1440/1920` at `:44-49`, shared camera-chain harness, footprint and frame gates. Single-file run at HEAD timed out at 240 s with no pass observed — not counted as verified. |
| 5 | SC5 / CSE-05: click ping, WebGL fallback, DPR cap, off-screen pause and dispose unchanged; tsc, lint, vitest, Playwright spec and keyless build pass | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Runtime guards present: ping (`lib/motion/live.ts:198,269,335`; e2e check at `e2e/case-study-stage.spec.ts:287-294`), fallback (`lib/motion/spine.ts:222,314,300,305,651,892`), DPR cap (`lib/engine/viewport.ts:50,109`), pause (`:101,115,122,128,137,164,166`; `renderLoop.pause()` at `lib/motion/spine.ts:850`), dispose (`lib/rigs/kit.ts:249-250,277-281`; `rig.dispose()` at `lib/motion/spine.ts:630`). Targeted vitest (choreography 74, contract+dispose 23) passes, but lint, tsc, full vitest, Playwright run and keyless build were not run at HEAD per assignment. |

**Score:** 2/5 truths verified (3 present, behavior-unverified)

### Deferred Items

None. No later milestone phase covers these gaps; the phase-63 gantry supersession is an owner ruling, not a deferred item.

### Advisory (New Scope, Unevidenced)

| # | Finding | Category | Why Advisory |
|---|---------|----------|--------------|
| 1 | The casestudy rig at HEAD is the phase-63 assembly gantry, not the core-column/rotor/pylon/crown engine SC1 names; goal-level family membership holds but the SC1 part list does not literally | architectural | New-scope (post-verification redesign); no deterministic test pins either part list as the SC1 contract — owner ruling required |
| 2 | `lib/motion/spine.ts` and `lib/motion/live.ts` changed substantially since the phase-48 baseline and were not re-audited line by line | architectural | Out-of-phase churn; targeted checks pass but full line audit was out of scope |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/case-study-stage.ts` | Pure scene contract | ✓ VERIFIED | Exports MAX_BEATS, SCENES, MODULES, BAYS, beatIndex, beatScene, litModules, bayKey, bayLabels (`:8-47`) |
| `lib/rigs/choreography.ts` | Cube presets, motifs, arc transit | ✓ VERIFIED | 27 cubes, five motif sequences, per-beat presets, arc `transit` |
| `lib/rigs/casestudy.ts` | Engine rig build + pose | ✓ VERIFIED (gantry form) | `buildCasestudyRig` `:260`, accent tint, bays, `k.loop` idle; part set is the gantry, not the SC1 literal |
| `lib/rigs/states/casestudy.ts` | State table for every emitted key | ✓ VERIFIED | `casestudyStates` `:262`; hero + 48 beats + fixed scenes each with formation |
| `lib/rigs/kit.ts` | Cancellable loops + dispose | ✓ VERIFIED | `loop` `:249-250`, `dispose` cancels loops + frees swarm at `:277-281` |
| `lib/engine/viewport.ts` | DPR cap + visibility pause | PRESENT, not exercised | Cap `:50,109`, pause `:101,115,122-137`; no test exercises them |
| `lib/motion/spine.ts` | Reduced still, fallback, dispose wiring | PRESENT | `reduce` handling `:207,316,489,556`; `is-fallback` `:222,314`; `rig.dispose()` `:630` |
| `e2e/case-study-stage.spec.ts` | Stage spec (boot, colour, scroll, ping, reduced) | PRESENT, not run at HEAD | Boot `:206`, colour `:253`, scroll redraw `:270-285`, ping `:287-294`, reduced `:297-311`; fixed `waitForOrbit` `:120` / `redrawnAt` `:145` present (9a30960 closed) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/case-studies/[slug]/page.tsx` | `lib/case-study-stage.ts` | `beatScene` import `:15`, render `:54` | WIRED | Page tags chapters by contract keys |
| `lib/rigs/states/casestudy.ts` | `lib/case-study-stage.ts` + `lib/rigs/choreography.ts` | `CASESTUDY_MAX_BEATS`/`litModules` imports; `beatMachine`/`casestudyFormation` | WIRED | Every contract key has a posing state; contract suite (23 passed with dispose) pins this |
| `lib/rigs/casestudy.ts` | `lib/rigs/kit.ts` | `createKit` `:261`, `k.loop` `:448-454` | WIRED | Idle loops recorded for dispose; dispose suite passes |
| `lib/motion/spine.ts` | `lib/rigs/states/index.ts` → `casestudyStates` | `stateFor` mapping (via registry) | WIRED | Prior verification established the chain; contract suite's `stateFor("casestudy", scene)` exercises it |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `lib/rigs/states/casestudy.ts` | `formation` per scene | `casestudyFormation(scene)` `:77` + choreography presets | Yes — formation drives per-beat cube poses | ✓ FLOWING |
| `lib/rigs/casestudy.ts` | accent tint | `variant?.accent` `:262-269` | Yes — per-study accent, e2e colour check exists | ✓ FLOWING |
| `lib/case-study-stage.ts` | `litModules` / `bayLabels` | Deterministic beat math; variant labels via page | Yes — product growth and bay anchors | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Choreography invariants (27 cubes, per-beat presets, bounded arcs) | `npx vitest run lib/rigs/choreography.test.ts` | 1 file, 74 tests passed (44.8 s) at HEAD 448276c | ✓ PASS |
| Scene contract + dispose (keys resolve, loops cancelled) | `npx vitest run lib/rigs/casestudy-stage-contract.test.ts lib/rigs/kit-dispose.test.ts` | 2 files, 23 tests passed (3.8 s) at HEAD 448276c | ✓ PASS |
| Text-clearance geometry at four widths + 390x844 | `npx vitest run lib/rigs/casestudy-stage-geometry.test.ts` | Timed out at 240 s — RUN header only, no pass/fail observed | ? SKIP (incomplete) |
| Full gates (tsc, lint, full vitest, Playwright, keyless build) | — | Not run at HEAD per assignment (orchestrator wave gates own them); cb6418b results not reused after digest change | ? SKIP |

### Probe Execution

No `scripts/*/tests/probe-*.sh` probes declared for this phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CSE-01 | aimee-48-01 | Engine from shared parts, larger than plinth, accent + labels | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Rig + accent + bays present (`lib/rigs/casestudy.ts:261,267,313`); size vs plinth unmeasured; literal parts superseded (Finding 1) |
| CSE-02 | aimee-48-01 | 27 cubes per-beat arcs, per-motif choreography, idle drift, reduced still frame | ✓ VERIFIED | `lib/rigs/choreography.ts:10,120,160,167,178,219`; idle `lib/rigs/casestudy.ts:27,448-454`; still `lib/motion/spine.ts:316,489,556`; 74 passed |
| CSE-03 | aimee-48-01 | One scene contract, keys resolve to non-hero states, beats capped | ✓ VERIFIED | Contract `:8-47`; states `:262`; 23 passed |
| CSE-04 | aimee-48-01 | No text intrusion at four widths; hero/blog reference; 390x844 band | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Geometry suite exists (`:44-49`) but run timed out at 240 s |
| CSE-05 | aimee-48-01 | Ping, fallback, DPR cap, pause, dispose unchanged; gates pass | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Guards present (see SC5 row); targeted vitest passes; full gates not run at HEAD |

All five IDs (CSE-01..CSE-05) appear in both `.planning/milestones/v2.2-REQUIREMENTS.md` and `.planning/REQUIREMENTS.md`. No orphaned requirements: both list exactly CSE-01..CSE-05 for Phase 48.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | — | `TODO/FIXME/XXX/TBD/HACK/PLACEHOLDER` grep over `lib/case-study-stage.ts`, `lib/rigs/casestudy.ts`, `lib/rigs/states/casestudy.ts`, `lib/rigs/choreography.ts`, `lib/rigs/kit.ts`, `lib/engine/viewport.ts`, `lib/motion/spine.ts`, `lib/motion/live.ts`, `e2e/case-study-stage.spec.ts` | — | Clean; no debt markers, no empty handlers |

### Findings (not code gaps)

1. **Ping-surface drift (owner decision, carried).** Plan D-08 and SUMMARY say `surface = CASESTUDY.deck` (0.62). HEAD's `lib/rigs/casestudy.ts:261` sets no surface, so the rig uses the default. Code and tests agree on no-surface; the planning text does not. If the owner rules 0.62 a must-have, SC5 becomes `gaps_found`.
2. **Gantry supersession (owner decision, new since cb6418b).** Phase 63 replaced the core-column engine with the assembly gantry. The goal-level truth (landing-family engine, per-beat cube motion) holds; SC1's literal part list does not. Owner rules whether the gantry satisfies SC1.
3. **Geometry run cost.** The geometry suite exceeds 240 s in this environment; its verdict at HEAD was not obtained. Orchestrator gates should allow a longer timeout or run it as a separate job.
4. **Mirrored camera chain.** The geometry test mirrors `spine.ts`/`viewport.ts` rather than importing the live chain (carried from prior verification). The contract suite remains the guard that code and test agree.
5. **Untested runtime guards.** DPR cap and off-screen/hidden pause have no test (carried). The `behavior_unverified` items above cover them.

## Notes

1. The historical test-helper defect is closed: `git show 9a30960` fixed `e2e/case-study-stage.spec.ts` (wait for a 1.5 s steady readout; hold still across the screenshot). The fixed helpers are at `:120-153` at HEAD.
2. This report deliberately does not reuse the cb6418b Playwright 9/9, tsc, or seven-file vitest results: the covered digest changed (`e978c36f` → `1ecf0b35`), so those results do not describe HEAD 448276c.
3. The assignment forbids full suites, so lint, tsc, full vitest, Playwright and the keyless build were not run here. The orchestrator wave gates are the source of truth for SC5's gate clause.

---

_Verified: 2026-11-26 at HEAD 448276c_
_Verifier: gsd-verifier (verification-refresh at HEAD; targeted single-file vitest runs at HEAD; geometry run timed out, full gates not run by assignment)_
