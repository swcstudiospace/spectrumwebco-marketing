---
phase: aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout
plan: aimee-42-01
type: execute
wave: 1
depends_on: []
files_modified:
  - .planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-RESULT.md
autonomous: false
requirements:
  - SMS-04
  - SMS-05
  - MAIL-04
must_haves:
  truths:
    - Replying STOP from the confirmed tester phone records the opt-out and no further text arrives on it, including a plan text after the call, per D-02.
    - A plan text due after 8pm Sydney is not sent, observed live or recorded as covered by the unit-tested path with the owner-chosen variant stated, per D-02.
    - The newsletter send runs only after the owner reports the Supabase project ACTIVE with site_newsletter_recipients present, sent by the owner signed in at the owner address, or MAIL-04 stays pending with the Supabase reason and closes nothing else, per D-01 and D-03.
    - The agent reads the Supabase project status read-only to report whether the precondition holds and changes nothing in Supabase, per D-03.
  artifacts:
    - .planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-RESULT.md records the STOP evidence, the quiet-hours variant, and the newsletter precondition verdict with names and ids only.
  key_links:
    - STOP observation to the smsConsents stopped row written by convex/sms.ts recordStop, never by code evidence alone.
    - Quiet-hours observation to the 20-to-8 Sydney window in convex/lib/sms.ts and lib/sms.ts smsQuietHours.
    - Newsletter send to POST app/api/newsletter/send/route.ts reading site_newsletter_recipients, gated on the owner-reported ACTIVE state.
---

<objective>
Run QA script steps 8 and 9 on the confirmed tester phone and gate the newsletter send on the Supabase ACTIVE precondition. Purpose: close SMS-04 and SMS-05 live and resolve MAIL-04 one way or the other without holding up the rest of the closeout. Output: aimee-42-01-RESULT.md with the owner-recorded evidence for each requirement.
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
@.planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-CONTEXT.md
@MEETINGS-SETUP.md
@convex/sms.ts
@convex/lib/sms.ts
@lib/sms.ts
@app/api/newsletter/send/route.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Tracer — read-only precondition and behaviour baseline</name>
  <files>.planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-RESULT.md</files>
  <read_first>CONTEXT D-01 and D-03 for the ACTIVE-plus-RPC precondition and the read-only status rule; STATE.md Deferred Verification and Deferred Items for the rows this phase must not alter; convex/sms.ts recordStop at lines 205-228 for the exact opt-out write; convex/lib/sms.ts SMS_QUIET_START_HOUR 20, SMS_QUIET_END_HOUR 8, sydneyHour, nextSmsWindow and smsAllowed for the exact quiet-hours behaviour; lib/sms.ts smsQuietHours, SMS_OPTOUT_TOKEN and isStopMessage for the exact text-side behaviour; app/api/newsletter/send/route.ts lines 1-30 and 81-101 for the owner-only gate, the site_newsletter_recipients RPC contract and the 503-until-RPC-exists rule; MEETINGS-SETUP.md QA steps 8 and 9 for the script order</read_first>
  <action>Create aimee-42-01-RESULT.md as a skeleton with one empty section per requirement (SMS-04 STOP, SMS-05 quiet hours, MAIL-04 newsletter), each stating the behaviour being checked quoted from the files above, the precondition source, and a blank owner-evidence block. Read the Supabase project status read-only through the dashboard or CLI status output and record only the word ACTIVE or INACTIVE plus whether site_newsletter_recipients is listed, with no secret value, no email address and no phone number anywhere in the file. Confirm the tester phone identity only by referencing the phase 39 result file that confirmed it, never by writing the number. Change nothing in Supabase, send no text and no email, start no Tavus conversation, and edit no source file.</action>
  <acceptance_criteria>RESULT.md exists with three empty owner-evidence blocks quoting recordStop stopped-true write, the 20-to-8 Sydney window, and the site_newsletter_recipients RPC contract; the Supabase status word ACTIVE or INACTIVE is recorded with names and ids only; no source file is modified.</acceptance_criteria>
  <verify>
    <automated>grep -c owner-evidence .planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-RESULT.md</automated>
    <fails_when>The count is not 3, or the file contains a token-shaped secret, an email address or a phone number.</fails_when>
  </verify>
  <done>Skeleton record exists with quoted behaviours and the read-only precondition, and nothing live was touched.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 2: Owner STOP and quiet-hours checkpoints (QA steps 8 and 9)</name>
  <files>.planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-RESULT.md</files>
  <read_first>CONTEXT D-02 for the STOP-must-hold rule including the post-call plan text and the two quiet-hours variants; MEETINGS-SETUP.md QA steps 8 and 9 for the run order; the Task 1 RESULT.md skeleton for where each observation is recorded</read_first>
  <action>The owner, on the confirmed tester phone from phase 39, first replies STOP and then confirms no further text arrives on that phone, including attempting the post-call plan text and confirming it never arrives, which closes SMS-04 per D-02. Then the owner either ends a call after 8pm Sydney and confirms the due plan text is not sent, or states that quiet hours are covered by the unit-tested path and not observed live, and the record says which variant was used, which closes SMS-05 per D-02. The executor records the owner's words verbatim in the two RESULT.md evidence blocks with the date, and records nothing on code evidence alone. The executor sends no text, records no verdict of its own, and never clears or edits the stored STOP.</action>
  <acceptance_criteria>SMS-04 evidence states STOP replied from the tester phone and zero texts after, including the plan text; SMS-05 evidence states either observed-live silence after 8pm Sydney or unit-tested-path with not-observed-live, naming the chosen variant; both blocks carry the owner date.</acceptance_criteria>
  <verify>
    <automated>grep -c -i -e stopped -e quiet .planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-RESULT.md</automated>
    <fails_when>The count is 0, or either evidence block lacks the owner date, or SMS-05 names neither the observed-live nor the unit-tested-path variant.</fails_when>
  </verify>
  <done>SMS-04 and SMS-05 each carry owner-recorded evidence in RESULT.md.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 3: Owner newsletter checkpoint gated on Supabase ACTIVE (QA MAIL-04)</name>
  <files>.planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-RESULT.md</files>
  <read_first>CONTEXT D-01 for the waits-only-on-ACTIVE rule and the pending-with-reason fallback that holds up nothing else; CONTEXT D-03 for the signed-in-at-owner-address send, the one-issue one-receipt shape and the working unsubscribe link; app/api/newsletter/send/route.ts for the owner-only address check and the 503 recipient-list-unavailable path; the Task 1 Supabase status word for whether the gate is open</read_first>
  <action>If the owner reports the Supabase project ACTIVE and site_newsletter_recipients present in the dashboard, the owner, signed in at the owner address, sends one newsletter issue through the existing send path, and confirms a confirmed test subscriber received it exactly once with a working unsubscribe link, which closes MAIL-04 per D-01 and D-03. If Supabase is still inactive, the owner states that, MAIL-04 is recorded as pending with the Supabase reason, and SMS-04, SMS-05 and the grading in plan 02 proceed regardless per D-01. The executor records the owner's report verbatim, names env var names and ids only, and performs no send, no dashboard SQL change and no sign-in itself.</action>
  <acceptance_criteria>MAIL-04 evidence states either one issue sent by the signed-in owner with one receipt and a working unsubscribe link, or pending with the Supabase-inactive reason; no other requirement is blocked by the pending branch.</acceptance_criteria>
  <verify>
    <automated>grep -c -i -e newsletter -e MAIL-04 .planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-RESULT.md</automated>
    <fails_when>The count is 0, or the MAIL-04 block states neither the sent-once verdict nor the pending-with-Supabase-reason verdict.</fails_when>
  </verify>
  <done>MAIL-04 is closed with owner evidence or stays pending with the Supabase reason while the rest closes.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Owner phone → provider → smsConsents | STOP words cross from an untrusted handset through the signed webhook into the consent store |
| Sydney clock → quiet-hours gate | A wrong time-zone reading decides whether a night text goes out |
| Supabase dashboard → send route | The ACTIVE word and the RPC presence gate the broadcast |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-42-01 | Information disclosure | RESULT.md and checkpoints | high | mitigate | Names and ids only in every record; Task 1 verify greps for secret, email and phone patterns and fails on any hit; no plan text echoes a number |
| T-42-02 | Elevation of privilege | Newsletter send outside owner scope | high | mitigate | Only the owner signed in at the owner address sends, per the route address check; the executor never signs in, never sends, and Task 3 records the owner report verbatim |
| T-42-03 | Tampering | Wrong-target write to Supabase or Convex | high | mitigate | Task 1 is read-only by construction with no source edits; STOP rows are written only by the provider webhook path, never by hand; the executor clears no STOP and edits no RPC |
| T-42-04 | Repudiation | STOP or quiet-hours claimed on code evidence | medium | mitigate | Tasks 2 and 3 record the owner date and words; nothing is marked held on unit tests alone except the SMS-05 variant the owner explicitly names |
</threat_model>

<verification>
RESULT.md carries the Task 1 quoted behaviours, the Task 2 STOP and quiet-hours owner blocks with dates, and the Task 3 MAIL-04 sent-once or pending-with-reason block; grep finds the three owner-evidence markers; no secret, email or phone pattern appears in the file; no source file differs from the phase entry commit.
</verification>

<success_criteria>
SMS-04 holds on the tester phone including the post-call plan text; SMS-05 names its observed-live or unit-tested-path variant; MAIL-04 is sent-once with a working unsubscribe link or pending with the Supabase reason while nothing else waits on it.
</success_criteria>

<output>
Create `.planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- .planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-RESULT.md (new): STOP evidence, quiet-hours variant, newsletter precondition verdict, owner dates, names and ids only.
- .planning/phases/aimee-42-opt-out-quiet-hours-newsletter-and-verification-closeout/aimee-42-01-SUMMARY.md (new): executor summary of the three checkpoints.
- Interface consumed downstream: plan 02 grades every deferred phase against this RESULT.md plus the results files of phases 38 to 41.

## Unit 3D note (2026-11-21, SPE-34651 / SPE-35597)

Plan stands unchanged; Tasks 2-3 remain owner/live `blocked`. Local legs
verified mocked-only (STOP sticky + `smsAllowed` fail-closed incl. post-call
plan-text check; 20-to-8 Sydney window; EC-05 lookup-none empty state; EC-24
send-failure `ok:false`) — see `aimee-42-SUMMARY.md`. Line refs above have
shifted since authoring: `convex/sms.ts recordStop` now lines 239-263;
`app/api/newsletter/send/route.ts` recipient-RPC handling now lines 87-95.
