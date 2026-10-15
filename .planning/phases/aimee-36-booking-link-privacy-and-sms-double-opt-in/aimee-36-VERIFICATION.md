---
phase: 36-booking-link-privacy-and-sms-double-opt-in
verified: 2026-10-15T00:00:00Z
status: passed
score: 5/5 must-haves verified
covered_files: [".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/meetings/route.ts", "app/api/sms/inbound/route.ts", "app/api/tavus/tools/send-resource/route.ts", "components/booking/BookingFlow.tsx", "convex/lib/draft.ts", "convex/lib/sms.ts", "convex/meetings.ts", "convex/schema.ts", "convex/sms.ts", "docs/ming/00-ming-brief.md", "docs/ming/09-tools-slides-and-voice.md", "docs/ming/26-meeting-invites.md", "lib/content.ts", "lib/meetings.ts", "lib/sms.ts"]
covered_digest: "v3:sha256:bdcc635e6dc07ccd9e798d96ff51b82152189acb64b5a21ad100eac7d990290a"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 17/17
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 36: Booking Link Privacy and SMS Double Opt-in Verification Report

**Phase Goal:** The meeting link reaches only the booker's email and a number that confirmed by reply, and no text goes to a number that has not replied YES or has said STOP (FIX-07, OPTIN-01 to OPTIN-05).
**Verified:** 2026-10-15T00:00:00Z
**Status:** passed
**Re-verification:** Yes — prior report (2026-10-13, 17/17) went stale because covered sources moved at HEAD 084577d. Re-checked every invariant in current code. The churn since the last report (route.ts reply wording, BookingFlow consent-lead split, draft.ts copy, meetings.test.ts additions, docs/ming + MEETINGS-SETUP.md wording, lib/content.ts) is orthogonal wording/coverage movement — no privacy gate, state-machine branch, or consent copy regressed. Details per truth below.

## Goal Achievement

### Observable Truths (roadmap Success Criteria 1-5)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A repeat booking (existing email + exact slot) returns a response with no card token and no `/meeting/<cardToken>` link; the meeting link reaches only the booking's email and, after double opt-in, its confirmed number (FIX-07) | ✓ VERIFIED | `app/api/meetings/route.ts:173` — `if (result.existing)` returns `reply({ ok: true, message: booking.states.pending })` with no cardUrl key; fresh bookings keep `cardUrl` (`route.ts:174-180`); invitation mail alone carries the keyed link (`route.ts:112-133` mailMeeting with cardUrl); `convex/meetings.ts` book `existing` flag intact; tests `convex/meetings.test.ts` repeat vectors + `app/api/meetings/route.test.ts` no-card-material repeat case |
| 2 | The booking checkbox promises one confirmation text and nothing until YES; a ticked booking with a valid Australian mobile sends exactly one link-free confirmation naming Spectrum Web Co and stores the number as pending, not consented (OPTIN-01/02) | ✓ VERIFIED | `lib/content.ts:1160-1161` exact D-14 hint (curly apostrophe) + unchanged `Text me the meeting link` label; `components/booking/BookingFlow.tsx:221-234` checkbox still posts `smsOptIn` with label/hint split (`route` passes meetingId only, `route.ts:156-160`); `convex/sms.ts:74-133` requestOptin (meetingId-only stored-phone read, stopped-first, quiet-window hold, pending/capped/request branches); `lib/meetings.ts` sendOptinText claim path with `SMS_OPTIN_REF`; `lib/sms.ts:88-91` `SMS_OPTIN_REF = "swc-optin"` + variant texts |
| 3 | A YES reply from that number, verified through the signed inbound webhook, records consent for the `invite` and `plan` kinds and sends the meeting link text once (OPTIN-03) | ✓ VERIFIED | `app/api/sms/inbound/route.ts:85-93` STOP-first, YES only on `type inbound` + isYesMessage + `ref === SMS_OPTIN_REF`, Convex failure answers empty 503 (`route.ts:98-99`) with id-only log; `convex/sms.ts:134-169` confirmOptin (24 h window off confirmWindowStart, STOP/confirmed/expired/missing write nothing, unions invite+plan, zeroes count, clears pendingMeetings, schedules invite-sms per pending meeting; second YES schedules nothing); `lib/meetings.ts:506` invite sender gated on `smsAllowed(consent, "invite")` |
| 4 | A number that has not replied YES receives no meeting link text, plan link text or mid-call `sms-plan` text, and Ming's mid-call text request answers that a text needs a confirmed number (OPTIN-04) | ✓ VERIFIED | `convex/lib/sms.ts:67-70` smsAllowed (confirmedAt numeric + kind earned; legacy kinds-without-confirmedAt rows fail closed); enforced at sweep `convex/meetings.ts:890`, plan sender `lib/meetings.ts:282`, invite sender `lib/meetings.ts:506`, in-call route `app/api/tavus/tools/send-resource/route.ts:175-177` (stopped-first, then smsAllowed → `SAY.smsConsent`); `convex/lib/draft.ts:122` exact D-13 SAY string (straight apostrophe); tests `convex/meetings.test.ts` legacy-sweep + `send-resource/route.test.ts` null/stopped/kind gates |
| 5 | A STOP reply or provider unsubscribe, before or after confirmation, records the opt-out and no further text goes to that number; a later ticked booking neither clears the stored STOP nor sends it a confirmation request (OPTIN-05) | ✓ VERIFIED | `convex/sms.ts:205-233` recordStop (insert-or-patch stopped, never cleared — only stopped:false write is the fresh insert); requestOptin stopped-check before any write (`sms.ts:88`), confirmOptin ignores YES after STOP; blocked results record STOP on all three senders (`lib/meetings.ts` optin/invite/plan arms) + in-call route; `sms:recordConsent` still absent (deletion pinned by `convex/sms.test.ts:144`); tests `convex/sms.test.ts` stickiness both directions + inbound STOP + stopped-number route cases |

**Score:** 5/5 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/schema.ts` | Five optional smsConsents fields, consentedAt required | ✓ VERIFIED | `:27-43` — confirmedAt, optinDueAt, optinSentAt, optinCount, pendingMeetings optional; by_phone unchanged |
| `convex/lib/sms.ts` | Helpers, quiet/opt-in constants, nextSmsWindow, smsAllowed, zero imports | ✓ VERIFIED | smsAllowed `:67-70` with fail-closed comment `:31-36` in schema |
| `convex/sms.ts` | consentFor, requestOptin, confirmOptin, markOptinSent, releaseOptin, recordStop; no recordConsent | ✓ VERIFIED | All six exports present (`:21,74,134,171,191,205`); split confirm window (lost-mark YES confirms, late YES to expired text ignored) intact |
| `convex/meetings.ts` | book `existing`, optin-sms/invite-sms kinds, smsAllowed sweep gate | ✓ VERIFIED | Shared import `:7`; sweep gate `:890` |
| `lib/sms.ts` | SMS_OPTIN_REF, variant smsOptinText, isYesMessage, sendSms customRef/blocked | ✓ VERIFIED | `:88` ref; `:90` variants; `:153` blocked-only-on-blocked |
| `lib/meetings.ts` | sendOptinText, sendInviteText, smsAllowed-gated sendPlanLinkText | ✓ VERIFIED | Plan gate `:282`; invite gate `:506`; blocked→recordStop on all three arms |
| `lib/content.ts` | Exact D-14 hint, unchanged label | ✓ VERIFIED | `:1160-1161` byte-exact |
| `convex/lib/draft.ts` | Exact D-13 SAY.smsConsent | ✓ VERIFIED | `:122` straight apostrophe |
| `app/api/meetings/route.ts` | No-card repeat reply, mailed card link, meetingId-only best-effort requestOptin | ✓ VERIFIED | `:173` repeat; `:156-160` opt-in call; reply untouched by opt-in failure |
| `app/api/sms/inbound/route.ts` | STOP-first YES-on-ref, empty 503, signed verification | ✓ VERIFIED | `:85-99` |
| `app/api/tavus/tools/send-resource/route.ts` | smsAllowed gate, stopped-first ordering | ✓ VERIFIED | `:175-177` |
| `components/booking/BookingFlow.tsx` | No-card done branch keyed on empty cardUrl + labelled checkbox | ✓ VERIFIED | `:176-191` pending title, no time/body/button without cardUrl; `:221-234` smsOptIn checkbox with label/hint ids |
| `MEETINGS-SETUP.md`, `docs/ming/*` | Confirmation-then-link with sticky STOP, dedicated-sender requirement, YES-qualified QA | ✓ VERIFIED | SETUP `:260-270` consent + sender + webhook + two-YES note; QA `:286` YES-qualified text link; `00:34` YES/STOP rule; `09:85-88` refusal + optout token; `26:21` confirmation-then-link; no `recordConsent`, no `Two texts at most` outside .planning |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| book `existing` | HTTP reply without card | `result.existing` → pending-only reply | WIRED | Fresh bookings keep cardUrl; mail path untouched |
| requestOptin | stored phone | meetingId-only; mutation reads meetings.phone + smsOptIn | WIRED | Repeat caller cannot divert the text |
| confirmedAt | every link-text gate | smsAllowed in sweep, plan sender, invite sender, in-call route | WIRED | Legacy rows fail closed on all four paths |
| scheduler runAt | notify dispatch | optin-sms/invite-sms kinds → sendOptinText/sendInviteText | WIRED | 400 preserved for unknown kinds |
| original_custom_ref swc-optin | confirmOptin | signed inbound YES-on-ref branch | WIRED | Wrong/missing ref, unsigned YES, STOP-charge all ignored |
| pendingMeetings | variant + per-meeting invites | consentFor result only → send-time variant choice + confirmOptin scheduling | WIRED | Unreadable meetings count as ended |
| blocked result | recordStop | all three lib senders + in-call route | WIRED | Sticky STOP enforced at send time too |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| repeat reply | pending message | `booking.states.pending`, no meeting fields | ✓ FLOWING | No card material crosses HTTP on repeats |
| confirmation text | variant strings | smsOptinText + provider opt-out token | ✓ FLOWING | Link-free; budget on expanded form |
| link texts | meeting URL / PDF URL | stored cardToken + siteUrl, never request values | ✓ FLOWING | shorten_urls false; token links never shortened |
| failure logs | `{ hop, id }` / `{ hop }` | meeting id only | ✓ FLOWING | No number or message text (pinned by inbound-log tests) |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Full suite at HEAD | `/tmp/phase-reverify-test.log`, exit 0 | 1421/1421 passed | ✓ PASS (orchestrator run) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites above, executed by the orchestrator. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-07 | 36-01, 36-02 | Repeat booking leaks no card token/link; link only via email + confirmed number | ✓ SATISFIED | Truth 1 |
| OPTIN-01 | 36-02, 36-03 | Checkbox copy promises one confirmation text, nothing until YES | ✓ SATISFIED | Truths 2, docs rows |
| OPTIN-02 | 36-01, 36-02 | One link-free YES-asking confirmation; number stored pending | ✓ SATISFIED | Truth 2 |
| OPTIN-03 | 36-01, 36-02 | Signed YES confirms invite+plan kinds; link text once | ✓ SATISFIED | Truth 3 |
| OPTIN-04 | 36-01, 36-02 | Unconfirmed numbers get no link/plan/in-call texts; Ming says confirmation needed | ✓ SATISFIED | Truth 4 |
| OPTIN-05 | 36-01, 36-02 | STOP sticky across webhook and bookings | ✓ SATISFIED | Truth 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed files | — | TODO/FIXME/XXX/TBD/placeholder-stub | — | None found |
| `convex/sms.ts`, `lib/meetings.ts`, routes | — | `console.error` with `{ hop, id }` | ℹ️ Info | Id-only operational logs, pinned by log-leak tests — not stubs |

### Human Verification Required

None. Every phase-36 truth is proven in code and tests with stubbed fetch; nothing in scope needs a live provider. Out of scope (recorded, not human items): the live handset round trip is phase 39 (SMS-03).

### Gaps Summary

No gaps. All 5 roadmap success criteria re-verified at HEAD 084577d with file:line evidence. Post-report churn is wording/coverage movement only: the repeat-reply branch, meetingId-only opt-in call, STOP-first inbound branch, four smsAllowed gates, sticky-STOP mutations, byte-exact D-13/D-14 copy, and docs consent sections are all intact. Full suite green (1421/1421, orchestrator run).

---
_Verified: 2026-10-15T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
