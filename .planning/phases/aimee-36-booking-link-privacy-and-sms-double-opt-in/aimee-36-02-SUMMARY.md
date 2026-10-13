---
phase: aimee-36-booking-link-privacy-and-sms-double-opt-in
plan: aimee-36-02
subsystem: sms-double-opt-in-site
tags: [sms, double-opt-in, booking-privacy, webhook, quiet-hours, copy, vitest]
requires:
  - aimee-36-01 Convex consent state machine (smsConsents fields, requestOptin, confirmOptin, book existing flag, optin-sms and invite-sms notify kinds)
provides:
  - sendOptinText with A1 send-time variant selection and sendInviteText on stored inputs
  - repeat-booking reply without cardUrl plus meetingId-only best-effort requestOptin
  - STOP-first YES-on-ref inbound branch with empty 503 on Convex failure
  - smsAllowed gates on all four link-text paths and the three byte-exact locked strings
affects: [aimee-36-03 docs quoting the hint, the confirmation texts and SAY.smsConsent verbatim]
actuals:
  tokens: 28000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [claim-send-settle sender pair with hop-plus-id logs, variant-parameter template, exact-match YES matcher, Convex-failure 503 for provider retry, import-plus-re-export constant binding]
key-files:
  created: [lib/meetings-optin.test.ts]
  modified: [lib/sms.ts, lib/meetings.ts, lib/content.ts, convex/lib/draft.ts, app/api/meetings/route.ts, app/api/meetings/notify/route.ts, app/api/sms/inbound/route.ts, app/api/tavus/tools/send-resource/route.ts, lib/sms.test.ts, lib/meetings-attendee.test.ts, app/api/meetings/route.test.ts, app/api/meetings/notify/route.test.ts, app/api/sms/inbound/route.test.ts, app/api/tavus/tools/send-resource/route.test.ts]
key-decisions:
  - "sendOptinText reads pendingMeetings from the consentFor result only and treats unreadable meetings as ended for the A1 variant choice"
  - "Refusals before the claim on quiet hours, missing config or alphanumeric sender call sms:releaseOptin; stopped or confirmed rows return without writing"
  - "The booking route passes only meetingId to sms:requestOptin after the mail and never changes the reply on opt-in failure"
  - "The inbound route answers an empty 503 when a YES or STOP record fails so the provider retries re-signed; both mutations stay idempotent"
  - "The D-14 hint and D-13 SAY land early in Task 1 so the lib copy pins verify green; scripts/tavus-pal.mjs stays untouched"
requirements-completed: [FIX-07, OPTIN-01, OPTIN-02, OPTIN-03, OPTIN-04, OPTIN-05]
coverage:
  - id: T1
    description: "Confirmation primitives, both senders and notify dispatch with the A1 variant"
    requirement: "OPTIN-01, OPTIN-02, OPTIN-03, OPTIN-05"
    verification:
      - kind: unit
        ref: "npx vitest run lib/meetings-optin.test.ts lib/sms.test.ts (once-only variant sends, alphanumeric refusal, failure release, blocked STOP, legacy rows silent, ended meetings skipped, 122 and 125 char one-segment budgets, YES table, BANNED pins)"
        status: pass
    human_judgment: false
  - id: T2
    description: "Repeat-booking reply, opt-in request call and the inbound YES branch"
    requirement: "FIX-07, OPTIN-02, OPTIN-03, OPTIN-05"
    verification:
      - kind: unit
        ref: "npx vitest run app/api/meetings/route.test.ts app/api/sms/inbound/route.test.ts (no-cardUrl repeat with mailed link, meetingId-only call, ref-bound YES, STOP precedence, 503 retry, deterministic plus-minus 300 and 301 edges)"
        status: pass
    human_judgment: false
  - id: T3
    description: "Remaining gates, locked copy and cross-suite fixtures"
    requirement: "OPTIN-01, OPTIN-04"
    verification:
      - kind: unit
        ref: "npx vitest run app/api/tavus/tools/send-resource/route.test.ts lib/meetings-attendee.test.ts lib/meetings-optin.test.ts app/api/meetings/notify/route.test.ts lib/sms.test.ts (smsAllowed everywhere, stopped-first in-call order, byte-exact strings, confirmedAt fixtures, new-kind dispatch)"
        status: pass
    human_judgment: false
---

# Phase 36 Plan 02: Site-Side Double Opt-in Summary

The site half of booking-link privacy and SMS double opt-in: the
confirmation and link senders with the A1 plan-only variant, the
repeat-booking reply carrying no card material, the YES/STOP webhook branch,
all four link-text gates on `smsAllowed`, and the locked copy byte-exact.

## Tasks completed

**Task 1 — Confirmation primitives, both senders and notify dispatch.**
`lib/sms.ts` gains `SMS_OPTIN_REF` (`swc-optin`), variant-parameter
`smsOptinText` (exact D-06 meeting text by default, exact A1 plan-only text
for `plan`), exact-match `isYesMessage`, `reply stop` in `STOP_WORDS`, and a
`sendSms` posting top-level `shorten_urls: false` with an optional
`custom_ref` and a `blocked` flag true only on a `blocked` result status.
The local quiet-hour constants become an import plus re-export from
`convex/lib/sms` alongside `smsAllowed`. `lib/meetings.ts` gains
`sendOptinText` (stored phone and checkbox, outstanding-due re-check,
quiet/config/sender refusals releasing the due, A1 variant read from the
`consentFor` `pendingMeetings` only, `optin:<id>:<due>` claim,
`swc-optin` ref, `markOptinSent` on success, claim plus due release and
`recordStop` on `blocked`) and `sendInviteText` (active meeting with
`endsAt` ahead, stored inputs, `smsAllowed` invite gate, quiet hold,
meeting-id claim, confirm on success, release plus `recordStop` on
`blocked`), while `sendPlanLinkText` swaps to the shared predicate. The
notify route dispatches `optin-sms` and `invite-sms`. New
`lib/meetings-optin.test.ts` pins once-only sends, both variants, the mixed
and unreadable pending lists, the alphanumeric refusal with its once-per-
process warning, failure release, `blocked` STOP, legacy-row silence, ended
meetings, quiet holds and duplicate claims. `lib/sms.test.ts` pins the
`shorten_urls` body, `custom_ref`, `blocked` arms, the STOP additions, both
exact texts with their 122 and 125 expanded lengths on one GSM-7 segment,
the YES truth table, the label and hint, and `BANNED` over the hint, both
texts and `SAY.smsConsent`.

**Task 2 — Repeat-booking reply, opt-in request call and the inbound YES
branch.** The booking route drops `recordSmsInviteConsent`, `sendSmsInvite`,
the `Consent` type and the `lib/phone` plus `lib/sms` imports; after the
unchanged `mailMeeting` it calls `sms:requestOptin` with only the meeting id
when the box was ticked, logging `{ hop: "sms-optin", id, reason }` without
the number and never changing the reply. An `existing` book replies with no
`cardUrl` key and the pending copy. The inbound route branches STOP-first,
confirms only an inbound YES whose `original_custom_ref` is `swc-optin`, and
answers an empty 503 when a Convex record fails. Route tests rewritten: the
meetingId-only call shape, unticked silence, failure-transparent replies,
the no-card-material repeat with the mailed link to the lowercased address,
the ref-bound YES with missing/other-ref silence and STOP precedence, the
503 path, number-free logs, and the timestamp edges pinned at inclusive
±300 accepted and ±301 rejected under `toFake: ["Date"]`.

**Task 3 — Remaining gates, locked copy and cross-suite fixtures.**
The in-call `sms-plan` gate answers `stopped` first, then `consent` through
`smsAllowed`. `SAY.smsConsent` and the booking hint carry the exact D-13
(straight apostrophe) and D-14 (curly apostrophe) strings. The attendee and
in-call fixtures gain `confirmedAt` with new legacy-row refusal cases, and
the notify test dispatches both new kinds while still rejecting unknown
kinds with 400.

## Deviations from Plan

### Auto-fixed Issues

None — plan executed as written.

### Edit repairs (no behaviour change)

Three `edit`-tool placements landed inside neighbouring lines and were
repaired with re-reads: a blank line inside `smsOptinText`, the new
notify-dispatch test nested in the voice-recap test (moved out with
CUT/PUT), and a leftover one-line comment above the new opt-in call in the
booking route. Every touched file parses afterwards through a single-file
esbuild bundle transform (not a gate). No tests, type-checks, lint, build
or commits were run; those belong to the orchestrator. `convex/meetings.test.ts`
was not touched.

## Verify commands (orchestrator-owned)

- `npx vitest run lib/meetings-optin.test.ts lib/sms.test.ts`
- `npx vitest run app/api/meetings/route.test.ts app/api/sms/inbound/route.test.ts`
- `npx vitest run app/api/tavus/tools/send-resource/route.test.ts lib/meetings-attendee.test.ts lib/meetings-optin.test.ts app/api/meetings/notify/route.test.ts lib/sms.test.ts`

## Review fixes (aimee-36-REVIEW.md, post-verify rounds)

**WR-01, booking-existence oracle.** The repeat reply now answers exactly
like the honeypot path, with no status and no when, so the reply never
carries the card link. Verified client-safe first: BookingFlow keys the done
card entirely on an empty cardUrl. The repeat test now deep-equals the repeat
body against a live honeypot body. Residual accepted as AR-36-02: an
email-only Start-now probe can still tell an active call from none against a
fresh reply or a 409/429/503. The audit is SECURED 17/17 with this advisory.

**WR-02, D-11 gap on the plan-text paths.** sendPlanLinkText keeps the full
provider result, still releases the claim on failure, and records
sms:recordStop for the stored phone on blocked. The in-call sendSmsKind
captures blocked the same way through loadTool while the visitor still hears
the failure line. One behavioural test per path posts a blocked result and
expects the recordStop call for the stored number.

**IN-02.** The smsFitsBudget refusal in sendOptinText now calls
sms:releaseOptin like the refusals below it; no test, unreachable with
todays pinned one-segment copy.

MEETINGS-SETUP.md untouched (Exec34P03 owns it); IN-01/IN-03 doc lines
routed via Main.

## UI review fixes (21/24, no blocker)

Fix 2: input#book-sms-optin takes its accessible name from the label text
and its description from the hint, via fixed ids with labelledby and
describedby; layout, DOM order, copy and class names unchanged. Warning 6:
UI-SPEC repeat section and CONTEXT D-01 amended to the shipped
honeypot-identical reply with the WR-01 note, and the a11y row records the
new naming. Fixes 1 and 3 and warnings 4 and 5 untouched per the brief.
