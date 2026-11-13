---
phase: aimee-48-case-study-engine-stage
plan: 01
subsystem: ui
tags: [case-study, stage, rigs, choreography, motion, e2e]
requires:
  - phase: "47"
    provides: shared stage kit (Rig.surface, ORBIT_MOVE), news text-clearance rule and the geometry test helpers
provides:
  - Case Study Engine rig for /case-studies/[slug]: core column, crystal, three counter-rotating rotors, ten rising pylons, crown, four label bays, tinted per study
  - lib/case-study-stage.ts, the pure scene contract between the case study page and the rig
  - lib/rigs/choreography.ts, pure cube presets, five motif sequences, arc transitions between beats
  - k.loop(animation) in the stage kit, so a rig's dispose() cancels its endless idle animations and frees the InstancedMesh buffers
  - Vitest contract, choreography, geometry and dispose guards and a Playwright stage spec
affects: [phase-49, phase-50, phase-51, phase-52]
actuals:
  tokens: 0
  tasks: 7
  commits: 1
tech-stack:
  added: []
  patterns: [pure scene contract, pure Formation presets selected by study motif, additive k.loop for cancellable idle animations]
key-files:
  created:
    - lib/case-study-stage.ts
    - lib/rigs/choreography.ts
    - lib/rigs/casestudy-stage-contract.test.ts
    - lib/rigs/casestudy-stage-geometry.test.ts
    - lib/rigs/choreography.test.ts
    - lib/rigs/kit-dispose.test.ts
    - e2e/case-study-stage.spec.ts
  modified:
    - lib/rigs/casestudy.ts
    - lib/rigs/states/casestudy.ts
    - lib/rigs/kit.ts
    - lib/case-study-engine.test.ts
    - lib/rigs/news-rigs.test.ts
    - lib/rigs/news-stage-geometry.test.ts
key-decisions:
  - D-48-01 [owner] the case study stage becomes a richer engine in the landing family
  - D-48-02 reuse SpinePage, EngineStage, setupSpine, createKit and lib/engine/parts.ts; no new animation system or dependency
  - D-48-03 one pure scene contract, every emitted key resolves to a non-hero state
  - D-48-04 choreography presets are pure Formation functions; a study's motif picks the sequence and tempo
  - D-48-05 news text-clearance rule on the real camera chain
  - D-48-06 the /case-studies index (catalogue rig) is unchanged
  - D-48-07 legacy scene keys problem and toc removed
  - D-48-08 news tests that pinned the old single-formation shape realigned
duration: 1 day
completed: 2026-10-26
---

# Phase 48 Plan 01 Summary

Branch `feat/case-study-3d-redesign`, base HEAD `1338ff1`; all work uncommitted until the orchestrator commits it (one commit, `Refs ut-mvpaoom2-18277cf8`).

## Built

- **Scene contract** (`lib/case-study-stage.ts`, no three import):
  - `CASESTUDY_MAX_BEATS = 48`; `beatIndex` clamps (NaN and negatives to 0, infinity to 47); `beatScene(n)` returns `s0`..`s47`.
  - `CASESTUDY_SCENES`: `hero`, `faq`, `sources`, `related`, `download`, `back`.
  - `litModules(beat)`: hero 1, else `min(10, 2 + floor(beat / 2))`; `CASESTUDY_MODULES = 10`.
  - `CASESTUDY_BAYS = 4`, `bayKey`, `bayLabels(labels)` returns `bay0`..`bay3` and drops extras.
- **Engine rig** (`lib/rigs/casestudy.ts`):
  - built from `lib/engine/parts.ts` (`buildChassis`, `buildCore`, `buildRotor`, `buildPiston`, `buildCrown`, `buildCartridge`); parts: chassis, core, `rotor0..2`, ten `module0..9` pylons, crown, `bay0..3`;
  - the study's accent tints crystal, violet trim and the 27 cubes (`ACCENT_MIX = 0.55`) and a glow ring on the deck;
  - `surface = CASESTUDY.deck` (0.62), so the click ping rings on the deck;
  - idle through `CASESTUDY_IDLE` ({spin 40, tilt 9, sway 14, hover 0.12}) plus four looping starters (crystal, rotor boosts, pylon pump, bay LEDs), each wrapped in `k.loop`;
  - registers one formation and one transit tempo per scene: hero, `s0`..`s47`, and the fixed scenes.
- **State table** (`lib/rigs/states/casestudy.ts`):
  - a state for the hero, each of `s0`..`s47` and each fixed scene; no `problem` or `toc` key;
  - camera steps round the engine per beat from `BEAT_VIEWS` and `BEAT_TURN = 34`; pylons from `litModules`; rotors drift apart with progress; the facing bay carries the label; crown opens only at the end (`finale`).
- **Choreography** (`lib/rigs/choreography.ts`):
  - presets `ring`, `armillary`, `vortex`, `curtain`, `fountain`, `helix`, `converge`, `lattice`, `pillars`, `cloud` plus the rest pose; each places 27 cubes inside `FIELD_RADIUS 3`, `FIELD_FLOOR 0.9`, `FIELD_CEIL 5.7`;
  - motifs `orbit`, `lattice`, `field`, `stack`, `relay`, each a 7-preset sequence with its own tempo (orbit 0.55 turns / 24 frames, lattice 0.4 / 22, field 0.7 / 28, stack 0.45 / 22, relay 0.65 / 26);
  - `choreographyFor(motif, key)` falls back to `orbit` for an unknown motif; `transit` sweeps a preset through the hold and arcs every cube into the next beat's rest pose; `beatMove`, `fixedMove`, `beatPreset`, `FIXED_SCENES`, `MOTIF_NAMES`, `DEFAULT_MOTIF`.
- **Stage kit** (`lib/rigs/kit.ts`, additive, added by the hardening wave): `k.loop(animation)` records a looping animation; `dispose()` cancels recorded loops first, then calls `swarm?.dispose()` (instance buffers), then frees geometries and materials. `k.ripple` loops go through it. `lib/motion/spine.ts` already calls `rig.dispose()` in `cleanup()`, so it needed no change for this.
- **Readout**: `casestudy` entry in `lib/rigs/meta.ts` reads "Case Study Engine" (`27 units`, `3 rotor rings`, `10 rising pylons`, `4 label bays`). That file and the README rig row are edited in the same working tree by phase 51 and are listed in plan aimee-51-01, not here.
- **Tests**:
  - `lib/rigs/casestudy-stage-contract.test.ts` (15 tests): clamping, every emitted scene resolves to its own state, wiring invariant for every study (built parts, anchored labels, defined formations), one facing bay labelled per beat, cumulative pylons, camera step per beat, formation change per beat, rotors and crown at the end, 27 cubes, accent tint, ping on the deck reaching every cube, idle, one formation per scene;
  - `lib/rigs/choreography.test.ts` (15 tests): 27 finite cubes per preset, own order per motif, `orbit` fallback, eight studies open on different beats, stability, preset change on every beat, bounds, at most 45 degrees of turn and 1.25 units of travel per keyframe, each beat ends in the next beat's rest pose, scale and roll fixed through a hold, cubes actually move;
  - `lib/rigs/casestudy-stage-geometry.test.ts`: real camera chain, per desktop viewport (non-hero intrusion zero; hero not worse than the blog book), 1024x768 (not worse than the book), phone footprint (inside the stage band);
  - `lib/rigs/kit-dispose.test.ts` (3 tests per rig, for `casestudy` and `realm`): every idle loop cancelled and paused after `dispose()`, instanced swarm freed once, double dispose tolerated;
  - `lib/case-study-engine.test.ts`: every published study names a motif the choreography knows;
  - `e2e/case-study-stage.spec.ts`: for ompos and purple-team the engine boots with its variant; each study paints in its own colour (the share of saturated pixels near its own accent hue beats the share near the other study's accent and clears a floor, a measure that does not depend on the random frame); scrolling turns the camera and redraws the stage; reduced motion draws one still frame and stays still; clean console and page (Vercel script 404s filtered).
- **Realigned news tests (D-08)**: `lib/rigs/news-rigs.test.ts` drops the old case study scene list and the `MODULE_COUNT` import from the motion-family test, expects a positive `rig.surface` for `casestudy` in the ping-surface test, and gets an explicit 60 s `beforeAll` timeout (added by the hardening wave after a hook timeout on a loaded machine). `lib/rigs/news-stage-geometry.test.ts` drops the old case study geometry case and its `rigs.casestudy.surface` is 0 assertion. The case study invariants moved to the new tests; news assertions are unchanged.

## Deviations

1. **Hardening wave after review (not in the plan).** Review finding 3 (idle loops never cancelled) and finding 4 (InstancedMesh buffers never freed) were fixed in `lib/rigs/kit.ts` with an additive `k.loop` rather than the reviewer's proposed `Kit.idle` returning disposers. `lib/rigs/kit.ts` and `lib/rigs/kit-dispose.test.ts` therefore join this phase's file list; `lib/rigs/realm.ts` (phase 51) also adopts `k.loop`. Older rigs are unchanged and still discard their loop handles.
2. **Files outside the plan list.** `lib/rigs/meta.ts` and README.md carry the phase 48 readout and rig row but are owned by plan aimee-51-01 (see CONTEXT).
3. **Readout span.** The `casestudy` meta entry sets `span: 0.2`, which the plan did not mention.

## Assumptions (non-blocking defaults)

- q1: "more like a Case Study engine like our Landing Page" means the landing engine's parts and family, not a copy of the tower.
- q2: "more dynamic movements" is met by a different preset on every beat, arcs between presets, and idle motion that continues without scrolling.
- q3: the catalogue rig behind the /case-studies index stays as it is (D-06).
- q4: no separate mobile motion profile; the runtime already caps DPR at 2, pauses off-screen and hidden, falls back to the CSS stage and renders a still frame for reduced motion.

## Verification

Observed by the orchestrator (whole-branch gates):

- Pre-hardening tree: `tsc` 0, eslint 0 errors (4 pre-existing warnings), vitest 136 files / 1967 tests, full Playwright suite 136 passed 0 failed.
- After the hardening wave: `tsc` 0, lint 0 errors; the hardening agents verified their changes with vitest.
- Final gate totals are recorded in aimee-48-VERIFICATION.md.
- Visual evidence kept outside the repo: renders in `/tmp/cs-view/*.png` (tiered machine with crown, rotors, rising pylons and label bays; the crown opens at download).
- Lighthouse (lab, SwiftShader, 4x CPU throttle, noisy shared machine), case study page, before and after the whole branch (phases 49 and 52 also change this page): mobile performance 46 -> 51, CLS 0.082 -> 0.001; desktop performance 53 -> 76; accessibility 100, best-practices 96, SEO 100 before and after.
- Code review: `aimee-48-REVIEW.md`, 2 findings touching this phase (1 medium, 1 low), both fixed.

## Follow-ups

- Older rigs still discard their idle loop handles; they can adopt `k.loop`.
- Reuse of the Case Study Engine on the /case-studies index instead of the `catalogue` rig (D-06).
- A keyboard equivalent for the stage ping (no reference stage has one).
- Lighthouse performance (hydration-gated LCP on SwiftShader) is not addressed.
