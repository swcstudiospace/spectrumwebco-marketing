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

## Unit 5B hardening (2026-11-21, SPE-34656 / SPE-35597 Unit 5B)

Edit-only hardening pass (gates skipped per assignment; orchestrator verifies once at wave end). No CSS/layout file was edited in this pass: the saved harness evidence below reports zero defects, so per the "only edit where audit/harness fails" rule there was no failing file to change. No hosting-restoration claim is made. Owner decisions P5, 2, 3, 4 and P6 stay **blocked**; UAT 11 defects 1 and 4 stay **human-needed** (owner phone look, `docs/OWNER-ACTIONS-v2.2.md` section 4b "Phone layout"). Nothing below marks them complete.

### Static state found (file evidence, re-read 2026-11-21)

- MOB-01 tokens: `--muted: #675c88` (`app/globals.css:18`), `--violet-500: #8b5cf6` used as fill/outline only, text uses `--violet-600: #7137ea` (`app/globals.css:11`); dark-surface text `--moon`, `--violet-300`, `--neon-300` on `--night`. Card text bound to the card: `.chapter__inner` ink, moon in dark chapters, with `product-card`, `live-link`, founder and badge overrides (`app/globals.css:845`, `:1197-1204`, `:2664-2675`). Opacity floor is **0.9, not 0.72** as originally planned: `SCRUB_IDLE = 0.9` (`lib/motion/spine.ts:26`, comment cites owner decision 2026-11-01) matches `.scrub { opacity: 0.9 }` (`app/globals.css:777`). The earlier "0.72 / 19 cases" lines above are superseded by this note.
- MOB-02 overflow pattern present: `minmax(0, 1fr)` grids, `min-width: 0`, `overflow-wrap: anywhere`, wrapping chip rows and badges with `max-width: 100%` (`app/globals.css:195-198`, `:2637-2645`, `:2803`+; `app/news/news.css:93`, `:332`; `app/members.css:145`, `:207`, `:337`). `app/cyber.css` is skin-only (glows/radii, HUD/badge restyle at `:568-597`); shared layout lives in `app/globals.css`, so no cyber layout edit applies.
- MOB-03: 44px standalone-target rules at 768px and below (`app/globals.css:2803-2878`, inline-link padding `:2892`, figure-credit `:2859`).
- MOB-04: hamburger `@media (max-width: 1099px)` with nav compression at 1279px/1119px (`app/globals.css:2513-2529`); `lib/motion/nav.ts:38` closes the menu when `getComputedStyle(toggle).display === "none"`, so the CSS breakpoint is the single source.
- Guards present: `lib/contrast-tokens.test.ts` reads `:root` tokens of `app/globals.css` + `app/cyber.css` and asserts AA 4.5:1 — 5 light tokens × 3 light surfaces + 3 dark tokens on `--night` = **18 cases** (current file; the "19 cases" line above predates removal of the violet-500 non-text case, now covered by the AA invariant itself). `e2e/mobile-fit.spec.ts` covers 15 pages × 7 viewports (320, 360, 390, 414, 768, 1024, 1920) + 2 header tests at 1024×768 = **107 tests** (current spec; the "77 tests" line above predates added 1024/1920 viewports). Harness `scripts/audit/run-audit.mjs` and phone contrast runner `scripts/responsive-rest-contrast.mjs` both present (owner decision 52-3).

### Saved audit evidence cited (no new run in this pass)

- Restored harness, `aimee-52-audit-result-2026-11-18.json` (2026-11-18T12:12:04Z–12:15:18Z, axe 4.13.0): 200% text 6 pages 0 overflowing (12 sr-only exempt); normal-motion contrast 16 pages 0 violation rules / 0 violating nodes (1656 incomplete nodes, unverified — not a pass); desktop contrast 6 pages 0/0 (564 incomplete); touch targets 18 pages 0 of 54 undersized; errors 0. Covers EC-08/REG-08 (320px + 200% text) at 320 and 390.
- Phone contrast final runs, `mob01-phone-2026-11-18/final-f21e4ac-plus-fixes-*.json`: 1440×900 (149 cards), 1920×1080 (151), 320×700 (156), 390×844 200% (164) — each 0 p05 failures, 0 unsettled steps, 0 position errors.
- `aimee-52-VERIFICATION.md` final run 2026-11-19 (HEAD 35dd8bc): 17 routes at 768×1024 + 15 routes at 320×700 and 390×844, 6,008 cards tested, 6 p05 flags each re-measured 5.5–9.1:1 and recorded as harness backdrop-sampling false positives, 0 unsettled/0 unforced steps. Re-verification at bb70a9a: `e2e/mobile-fit.spec.ts` 107/107, vitest 4,750/4750, tsc/tsc-convex/eslint exit 0, keyless build exit 0. Axe "incomplete" nodes are recorded as unverified, never counted as defect-free evidence.
- Criterion map: MOB-01 AA at 320–1920px (token guard + phone/desktop contrast runs, 6 flags false-positive); MOB-02 no chip/badge/bubble escape or sideways scroll at 320–1920px or 200% text (mobile-fit 107/107 + harness 0 overflow/clip); MOB-03 ≥44px ≤768px (harness 0 of 54); MOB-04 zero harness defects + both guards + gates (all as above).

### Blocked / human-needed (unchanged, not completed by this pass)

- P5 (animated motion counts as at-rest), 2 (decorative `.final__floor` is a defect), 3 (harness lives in repo), 4 (1920px + 200% evidence sufficient), P6 (inline text-link targets under 44px) — all stay **blocked** per Unit 5B assignment, even though `aimee-52-UAT.md` tests 1–5 record owner answers. This pass does not close them.
- UAT 11 defects 1 (`/`, 390 wide: hero text panel covers the 3D tower) and 4 (`/case-studies/autonogrammer`, 390 wide: hero object reads pale behind the headline) stay owner visual checks; defects 2, 3, 5 and 6 remain closed (HUD hidden below 900px since 07a2c3d). Resume: owner fills the "Phone layout" row of `docs/OWNER-ACTIONS-v2.2.md` section 4b on each phone.
- Desktop R1 halo (D-06) and the slow-renderer scroll-smoothing stall (below ~2 fps, landing spine; settled positions only are measured) stay open limitations, not contrast failures.
