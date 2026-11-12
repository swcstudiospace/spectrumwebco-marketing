---
phase: aimee-37.1-memory-identity-verification
plan: aimee-37.1-02
type: execute
wave: 2
depends_on:
  - aimee-37.1-01
files_modified:
  - app/api/meetings/route.ts
  - app/api/meetings/route.test.ts
  - lib/meeting-link.ts
  - lib/meeting-link.test.ts
  - components/draft/LiveCompanionDraft.tsx
  - components/draft/MingRoom.tsx
  - components/Telemetry.tsx
  - app/layout.tsx
  - lib/meetings.ts
  - lib/meetings-optin.test.ts
  - lib/meetings-attendee.test.ts
  - app/api/tavus/tools/send-resource/route.test.ts
autonomous: true
requirements:
  - MEM-01
  - MEM-03
must_haves:
  truths:
    - The visitor invitation email carries the meeting link with hash-k while the reply, the ICS, the owner mail and every SMS carry the plain cardUrl, per D-03 and D-04.
    - A repeat booking resends the same keyed visitor link while its reply stays the keyless honeypot body, per D-01 and D-03.
    - The room reads k from the location hash once, clears it with history.replaceState before the join, drops malformed values, and forwards a valid key to joinRoom, per D-05.
    - Analytics and Speed Insights events never carry the fragment, per D-13.
    - Every one of the 22 inventory rows is proven by a named test, changed or cited unchanged, per D-04.
  artifacts:
    - app/api/meetings/route.ts builds separate keyed visitorUrl and plain cardUrl values with the ICS, reply and owner on the plain one.
    - lib/meeting-link.ts carries readEmailKey, takeEmailKey and stripFragment as pure testable helpers with a node suite.
    - components/draft/LiveCompanionDraft.tsx captures and clears the fragment in a mount effect and hands a getter down to MingRoom, which forwards emailKey inside openRoom without touching its effect deps.
    - components/Telemetry.tsx wraps Analytics and Speed Insights with fragment-stripping beforeSend, mounted by app/layout.tsx.
    - lib/meetings.ts Meeting gains only the optional emailKey type field with zero logic change.
  key_links:
    - emailCardPath from plan 01 to the visitorUrl in the booking route.
    - takeEmailKey agreement between the lib unit tests with fake location and history and the LiveCompanionDraft mount effect.
    - stripFragment beforeSend to every telemetry event carrying a page URL.
    - Meeting.emailKey fixture field to the SMS and PDF absence assertions.
---

<objective>
Carry the key from the booking route to the visitor's inbox and from the inbox fragment into joinRoom, while proving every other sink stays plain. Purpose: make the emailed link the only path to verification and keep the fragment out of servers, logs, messages and telemetry. Output: the keyed visitor mail, the fragment helpers and hand-off, the telemetry wrapper, and the absence-proof suites covering the full link inventory.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-CONTEXT.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-RESEARCH.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-PATTERNS.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-SUMMARY.md
@app/api/meetings/route.ts
@lib/meeting-link.ts
@components/draft/LiveCompanionDraft.tsx
@components/draft/MingRoom.tsx
@app/layout.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Fragment helpers and their node suite</name>
  <files>lib/meeting-link.ts, lib/meeting-link.test.ts</files>
  <read_first>CONTEXT D-05 and D-13 lock the pure read plus parse, the clear-once semantics and the telemetry strip; RESEARCH Q6, Pattern 3 and the Code Examples give the URLSearchParams parse, the replaceState null-state form and the stripFragment shape; PATTERNS lib/email-key.ts analog fixes the file home under lib for vitest scope, the strip-on-malformed rule, the no-window-in-helper rule and the EMAIL_KEY import from @/convex/lib/room</read_first>
  <action>Create lib/meeting-link.ts importing EMAIL_KEY from @/convex/lib/room with no window, document or Convex server imports so the node project covers it. Export readEmailKey of a hash string returning present boolean plus key string or null, parsing hash minus leading hash with URLSearchParams, present true whenever k exists, key set only when the first k value matches EMAIL_KEY. Export takeEmailKey of a minimal location of hash pathname search and a history of replaceState returning the valid key or null, calling replaceState with null, empty string and pathname plus search only when k is present, valid or malformed, and otherwise touching nothing. Export stripFragment of an event carrying a url string returning a copy with everything from the first hash removed. Create lib/meeting-link.test.ts in the lib/room-support.test style with table cases for a valid key returning key with strip, empty and bare-hash returning null without strip, empty, short, uppercase and k-prefixed values returning null with strip, other params returning no strip, missing hash mark behaving identically, duplicated k documenting first-value behaviour, takeEmailKey with fake location and history proving replaceState args and the no-k no-call case, and stripFragment proving plain URLs unchanged and keyed URLs cut at the hash.</action>
  <acceptance_criteria>Valid keys parse, malformed values strip without returning, absent keys leave history untouched, telemetry URLs lose the fragment; the module imports nothing browser- or server-only.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/meeting-link.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>Pure fragment behaviour pinned before any component or route consumes it.</done>
</task>

<task type="auto">
  <name>Task 2: Keyed visitor mail with absence proofs on every sink</name>
  <files>app/api/meetings/route.ts, app/api/meetings/route.test.ts, lib/meetings.ts, lib/meetings-optin.test.ts, lib/meetings-attendee.test.ts, app/api/tavus/tools/send-resource/route.test.ts</files>
  <read_first>CONTEXT D-03 and D-04 lock the single keyed producer, the plain reply, SMS, owner mail, ICS and PDF, and the two separate URL values; RESEARCH Q1 rows 1 to 16 plus Pitfall 7 give the exhaustive site classification and the mailMeeting forwarding shape; PATTERNS route, send-resource, mailers, meetings and optin/attendee analogs give the Booked and Contact types, the visitorUrl split, the fixture lines and the not-toContain assertion style</read_first>
  <action>In app/api/meetings/route.ts extend the Booked ok arm with optional emailKey string, extend the existing cardPath import from @/convex/lib/draft with emailCardPath, build visitorUrl as origin plus emailCardPath of cardToken and emailKey only when cardUrl exists, pass only visitorUrl as the mailMeeting visitor cardUrl, and keep the ICS description and url, the HTTP reply and the owner object on the plain cardUrl, changing mailMeeting itself not at all. Do not touch app/api/tavus/tools/send-resource/route.ts or convex/draft.ts contactForResource: the in-call card email stays plain per amended D-03 and the seven-field contact shape test keeps passing. In lib/meetings.ts add only emailKey as optional string to the Meeting type for fixtures, changing no builder. In app/api/meetings/route.test.ts add a distinct 32-hex EMAIL_KEY to the book fixture, prove the fresh and repeat visitor mails carry plain plus hash-k plus key, prove the reply body, the ICS content and the stringified owner arg contain neither the key nor hash-k, prove the repeat body keeps its existing no-token assertion, prove a legacy book result without emailKey and a bad-key result both mail the plain URL, and prove stringified error-path logs contain no key. In lib/meetings-optin.test.ts and lib/meetings-attendee.test.ts add the key to the meeting fixtures and prove the invite text, the plan text and the provider bodies contain the plain meeting path without the key, and the attendee mailPdf cardUrl plus plan-SMS body contain no hash-k. In app/api/tavus/tools/send-resource/route.test.ts prove the card, resource, overview and pdf mail args plus the SMS provider body and the stringified sent payload carry no hash fragment. Leave rows with no key in scope proven by their existing suites with no edits: the notify roomUrl payload by app/api/meetings/notify/route.test.ts, the owner recap voiceUrl-only shape by lib/recap.test.ts, the public plan.pdf byte parity by its route tests, the Convex notify id-kind payload and Tavus callback bodies by the plan 01 convex suites, the local render-emails sample by the email render tests, and the link-free opt-in text by the existing optin cases.</action>
  <acceptance_criteria>Exactly one producer builds a keyed URL for the booking address only; the reply, ICS, owner mail, SMS texts, attendee PDF, in-call mails and logs prove key-free by test; every inventory row maps to a named suite.</acceptance_criteria>
  <verify>
    <automated>npx vitest run app/api/meetings/route.test.ts lib/meetings-optin.test.ts lib/meetings-attendee.test.ts app/api/tavus/tools/send-resource/route.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>The key travels to one inbox and nowhere else, with each sink pinned by test.</done>
</task>

<task type="auto">
  <name>Task 3: Room hand-off and telemetry redaction</name>
  <files>components/draft/LiveCompanionDraft.tsx, components/draft/MingRoom.tsx, components/Telemetry.tsx, app/layout.tsx</files>
  <read_first>CONTEXT D-05 and D-13 lock the LiveCompanionDraft mount-effect read, the Strict Mode guard, the joinRoom forward and the client telemetry wrapper; RESEARCH Q6, Q7 and Pitfalls 2 and 8 give the ref-plus-getter shape, the null-state replaceState form, the live-pathname rule, the ConvexProvider mount ordering and the harness no-fragment case; PATTERNS LiveCompanionDraft plus MingRoom analogs with Gotchas 6 to 10 give the prop chain, the existing registrar and mirror effects, the joinRef call site and the react-hooks constraints</read_first>
  <action>In components/draft/LiveCompanionDraft.tsx add an emailKeyRef of string or null plus a mount effect before the Convex-ready early return that calls takeEmailKey on window.location and window.history and assigns the ref only when a non-null key returns and the ref is still null, then pass a stable getter returning the ref value or undefined down through LiveSubscriber into MingRoom as a new prop. In components/draft/MingRoom.tsx widen the joinRoomRef arg type to token plus optional emailKey, mirror the getter prop into a ref inside the existing sync effect with the getter in its dependency array, and in openRoom call joinRef.current with token plus the key only when the getter returns one, keeping the keyless call exactly token-shaped and putting the key in no copy, thrown error or console call. Keep the room effect dependencies on token and lifecycle only. Create components/Telemetry.tsx as a use-client module rendering Analytics and SpeedInsights each with beforeSend set to stripFragment, reading node_modules/@vercel/analytics/dist/next/index.d.ts and the speed-insights equivalent first for the exact event type; if either installed component exposes no beforeSend prop, render that one unchanged and report it rather than typing around it. In app/layout.tsx replace the Analytics and SpeedInsights tags with the Telemetry wrapper and drop their direct imports. Make no change to the phase-28 harness stub since it ignores join args, and anchor every MingRoom hunk on code text with a re-read before and after because of the uncommitted phase-34 lines.</action>
  <acceptance_criteria>The fragment is read and cleared on first client render before MingRoom mounts, survives the Strict Mode remount, never reaches the server page, and every join resends the in-memory key without altering effect lifecycles; telemetry events carry no fragment; the harness path with no hash is untouched.</acceptance_criteria>
  <verify>
    <automated>npx tsc --noEmit -p .</automated>
    <fails_when>non-zero exit, or any type error naming the touched components</fails_when>
  </verify>
  <done>Client hand-off and telemetry redaction wired with type safety; behaviour rests on the task 1 unit pins and the plan 01 join proofs.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Booking route → visitor inbox | The keyed fragment crosses into a mailbox the provider may wrap or rewrite |
| Visitor address bar → Vercel telemetry | The first pageview ships location.href including any fragment |
| Visitor inbox → owner reply-to | A quoted reply shows the owner the keyed link |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-37.1-06 | Information disclosure | Analytics and Speed Insights pageview URL | high | mitigate | stripFragment beforeSend on both components plus earliest possible read and clear per D-13; task 1 pins the strip, task 3 wires it |
| T-37.1-07 | Information disclosure | Key in reply, SMS, owner mail, ICS or PDF | high | mitigate | Single keyed producer for the visitor mail only with plain values everywhere else per D-04; task 2 pins each sink plus the legacy and bad-key fallbacks |
| T-37.1-08 | Information disclosure | Key echo in validator errors or logs | medium | mitigate | Loose v.optional string validators with handler-side shape checks from plan 01 and no key logging; task 2 pins clean error-path logs |
| T-37.1-09 | Spoofing | Brute-forcing keys through joinRoom | low | accept | 128-bit space and the cardToken bearer requirement make guessing infeasible; no rate-limit change in this phase |
| T-37.1-10 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run lib/meeting-link.test.ts after task 1, npx vitest run app/api/meetings/route.test.ts lib/meetings-optin.test.ts lib/meetings-attendee.test.ts app/api/tavus/tools/send-resource/route.test.ts after task 2, npx tsc --noEmit -p . after task 3. The orchestrator runs lint, the full suite, build, the phase-28 harness rebuild plus sweep with its pinned counts, and a push-absence grep for webpush, Slack and Discord webhooks before merge; the executor never runs gates. No .planning file outside this phase directory is modified.
</verification>

<success_criteria>
One keyed visitor link fresh and on repeat with plain fallbacks; fragment read once, cleared, malformed dropped, forwarded on every join; telemetry fragment-free; all 22 inventory rows mapped to a passing suite; touched lib, route and type checks green.
</success_criteria>

<output>
Create `.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- lib/meeting-link.ts (new): readEmailKey, takeEmailKey, stripFragment.
- lib/meeting-link.test.ts (new): parser, clear-helper and strip coverage.
- app/api/meetings/route.ts (modified): Booked.emailKey, separate visitorUrl, plain ICS, reply and owner.
- app/api/meetings/route.test.ts (modified): keyed-mail and key-absence coverage.
- lib/meetings.ts (modified): Meeting.emailKey type field only.
- lib/meetings-optin.test.ts and lib/meetings-attendee.test.ts (modified): keyed fixtures with plain-text assertions.
- app/api/tavus/tools/send-resource/route.test.ts (modified): fragment-free in-call mail, PDF and SMS assertions.
- components/draft/LiveCompanionDraft.tsx (modified): capture, clear and getter hand-off.
- components/draft/MingRoom.tsx (modified): joinRoomRef arg type and openRoom forward.
- components/Telemetry.tsx (new): Analytics plus Speed Insights with beforeSend.
- app/layout.tsx (modified): mounts Telemetry instead of the two tags.
- Interface consumed downstream: plan 03 documents the emailed-link rule, the native-tags consequence and CALL-07 grading in MEETINGS-SETUP; no shared edits in the same wave.

## Hard boundaries

- No Convex edits in this plan; plan 01 owns every gate and the claim.
- No MeetingCardLink keying and no contactForResource change per amended D-03.
- No router.replace and no location.hash assignment; native history.replaceState with null state on the live pathname plus search only.
- No setState in the capture effect and no ref read during render; the room effect deps stay token and lifecycle.
- No new dependency; no new env name in code or comments.
- No key in any SMS, ICS, owner mail, reply, log or telemetry event.
- No price, date, effort or team size on any surface; the brand says SI never AI.
