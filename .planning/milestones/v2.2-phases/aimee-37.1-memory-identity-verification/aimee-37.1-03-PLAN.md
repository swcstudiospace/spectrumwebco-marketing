---
phase: aimee-37.1-memory-identity-verification
plan: aimee-37.1-03
type: execute
wave: 3
depends_on:
  - aimee-37.1-02
files_modified:
  - lib/content.ts
  - emails/MeetingConfirmed.tsx
  - emails/MeetingInvite.tsx
  - lib/meeting-confirmed-email.test.ts
  - lib/meeting-invite-email.test.ts
  - docs/ming/21-privacy-memory-and-data.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/00-ming-brief.md
  - scripts/tavus-pal.mjs
  - MEETINGS-SETUP.md
autonomous: true
requirements:
  - MEM-04
must_haves:
  truths:
    - The booking page, the confirmation email and the invitation email say notes carry across calls joined from the link in the email, never booked with the same email, per D-11.
    - Ming's knowledge base says memory works only for emailed-link joins, keeps its venue scan and BANNED-clean status, and gains no new file, per D-11.
    - The PAL prompt Memory line and the memory_transparency guardrail say notes carry across calls joined from the emailed link in every profile carrying them, and both prompts stay under 5000 tokens, per D-11.
    - MEETINGS-SETUP explains the emailed-link rule, the never-carries list, the joinRoom contract, the four gates, the native-tags consequence and CALL-07 grading, per D-11.
  artifacts:
    - lib/content.ts carries the two amended emailed-link strings with SI voice and no banned phrase.
    - emails/MeetingConfirmed.tsx and emails/MeetingInvite.tsx carry the amended fact pinned by their render suites.
    - docs/ming/21-privacy-memory-and-data.md carries the amended scope, Outcome and Remembered lines plus one guarded no-recall line, docs/ming/09-tools-slides-and-voice.md carries the amended memory paragraph, and docs/ming/00-ming-brief.md carries both voice-matched emailed-link amendments with with-the-same-email absent across docs/ming, lib/content.ts, emails and scripts/tavus-pal.mjs.
    - scripts/tavus-pal.mjs carries zero same-email claims with the emailed-link wording on the prompt and guardrail lines.
    - MEETINGS-SETUP.md carries the memory-emailed-link section, the emailKey contract note and the QA step 1 amendment.
  key_links:
    - Amended copy to the pinned render-test facts so no stale same-email claim ships.
    - PAL wording to the orchestrator-run preflight gate with the D-11 keep-guardrail fallback.
    - MEETINGS-SETUP grading note to the phase 40 CALL-07 live check.
---

<objective>
Amend every user-visible same-email memory claim to require the emailed link, across the booking page, both visitor emails, Ming's knowledge base, the PAL prompt and guardrail, and the operator setup doc. Purpose: keep every promise about memory true under verification so visitors and the owner expect recall only on emailed-link joins. Output: the copy edits with pinned render tests, the KB edits with clean scans, the prompt edits with the token-budget gate, and the operator documentation.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-CONTEXT.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-RESEARCH.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-PATTERNS.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-SUMMARY.md
@lib/content.ts
@emails/MeetingConfirmed.tsx
@emails/MeetingInvite.tsx
@docs/ming/21-privacy-memory-and-data.md
@docs/ming/00-ming-brief.md
@scripts/tavus-pal.mjs
@MEETINGS-SETUP.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Booking page and visitor email copy</name>
  <files>lib/content.ts, emails/MeetingConfirmed.tsx, emails/MeetingInvite.tsx, lib/meeting-confirmed-email.test.ts, lib/meeting-invite-email.test.ts</files>
  <read_first>CONTEXT D-11 locks the exact replacement rule that notes carry across calls the visitor joins from the link in their email, the two lib/content.ts strings, the confirmation-email fact and the SI, no-banned-phrase rule; RESEARCH Open Question 3 and PATTERNS docs analogs confirm the claim sites and the index-count ban on new docs files</read_first>
  <action>In lib/content.ts replace the host body keeps-notes clause with keeps notes between calls you join from the link in your email and the points entry with Keeps notes between calls you join from the link in your email, touching no other string. In emails/MeetingConfirmed.tsx replace the keeps-notes fact with She keeps notes between calls you join from the link in your email. In emails/MeetingInvite.tsx replace the same-email clause with She keeps notes between calls you join from the link in your email, since the key-carrying invitation must not contradict the confirmation under D-11's every-claim rule. In lib/meeting-confirmed-email.test.ts replace the same email fact with link in your email wherever the facts list and its assertions appear. In lib/meeting-invite-email.test.ts add a link in your email containment to the render cases. Keep the brand SI, add no price, date, effort or team-size phrase, and change no template structure, subjects or buttons.</action>
  <acceptance_criteria>Neither visitor email nor the booking page promises same-email memory; both render suites pin the emailed-link wording; subjects, buttons, ICS and layout untouched.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/meeting-confirmed-email.test.ts lib/meeting-invite-email.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>Site and inbox copy tell one true story about emailed-link memory.</done>
</task>

<task type="auto">
  <name>Task 2: Knowledge base and operator setup</name>
  <files>docs/ming/21-privacy-memory-and-data.md, docs/ming/09-tools-slides-and-voice.md, docs/ming/00-ming-brief.md, MEETINGS-SETUP.md</files>
  <read_first>CONTEXT D-11 and MEM-04 lock the KB lines, the single guarded no-recall line, the no-new-file rule and the MEETINGS-SETUP contents including the native-tags consequence and CALL-07 grading; the D-11 every-claim rule extends the amendment to docs/ming/00-ming-brief.md:21,35 per owner direction; RESEARCH Open Question 3, Pitfalls 1, 3, 4 and 7 give the summon consequence, the Hindsight grading truth, the accepted mid-call residual and the Resend tracking note; PATTERNS MEETINGS-SETUP and 21 analogs give the heading anchors and the Boundary-phrasing two-line shape; lib/ming-kb.test.ts pins document slugs with synthetic fixture bodies and lib/tavus-drift.test.ts pins document names only, so neither pins the brief's body text and neither needs changes</read_first>
  <action>In docs/ming/21-privacy-memory-and-data.md amend the scope line so notes carry across calls joined from the link in the visitor's email, amend the spoken Outcome line to I remember notes between our calls when you join from the link in your email, and I will say when I am using one, amend the Remembered sentence the same way so the file does not contradict itself, and add one guarded Boundary-phrasing entry in the existing two-line shape for a visitor asking whether she remembers them when recall finds nothing, saying she keeps notes between calls only when the visitor joins from the link in their email. In docs/ming/09-tools-slides-and-voice.md amend the memory paragraph the same way. In docs/ming/00-ming-brief.md apply the minimal voice-matched amendment on both claim lines: the capabilities bullet becomes Carry notes across calls joined from the link in the visitor's email, say so when she uses a remembered note, and correct it when the visitor corrects her, and the guardrail bullet becomes Notes carry across calls joined from the link in the visitor's email; a correction replaces the old note. Change no test file: lib/ming-kb.test.ts and lib/tavus-drift.test.ts pin slugs, names and synthetic fixtures, never body text. Then grep-pin the old claim absent with grep -r with the same email over docs/ming, lib/content.ts, emails and scripts/tavus-pal.mjs, which must return no match since every old variant carries with the same email and the unrelated 26-meeting-invites line says the same email without with the. Add no docs/ming file. In MEETINGS-SETUP.md anchored on heading text add a Memory needs the emailed link paragraph after the Hindsight call memory section covering the per-meeting key in hash-k, that only the visitor invitation fresh and on repeat carries it, that the reply, SMS, owner mail and ICS never do, that joinRoom takes optional emailKey and stamps emailVerifiedAt, the four gates of tags, voice, writer and recall, that legacy rows stay unverified, that native Tavus tags attach only when the verified join itself creates the room so summon-created rooms stay untagged and CALL-07 grades Hindsight recall, that Resend click tracking stays off, and the accepted residual that a victim verifying mid-call inside the window shares that meeting's recall. Amend the room joinRoom sentence with the optional emailKey argument and QA step 1 so the text-link join is marked unverified. Keep SI voice with no price, date, effort or team-size phrase anywhere.</action>
  <acceptance_criteria>Ming may say the emailed-link rule and the guarded no-recall line with BANNED and venue scans clean; the brief carries both voice-matched amendments with no test pinning its body text; the with-the-same-email grep over docs/ming, lib/content.ts, emails and scripts/tavus-pal.mjs returns no match; the operator doc answers which mail carries the key, why native tags are rare, and how CALL-07 is graded; the docs index count unchanged.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/ming-venue.test.ts lib/ming-kb.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>Knowledge base and operator doc teach emailed-link memory with scans green.</done>
</task>

<task type="auto">
  <name>Task 3: PAL prompt and guardrail memory lines</name>
  <files>scripts/tavus-pal.mjs</files>
  <read_first>CONTEXT D-11 locks the prompt and guardrail rewording across every profile carrying them, the 5000-token preflight budget with the meet prompt at 4987, and the keep-guardrail report-prompt fallback; the repo grep proves exactly two same-email claims exist, the Memory section line and the memory_transparency guardrail prompt, shared by the meet and outbound profiles with no per-profile copies</read_first>
  <action>In scripts/tavus-pal.mjs replace with the same email with joined from the emailed link on the Memory prompt line and on the memory_transparency guardrail prompt, leaving every other prompt and guardrail byte, profile wiring, skill list and connector untouched. Change no test file in this task: the orchestrator proves the budget by running npm run preflight, and if the meet prompt would exceed 5000 tokens the guardrail change stays while the prompt line is reported to the orchestrator instead of trimming any other prompt text per D-11. Do not invent an env name anywhere including comments, and keep SI voice with no banned phrase.</action>
  <acceptance_criteria>No same-email claim remains in the script; both emailed-link lines ship in the shared blocks every profile carries; the budget verdict comes from preflight with the fallback honoured.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts lib/preflight.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>Provisioned wording requires the emailed link with script suites green and the token gate delegated to preflight.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Shipped copy → visitor expectations | A stale same-email promise teaches visitors the reply link remembers them |
| PAL prompt → Ming's spoken claims | The provisioned prompt is what Ming asserts about her own memory |
| Operator doc → live grading | CALL-07 is graded by a human following MEETINGS-SETUP |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-37.1-11 | Information disclosure | Stale same-email copy on page, inbox or KB | medium | mitigate | D-11 amendments across content, both visitor emails, the KB and the prompt per the every-claim rule; tasks 1 to 3 pin each site |
| T-37.1-12 | Information disclosure | Prompt over budget silently dropping the memory line | low | mitigate | Orchestrator-run npm run preflight gates the edit with the keep-guardrail report-prompt fallback per D-11; no trimming of other prompt text |
| T-37.1-13 | Repudiation | CALL-07 graded against the wrong memory mechanism | medium | mitigate | MEETINGS-SETUP states Hindsight recall is graded with the emailed-link-twice versus Join-now matrix per task 2 |
| T-37.1-14 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run lib/meeting-confirmed-email.test.ts lib/meeting-invite-email.test.ts after task 1, npx vitest run lib/ming-venue.test.ts lib/ming-kb.test.ts after task 2, npx vitest run lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts lib/preflight.test.ts after task 3. The orchestrator additionally runs grep -r with the same email over docs/ming, lib/content.ts, emails and scripts/tavus-pal.mjs expecting no match, the full gate of tsc, lint, suite, build, harness sweep and npm run preflight with the D-11 fallback before phase 38 entry; the executor never runs gates. No same-email memory claim remains anywhere in those scopes.
</verification>

<success_criteria>
No shipped same-email memory claim in any in-scope surface; booking, inbox, KB, prompt and setup doc agree on the emailed-link rule; render, venue, KB-count and script suites green; with-the-same-email grep clean; preflight budget verdict recorded with the fallback honoured.
</success_criteria>

<output>
Create `.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- lib/content.ts (modified): two emailed-link strings.
- emails/MeetingConfirmed.tsx and emails/MeetingInvite.tsx (modified): amended memory fact each.
- lib/meeting-confirmed-email.test.ts and lib/meeting-invite-email.test.ts (modified): pinned emailed-link facts.
- docs/ming/21-privacy-memory-and-data.md (modified): amended scope, Outcome and Remembered lines plus one guarded entry.
- docs/ming/09-tools-slides-and-voice.md (modified): amended memory paragraph.
- docs/ming/00-ming-brief.md (modified): both voice-matched emailed-link amendments, no test changes needed.
- scripts/tavus-pal.mjs (modified): prompt and guardrail emailed-link lines.
- MEETINGS-SETUP.md (modified): emailed-link section, joinRoom contract and QA step 1.
- Interface consumed downstream: phase 38 provisions the amended prompt and recrawls the amended KB; phase 40 grades CALL-07 from the MEETINGS-SETUP matrix.

## Hard boundaries

- No code, test or template-structure change beyond the locked copy lines; BookingFlow and mailers logic untouched.
- No new docs/ming file; the KB index count stays pinned.
- No prompt trimming to meet the token budget; the D-11 fallback applies.
- The 00-ming-brief.md edit is copy-only on the two locked lines; ming-kb and drift suites pin slugs, names and synthetic fixtures only, so no test file changes for it.
- No new dependency; no new env name in code or comments.
- No price, date, effort or team size on any surface; the brand says SI never AI.
