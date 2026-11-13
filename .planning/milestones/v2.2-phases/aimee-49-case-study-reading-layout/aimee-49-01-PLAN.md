---
phase: aimee-49-case-study-reading-layout
plan: aimee-49-01
type: execute
wave: 2
depends_on:
  - aimee-48-01
files_modified:
  - lib/case-study-reading.ts
  - lib/case-study-reading.test.ts
  - app/case-studies/[slug]/page.tsx
  - app/case-studies/page.tsx
  - app/case-studies/case-studies.css
  - components/Spine.tsx
  - components/CaseStudyCard.tsx
  - e2e/case-study-layout.spec.ts
autonomous: true
requirements:
  - CSL-01
  - CSL-02
  - CSL-03
  - CSL-04
  - CSL-05
must_haves:
  truths:
    - Each section is split at block boundaries into shorter cards, never inside a list, table, code block or quote, a heading stays with its next block, a colon paragraph stays with its list and no card is a runt, with a breather between cards, per D-02.
    - The page uses the blog's measure, card padding and gaps, is longer than before at the same viewport, and the density is configured in one place (READING_DEFAULTS and breatherCadence), per D-02 and D-03.
    - In every breather the object is unobstructed at 1440x900 and 390x844, heights are viewport units so breathers add no layout shift, and no card covers the object on desktop, per D-03.
    - Contents anchors land on their section, the page keeps one h1 and an unbroken heading order, FAQ, sources, related studies and the PDF link work, ids are unique and every card reveals its text, per D-04 and D-05.
  artifacts:
    - lib/case-study-reading.ts exports READING_DEFAULTS, breatherCadence, splitBlocks, chunkSection and planReading.
    - components/Spine.tsx exports Breather and SpinePage takes a story flag.
    - app/case-studies/case-studies.css carries the reading rhythm scoped to the casestudy stage.
    - lib/case-study-reading.test.ts and e2e/case-study-layout.spec.ts hold the splitter, planner and layout invariants.
  key_links:
    - app/case-studies/[slug]/page.tsx feeds planReading(sections) output through beatScene (lib/case-study-stage.ts) into Chapter and Breather in components/Spine.tsx.
    - app/case-studies/case-studies.css reads --header-h from app/globals.css for the breather height.
    - lib/motion/spine.ts reads each chapter's data-scene, so a breather is a scene with no card.
---

<objective>
Space the case study pages out like the blog: shorter cards with empty breather windows between them, so the engine from phase 48 shows between paragraphs on desktop and on a phone. Purpose: close CSL-01 through CSL-05 without editing any study's words. Status: the code is done; the final verification evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-49-case-study-reading-layout/aimee-49-CONTEXT.md
@.planning/phases/aimee-48-case-study-engine-stage/aimee-48-CONTEXT.md
@lib/case-study-stage.ts
@lib/product-case-studies.ts
@components/Spine.tsx
@components/CaseStudyCard.tsx
@app/case-studies/[slug]/page.tsx
@app/case-studies/page.tsx
@app/globals.css
@lib/motion/spine.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Splitter and planner</name>
  <files>lib/case-study-reading.ts</files>
  <action>Create the pure module: `splitBlocks` (top-level blocks of a section's HTML, lists, tables, `pre` and blockquotes whole), `chunkSection` (cards of about `targetWords`, up to `maxWords`, heading and colon rules, tail and leading merges, media weight), `planReading` (lead cards, numbered chunks, collision-free derived ids, duplicate ids rejected, breathers by `breatherCadence` and never after the last card) and `READING_DEFAULTS` (120, 210, 40), per D-02. Reject options that cannot produce a sane plan.</action>
  <verify>
    <automated>npx vitest run lib/case-study-reading.test.ts</automated>
  </verify>
  <done>The plan is deterministic, keeps every block whole and never leaves more than four cards in a row without a breather.</done>
</task>

<task type="auto">
  <name>Task 2: Splitter and planner tests</name>
  <files>lib/case-study-reading.test.ts</files>
  <action>Cover block splitting, the heading and colon rules, tail and leading merges, huge tables and deeply nested lists kept whole, visible-text word counting, media weight, hr and comment attachment, option validation, id derivation and collisions, duplicate ids, the cadence steps (one up to nine cards, capped at four) and determinism, over the real published studies as well as synthetic sections, per CSL-05.</action>
  <verify>
    <automated>npx vitest run lib/case-study-reading.test.ts</automated>
  </verify>
  <done>Every published study plans without a split block, an empty card or an id collision.</done>
</task>

<task type="auto">
  <name>Task 3: Breather chapter and story wrapper</name>
  <files>components/Spine.tsx</files>
  <action>Add `Breather({ scene })`, an empty chapter with `data-scene` and `aria-hidden`, and a `story` prop on `SpinePage` that wraps the chapters in one `<article>`; `Chapter` and `IntroChapter` render `<section>` so a parser sees one document, per D-04.</action>
  <verify>
    <automated>npx eslint components/Spine.tsx</automated>
  </verify>
  <done>Existing pages that do not pass story keep a `<section>` wrapper, and breathers add no content to the accessibility tree.</done>
</task>

<task type="auto">
  <name>Task 4: Case study page flow and CSS</name>
  <files>app/case-studies/[slug]/page.tsx, app/case-studies/case-studies.css</files>
  <action>Rebuild the chapter flow: the intro, a contents chapter, then the `planReading` items as cards and breathers in reading order, each taking the next `beatScene`, followed by the fixed scenes `faq`, `sources`, `related`, `download` and `back`. Use `SpinePage` with `story`, the shared `Breadcrumbs`, `caseStudyMetadata`, `relatedStudies`, sources as links when they carry a `url`, and pass `bayLabels` to the stage. Add case-studies.css with the scoped breather height, card `min-height`, the phone adjustments and the phone hero height, per D-03 and D-04.</action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <done>The page emits only keys the scene contract defines, ids are unique, and no shared `.chapter` rule changes on any other page.</done>
</task>

<task type="auto">
  <name>Task 5: Compact related card and index copy</name>
  <files>components/CaseStudyCard.tsx, app/case-studies/page.tsx</files>
  <action>Give `CaseStudyCard` a `compact` variant for related studies (no blurb, `product-card--compact`), and shorten the index description to 154 characters with the title and H1 aligned as "Product case studies", per D-06.</action>
  <verify>
    <automated>npx eslint components/CaseStudyCard.tsx app/case-studies/page.tsx</automated>
  </verify>
  <done>Related cards are compact, and the index description is within the 120 to 160 range.</done>
</task>

<task type="auto">
  <name>Task 6: Playwright layout spec</name>
  <files>e2e/case-study-layout.spec.ts</files>
  <action>On /case-studies/ompos at 1440x900, 1280x800, 768x1024, 390x844 and 360x740: one h1, breathers between cards, no element outside the viewport, every card off the stage while a breather is centred, a contents link landing its heading in view, one scene per chapter and breather in reading order, and every card's text visible without scrolling to it, per CSL-03, CSL-04 and CSL-05.</action>
  <verify>
    <automated>npm run test:e2e -- e2e/case-study-layout.spec.ts</automated>
  </verify>
  <done>The spec passes at all five widths and fails when a card overlaps a centred breather or a chapter loses its scene.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Study markdown → section HTML → cards | Section HTML comes from the repository's own markdown pipeline and is split, never rewritten |
| Source `url` → link href | Frontmatter `url` values are validated as https by the loader (phase 50) before they reach a link |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-49-01 | Tampering | HTML injection through the splitter | medium | mitigate | The splitter only partitions the existing section HTML at block boundaries and adds no markup; cards render through the existing `Chapter` path with no new `dangerouslySetInnerHTML` source |
| T-49-02 | Tampering | Colliding ids breaking contents anchors | low | mitigate | `planReading` derives continuation ids that avoid every other section id and rejects duplicates |

</threat_model>

<verification>
Run once after all tasks land:
- `npx tsc --noEmit`
- `npm run lint`
- `npx vitest run`
- `npm run test:e2e`
- keyless `npm run build`

Cumulative layout shift at or under 0.1 is recorded with the Lighthouse run in the phase VERIFICATION; the e2e spec asserts the layout, overlap and anchors. The final evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator.
</verification>

<success_criteria>
CSL-01 through CSL-05 are met in code. Case study sections are shorter cards with breather windows between them, the page rhythm follows the blog, the object is visible between paragraphs at desktop and phone widths, and anchors, headings, FAQ, sources, related studies and the PDF link still work.
</success_criteria>

<output>
Create `.planning/phases/aimee-49-case-study-reading-layout/aimee-49-01-SUMMARY.md` when done
</output>
