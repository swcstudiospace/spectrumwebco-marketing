---
phase: aimee-47-news-stage-parity
verified: 2026-10-18T23:10:00Z
status: passed
score: 8/8 must-haves verified
covered_files:
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-PLAN.md
  - .planning/phases/aimee-47-news-stage-parity/aimee-47-01-SUMMARY.md
  - app/globals.css
  - app/news/[slug]/page.tsx
  - app/news/news-pages.test.ts
  - app/news/news.css
  - app/news/page.tsx
  - components/news/NewsCard.tsx
  - e2e/fixtures/news/e2e-lead-story.md
  - e2e/fixtures/news/e2e-second-story.md
  - e2e/hero-clearance.spec.ts
  - e2e/stage.spec.ts
  - lib/content.ts
  - lib/motion/hud.ts
  - lib/motion/live.ts
  - lib/motion/spine.ts
  - lib/news-stage.test.ts
  - lib/news-stage.ts
  - lib/news.ts
  - lib/rigs/book.ts
  - lib/rigs/engine.ts
  - lib/rigs/kit.ts
  - lib/rigs/library.ts
  - lib/rigs/meta.ts
  - lib/rigs/news-rigs.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - lib/rigs/paper.ts
  - lib/rigs/states/paper.ts
  - lib/rigs/states/wire.ts
  - lib/rigs/wire.ts
  - package.json
  - playwright.config.ts
covered_digest: "v3:sha256:480cbbb985ba03ec50981bebb97ea0195971bc0b215cbafda0e0d844bfd22815"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 8/8
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 47: News Stage Parity Verification Report

**Phase Goal:** /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards
**Verified:** 2026-10-18T23:10:00Z
**Status:** passed
**Re-verification:** Yes — full regeneration against the current working tree (HEAD `cfc753f` plus the uncommitted phase tree). The prior `aimee-47-VERIFICATION.md` was hand-written without a digest; `covered_files` / `covered_digest` above are the verbatim CLI output over the covered set. No SUMMARY.md claims trusted; every truth below cites file:line evidence checked in this run.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | NST-01: /news/[slug] renders the Edition Stack (folded broadsheets, masthead with three desk tabs, photo frame, post tile, source clips), distinct from every other rig; /news keeps the Newswire Tower | ✓ VERIFIED | `lib/rigs/paper.ts:10-56` builds base, 8 sheets (`PAPER.sheets`, states/paper.ts:7), masthead + 3 `tab-<desk>` parts (`:40-44`), photo frame + post tile + source clips (`:46-60`); `lib/rigs/meta.ts:32,34,36` titles "Newswire Tower" / "Edition Stack" / "Dispatch Press" are pairwise distinct, "Book Engine" at `:19`; `app/news/[slug]/page.tsx:74` uses `rig="paper"`, `app/news/page.tsx:29` uses `rig="wire"`; `app/news/news-pages.test.ts:36,44` assert `data-rig="wire"` / `data-rig="paper"`; news-rigs test "states only pose built parts, show anchored labels and use defined formations" passes |
| 2 | NST-02: scene keys and labels mirror the blog; lead desk lights through `latest.<desk>` / `hero.<desk>`; up to 16 section labels; monotonic fan; unknown values fall back | ✓ VERIFIED | `lib/news-stage.ts:9-23` (`NEWS_DESKS`, `deskKey` whitelist, `deskScene` fallback to plain base); `lib/rigs/states/wire.ts:72` defines `latest.<desk>`, `lib/rigs/states/paper.ts:86-88` defines `hero.<desk>` with tab-lift pose; `PAPER.sections = 16` (states/paper.ts:7), `newsArticleLabels` slices to `sectionCount` with `SECTION_LABEL_MAX = 48` (news-stage.ts:25-27,75); `fanned(count, lift)` lifts sheets `count-1` and above by 0.22 (states/paper.ts:20-23); `stateFor` falls back to `table.hero` (states/index.ts:71-75); `lib/news-stage.test.ts` 24 tests (deskKey, deskScene fallback, clampLabel incl. surrogate pairs, deskCounts, index + article labels) pass; fan monotonicity tests in news-rigs.test.ts:83,98 pass |
| 3 | NST-03: no non-hero chapter intrudes the text column at 1280-1920 (≤ blog at 1024); hero orbit clears real line boxes at 1024-1920; labels stay on stage and off copy; mobile keeps stage-on-top | ✓ VERIFIED | `lib/rigs/news-stage-geometry.test.ts:62-67` viewports 1920/1440/1366/1280/1024, camera chain mirrors spine + viewport (`:97-113`: fov 24, canvas 66% from 34%, drifts 0/4/8/12); "news stage text overlap" suites (`:255-288`) assert zero intrusion ≥1280 and ≤ blog at 1024 — pass; hero framing via cameras not unit scale (wire `ring(3.25, 2.3, 0.26)`, paper `ring(2.8, 1.7, 0.22)`); `LABEL_EDGE = 8` clamp (spine.ts:25,302); e2e `hero-clearance.spec.ts:196-222` (wire hero, paper hero, worst-wrap title) + `stage.spec.ts:257-295` layout gates and 1280/1024 label sweeps — all in the orchestrator-observed 28/28 |
| 4 | NST-04: hero orbit is `ring()` at scale 1 with `ORBIT_MOVE` {6, 0.4}; bodies use `BODY_MOVE` {8, 0.5}, `BODY_SCALE` 0.72, centred, single size per hold, no `frac` wrap, ≤45° per keyframe; book/library value-identical | ✓ VERIFIED | Constants in `lib/rigs/kit.ts:19-21` (`ORBIT_MOVE = {frames: 6, reach: 0.4}`, `BODY_MOVE = {frames: 8, reach: 0.5}`, `BODY_SCALE = 0.72`); wire/paper orbit `moving` spread `ORBIT_MOVE` (wire.ts:103, paper.ts:64), all body formations spread `BODY_MOVE` with `BODY_SCALE` units; book/library consume the same constants (book.ts:93,102,107; library.ts:140,147,152); geometry "news stage motion family" + "blog motion parity" suites pass; news-rigs "news motion family" (centroid, wrap-free, ≤45°) passes |
| 5 | NST-05: click ping draws on the wire deck and stack base via opt-in `Rig.surface` (default 0); every news formation sits within ping reach; other rigs unchanged; rapid clicks safe | ✓ VERIFIED | `Rig.surface: number` (kit.ts:45), `surface: options.surface ?? 0` (kit.ts:248); wire passes `surface: WIRE.deck` (wire.ts:37), paper passes `surface: PAPER.base` (paper.ts:10); `live.ts:138` builds the raycast plane from `rig.surface`, `:199,214` draws rings/disc at `rig.surface + 0.02/0.03`; news-rigs "ping surface ... leaves every other rig on the floor" passes; geometry "turns units at most 45 degrees per keyframe and keeps them inside the ping reach" passes; e2e `stage.spec.ts:62-81` ping + rapid-click tests in the 28/28 |
| 6 | NST-06: news cards are product cards (spotlight, press, cut corners, arrow nudge); archive/next-story cards compact; desk chips use `.tag`; duplicated news CSS deleted | ✓ VERIFIED | `NewsCard.tsx:14-18` `cardClass` returns `product-card post-card news-card...` in all three variants, `--compact` for compact; `:37` desk chip is `span.tag`; `:35-44` shared `product-card__meta/index/name/blurb/more` structure with arrow-nudge svg; `grep news-chip|news-list` across news.css/NewsCard/pages returns nothing (exit 1); e2e `stage.spec.ts:124` card link + spotlight test in the 28/28 |
| 7 | NST-07: only post and end are dark on the article, sources stays blueprint, body chapters light; draft copy comes from `lib/content.ts` | ✓ VERIFIED | paper states: `post` has `dark: true` (`:59`), `sources` has `blueprint: true` (`:67`), `end` has `dark: true` (`:83`) — photo/story/faq/s0..s15 carry neither flag; news-rigs "keeps only the sources chapter on the blueprint stage" passes; news-pages.test.ts:56 "darkens only the post and end chapters and shows the draft copy when an X draft exists" passes; article renders `news.article.draftTitle/draftBody` (page.tsx:190-194) with draft media/text under `.news-draft__text` (`:195-205`), no new `dangerouslySetInnerHTML` on the draft path |
| 8 | NST-08: vitest covers derivation + geometry; Playwright covers render, ping, reduced motion, WebGL fallback, 404, cards, clearance/layout/label/scramble gates on bundled Chromium; tsc, lint, vitest, keyless build pass | ✓ VERIFIED | Derivation: `lib/news-stage.test.ts` (24 tests) + `app/news/news-pages.test.ts` (3 tests); geometry: `lib/rigs/news-stage-geometry.test.ts`; wiring/tone: `lib/rigs/news-rigs.test.ts` (12 tests) — this run: 4 files / 70 tests pass; e2e: render×4, ping×2, reduced motion, WebGL fallback, 404, cards, 5-width layout gates, label sweeps, scramble sinks (`stage.spec.ts`), hero clearance×3 (`hero-clearance.spec.ts`); `playwright.config.ts` has no `channel: "chrome"` (bundled Chromium 1248), `package.json:11-12` wires `test:e2e`/`build:e2e`; orchestrator-observed on this tree: tsc exit 0, eslint clean, vitest 102 files / 1541 passed, e2e 28/28, keyless `node scripts/build.mjs` exit 0 |

**Score:** 8/8 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/rigs/kit.ts` | `ORBIT_MOVE`, `BODY_MOVE`, `BODY_SCALE`; `Rig.surface` default 0 | ✓ VERIFIED | Exports at :19-21, :45, :248; substantive (360+ lines) and imported by wire/paper/book/library |
| `lib/rigs/paper.ts` | Edition Stack builder | ✓ VERIFIED | 100+ lines; sheets, masthead, tabs, photo, post, clips, 4 formations; consumed by rig registry |
| `lib/rigs/states/paper.ts` | `PAPER` + state table | ✓ VERIFIED | `PAPER` (8/16/base/fanStep/gap), `sheetY`, `MAST`, hero/photo/story/s0..s15/post/sources/faq/end + `hero.<desk>`; imported by `[slug]/page.tsx:16` |
| `lib/news-stage.ts` | Pure scene/label derivation | ✓ VERIFIED | No imports from motion/rigs; 6 exported functions + 2 constants; 24 unit tests |
| `lib/news-stage.test.ts`, `lib/rigs/news-stage-geometry.test.ts` | Derivation + overlap coverage | ✓ VERIFIED | 24 + geometry suites (states, motion family, text overlap, parity, surfaces); all pass |
| `lib/rigs/news-rigs.test.ts`, `app/news/news-pages.test.ts` | Wiring/tone + page binding | ✓ VERIFIED | 12 + 3 tests; all pass (Nyquist consolidation survivors) |
| `playwright.config.ts` + e2e specs under `npm run test:e2e` | E2E gate | ✓ VERIFIED with plan-drift note | Config uses bundled Chromium (no `channel`), `test:e2e: playwright test`; specs are `e2e/stage.spec.ts` + `e2e/hero-clearance.spec.ts` — PLAN names `e2e/news.spec.ts`, which does not exist (stale path, intent met; see note below) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `lib/motion/spine.ts` | wire + paper state tables | `stateFor` in `lib/rigs/states/index.ts` | ✓ WIRED | spine.ts:12 imports `stateFor`, :156 maps every Chapter scene; index.ts:71-75 resolves with hero fallback |
| `lib/motion/live.ts` | `lib/rigs/kit.ts` | `ping()` reads `Rig.surface` | ✓ WIRED | live.ts:138 plane from `rig.surface`, :199/:214 draw at `rig.surface + offset` |
| `app/news/[slug]/page.tsx` | `PAPER.sections` | `scene(k)` + `sectionCount` | ✓ WIRED | page.tsx:16 imports `PAPER`, :62 `s${min(k, sections-1)}`, :67 `sectionCount: PAPER.sections` — mirrors the blog's `BOOK.sections` binding |
| geometry test | spine + viewport camera chain | fov 24, canvas 66% from 34%, drift 0-12° | ✓ WIRED | geometry.test.ts:97-113 mirrors the production chain; same constants |
| `deskScene` / labels | pages → stage | `SpinePage rig + labels` | ✓ WIRED | index page `deskScene("latest", ...)` (:43), article `deskScene("hero", ...)` (:63) + `newsArticleLabels` (:65); wire `latest.<desk>` / paper `hero.<desk>` states exist |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `app/news/page.tsx` | `labels` | `newsIndexLabels({lead, moreCount, items, handle})` over real `stories` | ✓ FLOWING | Lead title, counts, `latest.<desk>` scene from live content module |
| `app/news/[slug]/page.tsx` | `labels` | `newsArticleLabels({item, sectionCount, heroCredit, postHandle})` over the story file | ✓ FLOWING | Section titles (clamped), photo credit, post handle, source count |
| stage labels | `data-text` | `clampLabel` (whitespace-collapsed, code-point-safe, 72/48 caps) | ✓ FLOWING | React-escaped; no `innerHTML` sink (scramble writes `textContent` in live/hud/spine) |
| ping telemetry | `ping · x .. z ..` | `scrambleText` over measured click coords + unit count | ✓ FLOWING | `textContent` tween (live.ts:256-259) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| News derivation + geometry + wiring + page tests | `npx vitest run lib/news-stage.test.ts lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts app/news/news-pages.test.ts` | 4 files, 70 tests passed (2.5s) | ✓ PASS |
| Full typecheck | `npx tsc --noEmit` (orchestrator-observed on this tree) | exit 0 | ✓ PASS (cited) |
| Full unit suite | `npx vitest run` (orchestrator-observed on this tree) | 102 files / 1541 passed | ✓ PASS (cited) |
| E2E: render 4, ping 2, reduced motion, WebGL fallback, 404, cards, layout gates 10, label sweeps 4, scramble sinks (`stage.spec.ts`); hero clearance 3 (`hero-clearance.spec.ts`) | `npm run test:e2e` (orchestrator-observed on this tree) | 28/28 passed | ✓ PASS (cited) |
| Keyless production build | `node scripts/build.mjs` after e2e (orchestrator-observed) | exit 0; `/news` static, no prerendered fixture story | ✓ PASS (cited) |

E2E and build were not re-run by this verifier per the assignment (e2e rebuilds `.next` with fixture stories; a clean production build is in place). Spec test names above are read from the spec files in this run; pass counts are the orchestrator-observed 28/28 on this exact tree.

### Probe Execution

No phase-declared or conventional `scripts/*/tests/probe-*.sh` probes apply to this stage-parity phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| NST-01 | aimee-47-01 | Edition Stack on /news/[slug], Newswire Tower on /news, distinct rigs | ✓ SATISFIED | Truth 1 |
| NST-02 | aimee-47-01 | Scene keys + labels mirror blog, desk lighting, 16 sections, monotonic fan, fallbacks | ✓ SATISFIED | Truth 2 |
| NST-03 | aimee-47-01 | Text clearance (column model + glyph line boxes + labels + mobile) | ✓ SATISFIED | Truth 3 |
| NST-04 | aimee-47-01 | Shared motion/size family, book/library value-identical | ✓ SATISFIED | Truth 4 |
| NST-05 | aimee-47-01 | Surface ping, formation reach, other rigs unchanged | ✓ SATISFIED | Truth 5 |
| NST-06 | aimee-47-01 | Product-card news cards, compact variants, `.tag` chips, CSS dedup | ✓ SATISFIED | Truth 6 |
| NST-07 | aimee-47-01 | Dark/blueprint matrix, draft copy from `lib/content.ts` | ✓ SATISFIED | Truth 7 |
| NST-08 | aimee-47-01 | Vitest + Playwright guards, bundled Chromium, all gates green | ✓ SATISFIED | Truth 8 |

All 8 PLAN-declared IDs match REQUIREMENTS.md's Phase 47 mapping (NST-01..08, all marked Complete). No orphaned requirements: no other IDs map to this phase.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| 12 phase files (`paper.ts`, `states/paper.ts`, `news-stage.ts`, `wire.ts`, `states/wire.ts`, `kit.ts`, `live.ts`, `spine.ts`, `NewsCard.tsx`, both news pages, `content.ts`, `news.ts`) | `TODO/FIXME/XXX/TBD/PLACEHOLDER/Not implemented/coming soon/not yet implemented` | — | None | Zero matches |
| Same UI/page set | `console.log` | — | None | Zero matches |
| PLAN artifact path `e2e/news.spec.ts` | Stale spec path (file does not exist) | ℹ️ Info | None — plan-drift only | Actual specs `e2e/stage.spec.ts` + `e2e/hero-clearance.spec.ts` satisfy the artifact intent (Playwright suite under `npm run test:e2e`); NST-08 wording already uses the real names. No code change needed; noted so a future reader does not hunt for the file |

### Owner Spot-Checks (optional, non-blocking)

- Feel of the hero orbit, fan and desk-tab lift on /news and an article.
- Desk colour choices on the tabs and the dark `post`/`end` chapters.

These are subjective and do not gate the mechanical criteria above, all of which are automated and green.

### Gaps Summary

No gaps. All 8 truths verified against the current tree with file:line evidence, all 5 PLAN artifacts and 4 key links wired, data flowing from real content through clamped labels to the stage, 70/70 news tests passing in this run, and the orchestrator-observed full gates (tsc 0, eslint clean, vitest 1541, e2e 28/28, keyless build 0) cited per assignment. Follow-ups from the SUMMARY (stale raycast bounding sphere, blog plinth ping, blog hero title overlap, 1024 shared-layout limit, UF-47-02) remain explicitly out of scope per D-11.

---

_Verified: 2026-10-18T23:10:00Z_
_Verifier: Claude (gsd-verifier)_
