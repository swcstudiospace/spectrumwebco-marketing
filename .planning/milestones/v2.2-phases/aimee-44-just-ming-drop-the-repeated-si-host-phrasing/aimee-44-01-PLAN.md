---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: aimee-44-01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/content.ts
  - components/booking/BookingFlow.tsx
  - app/book/page.tsx
  - lib/rigs/meta.ts
  - lib/rigs/states/booth.ts
  - lib/ming-plan-flows.ts
autonomous: true
requirements:
  - WORD-01
must_haves:
  truths:
    - Visitor-facing site and UI copy says Ming and never restates that she is an SI host, while every disclaimer stays word for word, per D-01 and D-02.
    - The booking consent line, the name tag, the plan-flow step label and the legal pages are untouched as titles, products or disclaimers, per D-02, D-03 and D-11.
    - Group A carries the exact D-04 before-to-after replacements and nothing else, per D-04.
    - The booking.seo.description meta description is kept and flagged because it feeds share previews with no disclaimer in view, per D-14.
  artifacts:
    - lib/content.ts carries the two FAQ amendments and the five booking-block amendments with the consent line and the seo description byte-identical.
    - components/booking/BookingFlow.tsx carries the trimmed hosted-by hint.
    - app/book/page.tsx carries the Ming label on the unchanged host key.
    - lib/rigs/meta.ts carries the AGENT chip, lib/rigs/states/booth.ts carries the Meet Ming title, lib/ming-plan-flows.ts carries the AGENT-led description with the step label and role intact.
  key_links:
    - The book page label key host to the booth state that refers to it, so the rename breaks no lookup.
    - The AGENT import in each edited file to convex/lib/site, so every chip and label reads Ming.
---

<objective>
Apply the D-04 Group A replacements across site and UI copy so Ming is just Ming everywhere except the disclaimers. Purpose: close the WORD-01 site half of the owner request while the consent line, name tag, step label and legal pages stay exactly as they are. Output: the six edited files with residual-phrase greps clean.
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
@lib/content.ts
@components/booking/BookingFlow.tsx
@app/book/page.tsx
@lib/rigs/meta.ts
@lib/rigs/states/booth.ts
@lib/ming-plan-flows.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: lib/content.ts pricing and intro-call FAQ lines</name>
  <files>lib/content.ts</files>
  <read_first>CONTEXT D-04 Group A locks the exact before and after text for the lines near 200 and 220, and D-02 locks line 1151 consent as untouchable; the file imports AGENT from the site module already used by the surrounding template strings</read_first>
  <action>In lib/content.ts make exactly three replacements and nothing else in this task. First, replace the pricing FAQ sentence Nothing on the website, and nothing said by the SI host on an intro call, is a quote or an offer with Nothing on the website, and nothing said on an intro call, is a quote or an offer. Second, replace the intro-call FAQ fragment ${AGENT}, an SI Solutions Architect host powered by Tavus, joins on time, with ${AGENT} joins on time,. Third, replace the fragment and the SI host never quotes prices or makes commitments with and ${AGENT} never quotes prices or makes commitments. Do not touch the consent string near line 1151 starting I understand the call is hosted by an SI video agent (powered by Tavus) and transcribed, do not touch lib/legal.ts, the MingRoom pre-join notice, the name tag lines or any D-02 disclosure line, and introduce no new SI host style phrase. Adjust only the grammar the removal requires.</action>
  <acceptance_criteria>The two FAQ strings carry the after-text quoted above; the consent line is byte-identical; no other string in the file changes.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'nothing said on an intro call' lib/content.ts && grep -F -c '${AGENT} joins on time,' lib/content.ts && ! grep -F -q 'nothing said by the SI host on an intro call' lib/content.ts && ! grep -F -q 'an SI Solutions Architect host powered by Tavus' lib/content.ts && git diff --stat -- lib/content.ts</automated>
    <fails_when>Any grep count is zero, any negated grep finds a match, or the diff stat shows a file other than lib/content.ts.</fails_when>
  </verify>
  <done>Pricing and intro-call FAQ lines say Ming with no host restatement, per D-04 Group A.</done>
</task>

<task type="auto">
  <name>Task 2: lib/content.ts booking block lines</name>
  <files>lib/content.ts</files>
  <read_first>CONTEXT D-04 Group A locks the five booking-block replacements near lines 1099 to 1139, D-02 locks the consent line at 1151, and D-14 keeps the booking.seo.description meta description near line 1114 flagged and unchanged; one replacement changes a plain string into a template literal so AGENT interpolates</read_first>
  <action>In lib/content.ts make exactly five replacements and nothing else in this task. Replace ${AGENT}, our SI Solutions Architect host, takes the call, and Ove follows up personally. with ${AGENT} takes the call, and Ove follows up personally.. Replace hosted by ${AGENT}, our SI Solutions Architect. Tell her with hosted by ${AGENT}. Tell her. Replace An SI Solutions Architect host. A human follow-up. with ${AGENT} on the call. A human follow-up. as a template literal. Replace ${AGENT}, our SI Solutions Architect powered by Tavus, joins the embedded video room on time, with ${AGENT} joins the embedded video room on time,. Replace ${AGENT}, our SI host, joins about a minute before your time with ${AGENT} joins about a minute before your time. Do not touch the booking.seo.description line near 1114 starting Our SI Solutions Architect host takes the brief, do not touch the consent line at 1151, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>All five booking strings carry the after-text; the seo description still contains Our SI Solutions Architect host takes the brief and the consent line is byte-identical; the template literal interpolates AGENT.</acceptance_criteria>
  <verify>
    <automated>grep -F -c '${AGENT} takes the call, and Ove follows up personally.' lib/content.ts && grep -F -c '${AGENT} on the call. A human follow-up.' lib/content.ts && grep -F -q 'Our SI Solutions Architect host takes the brief' lib/content.ts && ! grep -F -q 'our SI Solutions Architect host, takes the call' lib/content.ts && ! grep -F -q 'our SI Solutions Architect powered by Tavus' lib/content.ts && ! grep -F -q 'our SI host, joins about a minute' lib/content.ts && git diff --stat -- lib/content.ts</automated>
    <fails_when>Any count is zero, the kept seo text is missing, any negated grep matches, or the diff stat escapes lib/content.ts.</fails_when>
  </verify>
  <done>Booking block says Ming throughout with the seo description kept per D-14 and the consent disclaimer intact, per D-04 Group A and D-02.</done>
</task>

<task type="auto">
  <name>Task 3: BookingFlow hosted-by hint</name>
  <files>components/booking/BookingFlow.tsx</files>
  <read_first>CONTEXT D-04 Group A locks the line-320 hint replacement, and D-02 confirms no disclaimer lives in this file</read_first>
  <action>In components/booking/BookingFlow.tsx replace the hint Hosted by {AGENT}, our SI (Super Intelligence) host. She joins the embedded video room on her own. with Hosted by {AGENT}. She joins the embedded video room on her own. and change nothing else in the file. Keep the AGENT interpolation, the surrounding JSX and all booking logic untouched, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>The hint reads Hosted by Ming with the second sentence unchanged; nothing else in the file differs.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'Hosted by {AGENT}. She joins the embedded video room on her own.' components/booking/BookingFlow.tsx && ! grep -F -q 'our SI (Super Intelligence) host' components/booking/BookingFlow.tsx && git diff --stat -- components/booking/BookingFlow.tsx</automated>
    <fails_when>The count is zero, the negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Booking hint says Ming with no host restatement, per D-04 Group A.</done>
</task>

<task type="auto">
  <name>Task 4: Book page host label</name>
  <files>app/book/page.tsx</files>
  <read_first>CONTEXT D-04 Group A locks the line-14 label change and the kept host key, and the code context notes lib/rigs/states/booth.ts refers to that key so it must survive the rename</read_first>
  <action>In app/book/page.tsx replace the label text SI host · Embedded video room with Ming · Embedded video room using the AGENT constant imported from @/convex/lib/site, keeping the label key host unchanged, and change nothing else in the file. Do not rename the key, do not touch routing or layout, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>The label reads Ming with the key still host; the AGENT import resolves; nothing else differs.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'Embedded video room' app/book/page.tsx && ! grep -F -q 'SI host · Embedded video room' app/book/page.tsx && git diff --stat -- app/book/page.tsx</automated>
    <fails_when>The count is zero, the old label still matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Book page label reads Ming on the unchanged host key, per D-04 Group A.</done>
</task>

<task type="auto">
  <name>Task 5: Booth rig spec chip</name>
  <files>lib/rigs/meta.ts</files>
  <read_first>CONTEXT D-04 Group A locks the line-25 chip replacement with AGENT, and D-03 confirms the plan-flow step label is the one that stays</read_first>
  <action>In lib/rigs/meta.ts replace the booth spec chip 1 SI host with AGENT so the chip reads Ming, and change nothing else in the file. Keep the chip structure and every other spec string untouched, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>The chip renders Ming; every other spec string is byte-identical.</acceptance_criteria>
  <verify>
    <automated>! grep -F -q '"1 SI host"' lib/rigs/meta.ts && git diff --stat -- lib/rigs/meta.ts</automated>
    <fails_when>The old chip still matches or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Booth spec chip reads Ming, per D-04 Group A.</done>
</task>

<task type="auto">
  <name>Task 6: Booth state title</name>
  <files>lib/rigs/states/booth.ts</files>
  <read_first>CONTEXT D-04 Group A locks the line-40 title change to a Meet AGENT template literal with the rest of the st call unchanged</read_first>
  <action>In lib/rigs/states/booth.ts change the title argument of the st call near line 40 from Your SI host to the template literal Meet ${AGENT} so the state title reads Meet Ming, keeping the rest of the st call unchanged, and change nothing else in the file. Introduce no new SI host style phrase.</action>
  <acceptance_criteria>The title reads Meet Ming and the remainder of the st call is byte-identical.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'Meet ${AGENT}' lib/rigs/states/booth.ts && ! grep -F -q 'Your SI host' lib/rigs/states/booth.ts && git diff --stat -- lib/rigs/states/booth.ts</automated>
    <fails_when>The count is zero, the old title still matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Booth state title reads Meet Ming, per D-04 Group A.</done>
</task>

<task type="auto">
  <name>Task 7: Plan-flow step description</name>
  <files>lib/ming-plan-flows.ts</files>
  <read_first>CONTEXT D-04 Group A locks the line-12 description replacement, and D-03 locks the step label 3. SI video meeting and the Tavus role as staying</read_first>
  <action>In lib/ming-plan-flows.ts replace the description The SI host meets the visitor in an embedded video room on this site with ${AGENT} meets the visitor in an embedded video room on this site, keeping the step label 3. SI video meeting and the role Tavus unchanged, and change nothing else in the file. Introduce no new SI host style phrase.</action>
  <acceptance_criteria>The description leads with Ming while the step label and role are byte-identical.</acceptance_criteria>
  <verify>
    <automated>grep -F -c '${AGENT} meets the visitor in an embedded video room on this site' lib/ming-plan-flows.ts && grep -F -c '3. SI video meeting' lib/ming-plan-flows.ts && ! grep -F -q 'The SI host meets the visitor' lib/ming-plan-flows.ts && git diff --stat -- lib/ming-plan-flows.ts</automated>
    <fails_when>Any count is zero, the old description still matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Plan-flow description says Ming with the SI step label kept, per D-03 and D-04 Group A.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Shipped copy → visitor expectations | A leftover host restatement teaches visitors Ming claims a title she no longer states |
| Edited strings → booking consent | The consent line is the legal record that the visitor accepted the SI disclosure |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-44-01 | Tampering | Disclaimer edited or removed alongside the copy edits, especially lib/content.ts:1151 | high | mitigate | Every task names the D-02 lines that stay untouched; tasks 1 and 2 verify the consent after-text is absent and the diff touches only the plan files |
| T-44-02 | Information disclosure | New SI host style phrase introduced by rewording, e.g. SI agent host or SI-powered host | medium | mitigate | Each action forbids new host phrasing and the residual-phrase guard in verification scans the six files for the D-04 phrase family |
</threat_model>

<verification>
Residual-phrase guard over the six files: git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- lib/content.ts components/booking/BookingFlow.tsx app/book/page.tsx lib/rigs/meta.ts lib/rigs/states/booth.ts lib/ming-plan-flows.ts returns only the kept booking.seo.description hit in lib/content.ts flagged under D-14. Disclaimer check: git diff -- lib/content.ts shows no hunk touching the consent line or the seo description beyond the kept text, and the book label key host still exists. The orchestrator runs npm test, lint, build and preflight after all wave-1 plans; this plan runs no gates.
</verification>

<success_criteria>
All Group A before-texts except the D-14 kept seo description are gone from the six files and every after-text is present; the consent line, seo description, step label, host key and role read exactly as before; the residual-phrase guard shows only the flagged seo hit.
</success_criteria>

<output>
Create `.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- lib/content.ts (modified): two FAQ amendments plus five booking-block amendments, consent line and seo description byte-identical with the seo hit flagged under D-14.
- components/booking/BookingFlow.tsx (modified): trimmed hosted-by hint.
- app/book/page.tsx (modified): Ming label on the unchanged host key.
- lib/rigs/meta.ts (modified): AGENT booth spec chip.
- lib/rigs/states/booth.ts (modified): Meet Ming state title.
- lib/ming-plan-flows.ts (modified): AGENT-led step description with the SI step label kept.
- Interface consumed downstream: plan 06 recrawls the knowledge base and re-provisions the PALs after these files merge and deploy; no test file changes in this plan.
