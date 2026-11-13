# Phase 34 — UI Review

**Audited:** 2026-10-13. Read at HEAD cb7a15d. The phase code commits are 6a8a0d7 (stage and cues), da06166 (speech guard), a0000ea (provisioning, no visitor UI) and 93b0539 (harness). The working tree is clean apart from the user's untracked files.
**Baseline:** the approved `aimee-34-UI-SPEC.md`: Surface Contracts 1–4 with the S1–S6 matrix, the Copywriting Contract, the Accessibility Contract with its known limits, and the 44 UI Considerations rows. Also `aimee-34-CONTEXT.md` D-01..D-18. Only the surfaces this phase changed were scored: the stage presentation path, sharing behaviour, `document_id` cue openings and the speech guard. Untouched phase-31 and phase-33 surfaces were not re-audited.
**Screenshots:** this audit captured none. No dev server was started: the room only renders in the phase-28 harness, and this audit is read-only. The `.planning/ui-reviews` gitignore gate was not run because nothing was captured. Every visual finding comes from the orchestrator's GREEN-gate run at 1b7e428, in the evidence directory **`/tmp/v22-fin1/`**:
- `harness-results/` holds 142 PNGs. The ones used here are:
  - `cue-frame-open-1440x900.png` and `cue-frame-open-390x844.png` (written by the `share-frame-open` cells);
  - `cue-frame-stop-1440x900.png` (`share-frame-stop`);
  - `cue-doc-open`, `cue-unmapped`, `cue-page-clamp`, `cue-share-stop` and `cue-legacy-ignored`, all at 1440x900;
  - `speech-1440x900.png` and `speech-390x844.png`;
  - `keyboard-chapter-while-sharing.png`, `resize-chapter-open.png` and `resize-chapter-closed.png`;
  - `sharing-*.png` and `over-1440x900.png`.
- `cue.json`, `speech.json`, `keyboard.json`, `resize.json` and `results.json` hold the per-cell records.

The DPR-3 390x844 captures were downscaled, and the 1440 log was cropped and zoomed into copies under `/tmp/ui34/` before viewing.
**Interaction captures:** off (`workflow.ui_interaction_capture` is false). Interaction findings come from the code and the JSON records. Findings with no screenshot behind them are marked "code-derived" or "DOM only".

Stand-in caveat: the "video" is a labelled canvas (`STAND-IN VIDEO — NOT REAL`) and the shared slide is a labelled canvas (`STAND-IN SLIDE — NOT REAL`). Shares, `document_id` cues and utterances are synthesized by `stubs/daily-js.ts` in real Daily/Tavus payload shapes. No real Tavus `screenVideo` track or presentation tool call has been observed.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | `HELD_SPEECH` is exactly `(Ove confirms that in writing.)`. The slide labels match Surface 2, and the brand reads `SI Solutions Architect` everywhere. But the placeholder repeats Ming's own scripted follow-up sentence. When she speaks the tool line `SAY.blocked`, the guarded line renders "(Ove confirms that in writing.) Ove confirms that in writing." on screen |
| 2. Visuals | 3/4 | At 1440 the frame and PiP sit side by side with a 12px gap; at 390 they stack with an 8px gap. The held part is clearly italic and parenthesised in the 1440 log. But no capture shows the placeholder in the caption plate (either viewport) or the 390 log, the fully held row is cut off at the column edge, and the mid-share S6 state (pressed cue chip, no stage Hide chapter) has no capture |
| 3. Color | 4/4 | The held `<em>` uses `GLASS_TEXT_SECONDARY` on glass (5.31:1 over a white frame, 14.34:1 over black) and `#7c7094` on the page (4.56:1 on the `#ffffff` Ming block). It never uses accent or red, and no element gains accent |
| 4. Typography | 4/4 | No size, weight or line height was added. The `<em>` inherits Caption 16/22, Body 13/20 and page 14/1.45. The italic is a synthesized oblique (Anybody is loaded in normal style only), and it still reads as clearly slanted |
| 5. Spacing | 4/4 | Parts are separated by a single text-node space. The frame-to-PiP gap is 12px at every regular viewport ≥ 768 and 8px stacked at 390/360. The sweep has 72/72 cells with empty `checkFails`, and resize passes 11/11 |
| 6. Experience Design | 3/4 | All 9 cue, 4 speech, 12 keyboard and 11 resize cells pass with zero page errors. But focus rescued to the Chapters tab is dropped to `<body>` when the share ends and columns return. The "cue never closes a sheet" assertion is vacuous, and the reduced-motion probe cannot tell the stage from the page |

**Overall: 21/24**

No BLOCKER. Every visitor task on the touched surfaces works: seeing Ming's shared slide with her face in the PiP, getting her face back when she stops, opening a chapter from a mapped or fallback `document_id`, keeping a visitor pick through a share, and reading a guarded transcript. Everything below is a WARNING (a quality defect or an evidence gap) or is marked as a Suggestion.

### Requested checks

| Check | Result | Evidence |
|-------|--------|----------|
| Placeholder copy exact | **pass** | `lib/room-events.ts:40`; `speech.json` `heldExact: true` and `lastText` `"(Ove confirms that in writing.)"` at both viewports; unit test `lib/room-events.test.ts:161-162` |
| Held part distinguishable without colour alone | **pass** | `<em>` with literal parentheses (`MingRoom.tsx:200-213`). In the 1440 log crop the placeholder is visibly slanted and bracketed next to upright "Then Ove confirms…". On final glass lines the colour difference is only 1.39:1 (`#e0d5ff` vs `#ffffff`), and on interim lines there is none, so italic plus parentheses do all the work, as the contract intends |
| Placeholder contrast, glass 0.70 tint | **pass** | Composite over white is rgb(87,84,98), giving 5.31:1; over black it is 14.34:1 (computed for this review from `GLASS_TINT` `rgba(15,10,31,0.70)`, `glass.ts:19`, and `#e0d5ff`, `glass.ts:34`) |
| Placeholder contrast, page | **pass (thin)** | `#7c7094` on `#ffffff` is 4.56:1 (`MingRoom.tsx:246`, Ming block `:238`). It would be 3.91:1 on the visitor block `#f0ebfc`, but visitor lines are never held |
| Label never names a page the deck lacks | **pass** | `sharedSlideLabel` names no page (`lib/camera-deck.ts:126-129`). The frame header label is `chapterTitle` only (`MingRoom.tsx:1472`). `cue-page-clamp`: title `Chapter deck: Video intake`, src `#page=1`, and the PDF toolbar in the capture reads "1 / 1" |
| No frame/PiP overlap at 1440; stacking at 390 | **pass** | `results.json` `sharing @ 1440x900`: frame x 72–1118, PiP x 1130–1368, a 12px gap. `sharing @ 390x844`: PiP y 379–460 above frame y 468–730, an 8px gap. Both `cue-frame-open` captures match |
| No price, date, effort or team size | **pass for Ming** | Every held pal line in `speech.json` omits "two weeks" and "$40k". The deck, PDF and agenda copy in the captures carries none. The visitor's own "Our budget is about $50k." shows verbatim in `speech-*.png`, as D-13 requires (visitor lines are never guarded). Phrases outside `BANNED` ("by March", "next Tuesday") would still show; that under-block is accepted and deferred |
| Brand says SI, never AI | **pass** | `MING · SI SOLUTIONS ARCHITECT` in every stage capture; caption name tag `MingRoom.tsx:1565`, visually hidden plate `:1431`, `:1436`. No `AI` token in `MingRoom.tsx`, `lib/camera-deck.ts` or `lib/room-events.ts` |
| Reduced motion respected | **pass (code-derived)**; evidence weak | The phase adds no transition or animation, and the placeholder swap and stage switches are instant. `GLASS_CSS` keeps `[data-room-stage] *{transition:none !important}` (`glass.ts:185`), and `scrollIntoView` honours `reduce` (`MingRoom.tsx:1196`). The harness probe is not discriminating (WARNING 4) |

---

## Top 3 Priority Fixes

1. **The placeholder stutters against Ming's own scripted lines** (`lib/room-events.ts:85-88`, `:40`; `convex/lib/draft.ts:80`). The prompt tells Ming to "Speak the tool's say field" (`scripts/tavus-pal.mjs:240`). `SAY.blocked` is "I can't put a price or a date on the card. Ove confirms that in writing." Its first sentence matches `\bprice\b`, so it is held, and the second is clean. Every guarded surface therefore renders *(Ove confirms that in writing.)* Ove confirms that in writing. The same echo shows in the phase's own proof: `speech-1440x900.png` reads *(Ove confirms that in writing.)* Then Ove confirms the plan in writing. Ming's guardrails pair nearly every deflection with an "Ove confirms … in writing" sentence (`tavus-pal.mjs:188`, `:219`, `:228`), so this is the common case for a held run, not an edge.
   - Impact: the visitor sees a doubled line at the moment the room is meant to sound most careful. It reads as a glitch and draws attention to the hold.
   - No unit test covers `SAY.blocked`: `room-events.test.ts:160-175` uses only the harness fixture.
   - Fix (needs an owner amendment to D-15, which locks the rendering): in `splitSpeech`, drop the held part when the adjacent kept sentence already matches `/\bOve\b[^.!?]*\bin writing\b/i`. The turn, label and kept sentence stay, so no row disappears. Pin it with `expect(speechParts(ming(SAY.blocked))).toEqual([{ text: "Ove confirms that in writing.", held: false }])`. If the owner keeps the lock, record the echo as an accepted limit in the UI-SPEC.

2. **The share-start focus rescue is undone when the share ends** (`components/draft/MingRoom.tsx:688-709`, `:896-898`, `:1508`). On share start the rescue moves focus to the Chapters tab (`:707`); `cue-share-stop` proves it (`rescued: true`). When the share ends with no pick, which is S6 with a cue or S4, the stage returns to S1. At 1440 that turns tabs back into columns, and the tab row only renders in tabs mode (`:1508`), so the focused tab unmounts. The tab-follow effect returns early outside tabs mode (`:898`), so focus falls to `<body>`.
   - Evidence: the post-stop `cue-share-stop-1440x900.png` shows no focus ring anywhere. Before the share, `cue-doc-open` shows the ring on Leave. `cue.json` records no post-stop active element. Code-derived plus screenshot; [INFERENCE] that focus is `<body>`.
   - Impact: the keyboard user who was just rescued loses their place again when Ming stops sharing. The next Tab starts from the top of the page.
   - The UI-SPEC transitions table ("Share ends … only the A7 pending pick move can run") never addresses the tab it parked focus on.
   - Fix: in the share-end branch (`:692-697`), remember whether `document.activeElement` is a `[data-glass-tab]` and which tab it is. Add a columns branch to the tab-follow effect: when mode becomes `columns` and focus is on `body`, focus that panel's first control (`#room-panel-chapters button`). Extend `cue-share-stop` (`run.mjs:1203-1206`) with an `after.active` assertion that focus is inside `#room-panel-chapters`.

3. **No capture shows the held placeholder on the caption plate, the 390 log or the fully held row** (`.planning/phases/28-…/qa-harness/run.mjs:1378`). The speech cell takes its only screenshot after the visitor line (`:1356-1363`), which replaces Ming's line in the caption.
   - In `speech-1440x900.png` and `speech-390x844.png` the caption reads "YOU Our budget is about $50k.".
   - At 1440 the log's newest rows (the fully held row and the visitor row) sit below the left column's visible edge.
   - At 390 the Transcript sheet is never opened.
   - So the placeholder's italic-plus-parentheses distinction is visually proven only in one 1440 log row. The 16px caption rendering, the 390 sheet and the fully held row are proven only by DOM `textContent`, and no assertion reads `font-style`.
   - Fix: after `cap1`/`log1` (`:1340`) and after `cap2`/`log2` (`:1352`), add `speech-held-<vp>.png` and `speech-fullheld-<vp>.png` screenshots. At 390, click the Transcript tab and capture the sheet. Add `getComputedStyle(em).fontStyle === "italic"` to `readCaption` and `readLog`.

Further WARNINGs, in priority order:

4. **The reduced-motion probe cannot prove the UI-SPEC row it is cited for** (`run.mjs:1670-1688`; the UI-SPEC "motion" row says "reports no animated stage element"). The probe counts every element whose `transitionDuration !== "0s"`. Under `reduce`, the site-wide rule `*{transition-duration:0.01ms !important}` (`app/globals.css:2496-2501`) gives every element `1e-05s`. So `results.json` reports `animated: 310` for `sharing @ 1440x900` (and 248–313 for every other state). Its samples are `html`, `head`, `meta`, `link`, and the count is never gated. Code reading shows the stage is still motion-free (`glass.ts:185` outranks the global rule on specificity and sets `0s`), so the room behaves correctly. But the "covered, explicit" tier is not backed by the record. Fix: scope the probe to `[data-room-stage] *`, treat durations under 1ms as zero, and fail the cell when the stage count is non-zero.
5. **`cue-doc-open`'s "never closes a sheet" half is vacuous** (`run.mjs:1101-1112`). The cell starts in `live-plan` at 1440, which is columns mode with no tab row: `before.expanded` is `[]` and `before.active` is `BUTTON:Leave`. A cue that closed an open sheet, or moved focus out of a panel, would still pass. The UI-SPEC lists this row as a backstop, but the added assertion gives no real protection. Fix: open a pick first (tabs mode), open the Transcript sheet, focus a control inside it, then fire the cue. Assert the same `aria-expanded` set and the same active element.
6. **Mid-share S5/S6 has DOM-only evidence, and compact S5/S6 has none.** `cue-share-stop` asserts the mapped label and the pressed Member dashboard chip during the share, but its screenshot is taken after the stop. `keyboard-chapter-while-sharing.png` is likewise taken after the share ends (S2, "Hide chapter" focused). The compact floating Hide chapter being absent during a share (`compactFrameShown`, `MingRoom.tsx:1226`, `:1492`) is a one-expression static read: `QA_CUES` has no compact viewport, and the sweep's `sharing` state opens no chapter. Suggestion: one `share-with-pick` capture at 568x320 after a chip pick plus `__qaStartSharing()`, asserting `[data-float]` is absent.
7. **The post-call page transcript is never rendered in any capture.** The page `Transcript` renders only when `lines.length` (`MingRoom.tsx:1200`), and the sweep's `over` fixture has no lines (`over-1440x900.png` shows no transcript section). The `#7c7094` italic placeholder on the light page is unproven on screen. This is an accepted backstop; it is listed under human checks.
8. **Evidence names do not match cell names** (`run.mjs:1021`, `:1026`, `:1051`). The `share-frame-open` and `share-frame-stop` cells still write `cue-frame-open-*.png` and `cue-frame-stop-1440x900.png`. A reader can mistake them for the deleted phase-33 name-based cells. Suggestion: rename them to `share-frame-*.png` and update `README.md`.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Checked against the Copywriting Contract and Surface Contracts 2 and 4:
- Matches: `HELD_SPEECH = "(Ove confirms that in writing.)"` (`lib/room-events.ts:40`). It is `BANNED`-clean (`room-events.test.ts:162`; `BANNED` has flag `i` only, `convex/lib/draft.ts:26-37`, so no `lastIndex` carry-over). `speech.json` has `heldExact: true` in both caption cells, and the last log row text is exactly the placeholder at both viewports.
- Matches: the shared-slide label is built from `AGENT` (`lib/camera-deck.ts:127`) and appends the chapter title only when `cue?.mapped === true` (`:128`). `cue.json`:
  - `share-frame-open` (both viewports): `label: "The slide Ming is sharing"`;
  - `cue-share-stop` during the share: `"The slide Ming is sharing: Member dashboard"`.

  `MingRoom.tsx:1400` passes `deck.cue` only, so a pick can never reach the label.
- Matches: the frame header label and iframe title follow the phase-33 rule unchanged (`MingRoom.tsx:1472`, `:1478`; `chapterFrameTitle` at `lib/camera-deck.ts:66-68`).
  - `cue-page-clamp`: the title is exactly `Chapter deck: Video intake`.
  - `cue-doc-open-1440x900.png`: the header reads `MEMBER DASHBOARD`, and the toolbar shows "1 / 1".
- Matches: the sharing line `{AGENT} is sharing a slide. Your chapter comes back when she stops.` (`MingRoom.tsx:357`) and the empty-chapter line (`cue-share-stop` after stop: "Pick a chapter to show it in the video while you talk.") are unchanged. Their looseness in S4 and S6-without-a-pick was dismissed in the UI-SPEC.
- Matches: no redaction, filter, "blocked" or AI wording on any visitor surface. The brand line `{AGENT} · SI Solutions Architect` is unchanged (`MingRoom.tsx:1431`, `:1436`, `:1565`); the 390 speech capture shows it on the caption plate.
- WARNING (fix 1): the placeholder echoes the sentence that follows it whenever Ming speaks `SAY.blocked`, and in the phase's own fixture. D-15 locks the string, so the remedy needs an owner ruling.
- Known limit (dismissed in the UI-SPEC, re-stated because it compounds fix 1): a screen reader at default punctuation reads the placeholder as Ming's own sentence. In the `SAY.blocked` case the log therefore announces "Ming: Ove confirms that in writing. Ove confirms that in writing."
- Suggestion: evidence file names (WARNING 8).

### Pillar 2: Visuals (3/4)

- Good: `share-frame-open` at 1440 (`cue-frame-open-1440x900.png`) shows the shared slide letterboxed (`contain`) in the frame rect at x 72–1118. The PiP is at x 1130–1368 under Close room, and the caption plate sits below the frame (y ≈ 670–730 in the capture) without touching it. No Hide chapter is on the stage (S4).
- Good: at 390 (`cue-frame-open-390x844.png`, downscaled) the PiP is top-right under Close room and the shared slide is stacked below it. The caption is hidden per phase-31 A3. Sweep geometry: PiP bottom 460, frame top 468.
- Good: `cue-frame-stop-1440x900.png` and the post-stop `cue-share-stop-1440x900.png` show the face stand-in back in the main video and columns restored, with no chip pressed (S1).
- Good: `cue-legacy-ignored-1440x900.png` keeps How we build open ("1 / 6") after `canvas_stop`. `cue-unmapped` and `cue-page-clamp` are visually identical Video intake frames, as the fallback and the clamp should produce.
- Good: the held part is distinguishable in the one capture that shows it. In the zoomed 1440 log row, *(Ove confirms that in writing.)* is slanted, bracketed and lilac, and sits beside upright white "Then Ove confirms the plan in writing."
- WARNING (fix 3): there is no visual evidence of the placeholder on the caption plate at either viewport, in the 390 Transcript sheet, or as a fully held row. In `speech-1440x900.png` the second MING row is cut off at the left column's visible edge, with only its label showing.
- WARNING 6: S5/S6 mid-share (pressed cue chip, sheet-only Hide chapter) has no capture. The compact variant has neither a capture nor a DOM check.
- Out of scope (phase 31, unchanged): in compact landscape (`sharing @ 640x360`, `568x320`, `844x390`) the frame's right edge touches the PiP with a 0px gap. At 1440 the left column clips the newest transcript rows until it is scrolled.

### Pillar 3: Color (4/4)

- Good: the held `<em>` colour is passed per surface:
  - `GLASS_TEXT_SECONDARY` in the caption and the Live log (`MingRoom.tsx:474`, `:1575`);
  - `#7c7094` on the page (`:246`), the colour the existing ` (interrupted)` already uses (`:248`).

  It keeps that colour in both interim and final states, as the contract requires.
- Contrast, recomputed for this review:

  | Pair | Ratio |
  |------|-------|
  | `#e0d5ff` on the 0.70 glass over white, rgb(87,84,98) | 5.31:1 |
  | `#e0d5ff` on the 0.70 glass over black | 14.34:1 |
  | `#7c7094` on `#ffffff` | 4.56:1 |

  All pass AA for 13–16px text.
- Good: no accent, alert red or fill is added. The only accent touched is the pressed chip, which now follows `cue ?? pick` (`cue.json` `chipPressed: true`, DOM only). The `#b42318` Mute and Camera pressed state is not present in any capture.
- Suggestion: the page placeholder clears AA by only 0.06. Any future tint on the Ming block (`MingRoom.tsx:238`) or a lighter held colour would fail. Pin the pair in a colour unit test next to `HELD_SPEECH`.

### Pillar 4: Typography (4/4)

- Good: `SpeechText` (`MingRoom.tsx:200-213`) adds no style except the held colour. The `<em>` inherits:
  - Caption 16/22 (`:1573`);
  - Body 13/20 (`:473`);
  - page 14/1.45 (`:245`).

  Speaker labels keep 11/600/0.08em uppercase on the stage (`:470`, `:1571`) and bare `<strong>` 11/0.06em on the page (`:242`). A fully held line keeps its `Ming` label (`speech.json` `labelMing: true`, `lastLabel: "Ming"`).
- Note: Anybody is loaded without an italic style (`app/layout.tsx:19-23`), so the browser synthesizes the oblique. The zoomed 1440 crop shows a clear slant at 13px, which is enough. Loading a real italic would add font bytes for one string, so it is not recommended.

### Pillar 5: Spacing (4/4)

- Good: parts are joined by a single `" "` text node (`MingRoom.tsx:207`), never by margin. The 1440 crop shows one space between `writing.)` and `Then`. The streaming ` …` and ` (interrupted)` stay sibling suffixes (`:247-248`, `:475-476`, `:1576-1577`).
- Good: the share geometry from the sweep is clean at every viewport.
  - Regular stages ≥ 768: frame-to-PiP gap 12px (`g`).
  - 390 and 360: stacked with an 8px gap.
  - `zonesOutsideStage` is empty, `bandHits` is empty, and `checkFails` is `[]` in all 11 `sharing` cells. The run has 72/72 cells with `fatalErrors=0` (`sweep.log`), resize 11/11 and keyboard 12/12.
- Good: the phase adds no spacing value. The frame keeps 8px padding and an 8px header gap (`:1455-1456`).

### Pillar 6: Experience Design (3/4)

Contract rows, checked against the code and evidence:

| UI-SPEC row | Status | Evidence |
|---|---|---|
| Shared slide on track start | met | `cue.json` `share-frame-open` ×2: `frameCount 1`, no chapter iframe, bare label, `pipLive`, `presenting` |
| Track stop returns Ming | met | `share-frame-stop`: `presenting false`, `frameGone`, main video live, `joinCount 1`, `destroyCount 0` |
| Pick survives a share | met | `keyboard.json` `chapter-while-sharing` pass (`onChip`, `noteVisible`, `sheetClosedAfter`); capture shows How we build back with Hide chapter focused |
| Cue chapter ends with the share | met | `cue-share-stop` after: not presenting, `frameGone`; share-end clear runs in a layout effect (`MingRoom.tsx:688-697`) |
| Mapped label and pressed chip during share | met (DOM only) | `cue-share-stop.during` |
| Focus rescue on share start | met | `during.rescued: true`; code `:699-708`. **But undone at share end (fix 2)** |
| Mapped cue with no track opens its chapter | met | `cue-doc-open` src `/ming/presentations/member-dashboard.pdf#page=1` |
| Cue page past the last page | met | `cue-page-clamp` |
| Unmapped cue opens the notes plan | met | `cue-unmapped` src `video-intake.pdf#page=1` |
| Legacy names ignored | met | `cue-legacy-ignored` `noneOpened`, `kept` |
| A cue never moves focus or closes a sheet | focus half met; sheet half vacuous | `cue-doc-open` active `BUTTON:Leave` before and after; WARNING 5 |
| No stage Hide chapter while sharing (compact) | backstop | `compactFrameShown` `:1226`; WARNING 6 |
| Guard in the caption and the Live log | met | `speech.json` 4/4; no "two weeks" anywhere; clean sentence kept |
| Fully held line keeps its row and label | met (DOM) | `speech.json` `held`; fix 3 for visuals |
| Visitor verbatim | met | `speech.json` `visitor` |
| Post-call page transcript | backstop | WARNING 7 |
| Reduced motion | met in code; probe non-discriminating | WARNING 4 |
| Page errors | none | every `cue.json` and `speech.json` scenario has `pageErrors: []`, and the cue cells gate on them (phase-33 fix 3 closed, `run.mjs:1036-1039`, `:1208`) |

- WARNING (fix 2): focus parked on the Chapters tab is dropped when the share ends and columns return.
- Good (code-derived): the cue path never sets `manualRef` or `frameFocusPending`, and the notes report and the A7 move are both gated on `deck.cue === null` (`MingRoom.tsx:835`, `:862`). A cue therefore never steals the notes pick or pulls focus.
- Good (code-derived): `speechParts` caches per line object (`lib/room-events.ts:45`, `:66-72`). The code review confirmed that lines are never mutated in place, so a growing streaming line flips to the placeholder on the event that completes the banned phrase. The swap has no transition.
- Destructive actions: none added or changed.

---

## Registry Safety

Registry audit skipped: there is no `components.json` (shadcn is not initialized), and the UI-SPEC's Registry Safety table lists none.

---

## Human checks still owed (cannot be closed from this evidence)

- **Screen reader, shared slide.** With VoiceOver or NVDA, start a share after a mapped cue and confirm the slide is announced as "The slide Ming is sharing: Member dashboard". After an unmapped cue it should be the bare label.
- **Screen reader, held line.** Confirm the log announces the placeholder and never the held words. Note how the `SAY.blocked` echo (fix 1) sounds.
- **Keyboard, share end.** Tab to the frame's Hide chapter, let a live share start (focus should land on the Chapters tab), then let it stop at a wide viewport. Record where focus lands (fix 2).
- **Post-call page.** Finish a call that contained a held line. Check the light-page transcript shows the italic `#7c7094` placeholder legibly on the white Ming block.
- **Compact landscape share with a pick** (phone landscape, about 568x320). Confirm no floating Hide chapter covers the shared slide and the Chapters sheet still offers Hide chapter.
- **OS reduced motion.** With the OS reduce-motion setting on, confirm share start and stop, a cue and a placeholder swap all change instantly.
- **Live provider path (phase 38/40, owner-deferred).** A real Tavus `screenVideo` share, a real presentation tool call carrying `document_id`, and `TAVUS_CHAPTER_DOCUMENTS` set on Sydney Convex. Until then every live id is unmapped and the label is always bare.

---

## Files Audited

- `.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-UI-SPEC.md` (complete), `aimee-34-CONTEXT.md` (complete), `aimee-34-04-SUMMARY.md`, `aimee-34-REVIEW.md` (overlap check: WR-01/02 and IN-01/02 are outside the UI pillars)
- `components/draft/MingRoom.tsx` (17-20, 195-256, 285-360, 455-480, 571-575, 656-761, 856-921, 1196-1200, 1222-1230, 1305-1430, 1454-1508, 1554-1584); diffs of 6a8a0d7 and da06166
- `lib/camera-deck.ts` (complete declarations; 126-129 `sharedSlideLabel`), `lib/room-events.ts` (30-102), `lib/room-events.test.ts` (160-175, 225-233)
- `components/draft/glass.ts` (19-37, 184-185), `app/layout.tsx` (19-23), `app/globals.css` (2491-2503), `convex/lib/draft.ts` (25-37, 77-105), `scripts/tavus-pal.mjs` (prompt lines 186-240, read only)
- `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs` (973-1056, 1089-1130, 1160-1217, 1330-1383, 1629-1689); read only, not run
- Evidence in `/tmp/v22-fin1/`:
  - `cue.json`, `speech.json`, `keyboard.json`, `resize.json`, `results.json` (`sharing @ *` zones and `motion` fields), `sweep.log`;
  - `harness-results/cue-frame-open-1440x900.png`, `cue-frame-open-390x844.png`, `cue-frame-stop-1440x900.png`, `cue-doc-open-1440x900.png`, `cue-unmapped-1440x900.png`, `cue-page-clamp-1440x900.png`, `cue-share-stop-1440x900.png`, `cue-legacy-ignored-1440x900.png`, `speech-1440x900.png`, `speech-390x844.png`, `keyboard-chapter-while-sharing.png`, `over-1440x900.png`.
