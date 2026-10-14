# Phase 43: Remove Desktop Scroll Snapping - Context

**Gathered:** 2026-10-14
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), curated by the orchestrator from the owner's request, a root-cause investigation and a before-change reproduction in a real browser, all on 2026-10-14. Tags: [owner] decided by the owner, [live] observed on 2026-10-14, [orchestrator] made at the orchestrator's discretion from that evidence.

<domain>
## Phase Boundary

Owner request, verbatim: "When scrolling down the page on the desktop there's a snapping kinda logic which doesn't work really well. It snaps onto the text as you scroll. I would like for that to be removed. Please add this as a Phase in this Milestone."

Close SCR-01, SCR-02 and SCR-03: delete the scripted scroll detent so wheel and trackpad scrolling on a desktop is fully native on every page that mounts the spine. Nothing replaces it.

In scope: `lib/motion/sticky.ts`, `lib/motion/detent.ts`, `lib/motion/detent.test.ts` (deleted) and `lib/motion/index.ts` (the import and the one call). The phase's own planning records.

Out of scope: any restyle, new scroll effect, smoothing, mobile or touch change, the 3D spine's scroll-scrubbed timeline, reveals, the FAQ pin, the load-time top pin, `scroll-padding-top`, the unrelated device-pixel helper `lib/motion/snap.ts`, dependencies, copy, and every live provider step.
</domain>

<decisions>
## Implementation Decisions

### Root cause (settled by reproduction)

- **D-01 [live]:** The snap is the scripted scroll detent, not CSS and not a library. `setupSticky(spine, reduce)` in `lib/motion/sticky.ts` is started from `initPage` (`lib/motion/index.ts:137`, `spine ? setupSticky(spine, reduce) : () => {}`). It returns a no-op when `reduce` is true or `matchMedia("(any-pointer: fine)")` does not match, so it runs on desktops with a mouse or trackpad and motion enabled, on every page that mounts the spine (the home page and every `SpinePage`: about, account, blog, book, contact, deck, docs, guides, login, news, newsletter, products, services, tools and the not-found page). It registers a non-passive `wheel` listener on `window` that calls `preventDefault()` and then glides `scrollTo` onto a measured text-block stop (`measureStops`: the centre of each `.chapter__inner`, or the top and bottom of a tall one, hero and outro excluded) through the engine in `lib/motion/detent.ts` (`DETENT`: hold 420, gap 110, push 90, give 24, spring 300, chain 160, memory 800, eps 2). Fast flicks are caught and held on the block, a fresh push moves on, a half-hearted push springs back. Slow nudges and reversals pass through. History: commit `b5ee5c9` (2026-10-08, "Sticky scroll on text blocks and an even footer") added it; commit `c21891d` the same day ("Remove crystal glow and scroll snapping") had removed an earlier JS snap controller, also named `lib/motion/snap.ts`, whose file name was later reused for the unrelated device-pixel helper of phase 32.
- **D-02 [live]:** Reproduction before the change, on `next start` serving the merged `302895c` build, in an isolated headless Chrome 153 attached over CDP, viewport 1440 by 900, real wheel input from `page.mouse.wheel`. Headless Linux Chrome reports no fine pointer, so an init script answers `true` for `pointer: fine` media queries only; everything else is untouched. A wheel listener added after load counts the events the page cancelled, and `Event.prototype.preventDefault` is wrapped to record who cancels. Results, identical on `/`, `/services` and `/about`:
  - flick (40 events, `deltaY` 160 decaying by 0.9 per event, 16 ms apart, total 1,578): ended at 989, 31 of 40 events cancelled
  - nudges (10 events of 100, 150 ms apart): ended at 1,000, none cancelled
  - reverse (8 down of 100, then 3 up of 100): ended at 500, none cancelled
  - one distinct wheel `preventDefault` caller on the page, identified in the built chunk as `setupSticky`'s `onWheel` by its `{passive:false}` registration, its `any-pointer: fine` guard and the `DETENT` constants.
- **D-03 [live]:** Ruled out: CSS `scroll-snap-*` and `scroll-padding`/`scroll-margin` used for snapping (none; the only `scroll-padding-top` is the header offset in `app/globals.css:40`); `scroll-behavior: smooth` (only `auto` inside the reduced-motion block); scroll or full-page libraries (none in `package.json`); IntersectionObserver auto-scroll (none); any other wheel `preventDefault` (none); CSS `position: sticky` (the 3D stage pin and the FAQ heading are layout, not snapping: the stage stays put while chapters scroll over it); the scroll-scrubbed timelines and reveals (`onScroll` with `sync` follow the scroll position continuously and never move it); `pinTop` and the inline `history.scrollRestoration = "manual"` script (load-time only, released on the first input); the FAQ pin compensation in `lib/motion/faq.ts` (moves scroll only when an item toggles); `lib/motion/snap.ts` (rounds 3D label boxes to device pixels).

### What to remove and what to keep

- **D-04 [owner]:** Remove, do not tune or replace. No proximity snapping, no smoothing, no flag, no commented-out code.
- **D-05 [orchestrator]:** Delete `lib/motion/sticky.ts`, `lib/motion/detent.ts` and `lib/motion/detent.test.ts`. The only importers of `detent.ts` are `sticky.ts` and that test, and the only importer of `sticky.ts` is `lib/motion/index.ts`. The test pins only the removed engine, so it is deleted with its subject, never re-pinned. In `lib/motion/index.ts` remove `import { setupSticky } from "@/lib/motion/sticky";` and the `spine ? setupSticky(spine, reduce) : () => {},` entry of the `local` array in `initPage`; the remaining four entries (reveals, spine, hud, FAQ) keep their order and their disposal through `local.forEach`. `faqMoving`, `scrollsInside`, `measureStops`, `headerHeight` and the `FOCUS`, `EDGE`, `NARROW`, `LINE` constants live only in `sticky.ts` and die with it. After the edit a repo-wide search for `setupSticky`, `motion/sticky`, `motion/detent`, `createDetent`, `mergeStops`, `measureStops` and `DETENT` finds nothing outside `.planning/` history.
- **D-06 [orchestrator]:** Keep unchanged: `lib/motion/snap.ts` and `lib/motion/snap.test.ts` (device-pixel helper, phase 32, named in the motion-playbook skill); `scroll-padding-top: calc(var(--header-h) + 24px)` in `app/globals.css` (header offset for anchors and the room's `scrollIntoView`, documented as pre-existing in phases 28 and 31); `pinTop` and the inline layout script; `lib/motion/faq.ts`; `lib/motion/spine.ts`, `reveal.ts`, `hud.ts`, `nav.ts`, `logo.ts`; the historical `.planning` documents that mention the engine (phase 32's plan and context cite `detent.test.ts` as a pure-test example; executed phases are never re-planned).
- **D-07 [orchestrator]:** Desktop gate: the engine's own gate is the repo's definition of desktop (fine pointer, motion enabled), so there is nothing to narrow and the removal is for every input path the engine ever handled. Touch, keyboard, scrollbar drag and reduced-motion scrolling were never intercepted. The planning pass's open question (pointer type, viewport width or user agent) is settled by this evidence: fine pointer.

### Verification

- **D-08 [orchestrator]:** No new permanent test. The repo has no DOM test environment (vitest projects are `edge-runtime` and `node`, with no jsdom, happy-dom or Playwright) and a source-text test is not a behaviour test. The permanent evidence is the removal and the recorded before and after browser measurements (D-09), in `aimee-43-01-SUMMARY.md` and `aimee-43-VERIFICATION.md`.
- **D-09 [orchestrator]:** After the change the orchestrator rebuilds (`npm run build`), serves it with `next start` and repeats D-02 exactly, on the same three pages. Pass: for each page the flick ends at 1,578 (within 2px) with 0 of 40 events cancelled, nudges end at 1,000, reverse ends at 500, and the number of distinct wheel `preventDefault` callers is 0. Also run the repo gates: `npm test`, `npm run lint`, `npm run build` and `npm run preflight` (D-02 of phase 38 applies: this is a tracked code change, so the gate is run again on the changed tree before any provider write).
- **D-10 [orchestrator]:** Environment limits, reported honestly in the SUMMARY: only Chrome 153 on Linux is available. Safari, Firefox and Edge, real trackpad inertia, a notched versus a free-spin wheel, 200% zoom, a live resize across a breakpoint and a real touch device cannot be exercised here. Removing a `preventDefault` handler returns every engine to its own native scrolling, so no engine-specific behaviour is introduced, and the owner gets one concise validation request after deploy (what to check on a desktop: scroll a few pages by wheel and trackpad and confirm the page moves freely and stops where the scroll stops).
- **D-11 [orchestrator]:** Grey area surfaced for acceptance with the default applied: the 3D stage staying pinned while chapters scroll over it (CSS `position: sticky`, the spine design in `README.md`) is deliberately kept; it is layout, not snapping. If the owner also dislikes that, it is a separate request.

### Delivery

- **D-12 [orchestrator]:** No requirement covered scroll behaviour, so SCR-01 to SCR-03 were added (REQUIREMENTS.md, traceability and coverage updated). The phase is appended after phase 42 with no dependency, because nothing in 34-42 edits scroll, layout or global style code. It lands and deploys before the live QA session so the owner grades the final site. It ships as its own pull request as soon as it is verified; the live phases are not held for it and it is not held for them.

### Claude's Discretion

- Plan layout (one plan is enough), as long as D-05 and D-06 hold and no task edits a file outside D-05.
</decisions>

<code_context>
## Existing Code Insights

- `lib/motion/index.ts` `initPage` builds `local = [setupReveals, spine idle setup, setupSticky, setupHud, setupFaq]` inside a `createScope` callback and disposes them with `local.forEach((fn) => fn())`; `setupSticky` returned its own disposer (it removed its wheel, resize, keydown, pointerdown and touchstart listeners and its ResizeObserver).
- `lib/motion/dom.ts` exports `clamp`, `qs`, `qsa`; `clamp` is still used by `reveal.ts`.
- Test projects: `vitest.config.mts` (`convex` edge-runtime, `node` for `lib/**/*.test.ts` and `app/**/*.test.ts`). `lib/motion/detent.test.ts` and `lib/motion/snap.test.ts` are the only motion tests; only the first goes.
- Gates: `npm test` (vitest run), `npm run lint` (eslint), `npm run build` (keyless `next build`, type-checks), `npm run preflight` (dry runs, lint, test, build).
</code_context>

<specifics>
## Specific Ideas

- Plan 1 is a tracer that is also the whole change: delete the three files, edit `index.ts`, and prove with searches that nothing references the engine, in one task; a second task records the static guards. The browser probe is the orchestrator's verification, not an executor task.
- Static guards to record: no file under `lib`, `app`, `components` or `scripts` registers a `wheel` listener or calls `preventDefault` on a wheel event; no `scroll-snap` declaration anywhere; `package.json` unchanged.
</specifics>

<deferred>
## Deferred Ideas

- Making the pinned 3D stage scroll away or unpin: only if the owner asks.
- A permanent browser regression harness for scroll behaviour (the repo has none outside the phase-28 room harness): not needed for a removal; revisit only if wheel hijacking is reintroduced.
</deferred>
