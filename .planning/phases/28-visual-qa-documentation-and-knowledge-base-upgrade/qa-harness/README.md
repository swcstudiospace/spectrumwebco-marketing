# Ming room visual-QA harness

Rerunnable sweep of the real `LiveCompanionDraft` / `MingRoom` components in
headless Chrome: 10 states x 4 viewports (40 screenshots + `results.json` with
programmatic geometry checks). Product code is never edited to make the
harness work; the bundle resolves the real components through esbuild aliases.

## Prerequisites

- `node_modules/.bin/esbuild` (repo dependency, no new package).
- Headless Chrome at `/usr/bin/google-chrome`, driven with
  `executablePath: '/usr/bin/google-chrome'`, `headless: 'new'`,
  args `--no-sandbox --autoplay-policy=no-user-gesture-required`.
- `puppeteer-core` from the global bun install
  (`/root/.local/share/reflex/bun/install/global/node_modules`);
  override with `PUPPETEER_CORE_DIR` when yours lives elsewhere.
- Repository root resolves to four levels above this directory
  (`qa-harness -> phase dir -> phases -> .planning -> repo`);
  override with `REPO_ROOT` when running from a copy elsewhere.

## Build

```sh
cd qa-harness
node build.mjs   # writes dist/bundle.js (generated, never committed)
```

The esbuild config:

- `alias`: `convex/react` -> `stubs/convex-react.ts`, `@daily-co/daily-js`
  -> `stubs/daily-js.ts`, `next/link` -> `stubs/next-link.tsx`
  (passthrough `<a href>` stub; `components/Logo.tsx` imports it and
  OrbitPanels pulls Logo into the bundle), `next/navigation` ->
  `stubs/next-navigation.ts` (useRouter stub),
  `@/components/ConvexProvider` -> `stubs/convex-provider.tsx`
  (drives the ready path: `LiveCompanionDraft` renders `OfflineDraft`
  until the Convex client reports ready, so the stub reports ready
  unless `?offline=1`), `@` -> the repository root. The real
  `convex/server` `makeFunctionReference` bundles as-is (no stub needed).
- `define`: `process.env.NEXT_PUBLIC_CONVEX_URL` (`""`) and
  `process.env.NEXT_PUBLIC_SITE_URL` (`https://www.spectrumweb.co`).
  Without them the browser bundle throws `process is not defined` at
  module scope (`lib/content.ts`, `lib/convex/region.ts`,
  `components/ConvexProvider.tsx`).

## Run

```sh
node run.mjs                                # full sweep: 40 cells
QA_STATE=live-plan QA_VIEWPORT=390x844 node run.mjs   # one cell
QA_OUT=/tmp/qa.json node run.mjs            # custom results path
```

Screenshots land in `results/<state>-<viewport>.png` (stays out of the repo;
only these sources plus this README are committed). `results/results.json`
holds the per-cell programmatic checks (see `checks.mjs`).

## How each URL query selects fixtures

`entry.tsx` reads `?state=` (one of `early`, `open`, `joining`,
`live-empty`, `live-plan`, `chapter`, `sharing`, `over`, `unsupported`,
`join-failed`) and builds `window.__QA__` from `fixtures/cards.ts`:

- `room`: `RoomInfo` fixture per state (`roomAccess` decides early/open/over
  through the real code; `joining` uses an open room whose join promise never
  resolves; `join-failed` returns `{ ok: false, reason: 'failed' }`).
- `card`: empty `{}` for `live-empty`, the full plan card otherwise
  (`video-intake` plan id, shape `a`, stored confirmation).
- `screen: 'playable'` only for `sharing`, so `slideView` reports the slide
  path with PiP through the real participant shape.

The `convex/react` stub returns those fixtures from `useQuery`
(`room:roomInfo`, `draft:publicCard` via `getFunctionName`) and the join
fixture from `useAction`. The `/api/meetings/genui` fetch is stubbed with a
`window.fetch` wrapper in `entry.tsx` (no product change): it returns the
catalogue slides reversed with `source: 'model'`, so the `setRemote` path
(not just `buildCallScene`) is what renders in `GenDeck`. `unsupported`
deletes `window.RTCPeerConnection` / `mediaDevices` before mount so
`canJoinInBrowser` returns false without editing `lib/room-support.ts`.

`run.mjs` then follows the real UI: clicks Join/Rejoin, waits for the
connected/waiting text, clicks the "How we build" chapter chip for `chapter`,
and waits for two video elements for `sharing`.

## Viewports

- `390x844`: mobile emulation, touch, deviceScaleFactor 3.
- `360x740`: narrow floor, mobile emulation, touch, deviceScaleFactor 2.
- `768x1024`: tablet, deviceScaleFactor 2.
- `1440x900`: desktop, deviceScaleFactor 1.

## Reading the geometry JSON

Per cell: `hScroll` (`documentElement.scrollWidth <= innerWidth`), `clipped`
(text containers with `scrollWidth > clientWidth` under non-visible
overflow), `overlayHits` (absolutely positioned elements covering the
stand-in face rect `window.__FACE_RECT__`, PiP and the wide floating deck
excluded by design), `videoHits` (normal-flow blocks covering the video),
`smallTargets` (buttons/links under 44x44 on narrow viewports), `focusChecks`
(keyboard-equivalent focus outline on join/leave/mute/camera/chapter
controls), `deck` (rendered slide title + counter + floating flag),
`chapterTitle`, `genuiUsed`, plus a `prefers-reduced-motion` pass on desktop.

## Honest limits

- Chrome emulation is not iOS Safari or Android Chrome engines.
- The stand-in `canvas.captureStream()` video (labelled STAND-IN in every
  frame) is not Tavus video; there is no audio proof.
- The chapter PDF iframe paints black under headless screenshots (headless
  PDF viewer); presence, title and `src` are asserted, pixels are not.
- No email or SMS is sent; all tokens are synthetic 32-hex fixtures.
