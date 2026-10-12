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
- G3 (Greptile) — unstyled Cancel joining (`MingRoom.tsx:1483-1486`): the
  single `<style>{GLASS_CSS}</style>` instance moved from the session stage to
  the `data-room-root` div, so pre-join controls are styled while opening.
- Consistency (flagged by FixPanels, corrected per Main integration) —
  scene-null fallbacks match the real panels' accessible names: deck
  `aria-label="Call deck"` (visible heading "Deck", matching GenDeck's
  restored `ariaLabel`), board `aria-label="On the board"` (heading "On the
  board") (`MingRoom.tsx:1078,1091`).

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
- README docs (`README.md`): `?transcript=1` / `?alert=1`, alert cells,
  control probe, new check fields, and an "Evidence captures" section
  listing all `results/` files including `live-plan-390x844-sheet.png` and
  `live-plan-360x740-sheet.png`.

Verification: `node --check run.mjs` pass; `node --check checks.mjs` pass
(re-run after the probe reorder, columns removal and QA_ALERT/QA_PROBE
gates); `npx tsc --noEmit -p .` clean (covers `entry.tsx` and the stubs).
Harness itself not run (orchestrator runs it after the product fixes land).
