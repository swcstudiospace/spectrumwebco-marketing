---
phase: aimee-52-mobile-legibility-and-fit
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 8
files_reviewed_list:
  - app/globals.css
  - app/cyber.css
  - app/members.css
  - app/news/news.css
  - lib/motion/nav.ts
  - lib/motion/spine.ts
  - lib/contrast-tokens.test.ts
  - e2e/mobile-fit.spec.ts
findings:
  critical: 0
  warning: 4
  info: 3
  total: 7
status: issues_found
---

# Phase 52: Code Review Report (HEAD refresh)

**Reviewed:** 2026-11-26
**Depth:** deep
**Files Reviewed:** 8
**Status:** issues_found
**HEAD:** `9214d5d`

## Summary

This refresh re-reviews the eight phase-52 files from `aimee-52-01-SUMMARY.md` (key-files) at HEAD `9214d5d`, against the plan (`aimee-52-01-PLAN.md`), context (`aimee-52-CONTEXT.md`) and verification (`aimee-52-VERIFICATION.md` at HEAD `35dd8bc` plus re-verification notes), replacing the stale pre-HEAD review that claimed `status: resolved` with zero findings. Seven commits landed in adjacent areas since `35dd8bc` (`b373426`, `122628a`, `0f36a6a`, `430f29a`, `bb36f64`, `448276c`, `ebd9a9a`, `9214d5d`); none changed the eight files' phase-52 invariants except continued evolution noted below.

Overall assessment: the phase-52 code at HEAD is sound. All four MOB requirements' code claims hold and were re-derived line by line:

- **MOB-01:** `--muted #675c88` (`app/globals.css:18`), violet used as text only as violet-600/700 on light (`app/globals.css:11-12`), `btn--primary` solid violet-600 (6.11:1 white-on) in globals and the `#7a45ee` gradient top stop (5.37:1) in `app/cyber.css:257`, aria-current nav link violet-700 (`app/globals.css:455-458`), below-900px `.chapter__inner` ink / dark-chapter moon binding (`app/globals.css:2655-2660` approx.), dark-chapter product-card/live-link badge override (`app/globals.css:1203-1206`), stage label 11px and two lines on mobile (`app/globals.css:2628-2634`). `npx vitest run lib/contrast-tokens.test.ts` passes (18/18).
- **MOB-02:** `minmax(0, 1fr)` grids and `min-width: 0` children across all four CSS files, dead `.case-study-breadcrumb` fully absent, `overflow-x: clip` on html/body (`app/globals.css:41,52`), single overflow pattern intact.
- **MOB-03:** 44px hit areas at `max-width: 899px` or `pointer: coarse` (`app/globals.css:2802` block), wider than the plan's 768px.
- **MOB-04:** hamburger at `max-width: 1099px` (`app/globals.css:2529`), `lib/motion/nav.ts` close predicate keyed off computed `display`, listeners cleaned up, `closeNav` wired in `lib/motion/index.ts:117`.

No critical defects were found. Four warnings (guard coverage gaps and record drift, none of which breaks shipped behavior today) and three info items.

## Warnings

### WR-01: `SCRUB_IDLE`/`.scrub` 0.72 in the plan records, 0.9 at HEAD, and the equality the plan calls a key link is enforced by nothing

**File:** `lib/motion/spine.ts:25-26`, `app/globals.css:772-778`, `lib/contrast-tokens.test.ts`
**Issue:** The PLAN artifact (`aimee-52-01-PLAN.md`) and SUMMARY key-decisions state `SCRUB_IDLE = 0.72` matching `.scrub { opacity: 0.72 }`. At HEAD both are **0.9** (spine.ts:25 cites owner decision 2026-11-01: "Floor 0.9: text must stay above contrast at rest"). The two values still agree, so MOB-01 is unaffected and the direction of drift is safe (more opaque, more contrast). The defect is in the guards and the records: `lib/contrast-tokens.test.ts` asserts token pairs only and never checks the `SCRUB_IDLE`↔`.scrub` equality that the plan lists as a key link, so a future one-sided edit will silently break the invariant. The phase SUMMARY/PLAN also misstate HEAD, which is how the stale REVIEW survived unnoticed.
**Fix:** Add an assertion to `lib/contrast-tokens.test.ts` that parses `SCRUB_IDLE` from `lib/motion/spine.ts` and the `.scrub` opacity from `app/globals.css` and requires equality (and `>= 0.72`); update `aimee-52-01-PLAN.md`/`aimee-52-01-SUMMARY.md` key-links to 0.9 with the 2026-11-01 owner decision.

### WR-02: The in-repository fit guard does not cover 200% text size, which the MOB-02 truth requires

**File:** `e2e/mobile-fit.spec.ts:29-38`
**Issue:** The plan's truth is "no page scrolls sideways at any width from 320px to 1920px **or at 200% text size**", and VERIFICATION's MOB-02 evidence (0 overflow at 200%) comes from the external harness in `/tmp/swc-audit` (D-08 keeps it out of the repo). The in-repo guard's `VIEWPORTS` cover 320–1920 (without 1440px) but never emulate a 200% root font size, so the artifact a CI run can reproduce is narrower than the requirement it guards. A CSS regression that only manifests at 200% (e.g. a fixed-height chip) would pass the repo guard and surface only in the non-gated harness.
**Fix:** Add one viewport context with an enlarged root font (e.g. `page.evaluate(() => { document.documentElement.style.fontSize = "200%" })` before `findSpill`, or Playwright's `deviceScaleFactor` on a `font`-emulated page) for at least the three pages VERIFICATION measured at 200% (`/tools`, `/news`, `/blog`), and add a 1440px desktop viewport to match the 320–1920 sweep.

### WR-03: `contained()` treats content clipped by an `overflow` ancestor as passing, so truncated chips and labels are invisible to the guard

**File:** `e2e/mobile-fit.spec.ts:109-119` and the card-escape check at `:140-145`
**Issue:** `contained(el, stop)` returns `true` for any ancestor whose `overflowX` is not `visible` and whose own rect fits the viewport. For the viewport check that correctly models "cannot widen the page", but for the **card-escape** check (`contained(el, card.parentElement)`) it means a chip that is wider than its card but clipped by an `overflow: hidden` ancestor between chip and card is suppressed and reported as fitting — while on screen it is visibly truncated, exactly the legibility failure MOB-01/MOB-02 exist to prevent. The CSS patterns (minmax, min-width: 0, wrapping) make this unlikely today, but the guard would stay green through a regression of the very class it names.
**Fix:** In the card-escape loop, do not consult `contained()`; instead compare the chip rect to the card rect directly and only exempt when a `SCROLLERS` (intentional horizontal scroller) ancestor exists. (Keep `contained()` for the viewport check, where clipping genuinely prevents page widening.) Add a self-test or comment noting the distinction.

### WR-04: The contrast guard's token list is narrower than the tokens actually used as text

**File:** `lib/contrast-tokens.test.ts:35-53`, `app/globals.css:987`, `app/globals.css:1071`
**Issue:** The guard asserts only the listed fg/bg pairs. Two text usages at HEAD sit outside it:
1. `.step__num { color: var(--violet-400) }` (`app/globals.css:987`) — violet-400 is not in the guard's list. In practice `app/cyber.css` overrides step/dark-chapter step numbers to `--neon-200`, so the base declaration appears to be dead or nearly dead; either way it is unguarded. Violet-400 on a light surface is ~2.7:1, below even the 3:1 large-text floor, so if any context does render it on light, AA fails silently.
2. `.hud__index { color: var(--muted) }` (`app/globals.css:1071`) puts `--muted` over the dark stage (≈3.1:1 vs `--night`), below the 4.5:1 floor the guard enforces for `--muted` on light surfaces. This is inside the owner-accepted desktop D-06 envelope (HUD is desktop-only since `07a2c3d`), so it is not a shipped regression — but the guard's silence means a future `--muted` change will be judged only on light surfaces.
**Fix:** Either delete the dead `.step__num` base color (if cyber's override is the only live path) or add `violet-400` on the surfaces where it can appear to the guard with the correct threshold. For `--muted` over the stage, add an explicit documented assertion/exemption for the HUD (small text over `--night`, 3:1 large-text floor noted) so the acceptance is machine-visible rather than implicit in D-06.

## Info

### IN-01: The previous REVIEW.md was stale at HEAD (superseded by this file)

**File:** `.planning/milestones/v2.2-phases/aimee-52-mobile-legibility-and-fit/aimee-52-REVIEW.md` (previous revision)
**Issue:** The 2026-10-26 review (`status: resolved`, 0 findings) predates HEAD `9214d5d` and the `35dd8bc` verification refresh; two of its claims no longer match HEAD (the 0.72 opacity floor in its verified-clean section, and its "no defect in a file this phase changes" framing, which predates the guard gaps above). This file is the HEAD refresh; no further action.

### IN-02: Comment contradicts the media query it documents

**File:** `app/globals.css:1316-1318`
**Issue:** The comment says "A dark chapter's badge tints the chapter's own surface **below 900px**" but the rule lives inside `@media (min-width: 900px)` (verified by brace depth: the block opens at 1249 and closes at 1322; the rule is at depth 1). The rule placement matches the intended rationale in the block header (desktop copy sits straight on the stage, so a translucent tint would show a light stage through it → solid violet-800; moon on violet-800 is 10.2:1). Only the words are wrong ("below the stage" is presumably meant). A reader trusting the comment would conclude the rule does nothing on desktop and mis-diagnose a future badge regression.
**Fix:** Reword the comment to "In this range the dark chapter's own surface is gone…" or "above 900px".

### IN-03: `fontSize`/`scrollHeight` non-null assertions in the spec are safe but brittle

**File:** `e2e/mobile-fit.spec.ts:64, 170`
**Issue:** `document.scrollingElement!.scrollHeight` and `document.querySelector(".site-nav__toggle")` handling assume layout elements exist. In practice `scrollingElement` is always present in a rendered document, and `open()` already asserts the stage exists before these run, so this is not a bug — noted only because a bare `!` in a guard that runs against 15 pages × 7 viewports turns a single structural page change into a confusing TypeError instead of a named failure.
**Fix (optional):** `??` fallback with a named error message.

---

## Verified clean (checked at HEAD, no finding)

- **Nav (`lib/motion/nav.ts`):** resize close keyed off `getComputedStyle(toggle).display === "none"`; all five listeners removed in cleanup; Escape returns focus; `closeNav()` wired after route changes (`lib/motion/index.ts:117`). Plan threat T-52-02 (accept) still holds — the read is of the page's own element.
- **Violet-500:** the only `color: var(--violet-500)` at HEAD is `app/globals.css:2122` on `.site-footer__icon`, a 16px icon mark (non-text content; 3:1 non-text floor, violet-500 on white ≈3.1:1 passes). All other violet-500 uses are backgrounds, outlines, borders or `stroke`. The plan's "never used as text" holds in substance.
- **Stage label two-line on mobile** (`app/globals.css:2628-2634`: `white-space: normal`, `overflow-wrap: anywhere`, max-width cap) and 11px floor.
- **Token contrast figures** (computed): white on violet-600 6.11:1, white on `#7a45ee` 5.37:1, moon on violet-800 10.2:1. `lib/contrast-tokens.test.ts` 18/18 green at HEAD.
- **Overflow pattern** present in all four CSS files (minmax/min-width: 0/overflow-wrap), no `.case-study-breadcrumb` references remain, `html`/`body` `overflow-x: clip` present.
- **Touch targets:** 44px block at `max-width: 899px` or coarse pointer, covering footer/list/back/table/figure links — superset of the plan's ≤768px requirement.
- **1440px absence in `VIEWPORTS`:** 1920 and 1024 bracket the desktop range; recorded as WR-02's minor half rather than a separate finding.

## D-06 accepted items (reaffirmed, not findings)

Desktop R1 (bare text over the stage), the decorative `.final__floor` viewport escape, the 0.3s header-logo flip, and fade/tween transients remain owner-accepted per CONTEXT/VERIFICATION and are unchanged by this review.

---

_Reviewed: 2026-11-26_
_Reviewer: gsd-code-reviewer (HEAD refresh, HEAD `9214d5d`)_
_Depth: deep_
