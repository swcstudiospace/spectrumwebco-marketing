---
phase: 36-booking-link-privacy-and-sms-double-opt-in
verified: 2026-10-31T13:49:22Z
status: passed
score: 5/5 roadmap success criteria verified in code
covered_files: [".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/meetings/route.ts", "app/api/sms/inbound/route.ts", "app/api/tavus/tools/send-resource/route.ts", "components/booking/BookingFlow.tsx", "convex/lib/draft.ts", "convex/lib/sms.ts", "convex/meetings.ts", "convex/schema.ts", "convex/sms.ts", "docs/ming/00-ming-brief.md", "docs/ming/09-tools-slides-and-voice.md", "docs/ming/26-meeting-invites.md", "lib/content.ts", "lib/meetings.ts", "lib/sms.ts"]
covered_digest: "v3:sha256:3df77a01a5f2a71d357f83c483a396a7cf92f6c654a2e2d6aafdb99d8d8f1c1b"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  previous_verified: 2026-10-31T13:38:58Z
  previous_covered_digest: "v3:sha256:20b1a19f18b56a917378fd8674c617678b55f22f75847c190b0d6357bb7f7776"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  reason: "Stale-record refresh at HEAD 7b06010. lib/content.ts (covered) changed again in 7b06010 (Realm refusal wording only: the Realm FAQ answer at :1896 and the Realm guarantee body at :1941; no hunk in the D-14 SMS block at :1305-1306, which is byte-identical to 2e4e988 for lines 1302-1308). The blog file changed in 7b06010 and is not covered. No other covered file changed between fe2a962 and 7b06010 (git diff fe2a962 7b06010 lists only lib/content.ts and content/blog/introducing-spectrum-web-co.md). The digest is recomputed with verification.fingerprint over the 16 non-phase covered files and now reads 3df77a01; all five statuses are re-evaluated on the current sources and carry."
human_verification: []
---

# Phase 36: Booking Link Privacy and SMS Double Opt-in Verification Report

**Phase Goal:** The meeting link reaches only the booker's email and a number that confirmed by reply, and no text goes to a number that has not replied YES or has said STOP (FIX-07, OPTIN-01 to OPTIN-05).
**Roadmap type:** Code (executable now; no live text sent)
**Verified:** 2026-10-31T13:49:22Z
**Status:** passed
**Re-verification:** Yes. Previous record: passed (5/5) at fe2a962, covered digest 20b1a19f. HEAD is now 7b06010. The covered set changed only in `lib/content.ts` (Realm copy, not the D-14 SMS copy). The fingerprint was recomputed with `verification.fingerprint` over the 16 non-phase covered files and now reads 3df77a01.

**Evidence basis.** STATIC means a file:line read at HEAD 7b06010 in this pass. The covered files other than `lib/content.ts` are unchanged since fe2a962 (`git diff fe2a962 7b06010`), and `lib/content.ts:1302-1308` matches 2e4e988 byte for byte (md5 7e4eeed4 on both). TEST means a named test title in the cited suite, which exists at HEAD; the suites that pin these behaviours are unchanged since fe2a962 (`convex/sms.test.ts` verified unchanged). LOG means `/tmp/swc-orch/preflight-final-7b06010.log` lines 29-30: `Test Files 196 passed (196)` and `Tests 4032 passed (4032)`, plus line 231 `gated commit 7b06010`. The verifier ran no tests, builds, lints, installs or sends.

## Goal Achievement

### Observable Truths (roadmap Success Criteria 1-5)

| # | Truth (ROADMAP wording, abbreviated) | Status | Evidence |
|---|-------|--------|----------|
| 1 | Existing booking's email and exact slot gets a response with no card token and no `/meeting/<cardToken>` link. The link reaches only the booking's email and, after double opt-in, its confirmed number (FIX-07) | ✓ VERIFIED | STATIC: repeat reply `app/api/meetings/route.ts:182` `if (result.existing) return reply({ ok: true, message: booking.states.pending })`. The reply has no cardUrl, token or `when`. Repeat detection `convex/meetings.ts:221-239` matches stored email and exact `startsAt` (scheduled) or an active "now" call, then returns `existing: true` at `:239`. The invitation mail still goes to the booker's address with the keyed `visitorUrl` (`route.ts:118`, `:129`). The confirmed-number link goes only through the invite gate (SC3, `lib/meetings.ts:562`). TEST: `app/api/meetings/route.test.ts:167` "withholds the card link on a repeat booking but still emails it to the booking address"; `convex/meetings.test.ts:245` "returns the existing meeting when the same booking is submitted twice". LOG: passed in the 7b06010 full run. |
| 2 | Checkbox says one text asks for a reply to confirm and nothing else is sent until then. A ticked booking with a valid AU mobile sends exactly one link-free confirmation naming Spectrum Web Co, asking for YES, and stores the number as pending, not consented (OPTIN-01, OPTIN-02) | ✓ VERIFIED | STATIC copy: `lib/content.ts:1305` label "Text me the meeting link"; `:1306` hint "We'll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do. …" (unchanged at 7b06010, see Evidence basis). Checkbox `components/booking/BookingFlow.tsx:239-253` (`name="smsOptIn"`, `aria-labelledby`, `aria-describedby`). Text `lib/sms.ts:82-85` "Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this." plus the literal STOP suffix, no URL. Send `lib/meetings.ts:409-500`, once per due time under the claim key `optin:<id>:<due>` (`:473-484`) and idempotency key `optin-…-<due>`. Pending, not consented: `convex/sms.ts:88-107` inserts the row with `consentedAt: 0`, `kinds: []`, `pendingMeetings`, and `smsAllowed` (`convex/lib/sms.ts:67-74`) needs numeric `confirmedAt`. TEST: `convex/sms.test.ts:297` "returns request and schedules optin-sms at once for a midday booking"; `:154`, `:175`. LOG: passed in the 7b06010 full run. |
| 3 | A YES from that number, verified through the signed inbound webhook, records consent for `invite` and `plan` and sends the meeting link text once (OPTIN-03) | ✓ VERIFIED | STATIC: signature first. `app/api/sms/inbound/route.ts:54-58` HMAC-SHA1 (`twilioSignature`, `lib/sms.ts:195`) with a length check and `timingSafeEqual` before any action. STOP is decided first: `:61-62`, then `yes = !stop && isYesMessage(body)` (`:63`, `lib/sms.ts:111-114`). `:74-76` calls `sms:confirmOptin` (or `sms:recordStop` for STOP) with the phone only. `convex/sms.ts:134-169` sets `confirmedAt` (`:154`), unions `invite` and `plan` into `kinds` (`:156`), clears `pendingMeetings` (`:158`), and schedules one `invite-sms` per pending meeting (`:161-166`). Send gate `lib/meetings.ts:543-606`: `smsAllowed(consent, "invite")` at `:562`, then a `recordInviteSms` claim once per meeting (`:571`), send at `:588`. TEST: `app/api/sms/inbound/route.test.ts:220` "confirms a signed YES and lets STOP win"; `convex/sms.test.ts:352` "confirms within 24 h, unions the kinds and schedules invite-sms for each pending meeting"; `:652` "claims once per meeting so a racing second claim never double-sends". LOG: passed in the 7b06010 full run. |
| 4 | A number that has not replied YES gets no meeting link, plan link or mid-call `sms-plan` text. Ming's mid-call text request says a text needs a confirmed number (OPTIN-04) | ✓ VERIFIED | STATIC: every meeting-text sender is gated on `smsAllowed`: sweep `convex/meetings.ts:879`; plan sender `lib/meetings.ts:303` (inside `sendPlanLinkText` at `:263`, before the `plan-pdf` send at `:348`); invite `lib/meetings.ts:562`; in-call `app/api/tavus/tools/send-resource/route.ts:175-188` (stopped, then `smsAllowed` at `:178`, then `smsOptIn`), all before the claim and send at `:216-228`. The optin text itself is the only text allowed before YES (`lib/meetings.ts:409-500`). Mid-call refusal copy `convex/lib/draft.ts:124` "I can only text a number you've confirmed by replying YES to our text. Ove confirms it in writing." TEST: `convex/meetings.test.ts:931` "sweep never schedules a plan text without this booking's opt-in" and `:825` "sweep skips plan-sms while the phone call is still live"; the send-resource consent path is covered by the full run. LOG: passed in the 7b06010 full run. |
| 5 | A STOP reply or provider unsubscribe, before or after confirmation, records the opt-out and no further text goes out. A later ticked booking neither clears STOP nor sends a confirmation request (OPTIN-05) | ✓ VERIFIED | STATIC: `convex/sms.ts:205-228` `recordStop` sets `stopped: true` and never clears it. The only `stopped: false` write is the fresh-row insert at `:105`, reached only when no row exists, and `requestOptin` returns `stopped` before any write (`:88`). `confirmOptin` returns on `stopped` (`:150`). `markOptinSent` and `releaseOptin` return on `stopped`. Provider `blocked` records STOP on every send path: `lib/meetings.ts:361`, `:520`, `:598`, and `send-resource/route.ts:248-249`. Inbound OptOutType or STOP body routes to `sms:recordStop` (`inbound/route.ts:61-62`). TEST: `convex/sms.test.ts:109` "returns stopped with no write and no schedule after a stored STOP"; `:122` "returns stopped for a confirmed number that later replied STOP, scheduling no invite"; `:144` "no longer serves sms:recordConsent, so no caller can clear a STOP through it"; `app/api/sms/inbound/route.test.ts:90` "records STOP from OptOutType and from the body". LOG: passed in the 7b06010 full run. |

**Score:** 5/5 truths verified in code. Criteria 1-3 are judged on their code-level wording. Their handset, Twilio-signature and live-delivery legs are not acceptance criteria of this Code phase and are carried to phase 39 (see Notes).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/schema.ts` | Optional confirmedAt, optinDueAt, optinSentAt, optinCount, pendingMeetings on smsConsents | ✓ VERIFIED | STATIC: file unchanged since e16d1e4 (covered; no diff in fe2a962..7b06010) |
| `convex/lib/sms.ts` | Constants, nextSmsWindow, smsAllowed | ✓ VERIFIED | `:53-62` nextSmsWindow, `:67-74` smsAllowed |
| `convex/sms.ts` | consentFor, requestOptin, confirmOptin, markOptinSent, releaseOptin, recordStop; no recordConsent | ✓ VERIFIED | `:21-` consentFor, `:74-132` requestOptin, `:134-169` confirmOptin, `:171-203` markOptinSent and releaseOptin, `:205-228` recordStop |
| `convex/meetings.ts` | book `existing`, sweep gate | ✓ VERIFIED | `:221-239` existing match; `:545` returns `existing`; `:879` sweep gate |
| `lib/sms.ts` | smsOptinText, isYesMessage, sendSms blocked flag, twilioSignature | ✓ VERIFIED | `:67`, `:82-85`, `:111-114`, `:188`, `:195` |
| `lib/meetings.ts` | sendOptinText, sendInviteText, gated sendPlanLinkText | ✓ VERIFIED | `:263` plan (gate `:303`), `:409-500` optin, `:543-606` invite (gate `:562`) |
| `lib/content.ts` | D-14 hint | ✓ VERIFIED | `:1305` label, `:1306` hint, byte-identical to 2e4e988 for `:1302-1308` at 7b06010. 7b06010 hunks are in the Realm copy only (`:1896`, `:1941`) |
| `convex/lib/draft.ts` | D-13 SAY.smsConsent | ✓ VERIFIED | `:124` (file unchanged since e16d1e4) |
| `app/api/meetings/route.ts` | No-card repeat reply, meetingId-only requestOptin | ✓ VERIFIED | `:115-133`, `:164-169`, `:182`, `:183-189` |
| `app/api/sms/inbound/route.ts` | Signed, STOP-first, empty 503 | ✓ VERIFIED | `:27-28` token guard, `:54-81` signature, STOP, confirm, 503 |
| `app/api/tavus/tools/send-resource/route.ts` | smsAllowed gate, blocked STOP | ✓ VERIFIED | `:175-188`, `:228`, `:246-250` |
| `components/booking/BookingFlow.tsx` | No-card done branch, labelled checkbox | ✓ VERIFIED | `:189-200`, `:239-253` |
| `MEETINGS-SETUP.md`, `docs/ming/*` | Consent copy matches code | ✓ VERIFIED | Carried from prior run (grep-based; files unchanged since e16d1e4) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| repeat booking | HTTP reply | `result.existing` pending-only reply | WIRED | `route.ts:182`, `convex/meetings.ts:239` |
| booking route | requestOptin | meetingId-only mutation | WIRED | `route.ts:164-169`; the mutation reads the stored phone (`convex/sms.ts:78-81`) |
| confirmedAt | every link-text gate | smsAllowed | WIRED | sweep `convex/meetings.ts:879`, plan `lib/meetings.ts:303`, invite `:562`, in-call `send-resource/route.ts:178` |
| inbound YES | confirmOptin | signed webhook, phone-scoped | WIRED | `inbound/route.ts:54-58,63,74-76`; no reference check (see Notes) |
| confirmOptin | invite-sms | scheduled per pending meeting | WIRED | `convex/sms.ts:161-166` to the notify route to `sendInviteText` |
| provider blocked | recordStop | all send paths | WIRED | `lib/meetings.ts:361, 520, 598`, `send-resource:248-249` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `BookingFlow` checkbox | `smsOptIn` form field | form submit to `/api/meetings` → `meetings:book` `smsOptIn` | Yes, stored on the meeting row | ✓ FLOWING |
| invite/plan text | `consent` | `sms:consentFor` query on `smsConsents` by phone | Yes, real row | ✓ FLOWING |

### Behavioral Spot-Checks

Not run by this verifier (orchestrator instruction). Behavioural evidence is the named tests listed in the truths table, which exist at HEAD, and the full-suite pass recorded in LOG (4032/4032 at 7b06010).

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| STOP stickiness | `convex/sms.test.ts` "returns stopped with no write and no schedule after a stored STOP" | Existed; full run 4032 passed at 7b06010 | ✓ PASS (LOG) |
| YES confirms and unions kinds | `convex/sms.test.ts` "confirms within 24 h, unions the kinds and schedules invite-sms for each pending meeting" | Existed; full run passed | ✓ PASS (LOG) |
| Signed YES; STOP wins | `app/api/sms/inbound/route.test.ts` "confirms a signed YES and lets STOP win" | Existed; full run passed | ✓ PASS (LOG) |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared for this phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| FIX-07 | 36-01 / 36-02 | Existing booking response carries no card link; link only to booker email and confirmed number | ✓ SATISFIED | Truths 1, 3 |
| OPTIN-01 | 36-02 | Checkbox copy | ✓ SATISFIED | Truth 2 (`lib/content.ts:1305-1306`) |
| OPTIN-02 | 36-02 | One link-free confirmation, pending | ✓ SATISFIED | Truth 2 |
| OPTIN-03 | 36-03 | Signed YES records invite and plan, sends link once | ✓ SATISFIED | Truth 3 |
| OPTIN-04 | 36-03 | No link text before YES; mid-call refusal copy | ✓ SATISFIED | Truth 4 |
| OPTIN-05 | 36-03 | STOP sticky, before or after confirmation | ✓ SATISFIED | Truth 5 |

REQUIREMENTS.md lists FIX-07 and OPTIN-01 to OPTIN-05 as Phase 36, Complete. No orphaned requirement for this phase.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |

None found in the covered implementation files at 7b06010 (no TBD, FIXME, XXX, placeholder or empty-return stubs on the SMS and booking paths).

### Human Verification Required

None. The roadmap type for this phase is Code, and no criterion requires a live text, handset or device. The live legs are recorded under Notes for phase 39.

### Residual Warnings (non-blocking; the owner decides)

- **Quiet-hour edge for the invite text (SC3).** `lib/meetings.ts:563` returns silently when `smsQuietHours()` is true. `convex/sms.ts:134-169` schedules `invite-sms` at `nextSmsWindow(now) ?? now`, which is `now` inside the window. A YES at 19:59:59 Sydney can therefore run the notify after 20:00, and the link text is dropped with no retry. The plan path already holds via `voice:schedulePlanSms` (`lib/meetings.ts:309`), so the invite path could mirror it. SC3's "sends once" holds in every other case, so this is not marked a gap.
- **Fresh booking reply carries the card link.** `route.ts:183-189` returns `cardUrl` to the submitter of a fresh booking, per CONTEXT.md's deliberate decision. SC1 covers existing bookings only, so this is outside the criterion. The owner should confirm it is acceptable.

## Notes for owning phases (not verification gaps)

**Phase 39 (Production SMS Enablement; SMS-01, SMS-02, SMS-03; owner-live):**
- Handset: a booking with the box ticked receives the confirmation text and nothing else; after YES the meeting link text arrives once. Expected text ends " Reply STOP to opt out", with no URL before YES, and sends fall between 08:00 and 20:00 Sydney.
- Signature: a real reply from a real phone to `https://<site>/api/sms/inbound` passes `X-Twilio-Signature`. The route signs against `smsInboundUrl()` (`lib/sms.ts:11`, `site.url`), so the public URL must match the URL Twilio calls.
- Live YES round trip: a second YES sends nothing further.
- Live repeat booking: the browser shows the pending copy with no card link, the invitation email carries the keyed link, and after YES the confirmed number gets the link text once.
- Owner decision before live enablement: accept phone-scoped YES with no reference binding since `aecdb2c` (`lib/sms.ts:79-81`), or request a reference-binding alternative. Not a criterion of phase 36.

Phases 40 and 41 own no phase-36 items in this report.

## Limits

Not verified by this run: live delivery, handset receipt, real Twilio signatures, quiet-hour timing on a live clock, and the email and SMS legs of a live repeat booking. The covered-set change since fe2a962 is `lib/content.ts` only (7b06010, Realm copy). The blog change at 7b06010 is outside the covered set. Working-tree changes outside the covered set (untracked `convex/_generated/`) are not in covered_files. No test, build, lint or install was run by this verifier; test evidence is the 7b06010 preflight log and the named test titles.

## Files written

`.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-VERIFICATION.md` only.

---

_Verified: 2026-10-31T13:49:22Z_
_Verifier: the agent (gsd-verifier, corrective refresh)_
