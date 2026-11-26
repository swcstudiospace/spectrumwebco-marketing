---
phase: aimee-47-news-stage-parity
plan: 01
subsystem: ui
tags: [news, stage, rigs, motion, e2e]
requires:
  - phase: "46"
    provides: shared stage, StageKit and blog reference rigs (book, library)
provides:
  - Edition Stack rig for /news/[slug] and a centred Newswire Tower for /news
  - Shared ORBIT_MOVE, BODY_MOVE, BODY_SCALE constants and opt-in Rig.surface ping plane
  - news-stage content binding (scene keys, desk keys, code-point-safe labels)
  - Playwright e2e suite on bundled Chromium with hero clearance and layout gates
affects: [phase-47]
actuals:
  tokens: 0
  tasks: 7
  commits: 0
tech-stack:
  added: ["@playwright/test ^1.64.1 (dev)"]
  patterns: [opt-in Rig.surface, camera framing over biased formations, textContent scramble sinks]
key-files:
  created:
    - lib/rigs/paper.ts
    - lib/rigs/states/paper.ts
    - lib/news-stage.ts
    - lib/news-stage.test.ts
    - lib/rigs/news-stage-geometry.test.ts
    - lib/rigs/news-rigs.test.ts
    - app/news/news-pages.test.ts
    - components/news/NewsCard.tsx
    - playwright.config.ts
    - e2e/stage.spec.ts
    - e2e/hero-clearance.spec.ts
    - e2e/fixtures/news/e2e-lead-story.md
    - e2e/fixtures/news/e2e-second-story.md
  modified:
    - lib/rigs/kit.ts
    - lib/rigs/engine.ts
    - lib/rigs/book.ts
    - lib/rigs/library.ts
    - lib/rigs/wire.ts
    - lib/rigs/states/wire.ts
    - lib/rigs/meta.ts
    - lib/motion/live.ts
    - lib/motion/hud.ts
    - lib/motion/spine.ts
    - app/globals.css
    - app/news/news.css
    - app/news/page.tsx
    - app/news/[slug]/page.tsx
    - lib/content.ts
    - lib/news.ts
    - .env.example
    - .gitignore
    - package.json
    - package-lock.json
key-decisions:
  - D-07 tightened to zero hero glyph overlap against live DOM line boxes at 1024-1920
  - Framing fixed in cameras and ring heights; distances, unit scale 1 and ORBIT_MOVE unchanged
  - Section labels capped at 48; lead/board label keeps 72
  - Scramble tweens write textContent, not innerHTML, in shared motion code
  - Playwright runs on its bundled Chromium 1248, not system Chrome
duration: 1 day
completed: 2026-10-18
---

# Phase 47 Plan 01 Summary

Branch `gsd/reverify-stale-phases`, base HEAD `cfc753f`.

## Built

- **Edition Stack** (`lib/rigs/paper.ts`, `lib/rigs/states/paper.ts`, `lib/rigs/meta.ts`) for /news/[slug]:
  - base mat, 8 folded sheets, masthead with 3 desk tabs and beacon, photo frame, post tile, source clips;
  - anchors masthead/photo/post/sources/faq/sec-0..15;
  - states hero, hero.ai/tech/web3, photo, story, s0..s15, post (dark), sources (blueprint), faq, end (dark);
  - monotonic fan via `fanned(count, lift)`: the sheet at count-1 and above lifts 0.22, so heights stay strictly increasing.
- **Newswire Tower** (`lib/rigs/wire.ts`, `lib/rigs/states/wire.ts`): centred formations; desk tabs tab-ai/tab-tech/tab-web3; states latest.ai/tech/web3; uplink helix radius 0.3..0.48 behind the back plate; desks orbit centre z 0.86, radius 0.36; surface = WIRE.deck 0.56.
- **StageKit** (`lib/rigs/kit.ts`, `lib/motion/live.ts`, `lib/rigs/engine.ts`, book.ts, library.ts): `ORBIT_MOVE` {6,0.4}, `BODY_MOVE` {8,0.5}, `BODY_SCALE` 0.72; opt-in `Rig.surface` (default 0) with ping rings and disc drawn on it. Book and library are value-identical; the engine rig has explicit surface 0.
- **Hero framing:** wire `ring(3.25, 2.3, 0.26)`, hero cam [24,-14,23,3.3]; paper `ring(2.8, 1.7, 0.22)`, hero cam [22,-18,19.5,3.2]; paper section cams[2] [40,-22,18.4,2.8], cams[5] [-14,-24,18.4,2.7], end [26,-12,21.8,3].
- **Labels:** wire board anchor [1.3,1.45,0.2], desk anchors [-1.45, row+0.12, 0.3]; `SECTION_LABEL_MAX = 48` for article section labels (`lib/news-stage.ts`); lead/board label keeps 72.
- **Content binding** (`lib/news-stage.ts`): `NEWS_DESKS`, `deskKey`, `deskScene`, `clampLabel` (code-point safe), `deskCounts`, `newsIndexLabels`, `newsArticleLabels`, used by `app/news/page.tsx` and `app/news/[slug]/page.tsx`. `lib/content.ts` holds news.stage and article.draftTitle/draftBody.
- **Cards** (`components/news/NewsCard.tsx`, `app/news/news.css`): product-card post-card news-card, `--lead`, compact archive/next cards; `.tag` chips; `badge` on the dark desks chapter; `.news-chip` and `.news-list` deleted.
- **Shared label placement** (value-identical for labels that already fit): `lib/motion/spine.ts` `LABEL_EDGE = 8` clamp keeps label x inside the host; `app/globals.css` `.stage-label { max-width: calc(100% - 16px) }`, `.stage-label i { flex: none }`, `.stage-label::after { min-width:0; overflow:hidden; text-overflow:ellipsis }`.
- **Security fix:** all four scramble tweens animate `textContent`, not `innerHTML`: `lib/motion/live.ts` (ping telemetry, label lock), `lib/motion/hud.ts` (chapter name), `lib/motion/spine.ts` (state name). Closes T-47-01 and UF-47-01.
- **Seams:** `lib/news.ts` `NEWS_CONTENT_DIR` env seam (e2e fixtures only), documented in `.env.example`; `.gitignore` adds /test-results/ and /playwright-report/.
- **Tests:**
  - `lib/news-stage.test.ts` (24 tests incl. the 48-cap boundary);
  - `lib/rigs/news-stage-geometry.test.ts` (scene resolution, motion family, column-model text overlap vs blog reference, blog moving entries equal the constants, rig surfaces);
  - `lib/rigs/news-rigs.test.ts` (12 tests): news stage wiring invariant (states pose only built parts, show only anchored labels, use defined formations), Edition Stack fan monotonicity and strict sheet stacking, no +x lean, centred hero orbit, no keyframe wrap jump, ping surface only on wire and paper, and an `article stage tone` check that keeps only the sources chapter on the blueprint stage (NST-07);
  - `app/news/news-pages.test.ts`: renders /news and the article against the e2e fixtures and checks the rig, the `latest.tech`/`hero.tech` binding, the ordered s0..sN scenes, the dark post/end only, and the draft copy.
- **Nyquist audit** (`aimee-47-VALIDATION.md`): found 8 coverage gaps and closed them with `lib/rigs/news-rigs.test.ts` and `app/news/news-pages.test.ts`. The orchestrator reviewed both against the repo test rules: it removed literal-constant, title and markup-class pins and replaced hardcoded part and anchor lists with the wiring invariant.
- **E2E:**
  - `@playwright/test` ^1.64.1 on bundled Chromium 1248; prerequisite `npx playwright install chromium`.
  - `playwright.config.ts`: port 3468, SwiftShader args, webServer = `npm run build:e2e` + next start with NEWS_CONTENT_DIR; scripts `test:e2e` and `build:e2e`.
  - Fixtures `e2e-lead-story.md` (Tech, 9 sections incl. `## Migrating <Plugin> hosts`) and `e2e-second-story.md`.
  - `e2e/stage.spec.ts`: render x4 (news, article, blog, blog post), ping x2, reduced motion, WebGL fallback, unknown slug 404, cards, layout gates for 2 pages x 5 widths (1920/1440/1280/1024/390, top and ch3), label sweep of every chapter at 1280 and 1024 for both pages, scramble sinks regression.
  - `e2e/hero-clearance.spec.ts`: projects the real rig hero units against live DOM line boxes at 1920/1440/1366/1280/1024 for /news, the article, and the article with the worst-wrap title "Interoperability frameworks standardise cross-chain messaging protocol".

## Deviations

1. **D-07 tightened.** Heroes get zero glyph overlap against live DOM line boxes at 1024-1920, not "<= the blog reference", because the user asked for no overlap with text. Non-hero chapters keep zero column-model intrusion at 1280-1920 and <= the blog at 1024. Labels must never leave the stage or cover copy. Recorded in CONTEXT D-07.
2. **Hero framing.** Ring heights and radii and the hero cam lift changed. Distances, unit scale 1 and ORBIT_MOVE are unchanged, so the motion and size family match the blog.
3. **Labels.** Board and desk anchors moved. Section labels are capped at 48 because 72-char labels covered copy at 1024 while the blog had none. The shared clamp and ellipsis exist because a 72-char board label was clipped mid-word at 390px.
4. **Security.** The scramble innerHTML sink fix went into shared motion code (`lib/motion/hud.ts`, `lib/motion/spine.ts`, `lib/motion/live.ts`); the security audit found it and it covers the blog too.
5. **e2e file names and browser.** Task 7 planned `e2e/news.spec.ts`, `e2e/blog.spec.ts` and `e2e-sample-story.md` on system Chrome. Delivered `e2e/stage.spec.ts` (covering blog render as the reference), `e2e/hero-clearance.spec.ts`, fixtures `e2e-lead-story.md` and `e2e-second-story.md`, on bundled Chromium. The plan's `files_modified` lists the delivered set; task text is unchanged. The card component landed at `components/news/NewsCard.tsx`.
6. **Bugs found by the new tests.** clampLabel split surrogate pairs (now code-point slicing). The env-example guard needed NEWS_CONTENT_DIR.
7. **Wave B geometry fixes:** engine rig `surface: 0` (tsc TS2741); desk chips `badge` on the dark chapter; uplink helix radius and desks orbit z/radius; fanned() lift monotonicity.

## Assumptions (non-blocking defaults)

- q1: the article identity is the Press Stack idea, implemented as the "Edition Stack".
- q2: mirror Blog detail, with no hash variant; variation comes from content structure (desk, sections, photo, post, sources).
- q3: scope is News only; findings on other pages are follow-ups.
- q4: add Playwright.

## Verification

Observed by the orchestrator on the final tree:

- `npx tsc --noEmit`: exit 0.
- `npx eslint` on every changed source and spec file: no issues.
- `npx vitest run`: 102 files, 1541 tests, all passed (baseline 98 files, 1471 tests).
- `npm run test:e2e`: 28 passed, 0 failed (4.2 min).
- Keyless build `node scripts/build.mjs`: exit 0. Run after e2e, so `.next` is a normal production build: `/news` is static with no prerendered fixture story under `/news/[slug]`.
- Column model (unit text-column intrusion px): non-hero news chapters 0 at 1280/1366/1440/1920; at 1024 news non-hero max wire 125 (desks) vs library 146, paper 125 vs book 132, paper end 101. Heroes at 1440/1366/1280/1024: wire 87/88/154/281 vs library 119/115/182/306; paper 90/91/157/284 vs book 128/123/190/312.
- Glyph level vs real DOM line boxes, 6px margin: news heroes clear at 1920/1440/1366/1280/1024 for /news, the fixture article (68 chars), a realistic 69-char title and the 70-char worst-wrap title; /news also clear at 14px. Blog reference heroes cross their own titles: library 10/0/8/33px and book 33/34/38/35px at 1440/1366/1280/1024. Bottom room (px, 1440/1366/1280/1024): wire 68/57/60/57, paper 74/62/65/62; book 63/53/56/53.
- Labels: no label/copy overlap for news at 1024, 1280 and all five screen widths; the blog had none at 1024 or 1280.
- Security: `aimee-47-SECURITY.md` SECURED, threats_open 0 (re-audit 2026-10-18; UF-47-02 accepted low).
- Code review: `aimee-47-REVIEW.md` 0 critical / 2 warnings / 2 info, all resolved (see its Resolution section).

## Follow-ups (D-11, out of scope)

- The live.ts raycast uses a stale InstancedMesh bounding sphere.
- Library and book ping rings draw under their plinths; they need an opt-in surface like wire and paper.
- Blog heroes cross their own titles (library 8-33px, book 33-38px at 1024-1440); the news framing method fixes it.
- Non-hero chapters of every rig intrude the text column at 1024 in the column model; a shared-layout limit, and news stays <= the blog.
- UF-47-02: `build:e2e` writes fixtures into `.next`. Accepted low; run the normal build after e2e.

## Unit 4C hardening addendum (Wave 4, SPE-34654 / SPE-35597)

Targeted hardening pass on the already-verified phase 47, per Wave 4 Unit 4C
(`.planning/wave-execution-plan.md`). No production-code change: the rigs, scene-key
binding, motion sizing, ping, cards and routing surveyed here were already in
place at the base verification; this pass only adds the two regression guards
the Unit 4C edge cases name plus one advisory hardening from the 2026-11-18
re-verification.

- **EC-06 / REG-06 (unknown slug → 404 controlled):** `app/news/[slug]/page.tsx`
  already sets `dynamicParams = false` and calls `notFound()` for an unknown
  slug; `e2e/stage.spec.ts` already covers the HTTP 404. New unit guard in
  `app/news/news-pages.test.ts`: an unknown slug rejects with `NEXT_NOT_FOUND`
  instead of crashing.
- **EC-43 / REG-42 (empty `/news/` → index empty state):** `/news/` resolves to
  `app/news/page.tsx`, which already renders the `empty` chapter
  (`news.empty.title` / `news.empty.body`) when the wire has no stories. New unit
  guard in `app/news/news-pages.test.ts`: with the wire empty the index still
  renders the `wire` rig and the `empty` scene with that copy.
- **Ping frame hardening (SC5 coincidental-reliance advisory):** the
  "rig surfaces" suite in `lib/rigs/news-stage-geometry.test.ts` now also
  asserts that the wire and paper `rig.root` transforms are identity, so the
  `surface` deck-top measurement and the plane `lib/motion/live.ts` draws on
  cannot silently diverge. No `root` transform is written anywhere in
  `lib/motion`, `lib/rigs` or `lib/engine` (verified by grep).
- **Surveyed unchanged (covered by the existing summary + 2026-11-18
  re-verification):** rig identity (wire = Newswire Ground Station, paper =
  Rotary Press), scene-key content binding with plain-scene fallback, zero
  non-hero text intrusion at 1280x800 / 1366x768 / 1440x900 / 1920x1080,
  landing-pair formation, click ping on the deck, product-card NewsCard classes,
  and dark only on post/end.
- **Owner decisions:** none newly complete. NST decisions stay as recorded in
  the 2026-11-18 re-verification (SC4 landing-pair supersession 2026-11-07,
  case-study floor q1/q6 2026-11-01) and the phase-63 rig redesign
  (owner-approved 2026-11-16); REQUIREMENTS.md wording updates remain an
  orchestrator item.
- **Verification:** gates skipped per assignment (edit only); the orchestrator
  runs the Unit 4C verify order (`npm run lint`, `npm test`, `npm run build`,
  `npm run test:e2e`) at wave end. The new guards are `app/news/news-pages.test.ts`
  (EC-43, EC-06) and `lib/rigs/news-stage-geometry.test.ts` (root identity).
