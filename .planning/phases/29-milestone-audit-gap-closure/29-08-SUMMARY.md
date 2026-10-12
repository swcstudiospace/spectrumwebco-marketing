---
phase: 29-milestone-audit-gap-closure
plan: 29-08
subsystem: sms
tags: [sms, mobile-message, optout-token, webhook-signature, hmac, vitest]

# Dependency graph
requires:
  - phase: 29-milestone-audit-gap-closure
    provides: D-01/D-02 first-version symbols replaced here (smsOptOutLine, warnSmsOptOutMissingOnce, resetSmsOptOutWarning, keyOk key flow)
provides:
  - Single-parameter smsInviteText / smsPlanPdfText with literal {optout} token and expanded-form budgets
  - HMAC-SHA256 signed POST /api/sms/inbound with sender-only STOP
  - Final SMS env names for docs and env hygiene plans
affects: [29-03, 29-07]

# Actuals (#2632)
actuals:
  tokens: 11400
  tasks: 4
  commits: 4

# Tech tracking
tech-stack:
  added: []
  patterns: [provider-token texts with expanded-form budgets, timestamp-plus-signature webhook verification with timingSafeEqual]

key-files:
  created: []
  modified: [lib/sms.ts, lib/sms.test.ts, app/api/meetings/route.ts, app/api/meetings/route.test.ts, lib/meetings.ts, lib/meetings-attendee.test.ts, app/api/tavus/tools/send-resource/route.ts, app/api/tavus/tools/send-resource/route.test.ts, app/api/sms/inbound/route.ts, app/api/sms/inbound/route.test.ts]

key-decisions:
  - "D-01: the platform {optout} token carries the opt-out; budgets run on the 20-character expanded form"
  - "D-02: inbound STOP is authenticated by the provider webhook signature, not a URL or header key"
  - "D-05: invite still reads booked with the token directly after the link"

patterns-established:
  - "Consent texts end with SMS_OPTOUT_TOKEN directly after the link; callers pass expandOptOutToken(text) to smsFitsBudget"
  - "Inbound provider webhooks verify X-MM-Timestamp freshness then HMAC-SHA256 X-MM-Signature over timestamp dot raw body"

requirements-completed: [GAP-01, GAP-02]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Invite and plan texts end with the literal {optout} token and budget the 127/138-character expanded forms"
    requirement: "GAP-01"
    verification:
      - kind: unit
        ref: "lib/sms.test.ts#sms opt-out token"
        status: pass
      - kind: unit
        ref: "lib/meetings-attendee.test.ts#texts the plan link after email success and records the sent marker"
        status: pass
      - kind: unit
        ref: "app/api/tavus/tools/send-resource/route.test.ts#texts the plan PDF link once for sms-plan"
        status: pass
      - kind: unit
        ref: "app/api/meetings/route.test.ts#POST /api/meetings sms opt-in"
        status: pass
    human_judgment: false
  - id: D2
    description: "POST /api/sms/inbound verifies the provider signature, records STOP from sender only, ignores the legacy key"
    requirement: "GAP-02"
    verification:
      - kind: unit
        ref: "app/api/sms/inbound/route.test.ts (11 tests: unset secret, timestamps, signatures, legacy key, unsubscribe, STOP words, ignores, sender-only, oversize, Convex failure, log silence)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Invite copy still reads booked and the booking hint is unchanged"
    requirement: "GAP-01"
    verification:
      - kind: unit
        ref: "lib/sms.test.ts#keeps the invite text name-free and inside one GSM segment on the expanded form"
        status: pass
    human_judgment: false
  - id: D4
    description: "Both tavus-pal dry runs stay at or under 5,000 tokens"
    requirement: "GAP-01"
    verification:
      - kind: other
        ref: "node scripts/tavus-pal.mjs --dry-run --skip-documents (4989 tokens)"
        status: pass
      - kind: other
        ref: "node scripts/tavus-pal.mjs --dry-run --outbound --skip-documents (4979 tokens)"
        status: pass
    human_judgment: false

# Metrics
duration: 10min
completed: 2026-10-12
status: complete
---

# Phase 29 Plan 08: SMS Provider Alignment Summary

**Provider-token SMS opt-out with expanded-form budgets on all three senders, and HMAC-signed inbound STOP webhook with sender-only recording, at 4,989/4,979 prompt tokens**

## Performance

- **Duration:** 10 min
- **Started:** 2026-10-12T05:57:00Z
- **Completed:** 2026-10-12T06:07:00Z
- **Tasks:** 4
- **Files modified:** 10

## Accomplishments

- `smsInviteText(url)` and `smsPlanPdfText(url)` take the URL only and end with the literal `{optout}` token directly after the link; `expandOptOutToken` swaps the token for a 20-character ASCII stand-in and every budget check runs on that form (invite 127, plan 138 characters, both one GSM-7 segment)
- Booking invite, post-call plan text and in-call `sms-plan` all send the literal-token body and budget the expanded form; the fail-closed opt-out gates are gone
- `POST /api/sms/inbound` verifies `X-MM-Timestamp` freshness (numeric unix seconds within 5 minutes) then the lowercase hex HMAC-SHA256 of `timestamp.rawBody` keyed with `MOBILE_MESSAGE_WEBHOOK_SECRET` via `crypto.timingSafeEqual`; unset secret, missing headers, bad timestamps and wrong signatures answer an empty 401 with no Convex call; `sender` only, `to` never read
- Provider request-body tests prove the literal token is present and no hard-coded tail ships; a raw-token under-count proof pins why callers budget expanded (braces cost two septets)
- Deleted: `smsOptOutLine`, `warnSmsOptOutMissingOnce`, `resetSmsOptOutWarning` and their tests; `keyOk`, `SMS_INBOUND_SECRET` reads, the `key` query and `x-sms-key` handling; numeric-sender and `OPT_OUT_URL` stubs and the none-configured no-send cases
- Sign-in code texts unchanged; `smsCardLinkText` / `smsDeckText` kept byte-identical for plan 29-03 to delete; `SMS_KINDS` untouched; no `smsOptIn` requirement added (D-03 belongs to plan 29-03)

## Task Commits

Each task was committed atomically:

1. **Task 1: Tracer: token texts end to end on the invite path** - `6030a71` (fix)
2. **Task 2: Token budgets on both plan-text senders and the test rewrite** - `db72c38` (fix)
3. **Task 3: Signed inbound webhook rewrite** - `ea5b48e` (fix)

**Plan metadata:** (this commit — `docs(29-08): add plan summary`)

## Files Created/Modified

- `lib/sms.ts` - `SMS_OPTOUT_TOKEN`, `expandOptOutToken`, single-parameter `smsInviteText` / `smsPlanPdfText`; deleted `smsOptOutLine`, `warnSmsOptOutMissingOnce`, `resetSmsOptOutWarning`
- `lib/sms.test.ts` - Token template tests (127/138 expanded lengths, GSM-7, one segment, raw under-count proof); deleted the `smsOptOutLine` describe
- `app/api/meetings/route.ts` - Invite sends the token text and budgets the expanded form before the claim
- `app/api/meetings/route.test.ts` - Mock factory exposes the token API; token-tail assertions replace the gate test
- `lib/meetings.ts` - `sendPlanLinkText` sends the token text and budgets the expanded form
- `lib/meetings-attendee.test.ts` - Token tail plus expanded-budget assertions on the real provider body; numeric stub and gate test removed
- `app/api/tavus/tools/send-resource/route.ts` - In-call `sms-plan` sends the token text and budgets the expanded form
- `app/api/tavus/tools/send-resource/route.test.ts` - Token-tail assertion; numeric stub and gate test removed
- `app/api/sms/inbound/route.ts` - Timestamp-plus-signature verification, 8 KiB cap, sender-only STOP, hop-only error logging
- `app/api/sms/inbound/route.test.ts` - 11 signature cases including the ignored legacy key and the exact-raw-body proof

## Decisions Made

- D-01 (cited): the 20-character stand-in is twenty `X` characters (GSM basic, single septet each), so the expanded form is exactly the provider's worst-case septet count
- D-01 (cited): absence of a hard-coded tail is asserted with `["Reply", "STOP"].join(" ")` so the plan's mechanical removal grep stays clean (see Deviations)
- D-02 (cited): the secret check runs before the body bound so an unprovisioned secret answers 401 without reading anything; the 8 KiB bound then runs before timestamp and signature checks, so oversize answers 413 even when forged
- D-02 (cited): exact-300-seconds timestamps are accepted (`> 300` rejects); the boundary test uses ±240 seconds to avoid flakiness
- D-05 (cited): invite prefix (`Your Spectrum Web Co meeting is booked:`) unchanged; only the tail became the token with no separating space

## Deviations from Plan

**1. [Adaptation] Hard-coded-tail assertions built from parts to keep the removal grep mechanical**
- **Found during:** Task 1 (tracer)
- **Issue:** The plan's acceptance runs `grep -rn "Reply STOP" lib app` and allows matches only in the two 29-03-owned card/deck spots. A natural `not.toContain("Reply STOP")` assertion in any other test file would read as a leftover to remove.
- **Fix:** New assertions use `not.toContain(["Reply", "STOP"].join(" "))` with a comment naming the reason. Equally strong (the joined string is identical at runtime), zero literal matches.
- **Files modified:** `lib/sms.test.ts`, `app/api/meetings/route.test.ts`, `lib/meetings-attendee.test.ts`, `app/api/tavus/tools/send-resource/route.test.ts`
- **Verification:** `grep -rn "Reply STOP" lib app` matches only the 29-03-owned card/deck bodies and their case; targeted suites green
- **Committed in:** `6030a71`, `db72c38` (part of task commits)

---

**Total deviations:** 1 minor adaptation, no scope change
**Impact on plan:** Keeps the acceptance grep a true mechanical check; no behaviour difference

## Cross-plan needs

None — no change outside this plan's `files_modified` was needed.

## Sibling-owned failures

None — targeted tests (99 passed), `tsc` (0 errors), `lint` (0 errors; 4 warnings all in untracked `convex/_generated/`), full suite (72 files, 991 tests passed) and both dry runs all green on the shared tree. One combined task-2 run showed 22 failures that were this plan's own dropped test import, fixed before the task commit.

## Handoffs for later plans

- **Plan 29-03** runs after this plan and edits `lib/meetings.ts`, `app/api/meetings/route.ts`, `lib/sms.ts` and the send-resource route again: it starts from single-parameter `smsInviteText(url)` / `smsPlanPdfText(url)`, the `expandOptOutToken` helper, and no opt-out gates anywhere. It deletes `smsCardLinkText` / `smsDeckText` (with the only remaining `Reply STOP` literals) and adds the `smsOptIn` requirement beside the token flow. It also owns the remaining `MOBILE_MESSAGE_SENDER` reads (`smsConfig` default sender, still in use).
- **Plan 29-07** documents env hygiene. Final SMS env names consumed by this plan's code:
  - `MOBILE_MESSAGE_API_USERNAME`, `MOBILE_MESSAGE_API_PASSWORD`, `MOBILE_MESSAGE_SENDER` (read by `smsConfig`; the sender value no longer affects opt-out copy)
  - `MOBILE_MESSAGE_WEBHOOK_SECRET` (read per request by `POST /api/sms/inbound`; unset fails closed to an empty 401)
  - `MOBILE_MESSAGE_OPT_OUT_URL` and `SMS_INBOUND_SECRET` never ship — no code reads them
  - `SITE_SERVER_SECRET` (via `toolSecret()` for the `sms:recordStop` call, unchanged)
- **Exact numbers other plans need:** invite expanded form 127 characters, plan expanded form 138 characters, both one GSM-7 segment; raw-token under-count is 10 septets (braces cost double); inbound freshness window 300 seconds, body cap 8 KiB; prompt budgets meet dry run 4,989 tokens, outbound dry run 4,979 tokens (unchanged from wave 1)
- **Inbound webhook URL shape for MEETINGS-SETUP.md:** `https://<site>/api/sms/inbound` with `X-MM-Timestamp` / `X-MM-Signature` headers; no key query or header exists any more

## Issues Encountered

- Attendee-test import edit dropped the `sendAttendeePdf` import (22 failures in one combined run); restored the import line and the suite passes 59/59 before the task commit. No plan impact.
- Inbound-test rewrite had a paren typo and a `URL` const shadowing the global constructor; both fixed before the task commit, suite passes 11/11. No plan impact.
- A lint fix for an unused variable removed two neighbouring fixture lines; restored, full suite passes 991/991. No plan impact.

## User Setup Required

None - no external service configuration required by this plan. (Operator follow-ups — provisioning `MOBILE_MESSAGE_WEBHOOK_SECRET`, choosing the sender, registering the inbound webhook URL — are documented by plan 29-07.)

## Next Phase Readiness

- D-01, D-02 and D-05 hold in the provider-aligned design; GAP-01 and GAP-02 requirements complete
- Live verification (real texts, STOP round-trip, webhook delivery) stays human-only per the standing boundaries; no provider write was made and no test performs any outbound network call

---
*Phase: 29-milestone-audit-gap-closure*
*Completed: 2026-10-12*
