---
phase: aimee-36-booking-link-privacy-and-sms-double-opt-in
plan: aimee-36-02
type: execute
wave: 2
depends_on:
  - aimee-36-01
files_modified:
  - lib/sms.ts
  - lib/meetings.ts
  - lib/content.ts
  - convex/lib/draft.ts
  - app/api/meetings/route.ts
  - app/api/meetings/notify/route.ts
  - app/api/sms/inbound/route.ts
  - app/api/tavus/tools/send-resource/route.ts
  - lib/meetings-optin.test.ts
  - lib/sms.test.ts
  - lib/meetings-attendee.test.ts
  - app/api/meetings/route.test.ts
  - app/api/meetings/notify/route.test.ts
  - app/api/sms/inbound/route.test.ts
  - app/api/tavus/tools/send-resource/route.test.ts
autonomous: true
requirements:
  - FIX-07
  - OPTIN-01
  - OPTIN-02
  - OPTIN-03
  - OPTIN-04
  - OPTIN-05
must_haves:
  truths:
    - The booking checkbox hint equals the D-14 string exactly and BANNED matches neither the hint, smsOptinText of either variant nor SAY.smsConsent, per OPTIN-01.
    - The SMS checkbox label stays Text me the meeting link, per D-14.
    - The meeting confirmation text is exactly Spectrum Web Co colon reply YES to get your meeting link by text with the ignore line and the optout token, 122 characters expanded, one GSM-7 segment, naming Spectrum Web Co and YES with no link, name, digit, dollar or slash before the token, per D-06.
    - The plan-only confirmation text variant is exactly Spectrum Web Co colon reply YES to get your Build Plan link by text with the ignore line and the optout token, 125 characters expanded, one GSM-7 segment, sent only when at send time no meeting in the number's pendingMeetings is active with endsAt after now with unreadable meetings counting as ended, per amendment A1 to D-06.
    - A ticked booking with a valid Australian mobile sends exactly one link-free confirmation and stores the number as pending not consented, per OPTIN-02.
    - A signed inbound YES carrying original_custom_ref swc-optin calls sms:confirmOptin and then the meeting link text goes out once, while a YES with a missing or other ref, an unsigned YES, or a STOP-charge message does not confirm, per OPTIN-03 and D-08.
    - A repeat booking reply carries no cardUrl property, no 32-hex token and no /meeting/ path with message booking.states.pending, while mailMeeting still goes to the submitted lowercased email with the card link and a fresh booking keeps cardUrl, per D-01 and FIX-07.
    - sendSms posts top-level shorten_urls false, passes custom_ref when given, and reports blocked true only on a blocked result status, per D-03.
    - sendInviteText texts the stored phone once under the meeting claim, only when confirmed, ticked and active with endsAt after now, holding in quiet hours, per D-07.
    - Rows with kinds but no confirmedAt send no automatic plan text and no in-call sms-plan text, per D-12.
    - The in-call sms-plan gate answers stopped with SAY.smsStopped for stopped rows and consent with the new SAY.smsConsent for anything else smsAllowed refuses, including a confirmed row whose booking box is unticked, per D-12 and D-13.
    - A Convex record failure on YES or STOP answers an empty 503 so the provider retries, and no inbound log carries a number or message text, per D-08 and D-16.
    - The timestamp window is deterministic at plus or minus 300 accepted and 301 rejected under a pinned clock, fixing the known flake.
    - Ticked bookings for stopped numbers schedule nothing, second ticked bookings while outstanding schedule nothing new, and the opt-in call never changes the booking reply, per D-02 and D-05.
    - statement: The PAL prompt line A text needs a stored opt-in stays unchanged and still true, per D-13 with scripts/tavus-pal.mjs owned by phases 34 and 37.
      verification: backstop
    - statement: The repeat-booking done card shows the pending title with no time, body or button through the unchanged no-card branch keyed on an empty cardUrl.
      verification: backstop
    - statement: The fresh-booking card branch keeps its join button; the server half is tested and the unchanged client half keys on a present cardUrl.
      verification: backstop
    - statement: The hint promises a confirmation text that cannot go out before phase 39 configures the dedicated sender and credentials; production has no SMS sender until SMS-01 to SMS-03 and the gap closes there.
      verification: backstop
    - statement: The 269-character hint wraps with the consent box growing in height only, with no line-clamp, text-overflow or overflow hidden on .booking__hint or .form__consent; both widths are left to the later gsd-ui-review pass.
      verification: backstop
    - statement: The checkbox keeps its accessible name with the hint inside the label at 4.57 to 1 over white; the dark-scene case is unverified, predates this phase and is left to gsd-ui-review.
      verification: backstop
  artifacts:
    - lib/sms.ts carries SMS_OPTIN_REF swc-optin, variant-parameter smsOptinText with both exact strings, exact-match isYesMessage, reply stop in STOP_WORDS, sendSms with shorten_urls false plus customRef plus blocked, and the quiet-constant and smsAllowed re-exports bound by import plus export.
    - lib/meetings.ts carries sendOptinText with send-time variant selection and sendInviteText with stored-phone stored-opt-in stored-token inputs beside the smsAllowed-gated sendPlanLinkText.
    - lib/content.ts booking.states.smsOptIn.hint carries the exact D-14 string with the curly apostrophe and the label unchanged.
    - convex/lib/draft.ts SAY.smsConsent carries the exact D-13 string with the straight apostrophe.
    - app/api/meetings/route.ts replies without cardUrl on existing, still mails the card link, and calls sms:requestOptin best-effort with meetingId only, with the old consent and invite helpers and the lib/sms plus lib/phone imports deleted.
    - app/api/meetings/notify/route.ts dispatches optin-sms and invite-sms and still rejects unknown kinds with 400.
    - app/api/sms/inbound/route.ts carries the STOP-first YES-on-ref branch with empty 503 on Convex failure and toolSecret unchanged.
    - app/api/tavus/tools/send-resource/route.ts gates the sms-plan kind on smsAllowed with stopped-first ordering.
    - lib/meetings-optin.test.ts exists covering sendOptinText and sendInviteText in the attendee-test style.
  key_links:
    - consentFor confirmedAt to the smsAllowed gates in sendOptinText, sendInviteText, sendPlanLinkText and the in-call route.
    - optin claim key optin meetingId optinDueAt to the once-only confirmation send.
    - original_custom_ref swc-optin to confirmOptin attribution.
    - consentFor pendingMeetings read from that result only to the send-time variant choice and the per-meeting invite scheduling.
---

<objective>
Build the site-side double opt-in: the confirmation and link senders, the repeat-booking reply, the YES and STOP webhook branch, and the gated in-call text path with the locked copy. Purpose: make texts flow only to a number that replied YES to one link-free confirmation while a repeat booking leaks no card link over HTTP. Output: the lib senders, the four route edits, the copy changes, the new opt-in test file and the rewritten route and lib suites, including the D-06 plan-only variant amendment A1.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-CONTEXT.md
@.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-RESEARCH.md
@.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-PATTERNS.md
@.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-UI-SPEC.md
@.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-VALIDATION.md
@lib/sms.ts
@lib/meetings.ts
@app/api/meetings/notify/route.ts
@app/api/sms/inbound/route.ts
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Confirmation primitives, both senders and notify dispatch</name>
  <files>lib/sms.ts, lib/meetings.ts, app/api/meetings/notify/route.ts, lib/meetings-optin.test.ts, lib/sms.test.ts</files>
  <read_first>CONTEXT D-03, D-06 with amendment A1, D-07, D-10 and D-11 lock the ref, both exact texts, the claim keys, the idempotency keys and the limits; PATTERNS lib/sms.ts and lib/meetings.ts analogs for the re-export binding, the template and matcher shapes, the sendSms body, the sendPlanLinkText claim-send-settle shape and the module once-flag; UI-SPEC Surface 3 locks the send-time variant condition and Surface 4 the unchanged link copy</read_first>
  <action>In lib/sms.ts add SMS_OPTIN_REF swc-optin, smsOptinText taking a variant of meeting or plan returning the exact D-06 meeting string by default and the exact A1 plan-only string for plan, isYesMessage normalising with NFKC lowercase plus every run of non-letters to one space plus trim and matching exactly yes or y, add reply stop to STOP_WORDS, extend sendSms with an optional fifth customRef parameter posting top-level shorten_urls false with messages carrying custom_ref only when given and returning blocked true only when results index 0 status is blocked else false on both failure arms, replace the local quiet-hour constants with an import plus re-export of SMS_QUIET_START_HOUR and SMS_QUIET_END_HOUR from convex/lib/sms and re-export smsAllowed the same way, keeping smsQuietHours reading the imported names. In lib/meetings.ts add sendOptinText and sendInviteText in the sendPlanLinkText shape with fresh getMeeting snapshot, silent early returns, consent lookup logging transport failure with hop invite-sms or optin-sms plus id, claim with duplicate short-circuit, send in try, release on failure, confirm on success and outer catch with hop and id, typing the sms:consentFor result with pendingMeetings as string array read from that result only with no other source, where sendOptinText re-checks AU mobile from the stored phone, stored smsOptIn true, not stopped, not confirmed, outstanding request with optinSentAt unset or older than optinDueAt, quiet hours, number sender through auMobile of config.sender with a module-level once-flag logging sms optin needs a number sender, config present and one-segment budget on the expanded form, claims key optin meetingId optinDueAt, sends with idempotency smsIdempotencyKey of optin and meetingId dash optinDueAt plus customRef swc-optin, chooses the plan-only variant when no meeting in that pendingMeetings list still reads active requested scheduled joining or live with endsAt after now counting unreadable meetings as ended else the meeting variant, calls sms:releaseOptin on pre-claim refusal quiet-hours clock skew missing config or alphanumeric sender, calls sms:markOptinSent setting optinSentAt and bumping optinCount on success, calls releaseOptin clearing optinDueAt on failure, and calls sms:recordStop on blocked, and where sendInviteText uses the stored phone stored smsOptIn and stored cardToken with the 32-hex check, gates on smsAllowed of consent and invite, requires active status with endsAt after now, holds in quiet hours, claims key meeting id with idempotency smsIdempotencyKey of invite and meeting id, sends smsInviteText of origin plus cardPath of token, and records STOP on blocked. A shared private claim-send-settle helper may serve all three senders at Claude's discretion with sendPlanLinkText keeping its markPlanSmsSent after confirm. In app/api/meetings/notify/route.ts add optin-sms and invite-sms to the 400 chain with branches awaiting sendOptinText and sendInviteText then returning ok true, importing both from lib/meetings with auth unchanged. Create lib/meetings-optin.test.ts copying the attendee-test header, convexCall mock, fetch stub, env plus fake-clock setup with MOBILE_MESSAGE_SENDER as a number, covering sendOptinText exact text with custom_ref swc-optin and no http plus one-segment budget, the alphanumeric-sender refusal before claiming, pre-claim release without 24 h hold, failure releasing claim and optinDueAt, blocked recording STOP, legacy-only rows treated as unconfirmed, the plan-only variant when every pending meeting ended and the meeting variant when one pending meeting stays active with endsAt after now, and sendInviteText once-only claim behaviour, quiet-hours hold, ended-meeting skip and blocked STOP. Extend lib/sms.test.ts for the strict sendSms body with shorten_urls false, both failure arms with blocked false plus a blocked-status case with blocked true, the smsOptinText copy assertions of exact string, optout token ending, expanded length 122, GSM-7, one segment, Spectrum Web Co and YES present, no http digit dollar or slash before the token, BANNED matching neither text, and the isYesMessage truth table with YES yes spaced Yes with bang y Y with dot true and yes please yeah ok yes stop false, plus reply stop and Reply STOP in the STOP-true loop.</action>
  <acceptance_criteria>Confirmation goes once with the exact variant text and swc-optin ref; the variant choice reads pendingMeetings from the sms:consentFor result only; alphanumeric senders send nothing; failures release without holding; blocked records STOP; ended meetings get no invite text; expanded meeting text is 122 chars and plan-only 125 chars, both one GSM-7 segment with BANNED passing.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/meetings-optin.test.ts lib/sms.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>Senders, primitives and notify dispatch proven with the A1 variant honoured at send time.</done>
</task>

<task type="auto">
  <name>Task 2: Repeat-booking reply, opt-in request call and the inbound YES branch</name>
  <files>app/api/meetings/route.ts, app/api/meetings/route.test.ts, app/api/sms/inbound/route.ts, app/api/sms/inbound/route.test.ts</files>
  <read_first>CONTEXT D-01, D-02 and D-08 lock the reply shape, the meetingId-only best-effort call and the webhook order with 503; PATTERNS app/api/meetings/route.ts and app/api/sms/inbound/route.ts analogs for the Booked type, the deletion list, the requestOptin call shape, the reply insert, the ref guard and the 503 empty-body style; RESEARCH Pattern 3 for the inbound sketch; UI-SPEC Surface 2 for the reply contract</read_first>
  <action>In app/api/meetings/route.ts extend the Booked ok arm with existing optional boolean, delete the Consent type, recordSmsInviteConsent and sendSmsInvite with their calls and the lib/phone plus lib/sms imports, keep mailMeeting exactly as is, insert before the final reply a branch returning reply of ok true status when message booking.states.pending with no cardUrl key when result.existing is true, and after the mail when this request box was ticked call convexCall mutation sms:requestOptin with secret serverSecret and meetingId result.id inside try catch logging sms optin request failed with hop sms-optin id result.id and reason and never changing the reply, covering fresh and repeat bookings alike. Rewrite the route test sms block to ticked asserting one requestOptin call with exactly secret plus meetingId and no phone key, unticked asserting no call, throwing requestOptin still replying 200 with the unchanged body and log carrying no number, and sendSms never imported with the lib/sms mock dropped; add repeat cases asserting no cardUrl property, JSON body matching neither 32-hex nor /meeting//, message equal to booking.states.pending, mailMeeting called with the card URL and email equal to the submitted lowercased address, plus a fresh case keeping cardUrl. In app/api/sms/inbound/route.ts extend the event type with original_custom_ref unknown, read it under a string guard, compute stop as type unsubscribe or inbound with isStopMessage and yes as not stop with type inbound plus isYesMessage plus ref equal to SMS_OPTIN_REF, ack 200 for neither, require auMobile of sender else ack, wrap the convexCall mutation to sms:recordStop or sms:confirmOptin with secret toolSecret in try catch logging sms inbound failed with hop convex and answering an empty 503 on throw, keeping toolSecret and everything before the parse untouched, importing isYesMessage and SMS_OPTIN_REF from lib/sms. Rewrite the 200-on-Convex-failure test to expect status 503 with empty text, extend the never-logs-number test with a YES Convex-failure 503 path with the regex also covering YES, add signed YES cases with the swc-optin ref calling confirmOptin and missing or other ref not calling it with STOP winning over YES, and fix the timestamp flake by pinning vi.useFakeTimers toFake Date plus vi.setSystemTime before computing now with plus or minus 300 accepted and 301 rejected and vi.useRealTimers in afterEach.</action>
  <acceptance_criteria>Repeat replies carry no card material while the email still does; the route passes only meetingId and never alters the reply on opt-in failure; signed YES with the ref confirms and without it does not; Convex failure answers 503; timestamp edges are deterministic.</acceptance_criteria>
  <verify>
    <automated>npx vitest run app/api/meetings/route.test.ts app/api/sms/inbound/route.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>Booking privacy and webhook attribution proven with the flake removed.</done>
</task>

<task type="auto">
  <name>Task 3: Remaining gates, locked copy and cross-suite fixtures</name>
  <files>app/api/tavus/tools/send-resource/route.ts, app/api/tavus/tools/send-resource/route.test.ts, lib/meetings.ts, lib/content.ts, convex/lib/draft.ts, lib/meetings-attendee.test.ts, app/api/meetings/notify/route.test.ts</files>
  <read_first>CONTEXT D-12, D-13 and D-14 lock the gate order, the exact SAY and hint strings and the untouched PAL prompt line; PATTERNS send-resource, lib/meetings.ts gate, lib/content.ts, convex/lib/draft.ts and notify-route-test analogs for the Consent widening, the predicate swap, the hint replacement and the mock additions; UI-SPEC Surfaces 1 and 5 plus the copywriting contract for the exact strings</read_first>
  <action>In app/api/tavus/tools/send-resource/route.ts add confirmedAt optional number to the local Consent type, import smsAllowed from lib/sms, and replace the kinds-includes gate with stopped answering reason stopped with SAY.smsStopped first then smsAllowed of consent value and the kind answering reason consent with SAY.smsConsent, leaving the smsOptIn check and everything after untouched. In lib/meetings.ts swap the sendPlanLinkText consent predicate to smsAllowed of consent and plan, keeping its markPlanSmsSent after confirm. In convex/lib/draft.ts replace only the SAY.smsConsent value with I can only text a number you have confirmed by replying YES to our text period Ove confirms it in writing period using straight apostrophes. In lib/content.ts replace only booking.states.smsOptIn.hint with the exact D-14 string using the curly apostrophe, leaving the label Text me the meeting link. Update the send-resource fixtures to add confirmedAt Date.now wherever the case expects a send or a later gate, and add one case with confirmedAt undefined expecting ok false reason consent with SAY.smsConsent and no fetch, keeping the STOP case on stopped. Update the attendee-test consent fixture with confirmedAt Date.now and add a no-confirmedAt case expecting no fetch. Extend the notify route test with sendOptinText and sendInviteText mocks reset in beforeEach, a per-kind dispatch case for each new kind and both kinds in the unknown-kind negative assertions. Extend lib/sms.test.ts copy coverage asserting the hint equals the D-14 string exactly, the label equals Text me the meeting link, SAY.smsConsent equals the D-13 string exactly, and BANNED matches none of the three.</action>
  <acceptance_criteria>Unconfirmed rows reach no plan text on any of the four paths; stopped still wins in-call; the three locked strings are byte-exact with BANNED passing; all touched suites green.</acceptance_criteria>
  <verify>
    <automated>npx vitest run app/api/tavus/tools/send-resource/route.test.ts lib/meetings-attendee.test.ts lib/meetings-optin.test.ts app/api/meetings/notify/route.test.ts lib/sms.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>Every link-text gate requires confirmation and every locked string is pinned by test.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Handset → Mobile Message → /api/sms/inbound | YES and STOP webhooks arrive from the network and flip consent |
| Booking route → HTTP response body | The card token is a bearer capability crossing to an unauthenticated caller |
| Convex scheduler → /api/meetings/notify | Delayed sends execute with stored state that may have changed since scheduling |
| lib/meetings.ts → Mobile Message send API | Token-bearing links leave the site for the SMS provider |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-36-02-01 | Spoofing | inbound YES attribution | high | mitigate | Signed HMAC plus freshness plus original_custom_ref swc-optin plus 24 h optinSentAt window per D-08 and D-09; wrong-ref YES ignored |
| T-36-02-02 | Information disclosure | repeat booking reply | high | mitigate | No cardUrl key, no 32-hex token, no /meeting/ path on existing per D-01; mail still reaches only the matched identical email |
| T-36-02-03 | Information disclosure | sendSms link shortening | high | mitigate | shorten_urls false pinned per D-03 so token links never become addr.au short links |
| T-36-02-04 | Repudiation | lost YES or STOP on Convex outage | medium | mitigate | Empty 503 on record failure lets the provider retry up to 10 times re-signed per D-08; mutations stay idempotent |
| T-36-02-05 | Information disclosure | log exfiltration of numbers and texts | medium | mitigate | Every new log carries hop plus meeting id only per D-16; tests assert no number or text in inbound logs |
| T-36-02-06 | Spoofing | alphanumeric-sender confirmation | medium | mitigate | sendOptinText requires auMobile of the sender per D-06 so an unanswerable confirmation with a link-bearing opt-out never goes out; fail closed |
| T-36-02-07 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run lib/meetings-optin.test.ts lib/sms.test.ts after task 1, npx vitest run app/api/meetings/route.test.ts app/api/sms/inbound/route.test.ts after task 2, npx vitest run app/api/tavus/tools/send-resource/route.test.ts lib/meetings-attendee.test.ts lib/meetings-optin.test.ts app/api/meetings/notify/route.test.ts lib/sms.test.ts after task 3. The orchestrator runs tsc, lint, the full suite and build between waves; the executor never runs gates. npm run build stays owned by the phase 37 FIX-08 gate.
</verification>

<success_criteria>
One link-free confirmation per number with the A1 variant honoured; YES-gated link texts to the stored confirmed number only; repeat replies leak no card material; STOP sticky across booking and webhook; locked copy byte-exact with BANNED passing; touched suites green.
</success_criteria>

<output>
Create `.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- lib/sms.ts (modified): SMS_OPTIN_REF, variant smsOptinText, isYesMessage, reply stop, sendSms shorten_urls plus customRef plus blocked, quiet-constant and smsAllowed re-exports.
- lib/meetings.ts (modified): sendOptinText with A1 send-time variant selection, sendInviteText with stored inputs, smsAllowed-gated sendPlanLinkText, optional shared claim-send-settle helper.
- lib/content.ts (modified): exact D-14 hint with curly apostrophe.
- convex/lib/draft.ts (modified): exact D-13 SAY.smsConsent with straight apostrophe.
- app/api/meetings/route.ts (modified): existing-without-cardUrl reply, meetingId-only best-effort requestOptin, deleted SMS helpers and imports.
- app/api/meetings/notify/route.ts (modified): optin-sms and invite-sms dispatch.
- app/api/sms/inbound/route.ts (modified): STOP-first YES-on-ref branch with 503 on Convex failure.
- app/api/tavus/tools/send-resource/route.ts (modified): smsAllowed gate with stopped-first ordering.
- lib/meetings-optin.test.ts (new): sender, variant, release, blocked, legacy-row, ended-meeting and invite coverage.
- lib/sms.test.ts, lib/meetings-attendee.test.ts, app/api/meetings/route.test.ts, app/api/meetings/notify/route.test.ts, app/api/sms/inbound/route.test.ts, app/api/tavus/tools/send-resource/route.test.ts (modified): copy pins, fixture confirmedAt, rewritten SMS blocks, deterministic timestamps.
- Interface consumed downstream: plan 03 quotes the three locked strings verbatim; phase 39 SMS-03 proves the live handset path.

## Hard boundaries

- No live provider calls of any kind: no Mobile Message, Tavus, Daily, Resend or Hindsight traffic; fetch stays stubbed and the sender has no credentials in tests.
- No scripts/tavus-pal.mjs edits; the A text needs a stored opt-in prompt line stays untouched for phases 34 and 37.
- No BookingFlow component change; the repeat card renders through the existing no-card branch.
- No new dependency.
- No logging of phone numbers or message text; logs carry hop plus meeting id only.
- No price, date, effort or team size on any surface; the brand says SI never AI.
