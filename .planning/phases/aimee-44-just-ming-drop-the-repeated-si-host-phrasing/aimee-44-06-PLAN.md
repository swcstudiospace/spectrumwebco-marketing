---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: aimee-44-06
type: execute
wave: 2
depends_on:
  - aimee-44-01
  - aimee-44-02
  - aimee-44-03
  - aimee-44-04
  - aimee-44-05
files_modified: []
autonomous: true
requirements:
  - WORD-03
must_haves:
  truths:
    - The operator runs only after the code PR merged and deployed to production, in a separate session from plans 01 to 05, per the entry gate.
    - Both PALs are re-provisioned in place and the swc-ming documents recrawled under the owner authorisation with the phase-38 secret handling, connector rule and stop conditions, per D-01 and D-09.
    - Both prompts stay strictly under 5,000 tokens at run time and every disclosure field is unchanged on the live PALs, per D-02, D-07 and D-08.
    - The merge ships under the D-10 PR rule before this plan runs, and the phase-40 grader listens for the disclosure before the greeting, per D-10 and D-12.
  artifacts:
    - aimee-44-06-SUMMARY.md carries the entry-gate proof, the redacted run outputs, the readiness table and both exit-0 check results with names and ids only.
  key_links:
    - The merged production tree to the recrawl, since the documents are read from the production ming/kb endpoint.
    - The meet check exit 0 to the voice run, so one profile completes at a time.
---

<objective>
Re-provision both PALs in place and recrawl the swc-ming knowledge base so the Ming-only wording reaches live calls, then prove both profiles clean. Purpose: close WORD-03 by putting the merged wording live under the same authorised operator path phase 38 used. Output: the exit-0 checks, the readiness table and the redacted record.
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
@.planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-CONTEXT.md
@.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-04-SUMMARY.md
@.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-05-SUMMARY.md
@MEETINGS-SETUP.md
@scripts/tavus-pal.mjs
@lib/tavus-drift.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Read-only entry gate on merged production</name>
  <files></files>
  <read_first>CONTEXT D-09 locks the authorised scope to the phase-38 shape with the deploy first since the recrawl reads production, and the aimee-38 CONTEXT D-02, D-04 and D-10 lock the origin-main equality proof, the redacted baseline rule and the manifest source at the production ming/kb endpoint</read_first>
  <action>Confirm without any write that the checked-out tree equals origin/main outside planning records, that the production deployment serving the site is READY, and that the production ming/kb endpoint already serves the new Ming-only knowledge text from plans 01 to 05, then record a redacted baseline of both live PALs with ids, tool ids, document ids, layers present, skill names and updated_at only and no system prompt text and no secret. Then run both read-only check commands against the live PALs and record their output as the pre-write baseline. Stop-and-return conditions that end this task with a checkpoint to the orchestrator instead of continuing: the tree differs from origin/main outside planning records, production is not READY, production still serves the old host-restating text, or any code change beyond the five merged plans is present. Do not run any write, conversation, preview, email, text or deploy in this task. In later tasks, run only the writes Tasks 2 and 3 authorise (the in-place PAL updates and the recrawl, with their id assertions). No task in this plan runs a conversation, preview, email, text or deploy.</action>
  <acceptance_criteria>Tree equality, READY production and new KB text are all confirmed and recorded; the redacted baseline of both PALs is on record; any other state returns a checkpoint rather than proceeding.</acceptance_criteria>
  <verify>
    <automated>The same read-only shell shows the tree-equality proof, the READY production proof and the new-text proof from production, all recorded with names and ids only</automated>
    <fails_when>Any proof is missing, the production text still restates the host wording, or any secret value appears in the output.</fails_when>
  </verify>
  <done>Entry gate proven on merged production with the redacted baseline recorded, per D-09.</done>
</task>

<task type="auto">
  <name>Task 2: Meet in-place run with the connector env and recrawl</name>
  <files></files>
  <read_first>CONTEXT D-09 locks the meet PAL id, the Linear connector value, the Sydney secret path and the no-skip-documents recrawl, and the aimee-38 CONTEXT D-03, D-05, D-06, D-07, D-10 and D-11 lock the in-place ids, the oauth linked read, the child-env-only secret capture, the production SITE_URL and the one-profile-at-a-time order with the bounded readiness poll</read_first>
  <action>In ONE shell invocation with set +x first, capture TAVUS_API_KEY and SITE_SERVER_SECRET from Sydney with env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 NAME into shell variables, then set TAVUS_PAL_ID=p3d4964b89c3 in the child environment only and assert it is non-empty and equals p3d4964b89c3, failing closed with no write when the assertion fails since the script falls back to POST /v2/pals CREATE when the id is empty. Then GET /v2/pals/p3d4964b89c3 and confirm pal_name is Ming Chen - Spectrum Web Co Solutions Architect before any write, read the Linear connector to confirm oauth linked status, then run node scripts/tavus-pal.mjs with that child env, SITE_URL https://www.spectrumweb.co, TAVUS_CONNECTORS set to the single Linear connector id cb-957c05c70ed8 with tools save_issue exactly as the connector rule gives it, and no --skip-documents so the recrawl of the amended documents runs, passing no TAVUS_FACE_ID to this write run since the face id belongs only to read-only check runs, printing only exit codes, ids and redacted rows and never the secret values, with no env or printenv call anywhere. Then poll the swc-ming documents with a bounded timeout and a pause between reads until every manifest slug plus the six chapters is status ready with no document outside the expected set. Stop-and-return conditions that end this task with a checkpoint to the orchestrator instead of continuing: the id assertion fails, the pre-write pal_name does not match, the connector no longer reports oauth linked, the PAL reports pending Maker edits since forcing them is not authorised, any document outside the expected set appears, or any non-transient non-zero exit. A transient 5xx, 429 or 409 may be retried once because the script is idempotent.</action>
  <acceptance_criteria>The id assertion passed and the pre-write GET matched the meet pal_name; the meet run exits 0 with no --skip-documents; the live meet PAL carries the Solutions Architect wording with the trailing sentence and disclosure fields unchanged; every manifest slug and all six chapters are ready with no extra swc-ming document; every stop condition above returns a checkpoint rather than proceeding.</acceptance_criteria>
  <verify>
    <automated>The same secret-scoped shell runs node scripts/tavus-pal.mjs --check with the meet env of this task, TAVUS_FACE_ID=r16378524035 and the printed chapter map, and exits 0 with no DRIFT row, so the documents, conferencing, layers.mcp.connectors and prompt rows are ok with layers.knowledge_base the only row allowed unknown because the Tavus API does not report it</automated>
    <fails_when>The run exits non-zero for a non-transient reason, the live read shows a layers.mcp other than connector cb-957c05c70ed8 with tool save_issue, any extra swc-ming document remains, the check reports any DRIFT row, or any secret value appears in the output.</fails_when>
  </verify>
  <done>Meet PAL re-provisioned in place with the recrawled Ming-only corpus ready, per D-09.</done>
</task>

<task type="auto">
  <name>Task 3: Voice in-place run, outbound check and records</name>
  <files></files>
  <read_first>CONTEXT D-09 locks the voice PAL id and the same Linear connector for the voice run, and the aimee-38 CONTEXT D-11, D-12 and D-14 lock the order after the meet check, the --check --outbound oracle with the TAVUS_FACE_ID row, and the names-and-ids-only record rule with the key-shaped-string grep</read_first>
  <action>In ONE shell invocation with set +x first, capture TAVUS_API_KEY and SITE_SERVER_SECRET from Sydney with env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 NAME into shell variables, then set TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 in the child environment only and assert it is non-empty and equals p59f24f7ac73, failing closed with no write when the assertion fails since the script falls back to POST /v2/pals CREATE when the id is empty. Then GET /v2/pals/p59f24f7ac73 and confirm pal_name is Ming Chen - Spectrum Web Co Voice Architect before any write, then run node scripts/tavus-pal.mjs --outbound with that child env, SITE_URL https://www.spectrumweb.co and TAVUS_CONNECTORS set to the single Linear connector id cb-957c05c70ed8 with tools save_issue, passing no TAVUS_FACE_ID to this write run since the face id belongs only to read-only check runs, printing only exit codes, ids and redacted rows and never the secret values, with no env or printenv call anywhere. Stop-and-return conditions that end this task with a checkpoint to the orchestrator instead of continuing: the id assertion fails, the pre-write pal_name does not match, the live voice PAL carries any connector or tool other than that single Linear connector with save_issue, the PAL reports pending Maker edits, or any non-transient non-zero exit. Then write the SUMMARY with the entry-gate proof, the redacted run outputs, the readiness table and both exit-0 check results carrying names and non-secret ids only, and grep every record this plan wrote for key-shaped strings expecting no match. Do not run any conversation, preview, email, text or deploy.</action>
  <acceptance_criteria>The id assertion passed and the pre-write GET matched the voice pal_name; the voice run exits 0; the outbound check exits 0 with no DRIFT row; the live voice PAL carries the voice tool with the single Linear connector; the SUMMARY holds names and ids only with the secret grep empty.</acceptance_criteria>
  <verify>
    <automated>The same secret-scoped shell runs node scripts/tavus-pal.mjs --check --outbound with the voice env of this task and TAVUS_FACE_ID=r16378524035 and exits 0 with no DRIFT row, so the tools, skills.attached and layers.mcp.connectors rows are ok, and an independent read of the live voice PAL shows the system prompt contains the Solutions Architect who hosts intro calls, no longer contains the SI Solutions Architect (Super Intelligence) who hosts, still contains If asked whether you are a person, and disclosure_type, verbal_disclosure and visual_disclosure are unchanged</automated>
    <fails_when>The run exits non-zero, any DRIFT row remains, the live voice layers.mcp differs from connector cb-957c05c70ed8 with tool save_issue, the prompt still contains the SI identity phrase or lost the trailing sentence, any disclosure field changed, or any secret value appears in the output.</fails_when>
  </verify>
  <done>Voice PAL re-provisioned in place and proven clean with the redacted record complete, per D-09.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Executor → Tavus PAL write API | In-place PATCH is one-way with no rollback beyond the baseline |
| Executor → Tavus document API | The recrawl touches every swc-ming knowledge document |
| Convex env → child process env | Sydney secrets cross into the shell only as unscanned variables |
| Records → repo history | The SUMMARY persists whatever the executor prints |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-44-12 | Elevation of privilege | Provider write outside the owner authorisation such as a PAL create, a document delete, TAVUS_FORCE=1, a conversation, preview, email, text or deploy | high | mitigate | Every task names its stop-and-return conditions and forbids unauthorised writes; task 1 gates on merged production before any write, per D-09 |
| T-44-13 | Tampering | Wrong-target write from an empty or wrong PAL id falling back to POST /v2/pals CREATE, or a recrawl against a non-production host | high | mitigate | Each write shell sets its exact PAL id in the child env, asserts it is non-empty and equals the p3d4964b89c3 or p59f24f7ac73 literal with fail-closed before any write, GETs the target PAL by that id and confirms the meet or voice pal_name first, passes no TAVUS_FACE_ID to writes, and proves the target with the post-write --check against the same id |
| T-44-14 | Information disclosure | TAVUS_API_KEY, SITE_SERVER_SECRET, email address or phone number reaching a record | high | mitigate | Single-shell capture with set +x, no env or printenv, child-only env, output limited to exit codes, ids and redacted rows; records carry names and ids only with a key-shaped-string grep expecting empty |
</threat_model>

<verification>
Executor runs the read-only entry-gate proofs and redacted baseline after task 1, the id assertion plus pre-write pal_name GET plus meet in-place run with the recrawl then the bounded readiness poll then meet --check exit 0 after task 2, and the id assertion plus pre-write pal_name GET plus voice in-place run then --check --outbound exit 0 plus the live subtractive-identity and disclosure reads after task 3. The orchestrator additionally confirms one profile completed at a time, that no file outside the SUMMARY changed, and that the D-10 PR rule held before this plan ran. The executor never runs builds, tests or lint.
</verification>

<success_criteria>
Entry gate proven on merged production; each write ran only after its id assertion and pal_name match with no TAVUS_FACE_ID on writes; meet PAL re-provisioned with the recrawled corpus fully ready and no extra document; both --check commands exit 0 with no DRIFT row; the live PALs show the subtractive identity wording with the trailing sentence and disclosure fields unchanged; records hold names and ids only.
</success_criteria>

<output>
Create `.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-06-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- aimee-44-06-SUMMARY.md (new): entry-gate proof, redacted meet and voice run outputs, document readiness table and both exit-0 check results with names and ids only.
- Interface consumed downstream: phase 40 grades the live call with the disclosure heard before the greeting per D-12; no product file changes in this plan.
