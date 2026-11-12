---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: aimee-44-04
type: execute
wave: 1
depends_on: []
files_modified:
  - convex/lib/tavus.ts
  - convex/meetings.test.ts
  - scripts/tavus-pal.mjs
autonomous: true
requirements:
  - WORD-02
must_haves:
  truths:
    - The per-call greeting opens I am Ming with no title and the per-call context tells her to introduce herself as just Ming, while the voice greeting stays as is, per D-04 and D-05.
    - The PAL identity paragraph drops the two SI descriptors and nothing else: the trailing person-answer sentence stays exactly as it is and nothing is added to the PAL prompt, while the disclosure fields, hard rule, guardrail and hotwords stay byte-identical, per D-02, D-04 and D-14.
    - The two wording-pinning assertions are deleted and nothing is re-pinned, per D-06.
    - Both offline dry-run prompts stay strictly under 5,000 tokens and under 19,998 characters, per D-07.
    - The expected --check drift and the stale phase-38 VERIFICATION are understood as non-defects, per D-08.
    - The phase-40 live grader listens for the disclosure before the greeting, per D-12.
  artifacts:
    - convex/lib/tavus.ts carries the trimmed greeting and the new role line shared by both channels.
    - convex/meetings.test.ts carries neither deleted assertion and no replacement pin.
    - scripts/tavus-pal.mjs carries the subtractive identity paragraph with disclosure, hard-rule, guardrail, hotwords and trailing-sentence lines byte-identical.
  key_links:
    - The shared callContext line to both meet and voice rooms, so one edit covers D-05.
    - The trimmed prompt to the token budget, so the dry-run check proves WORD-02 shippable.
    - The new greeting to the Tavus spoken disclosure that precedes it, so the phase-40 grading note holds.
---

<objective>
Apply the D-04 Group D replacements to what Ming says, delete the two wording-pinning assertions, and prove the prompt budget and disclosure integrity. Purpose: close the WORD-02 spoken half of the owner request so the greeting says only I am Ming and the disclosure still speaks first. Output: the three edited files plus the recorded budget and disclosure evidence.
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
@convex/lib/tavus.ts
@convex/meetings.test.ts
@scripts/tavus-pal.mjs
</context>

<tasks>

<task type="auto">
  <name>Task 1: Greeting and callContext role line</name>
  <files>convex/lib/tavus.ts</files>
  <read_first>CONTEXT D-04 Group D locks the greeting and role-section replacements, D-05 locks the voice greeting near line 205 as staying, and D-02 confirms no disclosure line lives in this file</read_first>
  <action>In convex/lib/tavus.ts make exactly two replacements and nothing else in this task. First, in the greeting near line 105 replace Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}, the SI Solutions Architect at ${BRAND}. I started at ${BRAND} two years ago with Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}. I started at ${BRAND} two years ago leaving the rest of the greeting unchanged. Second, in the callContext role section near line 87 replace You are the SI Solutions Architect for this call. Work the ordered question checklist with You are the Solutions Architect for this call. Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked. Work the ordered question checklist leaving the rest of the checklist unchanged. Do not touch the voice greeting near line 205, do not touch any other context line, and introduce no new SI host style phrase.</action>
  <acceptance_criteria>The greeting opens I am Ming with the remainder unchanged; the role line carries the just-Ming instruction; the voice greeting is byte-identical.</acceptance_criteria>
  <verify>
    <automated>grep -F -c "I'm \${AGENT}. I started at \${BRAND} two years ago" convex/lib/tavus.ts && grep -F -c 'You are the Solutions Architect for this call.' convex/lib/tavus.ts && ! grep -F -q 'the SI Solutions Architect at ${BRAND}' convex/lib/tavus.ts && ! grep -F -q 'You are the SI Solutions Architect for this call.' convex/lib/tavus.ts && git diff --stat -- convex/lib/tavus.ts</automated>
    <fails_when>Any count is zero, any negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Greeting and shared role line say Ming with no title, per D-04 Group D and D-05.</done>
</task>

<task type="auto">
  <name>Task 2: Delete the wording-pinning assertions</name>
  <files>convex/meetings.test.ts</files>
  <read_first>CONTEXT D-06 locks the deletion of exactly the lines near 205 and 211 with nothing re-pinned, since a copy-wording test would be a source-text pin</read_first>
  <action>In convex/meetings.test.ts delete exactly the two assertion lines expect(body.conversational_context).toContain("You are the SI Solutions Architect for this call."); and expect(body.custom_greeting).toContain("SI Solutions Architect"); and add no replacement assertion anywhere in the file. Change no other test line, and do not re-pin any of the new wording.</action>
  <acceptance_criteria>Both assertions are gone and no new wording assertion exists in the file.</acceptance_criteria>
  <verify>
    <automated>! grep -F -q 'You are the SI Solutions Architect for this call' convex/meetings.test.ts && ! grep -F -q 'toContain("SI Solutions Architect")' convex/meetings.test.ts && git diff --stat -- convex/meetings.test.ts</automated>
    <fails_when>Either negated grep matches or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Wording pins deleted with nothing re-pinned, per D-06.</done>
</task>

<task type="auto">
  <name>Task 3: PAL identity paragraph</name>
  <files>scripts/tavus-pal.mjs</files>
  <read_first>CONTEXT D-04 Group D locks the line-172 identity paragraph as subtractive-only shared by both profiles, D-14 keeps the trailing person-answer sentence and adds nothing to the PAL prompt, and D-02 locks the disclosure fields near lines 341-343, the hard rule near line 221, the honest_ai_disclosure guardrail near line 498 and the STT hotwords near line 295 as byte-identical</read_first>
  <action>In scripts/tavus-pal.mjs edit only the identity paragraph near line 172 shared by both profiles and nothing else in this task. Replace the phrase the SI Solutions Architect (Super Intelligence) who hosts intro calls for ${BRAND} with the Solutions Architect who hosts intro calls for ${BRAND}. Replace the phrase in the embedded SI video room on this site. with in the embedded video room on this site.. Leave the trailing sentence If asked whether you are a person, say you are ${AGENT}, the SI Solutions Architect, a Super Intelligence host built on Tavus, not a person, and that ${founderFirst} follows up. exactly as it is, add no sentence to the PAL prompt since the introduce-yourself-as-just-Ming instruction lives only in the per-call context in convex/lib/tavus.ts, and do not touch the disclosure_type always field, the verbal_disclosure or visual_disclosure fields, the hard rule, the guardrail, the hotwords line or any profile wiring. Introduce no new SI host style phrase.</action>
  <acceptance_criteria>The paragraph carries the Solutions Architect wording with the trailing person-answer sentence byte-identical and nothing added; disclosure, hard-rule, guardrail, hotwords and wiring lines are byte-identical.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'the Solutions Architect who hosts intro calls for ${BRAND}' scripts/tavus-pal.mjs && grep -F -c 'If asked whether you are a person' scripts/tavus-pal.mjs && ! grep -F -q 'the SI Solutions Architect (Super Intelligence) who hosts intro calls' scripts/tavus-pal.mjs && ! grep -F -q 'in the embedded SI video room on this site' scripts/tavus-pal.mjs && ! grep -F -q 'Introduce yourself as just' scripts/tavus-pal.mjs && git diff --stat -- scripts/tavus-pal.mjs</automated>
    <fails_when>Any count is zero, the trailing sentence is missing, any negated grep matches, or the diff stat escapes the file.</fails_when>
  </verify>
  <done>Identity paragraph drops only the SI descriptors with the honest answer kept in place, per D-02, D-04 Group D and D-14.</done>
</task>

<task type="auto">
  <name>Task 4: Budget and disclosure integrity evidence</name>
  <files>scripts/tavus-pal.mjs</files>
  <read_first>CONTEXT D-07 locks the strict under-5,000-token and under-19,998-character budget with the Math.round characters-over-4 rule and the expected shrink of about 26 characters to near 19,933 meet and 19,901 voice, D-02 locks the disclosure and honest-answer lines plus the D-14 kept trailing sentence, and D-08 names the expected --check drift as a non-defect</read_first>
  <action>Run node scripts/tavus-pal.mjs --dry-run --skip-documents for the meet profile and the same command with --outbound for the voice profile, recording the printed character counts and the derived token counts beside the D-07 expectations, and run git diff -U0 limited to scripts/tavus-pal.mjs confirming exactly one hunk at line 172 with no changed hunk touching the disclosure_type, verbal_disclosure or visual_disclosure lines, the hard rule, the guardrail, the hotwords line or the trailing person-answer sentence. Run no repo gate and no provider write in this task: the orchestrator runs the gates and plan 06 runs the provider. Record the --check drift against the live PALs as expected per D-08 rather than treating it as a defect. Do not edit any file in this task.</action>
  <acceptance_criteria>Both dry runs report strictly under 19,998 characters and strictly under 5,000 tokens; the diff shows exactly one hunk at line 172 with zero changes on every D-02 line and the trailing sentence; the SUMMARY records both numbers and the drift expectation.</acceptance_criteria>
  <verify>
    <automated>for flag in "" "--outbound"; do out="$(env -u TAVUS_API_KEY -u TAVUS_PAL_ID -u TAVUS_OUTBOUND_PAL_ID -u TAVUS_FACE_ID node scripts/tavus-pal.mjs --dry-run --skip-documents $flag)" || exit 1; chars="$(printf '%s\n' "$out" | sed -n 's/^System prompt: \([0-9][0-9]*\) characters.*/\1/p')"; test -n "$chars" && test "$chars" -lt 19998 || exit 1; done && test "$(git diff -U0 -- scripts/tavus-pal.mjs | grep -c '^@@')" = 1 && grep -F -q 'If asked whether you are a person' scripts/tavus-pal.mjs && git diff --stat -- convex/lib/tavus.ts convex/meetings.test.ts scripts/tavus-pal.mjs</automated>
    <fails_when>Either dry run exits non-zero, prints no character count, or reports 19,998 or more characters (which is 5,000 or more tokens, because the script counts tokens as Math.round(characters / 4)), the hunk count differs from one, the trailing sentence is missing, or the diff stat shows any file outside the three plan files.</fails_when>
  </verify>
  <done>Budget proven by both dry runs and disclosures byte-identical with the evidence recorded, per D-02, D-07, D-08 and D-14.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| PAL prompt → Ming's spoken identity | The identity paragraph is what Ming asserts about herself on every call |
| Disclosure fields → regulatory speech | The always disclosure must speak before the trimmed greeting on every call |
| Prompt size → provisioning gate | An over-budget prompt breaks the preflight gate and blocks the release |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-44-07 | Tampering | Disclosure, hard-rule, guardrail, hotwords or trailing-sentence line edited alongside the subtractive identity edit | high | mitigate | Task 3 forbids touching those lines and task 4 verifies the diff holds exactly one hunk at line 172, per D-02 and D-14 |
| T-44-08 | Denial of service | Prompt growing over 5,000 tokens and failing preflight and provisioning | high | mitigate | Task 4 runs both dry runs itself and fails unless each reports strictly under 19,998 characters and 5,000 tokens against the D-07 expectations near 19,933 and 19,901, per D-07 |
| T-44-09 | Information disclosure | New SI host style phrase introduced in the greeting, context or prompt | medium | mitigate | Each action forbids new host phrasing and the residual-phrase guard scans the three files for the D-04 phrase family |
</threat_model>

<verification>
Residual-phrase guard over the three files: git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- convex/lib/tavus.ts convex/meetings.test.ts scripts/tavus-pal.mjs returns hits only on the D-02 hotwords line, the honest-answer guardrail text and the D-14 kept trailing sentence. Budget evidence: both dry runs executed in task 4 report strictly under 19,998 characters and 5,000 tokens. Disclosure evidence: the scoped diff shows exactly one hunk at line 172 and no hunk on any D-02 line or the trailing sentence. The orchestrator runs npm test, lint, build and preflight after all wave-1 plans; this plan runs no gates.
</verification>

<success_criteria>
The greeting opens I am Ming, the shared role line carries the just-Ming instruction while the PAL prompt itself gains nothing, the identity paragraph drops only the SI descriptors with the trailing sentence intact, both assertions are deleted with nothing re-pinned, both dry runs sit under budget, every D-02 line is byte-identical, and the expected --check drift is recorded as a non-defect per D-08 with the phase-40 grading note per D-12 captured in the SUMMARY.
</success_criteria>

<output>
Create `.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-04-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- convex/lib/tavus.ts (modified): trimmed greeting and just-Ming role line shared by both channels.
- convex/meetings.test.ts (modified): two wording assertions deleted, nothing re-pinned.
- scripts/tavus-pal.mjs (modified): subtractive identity paragraph only, disclosure, honest-answer and trailing-sentence lines byte-identical.
- Interface consumed downstream: plan 06 re-provisions both PALs from the amended script after merge and deploy, and the SUMMARY budget numbers feed the preflight gate; the phase-40 live grader listens for the disclosure before the greeting per D-12.
