---
phase: aimee-33-v2-0-debt-closure
plan: 1
subsystem: meetings-lifecycle
tags: [convex, tavus, lease, voice-recap, booking, notify, vitest, convex-test]
requires: []
provides:
  - roomClaimedAt single-lease conversation guard shared by claimSummon, claimRoom, finishSummon, saveRoom and the sweep
  - voice recap two-step flow with voiceRecapDueAt, voiceRecapAttempts and the voice-recap notify kind
  - dead booking contract removal (roomUrl, meetUrl, confirmed kind, mailMeetingLink)
affects: [aimee-33-04 schema-coexistence read of voiceRecapDueAt and voiceRecapAttempts]
actuals:
  tokens: 12000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [timestamp lease guards, first-writer-wins conversation id, bounded sweep fallback legs, kind-dispatched notify route]
key-files:
  created: []
  modified: [convex/meetings.ts, convex/room.ts, convex/schema.ts, convex/meetings.test.ts, app/api/meetings/route.ts, app/api/meetings/route.test.ts, components/booking/BookingFlow.tsx, lib/mailers.tsx, lib/meeting-confirmed-email.test.ts, app/api/meetings/notify/route.ts, app/api/meetings/notify/route.test.ts, lib/meetings.ts, app/api/tavus/webhook/route.test.ts]
key-decisions:
  - "roomClaimedAt is the single conversation-creation lease for both summon and visitor join, gated by ROOM_LEASE_MS, with the visitor's room winning every race"
  - "Voice transcription_ready mirrors the meet branch exactly: sends when the analysis is already stored and claimable, otherwise arms voiceRecapDueAt without sending"
  - "voiceRecapDueAt is armed whenever unset on transcription_ready, including on the sending path, so a failed claimed send stays sweep-retryable"
  - "The sweep voice leg scans the same completed list as the meet leg and dispatches the new voice-recap kind with no attendee PDF"
  - "The removed confirmed kind is rejected with 400 like any unknown kind; MeetingConfirmed stays as the booking no-cardUrl fallback"
requirements-completed: [DEBT-01, DEBT-04, DEBT-05, DEBT-06]
coverage:
  - id: T1
    description: "Single-conversation lease with visitor-wins races across claimSummon, claimRoom, finishSummon, saveRoom and the sweep"
    requirement: "DEBT-01"
    verification:
      - kind: unit
        ref: "npx vitest run convex/meetings.test.ts (five race cases: join-then-summon skipped, summon-then-join pending, lease-expiry recovery, finishSummon-after-saveRoom keeps visitor id, live-lease sweep summons zero)"
        status: pass
    human_judgment: false
  - id: T2
    description: "Dead roomUrl, meetUrl, confirmed kind and mailMeetingLink removed with behaviour-preserving ICS and owner-issue paths"
    requirement: "DEBT-04, DEBT-05"
    verification:
      - kind: unit
        ref: "npx vitest run app/api/meetings/route.test.ts app/api/meetings/notify/route.test.ts lib/meeting-confirmed-email.test.ts (cardUrl-only reply, issue on error, ICS attached, confirmed returns 400)"
        status: pass
    human_judgment: false
  - id: T3
    description: "Voice recap two-step flow proven in both arrival orders with a bounded transcript-only fallback and no duplicate send"
    requirement: "DEBT-06"
    verification:
      - kind: unit
        ref: "npx vitest run convex/meetings.test.ts app/api/meetings/notify/route.test.ts app/api/tavus/webhook/route.test.ts (transcript-first arms without sending, analysis-first sends at once, sweep fallback bounded at 6, failed claimed send released and re-claimed by the sweep, late recap stays duplicate)"
        status: pass
    human_judgment: false
duration: 45min
completed: 2026-10-12
status: complete
---

# Phase 33 Plan 01: Meetings Lifecycle Debt Closure Summary

**One paid Tavus conversation per meeting via a shared lease, dead booking/notify contract deleted, and a voice recap that mirrors the meet channel — all proven by rewritten race and recap tests.**

## Task 1: Single-conversation lease with visitor-wins races (D-01, D-02)

- `convex/meetings.ts`: `claimSummon` now returns null while the `roomClaimedAt` lease is live or `roomUrl` is set, and stamps `roomClaimedAt: now` with `status joining`, `joiningAt` and `attempts + 1` on claim (imports `ROOM_LEASE_MS` from `./lib/room`). `finishSummon` never overwrites a different stored `tavusConversationId` (no-ops, clears its lease) and clears the lease on both the success patch and the error path. The sweep `due` loop skips rows with a live lease before scheduling a summon.
- `convex/room.ts`: `claimRoom` returns `pending` when `status === "joining"` with a live lease (explicit D-01 rule beside the existing general lease line); `saveRoom` keeps storing the visitor conversation and clearing the lease, now with a visitor-wins comment.
- `convex/meetings.test.ts`: `installFetch` numbers conversation ids per successful call (`conv1`, `conv2`, …; failed attempts consume no id) with a per-test reset. Rewrote the live-claim test to join-then-summon-skipped with no new Tavus call plus lease-expiry recovery opening the meeting's one room (`conv1`). Added summon-then-join pending, finishSummon-after-saveRoom keeping the visitor id with a cleared lease, and live-lease sweep summoning zero.

## Task 2: Remove dead booking contract and unreachable notify kind (D-03, D-04)

- `app/api/meetings/route.ts`: `roomUrl` gone from the `Booked` type, the visitor/owner mail props, the owner `issue` condition (`result.error` alone) and the reply body (still `cardUrl`, `when`, `status`, `message`).
- `components/booking/BookingFlow.tsx`: `meetUrl` gone from `Result`, `readBookingResult` and state; the done card already keyed on `cardUrl` only.
- `lib/mailers.tsx`: `mailMeeting` takes `Omit<MeetingConfirmedProps, "roomUrl">`, ICS condition reduced to `mode scheduled && ics`; `mailMeetingLink` deleted. The `MeetingConfirmed` template itself is untouched as the no-cardUrl fallback.
- `convex/meetings.ts` + `app/api/meetings/notify/route.ts`: `confirmed` removed from both Convex notify unions and from the route guard/branch (plus the now-unused `cardPath`, `mailMeetingLink` imports and `when`); the `mailMeetingIssue` fallback is the `failed` handler.
- Tests: new booking-contract block (cardUrl-only reply, issue on error, ICS attached for scheduled), `mailMeeting` fixtures free of `roomUrl` plus an ICS-attachment case, and `confirmed` returning 400 without calling any mailer.
## Task 3: Voice recap two-step flow mirroring the meet channel (D-05)

- `convex/meetings.ts`: voice `transcription_ready` stores the transcript, sends straight away only when the analysis (`voiceRecap` or `voiceRecapError`) is already stored and claimable, otherwise arms `voiceRecapDueAt = now + RECAP_WAIT_MS` only if unset without sending. `recap_ready` send-when-transcript-present-and-claimable is unchanged. New sweep voice leg over the same `completed` list dispatches the new `voice-recap` notify kind, bounded by `MAX_RECAP_ATTEMPTS` through `voiceRecapAttempts`.
- `convex/schema.ts` (+ `MeetingDoc` and test `Doc` mirrors): optional `voiceRecapDueAt` and `voiceRecapAttempts`.
- `app/api/meetings/notify/route.ts`: `voice-recap` branch calls `sendVoiceRecap` alone (no attendee PDF) with a `voiceRecapSentAt` short-circuit. The Tavus webhook route needed no code change (already keys on `out.recap`).
- `lib/meetings.ts`: stale sweep comment reworded (sweep now retries voice recaps too).
- Tests: transcript-first arms without sending and holds retries, analysis-first sends at once, `recap_ready` after transcript sends once, failed claimed send released (stale claim kept, own claim handed back) and re-claimed by the sweep fallback, late recap after send stays duplicate, sweep fallback sends through `voice-recap` bounded at 6 attempts and stops after the sent marker, error-first ordering unchanged. Webhook voice case now posts the recap event. Notify tests cover `voice-recap` solo send, no-PDF isolation and the sent short-circuit.

## Deviations

- **Notify-union single edit:** the `ref.notify` and `notify` args unions were updated once to `failed | recap | voice-recap | attendee-pdf | plan-sms`, covering the D-04 removal and the D-05 addition together instead of two sequential edits. Same end state the plan required.
- **Due-date arming on the sending path:** CONTEXT arms `voiceRecapDueAt` "otherwise … without sending"; the implementation also stamps it (only if unset) when `transcription_ready` sends straight away, mirroring the meet branch's `recapDueAt` arming on send. Without this, a failed claimed send handed back by `releaseVoiceRecap` would have no due date and the sweep could never retry it. Pinned by the retried-transcript due-date assertion.
- **PATTERNS planner-note call on the error-first voice test:** the note predicted the `:1232` expectation becomes `recap: false`; CONTEXT D-05 (locked) says analysis-already-stored sends when claimable exactly like the meet branch, and `voiceRecapError` counts as analysed there. The test keeps `recap: true` per the locked decision.
- **Out of scope, left for its owner:** `MEETINGS-SETUP.md:272` still describes the old transcript-sends recap behaviour (PATTERNS row 10 assigns it to D-05/D-12; this plan's `files_modified` excludes docs, and the D-12/docs plan owns that file).
- **Gate fixes (post-wave):** restored the `startRoom, tavusReady, voiceReady` import in `convex/meetings.ts` that the lease-import edit had overwritten; kept the `ROOM_LEASE_MS` import alongside it. Kept the `releaseVoiceRecap` test declaration by adding a behavioural test (failed claimed voice send releases exactly its own claim, stale claim kept, sweep re-claims past the due date) instead of deleting it.

## Review fixes (WR-01, IN-01, IN-03)

- **WR-01 compare-and-clear leases:** `claimSummon` returns the stamped `roomClaimedAt`; `summonMeeting` passes it as `claimedAt` to both `finishSummon` calls. `finishSummon` (all three paths), `releaseRoom` and `saveRoom` clear the lease only when it still equals the caller's stamp, mirroring `releaseVoiceRecap`. `saveRoom` still always stores the visitor room (D-02 winner policy unchanged); only its lease clear is conditional. `finishSummon` return type stays total `{ retry }` on every path.
- **WR-01 visitor-path threading:** `claimRoom` returns `claimedAt` in the claimed `Brief`; `joinRoom` passes it to its `releaseRoom` (not-configured and start-failure paths) and `saveRoom` calls.
- **WR-01 bounded creation:** `startRoom` in `convex/lib/tavus.ts` (edited with Main's explicit clearance; no other plan touches it) passes `signal: AbortSignal.timeout(30_000)` to the Tavus fetch — well inside the 90 s lease, so a hung request fails and hands back exactly its own claim instead of outliving the lease.
- **WR-01 tests:** new "a stale summon failure never clears a newer attempt's lease" (stale error keeps the newer lease with a total `{ retry: true }`; mismatched `releaseRoom` keeps it, matching stamp clears it); visitor-wins test now threads stamps and pins a mismatched-stamp losing `finishSummon` no-op.
- **IN-03 (corrected, PR #29):** the content gate is now "anything the owner recap would render" — transcript turns, a stored recap, or any card field the email renders — instead of beats. `convex/lib/draft.ts` owns the shared `RECAP_CARD_KEYS` list plus `hasRecapCardContent`, and `lib/recap.ts` `cardFrom` builds from that list, so email and sweep can't drift. The earlier beat test now uses a rendered beat (`candidateArchitecture`); a new notes test pins preference/confirmation fallback.

## PR #29 review fixes

- **P1 uncertain creates:** `startRoom` tags `conversation_name` with a per-meeting marker (` · m:<id>`, name truncated under the 120 cap, legacy shape when no id) and throws distinct `tavus_timeout` on abort. New `roomUncertainAt` schema field; `markRoomUncertain` keeps the lease with existing attempt bounds and reschedules after `ROOM_LEASE_MS`; `clearRoomUncertain` plus success-store clears resolve it. Both claim paths reconcile via new `findRoom` (List Conversations `status=active&limit=50`, first name match): adopt with zero creates, create once on no match, create nothing on lookup failure (visitor answers pending). Tests: timeout keeps lease + flag with no early second create; summon and visitor adoption with zero creates; one create on no match; none on lookup failure; marker present and truncation-safe on long names.
- **P1 card content gate:** meet sweep leg skips only when no turns, no recap and `hasRecapCardContent` is false; voice leg unchanged. Callback paths unchanged.
- **P2 setup guide:** the voice-recap paragraph documents both arrival orders (analysis-first sends at once); the marker/`tavus_timeout`/`roomUncertainAt`/reconcile notes moved to the intro-room "Browser room" section explicitly scoped to `startRoom` (summon and visitor join), with a plain statement that the voice follow-up has no such protection.
- **W-B honest fallback:** `MeetingConfirmed` loses `roomUrl` and its branches; the no-cardUrl copy promises no follow-up link email (reply-to-email is the only action). Preview props trimmed (newsletter fixture untouched); email tests pin no room link and no follow-up promise in both modes.

## Verify commands for the orchestrator

- `npx vitest run convex/meetings.test.ts`
- `npx vitest run app/api/meetings/route.test.ts app/api/meetings/notify/route.test.ts lib/meeting-confirmed-email.test.ts`
- `npx vitest run convex/meetings.test.ts app/api/meetings/notify/route.test.ts app/api/tavus/webhook/route.test.ts`
- Gates owned by the orchestrator: `tsc`, lint, full suite, build, harness.
