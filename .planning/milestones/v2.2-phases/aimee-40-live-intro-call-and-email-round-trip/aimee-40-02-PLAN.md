---
phase: aimee-40-live-intro-call-and-email-round-trip
plan: aimee-40-02
type: execute
wave: 2
depends_on:
  - aimee-40-01
files_modified:
  - .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-02-RUNBOOK-CALL.md
autonomous: false
requirements:
  - CALL-02
  - CALL-03
  - CALL-04
  - CALL-05
must_haves:
  truths:
    - The owner observes the mid-call tools, draft card beats, plan switch, whiteboard pin, requested email and text, agenda, AI scene and aloud confirmation exactly as the CALL-02 and CALL-03 legs require, per D-03 and D-04.
    - The owner observes the chapter slide with picture-in-picture and the consented audio-only voice room with its voice recap, per D-04 for CALL-04 and CALL-05.
    - Standing rules hold on every surface in the room: 0.70 glass tint, no price date effort or team size, no invented clients, SI never AI, first-name greeting with SI-host and transcription disclosure, price refused, per D-06.
    - No executor task starts a booking, join, conversation, preview, email or text; every live step is a checkpoint:human-verify owned by the owner, per D-01.
  artifacts:
    - aimee-40-02-RUNBOOK-CALL.md exists with the mid-call, slides, voice and standing-rules observation sections keyed to CALL-02 through CALL-05.
  key_links:
    - Call 1 emailed-link join from plan 01 to every leg here: memory tags and later recall rest on it, per D-04.
    - Voice consent to the voice room: only an aloud agreement opens it, never a booking checkbox or phone preference, per CALL-05.
---

<objective>
Run the in-call legs of the owner runbook: mid-call tools and draft card, slides, the consented voice room and the standing-rules check. Purpose: grade CALL-02 through CALL-05 live on final code in the owner's session. Output: the in-call runbook file with observations keyed to each requirement id.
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
@.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-RUNBOOK-ENTRY.md
@MEETINGS-SETUP.md
</context>

<tasks>

<task type="checkpoint:human-verify">
  <name>Task 1: Mid-call tools and draft card (CALL-02 part 2, CALL-03) plus standing rules (D-06)</name>
  <files>.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-02-RUNBOOK-CALL.md</files>
  <read_first>CONTEXT D-03 and D-04 place these legs on call 1 inside QA script steps 4 to 6; REQUIREMENTS.md CALL-03 lists the swc tools, looked-up plan, draft beats, plan switch marker, whiteboard pin and ask, one requested email plus one text, agenda, Vercel OIDC AI scene and the You confirmed row; CALL-02 adds the candidate architecture plus first slice as a draft Ove confirms in writing and the price refusal; D-06 locks the standing rules checked on every surface</read_first>
  <action>Write aimee-40-02-RUNBOOK-CALL.md section 1 as prose checklists only, then pause for the owner to perform each step on the live call and record seen or not-seen with a one-line note: look up a plan and confirm it loads on the page; confirm beats land on the draft card; switch plans and confirm the right plan marker stays; pin a whiteboard node and ask Ming about it; request an email and a text mid-call and confirm each arrives exactly once; open the agenda and confirm it shows in the room; confirm the AI scene runs; confirm the draft aloud and confirm the You confirmed row appears; ask for a price and confirm Ming refuses; confirm she proposes the candidate architecture and first slice as a draft Ove confirms in writing. In the same section record the D-06 standing-rules verdict: 0.70 glass tint readable, no price date effort or team size spoken or shown, no invented client named, brand says SI never AI. Identifiers masked and no transcript text copied. The executor never joins, prompts, asks or sends anything.</action>
  <acceptance_criteria>Every CALL-03 leg plus the CALL-02 draft and refusal legs plus each D-06 rule carries a seen or not-seen verdict with a note; requested email and text each counted exactly once; identifiers masked.</acceptance_criteria>
  <verify>
    <automated>grep -c -i "seen\|not-seen" .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-02-RUNBOOK-CALL.md</automated>
    <fails_when>The count is below 10, meaning legs were left ungraded.</fails_when>
  </verify>
  <done>Mid-call, draft and standing-rules legs graded against CALL-02, CALL-03 and D-06.</done>
</task>

<task type="checkpoint:human-verify">
  <name>Task 2: Slides and consented voice room (CALL-04, CALL-05)</name>
  <files>.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-02-RUNBOOK-CALL.md</files>
  <read_first>CONTEXT D-04 orders the voice room after Ming's prompt on call 1; REQUIREMENTS.md CALL-04 requires the matching chapter on stage with Ming in picture-in-picture and no fight from stage chips or Ask-Ming; CALL-05 requires the voice link on the draft card after an aloud agreement, the audio-only room hosted by the voice PAL with no phone dialled, and the voice recap with its analysis reaching Ove; MEETINGS-SETUP.md Voice follow-up states prior booking or SMS consent never substitutes for aloud consent</read_first>
  <action>Append section 2 to aimee-40-02-RUNBOOK-CALL.md as prose checklists only, then pause for the owner to perform each step and record seen or not-seen: ask Ming to present a chapter and confirm the matching chapter opens on stage with her face in picture-in-picture while a stage chip and an Ask-Ming request do not fight her cue; agree aloud to keep talking and confirm the voice link appears on the draft card, the audio-only room opens with no phone dialled, and the voice recap with its analysis reaches Ove. Record the voice PAL identity by name only and the recap arrival as a boolean. The executor never starts a conversation or preview and never opens the voice room.</action>
  <acceptance_criteria>Chapter match, picture-in-picture, no-fight, voice link, audio-only open with no dial, and voice recap arrival each carry a seen or not-seen verdict; aloud agreement recorded as the consent source.</acceptance_criteria>
  <verify>
    <automated>grep -c -i "CALL-04\|CALL-05" .planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-02-RUNBOOK-CALL.md</automated>
    <fails_when>The count is below 2, meaning the slides or voice observations were not recorded against their requirement ids.</fails_when>
  </verify>
  <done>Slides and voice legs graded against CALL-04 and CALL-05 with the consent source on record.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Owner session → Tavus allocation | Mid-call tools, slides and the voice room each spend allocation |
| Voice consent → audio room | Only an aloud agreement may open the voice room |
| Runbook file → repo | Observations must carry masked identifiers only |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-40-05 | Information disclosure | In-call runbook observations | high | mitigate | Masked identifiers only, booleans and counts, no transcript text, per D-03; both tasks enforce it in acceptance criteria |
| T-40-06 | Elevation of privilege | Voice room opened without aloud consent | medium | mitigate | CALL-05 leg requires the aloud agreement recorded as consent source; booking or SMS consent explicitly does not substitute, per MEETINGS-SETUP.md |
| T-40-07 | Spoofing | Ming breaking standing rules (price, invented client, AI wording) accepted as pass | medium | mitigate | D-06 verdict section in task 1 grades every rule explicitly; a breach is a gap per D-07, never a pass |
| T-40-08 | Denial of service | Allocation spent outside the owner session on tool, slide or voice retries | high | mitigate | Plan 01 PROCEED verdict is the entry gate via depends_on; D-07 forbids allocation-spending retries without the owner; executor performs no live action per D-01 |
</threat_model>

<verification>
Executor checks: runbook-call file exists, at least 10 seen or not-seen verdicts from task 1, CALL-04 and CALL-05 references from task 2. Owner observations recorded per leg. No build, test, lint or provider call is run by this plan.
</verification>

<success_criteria>
CALL-02 remaining legs, CALL-03, CALL-04, CALL-05 and every D-06 rule carry explicit owner verdicts; requested email and text counted once each; voice consent source on record; zero secret values, full emails, full phones or transcript text in the repo.
</success_criteria>

<output>
Create `.planning/phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- aimee-40-02-RUNBOOK-CALL.md (new): mid-call tools and draft card observations (CALL-02 part 2, CALL-03), standing-rules verdict (D-06), slides and voice observations (CALL-04, CALL-05).
- Interface consumed downstream: plan 03 reads the call 1 observations before grading the post-call round trip; failures recorded here become gaps routed to /gsd-plan-phase 40 --gaps per D-07.

## Hard boundaries

- No code change of any kind; defects are gaps, never patches, per D-07.
- No executor booking, join, conversation, preview, email or text, per D-01.
- No secret value, full email address, full phone number or transcript text in any file, per D-03.
- No retry that spends allocation without the owner's explicit say, per D-07.
