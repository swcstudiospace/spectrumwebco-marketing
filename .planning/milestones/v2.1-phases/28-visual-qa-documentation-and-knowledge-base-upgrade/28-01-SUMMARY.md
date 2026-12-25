# Phase 28 Plan 01: Room Visual QA Sweep Summary

> Round 3 (production-faithful shell + breakout/pin/chrome fixes) is the
> verdict that counts. Rounds 1–2 are retained as method history.

## Round 3 verdict table (faithful shell, final code)

56 cells: all states × 390/360/768/1440, plus live states × 1024/768,
1280×800, 1280×720, 1920×1080. PASS = screenshot looked at, all checks
green. FIXED = round-3 change with before/after evidence below.

| State | 390x844 | 360x740 | 768x1024 | 1440x900 |
|---|---|---|---|---|
| early | PASS | PASS | PASS | PASS |
| open | PASS | PASS | PASS | PASS |
| joining | PASS | PASS | PASS | PASS |
| live-empty | PASS (r2 pin holds) | PASS (r2 pin holds) | PASS (r2 flow holds) | FIXED (breakout floats deck; fold; Hud-off; banner) |
| live-plan | PASS (r2 pin holds) | PASS (r2 pin holds) | PASS (r2 flow holds) | FIXED (breakout floats deck; fold; Hud-off; banner) |
| chapter open | PASS (r2 pin holds) | PASS (r2 pin holds) | PASS (r2 flow holds) | FIXED (breakout; fold; Hud-off; banner) |
| screen sharing | PASS (r2 pin holds) | PASS (r2 pin holds) | PASS (r2 flow holds) | FIXED (breakout; fold; Hud-off; banner) |
| over | PASS | PASS | PASS | PASS |
| unsupported | PASS | PASS | PASS | PASS |
| join failed | PASS | PASS | PASS | PASS |

| Live state | 1024x768 | 1280x800 | 1280x720 | 1920x1080 |
|---|---|---|---|---|
| live-empty | PASS (flow fallback) | FIXED (breakout floats) | FIXED (breakout; fold fits) | FIXED (breakout floats) |
| live-plan | PASS (flow fallback) | FIXED (breakout floats) | FIXED (breakout; fold fits) | FIXED (breakout floats) |
| chapter open | PASS (flow fallback) | FIXED (breakout floats) | FIXED (breakout; fold fits) | FIXED (breakout floats) |
| screen sharing | PASS (flow fallback) | FIXED (breakout floats) | FIXED (breakout; fold fits) | FIXED (breakout floats) |

Totals: 40 PASS, 16 FIXED, 0 OPEN. The 768x1024 sub-44px flags stay
out-of-scope observations (desktop control sizes at tablet; the 44px rule
is narrow-only, criterion unchanged).

## Round 3 defects and fixes

**1 — overlay never floated (major).** Stages capped by the 1040 main
(590px at 1440) never reached the 774/600 float thresholds, so the
interactive deck/brand overlay — the room's headline feature — never
appeared on desktop. Thresholds unchanged (the band rule stands); the
stage was widened instead: while JOINED on ≥1100px viewports the room
section breaks out transform-free (`width min(1320px, calc(100vw - 48px))`,
`margin-left calc(50% - min(660px, calc(50vw - 24px)))`, joined-only,
narrow never, no h-scroll at any viewport including scrollbar width, no
ancestor overflow in the chain). Measured stages: 918px (1440/1920),
830px (1280), 574px (1024, clean flow fallback). The existing rule then
floats the 220px deck and brand chip outside the band. Before
(`/tmp/ming-qa/results/live-plan-1440x900.png` round-2 run: deck in flow)
vs after (`/tmp/ming-qa/results/crops2/zoom-float1440.png` and
`crops3/mont-g1.png`, viewed): deck + brand over video, face clear,
`bandHits` empty, deck text 12px readable, deck scrolls internally
(maxHeight 46% + overflow auto) by design, whiteboard/aside sensible.
`roomBreakout`/`stageCanvasHeight`/`stageCanvasMinHeight` are pure and
unit-tested in `lib/stage-float.test.ts`.

**2 — call bar below the fold (major).** Wide stage was fixed 540px from
~345px down. Fix: the room scrolls into view once on join at ALL widths
(smooth unless reduced motion; the root `scroll-padding-top`
`calc(var(--header-h) + 24px)` clears the header — a local margin
double-compensated to scrollY 91 and was removed after measurement
proved it), and the wide canvas is
`min(540px, calc(100svh - 260px))` (floor 340). Measured after join:
1440x900 Leave bottom 820/900, 1280x720 Leave bottom 664/720, scrollY
167/167/235. Focus no longer scroll-jumps (`preventScroll`, join scroll
owns position). Before: Leave at 737/720 (17px under). After: probes
`probefold6` numbers above, first-viewport crops
`crops3/mont-g3.png` (call bar visible at 1280x720).

**3a — header covered page top (major).** `main` margin-top 48px < 60/64px
header hid the Live banner's first 12–16px. Fix in
`app/meetings/[token]/page.tsx` (serves both routes, shell states
included): both mains start at 76px. Pinned `top` still measures 60/64px.
Before/after: `crops3/mont-h1.png`, `mont-h2.png` (banner fully clear).

**3b — Hud over call controls (major).** Fixed bottom-centre decorative bar
crossed Leave/Mute/Camera. Fix: page-scoped rule
(`main[data-meeting-page] ~ .hud{display:none}` via a `<style>` element in
the page file; layout untouched, other pages untouched). Before: round-2
montages (Hud over call bar). After: `zoom-float1440.png`, all round-3
cells (`hudDisplay:none` measured).

**Round-1 touch rows (carried).** Still zero in-scope small targets on
390/360.

## Measurements per viewport

Header 60/60/60/64px; content 390/360/768/1040px; live-plan stages
296/266/399/918 (+574/830/830/918 new). No horizontal scroll anywhere;
no clipped text; no band/overlay intrusion; zero page errors in 56 cells
+ 16 scroll captures. Focus outline `auto 1px` with `:focus-visible`;
muted-text contrast unchanged (all body pairs ≥ 4.5). `scrollAtCapture`
167 wide / 135–235 narrow proves the join scroll at every width.

## Evidence viewed (round-3 run)

56 full pages `/tmp/ming-qa/results/<state>-<viewport>.png`,
first-viewport crops (`crops2/`, `crops3/`), montages `mont-f1..f10`
(rebuilt), `mont-g1..g3` (1280/1920/1024/720), `mont-h1/h2` (banner),
`mont-s1..s3` (pin), `results/results.json` (zero errors; genui remote in
every live cell; 1 video, 2 sharing; chapter iframe present; compact text;
`scrollAtCapture`), plus probes `probefold6` (fold), skip-link probe
(hidden at top:-60, focus on Leave), scroll traces, and unit tests.

## Not fixed (listed)

- Footer/header sub-44 links and 768 desktop-size controls: layout chrome
  / out-of-criterion observations, other ownership.
- Chapter PDF iframe paints black headless (viewer limit); `src`, title,
  presence asserted — pixels human-deferred.
- Deck internal scroll region and cover-crop face position on real media.
- Agenda "Next:" wording is the sibling's active work
  (`lib/discovery-checklist.ts`, `lib/build-plan-pdf.tsx` untouched);
  agenda tests use `DISCOVERY_CHECKLIST[i].question`, never literals.

## Deviations and method notes

- Thresholds in `lib/stage-float.ts` unchanged (774/600 stand — the
  breakout lifts stages to them); only pure helpers added, with reasons
  above. Shrink-to-fit rejected again (fragile clearance).
- Full-page captures reset to scroll-top first (Chrome tiles otherwise
  ghost the off-screen fixed skip link; proven artifact, not product).
- `.visually-hidden` spans excluded from the clip check (intentional 1px).
- `html{overflow-x:clip}` noted: no ancestor clipping of breakout/sticky.
- No architectural changes; no bugs found in unrelated files.

## Human-deferred list

Real Tavus video and Daily audio; iOS Safari and Android Chrome engines;
live email and SMS delivery; chapter PDF pixels in a real browser; feel of
the breakout stage, pinned stage, PiP and cover-crop on real handsets and
real media aspect ratios.

## Round 3b — floating deck controls below the fold (FIXED)

The floating deck (`maxHeight: 46%; overflow: auto`) scrolled its Previous /
Next / Ask-this buttons with the body: on the long video-intake slide the
visitor saw "1 / 5" with no visible way to advance. Fix in
`components/draft/CallVisuals.tsx` (floating variant only; in-flow decks
are fully expanded): the card is a flex column, the header and control row
stay fixed, and only the slide body scrolls (`flex: 1 1 auto; overflow:
auto; min-height: 0`, aria-live kept on the body). The scroll cue is pure
CSS and genuinely conditional — a content-attached cover (`local`) hides a
viewport-attached shadow (`scroll`) exactly at the end, so it shows only
while more body sits below the fold. Sizing, 44px narrow targets and
face-band clearance unchanged. Before
(`/tmp/ming-qa/results/crops3/zoom-deck-controls.png`, buttons cut at the
card fold, viewed) vs after
(`/tmp/ming-qa/results/crops3/zoom-deck-after.png` longest slide and
`zoom-deck-questions.png` with Previous/Next/Ask-this, both viewed):
geometry `deckControls` reports every deck button inside the card at
1440x900 and 1280x720 on both slides. Unit test pins the structure
(flex column, scroller, conditional cue, controls outside the live region
by div-depth scan; in-flow unchanged).

## Review fixes (28-REVIEW-ROOM.md: 0 BLOCKER, 0 HIGH)

M-1 (breakout RTL): `marginLeft:0` pair became
`marginInlineStart`/`marginInlineEnd: 0` — LTR pixel-identical (geometry
unchanged: hScroll passes, breakout stages still 830/918px), correct
centering under `dir="rtl"`.

M-2 (deck scroller keyboard): the floating body scroller carries
`tabIndex={0}`, `role="region"`, `aria-label="Deck body: <title>"` on the
polite live region (review's exact snippet, floating-only; in-flow decks
have no fold and no tab stop). Unit test asserts the attributes on
floating and their absence in flow.

M-3 (short-landscape pin cap): the sticky wrapper is capped at
`maxHeight: calc(100svh - headerTop - 8px)` with `overflowY: auto`, so the
agenda scrolls inside instead of clipping out of reach; the call bar sits
above it and stays reachable. Measured: 640x360 sticky 292px
(cap 360−68), Leave bottom 352/360; 568x320 sticky 252px (cap 320−68),
Leave bottom 254/320 — viewed in
`/tmp/ming-qa/results/probe-640x360.png` and `probe-568x320.png`.
Harness gains both as live-only cells. I-1–I-6 skipped (none a one-line
obvious win; I-4's `:has()` hardening and I-2's threshold bump explicitly
not worth it per the review).

Re-proved by true-viewport probe after join (1440x900 scrollY 167 Leave
744/900; 1280x720 Leave 664/720; 390x844 scrollY 235 stage+bar+agenda in
fold; deck controls inside and Hud none throughout) plus the short-port
screenshots above.

## Greptile round 1 (room UI findings)

P1 resize drops playback: narrow/wide/pinned layouts swapped the whole
media tree while the attach effect watched only call state, so new
video/audio elements stayed empty. Fix: media elements live in state via
stable callback refs; the attachment effect depends on the elements and
reattaches main, PiP and voice on any replacement without touching the
call. Proof: `QA_RESIZE=1` joins at 1440 and crosses 640 both ways plus
the 1100 breakout line — every step reports each video with a live track,
readyState 4, playing, the voice element with a live audio track,
joinCount 1 and destroyCount 0
(`/tmp/ming-qa/results/resize.json`, screenshots `resize-*.png`,
post-resize narrow/breakout views
`crops3/check-resize-390x844.png`, `check-resize-1000x700.png`).

P2 leaving loses keyboard focus: a comment edit had dropped the idle/error
branches, so focus died on body after Leave, cancel and failure
(reproduced first). Fix restores explicit paths through pure
`roomFocusTarget` (`lib/room-focus.ts`, unit-tested: joined→leave,
opening/joining→cancel without consuming the pending flag, idle/error→Join
control with status fallback, closing→none), all `preventScroll`. Proof:
`QA_KEYBOARD=1` reports Leave after join, Rejoin Ming after Leave, Cancel
joining while opening, Join in your browser after cancel, Try joining
again after failure (`/tmp/ming-qa/results/keyboard.json`).

P2 compact announces the clock: minutes moved out of the atomic live
region into a plain line beneath it (phase + count stay live), mirroring
the full variant; `lib/call-agenda-view.test.ts` asserts the region text
excludes minutes while the markup still shows them.

P2 board rows close content: `ResourceBoard` reset unconditionally on new
ids; now keeps the open row via exported `nextBoardOpen` (same
render-phase pattern as the whiteboard's `revalidateSelection`), with an
`initialOpenId` mount seam; unit tests cover keep/fallback plus the mount
paths. 24-cell live subset re-run on final code, zero findings
(`results/g1-*.json`).

## Pre-push review fixes (28-REVIEW-GREPTILE-R1-ROOM.md: 0 BLOCKER)

MEDIUM-01 detached streams: replaced elements release `srcObject` in the
callback ref via a side ref (updaters stay pure — the reviewer's snippet
does side effects inside one, which StrictMode double-runs), and pal-leave
or session teardown detaches still-mounted elements in the attach effect's
early return. Same-stream reattach never passes a clearing path (equality
checks both places); `QA_RESIZE` stays green.

HIGH-02 focus decision: the effect body is now pure `nextRoomFocus`
(pending/target/focused/inRoom → focus/clearPending, review's shape),
unit-tested across opening→joining→joined, joining→error, closing→idle
and outside-focus steals; MingRoom uses it with identical behaviour and
`QA_KEYBOARD` stays green (Leave, Rejoin, Cancel, Join, Try-again).

HIGH-01 board wiring: no DOM library allowed, so sequence tests
(append/reorder/remove/empty) pin `nextBoardOpen`, and a harness check
opens a ResourceBoard row, appends a beat through a second genui response
and asserts it stays `aria-expanded` (`QA_BOARD`, green on final code; a
revert-run against old code was attempted but no-op'd because the fix was
already committed, so the negative control rests on the helper tests).
I-1–I-6 skipped (none a one-line obvious win).
A stray `git stash pop` of another branch's old stash dirtied four
unrelated files mid-task; the orchestrator restored them, the stash was
left untouched, and no reset/checkout was used afterwards.

## Gates

`npm test` 68 files / 904 tests pass; `npm run lint` 0 errors (4
pre-existing convex/_generated warnings untouched); `npx tsc --noEmit
--incremental false` clean except two errors in the peer-owned
`app/api/meetings/notify/route.test.ts` (re-ran, reported, left alone);
`package.json` diff empty; no Tavus/Daily/booking/email/SMS/provider side
effects; screenshots and bundle output only under /tmp (never committed).

## Round 2 (history)

Faithful shell, 24 PASS / 16 FIXED / 0 OPEN: B1 band-fit (deck/brand flow
below 774/600px stages), B2 narrow pinned stage + compact agenda, touch
rows. Round 3 keeps B1's rule and B2's pin; breakout re-enables floating
on desktop, fold sizing + join scroll + banner/Hud fixes complete the page.

## Round 1 (void method history)

Unfaithful shell gave 28 PASS / 12 FIXED / 0 OPEN for narrow touch
targets only; void because every width/wrap/overlap measurement was off
production. The touch-row fixes survive and re-proved clean.
