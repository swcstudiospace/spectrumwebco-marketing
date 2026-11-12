---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
plan: aimee-38-01
type: execute
wave: 1
depends_on: []
files_modified: []
autonomous: true
requirements:
  - PROV-05
  - PROV-06
  - PROV-07
must_haves:
  truths:
    - The checked-out tree equals origin/main for tracked files outside .planning/ and the Vercel production deployment is still READY before any write, per D-02.
    - TAVUS_API_KEY and SITE_SERVER_SECRET are captured from Sydney Convex loyal-scorpion-703 into child-process env only, never echoed or written, per D-06, without using CONVEX_DEPLOY_KEY.
    - Both --check runs execute read-only with the per-profile TAVUS_CONNECTORS of D-05 and the connector reads oauth_status linked, per D-05 and D-07.
    - A redacted baseline of both --check outputs plus the live PAL summary with no prompt text and no secret is recorded, per D-04.
  artifacts:
    - aimee-38-01-SUMMARY.md carries the entry-gate proof, the redacted check rows and the baseline inventory with names and ids only.
  key_links:
    - Baseline --check output to the plan 02 write order so no write runs without its read-only proof, per D-11.
---

<objective>
Re-confirm the phase 38 entry gate and prove the credential path end to end with zero provider writes. Purpose: guarantee the tree and production deployment still match the gated state of D-02 and that the secret capture plus both --check oracles work before plan 02 writes anything. Output: the gate proof and the redacted baseline that D-04 requires.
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
@MEETINGS-SETUP.md
@scripts/tavus-pal.mjs
@lib/tavus-drift.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Entry-gate re-confirmation</name>
  <files></files>
  <read_first>CONTEXT D-02 locks the gate shape: tracked tree equals origin/main outside .planning/ and the production deployment is still READY; MEETINGS-SETUP.md Pre-provisioning gate gives the npm run preflight meaning the gate re-confirms rather than re-runs</read_first>
  <action>Confirm the checked-out commit is 302895c or a descendant whose only tracked differences to origin/main are under .planning/ by running git diff --stat origin/main and reading its output, and confirm the Vercel production deployment dpl_36F3LJkttWAmAHyjJyAeCwF8SLkT is still READY via the deployment read the operator runbook uses. Per D-02, docs-only changes under .planning/ or to MEETINGS-SETUP.md need no second npm run preflight, while any other tracked change stops the run and returns a checkpoint to the orchestrator instead of proceeding. This task performs no provider write and runs no Tavus, Convex env set, conversation or preview command. Record the commit hash, the empty diff statement and the deployment status as names and ids only.</action>
  <acceptance_criteria>git diff --stat origin/main shows no tracked change outside .planning/; the production deployment reads READY; any other tracked change stops the run with a checkpoint instead of continuing.</acceptance_criteria>
  <verify>
    <automated>git diff --stat origin/main</automated>
    <fails_when>The output names any tracked file outside .planning/, or the command exits non-zero.</fails_when>
  </verify>
  <done>The gate of D-02 is re-confirmed on the current checkout with evidence recorded.</done>
</task>

<task type="auto">
  <name>Task 2: Zero-write tracer of secrets, both checks, connector and inventory</name>
  <files></files>
  <read_first>CONTEXT D-04, D-05, D-06 and D-07 lock the baseline contents, the per-profile TAVUS_CONNECTORS values, the Sydney-only secret capture and the SITE_URL value; scripts/tavus-pal.mjs checkDrift about line 1271 and lib/tavus-drift.ts diffPal fix the real --check row names pal_name, system_prompt, greeting, disclosure_type, verbal_disclosure, visual_disclosure, default_face_id, document_tags, conferencing.username, conferencing.allowlist, objectives_id, objectives, guardrails, tools, skills.attached, tts.pronunciation_dictionary, documents and layers.mcp.connectors; MEETINGS-SETUP.md Checking the live PAL confirms --check is GET-only</read_first>
  <action>In ONE shell invocation per run, with set +x first, capture TAVUS_API_KEY and SITE_SERVER_SECRET from Sydney with env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 NAME into shell variables, then run the child with those variables plus SITE_URL=https://www.spectrumweb.co in its environment only, printing only exit codes, ids and redacted check rows and never the secret values, with no env or printenv call anywhere. Run node scripts/tavus-pal.mjs --check with TAVUS_PAL_ID=p3d4964b89c3 and TAVUS_CONNECTORS set to the single Linear connector id cb-957c05c70ed8 with tools save_issue exactly as D-05 gives it, and node scripts/tavus-pal.mjs --check --outbound with TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 and TAVUS_CONNECTORS unset. In the same secret-scoped shell shape, read GET /v2/connectors/cb-957c05c70ed8 and record oauth_status, read GET /v2/documents with tags swc-ming and record each document_name, document_id and status, and read both PAL payloads recording ids, tool ids, document ids, layers present, skill names and updated_at. Stop-and-return conditions that end this task with a checkpoint to the orchestrator instead of continuing: the connector reports anything other than oauth_status linked; the live voice PAL carries a layers.mcp; any Tavus response reports pending PAL Maker edits; any non-transient API error occurs. A transient 5xx, 429 or 409 may be retried once. Record the redacted baseline with no system prompt text and no secret per D-04.</action>
  <acceptance_criteria>Both --check commands ran read-only with the D-05 connector values; the connector reads linked; the document inventory lists all 38 swc-ming names with ids and statuses; the baseline holds check rows plus the live PAL summary with no prompt text and no secret; every stop condition above returns a checkpoint rather than proceeding.</acceptance_criteria>
  <verify>
    <automated>node scripts/tavus-pal.mjs --check with the meet env from the secret-scoped shell prints one ok, DRIFT or ? line per drift row and a summary line of the shape meet PAL p3d4964b89c3 with drift, ok and unknown counts</automated>
    <fails_when>The command exits non-zero for a reason other than reported drift, or any secret value appears in the output.</fails_when>
  </verify>
  <done>Credential path proven end to end with zero writes and the D-04 baseline recorded for plan 02.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Convex env → child process env | Sydney secrets cross into the shell only as unscanned variables |
| Tavus API → recorded baseline | Live payloads cross into SUMMARY artifacts that must stay redacted |
| Executor → provider APIs | Every call in this plan must stay GET-only |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-38-01 | Information disclosure | TAVUS_API_KEY and SITE_SERVER_SECRET in shell output or SUMMARY | high | mitigate | Single-shell capture with set +x, no env or printenv, child-only env, output limited to exit codes, ids and redacted rows per D-06; task 2 verify fails on any secret in output |
| T-38-02 | Tampering | Wrong-target Convex read via default Virginia prod instead of Sydney | medium | mitigate | Every Convex CLI call carries --deployment loyal-scorpion-703 and env -u CONVEX_DEPLOY_KEY per D-06 and D-08; CONVEX_DEPLOY_KEY from .env.vercel-prod is never used |
| T-38-03 | Elevation of privilege | Action outside the D-01 owner scope such as a Tavus conversation, preview, TAVUS_FORCE=1 or any write | high | mitigate | Both tasks are read-only by construction; the action text names the stop-and-return conditions and the executor stops for anything outside D-01 |
</threat_model>

<verification>
Executor runs git diff --stat origin/main after task 1 and both --check commands plus the connector and document reads inside the secret-scoped shell after task 2. The orchestrator additionally confirms no provider write occurred and the SUMMARY carries names and ids only. The executor never runs builds, tests or lint.
</verification>

<success_criteria>
Entry gate re-confirmed with commit, diff and deployment evidence; secrets captured Sydney-only with nothing echoed; both --check baselines, the linked connector status and the 38-document inventory recorded redacted; plan 02 has its read-only proof.
</success_criteria>

<output>
Create `.planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- aimee-38-01-SUMMARY.md (new): entry-gate proof, redacted meet and voice --check rows, linked connector status, 38-document inventory and the D-04 live PAL summary with names and ids only.
- Interface consumed downstream: plan 02 depends on this baseline and the proven secret path; plan 03 cites its check rows in the closing evidence.
