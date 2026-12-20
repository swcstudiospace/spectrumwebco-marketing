---
phase: 60-content-card-redesign-for-3x3-windows
verified: 2026-11-26T00:00:00Z
status: passed
score: 7/7 must-haves verified
covered_files: [".planning/phases/aimee-60-content-card-redesign-for-3x3-windows/aimee-60-01-SUMMARY.md", "app/blog/page.tsx", "app/case-studies/page.tsx", "app/content-card.css", "app/guides/page.tsx", "app/listing.css", "app/news/page.tsx", "components/CaseStudyCard.tsx", "components/ContentCard.dom.test.tsx", "components/ContentCard.tsx", "components/GuideCard.tsx", "components/PostCard.tsx", "components/news/NewsCard.tsx", "components/news/NewsCompactCard.tsx"]
covered_digest: "v3:sha256:8563ca927da3f505f9d3e50b2201ca31892f4eeefd40cceb3fb739f82fc335f3"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 60: Content Card Redesign for 3x3 Windows Verification Report

**Phase Goal:** Listing cards fit 3x3 windows: aligned rows, clamped title and excerpt, single link, focus ring, equal heights from 900px to 1920px (SPE-32672, ROADMAP.md:600-606)
**Verified:** 2026-11-26 at HEAD `2622963` — read-only audit, no source edits
**Status:** passed
**Re-verification:** No — initial verification (previous VERIFICATION.md did not exist; phase dir held only `aimee-60-01-SUMMARY.md`)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Compact cards have aligned rows and equal heights 900-1920px: flex-column card, footer pinned to bottom, grid items stretch to row height | ✓ VERIFIED | `app/content-card.css:16-18` (`.product-card.content-card { display: flex; flex-direction: column; }`), `:223-229` (`.content-card__foot { margin-top: auto; }` pins CTA baseline), `app/listing.css:23-25` (`.listing-grid__item > * { height: 100%; }` — cards stretch to row height). Title size comment `:112-113` bounds the 900-1920 range. |
| 2 | Title and excerpt are clamped (title 3 lines, excerpt 3 lines) and wrap only between words with a break-word fallback for unbreakable tokens | ✓ VERIFIED | `app/content-card.css:103-108` (both classes `-webkit-box` + `overflow: hidden`), `:110-123` (title `line-clamp: 3`, `text-wrap: balance`), `:125-132` (excerpt `line-clamp: 3`, `text-wrap: pretty`), `:22-25` (`overflow-wrap: break-word`, hyphenation deliberately off so words never split mid-word). |
| 3 | Blog, news, guides and case-study listings render titled compact cards (featured/lead/home variants unchanged) | ✓ VERIFIED | Blog: `app/blog/page.tsx:65` (`<PostCard compact />` in `ListingGrid`), featured stays full at `:42` (`compact={false}`). Guides: `app/guides/page.tsx:85` (`<GuideCard compact />`), featured default at `:68`. News: `app/news/page.tsx:59` lead is full `NewsCard`; archive goes through `NewsFeed` → `components/news/NewsFeed.tsx:260` (`<NewsCompactCard />` per story). Case studies: `app/case-studies/page.tsx:57` (`<CaseStudyCard />` unconditionally compact, `components/CaseStudyCard.tsx:12-20`). Titles flow in via `ContentCard` props (`components/ContentCard.tsx:78-80`, `id` + `.content-card__title`). |
| 4 | The 3x3 window pattern is respected: 3 columns at ≥900px, 2 columns when a window is narrower than 780px, 1 column on phone | ✓ VERIFIED | `app/listing.css:108-111` (`≥900px: repeat(3, minmax(0,1fr))`), `:29-31` (window is a size container `listing-window`), `:115-119` (`@container (max-width: 779px)` → `repeat(2, ...)`), `:136-140` (`≤899px` → single column). Narrow-window trigger is real: `app/news/news.css:548` caps news `--listing-width` at `min(1200px, 70vw)` on desktop, so 900-1114px screens do hit the 2-column path. Skeletons share the grid columns (`app/listing.css:219-229`). |
| 5 | Each card is a single link with no nested interactive elements, a visible focus ring, and a reveal-safe hover lift (translate, not transform) disabled under reduced motion | ✓ VERIFIED | `components/ContentCard.tsx:61-62` (one `<Link>` wraps the whole card; interior is `<span>`s only, `:63-96`), `:53-54` comment ("nothing inside it is interactive"). Case-study PDF link is a *sibling* of the card (`app/case-studies/page.tsx:56-58`), preserving one-link-per-card. Focus ring: `app/content-card.css:46-50` (`outline: 2px solid var(--neon)`, offset 4px). Hover: `:28-31` (`transition` on `translate`), `:39-43` (`translate: 0 -4px`), `:34-37` (`transform: none` so it never fights `reveal.ts`), `:279-286` (reduced-motion block sets `translate: none; scale: none`). |
| 6 | A news photo gets a 16/9 box reserved before load; the image is lazy; a story without a photo falls back to a designed cover so a row lines up | ✓ VERIFIED | `app/content-card.css:54-63` (`.content-card__media { aspect-ratio: 16/9; }`, reserved before load), `components/news/NewsPhoto.tsx:21` (`loading="lazy"` by default, `:23` `decoding="async"`). Fallback: `components/news/NewsCompactCard.tsx:27-35` (photo when present, `cover` otherwise), `components/ContentCard.tsx:63-70` (media slot or generative cover in the same reserved slot). |
| 7 | Case-study items keep equal card heights despite the PDF link beneath each card, and skeletons use the card's cut-corner shape | ✓ VERIFIED | `app/listing.css:124-133` (item becomes a 2-row subgrid at ≥900px, so cards fill one shared row and PDF links the next), `app/content-card.css:260-262` (`.case-study-entry { grid-template-rows: minmax(0,1fr) auto; }`), `app/listing.css:101-106` (PDF link surface aligned to the card inset). Skeletons: `app/listing.css:225-231` (`clip-path` cut-corner matching the card). |

**Score:** 7/7 truths verified (0 present-behavior-unverified)

### SUMMARY-vs-HEAD deviations (honest notes, non-blocking)

Two clauses in `aimee-60-01-SUMMARY.md` do not match HEAD code. Neither touches the roadmap goal ("clamped title and excerpt"), so neither blocks the verdict, but both are recorded so the SUMMARY is not quoted as code-true without qualification:

1. **"Excerpt clamped to 2 lines when there is a photo" — not present.** The only photo-specific rule is a gap tightening: `app/content-card.css:136-138` (`.has(> .content-card__media) { gap: 8px; }`). The excerpt clamp is unconditionally 3 lines (`:130-131`). The comment at `:134-135` even says "two lines of summary" — the comment describes intent the stylesheet does not implement. Roadmap requires clamped (not specifically 2-line) text, so Truth 2 stands; the 2-line clause is stale.
2. **"A story with no photo gets no empty slot" — inverted by design.** A photoless story renders a generative cover in the *same* reserved media slot (`components/news/NewsCompactCard.tsx:35`, `components/ContentCard.tsx:65-70`), which is what keeps photoless and photo cards aligned in a row. The cover is the documented alignment mechanism, not an empty slot. Truth 6 stands as written.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `app/content-card.css` | Compact flex-column card: meta, clamped title/excerpt, pinned footer, media slot, focus ring, hover/reduced-motion | ✓ VERIFIED (substantive, wired) | 286 lines; single source for `.content-card`. Imported by all card components. |
| `app/listing.css` | 3x3 windows, size container + 2-col fallback, case-study subgrid, cut-corner skeletons | ✓ VERIFIED | 305 lines; container `:29-31`, grid `:108-119`, subgrid `:124-133`, skeletons `:225-231`. |
| `components/ContentCard.tsx` | Shared single-link card rendering title, excerpt, meta, chips, footer | ✓ VERIFIED | 99 lines; one `<Link>` (`:62`), `aria-labelledby` to title (`:78`), title-named link test exists. |
| `components/PostCard.tsx` | `compact` renders `ContentCard`; default is the full featured card | ✓ VERIFIED | Compact branch `:28-43`, full branch `:45-63`. |
| `components/GuideCard.tsx` | `compact` renders `ContentCard`; default is the full featured card | ✓ VERIFIED | Compact branch `:43-59`, full branch `:61-72`. |
| `components/CaseStudyCard.tsx` | Always a `ContentCard`; summary omitted only for related lists | ✓ VERIFIED | 21 lines; `compact ? undefined : summary` (`:17`). |
| `components/news/NewsCard.tsx` | Compact non-lead renders `NewsCompactCard`; lead stays full | ✓ VERIFIED | Guard `compact && !lead` (`:26`), lead/full fallback `:28-58`. |
| `components/news/NewsCompactCard.tsx` | Compact news card with photo-or-cover media slot | ✓ VERIFIED | 38 lines; photo-or-cover branch `:27-35`. |
| `components/ContentCard.dom.test.tsx` | DOM test pinning title-named links | ✓ VERIFIED | Asserts 2 links, unique `aria-labelledby`, names = titles (`:51-67`). Existence/enumeration only — no suite re-run (orchestrator wave gate owns runs). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/blog/page.tsx:65` | `components/PostCard.tsx` (compact) | `ListingGrid cards={items.map(post => <PostCard compact />)}` | WIRED | Featured card stays non-compact (`:42`). |
| `app/guides/page.tsx:85` | `components/GuideCard.tsx` (compact) | `ListingGrid cards={...<GuideCard compact />}` | WIRED | Featured card default (`:68`). |
| `app/case-studies/page.tsx:57` | `components/CaseStudyCard.tsx` → `ContentCard` | `CaseStudyCard` inside `.case-study-entry` + sibling PDF link | WIRED | One link per card; PDF link is a sibling (`:56-58`). |
| `app/news/page.tsx` → `NewsFeed` | `components/news/NewsFeed.tsx:260` → `NewsCompactCard` | `stories.map(story => <NewsCompactCard />)` inside `ListingWindow` | WIRED | Lead story stays full `NewsCard` (`app/news/page.tsx:59`). |
| `components/*Card.tsx` | `app/content-card.css` | `@/app/content-card.css` import in `ContentCard.tsx:3`, `PostCard.tsx:6`, `GuideCard.tsx:7`, `CaseStudyCard.tsx:3`, `NewsCard.tsx:9`, `NewsCompactCard.tsx:5` | WIRED | Every compact card resolves to the same stylesheet; class `product-card content-card` set in `ContentCard.tsx:58`. |
| `.listing-grid` items | `ContentCard` output | `listing-grid__item > * { height: 100% }` (`app/listing.css:23-25`) + foot `margin-top: auto` | WIRED | Equal-height mechanism present; pixel equality across 900-1920px is a runtime layout property (SUMMARY claims Playwright measurements — not re-measured in this read-only audit). |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `ContentCard` title | `title` prop → `.content-card__title` | `post.title` / `guide.title` / `study.title` / `story.title` at each call site | Yes — real archive titles, no mock/hardcoded | ✓ FLOWING |
| `ContentCard` excerpt | `excerpt` prop → `.content-card__excerpt` | `post.description` / `guide.description` / `study.summary` / `story.summary`, conditionally rendered | Yes — omitted (not stubbed) when absent | ✓ FLOWING |
| `ContentCard` meta/chips | `meta`, `tag(s)`, `readingTime` | Dates, categories, tags from `lib/content`, `lib/blog`, `lib/guides`, `lib/news` | Yes — chips capped at 3 (`ContentCard.tsx:59`) | ✓ FLOWING |

### Behavioral Spot-Checks

Read-only gate: no suite runs (orchestrator owns them). Static enumeration only.

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Card links named by title alone | `grep` of `components/ContentCard.dom.test.tsx:51-67` (enumerated, not run) | Test asserts hrefs, unique `aria-labelledby`, names = titles | ✓ PRESENT (not executed here) |
| Clamp/focus/hover rules exist | `grep -n "line-clamp\|focus-visible\|translate" app/content-card.css` | `:121-122, :130-131, :46-50, :28-43, :279-286` | ✓ PRESENT |

### Probe Execution

No `probe-*.sh` declared by PLAN/SUMMARY for this phase — section not applicable.

### Requirements Coverage

| Requirement | Source | Description | Status | Evidence |
|-------------|--------|-------------|--------|----------|
| SPE-32672 | ROADMAP.md:601 | Listing cards fit 3x3 windows: aligned rows, clamped title/excerpt, single link, focus ring, equal heights 900-1920px | ✓ SATISFIED | Truths 1-7 above. (SPE-32672 has no REQUIREMENTS.md row; ROADMAP is its source of record. No orphaned REQUIREMENTS.md rows map to Phase 60.) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `app/listing.css` | 225 | Word "placeholder" in skeleton comment | ℹ️ Info | Not a stub — describes the skeleton element, which is fully implemented (`clip-path`, shimmer, reduced-motion off at `:229-248`). No `TODO`/`FIXME`/`XXX`/`TBD` in any phase file. No empty returns or hardcoded empty props in card components. |

### Human Verification Required

None. All criteria are verifiable in code at HEAD (static styles, class structure, call-graph wiring), and the assignment directs `passed` when criteria are met in code. The SUMMARY's Playwright measurements (equal heights, 1.50-viewport window) were not re-measured in this read-only audit; if the owner wants visual sign-off later, it lives outside this phase's code criteria.

### Gaps Summary

No gaps. The 3x3 compact-card system is present, substantive, and wired at HEAD: one shared `ContentCard`, four compact call sites across blog/news/guides/case-study listings, size-container window grid with the narrow-window 2-column fallback, subgrid case-study rows, single-link cards with focus ring and reveal-safe hover, 16/9 reserved media with a designed no-photo cover, and cut-corner skeletons. Two SUMMARY clauses (2-line photo excerpt; "no empty slot") are stale/inverted relative to HEAD — documented above as non-blocking deviations, not missing functionality.

---
_Verified: 2026-11-26 (HEAD 2622963)_
_Verifier: gsd-verifier (Verify60)_
