---
phase: aimee-52-mobile-legibility-and-fit
fixed_at: 2026-11-26T16:41:00Z
review_path: .planning/milestones/v2.2-phases/aimee-52-mobile-legibility-and-fit/aimee-52-REVIEW.md
iteration: 1
findings_in_scope: 4
fixed: 4
skipped: 0
status: all_fixed
---

# Phase 52: Code Review Fix Report

**Fixed at:** 2026-11-26T16:41:00Z
**Source review:** `.planning/milestones/v2.2-phases/aimee-52-mobile-legibility-and-fit/aimee-52-REVIEW.md` (HEAD `9214d5d`)
**Iteration:** 1

**Summary:**
- Findings in scope: 4 (WR-01..WR-04; IN-01 closed, IN-02/IN-03 accepted)
- Fixed: 4
- Skipped: 0

## Fixed Issues

### WR-01: `SCRUB_IDLE`/`.scrub` equality enforced by nothing

**Files modified:** `lib/contrast-tokens.test.ts`
**Commit:** `849c762`
**Applied fix:** New `SCRUB_IDLE matches .scrub opacity` describe parses `SCRUB_IDLE` from `lib/motion/spine.ts` and the `.scrub` opacity from `app/globals.css` and requires equality, the pinned owner value `0.9` (owner decision 2026-11-01), and `>= 0.72`. The owner value is pinned as a value, not the plan text; `0.9` itself was not changed.

### WR-02: Fit guard lacked 200% text size and 1440px

**Files modified:** `e2e/mobile-fit.spec.ts`, `lib/mobile-fit-guard.ts` (new), `lib/mobile-fit-guard.test.ts` (new)
**Commit:** `849c762`
**Applied fix:** New `200% text` describe doubles the root font size (`documentElement.style.fontSize`) for `/tools`, `/news`, `/blog` at 390x844 and 1440x900, re-walks the page, and re-runs the scrollWidth + spill checks. `FIT_VIEWPORTS` now includes 1440x900 (completing the 320-1920 sweep) and is single-sourced from `lib/mobile-fit-guard.ts`, which the spec imports. Vitest pins the sweep, `TEXT_SIZE_FACTOR = 2`, and the three pages, plus structural pins that the spec consumes them.

### WR-03: `contained()` clipped-content blind spot in card-escape check

**Files modified:** `e2e/mobile-fit.spec.ts`, `lib/mobile-fit-guard.ts` (new), `lib/mobile-fit-guard.test.ts` (new)
**Commit:** `849c762`
**Applied fix:** The card loop no longer consults `contained()`; it compares the chip rect to the card rect directly via the injected `outsideCardAmount` and exempts only genuine horizontal scrollers (`cardEscapeExempt`: `SCROLLERS` match or `auto`/`scroll` overflow). Clipped content (`hidden`/`clip`) is reported as escape-in-disguise. `contained()` is retained for the viewport check only, with a comment noting the distinction. The two predicates are single-sourced from `lib/mobile-fit-guard.ts` (injected as source into the page, since Playwright drops Node closures) and unit-tested, including the `hidden`/`clip` non-exemption case.

### WR-04: Contrast guard narrower than tokens used as text

**Files modified:** `lib/contrast-tokens.test.ts`
**Commit:** `849c762`
**Applied fix:** Widened the pair list and added a coverage scan. New assertions: `--neon-200` on `--night` at AA (the live `.step__num` color via the cyber override); `--white` on `--violet-600/700/800` at AA (button/surface backgrounds); `--violet-800` on `--white`/`--lilac-100` at AA; `--violet-400` on `--white` at the 3:1 large-text floor (`.step__num` is 52-76px display text; the cyber `--neon-200` override is the live path, lilac surfaces not claimed); `--violet-500` on `--white` at the 3:1 non-text floor (icon mark). The D-06 HUD acceptance is now explicit: `--muted` on `--night` asserted at `>= 3` with a comment recording the owner-accepted desktop-only exemption (below AA 4.5). The scan collects every `color: var(--x)` in `app/globals.css` + `app/cyber.css` and fails loudly on any token without an asserted pair, fallback entry (`--eyebrow`), or documented non-text/decorative exemption (`--neon` glitch ghost, `--lilac-200` SVG glyph); stale exemptions also fail.

## Verification

- Targeted vitest: `lib/contrast-tokens.test.ts` + `lib/mobile-fit-guard.test.ts`, 35/35 green (run in the main checkout).
- `npx tsc --noEmit` clean — zero output, no errors in touched files (run in the main checkout).

---
_Fixed: 2026-11-26_
_Fixer: gsd-code-fixer_
_Iteration: 1_
