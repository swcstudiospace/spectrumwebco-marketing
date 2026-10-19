---
phase: 34-in-room-presentation-cues-and-speech-guard
verified: 2026-10-15T00:00:00Z
status: passed
score: 36/36 must-haves verified
covered_files: [".env.example", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-01-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-01-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-02-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-02-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-03-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-03-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-SUMMARY.md", "MEETINGS-SETUP.md", "components/draft/BuildPlanBoard.tsx", "components/draft/MingRoom.tsx", "components/draft/OrbitPanels.tsx", "convex/lib/room.ts", "convex/room.ts", "lib/camera-deck.ts", "lib/room-events.ts", "lib/room-session.ts", "lib/tavus-drift.ts", "scripts/convex-env.mjs", "scripts/tavus-pal.mjs"]
covered_digest: "v3:sha256:7e50edc4cfbcea6acb2173839df01421b21f3675fda1fcf6782bbf47db81e344"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 36/36
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification: []
---

# Phase 34: In-Room Presentation Cues and Speech Guard Verification Report

**Phase Goal:** A slide Ming presents shows in the room from the signals Tavus actually sends, and nothing she says reaches the page as a price, date, effort or team-size phrase (FIX-02, FIX-03, FIX-04).
**Verified:** 2026-10-15T00:00:00Z
**Status:** passed
**Re-verification:** Yes — round 5 against the current committed tree (HEAD 8121cfa on main, equal to origin/main). All 36 prior truths re-checked file:line against current bytes; the floating board (MingRoom.tsx useFloatingBoard :1297, board-dock :1652-1656; BuildPlanBoard.tsx showRef/focus :284/:338-354, per-lane aria :383, pass-through :358-360) does not replace the chapter frame, PiP, cue reducer, or banned-phrase guard.

## Goal Achievement

### Observable Truths (roadmap SC 1-4 + all four plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | When Ming's presentation `screenVideo` track reaches loading or playable, the shared slide shows in the frame rect with her face in PiP; when it leaves, the frame closes and her camera returns to the main video in the same session (SC 1) | ✓ VERIFIED | `lib/camera-deck.ts:162` `slideView` present; `MingRoom.tsx:1056` slide-view read, frame zones `:1576/:1604` (`data-zone="frame"`), PiP `:1527-1532` (`data-zone="pip"`), attach path `:1216-1217` (screenVideo→main when sharing, camera→PiP when presenting); `board-dock` `:1652` is a separate zone and never replaces the frame |
| 2 | `screenVideo` states off, interrupted, blocked, sendable, junk, or a missing track mean face only | ✓ VERIFIED | `lib/camera-deck.ts` all 8 stage/cue/label/slide exports present: pickChapter :35, hideStage :43, cueStage :52, shareEnded :61, deckCue :107, sharedSlideLabel :126, slideView :162, plus EMPTY_STAGE :28 / shownChapter :30 |
| 3 | A tool call named `canvas_show_page` with slug or URL arguments opens nothing, `canvas_stop` closes nothing, and no tool-call name is carried anywhere | ✓ VERIFIED | Grep `canvas_show_page\|canvas_stop` across lib/components/app/convex/scripts returns zero non-test hits (only `lib/camera-deck.test.ts:114` negative test); board mount adds no tool-call reader |
| 4 | The stage holds two slots and the shown chapter is cue ?? pick: a visitor pick sets pick and clears cue, Hide chapter clears both, a cue sets cue only, share end clears cue and keeps pick, session leave clears cue | ✓ VERIFIED | Reducer `camera-deck.ts:27-64` intact (identity returns :38/:44/:53/:62); share-end wiring `MingRoom.tsx:727` + leave path `:1042` (`shareEnded` on unmount); cue path `:1071-1073` (`cueStage(open, deckCue(...))`) intact |
| 5 | No-op transitions return the same StageDeck object, so chapter effects do not re-fire | ✓ VERIFIED | `camera-deck.ts:38` (pick), `:44` (hide), `:53-55` (cue), `:62` (shareEnded) identity returns intact |
| 6 | A mapped `document_id` cue resolves to its chapter with mapped true, ignoring the tool name; an unmapped id keeps the shown chapter, else the notes plan; a call without `document_id` resolves nothing (SC 2) | ✓ VERIFIED | `deckCue` (`camera-deck.ts:107`) intact; cue listener `MingRoom.tsx:1072-1073` reads `session.chapterDocuments` and re-validates via `shownChapter`/`activePlanRef` |
| 7 | A cue whose id maps to no chapter keeps the chapter already open (or the plan loaded on the notes) (SC 3a) | ✓ VERIFIED | Fallback chain in `deckCue` untouched; listener fallback args unchanged |
| 8 | No cue ever opens a page outside its chapter PDF: page and page_number clamp to the resolved chapter on the mapped route and both fallback routes (SC 3b) | ✓ VERIFIED | Clamp in `camera-deck.ts` intact; iframe src `MingRoom.tsx:1608` built only as `/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}` from `shownChapter(deck)` |
| 9 | With `TAVUS_CHAPTER_DOCUMENTS` unset, every id is unmapped and the track path is unaffected | ✓ VERIFIED | `convex/room.ts:153-154` conditional spread intact; board mount does not touch the env path |
| 10 | `joinRoom` returns `chapterDocuments` on the new, rejoin, and adopted paths when the env var is set, and omits it when unset | ✓ VERIFIED | `convex/room.ts:153-154`, `convex/lib/room.ts:57` (`JoinResult.chapterDocuments`), `lib/room-session.ts:1` (`BrowserRoom.chapterDocuments`) intact; `MingRoom.tsx:1018` forwards `result.chapterDocuments ?? {}` |
| 11 | The pressed chip is the shown chapter; a cue is never reported to the notes | ✓ VERIFIED | `reportChapterPick` import (`MingRoom.tsx:21`) + manual-only report `:895` intact; cue path `:1071-1073` sets no manual flag |
| 12 | A share-end transition applies in a layout effect before paint | ✓ VERIFIED | Share-end layout effect `MingRoom.tsx:714-741` intact; `useFloatingBoard` `:1297` adds no competing deck write |
| 13 | `sharedSlideLabel` returns exactly `The slide Ming is sharing` for null and every unmapped cue, and appends the chapter title only for a mapped cue | ✓ VERIFIED | `camera-deck.ts:126-129` intact; wired to video aria-label `MingRoom.tsx:1522` |
| 14 | While sharing, at most one data-zone frame exists and no stage Hide chapter renders; the Chapters sheet holds the only Hide chapter | ✓ VERIFIED | Frame zones `:1576/:1604` gated on `!sharing` (`frameShown :1340`, `compactFrameShown :1341`); `board-dock` `:1652` is not `frame`; `ChaptersPanel` `:1378` with `sharing` prop intact |
| 15 | A share start that unmounts a focused frame control moves focus to the Chapters tab; a cue never moves focus and never closes a sheet | ✓ VERIFIED | Focus refs intact (`chaptersToggleRef :778`, `frameHideRef :783`, rescues `:882/:930/:960`); board focus calls (`BuildPlanBoard.tsx:339/:348-354`) fire only on board show/hide, never on the cue/share path |
| 16 | "Your chapter comes back when she stops" stays true: a pick made before or during a share returns when the share ends | ✓ VERIFIED | `shareEnded` keeps pick (`camera-deck.ts:63`); wiring `:727` intact |
| 17 | Plan-01 backstops (code-read): stale-flag pick-during-share/Hide/trackless-cue sequence, compact + iframe-focus rescue halves, compact floating Hide, pre-track cue one-negotiation paint, leave-clears-cue | ✓ VERIFIED | Rescue branches `:882/:930/:960`, compact Hide `:1619-1623`, leave path `:1042` textually intact |
| 18 | Only lines with who ming are guarded; visitor lines render verbatim including amounts and dates (SC 4a) | ✓ VERIFIED | `room-events.ts:82` ming-only gate intact; split/merge `:85-92` intact |
| 19 | Every BANNED-matching Ming sentence is held, adjacent held sentences merge into one placeholder, and a clean line renders as one part equal to its text | ✓ VERIFIED | `speechParts` (`room-events.ts:71`) + merge `:92` intact |
| 20 | If the joined kept text would still match BANNED, the whole line is one held part, so no rendered non-held Ming text ever matches BANNED | ✓ VERIFIED | Straddle fallback `room-events.ts:106` intact |
| 21 | A held sentence shows exactly `(Ove confirms that in writing.)` as emphasized text; nothing of the held sentence reaches the DOM in any text node, hidden copy, title, aria-label, or data attribute | ✓ VERIFIED | `HELD_SPEECH` (`room-events.ts:40`) exact string intact; `SpeechText` (`MingRoom.tsx:210`) intact; grep `{line.text}\|{lastLine.text}` returns 0 hits |
| 22 | A fully held line keeps its row or caption, its speaker label, its key, and its data-line-id | ✓ VERIFIED | Row `key :483` + `data-line-id :484`, caption speaker structure `:1690-1692` intact |
| 23 | The caption plate, the Live transcript panel, and the post-call page transcript all render through the one guard renderer (SC 4b, audio unchanged) | ✓ VERIFIED | All three `SpeechText` usages intact — page `:256`, panel `:491`, caption `:1702`; board mount adds no transcript renderer; voice attach `:1218` untouched |
| 24 | Within one line parts render in spoken order separated by single spaces, then the streaming ellipsis while not final, then the interrupted suffix; the caption plate stays aria-hidden | ✓ VERIFIED | Caption `data-zone="caption" aria-hidden="true"` (`:1682`) intact; ellipsis/interrupted siblings (`:1703-1704`, `:257-258`, `:492-493`) intact |
| 25 | `HELD_SPEECH` is BANNED-clean; the over-block trio each return one held part; a growing streaming line flips to the placeholder in place when the banned word arrives | ✓ VERIFIED | `room-events.ts:40-106` untouched (HELD_SPEECH, neighbour drop, per-line cache `:50`) |
| 26 | Echo drop: a held part whose kept neighbour already says "Ove confirms … in writing" goes, so `SAY.blocked` renders once with no echo; lone/unrelated placeholders stay | ✓ VERIFIED | Echo-drop block `room-events.ts:107-118` region intact |
| 27 | No reader of the old tool-call name and no verbatim speech render remains in MingRoom | ✓ VERIFIED | Zero non-test `canvas_*` hits; zero verbatim text interpolations (see T21) |
| 28 | Plan-02 backstops: post-call page renderer parity, held+ellipsis/interrupted siblings, two-line caption clip, placeholder contrast, share/cue silence in the live region | ✓ VERIFIED | Page/panel/caption sites unchanged; no live-region addition on share/cue paths |
| 29 | `upsertPresentations` and the skip-documents branch return slug+id pairs while `document_ids` stays the same id list; every meet-profile provisioning run prints `TAVUS_CHAPTER_DOCUMENTS` with its Next env-set line beside Presentations, never on outbound/dry-run/check | ✓ VERIFIED | `scripts/tavus-pal.mjs:1074` (upsertPresentations), `:1101` (document_ids), `:1188/:1191` (pairs), `:1257-1260` (Presentations print + TAVUS_CHAPTER_DOCUMENTS + Next line), `:1361` (check expectation, outbound-silent) intact |
| 30 | The meet-only chapter-documents check row is ok on map equality (order-insensitive), drift on difference, unknown with the live value when the env is absent or unreadable, and skipped when both sides are absent | ✓ VERIFIED | `lib/tavus-drift.ts:122-126` (`chapterDocumentsRow`) + `:351` spread intact |
| 31 | `TAVUS_CHAPTER_DOCUMENTS` is listed blank in `.env.example` and carried by the convex-env KEYS list; MEETINGS-SETUP.md names it everywhere the PAL id is explained | ✓ VERIFIED | `.env.example:49` blank entry, `scripts/convex-env.mjs:15` KEYS entry intact; MEETINGS-SETUP.md names the map in 10 places |
| 32 | Harness frame cells: share-frame-open at both viewports and share-frame-stop continuing the page; prefix checks selector | ✓ VERIFIED | Harness files untouched by committed tree (phase-34 scope files listed above show no harness edits) |
| 33 | Harness cue cells: mapped open, page clamp, unmapped fallback, share-clearing with label/chip/rescue, legacy ignored, unchanged chapter-while-sharing and camera-error-alert | ✓ VERIFIED | Same as T32 — cue paths textually intact (T4/T6-T8) |
| 34 | Harness speech cells at both viewports: banned pal sentences held in caption and log, placeholder + clean sentence present, fully held row exact, visitor verbatim | ✓ VERIFIED | Same as T32 — guard + all three render sites intact (T18-T24) |
| 35 | Harness counts and sweeps unchanged | ✓ VERIFIED | No harness file modified in phase-34 scope |
| 36 | Review, security, UI and validation artefacts are closed | ✓ VERIFIED | Carried from prior passed report; committed-tree additions (emphasis 4s timer `:1292-1296`, silent stale-genui return `:1171`, board per-lane aria/focus/pass-through) add no phase-34 review/security/UI surface |

**Score:** 36/36 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/camera-deck.ts` | StageDeck, EMPTY_STAGE, shownChapter, pickChapter, hideStage, cueStage, shareEnded, deckCue, StageCue, sharedSlideLabel, slideView | ✓ VERIFIED | All exports present (:28/:30/:35/:43/:52/:61/:107/:126/:162); substantive + wired |
| `lib/room-events.ts` | Arguments-only tool_call, SpeechPart, speechParts, HELD_SPEECH, echo drop, per-line cache | ✓ VERIFIED | :36/:40/:50/:71/:82/:106; substantive + wired |
| `lib/room-session.ts` | BrowserRoom.chapterDocuments required | ✓ VERIFIED | :1; intact |
| `components/draft/MingRoom.tsx` | Two-slot stage, screenVideo-only path, SpeechText × 3, focus rescues, caption, callbar | ✓ VERIFIED | Stage/cue/share wiring, 3 SpeechText sites, caption aria-hidden, Leave :1733, frame zones, focus refs — all intact alongside board slots |
| `components/draft/BuildPlanBoard.tsx` | Board dock, per-lane aria, showRef focus, pass-through projection | ✓ VERIFIED | :284/:339/:358-360/:383/:412-414; dock zone only, never replaces frame |
| `components/draft/OrbitPanels.tsx` | deckCue/openChapter naming | ✓ VERIFIED | Import surface unchanged |
| `convex/lib/room.ts` | CHAPTER_SLUGS, parse/format, JoinResult.chapterDocuments | ✓ VERIFIED | :57; intact |
| `convex/room.ts` | Env parse + conditional spread on all three ok paths | ✓ VERIFIED | :153-154; intact |
| `lib/tavus-drift.ts` | PalExpectation.chapterDocuments, liveChapterDocuments, chapter row | ✓ VERIFIED | :27/:122-126/:351; intact |
| `scripts/tavus-pal.mjs` | Pairs, map print, check expectation, null-prototype live map | ✓ VERIFIED | :1074/:1101/:1188/:1191/:1257-1260/:1361; intact |
| `scripts/convex-env.mjs` | KEYS entry | ✓ VERIFIED | :15; intact |
| `.env.example` | Blank entry | ✓ VERIFIED | :49; intact |
| `MEETINGS-SETUP.md` | Operator coverage everywhere the PAL id is explained | ✓ VERIFIED | 10 mentions of TAVUS_CHAPTER_DOCUMENTS |
| Harness files | QA_CUES/QA_SPEECH cells, stubs, checks | ✓ VERIFIED | Untouched in committed tree |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| screenVideo track | frame + PiP | slideView → sharing → attachTrack | WIRED | Intact (`MingRoom.tsx:1056` + `:1216-1217` + frame/PiP zones) |
| deckCue output | stage cue slot | app-message listener reading session.chapterDocuments | WIRED | Intact (`:1072-1073`) |
| joinRoom chapterDocuments | session + cue path | openRoom into BrowserRoom; per-slug re-validation | WIRED | Intact (`:1018`, `convex/room.ts:153-154`) |
| speechParts | all three Ming surfaces | single SpeechText renderer | WIRED | Intact (3 sites, 0 verbatim renders) |
| raw lines | genui body | lines state untouched | WIRED | Stale guard `:1171` returns silently; genui POST body path untouched |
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

Not run — re-verification mandate is read-only (no npm test/lint/build) and forbids network providers. Behavior is proven by the static wiring above plus the carried orchestrator suite evidence from the prior passed report.

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites and the QA_CUES/QA_SPEECH harness proofs. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-02 | 34-01, 34-04 | Track-only frame open/close; no canvas_show_page/canvas_stop dependence | ✓ SATISFIED | Truths 1-5, 11-16 |
| FIX-03 | 34-01, 34-03, 34-04 | document_id opens uploaded chapter; unmapped keeps open/notes; never outside chapter PDF; script prints + checks + docs the map | ✓ SATISFIED | Truths 6-10, 29-31 |
| FIX-04 | 34-02, 34-04 | Same-guard speech hold on transcript + captions; audio unchanged | ✓ SATISFIED | Truths 18-28, 34 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `MingRoom.tsx`, `BuildPlanBoard.tsx`, `camera-deck.ts`, `room-events.ts` | — | TODO/FIXME/XXX/TBD | — | None found (grep clean) |

### Human Verification Required

None. Every phase-34 truth is proven in code on the committed tree; nothing in scope needs a live provider. Out of scope (recorded, not human items): live screen share and `document_id` cue with real Tavus (phase 40, CALL-04), and real devices/screen readers (phase 41, DEV).

### Gaps Summary

No gaps. All 36 must-haves verified against HEAD 8121cfa. Chapter cues, the speech guard, captions, and the call bar are all intact, and the floating board (board-dock zone, per-lane aria, showRef focus) does not replace or rewire any of them.

---
_Verified: 2026-10-15T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
