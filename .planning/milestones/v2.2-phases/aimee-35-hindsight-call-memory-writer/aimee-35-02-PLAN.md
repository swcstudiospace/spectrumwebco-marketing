---
phase: aimee-35-hindsight-call-memory-writer
plan: aimee-35-02
type: execute
wave: 2
depends_on:
  - aimee-35-01
files_modified:
  - app/api/tavus/tools/recall-hindsight/route.ts
  - app/api/tavus/tools/recall-hindsight/route.test.ts
  - convex/draft.ts
  - convex/draft.test.ts
  - scripts/convex-env.mjs
  - .env.example
  - MEETINGS-SETUP.md
  - docs/ming/09-tools-slides-and-voice.md
autonomous: true
requirements:
  - FIX-05
  - FIX-06
must_haves:
  truths:
    - The recall route reads banks and config from the shared helper, fails closed without a fetch when dormant or memory is off, keeps only results whose tags include the requested tag, and still speaks the existing FAIL line on every failure, per D-08, D-09 and D-13.
    - A failed recall logs console.error hindsight recall failed with { id, reason } from the closed set only, where id is the meeting id from visitorTag, per D-08 and D-10.
    - draft:visitorTag returns { tag, id } and null when TAVUS_MEMORY is off, per D-08.
    - HINDSIGHT_API_URL and HINDSIGHT_API_KEY are synced by the convex env script, documented as optional in both Vercel and Convex with blank dormant, and the Hindsight call-memory section in MEETINGS-SETUP.md plus the one-sentence tools-doc addition describe the banks, tag, document_id, switch and expected status_404 before the first write, per D-14.
  artifacts:
    - app/api/tavus/tools/recall-hindsight/route.ts imports HINDSIGHT_BANKS, hindsightConfig and recallNotes with meeting-id recall logging.
    - convex/draft.ts visitorTag returns { tag, id } with the memory gate after the secret guard.
    - scripts/convex-env.mjs KEYS lists both Hindsight names; .env.example carries the D-14 comment with blank values.
  key_links:
    - visitorTag { tag, id } to the recall route log id and the recallNotes tag argument.
    - memoryOff in visitorTag and memory:notes keeping write and recall dormant together.
    - shared HINDSIGHT_BANKS single-sourcing the route while scripts/tavus-pal.mjs keeps its literal enum.
---

<objective>
Move the recall route onto the shared helper with meeting-id failure logging and the memory gate, return the meeting id from visitorTag, and document the env and behaviour. Purpose: close the recall half of FIX-05 and FIX-06 so off means off everywhere, failures are observable without leaking visitor data, and operators know which two names to set. Output: the route and visitorTag changes with extended tests, the env sync entries, and the setup plus tools-doc additions.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-CONTEXT.md
@.planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-RESEARCH.md
@.planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-PATTERNS.md
@.planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-VALIDATION.md
@.planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-PLAN.md
@convex/lib/hindsight.ts
@convex/draft.ts
@app/api/tavus/tools/recall-hindsight/route.ts
</context>

<tasks>

<task type="tracer">
  <name>Tracer: end-to-end gated recall, one path only</name>
  <files>convex/draft.ts, app/api/tavus/tools/recall-hindsight/route.ts, app/api/tavus/tools/recall-hindsight/route.test.ts</files>
  <read_first>CONTEXT D-08, D-09 and D-13; PATTERNS convex/draft.ts visitorTag analog with the memoryOff placement and id shape, recall route itself analog with the import, loadTool and log-style changes, route test itself analog with the { tag, id } mock and tagged fixtures; convex/draft.ts:228-236 visitorTag and :219-226 meetingForVoice id shape; route.ts:1-2 imports and :39-53 tool flow; plan 01 HINDSIGHT_BANKS, hindsightConfig and recallNotes signatures</read_first>
  <action>In convex/draft.ts extend the import to memoryOff plus participantTag, return null right after guard when memoryOff, and return tag plus id from the resolved meeting. In the recall route delete the local BANKS and recallHindsight, import HINDSIGHT_BANKS plus hindsightConfig plus recallNotes from the shared helper through the existing @/convex/lib alias style, type the visitor load as { tag, id } or null, return the existing FAIL line without a fetch when config is null, call recallNotes per bank with config, bank, query and tag, log hindsight recall failed with { id from found.value.id, reason } once on ok false, and keep the cleanBeat pass before speaking. Update the route test default mock to { tag swc-fixture-tag, id meet1 }, give every success fixture tags holding the requested tag, and prove one bank path where a tagged fake result is spoken through cleanBeat while an untagged result is not.</action>
  <acceptance_criteria>With a tagged fake Hindsight result the route speaks the cleaned note; with config blank it speaks FAIL with zero fetches; with TAVUS_MEMORY off visitorTag is null and the route speaks FAIL with zero fetches; a result without tags is never spoken.</acceptance_criteria>
  <verify>
    <automated>npx vitest run app/api/tavus/tools/recall-hindsight/route.test.ts convex/draft.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>The single gated recall path works end to end from visitorTag to spoken note and is committed.</done>
</task>

<task type="auto">
  <name>Task 2: Recall failure logging, tag filter and visitorTag cases</name>
  <files>app/api/tavus/tools/recall-hindsight/route.test.ts, convex/draft.test.ts</files>
  <read_first>CONTEXT D-08, D-10 and D-13; PATTERNS route test new-cases list plus console-spy analog, draft test ref-type plus toMatchObject plus id-assertion plus off-case analogs; convex/draft.test.ts:39 ref type, :42-44 beforeEach, :404-414 and :416-447 visitor cases; lib/meetings-attendee.test.ts:336-354 log-leak assertion shape</read_first>
  <action>In the route test add cases proving a recall 500 logs hindsight recall failed with { id meet1, reason status_500 } while the visitor still hears FAIL, a rejected fetch named AbortError logs timeout, a non-JSON body logs bad_response, a result carrying another visitor tag is not spoken, and dormant config, null visitor and empty results log nothing, with JSON-stringified log calls containing neither the tag nor the query nor any note text. In convex/draft.test.ts change the visitorTag ref type to { tag, id } or null, convert the tag equality to toMatchObject plus an id assertion with both conversation ids resolving to the same id, change the later cross-meeting equality to compare tag only, keep the no-@ assertion, and add a TAVUS_MEMORY off case returning null with the env reset in beforeEach.</action>
  <acceptance_criteria>A 500, a timeout and bad JSON each log { id, reason } with FAIL still spoken; wrong-tag and untagged results stay silent; dormant, null-visitor and empty paths log nothing and leak nothing; visitorTag carries the meeting id and is null when memory is off.</acceptance_criteria>
  <verify>
    <automated>npx vitest run app/api/tavus/tools/recall-hindsight/route.test.ts convex/draft.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>Recall logging, filtering and visitor identity proven with no leakage.</done>
</task>

<task type="auto">
  <name>Task 3: Env sync entries and call-memory docs</name>
  <files>scripts/convex-env.mjs, .env.example, MEETINGS-SETUP.md, docs/ming/09-tools-slides-and-voice.md</files>
  <read_first>CONTEXT D-14; PATTERNS scripts/convex-env.mjs, .env.example, MEETINGS-SETUP.md and docs/ming/09 analogs; scripts/convex-env.mjs:4-15 KEYS; .env.example:62-64 Hindsight comment; MEETINGS-SETUP.md:119-120 TAVUS_MEMORY section and :161-168 env block; docs/ming/09-tools-slides-and-voice.md:136 memory paragraph; RESEARCH Retain call context string and Pitfall 4</read_first>
  <action>Append HINDSIGHT_API_URL and HINDSIGHT_API_KEY after TAVUS_MEMORY in KEYS in scripts/convex-env.mjs. Reword only the .env.example Hindsight comment to the D-14 wording that both names are optional, set in Vercel for recall and in Convex for the post-call writer, with blank keeping both dormant, leaving both values blank. In MEETINGS-SETUP.md add a Hindsight call memory section right after the TAVUS_MEMORY section naming the written beats, the two banks, the participant tag, document_id call-<meetingId>, that off stops writer and recall, the two log lines with { id, reason }, and that status_404 before the first write is expected; extend the Convex env block with the two npx convex env set lines noting both names are also set in Vercel for recall. In docs/ming/09-tools-slides-and-voice.md append one sentence to the memory paragraph stating that after an intro call the card notes are written to the swc-customer-communication and swc-solutions-architect banks under the same hashed tag.</action>
  <acceptance_criteria>lib/env-example.test.ts passes with both names listed and blank; MEETINGS-SETUP.md contains a Hindsight call memory section naming both banks, the tag, the document_id shape, the off behaviour, both log lines and the expected 404; the tools doc names both banks under the same hashed tag with no price, date, effort or team-size wording.</acceptance_criteria>
  <verify>
    <automated>npx vitest run lib/env-example.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>Env sync and docs complete with names-only secrets.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Tavus tool call → recall-hindsight route | Conversation id and query arrive from the voice provider and resolve to a visitor tag |
| Hindsight recall → room speech | Extracted facts cross back toward speech through cleanBeat |
| Docs and env examples → operators | Secret names cross into versioned docs and must stay names only |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-35-02-01 | Information disclosure | recallNotes tag filter | high | mitigate | Server any_strict stays primary per D-13; results without the requested tag dropped fail-closed; route test pins wrong-tag silence |
| T-35-02-02 | Information disclosure | hindsight recall logging | high | mitigate | Log carries only { id, reason } per D-10 with the meeting id from visitorTag; never email, tag, query, bank or text |
| T-35-02-03 | Information disclosure | visitorTag email handling | medium | mitigate | Email stays inside the secret-guarded query per D-06; the route sees tag and id only |
| T-35-02-04 | Tampering | recalled text to speech | medium | mitigate | Recall output keeps the existing cleanBeat pass; the FAIL line is unchanged |
| T-35-02-05 | Information disclosure | env docs | low | mitigate | .env.example values stay blank and MEETINGS-SETUP.md names only; secrets live in Convex and Vercel env |
| T-35-02-06 | Denial of service | recall latency | low | accept | 4 s abort with two-result cap unchanged; failures speak FAIL without retry |
| T-35-02-07 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered and package.json with lockfile stay unchanged |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run app/api/tavus/tools/recall-hindsight/route.test.ts convex/draft.test.ts, then npx vitest run lib/env-example.test.ts. The orchestrator runs tsc, lint, the full suite and build after the wave; the executor never runs gates. No prompt or tool-schema change ships here, so the PAL dry runs are unaffected and FIX-08 re-checks them in phase 37.
</verification>

<success_criteria>
Gated recall proven end to end with tag filtering; failure logging with meeting id and no leakage proven; visitorTag id shape and off gate proven; env names synced and docs naming banks, tag, document_id, switch and expected 404; targeted suites green.
</success_criteria>

<output>
Create `.planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- app/api/tavus/tools/recall-hindsight/route.ts (modified): shared-helper recall with HINDSIGHT_BANKS, hindsightConfig, recallNotes and meeting-id logging.
- app/api/tavus/tools/recall-hindsight/route.test.ts (modified): gated path, failure-logging, filter and no-log cases.
- convex/draft.ts (modified): visitorTag returning { tag, id } with the memoryOff gate after guard.
- convex/draft.test.ts (modified): id assertions, tag-only cross-meeting equality, memory-off case.
- convex/lib/tavus.test.ts (modified in plan 01; extended here only if the memoryOff case was deferred there): exact-off semantics.
- scripts/convex-env.mjs (modified): KEYS gains HINDSIGHT_API_URL and HINDSIGHT_API_KEY.
- .env.example (modified): D-14 comment reword with blank values.
- MEETINGS-SETUP.md (modified): Hindsight call memory section plus Convex env lines.
- docs/ming/09-tools-slides-and-voice.md (modified): one sentence on post-call bank writes.
- Interface consumed downstream: none; this plan closes the phase surface for the phase 37 gate and the CALL-07 live check in phase 40.

## Hard boundaries

- No live Hindsight, Tavus, Daily, Resend or Mobile Message calls; all Hindsight traffic stays behind the stubbed fetch.
- No provisioning without --dry-run; no recrawl, deploy, env sets or provider writes of any kind.
- No new dependency; package.json and the lockfile stay unchanged.
- Never touch .mcp.json, SUPABASE-*.md, convex/_generated/ or supabase/migrations/; never run npx convex codegen.
- Secrets by name only in docs and logs; no price, date, effort or team-size wording on any touched surface; the brand says SI.
- Tests prove behaviour, never source text.
