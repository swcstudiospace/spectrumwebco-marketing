---
phase: aimee-43-remove-desktop-scroll-snapping
plan: aimee-43-01
subsystem: ui
tags: [scroll, motion, wheel, detent, removal]

# Dependency graph
requires:
  - phase: aimee-43-remove-desktop-scroll-snapping
    provides: CONTEXT D-01 to D-12 (root cause by reproduction, scope, verification method)
provides:
  - Native wheel and trackpad scrolling on every page that mounts the spine
  - The scroll detent engine (sticky.ts, detent.ts, detent.test.ts) deleted and unwired from lib/motion/index.ts
affects: [phase-40-live-call, phase-41-device-signoff]

# Actuals
actuals:
  tasks: 2
  commits: 1
  executor: orchestrator inline (a three-file deletion and a two-line edit cost less than a dispatch)

# Tech tracking
tech-stack:
  added: []
  patterns: [real-browser wheel probe run before and after, wheel preventDefault caller attribution through a wrapped Event.prototype.preventDefault]

key-files:
  created:
    - .planning/phases/aimee-43-remove-desktop-scroll-snapping/aimee-43-01-SUMMARY.md
  modified:
    - lib/motion/index.ts
  deleted:
    - lib/motion/sticky.ts
    - lib/motion/detent.ts
    - lib/motion/detent.test.ts

key-decisions:
  - "Delete at the source; no tuning, no replacement smoothing, no flag (D-04)"
  - "Keep lib/motion/snap.ts and its test: the unrelated device-pixel helper (D-06)"
  - "No new permanent test: the repo has no DOM test environment and a source-text test is not a behaviour test (D-08); the before and after browser measurements below are the evidence"

patterns-established:
  - "Headless Linux Chrome reports no fine pointer, so a probe that must exercise pointer-gated code answers true for pointer: fine media queries through an init script and uses real CDP wheel input"

requirements-completed: [SCR-01, SCR-02, SCR-03]

# Metrics
completed: 2026-10-14
status: complete
---

# Phase 43 Plan 01: Remove the Desktop Scroll Snapping Summary

**The scripted scroll detent is gone: a 1,578px wheel flick that used to stop at 989 with 31 of 40 wheel events cancelled now ends at exactly 1,578 with none cancelled, on `/`, `/services` and `/about`.**

## What was removed

- Deleted `lib/motion/sticky.ts` (`setupSticky`, `measureStops`, the wheel handler, glide and spring), `lib/motion/detent.ts` (the engine and its `DETENT` constants) and `lib/motion/detent.test.ts` (11 tests that pinned only that engine).
- `lib/motion/index.ts`: removed the `setupSticky` import and the `spine ? setupSticky(spine, reduce) : () => {},` entry of the `local` array in `initPage`. The remaining four entries (reveals, spine, HUD, FAQ) keep their order and their disposal through `local.forEach`.
- No other file changed. `package.json` and `package-lock.json` are untouched.

## What was kept on purpose

- `lib/motion/snap.ts` and `lib/motion/snap.test.ts` (the device-pixel helper for the 3D labels, phase 32).
- `scroll-padding-top: calc(var(--header-h) + 24px)` in `app/globals.css` (header offset for anchors and the room's scroll-into-view; computed value 88px on the home page).
- `pinTop` and the inline layout script (load-time only), the FAQ pin in `lib/motion/faq.ts`, the spine's scroll-scrubbed timeline, reveals, HUD, nav and logo, and the CSS `position: sticky` 3D stage pin (D-11: layout, not snapping).
- The two legitimate passive `wheel` listeners: `INTENT` in `lib/motion/index.ts` (releases the load-time top pin) and `WAKE` in `lib/motion/idle.ts` (wakes the animation engine). Neither calls `preventDefault` or moves scroll.

## Task results

1. **Task 1, tracer (delete the engine, unwire the call).** All five guard commands behaved as the plan requires: the three engine paths are gone (exit 0); `snap.ts` and `snap.test.ts` exist (exit 0); `grep -rnE "setupSticky|motion/sticky|motion/detent|createDetent|mergeStops|measureStops" lib app components scripts` printed nothing (exit 1); `git diff --stat -- package.json package-lock.json` printed nothing; `git status --porcelain -- lib app components scripts` listed only the three deletions and `lib/motion/index.ts`.
2. **Task 2, static guards.** `grep -rnE "addEventListener\(\s*['\"]wheel['\"]|onWheel" lib app components scripts` printed nothing (exit 1); `grep -rnE "passive:\s*false" lib app components scripts` printed nothing (exit 1); `grep -rn "scroll-snap" app components lib` printed nothing (exit 1); `grep -n "scroll-padding-top" app/globals.css` matched at line 40.

## Verification (orchestrator-run)

**Gates on the changed tree.** `npm run preflight` exited 0: both prompt-budget dry runs ok, lint 0 errors (4 warnings, all in untracked `convex/_generated`, as before), tests 82 files and 1,323 tests passed (the merged main had 83 files and 1,334 tests; the difference is exactly the 11 tests of the deleted `detent.test.ts`), and the production build compiled and type-checked. The build id changed from `ztuNxFSf6ytwS8cjQ2w0k` (merged main, with the snap) to `6lbxGtItVSa5UVD1uNrno` (this change).

**Real-browser wheel probe, before and after.** Method (the same for both runs): `next start` on the built output; an isolated headless Chrome 153 on a throwaway profile attached over CDP; viewport 1440 by 900; real input from `page.mouse.wheel`; headless Linux Chrome reports no fine pointer, so an init script answers `true` for `pointer: fine` media queries only (a real desktop mouse reports it), motion enabled and `prefers-reduced-motion` off; an init script wraps `Event.prototype.preventDefault` to record every wheel cancellation and its caller; a wheel listener added after load counts events the page cancelled. Profiles: flick = 40 events, `deltaY` 160 decaying by 0.9 per event, 16 ms apart, total 1,578; nudges = 10 events of 100, 150 ms apart; reverse = 8 down of 100 then 3 up of 100.

| Page | Profile | Before (merged `302895c`) | After (this change) |
|------|---------|---------------------------|---------------------|
| `/` | flick | expected 1,578, ended 989, 31 of 40 cancelled | expected 1,578, ended 1,578, 0 of 40 cancelled |
| `/` | nudges | 1,000, 0 of 10 | 1,000, 0 of 10 |
| `/` | reverse | 500, 0 of 11 | 500, 0 of 11 |
| `/services` | flick | ended 989, 31 of 40 cancelled | ended 1,578, 0 of 40 cancelled |
| `/services` | nudges, reverse | 1,000 and 500, none cancelled | 1,000 and 500, none cancelled |
| `/about` | flick | ended 989, 31 of 40 cancelled | ended 1,578, 0 of 40 cancelled |
| `/about` | nudges, reverse | 1,000 and 500, none cancelled | 1,000 and 500, none cancelled |

Distinct wheel `preventDefault` callers: 1 before on every page (identified in the built chunk as `setupSticky`'s `onWheel`: registered `{passive:false}`, guarded by `any-pointer: fine`, with the `DETENT` constants `hold:420, gap:110, push:90, give:24, spring:300`), 0 after on every page. All nine page-and-profile cells pass the plan's criterion (within 2px of the expected distance, none cancelled).

**Other input paths on the changed build** (home page, same browser). PageDown moved 710px per press (710, then 1,420), ArrowDown 40px, Home returned to 0, `scrollTo(2345)` (what a scrollbar drag amounts to) stayed at 2,345, and End landed exactly at the true bottom (`scrollY + innerHeight = scrollHeight`) on two presses; the document height settles from 17,724 to 16,379 after the first scroll, which is existing layout behaviour. The header anchor offset reads 88px.

## Not run (environment limits, D-10)

Only Chrome 153 on Linux was available. Not exercised: Safari, Firefox and Edge; real trackpad inertia; a notched versus a free-spin wheel; 200% browser zoom; live resize across a breakpoint; a real touch device; hash navigation to a deep anchor, back and forward, and reload mid-page by hand. Reasoning for why this is low risk: the change deletes a `preventDefault` wheel handler, which returns every engine to its own native scrolling; the keyboard, scrollbar, touch and reduced-motion paths were never intercepted by the engine; the anchor offset, the top pin, the FAQ pin and the spine timeline code are untouched. The owner's one concise validation (what to check on a desktop) is a `human_verification` item for the verifier and is requested after deploy.

## Deviations from Plan

The plan marked this change as an executor task; the orchestrator made it inline because a three-file deletion plus a two-line edit costs less than a dispatch. No behaviour deviates from the plan.

## Issues Encountered

- Headless Chrome reports no fine pointer (`any-pointer: fine` is false), so the first probe runs showed no snap at all and were discarded as an invalid baseline; the init-script shim above fixed the environment, and the cancelling handler was attributed to `setupSticky` by wrapping `preventDefault` and by matching the built chunk's code.
- A first attempt to start `next start` as a supervised service ignored the working directory and picked up a different Next; it was rerun as an ordinary background job from the repo root.

## Next

Code review, security audit and verification (human_verification: the owner's desktop scroll-feel check after deploy), then ship as its own pull request.

---
*Phase: aimee-43-remove-desktop-scroll-snapping*
*Completed: 2026-10-14*
