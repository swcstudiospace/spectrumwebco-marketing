---
phase: aimee-49-case-study-reading-layout
plan: 01
subsystem: ui
tags: [case-studies, reading-layout, breather, splitter, e2e]
requires:
  - phase: "48"
    provides: casestudy engine rig, scene contract (beatScene, CASESTUDY_SCENES, bayLabels) in lib/case-study-stage.ts
provides:
  - Block-boundary section splitter and reading planner (lib/case-study-reading.ts) with one configuration point (READING_DEFAULTS, breatherCadence)
  - Breather chapter (empty, aria-hidden, data-scene) and a story flag on SpinePage in components/Spine.tsx
  - Case study page rebuilt as one flow of beats - cards and breathers - then faq, sources, related, download, back
  - Scoped reading rhythm in app/case-studies/case-studies.css (viewport-unit heights, no layout shift)
  - Compact related-study card and a 154-character index description
  - Splitter/planner vitest suite and a five-width Playwright layout spec
affects: [phase-50, phase-52]
actuals:
  tokens: 0
  tasks: 6
  commits: 1
tech-stack:
  added: []
  patterns: [breather chapter as an empty scene, adaptive breather cadence, rule scoped by .spine:has(.stage[data-rig="casestudy"]), viewport-unit heights]
key-files:
  created:
    - lib/case-study-reading.ts
    - lib/case-study-reading.test.ts
    - app/case-studies/case-studies.css
    - e2e/case-study-layout.spec.ts
  modified:
    - app/case-studies/[slug]/page.tsx
    - app/case-studies/page.tsx
    - components/Spine.tsx
    - components/CaseStudyCard.tsx
key-decisions:
  - D-01 A 3D slot is an empty breather chapter between shorter cards, not a canvas per slot (one sticky stage)
  - D-02 Split at block boundaries only; READING_DEFAULTS 120/210/40; breather cadence adaptive, 1 to 4 cards per breather
  - D-03 CSS scoped to the casestudy stage; heights in svh; breather height max(70svh, 100svh - 2 * (header + 48px) + 16px)
  - D-04 One beat per card and breather through beatScene; sections render through Chapter, breathers through Breather
  - D-05 Legacy states problem and toc deleted; the contents list is a normal chapter
  - D-06 Index description 194 to 154 characters; H1 and title aligned as "Product case studies"
duration: 1 day
completed: 2026-10-26
---

# Phase 49 Plan 01 Summary

Branch `feat/case-study-3d-redesign`, base HEAD `1338ff1`, all work uncommitted at writing; the orchestrator commits per phase (`Refs ut-mvpaoom2-18277cf8`).

## Built

- **Splitter and planner** (`lib/case-study-reading.ts`):
  - `splitBlocks(html)` scans tag depth, so lists, tables, `pre` and blockquotes stay whole; comments attach to the next block; unclosed markup runs to the end of the input as one block.
  - `chunkSection(html, options?)` groups blocks into cards of about `targetWords`; a heading and a paragraph ending in `:` stay with the block that follows; a runt joins its lighter neighbour; a section within 1.4x `targetWords` stays one card; a single block above `maxWords` stays whole. Words come from visible text (entities decoded), and each media element carries a stand-in weight.
  - `planReading(sections, options?)` returns `ReadingItem[]` (`ReadingCard | ReadingBreather`). Derived continuation ids avoid every other section id; duplicate section ids throw; options that cannot give a sane plan throw `RangeError`.
  - `READING_DEFAULTS` = `targetWords` 120, `maxWords` 210, `minTailWords` 40. `breatherCadence(cardCount)` = 1 up to 9 cards, one more per 4 further cards, capped at 4. A breather never follows the last card; a single card has none.
- **Spine** (`components/Spine.tsx`): `Breather({ scene })` is an empty `div.chapter.chapter--breather` with `data-scene` and `aria-hidden`. `SpinePage` takes `story` and then wraps its chapters in one `<article>` instead of a `<section>`.
- **Page flow** (`app/case-studies/[slug]/page.tsx`): intro, contents chapter, a breather, then the `planReading` items in order, a closing breather, then `faq`, `sources`, `related`, `download`, `back` (the fixed scenes of `CASESTUDY_SCENES`). Every card and breather takes the next `beatScene(flow.length)`. The page passes `story` and `bayLabels(variant.labels)` to `SpinePage`, uses the shared `Breadcrumbs`, and renders a source as a link (`target="_blank" rel="noopener noreferrer"`) only when it carries a `url`.
- **CSS** (`app/case-studies/case-studies.css`): everything is scoped with `.spine:has(.stage[data-rig="casestudy"])`.
  - Heights use `--case-vh` (`1vh`, `1svh` when supported); card `min-height` 80 `--case-vh`; breather `height` `max(70 --case-vh, 100 --case-vh - 2 * (var(--header-h) + 48px) + 16px)`, with 84px in place of 48px at 899px and below.
  - From 900px the non-hero wide card is capped at `min(560px, 50vw - var(--gutter) - 24px)`, so below 1280px its text does not run into the object.
  - At 899px and below non-hero cards drop the min-height and the hero gets `min-height: 100svh`.
- **Cards and index** (`components/CaseStudyCard.tsx`, `app/case-studies/page.tsx`): `CaseStudyCard compact` adds `product-card--compact` and omits the blurb. The index description is 154 characters, the H1/title read "Product case studies", and a `Breadcrumbs` trail was added (phase 50 wiring in the same file).
- **Guards**: `lib/case-study-reading.test.ts` (33 `it(` cases: block splitting, heading and colon rules, merges, whole tables and nested lists, word counting, ids, option validation, cadence, determinism, over the published studies). `e2e/case-study-layout.spec.ts` on `/case-studies/ompos` at 1440x900, 1280x800, 768x1024, 390x844 and 360x740 (18 tests): one `h1`, breathers between cards, no horizontal overflow, every card off the stage while a breather is centred, a contents link landing its heading in view, one scene per beat in reading order, and under reduced motion at 1440 and 390 every card's text visible without scrolling to it.
- **Scene contract**: `lib/rigs/states/casestudy.ts` no longer defines the legacy `problem` and `toc` states (D-05).

## Assumptions

- Chapters render `<section>`, not `<article>`, on every page that uses `Chapter` or `IntroChapter` (the wrapper becomes `<article>` only with `story`). This is shared code, so the element change is site-wide, not scoped to case studies. `story` is passed by the case study, blog and news article pages (`app/case-studies/[slug]/page.tsx`, `app/blog/[slug]/page.tsx`, `app/news/[slug]/page.tsx`); the blog and news passes come from phase 50 wiring. [INFERENCE: motivated by the baseline crawl's 8-18 `<article>` per page.]
- The page, not the planner, adds the breather after the contents chapter and the one after the last card (before `faq`); the planner stays free of the fixed scenes.
- `READING_DEFAULTS` is the single density setting; there is no per-study override (deferred in CONTEXT).

## Verification

Observed by the orchestrator (measured values):

- Document height in viewports at 1440x900, before to after: autonogrammer 14.7 to 16.6, pumpgrok 20.8 to 22.6, hypergrok 22.8 to 25.0, ompos 26.8 to 30.7, purple-team 26.8 to 31.1; after only: faceless-desk 21.2, programming-desk 21.2, recruitment-desk 20.7. Blog `bots-vs-agents` is 23.4 for reference. At 390x844: pumpgrok 19.2 to 21.5, ompos 29.2 to 32.3.
- Baseline (HEAD `1338ff1`): 20.8 viewports at 1440x900, every chapter 125vh, average card 0.47vh of text. 120 words per card turns the 59 published sections into 78 cards. Without the adaptive cadence the 19-card study measured 42 viewports; the cadence keeps it near 31.
- Cumulative layout shift on a case study, Lighthouse lab (SwiftShader, 4x CPU throttle, noisy machine): 0.082 before, 0.001 after. Mobile performance 46 to 51, desktop 53 to 76; accessibility 100, best-practices 96, SEO 100 before and after.
- Responsive audit after all waves (312 runs): card-escape 394 to 0 and viewport-escape 447 to 13 (all decorative `.final__floor`), site-wide; `e2e/mobile-fit.spec.ts` lists `/case-studies` and `/case-studies/ompos` among its pages (77 tests pass on the final build; 16 fail on the baseline server).
- Review (`aimee-49-REVIEW.md`): 0 critical, 0 high, 0 warning; one reviewed finding fixed (duplicate section ids), three infos accepted.
- Final gate totals (tsc, eslint, vitest, full Playwright, build) are recorded in `aimee-49-VERIFICATION.md`.

## Follow-ups

- Per-study overrides of `READING_DEFAULTS` (deferred).
- Breathers for the blog's own long chapters: the blog gets them through the book engine (deferred).
- A layout-shift assertion in e2e: CLS is recorded with Lighthouse instead (deferred).
- Lighthouse performance (hydration-gated LCP on SwiftShader) is not addressed by this phase.
- `content/case-studies/ompos.md` cites a Phase-1 verification file that is 404 on main (editorial; this phase edits no study's words).
