---
phase: aimee-33-v2-0-debt-closure
plan: aimee-33-01
type: execute
wave: 1
depends_on: []
files_modified:
  - convex/meetings.ts
  - convex/meetings.test.ts
  - convex/room.ts
  - convex/schema.ts
  - app/api/meetings/route.ts
  - app/api/meetings/route.test.ts
  - components/booking/BookingFlow.tsx
  - lib/mailers.tsx
  - lib/meeting-confirmed-email.test.ts
  - app/api/meetings/notify/route.ts
  - app/api/meetings/notify/route.test.ts
  - lib/meetings.ts
  - app/api/tavus/webhook/route.test.ts
autonomous: true
requirements:
  - DEBT-01
  - DEBT-04
  - DEBT-05
  - DEBT-06
must_haves:
  truths:
    - Concurrent summons and a visitor join start at most one paid Tavus conversation per meeting, with the visitor room winning per D-01 and D-02.
    - The roomClaimedAt lease using ROOM_LEASE_MS gates claimSummon, claimRoom, finishSummon, saveRoom and the sweep, with lease-expiry recovery, per D-01 and D-02.
    - The booking response and owner-issue condition carry no dead roomUrl or meetUrl contract, and ICS still attaches to every scheduled booking, per D-03.
    - A notify request with kind confirmed is rejected with 400 and mailMeetingLink is gone while MeetingConfirmed stays as the booking fallback, per D-04.
    - The voice recap sends on application.recap_ready when the transcript is present and claimable, arms voiceRecapDueAt on transcription_ready, and falls back through the voice-recap notify kind bounded by MAX_RECAP_ATTEMPTS, per D-05.
    - Visitor invitation renders around the /meeting/ card URL with fixtures free of roomUrl, per D-03.
    - Voice recap with analysis on application.recap_ready sends once, per D-05.
    - Voice recap transcript-only fallback after voiceRecapDueAt sends the existing fallback variant, per D-05.
    - A late recap after a fallback send stays a duplicate and sends nothing, per D-05.
    - statement: Done card after meetUrl removal renders unchanged with all visible branches keying on cardUrl, per D-03.
      verification: backstop
    - statement: ICS invite attaches to every scheduled booking after the behaviour-preserving deletion of the never-true roomUrl half, per D-03.
      verification: backstop
  artifacts:
    - convex/meetings.ts carries the lease-guarded claimSummon, first-writer finishSummon, voice two-step tavusEvent branch and voice sweep leg.
    - convex/room.ts carries the joining-plus-lease pending rule and visitor-wins saveRoom.
    - convex/schema.ts carries voiceRecapDueAt and voiceRecapAttempts.
    - app/api/meetings/notify/route.ts dispatches failed, recap and voice-recap with no confirmed branch.
    - lib/mailers.tsx has no roomUrl prop on mailMeeting and no mailMeetingLink export.
  key_links:
    - roomClaimedAt lease value to claimSummon, claimRoom, finishSummon, saveRoom and sweep guards.
    - voiceRecapDueAt and voiceRecapAttempts to the sweep voice-recap notify dispatch.
    - cardToken and cardUrl to the booking done card join button.
---

<objective>
Close the meetings-lifecycle debt: one paid Tavus conversation per meeting, no dead booking contract, no unreachable notify kind, and a voice recap that mirrors the meet channel. Purpose: stop double-billing races and late-analysis loss without changing any visible booking or email surface. Output: the Convex lease and recap changes, the route and mailer deletions, and rewritten race and recap tests.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-CONTEXT.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-RESEARCH.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-PATTERNS.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-UI-SPEC.md
@convex/meetings.ts
@convex/room.ts
@convex/lib/room.ts
@app/api/meetings/notify/route.ts
@lib/mailers.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Single-conversation lease with visitor-wins races</name>
  <files>convex/meetings.ts, convex/room.ts, convex/meetings.test.ts</files>
  <read_first>CONTEXT D-01 and D-02 lease rules and the five race cases; PATTERNS D-01/D-02 analogs for claimSummon, finishSummon, saveRoom, the sweep skip and the installFetch per-call conversation id counter; convex/room.ts claimRoom lease lines; convex/meetings.test.ts browser-room block and the live-claim test to rewrite</read_first>
  <action>In convex/meetings.ts, guard claimSummon with the roomClaimedAt lease against ROOM_LEASE_MS imported from ./lib/room plus the roomUrl check, stamp roomClaimedAt with status joining, joiningAt and attempts on claim, make finishSummon keep a different existing tavusConversationId while clearing the lease and clear the lease on its error path, and skip scheduled sweep rows with a live lease. In convex/room.ts return pending from claimRoom when status is joining with a live lease and keep saveRoom storing the visitor conversation while clearing the lease. Rewrite the live-claim test that expects a summon to succeed during a live visitor claim to expect skipped with no new Tavus call, add a per-call conversation id counter to installFetch, and add the five race cases join-then-summon, summon-then-join, lease-expiry recovery, finishSummon-after-saveRoom and sweep-with-live-lease. No schema change.</action>
  <acceptance_criteria>Join-then-summon returns skipped with no new Tavus call; summon-then-join returns pending; recovery after 90 s lease expiry creates the room; finishSummon after saveRoom keeps the visitor id and clears the lease; sweep with a live lease summons zero; existing retry-brake behaviour still passes.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/meetings.test.ts</automated>
  </verify>
  <done>Race suite green; at most one paid conversation per meeting with visitor-wins proven.</done>
</task>

<task type="auto">
  <name>Task 2: Remove dead booking contract and unreachable notify kind</name>
  <files>app/api/meetings/route.ts, app/api/meetings/route.test.ts, components/booking/BookingFlow.tsx, lib/mailers.tsx, lib/meeting-confirmed-email.test.ts, app/api/meetings/notify/route.test.ts, convex/meetings.ts, app/api/meetings/notify/route.ts</files>
  <read_first>CONTEXT D-03 and D-04 deletion lists; PATTERNS D-03 and D-04 analogs for the route, BookingFlow, mailMeeting ICS condition, mailMeetingLink removal and the 400-case test shape; UI-SPEC booking and email rows</read_first>
  <action>Remove roomUrl from the Booked type and the route, key the owner issue payload on result.error alone, drop the roomUrl prop from mailMeeting and reduce its ICS condition to mode scheduled with ics present, remove meetUrl from the BookingFlow Result type, readBookingResult and result state, delete mailMeetingLink while keeping the MeetingConfirmed template as the no-cardUrl fallback, remove confirmed from the Convex notify kind unions in convex/meetings.ts and from the notify route guard and branch with its now-unused whenLabel import, and update the route and email tests to assert cardUrl present with no roomUrl or meetUrl, issue carried on error, ICS attached for scheduled bookings, and kind confirmed returning 400 without calling mailMeetingIssue. Keep the book return shape.</action>
  <acceptance_criteria>Booking reply carries cardUrl with no roomUrl or meetUrl property; an error booking carries the issue payload; kind confirmed returns 400; scheduled booking mail carries the ICS attachment; BookingFlow compiles with no meetUrl reader.</acceptance_criteria>
  <verify>
    <automated>npx vitest run app/api/meetings/route.test.ts app/api/meetings/notify/route.test.ts lib/meeting-confirmed-email.test.ts</automated>
  </verify>
  <done>Dead contract gone; booking and notify behaviour otherwise unchanged.</done>
</task>

<task type="auto">
  <name>Task 3: Voice recap two-step flow mirroring the meet channel</name>
  <files>convex/meetings.ts, convex/schema.ts, convex/meetings.test.ts, app/api/meetings/notify/route.ts, app/api/meetings/notify/route.test.ts, lib/meetings.ts, app/api/tavus/webhook/route.test.ts</files>
  <read_first>CONTEXT D-05 two-step rules and schema additions; PATTERNS D-05 analogs for the meet branch mirror, the sweep voice leg, the voice-recap notify branch and the lib/meetings.ts comment reword; UI-SPEC voice email rows</read_first>
  <action>Mirror the meet branch in the voice tavusEvent branch so transcription_ready stores the transcript, sends straight away only when the analysis is already stored and claimable exactly as the meet send rule does, otherwise arms voiceRecapDueAt at now plus RECAP_WAIT_MS only if unset without sending, keep the recap_ready send when the transcript is present and claimable, add the sweep voice leg over completed meetings dispatching the new voice-recap notify kind bounded by MAX_RECAP_ATTEMPTS through voiceRecapAttempts, add voice-recap to both Convex notify unions and the notify route with a sendVoiceRecap handler and no attendee PDF, add the optional voiceRecapDueAt and voiceRecapAttempts schema fields with their MeetingDoc and test Doc mirrors, reword the stale lib/meetings.ts retry comment, and rewrite the voice-recap convex and webhook cases for the two-step flow including the analysis-first order and the bounded sweep fallback with the duplicate-after-send case. The webhook route file needs no code change. The MEETINGS-SETUP.md voice paragraph is owned by plan 03.</action>
  <acceptance_criteria>Transcript-first arms the due date without sending; recap_ready with transcript present sends once; sweep past the due date sends the transcript-only fallback variant through voice-recap; attempts stop at MAX_RECAP_ATTEMPTS; a late recap after a send is a duplicate; voice-recap never sends the attendee PDF.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/meetings.test.ts app/api/meetings/notify/route.test.ts app/api/tavus/webhook/route.test.ts</automated>
  </verify>
  <done>Voice recap proven in both orders with a bounded fallback and no duplicate send.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Visitor join and scheduled summon → Convex mutations | Concurrent untrusted triggers race to create a paid Tavus conversation |
| Tavus webhook → tavusEvent and sweep | Transcript and analysis arrive in either order and must not double-send email |
| Booking route → owner issue payload | Error text crosses into operator mail |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-33-01-01 | Denial of service (billing) | claimSummon, claimRoom, finishSummon, sweep | high | mitigate | Single roomClaimedAt lease per D-01 with visitor-wins per D-02 blocks the second paid conversation; race tests pin all five interleavings |
| T-33-01-02 | Tampering | finishSummon id guard | medium | mitigate | Never overwrite a different existing tavusConversationId; losing summon no-ops and clears its lease |
| T-33-01-03 | Information disclosure | voice recap email timing | low | mitigate | Recap sends once per claimable lease with voiceRecapSentAt duplicate guard; late recap stays duplicate |
| T-33-01-04 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
| T-33-01-05 | Information disclosure | owner issue payload | low | accept | Issue carries result.error only, which is already operator-visible summon failure text |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run convex/meetings.test.ts, then npx vitest run app/api/meetings/route.test.ts app/api/meetings/notify/route.test.ts lib/meeting-confirmed-email.test.ts, then npx vitest run convex/meetings.test.ts app/api/meetings/notify/route.test.ts app/api/tavus/webhook/route.test.ts. The orchestrator runs tsc, lint, the full suite, build and the harness between waves; the executor never runs gates.
</verification>

<success_criteria>
One paid conversation per meeting proven by race cases; dead roomUrl, meetUrl, confirmed kind and mailMeetingLink gone with 400 proof; voice recap proven in both arrival orders with a bounded fallback; targeted suites green.
</success_criteria>

<output>
Create `.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- convex/meetings.ts (modified): lease-guarded claimSummon, visitor-wins finishSummon, voice two-step branch, voice sweep leg, notify unions without confirmed and with voice-recap.
- convex/room.ts (modified): joining-plus-lease pending rule in claimRoom, visitor-wins saveRoom.
- convex/schema.ts (modified): optional voiceRecapDueAt and voiceRecapAttempts beside the existing recap fields.
- convex/meetings.test.ts (modified): rewritten room-race test plus five race cases and rewritten voice-recap cases.
- app/api/meetings/route.ts, components/booking/BookingFlow.tsx, lib/mailers.tsx (modified): dead contract removed, ICS preserved.
- app/api/meetings/notify/route.ts (modified): failed, recap and voice-recap dispatch only.
- Interface consumed downstream: roomClaimedAt lease semantics relied on by plan 04 only through schema coexistence, no shared edits in the same wave.

## Hard boundaries

- No live Tavus, Daily, Resend, Mobile Message or Hindsight calls; all Tavus traffic stays behind the existing convex-test fetch stub.
- No provisioning without --dry-run; no recrawl, deploy or provider writes of any kind.
- No new dependency.
