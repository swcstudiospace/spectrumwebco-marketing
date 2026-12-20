---
phase: aimee-49-case-study-reading-layout
verified: 2026-11-26T16:30:00Z
status: human_needed
score: 1/5 truths verified; 4 present but behavior-unverified
verified_commit: 9214d5d
verified_branch: main (HEAD 9214d5d, includes fix commit 9214d5d "fix(49): WR-01 reserve fixed page ids and WR-02 reject empty section ids"; working tree dirty with unrelated .planning edits)
covered_files:
  - .planning/milestones/v2.2-REQUIREMENTS.md
  - .planning/milestones/v2.2-phases/aimee-49-case-study-reading-layout/aimee-49-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-49-case-study-reading-layout/aimee-49-01-SUMMARY.md
  - app/case-studies/[slug]/page.tsx
  - app/case-studies/case-studies.css
  - app/case-studies/page.tsx
  - components/CaseStudyCard.tsx
  - components/Spine.tsx
  - e2e/case-study-layout.spec.ts
  - lib/case-study-reading.test.ts
  - lib/case-study-reading.ts
  - lib/content.ts
  - lib/product-case-studies.test.ts
  - lib/product-case-studies.ts
covered_digest: "v3:sha256:36d7c68aeade467d27ecaf27809c1ee90966fa0991e2e8d0d354dd81c59f6625"
behavior_unverified: 4
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 1/5 truths verified at HEAD 448276c; 4 present but behavior-unverified
  previous_covered_digest: "v3:sha256:3af705806c2da0d4d629f2757adedb0b1ce0e17152a2212bede187ace7ed3085"
  previous_verified_commit: 448276c
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: >-
    Re-verified at HEAD 9214d5d (fix commit 9214d5d on top of 448276c). Fix closes REVIEW WR-01 (fixed-page-id
    reservation) and WR-02 (empty section ids) in code and tests; it strengthens the unique-ids leg of truth 4
    but does not change its behavior-unverified status (anchors landing, reveal, FAQ/PDF clicks still need a
    browser run). Splitter/planner/loader vitest run this pass: 52/52 in lib/case-study-reading.test.ts and
    19/19 in lib/product-case-studies.test.ts. Playwright, tsc, lint, Lighthouse and visual checks were not
    run in this pass (full suites out of scope).
human_verification:
  - test: "Run npm run test:e2e -- e2e/case-study-layout.spec.ts on /case-studies/ompos at 1440x900, 1280x800, 768x1024, 390x844, 360x740"
    expected: "All 18 tests pass: one h1, breather clearance, anchors land in view, card text revealed"
    why_human: "Runtime browser run was out of scope for this verifier pass; it needs a dev server."
  - test: "Visual check of /case-studies/ompos at 1440x900 and 390x844, and /case-studies/purple-team at 1440x900: the 3D object is seen between paragraphs in each breather and no card text sits over it"
    expected: "Object clear of card text; text readable"
    why_human: "Visual judgement. No automated check substitutes."
  - test: "Lighthouse lab run on a case study at current HEAD: CLS at or under 0.1; document height longer than pre-phase baseline at 1440x900"
    expected: "CLS <= 0.1; document heights longer than baseline"
    why_human: "Lab measurement. Prior CLS/height numbers predate later refactors and are not reproduced."
  - test: "Owner decision on two readings of CSL-01 (ROADMAP SC 1, REQUIREMENTS CSL-01)"
    expected: "Owner accepts or overrides: (a) adaptive breather cadence (ompos 17 cards / cadence 3, purple-team 19 cards / cadence 4, so some adjacent cards have no breather); (b) short whole sections such as ompos 'What is the next step?' stay one card below minTailWords"
    why_human: "Wording is open to two readings; the code implements the documented D-02 reading."
behavior_unverified_items:
  - truth: "The page rhythm matches the blog's measure, card padding and gaps, and the page is longer than before at the same viewport (CSL-02 / SC 2)"
    test: "Measure document height in viewports at 1440x900 on a case study before/after, or re-run the archived comparison at HEAD"
    expected: "Page taller than pre-phase baseline at the same viewport; rhythm visually matches the blog"
    why_human: "Presence in CSS + READING_DEFAULTS cannot prove rendered length or visual match; no browser measurement run this pass."
  - truth: "In every breather the object is unobstructed at 1440x900 and 390x844, heights are viewport units so breathers add no layout shift, and no card covers the object on desktop (CSL-03 / SC 3)"
    test: "Run the Playwright layout gate at 1440x900 and 390x844 and check breather clearance; Lighthouse CLS at HEAD"
    expected: "Object clear in every breather; CLS <= 0.1"
    why_human: "Obstruction and CLS are runtime rendering measurements; the e2e spec asserting them was not run this pass."
  - truth: "Contents anchors land on their section, the page keeps one h1 and an unbroken heading order, FAQ, sources, related studies and the PDF link work, ids are unique and every card reveals its text (CSL-04 / SC 4)"
    test: "Run the Playwright layout gate (anchors land in view, one h1, card text revealed) and click the PDF link in a browser"
    expected: "Anchors land in view, single h1, all links work, every card reveals its text"
    why_human: "Landing-in-view, reveal and link clicks are browser behaviors. The fix (9214d5d) now unit-proves the unique-ids leg (fixed-id rejection, empty-id rejection, positional fallback) but cannot prove the browser legs."
  - truth: "Vitest covers the splitter and planner, a Playwright gate covers the layout at 5 widths, and tsc, lint, vitest and the keyless build pass (CSL-05 / SC 5)"
    test: "Run npm run test:e2e -- e2e/case-study-layout.spec.ts plus npx tsc --noEmit, npm run lint and the keyless build"
    expected: "18 e2e tests pass at 5 widths; gates green"
    why_human: "Only the vitest leg was exercised this pass (52/52 + 19/19); e2e/tsc/lint/build need a server/full run owned by the orchestrator wave gate."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 49: Case Study Reading Layout Verification Report

**Phase Goal:** Case study pages are spaced out like the blog, so the 3D object is visible between paragraphs on desktop and on a phone
**Verified:** 2026-11-26T16:30:00Z
**Status:** human_needed
**Re-verification:** Yes — after gap-closure fix 9214d5d (WR-01/WR-02) at HEAD 9214d5d

## Goal Achievement

### Observable Truths (ROADMAP success criteria 1 to 5; REQUIREMENTS CSL-01..CSL-05)

| # | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Sections split at block boundaries into shorter cards; lists, tables, code and quotes never split; breather between cards (CSL-01) | ✓ VERIFIED | `splitBlocks` scans tag depth at `lib/case-study-reading.ts:283`; `chunkSection` at `lib/case-study-reading.ts:441` (heading and colon paragraphs stay with next block; runt merges); `planReading` at `lib/case-study-reading.ts:452` inserts breathers (`lib/case-study-reading.ts:487`) and bumps continuation ids to avoid collisions; `READING_DEFAULTS` 120/210/40 at `lib/case-study-reading.ts:31-35`, `breatherCadence` at `lib/case-study-reading.ts:47-50`. Vitest 52/52 run this pass at HEAD exercises these invariants over every published study. Owner two-readings item kept open (human verification 4). |
| 2 | Page uses the blog's measure, card padding and gaps, is longer than before at the same viewport, density configured in one place (CSL-02) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Single tuning point confirmed: `READING_DEFAULTS` (`lib/case-study-reading.ts:31-35`) plus `breatherCadence` (`lib/case-study-reading.ts:47-50`); case-study-scoped rhythm in `app/case-studies/case-studies.css:7-62` (125vh card / 110vh phone, `--case-breather` with `--header-h` term). "Longer than before" rests on archived numbers in `aimee-49-01-SUMMARY.md`, not re-measured this pass. |
| 3 | In every breather the object is unobstructed at 1440x900 and 390x844; heights reserved so CLS stays ≤ 0.1; no card covers the object on desktop (CSL-03) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | CSS reserves viewport-unit heights so breathers add no shift: `--case-breather: max(70vh, 100vh - 2*(header+48px)+16px)` desktop (`app/case-studies/case-studies.css:10`), phone variant with 84px (`app/case-studies/case-studies.css:49`), `svh` fallback at `app/case-studies/case-studies.css:13-17`; stage-right cap rule at `app/case-studies/case-studies.css:34-38`. E2E spec asserts the clearance (`e2e/case-study-layout.spec.ts:88`) but was not run this pass. |
| 4 | Contents anchors land on their section, one h1, unbroken heading order, FAQ/sources/related/PDF work, ids unique, every card reveals its text (CSL-04) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Page wires all of it: `planReading(sections)` at `app/case-studies/[slug]/page.tsx:94`, per-card `Chapter` with `id={item.id}` at `app/case-studies/[slug]/page.tsx:102`, single h1 via `IntroChapter` (title `study.title`, `app/case-studies/[slug]/page.tsx:121`; `IntroChapter` renders the only `h1`, `components/Spine.tsx:41-54`), TOC anchors `href={#id}` (`app/case-studies/[slug]/page.tsx:82`), FAQ (`app/case-studies/[slug]/page.tsx:137`), sources, related, PDF link (`PdfDownloadLink`, `app/case-studies/[slug]/page.tsx:203`). **Fix 9214d5d strengthens this truth's ids leg:** `FIXED_SECTION_IDS` at `lib/case-study-reading.ts:63`, empty-id rejection `lib/case-study-reading.ts:456`, fixed-id collision rejection `lib/case-study-reading.ts:457`; loader seeds fixed ids `lib/product-case-studies.ts:38,120` and positional fallback `lib/product-case-studies.ts:108-109`, covered by 4 new tests (52/52 passing). Browser legs (landing in view, reveal, link clicks) still unexercised — remains behavior-unverified. |
| 5 | Vitest covers the splitter and planner, Playwright gate covers the layout at 5 widths, and tsc, lint, vitest and the keyless build pass (CSL-05) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Vitest: `lib/case-study-reading.test.ts` (52 tests incl. real-content corpus over every published study, plus new fixed-id/empty-id/FAQ-variant/positional-fallback tests) **52/52 passed this pass at HEAD** (`npx vitest run lib/case-study-reading.test.ts`); loader suite `lib/product-case-studies.test.ts` 19/19 (updated expectation `faq-2/faq-3/faq-4` at `lib/product-case-studies.test.ts:84-88`). E2E: `e2e/case-study-layout.spec.ts:9-12` five viewports (1440x900, 1280x800, 768x1024, 390x844, 360x740), tests at `e2e/case-study-layout.spec.ts:67-158` — present, not run. tsc/lint/build not run this pass and not claimed. |

**Score:** 1/5 truths verified (4 present, behavior-unverified)

**Fix assessment (9214d5d):** The fix fully resolves REVIEW WR-01/WR-02 in code. Truth 4's ids-uniqueness is now unit-proven (previously only wired, with the `faq` collision latent). It does **not** upgrade truth 4 (or any other) to VERIFIED, because the remaining legs are runtime browser behaviors with no new run. No truth regressed (52/52 + 19/19 green).

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/case-study-reading.ts` | Exports READING_DEFAULTS, breatherCadence, splitBlocks, chunkSection, planReading | ✓ VERIFIED | 495 lines; exports at `lib/case-study-reading.ts:31`, `:47`, `:283`, `:441`, `:452`; fix adds `FIXED_SECTION_IDS` at `:63` and id guards at `:456-457`. Vitest coverage this pass. |
| `lib/product-case-studies.ts` | Section loader with unique stable ids | ✓ VERIFIED | `FIXED_IDS` at `:38`, `renderedSections` at `:42`, `uniqueId` positional fallback at `:108-109`, seeded `taken` set at `:120`. Loader suite 19/19 this pass. |
| `components/Spine.tsx` | Breather + story flag | ✓ VERIFIED | `Breather` at `components/Spine.tsx:86-87`; `story` prop at `components/Spine.tsx:14-18`. |
| `app/case-studies/case-studies.css` | Reading rhythm scoped to casestudy stage | ✓ VERIFIED | 62 lines; `.spine:has(.stage[data-rig="casestudy"])` scoping, svh heights, desktop + phone rules. |
| `app/case-studies/[slug]/page.tsx` | Feeds planReading through beatScene into Chapter + Breather | ✓ VERIFIED | `planReading` `app/case-studies/[slug]/page.tsx:94`, `Breather` via `breather()` `app/case-studies/[slug]/page.tsx:55`, fixed ids `faq` `:137`, `case-study-toc-heading` `:76`, `case-study-pdf-heading` `:191`. |
| `lib/case-study-reading.test.ts` | Splitter/planner invariants | ✓ VERIFIED | 393 lines; ran 52/52 this pass (4 new fix tests). |
| `e2e/case-study-layout.spec.ts` | Layout gate, 5 widths | ✓ VERIFIED (present, not run) | 158 lines; tests at `:67-158`; not executed this pass. |
| `app/case-studies/page.tsx` | Index (compact card, 154-char description) | ✓ VERIFIED | `caseStudiesCopy` description in `lib/content.ts`; `CaseStudyCard` compact path in `components/CaseStudyCard.tsx`. |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `app/case-studies/[slug]/page.tsx` | `lib/case-study-reading.ts` | `planReading(sections)` | WIRED | `app/case-studies/[slug]/page.tsx:94`; guards at `lib/case-study-reading.ts:456-457` now reject empty/fixed ids before emission. |
| `app/case-studies/[slug]/page.tsx` | `components/Spine.tsx` | `Chapter` + `Breather` beats | WIRED | `app/case-studies/[slug]/page.tsx:54-55, 99-113`. |
| `app/case-studies/case-studies.css` | `app/globals.css` | `--header-h` in `--case-breather` | WIRED pattern | Referenced at `app/case-studies/case-studies.css:10,49`; token presence in globals not re-checked this pass. |
| `lib/motion/spine.ts` | `data-scene` | Scene contract | WIRED pattern | Breathers carry `data-scene` (`components/Spine.tsx:87`); motion reader not re-checked this pass. |
| `lib/product-case-studies.ts` | `lib/case-study-reading.ts` | Section ids into planReading | WIRED | Loader never emits `faq`/`case-study-*-heading`/empty ids (`lib/product-case-studies.ts:38,108-109,120`); planner belt-and-braces rejects them (`lib/case-study-reading.ts:456-457`). |

### Data-Flow Trace (Level 4)

`renderedSections(study)` → `planReading(sections)` → `item.html` → `dangerouslySetInnerHTML` (`app/case-studies/[slug]/page.tsx:102`). Single source of section HTML (the repo's own markdown pipeline); no hardcoded literals or mocks in the flow. The splitter partitions existing HTML and adds no markup (T-49-01 mitigation holds by construction).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Splitter/planner invariants (incl. WR-01/WR-02 fix tests) | `npx vitest run lib/case-study-reading.test.ts` | 52 passed / 1 file passed | ✓ PASS |
| Loader id assignment (fixed-id reservation) | `npx vitest run lib/product-case-studies.test.ts` | 19 passed / 1 file passed | ✓ PASS |

Only named single-file tests run this pass; full suites left to the orchestrator wave gate.

### Probe Execution

No phase-declared probes (`aimee-49-01-PLAN.md` declares none). Not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| CSL-01 | aimee-49-01 | Split at block boundaries, no runt, breather between cards | ✓ SATISFIED (code) | Truth 1; owner wording item kept open. |
| CSL-02 | aimee-49-01 | Blog rhythm, longer page, one density place | ⚠️ PRESENT, UNMEASURED | Truth 2; height only in archived numbers. |
| CSL-03 | aimee-49-01 | Object unobstructed at 1440x900 + 390x844, CLS ≤ 0.1 | ⚠️ PRESENT, UNRUN | Truth 3; spec + CSS exist, no browser run this pass. |
| CSL-04 | aimee-49-01 | Anchors, one h1, heading order, FAQ/sources/related/PDF, unique ids, reveal | ⚠️ PRESENT, UNRUN (ids leg now unit-proven) | Truth 4; fix 9214d5d covers the ids leg; browser legs unexercised. |
| CSL-05 | aimee-49-01 | Vitest + Playwright 5 widths + tsc/lint/build | ⚠️ PARTIAL | Vitest 52/52 + 19/19 this pass; Playwright/tsc/lint/build unrun. |

(No orphaned requirements: all five CSL IDs map to this phase in `.planning/milestones/v2.2-REQUIREMENTS.md:114-118` and are all claimed in `aimee-49-01-PLAN.md` frontmatter.)

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `app/case-studies/[slug]/page.tsx` | 102 | `dangerouslySetInnerHTML` for section HTML | ℹ️ Info | Pre-existing (accepted under T-49-01 in `aimee-49-REVIEW.md`); renders the repo's own pipeline HTML, not a new source. |
| `app/case-studies/[slug]/page.tsx` | 137 | fixed `id="faq"` beside section-derived ids | ℹ️ Info, **mitigated** | WR-01 closed by 9214d5d: planner rejects `faq`/`case-study-toc-heading`/`case-study-pdf-heading` (`lib/case-study-reading.ts:456-457`) and loader seeks them from the start (`lib/product-case-studies.ts:38,120`). |

No `TODO`/`FIXME`/`TBD`/`XXX`/`console.log` markers in any phase implementation file (grep, this pass). `BANNED` list match at `lib/product-case-studies.ts:47` is frontmatter validation data, not a debt marker.

### Human Verification Required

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
**Why human:** Lab measurement on a noisy machine; prior numbers predate later refactors.

### 4. Owner decision on CSL-01 readings

**Test:** Owner reads the two readings below.
**Expected:** Owner accepts the D-02 reading or overrides it.
**Why human:** Wording is open to two readings.
1. "No card is a runt" vs whole short sections: a whole section up to 1.4 × targetWords (168 words) stays one card, so short sections such as ompos "What is the next step?" can fall below `minTailWords` (40).
2. "A breather window between cards" vs adaptive cadence: `breatherCadence` gives ompos (17 cards) a breather every third card and purple-team (19 cards) every fourth, so some adjacent cards have no breather between them.

### Gaps Summary

No gaps. No truth FAILED, no artifact missing or stub, no key link broken. Fix 9214d5d closed REVIEW WR-01/WR-02 and strengthened truth 4's ids leg (now unit-proven) without regressing anything. Status is `human_needed` because the layout run, visual check, CLS measurement, the remaining gates (tsc/lint/build) and the owner's CSL-01 decision are still open — none of which this fix changes.

---
_Verified: 2026-11-26T16:30:00Z_
_Verifier: Claude (gsd-verifier)_
