---
phase: 38-pal-re-provisioning-and-knowledge-base
verified: 2026-11-12T08:24:17Z
status: human_needed
score: 0/5 success criteria verified at HEAD on live evidence; code-side proof present for criteria 1 to 4; criterion 5 deferred to the phase 40 live call
verified_commit: b8ab49f (branch feat/mob-closeout-2)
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
covered_digest: "v3:sha256:28c0955f709beea94f9b71ca64de744395bffa3ed72fd2bc35d685d3b434e5ea"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 0/5 (report dated 2026-11-10, verified commit a0104f6)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "Previous report was stale: the covered digest no longer matched because MEETINGS-SETUP.md changed (one line, connector step now says `--apply`). No code gap was found; every open item is an operator or live-call act."
human_verification:
  - test: "Operator re-provision and read-only checks, then record the outcome in MEETINGS-SETUP.md Production ids"
    expected: "Both --apply runs exit 0. Both --check runs exit 0 with no DRIFT rows. All 48 expected swc-ming documents (37 manifest documents without README plus 11 chapter decks) are ready. No README document. TAVUS_PAL_ID, TAVUS_OUTBOUND_PAL_ID, TAVUS_FACE_ID, TAVUS_API_KEY and SITE_SERVER_SECRET set on Sydney Convex loyal-scorpion-703, with TAVUS_CHAPTER_DOCUMENTS matching the ready chapter map."
    why_human: "Tavus and Convex writes are operator acts (ROADMAP phase 38, Type: Live, operator). This verification made no provider request and holds no TAVUS_API_KEY. The recorded 2026-10-14 state covers 38 documents, not the current 48, and predates the 1cdf374 prompt change and the docs/ming edits."
  - test: "On the first live call (phase 40), listen to Ming and watch the stage"
    expected: "She says SI (never AI) for the brand, discloses that she is an SI host and that the call is transcribed, and answers from the recrawled documents."
    why_human: "Only observable on a real Tavus call. Tracked in aimee-38-UAT.md test 1 (pending)."
---

# Phase 38: PAL Re-provisioning and Knowledge Base - Verification Report

**Phase goal:** Both live PALs carry the final v2.2 tool schema, prompts and knowledge base, Convex production points at them, and `--check` proves there is no drift.
**Verified commit:** b8ab49f on `feat/mob-closeout-2`.
**Status:** human_needed. Code paths for criteria 1 to 4 are present. Live state cannot be proven at HEAD from this run: the recorded live state is from 2026-10-14/15 and the corpus and prompts have changed since. Criterion 5 is the phase 40 live call.

## Scope and evidence basis

- No Tavus or Convex request was made, no secret was fetched, and no dry run was executed. Live state below is taken from dated SUMMARY and `MEETINGS-SETUP.md` records and is labelled as recorded, not observed.
- Code read at HEAD: `scripts/tavus-pal.mjs`, `lib/ming-kb.ts`, `MEETINGS-SETUP.md`, `app/api/tavus/tools/voice-followup/route.ts`, `convex/room.ts`, and the `docs/ming` file set. Read-only `git` and `grep` only.
- Covered-input change since the last run: `MEETINGS-SETUP.md` (one line). Fingerprint recomputed over the 61 covered paths with `gsd_run query verification.fingerprint`.

## Goal Achievement

### Observable Truths (roadmap success criteria)

| # | Truth | Status | Evidence at b8ab49f |
|---|-------|--------|---------------------|
| 1 | Meet PAL has no conferencing layer and carries the in-video prompt; voice PAL carries the FIX-01 voice tool and no presentation or Magic Canvas skill | ? UNCERTAIN (code verified; live state operator-only) | Code: `scripts/tavus-pal.mjs:46-47` (neither profile carries a conferencing identity); `:1253-1256` PATCH removes a live `/layers/conferencing`; `:804` `swc_prepare_voice_followup` defined in the shared tool set. Live: recorded 2026-10-14 (meet `p3d4964b89c3`, voice `p59f24f7ac73`). The prompts changed in `1cdf374` after that record, so the live prompt is behind HEAD. |
| 2 | No `docs/ming/README.md` and no operator-instruction `swc-ming` document in Tavus; every manifest document and chapter deck ready under `swc-ming` | ? UNCERTAIN (code verified; live state operator-only) | Code: `lib/ming-kb.ts` `documentSlug` excludes `readme.md`. Manifest at HEAD: 37 `docs/ming/*.md` (00 to 36, excluding README) plus 11 chapter PDFs, 48 expected names. Recorded: README `d9-34c16767644f` DELETE returned 204 and re-read 404 on 2026-10-14; 38 documents ready at that time (32 manifest plus 6 chapters). The current corpus is 10 documents and 5 chapters larger, so the recrawl must be repeated. |
| 3 | `--check` and `--check --outbound` exit 0 against live payloads, reporting every `TAVUS_CONNECTORS` connector with only its listed tools, or no MCP layer when empty | ? UNCERTAIN (code verified; live run required) | Code: `checkDrift()` issues only GET requests; exit 1 only on drift. Write gate: writes require `--apply` (`:33`), a bare run previews and exits 0 before any request, and `--check` with `--apply` exits 1 (`:34-37`). Recorded exit 0 on 2026-10-15 at the old corpus; not re-run. |
| 4 | Sydney Convex `loyal-scorpion-703` has `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID` pointing at the provisioned PALs and face, with `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set (names only) | ? UNCERTAIN (operator env state; recorded only) | Code: `convex/room.ts` and related Convex/app code read these names. Recorded in `MEETINGS-SETUP.md` Production ids: `TAVUS_PAL_ID=p3d4964b89c3`, `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73`, `TAVUS_FACE_ID=r16378524035`, and `TAVUS_CHAPTER_DOCUMENTS` read back. Not re-read at HEAD. |
| 5 | On the first live call (phase 40), Ming speaks the SI wording and the in-video positions from the recrawled knowledge base | ⏳ DEFERRED to phase 40 (human) | Not observable in this phase. `aimee-38-UAT.md` test 1 is pending. |

**Score:** 0/5 criteria verified at HEAD on live evidence. Code-side proof is present for 1 to 4. Criterion 5 is deferred.

### Corrections to the SUMMARY records

1. **Expected document set.** `aimee-38-02-SUMMARY.md` and `aimee-38-03-SUMMARY.md` record 38 documents (32 manifest plus 6 chapters) as ready. HEAD expects 48 (37 manifest plus 11 chapter decks). The 38-document readiness does not cover the current corpus. Operator action, not a code gap.
2. **Command form.** Writes need `--apply` (`scripts/tavus-pal.mjs:33`). Any operator step must use `--apply`. `MEETINGS-SETUP.md` already does.
3. **Voice route.** `app/api/tavus/tools/voice-followup/route.ts` checks native `consent === true`. Runtime behaviour in phase 40 was not audited here.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/tavus-pal.mjs` | Meet and voice provisioning, GET-only drift check, write gate | ✓ VERIFIED (code) | Write gate `--apply`; conferencing removal; voice skill gating; voice tool in shared set. |
| `lib/ming-kb.ts` | Manifest excludes README, sources corpus from `docs/ming` | ✓ VERIFIED (code) | `documentSlug` excludes `readme.md`. |
| `MEETINGS-SETUP.md` | Runbook with `--apply` commands and Production ids | ⚠️ PARTIAL | Commands correct; Production ids section dated 2026-10-14 and stale (38 documents, six-chapter map). |
| `docs/ming/*.md`, `docs/ming/presentations/*.pdf` | 37 manifest documents plus 11 chapter decks | ✓ VERIFIED (code) | Counts match the manifest and the chapter list. Content changed since the last recorded recrawl. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/tavus-pal.mjs` profile payload | Tavus PAL (live) | `--apply` PATCH/POST | ? OPERATOR | Not exercised at HEAD. |
| `scripts/tavus-pal.mjs` `checkDrift` | Tavus PAL (live) | GET-only | ✓ WIRED (code) | No write verb in the read path. |
| `lib/ming-kb.ts` manifest | Tavus `swc-ming` documents | `upsertDocuments` recrawl (`--apply`) | ? OPERATOR | Live documents not re-read at HEAD. |
| `swc_prepare_voice_followup` tool | `app/api/tavus/tools/voice-followup` | `consent` boolean body template | ✓ WIRED (code) | Route checks `consent === true`. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Fingerprint over covered set | `gsd_run query verification.fingerprint <phase-dir> --files <61 paths>` | exit 0, digest `v3:sha256:28c0955f…` | ✓ PASS |
| Live `--check` (both profiles) | Requires Convex secrets and provider calls | Not run | ? SKIP (human) |
| Phase 40 spoken wording | Live call | Not runnable | ? SKIP (human) |

### Requirements Coverage (PROV-01 to PROV-07)

| Requirement | Status at HEAD | Evidence |
|-------------|----------------|----------|
| PROV-01 meet PAL re-provisioned, no conferencing, in-video prompt | ? OPERATOR | Code: truth 1. Live: recorded 2026-10-14. |
| PROV-02 voice PAL re-provisioned, FIX-01 tool, no presentation or Magic Canvas | ? OPERATOR | Code: truth 1. Live: recorded 2026-10-14. |
| PROV-03 README deleted, no operator-instruction document | ? OPERATOR | Code: truth 2. Live: recorded 2026-10-14 (204, then 404). |
| PROV-04 KB recrawled, all ready, Ming speaks SI wording and positions | ◐ PARTIAL | Corpus leg needs a recrawl against the 48-document set. Speech leg is truth 5 (phase 40). REQUIREMENTS.md shows Pending. |
| PROV-05 both `--check` exit 0 | ? OPERATOR | Code: truth 3. Live: recorded 2026-10-15, behind HEAD. |
| PROV-06 Sydney Convex env | ? OPERATOR | Code: truth 4. Recorded read-back 2026-10-14/15. |
| PROV-07 connectors linked, only listed tools, reported by `--check` | ? OPERATOR | `cb-957c05c70ed8` with `save_issue` recorded; `--check` reports it on the next run. |

No orphaned requirements: all of PROV-01 to PROV-07 are declared by the plans.

## Human Verification Required

Every item stays open. None may be marked passed from this report.

### 1. Operator re-provision and read-only checks (criteria 1 to 4; PROV-01 to PROV-07)

**Test:** With the same `TAVUS_CONNECTORS` value as the last run (`[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]`):

```
TAVUS_API_KEY=... TAVUS_PAL_ID=p3d4964b89c3 TAVUS_FACE_ID=r16378524035 SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]' node scripts/tavus-pal.mjs --apply
TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]' node scripts/tavus-pal.mjs --outbound --apply
TAVUS_API_KEY=... TAVUS_PAL_ID=p3d4964b89c3 TAVUS_CHAPTER_DOCUMENTS=<value read from Convex> node scripts/tavus-pal.mjs --check
TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 node scripts/tavus-pal.mjs --check --outbound
```

Then read back `TAVUS_CHAPTER_DOCUMENTS` on Sydney Convex `loyal-scorpion-703` and compare it with the ready chapter map.

**Expected:** Both `--apply` runs exit 0. Both `--check` runs exit 0 with no `DRIFT` rows; any `?` row is recorded. All 48 expected documents are `ready` under `swc-ming`, and no README document exists. Convex holds the required names (values never recorded). Record the outcome in `MEETINGS-SETUP.md` Production ids and correct the 38-document, six-entry text.

**Why human:** Tavus and Convex writes are operator acts. This verification made no provider request and holds no `TAVUS_API_KEY`.

### 2. Ming speaks the SI wording and the in-video positions on the first live call (criterion 5; phase 40)

**Test:** On the first live call (phase 40 session), listen to Ming and watch the stage.

**Expected:** She says SI (never AI) for the brand, discloses that she is an SI host and that the call is transcribed, and answers from the recrawled documents.

**Why human:** Only observable on a real Tavus call. Tracked in `aimee-38-UAT.md` test 1 (pending).

## Gaps Summary

No code gaps at b8ab49f. The write gate, README exclusion, conferencing removal, voice skill gating, voice consent tool and GET-only drift check are present. The phase is not passed because criteria 1 to 4 depend on live Tavus and Convex state that was last recorded on 2026-10-14/15, before the prompts and the `docs/ming` corpus changed (the recorded 38-document set is now 48 expected). Criterion 5 is the phase 40 live call. Status is `human_needed`.

---

_Verified: 2026-11-12T08:24:17Z_
_Verifier: Claude (gsd-verifier)_
