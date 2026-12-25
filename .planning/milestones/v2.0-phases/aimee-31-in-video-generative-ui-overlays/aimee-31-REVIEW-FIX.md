# Phase 31: Code Review Fix Report (in progress)

Parallel fix contract: FixPanels / FixRoom / FixHarness edit disjoint files and
each appends its own section below. Do not overwrite another agent's section.

## FixPanels

Owner: panel/overlay surface files — `components/draft/glass.ts`,
`components/draft/CallVisuals.tsx`, `components/draft/OrbitPanels.tsx`,
`components/draft/CallAgenda.tsx`, `components/draft/CallWhiteboard.tsx`,
`lib/call-scene.ts`, tests `lib/call-visuals.test.ts`,
`lib/call-agenda-view.test.ts`, `lib/call-whiteboard.test.ts`.

Verification: `npx vitest run lib/call-visuals.test.ts
lib/call-agenda-view.test.ts lib/call-whiteboard.test.ts lib/call-scene.test.ts`
→ 4 files, 54/54 pass. `npx tsc --noEmit -p .` → clean (run while FixRoom's
MingRoom edits were mid-flight; zero errors in owned files).

### Fixed

- W1 (code review) — SlideBody non-unique string keys
  (`components/draft/CallVisuals.tsx:106,118,174`): nodes keyed
  `` `${node}-${index}` ``, both `lines.map` sites keyed `` `${line}-${index}` ``.
- IN (code review) — dead `keepMounted` branch (`OrbitPanels.tsx:54-57,141-144`):
  now live — `CallAgenda` renders through `PanelShell` with `keepMounted`, so a
  collapsed agenda keeps its polite count region mounted; comment rewritten to
  describe the toggle + keepMounted + sheet (`bare`) contract truthfully.
- IN (code review) — dead `whiteboardPoints` wide branch + stale comment
  (`CallWhiteboard.tsx:24-37`): dropped the unreachable `narrow === false` row
  layout and the now-constant parameter → `whiteboardPoints(count)`; call site
  updated; comment now states the single stacked layout.
- UI priority fix 1 — hover beats selected/pressed (`glass.ts:168-180`): `:hover`
  now excludes `:disabled`, `[aria-pressed="true"]`, `[aria-current="true"]`
  and `[data-glass-tab][aria-expanded="true"]`; two `:active` rules (plain and
  selected-state) sit later at equal-or-higher specificity so the pressed layer
  shows during a click on any control. Selected/danger/disabled order preserved.
- UI priority fix 3 (panels) — every owned column panel gets the PanelShell
  header toggle (visible Hide/Show, `aria-expanded`, `aria-controls` → a node
  that exists in both states): `GenDeck` (`call-deck-body`, label "Deck"),
  `ResourceBoard` (`call-board-body`, label "On the board"), `CallAgenda`
  (`call-agenda-body`, label "Call agenda", `keepMounted`),
  `CallWhiteboard` (`call-whiteboard-body`, label "On the whiteboard"). All
  start open. Each takes an optional `bare` prop (default false) forwarded to
  `PanelShell` so the sheet rule (expanded, no toggle) works when FixRoom
  passes `bare={mode !== "columns"}`. OrbitPanels comment fixed as part of this.
  Note: GenDeck section `aria-label` changed "Call deck" → "Deck" (PanelShell
  uses one label for heading + name); test updated. MingRoom's scene-null deck
  fallback still says "Call deck" — FixRoom's file, flagged to FixRoom.
- UI priority fix 6 — `[data-float]` gets the surface blur (`glass.ts:182`):
  `backdrop-filter` + `-webkit-backdrop-filter` with `GLASS_BLUR` added to the
  `[data-float]` rule (shadow kept).
- Color — `OrbitPanels.tsx:91`: `#7137ea` → `GLASS_ACCENT` (imported); added
  `export const GLASS_STAGE_BG = "#0f0a1f"` to `glass.ts:24` per shared
  interface 1 (FixRoom imports it). All existing glass.ts export names kept.
- Color/transition — `glass.ts:173`: transition targets `background` (the
  property hover/pressed/selected actually rewrite) instead of
  `background-color`; reduced-motion rule untouched.
- Typography — whiteboard "Pinned"/"On the call" tags
  (`CallWhiteboard.tsx:122-131`): Label role — uppercase + 0.08em tracking at
  11/600. Deck slide title (`CallVisuals.tsx:55-63,236`): Control 13/600 white
  (`slideTitle`) instead of a second Label eyebrow.
- Spacing — snapped to the 4px grid: identity plate `6px 10px` → `8px 12px`
  (plate height stays 40 = top-bar height); `marginLeft: 6` → 8 (deck badges,
  orbit badge, whiteboard tags); `gap: 6` → 8 (resources list, board list);
  `marginTop: 10` → 8 (deck nav, brand row, services list, shapes list,
  whiteboard live region); `marginTop: 6` → 8 (board detail, boundary line);
  `marginTop: 2` → 4 (service status/line); `"10px 0 4px"` → `"8px 0 4px"`,
  `"2px 0 6px"` → `"4px 0 8px"`, `"6px 0 0"` → `"8px 0 0"`. Kept the accepted
  BrandPanel narrow link padding `10px 14px 10px 0` (44px target, per report).
- Visuals — identity plate content-fit (`CallVisuals.tsx:81`):
  `display: inline-flex` (keeps `maxWidth: 320`).
- Experience — wrapping controls grow (`glass.ts:129-134`): `glassControl`
  uses `minHeight` instead of `height`. Covers board rows, whiteboard `rowBtn`
  and (in FixRoom's file) chapter chips; single-line controls still measure
  exactly 32/44. Flagged to FixRoom.
- Copywriting — deck slide title (`lib/call-scene.ts:170`): "On the board" →
  "What's on the board" (was a duplicate of the panel name). No test asserted
  the old title; none added (wording-test ban).
- PanelShell (`OrbitPanels.tsx:107,119,124`): added optional
  `layout?: "stacked" | "side"` prop rendering `data-layout` on the section,
  preserving the deliberate parity markers the agenda/whiteboard tests assert.
  Prop contract otherwise unchanged (FixRoom-confirmed).
- Follow-up (Main): deck accessible name restored — `PanelShell` gained an
  optional `ariaLabel` prop (section + region use it, visible heading still
  uses `label`); `GenDeck` passes `label="Deck"` with `ariaLabel="Call deck"`,
  matching the UI-SPEC fixed name, the harness selector and MingRoom's
  scene-null fallback. Test reverted to `aria-label="Call deck"`;
  `lib/call-visuals.test.ts` 14/14 pass, `tsc` clean.
- Follow-up (Main/harness): dangling `aria-controls` in `PanelShell` — the
  collapsed non-`keepMounted` branch rendered nothing, so e.g. the collapsed
  About toggle's `aria-controls="orbit-brand"` resolved nowhere. The
  controlled region now always stays mounted with its id: collapsed + not
  `keepMounted` renders it empty with `hidden` (children unmount, panels stay
  light); `keepMounted` keeps the visually-hidden children for live regions,
  as before. Contract comment updated. 3 test files 41/41 pass, `tsc` clean.
- Follow-up (Main/FixRoom): `PanelShell` gained optional `fill?: boolean`
  (default false) for the transcript sheet — when true and the body is open
  (`bare || open`), section and region each add
  `{ flex: "1 1 auto", minHeight: 0, display: "flex", flexDirection: "column" }`
  so the log is the only scroller. No change when false or in any collapsed /
  hidden branch. 3 test files 41/41 pass, `tsc` clean.

### Tests

- Updated (contract changed): GenDeck keeps `aria-label="Call deck"` via the
  new `ariaLabel` prop (visible heading "Deck"); `height:44px`
  pins → `min-height:44px` (deck + whiteboard narrow tests — same 44px-target
  coverage, no styling pin deleted outright); `whiteboardPoints` suite rewritten
  for the single stacked layout; glyph test call updated.
- Added (structural only, no wording/source-text): toggle-exists-and-wired
  assertions (`aria-expanded="true"` + `aria-controls` → existing region id)
  for all four panels.
- `lib/call-scene.test.ts` untouched (no title assertion); run green as a
  regression check on the rename.

### Declined

- None. W2, W3, IN-03, IN-04 and all MingRoom/stage-float/harness findings are
  owned by FixRoom / FixHarness.

## FixRoom

Owner: room/stage files — `components/draft/MingRoom.tsx`, `lib/stage-float.ts`,
`lib/stage-float.test.ts`. No commits (per contract); no other files touched.

Verification: `npx vitest run lib/stage-float.test.ts` → 42/42 pass.
`npx tsc --noEmit -p .` → clean. `npx eslint components/draft/MingRoom.tsx
lib/stage-float.ts lib/stage-float.test.ts` → 0 errors. Gates ran in the main
checkout (no worktree per contract), so the numbers reproduce from this tree.

### Fixed

- W2 (code review) — RoomPanel dangling `aria-controls` (`MingRoom.tsx:277-281`):
  the body now stays mounted in both states (`hidden` when collapsed) so the
  toggle's `aria-controls` always points at a node in the DOM. Visible
  Hide/Show + `aria-expanded` kept; all panels start open (`notesOpen` now
  defaults true, `transcriptOpen` added default true).
- W3 (code review) — chapter focus-pending consumed while sharing blocks the
  move (`MingRoom.tsx:678-687`): the flag is now consumed only when
  `chapter && !sharing`, so a chapter picked during a shared slide moves focus
  to Hide chapter once sharing ends and the frame exists.
- IN (code review) — `Math.min(96, 96)` no-op (`lib/stage-float.ts:197`):
  replaced with `96`, comment kept.
- IN (code review) — unconditional `setSize` in the ResizeObserver path
  (`MingRoom.tsx:162-168`): functional equality guard skips the update when
  the measured size is unchanged. Same guard added to the `frameTitleW`
  measurement (`MingRoom.tsx:589-592`).
- UI priority fix 2 — focus ring clipped in call bar / tab row
  (`MingRoom.tsx:1042`): both scroll rows (and their unmeasured fallbacks) get
  4px padding (ring reach: 2px outline at 2px offset) with a compensating -4px
  margin and `box-sizing: content-box`, so the content rect is unchanged and
  the two-tone ring paints in the padding instead of clipping at the scroll
  edge. Row geometry untouched.
- UI priority fix 3 (transcript) — TranscriptPanel now renders through the
  shared `PanelShell` with `keepMounted` (`MingRoom.tsx:390`), with its own
  Hide/Show toggle starting open (`room-panel-transcript-body`); `role=log`
  stays mounted and announcing while collapsed.
- UI priority fix 4 — content-fit caption and alert plates (interface 4c):
  slot rects from `stage-float` stay; each plate is an inner `width:
  fit-content; max-width: 100%` box centered in its slot and anchored by
  bottom (`alignItems: flex-end`), alert capped at `maxHeight: 96`
  (`MingRoom.tsx:1295-1341,1384`). `data-zone` stays on the slot,
  `data-glass-surface` moves to the plate.
- UI priority fix 5 — PiP never covers frame/iframe/slide/sheet (interface
  4a, `lib/stage-float.ts:321-344,396-400`): wide presenting leaves a right
  gutter (`frame.w = pip.x - g - m`); narrow starts the frame below the PiP
  (`regFrameTop = frameTop + pipH + g`, full width); compact narrows the frame
  by the PiP width (`w = pip.x`); rules that cannot keep `iframeH >= 160`
  fall to compact. Frame header math in `MingRoom.tsx:1029,1202` updated
  (gutter already excluded; no double subtraction).
- UI priority fix 5 (tests) — updated 8 presenting vectors to the new geometry
  (390x844 → regular-b below the PiP; 360x740 → compact rather than running
  under the PiP) and added a `stageLayout PiP clearance` block with boundary
  vectors at 1440x900, 1280x720, 768x1024, 390x844, 360x740, 640x360, 568x320
  and 844x390 asserting zero frame/sheet/alert-vs-PiP intersection,
  `iframeH >= 160`, and frame inside the stage. `checkInvariants` now also
  asserts frame-vs-PiP (covers the shared-slide rect, which rides the frame).
- UI priority fix 7 — caption/alert JSX moved before the call-bar group in DOM
  (`MingRoom.tsx:1295-1341` vs call bar at `1342`); absolute positions
  unchanged, so nothing moves on screen.
- UI priority fix 8 — shared slide contained in the frame rect while sharing
  (interface 4b, `MingRoom.tsx:1138-1150`): the main video takes
  `layout.frame` bounds with `object-fit: contain` when sharing (full-stage
  fallback only before measurement). PiP/voice continuity untouched.
- Color — all report-listed stage literals replaced with glass tokens
  (`MingRoom.tsx`): `#e0d5ff` → `GLASS_TEXT_SECONDARY`, `#ffffff` →
  `GLASS_TEXT`, `1px solid rgba(255,255,255,0.24)` → `GLASS_BORDER`,
  `#0f0a1f` → `GLASS_STAGE_BG` (stage, slide letterbox, PiP), PiP hairline →
  `GLASS_CONTROL_BORDER` (0.4 → 0.3 hairline unification). Untouched by
  design: page-card colors, Transcript page section, iframe/slide `#ffffff`
  paper, pre-join Join button.
- Typography — caption speaker label is now Label-role uppercase
  (`MingRoom.tsx`, `textTransform: "uppercase"`, tracking kept).
- Spacing — caption `paddingTop: 3` → 4 (4px grid); other MingRoom stage values
  already on-grid.
- Experience — `data-float` removed from chapter chips and the frame-header
  Hide chapter (in-panel controls); kept on call bar, tab row, Close room and
  the compact Hide chapter (true floats). Chapter-chip wrap growth comes from
  `glassControl` `minHeight` (FixPanels, verified in `glass.ts:134`).
- Copywriting — caption slot shows the visible name tag
  ("Ming · SI Solutions Architect") before the first transcript line when the
  identity plate is logo-only (`captionSlot.withNameTag`), so the SI wording
  stays on phones (`MingRoom.tsx:1016-1017` + plate body).
- G1 (Greptile) — columns→tabs focus loss (`MingRoom.tsx:697-723`): a layout
  effect opens the tab whose panel holds `document.activeElement` when the
  room lands in tabs mode (agenda/chapters/transcript/notes+about/deck/plan/
  board+whiteboard mapping); focus itself never moves. Layout timing keeps it
  in the same paint and satisfies `react-hooks/set-state-in-effect`.
- G2 (Greptile) — transcript follow in tabs (`MingRoom.tsx:1060`): the inner
  log is now height-bounded in every mode (240 columns / 200 tabs-sheet) so
  the follow-unless-scrolled-up effect keeps working; `role=log` kept on the
  inner scroller.
- Greptile: chapter picks lose keyboard focus, second half
  (`MingRoom.tsx:555-561,662-667,685-699`): `sharingRef` mirrors the committed
  sharing state for the `[]`-deps `showChapter`, which now skips
  `setOpenTab(null)` while sharing so the focused chip/Plan button and the
  sharing note stay visible (non-sharing behaviour unchanged); the
  frame-focus effect still consumes the flag only when `chapter && !sharing`
  and moves focus to Hide chapter only if focus is still on a pick source
  (`#room-panel-chapters` / `#room-panel-plan`), on `body`, or nowhere —
  otherwise the visitor has moved on and focus stays put.
- G3 (Greptile) — unstyled Cancel joining (`MingRoom.tsx:1483-1486`): the
  single `<style>{GLASS_CSS}</style>` instance moved from the session stage to
  the `data-room-root` div, so pre-join controls are styled while opening.
- Consistency (flagged by FixPanels, corrected per Main integration) —
  scene-null fallbacks match the real panels' accessible names: deck
  `aria-label="Call deck"` (visible heading "Deck", matching GenDeck's
  restored `ariaLabel`), board `aria-label="On the board"` (heading "On the
  board") (`MingRoom.tsx:1078,1091`).
- Visual review: portrait-phone compact presenting stacks under the PiP
  (`lib/stage-float.ts:396-407,419-423`): when `narrow` and
  `controlsBottom - stackTop >= 160`, the compact frame stacks under the PiP
  at full width (`{x: m, y: stackTop, w: W - 2*m}`) instead of the
  side-by-side strip; short landscape (and wide) keep the side-by-side frame
  unchanged. Stacked alerts cap to the slot beside the PiP
  (`maxH = min(96, pip.h)`, `y = frameTop`), never touching the frame; sheet,
  tabs and call-bar rects unchanged. Tests: 360x740 vector updated to the
  stacked frame `(8, 149, 296x250)`, `iframeH 250`; new `compact stacking`
  block (portrait stacks with capped alert, 568x320-class stays side-by-side
  with `frame.w <= pip.x`, 159/160 threshold pair at 312x368/369). MingRoom's
  compact rendering verified rect-driven (PDF iframe, shared-slide video and
  corner Hide chapter all follow `layout.frame`; the corner control no longer
  overlaps the frame when stacked) — no change needed. Docs grep
  (`27-call-visuals.md`, `09-tools-slides-and-voice.md`, `MEETINGS-SETUP.md`):
  no compact/short-landscape wording to correct.
- Visual review: chapter picked while sharing leaves the sheet covering the
  frame (`MingRoom.tsx:689-711`): the frame-focus effect now focuses
  `frameHideRef` first and then closes the sheet (`setOpenTab(null)`), so the
  tab-follow effect never sees focus inside a room panel and reopens it;
  `fromPick === false` leaves sheet and focus alone. Runs as a layout effect
  so the focus-then-close ordering applies atomically before paint (also
  satisfies `react-hooks/set-state-in-effect`).
- Visual review: pre-join Cancel joining as a glass pill
  (`MingRoom.tsx:80-83,1509-1516`): self-contained page-chip style
  (`pageChip` constant — white, `#e2d9f7` border, `#372c50` text, radius 6,
  12px/`6px 10px`, 13px/`10px 14px` + 44px target when narrow),
  `data-glass-control`/`glassControl` dropped, `ref`/`onClick`/copy kept;
  root `GLASS_CSS` comment updated (single room stylesheet, no longer tied to
  Cancel joining). In-stage Close room stays glass.
- Harness: transcript follow decided before the update (G2 completion)
  (`MingRoom.tsx:377-409`): `TranscriptPanel` keeps follow intent in
  `stickRef`, written only by the log's own `onScroll` (within 24px of the
  bottom), instead of measuring after the DOM grows (one utterance block is
  ~100px, so the old post-growth `< 90` check always read as scrolled up
  once the log overflowed). Pinning runs in `useIsoLayoutEffect` on
  `[lines]` with no painted intermediate frame; scrolled-up visitors stay
  put until they return near the bottom. Page-section `Transcript` untouched.
- Harness screenshot: transcript fills the sheet; the log is the only scroller
  (`MingRoom.tsx:377-409,1095-1096`): `TranscriptPanel` takes `fill` and
  passes it to PanelShell; the log uses `flex: 1 1 auto; minHeight: 0` with no
  `maxHeight` when filling (columns keeps 240). The call site passes
  `fill={mode === "tabs"}`; the open Transcript sheet wrapper
  (`#room-panel-transcript`) fills the sheet container, closed it keeps only
  `visually-hidden` so the live region announces. Sheet height is definite
  from `zone(layout.sheet)`; other sheet panels keep today's scroll behaviour.
  `stickRef` follow logic unchanged.
- Harness screenshot: privacy note leads the sheet's scroll area
  (`MingRoom.tsx:377-470`): fill mode now has one scroll area filling the
  panel (`data-transcript-scroll`, the `stickRef`/`onScroll`/pin owner) holding
  the privacy note first (copy word for word, margin 0) and the `role="log"`
  lines div after it with no own overflow; columns mode unchanged (log is the
  240-bounded scroller, note under it, both carrying `data-transcript-scroll`
  on the scroller). Comment describes both structures.
- PR review (Vercel/UI-SPEC Sheet rule): sheets render panels bare
  (`MingRoom.tsx:1122,1142,1155,1164`): `bare={mode !== "columns"}` passed to
  `CallAgenda`, `GenDeck`, `ResourceBoard` and `CallWhiteboard`, so closed
  sheets keep no invisible Hide toggle in keyboard order, open sheets show no
  toggles, and a columns-collapsed panel opens expanded as a sheet.
- PR review (Vercel: alert outgrows its slot): in-slot alert plate capped at
  `showAlert.maxH` instead of 96 (`MingRoom.tsx:1404`), so at 568x320 a long
  error stays inside the 56px slot instead of rising over the identity plate;
  pre-layout fallback keeps 96.
- PR review (Greptile: layout switches lose transcript position):
  single-scroll-element transcript (`MingRoom.tsx:393-512`): one
  `data-transcript-scroll` div at the same tree position in both modes with
  children `{fill ? note : null}{log}`, so the log keeps its child index and
  React keeps it and its line nodes across switches; every line block carries
  `data-line-id`; intent comes only from the scroller's own `onScroll` while
  scrollable (`stickRef` < 24px, `anchorRef` first line below scroller top);
  `restoreTranscriptScroll` pins or re-anchors, run from the `[lines, fill]`
  layout effect and a `ResizeObserver` on the scroller (guarded, disconnected
  on cleanup); initial intent stays true so the first open shows the newest
  line. Comment updated.
- PR review (Greptile: panel toggles lose keyboard focus): stage tracks the
  last focused panel (`MingRoom.tsx:552-564,685-689,1246-1260,821-855`):
  `panelTabFor` hoisted to a module constant; a `lastPanelFocus` ref is set
  from the stage's bubbling `onFocus` (panel ancestor's tab, or null outside
  panels) and cleared on `onBlur` past the stage (null `relatedTarget` keeps
  it). The tab-follow layout effect keeps its in-panel behaviour, and when
  focus has fallen to body/null it reopens the last panel's tab and lands on
  its tab button (same-commit refs, no follow-up needed); focus anywhere else
  stays put. Comment covers both cases.
- PR review (Greptile: old panels steal focus): `lastPanelFocus` remembers
  the element, not just the tab (`MingRoom.tsx:686-690,851-860,1248-1276`):
  the stage `onBlur` clears it at once when focus leaves for a real node,
  and on null `relatedTarget` defers via `queueMicrotask`, clearing only a
  still-connected element (clicked plain text / window blur) while keeping a
  switch-removed one; focus inside the stage is overwritten by the next
  `onFocus`. The fallback fires only for a disconnected element
  (`el.isConnected === false`), opening its tab and landing on its tab
  button; a visitor who already left the controls keeps body focus and no
  sheet opens. Comments updated.

### Declined

- None. Every owned finding is fixed above; FixPanels/Harness findings were
  not touched.

## FixHarness

Owner: phase-28 QA harness only — no product code touched, no commits (per
contract). All five owned findings fixed.

### Fixed

- Transcript fixture (`stubs/daily-js.ts:156,207`, `entry.tsx:36`,
  `run.mjs:93`): `transcriptPayloads()` builds four `conversation.utterance`
  payloads shaped like the real Tavus events (`lib/room-events.test.ts`
  layout), two Ming turns, two visitor turns, one long Ming utterance.
  `FakeCall.join()` emits them as `app-message` events after `track-started`
  — the same subscription the real room consumes — so the caption plate and
  the transcript log render through production code. `entry.tsx` sets the
  flag from `?transcript=1`; `urlFor()` appends it to every `live-plan`
  navigation (sweep, resize, keyboard, alert, probe).
- In-room alert cell (`stubs/daily-js.ts:227`, `entry.tsx:37`,
  `run.mjs:403`): `setLocalAudio()` throws under `window.__QA_ALERT__`, so
  the production toggle path sets `audio.error` and the alert plate renders.
  `alertCells()` joins `live-plan&alert=1`, clicks Mute, waits for
  `[data-zone="alert"]`, captures `alert-1440x900.png`, `alert-390x844.png`,
  `alert-568x320.png` with full geometry checks (`alert @ <viewport>`).
- Control-state probe (`run.mjs:447`): at 1440x900 joins with the transcript
  on, picks "How we build" in the left column first (the room starts in
  columns mode at this width, so no Chapters tab exists yet), waits for the
  chapter iframe — presenting switches to the tab row — then opens the
  Chapters tab, waits for the sheet, and hovers the selected chip inside
  it (`aria-pressed="true"`, background compared before/after) and the open
  tab (`aria-expanded="true"`). Press-and-hold Mute (released off-element
  so the toggle never fires) and keyboard focus with `{ focusVisible: true }`
  unchanged. Recorded as `control-probe @ 1440x900` with a `pass` flag.
  (Follow-up fix: the first version clicked `^chapters$` before any chapter
  was picked and timed out waiting for the sheet — the exact sweep failure.)
- New geometry checks (`checks.mjs:411,430,437,450`): `pipClearance` (PiP
  intersects none of frame, iframe, shared slide, sheet), `captionFit` /
  `alertFit` (plates no wider than the stage, no clipped overflow, alert at
  most 96px), `glassOverflow` (`scrollHeight > clientHeight` on
  `[data-glass-control]`), `ariaControlsMissing` (every `aria-controls` id
  resolves in the DOM).
- Lint (`checks.mjs`): removed the now-unused `columns` computation (its
  field had already left the returned object), keeping the gate at the 4
  pre-existing warnings; dropped the stale `columns` mentions in the
  checks header comment and the README geometry list.
- Single-run modes (`run.mjs:588-604`, README Run section): `QA_ALERT=1`
  runs only the three alert cells (writes `alert.json`), `QA_PROBE=1` only
  the desktop probe (writes `probe.json`), each with its own results file
  like the resize/keyboard proofs — no full sweep needed for a re-check.
- Chapter-while-sharing keyboard scenario (`run.mjs:397-467`,
  `stubs/daily-js.ts:20,186,228-250,263,296-307`, README Run section): at
  390x844 in `sharing`, joins, focuses the Chapters tab + Enter, focuses
  the first chapter chip + Enter, asserts `#room-panel-chapters` open with
  focus on the chip and the sharing note visible, then ends the share via
  the new `window.__qaStopSharing()` stub hook (flips Ming's screenVideo
  slot to off and emits `participant-updated` + `track-stopped`, the two
  events the room re-reads tracks on) and asserts focus lands on the
  frame's Hide chapter button. Recorded as `chapter-while-sharing` with
  screenshot `keyboard-chapter-while-sharing.png`, counted in errors.
- `focus-survives-switch` (G1, `run.mjs:468-511`): joins `live-plan` at
  1440x900, focuses the deck Next button in `#room-panel-deck`, narrows to
  390x844 with a plain `setViewport` width change (resize-flow mechanism,
  no emulation flip, call survives), asserts `activeElement` is still that
  button with a non-empty client rect, no `hidden` ancestor, and the Deck
  tab `aria-expanded="true"`. Screenshot
  `keyboard-focus-survives-switch.png`, counted in errors.
- `transcript-follows` (G2, `run.mjs:512-565`,
  `stubs/daily-js.ts:153-171,187,240-248,308-310`): joins `live-plan`
  with `?transcript=1` at 390x844, opens the Transcript tab, appends 12
  lines via the new `window.__qaSpeak(text, who)` stub hook (fresh
  inference id per line through the same app-message path; shared
  `utterancePayload()` builder hoisted out of `transcriptPayloads()`),
  waits for the 12th line, asserts the log overflows, stays pinned
  (`scrollHeight - scrollTop - clientHeight < 4`) and shows the last line.
  Screenshot `keyboard-transcript-follows.png`, counted in errors. README
  keyboard list updated for both.
- README docs (`README.md`): `?transcript=1` / `?alert=1`, alert cells,
  control probe, new check fields, and an "Evidence captures" section
  listing all `results/` files including `live-plan-390x844-sheet.png` and
  `live-plan-360x740-sheet.png`.
- Chapter-while-sharing end state (`run.mjs:450-462`): after the Hide-chapter
  focus assertion, records `sheetClosedAfter` — `#room-panel-chapters` has
  `hidden` (or zero height) and the chapter iframe is visible — included in
  `pass` and the scenario object; the screenshot is taken after this check.
- `transcript-follows` both halves (`run.mjs:557-607`): screenshot moved to
  right after the first pinned assertion; then scrolls the log to top, waits
  300ms, appends a line and asserts `staysPut` (`scrollTop < 4`, new line
  below the visible rect); scrolls back to bottom, waits 300ms, appends
  another line and asserts `resumes` (pinned again). Both in `pass`, the
  scenario object and the log line.
- `transcript-follows` proves the newest line is shown (`run.mjs:544-623`):
  `lastVisible` replaced with `newestInView` — the last line's bottom edge
  inside the log rect, the sheet rect and the viewport (1px tolerance each,
  top above bottom; bottom edge, not full containment, since one block can
  exceed the visible log) — plus `sheetFits` (`sheet.scrollHeight <=
  sheet.clientHeight + 1`, the sheet never scrolls, only the log does),
  both read by one shared `readTranscript()` helper used for the first and
  `resumes` assertions. `pass` = overflows && pinned && newestInView &&
  sheetFits && staysPut && resumes; all recorded and logged.
- `transcript-follows` follows the new structure (`run.mjs:531-639`):
  scrolling measured on `#room-panel-transcript [data-transcript-scroll]`
  (scrollTop, overflows, pinned); `newestInView` replaced with
  `newestVisiblePx` (intersection of the last line with scroller, sheet
  and viewport, ≥ 36 = label row + one text line) plus `newestBottomOk`
  (bottom edge inside all three boxes, top above bottom) so a zero-height
  log can no longer pass; `staysPut` requires visible px 0; new `noteFirst`
  asserts the privacy note is inside the scroll area with ≥ 40px visible
  before any stub-spoken line. `pass` = overflows && pinned &&
  newestVisiblePx ≥ 36 && newestBottomOk && sheetFits && noteFirst &&
  staysPut && resumes; all recorded and logged.

- PR round, "Broken colors pass the probe" (Greptile, `run.mjs:741-830`):
  the open tab's background is read before hover; `tabOk` now requires
  `aria-expanded="true"`, an unchanged background under hover, and that
  background equal to the selected chip's fill and to `GLASS_ACCENT`
  (`rgb(113, 55, 234)`). Press-and-hold records rest vs pressed and
  `pressedOk` requires a changed fill with `aria-pressed` unchanged; the
  final `pass` uses `tabOk`/`pressedOk` booleans, never non-null. Both
  recorded (`tab.before/accent`, `pressedOk`) and logged.
- PR round, long captions (Greptile, `stubs/daily-js.ts:173-186`,
  `checks.mjs:413-444`): the live fixture now ends on the long Ming turn
  (short visitor question moved to third), so captures show a long caption.
  New `captionTailVisible` in the caption checks: the Range rect of the
  caption's last text node's last character inside both the clamp box
  (maxHeight ancestor) and the plate, 1px tolerance.
- PR round, "QA records the wrong focus" (Greptile, `run.mjs:460`):
  `chapter-while-sharing` spreads `...sharing` before `active, pass,
  sheetClosedAfter`, so the record shows the final Hide-chapter target.
- PR round, "Errors escape their slot" (Greptile + Vercel,
  `checks.mjs:445-457`, `stubs/daily-js.ts:262-269`, `run.mjs:647-674`):
  `alertFit` gains `inSlot` (plate rect inside its `[data-zone="alert"]`
  rect, 1px); the stub's camera toggle throws under `?alert=1` and the
  alert cells fail both Mute and Camera, so two errors wrap to the 96px
  cap on the narrow cells.
- PR round, "Closed sheets keep hidden buttons" (Greptile + Vercel,
  `checks.mjs:476-496,523-524`, `run.mjs:97-104,976-982`): new per-cell
  `sheetToggles` (exact Show/Hide buttons in a sheet) and
  `hiddenFocusables` (tabbables under `.visually-hidden` in the stage);
  `cellFails()` fails the sweep cell when either is non-empty (main and
  sheet captures), recorded as `checkFails`.
- PR round, transcript opening and reachability (FixRoom contract,
  `run.mjs:539-576,609-635`): `noteFirst` replaced with `opensAtNewest`
  (fixture lines already show 36px of the newest line on open when
  overflowing); new `noteReachable` (scrolled to top, ≥ 40px of the note
  visible in scroller and sheet, read from the stays step). Both in `pass`.
- PR round, "Layout switches lose transcript position" (Greptile,
  `run.mjs:640-742`, README Run section): new `transcript-survives-switch`
  keyboard scenario — 8 stub-spoken lines at 390x844, widen to 1440 and
  assert ≥ 36px of the newest line in the column scroller; scroll the
  transcript scroller (the element the room tracks) to an early line,
  record the first `[data-line-id]` below the scroller top and its offset,
  narrow back, reopen Transcript, assert the same line leads within ±24px
  with its top inside the scroller. Screenshot
  `keyboard-transcript-survives-switch.png`, counted in errors.

- Debug round, `hiddenFocusables` false positives (`checks.mjs:485-503`):
  skips elements with zero client rects (any display:none ancestor,
  including `[hidden]` panels) and `visibility: hidden` subtrees, so only
  rendered tabbables under `.visually-hidden` are reported.
- Debug round, keyboard-flow crash (`run.mjs:315-368`): `clickPat` throws a
  clear miss error; new `pageDebug` (navType, stage, tabs, videos, status)
  plus `recordScenarioError` records `{ pass: false, error, debug }` per
  scenario (helper and all five custom blocks), so a crash writes
  keyboard.json instead of hiding every result.
- Debug round, crash cause, observed: plain `setViewport` drops puppeteer's
  mobile flags to false and Chrome reloads the page on the mobile flip
  (error record: `navType: "reload"`, no stage, no tabs, no videos), ending
  the Daily session. Fix (`run.mjs:709-713,750-758`): both survives-switch
  resizes carry `isMobile: true, hasTouch: true`; the reopen click only
  fires when the sheet is absent (`openTab` survives, so it is usually
  already open — the unconditional click toggled it shut and timed out the
  sheet wait). Anchor now means first line with top inside the scroller
  (a scrolled-past line could never satisfy `topInside`).
- OPEN product gap, `transcript-survives-switch` wide half: `widePx=5.2`
  (needs ≥ 36) with `colScrollTop=0, colScrollHeight=1190,
  colClientHeight=623, panelTop=440` — the column sits at top showing
  agenda/chapters while the followed newest speech sits below the fold;
  nothing scrolls the column on the switch. The anchor leg is proven:
  back `qa-inf-3@40.4` vs anchor `qa-inf-3@40.0`. FixRoom call: scroll the
  column to reveal the followed line on switching to columns, or relax the
  contract to the transcript scroller. No product code touched.

- Wide-half contract resolution (`run.mjs:679-682,715-739,810-811`): per
  decision (no product change — the column belongs to the visitor, the
  caption always shows the newest speech), the wide half asserts pinned
  within the transcript's own scroller, the newest bottom inside the
  scroller rect, and the caption plate containing the newest line's tail,
  with the reason in a code comment. Column-fold `newestPx` dropped.
  Keyboard flow confirmed 10/10 (`pinned=true bottom=true caption=true`,
  anchor and back `qa-inf-3@40`).

- Probe colour signatures (`run.mjs:901-944,952-966,1015-1022`): hover and
  pressed states are gradient layers over the same tint, so the probe now
  compares `backgroundColor|backgroundImage` signatures — open tab before
  vs under hover (equal, and equal to the selected chip fill and
  `GLASS_ACCENT`), Mute rest vs pressed (must differ, `aria-pressed`
  unchanged). Both signatures recorded. `QA_PROBE=1` run passes
  (`tab=true pressed=true`, rest white-0.14 layer vs pressed halo-0.4).

- Panel toggles keep keyboard focus (`run.mjs:560-606`, README Run
  section): new `toggle-focus-survives-switch` keyboard scenario — join at
  1440x900, focus the Deck Hide toggle (`button[aria-controls]`, asserted
  as activeElement), narrow to 390x844 with no emulation flip, assert focus
  lands on the Deck tab (`aria-expanded="true"`, panel unhidden, sheet
  present). Screenshot `keyboard-toggle-focus-survives-switch.png`,
  per-scenario catch, counted in errors. Passes against FixRoom's change:
  `BUTTON:Deck toggle=true expanded=true deck=true sheet=true`.
- Missing-shell fail-fast (`run.mjs:28-31`): two full keyboard runs failed
  every wait because generated `shell.html` was absent (untracked build
  artifact; the runner served HTTP 500, blank body, `navType: navigate`,
  no stage — not a product regression and not FixRoom's edit, confirmed
  with them). Regenerated via `node shell.mjs` from the prebuilt `.next`
  output (no Next build); the runner now throws immediately with the fix
  instead of timing out for three minutes. All 11 keyboard scenarios
  green after rebuild.

- Old panels never steal focus (`run.mjs:609-659`, README Run section):
  new `toggle-focus-no-steal` keyboard scenario — join at 1440x900, focus
  the Deck Hide toggle, real `page.mouse.click` at the page `h1` centre
  (assert `activeElement === body`), narrow to 390x844 with no emulation
  flip, assert body still focused with no sheet and no expanded tab.
  Screenshot `keyboard-toggle-focus-no-steal.png`, per-scenario catch,
  counted in errors. Ran after `isConnected` appeared in the MingRoom
  diff: both toggle scenarios pass (`survives-switch: BUTTON:Deck ...`,
  `no-steal: body=true sheet=false expanded=false`), full keyboard flow
  12/12 green.

Verification: `node --check run.mjs` pass; keyboard flow 12/12 green
including both toggle scenarios. No commits.
