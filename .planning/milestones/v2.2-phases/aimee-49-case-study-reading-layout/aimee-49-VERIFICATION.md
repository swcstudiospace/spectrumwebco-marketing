---
phase: aimee-49-case-study-reading-layout
verified: 2026-11-12T08:21:17Z
status: human_needed
score: 1/5 truths verified; 2 present but behavior-unverified; 2 pending measurement or run
verified_commit: b8ab49f
verified_branch: chore/roadmap-depends-text-pr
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
covered_digest: "v3:sha256:476d58d3711736d910b8939b6d8e3f6c3f147e667addb50ccfc963f44c34e002"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 1/5 truths fully verified at HEAD; 4/5 code-verified with a runtime, measured or human clause pending
  previous_covered_digest: "v3:sha256:4b05d60a841041b7d253749b0ffa01de244068d7746d34a343c74e4171be7789"
  previous_verified_commit: a0104f6
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: >-
    Regenerated on request. Code re-read at HEAD b8ab49f (branch chore/roadmap-depends-text-pr). Splitter/planner
    vitest run this pass: 48/48 passed. Playwright, tsc, lint, Lighthouse and visual checks were not run in this pass.
human_verification:
  - test: "Run npm run test:e2e -- e2e/case-study-layout.spec.ts on /case-studies/ompos at 1440x900, 1280x800, 768x1024, 390x844, 360x740"
    expected: "All 18 tests pass: one h1, breather clearance, anchors land in view, card text revealed"
    why_human: "Runtime browser run was out of scope for this verifier pass; it needs a dev server."
  - test: "Visual check of /case-studies/ompos at 1440x900 and 390x844, and /case-studies/purple-team at 1440x900: the 3D object is seen between paragraphs in each breather and no card text sits over it"
    expected: "Object clear of card text; text readable"
    why_human: "Visual judgement. No automated check substitutes."
  - test: "Lighthouse lab run on a case study at current HEAD: CLS at or under 0.1; document height longer than pre-phase baseline at 1440x900"
    expected: "CLS <= 0.1; document heights longer than baseline"
    why_human: "Lab measurement. Prior CLS/height numbers predate commit 3aadfe1 and are not reproduced."
  - test: "Owner decision on two readings of CSL-01 (ROADMAP SC 1, REQUIREMENTS CSL-01)"
    expected: "Owner accepts or overrides: (a) adaptive breather cadence (ompos 17 cards / cadence 3, purple-team 19 cards / cadence 4, so some adjacent cards have no breather); (b) short whole sections such as ompos 'What is the next step?' stay one card below minTailWords"
    why_human: "Wording is open to two readings; the code implements the documented D-02 reading."
---

# Phase 49: Case Study Reading Layout Verification Report

**Phase goal:** Case study pages are spaced out like the blog, so the 3D object is visible between paragraphs on desktop and on a phone (CSL-01..05).
**Verified:** 2026-11-12T08:21:17Z
**Status:** human_needed
**Re-verification:** Yes — regenerated on request; no gaps were found in either pass.

## Goal Achievement

### Observable Truths (ROADMAP success criteria 1 to 5)

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1   | Sections split at block boundaries into shorter cards; lists, tables, code and quotes never split; breather between cards (CSL-01) | ✓ VERIFIED | `splitBlocks`, `chunkSection`, `planReading`, `READING_DEFAULTS`, `breatherCadence` exported from `lib/case-study-reading.ts`. `app/case-studies/[slug]/page.tsx` loops `planReading(sections)` and emits `Breather` between cards. `npx vitest run lib/case-study-reading.test.ts` this pass: 48/48 passed. |
| 2   | Blog measure, padding and gaps; page longer than before at same viewport; density configured in one place (CSL-02) | ? UNCERTAIN | Density single source is `READING_DEFAULTS` (120/210/40) and `breatherCadence`. Stylesheet is scoped under `.spine:has(.stage[data-rig="casestudy"])` in `app/case-studies/case-studies.css`. The "longer than before" claim rests on orchestrator measurements recorded in the SUMMARY, not reproduced here. Human item 3. |
| 3   | Object unobstructed in breathers at 1440x900 and 390x844; reserved heights keep CLS ≤ 0.1; cards never cover the object on desktop (CSL-03) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Heights are viewport units: `.chapter--breather { height: var(--case-breather) }`, `--case-breather: max(70vh, 100vh - 2*(header+48px) + 16px)` in `app/case-studies/case-studies.css`; `--header-h` is defined in `app/globals.css` (14 matches). Desktop text column capped at `min(560px, 50vw - gutter - 24px)` from 900px. DOM clearance assertion is in `e2e/case-study-layout.spec.ts` but was not run. CLS and visual clearance not measured. |
| 4   | Contents anchors land on their section; one h1; unbroken heading order; FAQ, sources, related, PDF link work; ids unique; every card reveals its text (CSL-04) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Static wiring present: TOC `#${section.id}` links, chapters carry `id={item.id}`, `uniqueId` in `lib/product-case-studies.ts`, planner rejects duplicate ids, `IntroChapter` is the single h1, `id="faq"` fixed scene. Anchor landing, h1 count and reveal are runtime behaviors asserted by `e2e/case-study-layout.spec.ts`, not run in this pass. |
| 5   | Vitest over splitter and planner on every published study; Playwright at 5 widths; tsc, lint, vitest, keyless build pass (CSL-05) | ? UNCERTAIN | Splitter/planner vitest: 48/48 this pass. Playwright spec exists with five viewports (`e2e/case-study-layout.spec.ts`) but was not run. `tsc --noEmit`, lint and keyless build were not run by this verifier. |

**Score:** 1 of 5 truths verified. Truths 3 and 4 are present and wired but behavior-unexercised (`behavior_unverified: 2`). Truths 2 and 5 need a measurement or run. No truth FAILED.

## Key Links

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/case-study-reading.ts` | Exports READING_DEFAULTS, breatherCadence, splitBlocks, chunkSection, planReading | ✓ VERIFIED | All five exports present (lines 31, 47, 278, 428, 437). |
| `components/Spine.tsx` | `Breather` chapter; `SpinePage` `story` flag | ✓ VERIFIED | `Breather` (empty, `aria-hidden`, `data-scene`) at line 86; `story` prop at lines 14 and 18 wraps chapters in `<article>`. |
| `app/case-studies/case-studies.css` | Reading rhythm scoped to casestudy stage | ✓ VERIFIED | Rules under `.spine:has(.stage[data-rig="casestudy"])`; viewport-unit heights. |
| `lib/case-study-reading.test.ts` | Splitter and planner invariants | ✓ VERIFIED | Run this pass: 48/48. |
| `e2e/case-study-layout.spec.ts` | Layout invariants at five widths | PRESENT, NOT RUN | File exists; execution is human item 1. |
| `lib/product-case-studies.ts` | Unique section ids | ✓ VERIFIED | `uniqueId` present (static read). |
| `app/case-studies/page.tsx` | Index copy | ✓ VERIFIED | Present; not part of truths 1–5. |

Data flow / wiring:

| From | To | Via | Status |
| ---- | -- | --- | ------ |
| `page.tsx` | `planReading` | `planReading(sections)` at line 93, consumed in the flow loop | ✓ WIRED |
| `page.tsx` | `beatScene` / `Breather` / `Chapter` | `beat()` and `breather()` helpers (lines 54–55), `SpinePage ... story` (line 117) | ✓ WIRED |
| `case-studies.css` | `--header-h` in `globals.css` | `var(--header-h)` | ✓ WIRED |
| `Breather` / `Chapter` | motion spine | `data-scene` attribute (`lib/motion/spine.ts` reads it) | ✓ WIRED |
| TOC `#section.id` | chapter `id` | anchor | ✓ WIRED statically; landing needs runtime run |

## Behavioural Coverage

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Splitter and planner invariants | `npx vitest run lib/case-study-reading.test.ts` | 48 passed | ✓ PASS |
| Layout at five widths (h1, clearance, anchors, reveal) | `npm run test:e2e -- e2e/case-study-layout.spec.ts` | not run | ? SKIP (needs dev server; out of scope for this pass) |

Probe execution: none declared for this phase.

## Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
| ----------- | ----------- | ------ | -------- |
| CSL-01 | aimee-49-01 | ✓ SATISFIED in code and vitest; owner reading open | Truth 1; human item 4 |
| CSL-02 | aimee-49-01 | ? UNCERTAIN (length measurement) | Truth 2 |
| CSL-03 | aimee-49-01 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Truth 3 |
| CSL-04 | aimee-49-01 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Truth 4 |
| CSL-05 | aimee-49-01 | ? UNCERTAIN (Playwright, tsc, build not run here) | Truth 5 |

Orphaned requirements: none. CSL-01..05 are all declared by aimee-49-01.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `app/case-studies/[slug]/page.tsx` | 110 | `dangerouslySetInnerHTML` for section HTML | ℹ️ Info | Pre-existing (count 1 at parent commit); accepted under T-49-01 in `aimee-49-REVIEW.md`. No new source. |
| `app/case-studies/[slug]/page.tsx` | 136 | fixed `id="faq"` beside section-derived ids | ℹ️ Info, latent | Collides only if a section is titled "FAQ"; none in the published corpus per the prior record. |

No `TBD`, `FIXME` or `XXX` markers were found in the phase implementation files by the prior record; no blocker debt markers were identified in this pass.

## Human Verification Required

### 1. Playwright layout gate
**Test:** `npm run test:e2e -- e2e/case-study-layout.spec.ts`
**Expected:** All 18 tests pass at 1440x900, 1280x800, 768x1024, 390x844, 360x740.
**Why human:** Needs a running dev server; out of scope for this verifier pass.

### 2. Visual check of breathers
**Test:** `/case-studies/ompos` at 1440x900 and 390x844; `/case-studies/purple-team` at 1440x900.
**Expected:** The 3D object is visible between paragraphs in each breather; no card text over it.
**Why human:** Visual judgement.

### 3. CLS and document height
**Test:** Lighthouse lab run on a case study at HEAD.
**Expected:** CLS ≤ 0.1; document height longer than the pre-phase baseline at 1440x900.
**Why human:** Lab measurement on a noisy machine.

### 4. Owner decision on CSL-01 readings
**Test:** Owner reads the two readings below.
**Expected:** Owner accepts the D-02 reading or overrides it.
**Why human:** Wording is open to two readings.
1. "No card is a runt" vs whole short sections: a whole section up to 1.4 × targetWords (168 words) stays one card, so short sections such as ompos "What is the next step?" can fall below `minTailWords` (40).
2. "A breather window between cards" vs adaptive cadence: `breatherCadence` gives ompos (17 cards) a breather every third card and purple-team (19 cards) every fourth, so some adjacent cards have no breather between them.

## Gaps Summary

No gaps. No truth FAILED, no artifact missing or stub, no key link broken. Status is `human_needed` because the layout run, visual check, CLS measurement and the owner's CSL-01 decision are still open.

---

_Verified: 2026-11-12T08:21:17Z_
_Verifier: Claude (gsd-verifier)_
