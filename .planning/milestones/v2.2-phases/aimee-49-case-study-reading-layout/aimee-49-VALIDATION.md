---
phase: aimee-49-case-study-reading-layout
slug: case-study-reading-layout
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-26"
refresh_status: current_tree_reassessed_partial
refresh_task: Validate49 Nyquist refresh
refresh_correlation: validate49-2026-11-26
---

# Phase 49 — Nyquist validation

Coverage audit of plan `aimee-49-01` `must_haves` (CSL-01..CSL-05, `.planning/milestones/v2.2-REQUIREMENTS.md` lines 110–118; all five marked `[x]` shipped) against behavior tests on the **current tree** (HEAD `448276c`). There was no prior `aimee-49-VALIDATION.md` in this directory; the stale `aimee-49-VERIFICATION.md` (2026-11-12, `human_needed`, 1/5 truths fully verified) is superseded by this refresh for Nyquist coverage only — `verification.status` is `stale` (moved files: `app/case-studies/[slug]/page.tsx`, `app/case-studies/case-studies.css`, `app/case-studies/page.tsx`, `components/CaseStudyCard.tsx`, `lib/case-study-reading.ts`, `lib/product-case-studies.ts`, changed by phases 58–62 after the verifier last ran) and `nyquist_compliant` stays `false`: the vitest suite was re-run, but the Playwright layout gate, the visual breather check and the CLS/length measurements were not re-executed in this refresh, and human acceptance is still outstanding.

Fresh current-tree evidence (this refresh):

- `npx vitest run lib/case-study-reading.test.ts` → **1 file, 48/48 passed** (5.15 s). 33 `it(` cases plus `it.each` over 3 option sets in the `real content` block.
- Source re-read at HEAD: `READING_DEFAULTS` (120/210/40) and `breatherCadence` in `lib/case-study-reading.ts:26-50`; `Breather` (`aria-hidden`, `data-scene`, empty) and `story` flag in `components/Spine.tsx:14-27, 86-88`; breather/card heights in `app/case-studies/case-studies.css`; page flow (`planReading` → `beat`/`breather`, fixed scenes `faq`, `sources`, `related`, `download`, `back`) in `app/case-studies/[slug]/page.tsx:52-217`; index description (154 chars) in `lib/content.ts` `caseStudiesCopy`; `compact` in `components/CaseStudyCard.tsx:8-22`.
- Not re-run here: `npm run test:e2e -- e2e/case-study-layout.spec.ts` (needs a built server; out of scope for this refresh). `tsc`, lint and the keyless build were not re-run here either.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1, `node` project (`lib/**/*.test.ts`, `app/**/*.test.ts`, `scripts/**/*.test.ts`, `components/**/*.test.tsx`); @playwright/test on bundled Chromium |
| **Config file** | `vitest.config.mts`, `playwright.config.ts` (`testDir: "e2e"`, `baseURL` on a local webServer port) |
| **Quick run command** | `npx vitest run lib/case-study-reading.test.ts` |
| **Full phase command** | `npx vitest run lib/case-study-reading.test.ts && npm run test:e2e -- e2e/case-study-layout.spec.ts` (e2e not re-run in this refresh) |
| **Estimated runtime** | vitest about 5 s for this file; e2e is a multi-minute browser gate |

## Requirement Verification Map

| Req | Behaviour | Automated test | Status |
|-----|-----------|----------------|--------|
| CSL-01 | Each section split at block boundaries into shorter cards by `lib/case-study-reading.ts`. Lists, tables, `pre` and blockquotes never split; headings stay with the next block; a colon paragraph stays with its list; no runt cards (short tails merge into the previous card, short leads into the lighter neighbour; a section within 1.4× `targetWords` stays one card); a breather window sits between cards (`breatherCadence`, never after the last card of the planner). | `lib/case-study-reading.test.ts` > `splitBlocks` (6 tests: whole nested lists/tables/pre/quotes, quoted `>` in attributes, comments, unclosed elements, raw-text elements); > `real content` (`rebuilds every section with balanced chunks`, `only cuts between whole blocks`, `leaves no runt card except a whole short section`, `never ends a card on a heading or an introducing colon`, over every published study and blog post under 3 option sets); > `chunkSection` (`keeps a heading with the block after it…`, `merges a short tail…`, `merges a short leading card…`, `keeps one huge table whole`); > `planReading` (`plans unique ids…`, `yields more cards than sections…`); > `breatherCadence` (1 up to 9 cards, capped at 4). Re-run: 48/48. | ✅ green (unit re-run; owner reading of "breather between cards" vs adaptive cadence is manual — see below) |
| CSL-02 | Page uses the blog's rhythm (card measure, padding, gaps); page longer than before at the same viewport; density configurable in one place (`READING_DEFAULTS`, `breatherCadence`). | Single-source density: `READING_DEFAULTS`/`breatherCadence` in `lib/case-study-reading.ts:26-50`, exercised by the cadence and plan tests above. Scoped rhythm: `app/case-studies/case-studies.css` under `.spine:has(.stage[data-rig="casestudy"])` (card `min-height`, breather height, 560px wide-card cap from 900px). "Longer than before" rests on orchestrator measurements in `aimee-49-01-SUMMARY.md` (e.g. ompos 26.8→30.7 viewports at 1440x900) — not re-measured in this refresh. | ✅ green for single-source density and scoped rhythm (source + unit re-run); ⚠️ page length is historical measurement only |
| CSL-03 | In every breather the 3D object is unobstructed at 1440x900 and 390x844; breather heights reserved (viewport units) so CLS ≤ 0.1; on mobile the breather is sized so the object fills the stage band. | e2e `e2e/case-study-layout.spec.ts` > "keeps every card off the stage while a breather is centred" (per viewport, centres each `.chapter--breather` and asserts no `.chapter__inner` rect intersects `.stage__engine`). Heights are viewport units in `app/case-studies/case-studies.css` (`--case-breather: max(70vh, 100vh - 2*(header+48px) + 16px)`, 84px at ≤899px; `--header-h: 64px` in `app/globals.css`). Not re-run here. CLS was recorded by Lighthouse in the SUMMARY (0.082→0.001) and is not asserted in e2e. | ⚠️ present, not re-run (browser gate + lab measurement outstanding) |
| CSL-04 | TOC anchors land on their section; one h1; unbroken heading order (lead cards carry the h2, continuation cards only an eyebrow); FAQ, sources (links when a `url` is present), related studies and the PDF link work; ids unique; every card reveals its text. | e2e `e2e/case-study-layout.spec.ts`: "has one h1, breathers between the cards and no horizontal overflow" (5 viewports), "a contents link lands its section heading in view", "every card's text is visible without scrolling to it" (reduced motion at 1440x900 and 390x844). Static wiring re-read at HEAD: TOC `href="#${section.id}"` → `Chapter id={item.id}` (`page.tsx:80-102`), single `h1` from `IntroChapter` (`Spine.tsx:46`), `id="faq"` fixed chapter (`page.tsx:137`), sources as `target="_blank" rel="noopener noreferrer"` links only when `url` is present (`page.tsx:159-164`), `PdfDownloadLink` in the download chapter (`page.tsx:203-205`), planner rejects duplicate section ids and derives collision-free continuation ids (unit tests above). Not re-run here. | ⚠️ present, not re-run (browser gate outstanding) |
| CSL-05 | Vitest covers splitter and planner invariants over every published study; a Playwright gate covers layout at 5 widths; tsc, lint, vitest and the keyless build pass. | Vitest: re-run here, 48/48 (`npx vitest run lib/case-study-reading.test.ts`). Playwright: `e2e/case-study-layout.spec.ts` at 1440x900, 1280x800, 768x1024, 390x844, 360x740 (15 viewport tests + 1 beat-order test + 2 reduced-motion tests) — exists, not re-run here. tsc/lint/build: not re-run here; the phase SUMMARY records the historical gate totals. | ✅ green for the vitest leg (re-run); ⚠️ Playwright, tsc, lint, build not re-run |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 49-01-01 | 01 | 2 | CSL-01 | T-49-01 | Splitter only partitions existing section HTML at block boundaries, adds no markup; no new `dangerouslySetInnerHTML` source (the one at `page.tsx:111` is pre-existing, accepted in `aimee-49-REVIEW.md`) | unit | `npx vitest run lib/case-study-reading.test.ts` | ✅ | ✅ green (re-run 48/48) |
| 49-01-02 | 01 | 2 | CSL-01, CSL-05 | T-49-02 | Derived continuation ids avoid every other section id; duplicate section ids rejected (`planReading`) | unit | `npx vitest run lib/case-study-reading.test.ts` | ✅ | ✅ green (re-run 48/48) |
| 49-01-03 | 01 | 2 | CSL-04 | — | N/A | unit + e2e | `components/Spine.tsx` `Breather`/`story` re-read; e2e asserts empty `aria-hidden` breathers and one h1 (not re-run) | ✅ | ⚠️ present, not re-run |
| 49-01-04 | 01 | 2 | CSL-02, CSL-03, CSL-04 | T-49-02 | Page emits only keys the scene contract defines; one scene per card and breather in reading order | e2e | e2e "gives every chapter and breather its own beat, in reading order" (not re-run) | ✅ | ⚠️ present, not re-run |
| 49-01-05 | 01 | 2 | CSL-02, CSL-04 | — | N/A | unit + static | Index description re-measured at 154 chars (`lib/content.ts`); `CaseStudyCard compact` re-read (`components/CaseStudyCard.tsx`) | ✅ | ✅ green (re-measured) |
| 49-01-06 | 01 | 2 | CSL-03, CSL-04, CSL-05 | — | N/A | e2e | `npm run test:e2e -- e2e/case-study-layout.spec.ts` | ✅ | ⚠️ exists, not re-run |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Row accounting (6 rows): 3 re-run green (splitter/planner vitest ×2, index/card re-measurement), 3 present-but-not-re-run (browser gate). No failing test, no missing artifact, no broken key link was found on the current tree.

## Manual-Only Verifications

| Behaviour | Requirement | Why Manual | Test Instructions |
|-----------|-------------|------------|-------------------|
| The 3D object is actually seen between paragraphs in each breather, with no card text over it | CSL-03 | Visual judgement; the e2e gate asserts rect clearance against `.stage__engine`, not that the rendered object reads clearly | Open `/case-studies/ompos` at 1440x900 and 390x844 and `/case-studies/purple-team` at 1440x900. Scroll every breather: the engine must show alone, text readable |
| CLS ≤ 0.1 and the page is longer than the pre-phase baseline at the same viewport | CSL-02, CSL-03 | Lab measurement (Lighthouse, noisy machine); historical numbers predate phases 58–62 and were not reproduced here | Lighthouse lab run on a case study at HEAD; compare CLS and document height against the SUMMARY baseline column |
| Owner reading of CSL-01: adaptive cadence and whole short sections | CSL-01 | Wording admits two readings (VERIFICATION human item 4): (a) `breatherCadence` gives ompos (17 cards) a breather every third card and purple-team (19 cards) every fourth, so some adjacent cards have no breather; (b) a whole section up to 1.4× `targetWords` (168 words) stays one card and can fall below `minTailWords` (40) | Owner accepts the D-02 reading or records an override |
| Playwright layout gate at 5 widths | CSL-03, CSL-04, CSL-05 | Browser run needs a built server; out of scope for this refresh | `npm run test:e2e -- e2e/case-study-layout.spec.ts`; expect 18 tests to pass (one h1, breather clearance, anchors land in view, card text revealed) |

## Warnings

- **W-1 (CSL-02/CSS drift):** the CONTEXT D-03 card height (`min-height: 80svh`) no longer matches HEAD — `app/case-studies/case-studies.css` now sets `--case-card: 125vh` on desktop and `110vh` at ≤899px (phases 58–62 rhythm work), and the page flow gained a closing breather after the last card (`page.tsx:115`, page-added, planner still never emits one after the last card) plus a contact button beside the PDF link (`page.tsx:199-205`). The breather formula itself is unchanged. No behavior test pins these numbers, so this is a documentation drift, not a test failure.
- **W-2 (latent, pre-existing):** fixed `id="faq"` beside section-derived ids collides only if a section is titled "FAQ"; none exists in the published corpus. No test covers it.
- **W-3 (CSL-04):** the download chapter now pairs `PdfDownloadLink` with a "Talk to Spectrum Web Co" contact button (phase 50 wiring in the same file). The PDF link still works statically; its click was not exercised in this refresh.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags
- [x] Feedback latency < 10s for vitest (5.15 s for this file)
- [ ] `nyquist_compliant: true` — **not set**: the vitest leg is freshly green, but the Playwright gate, visual check and CLS/length measurements were not re-executed here, and `verification.status` is `stale`/`human_needed`.

**Approval:** not a current Nyquist pass. Fresh reassessment over HEAD `448276c` (vitest 48/48 re-run; e2e, visual, CLS and gate runs outstanding). There is no prior VALIDATION.md sign-off to supersede; `aimee-49-VERIFICATION.md` is untouched by this refresh.
