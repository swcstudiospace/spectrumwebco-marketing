---
phase: aimee-39-production-sms-enablement
reviewed: 2026-11-26
depth: standard
files_reviewed: 14
files_reviewed_list:
  - lib/sms.ts
  - app/api/sms/inbound/route.ts
  - app/api/sms/inbound/route.test.ts
  - lib/sms.test.ts
  - lib/phone.ts
  - lib/meetings.ts
  - convex/lib/sms.ts
  - convex/sms.ts
  - convex/meetings.ts
  - convex/voice.ts
  - convex/draft.ts
  - convex/lib/conversation.ts
  - convex/lib/guard.ts
  - app/api/tavus/tools/send-resource/route.ts
findings:
  critical: 0
  warning: 3
  info: 3
  total: 6
status: issues_found
---

# Phase 39: Production SMS Enablement — Code Review Report

**Reviewed:** 2026-11-26 at HEAD `7976e0c` (`7976e0c3887748da84aafb3aeb11f241fa6d9fde`)
**Depth:** standard
**Files Reviewed:** 14
**Status:** issues_found (no BLOCKER)

## Summary

Fresh adversarial review of phase 39 (SMS-01..03) against `aimee-39-01-SUMMARY.md`
(the sole existing SUMMARY — see Scope note) and the payload items: inbound
signature path, stop-word + reply matching, quiet-hours boundary, RS-10
queue-limiter + voice-classifier behavior. `aimee-39-VERIFICATION.md`
(2026-10-31) is stale — it predates HEAD `7976e0c` and commit `6f96b72` —
and no verdict in it was inherited here.

What the code proves at HEAD:

- **Inbound signature path (X-Twilio-Signature).** `twilioSignature()`
  (`lib/sms.ts:193`) is the dedicated signer: base64 HMAC-SHA1 over the URL +
  sorted param names/values. The route recomputes over the canonical
  `smsInboundUrl()` and compares with `timingSafeEqual` (`route.ts:55-58`),
  fail-closed empty 401 when `TWILIO_AUTH_TOKEN` is unset (`route.ts:27-28`).
  No byte-order or sorting defect found: `Object.keys(...).sort()` is correct
  for Twilio's ASCII param names, form round-trip via `URLSearchParams`
  preserves values, and body reading is bounded at 8 KiB with chunk-cancel
  (`route.ts:29-51`). The route never logs the number or message by
  construction (`route.ts:85,91`; test `route.test.ts:257-272`).
- **Stop-word + reply matching.** `isStopMessage()` (`lib/sms.ts:100-104`)
  is exact/prefix word matching after casefold + whitespace collapse +
  punctuation strip; `"please stop now"` correctly does not match, `"STOP!"`
  does. `yesCode()` (`lib/sms.ts:109-112`) accepts only `YES`/`Y` followed by
  exactly four digits, NFKC-normalised, so bare YES, `yes please`, and
  `yes stop` never confirm. STOP-wins ordering in the route (`route.ts:62-63`)
  and the MessageSid requirement for YES (`route.ts:68-69`) match the SUMMARY
  table (`route.test.ts:90-104,222-255`). `recordStop` drops the code so
  nothing can confirm after STOP (`convex/sms.ts:259-260`); `confirmOptin`
  enforces sid-per-message idempotency, a 5-failure withdrawal
  (`convex/sms.ts:162-179`), and the 24 h window (`convex/sms.ts:181-184`).
  The Convex secret guard fails closed on an empty configured secret
  (`convex/lib/guard.ts:5-6`), so `toolSecret()` falling back to `""` cannot
  authorise a mutation with an unset secret. `auMobile` (`lib/phone.ts:1`)
  and Convex `normalizeAuMobile` (`convex/lib/sms.ts:44`) are logic-identical,
  so route-normalised numbers match Convex rows.
- **Quiet-hours boundary.** Constants `SMS_QUIET_START_HOUR = 20`,
  `SMS_QUIET_END_HOUR = 8` (`convex/lib/sms.ts:12-13`) are the single source,
  re-exported by `lib/sms.ts:33`. `smsQuietHours()` (`lib/sms.ts:91-96`) admits
  exactly Sydney hours 08:00–19:59 (hour `>= 20 || hour < 8` is quiet; 08:00
  opens, 20:00 closes). `nextSmsWindow()` (`convex/lib/sms.ts:72-82`) scans
  whole UTC hours within 24 steps — Sydney offsets are whole hours, including
  across DST transitions, so an 08:00 step always exists. Both
  `sendOptinText` (`lib/meetings.ts:447-452`) and `sendPlanLinkText`
  (`lib/meetings.ts:322-327`) hold/release rather than drop overnight.
  Boundary tests exist (`lib/sms.test.ts:223-227`,
  `convex/sms.test.ts:317-328`, `convex/meetings.test.ts:2637-2655`).
- **RS-10 queue-limiter + voice-classifier behavior.** Neither `RS-10`, any
  `queue-limiter`, nor any voice classifier identifier exists in this repo or
  in `.planning/` at HEAD (see Scope note). The closest real code:
  `SMS_MAX_PER_CALL = 2` (`convex/lib/sms.ts:8`) with three check sites, the
  `OPTIN_*` confirmation limiters (`convex/lib/sms.ts:17-24`), and the
  conversation channel router `findMeetingByConversation`
  (`convex/lib/conversation.ts`: meet → voice → phone, in that order).
  The limiter invariant has a genuine claim-vs-code gap (WR-03 below). The
  channel router showed no phase-39 defect.

### Scope notes (recorded, not counted as defects)

- The brief names "two SUMMARYs"; only `aimee-39-01-SUMMARY.md` exists in
  the phase directory (`aimee-39-02-SUMMARY.md` was never produced). Every
  line citation in the existing SUMMARY was re-checked against HEAD and
  matches exactly (e.g. `lib/sms.ts:63,72,81,88`; `route.ts:27-28,55-58`;
  `lib/sms.ts:193-196`). No citation drift found.
- `RS-10`, `queue-limiter`, `voice-classifier`, `GROUP_SUBSCRIPTION`, and
  `noise-verification` have no code or planning referent at HEAD (grep over
  `lib/`, `app/`, `convex/`, `.planning/` returns zero hits). They cannot be
  evidenced and were not invented; disposition rows record them as
  unmapped payload terms.
- The brief's "one nanit a stub patch" has no resolvable referent either. It
  is covered by the explicit statement in the disposition: **none of the
  owner-live legs is discharged by a stub patch** — no stub exists and none
  is claimed.
- Tests were read, not executed, per the review-only rule; the SUMMARY's
  `73 passed` line is therefore recorded as unconfirmed, neither verified
  nor contradicted.

## Critical Issues

_None._

## Warnings

### WR-01: Webhook signature bound to the configured canonical URL, not the request URL

**File:** `app/api/sms/inbound/route.ts:55`
**Issue:** The expected signature is computed over `smsInboundUrl()`, derived
from `site.url` (`NEXT_PUBLIC_SITE_URL` or the default), never over the URL
the request actually arrived on. If the env-driven site URL ever deviates
from the Twilio-configured webhook host (apex vs `www`, a preview host, a
scheme change), every legitimate inbound 401s and YES/STOP replies are
silently dropped with no log distinguishing "bad signature" from
"misconfigured canonical URL". The route also silently rejects any
query-string webhook (the legacy-key test proves this is intentional), which
couples its correctness to `site.url` staying byte-identical to the
dashboard URL forever. Fail-closed means this is an availability trap, not a
security hole.
**Fix:** Either validate against the full request URL with its query string
(the standard Twilio pattern), or add a boot-time check asserting
`smsInboundUrl()` equals the documented webhook URL, plus a distinct log for
the wrong-URL case.

### WR-02: Quiet-hours edge duplicated as magic numbers in the Convex sweep

**File:** `convex/meetings.ts:944-945`
**Issue:** `schedulePlanSmsRetry` inlines `hour >= 20 || hour < 8` instead of
using `SMS_QUIET_START_HOUR` / `SMS_QUIET_END_HOUR` (which `convex/voice.ts:200`
and `convex/lib/sms.ts` use). Today the values agree; the duplicated literals
are exactly how the boundaries will drift apart, and this call site also
treats `hour === null` as quiet while the shared `nextSmsWindow` returns
`null` (hold) — consistent today, but not by construction.
**Fix:** Import the two constants in `convex/meetings.ts` and compare
against them.

### WR-03: Per-call text budget does not count the invite it claims to cover

**File:** `convex/draft.ts:171-177`; `convex/meetings.ts:932`; `lib/meetings.ts:328`
**Issue:** `SMS_MAX_PER_CALL`'s comment says "Maximum link texts per call
across every kind (plan, invite)", but the three enforcement sites count only
`resourcesSent` entries with the `sms:` prefix, and `RESOURCE_KEYS` admits
only `"sms:plan"` — `"sms:invite"` was never admitted, so an invite text
never lands in `resourcesSent` and is invisible to the budget (invite texts
are near-claimed through `smsInvites` instead). With a single `sms:` kind
the observed maximum is still 2 by accident of the shared plan-claim, not by
counting. The invariant is claimed, not enforced where it matters.
**Fix:** Either admit count the invite claim in the budget checks, or correct
the `SMS_MAX_PER_CALL` comment to state the invite exclusion and what
actually bounds it (the at-most-one plan claim).

## Info

### IN-01: Unreachable condition in the Convex dispatch

**File:** `app/api/sms/inbound/route.ts:78`
**Issue:** `stop || code === null ? recordStop : confirmOptin` — the
`code === null` arm is unreachable because `!stop && code === null` returns
early at line 64. Harmless but misleading on the consent-critical path.
**Fix:** `stop ? recordStop : confirmOptin`, or add a comment.

### IN-02: No dedicated signature validator — "validator" is a naming overclaim

**File:** `app/api/sms/inbound/route.ts:54-58`
**Issue:** `twilioSignature` is a dedicated signer, but signature validation
is inline route logic (header read, recompute, compare). No exported
validator exists to reuse or unit-test in isolation; claim language should
not imply one.
**Fix:** Document as signer + inline validation, or extract a pure
`validateTwilioSignature(...)` helper.

### IN-03: `OptOutType` accepted in exactly one value

**File:** `app/api/sms/inbound/route.ts:61-62`
**Issue:** `optOut === "STOP"` (after `toUpperCase()`) is the only accepted
`OptOutType`. A Twilio opt-out webhook carrying any other `OptOutType` value
with an empty body would ack 200 without ever recording the opt-out
(`isStopMessage("")` is false). The actual Twilio `OptOutType` value set was
not verified from provider docs in this review, so this is recorded as an
owner-verification gap, not a proven defect.
**Fix:** Owner confirms the live `OptOutType` values with Twilio; if others
exist, treat any non-empty `OptOutType` as a stop.

---

_Lint: n/a. Reviewed: 2026-11-26_
_Reviewer: gsd-code-reviewer_
_Depth: standard_
