---
phase: aimee-48-case-study-engine-stage
verified: 2026-10-26T23:30:00Z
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
covered_digest: "v3:sha256:510acc8bf11af466872d0f642ccf8e1a182f0a01e99efe6bc481d4e92380a585"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 48: Case Study Engine Stage Verification Report

**Phase Goal:** Turn the case study stage into a Case Study Engine in the landing family, with cubes that change formation on every beat and a scene contract the page can bind to, while keeping the cubes off the chapter text (CSE-01 through CSE-05)
**Verified:** 2026-10-26T23:30:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The casestudy rig builds a core column with a crystal, counter-rotating rotors, ten pylons that rise with the reader's progress, a crown and four label bays from the landing part builders, tinted in the study's accent, per D-01 and D-02 | ✓ VERIFIED | `lib/rigs/casestudy.ts:3-8` imports `buildChassis/buildCore/buildRotor/buildPiston/buildCrown/buildCartridge` from `lib/engine/parts.ts` and builds all of them: chassis+core (`:22-30`), 3 `rotor${i}` (`:32-37`), 10 `module${j}` pylons (`:42-50`), crown (`:52-53`), 4 `bay${i}` cartridge bays with anchors (`:55-64`); accent tint via `ACCENT_MIX = 0.55` (`:11,23-27`); counter-rotation proved by `spin()` signs `+90/-140/+210` in `states/casestudy.ts:45-47` and alternating idle boosts (`casestudy.ts:87`); rising proved by `modules(lit)` poses (`states/casestudy.ts:32-37`) driven by `litModules` with contract test "raises pylons cumulatively" and "speeds the rotors up and opens the crown only at the end" (`crownOpen` only at download/back); per-study tint proved by contract test "tints the machine in each study's accent" (distinct crystal/cube colours across all 8 variants) and the orchestrator-observed e2e accent-share test (each study's share of saturated pixels near its own accent hue beats its share near the other study's accent, 4/4 repeats) |
| 2 | The 27 cubes change preset on every beat from the hero to the last beat, travel on arcs, keep drifting while the page is idle, and each study's motif selects its own sequence and tempo, per D-04 | ✓ VERIFIED | `CUBES = 27 = UNIT_COUNT` (`choreography.ts:13`, choreography test "place exactly the engine's 27 cubes"); preset change on every beat proved by choreography test "changes preset on every beat from the hero to the last beat" (neighbours and wrap-round always differ, prime-7 ring + stride in {1,2,3}) and contract test "changes the cubes' formation on every beat" (mean cube travel > 0.5 between consecutive scenes); arcs proved by `transit()` (`choreography.ts:162-190`: sweep + `ARC_LIFT` + swirl blend, ends exactly in the next beat's rest pose — "leaves each beat exactly in the next beat's rest pose" test); idle drift via `CASESTUDY_IDLE` sway/tilt/hover (`casestudy.ts:14`) + contract test "keeps the cubes alive without scrolling"; motif→sequence/tempo via `choreographyFor` (`choreography.ts:148-152`, 5 distinct orders, unknown falls back to `orbit`) with `CASE_STUDY_VARIANTS` giving each study its own motif (`lib/case-study-engine.ts:4-12`) and test "makes the eight studies play different opening beats"; bounds (radius ≤ 3, y in [0.9, 5.7], ≤45°/keyframe) covered by the presets and motion-budget tests |
| 3 | lib/case-study-stage.ts is the one scene contract, and every key it can emit resolves to a state that is not the hero state, per D-03 | ✓ VERIFIED | `lib/case-study-stage.ts:1-40` is pure (no three import): `CASESTUDY_MAX_BEATS = 48`, clamped `beatIndex` (NaN/negatives→0, past-cap→47), `beatScene`, `litModules` (hero 1, else `min(10, 2+floor(beat/2))`), 4 bays with `bayLabels` dropping extras; `casestudyStates` defines hero + all `s0..s47` + faq/sources/related/download/back (`states/casestudy.ts:106-137`); contract test "gives every emitted scene its own state, never the hero fallback" iterates all 48 beats + 5 fixed scenes against `stateFor`; contract test "maps any number to a numbered beat inside the cap" pins the clamp; test "only poses built parts, shows anchored labels and uses defined formations, for every study" proves the contract binds to the real rig for every variant |
| 4 | No non-hero beat intrudes into the text column at 1280x800, 1366x768, 1440x900 and 1920x1080, the hero never exceeds the blog book, 1024x768 stays at or under the book, and at 390x844 the object lies inside the stage band, per D-05 | ✓ VERIFIED | `lib/rigs/casestudy-stage-geometry.test.ts` reuses the real camera chain (`cameraFor` mirrors spine + viewport: fov 24, canvas 66% from 34%, drifts 0-12°, narrow-aspect zoom) over a full 12-turn orbit × every keyframe × both hover bobs: desktop suite asserts zero offenders (cubes and machine, every study, every non-hero scene) at all four sizes (`:205-216`); hero suite asserts casestudy ≤ book on cubes and machine at all four sizes (`:218-223`); 1024x768 suite asserts chapters and hero ≤ book (`:227-234`); phone suite asserts the object stays inside the 390x844 stage band with ≥4px margins and fills ≥60% of its width (`:254-260`); footprint suite asserts ≥85% of the book's mean chapter area at 1440x900 and 1280x800 (`:246-249`). Orchestrator-observed: responsive audit 312 runs, card escapes 394→0, mobile-fit subset 25 passed |
| 5 | Click ping, WebGL fallback, DPR cap, off-screen pause and dispose are unchanged, per D-02 | ✓ VERIFIED | Ping: `surface = CASESTUDY.deck` wired through `createKit` (`casestudy.ts:20`, `kit.ts:248`) + contract test "rings the click ping on the deck and reaches every cube" (`FIELD_RADIUS ≤ shadow×1.25`); dispose: `kit.ts:261-272` cancels every `k.loop` handle then `swarm?.dispose()` (CR-03/CR-04 fixes) + `kit-dispose.test.ts` proves cancel + buffer-free + double-dispose tolerance for casestudy; fallback/DPR/pause untouched by this phase — fallback paths at `spine.ts:163,193,382,587`, DPR cap `min(dpr,2)` at `viewport.ts:47,97`, off-screen pause at `spine.ts:553` + `viewport.ts:89,103-116` are outside the phase diff (phase diff touches none of those lines); e2e asserts `data-rig="casestudy"`, canvas present, no `is-fallback`, and a clean console/page-error gate on every test (Vercel 404s filtered as in existing specs); reduced-motion still frame covered by the e2e reduced-motion suite (canvas paints, then frozen), observed passing |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/case-study-stage.ts` | Pure scene contract (beats, bays, labels) | ✓ VERIFIED | Exports `CASESTUDY_MAX_BEATS`, `CASESTUDY_SCENES`, `CASESTUDY_MODULES`, `CASESTUDY_BAYS`, `beatIndex`, `beatScene`, `litModules`, `bayKey`, `bayLabels`; no three import; substantive, imported by rig + states |
| `lib/rigs/choreography.ts` | Pure presets, motif sequences, arc transitions | ✓ VERIFIED | Exports `PRESETS` (10), `MOTIF_NAMES`, `DEFAULT_MOTIF`, `FIXED_SCENES`, `choreographyFor`, `beatPreset`, `transit`, `beatMove`, `fixedMove`; substantive, imported by rig + tests |
| `lib/rigs/casestudy.ts` | Engine rig build | ✓ VERIFIED | Builds chassis/core/rotors/pylons/crown/bays from `parts.ts`, tints per variant, registers 48+6 formations, 4 looping idle starters via `k.loop`; substantive |
| `lib/rigs/states/casestudy.ts` | State table (hero + 48 beats + 5 fixed) | ✓ VERIFIED | `CASESTUDY` constants, `modules`/`rotors`/`spin`/`facingBay`/`beatCam`, `casestudyStates`; substantive, registered in `states/index.ts:73` |
| `lib/rigs/casestudy-stage-contract.test.ts` | Contract + progression + rig invariants | ✓ VERIFIED | 3 describes (contract, beat progression, rig); clamp, non-hero, parts/anchors/formations, bay labels, pylons, formation change, crown gating, tint, ping reach |
| `lib/rigs/casestudy-stage-geometry.test.ts` | Clearance + footprint invariants | ✓ VERIFIED | Desktop/1024/phone/footprint suites on the real camera chain, all studies |
| `lib/rigs/choreography.test.ts` | Preset bounds + sequence + motion budget | ✓ VERIFIED | Presets, motif sequences, per-study choreographies (bounds, 45°/1.25u budget, rest-pose handoff, scale/roll fixed, actually moves) |
| `e2e/case-study-stage.spec.ts` | Stage spec under `npm run test:e2e` | ✓ VERIFIED | Boot-per-variant, accent-share, scroll-camera, reduced-motion suites; auto clean console/page-error gate; `test:e2e` script exists in `package.json:11` |

**Artifacts:** 8/8 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `lib/case-study-engine.ts` | `lib/rigs/casestudy.ts` | `CASE_STUDY_VARIANTS` accent/motif/labels → `buildCasestudyRig(variant)` | ✓ WIRED | `registry.ts:42` passes the loader variant through; `casestudy.ts:21` tints from `variant.accent`, `:83` selects choreography from `variant.motif`/`variant.key`; `case-study-engine.test.ts:44` pins every variant motif to a known `MOTIF_NAMES` entry |
| `lib/rigs/states/casestudy.ts` + `lib/rigs/casestudy.ts` | `lib/case-study-stage.ts` | `beatScene`/`litModules`/bays | ✓ WIRED | States file imports 6 names (`states/casestudy.ts:1`); rig imports `CASESTUDY_BAYS/MAX_BEATS/MODULES/SCENES/bayKey` (`casestudy.ts:3`); note: `choreographyFor` is read by the rig (`casestudy.ts:7`), not the states file — the states↔choreography join is the shared `casestudy:${scene}` formation-key namespace, proven by the "registers one formation per scene" + "defined formations for every study" contract tests |
| `lib/motion/spine.ts` | `casestudyStates` | `stateFor` in `lib/rigs/states/index.ts` | ✓ WIRED | `spine.ts:12` imports `stateFor`, `:149,182` map every `[data-scene]` chapter through it; `states/index.ts:73` registers `casestudy: casestudyStates`; full-chain proof is the geometry test's `stateFor(name, scene)` + formation lookup per scene |
| Geometry test | spine + viewport camera chain | fov 24, canvas 66% from 34%, drift 0-12° | ✓ WIRED | `casestudy-stage-geometry.test.ts:66-83` mirrors the production chain constants; same pattern as the phase-47 news geometry test |

**Wiring:** 4/4 connections verified

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `buildCasestudyRig(variant)` | accent/motif/labels | `CASE_STUDY_VARIANTS[slug]` via registry loader + `stage.dataset.variant` (`spine.ts:136-158`) | ✓ FLOWING | Crystal/trim/cube tint distinct per study (contract tint test); choreography distinct per study (opening-beats test); bay anchors `bay0..3` exist for every variant's labels |
| beat states | `litModules` / `facingBay` | `beatIndex` clamp + beat number; camera azimuth | ✓ FLOWING | Pylon count rises 1→10 across beats; exactly one facing-bay label per beat (contract tests) |
| e2e stage | `data-rig` / `data-variant` | spine boot from `stage.dataset` | ✓ FLOWING | Spec asserts `data-rig="casestudy"` and variant JSON `{key, accent}` per study |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full typecheck | `npx tsc --noEmit` (orchestrator-observed on final tree) | exit 0 | ✓ PASS (cited) |
| Lint | `npm run lint` (orchestrator-observed) | 0 errors (4 pre-existing warnings in untracked convex/_generated) | ✓ PASS (cited) |
| Full unit suite | `npx vitest run` (orchestrator-observed) | 139 files / 2011 passed | ✓ PASS (cited) |
| Keyless production build | `npm run build` (orchestrator-observed) | exit 0, 243 static pages | ✓ PASS (cited) |
| E2E stage/hero/layout/case-study specs | `npm run test:e2e` (orchestrator-observed, loaded machine) | 52 passed + 5 flaky-passed; 2 failures environmental (news@1024 passed on re-run; scramble-markup fails identically on untouched baseline) | ✓ PASS (cited) |
| Accent-share spec repeats | `e2e/case-study-stage.spec.ts` (orchestrator-observed) | passed 4 of 4 | ✓ PASS (cited) |
| Mobile-fit subset | `e2e/mobile-fit.spec.ts` (orchestrator-observed) | 25 passed; full 77/77 on pre-hardening build | ✓ PASS (cited) |
| SEO crawl (55 news/blog/case-study URLs, JS off) | orchestrator-observed before→after | titles ≤60: 9/39→38/39; descriptions 120-160: 0/39→39/39; wordCount/timeRequired/mentions/articleSection/RSS: all present; JSON-LD valid 55/55 | ✓ PASS (cited) |
| Lighthouse lab (SwiftShader, shared machine) | orchestrator-observed baseline→final | case-study mobile 46→51, CLS 0.082→0.001; desktop 53→76; a11y 100 / best-practices 96 / SEO 100 | ✓ PASS (cited) |
| Responsive audit (312 runs) | orchestrator-observed | card escapes 394→0; mobile sweep sub-4.5:1 share 0% | ✓ PASS (cited) |
| Visual spot-checks (final build) | orchestrator-observed screenshots | hero + mid-page breather unobstructed; mobile cards legible | ✓ PASS (cited) |

Not re-run by this verifier per assignment (shared saturated machine; orchestrator already ran them). Spec/test names above were read from the spec files in this run; pass counts are the orchestrator-observed results on this exact tree.

### Probe Execution

No phase-declared or conventional `scripts/*/tests/probe-*.sh` probes apply to this engine-stage phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CSE-01 | aimee-48-01 | Case Study Engine from landing part builders, study accent + labels, larger than old plinth | ✓ SATISFIED | Truth 1 |
| CSE-02 | aimee-48-01 | New formation every beat on arcs, per-motif choreography + tempo, idle drift with bounds, reduced-motion still frame | ✓ SATISFIED | Truth 2 + reduced-motion e2e suite |
| CSE-03 | aimee-48-01 | `lib/case-study-stage.ts` is the one scene contract; every emitted key resolves to a defined non-hero state; beats capped | ✓ SATISFIED | Truth 3 |
| CSE-04 | aimee-48-01 | Text clearance at 4 desktop sizes, hero ≤ book, 1024 ≤ book, phone inside stage band, proven on the real camera chain | ✓ SATISFIED | Truth 4 |
| CSE-05 | aimee-48-01 | Ping/fallback/DPR/pause/dispose unchanged; choreography + contract vitest guards; stage-spec e2e; gates green | ✓ SATISFIED | Truth 5 |

All 5 PLAN-declared IDs match REQUIREMENTS.md's Phase 48 mapping (CSE-01..05). No orphaned requirements: no other IDs map to this phase.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| 8 phase source/spec files + 5 test files | `TODO/FIXME/XXX/TBD/PLACEHOLDER/not implemented/coming soon` | — | None | Zero matches |
| Same set | `console.log`-only handlers / `return null` / `=> {}` stubs | — | None | Zero matches; idle starters and formations are all registered and asserted used |

### Human Verification Required

None. All five truths are proven by unit/geometry/e2e evidence or orchestrator-observed runs; the remaining subjective feel items (engine look, choreography taste) are owner spot-checks, not gates.

### Gaps Summary

No gaps. All 5 truths verified against the current tree with file:line evidence read in this run, all 8 artifacts substantive and wired, all 4 key links connected with real data flowing from `CASE_STUDY_VARIANTS` through the rig to the stage, and the orchestrator-observed gates green (tsc 0, lint 0 errors, vitest 139/2011, keyless build 243 pages, e2e environmental-only failures identical on baseline). Review findings touching this phase (CR-03, CR-04) were fixed in-tree (`k.loop` + `swarm?.dispose()`) and are covered by `kit-dispose.test.ts`. Out-of-scope owner/operator items (Tavus KB re-provision, private repo names in docs, `lib/deck.ts` rig count, lab Lighthouse, editorial nits) remain outside this phase per the assignment and are not gaps.

---

_Verified: 2026-10-26T23:30:00Z_
_Verifier: Claude (gsd-verifier)_
