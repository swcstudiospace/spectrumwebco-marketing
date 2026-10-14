---
phase: aimee-40-live-intro-call-and-email-round-trip
plan: aimee-40-03
type: execute
wave: 3
depends_on:
  - aimee-40-02
files_modified:
  - .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-03-RUNBOOK-POSTCALL.md
  - .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-RESULTS.md
autonomous: false
requirements:
  - CALL-06
  - CALL-07
  - MAIL-02
  - MAIL-03
must_haves:
  truths:
    - The meeting row is verified read-only through the existing meetings:get query with secret plus id, showing status completed, stored transcript, recap candidateArchitecture and firstSlice, and the Build Plan PDF send markers, per D-05 with no new code.
    - Ove holds one recap email with discovery fields, Draft proposal with confirm-in-writing note, confirmation, chosen shape and no banned phrase, plus the voice recap; the attendee holds exactly one Build Plan PDF and Ove exactly one blind copy, per MAIL-02 and MAIL-03.
    - Call 2 booked with email A and joined through its emailed link recalls a note from call 1 while the booking-page Join now join and the email B control recall nothing, or CALL-07 is recorded as a gap when Hindsight stayed unset, per D-04 and D-02.
    - The RESULTS file holds one filled row per requirement id and every failure is a gap routed to /gsd-plan-phase 40 --gaps, per D-03 and D-07.
  artifacts:
    - aimee-40-03-RUNBOOK-POSTCALL.md exists with the read-only check spec naming the exact query and args plus the memory-matrix observations.
    - aimee-40-RESULTS.md holds one filled row per requirement id with pass, fail or gap, evidence reference and notes.
  key_links:
    - meetings:get row read to the CALL-06 verdict: status, transcript, recap fields and send markers decide it, per D-05.
    - Emailed-link joins on both memory calls to the CALL-07 verdict: Join-now or control recall decides it, per D-04.
---

<objective>
Grade the post-call round trip: the read-only meeting-row checks, the owner and attendee emails, the memory matrix across call 2 and the control, then fill the results file and route failures to gaps. Purpose: close CALL-06, CALL-07, MAIL-02 and MAIL-03 with evidence and leave every failure actionable. Output: the post-call runbook file and the completed results file.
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
@convex/lib/recap.ts
@lib/recap.ts
@lib/meetings.ts
</context>

<tasks>

<task type="checkpoint:human-verify">
  <name>Task 1: Read-only post-call checks and emails (CALL-06, MAIL-02, MAIL-03)</name>
  <files>.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-03-RUNBOOK-POSTCALL.md</files>
  <read_first>CONTEXT D-05 allows only queries or commands that already exist and names the meeting row expectations: status completed, stored transcript, structured recap with candidateArchitecture and firstSlice, one attendee Build Plan PDF send with one blind copy; convex/meetings.ts meetings:get query with args secret plus id is the existing read, wrapped server-side by getMeeting in lib/meetings.ts; convex/lib/recap.ts plus lib/recap.ts define the recap fields; lib/meetings.ts sendAttendeePdf is the Build Plan email path; no repo query counts sent mail or reads Hindsight banks, so inbox and Resend dashboard manual counts stand in for those</read_first>
  <action>Write aimee-40-03-RUNBOOK-POSTCALL.md section 1 as prose only, naming the exact read and its args by env var name and never a value: read the meeting row with the Convex query meetings:get called with secret (SITE_SERVER_SECRET by name only) plus the meeting id, either in the Convex dashboard meetings table for that id or through the server helper getMeeting, and record booleans and counts only: status equals completed, transcript stored true or false, recap candidateArchitecture present true or false, recap firstSlice present true or false, buildPlanPdfSentAt set true or false. Then pause for the owner to record the inbox and dashboard counts: Ove holds exactly one recap email showing discovery fields, the Draft proposal section with candidate architecture and first slice plus the confirm-in-writing note, the confirmation and chosen shape, and no price date effort or team size (MAIL-02, plus the voice recap with its analysis from plan 02); the attendee holds the Build Plan PDF email exactly once and Ove exactly one blind copy counted in the Resend dashboard and the owner inbox (MAIL-03). State in the file that no suitable existing query counts sent mail, so the manual inbox plus dashboard count stands in per D-05, and that no code is added. The executor never queries, opens an inbox or dashboard, or sends anything.</action>
  <acceptance_criteria>Row booleans recorded for status, transcript, candidateArchitecture, firstSlice and PDF send marker; Ove recap counted once with its required sections and no banned phrase; attendee PDF counted once and blind copy counted once; send-count sources named as manual per D-05.</acceptance_criteria>
  <verify>
    <automated>grep -c -i "meetings:get\|CALL-06\|MAIL-02\|MAIL-03" .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-03-RUNBOOK-POSTCALL.md</automated>
    <fails_when>The count is below 4, meaning the check spec or the requirement references are missing.</fails_when>
  </verify>
  <done>Post-call round trip graded against CALL-06, MAIL-02 and MAIL-03 with read-only evidence only.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 2: Memory matrix across call 2 and the control (CALL-07)</name>
  <files>.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-03-RUNBOOK-POSTCALL.md</files>
  <read_first>CONTEXT D-04 orders call 2 booked with email A and joined through its emailed link to recall a note from call 1, plus a control booking with email B and a join from the booking page Join now link that recalls nothing; D-02 records CALL-07 as a gap not a pass when the Hindsight names stayed unset; MEETINGS-SETUP.md Memory needs the emailed link states recall answers its no-note line for unverified meetings and that no repo query reads the Hindsight banks, so the in-call observation stands in per D-05</read_first>
  <action>Append section 2 to aimee-40-03-RUNBOOK-POSTCALL.md as prose only, then pause for the owner to run the matrix and record heard-note or heard-nothing per leg: call 2 booked with email A, joined through its emailed link, recalls a note from call 1; a join from the booking page Join now link recalls none of it; the email B control booking recalls none of it. When plan 01 recorded CALL-07-GAP for unset Hindsight names, record CALL-07 as gap with that evidence reference and run no memory leg that would spend allocation on a known-inert path. State in the file that no existing query observes Hindsight recall, so the in-call observation stands in per D-05. The executor never books, joins or starts any conversation.</action>
  <acceptance_criteria>Each run leg carries a heard-note or heard-nothing verdict, or CALL-07 is recorded as gap with the plan 01 Hindsight evidence reference; the no-query-stands-in statement is present.</acceptance_criteria>
  <verify>
    <automated>grep -c -i "CALL-07" .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-03-RUNBOOK-POSTCALL.md</automated>
    <fails_when>The count is zero, meaning the memory verdict was not recorded against CALL-07.</fails_when>
  </verify>
  <done>Memory legs graded against CALL-07 or recorded as a gap with its cause.</done>
</task>

<task type="auto">
  <name>Task 3: Create the results file and route failures to gaps</name>
  <files>.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-RESULTS.md</files>
  <read_first>CONTEXT D-03 requires one row per requirement id with observed pass, fail or gap, evidence reference and notes, masked identifiers and no transcript text; D-07 requires failures and surprises filed as gaps with the requirement id and the observation, routed to /gsd-plan-phase 40 --gaps, with the session continuing unless a failure blocks the next step</read_first>
  <action>Create aimee-40-RESULTS.md so every requirement id CALL-02, CALL-03, CALL-04, CALL-05, CALL-06, CALL-07, MAIL-01, MAIL-02, MAIL-03 holds exactly one row with the owner verdict transcribed from the three runbook files, an evidence reference pointing at the runbook section, and a notes cell; append a gaps section listing each failures verdict with its requirement id and observation plus the routing line to run /gsd-plan-phase 40 --gaps. Keep emails masked, phones stubbed, counts and booleans only, and no transcript text. Touch no other file.</action>
  <acceptance_criteria>Nine rows present, one per requirement id, each with verdict plus evidence reference plus notes; every fail verdict appears in the gaps section with the --gaps routing line; identifiers masked throughout.</acceptance_criteria>
  <verify>
    <automated>grep -c -E "CALL-0[2-7]|MAIL-0[1-3]" .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-RESULTS.md</automated>
    <fails_when>The count is below 9, meaning a requirement id has no results row.</fails_when>
  </verify>
  <done>Results complete with nine rows and failures routed to gaps.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Owner hands → Convex row and dashboards | Reads use secret-adjacent access; only names and booleans enter the repo |
| Inbox → results file | Forwarded mail content must not leak addresses or transcript text |
| Results file → gap closure | Failures must route to --gaps, never be patched in-phase |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-40-09 | Information disclosure | Meeting row and inbox content copied into the repo | high | mitigate | Booleans and counts only, masked identifiers, no transcript text, per D-03; tasks 1 and 3 enforce it |
| T-40-10 | Information disclosure | Secret value pasted for the meetings:get read | high | mitigate | The runbook names SITE_SERVER_SECRET by name only and the dashboard path needs no pasting; the executor never asks for or handles a secret value |
| T-40-11 | Repudiation | In-call memory verdict with no queryable proof | low | mitigate | D-05 records that no Hindsight read query exists so the in-call observation stands in; the matrix shape (emailed-link recall versus Join-now and control silence) makes the verdict checkable |
| T-40-12 | Denial of service | Allocation spent outside the owner session on call 2, control or memory retries | high | mitigate | Depends_on chains plans 01 and 02 before this plan; D-07 forbids allocation-spending retries without the owner; the CALL-07-GAP branch skips memory legs on a known-inert path |
</threat_model>

<verification>
Executor checks: post-call file names meetings:get with its args and carries CALL-06, MAIL-02 and MAIL-03 references from task 1; CALL-07 verdicts from task 2; RESULTS file holds all nine requirement ids with a gaps section from task 3. No build, test, lint, provider call or code change is run by this plan.
</verification>

<success_criteria>
CALL-06 decided by the meetings:get row read; MAIL-02 and MAIL-03 decided by inbox plus dashboard counts with the manual-count stand-in stated; CALL-07 decided by the matrix or recorded as gap; RESULTS file complete with nine rows and every failure routed to /gsd-plan-phase 40 --gaps.
</success_criteria>

<output>
Create `.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-03-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- aimee-40-03-RUNBOOK-POSTCALL.md (new): read-only check spec with the exact meetings:get query and args, inbox plus dashboard count sections (CALL-06, MAIL-02, MAIL-03), and the memory matrix observations (CALL-07).
- aimee-40-RESULTS.md (new): nine filled rows plus the gaps section routing to /gsd-plan-phase 40 --gaps.
- Interface consumed downstream: phase 42 reads the RESULTS file and the gaps list to record /gsd-verify-work outcomes; gap closure runs /gsd-plan-phase 40 --gaps.

## Hard boundaries

- No code change of any kind; defects are gaps, never patches, per D-07.
- No executor booking, join, conversation, preview, email, text, inbox open or dashboard query, per D-01 and D-05.
- No secret value, full email address, full phone number or transcript text in any file, per D-03.
- No retry that spends allocation without the owner's explicit say, per D-07.
