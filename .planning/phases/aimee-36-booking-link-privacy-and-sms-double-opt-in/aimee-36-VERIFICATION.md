---
phase: 36-booking-link-privacy-and-sms-double-opt-in
verified: 2026-10-13T00:00:00Z
status: passed
score: 17/17 must-haves verified
covered_files: [".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-PLAN.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-SUMMARY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-CONTEXT.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-REVIEW.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-SECURITY.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-VALIDATION.md", ".planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-UI-REVIEW.md", "convex/schema.ts", "convex/lib/sms.ts", "convex/sms.ts", "convex/meetings.ts", "convex/sms.test.ts", "convex/meetings.test.ts", "lib/sms.ts", "lib/meetings.ts", "lib/content.ts", "convex/lib/draft.ts", "lib/sms.test.ts", "lib/meetings-optin.test.ts", "lib/meetings-attendee.test.ts", "app/api/meetings/route.ts", "app/api/meetings/notify/route.ts", "app/api/sms/inbound/route.ts", "app/api/tavus/tools/send-resource/route.ts", "app/api/meetings/route.test.ts", "app/api/meetings/notify/route.test.ts", "app/api/sms/inbound/route.test.ts", "app/api/tavus/tools/send-resource/route.test.ts", "components/booking/BookingFlow.tsx", "MEETINGS-SETUP.md", "docs/ming/00-ming-brief.md", "docs/ming/09-tools-slides-and-voice.md", "docs/ming/26-meeting-invites.md", "docs/ming/27-call-visuals.md", "docs/ming/README.md"]
covered_digest: "v3:sha256:ee6d98233ad3326e26adcc8303d3006f7ed33acc78d09d1b77dd1bde10d98f5d"
behavior_unverified: 0
overrides_applied: 0
human_verification: []
re_verification:
  previous_status: passed
  previous_score: 17/17
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 36: Booking Link Privacy and SMS Double Opt-in Verification Report

**Phase Goal:** The meeting link reaches only the booker's email and a number that confirmed by reply, and no text goes to a number that has not replied YES or has said STOP (FIX-07, OPTIN-01 to OPTIN-05).
**Verified:** 2026-10-13T00:00:00Z
**Status:** passed
**Re-verification:** Yes — after two Greptile rounds on PR #30 (7a26ea6: a lost markOptinSent no longer strands a YES, re-request hold runs from the send; abf9fad: a sent mark counts for the current request only when at or after the current due, closing the double-confirmation path and ignoring a late YES to an old message). Opt-in lifecycle truths (OPTIN-02, OPTIN-03, OPTIN-05) re-checked against HEAD; no regressions. Round 3 (e96a5c6): confirm window split from the hold — the due-time fallback applies only while no earlier send exists (first-cycle lost mark); once a send exists a YES needs the current request's own sent mark, so a late YES to an expired text never approves a new request. MEETINGS-SETUP notes the residual (a YES on a later unmarked request waits for expiry + re-ask). Greptile round 4 reviewed all 151 files with 0 comments.

## Goal Achievement

### Observable Truths (roadmap SC 1-5 + all three plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A repeat booking (existing email + exact slot, scheduled or Start-now) returns a response with no card token and no `/meeting/<cardToken>` link; the meeting link reaches only the booking's email and, after double opt-in, its confirmed number (SC 1, FIX-07) | ✓ VERIFIED | `convex/meetings.ts:237` (`existing: true` on both vectors; different email never matches); `app/api/meetings/route.ts:171` honeypot-identical `reply({ ok: true, message: booking.states.pending })` with no cardUrl key (2a9288d WR-01); mail still carries the card link (`route.ts:112-133` unchanged mailMeeting with cardUrl); tests `convex/meetings.test.ts:254` (both vectors + stranger), `app/api/meetings/route.test.ts:146` (repeat reply has no card material) |
| 2 | The booking checkbox tells the visitor they get one text asking them to reply to confirm and that no meeting or plan text is sent until they do; a ticked booking with a valid Australian mobile sends exactly one link-free confirmation naming Spectrum Web Co and asking for YES, storing the number as pending not consented (SC 2, OPTIN-01/02) | ✓ VERIFIED | `lib/content.ts:1160-1161` exact D-14 hint (curly apostrophe) + unchanged `Text me the meeting link` label; `lib/meetings.ts:389-462` sendOptinText (claim `optin:<id>:<due>`, alphanumeric-sender refusal releases, budget refusal releases per 2a9288d IN-02); `convex/sms.ts:57-109` requestOptin (meetingId-only read of stored phone per D-02/D-05, caps, single schedule); re-verified: hold now runs from currentWindowStart (`sms.ts:59-67`, 7a26ea6/abf9fad) so a stale sent mark neither lifts the hold nor earns a second confirmation (test: stale-mark night-due hold); tests `lib/sms.test.ts:211-238`, `lib/meetings-optin.test.ts:313-320`, `convex/sms.test.ts:83-284` |
| 3 | A YES reply from that number, verified through the signed inbound webhook, records consent for the `invite` and `plan` kinds and sends the meeting link text once (SC 3, OPTIN-03) | ✓ VERIFIED | `app/api/sms/inbound/route.ts:88-93` STOP-first, YES only on `type inbound` + isYesMessage + `original_custom_ref === swc-optin`; `convex/sms.ts:111-141` confirmOptin (24 h window off optinSentAt, unions invite+plan, zeroes count, clears pendingMeetings, schedules invite-sms per pending meeting; expired/stopped/confirmed/missing write nothing; second YES schedules nothing); re-verified: window opens from currentWindowStart with due fallback when the sent mark never landed (7a26ea6, lost-mark YES confirms), and the YES must arrive at or after the start so a late YES to an old message is ignored while the new request is unsent (abf9fad); re-verified round 3: confirm uses confirmWindowStart (`sms.ts:71-73`, e96a5c6) — due fallback only when optinSentAt is unset, otherwise only the current request's own marked send opens the window; hold still uses currentWindowStart (unchanged); test pins expired-text YES ignored (confirmedAt unset, pending intact, nothing scheduled); `lib/meetings.ts:493-553` sendInviteText (stored phone, stored checkbox, stored token, meeting-id claim, quiet-hold, ended-meeting skip); tests `convex/sms.test.ts:286-377`, `app/api/sms/inbound/route.test.ts:105-330`, `lib/meetings-optin.test.ts` invite cases |
| 4 | A number that has not replied YES receives no meeting link text, plan link text or mid-call `sms-plan` text, and Ming's mid-call text request answers that a text needs a confirmed number (SC 4, OPTIN-04) | ✓ VERIFIED | `convex/lib/sms.ts:77-85` smsAllowed (confirmedAt numeric + kind earned; legacy rows fail closed); sweep gate `convex/meetings.ts:885`; sendPlanLinkText `lib/meetings.ts:307`; in-call gate `app/api/tavus/tools/send-resource/route.ts:175-177` (stopped-first, then smsAllowed → `SAY.smsConsent`); `convex/lib/draft.ts:111` exact D-13 SAY string; tests `convex/meetings.test.ts:682` (legacy sweep), `lib/meetings-attendee.test.ts:223` (legacy plan text), `send-resource/route.test.ts:299-420` (null/stopped/kind gates) |
| 5 | A STOP reply or provider unsubscribe, before or after confirmation, records the opt-out and no further text goes to that number; a later ticked booking neither clears the stored STOP nor sends it a confirmation request (SC 5, OPTIN-05) | ✓ VERIFIED | `convex/sms.ts:196-220` recordStop (insert-or-patch stopped, never cleared — only stopped:false write is the fresh insert); requestOptin stopped-check before any write (`sms.ts:77`), confirmOptin ignores YES after STOP (`sms.ts:120`); blocked results record STOP on all three senders (`lib/meetings.ts` optin/invite/plan arms, `send-resource/route.ts:247-248` per 2a9288d WR-02); tests `convex/sms.test.ts:109-151` (stickiness both directions), inbound STOP cases, route stopped-number cases; re-verified: both stopped guards first in their mutations, untouched by 7a26ea6/abf9fad |
| 6 | requestOptin covers every branch (none/stopped/invite/pending/capped/request) and confirmOptin is idempotent across webhook retries | ✓ VERIFIED | `convex/sms.ts:57-141`; tests `convex/sms.test.ts:83` (none on missing meeting, unticked box, bad phone), `:122` (confirmed-then-STOP), `:165` (invite at window), `:181-201` (pending + OPTIN_PENDING_MAX trim), `:205+` (capped), `:377` (second YES schedules nothing); re-verified: late-text 24 h hold, lost-mark confirm, past-due lost-mark ignore, stale-mark hold, late-YES-to-old-message ignore (7a26ea6/abf9fad additions); consentFor read-back pins confirmedAt/optinDueAt/optinSentAt/pendingMeetings |
| 7 | A 22:00 AEST and a 21:00 AEDT ticked booking schedule optin-sms at the next 08:00 Sydney while a midday booking schedules at once | ✓ VERIFIED | `convex/lib/sms.ts:56-69` nextSmsWindow (null without tz data → hold); tests `convex/sms.test.ts:250-267` pin `2026-07-01T22:00Z` and `2026-12-01T21:00Z` dues |
| 8 | `sms:recordConsent` no longer exists, so no caller can clear a STOP through it | ✓ VERIFIED | Zero hits for `recordConsent` in convex/lib/app/MEETINGS-SETUP.md/docs outside the deletion-pinning test; test `convex/sms.test.ts:144` asserts the reference rejects |
| 9 | Schema carries the five optional smsConsents fields with consentedAt still required; `convex/lib/sms.ts` has zero imports; both notify unions accept the two new kinds | ✓ VERIFIED | `convex/schema.ts:37-41` (confirmedAt, optinDueAt, optinSentAt, optinCount, pendingMeetings; by_phone unchanged); `convex/lib/sms.ts` dependency-free (moved normalizeAuMobile/sydneyHour, locals deleted in meetings.ts, import extended at `meetings.ts:7`); notify kind unions `convex/meetings.ts:46` + `notify/route.ts:44-50` dispatch optin-sms/invite-sms with 400 preserved for unknown kinds |
| 10 | Both confirmation texts are byte-exact (122 / 125 chars expanded), one GSM-7 segment, link/name/digit/dollar/slash-free before the token, BANNED-clean | ✓ VERIFIED | `lib/sms.ts:91-94` (meeting + A1 plan-only variants with send-time condition comment); tests `lib/sms.test.ts:211-256` (122/125 lengths, single segment, no-link, BANNED pass) and `lib/meetings-optin.test.ts:313-320` |
| 11 | sendSms posts top-level `shorten_urls: false`, passes custom_ref only when given, and reports blocked only on a blocked result status | ✓ VERIFIED | `lib/sms.ts:142-158`; tests `lib/sms.test.ts:56-106` |
| 12 | Variant choice reads pendingMeetings from the consentFor result only; ended meetings get no invite text; failures release without holding | ✓ VERIFIED | `lib/meetings.ts:421-436` (A1 send-time read; unreadable counts as ended); `sendInviteText:495-496` (active + endsAt guard); release paths on quiet/sender/budget/claim failures; tests `lib/meetings-optin.test.ts:119-164` |
| 13 | A Convex record failure on YES or STOP answers an empty 503 with no number or message text in any inbound log; the timestamp window is deterministic (±300 accepted, 301 rejected) | ✓ VERIFIED | `app/api/sms/inbound/route.ts:94-102` (empty 503, `{ hop: "convex" }` only); tests `route.test.ts:270-283` (503) + `:54-86` (deterministic edges); D-16 log shape `{hop, id}` only on the route opt-in-failure arm (`route.ts:157-162`) |
| 14 | Ticked bookings for stopped numbers schedule nothing, second ticked bookings while outstanding schedule nothing new, and the opt-in call never changes the booking reply | ✓ VERIFIED | `convex/sms.ts` stopped/pending arms write nothing schedulable; `app/api/meetings/route.ts:149-166` (best-effort try/catch, reply untouched); tests `route.test.ts:30-60` (requestOptin asserted meetingId-only, failure leaves reply) |
| 15 | Backstop items: PAL prompt line unchanged and true; repeat/fresh card branches key on empty/present cardUrl; hint wraps with height-only growth; checkbox has a short accessible name | ✓ VERIFIED | `scripts/tavus-pal.mjs:258` still `A text needs a stored opt-in`; `BookingFlow.tsx:176-185` (empty cardUrl → pending title, no time/body/button; present cardUrl → join button); `app/globals.css` has no line-clamp/text-overflow/overflow on `.booking__hint`/`.form__consent`; `BookingFlow.tsx:221-232` aria-labelledby/describedby split per e18c593 (name `Text me the meeting link`, hint as description) |
| 16 | Operator and knowledge docs describe confirmation-then-link with sticky STOP, the dedicated-sender requirement and the YES-qualified QA step; quoted strings are byte-exact with no stale copy | ✓ VERIFIED | `MEETINGS-SETUP.md:253` (consent section), `:257` (dedicated-sender step 1), `:278` (QA step 1 `after replying YES`); `docs/ming/00:34` (`has not confirmed by replying YES`); `09` + `26` quote the D-14 hint (`text this number once` counts 2/1); zero hits for `Two texts at most` or `recordConsent` outside .planning |
| 17 | Review, security and UI artefacts are closed: WR-01/WR-02/IN-02 fixed in 2a9288d, SECURITY secured 17/17 with AR-36-01/AR-36-02 accepted, UI 21/24 with fix 2 in e18c593 | ✓ VERIFIED | `2a9288d` stat (route honeypot-identical reply, blocked→STOP on plan arms, IN-02 release) confirmed in current code above; `aimee-36-SECURITY.md:89` (17/17, threats_open 0) with AR-36-01/AR-36-02 accepted; `e18c593` stat (checkbox a11y) confirmed in current code above |

**Score:** 17/17 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/schema.ts` | Five optional smsConsents fields, consentedAt required | ✓ VERIFIED | `:37-41`; index unchanged |
| `convex/lib/sms.ts` | Moved helpers, quiet/opt-in constants, nextSmsWindow, smsAllowed, zero imports | ✓ VERIFIED | All present; no import statements |
| `convex/sms.ts` | Widened consentFor, no recordConsent, requestOptin/confirmOptin/markOptinSent/releaseOptin via local notifyRef | ✓ VERIFIED | No import of convex/meetings.ts |
| `convex/meetings.ts` | book `existing`, optin-sms/invite-sms kinds, smsAllowed sweep gate, shared import | ✓ VERIFIED | `:237` flag; `:46` kinds; `:885` gate; `:7` import; locals deleted |
| `lib/sms.ts` | SMS_OPTIN_REF, variant smsOptinText, isYesMessage, reply-stop, sendSms customRef/blocked, re-exports | ✓ VERIFIED | `:91-94` texts; `:142-158` sendSms; re-export line |
| `lib/meetings.ts` | sendOptinText (A1), sendInviteText, smsAllowed-gated sendPlanLinkText | ✓ VERIFIED | `:389-462` optin; `:493-553` invite; `:307` plan gate |
| `lib/content.ts` | Exact D-14 hint, unchanged label | ✓ VERIFIED | `:1160-1161` |
| `convex/lib/draft.ts` | Exact D-13 SAY.smsConsent | ✓ VERIFIED | `:111` straight apostrophe |
| `app/api/meetings/route.ts` | Honeypot-identical repeat reply, meetingId-only best-effort requestOptin | ✓ VERIFIED | `:171` repeat; `:149-166` opt-in call; old helpers/imports deleted |
| `app/api/meetings/notify/route.ts` | optin-sms/invite-sms dispatch, 400 preserved | ✓ VERIFIED | `:44-50` + sender calls |
| `app/api/sms/inbound/route.ts` | STOP-first YES-on-ref, empty 503, toolSecret unchanged | ✓ VERIFIED | `:88-102` |
| `app/api/tavus/tools/send-resource/route.ts` | smsAllowed gate, stopped-first ordering | ✓ VERIFIED | `:175-177` + `:247-248` blocked→STOP |
| `lib/meetings-optin.test.ts` | New sender/variant/release/blocked/legacy/ended coverage | ✓ VERIFIED | Exists; pins cited above |
| `components/booking/BookingFlow.tsx` | Unchanged no-card branch + a11y split | ✓ VERIFIED | `:176-185` branches; `:221-232` labelledby/describedby |
| `MEETINGS-SETUP.md`, `docs/ming/*` | Shipped consent copy, byte-exact quotes | ✓ VERIFIED | Truth 16 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| book `existing` | HTTP reply without card | `result.existing` → honeypot-identical pending reply | WIRED | Fresh bookings keep cardUrl; mail path untouched |
| requestOptin | stored phone | meetingId-only; mutation reads meetings.phone + smsOptIn | WIRED | Repeat caller cannot divert the text (D-02) |
| confirmedAt | every link-text gate | smsAllowed in sweep, plan sender, invite sender, in-call route | WIRED | Legacy rows fail closed on all four paths |
| scheduler runAt | notify dispatch | optin-sms/invite-sms kinds → sendOptinText/sendInviteText | WIRED | 400 preserved for unknown kinds |
| original_custom_ref swc-optin | confirmOptin | signed inbound YES-on-ref branch | WIRED | Wrong/missing ref, unsigned YES, STOP-charge all ignored |
| pendingMeetings | variant + per-meeting invites | consentFor result only → A1 choice + confirmOptin scheduling | WIRED | Unreadable meetings count as ended |
| blocked result | recordStop | all three lib senders + in-call route | WIRED | 2a9288d WR-02 |
| consentFor confirmedAt | site-side smsAllowed | widened read shape consumed by all gates | WIRED | Read-back pinned by test |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| repeat reply | pending message | `booking.states.pending`, no meeting fields | ✓ FLOWING | No card material crosses HTTP on repeats |
| confirmation text | variant strings | smsOptinText + provider opt-out token | ✓ FLOWING | Link-free; budget on expanded form |
| link texts | meeting URL / PDF URL | stored cardToken + siteUrl, never request values | ✓ FLOWING | shorten_urls false; token links never shortened |
| failure logs | `{ hop, id }` / `{ hop }` | meeting id only | ✓ FLOWING | No number or message text (pinned by inbound-log tests) |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, already run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Phase 36 suites | `/tmp/v36-validation-evidence.txt` at 6287777 | 257/257 | ✓ PASS (orchestrator run) |
| Nyquist validation tests | 0349d45 validation tests | 181/181 | ✓ PASS (orchestrator run) |
| Full gate | `/tmp/v22-mid3/` at a0000ea | 1,257/1,257, tsc, lint, Convex type-check, build GREEN | ✓ PASS (orchestrator run) |
| Full gate at HEAD code | `/tmp/v22-r3/` | 1,334/1,334 tests GREEN | ✓ PASS (orchestrator run) |
| BookingFlow a11y | e18c593 browser check 1440x900 + 390x844 | Recorded in aimee-36-UI-REVIEW.md | ✓ PASS (operator run) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites above, executed by the orchestrator. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-07 | 36-01, 36-02 | Repeat booking leaks no card token/link; link only via email + confirmed number | ✓ SATISFIED | Truths 1, 14, 15 |
| OPTIN-01 | 36-02, 36-03 | Checkbox copy promises one confirmation text, nothing until YES | ✓ SATISFIED | Truths 2, 15, 16 |
| OPTIN-02 | 36-01, 36-02 | One link-free YES-asking confirmation; number stored pending | ✓ SATISFIED | Truths 2, 6, 7, 10, 12 |
| OPTIN-03 | 36-01, 36-02 | Signed YES confirms invite+plan kinds; link text once | ✓ SATISFIED | Truths 3, 11, 12, 13 |
| OPTIN-04 | 36-01, 36-02 | Unconfirmed numbers get no link/plan/in-call texts; Ming says confirmation needed | ✓ SATISFIED | Truth 4 |
| OPTIN-05 | 36-01, 36-02 | STOP sticky across webhook and bookings | ✓ SATISFIED | Truth 5 |
| SMS-03 | Phase 39 (live) | Real handset double opt-in round trip | OUT OF SCOPE | Owned by phase 39; code-side preconditions (send, ref attribution, confirm, single link) proven above with stubbed fetch. Not a phase 36 item. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed files | — | TODO/FIXME/XXX/TBD/placeholder-stub | — | None found |
| `convex/sms.ts`, `lib/meetings.ts`, routes | — | `console.error` with `{ hop, id }` | ℹ️ Info | Id-only operational logs per D-16, pinned by log-leak tests — not stubs |
| `app/api/meetings/route.ts` | 168-170 | Comment overstates honeypot-indistinguishability (email-only Start-now probe residual) | ℹ️ Info | Accepted as AR-36-02 with corrected wording; card link never disclosed |

### Human Verification Required

None. Every phase-36 truth is proven in code and tests with stubbed fetch; nothing in scope needs a live provider. Out of scope (recorded, not human items): the live handset round trip is phase 39 (SMS-03), and the screen-reader listening pass is owned by phase 41's device sign-off. The pre-phase-39 deploy gap (hint promises a confirmation text that cannot go out until the dedicated sender and credentials land) is documented in UI-SPEC Surface 1 Known limits and closes in phase 39.

### Gaps Summary

No gaps. All 17 must-haves re-verified at HEAD with file:line evidence and named tests. Re-verification after 7a26ea6 + abf9fad: the opt-in lifecycle truths hold with the refined window semantics; phase-37.1 touches to covered files (email-key mail URL, memory copy) are orthogonal and leave every phase-36 truth intact. Round-3 delta re-check (e96a5c6): OPTIN-03/OPTIN-05 hold with the split confirm window; STOP guards first in every mutation, untouched. REVIEW closed (WR-01, WR-02, IN-02 fixed in 2a9288d, confirmed in current code), SECURITY secured 17/17 with AR-36-01/AR-36-02 accepted, UI-REVIEW 21/24 with fix 2 landed in e18c593, VALIDATION validated 17/17.

---
_Verified: 2026-10-13T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
