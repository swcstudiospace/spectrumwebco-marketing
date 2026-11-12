---
phase: aimee-35-hindsight-call-memory-writer
plan: 1
subsystem: hindsight-memory
tags: [convex, hindsight, memory, tavus, vitest, convex-test]
requires: []
provides:
  - convex/lib/hindsight.ts shared helper (HINDSIGHT_BANKS, hindsightConfig, callNotes, retainNotes, recallNotes, failureReason, isTransientHindsightFailure)
  - convex/memory.ts writer (internalQuery notes, internalAction remember, RETAIN_RETRY_MS) scheduled once per intro call from meetings:tavusEvent
  - memoryOff switch in convex/lib/tavus.ts used at both participant_tags sites and in memory:notes
affects: [aimee-35-02 recall route on recallNotes, draft:visitorTag gate and docs]
actuals:
  tokens: 28000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [scheduled-action writer decoupled from email path, document_id upsert idempotency, closed-set failure logging, single transient retry, fake-Hindsight round trip]
key-files:
  created: [convex/lib/hindsight.ts, convex/lib/hindsight.test.ts, convex/memory.ts, convex/memory.test.ts]
  modified: [convex/lib/tavus.ts, convex/lib/tavus.test.ts, convex/meetings.ts, convex/meetings.test.ts]
key-decisions:
  - "Tag is computed inside memory:notes so the action, its args and its logs never carry the visitor email (D-06)"
  - "Retain is synchronous with AbortSignal.timeout(60_000) and timestamp unset; document_id call-<meetingId> makes retries and duplicates upserts (D-05)"
  - "Failure logs carry only { id, reason } from the closed set; res.text() is never read because a 422 echoes the note text (D-10)"
  - "At most one retry per call after RETAIN_RETRY_MS on transient reasons only; the action never throws and never patches the meeting (D-11, D-12)"
requirements-completed: [FIX-05, FIX-06]
coverage:
  - id: T1
    description: "End-to-end intro-call note retain with tag, document_id and unset timestamp"
    requirement: "FIX-05"
    verification:
      - kind: unit
        ref: "npx vitest run convex/memory.test.ts (first transcription_ready plus finishAllScheduledFunctions yields one POST per surviving bank with Bearer auth, participantTag tags, call-<id> document_id, unset timestamp, no @ or visitor name, no splitA or observedOnScreen text)"
        status: pass
    human_judgment: false
  - id: T2
    description: "Note builder purity, recall helper and memory switch"
    requirement: "FIX-05"
    verification:
      - kind: unit
        ref: "npx vitest run convex/lib/hindsight.test.ts convex/lib/tavus.test.ts (bank split, banned/empty/email drops, empty draft to [], no BANNED match, any_strict with tag filter, two-result 500-char caps, bad_response, config dormancy, memoryOff exact-off only)"
        status: pass
    human_judgment: false
  - id: T3
    description: "Failure logging, single retry, dormancy and schedule guards"
    requirement: "FIX-06"
    verification:
      - kind: unit
        ref: "npx vitest run convex/memory.test.ts convex/meetings.test.ts (503 logs status_503 with one retry, 401 logs with none, timeout maps with retry, memory-off and blank-env dormancy, duplicate and voice schedule nothing, non-blocking recap, Ada/Grace tag isolation with stranger null, no log leakage)"
        status: pass
    human_judgment: false
duration: 60min
completed: 2026-10-13
status: complete
---

# Phase 35 Plan 01: Hindsight Call Memory Writer Summary

**Cleaned draft-card beats retained under the visitor tag from a scheduled Convex action, with closed-set failure logging, one transient retry, and a memory switch that keeps everything dormant — proven end to end through a fake-Hindsight round trip.**

## Tracer: end-to-end intro-call note retain, one path only (D-01, D-03, D-04, D-05, D-06)

- `convex/lib/hindsight.ts` (new): `HINDSIGHT_BANKS` moved verbatim from the recall route plus the `HindsightBank` tuple-plus-type, `hindsightConfig` with the blank-safe trim and trailing-slash strip returning null when either value is missing, `callNotes` splitting the six D-03 beats across the two banks under the fixed D-04 headers and labels with `cleanBeat` plus whole-beat email-shape drop, `retainNotes` posting one synchronous item per bank with Bearer key, `tags: [tag]`, `document_id` and `timestamp: "unset"` behind `AbortSignal.timeout(60_000)` without ever throwing, `failureReason` mapping a Response to `status_<code>`, TimeoutError/AbortError to `timeout` and anything else to `network`, `isTransientHindsightFailure` for the D-11 set, and `recallNotes` keeping the 4 s abort, `types`, `tags` plus `any_strict`, the two-result and 500-character caps, the tags-includes-tag keep rule and `bad_response` on unparseable JSON.
- `convex/memory.ts` (new): `internalQuery notes` returning null when `memoryOff()`, no meeting, no email or no surviving beats, else `{ tag, items }` with the tag computed inside the query; `internalAction remember` checking config first, retaining per bank, logging `hindsight retain failed` with `{ id, reason }` per failed bank, scheduling one retry after exported `RETAIN_RETRY_MS = 5 * 60_000` on transient reasons only at attempt 0, always returning null without patching the meeting. Builders imported from `./lib/fn`, refs via `makeFunctionReference`.
- `convex/lib/tavus.ts`: `memoryOff` added beside `tavusReady`/`voiceReady`, used at both `participant_tags` sites.
- `convex/meetings.ts`: `remember` ref entry added; the meet `transcription_ready` branch schedules `memory:remember` with `{ id }` on first arrival only (`!meeting.transcript`), after the transcript patch. The voice branch is untouched.
- `convex/memory.test.ts` (new): seeded intro meeting plus `finishAllScheduledFunctions` proves one POST per surviving bank with the exact retain shape and no `@`, visitor name, `splitA` or `observedOnScreen` text.

## Task 2: Note builder purity, recall helper and memory switch (D-03, D-04, D-07, D-09, D-13)

- `convex/lib/hindsight.test.ts` (new): bank split with headers and labels, banned/empty/email beats dropped whole, bank with no surviving beat yields no item, empty draft yields `[]`, no `BANNED` match in any output, `failureReason` closed-set mapping, transient-set membership, config null cases, retain POST shape and throw-free failure mapping, recall `any_strict` request with tag-only keeps, caps and `bad_response`.
- `convex/lib/tavus.test.ts`: `memoryOff` is true only for exact `"off"` (`OFF`, blank and unset are false); the existing `participant_tags` omission cases keep pinning both call sites.

## Task 3: Failure logging, single retry, dormancy and schedule guards (D-07, D-10, D-11, D-12)

- `convex/memory.test.ts`: 503 logs exactly `hindsight retain failed` with `{ id, reason: "status_503" }` and produces exactly one retry (two retain POSTs total, then silence); 401 logs once with no retry; TimeoutError maps to `timeout` with a retry; `TAVUS_MEMORY=off`, blank URL and blank key each produce zero Hindsight fetches and zero error logs; duplicate `transcription_ready` and the voice branch schedule nothing; `tavusEvent` returns its recap decision with zero Hindsight fetches before scheduled functions run, a failing Hindsight leaves recap fields untouched and the action resolves null; the fake-Hindsight round trip returns only Ada's note for Ada's tag, only Grace's for Grace's, and null for a stranger, with every recall sending `any_strict`; serialised logs carry no email, tag, bank, URL or note text.
- `convex/meetings.test.ts`: `"./memory.ts"` added to the convex-test module glob so the scheduled `memory:remember` resolves; `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` deleted in `beforeEach` so the existing suite stays hermetic and the writer stays dormant there.

## Deviations

- **Mis-anchored test edit, caught and repaired:** a narrowing follow-up edit to the round-trip assertions anchored to stale line numbers and overwrote the blank-URL dormancy block. The damage was spotted on the next read, the dormancy block was restored verbatim, and the narrowing was re-applied at the correct lines. Both regions were re-read after repair. No source file was affected.
- **`memoryOff` versus the no-tiny-functions rule:** the one-expression helper is kept because the plan mandates lockstep behaviour at four call sites (both `participant_tags` sites, `memory:notes`, and plan 02's `draft:visitorTag`), which is an explicitly allowed case.
- **None other — plan executed as written.** No new dependency; `package.json` and the lockfile untouched. No live provider calls; all Hindsight traffic stays behind the stubbed fetch with an in-memory fake. No price, date, effort or team-size wording on any touched surface. Tests prove behaviour, never source text.

## Verify commands for the orchestrator

- `npx vitest run convex/memory.test.ts`
- `npx vitest run convex/lib/hindsight.test.ts convex/lib/tavus.test.ts`
- `npx vitest run convex/memory.test.ts convex/meetings.test.ts`
- Gates owned by the orchestrator: `tsc`, lint, full suite, build, harness.
