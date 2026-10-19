---
phase: aimee-33-v2-0-debt-closure
plan: aimee-33-04
type: execute
wave: 2
depends_on:
  - aimee-33-01
  - aimee-33-03
files_modified:
  - convex/draft.ts
  - convex/draft.test.ts
  - convex/schema.ts
  - convex/lib/draft.ts
  - lib/build-plan-pdf.tsx
  - app/api/tavus/tools/recall-hindsight/route.ts
  - app/api/tavus/tools/recall-hindsight/route.test.ts
  - .env.example
  - docs/ming/09-tools-slides-and-voice.md
autonomous: true
requirements:
  - DEBT-07
  - DEBT-08
must_haves:
  truths:
    - Every draft mutation storing visitor or model text cleans it itself with refusal parity, and the unused checklist mutation and field are gone including the readback and PDF lines, per D-17.
    - Hindsight recall resolves the meeting from either conversation id, derives the visitor tag with participantTag, sends tags with any_strict, and returns FAIL without calling Hindsight when no visitor resolves, with the address never logged, per D-14.
    - Recall stays dormant until the Hindsight env vars and a writer exist, documented as optional in the env example, per D-14.
  artifacts:
    - convex/draft.ts has no noteChecklist, PUBLIC_KEYS has no checklistProgress, and notePreference and observeScreen clean with refusal returns.
    - convex/schema.ts has no draft checklistProgress field.
    - lib/build-plan-pdf.tsx reads no checklistProgress through DraftCard.
    - recall-hindsight route sends the visitor tag with any_strict and fails closed without fetch.
    - convex visitor-tag lookup resolves both intro and voice conversation ids.
  key_links:
    - cleanBeat refusal returns to publicCard absence of preferredTimes and observedOnScreen.
    - participantTag email hash to the recall tags body and the any_strict match mode.
    - DraftCard shape to the build-plan PDF input type.
---

<objective>
Close the draft-card and Hindsight debt: every text-storing draft mutation cleans its own input, the dead checklist path is deleted end to end, and recall is scoped to the current visitor with a fail-closed dormant default. Purpose: no future caller can store uncleaned visitor text and no recall can leak across visitors. Output: the Convex draft cleanup with refusal tests and the tagged, fail-closed recall with its lookup, env and doc updates.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-CONTEXT.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-RESEARCH.md
@.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-PATTERNS.md
@convex/draft.ts
@convex/lib/draft.ts
@convex/lib/tavus.ts
@app/api/tavus/tools/recall-hindsight/route.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Self-cleaning draft mutations with checklist deletion</name>
  <files>convex/draft.ts, convex/draft.test.ts, convex/schema.ts, convex/lib/draft.ts, lib/build-plan-pdf.tsx</files>
  <read_first>CONTEXT D-17 deletion list with the build-plan-pdf implication and the captureBeat refusal analog; PATTERNS D-17 analogs for the noteChecklist lines, PUBLIC_KEYS, schema field, readback and PDF lines, and the confirmCard refusal test shape; the followup-preference and screen-observed routes that keep their own cleaning</read_first>
  <action>Delete the noteChecklist mutation with its test reference, remove checklistProgress from PUBLIC_KEYS, the schema and the DraftCard member with any readback or PDF line for it including the build-plan-pdf draft read, apply cleanBeat inside notePreference over windows and observeScreen over text returning ok false with reason on refusal mirroring captureBeat and confirmCard, and extend the draft tests with banned-text refusal cases for both mutations asserting publicCard gains no preferredTimes or observedOnScreen while the existing dashboard and Tuesday-afternoon cases still store. Keep the route-level cleaning untouched. Keep the live checklistProgress pure function in lib/discovery-checklist.ts and its calls in lib/build-plan-pdf.tsx at :12, :122 and :232 untouched; only the :94 draft.checklistProgress read goes.</action>
  <acceptance_criteria>Banned windows and observation text return ok false with reason and leave publicCard unchanged; clean windows and observations store as before; no noteChecklist mutation or checklistProgress member remains; the PDF input type compiles without the field.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/draft.test.ts</automated>
  </verify>
  <done>Draft mutations self-clean and the dead checklist path is deleted end to end.</done>
</task>

<task type="auto">
  <name>Task 2: Visitor-scoped fail-closed Hindsight recall</name>
  <files>convex/draft.ts, convex/draft.test.ts, app/api/tavus/tools/recall-hindsight/route.ts, app/api/tavus/tools/recall-hindsight/route.test.ts, .env.example, docs/ming/09-tools-slides-and-voice.md</files>
  <read_first>CONTEXT D-14 lookup, tagging, dormant and doc rules with the blank-safe env style; PATTERNS D-14 analogs for the voice-followup secret-guarded lookup, the meetingForVoice sibling query shape, participantTag determinism, the route test mock structure and the env comment lines</read_first>
  <action>Add the secret-guarded Convex visitor-tag lookup beside meetingForVoice resolving both intro and voice conversation ids through byConversation and returning the participantTag hash of the meeting email or null, resolve the tag in the recall route before any fetch and return the existing FAIL line without calling Hindsight when no visitor resolves, send tags with the tag and tags_match any_strict in the recall body while keeping the blank-safe env read and logging only name and error, reword the .env.example Hindsight comment to optional with recall dormant until a writer exists keeping values blank, add the visitor-tag clause to the docs/ming/09 recall sentence, and extend the tests for same-tag resolution through both conversation ids with determinism against participantTag, unknown-conversation null, wrong-secret rejection, no-fetch FAIL, and fetch-body tag with any_strict plus the surviving price refusal. Leave the memory writer out of scope.</action>
  <acceptance_criteria>Unresolvable conversations return FAIL with no fetch call; resolvable ones send the deterministic visitor tag with any_strict; the same email always derives the same tag through either conversation id; the address never appears in logs; recall stays dormant on blank env.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/draft.test.ts app/api/tavus/tools/recall-hindsight/route.test.ts</automated>
  </verify>
  <done>Recall scoped to the current visitor with fail-closed dormant behaviour proven.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Future tool callers → draft mutations | New writers could store uncleaned visitor or model text |
| conversation_id → visitor email → Hindsight tags | Visitor identity crosses into a shared memory bank query |
| Hindsight env → recall fetch | Missing credentials must fail closed, never unscoped |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-33-04-01 | Tampering | notePreference and observeScreen stored text | medium | mitigate | Mutation-side cleanBeat with refusal returns per D-17; route cleaning stays as the speech-UX gate |
| T-33-04-02 | Information disclosure | Hindsight recall across visitors | high | mitigate | Visitor tag with any_strict per D-14 blocks the shared-bank leak; unresolvable conversations never fetch |
| T-33-04-03 | Information disclosure | visitor address in tags or logs | high | mitigate | Only the participantTag hash leaves the server per D-14; the address is never logged |
| T-33-04-04 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run convex/draft.test.ts, then npx vitest run convex/draft.test.ts app/api/tavus/tools/recall-hindsight/route.test.ts. The orchestrator runs tsc, lint, the full suite, build and the harness between waves; the executor never runs gates.
</verification>

<success_criteria>
Draft mutations refuse banned text with publicCard unchanged and the checklist path fully deleted; recall proves same-tag determinism, any_strict bodies and no-fetch FAIL with blank-env dormancy.
</success_criteria>

<output>
Create `.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-04-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- convex/draft.ts (modified): self-cleaning notePreference and observeScreen, deleted noteChecklist, visitor-tag lookup beside meetingForVoice.
- convex/draft.test.ts (modified): refusal cases and lookup cases with determinism proof.
- convex/schema.ts and convex/lib/draft.ts (modified): checklistProgress removed from schema, card, readback and PDF lines.
- lib/build-plan-pdf.tsx (modified): no checklistProgress read through DraftCard.
- app/api/tavus/tools/recall-hindsight/route.ts and route.test.ts (modified): tagged any_strict recall with fail-closed tests.
- .env.example and docs/ming/09-tools-slides-and-voice.md (modified): optional Hindsight wording and visitor-tag clause.
- Interface consumed downstream: visitor-tag lookup name relied on by the recall route only; DraftCard shape relied on by the PDF input only.

## Hard boundaries

- No live Tavus, Daily, Resend, Mobile Message or Hindsight calls; recall tests stub fetch and Convex calls.
- No provisioning without --dry-run; no recrawl, deploy or provider writes of any kind.
- No new dependency.
