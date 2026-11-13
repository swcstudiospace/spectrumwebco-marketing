# Phase 48: Case Study Engine Stage - Context

**Gathered:** 2026-10-26
**Status:** Code done; final verification evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss) and curated by the orchestrator from the owner's request, a measured baseline of the case study stage and camera projection measurements. Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that already ships.

<domain>
## Phase Boundary

Owner request (2026-10-26): "our Case Study pages 3D objects need to be more like a Case Study engine like our Landing Page and our cubes need more dynamic movements."

Baseline (HEAD 1338ff1, before this work): the case study stage was a small flat plinth with ten tiny pylons and 27 cubes in ONE formation for the whole page. The blog stage is a large book engine and the landing stage is a tiered tower.

Close CSE-01 through CSE-05.

In scope: the `casestudy` rig and its state table, the scene contract `lib/case-study-stage.ts`, the choreography presets in `lib/rigs/choreography.ts`, the readout entry for the rig, and the guards (vitest geometry, contract and choreography tests, and a Playwright stage spec). Planning records for this phase.

Out of scope: the page layout, card splitting and breathers (phase 49); SEO and structured data (phase 50); the `catalogue` rig behind the /case-studies index (D-06); any other page's look or behaviour; React Three Fiber, a second scene wrapper or a new animation system; any Tavus, PAL, Convex or env write.

</domain>

<decisions>
## Implementation Decisions

### Where this sits

- **D-01 [owner]:** The case study stage becomes a richer engine in the landing family: a core column with a crystal, counter-rotating rotors, rising pylons, a crown and label bays, larger on screen than the old plinth and tinted in each study's accent. The cubes change formation on every beat.

- **D-02 [orchestrator]:** Reuse the engine: `SpinePage` -> `EngineStage` -> `setupSpine`, `createKit`, and the landing part builders in `lib/engine/parts.ts` (exports unchanged). Rigs stay lazy chunks via `lib/rigs/registry.ts`. No new animation system and no new dependency. The WebGL fallback, the DPR cap, the off-screen and hidden-tab pause, the reduced-motion still frame and `rig.dispose` apply unchanged.

### Scene contract

- **D-03 [orchestrator]:** `lib/case-study-stage.ts` is the one contract between the page and the rig, pure (no three import) so a server component can use it.
  - `CASESTUDY_MAX_BEATS = 48`; `beatScene(n)` returns `s0`..`s47`, clamped (NaN and negatives land on `s0`, anything past the cap reuses the last beat).
  - `CASESTUDY_SCENES`: `hero`, `faq`, `sources`, `related`, `download`, `back`.
  - `litModules(beat)`: pylons raised, `min(10, 2 + floor(beat / 2))`; the hero raises one. `CASESTUDY_MODULES = 10`, `CASESTUDY_BAYS = 4`, `bayLabels(labels)` returns `bay0`..`bay3` and drops extra labels.
  - Every key the module can emit resolves to a state that is not the hero state.

### Choreography

- **D-04 [orchestrator]:** Choreography presets are pure `Formation` functions in `lib/rigs/choreography.ts`. A study's `motif` (`lattice`, `orbit`, `field`, `stack`, `relay`, from `CASE_STUDY_VARIANTS` in `lib/case-study-engine.ts`) selects its preset sequence and tempo through `choreographyFor(motif, key)`. Every preset appears once per sequence, so neighbours and the wrap round always differ; an unknown motif falls back to `orbit`. Units travel between presets on arcs through `rig.moving` (`transit`), each beat leaves the cubes in the next beat's rest pose, and idle sway and hover run on top so the page keeps moving without scrolling. Cube turn per keyframe is at most 45 degrees and travel at most 1.25 units, scale and roll stay fixed through a hold.

### Text clearance

- **D-05 [orchestrator]:** Text clearance is the news rule from phase 47. Zero intrusion into the chapter text column for every non-hero beat at 1280x800, 1366x768, 1440x900 and 1920x1080; the hero is never worse than the blog reference at the same width; at 1024x768 the cubes go no further into the text than the blog book; at 390x844 the object lies inside the stage band. Proven by `lib/rigs/casestudy-stage-geometry.test.ts` on the real camera chain.

### Scope kept small

- **D-06 [orchestrator]:** The /case-studies index (`catalogue` rig) is not changed. The optional item was skipped.

- **D-07 [orchestrator]:** The legacy scene keys `problem` and `toc` are gone from `lib/rigs/states/casestudy.ts`: the page binds to the scene contract (phase 49), so the table holds only keys the contract can emit and the old `MODULE_COUNT` export is removed.

- **D-08 [orchestrator]:** `lib/rigs/news-rigs.test.ts` and `lib/rigs/news-stage-geometry.test.ts` pinned the old single-formation case study shape. Their case study invariants moved to the new casestudy tests; the news assertions are unchanged. The ping-surface test now expects `casestudy` to draw its ping on a positive `rig.surface` like wire and paper.

### Claude's Discretion

Part geometry of the engine inside D-01, preset shapes and tempo numbers inside D-04, and camera numbers inside D-05.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/engine/parts.ts`: the landing part builders (core column, rotors, pylons, crown) the engine is composed from.
- `lib/rigs/kit.ts`: `createKit`, `k.part`, `k.anchor`, `k.units` (27 instanced cubes), `k.moving`, `ORBIT_MOVE`, `BODY_MOVE`, `BODY_SCALE`, `Rig.surface`.
- `lib/rigs/states/util.ts`: `st(name, [rot, pitch, dist, y], {...})`.
- `lib/motion/spine.ts`: `stateFor(rig, scene)` maps each chapter scene to a state; the hero is the fallback.
- `lib/motion/live.ts`: the click ping, drawn at `rig.surface`.
- `lib/case-study-engine.ts`: `CASE_STUDY_VARIANTS` and `caseStudyVariant(slug)` give each published study its key, accent, motif and four bay labels.
- `lib/rigs/news-stage-geometry.test.ts`: the real camera chain (fov 24, canvas 66% of the width from 34%, drift 0-12 degrees) and the blog book reference the new geometry test follows.
- `e2e/stage.spec.ts`, `e2e/hero-clearance.spec.ts`, `playwright.config.ts`: the e2e pattern (system Chrome, SwiftShader WebGL).

### Integration Points
- `lib/rigs/registry.ts` loads `casestudy` lazily; `lib/rigs/states/index.ts` maps `casestudy` to `casestudyStates`.
- `lib/rigs/meta.ts` holds the readout entry "Case Study Engine" (`27 units`, `3 rotor rings`, `10 rising pylons`, `4 label bays`). That file is edited by phase 51 as well and is listed in plan aimee-51-01.
- The README rig table row for `casestudy` sits in README.md, also listed in plan aimee-51-01.
- The page that tags chapters with `beatScene` is `app/case-studies/[slug]/page.tsx`, migrated in phase 49.

### Measured gaps (baseline)
- One formation for the whole page; the stage object was small next to the blog book and the landing tower.
- Case study page 20.8 viewports tall at 1440x900 with every chapter exactly 125vh (the layout half is phase 49).

</code_context>

<specifics>
## Specific Ideas

- Rig readout: `Case Study Engine`, spec `27 units`, `3 rotor rings`, `10 rising pylons`, `4 label bays`.
- Motif table (`lib/rigs/choreography.ts`): `orbit` ring, armillary, vortex, curtain, fountain, helix, converge (tempo 0.55 turns, 24 frames); `lattice`, `field`, `stack`, `relay` use their own order and tempo. Fixed scenes `faq`, `sources`, `related`, `download`, `back` chain after the numbered beats.
- Visual evidence kept outside the repo: renders in `/tmp/cs-view/*.png` (tiered machine with crown, rotors, rising pylons, label bays; the crown opens at download).

</specifics>

<deferred>
## Deferred Ideas

- Reuse of the Case Study Engine on the /case-studies index instead of the `catalogue` rig (D-06).
- A keyboard equivalent for the stage ping (no reference stage has one).
- A separate mobile motion profile: the existing runtime already caps DPR at 2, pauses off-screen and hidden, falls back to the CSS stage and renders a still frame for reduced motion, so none was added.

</deferred>

---

*Phase: 48-case-study-engine-stage*
*Context gathered: 2026-10-26*
