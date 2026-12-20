---
phase: 58
plan: aimee-58-01
type: execute
wave: 1
depends_on: []
autonomous: true
requirements: [CRR-01, CRR-02, CRR-03, CRR-04, CRR-05, CRR-06]
---

# Plan aimee-58-01: Content engine reading rhythm, landing-size stages and listing windows

<objective>
Blog, Guides, News and Case Studies, listings and articles, get the Tools/Services/Products reading rhythm (card, then stage-only gap, then card, with the reveal.ts fade), a new stage state on every card so the cubes follow the scroll like the landing page, landing-sized objects and cubes, and listings in 3x3 windows on desktop and one card per window on a phone, with infinite scroll adding windows.
</objective>

<requirements>
- CRR-01: Every blog, news and guides article chapter after the hero has a scene key different from its predecessor, and every key resolves to a defined rig state (beat views `{base}~{n}`).
- CRR-02: On a 390x844 phone, every spine page uses the Tools rhythm: no reading-window mask, cards at the foot of 110vh chapters, and case-study cards no longer collapsed.
- CRR-03: Content rigs draw body-formation cubes at scale 1, and each content rig's chapter-mean screen share at 1440x900 is at least the landing engine's, without text intrusion.
- CRR-04: Listings render windows of 9 cards (3x3 on desktop) separated by breathers. Every card carries a scene key (C2 formula). On a phone each card is a beat with the chapter rhythm. Cards fade only through reveal.ts.
- CRR-05: Infinite scroll appends a breather and a window per page. The spine rebuilds its timeline on height change, and appended cards get reveals.
- CRR-06: Tools, Services, Products and the landing page are unchanged. tsc, lint, vitest, the keyless build and the affected Playwright specs pass.
</requirements>

<tasks>
Wave 1 (parallel, file-disjoint):
1. U1 SpineRelayout: lib/motion/{spine,index,reveal}.ts plus the new lib/motion/chapters.ts and its test. Covers C3 (collapse), C4 (relayout and reveals for added nodes) and C5 (drop the mask in measureCopy).
2. U2 BeatViewsAndSize: lib/rigs/states/listing-windows.ts (C1, C2 cap), the state tables, unit scale 1, size tuning and the geometry tests.
3. U3 ArticleBeats: the new components/ArticleBeats.tsx and the blog, news and guides [slug] pages (C1 scene keys, intro beats, distinct post scenes).
4. U4 ListingWindows: ListingGrid, listing.css, the 8 listing pages, ListingGrid tests and e2e/listing.spec.ts (C2 windows, appended windows, single fade).
5. U5 PhoneRhythmCss: globals.css, news.css, case-studies.css, catalogue.css and the e2e specs that pinned the reading window (C5).

Wave 2 (orchestrator):
6. Verify: tsc --noEmit, eslint, vitest. After-screenshots at 390x844 and 1440x900 of /tools, /, every listing and one article per type, compared with the before set. Run the e2e specs listing, stage, case-study-layout, mobile-fit and hero-clearance. Corrective subagents for any gap.

Wave 3 (orchestrator):
7. SUMMARY, VERIFICATION, ROADMAP and STATE updates, then a commit (Refs SPE-32307…SPE-32313).
</tasks>

<verification>
- `npx tsc --noEmit`, `npm run lint`, `npm test`
- `node /tmp/shots/shoot.mjs` before and after contact sheets (throwaway)
- `npx playwright test e2e/listing.spec.ts e2e/stage.spec.ts e2e/case-study-layout.spec.ts e2e/mobile-fit.spec.ts e2e/hero-clearance.spec.ts`
</verification>
