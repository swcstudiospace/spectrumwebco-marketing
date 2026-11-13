---
phase: aimee-36-booking-link-privacy-and-sms-double-opt-in
plan: aimee-36-01
type: execute
wave: 1
depends_on: []
files_modified:
  - convex/schema.ts
  - convex/lib/sms.ts
  - convex/sms.ts
  - convex/meetings.ts
  - convex/sms.test.ts
  - convex/meetings.test.ts
autonomous: true
requirements:
  - FIX-07
  - OPTIN-02
  - OPTIN-03
  - OPTIN-04
  - OPTIN-05
must_haves:
  truths:
    - Book returns existing true with the same meeting id for a scheduled exact-slot repeat and a Start-now repeat, and a different email never matches, per D-01.
    - A repeat booking with a different ticked phone never texts that phone because requestOptin reads the stored meetings.phone and the route passes only meetingId, per D-02 and D-05.
    - requestOptin returns none for a missing meeting, unticked box or unparseable phone, stopped for a stopped row with no write, invite for a confirmed row with invite-sms scheduled at nextSmsWindow, pending with no second schedule while a request is outstanding, capped past the unanswered cap, and request with optin-sms scheduled at the window, per D-05 and D-11.
    - A 22:00 AEST and a 21:00 AEDT ticked booking schedule optin-sms at the next 08:00 Sydney while a midday booking schedules at once, per D-07 and D-15.
    - confirmOptin within 24 h of optinSentAt sets confirmedAt and consentedAt to now, unions kinds with invite and plan, zeroes optinCount, clears pendingMeetings and schedules invite-sms for each pending meeting; expired, stopped, already-confirmed and missing rows write nothing and a second YES schedules nothing, per D-09.
    - recordStop then requestOptin writes nothing and schedules nothing, recordStop then YES stays stopped, and sms:recordConsent no longer exists, per D-05 step 2, D-09 and OPTIN-05.
    - Rows carrying kinds but no confirmedAt send no plan text from the sweep, per D-04 and D-12.
    - A STOP or provider unsubscribe before and after confirmation blocks every sender, per D-08 and D-09.
  artifacts:
    - convex/schema.ts carries the five optional smsConsents fields confirmedAt, optinDueAt, optinSentAt, optinCount and pendingMeetings with consentedAt still required.
    - convex/lib/sms.ts carries normalizeAuMobile and sydneyHour moved from convex/meetings.ts with export added, SMS_QUIET_START_HOUR 20, SMS_QUIET_END_HOUR 8, OPTIN_TTL_MS, OPTIN_MAX_UNANSWERED, OPTIN_COUNT_WINDOW_MS, OPTIN_PENDING_MAX, nextSmsWindow and the structural smsAllowed predicate, with zero imports.
    - convex/sms.ts carries widened consentFor, no recordConsent export, and guarded requestOptin, confirmOptin, markOptinSent and releaseOptin scheduling through a local makeFunctionReference to meetings:notify.
    - convex/meetings.ts book return carries existing, the notify validator and the ref.notify type carry optin-sms and invite-sms, the sweep plan leg gates on smsAllowed, and the local normalizeAuMobile and sydneyHour copies are deleted in favour of the ./lib/sms import.
  key_links:
    - confirmedAt on the smsConsents row to smsAllowed and every link-text gate.
    - consentFor return shape to the site-side smsAllowed calls in plan 02.
    - ctx.scheduler.runAt from requestOptin and confirmOptin to the meetings:notify optin-sms and invite-sms dispatch in plan 02.
---

<objective>
Build the Convex consent state machine and the booking-privacy Convex half: pending versus confirmed versus stopped consent rows, the request and confirm mutations, and the existing flag that lets the route withhold the card link. Purpose: close U-2b at the data layer and make every later send gate on one predicate that legacy rows fail closed. Output: the schema fields, the shared dependency-free helpers, the four mutations, the book and notify edits, and the extended convex-test suites.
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
@convex/schema.ts
@convex/lib/sms.ts
@convex/sms.ts
@convex/meetings.ts
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Consent fields, shared predicate, widened read and one gate</name>
  <files>convex/schema.ts, convex/lib/sms.ts, convex/sms.ts, convex/meetings.ts, convex/meetings.test.ts</files>
  <read_first>CONTEXT D-04, D-12 and D-15 lock the field list, the smsAllowed rule and the helper move; PATTERNS convex/schema.ts, convex/lib/sms.ts and convex/meetings.ts analogs for the exact insertion points, the verbatim helper bodies and the sweep gate swap; RESEARCH Pattern 4 for nextSmsWindow</read_first>
  <action>Add the five optional fields confirmedAt, optinDueAt, optinSentAt, optinCount and pendingMeetings as v.optional to the smsConsents table in convex/schema.ts, keeping consentedAt required and the by_phone index unchanged, with pendingMeetings as v.optional of v.array of v.string. Move normalizeAuMobile and sydneyHour verbatim from convex/meetings.ts into convex/lib/sms.ts adding export to each, delete the locals and their comments in convex/meetings.ts and extend its ./lib/sms import to include normalizeAuMobile, sydneyHour and smsAllowed. Add SMS_QUIET_START_HOUR 20, SMS_QUIET_END_HOUR 8, OPTIN_TTL_MS 86400000, OPTIN_MAX_UNANSWERED 3, OPTIN_COUNT_WINDOW_MS 30 days in milliseconds, OPTIN_PENDING_MAX 3, nextSmsWindow returning now inside Sydney hour 8 to 20 else the first 08:00 Sydney hour walking whole UTC hours from the next boundary or null after 24 steps, and smsAllowed typed structurally on stopped boolean plus optional confirmedAt plus kinds string array returning true only when the row exists with stopped false, confirmedAt a number and kinds including the passed kind, keeping convex/lib/sms.ts import-free. Widen sms:consentFor in convex/sms.ts to also return confirmedAt, optinDueAt, optinSentAt and pendingMeetings alongside the four fields it returns today, so plan 02 reads the A1 variant list from this result only. Swap the sweep plan leg predicate in convex/meetings.ts to smsAllowed of consent and plan, leaving the quiet-hours hold and everything else in that leg untouched. Extend convex/meetings.test.ts with one sweep case inserting a consent row with kinds plan but no confirmedAt that expects no plan-sms notify body and no planSmsAttempts, beside a twin case with confirmedAt set that expects the send.</action>
  <acceptance_criteria>A legacy row with kinds but no confirmedAt schedules no plan-sms while the same row with confirmedAt set does; convex/lib/sms.ts has zero import statements; consentFor returns confirmedAt, optinDueAt, optinSentAt and pendingMeetings; the sweep quiet-hours hold still applies.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/meetings.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>The predicate, the widened read and one production gate prove the fail-closed model end to end.</done>
</task>

<task type="auto">
  <name>Task 2: requestOptin and confirmOptin mutations with the booking-privacy Convex edits</name>
  <files>convex/sms.ts, convex/meetings.ts</files>
  <read_first>CONTEXT D-02, D-05 and D-09 lock the state machine, the stopped-before-write order and the confirm writes; PATTERNS convex/sms.ts analogs A through D for the guard plus by_phone upsert, the consentFor widening already done in task 1, the normalizeId meeting lookup, and the local notifyRef scheduling without importing convex/meetings.ts; RESEARCH Pattern 2 for the requestOptin sketch</read_first>
  <action>Delete recordConsent from convex/sms.ts entirely. Add requestOptin as a guarded mutation taking secret string and meetingId string that normalises the meeting id with ctx.db.normalizeId and loads the meeting, derives the phone with normalizeAuMobile only when meeting smsOptIn is true and meeting.phone is set, returns action none for a missing meeting or null phone, returns action stopped with no write when the row is stopped, computes due with nextSmsWindow and returns action none writing nothing when it is null, schedules meetings:notify invite-sms at due through a local makeFunctionReference notifyRef and returns action invite when confirmedAt is set, otherwise upserts the row inserting consentedAt 0 kinds empty stopped false only for a new row while never patching stopped false onto an existing row and setting pendingMeetings to the meeting id plus previous ids without it sliced to OPTIN_PENDING_MAX, returns action pending with no new schedule when optinDueAt is set and now is before optinDueAt plus OPTIN_TTL_MS, returns action capped when optinCount reaches OPTIN_MAX_UNANSWERED with optinSentAt inside OPTIN_COUNT_WINDOW_MS, else patches optinDueAt to due schedules optin-sms at due and returns action request. Add confirmOptin as a guarded mutation taking secret and phone that returns ok true with confirmed false and no writes for a missing row, stopped row, already confirmed row, unset optinSentAt or now minus optinSentAt beyond OPTIN_TTL_MS, else patches confirmedAt and consentedAt to now unions kinds with invite and plan zeroes optinCount clears pendingMeetings and updates updatedAt in the same mutation while scheduling invite-sms at nextSmsWindow for each pending id that normalises to a meetings id, returning ok true with confirmed true. Add markOptinSent patching optinSentAt to now and bumping optinCount resetting to 1 past the count window, and releaseOptin clearing optinDueAt, both guarded by secret and phone. In convex/meetings.ts add existing created.existing equals true to the book return beside id status cardToken and error, add optin-sms and invite-sms literals to both the notify validator union and the ref.notify TypeScript union, and leave the create repeat branch untouched.</action>
  <acceptance_criteria>requestOptin never writes for stopped rows and never patches stopped false; confirmOptin is idempotent across webhook retries; book carries existing true only for repeats; both notify unions accept the two new kinds; no import of convex/meetings.ts from convex/sms.ts.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/meetings.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>State machine and booking-privacy Convex surface complete with STOP sticky and single-schedule semantics.</done>
</task>

<task type="auto">
  <name>Task 3: Convex suites for the state machine, the repeat flag and the fixtures</name>
  <files>convex/sms.test.ts, convex/meetings.test.ts</files>
  <read_first>CONTEXT D-17 locks the suite map, the glob plus fetch stub requirement and the flake-adjacent scheduling idiom; PATTERNS convex/sms.test.ts and convex/meetings.test.ts assignments for the glob shape, the notify capture, the fixture lines needing confirmedAt and the cases to delete; VALIDATION.md Wave 0 Requirements for the glob and stub</read_first>
  <action>Extend the convex/sms.test.ts module glob to import.meta.glob of sms.ts meetings.ts and lib slash star only, adding room.ts or voice.ts only if a test books through meetings:book, and seed meetings with t.run ctx.db.insert of meetings rows to avoid the Tavus room module graph. Add a fetch stub that answers Response.json ok true for urls including /api/meetings/notify and a notifyBodies helper filtering recorded calls to that path. Delete the three recordConsent cases and its line 13 reference, keeping the null and recordStop-only cases. Add requestOptin cases for none on missing meeting unticked box and bad phone, stopped writing nothing and scheduling nothing after recordStop, invite scheduling invite-sms at the window for a confirmed row, pending appending the meeting to pendingMeetings capped at 3 with no second schedule, capped past 3 unanswered inside 30 days, and request scheduling optin-sms at the window. Add night cases pinning the clock with vi.useFakeTimers and vi.setSystemTime at 2026-07-01T12:00:00Z expecting due 2026-07-01T22:00:00Z and at 2026-12-01T10:00:00Z expecting due 2026-12-01T21:00:00Z beside a midday immediate case. Add confirmOptin cases for confirmed kinds invite and plan with an invite-sms per pending meeting, expired past 24 h writing nothing, stopped staying stopped after YES, already-confirmed scheduling nothing, and a second YES scheduling nothing. Add a consentFor read-back case that writes a row with confirmedAt, optinDueAt, optinSentAt and pendingMeetings set and asserts the query returns all four exactly. In convex/meetings.test.ts extend the double-submit and latest-checkbox repeat cases to expect existing true with the same id plus a fresh book asserting existing false, and add confirmedAt Date.now to the eight smsConsents fixtures that expect a send, keeping the line 1132 voice fixture untouched.</action>
  <acceptance_criteria>All requestOptin branches, all confirmOptin branches, both night windows, STOP stickiness, both repeat vectors and the unconfirmed fixture case pass; a consentFor read-back case pins confirmedAt, optinDueAt, optinSentAt and pendingMeetings; no test references sms:recordConsent.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/sms.test.ts convex/meetings.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>Convex behaviour pinned including the Wave 0 scheduling harness with no recordConsent remnant.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Visitor booking form → meetings:create/book | An attacker guesses another visitor's email and slot to harvest the card link |
| Handset replies → Mobile Message → confirmOptin | YES and STOP arrive as signed webhooks that flip consent state |
| Stored smsConsents rows → sweep and senders | Legacy unverified rows from past ticked bookings sit in production |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-36-01-01 | Information disclosure | meetings:book existing flag | high | mitigate | Repeat detection returns existing so the route withholds cardUrl per D-01; scheduled vector is race-only behind openSlots 409 and Start-now needs the exact email |
| T-36-01-02 | Information disclosure | sms:requestOptin meeting phone read | high | mitigate | Mutation reads meetings.phone and meetings.smsOptIn from the row and the route passes only meetingId, so a repeat caller cannot divert the link text to their own number per D-02 |
| T-36-01-03 | Tampering | sms:recordConsent deletion and STOP stickiness | high | mitigate | recordConsent deleted; the only stopped:false write is a fresh insert; requestOptin checks stopped before any write and confirmOptin ignores YES after STOP per D-05 and D-09 |
| T-36-01-04 | Spoofing | Legacy consent rows with kinds but no confirmedAt | medium | mitigate | smsAllowed requires numeric confirmedAt so legacy rows fail closed with no migration per D-04; task 1 pins the unconfirmed sweep case |
| T-36-01-05 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run convex/meetings.test.ts after task 1, npx vitest run convex/meetings.test.ts after task 2, npx vitest run convex/sms.test.ts convex/meetings.test.ts after task 3. The orchestrator runs tsc, lint, the full suite and build between waves; the executor never runs gates. npm run build stays owned by the phase 37 FIX-08 gate.
</verification>

<success_criteria>
Fail-closed predicate proven on the sweep; request and confirm state machine with STOP sticky and single-schedule semantics; repeat flag on book; both convex suites green with no recordConsent remnant.
</success_criteria>

<output>
Create `.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- convex/schema.ts (modified): five optional smsConsents fields confirmedAt, optinDueAt, optinSentAt, optinCount, pendingMeetings.
- convex/lib/sms.ts (modified): moved normalizeAuMobile and sydneyHour, quiet-hour and opt-in limit constants, nextSmsWindow, structural smsAllowed.
- convex/sms.ts (modified): widened consentFor, deleted recordConsent, new requestOptin, confirmOptin, markOptinSent, releaseOptin.
- convex/meetings.ts (modified): book existing flag, optin-sms and invite-sms notify kinds in both unions, smsAllowed sweep gate, shared helper import.
- convex/sms.test.ts and convex/meetings.test.ts (modified): state-machine, window, stickiness, repeat and fixture coverage.
- Interface consumed downstream: plan 02 reads consentFor confirmedAt plus optinDueAt plus optinSentAt plus pendingMeetings, calls requestOptin, confirmOptin, markOptinSent, releaseOptin and recordStop, and dispatches the two notify kinds; no shared edits in the same wave.

## Hard boundaries

- No live provider calls of any kind: no Mobile Message, Tavus, Daily, Resend or Hindsight traffic; Convex scheduling stays behind the convex-test fetch stub.
- No scripts/tavus-pal.mjs run without --dry-run; no recrawl, deploy, env change or provider writes.
- No new dependency; convex/lib/sms.ts keeps zero imports.
- No logging of phone numbers or message text; claim and idempotency keys use meeting ids only.
- No price, date, effort or team size on any surface; the brand says SI never AI.
