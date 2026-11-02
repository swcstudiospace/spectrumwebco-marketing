---
phase: 36-booking-link-privacy-and-sms-double-opt-in
verified: 2026-11-01T02:51:23Z
status: passed
score: 5/5 roadmap success criteria verified in code
covered_files: [".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/meetings/route.ts", "app/api/sms/inbound/route.ts", "app/api/tavus/tools/send-resource/route.ts", "components/booking/BookingFlow.tsx", "convex/lib/draft.ts", "convex/lib/sms.ts", "convex/meetings.ts", "convex/schema.ts", "convex/sms.ts", "docs/ming/00-ming-brief.md", "docs/ming/09-tools-slides-and-voice.md", "docs/ming/26-meeting-invites.md", "lib/content.ts", "lib/meetings.ts", "lib/sms.ts"]
covered_digest: "v3:sha256:c2815f9f1f03bfc61784e2f717933f0fc04eb7f777af51c40add987d376e8272"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  previous_verified: 2026-11-01T02:37:05Z
  previous_covered_digest: "v3:sha256:2af2d6c01ce2e1295b563a4372c3fa593d268143a8dfe590e0cafa07920df09c"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  reason: "Refresh at HEAD e453dcc. Since 72f0720 the covered set changed only in lib/content.ts: one copy line at :2057 (the Ultrathink install answer, commit 28e19a9). e453dcc changes README.md only, so the code at HEAD equals 28e19a9. The D-14 SMS block at :1302-1308 is unchanged (md5 7e4eeed4 at 2e4e988, 28e19a9 and HEAD). lib/deck.ts changed at 95377c6 but is outside the covered set. Anchors were spot-checked at HEAD and matched. Truth 5 now says the stopped:false write is in non-test code, and the test titles were re-grepped. The fingerprint was regenerated with verification.fingerprint over the 22 covered paths and reads c2815f9f."
human_verification: []
---

# Phase 36: Booking Link Privacy and SMS Double Opt-in Verification Report

**Phase Goal:** The meeting link reaches only the booker's email and a number that confirmed by reply, and no text goes to a number that has not replied YES or has said STOP (FIX-07, OPTIN-01 to OPTIN-05).
**Roadmap type:** Code (executable now; no live text sent)
**Verified:** 2026-11-01T02:51:23Z
**Status:** passed
**Re-verification:** Yes. Previous record: passed (5/5) at HEAD 72f0720, covered digest 2af2d6c0 (verified 2026-11-01T02:37:05Z). HEAD is now e453dcc. The code is unchanged since 28e19a9: e453dcc changes README.md only. The covered-set change since 72f0720 is lib/content.ts only: one copy line at `:2057` (Ultrathink install answer, commit 28e19a9). The D-14 block at `:1302-1308` is unchanged. The fingerprint was regenerated with `verification.fingerprint` and now reads c2815f9f.

**Evidence basis.** STATIC means a file:line read at HEAD e453dcc in this pass; the code at HEAD equals 28e19a9 (`git diff --stat 28e19a9 HEAD` lists only README.md). Anchors in the truths, artifacts and key-link tables were spot-checked at HEAD (lib/sms.ts, convex/sms.ts, convex/lib/sms.ts, convex/meetings.ts, app routes, lib/meetings.ts, BookingFlow.tsx, schema, draft, lib/content.ts) and matched. `MEETINGS-SETUP.md:268-270` and `docs/ming/26-meeting-invites.md:21` were spot-checked; the rest of `MEETINGS-SETUP.md` and `docs/ming/*` were not re-read line by line. TEST means a named test title in the cited suite; each title was grepped at HEAD (`convex/sms.test.ts:109`, `:122`, `:144`, `:352`, `app/api/sms/inbound/route.test.ts:220`, `app/api/meetings/route.test.ts:167`, `app/api/tavus/tools/send-resource/route.test.ts:554`). LOG means `/tmp/swc-orch/preflight-28e19a9.log` lines 29-30: `Test Files 196 passed (196)` and `Tests 4032 passed (4032)`, with line 13 lint `0 errors, 1 warning` (pre-existing, `lib/meetings-plan-sms.test.ts`), line 20 `ok typecheck:convex`, line 229 `ok build`, and line 230 `gated commit 28e19a9`. `/tmp/swc-orch/tsc-28e19a9.log` line 1 reads `tsc_rc=0`. Against 72f0720 the covered code differs only in lib/content.ts (`:2057`); lib/deck.ts also differs and is outside the covered set. The verifier ran no tests, builds, lints, installs or sends.

## Goal Achievement

### Observable Truths (roadmap Success Criteria 1-5)

| # | Truth (ROADMAP wording, abbreviated) | Status | Evidence |
|---|-------|--------|----------|
| 1 | Existing booking's email and exact slot gets a response with no card token and no `/meeting/<cardToken>` link. The link reaches only the booking's email and, after double opt-in, its confirmed number (FIX-07) | ✓ VERIFIED | STATIC: repeat reply `app/api/meetings/route.ts:182` `if (result.existing) return reply({ ok: true, message: booking.states.pending })`. The reply has no cardUrl, token or `when`. Repeat detection `convex/meetings.ts:221-239` matches stored email and exact `startsAt` (scheduled) or an active "now" call, and returns `existing: true` at `:239`. Booking returns `existing` at `:545`. The invitation mail still goes to the booker with the keyed `visitorUrl` (`route.ts:118`, `:129`). The confirmed-number link goes only through the invite gate (SC3, `lib/meetings.ts:562`). TEST: `app/api/meetings/route.test.ts:167` "withholds the card link on a repeat booking but still emails it to the booking address"; `:245` (convex/meetings.test.ts) "returns the existing meeting when the same booking is submitted twice". |
| 2 | Checkbox says one text asks for a reply to confirm and nothing else is sent until then. A ticked booking with a valid AU mobile sends exactly one link-free confirmation naming Spectrum Web Co, asking for YES, and stores the number as pending, not consented (OPTIN-01, OPTIN-02) | ✓ VERIFIED | STATIC copy: `lib/content.ts:1305` label "Text me the meeting link"; `:1306` hint "We'll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do…" (byte-identical to 2e4e988, see Evidence). Checkbox `components/booking/BookingFlow.tsx:239-253` (`name="smsOptIn"`, `aria-labelledby`, `aria-describedby`). Text `lib/sms.ts:82-85` "Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this." plus `SMS_OPTOUT_SUFFIX` (`:67`). Send `lib/meetings.ts:409-533` (`sendOptinText`) with claim-first (`:474`), `sendSms` (`:491`), mark-sent (`:527`). Request `convex/sms.ts:74-132` inserts a row with `stopped: false` and `confirmedAt` unset (`:100-110`), so the number is pending. Route `app/api/meetings/route.ts:164-169` passes only `meetingId`. TEST: `lib/sms.test.ts:226` "keeps the checkbox label while the hint names the one confirmation text"; `:233` "keeps the meeting confirmation to one link-free GSM-7 segment"; `app/api/meetings/route.test.ts:90` "calls sms:requestOptin once with only the meeting id when the checkbox is checked". |
| 3 | A YES from that number, verified through the signed inbound webhook, records consent for `invite` and `plan` and sends the meeting link text once (OPTIN-03) | ✓ VERIFIED | STATIC: signature first. `app/api/sms/inbound/route.ts:54-58` HMAC-SHA1 (`twilioSignature`, `lib/sms.ts:195`) with a length check and `timingSafeEqual` before any action. STOP is decided first: `:61-62`, then `yes = !stop && isYesMessage(body)` (`:63`, `lib/sms.ts:111-114`). `:74-76` calls `sms:confirmOptin` (or `sms:recordStop` for STOP) with the phone only. `convex/sms.ts:134-169` sets `confirmedAt` (`:154`), unions `invite` and `plan` into `kinds` (`:156`), clears `pendingMeetings` (`:158`), and schedules one `invite-sms` per pending meeting (`:161-166`). Send gate `lib/meetings.ts:562` (`smsAllowed(consent, "invite")`), then claim, send and confirm (`:571-605`). TEST: `convex/sms.test.ts:352` "confirms within 24 h, unions the kinds and schedules invite-sms for each pending meeting"; `app/api/sms/inbound/route.test.ts:220` "confirms a signed YES and lets STOP win"; `lib/sms.test.ts:264` "matches exactly yes or y, never a STOP-charged message". |
| 4 | A number that has not replied YES gets no meeting link, plan link or mid-call `sms-plan` text. Ming's mid-call text request says a text needs a confirmed number (OPTIN-04) | ✓ VERIFIED | STATIC: every meeting-text sender is gated on `smsAllowed`: sweep `convex/meetings.ts:879`; plan sender `lib/meetings.ts:303` (inside `sendPlanLinkText` at `:263`); invite `lib/meetings.ts:562`; in-call `app/api/tavus/tools/send-resource/route.ts:175-188` (stopped at `:177`, then `smsAllowed` at `:178`, then `smsOptIn` at `:184-186`), all before the claim at `:216` and send at `:228`. `smsAllowed` itself requires a non-stopped row with `confirmedAt` and the kind (`convex/lib/sms.ts:67-74`). The optin text is the only text allowed before YES (`lib/meetings.ts:409-533`). Mid-call refusal copy `convex/lib/draft.ts:124` "I can only text a number you've confirmed by replying YES to our text." TEST: `app/api/tavus/tools/send-resource/route.test.ts:451` "gates sms-plan on the plan consent kind, STOP, quiet hours and budget"; `:354` "respects STOP without texting". |
| 5 | A STOP reply or provider unsubscribe, before or after confirmation, records the opt-out and no further text goes out. A later ticked booking neither clears STOP nor sends a confirmation request (OPTIN-05) | ✓ VERIFIED | STATIC: `convex/sms.ts:205-228` `recordStop` sets `stopped: true` and never clears it. The only `stopped: false` write in non-test code under `convex/` and `lib/` is the fresh-row insert at `convex/sms.ts:105`, reached only when no row exists (`:100`). `requestOptin` returns `stopped` before any write (`:88`). `confirmOptin` returns on `stopped` (`:150`). `markOptinSent` and `releaseOptin` return on `stopped` (`:180`, `:199`). Provider `blocked` records STOP on every send path: `lib/meetings.ts:361`, `:520`, `:598`, and `send-resource/route.ts:248-249`. Inbound OptOutType or STOP body routes to `sms:recordStop` (`app/api/sms/inbound/route.ts:61-62`, `:75`). TEST: `convex/sms.test.ts:109` "returns stopped with no write and no schedule after a stored STOP"; `:122` "returns stopped for a confirmed number that later replied STOP, scheduling no invite"; `:144` "no longer serves sms:recordConsent, so no caller can clear a STOP through it"; `app/api/tavus/tools/send-resource/route.test.ts:554` "records STOP when the provider blocks the in-call text, still answering failure". |

**Score:** 5/5 truths verified in code. Criteria 1-3 are judged on their code-level wording. Their handset, Twilio-signature and live-delivery legs are not acceptance criteria of this Code phase and are carried to phase 39 (see Notes).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/schema.ts` | Optional confirmedAt, optinDueAt, optinSentAt, optinCount, pendingMeetings on smsConsents; smsOptIn on meetings | ✓ VERIFIED | `convex/schema.ts:82` `smsOptIn: v.optional(v.boolean())`; the consent fields are unchanged since e16d1e4 (covered; no diff in 7b06010..HEAD) |
| `convex/lib/sms.ts` | Constants, nextSmsWindow, smsAllowed | ✓ VERIFIED | `:53-62` nextSmsWindow, `:67-74` smsAllowed |
| `convex/sms.ts` | consentFor, requestOptin, confirmOptin, markOptinSent, releaseOptin, recordStop; no recordConsent | ✓ VERIFIED | `:21-` consentFor, `:74-132` requestOptin, `:134-169` confirmOptin, `:171-203` markOptinSent and releaseOptin, `:205-228` recordStop; grep finds no `recordConsent` in convex/app/lib |
| `convex/meetings.ts` | book `existing`, sweep gate | ✓ VERIFIED | `:221-239` existing match; `:545` returns `existing`; `:879` sweep gate |
| `lib/sms.ts` | smsOptinText, isYesMessage, sendSms blocked flag, twilioSignature | ✓ VERIFIED | `:67` SMS_OPTOUT_SUFFIX, `:82-85` smsOptinText, `:111-114` isYesMessage, `:162-193` sendSms (`blocked` at `:188`), `:195` twilioSignature |
| `lib/meetings.ts` | sendOptinText, sendInviteText, gated sendPlanLinkText | ✓ VERIFIED | `:263` plan (gate `:303`), `:409-533` optin, `:543-606` invite (gate `:562`, quiet hold `:563`) |
| `lib/content.ts` | D-14 hint | ✓ VERIFIED | `:1305` label, `:1306` hint, byte-identical to 2e4e988 for `:1302-1308` at HEAD (md5 7e4eeed4 on 2e4e988, 28e19a9 and HEAD). The 72f0720..HEAD hunk is at `:2057` (Ultrathink install answer, 28e19a9), outside the D-14 block |
| `convex/lib/draft.ts` | D-13 SAY.smsConsent | ✓ VERIFIED | `:124` |
| `app/api/meetings/route.ts` | No-card repeat reply, meetingId-only requestOptin | ✓ VERIFIED | `:115-133`, `:164-169`, `:182`, `:183-189` |
| `app/api/sms/inbound/route.ts` | Signed, STOP-first, empty 503 | ✓ VERIFIED | `:27-28` token guard, `:54-81` signature, STOP, confirm, 503 |
| `app/api/tavus/tools/send-resource/route.ts` | smsAllowed gate, blocked STOP | ✓ VERIFIED | `:175-188`, `:228`, `:246-250` |
| `components/booking/BookingFlow.tsx` | No-card done branch, labelled checkbox | ✓ VERIFIED | `:170-172` result mapping (`cardUrl` from the reply), `:189-200` done branch (pending title when no cardUrl), `:239-253` checkbox |
| `MEETINGS-SETUP.md`, `docs/ming/*` | Consent copy matches code | ✓ VERIFIED | `MEETINGS-SETUP.md:268-270` describes the signed YES, STOP and window copy. Not re-read line by line in this pass; these files are unchanged since e16d1e4 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| repeat booking | HTTP reply | `result.existing` pending-only reply | WIRED | `route.ts:182`, `convex/meetings.ts:239` |
| booking route | requestOptin | meetingId-only mutation | WIRED | `route.ts:164-169`; the mutation reads the stored phone (`convex/sms.ts:78-81`) |
| confirmedAt | every link-text gate | smsAllowed | WIRED | sweep `convex/meetings.ts:879`, plan `lib/meetings.ts:303`, invite `:562`, in-call `send-resource/route.ts:178` |
| inbound YES | confirmOptin | signed webhook, phone-scoped | WIRED | `inbound/route.ts:54-58,63,74-76`; no reference check (see Notes) |
| confirmOptin | invite-sms | scheduled per pending meeting | WIRED | `convex/sms.ts:161-166` to `meetings:notify`, then `sendInviteText` (`lib/meetings.ts:543`) |
| provider blocked | recordStop | all send paths | WIRED | `lib/meetings.ts:361, 520, 598`, `send-resource:248-249` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `BookingFlow` checkbox | `smsOptIn` form field | form submit to `/api/meetings` → `meetings:book` `smsOptIn` | Yes, stored on the meeting row (`convex/meetings.ts:232-236`, `:520`) | ✓ FLOWING |
| invite/plan text | `consent` | `sms:consentFor` query on `smsConsents` by phone (`convex/sms.ts:21-41`) | Yes, real row | ✓ FLOWING |

### Behavioral Spot-Checks

Not run by this verifier (orchestrator instruction: no tests). Behavioural evidence is the named tests listed in the truths table, each grepped at HEAD, and the full-suite pass recorded in LOG (4032/4032 at 28e19a9, which is the code at HEAD).

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| STOP stickiness | `convex/sms.test.ts` "returns stopped with no write and no schedule after a stored STOP" | Existed; full run 4032 passed at 28e19a9 | ✓ PASS (LOG) |
| YES confirms and unions kinds | `convex/sms.test.ts` "confirms within 24 h, unions the kinds and schedules invite-sms for each pending meeting" | Existed; full run passed | ✓ PASS (LOG) |
| Signed YES; STOP wins | `app/api/sms/inbound/route.test.ts` "confirms a signed YES and lets STOP win" | Existed; full run passed | ✓ PASS (LOG) |
| Repeat booking hides the card | `app/api/meetings/route.test.ts` "withholds the card link on a repeat booking but still emails it to the booking address" | Existed; full run passed | ✓ PASS (LOG) |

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

None found in the covered implementation files at HEAD on the SMS and booking paths (no TBD, FIXME, XXX, placeholder or empty-return stubs). The check was a read of the cited ranges, not a repository-wide scan.

### Human Verification Required

None. The roadmap type for this phase is Code, and no criterion requires a live text, handset or device. Phase 36 owns no owner or operator items of its own. The live legs of criteria 1-3 are recorded under Notes and remain open under phase 39.

### Residual Warnings (non-blocking; the owner decides)

- **Quiet-hour edge for the invite text (SC3).** `lib/meetings.ts:563` returns silently when `smsQuietHours()` is true. `convex/sms.ts:161` schedules `invite-sms` at `nextSmsWindow(now) ?? now`, which is `now` inside the window. A YES at 19:59:59 Sydney can therefore run the notify after 20:00, and the link text is dropped with no retry. The plan path already holds via `voice:schedulePlanSms` (`lib/meetings.ts:309`), so the invite path could mirror it. SC3's "sends once" holds in every other case, so this is not marked a gap.
- **Fresh booking reply carries the card link.** `route.ts:183-189` returns `cardUrl` to the submitter of a fresh booking, per CONTEXT.md's deliberate decision. SC1 covers existing bookings only, so this is outside the criterion. The owner should confirm it is acceptable.

## Notes for owning phases (not verification gaps)

**Phase 39 (Production SMS Enablement; SMS-01, SMS-02, SMS-03; owner-live). Open; not passed by this record:**
- Handset: a booking with the box ticked receives the confirmation text and nothing else; after YES the meeting link text arrives once. Expected text ends " Reply STOP to opt out", with no URL before YES, and sends fall between 08:00 and 20:00 Sydney.
- Signature: a real reply from a real phone to `https://<site>/api/sms/inbound` passes `X-Twilio-Signature`. The route signs against `smsInboundUrl()` (`lib/sms.ts:11`, `site.url`), so the public URL must match the URL Twilio calls.
- Live YES round trip: a second YES sends nothing further.
- Quiet hours (live clock): a YES sent at about 19:59 Sydney must deliver the invite link text once, or the drop described in Residual Warnings is confirmed. Not verified here.
- Live repeat booking: the browser shows the pending copy with no card link, the invitation email carries the keyed link, and after YES the confirmed number gets the link text once.
- Owner decision before live enablement: accept phone-scoped YES with no reference binding since `aecdb2c` (`lib/sms.ts:79-81`), or request a reference-binding alternative. Not a criterion of phase 36.

Phases 40 and 41 own no phase-36 items in this report.

## Limits

Not verified by this run: live delivery, handset receipt, real Twilio signatures, quiet-hour timing on a live clock, and the email and SMS legs of a live repeat booking. The covered-set change since 72f0720 is `lib/content.ts` only (one Ultrathink copy line at `:2057`; the D-14 block is unchanged). `lib/deck.ts` changed at 95377c6 but is outside the covered set. Working-tree changes outside the covered set (untracked `.claude/`, `.vitest/`, `convex/_generated/`) are not in covered_files. The 28e19a9 preflight log notes `tracked files are modified` at gate time (line 231); this verifier did not establish which files those were. No test, build, lint or install was run by this verifier; test evidence is the 28e19a9 preflight log, the tsc log and the named test titles.

## Files written

`.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-VERIFICATION.md` only.

---

_Verified: 2026-11-01T02:51:23Z_
_Verifier: the agent (gsd-verifier, corrective refresh)_
