# Phase 34 — UI Review (HEAD refresh)

**Audited:** 2026-11-26, read at HEAD `c9628b8` (working tree carries unrelated user modifications; only the phase-34 surfaces were scored, so those do not affect this review). This refresh supersedes the 2026-10-13 review (HEAD `cb7a15d`): it re-audits the same phase-34 surfaces in the code as it stands at HEAD, under the same approved baseline, and records what the 2026-10-13 review's top fixes did since.

**Baseline:** the approved `aimee-34-UI-SPEC.md` (Surface Contracts 1–4 with the S1–S6 matrix, the Copywriting Contract, the Accessibility Contract with its known limits, and the 44 UI Considerations rows), plus `aimee-34-CONTEXT.md` D-01..D-18. Only the surfaces this phase changed were scored: the stage presentation path, sharing behaviour, `document_id` cue openings and the speech guard. Untouched phase-31 and phase-33 surfaces were not re-audited. Known open items for this phase (T-34-SC supply-chain decision, native QA approval, SEC-OUTBOUND-01/02) are recorded, not re-pinned, and none touches a scored pillar.

**Screenshots:** none captured in this run. The `.planning/ui-reviews` gitignore gate was run first. Localhost probes found no room app: ports 3000 and 5173 refused, and the port-8080 responder is a non-app empty 200 service with CORS headers and a zero-length body — not the room, so no capture was attempted against it. The room only renders in the phase-28 harness, and this audit is read-only.

Visual findings in this refresh come from the harness capture set committed beside this review, `qa-2026-11-18/` (run 2026-11-18): `speech-held-1440x900.png`, `speech-held-390x844.png`, `share-frame-open-1440x900.png`, `share-frame-open-390x844.png`, `share-frame-stop-1440x900.png`, `cue-doc-open-1440x900.png`, plus the `cue.json`, `speech.json`, `keyboard.json` and `resize.json` records (all passing, `errors: 0`). Every PNG listed was viewed directly in this audit; `cue.json` and `speech.json` were read in full. Where a claim has no capture behind it, it is marked "code-derived" or "DOM only".

**Interaction captures:** off (`workflow.ui_interaction_capture` is false). Interaction findings come from the code and the JSON records.

Stand-in caveat (unchanged): the "video" is a labelled canvas (`STAND-IN VIDEO — NOT REAL`) and the shared slide is a labelled canvas (`STAND-IN SLIDE — NOT REAL`). Shares, `document_id` cues and utterances are synthesized by `stubs/daily-js.ts` in real Daily/Tavus payload shapes. No real Tavus `screenVideo` track or presentation tool call has been observed. The 390×844 captures are DPR-3 images displayed downscaled.

**Registry audit:** skipped — `components.json` does not exist (no shadcn, no third-party registry), matching the UI-SPEC Registry Safety row. Zero third-party blocks to check, no flags.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Fix 1 from the 2026-10-13 review has landed: the echo drop in `lib/room-events.ts:109-124` removes a held part whose kept neighbour already says it, pinned by unit test (`lib/room-events.test.ts:302-313`). `HELD_SPEECH` is still exactly `(Ove confirms that in writing.)` (`lib/room-events.ts:41`); the slide labels match Surface 2; the brand reads `SI Solutions Architect` everywhere |
| 2. Visuals | 3/4 | The 2026-11-18 captures now show the placeholder in the caption plate at both viewports (`speech-held-1440x900.png`, `speech-held-390x844.png`), closing most of fix 3. Still no capture of the fully held log row (the 1440 left column clips the newest rows), the 390 Transcript sheet, or the mid-share S6 state |
| 3. Color | 4/4 | Unchanged at HEAD: the held `<em>` uses `GLASS_TEXT_SECONDARY` on glass and `#7c7094` on the page, per `MingRoom.tsx:272,507,1745`. Never accent, never red, no new accent element. Page pair still clears AA by only 0.06 — recorded as a suggestion, not a deduction |
| 4. Typography | 4/4 | `SpeechText` (`MingRoom.tsx:226-238`) still adds no size or weight, only the held colour. Speaker labels keep their contract values at all three sites |
| 5. Spacing | 4/4 | No new spacing value. Parts join by a single `" "` text node; frame keeps 8px padding and an 8px header gap; share geometry in the 2026-11-18 sweep stands |
| 6. Experience Design | 3/4 | Fix 2 has landed in code: the tabs→columns stranded-focus rescue (`MingRoom.tsx:981-985`, `tabRowFocus` at `:807` and `:1485`). But no harness record or capture yet proves it: `cue-share-stop` records only the with-pick A7 landing (`active: 'BUTTON:How we build'`), never the no-pick stranded-tab case the fix addresses |

**Overall: 22/24** (2026-10-13 baseline: 21/24 — the gain is Copywriting fix 1 landing with tests and harness proof).

---

## Top 3 Priority Fixes (remaining)

1. **Prove the landed fix 2, or it is unverified** — the tabs→columns focus rescue exists in code (`MingRoom.tsx:981-985`) but no evidence shows it firing. Add a no-pick share-stop harness cell (S6 with a cue, or S4 with focus parked on the Chapters tab) that asserts `document.activeElement` is inside `#room-panel-chapters` after the share ends and the mode switches to columns. Until that assertion exists, a keyboard user who was rescued at share start still has no recorded guarantee of landing anywhere sane at share end.
   - Impact: the exact keyboard user the share-start rescue was built for. Code-derived fix, zero behavioural proof.
   - If the assertion fails, the fix belongs in the same effect (`:981-985`): also cover the case where focus was on a tab whose panel is not Chapters (the current code always lands on the chapters toggle).

2. **Capture the fully held log row, and the 390 Transcript sheet** — the caption now has placeholder proof at both viewports, but the Live log's fully held row is still below the 1440 left column's visible edge in `speech-held-1440x900.png`, and the 390 Transcript sheet is still never opened. One screenshot after scrolling the log to its bottom (and one with the 390 sheet open) closes the last of fix 3.
   - Impact: the log is the surface a screen-reader and sighted keyboard user actually re-reads; its held row has never been seen rendered.

3. **Capture S5/S6 mid-share (pressed cue chip, no stage Hide chapter) and the compact variant** — `cue-share-stop.during` proves `chipPressed: true` and `rescued: true` in the DOM only. One screenshot mid-share with a cue queued shows the pressed chip and the sheet-only Hide chapter path; one compact-landscape share (about 568×320) confirms no floating Hide chapter covers the shared slide. Neither exists in `qa-2026-11-18/`.
   - Impact: the only phase-34 state a sighted visitor sees during a live share with a cue has never been photographed.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

- Good: `HELD_SPEECH` is byte-exact `(Ove confirms that in writing.)` (`lib/room-events.ts:41`); the unit test pins both the constant and its `BANNED`-cleanliness (`lib/room-events.test.ts:162`).
- Good (fix 1, closed): the echo drop (`lib/room-events.ts:42-44`, `:109-124`) removes a held part when an immediate kept neighbour matches `/\bove\b[^.!?]*\bin writing\b/i`, and only ever removes held parts, so a lone fully held line always keeps its placeholder and its label. Pinned by `lib/room-events.test.ts:302-313`: `SAY.blocked` renders as exactly `[{ text: "Ove confirms that in writing.", held: false }]` — one kept part, no placeholder, no echo. The 2026-11-18 `speech.json` agrees: the `blocked` scenario reads `MingOve confirms that in writing.` with `emCount: 0` and `heldExact: false`, while the `held` scenario keeps `heldExact: true` and `emCount: 1`. The stutter this review flagged in 2026-10-13 no longer renders.
- Good: the slide accessible names match Surface 2 exactly. `sharedSlideLabel` (`lib/camera-deck.ts:138-141`) returns `The slide Ming is sharing` bare, or `The slide Ming is sharing: {chapter title}` only for a mapped cue, and names no page. `cue.json` confirms: `share-frame-open` label is bare at both viewports; `cue-page-clamp` labels `The slide Ming is sharing: Video intake`; `cue-doc-open` labels `The slide Ming is sharing: Member dashboard`; `cue-unmapped` stays bare (`label: 'The slide Ming is sharing'`).
- Good: the sharing line `{AGENT} is sharing a slide. Your chapter comes back when she stops.` (`MingRoom.tsx:390`) and the empty-chapter line (`:393`) are unchanged. Their looseness in S4 and S6-without-a-pick was dismissed in the UI-SPEC.
- Good: no redaction, filter, "blocked" or AI wording on any visitor surface. The brand line `{AGENT} · SI Solutions Architect` is unchanged (`MingRoom.tsx:1745` name tag). Both 2026-11-18 speech captures show it.
- Known limit (dismissed in the UI-SPEC, re-stated): a screen reader at default punctuation still voices neither the parentheses nor the `<em>`, so a held line announces as if Ming said it. The echo drop now removes the worst compounding case (the doubled announcement for `SAY.blocked`), but the limit itself stands. D-15 locks the string, so no screen-reader-only prefix is added. Not scored against.

### Pillar 2: Visuals (3/4)

- Good: `share-frame-open-1440x900.png` shows the shared slide letterboxed (`contain`) in the frame rect with the PiP top-right under Close room and the caption plate below the frame, none of them touching. No Hide chapter is on the stage (S4). The share is visually unmistakable: a white slide block replacing the dark face video, with a clear violet heading.
- Good: `share-frame-open-390x844.png` stacks the PiP above the shared slide per phase-31 A3; the caption is hidden, the tab row and call bar stay clear.
- Good (fix 3, mostly closed): `speech-held-1440x900.png` shows the held placeholder in the **caption plate**, italic and parenthesised, `MING (Ove confirms that in writing.)`, legible over the dark stage. `speech-held-390x844.png` shows the same placeholder in the 390 caption plate, under the `MING · SI SOLUTIONS ARCHITECT` name tag, with the focus ring on Leave. The held part is clearly distinguishable without colour alone at both viewports — this is the capture the 2026-10-13 review asked for, and it now exists.
- Good: `cue-doc-open-1440x900.png` shows the cued slide frame with the PiP top-right and the tab row below; `share-frame-stop-1440x900.png` shows the face stand-in restored with no chip pressed (S1).
- WARNING (fix 2 above): there is still no capture of the fully held row in the Live log. In `speech-held-1440x900.png` the log's newest rows are below the left column's visible edge; only the caption carries the placeholder visibly. At 390 the Transcript sheet is never opened, so the log's rendering of a held row has no visual proof at either viewport.
- WARNING (fix 3 above): S5/S6 mid-share — pressed cue chip, sheet-only Hide chapter — has no capture, and the compact variant has neither a capture nor a DOM check in the 2026-11-18 set.
- Out of scope (phase 31, unchanged): in compact landscape the frame's right edge meets the PiP with a 0px gap; at 1440 the left column clips the newest transcript rows until scrolled. Also noted from the 2026-11-18 captures (out of scope, harness host page): the site header text shows through behind the room's top edge at both viewports. Neither is a phase-34 surface.

### Pillar 3: Color (4/4)

- Good: the held `<em>` colour is passed per surface at HEAD:
  - `GLASS_TEXT_SECONDARY` in the caption and the Live log (`MingRoom.tsx:507`, `:1745`);
  - `#7c7094` on the page transcript (`:272`), the colour the existing ` (interrupted)` already uses (`:274`).

  It keeps that colour in both interim and final states, as the contract requires.
- Contrast (recomputed for the 2026-10-13 review; the tokens are unchanged at HEAD, so the figures carry over):

  | Pair | Ratio |
  |------|-------|
  | `#e0d5ff` on the 0.70 glass over white, rgb(87,84,98) | 5.31:1 |
  | `#e0d5ff` on the 0.70 glass over black | 14.34:1 |
  | `#7c7094` on `#ffffff` | 4.56:1 |

  All pass AA for 13–16px text.
- Note (spec-intended, not a deduction): on interim lines the held `<em>` and the surrounding text are both `#e0d5ff` — held and kept are indistinguishable by colour while streaming, and the contract relies on italic plus parentheses. The 1440 caption capture confirms the slant reads clearly at 16px.
- Good: no accent, alert red or fill is added. The only accent touched is the pressed chip, which follows `cue ?? pick` (`cue.json` `cue-share-stop.during.chipPressed: true`, DOM only). The `#b42318` Mute and Camera pressed state is not present in any capture.
- Suggestion: the page placeholder clears AA by only 0.06. Pin the `#7c7094`/`#ffffff` pair in a colour unit test next to `HELD_SPEECH`, so a future tint of the Ming block (`MingRoom.tsx:268`) cannot quietly fail it.

### Pillar 4: Typography (4/4)

- Good: `SpeechText` (`MingRoom.tsx:226-238`) adds no style except the held colour. The `<em>` inherits:
  - Caption 16/22 (`:1744`);
  - Body 13/20 (`:507`);
  - page 14/1.45 (`:271`).

  Speaker labels keep 11/600/0.08em uppercase on the stage (`:503`, `:1747`) and bare `<strong>` 11/0.06em on the page (`:268`). A fully held line keeps its `Ming` label (`speech.json` `labelMing: true`, `lastLabel: "Ming"` at both viewports).
- Note: Anybody is loaded without an italic style, so the browser synthesizes the oblique. Both 2026-11-18 caption captures show a clear slant at 16px, and the 13px log text was already clear in the 2026-10-13 crop. Loading a real italic would add font bytes for one string, so it is not recommended.

### Pillar 5: Spacing (4/4)

- Good: parts are joined by a single `" "` text node (`MingRoom.tsx:234`), never by margin. The streaming ` …` and ` (interrupted)` stay sibling suffixes (`:273-274`, `:508-509`, `:1746`).
- Good: the phase adds no spacing value. The frame keeps 8px padding and an 8px header gap (`MingRoom.tsx:1623`), and the caption plate keeps its `8px 12px` padding and 4px internal gap (`:1737`).
- Good: share geometry in the 2026-11-18 captures matches the contract — frame and PiP side by side with a gap at 1440, stacked with a gap at 390, caption below the frame without touching it.

### Pillar 6: Experience Design (3/4)

Contract rows, checked against the code at HEAD and the 2026-11-18 evidence:

| UI-SPEC row | Status | Evidence |
|---|---|---|
| Shared slide on track start | met | `cue.json` `share-frame-open` ×2: `frameCount 1`, no chapter iframe, bare label, `pipLive`, `presenting`; `share-frame-open-*.png` viewed |
| Track stop returns Ming | met | `share-frame-stop`: `presenting false`, `frameGone`, main video live, `joinCount 1`, `destroyCount 0` |
| Pick survives a share | met | `keyboard.json` `chapter-while-sharing` pass; `cue-share-stop.restored` is the same `how-we-build.pdf#page=1` src as the queued pick |
| Cue chapter ends with the share | met | `cue-share-stop` after: `presenting false`, `frameGone`; share-end clear runs in a layout effect (`MingRoom.tsx:747-750`) |
| Mapped label and pressed chip during share | met (DOM only) | `cue-share-stop.during`: label `The slide Ming is sharing: Member dashboard`, `chipPressed: true`; no mid-share screenshot (fix 3 above) |
| Focus rescue on share start | met | `during.rescued: true`; code `:757-764`. At share end, the stranded-tab case is now rescued in code (`:981-985`) but has no recorded proof (fix 1 above) |
| Mapped cue with no track opens its chapter | met | `cue-doc-open` label `The slide Ming is sharing: Member dashboard`, focus unchanged (`BUTTON:Leave` before and after); `cue-doc-open-1440x900.png` viewed |
| Cue page past the last page | met | `cue-page-clamp` |
| Unmapped cue opens the notes plan | met | `cue-unmapped` label stays bare |
| Legacy names ignored | met | `cue-legacy-ignored` `noneOpened`, `kept` |
| A cue never moves focus or closes a sheet | met | `cue-doc-open` `before.active` equals `active` (`BUTTON:Leave`); sheets stay closed per `expanded` |
| Held, clean, visitor and echo-drop rendering | met | `speech.json` 4/4 pass: `heldExact` and `emCount: 1` for held rows, `emCount: 0` for the echo-dropped `blocked` row, visitor verbatim (`Our budget is about $50k.`), caption `heldExact: true` at both viewports |
| Loading/empty/error on the cue leg | met (unchanged) | Phase copy `Opening/Joining/Connected/Error/Closed`, transcript empty state (`MingRoom.tsx:495-498`), `role="alert"` audio/video errors; `camera-error-alert` pass in the 2026-11-18 `cue.json` |
| Page errors | none | every scenario in `cue.json`, `speech.json`, `keyboard.json` and `resize.json` has `pageErrors: []`; `resize.json` records no scenarios and `errors: 0` |
| Reduced motion respected | met (code-derived) | The phase adds no transition or animation; the placeholder swap and stage switches are instant. The harness motion probe is not discriminating, as the 2026-10-13 review already noted |

**Known open items (recorded, not re-pinned):** T-34-SC (supply-chain threat, owner decision), native QA approval (owner), SEC-OUTBOUND-01/02 (MAJOR, A10 co-review open). None maps to a UI pillar; a live provider path (real Tavus `screenVideo`, real `document_id` tool call, `TAVUS_CHAPTER_DOCUMENTS` on Sydney Convex) remains owner-deferred, so every live id is still unmapped and the label is still always bare in production.

---

## Files Audited

- `.planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-UI-SPEC.md` (complete, re-read for this refresh), `aimee-34-CONTEXT.md` (scope), `aimee-34-01..04-SUMMARY.md` (what landed)
- `components/draft/MingRoom.tsx`: `SpeechText` `:226-238`; page transcript `:268-276`; transcript panel `:494-510`; sharing line `:390`; share-start/end effect `:742-766`; tabs→columns rescue `:975-1005` (`tabRowFocus` `:807`, set `:1485`); frame header and Hide chapter `:1620-1630`; compact floating Hide chapter `:1657-1667`; caption plate `:1735-1752`; shared-slide video `:1565`
- `lib/room-events.ts`: `HELD_SPEECH` `:41`, `OVE_WRITING` `:44`, `speechParts` `:72-80`, echo drop `:109-124`; `lib/room-events.test.ts`: constant pin `:162`, stream/echo tests `:302-313`
- `lib/camera-deck.ts`: `sharedSlideLabel` `:138-141`, two-slot transitions `:29-69`
- Evidence in `qa-2026-11-18/` (viewed/ read for this refresh): `cue.json`, `speech.json`, `keyboard.json`, `resize.json`; `speech-held-1440x900.png`, `speech-held-390x844.png`, `share-frame-open-1440x900.png`, `share-frame-open-390x844.png`, `share-frame-stop-1440x900.png`, `cue-doc-open-1440x900.png`
