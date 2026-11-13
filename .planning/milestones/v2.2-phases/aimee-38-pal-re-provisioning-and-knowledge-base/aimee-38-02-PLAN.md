---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
plan: aimee-38-02
type: execute
wave: 2
depends_on:
  - aimee-38-01
files_modified: []
autonomous: true
requirements:
  - PROV-01
  - PROV-02
  - PROV-03
  - PROV-04
  - PROV-05
  - PROV-07
must_haves:
  truths:
    - The meet PAL p3d4964b89c3 is re-provisioned in place with the D-05 connector env and carries no layers.conferencing, per D-01, D-03 and D-11.
    - The stale README document d9-34c16767644f is deleted only after re-reading it by id and confirming document_name README and the Tavus delete endpoint, per D-09.
    - Every manifest slug plus the six chapters is status ready under swc-ming with no document outside the expected set, per D-10.
    - Meet --check (run after the README deletion and the readiness poll, because the documents row reports the README as drift until then) and voice --check --outbound (run after the voice in-place run with --outbound and the same Linear connector env as the meet run; the live voice PAL already carries that layer and keeping it is the D-05 resolution) each exit 0 with no DRIFT row, per D-11 and D-12. Both checks also receive TAVUS_FACE_ID=r16378524035 (a check never writes), and the meet check the printed TAVUS_CHAPTER_DOCUMENTS map, so the only row that may stay unknown is layers.knowledge_base, which the Tavus API does not report.
    - The voice PAL carries swc_prepare_voice_followup and no presentation or magic_canvas skill, per D-12.
  artifacts:
    - aimee-38-02-SUMMARY.md carries the redacted run outputs, the README deletion proof, the readiness table and both exit-0 check results with names and ids only.
  key_links:
    - Plan 01 baseline to these writes so every write has its preceding read-only proof, per D-11.
    - Meet --check exit 0 to the voice run so one profile completes at a time, per D-11.
---

<objective>
Re-provision both PALs in place, delete the stale README document, recrawl to readiness and prove both profiles clean with --check. Purpose: bring the live meet and voice PALs and the swc-ming knowledge base in line with the merged v2.2 code per D-03, D-09, D-10 and D-12. Output: the exit-0 checks, the deletion proof and the readiness table.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-CONTEXT.md
@.planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-SUMMARY.md
@MEETINGS-SETUP.md
@scripts/tavus-pal.mjs
@lib/tavus-drift.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Meet in-place run with the connector env</name>
  <files></files>
  <read_first>CONTEXT D-01, D-03, D-05, D-06, D-07 and D-11 lock the authorised scope, the in-place ids, the meet connector value, the secret path, SITE_URL and the one-profile-at-a-time order; scripts/tavus-pal.mjs main about line 1176 fixes the run shape that PATCHes the PAL, removes a live conferencing layer, deletes the superseded objectives set and prints TAVUS_CHAPTER_DOCUMENTS with the Next Convex lines; MEETINGS-SETUP.md TAVUS_CONNECTORS and --connector-add fixes the layers.mcp meaning of the variable</read_first>
  <action>In ONE shell invocation with set +x first, capture TAVUS_API_KEY and SITE_SERVER_SECRET from Sydney with env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 NAME into shell variables, then run node scripts/tavus-pal.mjs with TAVUS_PAL_ID=p3d4964b89c3, SITE_URL=https://www.spectrumweb.co, TAVUS_CONNECTORS set to the single Linear connector id cb-957c05c70ed8 with tools save_issue exactly as D-05 gives it, and no --skip-documents so the recrawl runs, printing only exit codes, ids and redacted rows and never the secret values, with no env or printenv call anywhere. Stop-and-return conditions that end this task with a checkpoint to the orchestrator instead of continuing: the connector no longer reports oauth_status linked; any response says the PAL has pending PAL Maker edits, since TAVUS_FORCE=1 is not authorised by D-01; any non-transient API error occurs, while a transient 5xx, 429 or 409 may be retried once because the script is idempotent. Keep the printed TAVUS_CHAPTER_DOCUMENTS slug to document_id map for plan 03 without altering it.</action>
  <acceptance_criteria>The meet run exits 0 with no --skip-documents; the live meet PAL shows no layers.conferencing; the printed chapter map holds the six slugs how-we-build, video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard; every stop condition above returns a checkpoint rather than proceeding.</acceptance_criteria>
  <verify>
    <automated>The same secret-scoped shell reads the live meet PAL (GET /v2/pals/p3d4964b89c3, printing only presence and ids) and shows no layers.conferencing username or allowlist, a layers.mcp of exactly connector cb-957c05c70ed8 with tool save_issue, and the swc_confirm_draft tool; the full --check waits for task 2 because the README document is still present until then and the documents row reports it as drift</automated>
    <fails_when>The run exits non-zero for a non-transient reason, the live read still shows a conferencing username or allowlist or a layers.mcp other than connector cb-957c05c70ed8 with tool save_issue, or any secret value appears in the output.</fails_when>
  </verify>
  <done>Meet PAL re-provisioned in place with the Linear connector and the recrawl started, per D-03 and D-05.</done>
</task>

<task type="auto">
  <name>Task 2: README deletion and bounded readiness poll</name>
  <files></files>
  <read_first>CONTEXT D-09 and D-10 lock the README id d9-34c16767644f, the re-read by id, the endpoint confirmation and the ready-set rule; MEETINGS-SETUP.md Ming's knowledge base fixes the manifest source at GET https://www.spectrumweb.co/ming/kb and the six chapter decks; scripts/tavus-pal.mjs upsertDocuments fixes the 409 still-processing and 429 recrawled-within-the-hour keep-existing behaviour</read_first>
  <action>Confirm the document delete endpoint and method against the Tavus documentation through the tavus-docs MCP or docs.tavus.io before the call, then in ONE shell invocation with set +x first and the Sydney-captured TAVUS_API_KEY in child env only, re-read GET /v2/documents/d9-34c16767644f and confirm document_name is README, then call DELETE https://tavusapi.com/v2/documents/d9-34c16767644f, printing only exit codes and ids. Stop-and-return conditions: the re-read shows any document_name other than README or any id other than d9-34c16767644f; the documentation gives any other endpoint or method; any document outside the expected set appears that is not the README. Then poll GET /v2/documents with tags swc-ming with a bounded timeout and a pause between reads until every manifest slug from GET https://www.spectrumweb.co/ming/kb plus the six chapters how-we-build, video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard shows status ready and no swc-ming document outside that expected set remains. Record the readiness table of document_name to status with names and ids only.</action>
  <acceptance_criteria>The README re-read confirms README before the delete; the delete exits 0; the poll ends with every manifest slug and all six chapters ready and no extra swc-ming document; any other document outside the set is reported, never deleted.</acceptance_criteria>
  <verify>
    <automated>The same secret-scoped shell runs node scripts/tavus-pal.mjs --check with the meet env of task 1, TAVUS_FACE_ID=r16378524035 and the TAVUS_CHAPTER_DOCUMENTS map the meet run printed, and exits 0 with no DRIFT row, so the documents, conferencing.username, conferencing.allowlist and layers.mcp.connectors rows are ok (layers.knowledge_base stays unknown because the API does not report it)</automated>
    <fails_when>The delete targeted any id other than d9-34c16767644f, the poll times out with any document not ready, an extra swc-ming document remains, or the check reports any DRIFT row.</fails_when>
  </verify>
  <done>Stale README gone by the authorised delete and the recrawled corpus fully ready, per D-09 and D-10.</done>
</task>

<task type="auto">
  <name>Task 3: Voice in-place run and outbound check</name>
  <files></files>
  <read_first>CONTEXT D-03, D-05, D-11 and D-12 lock the voice id, the voice connector rule (the same Linear connector, resolved after the 38-01 stop flag), the order after the meet check and the voice acceptance shape; scripts/tavus-pal.mjs main about line 1176 with --outbound fixes the voice run that skips presentations and Magic Canvas; MEETINGS-SETUP.md Voice follow-up fixes the swc_prepare_voice_followup native boolean consent contract the live tool must carry</read_first>
  <action>In ONE shell invocation with set +x first, capture TAVUS_API_KEY and SITE_SERVER_SECRET from Sydney with env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 NAME into shell variables, then run node scripts/tavus-pal.mjs --outbound with TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73, SITE_URL=https://www.spectrumweb.co, TAVUS_CONNECTORS set to the single Linear connector id cb-957c05c70ed8 with tools save_issue exactly as D-05 gives it for the voice run (the live voice PAL already carries that layer), printing only exit codes, ids and redacted rows and never the secret values, with no env or printenv call anywhere. Stop-and-return conditions that end this task with a checkpoint to the orchestrator instead of continuing: the live voice PAL carries any connector or tool other than cb-957c05c70ed8 with save_issue, since changing it needs the owner; any response says the PAL has pending PAL Maker edits; any non-transient API error occurs, while a transient 5xx, 429 or 409 may be retried once. Then read the live voice PAL and confirm it carries the swc_prepare_voice_followup tool and neither the presentation nor the magic_canvas skill, and that its layers.mcp is exactly that connector and tool, using the read-only Tavus calls.</action>
  <acceptance_criteria>The voice run exits 0; node scripts/tavus-pal.mjs --check --outbound with TAVUS_FACE_ID=r16378524035 exits 0 with no DRIFT row, the only unknown row being layers.knowledge_base; the live voice PAL carries swc_prepare_voice_followup with no presentation or magic_canvas skill and a layers.mcp of exactly connector cb-957c05c70ed8 with tool save_issue.</acceptance_criteria>
  <verify>
    <automated>The same secret-scoped shell runs node scripts/tavus-pal.mjs --check --outbound with TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73, TAVUS_FACE_ID=r16378524035 and the same Linear TAVUS_CONNECTORS as the run and exits 0 with no DRIFT row, so the tools, skills.attached and layers.mcp.connectors rows are ok</automated>
    <fails_when>The run exits non-zero, any DRIFT row remains, or the live voice layers.mcp differs from connector cb-957c05c70ed8 with tool save_issue.</fails_when>
  </verify>
  <done>Voice PAL re-provisioned in place and proven clean against the outbound oracle, per D-11 and D-12.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Executor → Tavus PAL write API | In-place PATCH is one-way with no rollback beyond the baseline |
| Executor → Tavus document API | A delete removes a knowledge document permanently |
| Convex env → child process env | Sydney secrets cross into the shell only as unscanned variables |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-38-04 | Elevation of privilege | Write outside the D-01 owner scope such as TAVUS_FORCE=1, a second document delete, a PAL create or a Tavus conversation | high | mitigate | Every task names its stop-and-return conditions; pending Maker edits, a non-README document and any conversation or preview stop for the owner per D-01 and D-11 |
| T-38-05 | Tampering | Wrong-target write to a PAL id other than p3d4964b89c3 or p59f24f7ac73 | high | mitigate | Exact PAL ids are pinned in each action per D-03; the post-write --check against the same id proves the target per D-12 |
| T-38-06 | Information disclosure | TAVUS_API_KEY or SITE_SERVER_SECRET in run output or SUMMARY | high | mitigate | Single-shell capture with set +x, no env or printenv, child-only env, output limited to exit codes, ids and redacted rows per D-06; verifies fail on any secret in output |
</threat_model>

<verification>
Executor runs the meet in-place run and the live PAL read after task 1, the README re-read plus delete plus bounded readiness poll then meet --check exit 0 after task 2, and the voice in-place run then --check --outbound exit 0 plus the live tool and skill reads after task 3. The orchestrator additionally confirms one profile completed at a time per D-11 and that no file outside the SUMMARY changed. The executor never runs builds, tests or lint.
</verification>

<success_criteria>
Meet PAL re-provisioned with no conferencing layer; README deleted by the authorised call only; every manifest slug and all six chapters ready with no extra swc-ming document; both --check commands exit 0 with no DRIFT row; voice PAL carries the voice tool with no presentation or Magic Canvas skill.
</success_criteria>

<output>
Create `.planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- aimee-38-02-SUMMARY.md (new): redacted meet and voice run outputs, the TAVUS_CHAPTER_DOCUMENTS map passed to plan 03, the README deletion proof, the document readiness table and both exit-0 check results with names and ids only.
- Interface consumed downstream: plan 03 writes the chapter map to Sydney Convex and cites these check results in the PROV-01 to PROV-05 and PROV-07 closing evidence.
