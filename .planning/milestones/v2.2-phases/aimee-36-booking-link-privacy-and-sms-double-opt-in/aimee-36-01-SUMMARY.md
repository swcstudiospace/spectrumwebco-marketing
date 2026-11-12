---
phase: aimee-36-booking-link-privacy-and-sms-double-opt-in
plan: aimee-36-01
subsystem: sms-consent-state-machine
tags: [convex, sms, double-opt-in, booking-privacy, quiet-hours, vitest, convex-test]
requires: []
provides:
  - smsConsents pending/confirmed/stopped state with confirmedAt, optinDueAt, optinSentAt, optinCount and pendingMeetings
  - smsAllowed fail-closed predicate shared by the Convex sweep and every later sender
  - sms:requestOptin and sms:confirmOptin mutations plus markOptinSent and releaseOptin bookkeeping
  - meetings:book existing flag and the optin-sms and invite-sms notify kinds
  - convex-test suites pinning the state machine, night windows, STOP stickiness and repeat vectors
affects: [aimee-36-02 site-side senders and routes reading consentFor confirmedAt plus optinDueAt plus optinSentAt plus pendingMeetings and calling requestOptin, confirmOptin, markOptinSent, releaseOptin and recordStop]
actuals:
  tokens: 15000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [guarded mutation plus by_phone upsert, write-then-schedule through a local makeFunctionReference, structural predicate parameter keeping a shared module import-free, claim-then-confirm-or-release reuse]
key-files:
  created: []
  modified: [convex/schema.ts, convex/lib/sms.ts, convex/sms.ts, convex/meetings.ts, convex/sms.test.ts, convex/meetings.test.ts]
key-decisions:
  - "smsAllowed requires a numeric confirmedAt, so legacy rows carrying kinds but no confirmedAt fail closed with no migration"
  - "requestOptin reads meetings.phone and meetings.smsOptIn from the row and takes only meetingId, so a repeat caller cannot divert the link text to their own number"
  - "The only stopped:false write left in convex/ is the fresh-row insert; requestOptin checks stopped before any write and confirmOptin ignores YES after STOP"
  - "confirmOptin falls back to now when nextSmsWindow returns null, while requestOptin holds with none; the notify send path re-checks quiet hours"
  - "sms.test.ts seeds meetings with t.run ctx.db.insert instead of meetings:book to avoid the Tavus room module graph"
requirements-completed: [FIX-07, OPTIN-02, OPTIN-03, OPTIN-04, OPTIN-05]
coverage:
  - id: T1
    description: "Consent fields, shared predicate, widened read and the sweep fail-closed gate"
    requirement: "OPTIN-04"
    verification:
      - kind: unit
        ref: "npx vitest run convex/meetings.test.ts (legacy row with kinds but no confirmedAt schedules no plan-sms; same row with confirmedAt does; quiet-hours hold still applies)"
        status: pass
    human_judgment: false
  - id: T2
    description: "requestOptin and confirmOptin mutations with the booking-privacy Convex edits"
    requirement: "FIX-07, OPTIN-02, OPTIN-03, OPTIN-05"
    verification:
      - kind: unit
        ref: "npx vitest run convex/meetings.test.ts (scheduled and Start-now repeats return existing true with the same id; a different email books fresh)"
        status: pass
    human_judgment: false
  - id: T3
    description: "Convex suites for the state machine, the repeat flag and the fixtures"
    requirement: "FIX-07, OPTIN-02, OPTIN-03, OPTIN-05"
    verification:
      - kind: unit
        ref: "npx vitest run convex/sms.test.ts convex/meetings.test.ts (every requestOptin branch, every confirmOptin branch, both night windows, STOP stickiness, both repeat vectors, consentFor read-back; no sms:recordConsent reference)"
        status: pass
    human_judgment: false
---

# Phase 36 Plan 01: Convex Consent State Machine Summary

The Convex half of booking-link privacy and SMS double opt-in: pending versus
confirmed versus stopped consent rows, the request and confirm mutations, and
the `existing` flag that lets the route withhold the card link.

## Tasks completed

**Task 1 — Consent fields, shared predicate, widened read and one gate.**
`convex/schema.ts` gains the five optional `smsConsents` fields
(`confirmedAt`, `optinDueAt`, `optinSentAt`, `optinCount`, `pendingMeetings`)
with `consentedAt` still required and the `by_phone` index unchanged.
`convex/lib/sms.ts` now carries `normalizeAuMobile` and `sydneyHour` moved
verbatim from `convex/meetings.ts` (export added, locals deleted, import
extended), the quiet-hour and opt-in limit constants, `nextSmsWindow` and the
structural `smsAllowed` predicate, with zero import statements.
`convex/sms.ts` `consentFor` returns `confirmedAt`, `optinDueAt`,
`optinSentAt` and `pendingMeetings`. The sweep plan leg gates on
`smsAllowed(consent, "plan")`.
Seven send-expecting fixtures in `convex/meetings.test.ts` gain
`confirmedAt`, plus a new case proving a kinds-but-unconfirmed row schedules
nothing.

**Task 2 — requestOptin and confirmOptin mutations with the booking-privacy
Convex edits.** `recordConsent` deleted from `convex/sms.ts`. `requestOptin`
takes only `{ secret, meetingId }`, reads the stored phone, and returns
`none` / `stopped` / `invite` / `pending` / `capped` / `request` per D-05,
scheduling through a local `makeFunctionReference` to `meetings:notify` —
`convex/meetings.ts` is never imported. `confirmOptin` patches
`confirmedAt = consentedAt = now`, unions `invite` and `plan`, zeroes the
count, clears `pendingMeetings` and schedules `invite-sms` per pending id;
expired, stopped, already-confirmed and missing rows write nothing.
`markOptinSent` and `releaseOptin` cover the send-time bookkeeping.
`meetings:book` returns `existing: created.existing === true`; the `notify`
validator and the `ref.notify` type both accept `optin-sms` and `invite-sms`.
Repeat tests assert `existing: true` with the same id for both vectors and a
fresh meeting for a different email.

**Task 3 — Convex suites for the state machine, the repeat flag and the
fixtures.** `convex/sms.test.ts` globs `./sms.ts`, `./meetings.ts` and
`./lib/*.ts`, stubs `fetch` for `/api/meetings/notify`, seeds meetings with
`t.run` inserts, drops every `recordConsent` case and adds `requestOptin`
(none / stored-phone / stopped / invite / pending / capped / midday request /
both night windows / read-back), `confirmOptin` (success / expired-stopped-
confirmed-missing / second-YES idempotence) and mark/release suites.

## Deviations from Plan

### Auto-fixed Issues

None — plan executed as written.

### Edit repairs (no behaviour change)

Two `edit`-tool range mistakes damaged a file each and were repaired inline,
re-reading the region after every edit per the executor contract:

1. Deleting the moved `normalizeAuMobile` / `sydneyHour` locals in
   `convex/meetings.ts` swallowed the `export const status = action({` opener;
   restored on the next edit and verified the region reads cleanly.
2. Adding `existing` to the `book` return landed after the object's closing
   `};`; moved inside on the next edit and verified.
3. Inserting the new unconfirmed-row sweep case split the following test's
   `it(...)` line from its body; rejoined with CUT/PUT and verified both
   tests read whole.

All three files parse afterwards (esbuild single-file transform, not a gate).
No tests, type-checks, lint, build or commits were run; those belong to the
orchestrator.

## Verify commands (orchestrator-owned)

- `npx vitest run convex/meetings.test.ts`
- `npx vitest run convex/sms.test.ts convex/meetings.test.ts`

## Greptile fixes (PR #30)

P1: confirmOptin starts the YES window at optinSentAt with fallback to
optinDueAt, so a YES counts when the sent mark was lost but the due time
is inside the window; every other condition stands. markOptinSent is
unchanged. New tests cover confirm-without-mark and ignore-past-due.
P2: the re-request hold runs from optinSentAt once sent, optinDueAt only
while unsent, so a late text earns its full 24 h; new test refuses a
re-request one second inside the new window. The sendOptinText per-due
duplicate check already matches this rule and stands. The MEETINGS-SETUP
IN-01 note now says an early YES counts, keeping the IN-03 ref note.

Greptile round 2: the window start is shared as current-sent-at-or-after-due
else due, so a stale sent mark neither starts the window nor lifts the hold;
confirm also requires now at or after the start, ignoring a late YES to an
old message while the new request is unsent. New tests pin the night-due
hold and the old-YES ignore; the lost-mark confirm and late-send hold stand.

Greptile round 3: the window start splits by use. The hold keeps
current-sent-or-due; confirm uses current-sent, else due only while no
earlier send exists, so a late YES to an expired text cannot confirm an
unmarked newer request. New test pins the ignore with no writes and no
schedule; lost-mark, current-mark, hold and old-YES cases stand. Operator
note covers the unmarked-request wait.
