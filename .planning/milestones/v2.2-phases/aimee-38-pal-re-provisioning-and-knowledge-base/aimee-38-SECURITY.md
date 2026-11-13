---
phase: aimee-38-pal-re-provisioning-and-knowledge-base
slug: aimee-38-pal-re-provisioning-and-knowledge-base
status: secured
asvs_level: 1
block_on: high
threats_total: 9
threats_closed: 9
threats_open: 0
audited: 2026-10-14
---

# Phase 38 Security Verification

Auditor stance: every mitigation was treated as absent until evidence showed otherwise. Implementation and SUMMARY files were read-only. Re-checks marked (A) are the auditor's own read-only calls on 2026-10-14. They used `TAVUS_API_KEY` captured inside one shell from Sydney `loyal-scorpion-703` with `env -u CONVEX_DEPLOY_KEY`. The secret was never printed, and no write of any kind was made.

## SECURED

**Phase:** 38 PAL Re-provisioning and Knowledge Base
**Threats Closed:** 9/9 | **Open (blocking):** 0 | **Open (non-blocking):** 0
**ASVS Level:** 1 | **block_on:** high

### Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-38-01 | Information disclosure (secrets in shell output or SUMMARY, plan 01) | high | mitigate | CLOSED | See "Examination 1". The artifacts are clean. The SUMMARY records the single-shell capture shape (`aimee-38-01-SUMMARY.md:84-86`). |
| T-38-02 | Tampering (wrong-target Convex read, plan 01) | medium | mitigate | CLOSED | See "Examination 2". Every Convex command shape in the phase carries `--deployment loyal-scorpion-703` and `env -u CONVEX_DEPLOY_KEY`. |
| T-38-03 | Elevation of privilege (action outside D-01, plan 01 read-only) | high | mitigate | CLOSED | Plan 01 baseline `updated_at` was 2026-10-10 (`aimee-38-01-SUMMARY.md` D-04 section). (A) The live PALs now read 2026-10-14T06:02:10Z (meet) and T06:04:45Z (voice), after the baseline commit `f07eeb7` (05:52:50Z). Plan 01 therefore wrote nothing to either PAL. (A) Tavus `GET /v2/conversations` lists 20 conversations, newest 2026-10-12, none on 2026-10-14. |
| T-38-04 | Elevation of privilege (write outside D-01, plan 02) | high | mitigate | CLOSED | See "Examination 3". The only document delete was the README. There was no PAL create, no `TAVUS_FORCE`, no conversation and no preview. |
| T-38-05 | Tampering (wrong PAL id, plan 02) | high | mitigate | CLOSED | Pinned ids `p3d4964b89c3` (meet) and `p59f24f7ac73` (voice) in `aimee-38-02-SUMMARY.md` Task 1 and Task 3. (A) Both live reads return `updated_at` 2026-10-14 for exactly those ids. Both `--check` runs exit 0 against the same ids (`aimee-38-02-SUMMARY.md`, "Meet --check" and "Voice --check --outbound"). |
| T-38-06 | Information disclosure (secrets in run output or SUMMARY, plan 02) | high | mitigate | CLOSED | See "Examination 1". `aimee-38-02-SUMMARY.md:42-43` states `set +x`, child-only env and no `env`/`printenv`. The grep over the artifact is clean. |
| T-38-07 | Tampering (wrong-target Convex write or env name, plan 03) | high | mitigate | CLOSED | `aimee-38-03-SUMMARY.md:43-44`: output "Successfully set TAVUS_CHAPTER_DOCUMENTS (on prod deployment loyal-scorpion-703)", one env name only. (A) Sydney `loyal-scorpion-703` `env get TAVUS_CHAPTER_DOCUMENTS` returns the six-chapter map identical to the plan 02 meet-run map. `MEETINGS-SETUP.md` carries no Virginia id (`git show 52a5f5f`). |
| T-38-08 | Information disclosure (secret, email or phone in Convex output, MEETINGS-SETUP.md or SUMMARY, plan 03) | high | mitigate | CLOSED | See "Examination 1". No email address or phone number appears in any artifact or in `MEETINGS-SETUP.md`. The only `x-site-key` mentions are the header name in prose (`MEETINGS-SETUP.md:54,160`, `aimee-38-03-PLAN.md:73,76`). |
| T-38-09 | Repudiation (PROV-01 to PROV-07 claimed without proof, plan 03) | medium | mitigate | CLOSED | The evidence map in `aimee-38-03-SUMMARY.md` ties each PROV id to a check row, deletion proof, readiness table or read-back. The auditor's own re-reads agree with it: README 404, 38 `swc-ming` documents with 0 not ready and no README, voice PAL without `conferencing`, `layers.mcp` as recorded. |

### Examination 1: secrets, tokens, emails, phone numbers (T-38-01, T-38-06, T-38-08)

Scope: the nine files in `.planning/phases/aimee-38-*/` plus `MEETINGS-SETUP.md`.

- `sk-`, `tvs-`, `sk_live`, `sk_test`, `Bearer <token>` and `eyJ…` JWT patterns matched only descriptive prose (the plan text that names the grep, `aimee-38-03-SUMMARY.md:52`, `aimee-38-CONTEXT.md:63`). No token value.
- Tokens of 24 or more hex characters, or 40 or more base64 characters, matched only hyphenated file and path names and the public Vercel deployment id `dpl_36F3LJkttWAmAHyjJyAeCwF8SLkT`.
- Email-address regex matched nothing in any file. The baseline records the allowlisted conferencing address as "(one allowlisted address, redacted)" (`aimee-38-01-SUMMARY.md`, meet baseline row `conferencing.allowlist`).
- The phone-number regex matched only document ids (`d0-679867046a25`) and the face id `r16378524035`.
- No `x-site-key` value appears. The tool authentication value is an HMAC purpose key derived from `SITE_SERVER_SECRET` (`lib/tavus.ts:7-9`), not the master secret. It is stored in Tavus tool configuration by the existing design and is not in the artifacts.
- Limit: the executors' raw shell transcripts are not retained. The SUMMARY statements about `set +x` and child-only env are checked against artifact cleanliness only, which is sufficient at ASVS L1.

### Examination 2: Convex target and deploy-key use (T-38-02, T-38-07)

- Every `convex env` command shape in `.planning/phases/aimee-38-*/` carries `env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703`. These are `aimee-38-01-SUMMARY.md:86`, `aimee-38-02-SUMMARY.md:42`, `aimee-38-03-SUMMARY.md:43-44`, the plan actions, `aimee-38-03-PLAN.md:63` and `aimee-38-CONTEXT.md:39,44`. No shape omits `--deployment`, and no `--prod` or `doting-goshawk-680` appears except in the sentence that forbids it.
- The Convex write count is exactly one (`TAVUS_CHAPTER_DOCUMENTS`, `aimee-38-03-SUMMARY.md:81`). Plan 02 states it made no `convex env set` (`aimee-38-02-SUMMARY.md:43,226`).

### Examination 3: provider writes against the D-01 scope (T-38-04)

Writes the script can perform are in `scripts/tavus-pal.mjs`: `main()` at 1176-1245, `upsertDocuments` at 1019-1060, skills at 1098-1128. The script has no document delete. The write set in the SUMMARYs matches the authorised scope as follows.

- **PATCH of the two named PALs, in place.** `Updated Ming (meet)` and `Updated Ming (voice)` appear. There is no `Created` line for a PAL.
- **No `TAVUS_FORCE`.** `aimee-38-02-SUMMARY.md:65,217` says it was never set. The force path is `script:43,1225`. No SUMMARY reports a pending-edits 409.
- **One document DELETE, README only.** `aimee-38-02-SUMMARY.md` Task 2 records the re-read by id (200, `document_name=README`), the documented endpoint (`delete /v2/documents/{document_id}`, 204), then a 404 re-read. (A) README by id now returns 404 and the tagged set has no README.
- **Other writes by the script, covered by the D-01/D-03/D-10 re-provision-and-recrawl scope:**
  - Recrawl of existing documents.
  - Creation of `31-build-plan-and-checklist` (`d0-bae8d996a085`), covered by D-10 "creates any new one".
  - A new objectives set, plus deletion of the superseded sets `o8e17af29176d` and `oae31651b64d3`, covered by D-03 which names the superseded-objectives delete.
  - Upsert of guardrails and the pronunciation dictionary, and creation of the missing tool `swc_confirm_draft` (`t77b77ce81f31`). All are upserts by name, shared across PALs (D-03).
  - PATCH removal of the conferencing layer.
- **No conversation or preview.** (A) The conversations list holds no 2026-10-14 entry. `MEETINGS-SETUP.md` (`git show 52a5f5f`) states none was started.
- **Convex:** one env write only (Examination 2).

## Specific examinations requested

**(4) README deletion guard.** CLOSED. The delete was preceded by documentation confirmation of the method and path (`docs.tavus.io/api-reference/documents/delete-document.md`) and a re-read of `d9-34c16767644f` confirming `document_name=README`. It was followed by a 404 re-read. The inventory in `aimee-38-01-SUMMARY.md` lists the same id with the same name. (A) The independent read agrees.

**(5) Preserved Linear `save_issue` connector on the voice PAL.** Verdict: noted residual risk, not an unacceptable exposure.
- It pre-existed. The plan 01 direct GET found it left by the 2026-10-10 provisioning. This phase added no connector (no `--connector-add`, no `POST /v2/connectors` in any record). (A) The live voice `layers.mcp` is exactly connector `cb-957c05c70ed8` with tool `["save_issue"]`, `spoken_updates: "outcome"`, `visual_updates: "none"`. The in-place run did not widen it.
- D-01 forbids changing what is outside the list. Removing the layer needs a manual PATCH the owner did not authorise, so keeping it is the least-surprise reading. The revised D-05 records the reasoning.
- The open owner question is recorded in `.planning/STATE.md:214`, `MEETINGS-SETUP.md` (Production ids, connector bullet) and `aimee-38-03-SUMMARY.md` "Open items".
- The mitigations present: `connector_actions_confirmed` (`scripts/tavus-pal.mjs:593-596`) is on both PALs (the same 26 guardrails). The tool list is scoped to `save_issue` only, without delete, per `MEETINGS-SETUP.md:154`. The connector is OAuth-linked to the Spectrum Web Co Linear team. The meet PAL carries the identical connector under the same guardrail, so the voice PAL does not enlarge the attack surface.
- The residual risk is real. The guardrail is a model-behaviour control, not an enforcement boundary. `save_issue` in Linear can create or update issues, which is broader than "files issues". Anonymous visitors (and a prompt-injection attempt in speech or a shared screen) could try to induce a write into the owner's Linear workspace. Impact is bounded to issue create/update in one workspace. It is not blocking at high, but it is an open owner decision. See SEC-38-R1 below.

**(6) Entry gate.** Held for the commit that was gated, with one literal deviation from D-02.
- D-02 reads "tree equals `origin/main` outside `.planning/`". `origin/main` is `302895c`.
- At the plan 02 writes (meet 06:02:10Z, voice 06:04:45Z) the tracked tree was the gated commit `824b72f` (`aimee-38-02-SUMMARY.md` "Entry Gate") plus docs. (A) `git diff --stat 824b72f 9b91296 -- . ':!.planning'` (the HEAD at the time of the meet write) is empty. (A) `git diff --stat 824b72f HEAD -- . ':!.planning'` is `MEETINGS-SETUP.md` only, committed afterwards in `52a5f5f`.
- `824b72f` differs from `origin/main` `302895c` by the phase 43 deletion of four `lib/motion` files (`detent.ts`, `detent.test.ts`, `sticky.ts`, `index.ts`: 386 deletions, `git diff --stat 302895c 824b72f -- . ':!.planning'`). That change is on the unmerged `gsd/live-launch-ops` branch, so the tree was not literally equal to `origin/main`.
- Impact assessment: these files are scroll-snapping UI code. `scripts/tavus-pal.mjs` imports only `tsx` and its own `lib/*` authored content, and a grep of `lib/tavus*.ts` and `lib/ming*.ts` finds no `lib/motion` reference. The PAL content is therefore unaffected.
- The SUMMARY claims `npm run preflight` exit 0 at `824b72f` (1,323 tests, 82 files). This is cross-checked: `302895c` had 83 files and 1,334 tests (`aimee-38-CONTEXT.md`), and the deleted `detent.test.ts` held 11 tests (`git show 302895c:lib/motion/detent.test.ts`), so 1,334 - 11 = 1,323 and 83 - 1 = 82. The preflight itself was not re-run (out of scope).
- The plan 01 gate step recorded the `lib/motion` diff as an uncommitted working-tree change and called it "not a stop condition". Plan 01 made no write, and the later commit `824b72f` made the tree match a preflighted commit. The auditor records this as SEC-38-W2 (low), below the blocking threshold.
- Working tree now: no tracked modification (`git status --short` lists untracked files only).

### Unregistered Flags

| Id | Severity | Finding | Disposition |
|----|----------|---------|-------------|
| SEC-38-R1 | medium (residual risk, OWNER DECISION) | A write-capable Linear `save_issue` connector remains on the public-facing voice PAL `p59f24f7ac73` (and on the meet PAL). The control is a prompt-level guardrail. | Accepted for this phase because the connector pre-existed, D-01 does not authorise removal, it is scoped to one tool, and the owner question is recorded in `STATE.md:214`. Below the high block threshold, so it is not counted in `threats_open`. The owner should decide before phase 40 (first live call), and removal needs a manual PATCH or a script change. |
| SEC-38-W2 | low (process deviation) | D-02 literal gate ("tree equals `origin/main`") was not met. The tree equalled the preflighted commit `824b72f`, which carries unmerged phase 43 `lib/motion` deletions. | No PAL-relevant code differed. Recommend the gate wording say "equals the gated commit" when sibling phases land on the branch. Non-blocking. |
| SEC-38-W3 | informational | The script's tool upsert stores the HMAC purpose key (`x-site-key`) in Tavus tool configuration. This is existing design, not introduced by this phase. | None needed. |
| SEC-38-W4 | informational | `MEETINGS-SETUP.md:57` still says "22" guardrails while both live PALs carry 26 (`aimee-38-01-SUMMARY.md`, `aimee-38-02-SUMMARY.md`). | Documentation drift only. No security effect. |
| SEC-38-W5 | informational | The Hindsight env is unset (CONTEXT D-13), so call memory is inert. | Out of scope for this phase and recorded as a phase 40 prerequisite. |

**threats_open:** 0
