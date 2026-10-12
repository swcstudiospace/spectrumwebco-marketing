---
phase: 29-milestone-audit-gap-closure
plan: 29-06
subsystem: ui
tags: [call-room, agenda, deck, checklist, vitest, Derek]

# Dependency graph
requires:
  - phase: 29-milestone-audit-gap-closure
    provides: D-09 exact checklist copy from 29-CONTEXT.md and 29-05 SUMMARY
provides:
  - Agenda progress reading N of 8 topics noted in label and live region (D-09 agenda side)
  - Room fallback scene receiving stored beats with What we heard slide (D-08 room side)
  - Deck live question derived from checklistProgress next with 128-combination index agreement test (D-10)
affects: [verify-work, milestone-closeout]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 4620
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns: [checklist-index derivation for deck live line, canonical-list index resolution in contradiction tests]

key-files:
  created: [lib/next-question-agreement.test.ts]
  modified: [components/draft/CallAgenda.tsx, components/draft/MingRoom.tsx, lib/call-scene.ts, lib/discovery-checklist.ts, lib/discovery-prompts.ts, lib/call-agenda-view.test.ts, lib/discovery-checklist.test.ts, lib/discovery-prompts.test.ts, lib/call-visuals.test.ts]

key-decisions:
  - "D-08: MingRoom fallback buildCallScene receives beats card; sceneStamp unwidened"
  - "D-09: agenda count reads N of 8 topics noted; live region keeps count and phase only"
  - "D-10: deck live derives from checklistNextIndex via CHECKLIST_PROMPT_INDEX; q2 keeps the vendors line, q5 is dead, q7 takes the AI/Web3 probe, done holds the last line"

patterns-established:
  - "One next question holds by construction: a single checklist-index derivation feeds the deck, the agenda reads the same progress"
  - "Contradiction tests compare canonical-list indices, never wording"

requirements-completed: [GAP-06]

# Coverage metadata (#1602) — one entry per shipped deliverable. Drives DETERMINISTIC UAT routing in verify-work.
coverage:
  - id: D1
    description: "Agenda progress reads N of 8 topics noted in the progressbar label and live paragraph, minutes absent from the live region"
    requirement: "GAP-06"
    verification:
      - kind: unit
        ref: "lib/call-agenda-view.test.ts#carries progressbar semantics with the real count"
        status: pass
      - kind: unit
        ref: "lib/call-agenda-view.test.ts#announces the count politely and never the clock"
        status: pass
    human_judgment: false
  - id: D2
    description: "Room fallback scene renders stored beats and the What we heard slide with no server scene"
    requirement: "GAP-06"
    verification:
      - kind: unit
        ref: "lib/call-visuals.test.ts#renders stored beats and the What we heard slide with no server scene"
        status: pass
    human_judgment: false
  - id: D3
    description: "Deck live question and agenda next question agree on the checklist index across all 128 stored-beat combinations"
    requirement: "GAP-06"
    verification:
      - kind: unit
        ref: "lib/next-question-agreement.test.ts#points at the same checklist index across all 128 stored-beat combinations"
        status: pass
      - kind: unit
        ref: "lib/discovery-prompts.test.ts#reaches a distinct deck line for every reachable next topic"
        status: pass
    human_judgment: false

# Metrics
duration: 9min
completed: 2026-10-12
status: complete
---

# Phase 29 Plan 06: Room Beats, Topics-Noted Wording, One Next Question Summary

**Agenda progress reads topics noted, the room fallback scene renders stored beats, and the deck live question derives from the same checklist next as the agenda, pinned by a 128-combination index-agreement test.**

## Performance

- **Duration:** 9 min
- **Started:** 2026-10-12T06:02:00Z
- **Completed:** 2026-10-12T06:11:00Z
- **Tasks:** 3
- **Files modified:** 10 (9 modified, 1 created)

## Accomplishments

- `CallAgenda` count const reads `N of 8 topics noted`, covering both the progressbar aria-label and the live paragraph; the compact variant stays `N of M` and the live region still carries count and phase only, never minutes (D-09 agenda side, T-29-24).
- `MingRoom` fallback `buildCallScene` call passes `beats: card`, so stored beats and the What we heard slide render while the server scene is still in flight; `sceneStamp` unwidened per plan since `deckSignature` already moves with beats (D-08 room side, T-29-23 accepts the visitor-own-notes surface).
- `nextPrompt` (four-beat walk) removed; `buildCallScene` derives `live` from `checklistNextIndex` of the cleaned stored beats via `CHECKLIST_PROMPT_INDEX` in `lib/discovery-prompts.ts`. `CallSceneInput.beats` widened to `DiscoveryInput` so the derivation sees the same eight keys as the agenda (D-10, T-29-22).
- New `lib/next-question-agreement.test.ts` builds `buildCallAgenda` and `buildCallScene` (planId video-intake) for all 128 combinations of the seven beats and asserts both sides resolve to the same checklist index, resolving each side against its own canonical list and never comparing wording (T8).
- `DISCOVERY_PROMPTS` wording untouched: the pinning test (`pins each checklist question to the deck prompts without drifting`) and the BANNED guard pass unchanged, including the by-design absence of a timing deck line.

## Task Commits

Each task was committed atomically:

1. **Task 1: Agenda topics-noted wording and stored beats to the fallback scene** - `5e5b700` (fix)
2. **Task 2: One next question with an index-comparison contradiction test** - `ca09a05` (fix)
3. **Task 2 follow-up: const-tuple lookup type in the agreement test** - `57922b1` (test)
4. **Task 3: Closing verification** - covered by the commits above plus this summary; no source change needed (targeted 56, tsc, lint, full 999 green)

**Plan metadata:** summary commit follows below.

## Files Created/Modified

- `components/draft/CallAgenda.tsx` - count const now `topics noted`
- `components/draft/MingRoom.tsx` - fallback scene receives `beats: card`
- `lib/call-scene.ts` - beats widened to `DiscoveryInput`; live derived from `checklistNextIndex` via `deckLivePrompt`
- `lib/discovery-checklist.ts` - shared `progressFlags` helper plus new `checklistNextIndex`; `checklistProgress` output byte-identical
- `lib/discovery-prompts.ts` - `nextPrompt` replaced by `CHECKLIST_PROMPT_INDEX` / `PROMPT_CHECKLIST_INDEX` tables plus `deckLivePrompt`
- `lib/next-question-agreement.test.ts` - new 128-combination index-agreement test
- `lib/call-agenda-view.test.ts` - three assertions `questions covered` to `topics noted`
- `lib/discovery-checklist.test.ts` - new `checklistNextIndex` describe (index, null-when-done, agreement with `checklistProgress.next`)
- `lib/discovery-prompts.test.ts` - mapping pins replace the `nextPrompt` walk test
- `lib/call-visuals.test.ts` - fallback stored-beats signature and What we heard coverage
- `lib/call-agenda.ts` - listed in the plan but needed no change: it already derives next from `checklistProgress`, which is the derivation's other half

## Decisions Made

- D-09: exact agenda text `N of 8 topics noted`, matching the 29-05 PDF sentences verbatim per the shared decision-9 contract. Compact variant untouched.
- D-08: `beats: card` at the fallback call only; `sceneStamp` not widened (localScene recomputes every render; the signature already covers beats, plan, shape, chapter, focus).
- D-10 mapping (`CHECKLIST_PROMPT_INDEX = [0, 6, 2, 4, 6, 7, 5, 8]`):
  - q2 keeps the vendors line (`prompts[6]`). This preserves the goal-known deck step pinned by `lib/call-scene.test.ts:56`, a file this plan does not own and must not touch; constraints answers q2 and q5 together, so the vendors line doubles as the must-stay probe. See Cross-plan needs.
  - q5 maps to `prompts[6]` as a dead entry: q5 is never itself next (it shares the constraints source with q2), so the entry documents the must-stay paraphrase pin without ever going live.
  - q7 takes the AI/Web3 probe (`prompts[5]`): the deck keeps no timing line by design, and the probe is the standing extra line rather than a stall question about already-noted topics. `prompts[3]` stays in the slide body but never goes live.
  - Done (null) holds the last topic's line (`prompts[8]`); the agenda's next is null in the same state, and the agreement test asserts `7` on both sides there.
- `nextPrompt` removed rather than kept as an alias: D-10 is literally one next question, and its only caller was `buildCallScene`. No other file, route, or doc referenced it (verified by grep).
- `checklistProgress` output untouched (shared with the PDF path owned by 29-05); the index rides the new `checklistNextIndex` export over the same flags.
- `LiveCompanionDraft` needs no render test: rendering it requires the Convex provider, per the plan.

## Deviations from Plan

**1. [Rule 1 - Bug] const-tuple `indexOf` type error in the new agreement test**
- **Found during:** Task 3 (closing verification, `tsc`)
- **Issue:** `DISCOVERY_PROMPTS` is `as const`, so `indexOf(live: string)` fails type-check while passing at runtime
- **Fix:** `findIndex((prompt) => prompt === live)`; identical semantics, type-clean
- **Files modified:** `lib/next-question-agreement.test.ts`
- **Commit:** `57922b1`

The plan's conditional updates to `lib/call-agenda.test.ts:18` and `call-agenda-view.test.ts:40-44` proved unnecessary: the agenda derivation is untouched, so both assertions still pass as written. No architectural change; no scope creep.

## Issues Encountered

- None beyond the type fix above. Targeted tests passed on first run for both implementation tasks.

## Cross-plan needs

1. **`lib/call-scene.test.ts:56` pins goal-only beats to the vendors deck line** (a file owned by no plan in this phase). The D-10 mapping deliberately preserves it via q2 to `prompts[6]` (rationale above), so no edit is needed today. If a future plan remaps q2, that assertion must move with it; the owner of that file should be assigned explicitly next time it is touched.
2. None further. No new env names, no new dependencies, no wording change outside the two agenda strings. `DISCOVERY_PROMPTS` order and content are byte-identical, so the 29-05 PDF path and the venue/deck guards are unaffected.

## Sibling-owned failures

None. The one `tsc` failure during closing verification was in this plan's own new test file (fixed in `57922b1`). Lint shows 0 errors plus the 4 pre-existing warnings inside the untracked `convex/_generated/` directory (untouched, not mine). The full suite passed on the shared tree with sibling 29-08 already merged.

## Verification

- Targeted: `lib/call-agenda-view.test.ts`, `lib/call-agenda.test.ts`, `lib/call-visuals.test.ts`, `lib/discovery-checklist.test.ts`, `lib/discovery-prompts.test.ts`, `lib/next-question-agreement.test.ts` — 6 files, 56 tests, all pass.
- Non-owned pin: `lib/call-scene.test.ts` still passes unmodified (goal-only live line preserved).
- `npx tsc --noEmit --incremental false` — zero errors.
- `npm run lint` — 0 errors (4 pre-existing warnings in untracked `convex/_generated/`, untouched).
- Full `npm test` — 73 files, 999 tests, all pass.
- No convex or script changes, so no esbuild or dry runs per the plan. `npm run build` not run (shared `.next`; orchestrator's gate).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- GAP-06 room and wording parts complete: fallback beats wiring, topics-noted copy on both surfaces, and index-level deck/agenda agreement with the derivation as the single source of truth.
- Consumers to know: deck live line for a checklist index is `deckLivePrompt(index)`; the tables `CHECKLIST_PROMPT_INDEX` / `PROMPT_CHECKLIST_INDEX` are the contract — extend both together if the checklist ever grows past 8.
- No blockers. No `TODO`, `FIXME`, or stub introduced; every screen string remains BANNED-guarded through the existing `cleanBeat`/`sceneIsSafe` paths.

---
*Phase: 29-milestone-audit-gap-closure*
*Completed: 2026-10-12*
