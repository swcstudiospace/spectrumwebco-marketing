---
phase: 29-milestone-audit-gap-closure
plan: 29-03
subsystem: sms
tags: [sms, consent, opt-in, convex, tavus-tools, vitest]

# Dependency graph
requires:
  - phase: 29-milestone-audit-gap-closure
    provides: D-01/D-02 token design from 29-08 (single-parameter texts, expanded-form budgets, signed inbound webhook); confirmed draft field from 29-05
  - phase: 29-milestone-audit-gap-closure
    provides: 29-05 cross-plan need (Meeting draft gains confirmed, recap drops its local extension)
provides:
  - Per-booking smsOptIn stored on meetings with latest-checkbox-wins repeat handling
  - smsOptIn requirement in sendPlanLinkText, the sweep plan-sms leg and the in-call sms-plan via meetings:get
  - sms-card/sms-deck deleted from SMS_KINDS, lib/sms.ts and all tests
  - claimBuildPlanPdf duplicate answer on sent_unconfirmed
affects: [29-07]

# Actuals (#2632)
actuals:
  tokens: 9400
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns: [per-booking opt-in stored beside sticky per-number consent, in-call consent read through meetings:get per T6]

key-files:
  created: []
  modified: [app/api/meetings/route.ts, app/api/meetings/route.test.ts, convex/schema.ts, convex/meetings.ts, convex/meetings.test.ts, lib/meetings.ts, lib/meetings-attendee.test.ts, lib/recap.ts, lib/sms.ts, lib/sms.test.ts, app/api/tavus/tools/send-resource/route.ts, app/api/tavus/tools/send-resource/route.test.ts]

key-decisions:
  - "D-03: this booking's checkbox is stored as meetings.smsOptIn and required by every plan-text path"
  - "D-04: sms-card and sms-deck removed from the route kinds, the library and all tests"
  - "D-07: claimBuildPlanPdf answers duplicate on sent_unconfirmed"

patterns-established:
  - "Optional Convex booleans read as not opted in when absent, so pre-change rows fail closed with no migration"
  - "Repeat-booking early returns patch the latest explicit boolean in both directions"

requirements-completed: [GAP-03, GAP-05]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Booking checkbox forwarded as an explicit boolean into meetings:book and stored as meetings.smsOptIn, latest checkbox winning on repeat booking in both directions"
    requirement: "GAP-03"
    verification:
      - kind: unit
        ref: "app/api/meetings/route.test.ts#forwards the checkbox as an explicit boolean into meetings:book"
        status: pass
      - kind: unit
        ref: "convex/meetings.test.ts#stores this booking's SMS opt-in through book, checked and unchecked"
        status: pass
      - kind: unit
        ref: "convex/meetings.test.ts#takes the latest checkbox on a repeat booking in both directions"
        status: pass
    human_judgment: false
  - id: D2
    description: "Post-call plan text, its sweep retry and the notify plan-sms kind refuse without meeting.smsOptIn true"
    requirement: "GAP-03"
    verification:
      - kind: unit
        ref: "lib/meetings-attendee.test.ts#refuses the text without this booking's opt-in and keeps the email result"
        status: pass
      - kind: unit
        ref: "convex/meetings.test.ts#sweep never schedules a plan text without this booking's opt-in"
        status: pass
    human_judgment: false
  - id: D3
    description: "In-call sms-plan requires smsOptIn through meetings:get; sms-card and sms-deck answer the unknown-kind path"
    requirement: "GAP-03"
    verification:
      - kind: unit
        ref: "app/api/tavus/tools/send-resource/route.test.ts#refuses sms-plan without this booking's opt-in and never claims"
        status: pass
      - kind: unit
        ref: "app/api/tavus/tools/send-resource/route.test.ts#answers the removed sms-card and sms-deck kinds on the unknown-kind path"
        status: pass
    human_judgment: false
  - id: D4
    description: "smsCardLinkText and smsDeckText deleted from lib/sms.ts with their tests; grep-clean across lib, app, convex and components"
    requirement: "GAP-03"
    verification:
      - kind: other
        ref: "grep -rn smsCardLinkText|smsDeckText over lib app convex components returns nothing"
        status: pass
    human_judgment: false
  - id: D5
    description: "claimBuildPlanPdf answers duplicate on sent_unconfirmed so a retry falls through to the link text instead of resending"
    requirement: "GAP-05"
    verification:
      - kind: unit
        ref: "convex/meetings.test.ts#records a landed-but-unconfirmed send so the sweep never resends it"
        status: pass
    human_judgment: false
  - id: D6
    description: "Meeting draft type carries confirmed and lib/recap.ts reads it through the shared type with no local extension"
    requirement: "GAP-05"
    verification:
      - kind: unit
        ref: "lib/recap.test.ts (full suite passes with the extension removed)"
        status: pass
    human_judgment: false

# Metrics
duration: 15min
completed: 2026-10-12
status: complete
---

# Phase 29 Plan 03: Per-Booking Plan-Text Consent Summary

**Booking checkbox stored as meetings.smsOptIn and required by every plan-text path, card/deck kinds deleted everywhere, and Build Plan claims answering duplicate on sent_unconfirmed**

## Performance

- **Duration:** 15 min
- **Started:** 2026-10-12T06:15:40Z
- **Completed:** 2026-10-12T06:31:00Z
- **Tasks:** 3
- **Files modified:** 12

## Accomplishments

- Booking route forwards this request's checkbox as an explicit boolean `smsOptIn` into `meetings:book`; `meetings.smsOptIn` is `v.optional(v.boolean())` and is stored via the existing create spread with no extra line
- Repeat booking of the same person and slot patches the latest checkbox true or false when it differs; pre-change rows carry no field and read as not opted in
- `sendPlanLinkText` refuses without `m.smsOptIn === true` on the fresh snapshot, which the notify `plan-sms` kind inherits; the sweep plan-sms leg holds beside the stored-consent pre-check without consuming an attempt; the in-call `sms-plan` reads the flag through `meetings:get` per T6 and refuses without it
- `sms-card` and `sms-deck` deleted from `SMS_KINDS`; `smsCardLinkText` and `smsDeckText` deleted from `lib/sms.ts` with their imports and test cases; both kinds now answer the unknown-kind path (`ok false, reason kind, SAY.sendUnknown`)
- `claimBuildPlanPdf` returns `{ claimed: false, duplicate: true, claimedAt: 0 }` when `buildPlanPdfError === "sent_unconfirmed"`, so a retry falls through to the link text (which sent_unconfirmed earned) instead of resending the landed email
- `Meeting["draft"]` in `lib/meetings.ts` gains `confirmed?: string`; `lib/recap.ts` drops the `DraftWithConfirmation` extension and reads `meeting.draft.confirmed` through the shared type (29-05 cross-plan need, no behaviour change)

## Task Commits

Each task was committed atomically:

1. **Task 1: Tracer: checkbox from the booking route to the stored meeting to the plan-text gate** - `5f108fb` (fix)
2. **Task 2: Sweep gate, sent_unconfirmed claim, card/deck deletion, and in-call sms-plan** - `6db4111` (fix)

**Plan metadata:** (this commit — `docs(29-03): add plan summary`)

## Files Created/Modified

- `app/api/meetings/route.ts` - Explicit `smsOptIn` boolean into the `meetings:book` args
- `app/api/meetings/route.test.ts` - Book-args test asserting true when checked, false when unchecked and when absent
- `convex/schema.ts` - `meetings.smsOptIn` as `v.optional(v.boolean())`
- `convex/meetings.ts` - Field on `MeetingDoc`, `CreateArgs`, both validators; latest-wins patch on the repeat-booking early return; `smsOptIn` requirement in the sweep plan-sms leg; `sent_unconfirmed` duplicate in `claimBuildPlanPdf`
- `convex/meetings.test.ts` - `Doc` type field; store-through-book, latest-wins-both-directions, sweep refusal, sent_unconfirmed duplicate, and `smsOptIn: true` on every plan-text-expecting sweep patch
- `lib/meetings.ts` - `smsOptIn?: boolean` on `Meeting`, `confirmed?: string` on the draft object, `smsOptIn` gate in `sendPlanLinkText`
- `lib/meetings-attendee.test.ts` - `smsMeeting` defaults to `smsOptIn: true`; refusal test for false and missing; budget fixtures off the dead kinds
- `lib/recap.ts` - Local extension deleted, shared draft type used
- `lib/sms.ts` - `smsCardLinkText` and `smsDeckText` deleted
- `lib/sms.test.ts` - Dead template cases deleted, STOP/GSM asserts kept
- `app/api/tavus/tools/send-resource/route.ts` - `SMS_KINDS` trimmed to sms-plan; `meetings:get` opt-in gate; sms-plan-only text and claim flow
- `app/api/tavus/tools/send-resource/route.test.ts` - `meetings:get` branch in `mockSms`; generic gates migrated to sms-plan; unknown-kind and opt-in refusal cases

## Decisions Made

- D-03 (cited): the route sends the field always (true or false), deviating from the PATTERNS sketch that omits it when unchecked, so the repeat-booking rule sees an explicit false too
- D-03 (cited): the sweep and in-call refusals use the consent reason/say (`consent` / `SAY.smsConsent`), matching the stored-consent refusal the visitor already hears
- D-03 (cited): `draft:contactForResource` untouched — its seven-field shape stays pinned for plan 29-05; the in-call path reads the flag through `meetings:get` per T6
- D-04 (cited): the per-call budget fixtures use kind-agnostic `sms:x` / `sms:y` entries with a comment, since the budget counts any `sms:`-prefixed entry
- D-07 (cited): the duplicate check sits after the `buildPlanPdfSentAt` check, so a sent marker still wins and only the unconfirmed ambiguity takes the new branch

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- A first-draft convex storage test booked two emails into the same slot and hit `slot_taken` (the second booking has no id); gave each booking its own slot offset before the task commit. No plan impact.
- The edit tool echoed one anchor line on several insert-after operations; each duplicate was cut back immediately and the file re-verified before the task commit. No plan impact.

## Cross-plan needs

None — no change outside this plan's `files_modified` was needed.

## Sibling-owned failures

None — targeted tests (192 passed), `tsc` (0 errors), `lint` (0 errors; 4 warnings all in untracked `convex/_generated/`), full suite (73 files, 1005 tests passed), both esbuild bundle checks and `npm run build` (exit 0) all green on the shared tree.

## Opt-in facts for plan 29-07

Exact facts for the env/docs hygiene plan:

- **Field name:** `meetings.smsOptIn`, declared as `v.optional(v.boolean())` in `convex/schema.ts` beside the sibling optional fields. Mirrored as optional `smsOptIn?: boolean` on `MeetingDoc` and `CreateArgs` (`convex/meetings.ts`), on `Meeting` (`lib/meetings.ts`), and on the test `Doc` type (`convex/meetings.test.ts`).
- **Latest-checkbox-wins rule:** the booking route always forwards this request's checkbox as an explicit boolean (checked maps true; unchecked or absent maps false). `create` stores it via the existing spread. On the repeat-booking early return for the same person and slot, when the request carries `smsOptIn` and it differs from the stored value, the row is patched true or false. Rows created before this change carry no field and read as not opted in everywhere (`!== true` refuses).
- **Paths that require it:** `sendPlanLinkText` (`lib/meetings.ts`, beside the existing early returns on the fresh meeting snapshot — inherited by the notify `plan-sms` kind, which calls exactly this path); the sweep plan-sms leg (`convex/meetings.ts`, beside the stored `plan` consent pre-check, holding without consuming an attempt); the in-call `sms-plan` kind (`app/api/tavus/tools/send-resource/route.ts`, read through the existing `meetings:get` query with `secret: toolSecret()` and the meeting id, refusing with reason `consent`).
- **Env names:** none added or changed by this plan. Final names consumed elsewhere are unchanged from plan 29-08: `MOBILE_MESSAGE_API_USERNAME`, `MOBILE_MESSAGE_API_PASSWORD`, `MOBILE_MESSAGE_SENDER`, `MOBILE_MESSAGE_WEBHOOK_SECRET`; `MOBILE_MESSAGE_OPT_OUT_URL` and `SMS_INBOUND_SECRET` never ship.

## Verification

- Targeted: `convex/meetings.test.ts`, `lib/meetings-attendee.test.ts`, `lib/recap.test.ts`, `lib/sms.test.ts`, `app/api/meetings/route.test.ts`, `send-resource/route.test.ts` — 6 files, 192 tests, all pass.
- `npx tsc --noEmit --incremental false` — zero errors.
- `npm run lint` — 0 errors (4 pre-existing warnings in the untracked `convex/_generated/` directory, untouched).
- Full `npm test` — 73 files, 1005 tests, all pass.
- `npx esbuild convex/schema.ts --bundle --platform=browser --outfile=/dev/null` — clean; `npx esbuild convex/meetings.ts --bundle --platform=browser --outfile=/dev/null` — clean; no `node:` or `@/` imports in either convex file.
- `grep -rn "smsCardLinkText\|smsDeckText" lib app convex components` — returns nothing.
- `npm run build` — exit 0 (run once at the end; no other executor shares `.next`).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- D-03, D-04 and D-07 hold end to end: checkbox to storage to all three plan-text gates, dead kinds gone, no resend on sent_unconfirmed; GAP-03 and GAP-05 requirements complete
- Plan 29-07 documents the field name, latest-wins rule and required paths from the section above; no code change needed there
- Live verification (real texts, STOP round-trip, repeat-booking text behaviour) stays human-only per the standing boundaries; no provider write was made and no test performs any outbound network call

---
*Phase: 29-milestone-audit-gap-closure*
*Completed: 2026-10-12*
