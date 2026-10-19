---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: aimee-44-03
type: execute
wave: 1
depends_on: []
files_modified:
  - content/guides/ai-hosted-intro-call.md
  - content/blog/introducing-spectrum-web-co.md
  - README.md
autonomous: true
requirements:
  - WORD-01
must_haves:
  truths:
    - The guide, the introducing post and the README say Ming and never restate that she is an SI host, while every disclaimer stays word for word, per D-01 and D-02.
    - The guide keeps its file name, slug, frontmatter title, description and seo_title, and line-19 disclosure paragraph, per D-02 and D-14.
    - Group C carries the exact D-04 before-to-after replacements and nothing else, per D-04.
  artifacts:
    - content/guides/ai-hosted-intro-call.md carries the trimmed line-13 sentence with the frontmatter and line 19 byte-identical.
    - content/blog/introducing-spectrum-web-co.md carries the two trimmed Ming sentences.
    - README.md carries the Tavus PAL line.
  key_links:
    - The kept guide frontmatter to the page, Open Graph image and llms.txt that consume it, so listings keep their wording without a slug change.
    - The unchanged file name to the slug derivation, so no redirect is needed.
---

<objective>
Apply the D-04 Group C replacements across editorial surfaces so the guide, post and README say Ming except in the kept disclosure. Purpose: close the WORD-01 editorial half of the owner request while the guide slug and its disclosure paragraph stay put. Output: the three edited files with residual-phrase greps clean.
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
@content/guides/ai-hosted-intro-call.md
@content/blog/introducing-spectrum-web-co.md
@README.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Guide intro sentence only</name>
  <files>content/guides/ai-hosted-intro-call.md</files>
  <read_first>CONTEXT D-04 Group C locks the single line-13 replacement, D-02 locks line 19 plus the file name and slug as staying, and D-14 keeps the frontmatter title, description and seo_title flagged and unchanged because they feed listings, Open Graph and search results</read_first>
  <action>In content/guides/ai-hosted-intro-call.md make exactly one replacement and nothing else in this task. Replace the line-13 sentence Our intro calls are hosted by Ming Chen, our SI video agent, in the interactive video room on this site. with Our intro calls are hosted by Ming Chen in the interactive video room on this site.. Do not touch the frontmatter title, description or seo_title lines, do not touch line 19, do not rename the file, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>Line 13 carries the after-text; the frontmatter title, description and seo_title lines and line 19 are byte-identical; a scoped git diff -U0 of the guide shows exactly one hunk at line 13; the slug still derives from the file name.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'Our intro calls are hosted by Ming Chen in the interactive video room on this site.' content/guides/ai-hosted-intro-call.md && grep -F -q 'Getting the most from your SI-hosted intro call' content/guides/ai-hosted-intro-call.md && grep -F -q 'How to Prepare for an SI-Hosted Intro Call' content/guides/ai-hosted-intro-call.md && ! grep -F -q 'Our intro calls are hosted by Ming Chen, our SI video agent' content/guides/ai-hosted-intro-call.md && test "$(git diff -U0 -- content/guides/ai-hosted-intro-call.md | grep -c '^@@')" = 1 && git diff --stat -- content/guides/ai-hosted-intro-call.md</automated>
    <fails_when>Any count is zero, any kept frontmatter text is missing, the negated grep matches, the hunk count differs from one, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Guide line 13 says Ming with frontmatter, disclosure and slug intact, per D-02, D-04 Group C and D-14.</done>
</task>

<task type="auto">
  <name>Task 2: Introducing post FAQ and joins lines</name>
  <files>content/blog/introducing-spectrum-web-co.md</files>
  <read_first>CONTEXT D-04 Group C locks the line-28 and line-176 replacements; no disclaimer lives in this file per D-02</read_first>
  <action>In content/blog/introducing-spectrum-web-co.md make exactly two replacements and nothing else in this task. Replace the FAQ answer fragment Intro calls are hosted by Ming, an SI video host powered by Tavus, and Ove Govender reads every transcript with Intro calls are hosted by Ming, and Ove Govender reads every transcript. Replace the fragment Ming, our SI video host powered by Tavus, joins on time, with Ming joins on time,. Adjust only the grammar the removal requires, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>Both lines carry the after-text; nothing else in the file differs.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'Intro calls are hosted by Ming, and Ove Govender reads every transcript' content/blog/introducing-spectrum-web-co.md && grep -F -c 'Ming joins on time,' content/blog/introducing-spectrum-web-co.md && ! grep -F -q 'an SI video host powered by Tavus' content/blog/introducing-spectrum-web-co.md && ! grep -F -q 'our SI video host powered by Tavus' content/blog/introducing-spectrum-web-co.md && git diff --stat -- content/blog/introducing-spectrum-web-co.md</automated>
    <fails_when>Any count is zero, any negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Introducing post says Ming in both lines, per D-04 Group C.</done>
</task>

<task type="auto">
  <name>Task 3: README Tavus host line</name>
  <files>README.md</files>
  <read_first>CONTEXT D-04 Group C locks the line-134 replacement of the SI host noun with the Tavus PAL noun</read_first>
  <action>In README.md replace the fragment with Ming as the Tavus SI host. with with Ming as the Tavus PAL. and change nothing else in the file. Introduce no new SI host style phrase.</action>
  <acceptance_criteria>The line reads Tavus PAL; nothing else in the file differs.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'with Ming as the Tavus PAL.' README.md && ! grep -F -q 'with Ming as the Tavus SI host.' README.md && git diff --stat -- README.md</automated>
    <fails_when>The count is zero, the negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>README names the Tavus PAL instead of the SI host, per D-04 Group C.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Guide disclosure → visitor consent | The guide line-19 paragraph is a kept disclosure and must survive the line-13 edit |
| Frontmatter → page metadata | The kept frontmatter strings feed the page, Open Graph image and llms.txt |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-44-05 | Tampering | Guide frontmatter or line-19 disclosure edited or the file renamed while editing line 13, breaking listings or the disclosure | high | mitigate | Task 1 forbids touching frontmatter, line 19 and the file name, and verification requires exactly one diff hunk at line 13, per D-02 and D-14 |
| T-44-06 | Information disclosure | New SI host style phrase introduced by editorial rewording | medium | mitigate | Each action forbids new host phrasing and the residual-phrase guard scans all three files for the D-04 phrase family |
</threat_model>

<verification>
Residual-phrase guard over the three files: git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- content/guides/ai-hosted-intro-call.md content/blog/introducing-spectrum-web-co.md README.md returns only the kept frontmatter and line-19 hits in the guide flagged under D-02 and D-14. Slug check: the guide file name is unchanged. The orchestrator runs npm test, lint, build and preflight after all wave-1 plans; this plan runs no gates.
</verification>

<success_criteria>
Line 13, both blog lines and the README line carry the after-text; the guide frontmatter, slug, file name and line 19 read exactly as before; the residual-phrase guard shows only the flagged frontmatter and line-19 hits.
</success_criteria>

<output>
Create `.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-03-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- content/guides/ai-hosted-intro-call.md (modified): trimmed line-13 sentence, frontmatter and line 19 byte-identical with the frontmatter hits flagged under D-14.
- content/blog/introducing-spectrum-web-co.md (modified): two trimmed Ming sentences.
- README.md (modified): Tavus PAL line.
- Interface consumed downstream: plan 06 recrawls the knowledge base and re-provisions the PALs after these files merge and deploy; no test file changes in this plan.
