# Phase 31 — UI Review

**Audited:** 2026-10-12 (retroactive, after commits 1f9ccda and e935c87; read at 9d8727c)
**Baseline:** `aimee-31-UI-SPEC.md` (approved design contract) plus the owner's intent in `aimee-31-CONTEXT.md`
**Screenshots:** not captured by this audit. No dev server for this repo was running (3000 and 8080 refused; 5173 answered, but it serves an unrelated app, "Rakazo"), and this audit was only allowed to write the report file. Every visual finding comes from the orchestrator's real-browser harness evidence in `evidence/` (13 PNGs and 3 JSON files). Each image was viewed, and pixels were sampled from `after-chapter-568x320-s600.png` and `after-sharing-1280x720.png`. Because nothing was captured, the gitignore gate was not needed.
**Interaction captures:** off (`workflow.ui_interaction_capture` was not set). Interaction findings below come from the code and from `qa-keyboard.json` / `qa-resize.json`. Any finding not shown in a screenshot is marked "code-derived".

Stand-in caveat: the "video" in every screenshot is a labelled dark canvas with a lilac ellipse, not Tavus video. These still need a human check: legibility over real video, `backdrop-filter` on iOS Safari and Android Chrome, and how see-through the glass looks over Ming's real (lighter) background.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Every contract string matches, and no stale position words are left. The deck's "On the board" slide title repeats the panel heading below it, and on phones the SI identity line is invisible until the first caption |
| 2. Visuals | 3/4 | Ming's face band stays clear in all 68 cells, and the owner's "in the video" layout is met. But the PiP covers the PDF viewer's toolbar and the top-right of the slide, and on a shared slide the identity plate, PiP, tab row and call bar cover three corners and the bottom |
| 3. Color | 2/4 | The 0.70 tint is confirmed in pixels. But hover overrides the selected violet fill and the pressed state (a specificity bug). Floating controls have no blur. In columns mode the glass covers about 43–47% of the frame against the 30% the contract declares. About 30 hardcoded token copies sit outside `glass.ts` |
| 4. Typography | 3/4 | Only 11/13/16 sizes and 400/600 weights are on the stage. The caption speaker label and the whiteboard "Pinned" / "On the call" tags miss the Label role's uppercase and 0.08em tracking |
| 5. Spacing | 3/4 | Zone geometry matches the contract to the pixel (call-bar y in every viewport equals the spec table). About 19 off-scale values (2, 3, 6, 10px) remain inside panels, and the identity plate uses `6px 10px` |
| 6. Experience Design | 2/4 | Focus rings are clipped in the call bar and tab row (visible on Leave right after join). Five column panels have no Show/Hide toggle the contract requires. Caption and alert plates are fixed size. The alert plate comes after the call bar in Tab order. Caption, alert and open-sheet states have no visual evidence |

**Overall: 16/24**

No BLOCKER: every user task (join, talk, read panels, open a chapter, leave) completes. Everything below is a WARNING (contract deviation or quality defect) or marked Suggestion (contract-level design idea, not a violation).

---

## Top 3 Priority Fixes

1. **Hover beats the selected and pressed states** (`components/draft/glass.ts:164-166`). `[data-glass-control]:not(:disabled):hover` has specificity (0,3,0). That beats `[aria-pressed="true"]`, `[aria-current="true"]`, `[data-glass-tab][aria-expanded="true"]` and `:active`, which are all (0,2,0). On any hover-capable device, an open tab, a selected chapter chip, a pinned node or the current whiteboard node turns grey under the pointer, and the darkened pressed state never shows during a mouse click. Impact: on desktop the user loses the state cue right where they are pointing. Fix: put `:not([aria-pressed="true"]):not([aria-current="true"]):not([aria-expanded="true"][data-glass-tab])` on the hover selector, and raise `:active` to at least the hover specificity (for example, `[data-glass-control][data-glass-control]:active`). Then add one harness check that hovers a selected tab and reads its computed `background-color`. (Code-derived; no hover capture exists.)
2. **Focus ring clipped in the call bar and tab row** (`components/draft/MingRoom.tsx:1202`, `:1243`). Both rows are `overflowX: auto` boxes exactly `c` tall (32 or 44). The 2px outline at 2px offset, and the 2px night halo, reach 4px past the button, so the row's scroll box cuts off the top and bottom of the ring. What is left is two white brackets, and at the row's left edge part of the left arc goes too. You can see it on Leave in `after-live-plan-1440x900.png`, `after-live-empty-1280x720.png` and `after-sharing-1280x720.png`, and on Agenda in `after-keyboard-escape-sheet.png`. The frame's Hide chapter in `after-resize-chapter-open.png` shows the full ring for comparison. Impact: the two-tone ring the contract promises ("visible on every frame") is broken on the very first focus target after join, and on every tab. Fix: grow both row rects by 4px on each side and add `padding: 4px` (so the visual position does not change), or use an inset ring (`outline-offset: -4px`) for `[data-zone="tabs"] [data-glass-control]` and `[data-zone="callbar"] [data-glass-control]`.
3. **Column panels can't be collapsed, so the glass covers about 41% of the frame** (`MingRoom.tsx:1000-1044`; `CallAgenda.tsx:42-101`; `CallVisuals.tsx:222-262`, `:302-352`; `MingRoom.tsx:371-417`; `CallWhiteboard.tsx:206`). The contract makes `PanelShell` "the shared glass panel header for every column panel", with `keepMounted` for the Agenda. The wireframe shows Hide on Call agenda, Live transcript, Deck and On the board. As built, only Chapters, Build plan shapes, Room notes and About have toggles. `keepMounted` exists but nothing uses it, and the comment at `OrbitPanels.tsx:54-57` ("Only the agenda uses keepMounted") is false. At 1440x900 the two 320 × 623 columns are full and cover 40.7% of the 1320 × 743 stage. The Deck alone pushes Plan, Board and Whiteboard below the right column's fold (`after-live-plan-1440x900.png`). Impact: the visitor can't give video back, and that is the owner's main complaint. Fix: render Agenda (with `keepMounted`), Live transcript (with `keepMounted`, so the `role="log"` stays), Deck, On the board and On the whiteboard through one header (`PanelShell`). Delete the duplicate `RoomPanel` (`MingRoom.tsx:237-279`); plan 03's summary says it exists because "PanelShell always renders its toggle", but `PanelShell` already has `bare` (`OrbitPanels.tsx:99-147`).

Further WARNINGs, in priority order:

4. **Caption and alert plates are fixed size, not content-fit** (`lib/stage-float.ts:186-205` and `:258-268`; `MingRoom.tsx:1284`, `:1313`). The caption rect is always `w = maxW` (632px at 1440) by 60/80px, so a one-word line gets a 632 × 60 tinted bar over Ming's chest. The contract says "width fits content up to the zone maxWidth, centered". The alert plate is always 96px tall (`Math.min(96, 96)` at `stage-float.ts:199` is a no-op). The contract says it "grows upward from the caption bottom", with 96 as the maximum. Fix: give the plates `width: fit-content; max-width: maxW`, center them with `left: 50%; translateX(-50%)` inside the slot, anchor them by `bottom`, and use `maxHeight` instead of `height`. Keep the slot rects for the band and harness checks. (Code-derived: no screenshot shows a caption or an alert.)
5. **The PiP hides the PDF viewer's toolbar and part of the slide** (`stage-float.ts:296-310`; `MingRoom.tsx:1147-1173`). The regular chapter frame is `W − 2m` wide and runs under the 238 × 134 PiP at (1070, 64). At 1440 the iframe starts at y 112 and the PiP reaches y 198, so it covers the right end of Chrome's PDF toolbar (the download/print/more area [INFERENCE: Chrome puts those controls at the right end; the capture shows the PiP over that region]) and about 25px of the page's top-right corner. See `after-chapter-1440x900.png` and `after-resize-chapter-open.png`. At 390 it covers about 21 × 144px of the slide (`after-chapter-390x844-s600.png`). A keyboard user who tabs into a toolbar button under the PiP has the focused control completely hidden, which fails WCAG 2.4.11 (Focus Not Obscured, AA). Fix: start the iframe below the PiP when the frame is wide enough (1440: iframe 112 → 206, still ≥ 160), or append `#toolbar=0&navpanes=0`. The second option also removes the roughly 300px thumbnail pane that eats a third of the slide at 1440. Either way this needs a contract amendment, because the spec places the PiP over the frame on purpose.
6. **Floating controls have no blur** (`glass.ts:169`; `glassControl` at `glass.ts:124-138`). The contract says controls floating directly on video (call bar, tab row, Close, compact Hide chapter) "get the surface blur". `backdropFilter` only exists on `glassSurface` (`glass.ts:72-73`), and the `[data-float]` rule only sets the shadow. These controls show 25.8% of the frame unblurred, so busy video detail sits right behind their labels. Contrast still passes, because the tint carries it. Fix: add `backdrop-filter:${GLASS_BLUR};-webkit-backdrop-filter:${GLASS_BLUR}` to the `[data-float]` rule. Also drop `data-float` from in-panel controls that don't float: the chapter chips (`MingRoom.tsx:316`) and the frame-header Hide chapter (`:1153`).
7. **DOM order does not match visual order for the alert plate** (`MingRoom.tsx:1243-1318`). The contract order is "… right column → caption or alert plate → call bar group → media status". As built it is call bar → caption → alert. The alert plate is focusable (`tabIndex={0}`), so Tab reaches "Room alerts" after Camera, although it is drawn above the call bar. Fix: move the caption and alert JSX before the `callbar` block. Positions are absolute, so nothing moves on screen.
8. **Shared slides are covered at three corners and along the bottom** (`after-sharing-1280x720.png`; contract step 13). The identity plate overlaps the slide title "STAND-IN SLIDE", the PiP covers the right end of the first content box, and the tab row plus call bar (plus the caption whenever a line exists) cover about the bottom 27% of the 592px slide. The contract allows this ("overlays sit on top"), but on a real slide it hides content. Suggestion (contract change): while sharing, `contain` the slide inside the same rect the regular chapter frame uses (`frameTop` to `stripTop − g`).

---

## Owner's transparency request: how much video shows through, and can it go lower?

**How much shows through at 0.70.** A surface pixel is `0.70 · #0f0a1f + 0.30 · blurred frame`, so 30% of Ming's video (blurred 16px, saturated 140%) reaches the eye through every panel and plate. Floating controls add a 0.14 white layer, so 0.86 × 0.30 = **25.8%**. Measured pixels match the math:

| Sample (evidence file) | Behind it | Measured | Predicted | White text | `#e0d5ff` text |
|---|---|---|---|---|---|
| Close room / Hide chapter, compact presenting (`after-chapter-568x320-s600.png`) | white slide `#ffffff` | rgb(110,107,120) | rgb(111,108,120) | 5.20 | 3.75 (lilac is never used on controls, correct) |
| Identity plate over the shared slide (`after-sharing-1280x720.png`) | rgb(244,240,253) | rgb(81,73,98) | rgb(84,79,98) | 8.47 | 6.10 |
| Deck tab over the shared slide (same file) | rgb(238,234,248) | rgb(107,103,120) | rgb(106,102,118) | 5.47 | 3.94 |

The effective frame share, solved per channel from the identity-plate sample, is 27–30%. The tint token is exactly what shipped.

In the screenshots the glass looks almost opaque because the stand-in backdrop is itself about `#0f0a1f`. Over Ming's real, lighter background the 30% wash will be more visible. Confirm on device.

**What contrast needs (worst case, uniform white frame; tint alone; blur and text-shadow not counted):**

| Pair | Lowest alpha that passes | At 0.70 | At 0.60 | At 0.55 |
|---|---|---|---|---|
| White text on surface (4.5) | **0.563** | 7.41 | 5.13 | 4.31 ✗ |
| `#e0d5ff` secondary text on surface (4.5) | **0.655** | 5.34 | 3.69 ✗ | 3.11 ✗ |
| White on default control, 0.14 layer (4.5) | **0.655** | 5.16 | 3.85 ✗ | 3.35 ✗ |
| White on hover control, 0.18 layer (4.5) | **0.687** | 4.68 | 3.56 ✗ | 3.12 ✗ |
| Selected ring / chosen border `#c3aefc` vs surface (3.0) | **0.637** | 3.80 | 2.63 ✗ | 2.21 ✗ |
| Agenda fill vs track (3.0) | **0.643** | 3.54 | 2.66 ✗ | 2.33 ✗ |

The CONTEXT's estimate of "about 0.55–0.6" covered white text alone. At that tint, lilac text, the default and hover controls, the selected ring and the agenda bar all fail AA. That is why the contract chose 0.70, and the audit's own recomputation agrees with every number in the UI-SPEC table.

**Where a lower tint works without breaking WCAG AA:**
- **Viable at 0.60, giving 40% show-through (a third more video light):** the caption plate, the identity plate, the alert plate and the regular chapter frame, **provided** their `#e0d5ff` text turns `#ffffff`. That means the caption speaker label (`MingRoom.tsx:1297`), the name tag (`:1292`), interim caption text (`:1300`; mark interim with the existing " …" suffix plus italics instead of colour), the identity label (`CallVisuals.tsx:84-86`) and the frame title (`MingRoom.tsx:1162`). The alert plate already uses only white text (`MingRoom.tsx:991`). White at 0.60 gives 5.13 in the worst case. 0.58 (4.78) is the lowest value with any rounding margin, and nothing with text can go below 0.563. Controls inside these plates (Hide chapter) paint their own 0.70 tint, so they stay at ≥ 4.68 whatever the plate tint. Implementation: a second token (`GLASS_TINT_PLATE`) in `glass.ts`; the UI-SPEC contrast table and the harness's `alpha = 0.7` check must be updated with it.
- **Not viable:** content panels (agenda, chapters, transcript, deck, plan, board, whiteboard) keep lilac headings, selected-chip rings, chosen-shape borders, whiteboard edges and the agenda bar, so their floor is 0.655. Floating controls are held at 0.687 by the hover state. The extra 0.04 would cost the rounding margin and buy nothing visible. Keep 0.70.
- **The bigger lever is coverage, not tint.** In columns mode the glass covers 43.0% of the 1440 stage (46.9% with a caption), against the contract's own 60/30/10 split (video 60%, glass 30%). On phones with no sheet it is 18%, and 45% with a below-face sheet open. Collapsible panels (fix 3), content-fit caption and alert plates (fix 4) and a content-fit identity plate (Visuals, below) give back far more video than any tint change can without failing contrast.
- Not recommended: an adaptive tint driven by sampled frame brightness. It would need canvas readback of the Daily track every frame, and it fails open whenever the sampling lags a scene change.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Checked against the contract table:
- Matches: Close room / Cancel joining (`MingRoom.tsx:1144`); Leave, Mute/Unmute, Camera off/on and their aria labels (`:1252-1281`); "Call controls" (`:1243`); "Room panels" and the seven tab labels in contract order (`:442-450`); panel headings; every empty state (transcript `:392-394`, deck `:1023-1027`, plan `OrbitPanels.tsx:313`, board `CallVisuals.tsx:291-298`, agenda `CallAgenda.tsx:45-50`); room notes (`MingRoom.tsx:356-363`); the privacy note (`:412-415`); "Video call with Ming" (`:1052`); "Call deck"; "Room alerts" (`:1313`); the join card (`:1395-1396`). A search for "under the video", "beside the video", "Deck beside", "Orbit panels beside" and "Close the room" across `components/`, `lib/`, `docs/`, `app/` and `MEETINGS-SETUP.md` finds nothing.
- WARNING: the deck's first slide is titled "ON THE BOARD" (`lib/call-scene.ts:170`), shown directly under the "DECK" heading. Two panels further down the right column sits the real "ON THE BOARD" panel (`after-live-plan-1440x900.png`). A visitor reads one name for two different things. Suggestion: rename the slide (for example "What's on the board"). This touches the GenUI catalogue copy, so check the contract freeze first.
- Suggestion: on phones (`identity === "logo"`) the only visible "Ming · SI Solutions Architect" is the caption name tag, and that appears only once a transcript line exists. In `after-live-plan-390x844-s600.png` and `after-keyboard-escape-sheet.png` the stage shows a logo square and no SI identity at all. The pre-join card discloses "SI host, not a person", so this is not a violation. Showing the name tag in the caption slot before the first line would keep the Phase 30 SI wording visible on the stage.
- Accepted per contract: "Leave" stays a bare verb (checker FLAG, widths reasoned in the spec).

### Pillar 2: Visuals (3/4)

- Good: the owner's intent is met. Comparing `before-live-plan-1440x900.png` (white opaque cards beside and under the video, with the page continuing below) with `after-live-plan-1440x900.png`, everything now sits inside the 1320 × 743 stage. Ming's central 40% is clear (harness `bandHits: []` across 68 cells), the call bar is centered at the bottom, and Close is top-right. On phones (`after-live-plan-390x844-s600.png`) the stage pins under the header at y 60–583, with only the logo, Close, the tab row and the call bar on video.
- WARNING: PiP over the chapter frame (fix 5, above).
- WARNING: shared slide covered at three corners and the bottom (fix 8, above).
- WARNING: the identity plate is a 320px glass bar for about 190px of content. `BrandFrame` is a block-level flex box filling the `data-zone="identity"` div, which is set to `width: min(320, identityW)` (`MingRoom.tsx:1121`; `CallVisuals.tsx:68-79`). See the plate's empty right half in `after-live-plan-1440x900.png` and `after-sharing-1280x720.png`. Fix: `width: fit-content` on the plate (or `display: inline-flex`).
- WARNING: weak hierarchy in the Deck panel. The panel heading "DECK" and the slide title ("ON THE BOARD" / "ASK NEXT") use the same Label style (11/600 lilac uppercase, `CallVisuals.tsx:225-231`), so two identical eyebrows stack (`after-live-plan-1440x900.png`, `after-live-empty-1280x720.png`). Suggestion: set the slide title in Control 13/600 white, which stays inside the type scale.
- Note (fixture artefact, no action): when presenting with no transcript lines, the reserved caption slot is an empty dark band (84px at 1440 between frame bottom 571 and tab row 655; 96px at 390 between 323 and 419) in `after-resize-chapter-open.png` and `after-chapter-390x844-s600.png`. In a real call a caption fills it, and keeping the slot avoids a frame-height jump when the first line arrives.
- Icon-only controls: none (the contract has text controls only); the brand mark is `alt=""` with a visually hidden name (`MingRoom.tsx:1125-1129`).

### Pillar 3: Color (2/4)

- Good: the surface tint, text colours, accent and alert values in `glass.ts:19-48` match the token table exactly, and the 0.70 tint is confirmed in pixels (see the transparency section). The accent is limited to the declared elements: selected states via `GLASS_CSS`, badges (`CallVisuals.tsx:41-51`, `OrbitPanels.tsx:86-98`, `CallWhiteboard.tsx:107-117`), whiteboard nodes and edges (`CallWhiteboard.tsx:236-250`) and the chosen border (`glass.ts:93-97`). Violet is never used as text on the stage.
- WARNING (fix 1): hover overrides the selected and pressed fills (`glass.ts:164-166`).
- WARNING (fix 6): floating controls have no backdrop blur.
- WARNING: the 60/30/10 split is not met in columns mode. Glass covers 43.0–46.9% of the 1440 stage (video about 53–57%), against the declared 60% video / 30% glass. Caused by fixes 3 and 4.
- WARNING: the "one module owns every value" rule is broken. About 30 inline copies of token values remain in `MingRoom.tsx`: `#e0d5ff` and `#ffffff` at 257, 327, 332, 356, 360, 382, 392, 401, 404, 407, 412, 989-991, 1162, 1286, 1292, 1297, 1300, 1304; `rgba(255,255,255,0.24)` at 399; `#0f0a1f` at 1071, 1095, 1113; `rgba(255,255,255,0.4)` at 1112. `OrbitPanels.tsx:90` hardcodes `#7137ea` next to an imported `GLASS_ACCENT` elsewhere. Any later tint or colour tuning, such as the 0.60 plate token above, will miss these. Fix: import `GLASS_TEXT`, `GLASS_TEXT_SECONDARY`, `GLASS_BORDER` and `GLASS_ACCENT`, and add a `GLASS_STAGE_BG` constant.
- Minor: the colour transition (`glass.ts:163`) targets `background-color`, but hover and pressed change only the gradient layer (`background-image`), so the 120ms transition never runs for them. It only fires on selected and danger, where the fill changes to a solid colour. Cosmetic; the contract's Motion section lists the transition.

### Pillar 4: Typography (3/4)

- Good: the stage uses only 11, 13 and 16px, and weights 400 and 600. A search for 9/10/12/14px or 700 inside the stage code finds nothing; the remaining hits (`MingRoom.tsx:78-79`, `179`, `215`, `1393-1403`) are page cards and the post-call page `Transcript`, which the contract leaves alone. The font is inherited (Anybody); `fonts.sans` and `fonts.display` are gone. Headings are Label 11/600/16 uppercase with 0.08em tracking; body is 13/400/20; controls are 13/600/20; the plan title and brand name are 16/600/22; the caption is 16/400/22 with a 44px two-line clip anchored at the end (`MingRoom.tsx:1300`).
- WARNING: the caption speaker label (`MingRoom.tsx:1297`) has no `textTransform: "uppercase"`, so it renders "Ming" / "You" where the contract's Label role calls for "MING" / "YOU". It is the only Label on the stage set in mixed case. The `paddingTop: 3` there is also off the 4px grid.
- WARNING: the whiteboard inline "Pinned" / "On the call" tags (`CallWhiteboard.tsx:129-136`) are 11/600 with no uppercase and no 0.08em tracking. The contract assigns them the Label role.
- Note: the name tag's line height is 20px against the Label role's 16px (`MingRoom.tsx:1292`). This is deliberate, to fill the 20px `NAME_TAG_H` line; record it in the contract instead of changing the code.

### Pillar 5: Spacing (3/4)

- Good: geometry is exact. `qa-summary.json` `callbarAfterJoin` matches the spec's viewport-fit table cell for cell: 1440x900 787–819, 1280x720 636–668, 844x390 306–338, 390x844 555–599, 360x740 491–535, 640x360 300–344, 568x320 260–304. In the screenshots, columns run y 64–687 at 1440, the narrow corner controls are exactly 44 tall (`narrowCornerControls`), the compact PiP sits at (368, 60) and Hide chapter at (8, 8) (`after-chapter-568x320-s600.png`), and the PiP at 390 is 144 wide at (190, 60). The harness reports `zonesOutsideStage`, `flowHits`, `hScroll` and `clipped` all empty. Densities (8/8/44/44 and 12/12/32/40) and panel padding 12 are as declared.
- WARNING: about 19 off-scale values remain inside panels, against the contract's "Declared values (multiples of 4)": `CallVisuals.tsx:75` (`padding: "6px 10px"`, identity plate), `:131`, `:132` (`marginLeft: 6`), `:141` (`gap: 6`), `:235` (`marginTop: 10`), `:310` (`gap: 6`), `:332` (`marginTop: 6`); `OrbitPanels.tsx:87` (`marginLeft: 6`), `:157` (`marginTop: 10`), `:178` (`10px 0 0`), `:210`, `:217` (`marginTop: 2`), `:223` (`6px 0 0`), `:251` (`10px 0 4px`), `:267` (`2px 0 6px`), `:276` (`marginTop: 10`), `:301` (`marginTop: 6`); `CallWhiteboard.tsx:130` (`marginLeft: 6`), `:295` (`marginTop: 10`); `MingRoom.tsx:1297` (`paddingTop: 3`). Fix: snap 2→4, 6→8, 10→8 or 12. The identity plate becomes `8px 12px`; check that its height stays inside the 40px top bar (24px logo + 16 + 2 = 42, so use `4px 12px` instead, which gives 34).
- Accepted: `BrandPanel`'s narrow link padding `10px 14px 10px 0` (`OrbitPanels.tsx:190`) is the existing 44px inline-block target the contract says to keep.

### Pillar 6: Experience Design (2/4)

State and behaviour coverage:
- Good: the session survives every layout switch. `qa-resize.json` reports `joinCount: 1` and `destroyCount: 0` through 1440→390→1440→1000→1440, chapter open/close, 700 and 600. The PiP is live and the main video empty while presenting (`pipLive: true`, `mainLabelOk: true`). `qa-keyboard.json` passes 6/6: Leave focused after join, Rejoin after leave, Cancel joining, join after cancel, Try joining again, and Escape closing the sheet with focus back on Agenda (`after-keyboard-escape-sheet.png`), with the tab row before the sheet in DOM. Picking a chapter moves focus to Hide chapter (ring visible in `after-chapter-1440x900.png`). Hide chapter sends focus back to the chip (columns) or the Chapters tab (`MingRoom.tsx:673-679`). Reduced motion is honoured (`glass.ts:172`). Narrow targets are 44px, and the 360px page never scrolls sideways.
- WARNING (fix 2): focus ring clipped in the call bar and tab row.
- WARNING (fix 3): no Show/Hide on Agenda, Live transcript, Deck, On the board or On the whiteboard; `keepMounted` unused.
- WARNING (fix 4): caption and alert plates have a fixed size (code-derived).
- WARNING (fix 7): alert plate is focusable but comes after the call bar in DOM.
- WARNING (fix 5): the PiP can hide a focused PDF-toolbar control (WCAG 2.4.11).
- WARNING [INFERENCE, not captured]: controls that wrap use a fixed `height`. `glassControl` sets `height: 32 | 44` (`glass.ts:129`), but chapter chips (`MingRoom.tsx:319`), board rows (`CallVisuals.tsx:322-329`) and whiteboard rows (`CallWhiteboard.tsx:120-127`, which add "Pinned" and "On the call" tags) set `whiteSpace: "normal"`. A label that wraps to two 20px lines (42px with borders) spills out of a 32px pill at the 204–268px column widths. The harness `clipped` check only measures horizontal overflow (`checks.mjs:47-48`), so it can't catch this. Fix: `minHeight` instead of `height` for those three call sites.
- Suggestion: 768x1024 tablets get 32px wide-density controls (`inScopeTargetsUnder44` lists all 10 cells at 768x1024; this is the contract, and WCAG 2.5.8's 24px minimum passes). A tablet is usually touch, so choosing the density from `(pointer: coarse)` instead of `max-width: 640px` would give 44px targets there.
- Evidence gap (WARNING): no artefact shows the caption plate, a transcript with lines, the alert plate, an open sheet, or the hover, pressed, selected and danger control states. The harness has no transcript fixture (no match for "transcript" in `qa-harness/`), so the contract's backstop "Live caption of a long utterance: verified visually with a long fixture line in the harness screenshots" is not met. The harness does take `live-plan-390x844-sheet.png` and `-360x740-sheet.png` (`run.mjs:440-456`), but they were not copied into `evidence/`. Fix: add a transcript fixture with a long line, an `alert` state cell, and a hover-on-selected probe, and copy the sheet captures.
- Destructive actions: Leave and Close room disconnect immediately with no dialog, as the contract says, and Room notes explains that rejoining is possible.

---

## Registry Safety

Registry audit skipped: no `components.json` (shadcn not initialized), and the UI-SPEC lists no third-party registries.

---

## Human checks still owed (cannot be closed from this evidence)

- How see-through the 0.70 glass reads over Ming's real Tavus frame, and caption legibility when the frame is busy.
- `backdrop-filter` rendering and performance on iOS Safari and Android Chrome (16px blur on up to about 10 surfaces, with live video behind).
- Chrome's PDF viewer toolbar layout under the PiP on a real desktop browser (fix 5).

---

## Files Audited

- `.planning/phases/aimee-31-in-video-generative-ui-overlays/aimee-31-UI-SPEC.md`, `aimee-31-CONTEXT.md`, `aimee-31-0{1..4}-SUMMARY.md` (deviation sections)
- `components/draft/MingRoom.tsx` (stage: 184-450, 961-1335, 1390-1430)
- `components/draft/glass.ts`
- `components/draft/CallVisuals.tsx`
- `components/draft/OrbitPanels.tsx`
- `components/draft/CallAgenda.tsx`
- `components/draft/CallWhiteboard.tsx` (82-136, 206-348)
- `lib/stage-float.ts`
- `lib/call-scene.ts` (slide titles, 128-172)
- `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs` (clipped and targets checks) and `run.mjs` (sheet and keyboard drives); read only, not run
- Evidence: `after-live-plan-1440x900.png`, `after-live-plan-390x844-s600.png`, `after-chapter-1440x900.png`, `after-chapter-390x844-s600.png`, `after-chapter-568x320-s600.png`, `after-sharing-1280x720.png`, `after-live-empty-1280x720.png`, `after-keyboard-escape-sheet.png`, `after-resize-chapter-open.png`, `before-live-plan-1440x900.png`, `before-live-plan-390x844-s600.png`, `qa-summary.json`, `qa-resize.json`, `qa-keyboard.json`
