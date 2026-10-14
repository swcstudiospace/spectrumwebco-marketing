---
phase: 34-in-room-presentation-cues-and-speech-guard
verified: 2026-10-13T00:00:00Z
status: passed
score: 36/36 must-haves verified
covered_files: [".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-01-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-02-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-03-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-PLAN.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-01-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-02-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-03-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-SUMMARY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-CONTEXT.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-REVIEW.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-SECURITY.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-UI-REVIEW.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-VALIDATION.md", ".planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-UI-SPEC.md", "lib/camera-deck.ts", "lib/room-events.ts", "lib/room-session.ts", "components/draft/MingRoom.tsx", "convex/lib/room.ts", "convex/room.ts", "lib/tavus-drift.ts", "scripts/tavus-pal.mjs", "scripts/convex-env.mjs", ".env.example", "MEETINGS-SETUP.md"]
covered_digest: "v3:sha256:5cc22887d94650aa81c0e603ef07db185dd0fd684c55bd0758c599aacaed0e57"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 36/36
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  changes:
    - "b47179b: redundant same-chapter pick moves focus to Hide chapter (deckRef in MingRoom showChapter)"
    - "ac34914: harness README fence restored, speech cells fail on page errors, keyboard chapter-while-sharing proves the re-pick focus"
    - "2f3d090: harness late-provider mode, __JOIN_ARGS__ recorder, conditional provider mount, key assertion in cue-page-clamp (phase 37.1)"
    - "dfdf42b: emailKey forwarding through MingRoom to joinRoom (phase 37.1)"
    - "88a3573: cue-page-clamp failures count toward the QA_CUES exit code (if (!pass) errors++ restored, Greptile round 3)"
    - "MEETINGS-SETUP.md: one SMS YES-window sentence (phase 36 territory, unrelated to phase 34)"
    - "Greptile round 4: all 151 files reviewed with 0 comments (no changes)"
human_verification: []
---

# Phase 34: In-Room Presentation Cues and Speech Guard Verification Report

**Phase Goal:** A slide Ming presents shows in the room from the signals Tavus actually sends, and nothing she says reaches the page as a price, date, effort or team-size phrase (FIX-02, FIX-03, FIX-04).
**Verified:** 2026-10-13T00:00:00Z
**Status:** passed
**Re-verification:** Yes — round 2 after Greptile round 3 (88a3573), an unrelated MEETINGS-SETUP.md SMS sentence, and a clean Greptile round 4 (0 comments on 151 files). Previous verification passed 36/36; this delta pass confirms no phase-34 truth changed (88a3573 only makes cue-page-clamp failures fail the run; the SMS sentence is outside FIX-02/03/04). No regressions.

## Goal Achievement

### Observable Truths (roadmap SC 1-4 + all four plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | When Ming's presentation `screenVideo` track reaches loading or playable, the shared slide shows in the frame rect with her face in PiP; when it leaves, the frame closes and her camera returns to the main video in the same session (SC 1) | ✓ VERIFIED | `lib/camera-deck.ts:162-178` `slideView` (loading/playable → sharing, everything else off); `MingRoom.tsx:1156-1157` (main attaches `screenVideo` while sharing, PiP her `video`); harness `/tmp/v22-h2/cue.json` `share-frame-open @ 1440x900 + 390x844` and `share-frame-stop` all pass (frameCount 1, bare label, pipLive, then frameGone/face-live/same-session) |
| 2 | `screenVideo` states off, interrupted, blocked, sendable, junk, or a missing track mean face only | ✓ VERIFIED | `lib/camera-deck.ts:174-177` (`raw === playable/loading ? raw : off`); `slideView` unit suite; `MingRoom.tsx:140` comment ("Anything else reads as face-only") |
| 3 | A tool call named `canvas_show_page` with slug or URL arguments opens nothing, `canvas_stop` closes nothing, and no tool-call name is carried anywhere | ✓ VERIFIED | Grep `canvas_show_page\|canvas_stop` across lib/components/app/convex/scripts hits only `lib/camera-deck.test.ts:114` (the negative test); grep `applyDeckCue\|slugFromArgs\|DeckDecision` returns nothing; `room-events.ts` tool_call variant is arguments-only; harness `cue-legacy-ignored` passes (noneOpened, kept) |
| 4 | The stage holds two slots and the shown chapter is cue ?? pick: a visitor pick sets pick and clears cue, Hide chapter clears both, a cue sets cue only, share end clears cue and keeps pick, session leave clears cue | ✓ VERIFIED | `lib/camera-deck.ts:27-64` (`shownChapter`, `pickChapter`, `hideStage`, `cueStage`, `shareEnded`); `MingRoom.tsx:839/862/975-997` (pick/hide/leave wiring); unit precedence suite green |
| 5 | No-op transitions return the same StageDeck object, so chapter effects do not re-fire | ✓ VERIFIED | `camera-deck.ts:35-63` identity returns (unknown slug, already-empty hide, undefined cue, identical cue, null-cue share end, same pick); pinned by unit identity tests |
| 6 | A mapped `document_id` cue resolves to its chapter with mapped true, ignoring the tool name; an unmapped id keeps the shown chapter, else the notes plan; a call without `document_id` resolves nothing (SC 2) | ✓ VERIFIED | `camera-deck.ts:107-123` `deckCue` (trimmed top-level string only, own-property lookup, `chapterSlug` re-validation, shown → activePlanId fallback); harness `cue-doc-open` passes (`member-dashboard.pdf#page=1`, focus/tab unchanged) |
| 7 | A cue whose id maps to no chapter keeps the chapter already open (or the plan loaded on the notes) (SC 3a) | ✓ VERIFIED | Fallback chain `camera-deck.ts:117-119`; harness `cue-unmapped` passes (unknown id → `video-intake.pdf#page=1` live-plan fallback) |
| 8 | No cue ever opens a page outside its chapter PDF: page and page_number clamp to the resolved chapter on the mapped route and both fallback routes (SC 3b) | ✓ VERIFIED | `camera-deck.ts:88-96` `pageNumber` clamp + exhaustive page sweep over every chapter × mapped/fallback × page/page_number in `camera-deck.test.ts`; harness `cue-page-clamp` passes (title `Chapter deck: Video intake`, src `#page=1` for page 7) |
| 9 | With `TAVUS_CHAPTER_DOCUMENTS` unset, every id is unmapped and the track path is unaffected | ✓ VERIFIED | `convex/room.ts:145-146` (empty map → key omitted); `deckCue` falls back on empty documents; unset proven by the six exact `toEqual` join assertions with the env deleted in setup |
| 10 | `joinRoom` returns `chapterDocuments` on the new, rejoin, and adopted paths when the env var is set, and omits it when unset | ✓ VERIFIED | `convex/room.ts:145-146` parse-once + conditional spread into all three ok returns; `JoinResult.chapterDocuments` (`convex/lib/room.ts:45`); `convex/meetings.test.ts` chapterDocuments test (all three paths) |
| 11 | The pressed chip is the shown chapter; a cue is never reported to the notes | ✓ VERIFIED | `MingRoom.tsx:344` (`selected = chapter?.slug === item.slug`, chapter = shown); report effect gated on `manualRef` set + `deck.cue === null`; `reportChapterPick` returns null for cue origin (`camera-deck.ts:131-136`) |
| 12 | A share-end transition applies in a layout effect before paint | ✓ VERIFIED | `MingRoom.tsx:688-697` share-end `shareEnded` in the sharing layout effect; harness `cue-share-stop` passes (no iframe, not presenting, face live after stop) |
| 13 | `sharedSlideLabel` returns exactly `The slide Ming is sharing` for null and every unmapped cue, and appends the chapter title only for a mapped cue | ✓ VERIFIED | `camera-deck.ts:126-129`; exact-string suites (bare × null + six unmapped; six Surface 2 mapped); harness bare label on open, `The slide Ming is sharing: Member dashboard` mid-share |
| 14 | While sharing, at most one data-zone frame exists and no stage Hide chapter renders; the Chapters sheet holds the only Hide chapter | ✓ VERIFIED | Frame cells assert exactly one `data-zone frame`, no chapter iframe; compact floating gate `MingRoom.tsx:1226/1492` (`compactFrameShown`); sweep `zonesOutsideStage` empty |
| 15 | A share start that unmounts a focused frame control moves focus to the Chapters tab; a cue never moves focus and never closes a sheet; the share-end tabs-to-columns rescue lands on the Chapters toggle (UI fix 2, af264b9) | ✓ VERIFIED | `MingRoom.tsx:699-708` share-start rescue, `:874-888` A7 consume (cue null only), `:910-917` tabs-to-columns rescue to `chaptersToggleRef`, `:1283` toggle plumbing through `RoomPanel`/`ChaptersPanel`; harness `cue-share-stop` records rescued focus on `BUTTON:Hide` with `activeControls room-panel-chapters-body`; `cue-doc-open` focus/tab unchanged; b47179b redundant-pick path (`deckRef` mirror, `MingRoom.tsx:725-727/853-861`) moves focus to the frame Hide chapter under the same fromPick rule, proven by the extended `chapter-while-sharing` keyboard cell (`repick.onHide`, sheet closed) |
| 16 | "Your chapter comes back when she stops" stays true: a pick made before or during a share returns when the share ends | ✓ VERIFIED | `shareEnded` keeps pick (`camera-deck.ts:61-64`); harness `keyboard.json` `chapter-while-sharing` passes (chip-stays-then-hide-chapter) |
| 17 | Plan-01 backstops (code-read, no component test env): stale-flag pick-during-share/Hide/trackless-cue sequence, compact + iframe-focus rescue halves, compact floating Hide, pre-track cue one-negotiation paint, leave-clears-cue | ✓ VERIFIED | Cue path never sets `frameFocusPending` nor calls `setOpenTab` (`MingRoom.tsx:1004` branch read); `hideChapter` clears `frameFocusPending`; A7 consume gated on `deck.cue === null`; b47179b showChapter no-op detection via `pickChapter(deckRef.current, slug) === deckRef.current` with the flag cleared only when not sharing; compact gate one expression (`:1226`); compact/iframe halves share the same branch; leave calls `shareEnded` beside unmount (`:997`) |
| 18 | Only lines with who ming are guarded; visitor lines render verbatim including amounts and dates (SC 4a) | ✓ VERIFIED | `room-events.ts:80-82` ming-only gate; harness speech cells: pal `two weeks`/`$40k` held, visitor `$50k` verbatim in caption and log |
| 19 | Every BANNED-matching Ming sentence is held, adjacent held sentences merge into one placeholder, and a clean line renders as one part equal to its text | ✓ VERIFIED | `room-events.ts:83-95` sentence split (lookahead-only, terminators kept) + merge; unit merge/separation suites incl. the UI-SPEC four-sentence example |
| 20 | If the joined kept text would still match BANNED, the whole line is one held part, so no rendered non-held Ming text ever matches BANNED | ✓ VERIFIED | Straddle fallback `room-events.ts:97-106`; Finding 6 invariant sweep over every probe phrase green (fallback documented unreachable-but-defensive in VALIDATION) |
| 21 | A held sentence shows exactly `(Ove confirms that in writing.)` as emphasized text in the surface secondary colour; nothing of the held sentence reaches the DOM in any text node, hidden copy, title, aria-label, or data attribute | ✓ VERIFIED | `HELD_SPEECH` (`room-events.ts:40`); `SpeechText` (`MingRoom.tsx:200-213`) text-node + `<em>` only, no extra accessible props; `GLASS_TEXT_SECONDARY` on glass, `#7c7094` on page; title/aria/data scan clean (only genui body reads raw, by design T-34-07) |
| 22 | A fully held line keeps its row or caption, its speaker label, its key, and its data-line-id | ✓ VERIFIED | Labels/keys/ids untouched at all three sites (`MingRoom.tsx:246/481/1601`); harness `held` probe: Ming label + exactly-placeholder text in caption and last log row |
| 23 | The caption plate, the Live transcript panel, and the post-call page transcript all render through the one guard renderer; the lines state stays raw so the genui request body is unchanged (SC 4b, audio unchanged) | ✓ VERIFIED | Three `SpeechText` usages (page, panel, caption); `attachTrack`/Daily untouched; genui body still raw (server drops BANNED per AR-34-02); dfdf42b adds only an optional `emailKey` join arg (`MingRoom.tsx:994-995`) — the chapterDocuments env path (`convex/room.ts:153-154`) is untouched |
| 24 | Within one line parts render in spoken order separated by single spaces, then the streaming ellipsis while not final, then the interrupted suffix; the log textContent carries the placeholder while the caption plate stays aria-hidden | ✓ VERIFIED | Single-space text node (`:207`); ellipsis/interrupted siblings unchanged at all three sites; caption `aria-hidden`, polite log announces shown text |
| 25 | `HELD_SPEECH` is BANNED-clean; the over-block trio each return one held part; a growing streaming line flips to the placeholder in place when the banned word arrives | ✓ VERIFIED | Unit: cleanliness assertion, trio pins (`Ove follows up this week`, `A first-rate stack`, `Do you have a rough cost in mind`), streaming feed-builder transition; per-line WeakMap cache (`room-events.ts:50-77`, no in-place mutation per REVIEW) |
| 26 | Echo drop (UI fix 1, af264b9): a held part whose kept neighbour already says "Ove confirms … in writing" goes, so `SAY.blocked` renders once with no echo; lone/unrelated placeholders stay | ✓ VERIFIED | `room-events.ts:45,107-113` `OVE_WRITING` neighbour drop; `room-events.test.ts:258` echo-drop suite (SAY.blocked one kept part, next/previous drops, unrelated kept, fully held kept); D-15 amended in CONTEXT (`:118`); harness `blocked` probe renders once |
| 27 | No reader of the old tool-call name and no verbatim speech render remains in MingRoom | ✓ VERIFIED | `grep -n "{line.text}\|{lastLine.text}" components/draft/MingRoom.tsx` returns 0 lines at HEAD (VALIDATION re-read); name field gone from the tool_call variant |
| 28 | Plan-02 backstops: post-call page renderer parity, held+ellipsis/interrupted siblings, two-line caption clip, placeholder AA (5.31 glass / 4.56 page), share/cue silence in the live region | ✓ VERIFIED | Page site uses the same `SpeechText` (`:246`); siblings untouched (`:247-248`); flex-end clip unchanged; UI-REVIEW recomputed 5.31:1 / 14.34:1 / 4.56:1; no live-region/announcement on share or cue paths (change rides names, chips, the sharing line, Ming's speech) |
| 29 | `upsertPresentations` and the skip-documents branch return slug+id pairs while `document_ids` stays the same id list; every meet-profile provisioning run prints `TAVUS_CHAPTER_DOCUMENTS` with its Next env-set line beside Presentations, never on outbound/dry-run/check | ✓ VERIFIED | `scripts/tavus-pal.mjs:1257-1261` (gated `!outbound && pairs.length`); `presentationIds` derived once so all five id consumers untouched; null ids drop before pairing |
| 30 | The meet-only chapter-documents check row is ok on map equality (order-insensitive), drift on difference, unknown with the live value when the env is absent or unreadable, and skipped when both sides are absent | ✓ VERIFIED | `lib/tavus-drift.ts:122-130` + `scripts/tavus-pal.mjs:1337-1347` (single ready-docs call, null-prototype live map per 51e3c3b WR-01); five row-state tests + FIELDS order (all-ok/all-null updated) green |
| 31 | `TAVUS_CHAPTER_DOCUMENTS` is listed blank in `.env.example` and carried by the convex-env KEYS list; MEETINGS-SETUP.md names it everywhere the PAL id is explained (PAL section, Next block, Sydney cutover, production ids, slides note, joinRoom shape, Convex env list, loyal-scorpion-703); both dry runs exit 0 with both prompts under 5000 tokens | ✓ VERIFIED | `.env.example:49` blank; `convex-env.mjs:15`; MEETINGS-SETUP.md `:90/:102/:110/:118/:132/:159/:184` (loyal-scorpion-703, non-secret map, screen-track signal sentence, optional chapterDocuments, PROV-05/06 handoff); budget test + dry-run gates GREEN (orchestrator) |
| 32 | Harness frame cells: share-frame-open at both viewports (one frame zone, bare label, no iframe, live PiP, presenting) and share-frame-stop continuing the page (no frame/PiP, face live, same session); prefix checks selector | ✓ VERIFIED | `run.mjs:987-1056`; `checks.mjs` prefix selector `video[aria-label^="The slide Ming is sharing"]`; `stubs/daily-js.ts` `startSharing` + `__qaStartSharing`; fixture `chapterDocuments` qa-doc ids × 6; all pass in `/tmp/v22-h2/cue.json` |
| 33 | Harness cue cells: mapped open, page clamp, unmapped fallback, share-clearing with label/chip/rescue, legacy ignored, unchanged chapter-while-sharing and camera-error-alert | ✓ VERIFIED | `run.mjs:1058-1217`; all pass in `/tmp/v22-h2/cue.json` 9/9 (verified at the shell: 9 scenarios, every pass true) |
| 34 | Harness speech cells at both viewports: banned pal sentences held in caption and log, placeholder + clean sentence present, fully held row exact, visitor verbatim | ✓ VERIFIED | `run.mjs` `speechCells` (now also gating on `pageErrors.length === 0`, ac34914); all pass in `/tmp/v22-r2/speech.json` 4/4 (verified at the shell: 4 scenarios, every pass true) |
| 35 | Harness counts and sweeps unchanged: cue.json exactly 9, speech.json exactly 4, full sweep 72, QA_RESIZE 11, QA_KEYBOARD 12, no animated stage element in the reduced-motion pass, generated dist/results/shell.html deleted before lint | ✓ VERIFIED | `/tmp/v22-r2/`: sweep 72 errors 0, resize 11, keyboard 12 incl. the `chip-stays-then-hide-chapter-then-repick-hide-chapter` cell (orchestrator gate); REVIEW WR-02 hygiene honoured; reduced-motion covered by `glass.ts:185` + instant swaps (UI WARNING 4, non-blocking); 2f3d090 adds a late-provider emailed-key assertion to `cue-page-clamp` — phase-34 title/src assertions intact, counts unchanged; 88a3573 restores `if (!pass) errors++;` in cue-page-clamp so a lost key, wrong page or page error fails QA_CUES instead of passing silently (all other cue/speech cells audited, already counting) |
| 36 | Review, security, UI and validation artefacts are closed: REVIEW WR-01 fixed in 51e3c3b (WR-02 hygiene), SECURITY secured 12/12, UI 21/24 with fixes 1+2 in af264b9/06c54a9, VALIDATION 19/19 | ✓ VERIFIED | 51e3c3b null-prototype live map confirmed in current `tavus-pal.mjs` (T-34-08); SECURITY `threats_open: 0`; UI fixes confirmed in current code (T26, T15) + post-fix harness `/tmp/v22-h2`; VALIDATION `/tmp/v34-validation-evidence-2.txt` 227/227 |

**Score:** 36/36 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/camera-deck.ts` | StageDeck, EMPTY_STAGE, shownChapter, pickChapter, hideStage, cueStage, shareEnded, deckCue, StageCue, sharedSlideLabel, slideView | ✓ VERIFIED | All present (`:21-178`); legacy helpers deleted (zero grep hits) |
| `lib/room-events.ts` | Arguments-only tool_call, SpeechPart, speechParts, HELD_SPEECH, echo drop, per-line cache | ✓ VERIFIED | `:36-113`; BANNED import unchanged |
| `lib/room-session.ts` | BrowserRoom.chapterDocuments required | ✓ VERIFIED | `:1`; fixture gains `{}` |
| `components/draft/MingRoom.tsx` | Two-slot stage, screenVideo-only path, SpeechText × 3, focus rescues | ✓ VERIFIED | Stage `:660-917`; attach `:1156`; SpeechText `:200/246/481/1601`; rescues `:699-708/:910-917`; toggleRef `:274-294/:341/:1283` |
| `components/draft/OrbitPanels.tsx` | Stale comment renamed | ✓ VERIFIED | Names deckCue/openChapter |
| `convex/lib/room.ts` | CHAPTER_SLUGS, parseChapterDocuments, formatChapterDocuments, JoinResult.chapterDocuments | ✓ VERIFIED | `:44-92`; null-prototype, allowlist, first-wins, never-throws |
| `convex/room.ts` | Env parse + conditional spread on all three ok paths | ✓ VERIFIED | `:145-146` |
| `lib/tavus-drift.ts` | PalExpectation.chapterDocuments, PalLive.liveChapterDocuments, chapter row | ✓ VERIFIED | `:26-27/:61/:122-130`; outbound silence structural |
| `scripts/tavus-pal.mjs` | Pairs, map print, check expectation, null-prototype live map | ✓ VERIFIED | `:1257-1261/:1361/:1337-1347` |
| `scripts/convex-env.mjs` | KEYS entry | ✓ VERIFIED | `:15` |
| `.env.example` | Blank entry | ✓ VERIFIED | `:49`; env-example guard green |
| `MEETINGS-SETUP.md` | Operator coverage everywhere the PAL id is explained | ✓ VERIFIED | Truth 31 |
| Harness `stubs/daily-js.ts` | startSharing, __qaStartSharing | ✓ VERIFIED | Share hook + real Daily payload shapes |
| Harness `stubs/convex-react.ts` | qa-doc chapterDocuments fixture | ✓ VERIFIED | Six chapters, id→slug shape |
| Harness `run.mjs` | Rewritten QA_CUES cells + QA_SPEECH proof | ✓ VERIFIED | cue 9 + speech 4 scenarios |
| Harness `checks.mjs` | Prefix slide selector | ✓ VERIFIED | Label-prefix form |
| Harness `README.md` | Hooks, cells, proofs, evidence names | ✓ VERIFIED | Matches new cells |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| screenVideo track | frame + PiP | slideView → sharing → attachTrack | WIRED | Track-only signal; no name-based path remains |
| deckCue output | stage cue slot | app-message listener reading session.chapterDocuments | WIRED | `MingRoom.tsx:1004`; map flows joinRoom → openRoom → session |
| joinRoom chapterDocuments | session + cue path | openRoom into BrowserRoom; per-slug re-validation | WIRED | Tampered map degrades to fallbacks (AR-34-01) |
| speechParts | all three Ming surfaces | single SpeechText renderer | WIRED | No verbatim path left (0-line grep) |
| raw lines | genui body | lines state untouched | WIRED | Server drops BANNED pre-model (AR-34-02) |
| script pairs | operator shell | TAVUS_CHAPTER_DOCUMENTS print + Next line | WIRED | Docs + PROV-06 handoff |
| env value | --check row | map comparison, single list call | WIRED | PROV-05 handoff; outbound silent |
| formatChapterDocuments | parser | sole writer / sole reader pair | WIRED | Round-trip pinned by test |
| stub hooks | production paths | real Daily payload shapes, no product edits for QA | WIRED | T-34-10 accepted with README limits |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| frame video | screenVideo track | Daily participant tracks, same seat as face | ✓ FLOWING | PiP holds her camera track |
| chapter iframe src | allowlisted slug + clamped page | `shownChapter(deck)` only | ✓ FLOWING | No cue/env string reaches src |
| cue label | mapped chapter title | `deck.cue` only (pick can never reach it) | ✓ FLOWING | Bare vs mapped exact strings |
| caption / log text | speechParts output | raw lines → render-time guard | ✓ FLOWING | Held words never in DOM |
| chapterDocuments | env map | operator-set, server-parsed | ✓ FLOWING | Re-validated per slug client-side |
| check row | live tagged docs | ready chapter documents only | ✓ FLOWING | Unknown-not-drift when absent |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, already run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Phase suites | Full gate at HEAD code | 1,334/1,334 across 83 files | ✓ PASS (orchestrator run) |
| Cue harness | `/tmp/v22-r3/cue.json` (re-read at the shell) | 9/9 pass true | ✓ PASS (orchestrator run) |
| Speech harness | `/tmp/v22-r3/speech.json` (re-read at the shell) | 4/4 pass true | ✓ PASS (orchestrator run) |
| Full gate | `/tmp/v22-r3/` at HEAD code | tsc, lint, 1,334/1,334, Convex type-check, build, sweep 72 errors 0, resize 11, keyboard 12, cue 9, speech 4 | ✓ PASS (orchestrator run) |
| Keyboard repick | `/tmp/v22-r3/keyboard.json` chapter-while-sharing | expect `chip-stays-then-hide-chapter-then-repick-hide-chapter`, pass | ✓ PASS (orchestrator run) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites and the QA_CUES/QA_SPEECH harness proofs above, executed by the orchestrator. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-02 | 34-01, 34-04 | Track-only frame open/close; no canvas_show_page/canvas_stop dependence | ✓ SATISFIED | Truths 1-5, 11-16, 32-33, 35 |
| FIX-03 | 34-01, 34-03, 34-04 | document_id opens uploaded chapter; unmapped keeps open/notes; never outside chapter PDF; script prints + checks + docs the map | ✓ SATISFIED | Truths 6-10, 29-31, 33 |
| FIX-04 | 34-02, 34-04 | Same-guard speech hold on transcript + captions; audio unchanged | ✓ SATISFIED | Truths 18-28, 34 |
| CALL-04 | Phase 40 (live) | Real-call slide + cue confirmation | OUT OF SCOPE | Owned by phase 40; code preconditions proven above. Not a phase 34 item. |
| PROV-05/06 | Phase 38 (live) | Check row + env set on Sydney loyal-scorpion-703 | OUT OF SCOPE | Code side proven (T30-31); the Sydney set is operator work. Not a phase 34 item. |
| DEV-01..07 | Phase 41 (live) | Real devices, glass sign-off, screen-reader frame title | OUT OF SCOPE | Owned by phase 41. Not a phase 34 item. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed files | — | TODO/FIXME/XXX/TBD/placeholder-stub | — | None found |
| `MingRoom.tsx` | 1088 | Raw Ming lines in the genui POST body | ℹ️ Info | By design (T-34-07/AR-34-02): transport to the model, server-gated before render |
| `run.mjs` | 1335-1356 | Probe amounts (`$40k`, `$50k`, `two weeks`) | ℹ️ Info | Harness assertions/screenshots only; absent from product strings/docs (T-34-11) |
| UI WARNINGs 4-8 | — | Reduced-motion probe non-discrimination, vacuous sheet-half, S5/S6 + compact + post-call captures, evidence names | ℹ️ Info | Non-blocking quality/evidence notes, all recorded in UI-REVIEW; fixes 1-2 (the WARNINGs that mattered) landed |

### Human Verification Required

None. Every phase-34 truth is proven in code and unit/convex/browser tests; nothing in scope needs a live provider. Out of scope (recorded, not human items): the live screen share and `document_id` cue with real Tavus (phase 40, CALL-04, after phase 38 sets `TAVUS_CHAPTER_DOCUMENTS` under PROV-06), and real devices and screen readers (phase 41, DEV).

### Gaps Summary

No gaps. All 36 must-haves verified at HEAD with file:line evidence and orchestrator-run gates. REVIEW closed (WR-01 in 51e3c3b, WR-02 hygiene; IN-01/02 accepted; Greptile P2s fixed in b47179b/ac34914 with SUMMARY notes), SECURITY secured 12/12 with AR-34-01..04 accepted, UI-REVIEW 21/24 with fixes 1 and 2 landed in af264b9 and 06c54a9 (CONTEXT D-15 and the UI-SPEC amended in place; b47179b adds the redundant-pick row), VALIDATION validated 19/19.

---
_Verified: 2026-10-13T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
