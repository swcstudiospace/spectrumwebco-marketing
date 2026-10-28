---
phase: aimee-48-case-study-engine-stage
plan: aimee-48-01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/case-study-stage.ts
  - lib/rigs/casestudy.ts
  - lib/rigs/kit.ts
  - lib/rigs/states/casestudy.ts
  - lib/rigs/choreography.ts
  - lib/case-study-engine.test.ts
  - lib/rigs/casestudy-stage-contract.test.ts
  - lib/rigs/casestudy-stage-geometry.test.ts
  - lib/rigs/choreography.test.ts
  - lib/rigs/kit-dispose.test.ts
  - lib/rigs/news-rigs.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - e2e/case-study-stage.spec.ts
autonomous: true
requirements:
  - CSE-01
  - CSE-02
  - CSE-03
  - CSE-04
  - CSE-05
must_haves:
  truths:
    - The casestudy rig builds a core column with a crystal, counter-rotating rotors, ten pylons that rise with the reader's progress, a crown and four label bays from the landing part builders, tinted in the study's accent, per D-01 and D-02.
    - The 27 cubes change preset on every beat from the hero to the last beat, travel on arcs, keep drifting while the page is idle, and each study's motif selects its own sequence and tempo, per D-04.
    - lib/case-study-stage.ts is the one scene contract, and every key it can emit resolves to a state that is not the hero state, per D-03.
    - No non-hero beat intrudes into the text column at 1280x800, 1366x768, 1440x900 and 1920x1080, the hero never exceeds the blog book, 1024x768 stays at or under the book, and at 390x844 the object lies inside the stage band, per D-05.
    - Click ping, WebGL fallback, DPR cap, off-screen pause and dispose are unchanged, per D-02.
  artifacts:
    - lib/case-study-stage.ts exports CASESTUDY_MAX_BEATS, CASESTUDY_SCENES, CASESTUDY_MODULES, CASESTUDY_BAYS, beatIndex, beatScene, litModules, bayKey and bayLabels.
    - lib/rigs/choreography.ts exports the presets, MOTIF_NAMES, DEFAULT_MOTIF, FIXED_SCENES, choreographyFor, beatPreset, transit, beatMove and fixedMove.
    - lib/rigs/casestudy.ts and lib/rigs/states/casestudy.ts build and pose the engine.
    - lib/rigs/casestudy-stage-contract.test.ts, lib/rigs/casestudy-stage-geometry.test.ts and lib/rigs/choreography.test.ts hold the contract, clearance and choreography invariants.
    - e2e/case-study-stage.spec.ts runs under npm run test:e2e.
  key_links:
    - lib/case-study-engine.ts CASE_STUDY_VARIANTS supplies each study's accent, motif and four bay labels to lib/rigs/casestudy.ts.
    - lib/rigs/states/casestudy.ts reads beatScene and litModules from lib/case-study-stage.ts and choreographyFor from lib/rigs/choreography.ts.
    - lib/motion/spine.ts maps each chapter's data-scene through stateFor in lib/rigs/states/index.ts to casestudyStates.
    - lib/rigs/casestudy-stage-geometry.test.ts reuses the camera chain of lib/motion/spine.ts and lib/engine/viewport.ts.
---

<objective>
Turn the case study stage into a Case Study Engine in the landing family, with cubes that change formation on every beat and a scene contract the page can bind to, while keeping the cubes off the chapter text. Purpose: close CSE-01 through CSE-05 without changing any other page. Status: the code is done; the final verification evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-48-case-study-engine-stage/aimee-48-CONTEXT.md
@lib/engine/parts.ts
@lib/motion/spine.ts
@lib/engine/viewport.ts
@lib/rigs/kit.ts
@lib/rigs/casestudy.ts
@lib/rigs/states/casestudy.ts
@lib/rigs/states/index.ts
@lib/rigs/registry.ts
@lib/case-study-engine.ts
@lib/rigs/news-stage-geometry.test.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Scene contract</name>
  <files>lib/case-study-stage.ts</files>
  <action>Create the pure module: `CASESTUDY_MAX_BEATS = 48`, `CASESTUDY_SCENES`, `CASESTUDY_MODULES = 10`, `CASESTUDY_BAYS = 4`, `beatIndex` (clamp), `beatScene`, `litModules` (hero 1, then `min(10, 2 + floor(beat / 2))`), `bayKey` and `bayLabels`, per D-03.</action>
  <verify>
    <automated>npx vitest run lib/rigs/casestudy-stage-contract.test.ts</automated>
  </verify>
  <done>Any number maps to a beat inside the cap and the module imports nothing from three.</done>
</task>

<task type="auto">
  <name>Task 2: Choreography presets and motif sequences</name>
  <files>lib/rigs/choreography.ts, lib/case-study-engine.test.ts</files>
  <action>Add the pure presets (`ring`, `armillary`, `vortex`, `curtain`, `fountain`, `helix`, `converge`, `lattice`, `pillars`, `cloud`, plus the rest pose), the five motif sequences and tempos, `choreographyFor` with the `orbit` fallback, `transit` (arcs between presets), `beatMove` and `fixedMove`, per D-04. Extend lib/case-study-engine.test.ts so every published study names a motif the choreography knows.</action>
  <verify>
    <automated>npx vitest run lib/rigs/choreography.test.ts lib/case-study-engine.test.ts</automated>
  </verify>
  <done>Every preset places exactly 27 finite, bounded cubes, no sequence repeats a preset next to itself including the wrap, and the eight studies open on different beats.</done>
</task>

<task type="auto">
  <name>Task 3: Engine rig</name>
  <files>lib/rigs/casestudy.ts</files>
  <action>Rebuild the rig from the landing part builders: core column and crystal, counter-rotating rotor rings, ten pylons raised by `litModules`, a crown that opens at the end, four anchored label bays (`bay0`..`bay3`), the study's accent on cubes and trim, and `surface` set to the deck height so the ping rings on the deck, per D-01, D-02 and D-08. The cubes use the study's choreography and keep an idle sway, tilt and hover through the kit's `unitIdle` option (`CASESTUDY_IDLE`).</action>
  <verify>
    <automated>npx vitest run lib/rigs/casestudy-stage-contract.test.ts</automated>
  </verify>
  <done>The rig keeps 27 cubes, tints per study, and the click ping reaches every cube from the deck.</done>
</task>

<task type="auto">
  <name>Task 4: State table</name>
  <files>lib/rigs/states/casestudy.ts</files>
  <action>Define a state for the hero, every numbered beat `s0`..`s47` and each fixed scene, camera stepping round the engine inside the vetted family, pylons from `litModules`, the bay facing the camera labelled one at a time, rotors faster and the crown open only at the end, formation from the choreography. Hold no legacy `problem` or `toc` state: only keys the contract can emit, per D-03, D-04 and D-07.</action>
  <verify>
    <automated>npx vitest run lib/rigs/casestudy-stage-contract.test.ts lib/rigs/news-rigs.test.ts</automated>
  </verify>
  <done>Every scene key the contract can emit has its own state, never the hero fallback, and the cubes change formation on every beat.</done>
</task>

<task type="auto">
  <name>Task 5: Camera framing against the clearance rule</name>
  <files>lib/rigs/states/casestudy.ts, lib/rigs/casestudy-stage-geometry.test.ts</files>
  <action>Write the geometry test on the real camera chain (the news geometry test's helpers and the blog book reference) and tune each state's `[rot, pitch, dist, y]` until it holds at 1280x800, 1366x768, 1440x900, 1920x1080, 1024x768 and 390x844, measuring every keyframe of every study at drift 0-12 degrees, per D-05.</action>
  <verify>
    <automated>npx vitest run lib/rigs/casestudy-stage-geometry.test.ts</automated>
  </verify>
  <done>Zero intrusion for non-hero beats on desktop, the hero and 1024x768 at or under the book, and the phone footprint fills the stage band without leaving it.</done>
</task>

<task type="auto">
  <name>Task 6: Realign news rig tests that pinned the old shape</name>
  <files>lib/rigs/news-rigs.test.ts, lib/rigs/news-stage-geometry.test.ts</files>
  <action>Remove the old single-formation case study scene list and module-count import from the news motion-family test, extend the ping-surface test to expect a positive `rig.surface` for `casestudy`, and drop the old case study geometry case from lib/rigs/news-stage-geometry.test.ts. The news assertions stay as they were, per D-08.</action>
  <verify>
    <automated>npx vitest run lib/rigs/news-rigs.test.ts lib/rigs/news-stage-geometry.test.ts</automated>
  </verify>
  <done>The news tests pass and no invariant is lost: the case study ones live in the new test files.</done>
</task>

<task type="auto">
  <name>Task 7: Playwright stage spec</name>
  <files>e2e/case-study-stage.spec.ts</files>
  <action>Cover, for ompos and purple-team: the engine boots with the study's variant, the stage paints in the study's own colour (the share of saturated pixels near its own accent hue beats the share near the other study's accent), a clean console and page, reduced motion shows a still frame, the page scrolls through beats, per CSE-05. The Vercel script 404s under `next start` are filtered as in the existing specs.</action>
  <verify>
    <automated>npm run test:e2e -- e2e/case-study-stage.spec.ts</automated>
  </verify>
  <done>The spec passes and fails when the rig fails to boot or two studies share a colour.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Study frontmatter → stage labels | Variant labels come from the code-owned `CASE_STUDY_VARIANTS` table, not from request input |
| Beat number → state key | Page-computed numbers cross into `beatScene`, which clamps them |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-48-01 | Tampering | Out-of-range or NaN beat numbers selecting a state | low | mitigate | `beatIndex` clamps to 0..47, NaN to 0, so only defined keys reach `stateFor` |
| T-48-02 | Denial of service | Per-frame cost of 27 cubes on arcs plus idle sway | low | mitigate | Presets are pure and bounded, the runtime's DPR cap, off-screen pause and dispose apply unchanged |
</threat_model>

<verification>
Run once after all tasks land:
- `npx tsc --noEmit`
- `npm run lint`
- `npx vitest run`
- `npm run test:e2e`
- keyless `npm run build`

The geometry test is the proof for CSE-04, the contract and choreography tests are the proof for CSE-02 and CSE-03, and the stage spec is the proof for CSE-05. The final evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator. No Tavus, PAL, Convex or env write.
</verification>

<success_criteria>
CSE-01 through CSE-05 are met in code. The case study stage is a Case Study Engine, its cubes change formation on every beat with a different choreography per study, one contract feeds the page, the cubes stay off the text, and the runtime behaviour is unchanged.
</success_criteria>

<output>
Create `.planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-SUMMARY.md` when done
</output>
