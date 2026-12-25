---
phase: 32-crystal-clear-3d-rendering
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/engine/viewport.ts
  - lib/motion/spine.ts
  - lib/motion/snap.ts
  - lib/motion/snap.test.ts
autonomous: true
requirements:
  - GFX-01
  - GFX-02
  - GFX-03
estimate:
  tokens: 45000
  raw_tokens: 30000
  tasks: 3
  confidence: med
must_haves:
  truths:
    - Canvas backing store stays at min(devicePixelRatio, 2) for the whole visit, including under 4x CPU throttling while scrolling
    - A devicePixelRatio change (other screen, browser zoom) updates the backing store without a reload
    - Stage labels land on whole device pixels at DPR 1, 2 and 3
    - Render-only-when-visible, idle sleep and the reduced-motion still frame still work
  artifacts:
    - lib/engine/viewport.ts (no adapt, fixed density, density-change listener)
    - lib/motion/spine.ts (no adapt call, snapped label writes, sizes cached outside the frame loop)
    - lib/motion/snap.ts with lib/motion/snap.test.ts
  key_links:
    - viewport density listener re-applies setPixelRatio plus size and renders once so the reduced-motion still frame updates
    - spine label path reads cached sizes only, never layout inside draw
---

<objective>
Remove the frame-time adaptive resolution, pin the WebGL stage at min(devicePixelRatio, 2) for the whole visit, follow density changes without reload, and snap stage labels to whole device pixels (GFX-01, GFX-02, GFX-03). Proof is a throwaway real-browser measurement, not a permanent test.

Purpose: Thin geometry (LineSegments edges, bolts, rods) visibly degrades when the ratio falls, and the 12 ms rise threshold can never be reached at a 16.7 ms cadence, so every drop was permanent for the visit.
Output: Edited viewport.ts and spine.ts, one pure helper plus its unit test, and uncommitted proof evidence.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-32-crystal-clear-3d-rendering/aimee-32-CONTEXT.md
@lib/engine/viewport.ts
@lib/motion/spine.ts
@components/EngineStage.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Fixed full density plus density-change follow in viewport</name>
  <read_first>lib/engine/viewport.ts (full file, 176 lines: Viewport type lines 15-32, constants lines 34-41, createViewport lines 43-176 including adapt lines 143-162 and dispose lines 168-175)</read_first>
  <files>lib/engine/viewport.ts</files>
  <action>Per D-fixed-density and D-density-follow in aimee-32-CONTEXT.md: remove adapt from the Viewport type and its whole implementation, delete the STEP, SLOW_MS, FAST_MS, DROP_COOLDOWN_MS, RISE_COOLDOWN_MS, WARMUP_FRAMES, SETTLE_FRAMES and MAX_CHANGES constants and the ratio, average, changedAt, sampled, settle and changes state, keeping maxRatio computed as min(window.devicePixelRatio || 1, 2) applied once via renderer.setPixelRatio. Add the short comment required by CONTEXT.md stating there is deliberately no adaptive resolution (owner requirement 2026-10-12: the stage must stay crystal clear) so a future change does not reintroduce it silently, noting the motion-playbook adapt rule is superseded for this site. Add density follow: a currentDensity helper returning min(window.devicePixelRatio || 1, 2), an applyDensity routine that calls renderer.setPixelRatio plus the existing resize (setSize, camera aspect, updateProjectionMatrix) and then renders once through the existing guarded render path so the reduced-motion still frame also updates, driven by a re-armed matchMedia resolution listener for the current dpr with a window resize fallback covering browsers where the media query does not fire; remove both listeners in dispose. Keep untouched: antialias/alpha/high-performance renderer flags, tone mapping, lights, ResizeObserver resize, IntersectionObserver inView gating, visible/render guards, prepare compileAsync plus prewarm, project, and dispose of renderer/context/canvas. Never introduce a second animation convention: no anime.js or rAF additions in this file. No per-frame allocation or layout reads added here.</action>
  <verify>
    <automated>npx tsc --noEmit -p .</automated>
    <fails_when>tsc reports a type error (e.g. a remaining caller still references the removed adapt member)</fails_when>
  </verify>
  <acceptance_criteria>Viewport type has no adapt member; none of the adapter constants or state names remain in viewport.ts; renderer pixel ratio derives only from min(devicePixelRatio || 1, 2); a resolution matchMedia listener plus resize fallback re-applies ratio and size and renders once; dispose removes both listeners; tsc passes.</acceptance_criteria>
  <done>viewport.ts renders at fixed full density with density-change follow and no adaptive-resolution code.</done>
</task>

<task type="auto">
  <name>Task 2: Snapped labels with cached sizes plus snap helper and unit test</name>
  <read_first>lib/motion/spine.ts lines 142-160 (viewport and label setup), lines 209-246 (draw loop with lastDraw bookkeeping line 212, adapt call line 217, label writes lines 233-239), lines 259-281 (reduced-motion path with its ResizeObserver redraw), lib/motion/detent.test.ts (pure-test pattern to copy)</read_first>
  <files>lib/motion/snap.ts, lib/motion/snap.test.ts, lib/motion/spine.ts</files>
  <action>Per D-sharp-labels in aimee-32-CONTEXT.md and GFX-03: create pure helper snapToDevicePixel(value, dpr) returning Math.round(value * dpr) / dpr in new file lib/motion/snap.ts, with vitest coverage in lib/motion/snap.test.ts following the detent.test.ts pattern for dpr 1, 2 and 3 plus negative values and a fractional value that rounds down as well as one that rounds up. In spine.ts remove the lastDraw variable, its bookkeeping, and the vp.adapt call in draw. Replace the label write so each label's final CSS position is computed as x minus half the cached label width and y minus cached label height minus 10, each passed through snapToDevicePixel with the current devicePixelRatio, written as one translate3d with no second translate offset (the -50% and calc(-100% - 10px) centering is folded into the snapped numbers). Measure label sizes with offsetWidth/offsetHeight once at setup after mount and refresh them on the existing host resize path only, storing them in a per-label cache keyed by element; draw reads the cache and never touches offsetWidth, offsetHeight, clientWidth, getBoundingClientRect or any layout property. Reading window.devicePixelRatio once per draw is allowed (it is not a layout read). Keep the reduced-motion ResizeObserver redraw, idle sleep, inView guards, telemetry cadence and label fade timelines unchanged.</action>
  <verify>
    <automated>npx vitest run lib/motion/snap.test.ts</automated>
    <fails_when>vitest reports a failing snap case (wrong rounding for a dpr or sign) or the test file is not found</fails_when>
  </verify>
  <acceptance_criteria>snap.test.ts passes for dpr 1, 2, 3 and negatives; draw contains no adapt/lastDraw references and no layout reads (grep for offsetWidth, offsetHeight, clientWidth, getBoundingClientRect inside the draw closure returns nothing); label transform is a single translate3d built from snapped values; sizes are measured only at setup/resize.</acceptance_criteria>
  <done>Labels land on whole device pixels with sizes cached outside the frame loop; the adapt call is gone; the helper is unit-tested.</done>
</task>

<task type="auto">
  <name>Task 3: Throwaway real-browser proof of fixed density, density follow and label snap</name>
  <read_first>components/EngineStage.tsx (stage markup: canvas.engine-canvas, .stage-label elements, data-stage is-engine marker), app/globals.css lines 613-619 (.engine-canvas) and 678-697 (.stage-label)</read_first>
  <files>/tmp/gfx32-proof.mjs (throwaway, never committed), /tmp/gfx32-proof.log (throwaway, never committed)</files>
  <action>Build then serve the production build locally (npm run build, then npm run start on a free port), and write a throwaway node script OUTSIDE the repo at /tmp/gfx32-proof.mjs using puppeteer-core from /root/.local/share/reflex/bun/install/global/node_modules/puppeteer-core with executablePath /usr/bin/google-chrome, headless new and --no-sandbox, that opens the home page at 1440x900 with deviceScaleFactor 2, waits for [data-stage].is-engine, samples canvas.width / canvas.clientWidth for canvas.engine-canvas continuously while applying Emulation.setCPUThrottlingRate 4 and scrolling for 8 s then 12 s calm, asserting the ratio stays 2.0 at every sample (before the change the live site measured 2.0 then 1.5 then 1.0 then 1.0); then emulates a density change 1 to 2 via Emulation.setDeviceMetricsOverride and asserts the ratio follows without any reload; then samples one .stage-label computed transform and asserts its x and y offsets multiplied by the current dpr are integers. Save console output to /tmp/gfx32-proof.log. Nothing from this task enters the repo: do not create files under the working tree, do not commit anything, delete any stray in-repo script if one was accidentally created. Record the before/after numbers and, if feasible, a zoomed screenshot pair of a thin part, as evidence paths in the plan SUMMARY.</action>
  <verify>
    <automated>node /tmp/gfx32-proof.mjs</automated>
    <fails_when>the script exits nonzero or prints a ratio sample other than 2.0, a density-change assertion failure, or a non-integer label device-pixel offset</fails_when>
  </verify>
  <acceptance_criteria>Every ratio sample is 2.0 through throttling plus scrolling plus calm; density change 1 to 2 is followed with no reload; one sampled label transform shows integer device-pixel offsets; no proof file exists in the repo (git status shows no new tracked-candidate script).</acceptance_criteria>
  <done>Throwaway browser proof passes all three assertions and leaves the working tree clean of proof files.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| browser viewport APIs → renderer | devicePixelRatio, matchMedia and resize events drive pixel-ratio changes; values are numbers from the platform, never markup or URLs |
| throwaway proof script → local prod build | puppeteer drives a locally served build on localhost only; no external traffic, no credentials |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-32-01 | Tampering | lib/engine/viewport.ts density listener | low | accept | Inputs are platform-provided numbers clamped by Math.min(new, 2); no parsing, no string evaluation, no network use |
| T-32-02 | Denial of service | renderer at fixed 2x on weak GPUs | low | accept | Owner requirement 2026-10-12 mandates full density; visible-only rendering, idle sleep and reduced-motion still frame stay in place as the frame-budget protections; 2x cap bounds fill cost on 3x phones |
| T-32-03 | Information disclosure | /tmp/gfx32-proof.mjs screenshots/log | low | mitigate | Proof artifacts stay in /tmp and are never committed; screenshots show only the public home page already served to every visitor |
</threat_model>

<verification>
1. npx tsc --noEmit -p . passes with no errors (fails when any removed-adapt reference or new typing error remains).
2. npx vitest run lib/motion/snap.test.ts passes (fails when any dpr/sign rounding case is wrong).
3. node /tmp/gfx32-proof.mjs passes: ratio 2.0 at every sample, density 1 to 2 followed without reload, label offsets integer in device pixels (fails when any sample or assertion deviates).
4. npm run lint passes with 0 errors (the 4 pre-existing warnings in untracked convex/_generated are expected) and npm run build passes (local build skips convex deploy).
5. Repo contains no wording or source-text tests and no proof files: git status shows only the four intended modified/new source files.
</verification>

<success_criteria>
1. lib/engine/viewport.ts has no adapt member, constants or state; density is min(devicePixelRatio, 2) for the whole visit with the owner-requirement comment present.
2. Density changes re-apply ratio plus size and render once; listeners are removed in dispose.
3. spine.ts draw has no adapt call, no lastDraw, no per-frame layout reads; labels write one snapped translate3d.
4. snapToDevicePixel unit test passes for dpr 1, 2, 3 and negatives.
5. Throwaway browser proof holds 2.0 through throttle plus scroll plus calm, follows 1 to 2 without reload, and shows integer label offsets.
6. Render-only-when-visible, idle sleep and reduced-motion still frame unchanged; no new dependency; lint, tests and build pass.
</success_criteria>

<output>
Create `.planning/phases/aimee-32-crystal-clear-3d-rendering/aimee-32-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- lib/engine/viewport.ts — fixed min(devicePixelRatio, 2) density, adapter removed, resolution-listener plus resize-fallback density follow, owner-requirement comment, listener cleanup in dispose (GFX-01, GFX-02).
- lib/motion/spine.ts — lastDraw bookkeeping and vp.adapt call removed; label sizes cached at setup/resize; per-frame label write is one device-pixel-snapped translate3d with no layout reads (GFX-01, GFX-03).
- lib/motion/snap.ts — pure snapToDevicePixel(value, dpr) helper (GFX-03).
- lib/motion/snap.test.ts — the only new test: rounding at dpr 1, 2, 3 and negative values (GFX-03).
- .planning/phases/aimee-32-crystal-clear-3d-rendering/aimee-32-01-SUMMARY.md — plan summary including the before/after proof numbers (2.0 throughout vs 2.0 to 1.5 to 1.0 to 1.0) and screenshot evidence paths.
- Throwaway only, never committed: /tmp/gfx32-proof.mjs and /tmp/gfx32-proof.log.
