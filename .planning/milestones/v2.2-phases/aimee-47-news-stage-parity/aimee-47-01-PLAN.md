---
phase: aimee-47-news-stage-parity
plan: aimee-47-01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/rigs/kit.ts
  - lib/rigs/engine.ts
  - lib/motion/live.ts
  - lib/rigs/book.ts
  - lib/rigs/library.ts
  - lib/rigs/wire.ts
  - lib/rigs/states/wire.ts
  - lib/rigs/paper.ts
  - lib/rigs/states/paper.ts
  - lib/rigs/meta.ts
  - components/news/NewsCard.tsx
  - app/news/news.css
  - lib/news-stage.ts
  - app/news/page.tsx
  - app/news/[slug]/page.tsx
  - lib/content.ts
  - lib/news.ts
  - lib/news-stage.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - lib/rigs/news-rigs.test.ts
  - app/news/news-pages.test.ts
  - package.json
  - playwright.config.ts
  - e2e/stage.spec.ts
  - e2e/hero-clearance.spec.ts
  - e2e/fixtures/news/e2e-lead-story.md
  - e2e/fixtures/news/e2e-second-story.md
  - lib/motion/hud.ts
  - lib/motion/spine.ts
  - app/globals.css
  - .env.example
  - .gitignore
  - package-lock.json
autonomous: true
requirements:
  - NST-01
  - NST-02
  - NST-03
  - NST-04
  - NST-05
  - NST-06
  - NST-07
  - NST-08
must_haves:
  truths:
    - /news/[slug] renders the Rotary Press rig (folded broadsheets, masthead with three desk tabs, photo frame, post tile, source clips) and no other rig shares its shape or readout title, per D-03.
    - Every C5 scene key resolves to a defined state, the lead desk lights through latest.<desk> and hero.<desk>, section labels cover up to 16 sections, and unknown values fall back to the plain scene, per D-04 and D-05.
    - No news chapter except the hero intrudes into the text column at 1280x800, 1366x768, 1440x900 and 1920x1080, and the hero and 1024x768 never exceed the blog reference at the same width, per D-07.
    - The hero orbit is ring() at scale 1 with LANDING_ORBIT, and every body formation uses LANDING_BODY, is centred, has no frac wrap and turns at most 45 degrees per keyframe, per D-06.
    - The click ping draws on rig.surface for wire and paper, every formation sits within the ping reach, and every rig without surface is unchanged, per D-08.
    - News cards carry the product-card classes and effects, archive and next-story cards are compact, desk chips use .tag, and .news-chip is gone, per D-09.
    - Only post and end are dark on the article, sources stays blueprint, and the draft copy comes from lib/content.ts, per NST-07.
  artifacts:
    - lib/rigs/kit.ts exports ORBIT_MOVE, BODY_MOVE, LANDING_ORBIT and LANDING_BODY, and Rig has surface (default 0).
    - lib/rigs/paper.ts builds the Rotary Press and lib/rigs/states/paper.ts exports PAPER.
    - lib/news-stage.ts derives news scene keys and labels as a pure module.
    - lib/news-stage.test.ts and lib/rigs/news-stage-geometry.test.ts cover derivation and the overlap rule.
    - playwright.config.ts and e2e/stage.spec.ts plus e2e/hero-clearance.spec.ts run under npm run test:e2e.
  key_links:
    - lib/motion/spine.ts maps each Chapter scene through stateFor in lib/rigs/states/index.ts to the wire and paper state tables.
    - lib/motion/live.ts ping() reads Rig.surface from lib/rigs/kit.ts.
    - app/news/[slug]/page.tsx imports PAPER.sections the way the blog imports BOOK.sections.
    - The geometry test uses the camera chain of lib/motion/spine.ts and lib/engine/viewport.ts (fov 24, canvas 66% of the width from 34%, drift 0-12 degrees).
---

<objective>
Bring the News stages to parity with the Blog stages: a distinct Rotary Press for the article, centred landing-family motion and size on both news rigs, cameras that keep the cubes off the text, a click ping drawn on the visible surface, product-card news cards, and guards that hold all of it. Purpose: close NST-01 through NST-08 without changing any non-news page.
</objective>

> **Supersession (owner-approved 2026-11-16):** rig names landed as Rotary Press and Newswire Ground Station (`lib/rigs/meta.ts:45,47`) instead of Edition Stack / Newswire Tower; the landing motion constants are `LANDING_ORBIT` / `LANDING_BODY` (`lib/rigs/kit.ts`) instead of `BODY_SCALE`; the e2e files are `e2e/stage.spec.ts` and `e2e/hero-clearance.spec.ts` with fixtures `e2e/fixtures/news/e2e-lead-story.md` and `e2e/fixtures/news/e2e-second-story.md` instead of `e2e/news.spec.ts`, `e2e/blog.spec.ts` and `e2e-sample-story.md`. Code was not renamed to match the original plan text.

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-47-news-stage-parity/aimee-47-CONTEXT.md
@lib/motion/spine.ts
@lib/motion/live.ts
@lib/engine/viewport.ts
@lib/rigs/kit.ts
@lib/rigs/book.ts
@lib/rigs/library.ts
@lib/rigs/wire.ts
@lib/rigs/paper.ts
@lib/rigs/states/index.ts
@lib/rigs/states/util.ts
@lib/rigs/registry.ts
@lib/news.ts
@components/PostCard.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Shared kit surface, motion constants and ping surface</name>
  <files>lib/rigs/kit.ts, lib/motion/live.ts, lib/rigs/book.ts, lib/rigs/library.ts</files>
  <action>Add `surface?: number` to the createKit options and `surface: number` to Rig, default 0. Export `ORBIT_MOVE = { frames: 6, reach: 0.4 }`, `BODY_MOVE = { frames: 8, reach: 0.5 }`, `LANDING_ORBIT = { frames: 4, reach: 1 }` and `LANDING_BODY = { frames: 16, reach: 0.96 }` as const. In live.ts draw the rings at `rig.surface + 0.03 + k * 0.01`, the disc at `rig.surface + 0.02`, and the click and hover plane at y = rig.surface. Switch book and library to the constants with a spread, value-identical, per D-06 and D-08.</action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <done>The constants and Rig.surface exist. With surface 0 the ping output is the same as before. Book and library numbers are unchanged.</done>
</task>

<task type="auto">
  <name>Task 2: Newswire Ground Station centred family motion and desk-lit states</name>
  <files>lib/rigs/wire.ts, lib/rigs/states/wire.ts</files>
  <action>Replace the +x-biased formations with centred ones: hero orbit as ring() with LANDING_ORBIT, every other formation with LANDING_BODY, no frac wrap, about 180 degrees of yaw per hold, at most 45 degrees per keyframe, max height 5.5, all units within floorRadius * 1.25. Pass surface as the plinth deck height. Define every C5 wire scene, including `latest.ai`, `latest.tech` and `latest.web3` with labels `["board", "<desk>"]`, per D-04, D-06 and D-08.</action>
  <verify>
    <automated>npx vitest run lib/news-stage.test.ts lib/rigs/news-stage-geometry.test.ts</automated>
  </verify>
  <done>No wire formation is offset to x >= 0.4. wire:uplink and wire:burst lose their wrap jumps and the 8.0 peak. Every wire scene key resolves.</done>
</task>

<task type="auto">
  <name>Task 3: Rotary Press rig and states</name>
  <files>lib/rigs/paper.ts, lib/rigs/states/paper.ts, lib/rigs/meta.ts</files>
  <action>Rebuild paper as the Rotary Press: folded broadsheets that fan per section, a masthead with three desk tabs (ai, tech, web3), a photo frame, a post tile and source clips, with no lamp, page turning or press machinery. Anchors `masthead`, `photo`, `post`, `sources`, `faq`, `sec-0`..`sec-15`. Export `PAPER = { sheets: 8, sections: 16, scale: 1, base: 0.34, engineX: 0.8, swarmX: 0.65 }`. Define every C5 paper scene with the C6 labels; the fan advances monotonically from s0 to s15. Only post and end are dark; sources stays blueprint. Surface is the base top. Readout title "Rotary Press" in meta.ts, per D-03, D-04, D-06 and NST-07.</action>
  <verify>
    <automated>npx vitest run lib/news-stage.test.ts</automated>
  </verify>
  <done>The article stage shows the Rotary Press, every paper scene resolves, and the dark and blueprint flags match NST-07.</done>
</task>

<task type="auto">
  <name>Task 4: Product-card news cards and CSS cleanup</name>
  <files>components/NewsCard.tsx, app/news/news.css</files>
  <action>Make NewsCard `({ item, image, lead?, compact? })` render the product-card classes from C9 so the spotlight, press, cut corners and arrow nudge apply. Desk chips use `.tag`. Delete `.news-chip` and the duplicated card CSS. Add `news-draft__text` with white-space: pre-wrap, per D-09.</action>
  <verify>
    <automated>npx eslint components/NewsCard.tsx</automated>
  </verify>
  <done>Lead, default and compact cards carry the C9 class names and no news-only card CSS remains.</done>
</task>

<task type="auto">
  <name>Task 5: Page bindings and the news-stage helper</name>
  <files>lib/news-stage.ts, app/news/page.tsx, app/news/[slug]/page.tsx, lib/content.ts, lib/news.ts</files>
  <action>Create lib/news-stage.ts as a pure helper that maps a category to its desk key and builds the index and article scene keys and labels. Index: lead story title, "N more stories", per-desk counts, `latest.<desk>`. Article: `hero.<desk>`, section labels up to PAPER.sections, and photo, post, sources and FAQ labels only when those chapters exist. Unknown values fall back to the plain scene. Use compact cards for archive and next story. Add the C10 strings to the news block of lib/content.ts and read the draft copy from there. Keep the NEWS_CONTENT_DIR seam in lib/news.ts, per D-04, D-05, D-10 and D-12.</action>
  <verify>
    <automated>npx vitest run lib/news-stage.test.ts</automated>
  </verify>
  <done>Both pages emit only C5 scene keys, the labels follow C6, and no draft string is hard-coded in the page.</done>
</task>

<task type="auto">
  <name>Task 6: Camera framing tuned against the geometry rule</name>
  <files>lib/rigs/states/wire.ts, lib/rigs/states/paper.ts</files>
  <action>Tune each state's [rot, pitch, dist, y] so the centred formations frame the object off the text column. Measure every formation step at drift 0-12 degrees on the real camera chain. Keep zero intrusion for every non-hero chapter at 1280x800, 1366x768, 1440x900 and 1920x1080, and keep the hero and 1024x768 at or under the blog reference at the same width, per D-07.</action>
  <verify>
    <automated>npx vitest run lib/rigs/news-stage-geometry.test.ts</automated>
  </verify>
  <done>The geometry test passes for wire and paper against the blog library and book references.</done>
</task>

<task type="auto">
  <name>Task 7: Guards</name>
  <files>lib/news-stage.test.ts, lib/rigs/news-stage-geometry.test.ts, app/news/news-pages.test.ts, package.json, playwright.config.ts, e2e/stage.spec.ts, e2e/hero-clearance.spec.ts, e2e/fixtures/news/e2e-lead-story.md, e2e/fixtures/news/e2e-second-story.md</files>
  <action>Vitest: scene and label derivation, the fallback, the motion family limits (scale, frames, reach, yaw per keyframe, height, reach radius) and the overlap rule on the real camera chain. Add @playwright/test as a dev dependency and `test:e2e`, with playwright.config.ts using bundled Chromium and SwiftShader WebGL and a testDir of e2e/ outside vitest's include. e2e/stage.spec.ts covers render, the aria-hidden canvas, a clean console, the stage ping, rapid clicks, reduced motion, the WebGL fallback, the unknown-slug 404 and the card classes, on the news pages and, as the reference, the blog pages. e2e/hero-clearance.spec.ts holds the hero clearance checks at 1920, 1440, 1366, 1280 and 1024 pixels with drift and bob sweeps. The fixture stories load through NEWS_CONTENT_DIR, per D-07, D-08, D-10 and D-12.</action>
  <verify>
    <automated>npx vitest run && npm run test:e2e</automated>
  </verify>
  <done>Both suites pass and fail when a formation drifts into the text, a scene key is missing or a card class changes.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Story markdown → stage labels | Untrusted frontmatter and section titles cross here; rendered only as escaped, clamped text |
| Category and scene values → rig states | Untrusted keys cross here; only whitelisted desks and known scene keys select a state |
| NEWS_CONTENT_DIR → fs reads | Server-only env selects the content directory; never request-derived |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-47-01 | Tampering | Untrusted story frontmatter and section titles reaching stage labels | medium | mitigate | Rendered as a React-escaped `data-text` attribute and clamped by `clampLabel` to 72 characters |
| T-47-02 | Tampering | Untrusted category or scene values selecting rig states | medium | mitigate | `deskKey` whitelists SI/Tech/Web3 and `stateFor` falls back to hero, so no dynamic property access on an unknown key reaches the rig |
| T-47-03 | Information disclosure | `NEWS_CONTENT_DIR` env seam in lib/news.ts | medium | mitigate | Server-only build and runtime env that never comes from a request, resolved with path.resolve, read-only fs reads of `.md` files only, unset in production |
| T-47-04 | Tampering | New dev-only dependency @playwright/test | low | mitigate | devDependencies only, lockfile-pinned, never shipped to the client bundle |
| T-47-05 | Denial of service | Stage click events | low | mitigate | Reuse the existing `live.ts` handler with no new listener, no network and no storage |
| T-47-06 | Tampering | HTML injection into the article | high | mitigate | Article body keeps the existing `toHtml` path; no new `dangerouslySetInnerHTML`; the draft chapter's inline style is replaced by a class |
</threat_model>

<verification>
Run once after all tasks land:
- `npx tsc --noEmit`
- `npx eslint <changed files>`
- `npx vitest run`
- `npm run test:e2e`
- `node scripts/build.mjs` (keyless, Next only)

The geometry test is the proof for NST-03. The e2e suite is the proof for the ping, the fallback, reduced motion, the 404 and the cards. No Tavus, PAL, Convex or env write.
</verification>

<success_criteria>
NST-01 through NST-08 are met. The news stages use the Blog motion and size family, the article shows the Rotary Press, no non-hero chapter crosses the text at 1280 and up, the ping draws on the visible surface, the cards are product cards, and tsc, lint, vitest, e2e and the keyless build pass. Non-news pages are unchanged.
</success_criteria>

<output>
Create `.planning/phases/aimee-47-news-stage-parity/aimee-47-01-SUMMARY.md` when done
</output>
