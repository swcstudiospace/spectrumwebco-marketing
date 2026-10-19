# Phase 33 — UI Review

**Audited:** 2026-10-12 (after the plan commits through 30938ef; read at 30938ef, clean tree apart from the user's untracked files)
**Baseline:** `aimee-33-UI-SPEC.md` (approved design contract, 19 UI Considerations rows), plus `aimee-33-CONTEXT.md` D-03, D-05, D-06, D-07, D-10 and D-18. Only the surfaces this phase changed were scored; untouched phase-31 surfaces were not re-audited.
**Screenshots:** not captured by this audit. No dev server was started (the call room needs Convex, Tavus and Daily, so it only renders in the phase-28 QA harness; localhost:3000 refused). Every visual finding comes from the orchestrator's harness run on the final UI code in `/tmp/phase33-w2b/`: the five `QA_CUES` captures (`cue-frame-open-1440x900.png`, `cue-frame-open-390x844.png`, `cue-frame-stop-1440x900.png`, `cue-page-clamp-1440x900.png`, `cue-camera-error-1440x900.png`), the sweep's `alert-1440x900.png`, and `cue.json`, `results.json`, `resize.json`, `keyboard.json` and the run logs. Each image was copied to a fresh `/tmp` path (and the 390x844 capture downscaled from its 1170x2532 DPR-3 size, the alert capture cropped) before viewing. No capture was written into the repo, so the gitignore gate was not needed.
**Interaction captures:** off (`workflow.ui_interaction_capture` is false). Interaction findings below come from the code and from `cue.json` / `resize.json` / `keyboard.json`. Anything not shown in a screenshot is marked "code-derived".

Stand-in caveat (unchanged from phase 31): the "video" in every capture is a labelled dark canvas with a lilac ellipse, and the tool cues and Daily errors are synthesized by the stub in production payload shapes (`stubs/daily-js.ts:248-270`), not sent by a Tavus room.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | The 1-page title is exactly `Chapter deck: Video intake` (harness-asserted, and the PDF toolbar reads "1 / 1"), the header label shows no page, and the email fixture matches the real post word for word. But the `, page N` suffix for N > 1 is asserted nowhere: the clamp to 6 is unit-tested, the rendered string is not, and the template is copied inline in two places |
| 2. Visuals | 4/4 | The cue-opened frame and PiP sit side by side with no overlap at 1440 and stack at 390. `canvas_stop` returns Ming to the main video in the columns layout, and the Deck shows the current plan's slides |
| 3. Color | 4/4 | No colour changed. The header label stays `GLASS_TEXT_SECONDARY` and the iframe background stays `#ffffff`. No element gains accent; the alert plate stays glass with white text |
| 4. Typography | 4/4 | No type changed. The frame header label is 11/600/16, uppercase, 0.08em, one line with ellipsis (`MingRoom.tsx:1386`); the alert lines are Body 13/400 |
| 5. Spacing | 4/4 | The frame sits one 12px `m` inside the stage, with 8px frame padding, and about 12px `g` to the PiP. Every harness geometry check is clean (sweep 72/72, resize 11/11) |
| 6. Experience Design | 3/4 | All five cue cells pass and every row's behaviour is in place. But the camera-error capture misses the alert plate (cropped at the fold), the cue cells never gate on page errors, the stop cell's errors are recorded under the open cell, and the D-06 client half stays an untested backstop |

**Overall: 22/24**

No BLOCKER: every user task on the touched surfaces works. These are joining the room, having a chapter cued on and off, reading a clamped deck, seeing a camera failure, finishing a booking and receiving a recap. Everything below is a WARNING (an evidence gap or a contract-adjacent quality defect) or is marked Suggestion.

---

## Top 3 Priority Fixes

1. **The `camera-error-alert` capture does not show the alert plate** (`qa-harness/run.mjs:1091-1093`). The cell scrolls the window to the top and then takes a viewport-only screenshot. The phase-31 `QA_ALERT` cell it was copied from passes `fullPage: true` (`run.mjs:953-955`). In `cue-camera-error-1440x900.png` the stage starts at about y 255 and is 743px tall, so its bottom is around y 998. The caption/alert slot and the call bar are therefore below the 900px fold. The capture shows the page header, the agenda, chapters, the top of the transcript and the Deck, but no plate. `cue.json` proves the plate through the DOM (`alertFit` all true), but the one cell meant to show the production camera-error path on screen has no visual evidence of it. Fix: add `fullPage: true` to the screenshot at `:1093`, as at `:955`, or skip the `scrollTo(0, 0)` so the cell keeps the stage scroll the other cue cells capture with (stage at y 88).
2. **The `, page N` title suffix is never asserted, and its template is duplicated** (`components/draft/MingRoom.tsx:1394` and `:1404`). The UI-SPEC row "`how-we-build` cued past page 6" counts as explicit because `lib/camera-deck.test.ts:65-66` clamps 7 and 400 to 6. The title string `Chapter deck: How we build, page 6` itself is checked by no unit test and no harness cell: `cue-page-clamp` only covers the 1-page, no-suffix branch. The template is also copied inline in the regular and compact frames, so the two can drift without any test failing. Impact: a regression in the suffix (`page 1` showing up, or the suffix dropped) would reach screen readers, the only place a page is announced, and nothing would catch it. Fix: extract `chapterFrameTitle(deck: CameraDeck): string` into `lib/camera-deck.ts`. Unit-test plan deck page 400 → `Chapter deck: Video intake`, `how-we-build` page 1 → no suffix, and pages 2 and 7 → `, page 2` / `, page 6`. Call it from both iframes. Optionally add a `cue-page-clamp-hwb` harness cell (`{ slug: "how-we-build", page: 7 }` → that title and `#page=6`).
3. **Cue cells record page errors but never fail on them, and the stop cell's errors are filed under the open cell** (`run.mjs:995-996`, `:1011`, `:1029-1036`, `:1095`). Each cell pushes `pageErrors` into its record, but no `pass` expression reads it. `cue-frame-stop` reuses the 1440x900 open page without a listener of its own. Any page error raised during `canvas_stop` is pushed into the open cell's array, which is already in `scenarios[0]` and serialised later. So the error would show up under `cue-frame-open @ 1440x900` (already marked pass), while the stop record has no `pageErrors` field at all. `camera-error-alert` also passes on `inSlot` alone, although it records `heightOk`, `withinStage` and `noHOverflow` as well. All arrays are empty and all fields true in this run, so nothing is hidden today, but a React error during a cue would pass silently. Fix: give the stop cell its own array and `pageerror` listener, add `&& pageErrors.length === 0` to every cue `pass`, and gate `camera-error-alert` on every `alertFit` boolean.

Further WARNINGs, in priority order:

4. **D-06 client half is still a backstop** (`MingRoom.tsx:669-671`, `:1033`). `acceptGenuiScene` (`lib/call-scene.ts:107-110`) is unit-tested and wired into the reject condition. But no test renders the room through a plan switch and checks that the Deck and On the board panels show the new plan's catalogue scene while the request is in flight, or that a mismatched reply leaves them alone. The UI-SPEC accepts this as a named backstop. It is still the only visitor-facing D-06 surface, and the harness already has `__qaSpeak`-style hooks. Suggestion: add a `QA_CUES` cell that switches plan via the chip row with a stubbed `/api/meetings/genui` returning the previous plan's `planId`, and asserts the Deck's first slide matches the new plan's catalogue title.
5. **`nonfatal-video` hook has no cell** (`stubs/daily-js.ts:269`). The UI-SPEC records this as a backstop and the hook works for manual runs. Nothing exercises `MingRoom.tsx:956` (`mediaFailed`) automatically. Suggestion: a one-line cell reusing the `camera-error-alert` body with `__qaDailyError("nonfatal-video")`.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Checked against the Copywriting Contract and Surface Contract 1:
- Matches: the frame title on a 1-page deck cued to page 7 is exactly `Chapter deck: Video intake` (`cue.json` `cue-page-clamp`; `title` field). The capture's PDF toolbar reads "1 / 1" with the page-1 thumbnail, so the clamp is visible too (`cue-page-clamp-1440x900.png`). The template is unchanged (`MingRoom.tsx:1394`, `:1404`: suffix only when `chapter.page > 1`), as is the `src` fragment (`:1393`, `:1403`). The header label reads `VIDEO INTAKE` with no page at both 1440x900 and 390x844 (`cue-frame-open-*.png`; code `MingRoom.tsx:1383-1389`).
- Matches: booking copy is unchanged. The done card still keys every visible branch on `result.cardUrl` (`components/booking/BookingFlow.tsx:172-186`), "Join the video room" is still `booking.states.joinNow`, and `meetUrl` is gone from `Result` (`:10`) and `readBookingResult` (`:20-25`).
- Matches: the voice recap fallback line "Tavus's post-call analysis didn't arrive in time" is unchanged (`lib/recap.ts:196`) and pinned for the voice variant (`lib/recap.test.ts:226`).
- Matches (D-18): the newsletter preview's first item copies `content/blog/bots-vs-agents.md` exactly. Title and summary equal its frontmatter `title` and `description`, and the URL is `/blog/bots-vs-agents` (`scripts/render-emails.tsx:147-150`). No "production AI" wording remains.
- WARNING (fix 2): the N > 1 suffix branch has no assertion, and the template is duplicated.
- Suggestion (outside this phase's scope, carried forward): the camera-error path the new cell now exercises raises "Could not confirm the camera change. Check its reported state or leave the room." (`lib/room-session.ts:169`). On an unsolicited camera failure (device unplugged, permission revoked) the visitor made no change, so "change" misreads the event. The UI-SPEC freezes this string ("Unchanged"), so it is not scored here. Raise it with the copy owner.
- Note (out of D-18 scope): the fixture's second and third items ("Shipping notes: KanbanOS" → `/products`, "Web3 without the hype" → `/blog`) are still invented. D-18 required only the first item to be real, and `emails-preview/` is untracked.

### Pillar 2: Visuals (4/4)

- Good: a cue-opened chapter frame at 1440x900 (`cue-frame-open-1440x900.png`) runs from about x 73 to x 1117. The PiP sits beside it at about x 1130–1367, y 152–285, under Close room, and does not overlap the PDF toolbar. Phase-31 fix 5 (PiP covering the toolbar's right end) does not reappear on this surface. Toolbar controls (download, print, more) are fully visible.
- Good: at 390x844 (`cue-frame-open-390x844.png`, downscaled) the PiP sits top-right under Close room and the regular (b) frame sits below it. Hide chapter and `VIDEO INTAKE` are in the header row, and the slide is readable. This matches phase-31 A3 and the UI-SPEC long-text row.
- Good: after `canvas_stop` (`cue-frame-stop-1440x900.png`) the frame and PiP are gone, Ming's stand-in fills the main video, and the stage returns to the columns layout: agenda, chapters and transcript on the left, Deck on the right. The Deck reads "What's on the board 1 / 5" with Video intake content, the active plan, so no previous-plan scene shows.
- Good: the clamped and unclamped captures (`cue-page-clamp` vs `cue-frame-open`) look identical, as they should. A page-7 cue on a 1-page deck no longer changes anything the visitor sees.
- Note: the only visual evidence of the camera-error alert plate is the sweep's `alert-1440x900.png` (Camera off path, white Body lines on glass above the call bar). The cue cell's own capture misses it (Experience Design, fix 1).

### Pillar 3: Color (4/4)

- Good: no colour value changed in this phase. The header label stays `GLASS_TEXT_SECONDARY` (`#e0d5ff`, `MingRoom.tsx:1386`), the iframe backgrounds stay `#ffffff` (`:1395`, `:1405`), and the frame stays the glass surface.
- Good: no element in the touched surfaces gains accent. The only accent-adjacent pixels in the cue captures are the phase-31 focus ring on Leave (focus after join, per `keyboard.json`).
- Good: the alert plate stays glass with white text, not red (sweep `alert-1440x900.png`, cropped). The UI-SPEC's "#b42318 only on pressed Mute/Camera" holds; neither is pressed in the captures.

### Pillar 4: Typography (4/4)

- Good: the frame header label uses the Label role exactly: `fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: "16px"`, single line with ellipsis (`MingRoom.tsx:1386`). It renders as `VIDEO INTAKE` in both cue-open captures.
- Good: Hide chapter in the frame header is a Control (13/600) and the alert lines are Body (13/400/20) (sweep alert crop). No size or weight outside 11/13/16 and 400/600 was added: the phase's MingRoom diff is limited to the `acceptGenuiScene` import and its call at `:1033`.

### Pillar 5: Spacing (4/4)

- Good: in `cue-frame-open-1440x900.png` the stage's left edge is at x 60 and the frame starts about 12px in (`m`). Hide chapter sits 8px inside the frame (frame padding). The frame-to-PiP gap is about 12px (`g`), and the PiP's right edge lines up with Close room's at about x 1367. These values are read from the capture to within a pixel or two, and match the UI-SPEC Spacing table rows `sm` 8 and `md` 12.
- Good: the harness geometry checks on the final code are clean: sweep 72/72 with `errors: 0` and no `fatal` cell in `results.json`, resize 11/11, keyboard 12/12, and the `camera-error-alert` `alertFit` reports `withinStage`, `noHOverflow`, `heightOk` and `inSlot` all true. No spacing value changed in this phase.

### Pillar 6: Experience Design (3/4)

Contract rows, checked against code and evidence:

| UI-SPEC row | Status | Evidence |
|---|---|---|
| 1-page deck cued past its last page | met | `cue.json` `cue-page-clamp` (title and `#page=1`); `camera-deck.test.ts:60-64` |
| `how-we-build` cued past page 6 | met for the clamp; title unasserted | `camera-deck.test.ts:65-66`; fix 2 |
| Page counts match the PDFs | met | `camera-deck.test.ts:16-21`; `ming-decks.test.ts:138-144` (`/Count` = `pages`) |
| Header label and compact frame show no page | met (backstop) | both `cue-frame-open` captures; compact frame by unchanged code `MingRoom.tsx:1399-1407` |
| Cue-opened frame with live PiP | met | `cue.json` both viewports: `frame`, `pipLive`, `src` `…video-intake.pdf#page=1` |
| `canvas_stop` returns Ming to the main video | met | `cue.json` `cue-frame-stop`: `presenting: false`, frame and PiP gone, main video live, `joinCount 1`, `destroyCount 0` |
| Camera error shows the alert plate | met in DOM; not visible in the capture | `cue.json` `alertFit` all true; fix 1 |
| Non-fatal video error | backstop | hook only (`stubs/daily-js.ts:269`); WARNING 5 |
| Deck and board after a plan or chapter switch | server met; client backstop | route tests per 02-SUMMARY; stamp gate `MingRoom.tsx:669-671` unchanged; WARNING 4 |
| Same request repeated | met | route test kept (02-SUMMARY) |
| Mismatched genui response | met | `acceptGenuiScene` (`lib/call-scene.ts:107-110`) in the reject condition `MingRoom.tsx:1033`. The server always returns `planId: plan?.id ?? null` (`app/api/meetings/genui/route.ts:101`), so `undefined` never reaches the predicate |
| Accept predicate | met | `lib/call-scene.test.ts` (four truth-table rows) |
| Booking done card | met (backstop) | `BookingFlow.tsx:172-186` keys on `cardUrl`; tsc clean (`/tmp/phase33-w2b/tsc.log`) |
| Email rows (invitation, ICS, voice recap three ways) | met | per 01-SUMMARY T2/T3 tests; not UI-rendered surfaces |

- Good: the no-plan-request mismatch case barely occurs in practice. `activePlanId` is `picked ?? card.planId ?? null` (`components/draft/LiveCompanionDraft.tsx:379`), so the room requests the card's plan whenever the card has one. The reject branch only covers the short window before the card syncs, and the stamp gate keeps the correct catalogue scene meanwhile. No spinner, alert or focus change is added, as the contract requires (code-derived).
- Good: a cued frame never steals the visitor's notes pick (`applyDeckCue` path at `MingRoom.tsx:939`, `reportChapterPick` cue origin). The Chapters chip row shows no selection after `canvas_stop` in `cue-frame-stop-1440x900.png`.
- WARNING (fix 1): the camera-error capture is cropped above the alert slot.
- WARNING (fix 3): page errors don't gate the cue cells, stop-cell errors are misfiled, and the alert gate is narrower than what it records.
- WARNING (4, 5): the D-06 client half and `nonfatal-video` have no automated cell (both are accepted backstops in the UI-SPEC).
- Destructive actions: none added or changed (contract: "None in this phase").

---

## Registry Safety

Registry audit skipped: no `components.json` (shadcn not initialized), and the UI-SPEC's Registry Safety table lists none.

---

## Human checks still owed (cannot be closed from this evidence)

- The frame title is announced only to screen readers. Check with VoiceOver or NVDA that a `how-we-build` cue past page 6 announces "Chapter deck: How we build, page 6", and that a plan deck announces no page.
- Tool cues and the camera error are stub-synthesized. A real Tavus `canvas_show_page` and a real Daily `camera-error` (unplug the camera mid-call) remain owner-deferred live checks.

---

## Files Audited

- `.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-UI-SPEC.md`, `aimee-33-CONTEXT.md`, `aimee-33-0{1..4}-PLAN.md`, `aimee-33-0{1..4}-SUMMARY.md`, `aimee-33-REVIEW.md` (overlap check)
- `components/draft/MingRoom.tsx` (16-18, 642-671, 749-765, 939, 953-974, 1008-1039, 1171-1175, 1383-1407)
- `components/draft/LiveCompanionDraft.tsx` (246, 379-385)
- `components/draft/OrbitPanels.tsx` (1-73: wrapper gone, `OrbitPanelsProps` kept, comment names the chapter frame)
- `components/booking/BookingFlow.tsx` (10-25, 150-190)
- `lib/camera-deck.ts` (1-80), `lib/camera-deck.test.ts` (16-21, 60-66), `lib/ming-decks.test.ts` (104-144)
- `lib/call-scene.ts` (29-45, 106-110), `app/api/meetings/genui/route.ts` (69-104)
- `lib/room-session.ts` (164-170), `lib/recap.ts` (195-199), `lib/recap.test.ts` (196-226)
- `scripts/render-emails.tsx` (139-163), `content/blog/bots-vs-agents.md` (frontmatter)
- `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs` (940-965, 969-1104, 1285-1299), `checks.mjs` (22-26, 448-458), `stubs/daily-js.ts` (20-22, 248-270, 346-354), `README.md` (42-46, 186-194, 277-290); read only, not run
- Evidence: `/tmp/phase33-w2b/harness-results/cue-frame-open-1440x900.png`, `cue-frame-open-390x844.png`, `cue-frame-stop-1440x900.png`, `cue-page-clamp-1440x900.png`, `cue-camera-error-1440x900.png`, `alert-1440x900.png`; `cue.json`, `results.json`, `cues.log`, `keyboard.log`, `resize.log`, `lint.log`, `harness-prep.log`
