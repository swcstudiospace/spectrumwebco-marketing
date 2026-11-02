---
phase: aimee-49-case-study-reading-layout
verified: 2026-10-31T11:50:57Z
status: passed
score: 5/5 truths verified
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
covered_digest: "v3:sha256:d73b24351c4a0928b6438ea2a5ae2f16dc519c5f4764392361e9030690168da4"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 3/5
  previous_covered_digest: "v3:sha256:d73b24351c4a0928b6438ea2a5ae2f16dc519c5f4764392361e9030690168da4"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 49: Case Study Reading Layout Verification Report

**Phase Goal:** Case study pages are spaced out like the blog, so the 3D object is visible between paragraphs on desktop and on a phone (CSL-01..05).
**Verified:** 2026-10-31T11:50:57Z
**Status:** passed
**Re-verification:** Yes. Previous report: `human_needed`, 3/5. Phase implementation files are unchanged since code commit 914669a (`git diff --stat 914669a dea6f92` over the phase files is empty; `git status` shows no working-tree change to them, and the layout spec is not modified). The covered_digest is identical to the previous report's.

**Evidence sources.** (1) Static source read in this run, file:line. (2) The preflight log `local://ut-mvvqwxsa-84f89805-post-review-preflight.log` (line numbers below). (3) The full e2e run summary `local://ut-mvvqwxsa-84f89805-e2e-full-run-summary.json`, run once on HEAD dea6f92 with `--workers=1 --retries=0`: 379 passed, 5 failed, 384 total. Its `failed_tests` list has five entries, all in `e2e/auth-oauth.spec.ts`, `e2e/auth-phone.spec.ts` and `e2e/auth-sweep.spec.ts`; none is in this phase. Its `specs_not_in_failure_list` field names `e2e/case-study-layout.spec.ts` and states that all specs outside the failure list passed. The spec therefore passed in that run. Per-test pass lines are not stored (the middle of the log was elided), so the pass rests on the summary's complete failure list. (4) `aimee-49-01-SUMMARY.md` "Verification", cited only where marked orchestrator-observed; not reproduced here. No vitest, Playwright, build, tsc, eslint or preflight was run by this verifier.

**Effect of the e2e pass on the previous report.** The e2e pass settles the runtime claims in criterion 3 (cards never cover the object at 1440x900 and 390x844) and the DOM claims in criteria 1 and 4. It does not measure page length (criterion 2) or cumulative layout shift (criterion 3). No test in the repository asserts either, so those two clauses rest on the orchestrator's measurements, classified below.

## Goal Achievement

### Observable Truths (ROADMAP Phase 49 success criteria)

| # | Criterion (ROADMAP wording, abridged) | Status | Evidence |
|---|---------------------------------------|--------|----------|
| 1 | Each section split at block boundaries into shorter cards, never splitting a list, table, code block or quote; breather between cards | ✓ VERIFIED (owner-decision notes below) | Splitter: `lib/case-study-reading.ts:276-323` `splitBlocks` tracks open-tag depth and flushes only at depth 0, so `ul/ol/table/pre/blockquote` stay whole. `:333-342` `analyse` marks headings, colon-ending paragraphs and zero-weight blocks `sticky`. Chunking and runt merge `:385-417`. Planner `:433-474` emits a breather every `breatherCadence` cards. Page renders them at `app/case-studies/[slug]/page.tsx:93-114` (breather after the problem `:68`, after the contents `:90`, closing `:114`). Vitest: `lib/case-study-reading.test.ts` 48 tests pass (log 1187). E2e: "gives every chapter and breather its own beat, in reading order" passed in the e2e run (spec not in failure list). |
| 2 | Page rhythm matches the blog's measure, card padding and gaps; page longer than before at the same viewport; density configured in one place | ✓ VERIFIED (rhythm, static) / ✓ PASSED on measured outcome (length, see provenance note) | Measure: `app/case-studies/case-studies.css:40-44` caps wide cards at `min(560px, 50vw − gutter − 24px)`, equal to the blog's 560px chapter cap from about 1270px wide (blog rule `app/globals.css:1140-1142`, per the previous read); narrower below that, by D-03 (keeps text off the object, see criterion 3). Padding and gaps: `case-studies.css` sets no padding on cards and no gap override; the card padding is the shared `.chapter` rule. Density in one place: `READING_DEFAULTS` `lib/case-study-reading.ts:29-33` and `breatherCadence` `:40-48`. Length: SUMMARY `aimee-49-01-SUMMARY.md` Verification, orchestrator-observed: ompos 26.8 to 30.7 viewports at 1440x900, 29.2 to 32.3 at 390x844; all five before/after studies longer. Not in any test, not reproduced here. |
| 3 | In every breather the 3D object is unobstructed at 1440x900 and 390x844; breather heights reserved so layout shift ≤ 0.1; cards never cover the object on desktop | ✓ VERIFIED (unobstructed, reserved heights) / ✓ PASSED on measured outcome (CLS number, see provenance note) | Unobstructed, runtime: e2e "keeps every card off the stage while a breather is centred" (`e2e/case-study-layout.spec.ts:85-103`) asserts, for every breather, that no `.chapter__inner` box overlaps the `.stage__engine` canvas box. It runs at 1440x900 and 390x844 (also 1280x800, 768x1024, 360x740) and passed in the e2e run. Geometry, vitest over the stage model: `lib/rigs/casestudy-stage-geometry.test.ts` "keeps the machine and every study's cubes clear of the chapter text column" at 1920, 1440, 1366 and 1280 widths (log 196-202); "fills the stage band on a phone and never leaves it" (log 206). Reserved heights, static: `case-studies.css:26-30` sets breather `height: var(--case-breather)` in viewport units with `min-height: 0` and `padding: 0`; `:13` and `:48` define the height from `100vh/svh − 2·(header + 48|84px)`. The breather is an empty `aria-hidden` element (`components/Spine.tsx:86-88`, per the previous read). A window whose height is fixed by viewport units does not move content when it paints, so breathers add no content-driven shift. |
| 4 | TOC anchors land on sections; one h1; heading order; FAQ, sources, related and PDF link work; ids unique; every card reveals its text | ✓ VERIFIED | E2e (all passed in the e2e run): "has one h1, breathers between the cards and no horizontal overflow" at five widths (`spec:64-83`, asserts `h1` count 1); "a contents link lands its section heading in view" at five widths (`spec:105-122`); "gives every chapter and breather its own beat" asserts the fixed scenes `faq, sources, related, download, back` are in the DOM in order (`spec:126-134`); "every card's text is visible without scrolling to it" under reduced motion at 1440x900 and 390x844 (`spec:136-155`). Static: one h1 from `components/Spine.tsx:46` (`IntroChapter`), other headings h2 (`page.tsx:106-108`, `:140`, `:152`, `:174`, `:190`), TOC label is `<p class="eyebrow">` (`page.tsx:75`). Unique ids: `lib/product-case-studies.ts:96-102` `uniqueId` (`-2`, `-3` suffixes) and `lib/case-study-reading.ts:446-451` (`-part-N`, bumped on clash). PDF: `lib/case-study-pdf.test.ts` 5 tests pass (log 238-241). |
| 5 | Vitest covers splitter and planner over every published study; Playwright gate covers layout at 5 widths; tsc, lint, vitest and keyless build pass | ✓ VERIFIED | Vitest: `lib/case-study-reading.test.ts` 48 pass (log 1187); full run `Test Files 196 passed (196)`, `Tests 4032 passed (4032)` (log 1455-1456), `ok test` (1460). Playwright: `e2e/case-study-layout.spec.ts` has five viewports (`:7-13`), 18 tests, not in the e2e failure list. tsc: `SWC_FRONTEND_TSC_PASS` (log 4), `ok typecheck:convex` (log 31). Lint: `ok lint` (log 26); 2 warnings, 0 errors, both in files outside this phase (log 18-24). Keyless build: `CONVEX_DEPLOY_KEY not set: building Next.js only` (log 1466), 280/280 static pages (log 1484), `ok build` (log 1656). |

**Score:** 5/5 truths verified. Criteria 2 and 3 each carry one measured-outcome clause (see provenance note); those clauses are passed on the evidence cited, not on a repository test.

### Breather clearance (criterion 3), derivation

Breather windows are checked separately on desktop and on phone.

**Desktop.** The object sits right of centre. The e2e test above checks the actual DOM boxes of every card against the canvas at 1440x900 and 1280x800 and passed. The vitest model checks the same claim against a fixed 560px text column, which is at least as wide as the CSS cap at every width, so it is conservative.

**Phone (390x844 and 360x740).** `case-studies.css:46-49` sets `--case-breather = max(70·vh, 100·vh − 2·(64+84) + 16)`. Cards sit at the bottom of their chapter (`globals.css:2476-2480`, per the previous read), and the stage canvas covers the top of the viewport (`inset: var(--header-h) 0 34% 0`). The e2e test at 390x844 passed, and the geometry test "fills the stage band on a phone" passed (log 206).

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/case-study-reading.ts` | splitter, planner, cadence, defaults | ✓ VERIFIED | 474 lines; `splitBlocks` `:276`, `planReading` `:433`, `breatherCadence` `:45`, `READING_DEFAULTS` `:29` |
| `components/Spine.tsx` | `Breather`, `story` on `SpinePage` | ✓ VERIFIED | `:21-24`, `:86-88`; page passes `story` at `page.tsx:117` |
| `app/case-studies/case-studies.css` | scoped reading rhythm, viewport-unit heights | ✓ VERIFIED | 61 lines read in full; every rule scoped under `.spine:has(.stage[data-rig="casestudy"])`; breather height `:26-30` |
| `app/case-studies/[slug]/page.tsx` | flow of beats, breathers, fixed scenes | ✓ VERIFIED | `:52-114` flow, `:116-217` render |
| `lib/product-case-studies.ts` | unique section ids | ✓ VERIFIED | `uniqueId` `:96-102`, `bodySections` `:104-113` |
| `lib/case-study-reading.test.ts`, `e2e/case-study-layout.spec.ts` | splitter/planner tests; 5-width layout gate | ✓ VERIFIED | Vitest 48 pass (log 1187); Playwright 18 tests passed in the e2e run |

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `page.tsx` | `planReading` → `beatScene` → `Chapter` / `Breather` | `beat()` / `breather()` | ✓ WIRED | `page.tsx:53-55`, `:93-114`; `beatScene` from `lib/case-study-stage.ts` |
| `case-studies.css` | `globals.css` | `var(--header-h)` | ✓ WIRED | `globals.css:22` consumed at `case-studies.css:11,13,48` |
| `Breather`/`Chapter` | motion spine | `data-scene` | ✓ WIRED | `components/Spine.tsx:75,87` |

## Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `page.tsx` flow | `sections` → `plan` | `getProductCaseStudy(slug).sections` via markdown pipeline | ✓ | ✓ FLOWING (static read; the e2e run renders the ompos study) |

## Behavioral Spot-Checks

No commands were run by this verifier. Behavioral evidence is the e2e summary (`case-study-layout.spec.ts` not in the failure list) and the preflight log (vitest lines 195-206, 1187, 1455-1456; build 1656).

## Probe Execution

No probes declared or conventional for this phase. Skipped; not a migration or tooling phase.

## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CSL-01 | aimee-49-01 | Block-boundary split; lists/tables/code/quotes whole; headings and colon paragraphs stick; no runts; breather between cards | ✓ SATISFIED (owner-decision notes) | Criterion 1 above |
| CSL-02 | aimee-49-01 | Blog measure, padding, gaps; longer page; density in one place | ✓ SATISFIED (length on measured outcome) | Criterion 2 above |
| CSL-03 | aimee-49-01 | Object unobstructed in breathers at 1440x900 and 390x844; reserved heights, CLS ≤ 0.1; no desktop card covering | ✓ SATISFIED (CLS on measured outcome) | Criterion 3 above |
| CSL-04 | aimee-49-01 | Anchors, single h1, heading order, FAQ/sources/related/PDF, unique ids, reveal | ✓ SATISFIED | Criterion 4 above |
| CSL-05 | aimee-49-01 | Vitest over published studies; Playwright at 5 widths; tsc, lint, vitest, keyless build | ✓ SATISFIED | Criterion 5 above |

All five IDs are declared by aimee-49-01 and marked Phase 49 in `.planning/REQUIREMENTS.md:105-109` and the traceability table `:408-412`. No orphaned IDs.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| all phase implementation files | — | `TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER`, `console.log` | — | Zero matches (previous read). `lib/product-case-studies.ts:41` `BANNED` is a validator constant, not a debt marker. |
| `app/case-studies/[slug]/page.tsx` | 136 | fixed `id="faq"` alongside section-derived ids | ℹ️ Info | Collides only if a section slugifies to `faq`. Corpus has no such heading. Latent. |
| `lib/rigs/casestudy-stage-geometry.test.ts` | 25 | phone header modelled at 60px, CSS is 64px | ℹ️ Info | 4px model slack; the e2e test uses the real DOM and does not depend on it. |

## Owner-Decision Notes (Phase 49, CSL-01)

These are readings the ROADMAP and REQUIREMENTS wording leaves open. The code implements one reading each, both are tested, and neither is counted as a failure. The owner decides whether to keep them.

1. **Phase 49, CSL-01, "no card is a runt" versus whole short sections.** The runt merge (`lib/case-study-reading.ts:405-415`) applies only to the split tail and leading chunks of a section that is split. A section no longer than `1.4 × targetWords` (168 words, `SINGLE_CARD_FACTOR` `:51`) stays one card by design (D-02, `aimee-49-CONTEXT.md:32`), so a short section can be a card of about 17 words. Examples in the live corpus: ompos "What is the next step?" and "Source notes", and the "Source notes" of faceless-desk and pumpgrok. Merging them would break per-section anchors (`page.tsx:101`). Owner: keep the D-02 reading, or ask for a change.
2. **Phase 49, CSL-01, "a breather window between cards" versus one breather per 1 to 4 cards.** `breatherCadence` (`lib/case-study-reading.ts:40-48`) puts a breather after every card up to nine cards, then widens the gap to at most four cards. Studies over nine cards therefore have some adjacent cards with no breather between them. The literal "between cards" wording reads as every pair. The SUMMARY records the cost of the every-pair reading: the 19-card study measured 42 viewports against about 31 with the cadence. CSL-02's "density configurable in one place" supports the adaptive reading. Owner: keep the adaptive cadence, or require a breather after every card.

## Measured-Outcome Clauses (provenance)

Two clauses are measurements of the rendered page, not properties of the code: CSL-02 "the page is longer than before at the same viewport" and CSL-03 "layout shift stays at or under 0.1". For each, the code-level part is verified (the new height-bearing breathers and the viewport-unit heights, criterion 3 above), and the number is cited from the orchestrator's measurement in `aimee-49-01-SUMMARY.md` (lab Lighthouse CLS 0.082 before and 0.001 after; document height as listed under criterion 2). Neither number is reproduced here and no repository test asserts either. They are passed on that evidence, and the status `passed` depends on treating them as measured outcomes. If the reviewing orchestrator classifies them as code-level clauses that need a gate, the status is `human_needed` until a runtime measurement is recorded. A gate would be a page-height assertion against the 1338ff1 baseline and a `layout-shift` observer in the Playwright spec.

## Carry-forward notes (not gaps)

- `lib/product-case-studies.ts` `uniqueId` (`:96-102`) is a phase-50 file touched by the hardening wave; phase 50's verifier should cover it.
- Owner-live checks belong to phases 39, 40 and 41; none are required by Phase 49.
- The working tree has uncommitted edits to `e2e/auth-oauth.spec.ts` and `e2e/support/fake-supabase.mjs` (fixes for the auth failures in the e2e run, dispatched after it). They are outside this phase and do not touch `e2e/case-study-layout.spec.ts`.
- No SECURITY.md exists for this phase directory; the security gate was not run. The only security-relevant review finding is IN-02 (raw HTML reaches `dangerouslySetInnerHTML`), accepted under threat T-49-01 in `aimee-49-REVIEW.md:48-52`.

**Files written:** this file only. Not written: STATE.md, ROADMAP.md, REQUIREMENTS.md, product code, tests, config, lockfiles.

---

_Verified: 2026-10-31T11:50:57Z_
_Verifier: the agent (gsd-verifier)_
