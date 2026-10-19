---
phase: aimee-37-voice-consent-payload-and-pre-provisioning-gate
plan: aimee-37-01
type: execute
wave: 1
depends_on: []
files_modified:
  - app/api/tavus/tools/voice-followup/route.test.ts
  - lib/tavus-drift.ts
  - lib/tavus-drift.test.ts
  - .planning/REQUIREMENTS.md
  - .planning/ROADMAP.md
  - MEETINGS-SETUP.md
autonomous: true
requirements:
  - FIX-01
must_haves:
  truths:
    - The authored voice tool template plus argument consent true, rendered by the documented exact-placeholder rule, yields native true, which the route forwards to voice:startVoice with the voiceReady reply, per D-04 and D-06.
    - Rendered string, missing and false consent each return ok false with reason consent and the voiceConsent line, with no convexCall, per D-05 and D-06.
    - The types drift row reports ok for a matching type map, drift when live consent is typed string, unknown when a live property has no string type, and ok for a tool with no typed parameter, per D-08.
    - REQUIREMENTS.md line 19 and ROADMAP.md line 137 carry the corrected FIX-01 parenthetical stating the exact placeholder renders as the native boolean, per D-07.
    - MEETINGS-SETUP.md names declared parameter types in the per-tool check paragraph and states the documented rendering rule with the tool-delivery docs link in the voice paragraph, per D-07 and D-08.
  artifacts:
    - app/api/tavus/tools/voice-followup/route.test.ts carries a shared authoredVoiceTool helper, a test-local renderer, one accept case and five refusal cases, with the existing pinning assertions unchanged.
    - lib/tavus-drift.ts carries the sixth tools.<name>.types row plus updated comparison comments.
    - lib/tavus-drift.test.ts carries the two types entries in FIELDS and in the unknown list, plus drift, unknown and parameterless types cases.
  key_links:
    - Authored body_template through the test renderer into POST bodies into the route strict check.
    - Authored parameter types through the types row into --check output.
---

<objective>
Prove FIX-01 without changing the payload: the authored consent template already delivers a native boolean, the route already refuses everything else, --check learns to notice a live re-typing, and the planning wording stops contradicting the template. Purpose: close audit F6 at code level so phase 38 can provision the voice tool as authored. Output: the render-to-route test, the types drift row with tests, and the corrected wording in REQUIREMENTS.md, ROADMAP.md and MEETINGS-SETUP.md. Per D-01 this is code before any live step; per the orchestrator ruling D-07 is approved as a factual correction, so no confirmation task is needed.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-CONTEXT.md
@.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-RESEARCH.md
@.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-PATTERNS.md
@.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-VALIDATION.md
@app/api/tavus/tools/voice-followup/route.test.ts
@lib/tavus-drift.ts
@lib/tavus-drift.test.ts
@MEETINGS-SETUP.md
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Render-to-route proof that the authored template delivers native true</name>
  <files>app/api/tavus/tools/voice-followup/route.test.ts</files>
  <read_first>CONTEXT D-04, D-05 and D-06; PATTERNS route.test.ts section with the imports, request builder, accept and refusal mirrors and the AST block; RESEARCH Pattern 1 renderer; the current AST eval lines 192-241 of the test file</read_first>
  <action>Lift the inline AST evaluation into a describe-local authoredVoiceTool helper used by both the existing pinning test and the new cases, keeping the pinning toMatchObject and no-default assertions byte-identical per planner gotcha 6 and keeping the local const path with no new path import. Add a test-local renderer with a comment citing the Tavus tool-delivery page that maps an exact single placeholder to the native value, a placeholder inside a longer string to String(value), non-string template values through unchanged, and tavus_conversation_id from the system values, with a dropMissing flag controlling verbatim versus dropped output for absent keys. Render the authored delivery api body_template with tavus_conversation_id conv1, then POST each rendered body with convexCall mocked: consent true must produce the voiceReady reply with the query plus the voice:startVoice action carrying consent true, mirroring the existing forward table; string true, false, yes, a verbatim placeholder and a dropped key must each produce the consent refusal with no convexCall, mirroring the existing refusal table with the existing-room mock so a leak is visible. scripts/tavus-pal.mjs and the route stay unchanged per D-04 and D-05; no live call per D-02; no new dependency per D-03.</action>
  <acceptance_criteria>True renders to native true and reaches voice:startVoice with the voiceReady reply; the five refusal renders each return reason consent with no convexCall; the pinning test still asserts the exact template, boolean type, required consent and no default; no import added to the file.</acceptance_criteria>
  <verify>
    <automated>npx vitest run app/api/tavus/tools/voice-followup/route.test.ts</automated>
    <fails_when>non-zero exit, or a failing test count in the summary line</fails_when>
  </verify>
  <done>Template-to-route path proven end to end with the script and route untouched.</done>
</task>

<task type="auto">
  <name>Task 2: Declared-parameter-types drift row in --check</name>
  <files>lib/tavus-drift.ts, lib/tavus-drift.test.ts</files>
  <read_first>CONTEXT D-08; PATTERNS tavus-drift sections with the oneToolRows analog, the helper shapes, the fixture helpers and the planner gotchas 1 to 5; RESEARCH Pattern 2; the current rows, helpers and comments in lib/tavus-drift.ts lines 1-172</read_first>
  <action>In oneToolRows add a sixth row named tools dot name dot types directly after the required row, built only from the existing compare, unknown, set, show and isStringList helpers with no new compare helper. Build sorted name colon type pairs for every authored property whose declared type is a string, covering boolean and array types alike rather than string-typed parameters only. Compare only declared names the live payload carries, leaving missing and extra names to the parameters row so one rename cannot drift twice, per binding gotcha 2. Report unknown when the live properties value is not a plain object or when any property in the live properties object lacks a string type, per D-08; report ok with none on both sides when neither side declares a typed parameter, mirroring the parameters idiom. Narrow the unknown-typed AuthoredTool parameters properties value with typeof and Array checks under strict TS and no any. Update the comparison comment block, the Five definition rows comment to six, and the AuthoredTool parameters doc comment to name the declared types. In the test file insert the two types fields after each required entry in both FIELDS and the unknown list so field order and the liveTools null unknown case hold per gotcha 1; add the boolean consent property to the shared recap fixture on both sides through toolBodies and extend the reworded-properties reset object with the same consent entry; add cases where live consent typed string drifts with the expected and live pair text, where a deleted live property type is unknown with no drift, and where a local parameterless tool copy is ok with none on both sides without touching the shared FIELDS. No new dependency per D-03.</action>
  <acceptance_criteria>Matching type maps are ok in field order; live consent as string drifts; an untyped live property is unknown with hasDrift false; a parameterless tool is ok; liveTools null still yields unknown types rows; tsc-clean narrowing with no any.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/tavus-drift.test.ts</automated>
    <fails_when>non-zero exit, or a failing test count in the summary line</fails_when>
  </verify>
  <done>--check notices the one live re-typing that would break consent, with unknown-never-drift intact.</done>
</task>

<task type="auto">
  <name>Task 3: Corrected FIX-01 wording in planning docs and MEETINGS-SETUP.md</name>
  <files>.planning/REQUIREMENTS.md, .planning/ROADMAP.md, MEETINGS-SETUP.md</files>
  <read_first>CONTEXT D-07 exact replacement strings; PATTERNS docs section with the exact current strings at REQUIREMENTS.md line 19 and ROADMAP.md line 137; MEETINGS-SETUP.md lines 89-91 check paragraph and lines 267-271 voice paragraph</read_first>
  <action>Apply the two exact replacements specified in CONTEXT D-07 to the FIX-01 parentheticals, approved as a factual correction per the orchestrator ruling so the requirement outcome is unchanged and no confirmation task is needed. In MEETINGS-SETUP.md extend the per-tool comparison sentence in the Checking the live PAL section with the declared parameter types while keeping the unknown-never-drift wording style. In the Voice follow-up section replace the sentence claiming the template must remain native boolean with a statement of the documented exact-placeholder rule, the tool-delivery docs URL, and a pointer to the new render-to-route cases in the voice route test, keeping the sentence that live delivery stays unproven until CALL-05.</action>
  <acceptance_criteria>REQUIREMENTS.md and ROADMAP.md each contain the fragment Tavus renders as the argument with the exact-placeholder parenthetical; MEETINGS-SETUP.md contains the tool-delivery docs reference and a declared-parameter-types sentence in the check paragraph.</acceptance_criteria>
  <verify>
    <automated>grep -F 'Tavus renders as the argument' .planning/REQUIREMENTS.md .planning/ROADMAP.md</automated>
    <fails_when>non-zero exit, meaning the corrected fragment is absent from either file</fails_when>
    <automated>grep -F 'llm-tool-delivery' MEETINGS-SETUP.md</automated>
    <fails_when>non-zero exit, meaning the docs link is absent from the voice section</fails_when>
  </verify>
  <done>Planning wording matches the authored template; the verifier cannot fail SC1 against the unchanged template.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Tavus LLM argument → body_template render → voice route | Model-supplied consent value crosses from provider delivery into the route |
| Live PAL payload → --check comparison | Operator-edited tool schema crosses into drift detection |
| Planning docs → verifier | Wording crosses into acceptance judgment |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-37-01-01 | Spoofing / Elevation | voice tool body_template | medium | mitigate | Keep the exact single placeholder per D-04; the literal-true forgery stays rejected; the pinned template assertion plus the render test catch a regression (ASVS L1 V5) |
| T-37-01-02 | Tampering | voice route consent check | medium | mitigate | Strict identity check against true with no coercion in the route and the Convex boolean validator; refusal tables pin every non-true shape (ASVS L1 V5) |
| T-37-01-03 | Tampering | live tool schema drift | medium | mitigate | types row flags a live re-typing of consent as drift so --check fails before provisioning (ASVS L1 V4) |
| T-37-01-04 | Spoofing | unauthenticated tool POST | high | mitigate | authorised() gate before body parsing is unchanged and already tested; this plan adds no auth surface (ASVS L1 V2) |
| T-37-01-SC | Tampering | npm installs | low | accept | No package-manager installs in this plan per D-03, so the legitimacy gate does not trigger |
</threat_model>

<verification>
Targeted suites the executor runs per task: npx vitest run app/api/tavus/tools/voice-followup/route.test.ts, then npx vitest run lib/tavus-drift.test.ts, then the two wording greps. The orchestrator runs tsc, lint, the full suite and build between waves; the executor runs no gates in this plan.
</verification>

<success_criteria>
Render-to-route proof green with script and route untouched; types row green with order and unknown invariants intact; corrected parenthetical present in both planning files and the docs link plus types sentence present in MEETINGS-SETUP.md.
</success_criteria>

<output>
Create `.planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- app/api/tavus/tools/voice-followup/route.test.ts (modified): shared authoredVoiceTool AST helper, test-local exact-placeholder renderer, one accept case and five refusal cases through the real POST handler.
- lib/tavus-drift.ts (modified): sixth per-tool row tools.<name>.types comparing declared name:type pairs, with updated comparison comments.
- lib/tavus-drift.test.ts (modified): consent boolean in the shared recap fixture, types entries in FIELDS and the unknown list, drift/unknown/parameterless types cases.
- .planning/REQUIREMENTS.md, .planning/ROADMAP.md, MEETINGS-SETUP.md (modified): corrected FIX-01 parentheticals, declared-types check sentence, documented-rule voice paragraph with docs link.
- Interface consumed downstream: the types row shape relied on by phase 38 PROV-05 --check runs; no shared edits with plan 02 except MEETINGS-SETUP.md, which is why plan 02 runs in wave 2.

## Hard boundaries

- No live Tavus, Daily, Resend, Mobile Message or Hindsight calls; scripts/tavus-pal.mjs runs only under the existing test AST idiom, never imported or executed.
- scripts/tavus-pal.mjs, the voice route, readToolBody and convex/voice.ts do not change.
- No new dependency.
- Never touch .mcp.json, SUPABASE-*.md, convex/_generated/ or supabase/migrations/.
