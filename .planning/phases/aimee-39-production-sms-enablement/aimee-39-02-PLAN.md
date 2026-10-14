---
phase: aimee-39-production-sms-enablement
plan: aimee-39-02
type: execute
wave: 2
depends_on:
  - aimee-39-01
files_modified:
  - .planning/phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md
autonomous: false
requirements:
  - SMS-03
must_haves:
  truths:
    - Production is redeployed through an owner action so the new env values reach the runtime, per D-06.
    - The agent re-checks that all four MOBILE_MESSAGE_* names now exist in Vercel production, names only, per D-03.
    - The proof booking strategy is stated with file and symbol evidence for when a scheduled booking summons the PAL and what releases a slot, per D-07, and Start now is never used.
    - On a real phone exactly one link-free confirmation text arrives naming Spectrum Web Co with no other text, then after YES the meeting link text arrives exactly once, inside 08:00 to 20:00 Sydney time, per D-08.
    - The results file masks the number and prints no phone number or email, with only booleans or counts from Convex, per D-09.
  artifacts:
    - .planning/phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md records the strategy, the masked observations and the Convex booleans or counts.
  key_links:
    - Redeploy to re-check to phone proof: the proof runs only after the four names verify present.
    - Owner phone observations to the masked results file that phases 40 to 42 reuse for the tester number per D-09.
---

<objective>
Redeploy production through the owner, re-check the four env names with the agent, then prove SMS-03 on a real phone with a booking strategy that never summons the PAL early. Purpose: turn the owner-entered values from plan 01 into a verified end-to-end double opt-in without spending a Tavus conversation before the owner's live session. Output: the redeploy confirmation, the names-present re-check, and aimee-39-SMS-PROOF.md with masked observations.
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
@.planning/phases/aimee-39-production-sms-enablement/aimee-39-CONTEXT.md
@.planning/phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md
@MEETINGS-SETUP.md
@convex/meetings.ts
@lib/meetings.ts
@convex/sms.ts
@app/api/sms/inbound/route.ts
@lib/sms.ts
</context>

<tasks>

<task type="checkpoint:human-action">
  <name>Task 1: Owner redeploys production and agent re-checks the four names</name>
  <files></files>
  <read_first>CONTEXT D-06 locks the redeploy as an owner action or owner-approved checkpoint and names the Vercel dashboard Redeploy and vercel redeploy paths; D-03 locks names-only verification with vercel env ls production because Vercel hides Secret values; plan 01 SUMMARY holds the starting-point baseline this re-check is compared against</read_first>
  <action>The owner triggers a new production deployment himself, either with Redeploy on the current production deployment in the Vercel dashboard or with vercel redeploy, because new env values reach production only through a new production deployment per D-06. The owner observes the new deployment reach READY from the merged commit and records in chat only the words redeployed plus the deployment id, never any value. The executor then runs vercel env ls production read-only and confirms all four names MOBILE_MESSAGE_API_USERNAME, MOBILE_MESSAGE_API_PASSWORD, MOBILE_MESSAGE_SENDER and MOBILE_MESSAGE_WEBHOOK_SECRET are listed under Production, recording names and present only. The executor never deploys on its own. Per D-10, if any name is still missing the phase stops here and the owner is told exactly which place to fix.</action>
  <acceptance_criteria>The owner reports redeployed with a READY deployment id; the agent confirms all four MOBILE_MESSAGE_* names listed under Production; no secret value, number or email appears in any record.</acceptance_criteria>
  <verify>
    <automated>vercel env ls production</automated>
    <fails_when>any of the four names is absent from the Production list, meaning the redeploy or env set is incomplete and the phone proof must not start</fails_when>
  </verify>
  <done>Production runs with all four names present, verified names-only.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 2: Owner runs the real-phone double opt-in proof with the stated booking strategy</name>
  <files>.planning/phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md</files>
  <read_first>CONTEXT D-07 locks the two allowed strategies and forbids Start now, D-08 locks the exact expected texts and the Sydney quiet-hours window, D-09 locks the Australian mobile tester, the masked evidence and the reuse in phases 40 to 42; convex/meetings.ts arrange and summonMeeting, MEETINGS-SETUP.md Booking availability and recovery and How it works, lib/meetings.ts sendOptinText and sendInviteText, and convex/sms.ts requestOptin and confirmOptin supply the strategy evidence below</read_first>
  <action>The owner does the phone proof on an Australian mobile he holds, between 08:00 and 20:00 Sydney time, because texts wait for that window and a night booking confirmation waits until 08:00 per D-08. First the strategy, chosen from the evidence and recorded before booking. The evidence: convex/meetings.ts arrange summons inline for mode now and otherwise schedules the summon with runAt at startsAt minus LEAD_MS, where LEAD_MS is 60000, so a Start now booking creates the Tavus room immediately and a scheduled booking summons it one minute before the slot; MEETINGS-SETUP.md How it works says Start now attempts Tavus room creation immediately and scheduled creation is queued one minute before the slot, and Booking availability and recovery says none of the slot checks reserves a slot; the sweep in convex/meetings.ts only re-queues missed summons and fails closed with missed_window after the window passes, and the repo has no booking-cancel route, so nothing releases a slot early. The strategy that applies: the opt-in booking IS the live-session booking, which is preferred per D-07 when the owner is ready for phase 40, because its summon is the real call and no allocation is spent early; only when the owner is not yet ready, a far-future scheduled slot is used and the YES flow is completed at once, with the summon time at startsAt minus one minute written down so the owner knows that slot will still summon unless it becomes the live session. A Start now booking is never used here per D-07. Then the proof: on https://www.spectrumweb.co/book the owner ticks the SMS box, enters the held mobile, and books with the chosen strategy; the owner observes exactly one confirmation text that names Spectrum Web Co, asks for YES, carries no link and ends with the platform STOP instruction, and nothing else arrives; the owner replies YES from that phone; the owner observes the meeting link text arrive exactly once. The two YES edge cases need no action: a YES without the provider ref is ignored by design, and on a failed sent mark a later YES is ignored until the request expires. The owner records in chat and in aimee-39-SMS-PROOF.md only the strategy letter, the booking time, the masked number shape such as ends-XXX with no full number or email, what arrived and when, and inside or outside quiet hours; the executor may append read-only Convex booleans or counts such as consent recorded true or false and texts sent count, with no phone number or email printed per D-09. The executor never sends a text, never starts a Tavus conversation and never books. Per D-10, with no phone available the owner says so and the phase stops here.</action>
  <acceptance_criteria>The results file states which D-07 strategy applied and why with the arrange, LEAD_MS and no-cancel evidence; it records exactly one link-free confirmation naming Spectrum Web Co with nothing else before YES, then exactly one meeting link text after YES, inside quiet hours; the number is masked and no full number, email or secret appears; plan 02 SUMMARY points at the file for phases 40 to 42.</acceptance_criteria>
  <verify>
    <automated>test -f .planning/phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md && grep -c -i strategy .planning/phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md</automated>
    <fails_when>the results file is missing, or the strategy word count is zero, meaning the D-07 strategy was never recorded</fails_when>
  </verify>
  <done>The real-phone double opt-in is proven on an Australian mobile inside quiet hours with the strategy recorded and the masked evidence filed, closing SMS-03.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Owner deployment → production runtime | Only the owner ships the env values to production |
| Real phone → provider → inbound webhook | A real reply is the only proof the signing secret works |
| Results file → phases 40 to 42 | The tester number must stay masked while remaining reusable |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-39-04 | Information disclosure | Redeploy record and results file | high | mitigate | Task 1 records the deployment id and names only; task 2 masks the number, prints no email and allows only Convex booleans or counts per D-09; no task asks anyone to paste a secret, number or email |
| T-39-05 | Elevation of privilege | Action outside the owner-authorised scope | high | mitigate | Redeploy, booking, texting and YES are checkpoint tasks the executor must never perform; the executor never sends a text, never starts a Tavus conversation, never books and never deploys per D-07; Start now is explicitly forbidden so no early summon spends allocation |
| T-39-06 | Tampering | Wrong-target write | medium | mitigate | Task 1 pins the Production scope and the merged commit for the redeploy; task 2 pins the live site book path and the exact keyless webhook URL from plan 01, so proof texts and replies cannot land on a preview or wrong deployment |
</threat_model>

<verification>
Executor runs vercel env ls production after task 1 expecting all four names under Production, and the file-exists check after task 2 expecting aimee-39-SMS-PROOF.md with the strategy, masked observations and no secret, number or email. The orchestrator confirms SMS-01 through SMS-03 read satisfied before phases 40 to 42 reuse the tester number.
</verification>

<success_criteria>
Production is redeployed by the owner with all four names verified present; the results file states the D-07 strategy with file and symbol evidence, records one confirmation then one link text on a real phone inside quiet hours with the number masked, and no secret, full number or email appears anywhere; SMS-03 is closed.
</success_criteria>

<output>
Create `.planning/phases/aimee-39-production-sms-enablement/aimee-39-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- .planning/phases/aimee-39-production-sms-enablement/aimee-39-SMS-PROOF.md (new): the D-07 strategy with evidence, the masked arrival times, and the Convex booleans or counts without numbers or emails.
- .planning/phases/aimee-39-production-sms-enablement/aimee-39-02-SUMMARY.md (new): the redeploy id, the re-check result and the proof verdict.
- Interface consumed downstream: phases 40 to 42 reuse the confirmed tester number state per D-09; phase 42 runs STOP and quiet hours on the same phone.

## Hard boundaries

- No task asks anyone to paste or print a secret value, phone number or email address.
- The agent runs read-only checks only: never deploys, never books, never sends a text, never replies YES, never starts a Tavus conversation.
- The proof never uses Start now and never causes a Tavus conversation before the owner's live session per D-07.
- No code, test, config or env value change in this plan.
- Missing prerequisites stop the phase at the checkpoint per D-10; they are reported, never worked around.
