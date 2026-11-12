---
phase: aimee-40-live-intro-call-and-email-round-trip
plan: aimee-40-01
type: execute
wave: 1
depends_on: []
files_modified:
  - .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-RUNBOOK-ENTRY.md
autonomous: false
requirements:
  - CALL-02
  - MAIL-01
must_haves:
  truths:
    - The owner starts the live session only when every D-02 entry prerequisite is ticked, so no allocation is spent on a blocked session, per D-01 and D-02.
    - Call 1 is booked with owner-controlled email A (scheduled and Start now) and joined through its emailed link, and the branded invitation carries the meeting link plus a working .ics, per D-04 and D-03.
    - No executor task starts a booking, join, conversation, preview, email or text; every live step is a checkpoint:human-verify owned by the owner, per D-01.
  artifacts:
    - aimee-40-01-RUNBOOK-ENTRY.md exists with the tickable prerequisites checklist and the booking plus invitation legs.
  key_links:
    - Entry gate to allocation spend: an unticked prerequisite stops the session before any Tavus create, per D-01 and D-07.
    - Emailed-link join on call 1 to the memory legs in plan 03: only a keyed join verifies the meeting, per D-04.
---

<objective>
Gate the live session on the D-02 entry prerequisites and run the booking plus invitation legs of the owner runbook. Purpose: stop a blocked session before allocation is spent, and prove the booking-to-room path on final code. Output: the entry runbook file with the owner verdict and the booking observations.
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
@.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-CONTEXT.md
@MEETINGS-SETUP.md
@convex/meetings.ts
@lib/meetings.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Tracer - confirm the runbook sources exist and agree, writing nothing</name>
  <files></files>
  <read_first>CONTEXT D-02 and D-03 name the source-of-truth files for the runbook: MEETINGS-SETUP.md nine-step QA script, ROADMAP.md phase 40 success criteria, REQUIREMENTS.md CALL-02 to CALL-07 and MAIL-01 to MAIL-03, convex/meetings.ts meetings:get query and lib/meetings.ts sendAttendeePdf path; this task reads them only and creates no file</read_first>
  <action>Read MEETINGS-SETUP.md Human QA script steps 1 to 9, ROADMAP.md Phase 40 success criteria 1 to 5, REQUIREMENTS.md CALL-02 and MAIL-01 rows, and the meetings:get query signature in convex/meetings.ts, and record in the task output any disagreement between them (for example a QA step with no matching success criterion) without writing any file and without running any provider call, booking, join, email or text. A disagreement is reported to the orchestrator, never silently resolved.</action>
  <acceptance_criteria>The nine QA steps, the five success criteria and the CALL-02 plus MAIL-01 requirement rows are confirmed present and mutually consistent, or each disagreement is listed with its file and line.</acceptance_criteria>
  <verify>
    <automated>test -f MEETINGS-SETUP.md && test -f .planning/ROADMAP.md && test -f .planning/REQUIREMENTS.md && echo SOURCES_PRESENT</automated>
    <fails_when>The command exits non-zero or SOURCES_PRESENT is not printed, meaning a source file is missing.</fails_when>
  </verify>
  <done>Runbook sources confirmed, zero files written, zero allocation spent.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 2: Entry prerequisites checklist (D-02) - owner ticks every item before starting</name>
  <files>.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-RUNBOOK-ENTRY.md</files>
  <read_first>CONTEXT D-01 sanctions this single session on the reserved allocation and D-02 lists the five prerequisite groups: phase 38 complete, phase 39 complete, Hindsight names set or CALL-07 pre-recorded as gap, two owner-controlled emails plus tester phone and laptop, and the allocation decision; MEETINGS-SETUP.md Memory needs the emailed link adds the Resend click-tracking-off operator check</read_first>
  <action>Write aimee-40-01-RUNBOOK-ENTRY.md containing only prose checklists and observation tables, no code and no secret values: section 1 lists each D-02 prerequisite as a tick item with where the owner confirms it (phase 38 --check clean words from the operator, phase 39 YES-confirm words from the operator, Sydney Convex plus Vercel production env names HINDSIGHT_API_URL and HINDSIGHT_API_KEY reported present-or-absent by name only, emails A and B plus tester phone recorded masked, allocation decision stated), and states that any unticked item stops the session before any booking per D-01 and D-07. Then pause for the owner to tick every item and record the verdict: PROCEED with all items ticked, CALL-07-GAP when the Hindsight names are absent on either side (CALL-07 is recorded as a gap, not a pass, per D-02), or STOPPED naming the unticked item. The executor performs no check itself and never asks anyone to paste a secret value, email address or phone number.</action>
  <acceptance_criteria>Every D-02 item has a ticked or explicitly failed state, the Hindsight branch resolves to PROCEED or CALL-07-GAP, and a STOPPED verdict names the blocking item; no secret value, full email or full phone appears in the file.</acceptance_criteria>
  <verify>
    <automated>test -f .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-RUNBOOK-ENTRY.md && grep -c -i "tick" .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-RUNBOOK-ENTRY.md</automated>
    <fails_when>The file is missing or the tick count is zero, meaning the checklist was not written.</fails_when>
  </verify>
  <done>Owner verdict recorded: PROCEED, CALL-07-GAP or STOPPED with the blocking item named.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 3: Call 1 booking and invitation legs (CALL-02 part 1, MAIL-01) - owner books with email A</name>
  <files>.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-RUNBOOK-ENTRY.md</files>
  <read_first>CONTEXT D-03 and D-04 require call 1 booked with email A and joined through its emailed link, following QA script steps 4 to 7 and ROADMAP.md phase 40 success criterion 1 plus MAIL-01; REQUIREMENTS.md CALL-02 covers the /book booking, the /meeting/<cardToken> open, Ming joining, first-name greeting, SI-host plus transcription disclosure, knowledge answers, draft proposal, price refusal and camera-error state</read_first>
  <action>Append the booking section to aimee-40-01-RUNBOOK-ENTRY.md as prose only, then pause for the owner to perform each step and record the observation: book once scheduled and once via Start now on /book with email A; confirm the branded invitation arrives with the /meeting/<cardToken> link and an .ics that adds the call at the booked slot in a calendar app (MAIL-01); open the room from the emailed link and confirm Ming joins, greets by first name, discloses she is an SI host and that the call is transcribed; deny the camera on one join and confirm the camera-error state shows. Each observation is recorded as seen or not-seen with a one-line note; emails are recorded masked (first letter plus domain stub) and no transcript text is copied. The executor never books, joins, previews or sends anything.</action>
  <acceptance_criteria>Scheduled and Start-now bookings each show invitation received with link plus working .ics, emailed-link join with greeting and disclosure observed or marked failed, camera-error state observed or marked failed; all identifiers masked.</acceptance_criteria>
  <verify>
    <automated>grep -c -i "MAIL-01\|CALL-02" .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-RUNBOOK-ENTRY.md</automated>
    <fails_when>The count is zero, meaning the booking observations were not recorded against their requirement ids.</fails_when>
  </verify>
  <done>Booking and invitation legs graded against CALL-02 and MAIL-01 with masked evidence references.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Owner session → Tavus allocation | Each booking, join or retry spends reserved allocation |
| Runbook file → repo | Results and runbook files must carry masked identifiers only |
| Executor → live surfaces | Executor must never touch booking, room, inbox or provider dashboards |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-40-01 | Information disclosure | Runbook-entry file | high | mitigate | Masked identifiers only: first-letter-plus-stub emails, stubbed phones, booleans and counts; no transcript text, no secret values, per D-03; task 2 and 3 acceptance criteria enforce it |
| T-40-02 | Elevation of privilege | Executor acting beyond owner-authorised scope | high | mitigate | Every live step is checkpoint:human-verify; executor never books, joins, starts a conversation or preview, sends email or text, per D-01 |
| T-40-03 | Tampering | Wrong-target write (Virginia default --prod, wrong PAL ids, wrong phase directory) | high | mitigate | This plan writes only its one named file in its own phase directory; no Convex env, no PAL script, no other phase file is touched |
| T-40-04 | Denial of service | Allocation spent outside the owner session or on retries without owner say | high | mitigate | D-01 single-session sanction plus D-02 entry gate: unticked prerequisite stops the session; D-07 forbids allocation-spending retries without the owner; tracer task writes nothing and runs no provider call |
</threat_model>

<verification>
Executor checks: SOURCES_PRESENT from task 1, runbook file exists with tick items from task 2, booking observations reference CALL-02 and MAIL-01 from task 3. Owner verdicts PROCEED, CALL-07-GAP or STOPPED recorded in the runbook. No build, test, lint or provider call is run by this plan.
</verification>

<success_criteria>
Entry gate graded with an explicit owner verdict; call 1 booking and invitation legs observed and recorded against CALL-02 and MAIL-01; zero secret values, full emails, full phones or transcript text in the repo; zero allocation spent outside the owner session.
</success_criteria>

<output>
Create `.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- aimee-40-01-RUNBOOK-ENTRY.md (new): D-02 tickable prerequisites checklist with the owner verdict, plus the call 1 booking and invitation observation section keyed to CALL-02 and MAIL-01.
- Interface consumed downstream: plan 02 reads the PROCEED verdict before the owner continues; plan 03 creates the RESULTS file and routes failures to gaps.

## Hard boundaries

- No code change of any kind; a defect found live is filed as a gap, never patched in this phase, per D-07.
- No executor booking, join, conversation, preview, email or text, per D-01.
- No secret value, full email address, full phone number or transcript text in any file, per D-03.
- No retry that spends allocation without the owner's explicit say, per D-07.
