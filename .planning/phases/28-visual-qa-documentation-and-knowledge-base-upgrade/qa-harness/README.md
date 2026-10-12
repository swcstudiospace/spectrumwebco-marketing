# Ming room visual-QA harness

Rerunnable sweep of the real `LiveCompanionDraft` / `MingRoom` components in
headless Chrome: 10 states x 4 viewports (40 screenshots + `results.json`
with programmatic geometry checks), plus scrolled captures for the narrow
pinned stage. Product code is never edited to make the harness work; the
bundle resolves the real components through esbuild aliases.

## Prerequisites

- `npm run build` must have run first: `shell.mjs` derives the page shell
  from the prerendered `.next/server/app/about.html` (production `<html>`
  classes, inlined globals/cyber/members CSS, SiteHeader/SiteFooter/Hud
  markup), and the runner serves `.next/static` (fonts, media) plus the
  chapter PDFs from `docs/ming/presentations`.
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
node shell.mjs   # writes shell.html from about.html (generated, not committed)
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

`shell.mjs` keeps the prerendered `<head>` (font preload, inlined CSS),
`<html>`/`<body>` chrome (skip link, fixed `.site-header`, footer, Hud,
`.veil` forced hidden as the layout's own noscript rule does), drops all
Next runtime scripts, and replaces the page's `<main>` with the exact
meetings-page wrapper (`max-width:1040px;margin:76px auto` clearing the
fixed header, `data-meeting-page` marker plus the page's Hud-off rule)
containing the harness root div. The runner serves `shell.html`,
`dist/bundle.js`, `/_next/static/*`, the logo file for the BrandFrame URL,
and the real chapter PDFs for the ChapterStage iframe.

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
and waits for two video elements for `sharing`. For the four live states on
390x844 and 360x740 it additionally scrolls to 600px and 1200px, capturing
each depth, to prove the pinned stage holds.

## Run

```sh
node run.mjs                                # full sweep: 40 cells
QA_STATE=live-plan QA_VIEWPORT=390x844 node run.mjs   # one cell
QA_OUT=/tmp/qa.json node run.mjs            # custom results path
QA_RESIZE=1 node run.mjs                    # resize proof: join wide, cross
                                            # the 640 breakpoint both ways
                                            # and the 1100 breakout line,
                                            # asserting live tracks survive
                                            # with no session restart
QA_KEYBOARD=1 node run.mjs                  # keyboard proof: activeElement
                                            # after join, Leave, cancel and
                                            # join failure
```

## Viewports

- `390x844`: mobile emulation, touch, deviceScaleFactor 3. Measured:
  header 60px, stage 296px.
- `360x740`: narrow floor, mobile emulation, touch, deviceScaleFactor 2.
  Measured: header 60px, stage 266px.
- `768x1024`: tablet, deviceScaleFactor 2. Measured: header 60px,
  stage 399px.
- `1440x900`: desktop, deviceScaleFactor 1. Measured breakout: header
  64px, section 1320px, stage 918px.
- Live states only: `1024x768` (fallback check, stage 574px, in flow),
  `1280x800` and `1280x720` (breakout, stage 830px, deck floats),
  `1920x1080` (breakout capped, stage 918px, deck floats),
  `640x360` and `568x320` (short-landscape pin check: sticky capped at
  viewport minus header, call bar reachable, agenda scrolls inside).

## Reading the geometry JSON

Per cell: `hScroll`, `clipped` (screen-reader-only `.visually-hidden`
spans excluded — they intentionally collapse to 1px), `headerH`,
`contentW`, `stageW` (joined cells), `bandHits` (floating deck or
BrandFrame intersecting the protected central-40% stage band; PiP and the
call bar are the only exclusions), legacy `overlayHits`/`videoHits`,
`inScopeTargets` (sub-44px buttons/links inside `#main`) vs
`chromeTargets` (site header/footer links — reported, owned elsewhere),
`focusChecks` (keyboard-equivalent focus outline on room controls), `deck`
(slide title + counter + floating flag), `deckControls` (each deck button
with an inside-the-card flag — proves the pinned control row), `sticky`
(pinned wrapper top/rect),
`scrollMargin`, `compact` (pinned agenda line), `chapterTitle`,
`genuiUsed`, `scrollAtCapture` (scroll position after the join effect —
proves scroll-into-view fired), plus a `prefers-reduced-motion` pass on
desktop.

## Honest limits

- Chrome emulation is not iOS Safari or Android Chrome engines.
- The stand-in `canvas.captureStream()` video (labelled STAND-IN in every
  frame) is not Tavus video; there is no audio proof.
- The chapter PDF iframe paints black under headless screenshots (headless
  PDF viewer); presence, title and `src` are asserted, pixels are not.
- No email or SMS is sent; all tokens are synthetic 32-hex fixtures.
