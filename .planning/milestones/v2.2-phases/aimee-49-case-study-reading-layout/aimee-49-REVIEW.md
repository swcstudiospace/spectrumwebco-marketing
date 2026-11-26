---
phase: aimee-49-case-study-reading-layout
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 8
files_reviewed_list:
  - lib/case-study-reading.ts
  - lib/case-study-reading.test.ts
  - app/case-studies/[slug]/page.tsx
  - app/case-studies/page.tsx
  - app/case-studies/case-studies.css
  - components/Spine.tsx
  - components/CaseStudyCard.tsx
  - e2e/case-study-layout.spec.ts
findings:
  critical: 0
  warning: 2
  info: 3
  total: 5
status: issues_found
---

# Phase 49: Code Review Report

**Reviewed:** 2026-11-26 (code at HEAD `448276c`)
**Depth:** deep
**Files Reviewed:** 8
**Status:** issues_found

## Summary

Deep re-review at HEAD of the phase 49 source files named in
`aimee-49-01-SUMMARY.md` (the splitter/planner, the case study page flow and
CSS, the breather chapter, the compact card, the index page, and both test
suites), traced across the loader (`lib/product-case-studies.ts`), the scene
contract (`lib/case-study-stage.ts`) and shared components. The previous
review's WR-01 (duplicate section ids) is fixed and verified at HEAD. No
critical issues. Two latent warnings remain, both about section-id
reservations the planner and page never enforce.

## Warnings

### WR-01: Section ids are not reserved against the page's fixed ids

**File:** `app/case-studies/[slug]/page.tsx:137` (`id="faq"`, also lines 76
and 191 for `case-study-toc-heading` and `case-study-pdf-heading`)
**Issue:** `planReading` (`lib/case-study-reading.ts`) only guarantees that
section ids are unique among themselves. The page separately emits fixed ids
(`faq`, `case-study-toc-heading`, `case-study-pdf-heading`). The loader
drops body sections titled exactly `FAQ`/`Frequently Asked Questions`
(`lib/product-case-studies.ts` `FAQ_HEADING`), but a punctuation variant
such as `## FAQ?` does not match that filter while `slugify("FAQ?")` is
`faq`, so the planner's lead-card id and the FAQ chapter's id collide: two
`id="faq"` elements, and contents/FAQ anchors that jump to the first one
only. No published study has such a heading, so this is latent, not live.
**Fix:** reserve the fixed ids where section ids are made unique, e.g. seed
the `taken` set in `uniqueId` (`lib/product-case-studies.ts`) with
`["faq", "case-study-toc-heading", "case-study-pdf-heading"]`, or drop
punctuation-variant FAQ titles in `FAQ_HEADING`. Reserving is the smaller,
complete fix.

### WR-02: `planReading` accepts an empty section id and emits a broken anchor

**File:** `lib/case-study-reading.ts:445-486` (`planReading`)
**Issue:** Nothing rejects an empty (or whitespace-only) section `id`. The
loader derives ids from `slugify(title)`, which returns `""` for a title
made only of punctuation (`"???"`) or non-Latin characters, since it strips
everything outside `[a-z0-9]`. The planner then emits a lead card with
`id=""` and the contents list renders `href="#"`, which scrolls to the top
instead of the section. The duplicate-id guard passes (one `""` is not a
duplicate), and the continuation bump would produce `"-part-2"`, a
well-formed but meaningless id.
**Fix:** validate ids in `planReading` (throw `RangeError` on an empty id,
like it does for duplicate ids), or fall back to a positional id
(`section-${sectionIndex + 1}`) in the loader's `uniqueId` when `slugify`
returns empty. Throwing matches the planner's existing stance that unusable
input is a programming error.

## Info

### IN-01: `resolve()` accepts degenerate options it cannot plan from

**File:** `lib/case-study-reading.ts:364-378`
**Issue:** `resolve()` rejects only `targetWords <= 0`, `maxWords <
targetWords`, negative `minTailWords` and non-integer `breatherEvery`. A
`minTailWords` greater than `maxWords` (or `Infinity`) passes and makes
every card a "runt", so the merge loop collapses the whole section to a
single card; an `Infinity` `maxWords` makes splitting effectively
unbounded. Production calls pass defaults, so this is reachable only via
direct API misuse, and the planner's own contract lists only the four
validated constraints.
**Fix:** add `minTailWords <= maxWords` (and finite-value checks) to the
`resolve()` guard if the "reject options that cannot produce a sane plan"
contract is meant to hold for all inputs.

### IN-02: Sources list keys on `source.path`, which is not validated unique

**File:** `app/case-studies/[slug]/page.tsx:158` (`key={source.path}`)
**Issue:** The frontmatter schema requires `title` and `path` but no
uniqueness, so two sources with the same `path` produce duplicate React
keys. React renders the list regardless (a console warning only); there is
no known occurrence in the published corpus.
**Fix:** key on `${source.path}-${source.title}` or add a uniqueness
refinement to the sources schema.

### IN-03: No new injection source; two accepted trust-boundary notes carried

**File:** `app/case-studies/[slug]/page.tsx:111` (`dangerouslySetInnerHTML`),
`lib/case-study-reading.ts` (tokenizer behind `splitBlocks`)
**Issue:** Section HTML still reaches `dangerouslySetInnerHTML` without a
sanitizer, and the tokenizer is quadratic on unterminated tags. Both were
accepted in the earlier review (T-49-01): the HTML is a partition of the
repo's own `marked` output with no new source, and `marked` escapes
unterminated `<a ` so the pathological input is unreachable from rendered
markdown. No change at HEAD; recorded so the acceptance travels with this
refresh. No fix required.

## Prior findings re-verified at HEAD

- **WR-01 (duplicate section ids), fixed.** `uniqueId` is present in
  `lib/product-case-studies.ts:101-107` (first title keeps its plain id,
  later ones get `-2`, `-3`), and `lib/product-case-studies.test.ts:85-88`
  asserts `["faq", "faq-2", "faq-3"]` plus a non-throwing `planReading`.
  The planner still rejects duplicate ids by design.
- **IN-01/IN-02/IN-03 (earlier), accepted.** See IN-03 above; the quadratic
  tokenizer and unsanitized-HTML notes remain accepted under T-49-01.

## Verified clean

- **Splitter/planner core:** block-boundary splitting keeps lists, tables,
  `pre` and blockquotes whole; headings and colon lead-ins stay with the
  next block; runts merge into the lighter neighbour; a single block above
  `maxWords` stays whole; word counts come from visible text and media
  weighs `MEDIA_WEIGHT`; continuation ids are bumped off every section id
  (`a-part-2-2` case); a breather is never emitted after the last card.
- **Page flow:** every card and breather takes the next `beatScene` in
  reading order with unique React keys; `variant.beats = flow.length`
  matches the beat count; sources link only when they carry a `url`, with
  `rel="noopener noreferrer"`; the `story` flag wraps chapters in one
  `<article>`; `CASESTUDY_SCENES.hero` is `"hero"` and `beatScene` clamps
  at `CASESTUDY_MAX_BEATS`, so the e2e beat-order assertion holds.
- **CSS:** reading rhythm stays scoped behind
  `.spine:has(.stage[data-rig="casestudy"])`; heights are viewport units;
  `--header-h` exists in `app/globals.css`, so the breather formula
  resolves. The phone hero rule uses bare `100svh` without a `vh` fallback
  (graceful degradation on old browsers; info-level at most, not filed as
  a finding).
- **`CaseStudyCard` compact:** `excerpt={undefined}` is handled by
  `ContentCard`'s conditional render (`excerpt ? ... : null`).
- **Tests:** the vitest suite covers splitting, merges, whole tables and
  nested lists, visible-text counting, media weight, id collisions,
  option validation, cadence steps and determinism over the published
  corpus; the Playwright spec asserts one `h1`, breather clearance,
  anchors landing in view, beat order, and reveal coverage at five
  viewports plus reduced motion.

---
_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
