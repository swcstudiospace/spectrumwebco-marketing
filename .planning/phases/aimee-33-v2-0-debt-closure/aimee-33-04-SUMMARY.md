---
phase: aimee-33-v2-0-debt-closure
plan: 4
subsystem: draft-card-and-hindsight-recall
tags: [convex, convex-test, draft-card, hindsight, tavus-tools, vitest]
requires: []
provides:
  - self-cleaning draft mutations with refusal parity and the stored checklistProgress path deleted end to end
  - secret-guarded visitorTag lookup beside meetingForVoice resolving both intro and voice conversation ids
  - visitor-tagged fail-closed Hindsight recall with blank-env dormancy
  - shared PREFERENCE_CHANNELS allowlist with isPreferenceChannel guard used by notePreference and the followup-preference route
affects: []
actuals:
  tokens: 0
  tasks: 2
  commits: 0
tech-stack:
  added: []
  patterns: [mutation-side cleanBeat refusal, secret-guarded convex lookup, fail-closed tool route, shared allowlist type guard]
key-files:
  created: []
  modified: [convex/draft.ts, convex/draft.test.ts, convex/schema.ts, convex/lib/draft.ts, lib/build-plan-pdf.tsx, app/api/tavus/tools/recall-hindsight/route.ts, app/api/tavus/tools/recall-hindsight/route.test.ts, .env.example, docs/ming/09-tools-slides-and-voice.md, app/api/tavus/tools/followup-preference/route.ts]
key-decisions:
  - "notePreference cleans windows with cleanBeat(TEXT_MAX) and refuses unknown channels through the shared PREFERENCE_CHANNELS guard, returning channel and storing nothing; the followup-preference route uses the same guard with unchanged visitor-facing behaviour"
  - "visitorTag returns the participantTag hash of the meeting email via byConversation, so both intro and voice conversation ids resolve; the address never leaves Convex and nothing new is logged"
  - "The recall route keeps the blank-safe env read and returns the existing FAIL line without fetch when no visitor resolves or Hindsight is unconfigured, so recall stays dormant in production"
  - "The live checklistProgress pure function and its callers stay untouched; only the stored draft.checklistProgress string path was deleted"
requirements-completed: [DEBT-07, DEBT-08]
coverage:
  - id: T1
    description: "Self-cleaning draft mutations with refusal parity and the dead checklist path deleted end to end"
    requirement: "DEBT-08"
    verification:
      - kind: unit
        ref: "npx vitest run convex/draft.test.ts (notePreference and observeScreen blocked, empty and missing refusals with publicCard unchanged; unknown channel refused with neither key stored; no checklist mutation and stored field rejected)"
        status: pass
    human_judgment: false
  - id: T2
    description: "Visitor-scoped fail-closed Hindsight recall with blank-env dormancy"
    requirement: "DEBT-07"
    verification:
      - kind: unit
        ref: "npx vitest run convex/draft.test.ts app/api/tavus/tools/recall-hindsight/route.test.ts (same-tag determinism through either conversation id; unresolvable conversation returns FAIL with no fetch; body carries the tag with any_strict and no address)"
        status: pass
    human_judgment: false
status: complete
---

# Phase 33 Plan 04: Draft Cleanup and Hindsight Scoping Summary

## One-liner

Draft mutations self-clean with refusal parity and the dead checklist path is deleted end to end; Hindsight recall resolves the visitor tag and fails closed without fetch.

## Key files

**Created:** none.

**Modified:**
- `convex/draft.ts` — `notePreference` and `observeScreen` apply `cleanBeat` with refusal returns; `noteChecklist` deleted; `PUBLIC_KEYS` loses `checklistProgress`; new secret-guarded `visitorTag` query beside `meetingForVoice`.
- `convex/draft.test.ts` — `noteChecklist` reference and store/expose test removed; refusal cases for `notePreference` and `observeScreen` (blocked, empty, missing, publicCard unchanged); `visitorTag` determinism and null/unauthorized cases.
- `convex/schema.ts` — `draft.checklistProgress` field removed.
- `convex/lib/draft.ts` — `DraftCard.checklistProgress` member, `readbackSay` bit and `buildPlanPdfLines` beats entry removed.
- `lib/build-plan-pdf.tsx` — `draftBeats` no longer reads `draft.checklistProgress`; live `checklistProgress` pure-function import and calls at :12, :122, :232 untouched.
- `app/api/tavus/tools/recall-hindsight/route.ts` — resolves `draft:visitorTag` before any fetch, returns the existing FAIL line without calling Hindsight when no visitor resolves, sends `tags: [tag]` with `tags_match: "any_strict"`.
- `app/api/tavus/tools/recall-hindsight/route.test.ts` — `convexCall` mock wired; no-fetch FAIL case for unresolvable conversations; body asserts the tag plus `any_strict` and no `@`; price refusal retained.
- `.env.example` — Hindsight comment reworded to optional with recall dormant until a writer exists; values stay blank.
- `docs/ming/09-tools-slides-and-voice.md` — recall sentence gains the visitor-tag filter and no-visitor-match clauses.

## Key decisions

- `notePreference` cleans `windows` with `cleanBeat(text, TEXT_MAX)` and refuses unknown channels itself through the shared `PREFERENCE_CHANNELS` guard in `convex/lib/draft.ts`, storing nothing; the followup-preference route uses the same guard and keeps its own cleaning for the spoken reply per D-17.
- `visitorTag` returns `{ tag }` from `participantTag(meeting.email)` via the existing `byConversation` helper, so both intro and voice conversation ids resolve; the address never leaves Convex and nothing new is logged (only `loadTool`'s existing `{ name, error }`).
- The recall route keeps the blank-safe env read; with blank env it returns FAIL before or without fetch, so recall stays dormant in production.
- The live pure function `checklistProgress` in `lib/discovery-checklist.ts` and its callers (`build-plan-pdf`, plan.pdf route, mailers, call-agenda) are untouched — only the stored `draft.checklistProgress` string path was deleted.

## Deviations

None — plan executed exactly as written. Two self-caught edit slips were fixed inline before finishing (a dropped `call` helper in the recall test and a dropped `HINDSIGHT_API_KEY=` line plus its blank line in `.env.example`); both were restored and re-read, so the final diff touches only the comment in `.env.example`.

## Verify commands (from the plan; orchestrator runs the gates)

- `npx vitest run convex/draft.test.ts`
- `npx vitest run convex/draft.test.ts app/api/tavus/tools/recall-hindsight/route.test.ts`

The executor ran no tests, type-checks, lint, build or harness per the assignment contract.

## Acceptance check

- Banned windows and observation text return `ok: false` with reason and leave `publicCard` unchanged; clean windows and observations store as before; no `noteChecklist` mutation or `checklistProgress` member remains; the PDF input type compiles without the field.
- Unresolvable conversations return FAIL with no fetch call; resolvable ones send the deterministic visitor tag with `any_strict`; the same email derives the same tag through either conversation id; the address never appears in logs; recall stays dormant on blank env.

## Validation fixes

- Gate fix: restored the dropped `if (!memory) return speak({ ok: false, reason: "empty", say: FAIL });` guard in `app/api/tavus/tools/recall-hindsight/route.ts` POST (the same replace-instead-of-insert slip as before). Full handler and test file re-read; no other dropped lines.
- Nyquist DEBT-08 gap: `notePreference` stored the model-supplied `channel` verbatim, so a probe channel of `"$50 fixed price"` was stored as `preferredContact`. Fix: new shared `PREFERENCE_CHANNELS` (`email`, `phone`, `video`) plus `isPreferenceChannel` type guard in `convex/lib/draft.ts`, used by both `notePreference` (returns `{ ok: false, reason: "channel" }`, stores nothing) and the followup-preference route (visitor-facing behaviour unchanged). Test added: probe channel refused with the card left without `preferredContact`/`preferredTimes`; `video` stored.
