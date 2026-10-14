---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
plan: 2
subsystem: in-room-speech-guard
tags: [banned-content, speech-guard, transcript, captions, ming-room, vitest]
requires: [aimee-34-01]
provides:
  - Sentence-level speechParts helper with HELD_SPEECH placeholder in lib/room-events.ts (SpeechPart, speechParts, HELD_SPEECH, per-line WeakMap cache)
  - Single SpeechText render choke point in MingRoom covering the page transcript, Live transcript panel, and caption plate
  - Guard unit tests: tracer, merging, straddle pass-through, streaming growth, Finding 6 invariant sweep, over-block trio, cache identity
affects: [aimee-34-04 harness QA_SPEECH proof (reads caption and log textContent through this renderer)]
actuals:
  tokens: 40000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [sentence-level hold with terminator-faithful fragments, per-line WeakMap cache, single file-local render choke point, raw state with render-time guard]
key-files:
  created: []
  modified: [lib/room-events.ts, lib/room-events.test.ts, components/draft/MingRoom.tsx]
key-decisions:
  - "Sentence fragments keep their terminators so clean parts render exactly as spoken; the straddle fallback stays as defense-in-depth"
  - "The straddle whole-line hold is provably unreachable with the current contiguous BANNED and is pinned only through its pass-through path"
  - "hideChapter reads the shown chapter off deck state, not the derived chapter value, keeping the React Compiler memoization preservable"
  - "Held placeholder carries no aria-label, role, or live region of its own; the polite log announces exactly what is shown"
requirements-completed: [FIX-04]
coverage:
  - id: T1
    description: "One banned Ming sentence holds to the exact BANNED-clean placeholder; clean and visitor lines pass through"
    requirement: "FIX-04"
    verification:
      - kind: unit
        ref: "npx vitest run lib/room-events.test.ts (held placeholder exactness and cleanliness, clean-line identity, visitor verbatim)"
        status: pending
    human_judgment: false
  - id: T2
    description: "Merging, straddle pass-through, streaming growth, Finding 6 invariant sweep, over-block trio, cache identity"
    requirement: "FIX-04"
    verification:
      - kind: unit
        ref: "npx vitest run lib/room-events.test.ts (adjacent-held merge, clean-between-held separation, streaming flip on banned-word arrival, sweep over every Finding 6 probe, over-block pins)"
        status: pending
    human_judgment: false
  - id: T3
    description: "All three Ming text sites render through SpeechText with no verbatim path left and types clean"
    requirement: "FIX-04"
    verification:
      - kind: type
        ref: "npx tsc --noEmit -p ."
        status: pending
      - kind: static
        ref: "grep -n '{line.text}|{lastLine.text}' components/draft/MingRoom.tsx returns nothing"
        status: pending
      - kind: unit
        ref: "npx vitest run lib/room-events.test.ts"
        status: pending
    human_judgment: false
duration: 60min
completed: 2026-10-13
status: complete
---

# Phase 34 Plan 02: Display-Side Speech Guard Summary

**Ming's BANNED-matching sentences render as exactly `(Ove confirms that in writing.)` on all three room surfaces while visitor lines stay verbatim, audio stays untouched, and the transcript state stays raw — all at code level, gates owned by the orchestrator.**

## Task 1: Tracer — sentence-level hold for one banned Ming sentence

- `lib/room-events.ts`: added `SpeechPart` (`{ text, held }`), `HELD_SPEECH` (`"(Ove confirms that in writing.)"`, mirroring the card's `SAY.blocked` ending), and `speechParts(line)` — Ming-only sentence guard with a per-line-object module `WeakMap` cache. Splits at a run of `.`/`!`/`?` followed by whitespace or end of text with a per-call local regex (lookahead only, never lookbehind; `BANNED` itself is never copied into a global regex). Terminators stay with their fragments so clean parts render exactly as spoken. Adjacent held sentences merge into one placeholder; a joined kept text that still matches collapses to one whole-line hold; a clean line returns one part equal to its text; visitor lines pass through as one non-held part. `BANNED` imported from `@/convex/lib/draft` (the `lib/call-scene.ts:2` pattern); header comment updated since the file is pure but no longer dependency-free.
- `lib/room-events.test.ts`: tracer cases (exact placeholder, `BANNED`-clean assertion, two-sentence held-plus-clean split, clean-line identity, visitor verbatim with amounts and matched phrases).

## Task 2: Guard expansion — merging, straddle, streaming, and the invariant sweep

- Extended the `speechParts` suite: adjacent-held merge plus clean-between-held separation (UI-SPEC four-sentence example), straddle pass-through on a mixed line, streaming growth through the existing `feed` builder flipping to held exactly when the banned word arrives, visitor verbatim, the invariant sweep asserting no rendered non-held Ming text matches `BANNED` over every RESEARCH Finding 6 probe phrase, the accepted over-block trio pinned to one held part each, and cache identity without mutation.

## Task 3: One render choke point across the three Ming text sites

- `components/draft/MingRoom.tsx`: added the file-local `SpeechText` renderer (Notice-component style, `line` plus `heldColor` props) emitting `speechParts` fragments as React text nodes and `<em>` elements with a single space between parts, never HTML and no extra accessible props. Replaced only the verbatim expression at the page `Transcript` span (`heldColor="#7c7094"`), the `TranscriptPanel` body (`GLASS_TEXT_SECONDARY`), and the caption plate span (`GLASS_TEXT_SECONDARY`). Speaker labels, keys, `data-line-id`s, the streaming ` …` and ` (interrupted)` siblings, the `aria-hidden` caption, the raw `lines` state, the raw genui request body, audio, `attachTrack` and Daily are all untouched. Static gate holds: no `{line.text}` or `{lastLine.text}` remains.

## Deviations

- **Straddle true branch tested only through its pass-through path:** with terminator-faithful fragments the whole-line hold is provably unreachable with the current `BANNED` (no alternative spans sentence punctuation, including the `\d+(?:\.\d+)?` decimal case, which still needs a unit word the fragment would match alone). The fallback stays in code as defense-in-depth per D-14; the test pins the reachable negative path and the suite-wide invariant instead of faking a trigger.
- **hideChapter memo dep is `deck`, not `chapter`:** `preserve-manual-memoization` rejects the derived call result as a `useCallback` dep, so the slug is read via `shownChapter(deck)` with the `useState` value as the dep — behaviour identical (wave 1 round-2 lesson applied proactively).
- **No other verbatim Ming text exists:** checked `title=`, `aria-label=` and `data-*` for line text — the only `line.text` reader left is the genui request body, which stays raw by design (T-34-07 accepted).
- **Out of scope, left for its owner:** plan 03 files (drift, script, env, docs) and the QA_SPEECH harness proof (plan 04) untouched; no new dependency; `BANNED` itself unchanged.

## Verify commands for the orchestrator

- `npx vitest run lib/room-events.test.ts`
- `npx tsc --noEmit -p .`
- `grep -n "{line.text}\|{lastLine.text}" components/draft/MingRoom.tsx` (no output)
- Gates owned by the orchestrator: lint, full suite, build, QA_SPEECH harness proof.

## Post-gate fix (orchestrator tsc round, 2026-10-13)

- **Import clobber (cause: mis-anchored import edit):** the edit adding `Fragment` to the React import overwrote line 6 (the Daily types import) with a duplicate React import instead. Fix: `Fragment` added to the existing line-3 React import (single React import kept), line 6 restored exactly from HEAD. The whole `git diff HEAD` for all three files was re-reviewed hunk by hunk; no other displaced lines.

## UI review fixes (UI-REVIEW 21/24, 2026-10-13)

- **Fix 1, placeholder echo:** `BANNED` matches bare `price`, so `SAY.blocked` rendered as placeholder plus its own follow-up sentence. `splitSpeech` now drops, after merge and straddle, any held part whose immediate kept neighbour matches `/\bove\b[^.!?]*\bin writing\b/i`; a lone held part always stays, only held parts go (invariant untouched), WeakMap semantics unchanged. Tests: `SAY.blocked` (imported by symbol) renders exactly one kept part; next- and previous-neighbour drops; unrelated-clean keeps the placeholder; fully held keeps it. The tracer two-sentence case now uses a non-echo follow-up. Amended D-15 in `aimee-34-CONTEXT.md` and the UI-SPEC "What a held part shows" row in place, both marked "(amended after UI review fix 1)".
- **Fix 2, focus lost on share end:** new tabs-to-columns rescue in the tab-follow layout effect. `tabRowFocus` records the last element focused inside the tab row (stage `onFocus`, `[data-glass-tab]`); when mode goes tabs to columns with that element unmounted and focus on body/null, focus moves to the Chapters column toggle (`chaptersToggleRef`). Never fires on mount (`prevModeRef` starts null), never moves focus that already landed somewhere real, never fires without a prior tab focus. Panel plumbing: optional `toggleRef` through `RoomPanel` (on the toggle button) and `ChaptersPanel`, wired at the `#room-panel-chapters` usage. Recorded the behaviour in the UI-SPEC Transitions Share-ends row, a new "Focus rescue on share end" subsection, and the Accessibility Focus rows (marked "(amended after UI review fix 2)"). Harness cells explicitly untouched (Exec34P04 owns them).
- **Focus target for Exec34P04:** the Chapters column panel toggle — first `button` inside `#room-panel-chapters` (the Show/Hide toggle with `aria-controls="room-panel-chapters-body"`, labelled "Hide" when the panel is open). Suggested assertion: after the share stops, `document.activeElement` is inside `#room-panel-chapters`.
- **Repair churn this round (verified by re-read + full diff review):** restored the `splitSpeech` closing brace, the ChaptersPanel `chipRefs` destructure, the `frameHideRef` declaration, the `#room-panel-chapters` wrapper div, the `onBlur` opener, the frame-focus assignment, the onBlur opener comment, and the dropped `RoomPanel` toggle `onClick={onToggle}` (toggles would have gone dead) — the full `git diff HEAD` for all touched files was re-reviewed hunk by hunk afterwards.

## Greptile P2 fix (PR #30, redundant pick loses focus)

- **Cause:** `pickChapter` returns the same deck object for a redundant pick (identity-preserving no-op), so reopening the sheet and picking the already-shown chapter closed the sheet via `setOpenTab(null)` while the A7 focus effect (deps `chapter`, `sharing`, `deck`) never re-ran — focus died with the unmounted chip and `frameFocusPending` stayed set.
- **Fix (MingRoom `showChapter` path only; `lib/camera-deck.ts` and its identity tests untouched):** a committed `deckRef` mirror (same pattern as `sharingRef`, effect deps `[deck]`) lets the `[]`-deps `showChapter` detect the no-op via `pickChapter(deckRef.current, slug) === deckRef.current`. On a redundant pick while not sharing, it clears the pending flag and moves focus to the frame's Hide chapter under the A7 effect's same fromPick rule; while sharing the flag stays set until the frame exists. The sheet still closes, matching the UI-SPEC pick behaviour (close sheet, focus Hide) rather than leaving it open.
- **UI-SPEC note:** Transitions Visitor-pick row Focus cell records the synchronous redundant path.
- **Resulting focus target for Exec34P04:** the frame's Hide chapter button (`frameHideRef` — regular frame header Hide chapter, or the compact floating Hide chapter), reached after the sheet closes on a redundant same-chapter pick with focus on the pick source.
- **Repair churn:** restored the `if (next)` closing brace swallowed by the first edit; verified by raw re-read plus full diff review.
