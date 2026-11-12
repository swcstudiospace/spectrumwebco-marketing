# Phase 47: News Stage Parity - Context

**Gathered:** 2026-10-18
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss) and curated by the orchestrator from the owner's complaint, four audit lenses and camera projection measurements. Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that already ships.

<domain>
## Phase Boundary

Owner complaint: the news stages do not match the blog stages. On /news/[slug] the cubes cross the chapter text, the motion and size feel different, the click ping looks missing, and the cards do not behave like blog cards.

Close NST-01 through NST-08.

In scope: the two news rigs (`wire` for /news, `paper` for /news/[slug]) and their state tables, the shared kit constants and the opt-in ping surface, the news cards and news CSS, the news page bindings and content strings, and the guards (vitest and a new Playwright e2e suite). Planning records for this phase.

Out of scope: any non-news page look or behaviour, except the value-identical constant refactor in book and library; React Three Fiber, a second scene wrapper or a new animation system; any Tavus, PAL, Convex or env write; the follow-ups listed in D-11; closing phases 38-42, the phase 44 spoken grade or phase 45's operator step.

</domain>

<decisions>
## Implementation Decisions

### Where this sits

- **D-01 [orchestrator]:** No incomplete phase owns the news stages. Phases 38-42 and the phase 44 spoken grade are owner-blocked. Phase 45's remaining step is an operator provision. Phase 47 is an independent code phase. No Tavus, PAL, Convex or env write.

- **D-02 [orchestrator]:** Reuse the engine: `SpinePage` -> `EngineStage` -> `setupSpine` -> `setupLive`. Rigs stay lazy chunks via `lib/rigs/registry.ts`. No R3F, no second scene wrapper, no new animation system. The WebGL fallback (`is-fallback` plus the CSS core), the reduced-motion still frame, the off-screen and hidden-tab pause, and `rig.dispose` already apply to news unchanged.

### The article rig

- **D-03 [assumption, q1 default Press Stack]:** /news/[slug] gets the Edition Stack: folded broadsheets that fan per section, a masthead with three desk tabs, a photo frame, a post tile and source clips. No lamp, no page turning, no press machinery. The readout title is "Edition Stack". It stays apart from the newsletter's Dispatch Press (`lib/rigs/press.ts`) and the blog's book (`lib/rigs/book.ts`). /news keeps the Newswire Tower, which is already unique.

### Content binding

- **D-04 [orchestrator]:** Content binding mirrors the blog, through scene keys and labels (`/tmp/lens1.md`).
  - Index: the lead story title, "N more stories", per-desk counts, and the lead desk lit through `latest.<desk>`.
  - Article: section-title labels for up to 16 sections (as `BOOK.sections`), the desk tab lit through `hero.<desk>`, and photo, post, sources and FAQ labels.
  - The fan progresses monotonically. Unknown values fall back to the plain scene (the `stateFor` fallback).

- **D-05 [assumption, q2 default Mirror Blog detail]:** The blog detail has no hash-derived per-article variant. News varies only by content structure: desk, section count and titles, and which chapters exist. It is deterministic by construction.

### Motion, size and framing

- **D-06 [orchestrator]:** Motion and size family, Blog wins (`/tmp/lens2.md`). The hero orbit is `ring()` at scale 1 with `ORBIT_MOVE` {6, 0.4}. Body formations use `BODY_MOVE` {8, 0.5} and `BODY_SCALE` 0.72. They are centred, keep one size through a hold, have no `frac` wrap, and turn at most 45 degrees per keyframe. The shared constants are exported from `lib/rigs/kit.ts` and used by book and library too, value-identical.

- **D-07 [orchestrator]:** No text overlap. Formations stay centred and the cameras frame the object.
  - Rule: zero intrusion for every news chapter except the hero, at 1280x800, 1366x768, 1440x900 and 1920x1080.
  - The hero, and every chapter at 1024x768, never exceed the blog reference at the same width.
  - Mobile (<=899px) keeps the shared stage-on-top layout with frosted chapter panels.
  - A vitest geometry test on the real camera chain proves it.
  - Tightened during execution (2026-10-18): heroes get zero glyph overlap against live DOM line boxes at 1024-1920, not "<= the blog reference", because the owner asked for no overlap with text. Non-hero chapters keep zero column-model intrusion at 1280-1920 and <= the blog at 1024. Labels must never leave the stage or cover copy.

### Click ping

- **D-08 [orchestrator]:** The click ping parity fix stays on the news side (`/tmp/lens3.md`). Formations sit within the ping reach. An opt-in `surface` height on `Rig` (default 0) draws the ping rings and flash on the wire plinth deck and the stack base, not under them. Other rigs are unchanged. Rapid clicks keep the shared behaviour: each click restarts a ping across 6 ring meshes. The reference stages have no keyboard equivalent (the canvas is decorative and aria-hidden), so news gets none.

### Cards and route states

- **D-09 [orchestrator]:** Cards are product cards, matching /blog (`/tmp/lens4.md`): spotlight, press, cut corners, arrow nudge. Archive and next-story cards are compact. Desk chips use `.tag`. The duplicated CSS is deleted.

- **D-10 [orchestrator]:** Route states follow the blog. The blog has no `loading.tsx` or `error.tsx` (static). The news index is ISR 900 s. The slug page has `dynamicParams = false`, so an unknown slug gets `app/not-found.tsx` with HTTP 404. No new route state files.

### Follow-ups and tooling

- **D-11 [assumption, q3 default News only + follow-ups]:** Follow-ups only, not fixed here:
  - the stale InstancedMesh bounding sphere in the `live.ts` raycast;
  - library and book ping rings drawn under their plinths;
  - the blog hero orbit crossing the 700px hero title by 115-190px;
  - every rig crossing the text at 1024px.

- **D-12 [assumption, q4 default Add Playwright]:** Add `@playwright/test` as a dev dependency, using system Chrome (channel `chrome`) with SwiftShader WebGL. `npm run test:e2e` runs specs under `e2e/`, outside vitest's include. A fixture story loads through the `NEWS_CONTENT_DIR` env seam in `lib/news.ts`.

### Claude's Discretion

Formation shapes inside the D-06 family, part geometry for the Edition Stack inside D-03, and camera numbers inside D-07.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/motion/spine.ts`: maps each `Chapter` scene to a state with `stateFor(rig, scene)`. Unknown keys fall back to `hero`. While a chapter holds, it plays the formation from step 0 to `reach` over `frames` keyframes, and the orbit drifts +12 degrees.
- `lib/rigs/states/util.ts`: `st(name, [rot, pitch, dist, y], {...})`.
- `lib/rigs/kit.ts`: `createKit`, `k.part`, `k.anchor`, the primitives, `k.units` (27 instanced cubes, BoxGeometry 0.24), `k.formations`, `k.moving`, `ring()`.
- `lib/motion/live.ts`: `ping()`, neon rings and a disc on the floor plus a glow-and-swell wave, reach = floorRadius * 1.25.
- `lib/rigs/book.ts`, `lib/rigs/library.ts`: the reference family (orbit 6/0.4 at scale 1; body 8/0.5 at 0.62-0.80, 180 degrees per hold).
- `components/PostCard.tsx` and the `.product-card` styles: the card behaviour news must share.

### Measured gaps
- Every wire and paper formation is pushed to +x (`wire.ts:104-145`, `paper.ts:63-74`). wire:orbit is a half-width ellipse. wire:uplink turns 1385 degrees per hold with `frac` jumps up to 877 degrees per frame. wire:burst reaches y 8.0. paper:rise barely moves (9 degrees per hold).
- The ping rings and disc draw at y 0.03, under wire's plinth and paper's desk.
- `NewsCard` is a separate `.news-card` with none of the product-card effects.
- Projection, intrusion into the chapter text column in px at 1440/1366/1280/1024:
  - Blog library: hero 119/115/182/306; body clear at >=1280 except follow 22 at 1280.
  - Blog book: hero 128/123/190/312; body 0-5 at 1280, up to 132 at 1024.
  - News before cfc753f: paper s0 41-104, s3 49-104, post up to 74, faq up to 57 at 1280-1440 (the owner's complaint); paper hero 133-200; wire body clear at >=1280 except desks 4, hero 90-156.
  - News at cfc753f: clear at >=1280 because formations were biased to world x >= 0.4. That broke the hero-orbit symmetry and the click-ping alignment, so this phase centres the formations and fixes framing in the cameras instead.

### Integration Points
- `app/news/page.tsx` and `app/news/[slug]/page.tsx` emit the scene keys and labels.
- `lib/news.ts`: `NEWS_CATEGORIES` ("SI" | "Tech" | "Web3") and the `NEWS_CONTENT_DIR` seam.
- `lib/content.ts`: the `news` block.

</code_context>

<specifics>
## Specific Ideas

- Shared kit contract: `createKit({ floor, unitGeometry, unitIdle, surface })`, `Rig.surface` default 0, and `ORBIT_MOVE = { frames: 6, reach: 0.4 }`, `BODY_MOVE = { frames: 8, reach: 0.5 }`, `BODY_SCALE = 0.72`, assigned with a spread.
- Ping on the surface: rings at `rig.surface + 0.03 + k * 0.01`, disc at `rig.surface + 0.02`, click plane at y = `rig.surface`. With surface 0 the output is unchanged.
- Desk keys: SI -> "ai", Tech -> "tech", Web3 -> "web3" (`WIRE.desks`).
- Wire scenes: `hero`, `latest`, `latest.ai`, `latest.tech`, `latest.web3`, `empty`, `archive`, `desks`, `standards`, `faq`, `follow`. Labels `board`, `uplink`, `ticker`, `ai`, `tech`, `web3`; `latest.<desk>` shows `["board", "<desk>"]`.
- Paper scenes: `hero`, `hero.ai`, `hero.tech`, `hero.web3`, `photo`, `story`, `s0`..`s15`, `post`, `sources`, `faq`, `end`. Anchors `masthead`, `photo`, `post`, `sources`, `faq`, `sec-0`..`sec-15`.
- `PAPER = { sheets: 8, sections: 16, base: 0.34, fanStep: 11.25, gap: 0.085 }`. The slug page imports `PAPER.sections`.
- Dark scenes: only `post` and `end`. `sources` stays blueprint.
- `NewsCard({ item, image, lead?, compact? })` with the product-card class names. `.news-chip` is deleted. The draft text uses `news-draft__text` (pre-wrap).
- Strings: `news.stage = { board: "The wire", desk: "desk", more: "more", story: "story", stories: "stories", source: "source", sources: "sources" }`, `news.article.draftTitle = "Ready to post"`, and the draft body line in `lib/content.ts`.

</specifics>

<deferred>
## Deferred Ideas

- The stale InstancedMesh bounding sphere in the `live.ts` raycast.
- Library and book ping rings drawn under their plinths.
- The blog hero orbit crossing the 700px hero title by 115-190px.
- Every rig crossing the text at 1024px.
- A keyboard equivalent for the stage ping (no reference stage has one).

</deferred>

---

*Phase: 47-news-stage-parity*
*Context gathered: 2026-10-18*
