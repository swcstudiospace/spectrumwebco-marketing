---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
plan: 1
subsystem: in-room-presentation-stage
tags: [tavus, screenVideo, stage-reducer, document-id-cue, convex-env, ming-room, vitest, convex-test]
requires: []
provides:
  - Two-slot stage reducer in lib/camera-deck.ts (StageDeck, EMPTY_STAGE, shownChapter, pickChapter, hideStage, cueStage, shareEnded, deckCue, StageCue, sharedSlideLabel)
  - Name-agnostic document_id cue path; canvas_show_page/canvas_stop open and close nothing
  - TAVUS_CHAPTER_DOCUMENTS parser/formatter in convex/lib/room.ts (CHAPTER_SLUGS, parseChapterDocuments, formatChapterDocuments, JoinResult.chapterDocuments)
  - joinRoom chapterDocuments carriage on new, rejoin and adopted paths
  - BrowserRoom.chapterDocuments carried through openRoom into the MingRoom cue path
  - MingRoom two-slot stage wiring with share-end layout effect, share-start focus rescue, and frame-zone shared slide
affects: [aimee-34-02 speech guard (shares lib/room-events.ts and MingRoom.tsx), aimee-34-03 script/env/docs (owns .env.example entry for TAVUS_CHAPTER_DOCUMENTS), aimee-34-04 harness (cue cells, share cells, checks.mjs label selector)]
actuals:
  tokens: 60000
  tasks: 4
  commits: 0
tech-stack:
  added: []
  patterns: [pure two-slot stage reducer with same-object no-ops, own-property document map lookup, null-prototype env parsing, conditional-spread optional join field, layout-effect share transitions]
key-files:
  created: []
  modified: [lib/camera-deck.ts, lib/camera-deck.test.ts, lib/room-events.ts, lib/room-events.test.ts, components/draft/OrbitPanels.tsx, convex/lib/room.ts, convex/room.ts, convex/meetings.test.ts, lib/room-session.ts, lib/room-session.test.ts, components/draft/MingRoom.tsx]
key-decisions:
  - "deckCue recognises a cue only by a non-empty trimmed top-level arguments.document_id; the tool name is ignored and slug/chapter/name/document_name/url/document_url arguments open nothing"
  - "hideStage takes the deck and returns it unchanged when both slots are null, so every transition keeps React bail-out identity on no-ops"
  - "A mapped id pointing outside the chapter allowlist falls through to the unmapped fallback chain instead of resolving"
  - "parseChapterDocuments tracks used slugs as well as used ids so a repeated slug keeps its first occurrence; lookups use null-prototype objects"
  - "The MingRoom report effect fires only when manualRef is set and deck.cue is null, so a cue clearing back to a still-set pick never reports"
  - "Share-end shareEnded and share-start focus rescue share the existing sharing layout effect keyed on sharing; no second mirror ref was added"
  - "room-events.ts header keeps its dependency-free wording because the BANNED import belongs to the speech plan, which has not landed in this wave"
requirements-completed: [FIX-02, FIX-03]
coverage:
  - id: T1
    description: "Mapped and fallback cue resolution plus two-slot transitions and label helper under unit test"
    requirement: "FIX-02, FIX-03"
    verification:
      - kind: unit
        ref: "npx vitest run lib/camera-deck.test.ts (deckCue mapped/fallback/unresolvable, StageDeck precedence and identity, sharedSlideLabel exact strings, parser round-trip and adversarial ids, reportChapterPick and slideView unchanged)"
        status: pending
    human_judgment: false
  - id: T2
    description: "Name-based cue path deleted; tool calls parse without a name; single legacy-name negative test"
    requirement: "FIX-02"
    verification:
      - kind: unit
        ref: "npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts"
        status: pending
      - kind: static
        ref: "grep -rn canvas_show_page|canvas_stop lists only lib/camera-deck.test.ts; grep applyDeckCue|slugFromArgs|DeckDecision returns nothing"
        status: pending
    human_judgment: false
  - id: T3
    description: "Env map parses defensively and reaches joinRoom callers on new, rejoin and adopted paths"
    requirement: "FIX-03"
    verification:
      - kind: unit
        ref: "npx vitest run lib/camera-deck.test.ts and npx vitest run convex/meetings.test.ts (new chapterDocuments test plus six untouched exact toEqual join assertions)"
        status: pending
    human_judgment: false
  - id: T4
    description: "MingRoom holds the two-slot stage with shared-slide frame zone, mapped-only label and focus rules"
    requirement: "FIX-02, FIX-03"
    verification:
      - kind: type
        ref: "npx tsc --noEmit -p ."
        status: pending
      - kind: unit
        ref: "npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts"
        status: pending
    human_judgment: false
duration: 120min
completed: 2026-10-13
status: complete
---

# Phase 34 Plan 01: Stage Cutover to screenVideo Track and document_id Cue Path Summary

**The screenVideo track is the only presentation start/stop signal, a document_id cue opens the uploaded chapter through a two-slot stage, and the legacy canvas tool names open and close nothing — all at code level, gates owned by the orchestrator.**

## Task 1: Tracer — name-agnostic document_id cue through the two-slot stage

- `lib/camera-deck.ts`: added `StageCue` (`CameraDeck & { mapped: boolean }`), `StageDeck` (`{ pick, cue }`), `EMPTY_STAGE`, `shownChapter` (`cue ?? pick`), `pickChapter` (unknown slug returns the same deck object), `hideStage` (same object when already empty), `cueStage` (`undefined` returns the same object, never touches `pick`), `shareEnded` (clears `cue` only, same object when already null), `deckCue` (only a non-empty trimmed top-level string `arguments.document_id` makes a cue; own-property lookup via `Object.prototype.hasOwnProperty.call`, never `Object.hasOwn`; mapped gives `mapped: true`; fallback to shown then `activePlanId` gives `mapped: false`; page from `page` then `page_number` through the existing private `pageNumber` clamp), and `sharedSlideLabel` (cue slot only, `The slide ${AGENT} is sharing` plus `: ${chapterTitle}` only when `cue.mapped === true`). Existing exports kept so the file compiled for the tasks below.
- `lib/camera-deck.test.ts`: rewrote cue tests for `deckCue` and the `StageDeck` helpers (precedence, pick clears cue, hide clears both, cue never touches pick, share end clears cue only, same-object no-ops, pick survives a cue and a share), kept the exhaustive page sweep over every chapter on the mapped route and both fallback routes for `page` and `page_number`, moved the title-clamp test to `deckCue` with a mapped id, and added the `sharedSlideLabel` exact-string suites (bare label for null and every unmapped cue; the six Surface 2 strings for mapped cues).

## Task 2: Cut over the name-based cue path

- `lib/camera-deck.ts`: deleted `DeckDecision`, `slugFromUrl`, `slugFromArgs` and `applyDeckCue`; rewrote the cue comment block and refreshed the slide-track block whose last line claimed nothing changes the deck contract.
- `lib/room-events.ts`: `RoomMessage` tool_call variant is now arguments-only with no name field; the non-empty `properties.name` gate is kept. Header comment keeps its dependency-free wording (see Deviations).
- `lib/room-events.test.ts`: tool-call fixtures use the neutral name `present_document` with no `name` in expectations, including the untouched-lines case.
- `lib/camera-deck.test.ts`: the only legal home of the literal names `canvas_show_page`/`canvas_stop` is the one negative test proving slug/URL arguments and a missing `document_id` return the same `StageDeck` object.
- `components/draft/OrbitPanels.tsx`: stale comment now names `deckCue/openChapter`.

## Task 3: Carry the chapter map from Convex env to joinRoom callers

- `convex/lib/room.ts`: added `CHAPTER_SLUGS` (`how-we-build` plus `PLAN_IDS` from `./draft`, which carries only a type import from `./recap`), `parseChapterDocuments` (trims, splits on commas then at the first `=`, allowlists slugs, validates ids against 1–64 chars of letters/digits/underscore/hyphen, skips blanks and malformed pairs, first occurrence wins for both repeated ids and repeated slugs, null-prototype result and lookup sets, never throws) and `formatChapterDocuments` (the only writer of the inverse format). `JoinResult` ok branch gains optional `chapterDocuments`.
- `convex/room.ts`: parses `process.env.TAVUS_CHAPTER_DOCUMENTS` once per `joinRoom` call and spreads `chapterDocuments` into the rejoin, adopted and new-room ok returns only when the map is non-empty.
- `lib/room-session.ts`: `BrowserRoom.chapterDocuments` is required (`Readonly<Record<string, string>>`); `lib/room-session.test.ts` fixture gains `chapterDocuments: {}`.
- `convex/meetings.test.ts`: `beforeEach` deletes `TAVUS_CHAPTER_DOCUMENTS` so the six existing exact `toEqual` join assertions stay exact; new test proves the map on the new, rejoin and adopted paths.
- `lib/camera-deck.test.ts`: parser/formatter cases (round-trip, unknown slug, bad id, duplicates, blanks, first-equals split, `__proto__`/`constructor` ids as data, never throws on junk input).

## Task 4: Wire the two-slot stage and shared-slide frame in MingRoom

- `components/draft/MingRoom.tsx`: `useState<CameraDeck | null>` became `useState<StageDeck>(EMPTY_STAGE)` with `chapter` derived as `shownChapter(deck)`; every former reader (presenting, frames and iframes, `PlanPanel`, `ChaptersPanel`, scene stamp, genui body, attach effect) keeps reading the derived value. `showChapter` early-returns on unknown slugs via `openChapter` then `pickChapter`; `hideChapter` goes through `hideStage` and clears `frameFocusPending`. The report effect fires only for visitor picks (`manualRef` set and `deck.cue === null`), so a cue clearing back to a still-set pick does not report. The app-message cue branch reads the map from `controller.state.session?.chapterDocuments ?? {}` and applies `cueStage(deckCue(...))` with no tool-name guard. The existing sharing layout effect applies `shareEnded` on true-to-false before paint and runs the share-start focus rescue (last focused frame control unmounted and focus on body/null moves to the Chapters tab); stage `onFocus`/`onBlur` maintain the `shareFrameFocus` record with the phase-31 remembered-element pattern. The `changed` not-joined branch clears the cue beside `onShowChapterRef.current(null)`. The join mapping defaults `chapterDocuments` to `{}`. The main video carries `data-zone="frame"` only while sharing with `sharedSlideLabel(deck.cue)` as its label. The compact floating Hide chapter renders on `compactFrameShown` (never over a shared slide). The A7 effect consumes `frameFocusPending` only while `deck.cue === null`.

## Deviations

- **room-events.ts header wording:** the plan action assumed the speech plan's `BANNED` import had already landed and asked for a "no longer dependency-free" comment. It has not landed in this wave (the speech plan shares this file per CONTEXT Claude's Discretion), so the header keeps the true "pure … dependency-free" wording with only the tool-call sentence updated. The speech plan updates it again when it adds the import.
- **hideStage signature:** the PATTERNS sketch showed `hideStage()` with no argument, but identity-preserving no-ops and the `setDeck` call shape need the deck, so it is `hideStage(deck: StageDeck): StageDeck`.
- **Mapped-to-unknown slug falls through:** an id present in the map whose slug fails `chapterSlug` is treated as unmapped (fallback chain with `mapped: false`) rather than resolving, per the client re-validation rule (T-34-04). Pinned by test.
- **`.env.example` untouched:** the new `process.env.TAVUS_CHAPTER_DOCUMENTS` read is not listed there because that file belongs to the docs plan (aimee-34-03 per the wave split). `lib/env-example.test.ts` will fail until that plan lands; the phase gate runs after all waves.
- **Edit-repair churn (no behaviour change):** several hashline range edits landed on shifted line numbers and were repaired by re-reading and re-issuing: `convex/room.ts` adopted-path and tail duplicates plus two swallowed lines (`releaseRoom` on not-configured, `const base`) were restored and the full handler re-verified; a duplicated openRoom return line was removed; MingRoom report/hide leftovers, a dropped A7 consume line, a misplaced compact-gate insert, a dropped `onBlur` opener, and a duplicated parser header in `convex/lib/room.ts` were all repaired and re-verified by raw-range reads. `convex/room.ts` and `convex/lib/room.ts` final states were read end to end.
- **No-op identity extras:** `pickChapter` also returns the same object when the pick is already that chapter at that page with no cue set, and `cueStage` returns the same object for an identical cue, so chapter effects never re-fire on redundant transitions.

## Verify commands for the orchestrator

- `npx vitest run lib/camera-deck.test.ts lib/room-events.test.ts`
- `npx vitest run convex/meetings.test.ts`
- `npx tsc --noEmit -p .`
- Static: `grep -rn "canvas_show_page\|canvas_stop" lib components app convex scripts --include=*.ts --include=*.tsx --include=*.mjs` (only `lib/camera-deck.test.ts` may match); `grep -rn "applyDeckCue\|slugFromArgs\|DeckDecision" lib components app convex scripts --include=*.ts --include=*.tsx` (no output)
- Gates owned by the orchestrator: lint, full suite, build, harness QA_CUES/QA_SPEECH/QA_KEYBOARD/QA_RESIZE sweeps. Note: `lib/env-example.test.ts` fails until the docs plan adds the blank `TAVUS_CHAPTER_DOCUMENTS=` entry.

## Post-gate fixes (orchestrator verify round, 2026-10-13)

- **MingRoom JSX break (cause: mis-anchored compact-gate edit):** the edit that changed the compact floating Hide chapter condition swallowed the compact frame's closing `</div>`, unclosing the stage `section` and cascading TS17008/TS1381/TS17002 errors from line 1282 to the file end. Fix: re-inserted the single `</div>` after the compact iframe (`components/draft/MingRoom.tsx`, compact frame block). The full-file `git diff HEAD` was re-reviewed hunk by hunk; no other structural damage. SetDeck updater params renamed from `(deck)` to `(previous)` to avoid shadowing the outer deck state, and the dropped `hideChapter` leading comment was restored.
- **chapterDocuments test failure (cause: test, not joinRoom code):** the new test booked its second meeting with inputs identical to the first, and booking dedupes on email plus slot (`convex/meetings.ts` `same` lookup), so it returned the first meeting and `joinRoom(token2)` rejoined conv1 — which, notably, already carried the map, confirming D-08 on the rejoin path. Fix (test only): the second booking uses `{ name: "Grace Hopper", email: "grace@example.com" }`, with the reconcile marker and expected name updated to Grace. `convex/room.ts` needed no change.

## Post-gate fixes, round 2 (full gate with phase 36 wave 2)

- **ESLint React Compiler error at MingRoom `hideChapter` (no behaviour change):** `preserve-manual-memoization` rejected `[chapter]` because `chapter` is a derived call result (`shownChapter(deck)`), not a compiler-stable memo source. Fix: `hideChapter` now reads `shownChapter(deck)?.slug` with `[deck]` (the `useState` value, stable like the old state dep). Behaviour identical.
- **chapterDocuments test, `missing` round (cause: test isolation, not joinRoom code):** distinguishing only the visitor was not enough — the second booking also overlapped the first meeting's 30-minute slot, and booking rejects clashing schedules (`slot_taken`, so no cardToken and `missing` on join). Fix (test only): the first meeting uses a 60-second slot via an `endsAt` override, freeing an immediately joinable non-overlapping window for the second booking at `2 * FIVE_MIN`. `convex/room.ts` needed no change in either round.
