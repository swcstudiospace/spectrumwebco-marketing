---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: aimee-44-05
type: execute
wave: 1
depends_on: []
files_modified:
  - docs/ming/00-ming-brief.md
  - docs/ming/06-faq-and-objections.md
  - docs/ming/13-mock-meeting-video-intake.md
  - docs/ming/14-mock-meeting-convex-and-supabase.md
  - docs/ming/15-mock-meeting-rag-assistant.md
  - docs/ming/16-mock-meeting-consented-voice.md
  - docs/ming/17-mock-meeting-member-dashboard.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/README.md
autonomous: true
requirements:
  - WORD-02
must_haves:
  truths:
    - The knowledge base greetings, FAQ and invite description say Ming and never restate that she is an SI host, while every if-asked answer stays word for word, per D-01 and D-02.
    - The brief H1 title stays as her title and no product or stack explanation is touched, per D-03.
    - Group E carries the exact D-04 before-to-after replacements and nothing else, per D-04.
  artifacts:
    - docs/ming/00-ming-brief.md carries the Solutions Architect line with the host sentence deleted and the honest-answer lines byte-identical.
    - docs/ming/06-faq-and-objections.md carries the two trimmed answers.
    - The five mock-meeting files carry the identical trimmed Ming greeting.
    - docs/ming/26-meeting-invites.md and docs/ming/README.md carry the Ming-only lines.
  key_links:
    - The trimmed KB text to the recrawl in plan 06, so the edited documents reach live calls.
    - The kept if-asked answers to the deleted restatements, so Ming still answers honestly when asked.
---

<objective>
Apply the D-04 Group E replacements across the knowledge base so its greetings, FAQ and invite lines say Ming except in the kept answers. Purpose: close the WORD-02 knowledge half of the owner request while the if-asked answers and the title stay exactly as they are. Output: the nine edited files with residual-phrase greps clean.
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
@docs/ming/00-ming-brief.md
@docs/ming/06-faq-and-objections.md
@docs/ming/26-meeting-invites.md
@docs/ming/README.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Brief identity line and host sentence</name>
  <files>docs/ming/00-ming-brief.md</files>
  <read_first>CONTEXT D-04 Group E locks the line-5 replacement and the host-sentence deletion, D-02 locks lines 9 and 64 as kept honest answers, and D-03 locks the H1 title as staying</read_first>
  <action>In docs/ming/00-ming-brief.md make exactly two changes and nothing else in this task. First, replace the fragment is the SI Solutions Architect (Super Intelligence) who hosts intro calls for Spectrum Web Co with is the Solutions Architect who hosts intro calls for Spectrum Web Co. Second, delete the sentence Ming is an SI video host built on Tavus. keeping the next sentence She meets the visitor in an embedded Tavus room exactly as it is. Do not touch the H1, lines 9 and 64, or any other line, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>The identity line carries the after-text and the host sentence is gone; H1, lines 9 and 64 and the Tavus-room sentence are byte-identical.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'is the Solutions Architect who hosts intro calls for Spectrum Web Co' docs/ming/00-ming-brief.md && ! grep -F -q 'is the SI Solutions Architect (Super Intelligence) who hosts intro calls' docs/ming/00-ming-brief.md && ! grep -F -q 'Ming is an SI video host built on Tavus.' docs/ming/00-ming-brief.md && git diff --stat -- docs/ming/00-ming-brief.md</automated>
    <fails_when>Any count is zero, any negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Brief says Solutions Architect with the host sentence removed, per D-02, D-03 and D-04 Group E.</done>
</task>

<task type="auto">
  <name>Task 2: FAQ joins and transcription answers</name>
  <files>docs/ming/06-faq-and-objections.md</files>
  <read_first>CONTEXT D-04 Group E locks the line-45 and line-77 replacements; no disclaimer lives in this file per D-02</read_first>
  <action>In docs/ming/06-faq-and-objections.md make exactly two replacements and nothing else in this task. First, replace the fragment Ming, an SI video host powered by Tavus, joins on time, with Ming joins on time,. Second, replace the fragment On the call itself: Ming is an SI host, the call is transcribed so Ove can follow up, with On the call itself: the call is transcribed so Ove can follow up,. Adjust only the grammar the removal requires, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>Both answers carry the after-text; nothing else in the file differs.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'Ming joins on time,' docs/ming/06-faq-and-objections.md && grep -F -c 'On the call itself, the conversation is transcribed so Ove can follow up,' docs/ming/06-faq-and-objections.md && ! grep -F -q 'an SI video host powered by Tavus' docs/ming/06-faq-and-objections.md && ! grep -F -q 'Ming is an SI host' docs/ming/06-faq-and-objections.md && git diff --stat -- docs/ming/06-faq-and-objections.md</automated>
    <fails_when>Any count is zero, any negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>FAQ answers say Ming with the transcription promise kept, per D-04 Group E.</done>
</task>

<task type="auto">
  <name>Task 3: Five mock-meeting greetings</name>
  <files>docs/ming/13-mock-meeting-video-intake.md, docs/ming/14-mock-meeting-convex-and-supabase.md, docs/ming/15-mock-meeting-rag-assistant.md, docs/ming/16-mock-meeting-consented-voice.md, docs/ming/17-mock-meeting-member-dashboard.md</files>
  <read_first>CONTEXT D-04 Group E locks the identical line-13 greeting replacement across all five mock-meeting files with everything after unchanged</read_first>
  <action>In each of the five mock-meeting files replace the greeting line Ming: Hi, I'm Ming, an SI host built on Tavus. I'm here on behalf of Ove Govender at Spectrum Web Co. with Ming: Hi, I'm Ming. I'm here on behalf of Ove Govender at Spectrum Web Co. leaving everything after the greeting unchanged, and change nothing else in any of the five files. Introduce no new SI host style phrase in any of them.</action>
  <acceptance_criteria>All five greetings carry the after-text; every line after each greeting is byte-identical.</acceptance_criteria>
  <verify>
    <automated>grep -F -c "Ming: Hi, I'm Ming. I'm here on behalf of Ove Govender at Spectrum Web Co." docs/ming/13-mock-meeting-video-intake.md docs/ming/14-mock-meeting-convex-and-supabase.md docs/ming/15-mock-meeting-rag-assistant.md docs/ming/16-mock-meeting-consented-voice.md docs/ming/17-mock-meeting-member-dashboard.md && ! grep -F -q "an SI host built on Tavus" docs/ming/13-mock-meeting-video-intake.md docs/ming/14-mock-meeting-convex-and-supabase.md docs/ming/15-mock-meeting-rag-assistant.md docs/ming/16-mock-meeting-consented-voice.md docs/ming/17-mock-meeting-member-dashboard.md && git diff --stat -- docs/ming/13-mock-meeting-video-intake.md docs/ming/14-mock-meeting-convex-and-supabase.md docs/ming/15-mock-meeting-rag-assistant.md docs/ming/16-mock-meeting-consented-voice.md docs/ming/17-mock-meeting-member-dashboard.md</automated>
    <fails_when>Any file misses the count, the negated grep matches anywhere, or the diff stat escapes the five files.</fails_when>
  </verify>
  <done>All five mock greetings say just Ming, per D-04 Group E.</done>
</task>

<task type="auto">
  <name>Task 4: Meeting-invites description line</name>
  <files>docs/ming/26-meeting-invites.md</files>
  <read_first>CONTEXT D-04 Group E locks the line-17 replacement naming Ming instead of the SI video host</read_first>
  <action>In docs/ming/26-meeting-invites.md replace the fragment whose description names the topic, the SI video host, the embedded video room on this site with whose description names the topic, Ming, the embedded video room on this site and change nothing else in the file. Introduce no new SI host style phrase.</action>
  <acceptance_criteria>The line names Ming; nothing else in the file differs.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'whose description names the topic, Ming, the embedded video room on this site' docs/ming/26-meeting-invites.md && ! grep -F -q 'the SI video host, the embedded video room' docs/ming/26-meeting-invites.md && git diff --stat -- docs/ming/26-meeting-invites.md</automated>
    <fails_when>The count is zero, the negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Invite description names Ming, per D-04 Group E.</done>
</task>

<task type="auto">
  <name>Task 5: Knowledge README citation line</name>
  <files>docs/ming/README.md</files>
  <read_first>CONTEXT D-04 Group E locks the line-5 replacement dropping the host noun while keeping the Solutions Architect title</read_first>
  <action>In docs/ming/README.md replace the fragment Ming, Spectrum Web Co's SI Solutions Architect (Super Intelligence) host on Tavus, cites during intro calls with Ming, Spectrum Web Co's Solutions Architect on Tavus, cites during intro calls and change nothing else in the file. Introduce no new SI host style phrase.</action>
  <acceptance_criteria>The line carries the after-text; nothing else in the file differs.</acceptance_criteria>
  <verify>
    <automated>grep -F -c "Ming, Spectrum Web Co's Solutions Architect on Tavus, cites during intro calls" docs/ming/README.md && ! grep -F -q 'SI Solutions Architect (Super Intelligence) host on Tavus' docs/ming/README.md && git diff --stat -- docs/ming/README.md</automated>
    <fails_when>The count is zero, the negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Knowledge README cites the Solutions Architect with no host noun, per D-04 Group E.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| KB answers → Ming's spoken honesty | The kept if-asked answers are what Ming says when asked whether she is a person |
| Edited documents → recrawled corpus | Plan 06 recrawls exactly these files to the live PALs |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-44-10 | Tampering | If-asked answer or title edited alongside the restatements, e.g. 00-ming-brief.md:9,64 or the H1 | high | mitigate | Tasks 1 and 5 name the kept lines and verification diffs the files for stray hunks, per D-02 and D-03 |
| T-44-11 | Information disclosure | New SI host style phrase introduced by KB rewording | medium | mitigate | Each action forbids new host phrasing and the residual-phrase guard scans all nine files for the D-04 phrase family |
</threat_model>

<verification>
Residual-phrase guard over the nine files: git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- docs/ming/00-ming-brief.md docs/ming/06-faq-and-objections.md docs/ming/13-mock-meeting-video-intake.md docs/ming/14-mock-meeting-convex-and-supabase.md docs/ming/15-mock-meeting-rag-assistant.md docs/ming/16-mock-meeting-consented-voice.md docs/ming/17-mock-meeting-member-dashboard.md docs/ming/26-meeting-invites.md docs/ming/README.md returns hits only on the D-02 kept answers. Kept-line check: the diff shows no hunk on 00-ming-brief.md:9,64 or the H1. The orchestrator runs npm test, lint, build and preflight after all wave-1 plans; this plan runs no gates.
</verification>

<success_criteria>
All Group E before-texts are gone outside the kept answers and every after-text is present; the H1 and every if-asked answer read exactly as before; the residual-phrase guard shows only the kept-answer hits.
</success_criteria>

<output>
Create `.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-05-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- docs/ming/00-ming-brief.md (modified): Solutions Architect identity line, host sentence deleted, honest answers intact.
- docs/ming/06-faq-and-objections.md (modified): two trimmed answers.
- docs/ming/13 through 17 mock-meeting files (modified): identical trimmed Ming greeting each.
- docs/ming/26-meeting-invites.md (modified): Ming-named description line.
- docs/ming/README.md (modified): Solutions Architect citation line.
- Interface consumed downstream: plan 06 recrawls these documents to the live PALs after merge and deploy; no test file changes in this plan.
