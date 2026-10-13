---
phase: "36"
slug: "booking-link-privacy-and-sms-double-opt-in"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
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
| **Full suite command** | `npm test` (then `npx tsc --noEmit`, `npm run lint`; `npm run build` is owned by phase 37 FIX-08) |
| **Estimated runtime** | not measured in research; record on the first Wave 0 run |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- <the files that task touched>`
- **After every plan wave:** Run `npm test -- convex/sms.test.ts convex/meetings.test.ts app/api/meetings app/api/sms lib/sms.test.ts lib/meetings-attendee.test.ts lib/meetings-optin.test.ts app/api/tavus/tools/send-resource`
- **Before `/gsd:verify-work`:** `npm test` green, plus `npx tsc --noEmit` and `npm run lint` with 0 errors
- **Max feedback latency:** not measured in research; set from the first quick run

---

## Per-Task Verification Map

Task ids are TBD until the plans exist; rows are requirement-level and map each behaviour to its automated command.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | TBD | FIX-07 | — | `book` returns `existing: true` with the same id for a scheduled repeat and a "now" repeat; a different email never matches | convex unit | `npm test -- convex/meetings.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | FIX-07 | — | A repeat reply has no `cardUrl`, no 32-hex token, no `/meeting/`, and message `booking.states.pending`; mail still goes to the submitted email with the card link; a fresh reply keeps `cardUrl` | route unit | `npm test -- app/api/meetings/route.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | FIX-07 | — | A repeat request with a different, ticked phone never texts it: `requestOptin` reads the stored phone (convex) and the route passes only `meetingId` | convex + route unit | `npm test -- convex/sms.test.ts app/api/meetings/route.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | FIX-07 | — | `sendSms` posts `shorten_urls: false` and `custom_ref` when given, and reports `blocked` | lib unit | `npm test -- lib/sms.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | OPTIN-01 | — | The hint equals the D-14 string; `BANNED` matches neither it, `smsOptinText()` nor `SAY.smsConsent` | lib unit | `npm test -- lib/sms.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | OPTIN-02 | — | `requestOptin` cases: none, stopped (no write), confirmed (invite-sms), pending (no second schedule, meeting appended, max 3), capped, request (optin-sms at the window); a night booking is due at 08:00 Sydney in AEST and AEDT | convex unit | `npm test -- convex/sms.test.ts` | ✅ extend (glob + fetch stub, W0) | ⬜ pending |
| TBD | TBD | TBD | OPTIN-02 | — | `sendOptinText` sends exactly once with the exact text, `custom_ref` `swc-optin` and no `http`; refuses an alphanumeric sender before claiming; failure releases (claim and `optinDueAt`); `blocked` records STOP; legacy-only rows are treated as unconfirmed | lib unit | `npm test -- lib/meetings-optin.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | OPTIN-02 | — | `smsOptinText()` is GSM-7, one segment on the expanded form, contains "Spectrum Web Co" and "YES", has no digit, `$` or `/` before the token, and ends with `{optout}` | lib unit | `npm test -- lib/sms.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | OPTIN-03 | — | `isYesMessage` truth table (YES, yes, " Yes! ", y, Y., "yes please", yeah, ok, "yes stop") | lib unit | `npm test -- lib/sms.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | OPTIN-03 | — | Signed inbound YES with the ref calls `sms:confirmOptin`; a YES without or with another ref, or an unsigned YES, does not; STOP wins over YES; a Convex failure answers 503; nothing logs a number or text | route unit | `npm test -- app/api/sms/inbound/route.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | OPTIN-03 | — | `confirmOptin` within 24 h sets `confirmedAt`, kinds invite and plan, and schedules invite-sms for each pending meeting; expired, stopped or already-confirmed rows write nothing; a second YES schedules nothing | convex unit | `npm test -- convex/sms.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | OPTIN-03 | — | `sendInviteText` texts the stored phone once (claim), only when confirmed, ticked and active, and holds in quiet hours; the notify route dispatches both new kinds and rejects unknown kinds | lib + route unit | `npm test -- lib/meetings-optin.test.ts app/api/meetings/notify/route.test.ts` | partial (lib file W0) | ⬜ pending |
| TBD | TBD | TBD | OPTIN-04 | — | Rows with kinds but no `confirmedAt` send no plan text (automatic and sweep) and no in-call `sms-plan`; in-call answers `consent` with the new `SAY.smsConsent`, and `stopped` with `SAY.smsStopped` | lib, convex + route unit | `npm test -- lib/meetings-attendee.test.ts convex/meetings.test.ts app/api/tavus/tools/send-resource/route.test.ts` | ✅ extend (fixtures gain `confirmedAt`) | ⬜ pending |
| TBD | TBD | TBD | OPTIN-05 | — | `recordStop` then `requestOptin` writes nothing and schedules nothing; `recordStop` then YES stays stopped; `sms:recordConsent` no longer exists; a STOP or unsubscribe before and after confirmation both block every sender | convex + lib unit | `npm test -- convex/sms.test.ts lib/meetings-optin.test.ts` | partial (extend + W0) | ⬜ pending |
| TBD | TBD | TBD | Flake (no req id) | — | Timestamp window boundary is deterministic: ±300 accepted, ±301 rejected under a pinned clock | route unit | `npm test -- app/api/sms/inbound/route.test.ts` | ✅ rewrite one case | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `lib/meetings-optin.test.ts` — covers OPTIN-02, OPTIN-03 and OPTIN-05 for `sendOptinText` and `sendInviteText`, mocking `@/lib/convex/server` and stubbing `fetch`, as in `lib/meetings-attendee.test.ts:1-40`
- [ ] `convex/sms.test.ts` module glob — add `"./meetings.ts"` and its module-level imports (Pitfall 1), plus a fetch stub that records `/api/meetings/notify` bodies

No framework install: vitest, convex-test and TypeScript are present.

---

## Manual-Only Verifications

All phase behaviors have automated verification. The Mobile Message account, dedicated number and webhook are not configured in production; this phase is code only.

Out of this phase (recorded from research, not gates here):

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A real handset receives the one confirmation text, replies YES, then receives the meeting link text; STOP blocks later texts | Phase 39 (SMS-03) | Needs the dedicated Mobile Message number and the configured inbound webhook, which this phase does not set up | During phase 39, book with a ticked AU mobile, reply YES, confirm one link text arrives; reply STOP, rebook, confirm nothing is sent |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency within the latency recorded on the first quick run
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
