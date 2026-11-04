---
phase: aimee-49-case-study-reading-layout
verified: 2026-11-04T21:27:29Z
status: human_needed
score: 1/5 truths fully verified at HEAD; 4/5 code-verified with a runtime or measured clause still pending
covered_files:
  - .planning/phases/aimee-49-case-study-reading-layout/aimee-49-01-PLAN.md
  - .planning/phases/aimee-49-case-study-reading-layout/aimee-49-01-SUMMARY.md
  - app/case-studies/[slug]/page.tsx
  - app/case-studies/case-studies.css
  - app/case-studies/page.tsx
  - components/CaseStudyCard.tsx
  - components/Spine.tsx
  - e2e/case-study-layout.spec.ts
  - lib/case-study-reading.test.ts
  - lib/case-study-reading.ts
  - lib/product-case-studies.ts
  - lib/rigs/casestudy-stage-geometry.test.ts
covered_digest: "v3:sha256:d9c7d59e7d721132dd4234c8fbdcb1083aeb630a5b34463a7b903dd884f48097"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  previous_covered_digest: "v3:sha256:d73b24351c4a0928b6438ea2a5ae2f16dc519c5f4764392361e9030690168da4"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: >-
    Status moved from passed to human_needed. The previous record said the phase implementation files were unchanged since
    914669a. That is false: lib/product-case-studies.ts changed in efec1ea and 4602262 (getProductCaseStudy now reads one file),
    and app/globals.css changed in 4602262 (touch padding and reduced-motion surfaces that reach case study pages). The
    previous e2e pass was cited from commit dea6f92 on branch feat/autonomous-quality-closeout, which is not an ancestor of
    HEAD 69d2a54, so it does not evidence this HEAD. The Lighthouse and document-height numbers were cited from an
    orchestrator run and are not reproduced here. No code criterion failed in this re-derivation, so there is no gap; the
    status is held back because the runtime clauses are not re-run at HEAD.
human_verification:
  - test: "npm run test:e2e -- e2e/case-study-layout.spec.ts at HEAD 69d2a54 (orchestrator run; with it, npx tsc --noEmit, npm run lint and keyless npm run build for criterion 5)"
    expected: "18 tests pass at 1440x900, 1280x800, 768x1024, 390x844 and 360x740 on /case-studies/ompos; tsc, lint and build exit 0"
    why_human: "This verifier was not permitted to run Playwright, tsc, lint or the build. Criteria 3, 4 and 5 cannot be marked passed at HEAD until the orchestrator runs them. Automated run, not a device check."
  - test: "Visual check of /case-studies/ompos on desktop 1440x900 and phone 390x844 (and a case study with more cards, purple-team): the 3D object is seen between paragraphs in breather windows, and no card text sits over it"
    expected: "Object clear of card text in each breather; text readable; breathers feel like the blog's rhythm"
    why_human: "Visual judgement on a device-like viewport. The owner's request is visual; no automated check substitutes for it."
  - test: "Lighthouse lab run on a case study at HEAD: cumulative layout shift at or under 0.1; document height longer than before at 1440x900"
    expected: "CLS <= 0.1; ompos about 30.7 viewports and purple-team about 31.1 at 1440x900 as recorded in the SUMMARY"
    why_human: "Measured lab numbers from a noisy machine. The SUMMARY values (CLS 0.082 before, 0.001 after) were not reproduced here."
  - test: "Owner decision on two literal readings of CSL-01 (ROADMAP success criterion 1 and REQUIREMENTS CSL-01)"
    expected: "Owner accepts or overrides: (a) adaptive breather cadence, so ompos (17 cards, cadence 3) and purple-team (19 cards, cadence 4) have adjacent cards with no breather between them; (b) short whole sections such as ompos 'What is the next step?' stay one card, so a few cards are under minTailWords"
    why_human: "The wording 'a breather window between cards' and 'no card is a runt' is open to two readings. The code implements the documented D-02 reading, which fits the owner's own words 'here and there'. The owner decides."
---

> Orchestrator note (2026-11-04). The full Playwright run at e18d0aa passed `e2e/case-study-layout.spec.ts` (18 tests, five widths), which this record had not run. The Lighthouse CLS run, the visual checks at 1440x900 and 390x844, and the owner's reading of CSL-01 remain open.

# Phase 49: Case Study Reading Layout Verification Report

**Phase goal:** Case study pages are spaced out like the blog, so the 3D object is visible between paragraphs on desktop and on a phone (CSL-01..05).
**Verified:** 2026-11-04T21:27:29Z
**Status:** human_needed
**Scope of this record:** committed HEAD 69d2a54, verified in a clean detached worktree (`/tmp/swc-verify-49`). The owner's uncommitted working-tree edits (app/globals.css, app/news/news.css, lib/motion/reveal.ts, lib/motion/spine.ts) are excluded because the worktree is a clean checkout of the commit.

## Method and limits

- Read at HEAD: the phase CONTEXT and PLAN, the SUMMARY, the REVIEW, the splitter, the page, the CSS, Spine, the card, the index page, the layout spec and the geometry test.
- Ran at HEAD: `npx vitest run lib/case-study-reading.test.ts lib/rigs/casestudy-stage-geometry.test.ts`. Result: 2 files passed, 60 tests passed, exit 0.
- Counted at HEAD from `getProductCaseStudies()` and `planReading()`: 8 published studies, 59 sections, 78 cards. Per study (cards / breathers / cadence): autonogrammer 4/3/1, faceless-desk 7/6/1, hypergrok-trading-desk 9/8/1, ompos 17/5/3, programming-desk 7/6/1, pumpgrok 8/7/1, purple-team 19/4/4, recruitment-desk 7/6/1 (breathers never follow the last card; each count matches `floor((cards-1)/cadence)`).
- Not run, by the rules of this pass: Playwright (`e2e/case-study-layout.spec.ts`), tsc, lint, the full suite and the build. Those clauses are carried as human_verification items above.
- The digest below was computed with `gsd-tools query verification.fingerprint` inside the worktree.

## Goal achievement

| # | Criterion (ROADMAP, abridged) | Status | Evidence at HEAD 69d2a54 |
|---|---|---|---|
| 1 | Sections split at block boundaries into shorter cards; lists, tables, code and quotes never split; breather between cards (CSL-01) | VERIFIED (code + vitest); owner decision on two readings | `lib/case-study-reading.ts:276-323` `splitBlocks` (depth-tracked, flushes only at depth 0); `:333-342` `analyse` (headings, colon paragraphs, zero-weight blocks sticky); `:370-417` `chunks` (fit rule, runt merge); `:433-474` `planReading` (ids, breathers). Vitest `lib/case-study-reading.test.ts` real-corpus invariants: balanced chunks, whole blocks, no runt in multi-card sections, no card ending on heading or colon, determinism, unique ids, cadence count (all passed). Owner decision items 1 and 2 below. |
| 2 | Blog measure, padding and gaps; page longer at same viewport; density in one place (CSL-02) | PARTIAL: rhythm and single-place density verified; length is a measured clause, pending | Measure: `app/case-studies/case-studies.css:40-44` caps `.chapter--wide` non-hero cards at `min(560px, 50vw - gutter - 24px)` from 900px; blog cap `app/globals.css:1140-1141` `.chapter--wide .chapter__inner { max-width: 560px }`. Density: `READING_DEFAULTS` `lib/case-study-reading.ts:29-33` (120/210/40) and `breatherCadence` `:45-48`. Length (ompos 26.8 to 30.7 viewports, etc.) is the orchestrator's measurement in SUMMARY; not reproduced here, no test asserts it. |
| 3 | Object unobstructed in breathers at 1440x900 and 390x844; reserved heights so CLS <= 0.1; cards never cover the object on desktop (CSL-03) | PARTIAL: heights and model clearance verified; DOM run and CLS pending | Heights in viewport units: `case-studies.css:13` and `:48` (`max(70svh, 100svh - 2*(header+48px)+16px)`, +84px at <=899px), `:22-30` card min-height and breather height, `@supports (height: 1svh)` at `:16-20`. Model clearance: `lib/rigs/casestudy-stage-geometry.test.ts:201` "keeps the machine and every study's cubes clear of the chapter text column in every non-hero scene" (desktop sizes) and `:249` "fills the stage band on a phone and never leaves it" (passed). DOM clearance: `e2e/case-study-layout.spec.ts:85-103` (not re-run at HEAD). CLS 0.082 to 0.001: orchestrator measurement, not reproduced. |
| 4 | TOC anchors land on sections; one h1; heading order; FAQ, sources, related, PDF link work; ids unique; every card reveals its text (CSL-04) | VERIFIED statically and by vitest for ids/anchors; DOM assertions pending | Ids: lead card keeps section id (vitest `plans unique ids...` asserts `cards.filter(lead).map(id) == section ids`, passed); `uniqueId` in `lib/product-case-studies.ts:37-43`; duplicates rejected `lib/case-study-reading.ts:437`. Anchors: TOC `app/case-studies/[slug]/page.tsx:74-86` links `#section.id`, chapters carry `id={item.id}` at `:101`. One h1: `components/Spine.tsx:46` (IntroChapter), other headings h2. Fixed scenes order: `page.tsx:133-215`. Sources links with https `url` only: `page.tsx:158-163`, zod rule `lib/product-case-studies.ts:14`. PDF link: `page.tsx:202`. Runtime assertions (`e2e/case-study-layout.spec.ts:64-155`) not re-run at HEAD. |
| 5 | Vitest over splitter and planner on every published study; Playwright at 5 widths; tsc, lint, vitest, keyless build pass (CSL-05) | PARTIAL: vitest verified; Playwright, tsc, lint, build pending | Vitest at HEAD: 60 passed (see Method). Playwright spec exists with 5 viewports (`e2e/case-study-layout.spec.ts:7-13`) and 18 tests (15 per-viewport + 2 reduced-motion + 1 order), not run here. tsc, lint and keyless build not run here. |

**Score:** 1 of 5 truths fully verified at HEAD (truth 1); truths 2 to 5 are code-verified with a runtime or measured clause pending. No truth fails.

## Owner-decision notes (CSL-01)

1. **"No card is a runt" versus whole short sections.** The runt merge (`lib/case-study-reading.ts:405-415`) applies only to split tail and leading chunks. A section up to `1.4 x targetWords` (168 words, `SINGLE_CARD_FACTOR` `:51`) stays one card by design (D-02). Short whole sections, for example ompos "What is the next step?", therefore stay one card and may fall below `minTailWords` (40); the vitest runt rule exempts them by construction. The literal wording reads as every card. Owner: keep the D-02 reading, or ask for a merge that would break per-section anchors (`page.tsx:101`).
2. **"A breather window between cards" versus one breather per 1 to 4 cards.** `breatherCadence` (`:45-48`) is 1 up to 9 cards, then widens. ompos (17 cards, cadence 3) and purple-team (19 cards, cadence 4) have adjacent cards with no breather between them. The owner's request says "here and there between paragraphs", which supports the adaptive reading. Owner: keep it, or require a breather after every card (the SUMMARY records 42 viewports for that reading against about 31).

Both items are recorded as owner decisions, not as gaps.

## Required artifacts (HEAD)

| Artifact | Status | Details |
|---|---|---|
| `lib/case-study-reading.ts` | VERIFIED | exports `READING_DEFAULTS` `:29`, `breatherCadence` `:45`, `splitBlocks` `:276`, `chunkSection` `:424`, `planReading` `:433` |
| `components/Spine.tsx` | VERIFIED | `Breather` `:86-88` (empty, `aria-hidden`, `data-scene`); `story` prop `:14`, `:18` |
| `app/case-studies/case-studies.css` | VERIFIED | 61 lines; all rules under `.spine:has(.stage[data-rig="casestudy"])` or its media queries |
| `app/case-studies/[slug]/page.tsx` | VERIFIED | flow `:52-114`; breathers after problem `:68`, after contents `:90`, closing `:114`; `story` `:117`; fixed scenes `:133-215` |
| `components/CaseStudyCard.tsx` | VERIFIED | `compact` variant `:6-7`, `:12`, `:17`; class `product-card--compact` styled at `globals.css:1690` |
| `app/case-studies/page.tsx` | VERIFIED | title and H1 "Product case studies"; description 154 characters (counted) |
| `lib/rigs/states/casestudy.ts` | VERIFIED | no `problem` or `toc` states (D-05) |
| `lib/case-study-stage.ts` | VERIFIED | `CASESTUDY_MAX_BEATS` 48, `beatScene` clamp, scene keys match the page |
| `lib/case-study-reading.test.ts`, `lib/rigs/casestudy-stage-geometry.test.ts` | VERIFIED | vitest 60 passed at HEAD |
| `e2e/case-study-layout.spec.ts` | PRESENT, NOT RUN AT HEAD | 155 lines; assertions read; execution pending (human_verification 1) |

## Key links

| From | To | Via | Status |
|---|---|---|---|
| `page.tsx` | `planReading` to `beatScene` to `Chapter` / `Breather` | `beat()` / `breather()` `page.tsx:53-55` | WIRED |
| `case-studies.css` | `globals.css` | `var(--header-h)` (`globals.css:22`, `:2431` at small widths) | WIRED |
| `Breather` / `Chapter` | motion spine | `data-scene` `Spine.tsx:75`, `:87` | WIRED |

## Data flow

`getProductCaseStudy(slug)` (`lib/product-case-studies.ts`, single-file read via `collectionFile`, changed in efec1ea) feeds `renderedSections` and `planReading`. Flow verified statically and by the 8-study count above. Not verified: a rendered DOM at HEAD.

## Drift since the previous record (not gaps)

- `lib/product-case-studies.ts`: `readCaseStudy` single-file read (efec1ea, 4602262). Path check `collectionFile` rejects `_`-prefixed slugs, `..` and separators. Vitest passed.
- `app/globals.css`: 27 lines added in 4602262 (reduced-motion dark surface for `.chapter--dark` and `.chapter--step` on desktop; touch padding for `p.body-copy > a.text-link`, `.prose li > a`, `.news-figure__caption a`). These reach case study pages and are cross-phase (phase 52 mobile targets). Not covered by this phase's runtime checks at HEAD.
- Latent: the FAQ chapter keeps `id="faq"` (`page.tsx:136`); a section titled "FAQ" would collide. No corpus section does (checked all headings of the 8 published studies).

## Behavioural coverage

- Behavioural test present and run at HEAD: truth 1 (vitest), truth 5 vitest part, the heights/clearance model (geometry vitest).
- Behavioural test present, not run at HEAD: DOM clearance, anchors, one-h1, reveal, 5-width overflow (`e2e/case-study-layout.spec.ts`).
- No behavioural test: the document-length clause of truth 2 and the CLS clause of truth 3. Counted as `behavior_unverified: 2`.

## Requirements coverage

| Requirement | Status | Evidence |
|---|---|---|
| CSL-01 | VERIFIED (code, vitest); owner decision on two readings | Criterion 1, owner notes |
| CSL-02 | PARTIAL: rhythm and density verified; length measured, pending | Criterion 2 |
| CSL-03 | PARTIAL: heights and model clearance verified; DOM and CLS pending | Criterion 3 |
| CSL-04 | VERIFIED statically and by vitest for ids; DOM assertions pending | Criterion 4 |
| CSL-05 | PARTIAL: vitest verified; Playwright, tsc, lint, build pending | Criterion 5 |

## Anti-patterns

| File | Line | Pattern | Severity |
|---|---|---|---|
| all phase implementation files | — | TODO/FIXME/HACK/console.log markers | none found at HEAD (`lib/product-case-studies.ts:41` `BANNED` is a validator constant) |
| `app/case-studies/[slug]/page.tsx` | 136 | fixed `id="faq"` next to section-derived ids | Info, latent |
| `lib/rigs/casestudy-stage-geometry.test.ts` | 25 | phone header modelled at 60px, CSS 64px | Info, model slack |

## Carry-forward notes (not gaps)

- The SUMMARY's responsive audit (312 runs, card-escape 394 to 0), the `mobile-fit` spec counts and the full-gate totals are not in this phase's covered list and were not re-derived here.
- The security review finding IN-02 (section HTML through `dangerouslySetInnerHTML`) is accepted under T-49-01 (`aimee-49-REVIEW.md`); no SECURITY.md exists for this phase.
- The SUMMARY names branch `feat/case-study-3d-redesign`; this worktree is `feat/mob-closeout-2` (`git log` shows 914669a is an ancestor of HEAD).

## What the owner or orchestrator must do to reach `passed`

1. At HEAD 69d2a54, run `npm run test:e2e -- e2e/case-study-layout.spec.ts`, `npx tsc --noEmit`, `npm run lint` and keyless `npm run build`. Expect them green. Only then can criteria 3, 4 and 5 be marked passed.
2. Take the visual check on `/case-studies/ompos` at 1440x900 and 390x844.
3. Take a Lighthouse lab run for CLS, or accept the recorded SUMMARY values with that provenance stated.
4. Decide the two CSL-01 readings in the owner-decision notes.

**Files written:** this file only. Not written: STATE.md, ROADMAP.md, REQUIREMENTS.md, product code, tests, config, lockfiles, anything in `/root/src/repos/spectrumwebco-marketing`.

---

_Verified: 2026-11-04T21:27:29Z_
_Verifier: the agent (gsd-verifier, phase 49 pass)_
