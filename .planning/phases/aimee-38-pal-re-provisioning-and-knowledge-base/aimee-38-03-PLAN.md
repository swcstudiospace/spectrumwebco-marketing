---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
plan: aimee-38-03
type: execute
wave: 3
depends_on:
  - aimee-38-02
files_modified:
  - MEETINGS-SETUP.md
autonomous: true
requirements:
  - PROV-01
  - PROV-02
  - PROV-03
  - PROV-04
  - PROV-05
  - PROV-06
  - PROV-07
must_haves:
  truths:
    - Sydney Convex loyal-scorpion-703 holds TAVUS_CHAPTER_DOCUMENTS equal to the meet run map with TAVUS_PAL_ID, TAVUS_OUTBOUND_PAL_ID and TAVUS_FACE_ID confirmed and the secrets only named, per D-08.
    - MEETINGS-SETUP.md Production ids carries the 2026-10-14 provisioning facts and the phase-38-sets line is replaced by the outcome, per D-14.
    - The secret-pattern grep over every changed file comes back empty, per D-14.
    - The closing evidence maps each of PROV-01 to PROV-07 to its proof, per D-12 and D-14.
  artifacts:
    - Sydney Convex env TAVUS_CHAPTER_DOCUMENTS set from the meet run map and read back equal.
    - MEETINGS-SETUP.md carries the updated Production ids section with names and non-secret ids only.
    - aimee-38-03-SUMMARY.md carries the Convex read-back, the docs diff note, the empty grep proof and the PROV-01 to PROV-07 evidence map.
  key_links:
    - Plan 02 chapter map to the Sydney env write so Convex points at the provisioned documents.
    - Exit-0 checks and read-backs to the per-requirement evidence so PROV-01 to PROV-07 close on proof.
---

<objective>
Point Sydney Convex at the provisioned chapter documents, record the outcome in the operator doc and close the evidence for PROV-01 to PROV-07. Purpose: finish the cutover state per D-08 and leave the redacted records per D-14 that phases 40 to 42 grade against. Output: the Convex read-back, the MEETINGS-SETUP.md update and the evidence map.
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
@.planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-SUMMARY.md
@MEETINGS-SETUP.md
@scripts/tavus-pal.mjs
@lib/tavus-drift.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Sydney Convex chapter-documents write and read-back</name>
  <files></files>
  <read_first>CONTEXT D-01, D-08 and D-11 lock the authorised env name, the Sydney deployment target and the order after both exit-0 checks; MEETINGS-SETUP.md Cutting over to a new PAL fixes the --deployment loyal-scorpion-703 shape because the default --prod is Virginia; the plan 02 SUMMARY fixes the exact TAVUS_CHAPTER_DOCUMENTS map the meet run printed</read_first>
  <action>Take the TAVUS_CHAPTER_DOCUMENTS slug to document_id map from the plan 02 SUMMARY exactly as the meet run printed it, covering the six slugs how-we-build, video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard, and set it with env -u CONVEX_DEPLOY_KEY npx --no-install convex env set --deployment loyal-scorpion-703 TAVUS_CHAPTER_DOCUMENTS plus the map value, then read it back with env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 TAVUS_CHAPTER_DOCUMENTS and compare the two strings byte for byte. In the same Sydney-targeted shape confirm TAVUS_PAL_ID reads p3d4964b89c3, TAVUS_OUTBOUND_PAL_ID reads p59f24f7ac73 and TAVUS_FACE_ID reads r16378524035, and confirm TAVUS_API_KEY and SITE_SERVER_SECRET are set by name only without printing any value. Stop-and-return conditions that end this task with a checkpoint to the orchestrator instead of continuing: the map is missing or covers anything other than the six slugs; any Convex call names an env name outside D-08; any call targets a deployment other than loyal-scorpion-703. Record names and ids only, never a secret value.</action>
  <acceptance_criteria>The set exits 0; the read-back equals the meet run map byte for byte; the three id reads match the provisioned PALs and face; the two secrets are confirmed by name only.</acceptance_criteria>
  <verify>
    <automated>env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 TAVUS_CHAPTER_DOCUMENTS prints the map that matches the plan 02 SUMMARY value</automated>
    <fails_when>The command exits non-zero, the value differs by any byte, or any secret value appears in the output.</fails_when>
  </verify>
  <done>Sydney Convex points at the provisioned chapter documents with the read-back proof, per D-08.</done>
</task>

<task type="auto">
  <name>Task 2: Operator doc update, secret grep and closing evidence</name>
  <files>MEETINGS-SETUP.md</files>
  <read_first>CONTEXT D-02, D-12 and D-14 lock the docs-only no-preflight rule, the --check oracle and the names-and-ids record rule with the empty secret grep; MEETINGS-SETUP.md Production ids (2026-10-10) fixes the section this task updates and the phase-38-sets line it replaces</read_first>
  <action>In MEETINGS-SETUP.md Production ids, add the 2026-10-14 provisioning facts with names and non-secret ids only: the in-place update of meet PAL p3d4964b89c3 and voice PAL p59f24f7ac73, the deleted README document id d9-34c16767644f, the six chapter slugs with their document ids, the Sydney TAVUS_CHAPTER_DOCUMENTS read-back outcome, both --check exit-0 results with their ok counts, and the linked Linear connector id cb-957c05c70ed8 with save_issue carried by both the meet PAL and the voice PAL (the voice PAL already carried it, so the in-place run keeps it per D-05; whether it should stay is an open owner question), and replace the line that says phase 38 sets TAVUS_CHAPTER_DOCUMENTS with the outcome it set. Touch no runbook command, no venue description and no other section. Then grep every file this phase changed for key-shaped strings, namely sk- and tvs- prefixes, long hex or base64 tokens and the x-site-key value, and require the grep to come back empty. Then record the closing evidence mapping each of PROV-01 to PROV-07 to its proof: PROV-01 to the meet run plus the conferencing.username and conferencing.allowlist ok rows, PROV-02 to the voice run plus the swc_prepare_voice_followup tool and the skills.attached row without presentation or magic_canvas, PROV-03 to the README deletion proof, PROV-04 to the readiness table, PROV-05 to both exit-0 checks, PROV-06 to the task 1 read-back with secrets named only, and PROV-07 to the layers.mcp.connectors rows of both profiles reporting the single linked Linear connector cb-957c05c70ed8 with save_issue. Per D-02 this docs-only change needs no second npm run preflight.</action>
  <acceptance_criteria>Production ids carries the 2026-10-14 facts with names and ids only and the phase-38-sets line reads as outcome; the secret-pattern grep over every changed file is empty; each of PROV-01 to PROV-07 names its proof.</acceptance_criteria>
  <verify>
    <automated>grep -rE for the sk- and tvs- prefixes, long hex or base64 tokens and the x-site-key value over MEETINGS-SETUP.md and the three SUMMARY files returns no match with exit 1</automated>
    <fails_when>The grep returns any match, or any changed file carries a secret value, an email address or a phone number.</fails_when>
  </verify>
  <done>Operator doc true, secret grep empty and PROV-01 to PROV-07 evidenced, per D-14.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Executor → Sydney Convex env | One authorised name is written on the production deployment |
| Records → future phases | SUMMARY and MEETINGS-SETUP.md carry the evidence phases 40 to 42 grade against |
| Changed files → grep gate | Any leaked token crosses into docs on this task |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-38-07 | Tampering | Wrong-target Convex write to Virginia default or an env name outside D-08 | high | mitigate | Every Convex call carries --deployment loyal-scorpion-703 with env -u CONVEX_DEPLOY_KEY and the single authorised name per D-08; any other name or target stops for the owner per D-01 |
| T-38-08 | Information disclosure | Secret, email or phone value in Convex output, MEETINGS-SETUP.md or a SUMMARY | high | mitigate | Read-back compares ids only, secrets are confirmed by name, and the task 2 secret-pattern grep must come back empty per D-14 |
| T-38-09 | Repudiation | PROV-01 to PROV-07 claimed closed without proof | medium | mitigate | The evidence map ties each requirement to its check row, deletion proof, readiness table or read-back per D-12 and D-14 |
</threat_model>

<verification>
Executor runs the Sydney set plus read-back and the three id reads after task 1, and the MEETINGS-SETUP.md edit plus the empty secret-pattern grep after task 2. The orchestrator additionally confirms MEETINGS-SETUP.md carries names and ids only and that the evidence map covers PROV-01 to PROV-07. The executor never runs builds, tests or lint, and per D-02 this docs-only change needs no second preflight.
</verification>

<success_criteria>
TAVUS_CHAPTER_DOCUMENTS on loyal-scorpion-703 equals the meet run map; the three id reads match the provisioned PALs and face with secrets named only; Production ids tells the 2026-10-14 outcome; the secret grep is empty; every PROV id names its proof.
</success_criteria>

<output>
Create `.planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- Sydney Convex env TAVUS_CHAPTER_DOCUMENTS on loyal-scorpion-703 (modified): the meet run chapter map, proven by read-back.
- MEETINGS-SETUP.md (modified): Production ids updated with the 2026-10-14 provisioning facts, names and non-secret ids only.
- aimee-38-03-SUMMARY.md (new): Convex read-back, docs diff note, empty grep proof and the PROV-01 to PROV-07 evidence map.
- Interface consumed downstream: phases 40 to 42 grade the live call against these ids, documents and checks.
