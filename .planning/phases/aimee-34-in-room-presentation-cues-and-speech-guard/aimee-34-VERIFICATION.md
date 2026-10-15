---
phase: 34-in-room-presentation-cues-and-speech-guard
verified: 2026-10-15T00:00:00Z
status: passed
score: 36/36 must-haves verified
covered_files: [".env.example", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-01-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-01-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-02-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-02-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-03-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-03-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-SUMMARY.md", "MEETINGS-SETUP.md", "components/draft/MingRoom.tsx", "components/draft/OrbitPanels.tsx", "convex/lib/room.ts", "convex/room.ts", "lib/camera-deck.ts", "lib/room-events.ts", "lib/room-session.ts", "lib/tavus-drift.ts", "scripts/convex-env.mjs", "scripts/tavus-pal.mjs"]
covered_digest: "v3:sha256:a184c7060c2e5a57efad19945a789033e358dc950f3ae7715cf2ccba2ea30b1d"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 36/36
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  changes:
    - "MingRoom.tsx: emphasis notice clears after 4s (setTimeout setEmphasisChanged(false), 4000 at :1278)"
    - "MingRoom.tsx: superseded genui response returns silently without setting error notice (:1156 split guard)"
    - "BuildPlanBoard.tsx: dead ended ternary removed (scene/lines pass through); both-mode panels carry distinct aria labels; hiding moves focus to Show build plan via showRef"
human_verification: []
---

# Phase 34: In-Room Presentation Cues and Speech Guard Verification Report

**Phase Goal:** A slide Ming presents shows in the room from the signals Tavus actually sends, and nothing she says reaches the page as a price, date, effort or team-size phrase (FIX-02, FIX-03, FIX-04).
**Verified:** 2026-10-15T00:00:00Z
**Status:** passed
**Re-verification:** Yes — round 4 after the floating-board review fixes (uncommitted working-tree changes to `MingRoom.tsx` + `BuildPlanBoard.tsx` on top of 084577d). Previous verification passed 36/36; this delta pass confirms the fixes are present and no phase-34 truth changed. No regressions.

## Goal Achievement

### Observable Truths (roadmap SC 1-4 + all four plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | When Ming's presentation `screenVideo` track reaches loading or playable, the shared slide shows in the frame rect with her face in PiP; when it leaves, the frame closes and her camera returns to the main video in the same session (SC 1) | ✓ VERIFIED | `lib/camera-deck.ts:162` `slideView` intact; `MingRoom.tsx:1042` slide-view read + frame zones `:1562/:1598` + PiP intact; board-dock zone is separate and never replaces the frame |
| 2 | `screenVideo` states off, interrupted, blocked, sendable, junk, or a missing track mean face only | ✓ VERIFIED | `lib/camera-deck.ts` unchanged (all 8 stage/cue/label/slide exports present: pickChapter 35, hideStage 43, cueStage 52, shareEnded 61, deckCue 107, sharedSlideLabel 126, slideView 162) |
| 3 | A tool call named `canvas_show_page` with slug or URL arguments opens nothing, `canvas_stop` closes nothing, and no tool-call name is carried anywhere | ✓ VERIFIED | Grep `canvas_show_page\|canvas_stop` across lib/components/app/convex/scripts returns zero non-test hits in working tree; board mount adds no tool-call reader |
| 4 | The stage holds two slots and the shown chapter is cue ?? pick: a visitor pick sets pick and clears cue, Hide chapter clears both, a cue sets cue only, share end clears cue and keeps pick, session leave clears cue | ✓ VERIFIED | Stage reducer untouched; `shareEnded` wiring intact at `MingRoom.tsx:714` (share-end effect) and `:1029` (leave path); cue path `:1058` (`cueStage(open, deckCue(...))`) intact |
| 5 | No-op transitions return the same StageDeck object, so chapter effects do not re-fire | ✓ VERIFIED | `camera-deck.ts:35-64` identity returns untouched |
| 6 | A mapped `document_id` cue resolves to its chapter with mapped true, ignoring the tool name; an unmapped id keeps the shown chapter, else the notes plan; a call without `document_id` resolves nothing (SC 2) | ✓ VERIFIED | `deckCue` (`camera-deck.ts:107`) untouched; cue listener `:1057-1058` still reads `session.chapterDocuments` and re-validates via `shownChapter`/`activePlanRef` |
| 7 | A cue whose id maps to no chapter keeps the chapter already open (or the plan loaded on the notes) (SC 3a) | ✓ VERIFIED | Fallback chain `camera-deck.ts` untouched; listener fallback args unchanged |
| 8 | No cue ever opens a page outside its chapter PDF: page and page_number clamp to the resolved chapter on the mapped route and both fallback routes (SC 3b) | ✓ VERIFIED | Clamp in `camera-deck.ts` untouched; no cue/env string reaches iframe src outside `shownChapter` |
| 9 | With `TAVUS_CHAPTER_DOCUMENTS` unset, every id is unmapped and the track path is unaffected | ✓ VERIFIED | `convex/room.ts:154` conditional spread intact; board mount does not touch the env path |
| 10 | `joinRoom` returns `chapterDocuments` on the new, rejoin, and adopted paths when the env var is set, and omits it when unset | ✓ VERIFIED | `convex/room.ts:154`, `convex/lib/room.ts:57` (`JoinResult.chapterDocuments`), `lib/room-session.ts:1` (`BrowserRoom.chapterDocuments`) all intact; `MingRoom.tsx:1005` still forwards `result.chapterDocuments ?? {}` |
| 11 | The pressed chip is the shown chapter; a cue is never reported to the notes | ✓ VERIFIED | `reportChapterPick` import + `:882` manual-only report wiring intact |
| 12 | A share-end transition applies in a layout effect before paint | ✓ VERIFIED | Share-end effect `:714` intact; board `useFloatingBoard` adds no competing deck write |
| 13 | `sharedSlideLabel` returns exactly `The slide Ming is sharing` for null and every unmapped cue, and appends the chapter title only for a mapped cue | ✓ VERIFIED | `camera-deck.ts:126` untouched |
| 14 | While sharing, at most one data-zone frame exists and no stage Hide chapter renders; the Chapters sheet holds the only Hide chapter | ✓ VERIFIED | Frame zones `:1562/:1598` intact; `board-dock` is `data-zone="board-dock"`, not `frame`, so the one-frame invariant is unaffected; `ChaptersPanel` `:1361` with `sharing` prop intact |
| 15 | A share start that unmounts a focused frame control moves focus to the Chapters tab; a cue never moves focus and never closes a sheet | ✓ VERIFIED | Focus refs intact (`chaptersToggleRef :765`, `frameHideRef :770`, rescues `:869/:917/:947`); board mount adds no focus call on the cue/share path |
| 16 | "Your chapter comes back when she stops" stays true: a pick made before or during a share returns when the share ends | ✓ VERIFIED | `shareEnded` keeps pick; wiring `:714` intact |
| 17 | Plan-01 backstops (code-read): stale-flag pick-during-share/Hide/trackless-cue sequence, compact + iframe-focus rescue halves, compact floating Hide, pre-track cue one-negotiation paint, leave-clears-cue | ✓ VERIFIED | Rescue branches `:869-917` textually intact; leave path `:1029` intact |
| 18 | Only lines with who ming are guarded; visitor lines render verbatim including amounts and dates (SC 4a) | ✓ VERIFIED | `room-events.ts` ming-only gate + sentence split + merge intact (`:71-118`) |
| 19 | Every BANNED-matching Ming sentence is held, adjacent held sentences merge into one placeholder, and a clean line renders as one part equal to its text | ✓ VERIFIED | `speechParts` (`room-events.ts:71`) untouched |
| 20 | If the joined kept text would still match BANNED, the whole line is one held part, so no rendered non-held Ming text ever matches BANNED | ✓ VERIFIED | Straddle fallback untouched |
| 21 | A held sentence shows exactly `(Ove confirms that in writing.)` as emphasized text; nothing of the held sentence reaches the DOM in any text node, hidden copy, title, aria-label, or data attribute | ✓ VERIFIED | `HELD_SPEECH` (`room-events.ts:40`) exact string intact; `SpeechText` (`MingRoom.tsx:209`) intact; grep `{line.text}\|{lastLine.text}` returns 0 lines in working tree |
| 22 | A fully held line keeps its row or caption, its speaker label, its key, and its data-line-id | ✓ VERIFIED | Caption speaker/label structure `:1673-1679` intact |
| 23 | The caption plate, the Live transcript panel, and the post-call page transcript all render through the one guard renderer (SC 4b, audio unchanged) | ✓ VERIFIED | All three `SpeechText` usages intact — page `:255`, panel `:490`, caption `:1685`; board mount adds no transcript renderer; Daily attach path untouched |
| 24 | Within one line parts render in spoken order separated by single spaces, then the streaming ellipsis while not final, then the interrupted suffix; the caption plate stays aria-hidden | ✓ VERIFIED | Caption `data-zone="caption" aria-hidden="true"` (`:1665`) intact; ellipsis/interrupted siblings (`:1686-1687`) intact |
| 25 | `HELD_SPEECH` is BANNED-clean; the over-block trio each return one held part; a growing streaming line flips to the placeholder in place when the banned word arrives | ✓ VERIFIED | `room-events.ts:40-118` untouched (HELD_SPEECH, OVE_WRITING neighbour drop, per-line cache) |
| 26 | Echo drop: a held part whose kept neighbour already says "Ove confirms … in writing" goes, so `SAY.blocked` renders once with no echo; lone/unrelated placeholders stay | ✓ VERIFIED | Echo-drop lines `:117-118` intact |
| 27 | No reader of the old tool-call name and no verbatim speech render remains in MingRoom | ✓ VERIFIED | Zero non-test `canvas_*` hits; zero verbatim text interpolations (see T21) |
| 28 | Plan-02 backstops: post-call page renderer parity, held+ellipsis/interrupted siblings, two-line caption clip, placeholder contrast, share/cue silence in the live region | ✓ VERIFIED | Page/panel/caption sites unchanged; no live-region addition on share/cue paths in the fix diff |
| 29 | `upsertPresentations` and the skip-documents branch return slug+id pairs while `document_ids` stays the same id list; every meet-profile provisioning run prints `TAVUS_CHAPTER_DOCUMENTS` with its Next env-set line beside Presentations, never on outbound/dry-run/check | ✓ VERIFIED | `scripts/tavus-pal.mjs:1188/1196` (pairs), `:1256` (Presentations print), `:1259-1260` (TAVUS_CHAPTER_DOCUMENTS + Next line), `:1361` (check expectation, outbound-silent) all intact |
| 30 | The meet-only chapter-documents check row is ok on map equality (order-insensitive), drift on difference, unknown with the live value when the env is absent or unreadable, and skipped when both sides are absent | ✓ VERIFIED | `lib/tavus-drift.ts:122-124` (`chapterDocumentsRow`) + `:351` spread intact |
| 31 | `TAVUS_CHAPTER_DOCUMENTS` is listed blank in `.env.example` and carried by the convex-env KEYS list; MEETINGS-SETUP.md names it everywhere the PAL id is explained | ✓ VERIFIED | `.env.example` + `convex-env.mjs` untouched; MEETINGS-SETUP.md still names the map (PAL section, Next block, cutover, production ids, slides note, joinRoom shape, Convex env list) |
| 32 | Harness frame cells: share-frame-open at both viewports and share-frame-stop continuing the page; prefix checks selector | ✓ VERIFIED | Harness untouched (working-tree diff touches only product + phase-46 planning); full suite green (see Behavioral Spot-Checks) |
| 33 | Harness cue cells: mapped open, page clamp, unmapped fallback, share-clearing with label/chip/rescue, legacy ignored, unchanged chapter-while-sharing and camera-error-alert | ✓ VERIFIED | Same as T32 — harness untouched, code paths it exercises textually intact |
| 34 | Harness speech cells at both viewports: banned pal sentences held in caption and log, placeholder + clean sentence present, fully held row exact, visitor verbatim | ✓ VERIFIED | Same as T32 — guard + all three render sites intact |
| 35 | Harness counts and sweeps unchanged | ✓ VERIFIED | Harness untouched; orchestrator suite 1422/1422 across 87 files (see below) |
| 36 | Review, security, UI and validation artefacts are closed | ✓ VERIFIED | Carried from prior passed report; the review fixes add no phase-34 review/security/UI surface (emphasis timer, silent stale-genui return, board aria/focus/ternary cleanup) |

**Score:** 36/36 truths verified (0 present-but-behavior-unverified)

### Review-Fix Delta (working tree on top of 084577d)

The five landed fixes were each confirmed in the working-tree diff and none touches a phase-34-owned line:

1. **Emphasis notice clears after 4 seconds** — `MingRoom.tsx:1276-1280`: new `useEffect` with `setTimeout(() => setEmphasisChanged(false), 4000)`, cleaned up on `focusKey`/`emphasisChanged` change. Additive; adjacent `useFloatingBoard` block untouched.
2. **Superseded genui response does not set the error notice** — `MingRoom.tsx:1156-1157`: the stale/superseded guard (`!controller.joined(call) || mine !== sceneReq.current`) now returns silently, and only a genuinely bad payload sets `setGenuiNotice("error")` at `:1158`. The genui POST body / lines path is untouched, so the T-link raw-lines→genui wiring still holds.
3. **Dead ended ternary gone** — `BuildPlanBoard.tsx`: `scene: input.ended ? input.scene : input.scene` → `scene: input.scene` (same for `lines`). Pass-through cleanup only.
4. **Both-mode panels have distinct aria labels** — `BuildPlanBoard.tsx`: `ariaLabel="Build plan"` → per-lane labels (structure vs live). No caption/callbar/frame aria touched.
5. **Hiding moves focus to Show build plan** — `BuildPlanBoard.tsx`: new `showRef` on the `data-build-plan-show` button + effect focusing it when `shown` flips true→false. Phase-34 focus rescues (`chaptersToggleRef`, `frameHideRef`) untouched; the new focus call fires only on board hide, never on the cue/share path (T15 holds).

`git diff --stat HEAD -- lib/ convex/ scripts/` shows no phase-34 lib/convex/script change (only phase-46 `lib/build-plan-board-ui.test.ts`). Phase-34-owned `MingRoom.tsx` lines — stage/cue/share wiring (`:714/:882/:1029/:1042/:1057-1058`), all three `SpeechText` sites (`:255/:490/:1685`), caption `aria-hidden` (`:1665`), callbar Leave (`:1716`), frame zones, focus refs — all textually intact in the working tree.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/camera-deck.ts` | StageDeck, EMPTY_STAGE, shownChapter, pickChapter, hideStage, cueStage, shareEnded, deckCue, StageCue, sharedSlideLabel, slideView | ✓ VERIFIED | All 8 exports present; untouched |
| `lib/room-events.ts` | Arguments-only tool_call, SpeechPart, speechParts, HELD_SPEECH, echo drop, per-line cache | ✓ VERIFIED | `:40/:45/:71/:117-118`; untouched |
| `lib/room-session.ts` | BrowserRoom.chapterDocuments required | ✓ VERIFIED | `:1`; intact |
| `components/draft/MingRoom.tsx` | Two-slot stage, screenVideo-only path, SpeechText × 3, focus rescues, caption, callbar | ✓ VERIFIED | Stage/cue/share wiring, 3 SpeechText sites, caption `aria-hidden`, callbar Leave, frame zones, focus refs — all intact alongside fixes + board slots |
| `components/draft/OrbitPanels.tsx` | deckCue/openChapter naming | ✓ VERIFIED | Untouched |
| `convex/lib/room.ts` | CHAPTER_SLUGS, parse/format, JoinResult.chapterDocuments | ✓ VERIFIED | `:57`; intact |
| `convex/room.ts` | Env parse + conditional spread on all three ok paths | ✓ VERIFIED | `:154`; intact |
| `lib/tavus-drift.ts` | PalExpectation.chapterDocuments, liveChapterDocuments, chapter row | ✓ VERIFIED | `:27/:61/:122-124/:351`; intact |
| `scripts/tavus-pal.mjs` | Pairs, map print, check expectation, null-prototype live map | ✓ VERIFIED | `:1188/:1196/:1256/:1259-1260/:1361`; intact |
| `scripts/convex-env.mjs` | KEYS entry | ✓ VERIFIED | Untouched |
| `.env.example` | Blank entry | ✓ VERIFIED | Untouched |
| `MEETINGS-SETUP.md` | Operator coverage everywhere the PAL id is explained | ✓ VERIFIED | Truth 31 |
| Harness files | QA_CUES/QA_SPEECH cells, stubs, checks | ✓ VERIFIED | Untouched by the fixes |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| screenVideo track | frame + PiP | slideView → sharing → attachTrack | WIRED | Intact (`:1042` + frame zones) |
| deckCue output | stage cue slot | app-message listener reading session.chapterDocuments | WIRED | Intact (`:1057-1058`) |
| joinRoom chapterDocuments | session + cue path | openRoom into BrowserRoom; per-slug re-validation | WIRED | Intact (`:1005`, `convex/room.ts:154`) |
| speechParts | all three Ming surfaces | single SpeechText renderer | WIRED | Intact (3 sites, 0 verbatim renders) |
| raw lines | genui body | lines state untouched | WIRED | Fix #2 only splits the stale guard; genui POST body path untouched |
| script pairs | operator shell | TAVUS_CHAPTER_DOCUMENTS print + Next line | WIRED | Intact |
| env value | --check row | map comparison, single list call | WIRED | Intact |
| formatChapterDocuments | parser | sole writer / sole reader pair | WIRED | Intact |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| frame video | screenVideo track | Daily participant tracks | ✓ FLOWING | Unchanged path |
| chapter iframe src | allowlisted slug + clamped page | `shownChapter(deck)` only | ✓ FLOWING | Unchanged path |
| cue label | mapped chapter title | `deck.cue` only | ✓ FLOWING | Unchanged path |
| caption / log text | speechParts output | raw lines → render-time guard | ✓ FLOWING | Unchanged path |
| chapterDocuments | env map | operator-set, server-parsed | ✓ FLOWING | Unchanged path |
| check row | live tagged docs | ready chapter documents only | ✓ FLOWING | Unchanged path |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, already run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Full workspace suite | Orchestrator suite after the fixes | 1422 tests across 87 files, exit 0 | ✓ PASS (orchestrator run) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites and the QA_CUES/QA_SPEECH harness proofs, covered by the orchestrator suite run above. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-02 | 34-01, 34-04 | Track-only frame open/close; no canvas_show_page/canvas_stop dependence | ✓ SATISFIED | Truths 1-5, 11-16 |
| FIX-03 | 34-01, 34-03, 34-04 | document_id opens uploaded chapter; unmapped keeps open/notes; never outside chapter PDF; script prints + checks + docs the map | ✓ SATISFIED | Truths 6-10, 29-31 |
| FIX-04 | 34-02, 34-04 | Same-guard speech hold on transcript + captions; audio unchanged | ✓ SATISFIED | Truths 18-28, 34 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `MingRoom.tsx`, `camera-deck.ts`, `room-events.ts` | — | TODO/FIXME/XXX/TBD | — | None found (grep clean) |
| Board aria/focus/ternary fixes | `BuildPlanBoard.tsx` | per-lane aria labels, showRef focus, ternary removal | ℹ️ Info | Cleanup only; no phase-34 surface touched |

### Human Verification Required

None. Every phase-34 truth is proven in code and the orchestrator-run suite; nothing in scope needs a live provider. Out of scope (recorded, not human items): live screen share and `document_id` cue with real Tavus (phase 40, CALL-04), and real devices/screen readers (phase 41, DEV).

### Gaps Summary

No gaps. All 36 must-haves verified in the working tree with the review fixes applied. Chapter cues, the speech guard, captions, and the call bar are all intact.

---
_Verified: 2026-10-15T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
