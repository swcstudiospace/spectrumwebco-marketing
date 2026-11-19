---
phase: 38-pal-re-provisioning-and-knowledge-base
verified: 2026-11-19T03:08:06Z
status: human_needed
score: 4/5 success criteria verified on live evidence at main 35dd8bc; criterion 5 (Ming speaks the SI wording and in-video positions) is observable only on the phase 40 live call
verified_commit: 35dd8bc (main; a5ea4cf #263 deployed, a7f9337 #262 and 35dd8bc #264 touch no covered file)
covered_files:
  - .planning/milestones/v2.2-REQUIREMENTS.md
  - .planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-SUMMARY.md
  - MEETINGS-SETUP.md
  - app/api/tavus/tools/voice-followup/route.ts
  - convex/room.ts
  - docs/OWNER-ACTIONS-v2.2.md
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
  - docs/ming/33-mock-meeting-substrate.md
  - docs/ming/34-mock-meeting-swarm.md
  - docs/ming/35-mock-meeting-purple-team.md
  - docs/ming/36-mock-meeting-ming.md
  - docs/ming/README.md
  - docs/ming/presentations/consented-voice.pdf
  - docs/ming/presentations/convex-and-supabase.pdf
  - docs/ming/presentations/how-we-build.pdf
  - docs/ming/presentations/member-dashboard.pdf
  - docs/ming/presentations/ming.pdf
  - docs/ming/presentations/omega-prime.pdf
  - docs/ming/presentations/purple-team.pdf
  - docs/ming/presentations/rag-assistant.pdf
  - docs/ming/presentations/substrate.pdf
  - docs/ming/presentations/swarm.pdf
  - docs/ming/presentations/video-intake.pdf
  - lib/ming-kb.ts
  - lib/tavus-drift.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:0aec1775adbc87a97e242d5d71c71415553408f03acfd544c1b21564542b0603"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 0/5 at b8ab49f on live evidence (report dated 2026-11-12)
  gaps_closed:
    - "Criterion 1 / PROV-01, PROV-02: both PALs republished with --apply from the deployed code; --check reports 0 drift on system_prompt, conferencing, tools and skills"
    - "Criterion 2 / PROV-03, PROV-04 corpus leg: 52 swc-ming documents recrawled 2026-11-18/19, 4 stale pre-rename documents deleted, 48 ready; --check documents row ok"
    - "Criterion 3 / PROV-05, PROV-07: --check (meet) and --check --outbound both exit 0 with 0 drift, layers.mcp row ok for cb-957c05c70ed8 with save_issue"
    - "Criterion 4 / PROV-06: Sydney Convex loyal-scorpion-703 read back 2026-11-19 by this verifier (ids match, secrets present, 11-chapter map)"
  gaps_remaining: []
  regressions: []
  note: "Covered set re-derived: the phase 59-62 rename (#260) replaced 33/34-mock-meeting-agent-* and presentations/agent-*.pdf with *-substrate / *-swarm names; phase dir moved under .planning/milestones/v2.2-phases/."
advisory:
  - finding: "MEETINGS-SETUP.md 'Production ids (2026-10-14)' still records 38 documents, the six-chapter map and the 2026-10-14 runs; it does not record the 2026-11-19 republish, the 48-document set or the 11-chapter map"
    category: other
    reason: "Runbook record is outside this phase directory; not a roadmap criterion. Resolve by updating that section (Main/owner of MEETINGS-SETUP.md)."
    evidence_status: "observed in MEETINGS-SETUP.md:114-120 at 35dd8bc"
human_verification:
  - test: "On the first live call (phase 40; docs/OWNER-ACTIONS-v2.2.md section 3, items B.4 and C.14), listen to Ming and watch the stage"
    expected: "Tavus discloses an SI host before the greeting; Ming says 'I'm Ming', says SI (never AI) for the brand, says the call is transcribed, answers from the recrawled swc-ming documents (for example the price refusal 'Any figure comes from Ove in writing after he's read this call'), and the in-video positions/overlays match the knowledge documents"
    why_human: "Only observable on a real Tavus call. Tracked in aimee-38-UAT.md test 1 (pending) and graded together with the matching phase 40 criterion."
---

# Phase 38: PAL Re-provisioning and Knowledge Base - Verification Report

## Re-verification 2026-11-19 (main 35dd8bc)

**Phase goal:** Both live PALs carry the final v2.2 tool schema, prompts and knowledge base, Convex production points at them, and `--check` proves there is no drift.
**Status:** human_needed. Criteria 1 to 4 are met on live evidence. Criterion 5 is observable only on the phase 40 live call (`docs/OWNER-ACTIONS-v2.2.md` section 3).
**Score:** 4/5 success criteria verified; 0 present-but-behavior-unverified.

### Evidence basis

- **Operator runs (orchestrator, 2026-11-18/19, recorded as reported):** after PR #263 (a5ea4cf) merged and deployed to production (Vercel success), `node scripts/tavus-pal.mjs --apply` (meet) printed `Updated Ming (meet).` and `--outbound --apply` updated the voice PAL, with env from Sydney Convex `loyal-scorpion-703` and `TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]'`. All 52 `swc-ming` documents were recrawled (throttled around Tavus's 429 crawl limit), then 4 stale pre-rename documents were deleted (`agent-substrate` d1-8b68e477f2e6, `agent-swarm` d2-40653059df48, `33-mock-meeting-agent-substrate` da-b095982e006d, `34-mock-meeting-agent-swarm` de-58596c33285f), leaving 48, all ready. `--check`: meet PAL `p3d4964b89c3` 0 drift, 102 ok, 1 unknown; `--check --outbound`: voice PAL `p59f24f7ac73` 0 drift, 101 ok, 1 unknown; both exit 0. The one unknown on each is `layers.knowledge_base` (the API does not report it; `lib/tavus-drift.ts` reports an unreported layer as unknown, never drift).
- **Read by this verifier (read-only, 2026-11-19):** Convex `env get` on `.env.sydney` (`CONVEX_DEPLOYMENT=loyal-scorpion-703`): `TAVUS_PAL_ID=p3d4964b89c3`, `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73`, `TAVUS_FACE_ID=r16378524035`; `TAVUS_API_KEY` set (32 chars) and `SITE_SERVER_SECRET` set (64 chars), values not printed; `TAVUS_CHAPTER_DOCUMENTS` keys `how-we-build, video-intake, convex-and-supabase, rag-assistant, consented-voice, member-dashboard, omega-prime, substrate, swarm, purple-team, ming` with `substrate=d4-ec6706b1ff77` and `swarm=d0-12d7a7af9b48`. No Tavus request was made by this verifier.
- **Code at 35dd8bc:** `git diff --stat a5ea4cf 35dd8bc` over `scripts/`, `lib/ming-kb.ts`, `lib/tavus-drift.ts`, `docs/ming/`, `MEETINGS-SETUP.md`, `convex/room.ts`, `app/api/tavus/` is empty, so the deployed code the republish ran from is the code verified here. Manifest: 37 `docs/ming/*.md` (README excluded by `lib/ming-kb.ts:23`) plus 11 chapters (`CHAPTERS = ["how-we-build", ...PLAN_IDS]`, `scripts/tavus-pal.mjs:717`) = 48 expected names (`:1328`).
- **Targeted tests:** `npx vitest run lib/tavus-drift.test.ts lib/ming-kb.test.ts lib/tavus-pal-script.test.ts` → 3 files, 71 tests passed.

### What `--check` 0 drift proves (`lib/tavus-drift.ts` `diffPal`)

| Row | Compared | Consequence of 0 drift |
|-----|----------|------------------------|
| `system_prompt` | sha fingerprint of the repo prompt vs live | Live prompt is the repo prompt at 35dd8bc (SI identity `scripts/tavus-pal.mjs:189`, never-human rule `:238`, transcription `:239`, Overlays section on meet `:286`) |
| `verbal_disclosure`, `visual_disclosure` | exact text | Live: "I'm Ming, the SI host for …, a Super Intelligence, not a person." / "… an SI host … This call is transcribed." (`:359-360`) |
| `conferencing.username`, `conferencing.allowlist` | must be absent | No invite identity or allowlist on either PAL |
| tool rows | name, schema, delivery per tool | Voice PAL carries `swc_prepare_voice_followup` (FIX-01, `:804`) with its `consent` parameter |
| `skills.attached` | exact set | Meet: presentation, magic_canvas, internet_search, memory. Voice: internet_search, memory only (`:1113`) |
| `documents` | ready-name set equals the 48 expected | No README, no stale pre-rename name, every manifest document and chapter deck ready |
| `chapter_documents` | Convex map vs live ready chapter ids (meet) | Reported ok with the Convex map supplied |
| `layers.mcp` + `layers.mcp.connectors` | connector ids and exact `connector_tools` arrays | Only `cb-957c05c70ed8` with only `save_issue` |

### Observable Truths (roadmap success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Meet PAL has no conferencing layer and carries the in-video prompt; voice PAL carries the FIX-01 voice tool and no presentation or Magic Canvas skill | ✓ VERIFIED | `--apply` both profiles from deployed code; `--check` 0 drift on `system_prompt`, `conferencing.*`, tool rows and `skills.attached` (table above). |
| 2 | No `docs/ming/README.md` and no operator-instruction `swc-ming` document in Tavus; every manifest document and chapter deck ready under `swc-ming` | ✓ VERIFIED | Recrawl 2026-11-18/19, 4 stale documents deleted, 48 ready; `documents` row ok (set equality, so an extra README or stale name would be drift). |
| 3 | `--check` and `--check --outbound` exit 0 against live payloads, reporting every `TAVUS_CONNECTORS` connector with only its listed tools | ✓ VERIFIED | Meet 0 drift / 102 ok / 1 unknown; voice 0 drift / 101 ok / 1 unknown; both exit 0. `layers.mcp` ok. |
| 4 | Sydney Convex `loyal-scorpion-703` has `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID` pointing at the provisioned PALs and face, with `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set | ✓ VERIFIED | Read back by this verifier 2026-11-19 (names and public ids only); ids equal the PALs `--check` ran against; `TAVUS_CHAPTER_DOCUMENTS` holds the 11-chapter map. |
| 5 | On the first live call (phase 40), Ming speaks the SI wording and the in-video positions from the recrawled knowledge base | ? HUMAN (phase 40 live call) | Inputs are live and drift-free (truths 1 to 3). Speech is observable only on a real call: `docs/OWNER-ACTIONS-v2.2.md` section 3, B.4 (SI host disclosure, "I'm Ming", transcribed) and C.14 (never "AI", no prices or dates). `aimee-38-UAT.md` test 1 pending. |

### Requirements Coverage (PROV-01 to PROV-07)

| Requirement | Status | Evidence |
|-------------|--------|----------|
| PROV-01 meet PAL re-provisioned, no conferencing, in-video prompt | ✓ SATISFIED | Truth 1. |
| PROV-02 voice PAL re-provisioned, FIX-01 tool, no presentation or Magic Canvas | ✓ SATISFIED | Truth 1. |
| PROV-03 README deleted, no operator-instruction document | ✓ SATISFIED | Truth 2. |
| PROV-04 KB recrawled, all ready, Ming speaks SI wording and positions | ◐ PARTIAL | Corpus leg satisfied (truth 2, 48 of 48 ready 2026-11-19). Speech leg is truth 5 (phase 40). `v2.2-REQUIREMENTS.md` keeps PROV-04 Pending, which is correct; its status note still says "38 of 38 ready" (2026-10-14) and should read 48 of 48 (2026-11-19) when that file is next edited. |
| PROV-05 both `--check` exit 0 | ✓ SATISFIED | Truth 3. |
| PROV-06 Sydney Convex env | ✓ SATISFIED | Truth 4. |
| PROV-07 connectors linked, only listed tools, reported by `--check` | ✓ SATISFIED | `layers.mcp` ok with `cb-957c05c70ed8: save_issue`; owner's connector kept linked (orchestrator). `--check` does not read `oauth_status`; linkage last read directly as `linked` on 2026-10-14 (`MEETINGS-SETUP.md`). |

### Corrections to the orchestrator evidence

- The BANNED-safe price refusal "Any figure comes from Ove in writing after he's read this call" is in the knowledge documents (`docs/ming/08-speech-and-edge-cases.md:35`, `docs/ming/10-sample-meeting-transcripts.md:23`; `05-engagement-model-and-boundaries.md:36` words it "Every figure comes in writing from Ove"), not in the system prompt. The system prompt carries the SI wording, the never-say list (`:198`, includes "That'll cost") and the written-scope rule (`:174`). Both are live: the prompt by the `system_prompt` hash, the documents by the 2026-11-18/19 recrawl. `--check` compares document names, not content; content freshness rests on the recrawl.

### Advisory

| # | Finding | Category | Why advisory |
|---|---------|----------|--------------|
| 1 | `MEETINGS-SETUP.md` "Production ids (2026-10-14)" still records 38 documents, the six-chapter map and the October runs | other | Runbook record outside this phase directory; not a roadmap criterion. Update it with the 2026-11-19 republish, 48 documents and the 11-chapter map. |

### Human Verification Required

1. **Ming speaks the SI wording and the in-video positions (criterion 5, PROV-04 speech leg).** Run the phase 40 call per `docs/OWNER-ACTIONS-v2.2.md` section 3. Expected: SI host disclosure before the greeting, "I'm Ming", "transcribed", never "AI", no figures or dates (refusal from the knowledge documents), overlays and positions matching the documents. Record in the phase 40 results; it grades `aimee-38-UAT.md` test 1 too. The precondition in section 3 ("both Ming PALs check clean and the chapter decks are set on Sydney (phase 38)") is met by this re-verification.

### Gaps Summary

No gaps. Every operator item from the 2026-11-12 report is closed on live evidence. The only open item is the live-call observation, so the status is `human_needed`, not `passed`.

---

## Prior verification 2026-11-12 (b8ab49f)

Kept for history. Its live-state statuses (truths 1 to 4 UNCERTAIN, PROV-01 to PROV-07 OPERATOR, human item 1) are superseded by the re-verification above.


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
