---
phase: aimee-35-hindsight-call-memory-writer
plan: aimee-35-01
type: execute
wave: 1
depends_on: []
files_modified:
  - convex/lib/hindsight.ts
  - convex/lib/hindsight.test.ts
  - convex/memory.ts
  - convex/memory.test.ts
  - convex/lib/tavus.ts
  - convex/lib/tavus.test.ts
  - convex/meetings.ts
  - convex/meetings.test.ts
autonomous: true
requirements:
  - FIX-05
  - FIX-06
must_haves:
  truths:
    - After an intro call ends, that call's draft-card beats, cleaned by cleanBeat with email-bearing beats dropped whole, are POSTed once per surviving bank to /v1/default/banks/<bank>/memories with tags [participantTag(email)], document_id call-<meetingId> and timestamp unset, per D-03, D-04 and D-05.
    - With TAVUS_MEMORY=off, or a missing or blank HINDSIGHT_API_URL or HINDSIGHT_API_KEY, zero Hindsight fetches happen and nothing logs, per D-07.
    - Meet first transcription_ready schedules exactly one memory:remember; a duplicate transcription_ready and the voice branch schedule none, per D-01 and D-02.
    - A failed retain logs console.error hindsight retain failed with { id, reason } from the closed set only, retries once after RETAIN_RETRY_MS on transient reasons only, never throws, never patches the meeting, and the webhook recap and attendee sends never wait on it, per D-10, D-11 and D-12.
    - A fake-Hindsight round trip proves tag scoping: recallNotes with one visitor tag returns only that visitor's note, another visitor's tag returns only theirs, and a stranger tag returns null, per D-06 and D-13.
  artifacts:
    - convex/lib/hindsight.ts carries HINDSIGHT_BANKS, hindsightConfig, callNotes, retainNotes, recallNotes and failureReason.
    - convex/memory.ts carries internalQuery notes and internalAction remember with RETAIN_RETRY_MS.
    - convex/meetings.ts carries the ref.remember entry and the first-arrival schedule in the meet transcription_ready branch.
  key_links:
    - scheduler runAfter from tavusEvent to memory:remember with { id } and optional attempt.
    - participantTag(email) computed inside memory:notes to tags [tag] on the retain body.
    - document_id call-<meetingId> making retain an upsert across retries and duplicates.
---

<objective>
Build the shared Hindsight helper and the post-call writer: cleaned draft-card beats retained under the visitor tag from a Convex scheduled action, with closed-set failure logging, one transient retry, and a memory switch that keeps everything dormant. Purpose: give recall something visitor-scoped to read without ever blocking the recap or the attendee sends. Output: the new helper and memory modules with unit and convex-test suites, the memoryOff helper, and the tavusEvent schedule.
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
@convex/lib/tavus.ts
@convex/lib/draft.ts
@convex/meetings.ts
@app/api/tavus/tools/recall-hindsight/route.ts
</context>

<tasks>

<task type="tracer">
  <name>Tracer: end-to-end intro-call note retain, one path only</name>
  <files>convex/lib/hindsight.ts, convex/memory.ts, convex/meetings.ts, convex/memory.test.ts</files>
  <read_first>CONTEXT D-01, D-03, D-04, D-05 and D-06; PATTERNS convex/lib/hindsight.ts Analog A lines 11-13 shape plus Analog B timeout mapping, convex/memory.ts header plus internalQuery plus internalAction plus self-reschedule analogs, convex/meetings.ts ref table plus schedule-from-mutation plus insertion-point analogs; RESEARCH Retain call and The writer code examples; convex/meetings.ts:31-47 ref table and :642-653 meet transcription_ready branch; convex/lib/draft.ts:19,130-135 cleanBeat</read_first>
  <action>Create convex/lib/hindsight.ts with HINDSIGHT_BANKS moved verbatim from the recall route plus the HindsightBank tuple-plus-type, hindsightConfig with the blank-safe trim and trailing-slash strip returning null when either value is missing, callNotes per D-03 and D-04, retainNotes POSTing base/v1/default/banks/bank/memories with Bearer key, JSON items [{ content, context Spectrum Web Co intro call notes, tags [tag], document_id, timestamp unset }], synchronous with AbortSignal.timeout(60_000) and never throwing, and failureReason mapping a Response to status_code, TimeoutError or AbortError to timeout and anything else to network. Create convex/memory.ts importing builders from ./lib/fn with internalQuery notes returning null when memoryOff or no meeting or no email or callNotes empty else { tag from participantTag, items }, and internalAction remember taking { id, attempt optional } that returns null when config is null or notes are null, else retainNotes per item with document_id call-id, logging hindsight retain failed with { id, reason } per failed bank, rescheduling once after RETAIN_RETRY_MS of 5 minutes only when a transient reason failed and attempt is 0, and never patching or throwing. In convex/meetings.ts add remember as the last ref entry with makeFunctionReference action shape { id, attempt optional } to null for memory:remember, and after the patch line in the meet transcription_ready branch add the first-arrival schedule runAfter(0, ref.remember, { id }) guarded by !meeting.transcript, leaving the voice branch untouched. Cover with convex/memory.test.ts seeding one meeting with goal, constraints, candidateArchitecture, firstSlice, openQuestion and confirmed beats plus splitA and observedOnScreen decoys, stubbing fetch to record calls, driving meet transcription_ready then finishAllScheduledFunctions, and asserting one POST per surviving bank with Bearer auth, tags carrying participantTag of the seed email, document_id call-<id>, timestamp unset, and no @ and no visitor name anywhere in the bodies.</action>
  <acceptance_criteria>Seeded intro meeting first transcription_ready plus finishAllScheduledFunctions produces one POST per surviving bank with Authorization Bearer, items[0].tags equal to participantTag of the seed email, items[0].document_id equal to call-<meetingId>, items[0].timestamp equal to unset, and request bodies containing no @ and no visitor name; splitA and observedOnScreen text never leaves.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/memory.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>The single happy path works end to end from transcription_ready to a correctly shaped retain POST and is committed.</done>
</task>

<task type="auto">
  <name>Task 2: Note builder purity, recall helper and memory switch</name>
  <files>convex/lib/hindsight.ts, convex/lib/hindsight.test.ts, convex/lib/tavus.ts, convex/lib/tavus.test.ts</files>
  <read_first>CONTEXT D-03, D-04, D-07, D-09 and D-13; PATTERNS convex/lib/hindsight.ts Analog A recallNotes adaptation with the tags-includes-tag filter and Analog C builder shape, convex/lib/tavus.ts memoryOff analog; convex/lib/draft.ts:3-4 BEATS tuple-plus-type idiom; convex/lib/tavus.test.ts:73-79 and :111-116 participant_tags cases; app/api/tavus/tools/recall-hindsight/route.ts:7,15,17,20 recall shape</read_first>
  <action>Finish callNotes so swc-customer-communication keeps cleaned goal, constraints, openQuestion and confirmed beats under the Notes from an intro call header and swc-solutions-architect keeps candidateArchitecture and firstSlice under the Architecture notes header, each beat through cleanBeat with TEXT_MAX where blocked or empty drops the beat and any beat matching the D-04 email shape drops whole, a bank with no surviving beat yields no item, and an empty draft yields an empty array. Add recallNotes(config, bank, query, tag) keeping the 4 s AbortController, the query with types world and experience plus tags [tag] and tags_match any_strict, the two-result and 500-character caps, the tags-includes-tag keep rule dropping results without tags, typed results of ok true with text or null versus ok false with reason where unparseable JSON maps to bad_response, and empty to ok true null. In convex/lib/tavus.ts add memoryOff beside tavusReady and voiceReady with exact-match off semantics and replace both inline TAVUS_MEMORY checks at the participant_tags sites. Cover with convex/lib/hindsight.test.ts asserting the bank split, banned empty and email-bearing beats dropped, empty draft to empty array, no BANNED match in headers or output, failureReason for a 503 Response and TimeoutError and AbortError and plain TypeError to network, and hindsightConfig null for blank env; extend convex/lib/tavus.test.ts with a direct memoryOff case where only exact off is true.</action>
  <acceptance_criteria>callNotes maps beats to the two banks, drops banned, empty and email-bearing beats whole, returns empty array for an empty draft, and emits no BANNED match; recallNotes sends any_strict, keeps only tag-matching results, caps two results at 500 characters, and maps bad JSON to bad_response; memoryOff is true only for exact off and both participant_tags sites use it.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/lib/hindsight.test.ts convex/lib/tavus.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>Builder, recall helper and switch proven at unit level with no BANNED leakage.</done>
</task>

<task type="auto">
  <name>Task 3: Failure logging, single retry, dormancy and schedule guards</name>
  <files>convex/memory.test.ts, convex/meetings.test.ts</files>
  <read_first>CONTEXT D-07, D-10, D-11 and D-12; PATTERNS convex/memory.test.ts glob plus harness plus seed plus log-leak analogs, convex/meetings.test.ts glob and beforeEach analogs; RESEARCH Pitfalls 1 and 3; convex/meetings.test.ts:9-12 glob, :148 stub fallback and :159-171 beforeEach; convex/meetings.test.ts:188 finishAllScheduledFunctions usage</read_first>
  <action>In convex/memory.test.ts add cases proving a retain 503 logs exactly hindsight retain failed with { id, reason status_503 } and schedules one retry after RETAIN_RETRY_MS while a 401 logs and schedules none, a TimeoutError maps to timeout, TAVUS_MEMORY off and separately blank URL or blank key produce zero Hindsight fetches and zero error logs, a duplicate transcription_ready and a voice-branch transcription_ready schedule no write by counting Hindsight calls after finishAllScheduledFunctions, tavusEvent returns its recap decision with zero Hindsight fetches before scheduled functions run and a failing or hanging Hindsight leaves recap fields untouched while the scheduled action resolves null, a fake-Hindsight round trip with seeded Ada and Grace meetings where retain stores per bank document_id content and tags and recall returns only tag-intersecting items shows Ada tag recalling only Ada note and Grace tag only Grace note and a stranger tag null, and every serialised error-log call contains no email, tag, bank, URL, query or note text. In convex/meetings.test.ts add ./memory.ts to the module glob and delete HINDSIGHT_API_URL and HINDSIGHT_API_KEY in beforeEach beside the existing deletes, keeping the 500 stub fallback. Set RETAIN_RETRY_MS transient set to timeout, network, status_408, status_429 and status_5xx with the retry re-reading the meeting through notes so config and switch are re-checked.</action>
  <acceptance_criteria>A 503 logs status_503 with one retry and a 401 logs with none; memory off and blank env fetch nothing and log nothing; duplicate and voice events schedule nothing; recap decision returns before any Hindsight fetch and recap fields survive Hindsight failure; Ada and Grace round trip isolates by tag with stranger null; serialised logs carry no email, tag, bank, URL, query or note text.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/memory.test.ts convex/meetings.test.ts</automated>
    <fails_when>non-zero exit, or 0 passed in the summary line</fails_when>
  </verify>
  <done>FIX-06 logging, retry and non-blocking proven with schedule guards and no log leakage.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Tavus webhook → meetings:tavusEvent | Transcription event arrives from the conferencing provider and fans out to a scheduled write |
| Convex action → Hindsight retain | Cleaned note text crosses to an external memory service under a visitor tag |
| Draft card → callNotes | Beats including personal or banned-shaped text cross into the writer |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-35-01-01 | Information disclosure | retainNotes tags | high | mitigate | Tags are exactly [participantTag(email)] computed inside memory:notes; recall uses any_strict plus the client tags-includes-tag filter per D-06 and D-13; never observation_scopes shared |
| T-35-01-02 | Information disclosure | hindsight retain logging | high | mitigate | Log carries only { id, reason } from the closed set per D-10; never body, message, URL, bank, tag, query, email or note text; log-leak test pins it |
| T-35-01-03 | Information disclosure | callNotes content | high | mitigate | Only the six D-03 beats leave Convex; each passes cleanBeat and the email-shape drop per D-04; name, phone, company, topic, transcript and recap analysis never read |
| T-35-01-04 | Tampering | banned content via memory | medium | mitigate | cleanBeat with BANNED on the write side per D-04; recall side keeps its cleanBeat in plan 02 |
| T-35-01-05 | Denial of service | retain retry | medium | mitigate | At most one retry per call after RETAIN_RETRY_MS on transient reasons only per D-11; document_id upsert prevents duplicates |
| T-35-01-06 | Information disclosure | email in action args | low | mitigate | Tag computed in memory:notes per D-06; the action receives { id, attempt } only |
| T-35-01-07 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered and package.json with lockfile stay unchanged |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run convex/memory.test.ts, then npx vitest run convex/lib/hindsight.test.ts convex/lib/tavus.test.ts, then npx vitest run convex/memory.test.ts convex/meetings.test.ts. The orchestrator runs tsc, lint, the full suite and build between waves; the executor never runs gates. No prompt or tool-schema change ships here, so the PAL dry runs are unaffected and FIX-08 re-checks them in phase 37.
</verification>

<success_criteria>
Retain POST shape proven end to end with tag, document_id and unset timestamp; builder purity, switch dormancy, exact log shape, single transient retry, non-blocking recap and tag-isolated round trip proven; targeted suites green.
</success_criteria>

<output>
Create `.planning/phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- convex/lib/hindsight.ts (new): HINDSIGHT_BANKS, HindsightBank, hindsightConfig, callNotes, retainNotes, recallNotes, failureReason, HindsightFailure, RETAIN-adjacent transient helper.
- convex/lib/hindsight.test.ts (new): builder split, cleaning, email drop, reason mapping and config dormancy cases.
- convex/memory.ts (new): internalQuery notes, internalAction remember, RETAIN_RETRY_MS.
- convex/memory.test.ts (new): writer shape, dormancy, scheduling guards, logging, retry, non-blocking and round-trip cases.
- convex/lib/tavus.ts (modified): memoryOff helper used at both participant_tags sites.
- convex/meetings.ts (modified): ref.remember entry and first-arrival schedule in the meet transcription_ready branch.
- convex/meetings.test.ts (modified): memory.ts glob entry and HINDSIGHT_* env reset.
- Interface consumed downstream: plan 02 imports HINDSIGHT_BANKS, hindsightConfig and recallNotes in the recall route; no shared edits in the same wave.

## Hard boundaries

- No live Hindsight, Tavus, Daily, Resend or Mobile Message calls; all Hindsight traffic stays behind the stubbed fetch with an in-memory fake.
- No provisioning without --dry-run; no recrawl, deploy, env sets or provider writes of any kind.
- No new dependency; package.json and the lockfile stay unchanged.
- Never touch .mcp.json, SUPABASE-*.md, convex/_generated/ or supabase/migrations/; never run npx convex codegen.
- No price, date, effort or team-size wording on any touched surface; the brand says SI.
- Tests prove behaviour, never source text.
