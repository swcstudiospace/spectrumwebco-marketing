---
phase: aimee-36-booking-link-privacy-and-sms-double-opt-in
plan: aimee-36-03
type: execute
wave: 1
depends_on: []
files_modified:
  - MEETINGS-SETUP.md
  - docs/ming/00-ming-brief.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/27-call-visuals.md
  - docs/ming/README.md
autonomous: true
requirements:
  - OPTIN-01
  - OPTIN-02
  - OPTIN-03
must_haves:
  truths:
    - MEETINGS-SETUP.md describes the double opt-in behaviour that ships: the sender must be the dedicated number since an alphanumeric sender cannot receive YES, the inbound webhook is required for both YES and STOP, consent counts only after a verified YES, STOP is never cleared by a later booking, and the plan SMS consent kind section no longer names sms:recordConsent, per D-18.
    - docs/ming/00-ming-brief.md line 34 reads has not confirmed by replying YES, per D-18.
    - docs/ming/09-tools-slides-and-voice.md Text messages section and opt-in copy quote the D-14 hint and both confirmation variants with their send-time condition, per D-18 and amendment A1.
    - docs/ming/26-meeting-invites.md booking-time invite paragraph and Ming text lines describe the confirmation-then-link flow with no sms:recordConsent reference, per D-18.
    - docs/ming/27-call-visuals.md line 35 and docs/ming/README.md line 35 describe the shipped consent behaviour, per D-18.
    - Every quoted hint equals the lib/content.ts string exactly and the stale Two texts at most copy has no hit outside .planning, per D-18 and RESEARCH Pitfall 7.
    - The QA script step 1 text-link join carries after replying YES to the confirmation text, per D-18.
  artifacts:
    - MEETINGS-SETUP.md carries the dedicated-sender step 1, the YES-and-STOP webhook requirement, the double opt-in consent description and the YES-qualified QA step 1.
    - docs/ming/00-ming-brief.md, docs/ming/09-tools-slides-and-voice.md, docs/ming/26-meeting-invites.md, docs/ming/27-call-visuals.md and docs/ming/README.md carry the shipped consent copy with byte-exact hint quotes.
  key_links:
    - Quoted hint strings to lib/content.ts booking.states.smsOptIn.hint, which plan 02 sets to the D-14 string.
    - Quoted confirmation texts to lib/sms.ts smsOptinText, which plan 02 sets to the D-06 and A1 strings.
---

<objective>
Describe the shipped double opt-in in the operator and knowledge docs so Ming, the operator and phase 38 recrawl all state the same behaviour the code enforces. Purpose: keep the docs, the recrawled knowledge base and the QA script truthful about confirmation-then-link, sticky STOP and the dedicated-sender requirement. Output: the MEETINGS-SETUP.md consent and setup sections, the five docs/ming updates, and grep proofs of byte-exact quotes with no stale copy left.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-CONTEXT.md
@.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-RESEARCH.md
@.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-PATTERNS.md
@.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-UI-SPEC.md
@MEETINGS-SETUP.md
@docs/ming/09-tools-slides-and-voice.md
@docs/ming/26-meeting-invites.md
</context>

<tasks>

<task type="tracer">
  <name>Task 1: MEETINGS-SETUP.md consent, setup and QA step</name>
  <files>MEETINGS-SETUP.md</files>
  <read_first>CONTEXT D-18 doc list and the QA step 1 note; UI-SPEC Surface 1 Known limits for the honest deploy-gap wording; the current The plan SMS consent kind section, the SMS provider setup section and QA script step 1 in MEETINGS-SETUP.md</read_first>
  <action>Rewrite The plan SMS consent kind section to state that consent counts only after a verified YES reply to one link-free confirmation text naming Spectrum Web Co, that the confirmation carries the provider opt-out token, that texts wait for the 08:00 to 20:00 Sydney window instead of dropping, that a STOP reply or provider unsubscribe at any point records the opt-out and no later booking clears it or sends to it, and that at most one confirmation goes out per 24 h with at most 3 unanswered in 30 days, removing the sms:recordConsent name and the old Two texts at most hint. Rewrite SMS provider setup step 1 to state the sender must be the dedicated number because an alphanumeric sender cannot receive YES and its opt-out expansion is a link, and state the inbound webhook registration is required for both YES and STOP with no key in the URL. Qualify QA script step 1 joining separately from the text link with after replying YES to the confirmation text. Keep the phase 39 live proof out of scope: note the dedicated number, credentials and webhook land in phase 39 SMS-01 to SMS-03, and record the between-deploy gap honestly where the hint is quoted.</action>
  <acceptance_criteria>MEETINGS-SETUP.md names no sms:recordConsent, carries no Two texts at most copy, states the dedicated-number sender requirement, requires the webhook for YES and STOP, and qualifies the text-link join with the YES reply.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'text this number once' MEETINGS-SETUP.md</automated>
    <fails_when>non-zero exit, or the reported count is 0</fails_when>
  </verify>
  <done>Operator setup truthfully describes the shipped consent flow end to end.</done>
</task>

<task type="auto">
  <name>Task 2: docs/ming consent copy with byte-exact quotes</name>
  <files>docs/ming/00-ming-brief.md, docs/ming/09-tools-slides-and-voice.md, docs/ming/26-meeting-invites.md, docs/ming/27-call-visuals.md, docs/ming/README.md</files>
  <read_first>CONTEXT D-14, D-06 with amendment A1 and D-18 file and line list; the current lines docs/ming/00 line 34, docs/ming/09 lines 73 75 89, docs/ming/26 line 21, docs/ming/27 line 35 and docs/ming/README.md line 35; PATTERNS gotcha 15 for the curly-apostrophe and name-removal checklist</read_first>
  <action>Change docs/ming/00-ming-brief.md line 34 to read has not confirmed by replying YES in its existing sentence. Rewrite the docs/ming/09-tools-slides-and-voice.md Text messages section to describe one link-free confirmation asking for YES then the meeting link after the reply with the 08:00 to 20:00 Sydney window and sticky STOP, quoting the D-14 hint string byte for byte with its curly apostrophe and quoting both confirmation variants with the send-time condition that the plan-only variant goes when at send time no pending meeting is still active. Update docs/ming/26-meeting-invites.md booking-time invite paragraph and Ming text lines to the confirmation-then-link flow, removing the sms:recordConsent name. Update docs/ming/27-call-visuals.md line 35 and docs/ming/README.md line 35 to the shipped consent behaviour. Keep every paragraph consistent with the code: fewer texts than the hint suggests in fail-closed cases, never more. Touch no other docs/ming file and no prompt or tool-schema content.</action>
  <acceptance_criteria>All five files describe confirmation-then-link with sticky STOP; quoted hints equal the D-14 string byte for byte; no stale hint, recordConsent name or Two texts at most copy remains outside .planning.</acceptance_criteria>
  <verify>
    <automated>grep -F -c 'text this number once' docs/ming/09-tools-slides-and-voice.md docs/ming/26-meeting-invites.md</automated>
    <fails_when>non-zero exit, or any file reports a count of 0</fails_when>
  </verify>
  <done>Knowledge docs match the shipped behaviour for the phase 38 recrawl.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Docs → operator setup in phase 39 | Wrong sender or webhook instructions break double opt-in live |
| docs/ming → Tavus knowledge recrawl in phase 38 | Ming speaks what the recrawled docs state |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-36-03-01 | Information disclosure | stale hint promising immediate link texts | low | mitigate | Docs quote the D-14 window and confirmation-first wording exactly; grep pins the stale Two texts at most copy to zero hits outside .planning |
| T-36-03-02 | Denial of service | operator configures an alphanumeric sender from stale docs | medium | mitigate | Setup step 1 requires the dedicated number and states an alphanumeric sender cannot receive YES per D-06; phase 39 SMS-01 proves it live |
| T-36-03-03 | Repudiation | Ming promises texts the code never sends | low | accept | Copy states the rule the gates enforce; fail-closed cases deliver fewer texts never more, documented in UI-SPEC Surface 1 Known limits |
| T-36-03-04 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
</threat_model>

<verification>
Targeted checks the executor runs: grep -F -c 'text this number once' MEETINGS-SETUP.md, then grep -F -c 'text this number once' docs/ming/09-tools-slides-and-voice.md docs/ming/26-meeting-invites.md, then grep -rF 'Two texts at most' MEETINGS-SETUP.md docs/ming/ with no match and grep -rF 'recordConsent' MEETINGS-SETUP.md docs/ming/ with no match. The orchestrator runs tsc, lint, the full suite and build between waves; the executor never runs gates.
</verification>

<success_criteria>
Operator and knowledge docs describe confirmation-then-link with sticky STOP and the dedicated sender; quoted strings byte-exact; stale copy fully gone; grep proofs pass.
</success_criteria>

<output>
Create `.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-03-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- MEETINGS-SETUP.md (modified): double opt-in consent section, dedicated-sender step 1, YES-and-STOP webhook requirement, YES-qualified QA step 1.
- docs/ming/00-ming-brief.md, docs/ming/09-tools-slides-and-voice.md, docs/ming/26-meeting-invites.md, docs/ming/27-call-visuals.md, docs/ming/README.md (modified): shipped consent copy with byte-exact hint and variant quotes.
- Interface consumed downstream: phase 38 recrawls these docs to Ming; phase 39 follows the setup section for SMS-01 to SMS-03.

## Hard boundaries

- No code, test or schema edits; copy only.
- No live provider calls, provisioning, recrawl, deploy or env changes.
- No new dependency.
- No price, date, effort or team size on any surface; the brand says SI never AI.
- Quoted strings stay byte-exact with plan 02 sources; never paraphrase a locked string.
