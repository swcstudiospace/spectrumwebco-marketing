# Ming room visual-QA harness

Rerunnable sweep of the real `LiveCompanionDraft` / `MingRoom` components in
headless Chrome: 10 states over 4 base viewports plus live-only short and
wide viewports (68 sweep cells: screenshots + `results.json` with
programmatic geometry checks), 3 in-room alert cells, a desktop
control-state probe, Agenda-sheet captures on the narrow portrait live
cells, and scrolled captures on every narrow live viewport for the stuck
stage. Product code is never edited to make the harness work; the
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
and the real chapter PDFs for the chapter frame iframe in MingRoom (`data-zone="frame"`).
`entry.tsx` reads `?state=` (one of `early`, `open`, `joining`,
`live-empty`, `live-plan`, `chapter`, `sharing`, `over`, `unsupported`,
`join-failed`) and builds `window.__QA__` from `fixtures/cards.ts`. Two
extra flags layer evidence the screenshots alone cannot show, without
touching product code:

- `?transcript=1`: the Daily stub replays a four-turn fixture (two Ming
  turns, two visitor turns, one long Ming utterance) as `app-message`
  events right after join, driving the real `applyAppMessage` path in
  `MingRoom` so the caption plate and the transcript log render. Turned
  on for every `live-plan` cell (sweep, alert, probe, resize, keyboard).
- `?alert=1`: the stub's `setLocalAudio` throws, so the production
  microphone-toggle path sets `audio.error` and the in-room alert plate
  renders. Used by the alert cells only.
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
wrapper bottom). On the unfiltered sweep only (so `QA_STATE`/`QA_VIEWPORT`
single-cell runs stay single-cell) it then captures two follow-ups:

- Alert cells (`alert @ 1440x900`, `alert @ 390x844`, `alert @ 568x320`):
  join `live-plan` with `&alert=1`, fail both the Mute and the Camera
  toggles through the stub so the plate shows both device errors (the two
  messages wrap to the 96px cap on the narrow cells), wait for
  `[data-zone="alert"]`, and capture `alert-<viewport>.png` with the full
  geometry checks.
- Control-state probe (`control-probe @ 1440x900`): join `live-plan` with
  the transcript on, pick "How we build" in the left column (the room
  starts in columns mode at this width; presenting switches to the tab
  row), then open the Chapters tab and hover the selected chapter chip
  inside the sheet and the open tab (the selected look must survive
  hover: the open tab keeps the selected accent fill, `rgb(113, 55, 234)`),
  press-and-hold Mute — released off-element so the toggle never fires —
  must change the fill without touching `aria-pressed`, and keyboard-focus
  a call-bar button and a tab-row button
  with `{ focusVisible: true }`, recording computed background/outline and
  screenshot crops (`control-probe-chip-hover.png`,
  `control-probe-tab-hover.png`, `control-probe-pressed.png`,
  `control-probe-focus-callbar.png`, `control-probe-focus-tabs.png`)
  proving the full focus ring paints inside its row.

## Run

```sh
node run.mjs                                # full sweep: 68 cells + 3 alert cells + control probe
QA_STATE=live-plan QA_VIEWPORT=390x844 node run.mjs   # one cell
QA_OUT=/tmp/qa.json node run.mjs            # custom results path
QA_BOARD_ENDED=1 node run.mjs              # offline joined/closed board lifecycle regression
                                            # (writes board-ended.json)
QA_BOARD_INTERACTIONS=1 node run.mjs      # offline response-rejection and edit-retention probes
QA_BOARD_LAYOUT=1 node run.mjs            # reduced-motion board layout captures, desktop and narrow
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
                                            # in DOM, plus chapter-while-
                                            # sharing: picking a chapter chip
                                            # while Ming shares keeps the
                                            # Chapters sheet open with focus
                                            # on the chip, and ending the
                                            # share (stub
                                            # `window.__qaStopSharing()`)
                                            # moves focus to Hide chapter
                                            # with the sheet closed, and
                                            # picking the open chapter again
                                            # from the reopened sheet closes
                                            # it with focus on Hide chapter,
                                            # plus
                                            # focus-survives-switch: focus on
                                            # the deck Next button survives a
                                            # 1440→390 resize (Deck tab opens
                                            # expanded), plus toggle-focus-
                                            # survives-switch: focus on the
                                            # deck Hide toggle moves to the
                                            # Deck tab with its sheet open
                                            # after the same resize, plus
                                            # toggle-focus-no-steal: after the
                                            # toggle and a click on plain page
                                            # text, the same resize opens no
                                            # sheet and moves no focus, plus
                                            # transcript-follows: 12
                                            # stub-spoken lines
                                            # (`window.__qaSpeak(text, who)`)
                                            # keep the open Transcript log
                                            # bounded, pinned and showing the
                                            # last line, plus transcript-
                                            # survives-switch: following at
                                            # 390 stays following in the 1440
                                            # column, and a scrolled-up
                                            # `[data-line-id]` anchor returns
                                            # at its offset in the reopened
                                            # sheet
QA_ALERT=1 node run.mjs                     # only the three alert cells
                                            # (writes alert.json)
QA_PROBE=1 node run.mjs                      # only the desktop control-state
                                            # probe (writes probe.json)
QA_CUES=1 node run.mjs                       # only the share, cue and Daily-error
                                            # cells: share-frame-open at
                                            # 1440x900 and 390x844 (stub
                                            # `window.__qaStartSharing()`),
                                            # then share-frame-stop on the
                                            # same 1440x900 page (stub
                                            # `window.__qaStopSharing()`),
                                            # cue-doc-open, cue-page-clamp
                                            # (loaded with `&lateprovider=1`
                                            # and a `#k=` fragment, proving
                                            # the emailed key survives the
                                            # provider remount: the join args
                                            # on `window.__JOIN_ARGS__`
                                            # carry it with the fragment
                                            # cleared), cue-unmapped,
                                            # cue-share-stop (mapped cue,
                                            # share start, share stop on the
                                            # Chapters toggle) and
                                            # cue-legacy-ignored, plus
                                            # camera-error-alert, all at
                                            # 1440x900 (writes cue.json with
                                            # per-scenario records plus
                                            # cue-*.png and share-frame-*.png
                                            # screenshots; cues go through
                                            # `window.__qaCue(name, args)`
                                            # with a neutral name and
                                            # a `document_id`, except the
                                            # legacy cell)
QA_SPEECH=1 node run.mjs                     # only the speech-guard cells:
                                            # speech-caption and speech-log
                                            # at 1440x900 and 390x844 (stub
                                            # `window.__qaSpeak(text, who)`;
                                            # a partly held pal line, a fully
                                            # held pal line, the blocked card
                                            # line rendering without its
                                            # placeholder, and a verbatim
                                            # visitor line; writes speech.json
                                            # with per-scenario records plus
                                            # speech-*.png screenshots,
                                            # including the held-caption and
                                            # held-sheet captures)
```

`QA_BOARD_ENDED=1` uses the real room with the fake Daily and Convex
boundaries and an offline, controllable genui response queue. It exercises
pre-join and cancelled joining, an accepted catalogue-derived scene, viewer pin
and dismissal, a held response resolved after close, changed card inputs,
fresh-session isolation, and the catalogue fallback. The known production logo
image URL is intercepted and fulfilled from `public/email/logo.png`; other
unexpected non-local browser requests fail the run. The interaction and layout
probes use the same fake boundaries. Layout screenshots are written to
`results/board-layout-*.png` for separate human inspection; headless geometry
does not establish legibility or real-device behavior. These probes do not
close the phase 34 security hold or live Tavus and device acceptance gates.
Regenerate the shell from the current integrated production build before
running any geometry probe.

The interaction probe also intercepts the room's 900 ms debounce timer in a
separate fake-room page. It advances that timer to 899 ms and then 900 ms,
checks final-only transcript payloads, and checks request aborts on a newer
utterance and on leaving. The layout probe exercises share, missing-Ming and
chapter fallbacks at both viewports with reduced motion, checks control hit
targets and keyboard activation, and captures each state. These are offline
probes; their presence is not a claim that they have passed.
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
video is the video without that attribute), `pipClearance` (the PiP
intersects none of the chapter frame, the chapter iframe, the shared slide
(`video[aria-label^="The slide Ming is sharing"]`), or the sheet),
`alert` (96px cap, internal scroll), `captionFit`/`alertFit` (plates no
wider than the stage with no clipped horizontal overflow; the alert at most
96px tall and inside its slot; the caption carries `tailVisible`, the last
character inside the clamp box and the plate), `glassOverflow` (wrapping
`[data-glass-control]` nodes whose `scrollHeight` exceeds `clientHeight`
— empty when nothing clips),
`ariaControlsMissing` (every `aria-controls` id resolves to a node in the
DOM — empty when all resolve), `sheetToggles` (Show/Hide buttons inside a
sheet — empty or the cell fails), `hiddenFocusables` (tabbables under
`.visually-hidden` in the stage — empty or the cell fails), `callbar` (group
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
plus a `prefers-reduced-motion` pass on desktop. Alert cells record the
same per-cell fields under `alert @ <viewport>`. The control probe records
`control-probe @ 1440x900` with `pass`, the hover backgrounds for the
selected chip and the open tab, the press-and-hold background, and the
computed outline plus `ringInsideRow` for the focused call-bar and tab-row
buttons.

## Evidence captures

Every file below lands in `results/` on a full sweep:

- `{state}-{viewport}.png`: the sweep cell (68 files).
- `{state}-{viewport}-sheet.png`: the Agenda sheet open on the narrow
  portrait live-plan cells (`live-plan-390x844-sheet.png`,
  `live-plan-360x740-sheet.png`).
- `{state}-{viewport}-s600.png` / `-s1200.png`: the stuck-stage scroll
  depths on the four live states over 390x844, 360x740, 640x360, 568x320.
- `alert-1440x900.png`, `alert-390x844.png`, `alert-568x320.png`: the
  in-room alert plate after the failing microphone toggle.
- `share-frame-open-1440x900.png`, `share-frame-open-390x844.png`,
  `share-frame-stop-1440x900.png`, `cue-doc-open-1440x900.png`,
  `cue-page-clamp-1440x900.png`, `cue-unmapped-1440x900.png`,
  `cue-share-stop-1440x900.png`, `cue-legacy-ignored-1440x900.png`,
  `cue-camera-error-1440x900.png`, `cue.json`: the `QA_CUES=1` proof driving
  the production screenVideo track, tool-call cue and camera-error paths
  through the stub hooks.
- `speech-1440x900.png`, `speech-390x844.png`,
  `speech-held-1440x900.png`, `speech-held-390x844.png`,
  `speech-held-sheet-390x844.png`, `speech.json`: the `QA_SPEECH=1` proof
  driving the production transcript path through the stub speak hook,
  asserting the held words never reach the caption or the Live log while
  the placeholder, the clean sentence and the visitor line do.

## Honest limits

- Chrome emulation is not iOS Safari or Android Chrome engines.
- The stand-in `canvas.captureStream()` video (labelled STAND-IN in every
  frame) is not Tavus video; there is no audio proof.
- The chapter PDF iframe paints black under headless screenshots (headless
  PDF viewer); presence, title and `src` are asserted, pixels are not.
- No email or SMS is sent; all tokens are synthetic 32-hex fixtures.
- Tool cues, share starts and stops, spoken lines and Daily errors are
  synthesized through the stub with real payload shapes; no Tavus room sent them.
