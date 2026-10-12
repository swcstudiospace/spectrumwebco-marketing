# Phase 32: Crystal-Clear 3D Rendering - Context

**Gathered:** 2026-10-12
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss); decisions below made at Claude's discretion from the owner's request and a reproduction on the live site

<domain>
## Phase Boundary

The 3D objects on every page stay crystal clear: the shared WebGL stage renders at the screen's full pixel density for the whole visit, follows density changes, and keeps its DOM labels on whole device pixels. Requirements GFX-01 to GFX-03 (ROADMAP Phase 32 success criteria). No change to rigs, scenes, materials, geometry or motion design.

Owner's words (2026-10-12): "please review our 3D objects, i noticed certain parts of the objects on all the pages seem to drop resolution and need to stay crystal clear".

</domain>

<decisions>
## Implementation Decisions

### Root cause (verified)
- `lib/engine/viewport.ts` `adapt(frameMs)` lowers the renderer pixel ratio in 0.25 steps (0.5 when the average exceeds 48 ms) whenever the exponential frame-time average exceeds `SLOW_MS = 22`, down to `minRatio = min(maxRatio, 1)`, and only raises it when the average falls below `FAST_MS = 12`. At a 60 Hz display the frame interval is 16.7 ms, so the average can never fall below 12 ms: every drop is permanent for the visit. `lib/motion/spine.ts:217` feeds it every frame (`if (lastDraw) vp.adapt(now - lastDraw)`) from the `createTimer({ onUpdate: draw })` render loop.
- Thin parts (the `LineSegments` edges from `withEdges`, bolts, rods, small caps) are what visibly degrade when the ratio falls, which matches "certain parts of the objects".
- Reproduction on https://www.spectrumweb.co/ (headless Chrome, 1440x900 at deviceScaleFactor 2, SwiftShader, measured rAF cadence 16.7 ms), reading `canvas.width / canvas.clientWidth` of `canvas.engine-canvas`: 2.0 at load; 1.5 after 6 s idle; 1.0 after 8 s of scrolling under 4x CPU throttling; still 1.0 after 12 s calm with throttling off.
- The ratio is also read once at creation (`window.devicePixelRatio`), so moving the window to a higher-density screen or zooming leaves the canvas at the old density (blurry) until reload.
- `spine.ts:238` positions each `.stage-label` with `translate3d(x.toFixed(1)px, y.toFixed(1)px, 0) translate(-50%, calc(-100% - 10px))`; with `will-change: transform` (app/globals.css `.stage-label`) fractional offsets composite the label text between device pixels.

### Decisions
- Fixed full density: render at `min(window.devicePixelRatio || 1, 2)` for the whole visit. Remove the frame-time adapter entirely (`adapt` from the `Viewport` type and implementation, the `STEP/SLOW_MS/FAST_MS/…/MAX_CHANGES` constants, the `average/changedAt/sampled/settle/changes` state, and the `lastDraw` bookkeeping and call in `spine.ts`). The 2x cap stays (standard for WebGL fill cost on 3x phones).
- Follow density changes: listen for a resolution change (`matchMedia('(resolution: <current>dppx)')` re-armed after each change, with a `resize` fallback) and re-apply `setPixelRatio(min(new, 2))` plus the size; render once afterwards so the reduced-motion still frame (which only redraws on resize) also updates; remove the listener in `dispose`.
- Sharp labels: compute each label's final position in device pixels (round `(x − width/2) · dpr` and `(y − height − 10) · dpr`, divide by dpr) using label sizes measured outside the per-frame path (on mount and on resize), and write a single integer-device-pixel `translate3d`; never read layout inside the frame loop.
- Keep every frame-budget protection: render only when visible (`inView`, `document.hidden`), the idle sleep, the reduced-motion still frame, lazy three.js loading. No new dependency.
- Leave a short comment in viewport.ts stating why there is no adaptive resolution (owner requirement 2026-10-12: the stage must stay crystal clear), so a future change does not reintroduce it silently.

### Claude's Discretion
- Exact helper names and whether label snapping lives in spine.ts or a small pure helper with a unit test (a pure `snapToDevicePixel(value, dpr)` is a reasonable boundary to test: dpr 1, 2, 3 and negative values).

</decisions>

<code_context>
## Existing Code Insights

### Files
- `lib/engine/viewport.ts` (176 lines): `createViewport(host, options)` builds the renderer (`antialias: true, alpha: true`), sets `maxRatio = min(device, 2)`, `minRatio = min(maxRatio, 1)`, `ratio = maxRatio`, a ResizeObserver resize, an IntersectionObserver `inView`, `render`, `prepare` (compileAsync and prewarm), `adapt`, `project`, `dispose`.
- `lib/motion/spine.ts` (478 lines): `draw()` (lines 214-246) adapts, samples poses, writes units, renders, positions labels via `vp.project(anchor)`, updates telemetry; reduced-motion path redraws on ResizeObserver; render loop `createTimer({ onUpdate: draw })` at line 433.
- `app/globals.css`: `.engine-canvas` (absolute, inset 0, 100% size), `.stage-label` (`will-change: transform`).
- `lib/engine/parts.ts`, `lib/rigs/*.ts`: geometry and materials; not changed by this phase.

### Established Patterns
- Motion house rules (motion playbook): lazy three.js, compileAsync and prewarm, render only when visible, idle sleep, reduced motion renders a still frame. The playbook's "adapt pixel ratio" rule is superseded for this site by the owner's requirement; record that in the viewport comment.
- Tests are vitest `lib/*.test.ts`; there is `lib/motion/detent.test.ts` as a pure-motion test example.

### Integration Points
- Every page mounts `components/EngineStage.tsx`, so one fix covers all pages.
- Proof is a throwaway browser measurement, not a permanent test: build and serve locally (`npm run build && npm run start`), open a page at deviceScaleFactor 2 in headless Chrome, apply `Emulation.setCPUThrottlingRate` 4 while scrolling for 8 s, then calm for 12 s; `canvas.width / clientWidth` must stay 2.0 throughout. Also emulate a density change (`Emulation.setDeviceMetricsOverride` from 1 to 2) and confirm the ratio follows without reload.

</code_context>

<specifics>
## Specific Ideas

- Before/after numbers and a zoomed screenshot of a thin part at each ratio go in the phase directory as evidence.

</specifics>

<deferred>
## Deferred Ideas

- Raising the cap above 2x on 3x phones (fill cost; not requested).
- Geometry segment counts are a deliberate faceted style and are not a resolution issue.

</deferred>
