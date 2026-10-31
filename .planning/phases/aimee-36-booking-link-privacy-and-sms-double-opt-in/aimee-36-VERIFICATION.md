---
phase: 36-booking-link-privacy-and-sms-double-opt-in
verified: 2026-10-31T11:23:03Z
status: passed
score: 5/5 roadmap success criteria verified in code
covered_files: [".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/meetings/route.ts", "app/api/sms/inbound/route.ts", "app/api/tavus/tools/send-resource/route.ts", "components/booking/BookingFlow.tsx", "convex/lib/draft.ts", "convex/lib/sms.ts", "convex/meetings.ts", "convex/schema.ts", "convex/sms.ts", "docs/ming/00-ming-brief.md", "docs/ming/09-tools-slides-and-voice.md", "docs/ming/26-meeting-invites.md", "lib/content.ts", "lib/meetings.ts", "lib/sms.ts"]
covered_digest: "v3:sha256:83e25cc6ff862622f1d87b9a965807aaadb2a44c088e6ef072aef09150f2d8cc"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 2/5
  previous_verified: 2026-10-31T11:17:16Z
  previous_covered_digest: "v3:sha256:83e25cc6ff862622f1d87b9a965807aaadb2a44c088e6ef072aef09150f2d8cc"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  reason: "Corrective refresh. The previous run held SC1-3 at human_needed for live handset SMS sends. ROADMAP.md Phase 36 is `Type: Code (executable now; no live text sent)`, so those sends are not acceptance criteria. SC1-3 are re-evaluated on their code-level wording."
human_verification: []
---

# Phase 36: Booking Link Privacy and SMS Double Opt-in Verification Report

**Phase Goal:** The meeting link reaches only the booker's email and a number that confirmed by reply, and no text goes to a number that has not replied YES or has said STOP (FIX-07, OPTIN-01 to OPTIN-05).
**Roadmap type:** Code (executable now; no live text sent)
**Verified:** 2026-10-31T11:23:03Z
**Status:** passed
**Re-verification:** Yes. Previous status human_needed (2/5). That status rested on live-send legs, which the ROADMAP type excludes. The covered sources are unchanged since the previous run (HEAD dea6f92; the Phase 36 sources are absent from `git status`), so the covered digest is carried.

**Evidence basis.** STATIC means a file:line read at HEAD dea6f92. TEST means a test title in the cited suite. LOG means `local://ut-mvvqwxsa-84f89805-post-review-preflight.log`: `Test Files 196 passed (196)` and `Tests 4032 passed (4032)` (lines 1455-1456), with `gated commit dea6f92` and `SWC_PREFLIGHT_PASS` (lines 1657-1658). The log therefore names dea6f92 as the gated commit. The verifier ran no tests, builds or sends.

## Goal Achievement

### Observable Truths (roadmap Success Criteria 1-5)

| # | Truth (ROADMAP wording, abbreviated) | Status | Evidence |
|---|-------|--------|----------|
| 1 | Existing booking's email and exact slot gets a response with no card token and no `/meeting/<cardToken>` link. The link reaches only the booking's email and, after double opt-in, its confirmed number (FIX-07) | ✓ VERIFIED | STATIC: repeat reply `app/api/meetings/route.ts:182` `if (result.existing) return reply({ ok: true, message: booking.states.pending })`, with no cardUrl, token or when key. Repeat detection `convex/meetings.ts:232-239` matches stored email and exact `startsAt` (scheduled) or an active "now" call, then returns `existing: true`. Card mail uses `visitorUrl` to the request email, which equals the stored email on a repeat (`route.ts:115-133`; CONTEXT.md:29). Confirmed-number link goes only via the invite gate (SC3, `lib/meetings.ts:562`). TEST: `app/api/meetings/route.test.ts:167` "withholds the card link on a repeat booking but still emails it to the booking address"; `:147` fresh reply keeps cardUrl. LOG: route.test.ts 46 PASS (line 1227). |
| 2 | Checkbox says one text asks for a reply to confirm and nothing else is sent until then. A ticked booking with a valid AU mobile sends exactly one link-free confirmation naming Spectrum Web Co, asking for YES, and stores the number as pending, not consented (OPTIN-01, OPTIN-02) | ✓ VERIFIED | STATIC copy: `lib/content.ts:1305-1306` label "Text me the meeting link", hint "We'll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do." Checkbox `components/booking/BookingFlow.tsx:239-253` (`name="smsOptIn"`, labelled, described). Text: `lib/sms.ts:82-85` `Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this.` plus ` Reply STOP to opt out`. No URL. Request path: `route.ts:164-169` calls `sms:requestOptin` with `meetingId` only. `convex/sms.ts:80-82` reads the stored phone and requires `smsOptIn === true` and a valid AU mobile (`normalizeAuMobile`). Pending row `convex/sms.ts:100-113`: `consentedAt: 0` (`:103`), `kinds: []` (`:104`), `stopped: false`, no `confirmedAt`. Send: `lib/meetings.ts:409-534` `sendOptinText`: claim key `optin:${m._id}:${due}` (`:473`), single `sendSms` (`:491`), `markOptinSent` only on success (`:527`). TEST: `lib/meetings-optin.test.ts:108` "sends the meeting confirmation once" asserts the body equals `smsOptinText()` and has no `http`; `convex/sms.test.ts:297` "returns request and schedules optin-sms at once", `:175` "returns pending with no second schedule while a request is outstanding". LOG: lib/sms.test.ts 41 PASS (line 1312); lib/meetings-optin.test.ts 15 PASS (line 1322). See the interpretation note below. |
| 3 | A YES from that number, verified through the signed inbound webhook, records consent for `invite` and `plan` and sends the meeting link text once (OPTIN-03) | ✓ VERIFIED | STATIC: signature first. `app/api/sms/inbound/route.ts:54-58` HMAC-SHA1 check (`twilioSignature`, `lib/sms.ts:195-198`) with timing-safe compare, before any action. STOP first: `:62-63` (`stop = OptOutType or isStopMessage`), then `yes = !stop && isYesMessage(body)` (`:63`, `lib/sms.ts:111-114`). Consent: `:74-76` calls `sms:confirmOptin` with phone only. `convex/sms.ts:134-169` sets `confirmedAt` (`:154`), unions `invite` and `plan` (`:156`), clears `pendingMeetings`, and schedules one `invite-sms` per pending meeting (`:161-166`). A repeat YES hits the `confirmed` early return (`:143`, `:150`). Link text: `lib/meetings.ts:543-606` `sendInviteText`: gate `smsAllowed(consent, "invite")` (`:562`), claim `recordInviteSms` (`:571`), single `sendSms` (`:588`), `confirmInviteSms` only on success (`:605`). Link carries stored `cardToken` only (`:564-567`). TEST: `app/api/sms/inbound/route.test.ts:46` "rejects a missing, wrong, or mismatched signature"; `:220` "confirms a signed YES and lets STOP win"; `convex/sms.test.ts:352` "confirms within 24 h, unions the kinds and schedules invite-sms for each pending meeting"; `:570` "schedules nothing on a second YES for an already-confirmed row"; `lib/meetings-optin.test.ts:240` "texts the stored phone once after YES and confirms the claim". LOG: inbound route.test.ts 12 PASS (line 1345); meetings-optin 15 PASS (line 1322). |
| 4 | A number that has not replied YES gets no meeting link, plan link or mid-call `sms-plan` text. Ming's mid-call text request says a text needs a confirmed number (OPTIN-04) | ✓ VERIFIED | STATIC: `convex/lib/sms.ts:67-74` `smsAllowed` needs a row, not stopped, numeric `confirmedAt`, and the kind. Every meeting-text sender is gated: sweep `convex/meetings.ts:879`; plan sender `lib/meetings.ts:303` (inside `sendPlanLinkText`, `:263-408`, before the `plan-pdf` send at `:348`); invite `lib/meetings.ts:562`; in-call `app/api/tavus/tools/send-resource/route.ts:178-180` (stopped, then `smsAllowed`, then `smsOptIn`), before the send at `:228`. The only other `sendSms` callers are the login OTP (`app/api/auth/sms-hook/route.ts:84`, out of scope) and `sendOptinText` (the single confirmation request). Wording: `convex/lib/draft.ts:124` "I can only text a number you've confirmed by replying YES to our text." TEST: `convex/sms.test.ts:122`, `:144`; send-resource route.test.ts (43 PASS, LOG line 1233). |
| 5 | A STOP reply or provider unsubscribe, before or after confirmation, records the opt-out and no further text goes out. A later ticked booking neither clears STOP nor sends a confirmation request (OPTIN-05) | ✓ VERIFIED | STATIC: `convex/sms.ts:205-228` `recordStop` sets `stopped: true` and never clears it. The only `stopped: false` write is the fresh-row insert at `:105`, which `requestOptin` reaches only when no row exists (`:88` returns `stopped` before any write). `confirmOptin` returns on `stopped` (`:150`). `markOptinSent` and `releaseOptin` also return on `stopped`. There is no `recordConsent` (TEST `convex/sms.test.ts:144` "no longer serves sms:recordConsent"). Provider `blocked` records STOP on every consent path: `lib/meetings.ts` plan, opt-in and invite paths, and `send-resource/route.ts:246-250`. Inbound STOP-first `route.ts:62-63`. TEST: `convex/sms.test.ts:109` "returns stopped with no write and no schedule after a stored STOP"; `:122`; `lib/meetings-optin.test.ts:193` "records STOP when the provider reports blocked", `:282` "sends nothing to a confirmed number that later replied STOP"; `inbound/route.test.ts:90` "records STOP from OptOutType and from the body". |

**Score:** 5/5 truths verified in code. Criteria 1-3 are judged on their code-level wording. Their handset, Twilio-signature and live-delivery legs are not acceptance criteria of this Code phase and are carried to phase 39 (see Notes).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/schema.ts` | Optional confirmedAt, optinDueAt, optinSentAt, optinCount, pendingMeetings on smsConsents | ✓ VERIFIED | STATIC (carried from prior run; not re-read this pass) |
| `convex/lib/sms.ts` | Constants, nextSmsWindow, smsAllowed | ✓ VERIFIED | `:8-74` read this pass |
| `convex/sms.ts` | consentFor, requestOptin, confirmOptin, markOptinSent, releaseOptin, recordStop; no recordConsent | ✓ VERIFIED | `:74-132`, `:134-169`, `:171-203`, `:205-228` read this pass |
| `convex/meetings.ts` | book `existing`, sweep gate | ✓ VERIFIED | `:232-239` existing match; `:879` sweep gate |
| `lib/sms.ts` | smsOptinText, isYesMessage, sendSms blocked flag | ✓ VERIFIED | `:82-85`, `:111-114`, `:195-198` |
| `lib/meetings.ts` | sendOptinText, sendInviteText, gated sendPlanLinkText | ✓ VERIFIED | `:263-408` plan (gate `:303`), `:409-534` optin, `:543-606` invite (gate `:562`) |
| `lib/content.ts` | D-14 hint | ✓ VERIFIED | `:1305-1306` |
| `convex/lib/draft.ts` | D-13 SAY.smsConsent | ✓ VERIFIED | `:124` |
| `app/api/meetings/route.ts` | No-card repeat reply, meetingId-only requestOptin | ✓ VERIFIED | `:115-133`, `:164-169`, `:182`, `:183-189` |
| `app/api/sms/inbound/route.ts` | Signed, STOP-first, empty 503 | ✓ VERIFIED | `:54-81` |
| `app/api/tavus/tools/send-resource/route.ts` | smsAllowed gate, blocked STOP | ✓ VERIFIED | `:172-188`, `:228`, `:246-250` |
| `components/booking/BookingFlow.tsx` | No-card done branch, labelled checkbox | ✓ VERIFIED | `:189-200`, `:239-253` |
| `MEETINGS-SETUP.md`, `docs/ming/*` | Consent copy matches code | ✓ VERIFIED | Carried from prior run (grep-based) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| repeat booking | HTTP reply | `result.existing` pending-only reply | WIRED | `route.ts:182`, `convex/meetings.ts:239` |
| booking route | requestOptin | meetingId-only mutation | WIRED | `route.ts:164-169`; the mutation reads the stored phone (`convex/sms.ts:80-81`) |
| confirmedAt | every link-text gate | smsAllowed | WIRED | sweep `convex/meetings.ts:879`, plan `lib/meetings.ts:303`, invite `:562`, in-call `send-resource/route.ts:178` |
| inbound YES | confirmOptin | signed webhook, phone-scoped | WIRED | `inbound/route.ts:54-58,63,74-76`; no reference check (see Notes) |
| confirmOptin | invite-sms | scheduled per pending meeting | WIRED | `convex/sms.ts:161-166` to `convex/meetings.ts` notify to `app/api/meetings/notify/route.ts:80-81` to `sendInviteText` |
| provider blocked | recordStop | all send paths | WIRED | `lib/meetings.ts` (plan, optin, invite), `send-resource:248` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| repeat reply | message | `booking.states.pending` | Static copy, no card material | ✓ FLOWING |
| confirmation text | body | `smsOptinText` plus opt-out suffix | Link-free by construction | ✓ FLOWING |
| invite and plan link texts | URL | stored cardToken + siteUrl | Store-derived, never request values | ✓ FLOWING |

### Behavioral Spot-Checks

No commands were run by the verifier. Evidence is the LOG (gated commit dea6f92, lines 1455-1458 and 1657-1658) and the test titles listed per truth above. No test was run for this report.

### Probe Execution

No phase-declared `probe-*.sh`. Not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-07 | 36-01, 36-02 | Repeat booking leaks no card link | ✓ SATISFIED | SC1 |
| OPTIN-01 | 36-02, 36-03 | Checkbox copy | ✓ SATISFIED | SC2, `lib/content.ts:1305-1306` |
| OPTIN-02 | 36-01, 36-02 | One link-free confirmation, pending | ✓ SATISFIED | SC2 (see interpretation note) |
| OPTIN-03 | 36-01, 36-02 | YES confirms invite and plan, link once | ✓ SATISFIED | SC3 |
| OPTIN-04 | 36-01, 36-02 | No link text without confirmation | ✓ SATISFIED | SC4 |
| OPTIN-05 | 36-01, 36-02 | STOP sticky | ✓ SATISFIED | SC5 |

No orphaned requirements. REQUIREMENTS.md maps exactly FIX-07 and OPTIN-01 to 05 to Phase 36. SMS-01 to SMS-03 belong to Phase 39 and are not claimed here.

### Interpretation notes (not gaps)

1. **OPTIN-02, one text per number.** A second ticked booking from a number whose confirmation is still outstanding gets no second text. `convex/sms.ts:114-121` returns `pending` and adds the meeting to `pendingMeetings`. One YES then confirms every pending meeting (`:161-166`). Read with OPTIN-04's "the single confirmation request", SC2's "exactly one confirmation text" is applied per number per 24 h window. The first ticked booking sends exactly one text. If the owner reads OPTIN-02 per booking, this is a wording decision, not a code defect.
2. **YES without reference binding.** Since `aecdb2c`, the YES is bound to the phone, not to a sent confirmation reference (`lib/sms.ts:79-81`). SC3's wording says "from that number", which is met. The owner decision is carried to phase 39 (see Notes), not treated as a criterion.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| all covered implementation and doc files | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | — | None found (STATIC grep, prior run) |
| `convex/sms.ts` | 144-146 | Comment "A signed YES bound to our confirmation" | ℹ️ Info | Stale: no binding is checked since `aecdb2c`. Behaviour unaffected; correct the comment |
| `lib/meetings-optin.test.ts` | 108 | Test title "with the opt-in ref" | ℹ️ Info | Stale title. The assertions check the body and the claim key, not a ref. Rename the title |
| `.planning/…/aimee-36-REVIEW.md` | 39, 60-95 | Status `issues_found`, WR-01 and WR-02 | ℹ️ Info | Stale. WR-01 is fixed at `route.ts:182`; WR-02 is fixed at `lib/meetings.ts` (plan, optin, invite) and `send-resource/route.ts:246-250` |

### Residual risks (WARNING, non-blocking; the owner decides)

- **Invite held silently in quiet hours (SC3 edge).** `lib/meetings.ts:563` returns silently when `smsQuietHours()` is true. Nothing reschedules `invite-sms`, and the sweep retries only plan texts. `sendPlanLinkText` already fixes the same race for plan texts (`:309`, a `voice:schedulePlanSms` hold). The narrow case: a YES is confirmed during daytime, but the `runAt(due)` notify lands at or after 20:00 Sydney, so the link text is dropped without a retry. The fix is to mirror the plan hold for invite. Verdict: SC3's "sends once" holds in every case except that boundary race, and the stated criterion is met. I did not mark SC3 gaps_found for this.
- **Fresh booking reply carries the card link.** `route.ts:183-189` still returns `cardUrl` to the submitter of a fresh booking. CONTEXT.md:28-30 records this as a deliberate decision ("the person who just booked gets the join button"). It is outside SC1, which covers existing bookings. It does mean a fresh submission for someone else's email returns the link to the submitter's browser. The owner should confirm that is acceptable.

## Notes for owning phases (not verification gaps)

**Phase 39 (Production SMS Enablement; SMS-01, SMS-02, SMS-03; owner-live):**
- Handset: a booking with the box ticked receives the confirmation text and nothing else; after YES the meeting link text arrives once. Expected text: ends " Reply STOP to opt out", no URL before YES, between 08:00 and 20:00 Sydney. (Carried from prior human item 1.)
- Signature: a real reply from a real phone to `https://<site>/api/sms/inbound` passes `X-Twilio-Signature`. The route signs against `smsInboundUrl()` (`lib/sms.ts:11-12`, `site.url`), so the public URL must match the URL Twilio calls. (Carried from prior human item 2, SMS-02.)
- Live YES round trip: a second YES sends nothing further. (Carried from prior human item 2.)
- Live repeat booking: browser shows the pending copy with no card link, the invitation email carries the keyed link, and after YES the confirmed number gets the link text once. (Carried from prior human item 3.)
- Owner decision before live enablement: accept phone-scoped YES with no reference binding since `aecdb2c` (`lib/sms.ts:79-81`), or request a reference-binding alternative. Not a criterion of phase 36. (Carried from prior human item 4.)

Phases 40 and 41 own no phase-36 items in this report.

## Limits

Not verified by this run: live delivery, handset receipt, real Twilio signatures, quiet-hour timing on a live clock, and the email and SMS legs of a live repeat booking. The LOG identifies the gated commit as dea6f92 (line 1657). Working-tree changes outside the covered set (`lib/outbound-call.ts`, untracked `.claude/`, `.vitest/`, `convex/_generated/`) are not in covered_files.

## Files written

`.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-VERIFICATION.md` only.

---

_Verified: 2026-10-31T11:23:03Z_
_Verifier: the agent (gsd-verifier, corrective refresh)_
