---
phase: aimee-49-case-study-reading-layout
verified: 2026-11-10T18:56:32Z
status: human_needed
score: 1/5 truths fully verified at HEAD; 4/5 code-verified with a runtime, measured or human clause still pending
verified_commit: a0104f69023c494b88b23cdc3d4349f1faa12509
verified_branch: feat/mob-closeout-2
covered_files:
  - .planning/phases/aimee-49-case-study-reading-layout/aimee-49-01-PLAN.md
  - .planning/phases/aimee-49-case-study-reading-layout/aimee-49-01-SUMMARY.md
  - .planning/phases/aimee-49-case-study-reading-layout/aimee-49-CONTEXT.md
  - .planning/phases/aimee-49-case-study-reading-layout/aimee-49-REVIEW.md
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
covered_digest: "v3:sha256:4b05d60a841041b7d253749b0ffa01de244068d7746d34a343c74e4171be7789"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 1/5 truths fully verified at HEAD; 4/5 code-verified with a runtime or measured clause pending
  previous_covered_digest: "v3:sha256:d9c7d59e7d721132dd4234c8fbdcb1083aeb630a5b34463a7b903dd884f48097"
  previous_verified_commit: 69d2a54
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: >-
    Re-derived at HEAD a0104f6 (merge of upstream 2de9701 onto 1d4517d). Since 69d2a54 the phase files changed in
    3aadfe1 (app/case-studies/case-studies.css: --case-card 80vh to 125vh; lib/rigs/casestudy.ts idle values),
    0a23f5d (lib/case-study-reading.ts non-null narrowing, no behaviour change) and efec1ea (lib/product-case-studies.ts
    reads one entry per slug). The last Playwright run of e2e/case-study-layout.spec.ts recorded in this phase is at
    e18d0aa, which is an ancestor of HEAD but predates 3aadfe1, so it does not evidence the current stylesheet. No code
    criterion failed in this re-derivation; the status is held back by the runtime, visual and CLS clauses.
human_verification:
  - test: "Visual check of /case-studies/ompos at 1440x900 and 390x844, and of /case-studies/purple-team at 1440x900: in each breather the 3D object is seen between paragraphs, and no card text sits over it"
    expected: "Object clear of card text in each breather; text readable; breathers follow the blog's rhythm"
    why_human: "Visual judgement on device-like viewports. The owner's request is visual; no automated check substitutes for it. Left open per acceptance."
  - test: "Lighthouse lab run on a case study at HEAD a0104f6: cumulative layout shift at or under 0.1, and document height longer than the pre-phase baseline at 1440x900"
    expected: "CLS <= 0.1; ompos about 30.7 viewports and purple-team about 31.1 at 1440x900 as recorded in the SUMMARY"
    why_human: "CLS and measured lab numbers from a noisy machine. The SUMMARY values (CLS 0.082 before, 0.001 after; document heights) were recorded before 3aadfe1 and are not reproduced here. Left open per acceptance."
  - test: "Owner decision on two literal readings of CSL-01 (ROADMAP success criterion 1 and REQUIREMENTS CSL-01)"
    expected: "Owner accepts or overrides: (a) adaptive breather cadence, so ompos (17 cards, cadence 3) and purple-team (19 cards, cadence 4) have adjacent cards with no breather between them; (b) short whole sections such as ompos 'What is the next step?' stay one card, so a few cards fall under minTailWords"
    why_human: "'A breather window between cards' and 'no card is a runt' are open to two readings. The code implements the documented D-02 reading. The owner decides."
---

> Orchestrator note (2026-11-04). The full Playwright run at e18d0aa passed `e2e/case-study-layout.spec.ts` (18 tests, five widths), which this record had not run. The Lighthouse CLS run, the visual checks at 1440x900 and 390x844, and the owner's reading of CSL-01 remain open.

# Phase 49: Case Study Reading Layout Verification Report

**Phase goal:** Case study pages are spaced out like the blog, so the 3D object is visible between paragraphs on desktop and on a phone (CSL-01..05).
**Verified:** 2026-11-10T18:56:32Z
**Status:** human_needed
**Scope of this record:** committed HEAD a0104f6 on branch `feat/mob-closeout-2`. The working tree was clean when checked (`git status --short` empty). Verified by reading code at HEAD; no build, test or Playwright run was performed by this verifier.

## Evidence base

**Whole-tree evidence at HEAD a0104f6 (recorded by the orchestrator, not re-run here):**

- `env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs` passed: lint, Convex typecheck, Vitest 4469 of 4469, keyless `next build` (298 pages; two pre-existing `lib/blog.ts:149` tracing warnings). Vitest's `include` is `lib/**/*.test.ts` and `app/**/*.test.ts` (`vitest.config.*`), so `lib/case-study-reading.test.ts`, `lib/rigs/casestudy-stage-geometry.test.ts` and the RSS route test are in that count.
- Full Playwright run before the merge: 397 of 397. It is pre-merge and does not name `e2e/case-study-layout.spec.ts`, so it is not counted as evidence at HEAD.
- Last recorded run of `e2e/case-study-layout.spec.ts` (18 tests, five widths): commit e18d0aa. It predates 3aadfe1, which changed the card height the layout spec measures against. Not counted at HEAD.

**Not evidenced at HEAD:** the layout Playwright spec; an explicit `npx tsc --noEmit` (the keyless build type-checks as part of `next build` [INFERENCE]); Lighthouse CLS; document-height measurements; any visual check.

## Goal achievement

### Observable Truths (ROADMAP success criteria 1 to 5)

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1   | Each section is split at block boundaries into shorter cards without splitting a list, table, code block or quote, with a breather between cards (CSL-01) | ✓ VERIFIED | `splitBlocks`, `chunkSection`, `planReading` in `lib/case-study-reading.ts` (`planReading` at the end of the file; `breatherCadence` and `READING_DEFAULTS` at lines 33 to 52). Page consumes the plan: `app/case-studies/[slug]/page.tsx` loops `planReading(sections)` and emits `breather()` between cards. Vitest at HEAD (`lib/case-study-reading.test.ts`, "real content" suite over every published study): rebuilds each section, only cuts between whole blocks, no runt except a whole short section, never ends a card on a heading or introducing colon. Included in the 4469 passing tests. Owner-decision note 1 below applies to the wording of "no runt". |
| 2   | The page uses the blog's measure, card padding and gaps, is longer than before at the same viewport, and density is configured in one place (CSL-02) | PARTIAL: code verified; length not re-measured at HEAD | Density single source: `READING_DEFAULTS` (120/210/40) and `breatherCadence`; vitest "yields more cards than sections at the default size" passes at HEAD. Stylesheet is scoped `.spine:has(.stage[data-rig="casestudy"])` in `app/case-studies/case-studies.css`. The before/after document heights (ompos 26.8 to 30.7 viewports, purple-team 26.8 to 31.1 at 1440x900) are orchestrator measurements from before 3aadfe1 and are not reproduced. "Blog measure" equivalence was not measured. Human item 2. |
| 3   | In every breather the object is unobstructed at 1440x900 and 390x844; breather heights are reserved so layout shift stays at or under 0.1; cards never cover the object on desktop (CSL-03) | PARTIAL: heights and desktop text-column width verified statically; clearance, CLS and visual pending | Heights are viewport units, not content-driven: `.chapter--breather { height: var(--case-breather); min-height: 0 }` and `--case-breather: max(70vh, 100vh - 2*(header+48px) + 16px)` in `app/case-studies/case-studies.css`, with `--header-h` defined in `app/globals.css:22`. Desktop text column capped at `min(560px, 50vw - gutter - 24px)` from 900px up. DOM clearance assertion exists at `e2e/case-study-layout.spec.ts:88-106` but was not run at HEAD. CLS not measured. Visual check outstanding. Human items 1 and 2. |
| 4   | Contents anchors land on their section, one h1, unbroken heading order, FAQ, sources, related studies and PDF link work, ids unique, every card reveals its text (CSL-04) | ✓ VERIFIED statically and by vitest for ids; DOM assertions pending | TOC links `href={`#${section.id}`}` (`page.tsx:81`); card chapters carry `id={item.id}` (`page.tsx:101`); lead card keeps the section id (vitest "plans unique ids whose lead card keeps the section id"). Section ids made unique at load by `uniqueId` (`lib/product-case-studies.ts:97-103`); the planner rejects duplicates (`lib/case-study-reading.ts`, planReading). One h1: `IntroChapter` in `components/Spine.tsx`, other headings are h2. FAQ chapter `id="faq"` (`page.tsx:136`), sources list, related chapter and PDF link all present (`page.tsx` tail). Latent: the fixed `faq` id could collide with a section titled "FAQ"; no published study has such a heading (checked at HEAD). DOM anchor, h1 and reveal assertions are in `e2e/case-study-layout.spec.ts` (lines 67-127, 143) and were not run at HEAD. |
| 5   | Vitest covers splitter and planner over every published study; Playwright covers layout at 5 widths; tsc, lint, vitest and keyless build pass (CSL-05) | PARTIAL: vitest, lint and build evidenced at HEAD; Playwright layout gate and explicit tsc not evidenced at HEAD | Vitest: evidenced at HEAD (preflight 4469/4469). Lint and keyless build: evidenced at HEAD (preflight). Playwright spec exists with five viewports (`e2e/case-study-layout.spec.ts:7-13`) and its tests, but was not run at HEAD. Explicit `tsc --noEmit` not named in the preflight evidence. |

**Score:** 1 of 5 truths fully verified at HEAD (truth 1). Truths 2 to 5 are code-verified with a runtime, measured or human clause pending. No truth fails.

## Key links

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/case-study-reading.ts` | Exports READING_DEFAULTS, breatherCadence, splitBlocks, chunkSection, planReading | ✓ VERIFIED | All five exports present; wired from `app/case-studies/[slug]/page.tsx`. |
| `components/Spine.tsx` | Breather chapter; SpinePage `story` flag | ✓ VERIFIED | `Breather` (empty, `aria-hidden`, `data-scene`, no card) at end of file; `story` wraps chapters in one `<article>`. |
| `app/case-studies/case-studies.css` | Reading rhythm scoped to the casestudy stage | ✓ VERIFIED | Scoped under `.spine:has(.stage[data-rig="casestudy"])`; viewport-unit heights; reads `--header-h`. |
| `lib/case-study-reading.test.ts` | Splitter and planner invariants | ✓ VERIFIED | Present; in the Vitest run at HEAD. |
| `e2e/case-study-layout.spec.ts` | Layout invariants at five widths | PENDING RUN | Present; not run at HEAD. |
| `lib/product-case-studies.ts` | Unique section ids (WR-01 fix) | ✓ VERIFIED | `uniqueId` at lines 97-103; regression test in `lib/product-case-studies.test.ts` in the Vitest run. |
| `app/case-studies/page.tsx` | Index copy and breathers between card groups | ✓ VERIFIED | Groups studies with `breatherGroups` from `lib/listing-breathers`; imports `./catalogue.css`. Not a case study page, so not part of truths 1 to 5. |

## Data flow

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `page.tsx` | `planReading` (lib/case-study-reading.ts) | `planReading(sections)` then `beat()` per item | ✓ WIRED | `page.tsx` loop over `plan`; breathers via `breather()`. |
| `page.tsx` | `beatScene` / `CASESTUDY_SCENES` | scene ids per beat | ✓ WIRED | `flow` numbered in reading order. |
| `page.tsx` | `Breather` / `Chapter` (components/Spine.tsx) | JSX | ✓ WIRED | |
| `case-studies.css` | `--header-h` (app/globals.css) | `var(--header-h)` | ✓ WIRED | `globals.css:22`. |
| TOC `#section.id` | chapter `id={item.id}` | anchor | ✓ WIRED statically | Anchor landing: runtime pending (spec line 108). |

## Behavioural coverage

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Splitter and planner invariants over every published study | Vitest, in the 4469-test preflight run | 4469 of 4469 passed | ✓ PASS (aggregate; per-file output not re-run) |
| Layout at five widths (h1 count, breather clearance, anchors, reveal) | `npm run test:e2e -- e2e/case-study-layout.spec.ts` | not run at HEAD | ? SKIP (missing evidence; see below) |

Probe execution: none declared for this phase.

## Anti-patterns

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| CSL-01 | aimee-49-01 | Block-boundary splitting, breathers | ✓ SATISFIED in code and vitest; owner reading open | Truth 1; owner-decision item 3. |
| CSL-02 | aimee-49-01 | Blog rhythm, longer page, one config point | PARTIAL: code satisfied; length not re-measured | Truth 2. |
| CSL-03 | aimee-49-01 | Unobstructed object, reserved heights, CLS ≤ 0.1 | PARTIAL: heights and widths in code; clearance, CLS, visual pending | Truth 3; human items 1 and 2. |
| CSL-04 | aimee-49-01 | Anchors, one h1, FAQ, sources, related, PDF, unique ids, reveal | ✓ SATISFIED statically; DOM assertions pending | Truth 4. |
| CSL-05 | aimee-49-01 | Vitest, Playwright at five widths, tsc, lint, vitest, build | PARTIAL: vitest, lint, build evidenced; Playwright and tsc pending | Truth 5. |

Orphaned requirements: none (CSL-01 to CSL-05 are all declared by aimee-49-01).

## Anti-patterns

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `lib/product-case-studies.ts` | 42 | `BANNED` list contains "TODO" | none | Validator constant that rejects placeholder text in study content; not a debt marker. |
| `app/case-studies/[slug]/page.tsx` | 110 | `dangerouslySetInnerHTML` for section HTML | Info | Pre-existing renderer path, accepted under T-49-01 in `aimee-49-REVIEW.md` (IN-02). Not a new source. |
| `app/case-studies/[slug]/page.tsx` | 136 | fixed `id="faq"` beside section-derived ids | Info, latent | No published study has an FAQ section heading (checked at HEAD). |
| `lib/case-study-reading.ts` | — | quadratic tokenizer on unterminated tags | Info | Reviewer IN-01, accepted; unreachable from rendered markdown. |

No `TBD`, `FIXME`, `XXX`, `TODO`, `HACK` or `console.log` debt markers in the phase's implementation or test files at HEAD (grep, exit 1 with no matches outside the validator constant).

## Owner-decision notes (CSL-01)

1. **"No card is a runt" versus whole short sections.** The runt merge in `lib/case-study-reading.ts` applies only to split tail and leading chunks. A section up to `1.4 x targetWords` (168 words) stays one card by design (D-02). Short whole sections, for example ompos "What is the next step?", stay one card and may fall below `minTailWords` (40). The vitest runt rule exempts them by construction. The literal wording reads as every card. Owner: keep the D-02 reading, or ask for a merge that would break per-section anchors.
2. **Adaptive cadence.** `breatherCadence` gives ompos (17 cards) a breather after every third card and purple-team (19 cards) after every fourth, so some adjacent cards have no breather between them. Owner: keep, or require one breather after every card.

## Carry-forward notes (not gaps)

- Commit 3aadfe1 changed the card height from 80vh to 125vh and the casestudy rig idle values, after the last recorded layout spec run (e18d0aa). The current layout must be re-run and re-measured.
- `aimee-49-REVIEW.md` WR-01 (duplicate section ids) is resolved by `uniqueId`; IN-01 to IN-03 are accepted.
- The `.planning` ROADMAP and STATE were not edited by this verifier.

## Missing evidence to reach `passed`

Automated (not human), at HEAD a0104f6:

1. `npm run test:e2e -- e2e/case-study-layout.spec.ts`: 18 tests across 1440x900, 1280x800, 768x1024, 390x844 and 360x740 must pass. This covers truths 3 and 4 (clearance, anchors, h1, reveal).
2. `npx tsc --noEmit` exit 0, stated explicitly (truth 5).

Human (kept open, per acceptance; visual and CLS stay human):

3. Visual check and CLS (human items 1 to 3 in frontmatter).
4. Owner decision on CSL-01 readings (owner-decision notes 1 and 2).

Until items 1 and 2 are evidenced at HEAD, truths 3, 4 and 5 are not fully verified and the phase cannot be `passed`. Items 3 and 4 keep the status at `human_needed` regardless.

## Human Verification Required

### 1. Visual check of case study breathers

**Test:** Open `/case-studies/ompos` at 1440x900 and 390x844, and `/case-studies/purple-team` at 1440x900. Scroll through the breathers.
**Expected:** In each breather the 3D object is visible between paragraphs; no card text sits over it; text is readable.
**Why human:** Visual judgement. Acceptance keeps visual checks human.

### 2. CLS and document height

**Test:** Lighthouse lab run on a case study at HEAD a0104f6.
**Expected:** Cumulative layout shift at or under 0.1; document height longer than the pre-phase baseline at 1440x900.
**Why human:** Lab measurement on a noisy machine; acceptance keeps CLS human. The SUMMARY values were recorded before 3aadfe1 and are not reproduced.

### 3. Owner decision on CSL-01

**Test:** Owner reads owner-decision notes 1 and 2 above.
**Expected:** Owner accepts the D-02 reading and adaptive cadence, or overrides.
**Why human:** The wording is open to two readings; the owner decides.

---

_Verified: 2026-11-10T18:56:32Z_
_Verifier: Claude (gsd-verifier, phase 49 pass at a0104f6)_

## Historical evidence from the incoming branch

The following excerpts preserve the incoming branch’s conflicting report text as historical evidence. Dates, commits, digests, findings and any approvals in these excerpts apply only to their original context; they do not verify the merged tree or close any outstanding human or security gate.

### Incoming report excerpt (original conflict at line 3)

````````text
verified: 2026-11-04T21:27:29Z
status: human_needed
score: 1/5 truths fully verified at HEAD; 4/5 code-verified with a runtime or measured clause still pending
````````

### Incoming report excerpt (original conflict at line 29)

````````text
covered_digest: "v3:sha256:d9c7d59e7d721132dd4234c8fbdcb1083aeb630a5b34463a7b903dd884f48097"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  previous_covered_digest: "v3:sha256:d73b24351c4a0928b6438ea2a5ae2f16dc519c5f4764392361e9030690168da4"
````````

### Incoming report excerpt (original conflict at line 51)

````````text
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
````````

### Incoming report excerpt (original conflict at line 97)

````````text
**Verified:** 2026-11-04T21:27:29Z
**Status:** human_needed
**Scope of this record:** committed HEAD 69d2a54, verified in a clean detached worktree (`/tmp/swc-verify-49`). The owner's uncommitted working-tree edits (app/globals.css, app/news/news.css, lib/motion/reveal.ts, lib/motion/spine.ts) are excluded because the worktree is a clean checkout of the commit.

## Method and limits

- Read at HEAD: the phase CONTEXT and PLAN, the SUMMARY, the REVIEW, the splitter, the page, the CSS, Spine, the card, the index page, the layout spec and the geometry test.
- Ran at HEAD: `npx vitest run lib/case-study-reading.test.ts lib/rigs/casestudy-stage-geometry.test.ts`. Result: 2 files passed, 60 tests passed, exit 0.
- Counted at HEAD from `getProductCaseStudies()` and `planReading()`: 8 published studies, 59 sections, 78 cards. Per study (cards / breathers / cadence): autonogrammer 4/3/1, faceless-desk 7/6/1, hypergrok-trading-desk 9/8/1, ompos 17/5/3, programming-desk 7/6/1, pumpgrok 8/7/1, purple-team 19/4/4, recruitment-desk 7/6/1 (breathers never follow the last card; each count matches `floor((cards-1)/cadence)`).
- Not run, by the rules of this pass: Playwright (`e2e/case-study-layout.spec.ts`), tsc, lint, the full suite and the build. Those clauses are carried as human_verification items above.
- The digest below was computed with `gsd-tools query verification.fingerprint` inside the worktree.
````````

### Incoming report excerpt (original conflict at line 127)

````````text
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
````````

### Incoming report excerpt (original conflict at line 175)

````````text
| From | To | Via | Status |
|---|---|---|---|
| `page.tsx` | `planReading` to `beatScene` to `Chapter` / `Breather` | `beat()` / `breather()` `page.tsx:53-55` | WIRED |
| `case-studies.css` | `globals.css` | `var(--header-h)` (`globals.css:22`, `:2431` at small widths) | WIRED |
| `Breather` / `Chapter` | motion spine | `data-scene` `Spine.tsx:75`, `:87` | WIRED |
````````

### Incoming report excerpt (original conflict at line 195)

````````text
`getProductCaseStudy(slug)` (`lib/product-case-studies.ts`, single-file read via `collectionFile`, changed in efec1ea) feeds `renderedSections` and `planReading`. Flow verified statically and by the 8-study count above. Not verified: a rendered DOM at HEAD.

## Drift since the previous record (not gaps)

- `lib/product-case-studies.ts`: `readCaseStudy` single-file read (efec1ea, 4602262). Path check `collectionFile` rejects `_`-prefixed slugs, `..` and separators. Vitest passed.
- `app/globals.css`: 27 lines added in 4602262 (reduced-motion dark surface for `.chapter--dark` and `.chapter--step` on desktop; touch padding for `p.body-copy > a.text-link`, `.prose li > a`, `.news-figure__caption a`). These reach case study pages and are cross-phase (phase 52 mobile targets). Not covered by this phase's runtime checks at HEAD.
- Latent: the FAQ chapter keeps `id="faq"` (`page.tsx:136`); a section titled "FAQ" would collide. No corpus section does (checked all headings of the 8 published studies).
````````

### Incoming report excerpt (original conflict at line 215)

````````text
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
````````

### Incoming report excerpt (original conflict at line 240)

````````text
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
````````

