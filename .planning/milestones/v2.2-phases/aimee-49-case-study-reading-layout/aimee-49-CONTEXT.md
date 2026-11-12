# Phase 49: Case Study Reading Layout - Context

**Gathered:** 2026-10-26
**Status:** Code done; final verification evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss) and curated by the orchestrator from the owner's request and document-height measurements. Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that already ships.

<domain>
## Phase Boundary

Owner request (2026-10-26): "Our Case Study pages need to be more spaced out like our blog pages so we can see the 3D object here and there between paragraphs."

Baseline (HEAD 1338ff1): a case study was 20.8 viewports tall at 1440x900, every chapter exactly 125vh, with an average card height of 0.47vh of text. The stage sat behind long section-sized cards.

Close CSL-01 through CSL-05.

In scope: the reading splitter and planner, the case study page's chapter flow, the breather chapter, the case study CSS, the compact related card, the index page copy, and the guards (vitest for the splitter and planner, a Playwright layout spec at five widths). Planning records for this phase.

Out of scope: the rig and its choreography (phase 48); structured data, breadcrumb data and feeds (phase 50, whose page wiring lands in the same page file); mobile contrast and overflow tokens (phase 52); editing any study's words; any other page's layout.

</domain>

<decisions>
## Implementation Decisions

### What a 3D slot means here

- **D-01 [orchestrator]:** The engine is one sticky stage with chapter cards scrolling over it, so the owner's "3D object here and there between paragraphs" cannot be a canvas per slot. The equivalent is shorter cards plus empty breather chapters between them, where the stage shows alone. This replaces the per-slot canvases the original plan assumed.

### Splitting

- **D-02 [orchestrator]:** `lib/case-study-reading.ts` splits each section at block boundaries.
  - Never inside a list, table, `pre` or blockquote. A heading stays with the next block and a paragraph ending in `:` stays with its list. No runts: a short tail merges into the previous card and a short leading card into its lighter neighbour. A trailing heading or colon paragraph closes the section when nothing follows.
  - Words are counted from visible text only; media weighs in so an image-only block does not look empty.
  - `READING_DEFAULTS` = `targetWords` 120, `maxWords` 210, `minTailWords` 40. 120 words turns the 59 published sections into 78 cards; 210 words (1.75x the target) still fits one phone screen at 390x844.
  - Derived continuation ids never collide with another section's id; duplicate section ids are rejected.
  - Breather cadence is adaptive, `breatherCadence(cardCount)`: one after every card up to 9 cards, one more card per breather for every 4 further cards, capped at 4. A breather after every card stretched the 19-card study to 42 viewports; the cadence keeps it near 31.

### Layout

- **D-03 [orchestrator]:** The CSS lives in `app/case-studies/case-studies.css`, imported by the case study page and scoped with `.spine:has(.stage[data-rig="casestudy"])` so shared `.chapter` rules stay as they are on every other page.
  - Heights are viewport units (`svh` when supported), never content-driven, so a breather costs no layout shift.
  - Breather height `max(70svh, 100svh - 2 * (header + 48px) + 16px)` on desktop, plus 84px at 899px and below, sized so a card's text sits outside the viewport while the window is centred. Card chapters get `min-height: 80svh` on desktop.
  - The hero has `min-height: 100svh` on phones: the shared 110vh rule hid the breadcrumbs under the HUD.

### Page wiring

- **D-04 [orchestrator]:** The case study page builds one flow of beats: each card and each breather takes the next `beatScene`, sections and cards render through `Chapter`, breathers through the new `Breather` (an empty, `aria-hidden` chapter with `data-scene`), and the fixed scenes `faq`, `sources`, `related`, `download`, `back` follow. The page uses the shared `Breadcrumbs`, `SpinePage`'s `story` flag, `caseStudyMetadata`, `relatedStudies` and tool mentions from phase 50, and renders sources as links when they carry a `url`. Related studies use the compact `CaseStudyCard`.

- **D-05 [orchestrator]:** The legacy states `problem` and `toc` were deleted from `lib/rigs/states/casestudy.ts` once the page migrated to the scene contract; the contents list is a normal chapter now.

### Index copy

- **D-06 [orchestrator]:** The /case-studies index description went from 194 to 154 characters and its H1 and title are aligned ("Product case studies"), matching the title/description limits phase 50 enforces.

### Claude's Discretion

Card measure and padding inside the blog's rhythm, exact breather numbers inside D-03, and splitter heuristics inside D-02.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `components/Spine.tsx`: `SpinePage`, `Chapter`, `IntroChapter` and the new `Breather`. `SpinePage` takes `story`, which wraps the chapters in one `<article>`; chapters render `<section>`.
- `lib/case-study-stage.ts`: `beatScene`, `bayLabels`, `CASESTUDY_SCENES` (phase 48).
- `lib/product-case-studies.ts`: `ProductCaseStudy` with `sections` of `{ id, title, html }` that the planner consumes as `ReadingSection`.
- `components/CaseStudyCard.tsx`: the product card, with a `compact` variant for related studies.
- `components/PostCard.tsx` and the blog layout: the rhythm the page matches (card measure, padding, gaps).
- `e2e/stage.spec.ts`, `playwright.config.ts`: the e2e pattern.

### Integration Points
- `app/case-studies/[slug]/page.tsx` imports `../case-studies.css`, calls `planReading(sections)` and tags every chapter with `data-scene`.
- `app/case-studies/page.tsx`: the index copy.
- `lib/motion/spine.ts` reads `data-scene` and `data-chapter` to drive the stage; breathers carry the former but no card.

### Measured results (document height in viewports, 1440x900, before to after)
- autonogrammer 14.7 to 16.6, pumpgrok 20.8 to 22.6, hypergrok 22.8 to 25.0, ompos 26.8 to 30.7, purple-team 26.8 to 31.1; after only: faceless-desk 21.2, programming-desk 21.2 and recruitment-desk 20.7. The blog's bots-vs-agents is 23.4 for reference.
- Mobile 390x844: pumpgrok 19.2 to 21.5, ompos 29.2 to 32.3.

</code_context>

<specifics>
## Specific Ideas

- Planner output: `ReadingItem = ReadingCard | ReadingBreather`; a breather never follows the last card, and a single card has none.
- Exports: `splitBlocks(html)`, `chunkSection(html, options?)`, `planReading(sections, options?)`, `breatherCadence(cardCount)`, `READING_DEFAULTS`, types `ReadingOptions`, `ReadingSection`, `ReadingCard`, `ReadingBreather`, `ReadingItem`.

</specifics>

<deferred>
## Deferred Ideas

- Per-study overrides of `READING_DEFAULTS` (the density is configurable in one place today).
- Applying breathers to the blog's own long chapters (the blog already has them through its book engine).
- A layout-shift assertion in the Playwright spec: cumulative layout shift is recorded with the Lighthouse run in the phase VERIFICATION rather than asserted in e2e.

</deferred>

---

*Phase: 49-case-study-reading-layout*
*Context gathered: 2026-10-26*
