# Phase 58: Content Engine Reading Rhythm and Listing Windows — Context

**Gathered:** 2026-11-16
**Status:** Ready for planning
**Source:** Owner request (2026-11-16) with an ultrathink plan (graph ut-7e4829efb4-5fbd06f0, Linear SPE-32307…SPE-32313). Discuss was answered from repository evidence plus the planner's recommended defaults; no question blocked.

<domain>
## Phase Boundary

Blog, Guides, News and Case Studies, listings and articles, get the reading rhythm of Tools, Services and Products and the scroll-anchored, landing-sized 3D motion of the landing page:

- An article reads one card, then a stage-only gap, then the next card, on desktop and on a phone, and every card moves the stage.
- A listing shows 3x3 windows of cards on desktop with a stage gap between windows, and one card per window on a phone. Infinite scroll keeps adding windows and the stage keeps following them.
- The content-engine objects and their cubes render at the landing engine's size.

Tools, Services, Products and the landing page do not change. Out of scope: card visual design, content, search or filtering, URL sync and automatic retry for the feed (the owner did not ask for them).
</domain>

<decisions>
## Implementation Decisions

### Evidence (from the read-only audit, 6 scouts, 2026-11-16)
- The reference rhythm: one card per `.chapter` (125vh desktop, 110vh phone, card bottom-aligned on a phone), scroll-scrubbed `passThrough` reveals from `lib/motion/reveal.ts` (opacity floor 0.9, y 42 → 0 → -30, blur on desktop fine pointers), one `data-scene` per chapter. `lib/motion/spine.ts` tweens camera and cubes into each chapter state over 0.75vh and plays a scroll-locked hold between chapters.
- Articles (blog/book, news/paper, guides/astrolabe) give each prose block its own chapter, but every block of a section shares `scene=s{k}`. A same-key transition is a no-op, so the cubes only drift. This is the "cubes barely move" symptom.
- On phones, the wire, paper, catalogue and casestudy rigs use the "reading window" (`app/globals.css` ~L2568-2616, `app/news/news.css` mobile rule, `lib/motion/spine.ts` `measureCopy` mask). The stage is masked to its top 66% above the cards, so it never shows between cards. Case-study cards also drop to `min-height: 0` on phones (`app/case-studies/case-studies.css`).
- Listings put every card in one chapter (`archive` / `all` / `catalogue-0`). Infinite scroll appends `<li>` items into that same `ul`. The per-window scenes (`addListingWindows`, `catalogueWindowScene`) exist but no page renders them. The feed's own IntersectionObserver fade (`.listing.is-armed`) duplicates `reveal.ts`, and appended cards never get a `reveal.ts` reveal.
- `startEngine` measures chapter offsets once, so content added later (infinite scroll, late images) leaves the timeline stale.
- Size: library, book, lighthouse and astrolabe body formations draw cubes at 0.45-0.8; the landing engine draws them at 1. The paper (about 3.3 tall), catalogue (short plinth at dist 24) and casestudy hero (dist 32) objects are smaller than the landing engine.

### Decisions
1. **Guides are included** in the 3D upgrade (planner default q1): lighthouse and astrolabe are treated like library and book.
2. **The latest/featured card stays** above the grid (q2). The grid pages exclude it exactly as today.
3. **Fade-out is reversible and uses the reference reveal unchanged** (q3). Cards and articles use `data-reveal` / `data-prose` through `reveal.ts`, with the same easing, opacity floor and y travel. The feed's separate `.is-armed` IntersectionObserver fade is removed (single source of truth).
4. **Article beats** (q4, repository evidence over the planner's hybrid default). Blog, news and guides keep the existing owner-approved one-block-per-beat chunking (`chunkSection` 1/1/0: a heading or a lead-in stays with its block, and lists, tables and code stay whole). Every beat gets its own scene key. Case studies keep `planReading` and breathers (phase 49) and get the phone rhythm fixed.
5. **One scene per beat.** A shared state helper derives beat views of a section state: the camera turned a step further and the formation cycling through the rig's body formations, with the section's label kept. The first beat of section k keeps `s{k}`; later beats use `s{k}.{b}` (capped). Every state the pages can emit exists, so no beat falls back to the hero.
6. **One phone rhythm for every spine page.** The reading-window mask is removed for wire, paper, catalogue and casestudy. The stage sits under the cards as on Tools, cards sit at the foot of 110vh chapters, and the case-study `min-height: 0` override goes.
7. **Listing windows.** The listing renders its cards in windows of 9: a wide chapter holding the 3x3 grid, with a viewport-height breather before each later window. Every card `<li>` carries its own `data-scene` (`{base}-{n}` from `listingWindowScene`, numbered across pages). On desktop, the three cards of a row share one offset; the spine collapses chapters that share an offset into one beat, so each row turns the stage. On a phone every card is one beat and gets the chapter rhythm (110vh, bottom-aligned). Listing chapter inners are transparent, so the gaps show the stage; the cards keep their own surfaces.
8. **Infinite scroll appends windows**: a breather plus a window chapter per fetched page, with its scene keys continuing the count. The crawlable pager, the skeletons, the inline error with Retry, the end state and the polite live region stay as they are.
9. **Spine relayout.** `startEngine` watches the spine's height with a debounced ResizeObserver and rebuilds the scroll timeline from fresh chapters, offsets and states whenever the height changes. The rig, viewport, WebGL context and intro stay in place. Reveals register for nodes added under the spine (MutationObserver inside the motion scope), so appended cards fade like server cards. On reference pages nothing grows, so their timelines are built exactly as before.
10. **Size parity.** Body formations of library, book, lighthouse and astrolabe draw cubes at scale 1, like the landing engine and the news rigs. The paper, catalogue and casestudy cameras or object scales are tuned until each rig's chapter-mean screen share is at least the landing engine's at 1440x900. The text-intrusion and phone-fill gates in the geometry tests still hold.
11. **Out of scope** (not requested): `?page=` URL sync, sessionStorage scroll restore, and automatic retry with backoff. The existing `/…/page/N` routes remain the crawlable pagination.

### Claude's Discretion
- Exact beat-view turn step and formation cycle per rig, within the existing choreography constraints (≤45° per keyframe, centred, no frac wrap).
- The beat-view cap per section (the state count must stay small).
- The test updates needed where a test pinned the old reading window or the old unit scales.
</decisions>

<canonical_refs>
## Canonical References
- `components/Spine.tsx`: SpinePage, Chapter, Breather, Outro
- `lib/motion/spine.ts`, `lib/motion/reveal.ts`, `lib/motion/index.ts`
- `lib/rigs/states/listing-windows.ts`, `lib/rigs/states/{book,paper,astrolabe,library,lighthouse,wire,catalogue,casestudy}.ts`, `lib/rigs/meta.ts`
- `lib/rigs/{book,library,lighthouse,astrolabe,paper,catalogue,casestudy}.ts`
- `components/listing/ListingGrid.tsx`, `app/listing.css`, `lib/listing-pages.ts`
- `app/{blog,news,guides}/[slug]/page.tsx`, `app/case-studies/[slug]/page.tsx`, `lib/case-study-reading.ts`, `lib/case-study-stage.ts`
- `app/{blog,news,guides,case-studies}/page.tsx` and `page/[n]/page.tsx`
- `app/globals.css`, `app/news/news.css`, `app/case-studies/{case-studies,catalogue}.css`
- Tests: `lib/rigs/*geometry*.test.ts`, `lib/rigs/listing-cube-motion.test.ts`, `lib/rigs/states/listing-windows.test.ts`, `components/listing/ListingGrid*.test.tsx`, `e2e/listing.spec.ts`, `e2e/case-study-layout.spec.ts`, `e2e/stage.spec.ts`, `e2e/mobile-fit.spec.ts`
- Skill: motion-playbook (anime.js v4 + three adapter patterns; no second animation convention)
</canonical_refs>
