---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
slug: aimee-38-pal-re-provisioning-and-knowledge-base
status: secured
asvs_level: 1
block_on: high
threats_total: 9
threats_closed: 9
threats_open: 0
audited: 2026-11-26
---

# Phase 38 Security Verification (retro, at HEAD)

Auditor stance: every mitigation was treated as absent until evidence at HEAD showed otherwise. Implementation files were read-only. This refresh re-verifies the nine threats in `aimee-38-01-PLAN.md`, `aimee-38-02-PLAN.md` and `aimee-38-03-PLAN.md` against code at HEAD `c9628b8` (main) on 2026-11-26. Prior audit (2026-10-14) is superseded by this file.

Restricted evidence (not re-run by this auditor, per assignment): live PAL provisioning, Tavus `--check`, and Convex env reads/writes are operator/excluded scope. No live provider `--apply` call, no Tavus request and no Convex call was made in this refresh. Live-state claims below rest on dated records: `aimee-38-01-SUMMARY.md`, `aimee-38-02-SUMMARY.md`, `aimee-38-03-SUMMARY.md` (2026-10-14) and `aimee-38-VERIFICATION.md` re-verification 2026-11-19 (main `35dd8bc`), which read back Sydney Convex ids and the 11-chapter map and recorded operator `--apply` runs on 2026-11-18/19. Code-side controls were verified directly at HEAD.

## SECURED

**Phase:** 38 PAL Re-provisioning and Knowledge Base
**Threats Closed:** 9/9 | **Open (blocking):** 0 | **Open (non-blocking):** 0
**ASVS Level:** 1 | **block_on:** high

### Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-38-01 | Information disclosure (secrets in shell output or SUMMARY, plan 01) | high | mitigate | CLOSED | Secret-pattern and email greps over the phase directory and `MEETINGS-SETUP.md` at HEAD return no token value and no email (see Examination 1). The single-shell capture shape with tracing off, child-only env and no environment dump is recorded in `aimee-38-01-SUMMARY.md` (Secret Capture, D-06). |
| T-38-02 | Tampering (wrong-target Convex read, plan 01) | medium | mitigate | CLOSED | Every Convex command shape in the phase carries `--deployment loyal-scorpion-703` with `env -u CONVEX_DEPLOY_KEY` (`aimee-38-01-SUMMARY.md`, `aimee-38-02-SUMMARY.md`, `aimee-38-03-SUMMARY.md`, plan actions). The Virginia id appears only in the sentence that forbids it. Code at HEAD still reads the map only on Convex (`convex/room.ts:153`). |
| T-38-03 | Elevation of privilege (action outside D-01, plan 01 read-only) | high | mitigate | CLOSED | Code at HEAD: writes require `--apply` and `--check` with `--apply` exits 1 (`scripts/tavus-pal.mjs:30-37`); `checkDrift()` (`:1298`) issues GET requests only (PAL, objectives, guardrails, tools, skills, dictionaries). Plan 01 made no write: its baseline `updated_at` values predate the plan 02 writes (recorded in `aimee-38-01-SUMMARY.md` D-04 section). Live re-check of conversations is restricted evidence (see above) and was not re-run. |
| T-38-04 | Elevation of privilege (write outside D-01, plan 02) | high | mitigate | CLOSED | Write gate at HEAD as above; `TAVUS_FORCE` is opt-in only (`scripts/tavus-pal.mjs:50`, used at `:1252`, hint at `:970`). The script makes no conversation or preview API call (conversation ids appear only in tool body templates). The only phase document delete was the README, preceded by re-read and followed by 404 (`aimee-38-02-SUMMARY.md` Task 2). The November operator deletes are recorded separately as restricted evidence (SEC-38-R2), not as phase-executor writes. |
| T-38-05 | Tampering (wrong PAL id, plan 02) | high | mitigate | CLOSED | Pinned ids `p3d4964b89c3` (meet) and `p59f24f7ac73` (voice) throughout `aimee-38-02-SUMMARY.md`. `aimee-38-VERIFICATION.md` (2026-11-19) records Sydney Convex read-back of the same ids and `--check` exit 0 on both profiles against those ids. |
| T-38-06 | Information disclosure (secrets in run output or SUMMARY, plan 02) | high | mitigate | CLOSED | Same Examination 1 result for plan 02 artifacts. `aimee-38-02-SUMMARY.md` (Secret Handling, D-06) records `set +x` first, child-only env, no environment dump, `CONVEX_DEPLOY_KEY` never used. |
| T-38-07 | Tampering (wrong-target Convex write or env name, plan 03) | high | mitigate | CLOSED | `aimee-38-03-SUMMARY.md` records exactly one write, `TAVUS_CHAPTER_DOCUMENTS`, on `loyal-scorpion-703`, with byte-identical read-back. At HEAD `MEETINGS-SETUP.md` still targets Sydney explicitly for env writes. The 2026-11-19 verifier read back the expanded 11-chapter map on Sydney (restricted evidence). |
| T-38-08 | Information disclosure (secret, email or phone in Convex output, MEETINGS-SETUP.md or SUMMARY, plan 03) | high | mitigate | CLOSED | Examination 1: no email, no phone value, no secret in `MEETINGS-SETUP.md` or the SUMMARYs at HEAD. `MEETINGS-SETUP.md` Production ids carry names and non-secret ids only. |
| T-38-09 | Repudiation (PROV-01 to PROV-07 claimed without proof, plan 03) | medium | mitigate | CLOSED | `aimee-38-03-SUMMARY.md` evidence map ties each PROV id to a check row, deletion proof, readiness table or read-back, and correctly leaves the PROV-04 spoken leg open. `aimee-38-VERIFICATION.md` (2026-11-19) refreshes the map: PROV-01/02/03/05/06/07 satisfied, PROV-04 corpus leg satisfied, speech leg human (phase 40). |

### Examination 1: secrets, emails, phone numbers (T-38-01, T-38-06, T-38-08)

Scope at HEAD: the phase directory (`.planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/`) plus `MEETINGS-SETUP.md`, re-run 2026-11-26.

- Key-shaped, JWT-shaped and bearer patterns matched only descriptive prose naming the grep itself. No token value.
- Email-address regex: clean.
- Phone-number regex matched only commit hashes and document ids. No phone value.
- The `x-site-key` header name appears in prose only; no key value. The HMAC purpose key derived from `SITE_SERVER_SECRET` is stored in Tavus tool configuration by pre-existing design (SEC-38-W3), not in any artifact.
- Limit (unchanged from prior audit): executor raw shell transcripts are not retained. The SUMMARY statements on capture shape are checked against artifact cleanliness, sufficient at ASVS L1.

### Examination 2: Convex target (T-38-02, T-38-07)

- All phase Convex shapes carry `--deployment loyal-scorpion-703` with `env -u CONVEX_DEPLOY_KEY`. None omits the deployment flag. The Virginia deployment id appears only to forbid it.
- Convex writes by the phase: exactly one (`TAVUS_CHAPTER_DOCUMENTS`, plan 03). Plan 02 records no `convex env set`.
- At HEAD the map is consumed only by `convex/room.ts:153` (`parseChapterDocuments`), confirming it belongs on Convex, not Vercel.

### Examination 3: write scope (T-38-04)

At HEAD `scripts/tavus-pal.mjs` gates every write behind `--apply` (`:30-37`), forces `--check` to be read-only, and confines `TAVUS_FORCE` to the single PATCH path. `lib/tavus-drift.ts:299` (`diffPal`) is a pure comparison; `lib/ming-kb.ts:23` excludes `readme.md` from the manifest, so `docs/ming/README.md` can never be crawled. `lib/tavus-drift.ts:327-336` requires no conferencing identity on either profile. All match the SUMMARY records of the authorised scope.

### Unregistered Flags

| Id | Severity | Finding | Disposition |
|----|----------|---------|-------------|
| SEC-38-R1 | medium (residual risk, OWNER DECISION) | Write-capable Linear `save_issue` connector `cb-957c05c70ed8` remains on both PALs; control is a prompt-level guardrail. | Unchanged from prior audit. Pre-existing, outside D-01 removal authority, scoped to one tool. Owner decision before the phase 40 live call. Below the high block threshold; not counted in `threats_open`. |
| SEC-38-R2 | medium (restricted evidence) | Operator `--apply` republish on 2026-11-18/19 recrawled 52 documents and deleted 4 stale pre-rename documents beyond the phase's single README delete (`aimee-38-VERIFICATION.md`). | Recorded, not re-run by this auditor. The verifier proved the deleted names were stale pre-rename names and the `--check` documents row is ok with 48 ready. No new threat mapping was required for the phase register; noted here so the scope expansion is not silent. |
| SEC-38-W2 | low (historical process deviation) | D-02 literal gate ("tree equals `origin/main`") was not met in October; the tree equalled the preflighted commit. | Historical. No PAL-relevant code differed. Non-blocking. |
| SEC-38-W3 | informational | HMAC purpose key stored in Tavus tool configuration by existing design. | None needed. |
| SEC-38-W4 | informational | `MEETINGS-SETUP.md` still leads with the 2026-10-14 Production ids (now marked superseded) ahead of the 2026-11-19 facts. | Documentation drift only; the current facts are present later in the file. No security effect. |
| SEC-38-W5 | informational | Hindsight env unset (CONTEXT D-13), so call memory is inert. | Out of scope; phase 40 prerequisite. |

**threats_open:** 0
