---
phase: 38-pal-re-provisioning-and-knowledge-base
verified: 2026-11-10T00:00:00Z
status: human_needed
score: 0/5 success criteria verified at HEAD on live evidence; code-side proof present for criteria 1 to 4; criterion 5 deferred to the phase 40 live call
verified_commit: a0104f6 (branch feat/mob-closeout-2; merge of upstream 2de9701 onto 1d4517d)
covered_files:
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-PLAN.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-SUMMARY.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-PLAN.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-SUMMARY.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-PLAN.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-SUMMARY.md
  - MEETINGS-SETUP.md
  - app/api/tavus/tools/voice-followup/route.ts
  - convex/room.ts
  - docs/ming/00-ming-brief.md
  - docs/ming/01-what-we-build.md
  - docs/ming/02-solution-architecture-playbook.md
  - docs/ming/03-reference-architectures.md
  - docs/ming/04-discovery-questions.md
  - docs/ming/05-engagement-model-and-boundaries.md
  - docs/ming/06-faq-and-objections.md
  - docs/ming/07-sample-build-plans.md
  - docs/ming/08-speech-and-edge-cases.md
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/10-sample-meeting-transcripts.md
  - docs/ming/11-vendor-landscape-cloud-and-ai.md
  - docs/ming/12-vendor-landscape-business-saas.md
  - docs/ming/13-mock-meeting-video-intake.md
  - docs/ming/14-mock-meeting-convex-and-supabase.md
  - docs/ming/15-mock-meeting-rag-assistant.md
  - docs/ming/16-mock-meeting-consented-voice.md
  - docs/ming/17-mock-meeting-member-dashboard.md
  - docs/ming/18-how-to-probe-by-customer-type.md
  - docs/ming/19-how-to-probe-by-customer-type-part-2.md
  - docs/ming/20-followup-and-recap-contract.md
  - docs/ming/21-privacy-memory-and-data.md
  - docs/ming/22-room-only-meeting-guide.md
  - docs/ming/23-rescue-and-access-preconditions.md
  - docs/ming/24-hiring-intake-depth.md
  - docs/ming/25-rag-and-model-choice-scoping.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/27-call-visuals.md
  - docs/ming/28-question-checklist.md
  - docs/ming/29-products-services-tools.md
  - docs/ming/30-case-studies.md
  - docs/ming/31-build-plan-and-checklist.md
  - docs/ming/32-mock-meeting-omega-prime.md
  - docs/ming/33-mock-meeting-agent-substrate.md
  - docs/ming/34-mock-meeting-agent-swarm.md
  - docs/ming/35-mock-meeting-purple-team.md
  - docs/ming/36-mock-meeting-ming.md
  - docs/ming/README.md
  - docs/ming/presentations/agent-substrate.pdf
  - docs/ming/presentations/agent-swarm.pdf
  - docs/ming/presentations/consented-voice.pdf
  - docs/ming/presentations/convex-and-supabase.pdf
  - docs/ming/presentations/how-we-build.pdf
  - docs/ming/presentations/member-dashboard.pdf
  - docs/ming/presentations/ming.pdf
  - docs/ming/presentations/omega-prime.pdf
  - docs/ming/presentations/purple-team.pdf
  - docs/ming/presentations/rag-assistant.pdf
  - docs/ming/presentations/video-intake.pdf
  - lib/ming-kb.ts
  - lib/tavus-drift.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:829d8d9a3535139842eff13d10f2ed751762882b7f2b098b3caf57bd5b28aec9"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 3/5 (report dated 2026-10-31)
  gaps_closed: []
  gaps_remaining: []
  regressions:
    - "Operator runbook command drift: scripts/tavus-pal.mjs commit 43f4c69 (2026-11-02) made writes require --apply; a bare run only previews. The 2026-10-31 human item used the pre-43f4c69 command and is corrected below. MEETINGS-SETUP.md already shows --apply."
  note: "Covered files changed after the 2026-10-31 report: scripts/tavus-pal.mjs (43f4c69, 68de8f2, 98ddd74 and others), lib/ming-kb.ts (readme/title hardening), MEETINGS-SETUP.md, app/api/tavus/tools/voice-followup/route.ts (2de9701 EH-2 voice claim release), and docs/ming (29 files changed since 302895c, including the 1cdf374 and 6eeb67e corpus changes). The live PALs and the Tavus document content were last recorded on 2026-10-15, so they are behind HEAD. No code gap was found; every open item is an operator or live-call act."
human_verification:
  - test: "Operator re-provision of both PALs from a0104f6, then the read-only checks. Requires the same TAVUS_CONNECTORS value as the last run. Command 1 (meet): TAVUS_API_KEY=... TAVUS_PAL_ID=p3d4964b89c3 TAVUS_FACE_ID=r16378524035 SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... TAVUS_CONNECTORS='[{\"id\":\"cb-957c05c70ed8\",\"tools\":[\"save_issue\"]}]' node scripts/tavus-pal.mjs --apply. Command 2 (voice): TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 SITE_URL=... SITE_SERVER_SECRET=... TAVUS_CONNECTORS=<same> node scripts/tavus-pal.mjs --outbound --apply. Then node scripts/tavus-pal.mjs --check and node scripts/tavus-pal.mjs --check --outbound, with TAVUS_CHAPTER_DOCUMENTS set to the Sydney Convex value read back. Do not run without --apply: a bare run only previews."
    expected: "Both --apply runs exit 0 and report the PAL id. Both --check runs exit 0 with 0 drift rows; any '?' unknown row is recorded, not treated as ok. The live system_prompt, tools, skills and document rows match a0104f6. Live documents: 48 expected names (37 docs/ming manifest documents without README, plus 11 chapter decks) are all ready under swc-ming. README document absent. Sydney Convex loyal-scorpion-703 holds TAVUS_PAL_ID, TAVUS_OUTBOUND_PAL_ID, TAVUS_FACE_ID, TAVUS_API_KEY and SITE_SERVER_SECRET (names only in any record) and TAVUS_CHAPTER_DOCUMENTS matches the ready chapter map."
    why_human: "Tavus and Convex env writes are operator acts (ROADMAP phase 38, Type: Live, operator). This verification issued no provider reads or writes and holds no TAVUS_API_KEY. Live state at HEAD cannot be observed here. Owner: operator. Record the outcome in MEETINGS-SETUP.md Production ids; that section still shows the 2026-10-14 six-chapter, 38-document state."
  - test: "On the first live call (phase 40 session), listen to Ming and watch the stage."
    expected: "Ming says SI (never AI) for the brand, discloses that she is an SI host and that the call is transcribed, and answers from the recrawled documents."
    why_human: "Only observable on a real Tavus call. No log, check row or readiness state proves spoken wording. Deferred to phase 40 by ROADMAP criterion 5 and CONTEXT D-10/D-13. Tracked in aimee-38-UAT.md test 1 (pending)."
---

# Phase 38: PAL Re-provisioning and Knowledge Base - Verification Report

**Phase goal:** Both live PALs carry the final v2.2 tool schema, prompts and knowledge base, Convex production points at them, and `--check` proves there is no drift.
**Verified commit:** a0104f6 on `feat/mob-closeout-2`.
**Status:** human_needed. The code paths for criteria 1 to 4 are present and correct at HEAD. None of criteria 1 to 4 can be proven at HEAD from live state, because the live PALs and Tavus documents were last recorded on 2026-10-15 and the authored inputs changed afterwards. Criterion 5 is the phase 40 live call.

## Scope and evidence basis

- Whole-tree offline evidence at HEAD, supplied with the assignment: `env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs` passed (lint, Convex typecheck, 4469 of 4469 Vitest, keyless Next build with 298 pages). Not re-run here.
- Code read at HEAD by this verification: `scripts/tavus-pal.mjs`, `lib/ming-kb.ts`, `MEETINGS-SETUP.md`, `app/api/tavus/tools/voice-followup/route.ts`, and the `docs/ming` file set. Read-only `git` history and `grep` only.
- No Tavus or Convex request was made. No dry run was executed. The live state below is taken from the dated records in the phase SUMMARY files and `MEETINGS-SETUP.md`, and is labelled as recorded, not observed.

## Goal Achievement

### Observable Truths (roadmap success criteria)

| # | Truth | Status | Evidence at a0104f6 |
|---|-------|--------|---------------------|
| 1 | Meet PAL has no conferencing layer and carries the in-video prompt; voice PAL carries the FIX-01 voice tool and no presentation or Magic Canvas skill | ? UNCERTAIN (code verified; live state operator-only) | Code: `scripts/tavus-pal.mjs:46-47` (neither profile carries a conferencing identity); `:286` `${outbound ? "" : overlaysSection}` (Overlays section in meet prompt only); `:1113` `expectedSkills` gives voice `internet_search` and `memory` only, meet `presentation`, `magic_canvas`, `internet_search`, `memory`; `:1256` PATCH removes a live `/layers/conferencing`; `:804-815` `swc_prepare_voice_followup` with boolean `consent` is in `meetingTools`, which both profiles upload. Live: last recorded 2026-10-14 (meet `p3d4964b89c3`, voice `p59f24f7ac73`). The authored meet and voice prompts changed in `1cdf374` (2026-10-30), after that record, so the live prompt is behind HEAD. |
| 2 | No `docs/ming/README.md` and no operator-instruction `swc-ming` document in Tavus; every manifest document and chapter deck ready under `swc-ming` | ? UNCERTAIN (code verified; live state operator-only) | Code: `lib/ming-kb.ts:22` `documentSlug` returns null for `readme.md`, so the README is never in the manifest or the expected set. Manifest at HEAD: 37 `docs/ming/*.md` (00 to 36) plus 11 chapter PDFs in `docs/ming/presentations/` (`how-we-build` plus the 10 keys of `BUILD_PLANS` in `lib/ming-plans.ts`), 48 expected names. Expected-name set in script: `expectedDocumentNames` (`:1327`). Recorded: README `d9-34c16767644f` DELETE returned 204 and re-read 404 on 2026-10-14. Content in Tavus predates the 29 `docs/ming` files changed since `302895c`, so the recrawl must be repeated. |
| 3 | `node scripts/tavus-pal.mjs --check` and `--check --outbound` exit 0 against live payloads, reporting every `TAVUS_CONNECTORS` connector with only its listed tools, or no MCP layer when empty | ? UNCERTAIN (code verified; live run required) | Code: `checkDrift()` (`:1297` onward) issues only GET requests (`grep` of every `api(` call confirms no POST/PATCH/PUT/DELETE in that path); `process.exit(hasDrift(rows) ? 1 : 0)` at `:1421`. Write gate: writes require `--apply` (`:33`), a bare run is a preview that exits 0 at `:944` before any request, and `--check` combined with `--apply` exits 1 (`:34-37`). `connectorLayer()` exits 1 on malformed `TAVUS_CONNECTORS` (`:94-98`). A `?` unknown row does not set exit 1; it is recorded, not treated as ok. Live: last `--check` pass 2026-10-15 (recorded). The live PALs are behind the 1cdf374 prompt, so this pass does not hold at HEAD. |
| 4 | Sydney Convex `loyal-scorpion-703` has `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID` pointing at the provisioned PALs and face, with `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set (names only) | ? UNCERTAIN (operator env state; recorded only) | Code: the Convex and app code reads these names (`convex/room.ts`, `convex/lib/tavus.ts`, `lib/tavus-drift.ts`). Recorded 2026-10-14/15 in `MEETINGS-SETUP.md` Production ids: `TAVUS_PAL_ID=p3d4964b89c3`, `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73`, `TAVUS_FACE_ID=r16378524035`, and `TAVUS_CHAPTER_DOCUMENTS` read back as an 11-entry map. Not re-read at HEAD. |
| 5 | On the first live call (phase 40), Ming speaks the SI wording and the in-video positions from the recrawled knowledge base | ⏳ DEFERRED to phase 40 (human) | Not observable in this phase. `aimee-38-UAT.md` test 1 is pending. See Human Verification. |

**Score:** 0/5 criteria verified at HEAD on live evidence. Code-side proof is present for 1 to 4. Criterion 5 is deferred.

### Corrections to the 2026-10-31 report

1. **Command form.** The 2026-10-31 human item ran `node scripts/tavus-pal.mjs` as a write. Since `43f4c69` (2026-11-02) a bare run only previews, and writes need `--apply`. Operator steps in this report use `--apply`. `MEETINGS-SETUP.md` already uses `--apply` (lines 83, 97, 346).
2. **Stale runbook record.** `MEETINGS-SETUP.md` "Production ids (2026-10-14)" still describes 38 documents and a six-entry chapter map. At HEAD the expected set is 48 names (37 manifest documents plus 11 chapter decks). Documentation accuracy item for the operator record, not a code gap. Not edited here.
3. **Voice route.** `app/api/tavus/tools/voice-followup/route.ts` changed since `302895c` (commit `2de9701`, release of outbound claims on documented refusals). It checks native `consent === true` (`route.ts:12`). The live tool schema is owned by `scripts/tavus-pal.mjs` and is unchanged in that respect. The route's runtime behaviour in phase 40 was not audited here.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/tavus-pal.mjs` | Meet and voice provisioning, GET-only drift check, write gate | ✓ VERIFIED (code) | Write gate `--apply`; conferencing removal; voice skill gating; voice tool in both profiles. |
| `lib/ming-kb.ts` | Manifest excludes README, sources corpus from `docs/ming` | ✓ VERIFIED (code) | `documentSlug` excludes `readme.md`; `titleOf` hardened with `must()`. |
| `MEETINGS-SETUP.md` | Runbook with `--apply` commands and Production ids | ⚠️ PARTIAL | Commands correct; Production ids section dated 2026-10-14 and stale. |
| `docs/ming/*.md`, `docs/ming/presentations/*.pdf` | 37 manifest documents plus 11 chapter decks | ✓ VERIFIED (code) | Counts match `documentSlug` and `CHAPTERS`. Content changed since last recorded recrawl. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/tavus-pal.mjs` profile payload | Tavus PAL (live) | `--apply` PATCH/POST | ? OPERATOR | Not exercised at HEAD. |
| `scripts/tavus-pal.mjs` `checkDrift` | Tavus PAL (live) | GET-only | ✓ WIRED (code) | No write verb in the read path. |
| `lib/ming-kb.ts` manifest | Tavus `swc-ming` documents | `upsertDocuments` recrawl (`--apply`) | ? OPERATOR | Live documents not re-read at HEAD. |
| `swc_prepare_voice_followup` tool | `app/api/tavus/tools/voice-followup` | `consent` boolean body template | ✓ WIRED (code) | Route checks `consent !== true`; template is `consent: "{consent}"`. |

### Behavioral Spot-Checks

Skipped. No dry run or test was executed, per the assignment. The whole-tree preflight evidence is cited above.

### Anti-Patterns Found

Not scanned in this pass beyond the reads listed above. Lint and typecheck are covered by the whole-tree offline preflight evidence.

### Requirements Coverage (PROV-01 to PROV-07)

| Requirement | Status at HEAD | Evidence |
|-------------|----------------|----------|
| PROV-01 meet PAL re-provisioned, no conferencing, in-video prompt | ? OPERATOR | Code: truth 1. Live: recorded 2026-10-14. |
| PROV-02 voice PAL re-provisioned, FIX-01 tool, no presentation or Magic Canvas | ? OPERATOR | Code: truth 1. Live: recorded 2026-10-14. |
| PROV-03 README deleted, no operator-instruction document | ? OPERATOR | Code: truth 2. Live: recorded 2026-10-14 (204, then 404). |
| PROV-04 KB recrawled, all ready, Ming speaks SI wording and positions | ◐ PARTIAL | Corpus leg needs a repeat recrawl at HEAD. Speech leg is truth 5 (phase 40). |
| PROV-05 both `--check` exit 0 | ? OPERATOR | Code: truth 3. Live: recorded 2026-10-15, behind HEAD. |
| PROV-06 Sydney Convex env | ? OPERATOR | Code: truth 4. Recorded read-back 2026-10-15. |
| PROV-07 connectors linked, only listed tools, reported by `--check` | ? OPERATOR | `cb-957c05c70ed8` `save_issue` recorded; `--check` reports it on the next run. |

## Human Verification Required

Every item stays open. None may be marked passed from this report.

### 1. Operator re-provision and read-only checks (criteria 1 to 4; PROV-01 to PROV-07; operator)

**Test:** With the same `TAVUS_CONNECTORS` value as the last run (`[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]`):

```
TAVUS_API_KEY=... TAVUS_PAL_ID=p3d4964b89c3 TAVUS_FACE_ID=r16378524035 SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]' node scripts/tavus-pal.mjs --apply
TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]' node scripts/tavus-pal.mjs --outbound --apply
TAVUS_API_KEY=... TAVUS_PAL_ID=p3d4964b89c3 TAVUS_CHAPTER_DOCUMENTS=<value read from Convex> node scripts/tavus-pal.mjs --check
TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 node scripts/tavus-pal.mjs --check --outbound
```

Then read back `TAVUS_CHAPTER_DOCUMENTS` on Sydney Convex `loyal-scorpion-703` and compare it with the ready chapter map.

**Expected:** Both `--apply` runs exit 0. Both `--check` runs exit 0 with no `DRIFT` rows; any `?` row is recorded. The live `system_prompt`, tools, skills and documents match `a0104f6`. All 48 expected documents are `ready` under `swc-ming`, and no README document exists. `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID`, `TAVUS_API_KEY` and `SITE_SERVER_SECRET` are set on Convex (names only in any record). Record the outcome in `MEETINGS-SETUP.md` Production ids and correct the 38-document, six-entry text.

**Why human:** Tavus and Convex env writes are operator acts (ROADMAP phase 38, Type: Live, operator). This verification made no provider request and holds no `TAVUS_API_KEY`. The `--apply` runs write to the live PALs and the Tavus document library.

### 2. Ming speaks the SI wording and the in-video positions on the first live call (criterion 5; phase 40)

**Test:** On the first live call (phase 40 session), listen to Ming and watch the stage.

**Expected:** She says SI (never AI) for the brand, discloses that she is an SI host and that the call is transcribed, and answers from the recrawled documents.

**Why human:** Only observable on a real Tavus call. Tracked in `aimee-38-UAT.md` test 1 (pending).

## Gaps Summary

No code gaps at `a0104f6`. The script's write gate, README exclusion, conferencing removal, voice skill gating, voice consent tool and GET-only drift check are all present. The phase is not passed because criteria 1 to 4 depend on live Tavus and Convex state that was last recorded on 2026-10-15, before the authored prompts and `docs/ming` corpus changed, and criterion 5 is the phase 40 live call. Status is `human_needed`.

---
_Verified: 2026-11-10_
_Verifier: gsd-verifier (Verify38)_
