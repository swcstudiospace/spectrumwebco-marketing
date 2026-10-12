# Ming room visual-QA harness

Rerunnable sweep of the real `LiveCompanionDraft` / `MingRoom` components in
headless Chrome: 10 states over 4 base viewports plus live-only short and
wide viewports (68 cells: screenshots + `results.json` with programmatic
geometry checks), Agenda-sheet captures on the narrow portrait live cells,
and scrolled captures on every narrow live viewport for the stuck stage.
Product code is never edited to make the harness work; the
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
and waits for two video elements for `sharing`. On `live-plan` at 390x844
and 360x740 it additionally opens the Agenda tab, capturing the sheet
geometry, then closes it. For the four live states on 390x844, 360x740,
640x360 and 568x320 it scrolls to 600px and 1200px, capturing each depth, to
prove the stuck stage holds while the notes extend (and releases at the
wrapper bottom).

## Run

```sh
node run.mjs                                # full sweep: 68 cells
QA_STATE=live-plan QA_VIEWPORT=390x844 node run.mjs   # one cell
QA_OUT=/tmp/qa.json node run.mjs            # custom results path
QA_RESIZE=1 node run.mjs                    # resize proof: join wide, cross
                                            # the 640 breakpoint both ways
                                            # and the 1100 breakout line,
                                            # open and close a chapter, then
                                            # cross 640/1100 again — same
                                            # Daily session, live tracks
                                            # survive, the PiP selected as
                                            # video[data-zone="pip"] carries
                                            # Ming's camera track while
                                            # presenting and no other visible
                                            # video carries Ming's label
QA_KEYBOARD=1 node run.mjs                  # keyboard proof: activeElement
                                            # after join, Leave, cancel and
                                            # join failure, plus Escape
                                            # closing the open sheet back to
                                            # its tab with the tab row first
                                            # in DOM
```

## Viewports

- `390x844`: mobile emulation, touch, deviceScaleFactor 3. Header 60px.
- `360x740`: narrow floor, mobile emulation, touch, deviceScaleFactor 2.
  Header 60px.
- `768x1024`: tablet, deviceScaleFactor 2. Header 60px.
- `1440x900`: desktop, deviceScaleFactor 1. Header 64px, joined room in the
  wide breakout.
- Live states only: `1024x768`, `1280x800` and `1280x720` (desktop),
  `1920x1080` (breakout capped), and short landscape `640x360`, `568x320`
  and `844x390` (call bar inside the viewport right after join; compact
  presenting with the tabs folded into the call-bar row and the iframe at
  or above 160px).

## Reading the geometry JSON

Per cell: `hScroll`, `clipped` (screen-reader-only `.visually-hidden`
spans excluded), `headerH`, `contentW`, `stageW`, `stage` (mode,
presenting, rect), `zones` (every `[data-zone]` rect with its
inside-the-stage flag), `zonesOutsideStage`, `flowHits` (room elements in
page flow beside or below the stage — empty while joined), `faceSafeY`,
`band` (central 40% of the stage), `stripTop`/`stripSource` (alert top
while it shows, else below-sheet, caption, tab row), `bandHits` (empty
outside the presenting exemptions: chapter frame, PiP, sheets and alert
plate while presenting), `sheet` (open-sheet state: below-face tops,
left-zone sides, PiP intersection, scroll), `pip` (presence, live camera
track on `video[data-zone="pip"]`, sheet/alert intersection; the main
video is the video without that attribute), `alert` (96px cap, internal scroll),
`columns` (bounded top-to-call-bar, scrolling inside), `callbar` (group
label, inside the viewport), `cornerControls` (Close room / Cancel
joining exactly 44px tall on narrow), `glass` (surface alpha 0.70,
recomputed white/lilac ratios over a white frame), `agendaLive` (one
polite count line per cell), `inScopeTargets` (sub-44px buttons/links
inside `#main`) vs `chromeTargets` (site header/footer links — reported,
owned elsewhere), `focusChecks` (keyboard-equivalent focus outline on
room controls), `deck` (`section[aria-label="Call deck"]` title +
counter + inside-the-stage flag), `deckControls` (each deck button with
an inside-the-panel flag), `pin` (sticky-root rule for the scrolled
captures: root top equals header height while the notes extend, else
root bottom equals wrapper bottom), `sticky` (legacy sticky lookup),
`frame` (chapter iframe height at or above 160px, allowlisted
`/ming/presentations/<slug>.pdf` src), `chapterTitle`, `genuiUsed`,
`scrollAtCapture` (scroll position after the join effect — proves
scroll-into-view fired). The results record also carries a top-level
`sheet` capture (Agenda tab open) on the narrow portrait live-plan cells,
plus a `prefers-reduced-motion` pass on desktop.

## Honest limits

- Chrome emulation is not iOS Safari or Android Chrome engines.
- The stand-in `canvas.captureStream()` video (labelled STAND-IN in every
  frame) is not Tavus video; there is no audio proof.
- The chapter PDF iframe paints black under headless screenshots (headless
  PDF viewer); presence, title and `src` are asserted, pixels are not.
- No email or SMS is sent; all tokens are synthetic 32-hex fixtures.
