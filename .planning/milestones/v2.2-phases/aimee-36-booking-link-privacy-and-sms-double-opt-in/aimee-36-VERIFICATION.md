---
phase: aimee-36-booking-link-privacy-and-sms-double-opt-in
verified: 2026-11-04T21:57:05Z
status: gaps_found
score: 5/5 roadmap success criteria verified in code as worded; 3 plan-02 must-have truths unmet at 6eaa6b3 (GAP-1, GAP-2, GAP-3, owner decisions, not passed); GAP-4 and GAP-5 closed
covered_files:
  - .planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-PLAN.md
  - .planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-SUMMARY.md
  - .planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-PLAN.md
  - .planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-SUMMARY.md
  - .planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-PLAN.md
  - .planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-SUMMARY.md
  - MEETINGS-SETUP.md
  - app/api/meetings/notify/route.ts
  - app/api/meetings/route.ts
  - app/api/sms/inbound/route.ts
  - app/api/tavus/tools/send-resource/route.ts
  - components/booking/BookingFlow.tsx
  - convex/lib/draft.ts
  - convex/lib/sms.ts
  - convex/meetings.ts
  - convex/schema.ts
  - convex/sms.ts
  - docs/ming/00-ming-brief.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/27-call-visuals.md
  - docs/ming/README.md
  - lib/content.ts
  - lib/meetings-optin.test.ts
  - lib/meetings.ts
  - lib/sms.ts
covered_digest: "v3:sha256:da2f06a327505d23b979cfebe3e10f2882a66d2ffc60c22a101270b327b710dd"
behavior_unverified: 6
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "5/5 roadmap criteria; 3 plan-02 must-have truths unmet at 69d2a54"
  previous_verified: 2026-11-04T21:28:23Z
  previous_covered_digest: "v3:sha256:258d62e9e7d2045cee3480615db4cb49f177ab02113794b67623822b010ac93b"
  gaps_closed:
    - "GAP-4: SECURITY.md is re-opened (status open, threats_open 2). T-36-02-01 and T-36-02-03 are open, and the evidence for both is confirmed at HEAD. Citation drift and a wrong audit count remain (NEW-1)."
    - "GAP-5: lib/meetings-optin.test.ts:108 is renamed to 'sends the meeting confirmation once without a link and marks it sent'. Its body asserts no link (:117). It passes."
  gaps_remaining:
    - "GAP-1: no YES reference binding (D-08, plan 02). Owner decision."
    - "GAP-2: sendSms has no shorten_urls pin and no customRef (D-03, plan 02). Owner decision; the Twilio account setting is unverified."
    - "GAP-3: no inbound timestamp window (plan 02). Owner decision."
    - "NEW-1: SECURITY.md line citations drifted from HEAD and the audit-trail count is wrong (table has 16 threats: 14 closed, 2 open; the audit row says 17 / 15 / 2)."
  regressions: []
  note: "Re-verified at committed HEAD 6eaa6b3 in a clean worktree at /tmp/swc-verify-36-r2. Commits 69d2a54..6eaa6b3 change no phase-36 code: the SMS, booking, webhook and copy sources are byte-identical to 69d2a54. Proof: the 25-path set in the previous record reproduces digest v3:sha256:258d62e9... exactly at HEAD. The covered set now adds lib/meetings-optin.test.ts, which GAP-5 changed; the digest over 26 paths is da2f06a3.... Status is human_needed, not passed: the three plan must-haves fail in code and are owner decisions. They are not passed by this record. The roadmap criteria pass as worded, as before."
human_verification:
  - test: "Handset receipt of the confirmation text for a ticked booking to a real Australian mobile"
    expected: "Exactly one text naming Spectrum Web Co and asking for YES, with no link, ending ' Reply STOP to opt out'. No meeting or Build Plan text arrives before YES."
    why_human: "Carrier delivery to a real handset. Owner-live under phase 39 (SMS-01 to SMS-03)."
  - test: "Signed reply from a real phone to https://www.spectrumweb.co/api/sms/inbound"
    expected: "X-Twilio-Signature validates against smsInboundUrl() (lib/sms.ts:11, site.url). The YES confirms the number. The response is 200."
    why_human: "Needs the live Twilio account, the public URL and a real phone. Owner-live under phase 39."
  - test: "After YES, the link text arrives once; a second YES sends nothing"
    expected: "Exactly one link text. The second YES returns confirmed true with no write and no schedule."
    why_human: "Live send and live provider state. Owner-live under phase 39."
  - test: "Quiet-hour edge (R-1): a YES sent at about 19:59 Sydney on a live clock"
    expected: "The invite link text is delivered once. If it is not, R-1 is confirmed as a dropped text."
    why_human: "Depends on the real Sydney clock and live delivery. Phase 39."
  - test: "Live repeat booking"
    expected: "The browser shows the pending copy with no card link. The invitation email carries the keyed link. After YES the confirmed number gets the link text once."
    why_human: "Needs a live booking, live email and live SMS."
  - test: "Owner decision GAP-1: YES reference binding. Decide one of two options and record it."
    expected: "(a) Accept the phone-scoped design: any signed YES from the number while the 24 h window is open confirms. Amend D-08 and plan 02 (drop the original_custom_ref swc-optin requirement and the wrong-ref truths), SECURITY T-36-02-01, and the test at app/api/sms/inbound/route.test.ts (add a case that pins the accepted behaviour). OR (b) Specify a binding that works on the provider in use, implement it, and add tests for a missing and a wrong binding. The repo's own note at lib/sms.ts:76-77 says the inbound webhook has no custom ref, so option (b) needs a new design, not a copy of the plan."
    why_human: "Accepting a consent-attribution trade-off is an owner decision. Consent questions stay human."
  - test: "Owner decision GAP-2: link shortening and custom reference. Decide and record."
    expected: "(a) Check on the Twilio account that link shortening is off for the sender, and record the check and its date. Then amend plan 02 D-03 and SECURITY T-36-02-03 to say the control is an account setting, and drop the customRef requirement, which the repo's own comment at lib/sms.ts:76-77 says the inbound channel cannot use. OR (b) Add a code-level control and tests. In either case, record that a blocked result is Twilio code 21610 (lib/sms.ts:184)."
    why_human: "Reading the live account setting is an operator action. Accepting an account-default control is an owner decision."
  - test: "Owner decision GAP-3: inbound timestamp window and replay. Decide and record."
    expected: "(a) Accept the replay exposure: confirmOptin is idempotent and only confirms inside the 24 h window after a marked send, so a replayed signed YES inside that window can confirm the number early. Amend plan 02 (remove the 300/301 s truths) and SECURITY T-36-02-01 (HMAC-SHA1, no freshness). OR (b) Add a replay control in code, with tests at the boundary. Twilio's signature covers the URL and parameters only (lib/sms.ts:191-194)."
    why_human: "Accepting replay exposure is a security decision for the owner. Replay questions stay human."
  - test: "Owner decision: the confirmation length deviation (124 and 127 characters, not 122 and 125)"
    expected: "Amend the plan numbers to 124 (meeting) and 127 (plan-only), or change the copy. Both are one GSM-7 segment."
    why_human: "A copy-spec decision. The code and the tests agree with each other, and the plan's numbers are stale."
  - test: "Owner-side before live enablement: set TWILIO_FROM to the dedicated Australian mobile (MEETINGS-SETUP.md:265) and point the Twilio inbound webhook at https://www.spectrumweb.co/api/sms/inbound (MEETINGS-SETUP.md:267)"
    expected: "An alphanumeric sender is refused at send time (lib/meetings.ts:453); the webhook receives signed YES and STOP."
    why_human: "Operator dashboard and environment writes. Not performed here."
---

> Orchestrator note (2026-11-04). GAP-1 to GAP-3 are not controls that were never built. Phase 36 added them in `3a3ffa4` (2026-10-13): the swc-optin YES binding (`SMS_OPTIN_REF`), the `shorten_urls` and `custom_ref` fields on the send, and an inbound timestamp window (±300 s, per the validation row). The timestamp freshness check itself predates phase 36 (phase 29, `ea5b48e`). Commit `e8bb50e` (2026-10-15, "Send login codes and meeting texts through Twilio.") removed all of them. Inspect it with `git show e8bb50e -- app/api/sms/inbound/route.ts lib/sms.ts lib/meetings-optin.test.ts app/api/sms/inbound/route.test.ts`. That commit is an ancestor of HEAD and is on `origin/main`. This note does not check whether main is deployed. The 17/17 verification at `01213cd` predates the removal. Validation row 36-02-02 (`aimee-36-VALIDATION.md:61`) still marks the ±300 s test green, but no such test exists at HEAD. Owner decision: restore the three controls for the Twilio path, or accept their absence in writing after a security re-audit against the Twilio code. `threats_open` in `aimee-36-SECURITY.md` is 2. The earlier 0 was false, and 4f78039 corrected it.

> Orchestrator correction: status is gaps_found, not human_needed. Three plan-02 must-haves are code criteria that fail at 6eaa6b3 (YES reference binding, sendSms shorten_urls and customRef, inbound timestamp window). They need owner decisions, so none of them is passed.

# Phase 36: Booking Link Privacy and SMS Double Opt-in Verification Report

**Phase Goal:** The meeting link reaches only the booker's email and a number that confirmed by reply, and no text goes to a number that has not replied YES or has said STOP (FIX-07, OPTIN-01 to OPTIN-05).
**Roadmap type:** Code (executable now; no live text sent)
**Verified:** 2026-11-04T21:57:05Z
**Status:** human_needed
**Re-verification:** Yes. Previous record: gaps_found (5/5 roadmap, 3 plan must-haves unmet) at 69d2a54.

**Scope.** This record covers committed HEAD 6eaa6b3 only, in the clean worktree /tmp/swc-verify-36-r2. The owner's uncommitted working-tree edits (app/globals.css, app/news/news.css, lib/motion/reveal.ts, lib/motion/spine.ts) are excluded and were not read. No live provider, paid service, SMS or email was used. Nothing was deployed or changed in the owner repository.

**Evidence basis.** Code claims are file:line reads at 6eaa6b3 in this pass. Test evidence: `npx vitest run convex/sms.test.ts convex/meetings.test.ts lib/meetings-optin.test.ts lib/sms.test.ts app/api/sms/inbound/route.test.ts app/api/meetings/route.test.ts app/api/meetings/notify/route.test.ts app/api/tavus/tools/send-resource/route.test.ts lib/meetings-attendee.test.ts` with `CONVEX_DEPLOY_KEY` unset. Result: 9 files, 376 tests passed, exit 0 (log: `/tmp/swc-verify-out2/36/vitest-run-9-files.log`). Lint, typecheck, the full suite, Playwright and the build were not run, per instruction.

**What changed since 69d2a54.** Commits fe84391, 8c14c5d, da6112e, 3f2c2c0, 4f78039, 65492c0 and 6eaa6b3 touch no phase-36 code. Phase-36 changes in that range:
- 4f78039: SECURITY.md re-opened (GAP-4). Read in full.
- da6112e: `lib/meetings-optin.test.ts:108` renamed (GAP-5). Read in full.
- 3f2c2c0: `content/guides/ai-hosted-intro-call.md` note-keeping sentence. Outside the covered set; no phase-36 criterion depends on it.
- Other commits are in other phases' files (auth, login, wallets, phase 56 SECURITY).

The covered-code digest is unchanged. The 25-path set from the previous record gives `v3:sha256:258d62e9...` at HEAD, byte-identical to 69d2a54.

## Goal Achievement

### Roadmap Success Criteria (ROADMAP.md phase 36, 1-5)

| # | Criterion (abbreviated) | Status | Evidence at 6eaa6b3 |
|---|---|---|---|
| 1 | An existing booking gets no card token and no `/meeting/<cardToken>` link in the HTTP reply; the link reaches only the booker's email and, after double opt-in, the confirmed number | ✓ VERIFIED (code, test) | Repeat reply `app/api/meetings/route.ts:182` `if (result.existing) return reply({ ok: true, message: booking.states.pending })`, with no cardUrl, status or when. Repeat detection `convex/meetings.ts:217-220` (scheduled: same email, exact `startsAt`, active; now: active `mine` meeting), returns `existing: true` at `:235`; `book` forwards it at `:544`. Card mail still goes to the booker with the keyed URL: `route.ts:118` (`visitorUrl`) and `:129`. Post-YES link text goes to the stored phone only: `lib/meetings.ts:555-627`. Test: `app/api/meetings/route.test.ts:167` "withholds the card link on a repeat booking but still emails it to the booking address" (pass). |
| 2 | Checkbox says one text asks for YES and nothing else goes out until then; a ticked booking with a valid AU mobile sends exactly one link-free confirmation naming Spectrum Web Co, asking YES, stored as pending | ✓ VERIFIED (code, test) | Label and hint `lib/content.ts:1305-1306`; hint string checked byte-for-byte against the D-14 text (269 characters, curly apostrophes). Checkbox `components/booking/BookingFlow.tsx:239-253` (`name="smsOptIn"`, `aria-labelledby`, `aria-describedby`). Pending row `convex/sms.ts:93-106`: inserted with `consentedAt: 0`, `kinds: []`, `stopped: false`, `optinDueAt`, no `confirmedAt`. Exactly one text: `convex/sms.ts:84-123` returns `pending` while a request is outstanding; `lib/meetings.ts:421-549` `sendOptinText` claims `optin:<id>:<due>` (`:485`) and sends `smsOptinText` (`lib/sms.ts:78-81`), which names Spectrum Web Co, asks for YES and has no URL. Tests: `lib/meetings-optin.test.ts:108` (pass; asserts body, idempotency key, no `http`), `lib/sms.test.ts:229` "keeps the meeting confirmation to one link-free GSM-7 segment" (pass). |
| 3 | A YES from that number, verified through the signed inbound webhook, records `invite` and `plan` consent and sends the link text once | ✓ VERIFIED as worded (code, test); see GAP-1 | Signature first: `app/api/sms/inbound/route.ts:54-58` (HMAC-SHA1 via `twilioSignature`, `lib/sms.ts:191-193`, timing-safe compare). STOP is decided first (`:62`), then YES (`:63`). `sms:confirmOptin` gets phone only (`:74-77`). `convex/sms.ts:127-162` sets `confirmedAt` and `consentedAt` (`:146-148`), unions `invite` and `plan` (`:149`), clears `pendingMeetings` (`:151`), and schedules one `invite-sms` per pending meeting (`:154-159`). Link text: `lib/meetings.ts:574` `smsAllowed(consent,"invite")`, claim keyed on meeting id (`:583-599`), once. Tests: `convex/sms.test.ts:353` "confirms within 24 h, unions the kinds and schedules invite-sms for each pending meeting" (pass); `app/api/sms/inbound/route.test.ts:220` "confirms a signed YES and lets STOP win" (pass; a YES with no reference confirms). |
| 4 | A number that has not replied YES gets no meeting, plan or mid-call `sms-plan` text; Ming's mid-call request says a text needs a confirmed number | ✓ VERIFIED (code, test) | Every link-text gate uses `smsAllowed`: sweep `convex/meetings.ts:883`; plan `lib/meetings.ts:315`; invite `lib/meetings.ts:574`; in-call `app/api/tavus/tools/send-resource/route.ts:177-179` (stopped first, then `smsAllowed`). `smsAllowed` (`convex/lib/sms.ts:67-74`) requires a non-stopped row, a numeric `confirmedAt`, and the kind. Ming line `convex/lib/draft.ts:124` is byte-exact with D-13 (checked: straight apostrophe, text as locked). Tests: `app/api/tavus/tools/send-resource/route.test.ts:484` "refuses sms-plan for a legacy row with kinds but no confirmedAt" (pass); `convex/meetings.test.ts:713` "sweep sends no plan text for a legacy row with kinds but no confirmedAt" (pass). |
| 5 | STOP or a provider unsubscribe, before or after confirmation, records opt-out; no further text; a later ticked booking neither clears STOP nor requests confirmation | ✓ VERIFIED (code, test) | `convex/sms.ts:198-221` `recordStop` sets `stopped: true` and never clears it. The only `stopped: false` write in non-test code is the fresh-row insert at `convex/sms.ts:98`, inside `if (!row)` (`:93`). `requestOptin` returns `stopped` before any write (`:81`); `confirmOptin` returns on `stopped` (`:143`); `markOptinSent` (`:173`) and `releaseOptin` (`:192`) return early. Client gates: `lib/meetings.ts:441` returns on stopped. Provider `blocked` records STOP on every send path: `lib/meetings.ts:373`, `:532`, `:610`; `send-resource/route.ts:248-249`. Inbound STOP or `OptOutType=STOP`: `route.ts:61-62`, `:75`. Tests: `convex/sms.test.ts:145` "no longer serves sms:recordConsent, so no caller can clear a STOP through it" (pass); `convex/sms.test.ts:79` recordStop (pass). |

**Score:** 5/5 roadmap criteria verified in code as worded. Criteria 1, 3 and 5 are verified on the behaviour the roadmap states. Criterion 3 is not verified on the plan's reference binding (GAP-1).

### Plan must-haves at 6eaa6b3

These are the plans' own truths. Each was checked against code at HEAD.

| Must-have (source) | Status | Evidence at 6eaa6b3 |
|---|---|---|
| A signed YES carrying `original_custom_ref` `swc-optin` confirms; a YES with a missing or other ref does not (plan 02; D-08) | ✗ FAILED (owner decision) | `app/api/sms/inbound/route.ts:63-76` confirms any signed YES for a phone. No `SMS_OPTIN_REF`, `swc-optin`, `original_custom_ref` or `custom_ref` in app, lib, convex, components, scripts or docs outside `.planning` (grep, no match). `lib/sms.ts:76-77` states the channel has no custom ref. The rejected alternative in D-08, "Ignoring original_custom_ref", is the shipped behaviour. → GAP-1 |
| `sendSms` posts top-level `shorten_urls: false`, passes `custom_ref`, and reports `blocked` only on `results[0].status === "blocked"` (plan 02; D-03) | ✗ FAILED (owner decision) | `lib/sms.ts:158-189` posts form-encoded `To`, `From`, `Body` (`:174`). No `shorten_urls`, no `customRef` parameter (grep, no match). `blocked` is `code === 21610` (`:184`). → GAP-2 |
| The timestamp window is deterministic at ±300 s accepted and 301 s rejected under a pinned clock (plan 02) | ✗ FAILED (owner decision) | `app/api/sms/inbound/route.ts` has no freshness or timestamp check. `lib/sms.ts:191-193` signs URL plus sorted parameters only. `app/api/sms/inbound/route.test.ts` has no 300, 301 or `setSystemTime` case; its test list (`:39` to `:241`) has none. → GAP-3 |
| Meeting confirmation is exactly 122 characters expanded and plan-only 125 (plan 02; D-06, A1) | ◐ DEVIATION (documented) | Measured: meeting text 124 characters, plan-only 127 (`lib/sms.ts:78-81` with `SMS_OPTOUT_SUFFIX` = ` Reply STOP to opt out`). Both are ASCII and one GSM-7 segment. The literal Twilio suffix replaces the Mobile Message expansion, documented at `MEETINGS-SETUP.md:260-261`. The plan's numbers are stale. |
| `SMS_OPTIN_REF` = `swc-optin` in `lib/sms.ts` (plan 02 artifact) | ✗ FAILED (owner decision) | Same root as GAP-1. |
| Test "sends the meeting confirmation once with the opt-in ref and marks it sent" (plan 02 test) | ✓ FIXED (GAP-5) | Renamed to "sends the meeting confirmation once without a link and marks it sent" (`lib/meetings-optin.test.ts:108`). The body asserts the body text, the idempotency key, `not.toMatch(/http/)` (`:117`), and the claim and `markOptinSent` calls. Passes. |
| Every other plan 01 and 02 truth (repeat reply, `requestOptin` modes, quiet-hour scheduling, `confirmOptin` windows, `smsAllowed` gates, in-call order, 503 on Convex failure, number-free logs, notify kinds, `isYesMessage` exact match, `reply stop`, D-13 SAY, D-14 hint) | ✓ VERIFIED (code and test) | `convex/sms.test.ts:353,479,507,571`; `lib/meetings-optin.test.ts:108,130,139`; `app/api/sms/inbound/route.test.ts:162` (empty 503 on Convex failure), `:176` (503 on deadline), `:241` (no number or text in logs); `app/api/meetings/route.test.ts:167`; `convex/meetings.test.ts:713`; `lib/sms.test.ts:229`. `isYesMessage` (`lib/sms.ts:107-110`) is exact after NFKC, lowercase and non-letter collapse. `reply stop` is in `STOP_WORDS` (`lib/sms.ts:97`). |
| Plan 03 docs: sender must be dedicated, YES and STOP webhook, no `sms:recordConsent`, quoted hint exact, QA step 1 YES-qualified, no stale "Two texts at most" (plan 03) | ✓ VERIFIED (docs) | `MEETINGS-SETUP.md:260-261` (consent, confirmation text), `:265` (dedicated sender: an alphanumeric sender cannot receive YES or STOP), `:267-268` (webhook for YES and STOP), `:325` (QA step 1: "after replying YES to the confirmation text"). `docs/ming/00-ming-brief.md:34` "has not confirmed by replying YES"; `docs/ming/09-tools-slides-and-voice.md:81,99` quote the hint exactly; `docs/ming/26-meeting-invites.md:21`; `docs/ming/27-call-visuals.md:35`; `docs/ming/README.md:35`. Grep for `Two texts at most`, `recordConsent`, `recordSmsInviteConsent` and `sendSmsInvite` outside `.planning` (app, lib, convex, components, docs, MEETINGS-SETUP.md, content, scripts): no match outside a test title that asserts the removal (`convex/sms.test.ts:145`). |

### Required Artifacts (checked at 6eaa6b3)

| Artifact | Status | Details |
|---|---|---|
| `convex/schema.ts` | ✓ | `smsConsents` `:25-42`: `consentedAt` required (`:27`); five optional fields `confirmedAt`, `optinDueAt`, `optinSentAt`, `optinCount`, `pendingMeetings` (`:37-41`). |
| `convex/lib/sms.ts` | ✓ | Zero imports. Constants `:12-21`; `normalizeAuMobile` `:25`, `sydneyHour` `:36`, `nextSmsWindow` `:53`, `smsAllowed` `:67-74`. |
| `convex/sms.ts` | ✓ (behaviour), ✗ (ref) | `consentFor` `:14-34`; `requestOptin` `:67-125`; `confirmOptin` `:127-162`; `markOptinSent` `:164-182`; `releaseOptin` `:184-196`; `recordStop` `:198-221`. No `recordConsent` export. |
| `convex/meetings.ts` | ✓ | Repeat `:217-235`; `book` returns `existing` `:544`; notify union `:550`; sweep gate `:883`. |
| `lib/sms.ts` | ✓ (behaviour), ✗ (plan artifact) | `smsOptinText(variant)` `:78-81`; `STOP_WORDS` with `reply stop` `:97`; `isYesMessage` exact `:107-110`; `sendSms` `:158-189` lacks `shorten_urls` and `customRef`; `twilioSignature` `:191-194`. |
| `lib/meetings.ts` | ✓ | `sendPlanLinkText` (gate `:315`, blocked `:373`); `sendOptinText` `:421-549` (variant `:478`, claim `:485`, blocked `:531`); `sendInviteText` `:555-627` (gate `:574`, quiet return `:575`, blocked `:610`). |
| `lib/content.ts` | ✓ | Hint `:1306` equals the D-14 string (269 characters). Label `:1305`. |
| `convex/lib/draft.ts` | ✓ | `SAY.smsConsent` `:124` equals D-13 (straight apostrophe). `SAY.smsStopped` `:125`. |
| `app/api/meetings/route.ts` | ✓ (behaviour), ✗ (ref) | Repeat reply `:182`; `requestOptin` best-effort, meetingId only, `:164-177`; fresh reply keeps `cardUrl` `:183-189`. |
| `app/api/meetings/notify/route.ts` | ✓ | Dispatches `optin-sms` and `invite-sms`; unknown kinds return 400 (verified by its test suite, run in the 9-file pass). |
| `app/api/sms/inbound/route.ts` | ✓ (behaviour), ✗ (ref, freshness) | Signed `:54-58`; STOP first `:62`; YES `:63`; empty 503 on deadline `:78-82` and on Convex failure `:83-87`. No reference, no freshness. |
| `app/api/tavus/tools/send-resource/route.ts` | ✓ | Stopped `:177`, `smsAllowed` `:178`, `smsOptIn` check `:186`, send `:228`, blocked STOP `:248-249`. |
| `components/booking/BookingFlow.tsx` | ✓ | Pending title with no body or button when `cardUrl` is empty (`:190-203`); checkbox `:239-253`. |

### Key Link Verification

| From | To | Via | Status |
|---|---|---|---|
| repeat booking | HTTP reply without card | `result.existing` at `route.ts:182` and `convex/meetings.ts:235` | WIRED |
| booking route | `requestOptin` | meetingId-only mutation at `route.ts:164-169` | WIRED |
| `confirmedAt` | every link-text gate | `smsAllowed` at `convex/meetings.ts:883`, `lib/meetings.ts:315,574`, `send-resource/route.ts:178` | WIRED |
| inbound YES | `confirmOptin` | signed webhook, phone-scoped, `inbound/route.ts:54-58,63,74-77` | WIRED, no reference binding (GAP-1) |
| `confirmOptin` | `invite-sms` | scheduled per pending meeting, `convex/sms.ts:154-159` | WIRED |
| provider `blocked` | `recordStop` | `lib/meetings.ts:373,532,610`, `send-resource/route.ts:248-249` | WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Status |
|---|---|---|---|
| BookingFlow checkbox | `smsOptIn` | form to `/api/meetings` to `meetings:book`, stored on the row | FLOWING |
| invite and plan text gate | `consent` | `sms:consentFor` on `smsConsents` by phone (`convex/sms.ts:14-34`) | FLOWING |

## Gaps for the Owner

Each item is a finding for the owner. Nothing was patched.

- **GAP-1: no YES reference binding (D-08, plan 02). Owner decision.** `app/api/sms/inbound/route.ts:63-76` confirms any signed YES for a phone whose window is open. The exact decision: **(a)** accept the phone-scoped design, then amend D-08, plan 02 (the `original_custom_ref swc-optin` truths and `SMS_OPTIN_REF`), SECURITY T-36-02-01, and add a test that pins the accepted behaviour; **or (b)** specify a confirmation binding that the inbound channel can carry (`lib/sms.ts:76-77` says it has no custom ref, so this is a new design), implement it, and add tests for a missing and a wrong binding. Record the choice either way.

- **GAP-2: `sendSms` lacks the `shorten_urls` pin and `customRef` (D-03, plan 02). Owner decision and account check.** `lib/sms.ts:158-189`. The exact decision: **(a)** check on the Twilio account that link shortening is off for the sender, record the check and its date, then amend plan 02 D-03 and SECURITY T-36-02-03 to state that shortening is controlled by the account setting, and drop `customRef` (the repo says the inbound channel has no custom ref); **or (b)** add a code-level control and tests. Either way, record that a blocked result is Twilio code 21610 (`lib/sms.ts:184`). The account setting was not read here.

- **GAP-3: no inbound timestamp window (plan 02). Owner decision (replay).** `lib/sms.ts:191-193` signs the URL and sorted parameters only. The ±300/301 s window cannot be built on it as specified, and the known flake test was removed with it. Exposure: `confirmOptin` is idempotent and only confirms inside the 24 h window after a marked send. The exact decision: **(a)** accept the replay exposure, amend plan 02 (remove the 300/301 s truths) and SECURITY T-36-02-01 (HMAC-SHA1, no freshness); **or (b)** add a replay control with boundary tests.

- **GAP-4: SECURITY.md is stale. Closed for status, with a new finding.** The register is now `status: open`, `threats_open: 2`, with T-36-02-01 and T-36-02-03 open and the evidence stated. Both are confirmed at HEAD: no reference binding, no timestamp check, no `shorten_urls` or `customRef`. See NEW-1 for the remaining defects in that file.

- **GAP-5: test title. Closed.** `lib/meetings-optin.test.ts:108` now matches its assertions and passes.

- **NEW-1: SECURITY.md citations and counts (new, code-level documentation).** The register and its audit trail do not match HEAD:
  - The table has 16 threats: 14 closed, 2 open (`| T-36-0x-0y |` rows, counted by grep). The audit trail row "2026-11-04 | 17 | 15 | 2" and the 2026-10-13 row "17 | 17 | 0" state 17 threats; the table has 16 (15 mitigate, 1 accept).
  - Line citations have drifted. Spot-checked at HEAD: `route.ts:172` is `:182`; `convex/meetings.ts:237` is `:235`; `convex/meetings.ts:540` is `:544`; `convex/sms.ts:85` is `:98`; `convex/sms.ts:195` is `:218`; `lib/meetings.ts:281` is `:315`; `lib/meetings.ts:505` is `:574`; `send-resource/route.ts:176` is `:178`; `lib/content.ts:1161` is `:1306`. The named controls exist at HEAD; only the citations are wrong.
  - Owner fix: correct the audit-trail counts to 16 / 14 / 2 (and "15 mitigate" in the 2026-10-13 wording), and re-cite every row at the commit the security gate audits. Do not re-close T-36-02-01 or T-36-02-03 until GAP-1 to GAP-3 are decided.

- **Deviation (documented, not a failure):** confirmation texts are 124 and 127 characters, not 122 and 125, because the literal Twilio suffix replaces the Mobile Message expansion. Still one GSM-7 segment. Owner: amend the plan's numbers, or accept them.

### Residual Warnings (non-blocking; owner decides)

- **R-1. Quiet-hour edge for the invite text.** `convex/sms.ts:154` schedules at `nextSmsWindow(now) ?? now`. A YES at 19:59:59 Sydney can run the notify after 20:00. `lib/meetings.ts:575` returns silently, so the link text is dropped with no claim and no retry. The plan path holds through `voice:schedulePlanSms` (`lib/meetings.ts:316-326`); the invite path does not. Confirm on a live clock in phase 39.
- **R-2.** A fresh booking's reply still carries `cardUrl` (`app/api/meetings/route.ts:183-189`), per D-01. Owner confirms.
- **R-3.** The repeat-booking existence signal via an email-only Start-now probe is an accepted risk (SECURITY AR-36-02). Not re-assessed here.

## Behavioral Spot-Checks

| Files | Command | Result |
|---|---|---|
| the nine targeted files (listed above) | `npx vitest run <nine files>` with `CONVEX_DEPLOY_KEY` unset | 9 files, 376 tests passed, exit 0 |

The suites pass because their expectations match the Twilio code. No test asserts a YES reference, `shorten_urls`, `custom_ref` or a timestamp window. `app/api/sms/inbound/route.test.ts:220` asserts that an unreferenced YES confirms, which is the GAP-1 behaviour.

## Requirements Coverage

| Requirement | Plan | Status | Evidence |
|---|---|---|---|
| FIX-07 | 36-01, 36-02 | ✓ SATISFIED (card leg); ✗ plan contract on `shorten_urls` (GAP-2) | Criterion 1; GAP-2 |
| OPTIN-01 | 36-02 | ✓ SATISFIED | Criterion 2; `lib/content.ts:1305-1306` |
| OPTIN-02 | 36-02 | ✓ SATISFIED | Criterion 2; `convex/sms.ts:67-125`, `lib/meetings.ts:421-549` |
| OPTIN-03 | 36-03 | ◐ SATISFIED AS WORDED; ✗ plan contract on reference binding and freshness | Criterion 3; GAP-1, GAP-3 |
| OPTIN-04 | 36-03 | ✓ SATISFIED | Criterion 4 |
| OPTIN-05 | 36-03 | ✓ SATISFIED | Criterion 5 |

REQUIREMENTS.md marks FIX-07 and OPTIN-01 to OPTIN-05 Complete for this phase. This record supports Complete for every criterion as worded. It does not support Complete for the plan's reference binding, `shorten_urls` pin or timestamp window, which the owner must accept or amend.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `.planning/phases/aimee-36-.../aimee-36-SECURITY.md` | audit trail, table rows | Counts and line citations do not match HEAD | ⚠️ Warning (blocks a clean security gate, not behaviour) | NEW-1 |
| `lib/meetings.ts` | 575 | Quiet-hour return is silent; no claim, no retry | ⚠️ Warning | Link text dropped on a clock-edge YES (R-1) |
| `lib/sms.ts` | 76-77 | Comment says the inbound channel has no custom ref, so the plan's D-08 binding cannot be built as written | ℹ️ Info | Records the design fact behind GAP-1 and GAP-2 |

No TODO, FIXME, placeholder or empty stub was found in the covered implementation files on the SMS and booking paths.

## Human Verification Required

Phase 39 owns the live items. None was run here, and none is passed by this record.

1. **Handset receipt of the confirmation text.** Expected: one text naming Spectrum Web Co, asking for YES, no link, ending ` Reply STOP to opt out`. Why human: carrier delivery.
2. **Signed reply from a real phone.** Expected: `X-Twilio-Signature` validates against `smsInboundUrl()` (`lib/sms.ts:11`); a YES confirms; the response is 200. Why human: live Twilio and a real phone.
3. **Link text after YES, once.** Expected: one link text; a second YES sends nothing. Why human: live send.
4. **Quiet hours on a live clock (R-1).** Expected: a YES near 19:59 Sydney delivers the link text once. Why human: real clock and delivery.
5. **Live repeat booking.** Expected: pending copy with no card link; the email carries the keyed link; after YES the confirmed number gets the link text once. Why human: live booking, email and SMS.
6. **Owner decisions GAP-1, GAP-2 and GAP-3 before live enablement.** Each needs the exact decision listed under Gaps for the Owner. Why human: accepting a consent-attribution, account-setting or replay trade-off is an owner decision, and consent and replay questions stay human.

Also owner-side before live enablement: set `TWILIO_FROM` to the dedicated Australian mobile (`MEETINGS-SETUP.md:265`), and set the Twilio inbound webhook to `https://www.spectrumweb.co/api/sms/inbound` (`MEETINGS-SETUP.md:267`).

## Notes for Owning Phases (not verification gaps)

**Phase 39 (SMS-01 to SMS-03; owner-live). Open; not passed by this record.** Items 1 to 6 above.
**Phase 40 and 41** own no phase-36 items in this record.

## Limits

Not verified: live delivery, handset receipt, real Twilio signatures, the Twilio account's link-shortening setting (GAP-2), quiet hours on a live clock, and the email and SMS legs of a live repeat booking. Not run: lint, typecheck, the full suite, Playwright and the build (per instruction). Only the nine targeted files were run. The covered digest was computed by `gsd-tools query verification.fingerprint` over the 26 paths listed in `covered_files`; the 25-path subset reproduces the previous digest, so the covered code is unchanged since 69d2a54. The owner's uncommitted working-tree files were excluded.

## Files Written

`/tmp/swc-verify-out2/36/aimee-36-VERIFICATION.md` and `/tmp/swc-verify-out2/36/vitest-run-9-files.log`. No file in the owner repository was written or changed.

_Verified: 2026-11-04T21:57:05Z (committed HEAD 6eaa6b3)_
_Verifier: gsd-verifier, read-only pass in an isolated worktree_

> Orchestrator re-derivation (2026-11-04, not a verifier result). The gsd-verifier model returned 403 (client_attestation_denied: the key is billed to a Muse Code subscription), so the verifier could not run. At HEAD d2935ea, in a clean worktree: covered-file fingerprint `v3:sha256:ea15df6a0fc5936f081d47f61365395fbed7e7a1a8823a49b5c44560572e93b4`. The covered_digest above (`da2f06a3...`) predates option A at eaa11d4 and the backlog narrowing, so it is stale. `npx vitest run` over convex/sms.test.ts, convex/inbound.test.ts, lib/sms.test.ts, lib/meetings-optin.test.ts, lib/meetings-plan-sms.test.ts and app/api/sms/inbound/route.test.ts: 6 files, 111 of 111 passed, exit 0. Code is unchanged from eaa11d4 to d2935ea outside .planning (0 files), so the preflight at eaa11d4 applies: lint, typecheck:convex, 205 of 205 files and 4,153 of 4,153 tests, keyless build, exit 0. The covered list names one test file, so it omits the six tests above; the verifier should refresh it. No status is changed by this note.

> Correction and extension (2026-11-04). The covered list above names one test file, `lib/meetings-optin.test.ts`. It omits the three test files that prove option A: `convex/sms.test.ts`, `lib/sms.test.ts` and `app/api/sms/inbound/route.test.ts`, which `eaa11d4` added or changed. The verifier should extend `covered_files` when it re-runs. Backlog-touched covered files, checked from the hunks changed between `9e0d8fb` and `0a23f5d`: `app/api/meetings/route.ts` (the `need` fallback is the last entry of the static `contact.needs`, so its `must` cannot throw); `components/booking/BookingFlow.tsx` (`must(list[0])` sits in a map over groups that `bookingDays` builds only with at least one slot); `app/api/tavus/tools/send-resource/route.ts` (`must(SMS_KINDS[kind])` runs only after the `SMS_KINDS[kind]` check at line 84); `lib/meetings.ts` `openSlots` (the `must` reads of the first and last slot follow the `!slots.length` return that is already on HEAD). Phase 36 at `856a86d`: `vitest` on the six phase-36 files, 116 of 116 passed; the full preflight at `856a86d` (lint, `typecheck:convex`, 205 of 205 files and 4,158 of 4,158 tests, keyless build) exited 0. No status is changed by this note.
