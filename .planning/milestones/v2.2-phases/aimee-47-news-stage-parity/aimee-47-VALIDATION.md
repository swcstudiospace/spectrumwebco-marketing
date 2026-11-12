---
phase: aimee-47-news-stage-parity
slug: news-stage-parity
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-18"
---

# Phase 47 — Nyquist validation

This is a state B reconstruction from `aimee-47-CONTEXT.md`, `aimee-47-01-PLAN.md`, `aimee-47-01-SUMMARY.md`, `aimee-47-REVIEW.md` (resolved), `aimee-47-SECURITY.md` (SECURED) and the orchestrator's gate results on the final tree.

The audit found automated-coverage gaps in NST-01, NST-02, NST-04, NST-05, NST-06 and NST-07. The orchestrator then consolidated the auditor's first gap tests under the repo's test rules: copy pins and incidental pins were dropped, and an invariant and a blueprint-tone test were added. The surviving tests are `lib/rigs/news-rigs.test.ts` (12 tests) and `app/news/news-pages.test.ts` (3 tests). Clauses whose pins were dropped are listed under Manual-Only. No product code was changed.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest ^5.0.3 (node project, `lib/**/*.test.ts`, `app/**/*.test.ts`); @playwright/test ^1.64.1 on bundled Chromium 1248 |
| **Config file** | `vitest.config.mts`, `playwright.config.ts` (port 3468, SwiftShader, webServer `npm run build:e2e` + `next start` with `NEWS_CONTENT_DIR`) |
| **Quick run command** | `npx vitest run lib/news-stage.test.ts lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts app/news/news-pages.test.ts` |
| **Full suite command** | `npx vitest run && npm run test:e2e` (run `node scripts/build.mjs` after e2e; see UF-47-02) |
| **Estimated runtime** | vitest about 9 s; e2e about 4.2 min |

## Gate evidence

- `npx vitest run` before the audit, observed by the orchestrator: 100 files, 1526 tests passed.
- `npx vitest run` on the final tree after consolidation, observed by the orchestrator: 102 files, 1541 tests passed (1526 plus 12 plus 3); eslint clean.
- `npm run test:e2e`, observed by the orchestrator: 28 passed, 0 failed. The auditor did not rerun it because e2e rebuilds `.next` with fixtures.

## Requirement Verification Map

| Req | Behaviour | Automated test | Status |
|-----|-----------|----------------|--------|
| NST-01 | /news/[slug] renders the Edition Stack: folded sheets, a masthead with 3 desk tabs, a photo frame, a post tile and source clips. It is distinct from every other rig. /news keeps the Newswire Tower. | `app/news/news-pages.test.ts` > "/news" > "keeps the Newswire Tower and lights the lead story's desk" (`data-rig="wire"`), and > "/news/[slug]" > "renders the Edition Stack with the desk hero and one scene per section" (`data-rig="paper"`). `lib/rigs/news-rigs.test.ts` > "news stage wiring" > "%s states only pose built parts, show anchored labels and use defined formations" (wire, paper): every part a state poses (sheets, masthead, `tab-<desk>`, photo, post, clips) exists on the rig, and every label a state shows has an anchor. `lib/rigs/news-stage-geometry.test.ts` > "paper desk heroes differ from the plain hero by their tab pose". e2e `e2e/stage.spec.ts` > "render" > "/news boots the engine stage" and "/news/e2e-lead-story boots the engine stage" (aria-hidden canvas, clean console). | ✅ green; "distinct from every other rig" is review-only (see Manual-Only) |
| NST-02 | Scene keys and labels mirror the blog. The index shows the lead title, "N more stories", per-desk counts and `latest.<desk>`. The article shows up to 16 section labels, `hero.<desk>`, and the photo, post, sources and FAQ labels. The fan is monotonic. Unknown values fall back. | `lib/news-stage.test.ts`: `deskKey` (2), `deskScene` "suffixes the base scene…" / "falls back to the plain base scene…", `clampLabel` (6, including surrogate pairs), `deskCounts`, `newsIndexLabels` (5), `newsArticleLabels` (7, including "labels at most sectionCount sections" and the 48-character `SECTION_LABEL_MAX` cap). `lib/rigs/news-stage-geometry.test.ts` > "news stage states" (every scene key has its own state; `latest.<desk>` differs from `latest`). `lib/rigs/news-rigs.test.ts` > "news stage wiring" (every state label, `sec-0`..`sec-15` included, is anchored). `lib/rigs/news-rigs.test.ts` > "Edition Stack fan" > "fans further through the article and never folds a sheet back from s0 to s15" and "keeps every sheet above the one below it in every article scene" (guards the `fanned()` lift fix). `app/news/news-pages.test.ts`: the real pages emit `latest.tech`, `hero.tech` and an ordered `s0..sN`. | ✅ green |
| NST-03 | No cube in the text column for non-hero chapters at 1280/1366/1440/1920. At 1024 the cubes stay at or under the blog. Hero units clear the real line boxes at 1024-1920, including a 70-character title. Labels stay on the stage and off the copy. Mobile keeps stage-on-top. | `lib/rigs/news-stage-geometry.test.ts` > "news stage text overlap": for each of 1920x1080, 1440x900, 1366x768 and 1280x800, "%s chapters keep clear of the text column" and "%s hero intrudes no more than the %s hero". At 1024x768, "%s chapters intrude no more than %s chapters" and the hero check. e2e `e2e/hero-clearance.spec.ts` > "hero copy clearance": "wire hero units never cross /news copy", "paper hero units never cross article copy", "paper hero units never cross a worst-wrap article title". e2e `e2e/stage.spec.ts` > "screens": `news` / `e2e-lead-story` at 1920x1080, 1440x900, 1280x800, 1024x768 and 390x844 (layout gates at the top and at ch3); "label sweep news / e2e-lead-story at 1280x800 / 1024x768". | ✅ green; mobile stage-on-top is manual (see below) |
| NST-04 | The hero is `ring()` at scale 1 with `ORBIT_MOVE` {6, 0.4}. Body formations use `BODY_MOVE` {8, 0.5} and `BODY_SCALE` 0.72, are centred, keep one size, have no frac wrap and turn at most 45° per keyframe. Book and library use the constants, value-identical. | `lib/rigs/news-stage-geometry.test.ts` > "news stage motion family" (wire, paper): "orbits on the hero with the blog's orbit timing at full scale", "moves every body formation with the blog's body timing at body scale", "turns units at most 45 degrees per keyframe and keeps them inside the ping reach". "blog motion parity" > "keeps the book and library on the shared orbit and body timings". `lib/rigs/news-rigs.test.ts` > "news motion family" (wire, paper): "keeps every formation off the +x side the old stages leaned to" (centroid x < 0.4), "centres the hero orbit on the rig" (centroid within 0.05), "moves every unit without a wrap jump between keyframes" (≤ 1 world unit per keyframe). | ✅ green; see W-1. The {6, 0.4}, {8, 0.5} and 0.72 literals are not pinned: the tests prove that news and blog share one constant set, not the numbers in it |
| NST-05 | The ping draws on the wire deck and the stack base through opt-in `Rig.surface` (default 0). Every formation is within ping reach. Other rigs are unchanged. Rapid clicks keep the shared behaviour. | `lib/rigs/news-stage-geometry.test.ts` > "rig surfaces" > "rests news units on their decks and blog units on the floor"; reach check in "turns units at most 45 degrees…". `lib/rigs/news-rigs.test.ts` > "ping surface" > "lifts the ping only on the news rigs and leaves every other rig on the floor" (all 33 rigs built through `loadRig`). e2e `e2e/stage.spec.ts` > "ping" > "/news pings on click and survives rapid clicks" and "/news/e2e-lead-story pings on click and survives rapid clicks". | ✅ green; visual ring height is manual (see below) |
| NST-06 | News cards are product cards (spotlight, press, cut corners, arrow nudge). Archive and next-story cards are compact. Desk chips use `.tag`. The duplicated CSS is deleted. | e2e `e2e/stage.spec.ts` > "news cards link stories and share the pointer spotlight" (`a.product-card.news-card.news-card--lead`, `product-card--compact` on the second story, `--sx` set on hover). | ✅ green for the product-card and compact classes and the spotlight; the `.tag` chips, the CSS deletion and the press/cut/nudge effects are manual or review-only (see below) |
| NST-07 | The article's dark scenes match the blog: only post and end are dark, and body chapters are light. Sources stays blueprint. The draft copy lives in `lib/content.ts`. | `app/news/news-pages.test.ts` > "/news/[slug]" > "darkens only the post and end chapters and shows the draft copy when an X draft exists". This renders the real article page with a mocked `getXDraft`, asserts that the only `chapter--dark` articles are post and end (so every section is light), and checks that the page shows `news.article.draftTitle` and `news.article.draftBody`. `lib/rigs/news-rigs.test.ts` > "article stage tone" > "keeps only the sources chapter on the blueprint stage" (across every article scene, only `sources` carries the `blueprint` stage flag). | ✅ green |
| NST-08 | Guards: vitest for derivation and geometry; Playwright for render, the aria-hidden canvas, a clean console, ping, rapid clicks, reduced motion, the WebGL fallback, the 404, cards, hero clearance, layout gates at 5 widths, the 1280/1024 label sweep and the scramble sinks, on bundled Chromium. tsc, lint, vitest and the keyless build pass. | All rows above, plus e2e `e2e/stage.spec.ts` > "reduced motion" > "/news/e2e-lead-story renders a still frame without the live layer", "webgl unavailable" > "/news/e2e-lead-story falls back to the CSS stage", "unknown slug returns 404", and "scramble sinks" > "/news/e2e-lead-story renders a markup-like heading literally". The auto `errors` fixture fails any test with page or console errors. The orchestrator observed tsc exit 0, eslint clean, vitest green, e2e 28/28 and the keyless build exit 0. | ✅ green |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 47-01-01 | 01 | 1 | NST-04, NST-05 | T-47-05 | Ping reuses the `live.ts` handler: no new listener, network or storage | unit + e2e | `npx vitest run lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts` | ✅ | ✅ green |
| 47-01-02 | 01 | 1 | NST-02, NST-04, NST-05 | T-47-02 | Unknown scene keys fall back through `stateFor` | unit | `npx vitest run lib/rigs/news-stage-geometry.test.ts lib/rigs/news-rigs.test.ts` | ✅ | ✅ green |
| 47-01-03 | 01 | 1 | NST-01, NST-02, NST-07 | — | N/A | unit | `npx vitest run lib/rigs/news-rigs.test.ts lib/rigs/news-stage-geometry.test.ts app/news/news-pages.test.ts` | ✅ | ✅ green |
| 47-01-04 | 01 | 1 | NST-06 | — | N/A | e2e | e2e "news cards link stories and share the pointer spotlight" | ✅ | ✅ green |
| 47-01-05 | 01 | 1 | NST-02, NST-07 | T-47-01, T-47-02, T-47-03 | Labels are clamped (`clampLabel`, 48/72 caps, code-point safe); `deskKey` whitelists SI/Tech/Web3; `NEWS_CONTENT_DIR` is env-only and documented (`lib/env-example.test.ts` > "lists every code-read env name") | unit | `npx vitest run lib/news-stage.test.ts app/news/news-pages.test.ts lib/env-example.test.ts` | ✅ | ✅ green |
| 47-01-06 | 01 | 1 | NST-03 | — | N/A | unit + e2e | `npx vitest run lib/rigs/news-stage-geometry.test.ts` + `e2e/hero-clearance.spec.ts` | ✅ | ✅ green |
| 47-01-07 | 01 | 1 | NST-08 | T-47-01, T-47-04, T-47-06 | Scramble tweens write `textContent`, so a `<Plugin>` heading renders literally and no `<plugin>` element is created; @playwright/test is dev-only | unit + e2e | `npx vitest run && npm run test:e2e` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Vitest and Playwright are configured. The gap tests use the existing node project and the `NEWS_CONTENT_DIR` fixture seam.

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Motion feel: hero orbit, body holds and section-to-section fan transitions read as the blog's family, with no jerk, pop or wrap | NST-04 | Feel is perceptual. The tests bound timing, scale, yaw per keyframe, centroid and per-keyframe displacement, but not how the motion reads to a viewer | Open `/news`, a news article and `/blog/bots-vs-agents` side by side at 1440x900. Scroll every chapter and compare orbit speed, body drift and transition easing |
| Ping rings and flash visibly sit on the wire plinth deck and the stack base, not under them | NST-05 | No test executes `live.ts` ping placement against rendered pixels. The unit tests prove the `surface` values, and e2e proves the ping fires and survives rapid clicks | Click empty stage area on `/news` and on an article. The rings must spread across the deck or base top and must not be occluded by it |
| Mobile (≤899px) keeps the shared stage-on-top layout with frosted chapter panels | NST-03 | The 390x844 e2e layout gate asserts that labels stay in `.stage__labels` and off the copy, but not the stage's position | Review `test-results/**/screens/news-390-*.png` and `e2e-lead-story-390-*.png` from `npm run test:e2e`, or open both pages at 390x844. The stage must sit above the chapters |
| The Edition Stack is distinct from every other rig, including the Dispatch Press and the book | NST-01 | The orchestrator dropped the title and part-name pins as copy pins, and visual identity is not unit-testable. `aimee-47-REVIEW.md` "Non-news pages" confirms the distinct titles | Open an article and `/blog/bots-vs-agents`, and the page that uses the Dispatch Press. The Edition Stack must not share their silhouette or readout title |
| Desk chips use `.tag`, and the duplicated news card CSS (`.news-chip`, `.news-list`) is gone | NST-06 | The orchestrator dropped the markup pin as a copy pin. e2e asserts the card classes but not the chip class | Inspect a card on `/news`: the desk chip is `span.tag`. Search `app/news/news.css` for `.news-chip` and `.news-list`: both must be absent |
| Press, cut-corner and arrow-nudge card effects | NST-06 | These come from the shared `.product-card` CSS. Class presence and the `--sx` spotlight are automated; the visual effects are not | Hover and press a lead card, a default card and a compact card on `/news`, and compare them with `/blog` |

## Warnings

- **W-1 (NST-04, "centred") — resolved by design:** the defect D-06 removed was the global +x world bias applied to every formation ("biased to world x >= 0.4", CONTEXT measured gaps). "keeps every formation off the +x side the old stages leaned to" guards against its return. `wire:desks` (centroid x = -2.4, z = 0.86, `lib/rigs/wire.ts:128-133`) is anchored to a part: it orbits the desk tabs at x = -2.12. The blog's `library:feature` does the same around its feature part (centroid 2.33, 0.76), so the formation matches the blog family. It passes the text-overlap and ping-reach tests.
- **W-2 (NST-07, draft copy):** the draft chapter is proven with a mocked `getXDraft`, because `content/x-posts/` has no file for the fixture slugs.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags
- [x] Feedback latency < 10s for vitest; e2e is a pre-verify gate at about 4.2 min
- [x] `nyquist_compliant: true` set in frontmatter. Each NST requirement has automated coverage of its behavioural core. The clauses listed under Manual-Only are visual, or were deliberately left unpinned under the repo's test rules.

**Approval:** approved 2026-10-18 (Nyquist auditor; e2e results as observed by the orchestrator; post-consolidation vitest run done, 102 files / 1541 tests passed)

## Validation Audit 2026-10-18

| Metric | Count |
|--------|-------|
| Gaps found | 8 |
| Resolved (automated) | 6 (NST-01 page rig binding, NST-02 fan, NST-04 centroid, NST-04 wrap, NST-05 other rigs, NST-07 dark set, draft copy and sources blueprint) |
| Left unpinned after consolidation | 2 (NST-04 constant literals, NST-06 `.tag` chips) |
| Escalated | 0 |
