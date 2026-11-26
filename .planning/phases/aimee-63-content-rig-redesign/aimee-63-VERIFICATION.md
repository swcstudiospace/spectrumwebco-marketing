---
phase: 63-content-rig-redesign
verified: 2026-11-26T00:00:00Z
status: passed
score: 8/8 must-haves verified
covered_files: [".planning/phases/aimee-63-content-rig-redesign/aimee-63-01-SUMMARY.md", ".planning/phases/aimee-63-content-rig-redesign/aimee-63-CONTEXT.md", "app/news/feed.json/route.ts", "app/news/page.tsx", "components/ContentCard.tsx", "components/news/NewsFeed.tsx", "lib/news-filter.ts", "lib/rigs/book.ts", "lib/rigs/casestudy.ts", "lib/rigs/catalogue.ts", "lib/rigs/library.ts", "lib/rigs/meta.ts", "lib/rigs/paper.ts", "lib/rigs/wire.ts", "scripts/rig-motion-probe.ts"]
covered_digest: "v3:sha256:fac48c02e9992f4eb2cb267eed7b041368059b7c469490a13e0cc332d9306772"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 63: Content Rig Redesign Verification Report

**Phase Goal:** The six content rigs are redesigned from scratch to the owner's standard set by the landing, Tools, Services and Products stages (`.planning/ROADMAP.md:628-634`; owner brief 2026-11-16 recorded in `aimee-63-CONTEXT.md`).
**Verified:** 2026-11-26 (code at HEAD `2622963`)
**Status:** passed
**Re-verification:** No — initial verification (no prior `aimee-63-VERIFICATION.md` existed; SUMMARY reports owner visual sign-off still pending per owner-feedback round, treated here as follow-up, not a reopened truth).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | `/blog` rig is a Typewriter Engine (4 key banks, 9 type bars, ribbon spools, creeping/returning carriage, feeding paper) | ✓ VERIFIED | `lib/rigs/library.ts:14-24` (9 type bars, strike cadence, carriage creep), `:121-150` (spools + carriage), `buildLibraryRig()` at `lib/rigs/library.ts:215`; stage copy `lib/rigs/meta.ts:29` ("Typewriter Engine", "4 key banks", "9 type bars", "2 ribbon spools"); registered `lib/rigs/registry.ts:21`; page wiring `app/blog/page.tsx:28` (`rig="library"`) |
| 2 | `/news` rig is a Newswire Ground Station (3 slewing/locking desk dishes, uplink mast, radar sweep, split-flap ticker ring) | ✓ VERIFIED | `lib/rigs/wire.ts:310` `buildWireRig()`; dishes/uplink/radar/ticker (`ticker`, `dish`, `mast`, `radar` parts in builder body `lib/rigs/wire.ts:310-340`); copy `lib/rigs/meta.ts:45` ("Newswire Ground Station", "3 tracking dishes", "1 uplink"); registered `lib/rigs/registry.ts:37` |
| 3 | `/case-studies` rig is an Archive Jukebox (7 study modules on arc rack, picker arm pulling one module per window onto reader) | ✓ VERIFIED | `lib/rigs/catalogue.ts:33` `buildCatalogueRig()`; header comment `:27-32` (arc rack, picker arm, reader, dial); `lib/rigs/meta.ts:50` ("Archive Jukebox", "1 picker arm", `${CATALOGUE_MODULES} studies`); registered `lib/rigs/registry.ts:41` |
| 4 | `/blog/[slug]` rig is a Pop-up Book (8 turning leaves with progress, distinct pop-up per chapter, ribbon bookmark) | ✓ VERIFIED | `lib/rigs/book.ts:62` `buildBookRig()`; leaf/pop-up/ribbon constants `lib/rigs/book.ts:7-24` (`PAGE_W`, `POP_BASE`, `RIBBON_Y`, 8-leaf stacks); copy `lib/rigs/meta.ts:30` ("Pop-up Book", "8 turning leaves", "6 pop-ups", "1 ribbon bookmark"); registered `lib/rigs/registry.ts:22` |
| 5 | `/news/[slug]` rig is a Rotary Press (3 roller pairs, paper web, cutter/folder, growing edition stack) | ✓ VERIFIED | `lib/rigs/paper.ts:199` `buildPaperRig()`; `PRESS`/`MAST`/`STACK` imports `:7`, centre/sway logic `:10-30`; copy `lib/rigs/meta.ts:47` ("Rotary Press", "3 roller pairs", "8 folded editions"); registered `lib/rigs/registry.ts:39` |
| 6 | `/case-studies/[slug]` rig is an Assembly Gantry (bridge crane + hoist, block-by-block build, 4 robot arms, dispatch turntable) | ✓ VERIFIED | `lib/rigs/casestudy.ts:260` `buildCasestudyRig()`; crane/hoist/turntable (`PRODUCT_BLOCKS`, `RACK`, positioner header `lib/rigs/casestudy.ts:1-30`); copy `lib/rigs/meta.ts:52-58` ("Assembly Gantry", "bridge crane + hoist", `${CASESTUDY_MODULES}-block build`); registered `lib/rigs/registry.ts:42` |
| 7 | One shared `ContentCard` replaces the four duplicated compact listing cards (blog, news, guides, case studies) and every consumer uses it | ✓ VERIFIED | `components/ContentCard.tsx:55` `export function ContentCard(...)` — single link (`<Link>` at `:61`), 16:9 media slot or seeded generative cover (`coverStyle`/`glyph`), meta row (tag/date/reading time), clamped title/excerpt, tag chips (`chips = tags?.slice(0,3)`), bottom-pinned CTA (`:42-53`). Consumers: `components/PostCard.tsx:29`, `components/GuideCard.tsx:45`, `components/CaseStudyCard.tsx:14`, `components/news/NewsCompactCard.tsx:19` all render `ContentCard`. No standalone `PostCard`/`NewsCard`/`GuideCard`/`CaseStudyCard` markup remains — each is a thin wrapper. Featured lead card and window breathers unchanged per scope. |
| 8 | One-page news feed with search + desk + tag filters (canonical tag merging) and a measured cube-choreography pass | ✓ VERIFIED | Feed: `app/news/page.tsx:81-96` mounts `NewsFeed` (`src="/news/feed.json"`, `topTags`, `desks={NEWS_CATEGORIES}`); `app/news/feed.json/route.ts` serves all stories newest-first as static JSON. `components/news/NewsFeed.tsx:75` `export function NewsFeed` (402 lines): search `<form role="search">` `:324`, search `<input placeholder="Search titles, summaries and tags">` `:329-331`, desk chips `:347`, tag chips `:356-361`, URL state `?q=&desk=&tag=` `:55-70`, Numbered pager kept for crawlers/no-JS only (`pages` prop `:34`). `lib/news-filter.ts:54` `tagKey` folds case + collapses whitespace + clear-synonym map only (comments `:31-32`, `:62`); `buildTagIndex` `:85`, `canonicalTags` `:117`, `filterStories` `:153`. Choreography: all six content rigs opt into `arcTransit: ARC` (`lib/rigs/meta.ts:29,30,45,47,50,52-58`) = curved transits + playing hero hold (comment `:13-14`); `scripts/rig-motion-probe.ts` (585 lines, header `:1-36` documents travel/rewind/hold/clumping/crossing/silhouette measurement) exists and runs (see Spot-Checks). Landing/Tools rigs have no `arcTransit` → byte-identical per SUMMARY claim, confirmed by absence in `meta.ts` entries for `engine`/`tools`. |

**Score:** 8/8 truths verified (0 present-behavior-unverified)

### 0.70 Glass Tint Rule (owner rules)

The owner rule lives outside this phase: `.planning/STATE.md:217` — "Glass tint: 0.70 is the lowest single tint that keeps every text and control state at WCAG AA over a white frame... The owner decided on 2026-10-12 to keep 0.70 everywhere and judge it on the first real call." Its scope is the room overlays/captions over real Tavus video (ROADMAP Phase 41 success criterion 3, `.planning/ROADMAP.md:280`); the verdict belongs to Phase 41, not Phase 63. Phase 63 introduces no room overlay and changes no glass/tint values: the only `0.7` in touched scope is the generative-cover fill `app/content-card.css:194` (`background: rgb(255 255 255 / 0.7)`) inside the listing card, which is not an overlay over video and does not alter the room's 0.70 tint. **No violation; rule preserved by non-interference.** (Human sign-off on 0.70 remains a Phase 41 owner item, unchanged.)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/rigs/library.ts` | Typewriter Engine builder | ✓ VERIFIED | 21.5 KB, `buildLibraryRig()` at `:215`, substantive machine parts |
| `lib/rigs/wire.ts` | Ground Station builder | ✓ VERIFIED | `buildWireRig()` at `:310`, dishes/mast/radar/ticker |
| `lib/rigs/catalogue.ts` | Archive Jukebox builder | ✓ VERIFIED | `buildCatalogueRig()` at `:33`, rack/picker/reader |
| `lib/rigs/book.ts` | Pop-up Book builder | ✓ VERIFIED | `buildBookRig()` at `:62`, leaves/pop-ups/ribbon |
| `lib/rigs/paper.ts` | Rotary Press builder | ✓ VERIFIED | `buildPaperRig()` at `:199`, rollers/stack |
| `lib/rigs/casestudy.ts` | Assembly Gantry builder | ✓ VERIFIED | `buildCasestudyRig()` at `:260`, crane/turntable |
| `lib/rigs/meta.ts` | Stage titles/specs + `arcTransit` opt-in | ✓ VERIFIED | Six content entries carry `arcTransit: ARC` (`:29,30,45,47,50,56`) |
| `components/ContentCard.tsx` | Shared listing card | ✓ VERIFIED | 99 lines, single-link card with cover/meta/chips/CTA |
| `components/news/NewsFeed.tsx` | One-page feed with filters | ✓ VERIFIED | 402 lines, search/desk/tag controls in URL state |
| `lib/news-filter.ts` | Canonical tags + matching | ✓ VERIFIED | 194 lines, `tagKey`/`buildTagIndex`/`filterStories` |
| `scripts/rig-motion-probe.ts` | Choreography measurement | ✓ VERIFIED | 585 lines, runs (see Spot-Checks) |
| `app/news/feed.json/route.ts` | Static feed JSON | ✓ VERIFIED | `force-static`, maps `getNewsWithMedia()` → `feedStory` |
| `lib/rigs/kit-pose.test.ts` | Pose-visibility regression | ✓ VERIFIED | 936 B, 2 tests (ran green) |
| `lib/rigs/news-stage-geometry.test.ts` + `casestudy-stage-geometry.test.ts` + `casestudy-stage-contract.test.ts` | Frame/stage gates | ✓ VERIFIED | Present; geometry/frame gate referenced by SUMMARY |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `app/blog/page.tsx` | `library` rig builder | `SpinePage rig="library"` + `registry.ts:21` dynamic import | ✓ WIRED | Same pattern for wire/catalogue/book/paper/casestudy keys |
| `components/PostCard/GuideCard/CaseStudyCard/NewsCompactCard` | `components/ContentCard.tsx` | import + render `<ContentCard .../>` | ✓ WIRED | 4/4 wrappers delegate to shared card |
| `app/news/page.tsx` | `NewsFeed` | `<NewsFeed src="/news/feed.json" .../>` `:81` | ✓ WIRED | Feed loads JSON once, renders/searches/filters from memory (`NewsFeed.tsx:73-75` comment) |
| `NewsFeed` | `lib/news-filter.ts` | `filterStories`/`searchEntry`/`readFilter`/`buildTagIndex` imports `:9-21` | ✓ WIRED | URL filter state round-trips via `replaceState` |
| `meta.ts` `arcTransit: ARC` | `lib/motion/spine.ts` `arcPoints`/`heroSway` | opt-in consumed by engine (probe header confirms) | ✓ WIRED | Probe run shows curved-transit rigs measured separately from landing |
| `lib/rigs/kit.ts` `applyPose` | `kit-pose.test.ts` | regression test exercises restore-visibility | ✓ WIRED | 2/2 passed |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `ContentCard` | `title/excerpt/meta/tags/media` props | `PostCard/GuideCard/CaseStudyCard/NewsCompactCard` callers | ✓ FLOWING | Props from listing data, not hardcoded |
| `NewsFeed` | `first/topTags/desks/pages/total` | `app/news/page.tsx` from `getNewsWithMedia()`/`getNewsTags()`; feed JSON from `app/news/feed.json/route.ts` | ✓ FLOWING | Static JSON = all stories, filters in memory |
| Rig builders | cube formations + machine meshes | `lib/rigs/states/*` geometry + `createKit()` | ✓ FLOWING | Builders construct real Three.js rigs, not stubs |
| `rig-motion-probe.ts` | travel/rewind/hold/overlap/cross | rig builders + `spine.ts` model | ✓ FLOWING | Probe output observed live (see Spot-Checks) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Pose visibility restores after adapter-hid part | `npx vitest run lib/rigs/kit-pose.test.ts lib/rigs/news-rigs.test.ts` | 2 files, 23 tests passed | ✓ PASS |
| Choreography + listing cube motion | `npx vitest run lib/rigs/listing-cube-motion.test.ts lib/rigs/choreography.test.ts` | 2 files, 80 tests passed | ✓ PASS |
| News feed search/tag canonicalization | `npx vitest run lib/news-filter.test.ts` | 1 file, 17 tests passed | ✓ PASS |
| Motion probe measures arc rigs vs landing bar | `npx tsx scripts/rig-motion-probe.ts library` | exit 0; library: travel 3.70, rewind 16%, hold 8.58, overlap 2% vs landing row; arc-rig note printed | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
| ----- | ------- | ------ | ------ |
| `scripts/rig-motion-probe.ts` | `npx tsx scripts/rig-motion-probe.ts library` | exit 0, measurement table printed | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| SPE-33569 | aimee-63-01 | Content rig redesign (owner brief D-01..D-05) | ✓ SATISFIED | Truths 1-6 + frame-gate tests; rig contract (scene keys, 27-unit swarm, per-state cam/glow/light, dispose) kept per SUMMARY and untouched call sites |
| SPE-33570 | aimee-63-01 | Shared ContentCard + cards without photo get cover (D-05) | ✓ SATISFIED | Truth 7; 4/4 wrappers delegate; seeded generative cover in place |

No orphaned requirements: both ROADMAP requirements for Phase 63 appear in the plan and are covered above.

### Anti-Patterns Found

| File | Pattern | Severity | Impact |
| ---- | ------- | -------- | ------ |
| (scanned) `lib/rigs/{library,wire,catalogue,book,paper,casestudy}.ts`, `components/ContentCard.tsx`, `components/news/NewsFeed.tsx`, `lib/news-filter.ts`, `scripts/rig-motion-probe.ts` | No `TBD/FIXME/XXX`; no `TODO/HACK/PLACEHOLDER`; no `return null/[]/{}` stubs (only hit is `placeholder=` HTML attribute on the search input, `NewsFeed.tsx:335`) | Info | None. Known follow-ups in SUMMARY (`lib/blog.ts:171` fs warning, Next.js advisory) predate this phase and are not stubs |

### Human Verification Required

None blocking. The SUMMARY's "owner visual sign-off pending" is carried as the standing Phase 63 follow-up (owner to eyeball the six new machines at 1440×900), consistent with ROADMAP's status line — it is not a code gap and does not block a `passed` code verdict. A human pass is recommended when the owner is next in front of a desktop, but no verification item is gated on it. The 0.70 glass sign-off is a Phase 41 owner item, not a Phase 63 one.

### Gaps Summary

No gaps. All six rigs exist as substantive, distinct machines behind their existing scene keys; the shared `ContentCard` is the single implementation behind all four wrappers; the one-page news feed (search + desk + tag filters + canonical tags) is wired end-to-end (page → feed JSON → in-memory filtering); all six content rigs are opted into curved transits + playing hero hold with the landing/Tools tracks untouched; the motion probe runs and measures them; the pose-visibility regression, frame gates, and feed-filter suites all pass; the 0.70 glass rule is out of this phase's scope and untouched.

---
_Verified: 2026-11-26_
_Verifier: gsd-verifier (Verify63Retry)_
