---
phase: aimee-40-live-intro-call-and-email-round-trip
plan: aimee-40-05
name: Error-name consistency on booking legs (WR-02, WR-03) and Twilio 402 refusal (IN-02)
gap_closure: true
gap_fix_ids:
  - WR-02
  - WR-03
  - IN-02
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/convex/server.ts
  - lib/convex/server.test.ts
  - app/api/meetings/route.ts
  - app/api/meetings/route.test.ts
  - app/api/voice/outbound/route.ts
  - app/api/voice/outbound/route.test.ts
files:
  - lib/convex/server.ts
  - lib/convex/server.test.ts
  - app/api/meetings/route.ts
  - app/api/meetings/route.test.ts
  - app/api/voice/outbound/route.ts
  - app/api/voice/outbound/route.test.ts
tests:
  - lib/convex/server.test.ts
  - app/api/meetings/route.test.ts
  - app/api/voice/outbound/route.test.ts
autonomous: true
requirements:
  - CALL-02
  - CALL-05
must_haves:
  truths:
    - A Convex outage on the slots or sms-optin legs is indistinguishable from no outage today; after WR-02 it logs the same typed ConvexUnavailable name as the book leg, PII-free.
    - The most blocking booking 503 (bookingStatus db:false) emits a hop diagnostic line instead of returning silently, per WR-03.
    - A Twilio 402 is a do-not-retry definitive refusal that releases the outbound claim immediately instead of lingering as pending, per IN-02 folded into WR-01.
  artifacts:
    - lib/convex/server.ts exports the error-name helper; app/api/meetings/route.ts uses it on all three legs and logs the status-leg 503.
    - app/api/voice/outbound/route.ts DEFINITE_REFUSAL contains 402 with a billing-cap comment.
    - lib/convex/server.test.ts, app/api/meetings/route.test.ts and app/api/voice/outbound/route.test.ts pin each of the three fixes.
  key_links:
    - Route error-name helper to the three catches: every leg must agree, otherwise ops cannot tell an outage from a random throw on the pre-book gate.
    - Status-leg log to the db:false test: the silent 503 must gain its log assertion in the same change.
---

<objective>
Close the booking-leg observability WARNINGs (WR-02 EC-19 error-name rule on slots/sms-optin, WR-03 silent bookingStatus 503) and the Twilio 402 INFO (IN-02 folded into WR-01) as one file-disjoint unit. Purpose: the SUMMARY names the instanceof error-name mapping load-bearing (EC-19 evidence is pinned only on the book leg); the two legs most likely to hit a Convex outage currently log the lossy generic name, the blocking status 503 logs nothing, and a Twilio 402 lingers as pending (aimee-40-REVIEW.md WR-02/WR-03/IN-02, aimee-40-REVIEW-DISPOSITION.md fix-planner-owned rows). Output: one exported helper used on all three legs, a status-leg hop log, and a one-line set addition, each with targeted mocked tests.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/REQUIREMENTS.md
@.planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-CONTEXT.md
@.planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-REVIEW.md
@.planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-REVIEW-DISPOSITION.md
@lib/convex/server.ts
@app/api/meetings/route.ts
@app/api/voice/outbound/route.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: WR-02 exported convexErrorName on slots, book and sms-optin legs</name>
  <files>lib/convex/server.ts, lib/convex/server.test.ts, app/api/meetings/route.ts, app/api/meetings/route.test.ts</files>
  <read_first>REVIEW WR-02 (slots catch and sms-optin catch log the generic error name while the SUMMARY calls the instanceof mapping load-bearing, pinned only on the book leg) and DISPOSITION export from lib/convex/server.ts plus use in all three catches plus update the one slots test; current server.ts defines ConvexUnavailable without setting Error.name and ConvexTimeout with name set to ConvexTimeout, and the book-leg catch already maps both classes with instanceof ahead of the generic fallback; route.test.ts mocks lib/convex/server with the two classes and the slots-failure test currently asserts the lossy shape after rejecting with a plain Error.</read_first>
  <action>Add an exported error-name helper to lib/convex/server.ts that returns the timeout name for the timeout class, the unavailable name for the unavailable class (matched with instanceof because the unavailable class does not set Error.name), the built-in name for any other Error, and Unknown for a non-Error. Update the slots catch, the book-leg catch and the sms-optin catch in app/api/meetings/route.ts to use the helper, keeping the existing 503 versus 500 mapping, the hop and id fields, and the name-only no-PII rule unchanged. Add unit coverage for the helper in lib/convex/server.test.ts through the actual module (timeout class, unavailable class, plain Error, and non-Error inputs). Update the route.test.ts server mock to export the same helper built from the mocked classes, convert the slots-failure test to reject with the unavailable class and expect the unavailable name, and assert the sms-optin failure log carries the helper-produced name for an unavailable rejection while the plain-Error book-leg 500 test keeps expecting the generic name. Do not change response bodies, status mapping, mail or opt-in effects. The bookingStatus helper used by the status leg is outside this task; Task 2 only logs the route-level 503.</action>
  <acceptance_criteria>An unavailable failure on slots, book and sms-optin each logs the unavailable name with no provider message in the log; plain errors still log the generic name and keep the 500 mapping.</acceptance_criteria>
  <verify>
    <automated>PATH="$HOME/.local/node24/bin:$PATH" npx vitest run lib/convex/server.test.ts app/api/meetings/route.test.ts</automated>
    <fails_when>Either file exits non-zero, or the unavailable-name assertion is absent from any of the three legs.</fails_when>
  </verify>
  <done>WR-02 closed: EC-19 name rule holds on all three booking legs with unit coverage for the helper.</done>
</task>

<task type="auto">
  <name>Task 2: WR-03 hop log on the bookingStatus db:false 503</name>
  <files>app/api/meetings/route.ts, app/api/meetings/route.test.ts</files>
  <read_first>REVIEW WR-03 (the bookingStatus failure returns 503 silently while adjacent slots and convexCall 503s log a hop line) and DISPOSITION same hop log pinned in the existing db:false test; current route.ts returns the 503 directly when the status db flag is false, and the existing test named retains the unconfigured database failure asserts status, body, and that inventory, booking and mail are untouched without asserting any log.</read_first>
  <action>Add the status-leg diagnostic line before the db:false 503 return, using the same message, hop and error-name shape as the slots 503 so a Convex outage produces one consistent log class across the status, slots and book legs. Keep the 503 status, the failed-state body, and the no-side-effects contract unchanged. Extend the existing db:false test to spy on the error console and assert the new line with the hop and unavailable name, following the spy pattern already used in the EC-19 tests, and assert the serialized log carries no request email or phone value. Touch no other branch of the route; in particular do not change inventory, booking, mail, or opt-in behavior.</action>
  <acceptance_criteria>The db:false 503 emits the hop diagnostic line and keeps its status, body and zero side effects; the log contains no request PII.</acceptance_criteria>
  <verify>
    <automated>PATH="$HOME/.local/node24/bin:$PATH" npx vitest run app/api/meetings/route.test.ts</automated>
    <fails_when>The file exits non-zero, or the db:false test has no log assertion for the new line.</fails_when>
  </verify>
  <done>WR-03 closed: the most blocking 503 is observable with the same shape as the adjacent 503s.</done>
</task>

<task type="auto">
  <name>Task 3: IN-02 Twilio 402 in DEFINITE_REFUSAL</name>
  <files>app/api/voice/outbound/route.ts, app/api/voice/outbound/route.test.ts</files>
  <read_first>REVIEW IN-02 (402 absent from DEFINITE_REFUSAL so a billing/usage-cap refusal wedges the claim as pending until the window expires) and DISPOSITION fold into WR-01 as a one-line set addition with a comment that 402 means the account cannot dial at all; current outbound route defines DEFINITE_REFUSAL with 400, 401, 403, 404, 422 and 429 and routes non-members to dial_unknown with no settlement, while members settle as definitely_failed with reason dial; the outbound test has a parameterized it.each over the documented refusal statuses asserting settlement, and a separate parameterized test asserting undocumented statuses stay pending.</read_first>
  <action>Add 402 to DEFINITE_REFUSAL in app/api/voice/outbound/route.ts with a brief comment naming it a billing/usage-cap do-not-retry refusal that must release the claim, matching the existing comment style for Twilio-documented refusals. Extend the parameterized refusal test to include 402 in the same it.each list so the settle-as-definitely_failed assertion covers it, and leave the undocumented-status pending test unchanged. Do not change the settle helper, claim handling, or any other status membership; no new test scaffolding is needed beyond the parameterized list entry.</action>
  <acceptance_criteria>A 402 settles the claim as definitely_failed with reason dial; undocumented statuses still stay pending.</acceptance_criteria>
  <verify>
    <automated>PATH="$HOME/.local/node24/bin:$PATH" npx vitest run app/api/voice/outbound/route.test.ts</automated>
    <fails_when>The file exits non-zero, or 402 is absent from the parameterized refusal list.</fails_when>
  </verify>
  <done>IN-02 closed: Twilio 402 releases the claim immediately like other definite refusals.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Convex failure → server log | Only the error name crosses; never the provider message |
| Booking request PII → 503 path | Request email/phone must not appear in any new log line |
| Twilio 402 → claim settlement | A billing-cap refusal must release, not linger as pending |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-40-05-01 | Information disclosure | new bookingStatus hop log | medium | mitigate | Log carries hop plus typed name only; test asserts the serialized log has no request email or phone value |
| T-40-05-02 | Information disclosure | convexErrorName helper | low | mitigate | Helper returns a name token only, never a message; unit tests cover plain Error and non-Error without echoing content |
| T-40-05-03 | Denial of service | 402 claim lingering as pending | low | mitigate | IN-02 set addition releases the claim immediately; parameterized test pins the settle behavior |
| T-40-05-04 | Repudiation | outage misattribution across legs | low | mitigate | All three legs share one helper, so a Convex outage logs one comparable class; mock helper mirrors the real helper so tests pin the real mapping |
</threat_model>

<verification>
Executor checks: helper units plus three-leg name assertions (Task 1); status-leg log assertion in the existing db:false test (Task 2); 402 in the parameterized refusal set (Task 3). Targeted suites only; no live call, no booking, no email, no Tavus or Twilio request. Owner-gated residuals are not planned here: allocation spend decision, two-email A/B setup, one live session, and inbox checks remain per D-01/D-02/D-04 and resume with /gsd-verify-work 40 after gap closure lands.
</verification>

<success_criteria>
WR-02, WR-03 and IN-02 have passing targeted tests; response contracts and side-effect gating are unchanged; zero allocation spent.
</success_criteria>

<output>
Create `.planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-05-SUMMARY.md` when done
</output>
