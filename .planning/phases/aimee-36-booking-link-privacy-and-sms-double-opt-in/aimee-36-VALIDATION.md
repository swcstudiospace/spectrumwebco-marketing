---
phase: "36"
slug: "booking-link-privacy-and-sms-double-opt-in"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-13"
---

# Phase 36 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest ^5.0.3 with convex-test ^0.0.60 |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npm test -- <file> [<file>...]` |
| **Full suite command** | `npm test`, then `npx tsc --noEmit` and `npm run lint`. `npm run build` is owned by phase 37 FIX-08. |
| **Estimated runtime** | 8.01 s for the full suite (`/tmp/v22-mid3/test.log`, 1,257 tests). `/tmp/v36-validation-evidence.txt` has no Duration line. |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- <the files that task touched>`
- **After every plan wave:** Run `npm test -- convex/sms.test.ts convex/meetings.test.ts app/api/meetings app/api/sms lib/sms.test.ts lib/meetings-attendee.test.ts lib/meetings-optin.test.ts app/api/tavus/tools/send-resource`
- **Before `/gsd:verify-work`:** `npm test` green, plus `npx tsc --noEmit` and `npm run lint` with 0 errors. Last full gate at a0000ea: GREEN (`/tmp/v22-mid3/`). The phase 36 review fixes that came after it pass their suites (evidence at 6287777).
- **Max feedback latency:** 8.01 s, measured on the full suite. The per-wave subset is part of it.

---

## Per-Task Verification Map

Evidence: `/tmp/v36-validation-evidence.txt` (6287777, 9 files, 257/257 pass). e18c593 changed only `BookingFlow.tsx` (a11y ids), which has no tests; its browser check is recorded in `aimee-36-UI-REVIEW.md`. Task ids are `<plan>-<task>`, taken from `aimee-36-01-PLAN.md` (wave 1), `aimee-36-02-PLAN.md` (wave 2) and `aimee-36-03-PLAN.md` (wave 1, docs only, verified by its own grep checks). Threat refs come from `aimee-36-SECURITY.md`. Test titles are quoted as `file > describe > it`.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 36-01-02, 36-01-03 | 01 | 1 | FIX-07 | T-36-01-01 | `book` returns `existing: true` with the same id for a scheduled repeat and for a "now" repeat. A different email never matches. | convex unit | `convex/meetings.test.ts` > meetings > "returns the existing meeting when the same booking is submitted twice" | ✅ | ✅ green |
| 36-02-02 | 02 | 2 | FIX-07 | T-36-02-02, T-36-01-01 | A repeat reply has no `cardUrl`, no 32-hex token and no `/meeting/`. It equals `{ ok: true, message: booking.states.pending }` and the honeypot reply. Mail still goes to the submitted email with the card link. A fresh reply keeps `cardUrl`. | route unit | `app/api/meetings/route.test.ts` > POST /api/meetings booking contract > "withholds the card link on a repeat booking but still emails it to the booking address", "replies with the card URL and no dead room contract" | ✅ | ✅ green |
| 36-01-02, 36-01-03, 36-02-02 | 01, 02 | 1, 2 | FIX-07 | T-36-01-02 | A repeat request with a different, ticked phone never texts that phone. `requestOptin` reads the stored phone, the route passes only `meetingId`, and the repeat leaves the stored opt-in alone. | convex + route unit | `convex/sms.test.ts` > sms requestOptin > "reads the meeting's stored phone, so a repeat caller's number is never texted"; `app/api/meetings/route.test.ts` > POST /api/meetings sms opt-in > "calls sms:requestOptin once with only the meeting id when the checkbox is checked"; `convex/meetings.test.ts` > meetings > "leaves the stored opt-in alone when the repeat booking carries a different or missing phone" | ✅ | ✅ green |
| 36-02-01 | 02 | 2 | FIX-07 | T-36-02-03 | `sendSms` posts `shorten_urls: false`, sends `custom_ref` only when given, and reports `blocked`. | lib unit | `lib/sms.test.ts` > sendSms > "passes custom_ref only when given and pins shorten_urls false", "reports blocked only on a blocked result status" | ✅ | ✅ green |
| 36-02-03 | 02 | 2 | OPTIN-01 | T-36-03-01 | The hint equals the D-14 string. `BANNED` matches none of the hint, `smsOptinText()`, `smsOptinText("plan")` or `SAY.smsConsent`. | lib unit | `lib/sms.test.ts` > sms double opt-in copy > "keeps the checkbox label while the hint names the one confirmation text", "keeps price, date, effort and team size off the consent surfaces" | ✅ | ✅ green |
| 36-01-02, 36-01-03 | 01 | 1 | OPTIN-02 | T-36-01-03 | `requestOptin` cases: none, stopped (no write), confirmed (invite-sms), pending (no second schedule, meeting appended), capped, and request (optin-sms at the window). A night booking is due at 08:00 Sydney in both AEST and AEDT. | convex unit | `convex/sms.test.ts` > sms requestOptin > "returns none for a missing meeting, an unticked box or an unparseable phone, writing nothing", "returns stopped with no write and no schedule after a stored STOP", "returns invite and schedules invite-sms at the window for a confirmed row", "returns pending with no second schedule while a request is outstanding", "returns capped past the unanswered cap, scheduling nothing", "returns request and schedules optin-sms at once for a midday booking", "schedules a 22:00 AEST booking at the next 08:00 Sydney", "schedules a 21:00 AEDT booking at the next 08:00 Sydney", "pins the opt-in fields on a consentFor read-back" | ✅ | ✅ green |
| 36-01-02, 36-01-03 | 01 | 1 | OPTIN-02 | — | The pending list keeps at most 3 meetings, newest first (D-02 step 4, `OPTIN_PENDING_MAX`), and only one confirmation text goes out. | convex unit | `convex/sms.test.ts` > sms requestOptin > "keeps at most three pending meetings, newest first" | ✅ | ✅ green: orchestrator run 2026-10-13, 181/181. This was a gap: no test in the original evidence appended more than two meetings, so the validation pass added this one. |
| 36-02-01 | 02 | 2 | OPTIN-02 | T-36-02-06, T-36-02-03 | `sendOptinText` sends exactly once, with the exact text, `custom_ref` `swc-optin`, no `http` and `shorten_urls: false`. It picks the plan-only variant only when every pending meeting has ended. It refuses an alphanumeric sender before claiming. A failure releases the claim and `optinDueAt`. `blocked` records STOP. Stopped, confirmed, already-sent and legacy rows get nothing. It holds in quiet hours. A duplicate claim sends nothing. | lib unit | `lib/meetings-optin.test.ts` > sendOptinText > "sends the meeting confirmation once with the opt-in ref and marks it sent", "sends the plan-only text when every pending meeting has ended", "sends the meeting text when one pending meeting is still active", "treats an unreadable pending meeting as ended", "refuses an alphanumeric sender before claiming and releases the due time", "releases the claim and the due time when the provider send fails", "records STOP when the provider reports blocked", "sends nothing for a stopped, confirmed, already-sent or legacy row", "holds in quiet hours and releases the due time", "sends nothing twice on a duplicate claim" | ✅ | ✅ green |
| 36-02-01 | 02 | 2 | OPTIN-02 | — | `smsOptinText()` is GSM-7 and one segment on the expanded form. It contains "Spectrum Web Co" and "YES", has no digit, `$` or `/` before the token, and ends with the provider opt-out token. Both variants hold this. | lib unit | `lib/sms.test.ts` > sms double opt-in copy > "keeps the meeting confirmation to one link-free GSM-7 segment", "keeps the plan-only confirmation to one link-free GSM-7 segment"; sms opt-out token > "is the literal provider token the send API expands"; `lib/meetings-optin.test.ts` > optin copy budget > "keeps both confirmation variants to one GSM-7 segment" | ✅ | ✅ green |
| 36-02-01 | 02 | 2 | OPTIN-03 | T-36-02-01 | `isYesMessage` truth table: YES, yes, " Yes! ", y, Y. and a YES with an emoji are true. "yes please", yeah, ok, "yes stop", stop and the empty string are false. | lib unit | `lib/sms.test.ts` > sms double opt-in copy > "matches exactly yes or y, never a STOP-charged message" | ✅ | ✅ green |
| 36-02-02 | 02 | 2 | OPTIN-03 | T-36-02-01, T-36-02-04, T-36-02-05 | A signed inbound YES with the ref calls `sms:confirmOptin`. A YES with no ref or another ref does not, and STOP wins over YES. Any badly signed body, including a ref-bound YES signed with the wrong secret, is rejected (401) before dispatch with no Convex call. A Convex failure answers an empty 503. Nothing logs a number or text. | route unit | `app/api/sms/inbound/route.test.ts` > POST /api/sms/inbound > "confirms a signed YES bound to the opt-in ref and ignores any other YES", "rejects wrong signatures and signatures over anything but the exact raw body", "answers an empty 503 when Convex fails so the provider retries", "never logs a phone number or message text" | ✅ | ✅ green. The wrong-secret YES case was added during validation and re-run in the orchestrator run on 2026-10-13 (181/181). |
| 36-01-02, 36-01-03 | 01 | 1 | OPTIN-03 | T-36-01-03, T-36-02-04 | `confirmOptin` within 24 h sets `confirmedAt` and the invite and plan kinds, and schedules invite-sms for each pending meeting. Expired, stopped, already-confirmed and missing rows write nothing. A second YES schedules nothing. | convex unit | `convex/sms.test.ts` > sms confirmOptin > "confirms within 24 h, unions the kinds and schedules invite-sms for each pending meeting", "writes nothing for expired, stopped, already-confirmed and missing rows", "schedules nothing on a second YES for an already-confirmed row" | ✅ | ✅ green |
| 36-02-01, 36-02-03 | 02 | 2 | OPTIN-03 | T-36-01-02 | `sendInviteText` texts the stored phone once under the meeting claim, only when the row is confirmed, the box ticked and the meeting active. It holds in quiet hours. The notify route dispatches both new kinds and rejects unknown kinds. | lib + convex + route unit | `lib/meetings-optin.test.ts` > sendInviteText > "texts the stored phone once after YES and confirms the claim", "sends nothing for an ended meeting, an unconfirmed row or an unticked box", "holds in quiet hours and records STOP when blocked"; `convex/sms.test.ts` > sms invite claim-then-confirm > "claims once per meeting so a racing second claim never double-sends", "releases an unconfirmed claim so a failed send stays retryable"; `app/api/meetings/notify/route.test.ts` > POST /api/meetings/notify attendee kinds > "dispatches optin-sms and invite-sms to the double opt-in senders", "rejects unknown kinds and missing meetings without sending" | ✅ | ✅ green |
| 36-01-01, 36-02-03 | 01, 02 | 1, 2 | OPTIN-04 | T-36-01-04 | Rows with kinds but no `confirmedAt` get no plan text, neither automatic nor from the sweep, and no in-call `sms-plan`. In-call answers `consent` with the new `SAY.smsConsent` and `stopped` with `SAY.smsStopped`. | lib, convex + route unit | `lib/meetings-attendee.test.ts` > sendAttendeePdf plan link text > "skips the text for a legacy row with kinds but no confirmedAt"; `convex/meetings.test.ts` > meetings > "sweep sends no plan text for a legacy row with kinds but no confirmedAt"; `app/api/tavus/tools/send-resource/route.test.ts` > POST /api/tavus/tools/send-resource sms kinds > "refuses sms-plan for a legacy row with kinds but no confirmedAt", "refuses without a stored opt-in and never texts", "respects STOP without texting", "gates sms-plan on the plan consent kind, STOP, quiet hours and budget" | ✅ | ✅ green |
| 36-01-02, 36-01-03, 36-02-01, 36-02-02 | 01, 02 | 1, 2 | OPTIN-05 | T-36-01-03 | `recordStop` followed by `requestOptin` writes and schedules nothing. A YES after STOP stays stopped. STOP is recorded even for a number that never opted in. A stopped row gets no confirmation text. A provider `blocked` and an inbound STOP or unsubscribe record STOP. A confirmed number that replied STOP gets no in-call text. | convex, lib + route unit | `convex/sms.test.ts` > sms requestOptin > "returns stopped with no write and no schedule after a stored STOP"; sms confirmOptin > "writes nothing for expired, stopped, already-confirmed and missing rows"; sms express opt-in > "records STOP even for numbers that never opted in"; `lib/meetings-optin.test.ts` > sendOptinText > "sends nothing for a stopped, confirmed, already-sent or legacy row", "records STOP when the provider reports blocked"; `app/api/sms/inbound/route.test.ts` > POST /api/sms/inbound > "records STOP for an unsubscribe event from the sender and answers 200", "records inbound STOP words and ignores inbound text that merely contains one"; `app/api/tavus/tools/send-resource/route.test.ts` > sms kinds > "respects STOP without texting" | ✅ | ✅ green |
| 36-01-02, 36-01-03, 36-02-01, 36-02-03 | 01, 02 | 1, 2 | OPTIN-05 | T-36-01-03 | `sms:recordConsent` no longer exists. A STOP after confirmation blocks every remaining sender: `requestOptin` (no invite-sms), `sendInviteText`, the automatic plan text and the sweep. | convex + lib unit | `convex/sms.test.ts` > sms requestOptin > "returns stopped for a confirmed number that later replied STOP, scheduling no invite", "no longer serves sms:recordConsent, so no caller can clear a STOP through it"; `lib/meetings-optin.test.ts` > sendInviteText > "sends nothing to a confirmed number that later replied STOP"; `lib/meetings-attendee.test.ts` > sendAttendeePdf plan link text > "skips the text for a confirmed number that later replied STOP and keeps the email result"; `convex/meetings.test.ts` > meetings > "sweep skips plan-text retries that are sent, texted in-call, phoneless, old, exhausted, held or ineligible" (its STOPPED fixture now carries `confirmedAt`) | ✅ | ✅ green: orchestrator run 2026-10-13, 181/181. This was a gap: the original evidence never called the deleted mutation and never tested STOP after confirmation for these senders, so the validation pass added four tests and changed the sweep fixture. |
| 36-02-02 | 02 | 2 | Flake (no req id) | T-36-02-01 | The timestamp window boundary is deterministic under a pinned clock: ±300 s is accepted and ±301 s rejected, along with missing and non-numeric timestamps. | route unit | `app/api/sms/inbound/route.test.ts` > POST /api/sms/inbound > "rejects missing, non-numeric, stale and future timestamps with an empty 401" | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Rows:** 17. **Green:** 17. **Gaps:** none. The two gaps, the OPTIN-02 pending cap and the OPTIN-05 deletion plus STOP-after-confirmation, were closed by added tests that passed in the orchestrator run on 2026-10-13 (181/181).

---

## Wave 0 Requirements

- [x] `lib/meetings-optin.test.ts`: landed with 14 tests: 10 under sendOptinText, 3 under sendInviteText and 1 under optin copy budget. It mocks `@/lib/convex/server` and stubs `fetch`, as in `lib/meetings-attendee.test.ts`. It covers OPTIN-02, OPTIN-03 and OPTIN-05.
- [x] The `convex/sms.test.ts` module glob at lines 8-11 is now `["./sms.ts", "./meetings.ts", "./lib/*.ts"]`. The `beforeEach` fetch stub at lines 55-65 records every call. The `notifyBodies()` helper at lines 27-28 filters those calls to the `/api/meetings/notify` bodies.

No framework install was needed: vitest, convex-test and TypeScript were already present.

---

## Manual-Only Verifications

Every behaviour in this phase has an automated test. This phase is code only. The Mobile Message account, the dedicated number and the webhook are not configured in production.

Phase 39 owns the live handset check. It is not a gate here:

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A real handset receives the one confirmation text, replies YES, then receives the meeting link text. STOP blocks later texts. | Phase 39 (SMS-03) | It needs the dedicated Mobile Message number and the configured inbound webhook, which this phase does not set up. | During phase 39: book with a ticked AU mobile, reply YES and confirm that one link text arrives. Then reply STOP, rebook and confirm nothing is sent. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (plan 03's docs tasks use their grep `<automated>` checks)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10 s (8.01 s measured)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-10-13
