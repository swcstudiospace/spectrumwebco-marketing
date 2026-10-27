---
phase: aimee-52-mobile-legibility-and-fit
plan: 01
subsystem: ui
tags: [mobile, contrast, wcag, overflow, header, playwright, vitest]
requires:
  - phase: "48"
    provides: case study engine stage (audited page set)
  - phase: "49"
    provides: case study chapter CSS (audited page set)
  - phase: "51"
    provides: /tools/realm (audited page set)
provides:
  - WCAG AA text tokens and card text bound to the card on mobile (MOB-01)
  - One overflow pattern across shared, news, members and cyber CSS (MOB-02)
  - 44px touch targets at 768px and below for footer, list and back links (MOB-03)
  - Header hamburger at 1099px and below with nav.ts following the CSS (MOB-04)
  - vitest token contrast guard and Playwright mobile fit guard
affects: [phase-52]
actuals:
  tokens: 0
  tasks: 5
  commits: 1
tech-stack:
  added: []
  patterns: [minmax(0,1fr) grids, rect-based escape checks, CSS breakpoint as single source for nav script]
key-files:
  created:
    - lib/contrast-tokens.test.ts
    - e2e/mobile-fit.spec.ts
  modified:
    - app/globals.css
    - app/cyber.css
    - app/members.css
    - app/news/news.css
    - lib/motion/nav.ts
    - lib/motion/spine.ts
key-decisions:
  - D-01 card text bound to the card on mobile in CSS; tone threshold unchanged
  - D-02 token fixes in shared tokens and components (--muted #675c88, violet-500 never text, opacity floor .72)
  - D-03 one overflow pattern everywhere
  - D-04 hamburger breakpoint 899 -> 1099px; nav.ts reads the toggle's computed display
  - D-08 the full responsive audit harness stays outside the repository (/tmp/swc-audit)
duration: 1 day
completed: 2026-10-26
---

# Phase 52 Plan 01 Summary

Branch `feat/case-study-3d-redesign`, base HEAD `1338ff1`. All work uncommitted at the time of writing; the orchestrator commits per phase (`Refs ut-mvpaoom2-18277cf8`).

## Built

- **Contrast tokens** (`app/globals.css`, `app/cyber.css`, `lib/motion/spine.ts`), MOB-01:
  - `--muted` `#776c93` -> `#675c88` (`app/globals.css:18`); violet-500 no longer used as text (violet-600 instead);
  - `btn--primary` gradient top stop `var(--violet-500)` -> `#7a45ee` (`--btn-fill` in `app/cyber.css`), noted in the file as 4.23:1 before; a second `app/cyber.css` opacity 0.55 -> 0.72;
  - opacity floor 0.72: `.scrub` (`app/globals.css:759-765`) and the new `SCRUB_IDLE = 0.72` constant in `lib/motion/spine.ts`, which replaces the two literal 0.38 values in the idle step scrub tween; locked nav link uses violet-700;
  - stage label at least 11px, two lines on mobile.
- **Card text bound to the card on mobile** (`app/globals.css`), R1: `.chapter__inner` takes the ink colour, dark chapters take moon, with `product-card`, `live-link`, founder and badge overrides inside dark chapters. The tone threshold in the runtime is untouched (D-01).
- **Overflow pattern** (`app/globals.css`, `app/news/news.css`, `app/members.css`, `app/cyber.css`), MOB-02, R3/R5:
  - `minmax(0, 1fr)` grids (news: `70px minmax(0, 1fr)`, `repeat(2, minmax(0, 1fr))`, `minmax(0, 1fr)`), `min-width: 0` on grid and flex children, wrapping chip rows;
  - `overflow-wrap: anywhere` for URLs and paths, badges wrap with `min-height` instead of a fixed height, `max-width` on the HUD;
  - dead `.case-study-breadcrumb` rules removed from `app/globals.css`; `grep` finds no remaining reference in `app/` or `components/`.
- **Touch targets** (`app/globals.css`), MOB-03: at least 44px by 44px at 768px and below for footer, list and back links (R6).
- **Header** (`app/globals.css`, `lib/motion/nav.ts`), MOB-04, R4:
  - hamburger at 1099px and below (`@media (max-width: 1099px)`), nav compression at `max-width: 1279px` and `1119px` (`app/globals.css`);
  - `onResize` in `nav.ts` closes the menu when `getComputedStyle(toggle).display === "none"` instead of `window.innerWidth >= 900`, so the CSS breakpoint is the single source. The same five listeners are added and removed as before.
- **Guards**:
  - `lib/contrast-tokens.test.ts` reads the hex `:root` tokens of `app/globals.css` and `app/cyber.css` and asserts WCAG AA (4.5:1): `--ink`, `--ink-soft`, `--muted`, `--violet-600`, `--violet-700` on `--white`, `--lilac-50`, `--lilac-100` (15 cases); `--moon`, `--violet-300`, `--neon-300` on `--night` (3 cases); plus a case that `--violet-500` on white stays below 4.5:1 so it is not promoted to a text token (19 cases in total).
  - `e2e/mobile-fit.spec.ts`: 15 pages (`/`, `/tools`, `/tools/realm`, `/tools/agent-substrate`, `/tools/agent-swarm`, `/products`, `/docs`, `/about`, `/contact`, `/blog`, `/blog/bots-vs-agents`, `/news`, `/news/e2e-lead-story`, `/case-studies`, `/case-studies/ompos`) at 320, 360, 390, 414 and 768px (75 tests), plus 2 header tests at 1024x768 (`/`, `/about`): 77 tests. Checks compare element rects (html and body clip horizontal overflow, so `scrollWidth` cannot be used): viewport escape for any rendered element, card escape for chips, tags, badges, product meta, live-link host, tick blocks, social links, stage labels, buttons, FAQ summaries and the HUD, against the nearest card. Ancestors that scroll or clip inside the viewport, the honeypot field, `.final__floor`, SVG, fixed-position elements and skip links are excluded. At 1024px the header must either show the toggle, or keep the CTA inside the viewport with no nav link wrapping to a second line.

## Assumptions

- D-08 [assumption]: the full responsive audit (viewport-escape, card-escape, contrast and touch-target sweeps over every page, width, 200% root font size and reduced motion, plus the scroll-position contrast sweep) is a measurement tool, not a product file. Its scripts live under `/tmp/swc-audit`, outside the repository.
- D-06 left alone on purpose: desktop R1 (bare text tweening over the stage reaches about 1:1 at the midpoint for a few scroll positions; a halo would change the look), the header logo during its 0.3s flip, the decorative `.final__floor`, the desktop stage-label ellipsis on one long blog title.
- The e2e fit guard pins the guard set (chips, badges, product cards, live links, HUD, social links, stage labels, FAQ summaries, buttons) listed in the spec; other element kinds are covered by the external audit only.

## Verification

Measured by the orchestrator; not re-run by this scribe. Final gate totals are recorded in aimee-52-VERIFICATION.md.

- Responsive audit, baseline `1338ff1` (299 runs: 23 pages x 9 viewports + 200% root font + reduced motion) vs integrated final snapshot (312 runs, includes `/tools/realm`):

| Measure | Baseline | Final |
|---|---|---|
| viewport-escape elements | 447 | 13 (all decorative `div.final__floor > span` on `/`) |
| card-escape elements | 394 | 0 |
| mobile contrast failures | 3498 | 135 (fade and tween transients: FAQ-list rows mid-reveal, stage label mid-fade, header logo during its flip) |
| standalone touch targets at 768px and below | 4434 | 44 (plus 10 at 200% text size) |

  The baseline whole-audit contrast failures were 6659 (2853 theme mismatch including jump artifacts, 2152 token or opacity) and touch targets under 44px 8514; the 3498 and 4434 rows above are the mobile and 768px-and-below figures the orchestrator compared against the final run [INFERENCE: read as subsets of the whole-audit totals].
- Scroll-position sweep, mobile, share of positions with card text below 4.5:1 (`pctWithCardBelow4_5`): 0% on `/`, `/about`, `/services`, `/docs`, `/tools`, `/products`; baseline `/about` 16%, `/services` 13.4%, `/` 3.8%, `/docs` 2%.
- `e2e/mobile-fit.spec.ts`, 77 tests: on the pre-change baseline server 16 fail (231 violations); on the final build 77 pass.
- Lighthouse (lab, SwiftShader, very noisy shared machine): accessibility 100 on all six measured pages (news, blog, case study; mobile and desktop) before and after, best-practices 96, SEO 100.
- Tree after the hardening wave: tsc 0, eslint 0 errors.
- vitest and Playwright totals for the final tree: see aimee-52-VERIFICATION.md.

## Follow-ups

- Desktop R1 (D-06): a text halo or scrim for bare text over the stage, if the look change is accepted.
- The remaining 44 touch targets at 768px and below (10 more at 200% text size) if the external audit becomes a gate.
- The external audit harness (`/tmp/swc-audit`) is not in the repository; commit it as a script only if it is wanted as a CI gate.
- Lighthouse performance (hydration-gated LCP on SwiftShader) is not addressed by this phase.
