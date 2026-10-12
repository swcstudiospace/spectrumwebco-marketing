---
phase: 29-milestone-audit-gap-closure
plan: 29-01
subsystem: sms
tags: [sms, mobile-message, opt-out, consent, tavus-prompt, vitest]

# Dependency graph
requires: []
provides:
  - smsOptOutLine configuration resolver plus warn-once helper in lib/sms.ts
  - Two-parameter smsInviteText / smsPlanPdfText with every caller migrated
  - Fail-closed opt-out gates on all three consent senders before their claims
  - Truthful invite and booking-hint copy per D-05
  - swc_send_resource kind enum without sms-card / sms-deck, prompt inside budget
affects: [29-03, 29-07]

# Actuals (#2632)
actuals:
  tokens: 6005
  tasks: 3
  commits: 4

# Tech tracking
tech-stack:
  added: []
  patterns: [fail-closed env-driven opt-out gate before at-most-once SMS claims]

key-files:
  created: []
  modified: [lib/sms.ts, lib/sms.test.ts, app/api/meetings/route.ts, app/api/meetings/route.test.ts, lib/meetings.ts, lib/meetings-attendee.test.ts, app/api/tavus/tools/send-resource/route.ts, app/api/tavus/tools/send-resource/route.test.ts, lib/content.ts, convex/lib/sms.ts, scripts/tavus-pal.mjs]

key-decisions:
  - "D-01: opt-out line from configuration, consent texts fail closed with one warning"
  - "D-05: invite says booked, hint states two-text maximum and 8am-8pm Sydney window"
  - "D-04 script side: sms-card and sms-deck out of the PAL enum and prompt"

patterns-established:
  - "Resolve smsOptOutLine next to smsConfig and before every sms:recordInviteSms claim; null means return, warn once, burn no key"
  - "Route tests stub a numeric MOBILE_MESSAGE_SENDER wherever a send is expected"

requirements-completed: [GAP-01, GAP-03]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Opt-out line resolves from configuration and all three consent senders refuse without one before their claims"
    requirement: "GAP-01"
    verification:
      - kind: unit
        ref: "lib/sms.test.ts#smsOptOutLine"
        status: pass
      - kind: unit
        ref: "lib/meetings-attendee.test.ts#sends nothing and claims nothing without an opt-out channel"
        status: pass
      - kind: unit
        ref: "app/api/tavus/tools/send-resource/route.test.ts#refuses sms-plan without an opt-out channel and never claims"
        status: pass
      - kind: unit
        ref: "app/api/meetings/route.test.ts#sends nothing, claims nothing and warns when no opt-out channel exists"
        status: pass
    human_judgment: false
  - id: D2
    description: "Invite reads booked and the booking hint states the two-text maximum and sending hours"
    requirement: "GAP-01"
    verification:
      - kind: unit
        ref: "lib/sms.test.ts#keeps the invite text name-free and inside one GSM segment"
        status: pass
    human_judgment: false
  - id: D3
    description: "swc_send_resource offers only plan-deck, overview, card, plan-pdf and sms-plan with both dry runs at or under 5,000 tokens"
    requirement: "GAP-03"
    verification:
      - kind: other
        ref: "node scripts/tavus-pal.mjs --dry-run --skip-documents (4989 tokens)"
        status: pass
      - kind: other
        ref: "node scripts/tavus-pal.mjs --dry-run --outbound --skip-documents (4979 tokens)"
        status: pass
    human_judgment: false

# Metrics
duration: 12min
completed: 2026-10-12
status: complete
---

# Phase 29 Plan 01: SMS Opt-Out and PAL Trim Summary

**Configuration-driven SMS opt-out line with fail-closed gates on all three consent senders, truthful booked invite copy, and sms-card/sms-deck removed from the PAL contract at 4,989/4,979 prompt tokens**

## Performance

- **Duration:** 12 min
- **Started:** 2026-10-12T05:31:00Z
- **Completed:** 2026-10-12T05:40:00Z
- **Tasks:** 3
- **Files modified:** 11

## Accomplishments

- `smsOptOutLine` resolves the line from env (numeric sender, else https opt-out URL host-plus-path, else null); `warnSmsOptOutMissingOnce` warns once per process with env names only, never a number
- Booking invite, post-call plan text and in-call `sms-plan` all resolve the line before their `sms:recordInviteSms` claims and send nothing, claim nothing, consume no marker when null
- Invite reads `Your Spectrum Web Co meeting is booked: <link> <optout>`; booking hint states the two-text maximum and the 8am-8pm Sydney window; budget comment names only reachable kinds
- PAL kind enum is `plan-deck, overview, card, plan-pdf, sms-plan`; both dry runs exit 0 under budget and below the 4,994 / 4,984 baselines
- Sign-in code texts byte-identical in behaviour; `smsCardLinkText` / `smsDeckText` kept for plan 29-03 to delete; `SMS_KINDS` untouched

## Task Commits

Each task was committed atomically:

1. **Task 1: Tracer: opt-out line end to end on the invite path** - `85e9a9d` (fix)
2. **Task 2: D-01 gates on both plan-text senders plus truthful copy** - `df8144c` (fix)
3. **Task 3: Remove sms-card and sms-deck from the PAL contract plus closing verification** - `a32e701` (fix)

**Plan metadata:** (this commit — `docs(29-01): add plan summary`)

## Files Created/Modified

- `lib/sms.ts` - `smsOptOutLine`, `warnSmsOptOutMissingOnce`, `resetSmsOptOutWarning`; two-parameter `smsInviteText` / `smsPlanPdfText` with booked copy
- `lib/sms.test.ts` - Migrated template tests plus new `smsOptOutLine` describe (numeric, link, null, GSM budget, warn-once with no-digit assertion)
- `app/api/meetings/route.ts` - Invite gate resolves the line before the claim
- `app/api/meetings/route.test.ts` - Mock factory exposes `smsOptOutLine` and the new signatures; new fail-closed invite test
- `lib/meetings.ts` - `sendPlanLinkText` gate before the plan-pdf claim
- `lib/meetings-attendee.test.ts` - Numeric sender stub plus fail-closed plan-text test
- `app/api/tavus/tools/send-resource/route.ts` - In-call `sms-plan` gate before the shared claim, same `SAY.smsFailed` line
- `app/api/tavus/tools/send-resource/route.test.ts` - Numeric sender stub plus fail-closed `sms-plan` test
- `lib/content.ts` - D-05 booking hint verbatim
- `convex/lib/sms.ts` - Budget comment names only plan and invite
- `scripts/tavus-pal.mjs` - Reduced kind enum, prompt sentence and tool description

## Decisions Made

- D-01: the no-channel response in the send-resource route reuses the existing `SAY.smsFailed` line with reason `sms`, so `convex/lib/draft.ts` `SAY` needed no change and no new screen-facing string was introduced
- D-01: `resetSmsOptOutWarning` is exported as the T4 reset hook; no work happens at import time
- D-05: plan-text prefix (`Your Spectrum Web Co build plan is ready:`) unchanged; only the opt-out tail became a parameter
- No `smsOptIn` requirement added anywhere (D-03 belongs to plan 29-03); no `SMS_KINDS` change (plan 29-03 owns it)

## Deviations from Plan

**1. Sequencing: route-test mock update folded into task 1**
- **Found during:** Task 1 (tracer)
- **Issue:** The plan assigns the `app/api/meetings/route.test.ts` mock update to task 2, but task 1's new `smsOptOutLine` import makes the mock factory return `undefined` for it, breaking that suite at the task-1 commit
- **Fix:** Updated the mock factory (expose `smsOptOutLine`, two-parameter `smsInviteText`, `warnSmsOptOutMissingOnce`), reset the new mocks per test, and added the fail-closed invite test in task 1
- **Files modified:** `app/api/meetings/route.test.ts`
- **Verification:** `npm test -- 'lib/sms.test.ts' 'app/api/meetings/route.test.ts'` — 32 passed
- **Committed in:** `85e9a9d` (part of task commit)

---

**Total deviations:** 1 sequencing adjustment, no scope change
**Impact on plan:** Keeps every commit green; task 2 needed no further route-test change

## Cross-plan needs

None — no change outside this plan's `files_modified` was needed.

## Sibling-owned failures

None — targeted tests (111 passed), `tsc` (0 errors), `lint` (0 errors), full suite (71 files, 984 tests passed), esbuild on `convex/lib/sms.ts` (no `Could not resolve`), and both dry runs all green on the shared tree.

## Handoffs for later plans

- **Plan 29-03** removes the `SMS_KINDS` `sms-card` / `sms-deck` entries from `app/api/tavus/tools/send-resource/route.ts`, deletes `smsCardLinkText` and `smsDeckText` from `lib/sms.ts`, and migrates the send-resource tests that still exercise `sms-card` / `sms-deck` for the generic gates. It adds the `smsOptIn` requirement beside (never replacing) the opt-out gates added here.
- **Plan 29-07** deletes the card/deck consent sentences from `docs/ming/09`.
- **Signatures 29-03 builds on:** `smsInviteText(url: string, optOut: string)` and `smsPlanPdfText(url: string, optOut: string)` — every caller (booking invite, `sendPlanLinkText`, in-call `sms-plan`) is already migrated, so 29-03 never touches these signatures for D-01.
- **Environment names other plans need (unchanged, no new names):** `MOBILE_MESSAGE_SENDER`, `MOBILE_MESSAGE_OPT_OUT_URL`. Final prompt budgets: meet dry run 4,989 tokens, outbound dry run 4,979 tokens (baselines 4,994 / 4,984). Final `swc_send_resource` kinds: `plan-deck, overview, card, plan-pdf, sms-plan`.

## Issues Encountered

None — two edit-tool range overlaps during test migration duplicated blocks and were cut back immediately; the file parsed and all suites passed before each commit.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- D-01 is fully delivered here; plan 29-03 adds D-03 (`smsOptIn`), D-04 (route side) and D-07 on top of these gates
- Live verification (real texts, STOP round-trip, PAL provisioning) stays human-only per the standing boundaries; no provider write was made

---
*Phase: 29-milestone-audit-gap-closure*
*Completed: 2026-10-12*
