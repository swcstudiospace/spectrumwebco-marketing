---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: aimee-44-02
type: execute
wave: 1
depends_on: []
files_modified:
  - emails/MeetingConfirmed.tsx
  - emails/MeetingInvite.tsx
  - emails/MeetingNotification.tsx
  - app/api/meetings/route.ts
  - scripts/render-emails.tsx
autonomous: true
requirements:
  - WORD-01
must_haves:
  truths:
    - The confirmation, invitation and owner-notification emails plus the calendar invite description say Ming and never restate that she is an SI host, while every disclaimer stays word for word, per D-01 and D-02.
    - The booking consent gate still refuses without consent so every mail recipient has accepted the disclosure, per D-02.
    - Group B carries the exact D-04 before-to-after replacements and nothing else, per D-04.
  artifacts:
    - emails/MeetingConfirmed.tsx carries the AGENT host value and the trimmed intro paragraph.
    - emails/MeetingInvite.tsx carries the trimmed call sentence and the AGENT host row.
    - emails/MeetingNotification.tsx carries the trimmed joins sentence.
    - app/api/meetings/route.ts carries the trimmed calendar description with the consent gate byte-identical.
    - scripts/render-emails.tsx carries the trimmed Ming fixture greeting.
  key_links:
    - The consent gate in app/api/meetings/route.ts to the mail recipients, so the trimmed emails still reach only consenting visitors.
    - The render-emails fixture to the email components it renders, so the fixture preview matches shipped copy.
---

<objective>
Apply the D-04 Group B replacements across mail and calendar copy so the emails and invite say Ming everywhere except the consented disclosure. Purpose: close the WORD-01 inbox half of the owner request without weakening the consent gate that makes every recipient a consenting one. Output: the five edited files with residual-phrase greps clean.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-CONTEXT.md
@.planning/REQUIREMENTS.md
@emails/MeetingConfirmed.tsx
@emails/MeetingInvite.tsx
@emails/MeetingNotification.tsx
@app/api/meetings/route.ts
@scripts/render-emails.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Confirmation email host row and intro paragraph</name>
  <files>emails/MeetingConfirmed.tsx</files>
  <read_first>CONTEXT D-04 Group B locks the two line-54 and line-60 replacements, and D-02 confirms the consent story lives in the booking route rather than this template</read_first>
  <action>In emails/MeetingConfirmed.tsx make exactly two replacements and nothing else in this task. First, replace the host row value `{ label: "Host", value: \`${AGENT}, our SI host\` }` with `{ label: "Host", value: AGENT }`. Second, replace the sentence Your intro call is hosted by {AGENT}, our SI video host (powered by Tavus), in the embedded video room on this site. with Your intro call is hosted by {AGENT} in the embedded video room on this site. leaving the rest of the paragraph unchanged. Change no layout, subject, button or ICS code, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>The host row carries AGENT and the paragraph carries the trimmed sentence; layout, subject, buttons and ICS are byte-identical.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'Your intro call is hosted by {AGENT} in the embedded video room on this site.' emails/MeetingConfirmed.tsx && ! grep -F -q 'our SI host' emails/MeetingConfirmed.tsx && ! grep -F -q 'our SI video host (powered by Tavus)' emails/MeetingConfirmed.tsx && git diff --stat -- emails/MeetingConfirmed.tsx</automated>
    <fails_when>The count is zero, any negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Confirmation email says Ming in both spots, per D-04 Group B.</done>
</task>

<task type="auto">
  <name>Task 2: Invitation email call sentence and host row</name>
  <files>emails/MeetingInvite.tsx</files>
  <read_first>CONTEXT D-04 Group B locks the line-32 sentence and line-39 row replacements; the invite reaches only visitors who passed the route consent gate per D-02</read_first>
  <action>In emails/MeetingInvite.tsx make exactly two replacements and nothing else in this task. First, replace the sentence a 30-minute call for you with {AGENT}, our SI host, in the interactive video room on this site. with a 30-minute call for you with {AGENT} in the interactive video room on this site.. Second, replace the host row value ${AGENT}, our SI host with AGENT. Change no layout, subject, button or ICS code, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>The call sentence and host row carry the after-text; layout, subject, buttons and ICS are byte-identical.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'a 30-minute call for you with {AGENT} in the interactive video room on this site.' emails/MeetingInvite.tsx && ! grep -F -q 'our SI host' emails/MeetingInvite.tsx && git diff --stat -- emails/MeetingInvite.tsx</automated>
    <fails_when>The count is zero, the negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Invitation email says Ming in both spots, per D-04 Group B.</done>
</task>

<task type="auto">
  <name>Task 3: Owner notification joins sentence</name>
  <files>emails/MeetingNotification.tsx</files>
  <read_first>CONTEXT D-04 Group B locks the line-58 replacement, and D-03 confirms the notify route owner-only line is out of scope and stays</read_first>
  <action>In emails/MeetingNotification.tsx replace the sentence {AGENT}, our SI host, joins the video room on her own and runs the call. with {AGENT} joins the video room on her own and runs the call. and change nothing else in the file. Introduce no new SI host style phrase.</action>
  <acceptance_criteria>The joins sentence carries the after-text; nothing else in the file differs.</acceptance_criteria>
  <verify>
    <automated>grep -F -c '{AGENT} joins the video room on her own and runs the call.' emails/MeetingNotification.tsx && ! grep -F -q 'our SI host' emails/MeetingNotification.tsx && git diff --stat -- emails/MeetingNotification.tsx</automated>
    <fails_when>The count is zero, the negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Owner notification says Ming with no host restatement, per D-04 Group B.</done>
</task>

<task type="auto">
  <name>Task 4: Calendar invite description</name>
  <files>app/api/meetings/route.ts</files>
  <read_first>CONTEXT D-04 Group B locks the line-128 description replacement, and D-02 locks lines 40-43 where the route refuses to book without consent as untouchable</read_first>
  <action>In app/api/meetings/route.ts replace the calendar description Hosted by ${AGENT}, our SI video host, in the embedded video room on this site. with Hosted by ${AGENT} in the embedded video room on this site. and change nothing else in the file. Do not touch the consent gate at lines 40-43, the mailMeeting call, validation or any other logic, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>The invite description carries the after-text; the consent gate and all route logic are byte-identical.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'Hosted by ${AGENT} in the embedded video room on this site.' app/api/meetings/route.ts && ! grep -F -q 'our SI video host' app/api/meetings/route.ts && git diff --stat -- app/api/meetings/route.ts</automated>
    <fails_when>The count is zero, the negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Calendar description says Ming with the consent gate intact, per D-02 and D-04 Group B.</done>
</task>

<task type="auto">
  <name>Task 5: Render-emails fixture greeting</name>
  <files>scripts/render-emails.tsx</files>
  <read_first>CONTEXT D-04 Group B locks the line-83 fixture replacement; the fixture is a preview string, not a disclaimer, so it follows the email it renders</read_first>
  <action>In scripts/render-emails.tsx replace the fixture greeting Hi Jordan, thanks for joining. I'm Ming, the SI host for Spectrum Web Co. What are you hoping to build? with Hi Jordan, thanks for joining. I'm Ming. What are you hoping to build? and change nothing else in the file. Introduce no new SI host style phrase.</action>
  <acceptance_criteria>The fixture greeting carries the after-text; nothing else in the file differs.</acceptance_criteria>
  <verify>
    <automated>grep -F -c "I'm Ming. What are you hoping to build?" scripts/render-emails.tsx && ! grep -F -q "I'm Ming, the SI host" scripts/render-emails.tsx && git diff --stat -- scripts/render-emails.tsx</automated>
    <fails_when>The count is zero, the negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Fixture greeting matches the new Ming-only voice, per D-04 Group B.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Consent gate → mail recipients | Trimming the emails must not weaken the proof that every recipient accepted the disclosure |
| Fixture preview → shipped copy | A stale fixture hides a shipped restatement from review |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-44-03 | Tampering | Consent gate at app/api/meetings/route.ts:40-43 edited or removed while trimming the description | high | mitigate | Task 4 forbids touching the gate and verifies only the description line changed via the plan-scoped diff stat, per D-02 |
| T-44-04 | Information disclosure | New SI host style phrase introduced in an email, or the fixture diverging from shipped copy | medium | mitigate | Each action forbids new host phrasing and the residual-phrase guard scans all five files for the D-04 phrase family |
</threat_model>

<verification>
Residual-phrase guard over the five files: git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- emails/MeetingConfirmed.tsx emails/MeetingInvite.tsx emails/MeetingNotification.tsx app/api/meetings/route.ts scripts/render-emails.tsx returns no match. Consent check: git diff -- app/api/meetings/route.ts shows no hunk near lines 40-43. The orchestrator runs npm test, lint, build and preflight after all wave-1 plans; this plan runs no gates.
</verification>

<success_criteria>
All Group B before-texts are gone from the five files and every after-text is present; the consent gate is byte-identical; the residual-phrase guard is clean over these files.
</success_criteria>

<output>
Create `.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- emails/MeetingConfirmed.tsx (modified): AGENT host value and trimmed intro paragraph.
- emails/MeetingInvite.tsx (modified): trimmed call sentence and AGENT host row.
- emails/MeetingNotification.tsx (modified): trimmed joins sentence.
- app/api/meetings/route.ts (modified): trimmed calendar description, consent gate byte-identical.
- scripts/render-emails.tsx (modified): trimmed Ming fixture greeting.
- Interface consumed downstream: plan 06 re-provisions the PALs after these files merge and deploy; no test file changes in this plan.
