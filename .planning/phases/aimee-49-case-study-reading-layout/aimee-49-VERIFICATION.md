---
phase: aimee-49-case-study-reading-layout
verified: 2026-10-26T23:30:00Z
status: passed
score: 4/4 must-haves verified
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
covered_digest: "v3:sha256:2754d32879da5988b49a2a54295df7a7fb39abf73c901f8b811ea646a6c4a8ef"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 49: Case Study Reading Layout Verification Report

**Phase Goal:** Space the case study pages out like the blog: shorter cards with empty breather windows between them, so the engine from phase 48 shows between paragraphs on desktop and on a phone (CSL-01 through CSL-05, no study's words edited).
**Verified:** 2026-10-26T23:30:00Z
**Status:** passed
**Re-verification:** No — initial verification.

No SUMMARY.md claims trusted; every truth below cites file:line evidence read in this run, plus orchestrator-observed runs where noted.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Each section is split at block boundaries into shorter cards, never inside a list, table, code block or quote, a heading stays with its next block, a colon paragraph stays with its list and no card is a runt, with a breather between cards, per D-02 | ✓ VERIFIED | `lib/case-study-reading.ts`: `splitBlocks` tracks open-tag depth and only flushes at depth 0 (`:299-345`), so `ul`/`ol`/`table`/`pre`/`blockquote` stay whole; `analyse` marks headings, colon-ending paragraphs and zero-weight blocks `sticky` (`:347-358`); `chunks` groups sticky blocks with their follower (`:371-379`), keeps sections within 1.4x target as one card and single blocks above `maxWords` whole (`:381-396`), merges runts into the lighter neighbour (`:398-409`); `planReading` interleaves a breather every Nth card, never after the last, none for a single card (`:442-455`). Tests: `lib/case-study-reading.test.ts` "returns one entry per top-level block" (`:50`), "keeps one huge table whole", "keeps deeply nested lists whole" (`:212,:220`), "keeps a heading with the block after it, and an introducing colon…" (`:194`), "merges a short tail…" (`:184`), "merges a short leading card…" (`:189`), breather spacing/cadence suites (`:280-345`) |
| 2 | The page uses the blog's measure, card padding and gaps, is longer than before at the same viewport, and the density is configured in one place (`READING_DEFAULTS` and `breatherCadence`), per D-02 and D-03 | ✓ VERIFIED | `lib/case-study-reading.ts:35-39` exports `READING_DEFAULTS` (120/210/40) as the single density setting; `breatherCadence` (`:51-54`) is the only cadence knob, consumed by `planReading` (`:443`). `app/case-studies/case-studies.css` caps card measure at `min(560px, …)` (`:42`), the same 560px as the shared `.chapter--wide .chapter__inner` rule (`app/globals.css:1141`); card padding/gaps are untouched by the scoped sheet, so the shared `.chapter` padding (`globals.css:829`) applies exactly as on the blog. Longer page observed by the orchestrator: 1440x900 viewports before→after autonogrammer 14.7→16.6, pumpgrok 20.8→22.6, hypergrok 22.8→25.0, ompos 26.8→30.7, purple-team 26.8→31.1; 390x844 pumpgrok 19.2→21.5, ompos 29.2→32.3 |
| 3 | In every breather the object is unobstructed at 1440x900 and 390x844, heights are viewport units so breathers add no layout shift, and no card covers the object on desktop, per D-03 | ✓ VERIFIED | `app/case-studies/case-studies.css:5-11` sets `--case-vh` (1vh, 1svh when supported) and `--case-breather: max(70svh, 100svh − 2·(header+48px) + 16px)` with the +84px phone variant (`:46-49`); breather `height` (not min-height) is viewport-derived, so it reserves space without content-driven shift; `--header-h` is defined in `app/globals.css:22` and consumed (`case-studies.css:11,48`). `e2e/case-study-layout.spec.ts` asserts exactly this at 5 widths including 1440x900 and 390x844 (`VIEWPORTS :10-16`): "keeps every card off the stage while a breather is centred" (`:85`) plus per-viewport h1/breather/overflow (`:64`) and text-visibility (`:140`) tests. Orchestrator-observed: the redesigned accent-share test in `e2e/case-study-stage.spec.ts` passed 4 of 4 repeats; stage/hero/layout/case-study-stage specs 52 passed + 5 flaky (passed on retry); CLS on a case study 0.082→0.001 (Lighthouse, lab) |
| 4 | Contents anchors land on their section, the page keeps one h1 and an unbroken heading order, FAQ, sources, related studies and the PDF link work, ids are unique and every card reveals its text, per D-04 and D-05 | ✓ VERIFIED | `app/case-studies/[slug]/page.tsx`: contents list links `href={`#${section.id}`}` (`:80-88`), lead cards render `id={item.id}` (`:99-113`) with the H2 only on the lead card (`:106-110`) and continuations marked `cont.`; `planReading` keeps the section id on the lead card, derives `-part-N` (bumped on clash) and throws on duplicate section ids (`lib/case-study-reading.ts:424-441`); the WR-01 loader fix makes ids unique upstream (`lib/product-case-studies.ts:88-104` `uniqueId`, `-2`/`-3` suffixes, regression test). FAQ/sources/related/download/back chapters all render (`page.tsx:130-220`); `story` wraps chapters in one `<article>` (`components/Spine.tsx:23-33`). Live production build (`/case-studies/ompos`): 1 `<h1`, 24 ids / 11 `#anchors` with zero missing targets, 22 `chapter--breather` divs. FAQ/body-FAQ dedupe: `FAQ_HEADING` filter (`page.tsx:26,51`) |

**Score:** 4/4 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/case-study-reading.ts` | `READING_DEFAULTS`, `breatherCadence`, `splitBlocks`, `chunkSection`, `planReading` | ✓ VERIFIED | 474 lines; all five exports present (`:35,:52,:299,:415,:429`); pure module, no 3D/motion imports; imported by `[slug]/page.tsx:16` |
| `components/Spine.tsx` | `Breather` export; `SpinePage` takes a `story` flag | ✓ VERIFIED | `Breather` is an empty `div.chapter.chapter--breather` with `data-scene` + `aria-hidden` (`:86-88`); `story` switches the wrapper to `<article>` (`:23-24`); page passes `story` (`page.tsx:119`) |
| `app/case-studies/case-studies.css` | Reading rhythm scoped to the casestudy stage; reads `--header-h` | ✓ VERIFIED | 61 lines; every rule scoped under `.spine:has(.stage[data-rig="casestudy"])`; reads `var(--header-h)` (`:11,:48`), defined in `app/globals.css:22`; imported by the case study page (`page.tsx:22`) only |
| `lib/case-study-reading.test.ts` + `e2e/case-study-layout.spec.ts` | Splitter, planner and layout invariants | ✓ VERIFIED | 345-line vitest suite (splitBlocks / real-content corpus / chunkSection / planReading / breatherCadence describes, ~30 cases); 155-line Playwright spec (5 widths, breather clearance, anchor landing, beat order, text visibility) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/case-studies/[slug]/page.tsx` | `planReading` → `beatScene` → `Chapter` / `Breather` in `components/Spine.tsx` | `flow`/`beat`/`breather` builders | ✓ WIRED | Page calls `planReading(sections)` (`:96`), numbers every card and breather through `beatScene(flow.length)` (`:57-58`), renders `Breather` for breather items and `Chapter` with `id`+`scene` for cards (`:97-113`); `Breather`/`Chapter` carry `data-scene`, which `lib/motion/spine.ts:149` reads via `[data-scene]` |
| `app/case-studies/case-studies.css` | `app/globals.css` | `var(--header-h)` | ✓ WIRED | `--header-h: 64px` defined (`globals.css:22`); consumed in both breather formulas (`case-studies.css:11,48`) |
| `lib/motion/spine.ts` | Breather chapters | breather is a scene with no card | ✓ WIRED | Spine collects `[data-scene]` (`spine.ts:149`); `Breather` emits `data-scene` with no card content (`Spine.tsx:87`); numbered beats `s0…s47` come from `beatScene` (`lib/case-study-stage.ts:33-35`, clamped at `CASESTUDY_MAX_BEATS = 48`), and live HTML shows `data-scene="s0"`… in reading order |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `[slug]/page.tsx` flow | `sections` → `plan` → cards/breathers | `getProductCaseStudy(slug).sections` via `lib/product-case-studies.ts` (real markdown pipeline) | ✓ | ✓ FLOWING — live `/case-studies/ompos` renders 22 breathers and numbered scenes from real sections |
| `case-studies.css` breather height | `var(--header-h)` | `app/globals.css:22` (`64px`) | ✓ | ✓ FLOWING |
| `CaseStudyCard` compact | `study` (title/product/summary/slug) | `relatedStudies(...)` in page (`:52`) | ✓ | ✓ FLOWING — compact drops only the blurb (`CaseStudyCard.tsx:21`) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Breathers + scenes render on a real study | `curl http://127.0.0.1:3477/case-studies/ompos` → count `chapter--breather`, `data-scene="sN"` | 22 breathers; `s0`–`s7…` in order | ✓ PASS |
| One h1, no duplicate ids, all anchors resolve | Same response parsed with python3 | 1 `<h1`; 24 ids, 11 `#anchors`, 0 missing | ✓ PASS |
| Index description length (154 chars per SUMMARY) | `node -e` on the description string | 154 | ✓ PASS |
| Splitter/planner unit suite | Orchestrator-observed final gate: `npx vitest run` 139 files / 2011 tests pass | Pass (includes `lib/case-study-reading.test.ts` + `lib/repos.test.ts` + `lib/tools.test.ts` after the backtick fix) | ✓ PASS (observed by the orchestrator) |
| Layout e2e on the final tree | Orchestrator-observed: case-study specs + `e2e/case-study-layout.spec.ts` widths | stage/hero/layout/case-study-stage 52 passed + 5 flaky (passed on retry), 2 environmental failures (see the phase 48 verification); `mobile-fit` 77/77 on the pre-hardening build | ✓ PASS (observed by the orchestrator) |

### Probe Execution

No phase-declared or conventional probe scripts for this phase. Skipped — not a migration/tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CSL-01 | aimee-49-01 | Section split at block boundaries; lists/tables/code/quotes whole; headings + colon paragraphs stick; no runts; breather between cards | ✓ SATISFIED | Truth 1 |
| CSL-02 | aimee-49-01 | Blog rhythm for measure/padding/gaps; longer page; density in one place | ✓ SATISFIED | Truth 2 |
| CSL-03 | aimee-49-01 | Object unobstructed at 1440x900 and 390x844; vh heights, CLS ≤ 0.1; no card covers object on desktop | ✓ SATISFIED | Truth 3 |
| CSL-04 | aimee-49-01 | Anchors land; one h1, unbroken heading order; FAQ/sources/related/PDF work; unique ids; every card reveals text | ✓ SATISFIED | Truth 4 |
| CSL-05 | aimee-49-01 | Vitest splitter/planner invariants over every published study; Playwright layout gate at 5 widths; tsc, lint, vitest, keyless build pass | ✓ SATISFIED | Test file exercises the corpus over published studies (`real content` describe reads `getProductCaseStudies()`); e2e spec covers 5 widths; orchestrator-observed final gates: `tsc` exit 0, `eslint` 0 errors, vitest 139/2011 pass, keyless `npm run build` exit 0 with 243 static pages |

All 5 PLAN-declared IDs match REQUIREMENTS.md's Phase 49 mapping (CSL-01..05). No orphaned requirements: no other IDs map to this phase.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| 8 phase files (`case-study-reading.ts`, `case-studies.css`, `Spine.tsx`, `CaseStudyCard.tsx`, both case-study pages, both specs) | `TODO/FIXME/XXX/TBD/PLACEHOLDER/not yet implemented/coming soon/placeholder`, `console.log` | — | None | Zero matches |

### Human Verification Required

None. The only human-sense items (visual feel of the breather rhythm, hero/mid-page breather look) were covered by orchestrator-read screenshots on the final build (case study hero and mid-page breather legible, engine unobstructed; mobile cards legible), and the mechanical criteria are all automated and green.

### Gaps Summary

No gaps. All 4 truths verified against the current tree with file:line evidence, all 4 PLAN artifacts and 3 key links wired, data flowing from the real markdown pipeline through the planner to numbered scenes and breathers (22 live on `/case-studies/ompos`), anchors/ids/h1 confirmed against the running production build, and the orchestrator-observed gates (tsc, eslint, vitest, full Playwright, keyless build, SEO crawl, Lighthouse, responsive audit) cited per assignment. The WR-01 duplicate-id defect from review is fixed in-tree (`uniqueId` in `lib/product-case-studies.ts:88-104` with regression test) and verified live (zero duplicate ids). Out-of-scope items from the SUMMARY (per-study overrides, blog breathers, CLS assertion in e2e, `content/case-studies/ompos.md` 404 citation, Tavus re-provision) remain explicitly deferred and do not gate.

---

_Verified: 2026-10-26T23:30:00Z_
_Verifier: Claude (gsd-verifier)_
