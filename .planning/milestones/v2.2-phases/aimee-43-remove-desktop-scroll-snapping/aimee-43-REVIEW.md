---
phase: aimee-43-remove-desktop-scroll-snapping
reviewed: 2026-11-26T00:00:00Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - lib/motion/sticky.ts (deleted; reviewed via git history at 302895c/f95d550)
  - lib/motion/detent.ts (deleted; reviewed via git history)
  - lib/motion/detent.test.ts (deleted; reviewed via git history)
  - lib/motion/index.ts
  - lib/motion/snap.ts
  - lib/motion/snap.test.ts
  - lib/motion/idle.ts
  - lib/motion/faq.ts
  - app/globals.css
findings:
  critical: 0
  warning: 0
  info: 0
  total: 0
status: clean
---

# Phase 43: Code Review Report

**Reviewed:** 2026-11-26 (refresh at HEAD `c9628b8`)
**Depth:** standard
**Files Reviewed:** 9
**Status:** clean

## Summary

Refresh of the stale 2026-10-14 review, which was written against base `302895c` and removal commits `aee3eb7` / `824b72f` (merged as `f95d550`, PR #31). At HEAD `c9628b8` the phase change is unchanged in kind: commits `aee3eb7` (2 deletions in `lib/motion/index.ts`) and `824b72f` (384 deletions across the three engine files) are the only phase-43 source changes; `git diff --stat 302895c f95d550 -- lib app components scripts package.json package-lock.json` still shows exactly the four paths and zero package/globals drift. Each of the six historical review targets was re-verified at HEAD. Two later refactors touched the same `lib/motion/index.ts` (`0e1fefd` phase-58 listing windows and `a5ea4cf` v2.2 closeout: `setupReveals` → `createReveals` + MutationObserver, and reduced-motion rebuild in `initChrome`) — both were checked and neither reintroduces a wheel/scroll hijack (see target 5). No bugs, security gaps, or quality defects found. No style nits reported per instructions.

**Target-by-target evidence at HEAD `c9628b8`:**

1. **Dangling references — none.** `grep -rnE "setupSticky|motion/sticky|motion/detent|createDetent|mergeStops|measureStops|DETENT" lib app components scripts public package.json` returns nothing (exit 1); the looser `detent` grep and the engine's private helpers `faqMoving`/`scrollsInside`/`headerHeight` likewise return nothing. The two `snapping` grep hits at HEAD (`lib/motion/spine.ts:363`, `lib/rigs/catalogue.ts:163`) are both comments about device-pixel coordinate snapping / hold behaviour, not scroll snapping. `lib/motion/index.ts:1-15` imports contain no sticky module.
2. **`initPage` cleanup array — correct at HEAD.** The `local` array (`lib/motion/index.ts:157-176`) is now four entries — a reveals disposer closure (`grown.disconnect(); reveals.revert()`), the `whenIdle(() => setupSpine(...))` entry, `setupHud`, `setupFaq` — order preserved from the post-removal five-minus-one shape, with the later reveal refactor folded into the first entry's closer. `return () => local.forEach((fn) => fn())` at `index.ts:176` is unchanged. No new wheel/scroll listener, observer, or timer is added outside this disposal without a corresponding remover: the `MutationObserver` `grown` is disconnected in `local[0]`, the `initChrome` reduced-motion change listener is removed on cleanup (`index.ts:107-108`), and the deleted module owned no other entries.
3. **Engine side effects — no orphaned reader or writer.** The engine wrote nothing to the DOM (only `window.scrollTo` + wheel `preventDefault`); everything it read still has its writer intact at HEAD — `data-nav-open` is still toggled by `lib/motion/nav.ts:13,62`, and `details[data-faq].is-closing` / `[data-faq-body]` styles are still written by `lib/motion/faq.ts` (e.g. `faq.ts:26,106-229`). Its other reads were measurement-only.
4. **`snap.ts` / `snap.test.ts` untouched — confirmed at HEAD.** `git diff 302895c HEAD -- lib/motion/snap.ts lib/motion/snap.test.ts` is empty; both files exist with the unchanged `snapToDevicePixel` device-pixel helper.
5. **No residual or reintroduced wheel/scroll hijack.** No `addEventListener("wheel")`/`onWheel`/`passive: false` under `lib app components scripts` (exit 1). The only `wheel` listeners in `lib/` remain the passive ones: `INTENT` in `lib/motion/index.ts:17` (releases the load-time top pin, registered with `{ passive: true }` at `index.ts:61`) and `WAKE` in `lib/motion/idle.ts:3` (registered with `{ passive: true, capture: true }`, removes itself on cleanup). No `scroll-snap` declaration anywhere. Remaining `preventDefault` calls in `lib/motion/` are click/keydown/submit handlers (`faq.ts:191,215`, `forms.ts:30`, `contact.ts:26`). Remaining programmatic scrolls are the kept load-time `pinTop` (`index.ts:39`), the same-page top-reset (`index.ts:81`), the FAQ pin compensation `scrollBy` (`faq.ts:87`), the layout script (`app/layout.tsx:65`), booking/sign-in/news scroll-into-view paths, and chat autoscroll in `MingRoom.tsx` — none is wheel-driven. `scroll-padding-top: calc(var(--header-h) + 24px)` is still present at `app/globals.css:40`; the two `position: sticky` declarations (`globals.css:592,1494`) are the kept 3D stage pin (layout, D-11).
6. **No stale documentation.** `grep -rniE "snapping|detent|setupSticky" README.md docs/ app/ lib/ components/` returns only the two device-pixel comments in (1) — no mention of scroll-snap behaviour remains anywhere. The phase diff at `f95d550` introduced no TODO/FIXME and no dependency change.

All reviewed files meet quality standards. No issues found.

**Note on post-phase drift (out of phase-43 scope, checked for regression only):** `git diff f95d550 HEAD -- lib/motion/index.ts package.json app/globals.css` shows later work (phase-58 reveals refactor, v2.2 closeout reduced-motion rebuild, dep upgrades, style growth) that touches the same files but does not restore any deleted engine code, wheel `preventDefault`, or `scroll-snap`. `package.json` had no phase-43 diff at `f95d550`; the HEAD drift is later dependency upgrades, not a phase-43 regression. Recorded owner acceptance of the actual scroll behaviour is in `aimee-43-UAT.md` (pass, 2026-10-14: "Gone: it scrolls freely") and `aimee-43-VERIFICATION.md` (passed at `dea6f92`).

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
