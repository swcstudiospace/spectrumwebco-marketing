---
phase: aimee-47-news-stage-parity
reviewed: 2026-10-18T00:00:00Z
depth: deep
files_reviewed: 26
files_reviewed_list:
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
  - .env.example
  - lib/news-stage.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - package.json
  - playwright.config.ts
  - e2e/stage.spec.ts
  - e2e/fixtures/news/e2e-lead-story.md
  - e2e/fixtures/news/e2e-second-story.md
  - .gitignore
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
status: resolved
---

# Phase 47: Code Review Report

**Reviewed:** 2026-10-18
**Depth:** deep
**Files Reviewed:** 26
**Status:** issues_found

## Summary

Deep review of the News Stage Parity tree against HEAD `cfc753f`: shared-kit surface refactor, both news rigs and their state tables, page bindings, cards/CSS, the `news-stage` derivation module, both vitest suites, and the new Playwright suite. Cross-file traces performed: scene keys emitted by both pages against every state-table key, label keys against rig anchors, `poseSteps` partial-pose merging for the new tab parts, plinth-height math against the ping plane, and every retained/removed CSS selector against the markup.

No blockers. Two warnings (an unexplained deletion of the wire hero spin, and a non-portable Playwright browser channel) and two info items (wire tabs skipping the intro animation, assertion-free screenshot tests). Everything in the special-attention list except the four findings verified clean — details under "Verified clean" so a fixer does not re-litigate them.

## Warnings

### WR-01: Wire hero state silently lost its uplink spin

**File:** `lib/rigs/states/wire.ts:13-19`
**Issue:** The `hero` state no longer spins the uplink dish. The diff deletes `spin: { uplink: 90 }` from `hero` while every other wire state keeps its spin (`latest`, `archive`, `desks`, `standards`, `faq`, `follow` all still drive `drum0-2`/`uplink`, and the `uplink` spinner still exists in `lib/rigs/wire.ts:86`). Nothing in the plan calls for freezing the dish on the hero chapter, so this reads as an accidental deletion during the spin-sign cleanup, not an intended change. Effect is minor but visible on the first viewport: the uplink sweep sits static for the whole hero hold, then starts rotating on `latest`.
**Fix:**
```ts
hero: st("Newswire", [24, -14, 23, 3.2], {
  formation: "wire:orbit",
  glow: 1.4,
  light: 9,
  spin: { uplink: 90 },
  labels: ["board", "uplink"],
}),
```
If the static dish is intentional, record it in the phase summary instead so the next reader does not "restore" it.

### WR-02: Playwright `channel: "chrome"` bypasses the bundled browser

**File:** `playwright.config.ts:13`
**Issue:** `channel: "chrome"` forces Playwright to launch a system-installed Google Chrome instead of the Chromium that `npx playwright install` provides. Any environment without Chrome on PATH (stock CI runners, fresh containers) fails at launch before a single test runs, which silently disables the e2e gate this phase adds. Nothing in the suite needs real Chrome over bundled Chromium (SwiftShader flags already handle software WebGL).
**Fix:**
```ts
use: {
  baseURL: "http://127.0.0.1:3468",
  // Use Playwright's bundled Chromium (playwright install); do not pin channel: "chrome".
  launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] },
  viewport: { width: 1440, height: 900 },
},
```

## Info

### IN-01: Wire desk tabs pop in before the intro animation

**File:** `lib/rigs/wire.ts:71`
**Issue:** The new `tab-${desk}` parts pass `false` for `withIntro`, so they are excluded from the intro rise (`lib/motion/spine.ts:526` sets `rig.intro` to `y: 5`, `spine.ts:544-545` animates them back with stagger). During the ~1.2 s entry the board flies up while the three desk tabs sit at their final pose, then the board lands around them. Paper tabs (`lib/rigs/paper.ts:37`) use the default `true`, so the two news rigs behave inconsistently. Cosmetic only.
**Fix:** Drop the fourth argument — `k.part(`tab-${desk}`, { x: -2.12, y: WIRE.rows[row] }, board)` — unless the exclusion was deliberate (e.g. tabs are the spin-highlight target), in which case leave a one-line comment saying so.

### IN-02: `screens` e2e block captures screenshots but asserts nothing

**File:** `e2e/stage.spec.ts:169-194`
**Issue:** The 10 `screens` tests (2 pages x 5 viewports) wait, screenshot, and always pass. They guard no invariant — a regression that moves cubes over the text still goes green unless a human opens the PNGs. The vitest geometry suite does assert the overlap rule, so coverage exists, but these tests read as guards while acting as capture jobs.
**Fix:** Either assert on the screenshots (`toHaveScreenshot` with committed baselines) or rename the block to `capture` and note in the phase summary that the PNGs are manual-review artifacts, not gates.

## Verified clean (no finding)

- **book/library value-identical:** `lib/rigs/book.ts` and `lib/rigs/library.ts` diffs are import lines plus `{ ...ORBIT_MOVE }` / `{ ...BODY_MOVE }` spreads whose values (`{6, 0.4}`, `{8, 0.5}`) match the replaced literals exactly. `library:index` (`{8, 1}`) is untouched. Confirmed by re-reading the diff, not the commit message.
- **Ping byte-identical without `surface`:** `createKit` defaults `surface` to 0, so `new Plane(n, -0)` (identical plane to `0`), ring heights `0.03 + k * 0.01`, and disc `0.02` in `lib/motion/live.ts:138,199,214` reproduce the old constants exactly. `lib/rigs/engine.ts:71` adds the now-required `surface: 0` literal; it is the only hand-built `Rig` literal, all other rigs go through `createKit`. No other `y = 0` ping/floor reference was left unconverted (grep for `surface` shows only the four intended sites).
- **Ping plane sits on the visible decks:** `k.plinth(base, 2.3, 8)` returns `0.34 + 0.22 = 0.56 = WIRE.deck`; paper trim top is `0.32 + 0.02 = 0.34 = PAPER.base`. Sheets start at `sheetY(0) = 0.38`, above the plane. Correct.
- **Paper scene keys vs emitted keys:** states define `hero`, `hero.ai/tech/web3`, `photo`, `story`, `s0`–`s15`, `post`, `sources`, `faq`, `end`; the slug page emits exactly `deskScene("hero", category)`, `photo`, `story`, `scene(k)` clamped to `s15`, `post`, `sources`, `faq`, `end`. `deskScene` falls back to the bare base scene and `stateFor` falls back to `table.hero` for anything else. All resolve.
- **Anchors vs label keys:** paper anchors exist for `masthead`, `photo`, `post`, `sources`, `faq`, `sec-0`–`sec-15` (16 sections over 8 sheets share the top sheet — per spec); wire anchors exist for `board`, `uplink`, `ticker`, `ai`, `tech`, `web3`. Every label key emitted by `newsIndexLabels`/`newsArticleLabels` has a matching anchor.
- **Wire `latest.<desk>` partial spin/parts are safe:** `spine.ts:469` only spins listed names (missing drums simply hold), and `poseSteps` (`spine.ts:61-66`) merges state parts over `rig.base`, so `{ z: 0.18, scale: 1.25 }` keeps the tab's `x/y` (same for paper's `{ y, scale }` override). Tab world position is identical to the old direct-to-board boxes (mount carries the pose, box sits at the inner origin).
- **NewsCard:** compact cards render no media (archive/next-story per D-09); lead keeps media. Card accessible names are unique per story (category, date, title, summary, "Read the story" concatenated); image `alt=""` is correct inside the titled link; `PlayBadge` is `aria-hidden` without a label and labelled in the figure. `sizes` (`560px` lead / `540px` default) are sane; the default branch is unexercised by current callers but is live component API, not dead code. Compact showing the blurb matches blog `PostCard` compact behavior.
- **Desk chips:** NewsCard category uses `.tag` per spec; the desks `<ul>` uses `.badge` inside `.tick-blocks`, matching the established tick-blocks convention (`app/blog/page.tsx:67`) — the spec's ".tag" refers to the card chips. `.post-list`, `.badge`, `.tick-blocks` base, and `.chapter--dark` variants all exist in `app/globals.css`.
- **`--cut` resolves:** `app/news/news.css:18` uses `var(--cut)`; `app/cyber.css:8` sets `:root { --cut: 10px }` and is imported globally by `app/layout.tsx:15`. The clip-path is valid; no fallback needed.
- **clampLabel:** collapses whitespace, trims, counts code points via `Array.from`, cuts on a word boundary, strips trailing punctuation, appends `…`, never exceeds 72 points, never splits surrogate pairs (covered by dedicated tests including emoji/astral cases). `deskKey` aliasing (`ai`→`si`) mirrors `toCategory`; `toCategory` whitelists with a `"Tech"` fallback so `deskCounts` cannot see an unknown category.
- **Dead CSS:** `.news-chip`, `.news-card__body`, `__title`, `__summary`, `.news-list` are fully removed and have zero remaining references (grep). Every retained selector maps to live markup (`NewsCard`, `XPostCard`/`PlayBadge`, slug figure/gallery/sources/draft). The deleted `prefers-reduced-motion` block is superseded by the universal rule in `app/globals.css:2491`.
- **Console allowlist is not too broad:** `e2e/stage.spec.ts:24-29` ignores only `/_vercel/` script 404s (Analytics/Speed Insights absent under `next start`); all other console errors and all page errors fail the run. The `allowConsoleErrors` opt-out is scoped to the single WebGL-blocked fallback test that intentionally triggers a three.js context error.
- **Dark/blueprint matrix:** only `post` and `end` are `dark` on paper, `sources` is `blueprint` — matches NST-07. Wire `desks`/`follow` darkness is unchanged from HEAD.
- **Threat-model mitigations hold:** untrusted titles/credits reach labels only through `clampLabel` as React-escaped text; `deskScene`/`stateFor` whitelist (no dynamic access on unknown keys); `NEWS_CONTENT_DIR` is server-only, `path.resolve`d, documented e2e-only in `.env.example`; no new `dangerouslySetInnerHTML` (draft body keeps React children under `.news-draft__text`); `@playwright/test` is dev-only and lockfile-pinned; no new listeners (existing `live.ts` handler reused).
- **Non-news pages:** no non-news scene, state, style, or content string changed; `press` ("Dispatch Press") and `book` ("Book Engine") titles are untouched and distinct from "Edition Stack".

## Resolution

Resolved 2026-10-18. Counts above are unchanged.

- **WR-01:** not a defect. The spine applies `spin` only for states c >= 1 (`lib/motion/spine.ts:413`), so the hero's old `spin: { uplink: 90 }` never ran. The dish keeps moving through the `sweep` idle (`lib/rigs/wire.ts:85-89`). The removal is dead-config cleanup.
- **WR-02:** fixed. The `channel: "chrome"` line is removed from `playwright.config.ts`, and the suite runs on Playwright's version-locked Chromium 1248.
- **IN-01:** intentional. The desk tabs are parented to the board (`k.part(..., board, false)`, `lib/rigs/wire.ts:71`), so they ride the board's intro rise; adding them to the intro list would make them rise twice. The paper tabs are root children and use the default intro.
- **IN-02:** fixed. The screens tests are layout gates now: a visible label may not leave `.stage__labels` and may not cover chapter copy. They take their screenshots after the assertions, and an all-chapter label sweep at 1280 and 1024 was added.

---

_Reviewed: 2026-10-18_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
