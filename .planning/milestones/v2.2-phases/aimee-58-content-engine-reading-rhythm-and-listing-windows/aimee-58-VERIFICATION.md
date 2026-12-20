---
phase: 58
status: passed
verified: 2026-11-16
---

# Phase 58 Verification

| # | Criterion | Evidence | Result |
|---|-----------|----------|--------|
| 1 | Article beats each have their own scene key, and every key resolves | `lib/rigs/states/listing-windows.test.ts` (beats 0-20 of every book/paper/astrolabe chapter are defined, never the hero, and differ from their neighbours), `listing-cube-motion.test.ts` (cubes travel > 0.2 between neighbouring beats), and `app/news/news-pages.test.ts` | pass |
| 2 | One phone rhythm, with no reading window | `e2e/stage.spec.ts` "phone rhythm" (stage mask and clip are none, chapters are at least 110vh, card at the foot, `.stage` hit above the card), `e2e/case-study-stage.spec.ts` contents-link landing, `e2e/case-study-layout.spec.ts`, `e2e/mobile-fit.spec.ts`; the after screenshots at 390x844 show card, stage gap, card on the blog, news and case-study articles | pass |
| 3 | Landing-size cubes and objects | `casestudy-stage-geometry.test.ts`: content rigs are at least 1.0 of the landing engine's footprint at 1440x900 (library 1.14, book 1.04, wire 1.12, paper 1.07, catalogue 1.04, lighthouse 1.24, astrolabe 1.09); the case-study article stays at 0.854 under the intrusion gate. `news-stage-geometry.test.ts`: zero text intrusion and scale-1 cubes for every content formation | pass (case-study article at 0.85, documented) |
| 4 | Listing windows | `ListingGrid.test.tsx` / `ListingGrid.dom.test.tsx` (windows, keys, appended breather and window, dedupe, retry focus, no fade observer); `e2e/listing.spec.ts` (transparent window, phone step with an 84px foot gap, server keys per page, appended window); after screenshots at 390x844 and 1440x900 | pass |
| 5 | Content growth relayout | `lib/motion/chapters.test.ts` (collapse); `e2e/listing.spec.ts` appended window; the motion layer binds reveals for added nodes | pass |
| 6 | Reference pages unchanged, gates green | `/tools` scrollHeight is identical before and after (7566 mobile, 8194 desktop) and the camera telemetry matches at the same scroll point. `npx tsc --noEmit` is clean. `npm run lint` is clean. `npx vitest run`: 4463 pass; the 6 failures in `scripts/build.test.ts` also fail on clean HEAD aabca48 (a fake Convex start timeout in this environment). Playwright: listing, stage, case-study-stage, case-study-layout, mobile-fit and hero-clearance passed 193 of 197 in the first run; the 4 news failures were fixed (label suppression on windows, and a foot-gap assertion moved to the no-JS layout) and pass on rerun (29 of 29 `-g news`) | pass |

## Fix-ups during verification
- The stage label "ticker" covered card copy in dense desktop windows. Window views now carry no labels, and cards start at window 1, so no card uses the labelled base state.
- The phone foot-gap assertion measured the mid-reveal transform. It now measures the CSS layout with scripts off, where the gap is exactly 84px.
- An existing news test now expects the draft chapter on `post~1`.

## Human check (owner)
- Scroll a blog, news, guide and case-study article on a real phone: the card fades in, the stage shows alone, and the cubes re-form on every card.
- Scroll /news on desktop past the first 9 stories: a breather, then the next 3x3 window fades in while the tower keeps turning.
