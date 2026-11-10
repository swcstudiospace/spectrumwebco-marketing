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

## Goal Achievement

### Observable Truths (ROADMAP success criteria 1 to 5)

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1   | Each section is split at block boundaries into shorter cards without splitting a list, table, code block or quote, with a breather between cards (CSL-01) | ✓ VERIFIED | `splitBlocks`, `chunkSection`, `planReading` in `lib/case-study-reading.ts` (`planReading` at the end of the file; `breatherCadence` and `READING_DEFAULTS` at lines 33 to 52). Page consumes the plan: `app/case-studies/[slug]/page.tsx` loops `planReading(sections)` and emits `breather()` between cards. Vitest at HEAD (`lib/case-study-reading.test.ts`, "real content" suite over every published study): rebuilds each section, only cuts between whole blocks, no runt except a whole short section, never ends a card on a heading or introducing colon. Included in the 4469 passing tests. Owner-decision note 1 below applies to the wording of "no runt". |
| 2   | The page uses the blog's measure, card padding and gaps, is longer than before at the same viewport, and density is configured in one place (CSL-02) | PARTIAL: code verified; length not re-measured at HEAD | Density single source: `READING_DEFAULTS` (120/210/40) and `breatherCadence`; vitest "yields more cards than sections at the default size" passes at HEAD. Stylesheet is scoped `.spine:has(.stage[data-rig="casestudy"])` in `app/case-studies/case-studies.css`. The before/after document heights (ompos 26.8 to 30.7 viewports, purple-team 26.8 to 31.1 at 1440x900) are orchestrator measurements from before 3aadfe1 and are not reproduced. "Blog measure" equivalence was not measured. Human item 2. |
| 3   | In every breather the object is unobstructed at 1440x900 and 390x844; breather heights are reserved so layout shift stays at or under 0.1; cards never cover the object on desktop (CSL-03) | PARTIAL: heights and desktop text-column width verified statically; clearance, CLS and visual pending | Heights are viewport units, not content-driven: `.chapter--breather { height: var(--case-breather); min-height: 0 }` and `--case-breather: max(70vh, 100vh - 2*(header+48px) + 16px)` in `app/case-studies/case-studies.css`, with `--header-h` defined in `app/globals.css:22`. Desktop text column capped at `min(560px, 50vw - gutter - 24px)` from 900px up. DOM clearance assertion exists at `e2e/case-study-layout.spec.ts:88-106` but was not run at HEAD. CLS not measured. Visual check outstanding. Human items 1 and 2. |
| 4   | Contents anchors land on their section, one h1, unbroken heading order, FAQ, sources, related studies and PDF link work, ids unique, every card reveals its text (CSL-04) | ✓ VERIFIED statically and by vitest for ids; DOM assertions pending | TOC links `href={`#${section.id}`}` (`page.tsx:81`); card chapters carry `id={item.id}` (`page.tsx:101`); lead card keeps the section id (vitest "plans unique ids whose lead card keeps the section id"). Section ids made unique at load by `uniqueId` (`lib/product-case-studies.ts:97-103`); the planner rejects duplicates (`lib/case-study-reading.ts`, planReading). One h1: `IntroChapter` in `components/Spine.tsx`, other headings are h2. FAQ chapter `id="faq"` (`page.tsx:136`), sources list, related chapter and PDF link all present (`page.tsx` tail). Latent: the fixed `faq` id could collide with a section titled "FAQ"; no published study has such a heading (checked at HEAD). DOM anchor, h1 and reveal assertions are in `e2e/case-study-layout.spec.ts` (lines 67-127, 143) and were not run at HEAD. |
| 5   | Vitest covers splitter and planner over every published study; Playwright covers layout at 5 widths; tsc, lint, vitest and keyless build pass (CSL-05) | PARTIAL: vitest, lint and build evidenced at HEAD; Playwright layout gate and explicit tsc not evidenced at HEAD | Vitest: evidenced at HEAD (preflight 4469/4469). Lint and keyless build: evidenced at HEAD (preflight). Playwright spec exists with five viewports (`e2e/case-study-layout.spec.ts:7-13`) and its tests, but was not run at HEAD. Explicit `tsc --noEmit` not named in the preflight evidence. |

**Score:** 1 of 5 truths fully verified at HEAD (truth 1). Truths 2 to 5 are code-verified with a runtime, measured or human clause pending. No truth fails.

## Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/case-study-reading.ts` | Exports READING_DEFAULTS, breatherCadence, splitBlocks, chunkSection, planReading | ✓ VERIFIED | All five exports present; wired from `app/case-studies/[slug]/page.tsx`. |
| `components/Spine.tsx` | Breather chapter; SpinePage `story` flag | ✓ VERIFIED | `Breather` (empty, `aria-hidden`, `data-scene`, no card) at end of file; `story` wraps chapters in one `<article>`. |
| `app/case-studies/case-studies.css` | Reading rhythm scoped to the casestudy stage | ✓ VERIFIED | Scoped under `.spine:has(.stage[data-rig="casestudy"])`; viewport-unit heights; reads `--header-h`. |
| `lib/case-study-reading.test.ts` | Splitter and planner invariants | ✓ VERIFIED | Present; in the Vitest run at HEAD. |
| `e2e/case-study-layout.spec.ts` | Layout invariants at five widths | PENDING RUN | Present; not run at HEAD. |
| `lib/product-case-studies.ts` | Unique section ids (WR-01 fix) | ✓ VERIFIED | `uniqueId` at lines 97-103; regression test in `lib/product-case-studies.test.ts` in the Vitest run. |
| `app/case-studies/page.tsx` | Index copy and breathers between card groups | ✓ VERIFIED | Groups studies with `breatherGroups` from `lib/listing-breathers`; imports `./catalogue.css`. Not a case study page, so not part of truths 1 to 5. |

## Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `page.tsx` | `planReading` (lib/case-study-reading.ts) | `planReading(sections)` then `beat()` per item | ✓ WIRED | `page.tsx` loop over `plan`; breathers via `breather()`. |
| `page.tsx` | `beatScene` / `CASESTUDY_SCENES` | scene ids per beat | ✓ WIRED | `flow` numbered in reading order. |
| `page.tsx` | `Breather` / `Chapter` (components/Spine.tsx) | JSX | ✓ WIRED | |
| `case-studies.css` | `--header-h` (app/globals.css) | `var(--header-h)` | ✓ WIRED | `globals.css:22`. |
| TOC `#section.id` | chapter `id={item.id}` | anchor | ✓ WIRED statically | Anchor landing: runtime pending (spec line 108). |

## Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Splitter and planner invariants over every published study | Vitest, in the 4469-test preflight run | 4469 of 4469 passed | ✓ PASS (aggregate; per-file output not re-run) |
| Layout at five widths (h1 count, breather clearance, anchors, reveal) | `npm run test:e2e -- e2e/case-study-layout.spec.ts` | not run at HEAD | ? SKIP (missing evidence; see below) |

Probe execution: none declared for this phase.

## Requirements Coverage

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
