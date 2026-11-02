---
phase: 38-pal-re-provisioning-and-knowledge-base
verified: 2026-10-31T00:00:00Z
status: human_needed
score: 3/5 success criteria verified on current evidence; criterion 3 needs an operator re-run at HEAD; criterion 5 deferred to phase 40
covered_files:
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-PLAN.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-SUMMARY.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-PLAN.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-SUMMARY.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-PLAN.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-SUMMARY.md
  - MEETINGS-SETUP.md
  - convex/room.ts
  - lib/tavus-drift.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:94a9b869a2455cf2950ac85049bdf11714acbf7459aac418f5fd7dbd2747ca9f"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 4/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "2026-10-31 refresh. The 2026-10-14 report went stale because MEETINGS-SETUP.md and scripts/tavus-pal.mjs changed. Commit 3dcb439 removed the unused toolCode helper and the repos import; it does not change any criterion (dry-run output identical before and after). Commit 1cdf374 (2026-10-30) did change the authored meet and voice system prompts after the last recorded live provision (2026-10-15), so the live PALs are behind HEAD. This is recorded as an operator re-provision item under criterion 3, not as a code gap."
human_verification:
  - test: "Re-provision both PALs from HEAD and re-run the checks: `node scripts/tavus-pal.mjs` (meet), `node scripts/tavus-pal.mjs --outbound` (voice), then `node scripts/tavus-pal.mjs --check` and `--check --outbound`, with TAVUS_CONNECTORS set to the same value as the last run. Recrawl the swc-ming documents so their content matches docs/ming at HEAD, then record the result in MEETINGS-SETUP.md Production ids."
    expected: "Both provisioning runs exit 0; both --check runs exit 0 with 0 drift; the live system_prompt, tools and documents rows match HEAD; Convex TAVUS_CHAPTER_DOCUMENTS still matches the live ready chapter map."
    why_human: "Tavus and Convex env writes are operator acts (ROADMAP phase 38 Type: Live, operator). The live payload cannot be read in this verification session (no TAVUS_API_KEY available here). Owner: operator, phase 38."
  - test: "On the first live call (phase 40), listen to Ming and watch the stage: she speaks the SI wording and the in-video positions from the recrawled knowledge base."
    expected: "Ming says SI (never AI) for the brand, discloses that she is an SI host and that the call is transcribed, and answers from the recrawled documents."
    why_human: "Only observable on a real Tavus call; no log, check row or document-readiness state proves spoken wording. Deferred to phase 40 by ROADMAP and CONTEXT D-10/D-13. Tracked in aimee-38-UAT.md test 1 (pending). Owner: phase 40 live call."
---

# Phase 38: PAL Re-provisioning and Knowledge Base — Verification Report (Re-verification)

**Phase goal:** Both live PALs carry the final v2.2 tool schema, prompts and knowledge base, Convex production points at them, and `--check` proves there is no drift.
**Status:** human_needed. Criteria 1, 2 and 4 hold on dated live records and unchanged code. Criterion 3 was proven on 2026-10-15 but is not re-established at HEAD, because the authored prompt has changed since. Criterion 5 is the phase 40 live call. The phase is NOT passed: live acceptance is open.
**Re-verification:** Yes. Previous report: 2026-10-14, human_needed, 4/5.

## What changed since the 2026-10-14 report

1. `scripts/tavus-pal.mjs`: commit `3dcb439` (2026-10-31) removed the `toolCode` helper and the `repos` import. Checked directly:
   - At `3dcb439^`, `toolCode` appears once, in its own definition, so it had no call site. `repoById` and `repoUrl` appeared only in the import and in that helper.
   - `node scripts/tavus-pal.mjs --dry-run --skip-documents` (meet and `--outbound`) run from `git archive` copies of `3dcb439^` and `3dcb439` produces byte-identical output (60,732 bytes for meet). No criterion changes because of `3dcb439`.
2. Other commits in the same file since 2026-10-14 (`3c8807c`, `033af66`) also leave the dry-run output unchanged (hash-identical to HEAD). The `documentSlug` swap in `3c8807c` keeps the README exclusion.
3. `1cdf374` (2026-10-30, "Tools, services and agents") DOES change the authored payloads. Dry-run before and after it differs in both profiles: the Social Narratives line ("coming soon" becomes "live"), the Business Suite and Realm catalogue entries, the hotwords, and the Omega Prime and Agent Substrate description lines. Measured lengths: the 2026-10-14 live meet prompt is recorded as 19,904 characters, and the dry-run of `0df777d` gives exactly 19,904, so the measure matches. HEAD gives 19,937 for meet and 19,908 for voice (the 2026-10-14 voice record is 19,875). No Tavus write is recorded after 2026-10-15, so the live prompt is behind HEAD.
4. `MEETINGS-SETUP.md`: the "Production ids (2026-10-14)" section is unchanged since `0df777d`. A later note (2026-10-15, under "Chapter PDFs the site serves") records the next provision: 48 ready `swc-ming` documents, an 11-entry chapter map read back from Convex, meet check 0 drift / 102 ok / 1 unknown, voice check 0 drift / 101 ok / 1 unknown. The Production ids section therefore lists a stale state (38 documents, six chapters). That is a documentation accuracy warning, not a criterion failure.
5. Covered files `lib/tavus-drift.ts` and `convex/room.ts` last changed in `302895c` (2026-10-14), before the earlier verification passes. Unchanged.
6. Fingerprint recomputed with `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` over the four non-phase covered files (the phase PLAN and SUMMARY files are added automatically). The digest above is that output.

## Goal Achievement

### Observable Truths (roadmap success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Meet PAL has no conferencing layer or invite identity and carries the in-video system prompt; voice PAL carries the FIX-01 voice tool and no presentation or Magic Canvas skill | ✓ VERIFIED (recorded live state, 2026-10-14) | Code: `scripts/tavus-pal.mjs:40-41` (neither profile carries a conferencing identity) and `:1227-1230` (PATCH removes a live `/layers/conferencing`). Meet payload carries the Overlays section (`${outbound ? "" : overlaysSection}`, line 270; the dry-run prompt contains it). Voice payload has `swc_prepare_voice_followup` with its `consent` parameter (dry-run lines 1073-1105). Voice base skills are `internet_search` and `memory` only (`:1092`). Live reads (02 SUMMARY, recorded): meet `p3d4964b89c3` conferencing emptied; voice `p59f24f7ac73` skills `memory` and `internet_search`. Caveat: the live prompt predates `1cdf374` (see Truth 3). |
| 2 | No `docs/ming/README.md` and no operator-instruction `swc-ming` document in Tavus; every manifest document and chapter deck ready under `swc-ming` | ✓ VERIFIED (recorded, 2026-10-15) | Code: `lib/ming-kb.ts` `documentSlug` returns null for `readme.md`, so the README is never in the manifest or the expected set. Manifest: 37 `docs/ming/*.md` (00-36) without README, plus 11 chapter PDFs in `docs/ming/presentations/` (how-we-build and ten plan chapters): 48 expected names, matching the 2026-10-15 record (48 ready). Live: README `d9-34c16767644f` DELETE 204, re-read 404 (2026-10-14). Caveat: document content in Tavus predates the `docs/ming` changes since 2026-10-15 (23 files under `docs/ming` changed since `0df777d`, including chapter PDFs). Ready state and names are proven; content freshness needs the recrawl in human item 1. |
| 3 | `--check` and `--check --outbound` both exit 0 against live tool and document payloads, reporting every connector with only its listed tools, or no MCP layer when empty | ⏳ NOT RE-ESTABLISHED AT HEAD — operator re-run required (human) | Recorded passes: 2026-10-14 (meet 100/101/102 ok, voice 100/101 ok, 0 drift) and 2026-10-15 (meet 102 ok / 1 unknown, voice 101 ok / 1 unknown, 0 drift; the unknown row is `layers.knowledge_base`, which the API does not report). At HEAD, `1cdf374` changed the authored `system_prompt` (meet and voice) and catalogue text after the last recorded provision, so the `system_prompt` row is expected to report drift now. The check logic itself is unchanged in the `0df777d..HEAD` delta for connectors, conferencing and skills; only prompt text, the document source and the removed helper changed. Not a code gap: the remedy is a live provision named in the ROADMAP. |
| 4 | Sydney Convex `loyal-scorpion-703` has `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID` pointing at the provisioned PALs and Ming's face, with `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set | ✓ VERIFIED (recorded read-back, 2026-10-15; env names only) | Code: `convex/room.ts:153` is the sole reader of `TAVUS_CHAPTER_DOCUMENTS` (`parseChapterDocuments(process.env.TAVUS_CHAPTER_DOCUMENTS)`); file unchanged since `302895c`. Recorded: ids `p3d4964b89c3` / `p59f24f7ac73` / `r16378524035`; secrets set (names only); `TAVUS_CHAPTER_DOCUMENTS` read back at 2026-10-15 as the 11-entry map (`how-we-build=d7-…`, `omega-prime=d0-a35f3a7751da` … `ming=d6-175f8afafe59`). Caveat: the Production ids section still shows the 2026-10-14 six-entry map. Documentation fix needed, not a criterion failure. |
| 5 | On the first live call (phase 40), Ming speaks the SI wording and the in-video positions from the recrawled knowledge base | ⏳ DEFERRED to phase 40 (human) | Not observable in this phase. ROADMAP: "graded on the first live call". UAT `aimee-38-UAT.md` test 1 is pending. Listed under Human Verification. |

**Score:** 3/5 truths verified on current evidence (1, 2, 4); 1 needs an operator re-run at HEAD (3); 1 deferred to the phase 40 live call (5).

### Requirements Coverage (PROV-01 → PROV-07)

| Requirement | Proof | Status |
|-------------|-------|--------|
| PROV-01 meet PAL re-provisioned, no conferencing, in-video prompt | Truth 1 | ✓ SATISFIED (recorded; prompt text behind HEAD, see PROV-05) |
| PROV-02 voice PAL re-provisioned, FIX-01 tool, no presentation or Magic Canvas | Truth 1 | ✓ SATISFIED (recorded; voice tool and skill gating in code) |
| PROV-03 README deleted, no operator-instruction document | Truth 2 | ✓ SATISFIED (code exclusion, 204→404, 2026-10-15 name set) |
| PROV-04 KB recrawled, all ready, Ming speaks SI wording and positions | Corpus leg: Truth 2. Speech leg: Truth 5 (phase 40) | ◐ PARTIAL, open by design |
| PROV-05 both `--check` exit 0 | Truth 3 | ⏳ NEEDS OPERATOR RE-RUN at HEAD (recorded pass 2026-10-15) |
| PROV-06 Sydney Convex env | Truth 4 | ✓ SATISFIED (recorded read-back 2026-10-15) |
| PROV-07 connectors linked, only listed tools, reported by `--check` | Truth 3 caveat: ids-only connector comparison; the per-tool list comes from live reads recorded on 2026-10-14 | ✓ SATISFIED (recorded; connector code outside the changed range) |

`REQUIREMENTS.md` currently marks PROV-01 to PROV-03, PROV-05 to PROV-07 complete and PROV-04 pending. That is consistent with the rows above, except that PROV-05 rests on a 2026-10-15 record and needs the operator re-run for HEAD. No edits made here.

### Anti-Patterns / Redaction

- No secret values were read or written. `TAVUS_API_KEY` is not in this session's environment; no Convex or Tavus call was made. Dry runs used `--skip-documents` and no key.
- The new dry-run output and measurements were taken from `git archive` copies in `/tmp`. Nothing in the repository was modified.
- `MEETINGS-SETUP.md` Production ids section (2026-10-14 snapshot) conflicts with the 2026-10-15 note under "Chapter PDFs the site serves" (48 documents, 11-entry map). Doc fix needed (operator/owner).

### Notes (not gaps — outside any PROV requirement)

1. **Hindsight env unset (as of 2026-10-14):** `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` were unset on Sydney Convex and Vercel production. Not re-checked here. Phase 40 prerequisite (CALL-07 and FIX-05 depend on it).
2. **Voice PAL keeps a Linear write connector** (`cb-957c05c70ed8`, `save_issue`). Open owner question (SEC-38-R1, below block threshold).
3. **Authored prompt has moved on since the last live write:** `1cdf374` (see above) and any later prompt input changes. The operator re-provision in human item 1 closes this.

### Human Verification Required

#### 1. Re-provision both PALs from HEAD and re-run `--check` (criterion 3, PROV-05; operator, phase 38)

**Test:** From HEAD: `node scripts/tavus-pal.mjs`, then `node scripts/tavus-pal.mjs --outbound`, then `--check` and `--check --outbound` with the same `TAVUS_CONNECTORS` value as the last run. Recrawl the `swc-ming` documents so their content matches `docs/ming` at HEAD. Record the outcome in `MEETINGS-SETUP.md` Production ids and correct the stale 38-document, six-entry text.
**Expected:** Both provisioning runs exit 0. Both `--check` runs exit 0 with 0 drift. Live `system_prompt`, tools and documents rows match HEAD. The Convex `TAVUS_CHAPTER_DOCUMENTS` map matches the ready chapter decks.
**Why human:** Tavus and Convex writes are operator acts (ROADMAP phase 38, Type: Live, operator). The live payload cannot be read from this verification session.

#### 2. Ming speaks the SI wording and the in-video positions on the first live call (criterion 5; phase 40)

**Test:** On the first live call (the phase 40 session), listen to Ming and watch the stage.
**Expected:** She says SI (never AI) for the brand, discloses that she is an SI host and that the call is transcribed, and answers from the recrawled documents.
**Why human:** Only observable on a real Tavus call; no log, check row or readiness state proves spoken wording. Deferred to phase 40 by ROADMAP and CONTEXT D-10/D-13. Tracked in `aimee-38-UAT.md` test 1 (pending).

### Gaps Summary

No code gaps. The code paths for criteria 1 to 4 exist and are unchanged in the relevant ranges. Commit `3dcb439` does not change any criterion. Criteria 1, 2 and 4 hold on dated live records. Criterion 3 was proven on 2026-10-15 but is not re-established at HEAD: the live PALs are behind the authored prompt changed by `1cdf374`, so an operator re-provision and `--check` run is required. Criterion 5 is the phase 40 live call. Status is human_needed. The phase is not passed, because the live acceptance is open.

---
_Verified: 2026-10-31_
_Verifier: the agent (gsd-verifier)_
