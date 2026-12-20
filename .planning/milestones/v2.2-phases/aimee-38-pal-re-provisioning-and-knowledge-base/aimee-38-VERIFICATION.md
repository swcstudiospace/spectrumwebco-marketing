---
phase: 38-pal-re-provisioning-and-knowledge-base
verified: 2026-11-26T15:36:43Z
status: human_needed
score: 4/5 success criteria verified (fresh local inspection and targeted tests at HEAD 220ce92, which includes gatefix 220ce92 over 122628a — a test-file typing change plus `.env.example` doc only, same behaviors; the live legs in truths 3-4 rest on the 2026-11-19 record — 35dd8bc predates the 122628a fix — and were not re-run under the new stricter checker; criterion 5 (Ming speaks the SI wording and the in-video positions) is observable only on the phase 40 live call)
verified_commit: 220ce92 (HEAD; gatefix 220ce92 "fix(38): Fix38 regressions — NODE_ENV type and TAVUS_API_BASE env doc" changes only `.env.example` (+3 lines documenting the `TAVUS_API_BASE` test seam) and `lib/tavus-pal-script.test.ts` (+3 lines adding `NODE_ENV: "test"` literals at :172, :205, :248 — typed env literals, same stub scenarios and assertions; over prior HEAD 122628a4 which carried the CR-01/WR-01..WR-06 fix. The 2026-11-19 byte-identical claim from the earlier verification no longer holds because 122628a already broke it; 220ce92 does not change it further)
covered_files:
  - .env.example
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
  - lib/tavus-drift.test.ts
  - lib/tavus-drift.ts
  - lib/tavus-pal-script.test.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:75b06080b170e739ec458f0c52b4f5961c6e160585efe6efc6d4fae454966587"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 4/5
  gaps_closed: []
  gaps_remaining:
    - "Criterion 5 (Ming speaks the SI wording and the in-video positions on the first live call, phase 40) — observable only on a real Tavus call; aimee-38-UAT.md test 1 still pending"
    - "Operator freshness: live --apply/--check exit-0 under the stricter checker at 220ce92 (CR-01 throw, WR-01 MCP removal + tool scope, WR-02 INCOMPLETE, WR-04 waitForReady) has not been run against live Tavus/Convex; prior live exit-0 was recorded with the pre-fix 35dd8bc code"
  regressions: []
human_verification:
  - test: "On the first live call (phase 40 session), listen to Ming and watch the stage."
    expected: "She discloses she is an SI host, says 'I'm Ming', says SI (never AI) for the brand, says the call is transcribed, declines figures and dates, and answers from the recrawled 48 documents while the in-video positions match the content."
    why_human: "Only observable on a real Tavus call. Tracked in aimee-38-UAT.md test 1 (pending) and docs/OWNER-ACTIONS-v2.2.md section 3, B.4 and C.14."
  - test: "Optional owner resume: re-run the four live commands (both --apply, both --check) to refresh the 2026-11-19 evidence against the current tree at 220ce92."
    expected: "Both --apply runs exit 0 (CR-01: presentation upsert failure throws; WR-04: documents awaited ready; WR-01: stale layers.mcp removed only when TAVUS_CONNECTORS is empty and present live). Both --check runs exit 0 with no DRIFT and no INCOMPLETE rows (WR-02: any unknown beyond layers.knowledge_base fails; WR-01: layers.mcp.connector_tools compared; WR-03: malformed conferencing is unknown, not ok); the only ? row is layers.knowledge_base (allowlisted). All 48 expected documents ready under swc-ming, no README document; Sydney Convex holds the required names."
    why_human: "Tavus and Convex writes are operator acts requiring TAVUS_API_KEY and Sydney credentials. This verification made no provider request; the new --check binary has never been run live."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 38: PAL Re-provisioning and Knowledge Base Verification Report

**Phase Goal:** Both live PALs carry the final v2.2 tool schema, prompts and knowledge base, Convex production points at them, and `--check` proves there is no drift
**Verified:** 2026-11-26 (re-verification at HEAD `220ce92`, which includes gatefix `220ce92` over `122628a`)
**Status:** human_needed
**Re-verification:** Yes — prior verification was `human_needed` 4/5 at `122628a4` (2026-11-26). This refresh re-verifies at HEAD `220ce92` after gatefix `220ce92` added `NODE_ENV: "test"` literals to three stub-run calls in `lib/tavus-pal-script.test.ts` (:172, :205, :248) and documented the `TAVUS_API_BASE` test seam in `.env.example` (:55-57). The gatefix changes no provisioning behavior — the stub scenarios, assertions, and authored payload are identical.

## Method and honesty note

Phase 38 is an operator phase: the goal lives in live Tavus and Convex state, not in the repo. This verifier inspected the current tree, ran the script's offline dry-runs, and ran the two directly related test files (`lib/tavus-drift.test.ts`, `lib/tavus-pal-script.test.ts`, 47 tests) at HEAD `220ce92`. This verifier made **no provider request** (no `--check`, no recrawl, no provisioning) and holds no `TAVUS_API_KEY`, so the live exit-0 claims in truths 3–4 rest on the 2026-11-19 record (`MEETINGS-SETUP.md` Production ids, `STATE.md` current position) rather than a fresh live run.

The fix `122628a` **breaks the prior byte-identical argument**: `git diff --stat 35dd8bc..HEAD` over `scripts/tavus-pal.mjs` and `lib/tavus-drift.ts` is no longer empty. The fix does not change the authored payload (name, prompt, greeting, tools, skills, face, document manifest — its diff touches upsert/check paths, not the `authored` object), so the PALs provisioned on 2026-11-19 are expected to still match the expected payload, but the *checker* is now stricter (new `layers.mcp.connector_tools` row, `INCOMPLETE` on any non-allowlisted unknown, malformed conferencing reads `unknown`). Whether the live PALs still exit 0 under the new binary is **unprobed** and is the operator-freshness human item below. `aimee-38-REVIEW-DISPOSITION.md` still marks all CR-01/WR-01..WR-06 as `open` (not touched by either fix — a doc-reconciliation tidy, not a phase-goal gap). The gatefix `220ce92` touches neither `scripts/tavus-pal.mjs` nor `lib/tavus-drift.ts`, so it does not change that calculus.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Meet PAL re-provisioned with no conferencing layer and the in-video prompt; voice PAL carries the FIX-01 voice tool and no presentation or Magic Canvas skill | ✓ VERIFIED | Offline `--dry-run` and `--outbound --dry-run` exit 0 at HEAD `220ce92` (this run). Conferencing removal: `scripts/tavus-pal.mjs:1308` PATCHes `remove /layers/conferencing` when present; neither profile carries a conferencing identity (`:47-48`). Voice skill gating: `:1159-1163` (`expectedSkills`: outbound gets only `internet_search`, `memory`; `presentation`/`magic_canvas` excluded), `:1165` attaches only `want`. Voice tool: `:806-819` defines `swc_prepare_voice_followup` with the `consent` parameter and `"{consent}"` placeholder; route enforces native boolean (`app/api/tavus/tools/voice-followup/route.ts:12`). |
| 2 | No `docs/ming/README.md` document in Tavus, no operator-instruction `swc-ming` document, and every manifest document and chapter deck ready under `swc-ming` | ✓ VERIFIED | Current tree: `docs/ming/` holds 38 `.md` files (00–36 plus `README.md`); `lib/ming-kb.ts:22-23` (`documentSlug()` returns null for `readme.md`) excludes the README from the manifest, so the README stays a repo index only. `docs/ming/presentations/` holds 11 PDFs; `scripts/tavus-pal.mjs:719` sets `CHAPTERS = ["how-we-build", ...PLAN_IDS]`, i.e. 37 + 11 = 48 expected names. Live record: `MEETINGS-SETUP.md:117` (48 `swc-ming` documents all `ready`, recrawled 2026-11-18/19; the four pre-rename documents deleted). WR-05 closed in code: `MEETINGS-SETUP.md:130` reads eleven decks. |
| 3 | `--check` and `--check --outbound` exit 0 against live payloads, reporting every `TAVUS_CONNECTORS` connector with only its listed tools, or no MCP layer when empty | ✓ VERIFIED (code-side + recorded live record; live exit-0 under the new stricter checker unprobed — see Human Verification) | Drift oracle is GET-only by construction: `checkDrift()` (`scripts/tavus-pal.mjs:1357`) and `diffPal()` (`lib/tavus-drift.ts:330`) compare expected vs live; conferencing identity is drift if present (`lib/tavus-drift.ts:357-367`, malformed values now `unknown`, never ok — WR-03). MCP: `scripts/tavus-pal.mjs:1459` sends `mcpConnectorTools`, `:1471` captures `liveMcpConnectorTools`; `lib/tavus-drift.ts:311` (`connectorToolsRow`) and `:383` compare per-connector tool scope. `INCOMPLETE` gate: `lib/tavus-drift.ts:394-399` (`ALLOWLISTED_UNKNOWN_FIELDS` = `layers.knowledge_base` only) and `scripts/tavus-pal.mjs:1488` exits 1 on `hasDrift \|\| hasIncomplete`. Live record: `MEETINGS-SETUP.md:117` (both `--check` exit 0, 102/101 ok). |
| 4 | Sydney Convex `loyal-scorpion-703` has `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID` pointing at the provisioned PALs and face, with `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set (names only) | ✓ VERIFIED (on recorded live evidence) | Reader is `convex/room.ts:153` (`parseChapterDocuments(process.env.TAVUS_CHAPTER_DOCUMENTS)`), so the chapter map belongs on Convex. Live record: `MEETINGS-SETUP.md:118` (2026-11-19 read-back identical: 11-chapter map with the provisioned document ids, e.g. `substrate=d4-ec6706b1ff77`, `swarm=d0-12d7a7af9b48`); `MEETINGS-SETUP.md:125` records `TAVUS_PAL_ID=p3d4964b89c3`, `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73`, `TAVUS_FACE_ID=r16378524035`. Not re-read by this verifier (needs a Convex CLI call with Sydney credentials). |
| 5 | On the first live call (phase 40), Ming speaks the SI wording and the in-video positions from the recrawled knowledge base | ? HUMAN (phase 40 live call) | Inputs are live and drift-free per truths 1–3. Prompt-side wording is in the tree: SI identity (`scripts/tavus-pal.mjs:314` — "`${AGENT} is the SI host, a Super Intelligence, not a person`"), transcription rule (`:241`), greeting (`:310`), verbal/visual disclosures (`:361-362`). Speech itself is observable only on a real call: `docs/OWNER-ACTIONS-v2.2.md` section 3, `aimee-38-UAT.md` test 1 pending. Unchanged by either fix (both touch provisioning reliability / test typing, not the spoken prompt). |

**Score:** 4/5 truths verified (1 present-but-human: criterion 5)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `scripts/tavus-pal.mjs` | provisioning + `--check` script with loud failures, MCP removal, strict check, readiness wait, pagination | ✓ VERIFIED | CR-01 throw (`:1120` plan-note, `:1123` create, `:1133` list); WR-01 removal (`:1314-1315`) + tool scope (`:1459`, `:1471`); WR-02 INCOMPLETE (`:1488`); WR-04 `waitForReady` (`:1142`, called `:1278`); WR-06 `listAll` (`:986`, used `:1024`, `:1069`, `:1373`). Dry-runs pass. `TAVUS_API_BASE` test seam at `:22`, documented in `.env.example:55-57` (gatefix). |
| `lib/tavus-drift.ts` | pure diff oracle with tool-scope row and incomplete gate | ✓ VERIFIED | `connectorToolsRow` (`:311`, wired `:383`), conferencing unknown-not-ok (`:357-367`), `ALLOWLISTED_UNKNOWN_FIELDS`/`incompleteRows`/`hasIncomplete` (`:394-399`), consumed by `scripts/tavus-pal.mjs:6` and `:1488`. |
| `lib/ming-kb.ts` | manifest slug function excluding README | ✓ VERIFIED | `documentSlug` (`:22`) returns null for `readme.md`; used at `scripts/tavus-pal.mjs:1384`. |
| `lib/tavus-drift.test.ts`, `lib/tavus-pal-script.test.ts` | coverage for CR-01/WR-01..WR-06 behaviour | ✓ VERIFIED | New stub + diff cases (WR-01 scope, WR-02 incomplete, WR-03 malformed, CR-01 loud failure). Gatefix adds `NODE_ENV: "test"` literals only (`lib/tavus-pal-script.test.ts:172`, `:205`, `:248`). 47 tests pass (this run). |
| `convex/room.ts`, `app/api/tavus/tools/voice-followup/route.ts` | chapter-map reader; native-boolean consent enforcement | ✓ VERIFIED | `convex/room.ts:153`; voice route `consent`-as-boolean guard at `:12` (unchanged by either fix). |
| `docs/ming/*`, `docs/ming/presentations/*`, `MEETINGS-SETUP.md`, `docs/OWNER-ACTIONS-v2.2.md`, `.env.example` | corpus + runbook + owner actions | ✓ VERIFIED | 37 + 11 = 48 corpus; WR-05 counts fixed (`MEETINGS-SETUP.md:130`, `:138`); `aimee-38-03-SUMMARY.md` superseded note added. Note: `MEETINGS-SETUP.md:124` still carries the superseded 2026-10-14 line "The script never removes a live `layers.mcp`." — the WR-01 fix at `scripts/tavus-pal.mjs:1314` now does remove it when `TAVUS_CONNECTORS` is empty. Doc tidy, not a goal blocker. |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `lib/tavus-drift.ts` (`hasIncomplete`/`incompleteRows`) | `scripts/tavus-pal.mjs` (`checkDrift` exit code) | import at `:6`, exit at `:1488` | WIRED | Unknown beyond allowlist fails `--check`. |
| `scripts/tavus-pal.mjs` (`mcpLayer.connector_tools`) | `lib/tavus-drift.ts` (`connectorToolsRow`) | expected `:1459`, live `:1471`, row `:383` | WIRED | Scope widening is drift. |
| `scripts/tavus-pal.mjs` (`waitForReady`) | PAL PATCH / skill attach | `main()` at `:1278` before fields/PATCH | WIRED | Run cannot point the presentation skill at processing decks. |
| `lib/ming-kb.ts` (`documentSlug`) | `scripts/tavus-pal.mjs` manifest build | import `:6`, use `:1384`, `liveReadyDocumentNames` | WIRED | README excluded by construction. |
| `convex/room.ts:153` | Sydney Convex `TAVUS_CHAPTER_DOCUMENTS` | `parseChapterDocuments(process.env...)` | WIRED (code) / live value carried | Live value from 2026-11-19 record; not re-read by this verifier. |
| `lib/tavus-pal-script.test.ts` stub | `scripts/tavus-pal.mjs` via `TAVUS_API_BASE` | seam at `scripts/tavus-pal.mjs:22`, env doc `.env.example:55-57` | WIRED | Gatefix's `NODE_ENV` literals keep the stub runs typed without changing the seam. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `lib/tavus-drift.ts` | `expected`/`live` comparison rows | `scripts/tavus-pal.mjs` expected build + `GET /v2/pals/{id}` payload | Yes (dry-run + unit fixtures + live record) | ✓ FLOWING (offline + record) |
| `convex/room.ts` | chapter map | Sydney Convex env | Carried from 2026-11-19 read-back; this verifier made no Convex call | ? NOT RE-READ (owner resume) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Meet profile payload builds offline (writes nothing) | `node scripts/tavus-pal.mjs --dry-run` | exit 0; meet prompt with SI identity (19768 chars) | ✓ PASS |
| Voice profile payload builds offline | `node scripts/tavus-pal.mjs --outbound --dry-run` | exit 0; voice (audio-only) prompt (19739 chars) | ✓ PASS |
| Diff oracle + stubbed provisioning (CR-01/WR-01..WR-03/WR-06 cases) | `node node_modules/vitest/vitest.mjs run lib/tavus-drift.test.ts lib/tavus-pal-script.test.ts` | 47 tests passed, 2 files, ~37s | ✓ PASS |
| Live `--check` / Convex env under the new stricter binary | not run (needs `TAVUS_API_KEY` + Sydney credentials) | prior live proof is pre-fix (2026-11-19); new-binary live exit-0 unprobed | ? SKIP (owner resume) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| PROV-01 | 38-02 | Meet PAL re-provisioned, no conferencing layer, in-video prompt | ✓ SATISFIED | Truth 1 |
| PROV-02 | 38-02 | Voice PAL re-provisioned, FIX-01 voice tool, no presentation/Magic Canvas | ✓ SATISFIED | Truth 1 |
| PROV-03 | 38-02 | Stale README knowledge document deleted, no operator-instruction document | ✓ SATISFIED | Truth 2 (`lib/ming-kb.ts:22-23`; deleted live 2026-11-18/19, `MEETINGS-SETUP.md:117`) |
| PROV-04 | 38-02, 38-03 | Knowledge base recrawled, all ready; Ming speaks SI wording and positions | ◐ PARTIAL | Corpus leg satisfied (truth 2, 48 of 48 ready). Speech leg is truth 5 (phase 40 call). `.planning/milestones/v2.2-REQUIREMENTS.md:222` keeps PROV-04 Pending, which is correct; its status note reads 48 of 48 (2026-11-18/19). |
| PROV-05 | 38-01, 38-02 | Both `--check` commands exit 0 against live payloads | ✓ SATISFIED (code-side; carried live record) | Truth 3. Freshness under the stricter checker is the operator human item, not a new code gap. |
| PROV-06 | 38-01, 38-03 | Sydney Convex env points at provisioned PALs/face, secrets set (names only) | ✓ SATISFIED | Truth 4 |
| PROV-07 | 38-01, 38-02 | Every connector linked with only its listed tools, reported by `--check` | ✓ SATISFIED (code-side strengthened; carried live record) | `MEETINGS-SETUP.md:116` (connector `cb-957c05c70ed8` with `save_issue` on both PALs). Strengthened by the fix: `--check` now compares `layers.mcp.connector_tools` (`lib/tavus-drift.ts:311`, `:383`) in addition to connector ids, and the script removes a stale `layers.mcp` when `TAVUS_CONNECTORS` is empty (`scripts/tavus-pal.mjs:1314-1315`). `oauth_status` linkage was read directly as `linked` on 2026-10-14 (aimee-38-01-SUMMARY) and was unchanged by the 2026-11-19 republish; not re-read here. |

### Review Findings (CR-01, WR-01..WR-06)

All seven findings from `aimee-38-REVIEW.md` are fixed in code by `122628a` and covered by the 47 passing tests; gatefix `220ce92` adds only the `NODE_ENV` test-typing literals and the `.env.example` doc. `aimee-38-REVIEW-DISPOSITION.md` still records them as `open` (neither fix touched it — a doc-reconciliation tidy, not a phase-goal gap). IN-01..IN-03 (orphaned objectives warn-only, `TAVUS_CONNECTORS` tool-entry validation, unknown-row count tidy) remain open as optional hardening and do not affect any truth.

| ID | Fix in `122628a` | Evidence |
| -- | ---------------- | -------- |
| CR-01 | Presentation create/list failures throw; run never prints `Updated` and never detaches the skill for a transient reason | `scripts/tavus-pal.mjs:1120`, `:1133`; stub test asserting non-zero exit and no `Updated` |
| WR-01 | Stale `layers.mcp` removed on `--apply` when `TAVUS_CONNECTORS` is empty; `--check` compares per-connector tool scope | `scripts/tavus-pal.mjs:1314-1315`, `:1459`, `:1471`; `lib/tavus-drift.ts:311`, `:383` |
| WR-02 | `--check` distinguishes `INCOMPLETE` (unreadable live data) from a real pass; only `layers.knowledge_base` unknown is allowlisted | `scripts/tavus-pal.mjs:1488`; `lib/tavus-drift.ts:394-399` |
| WR-03 | Present-but-malformed conferencing username/allowlist reads `unknown`, never `ok` | `lib/tavus-drift.ts:357-367` |
| WR-04 | Recrawl completion awaited (bounded poll for `status: ready`) before PAL PATCH/skill attach | `scripts/tavus-pal.mjs:1142` (`waitForReady`), called `:1278` |
| WR-05 | Corpus counts corrected to eleven decks; superseded plan-03 map annotated | `MEETINGS-SETUP.md:130`, `:138`; `aimee-38-03-SUMMARY.md` superseded note |
| WR-06 | `listAll` paginates guardrails/documents fully (stops on short page; guards against repeated page) | `scripts/tavus-pal.mjs:986`, used `:1024`, `:1069`, `:1373` |

Gatefix `220ce92` (in scope for this verification): `lib/tavus-pal-script.test.ts:172`, `:205`, `:248` add `NODE_ENV: "test"` to the three stub `--apply` runs so the stub env typechecks; `.env.example:55-57` documents `TAVUS_API_BASE` (the `scripts/tavus-pal.mjs:22` local-stub seam). No assertions, scenarios, or provisioning behavior changed; the 47-test pass at HEAD `220ce92` confirms.

### Anti-Patterns Found

No new stub, placeholder, TODO/FIXME marker, or hardcoded-empty-data pattern was introduced by `220ce92` (test-typing literals + a doc comment only). The `throw` paths from `122628a` are the intended loud-failure behaviour. One stale doc line remains: `MEETINGS-SETUP.md:124` ("The script never removes a live `layers.mcp`.") post-dates the WR-01 fix at `scripts/tavus-pal.mjs:1314-1315`. Severity: ℹ️ Info (runbook tidy, not a truth blocker).

### Human Verification Required

### 1. Live `--check` and Convex re-read under the new binary (operator freshness)

**Test:** Owner resume (four commands plus one Convex read-back):

```
TAVUS_API_KEY=... TAVUS_PAL_ID=p3d4964b89c3 TAVUS_FACE_ID=r16378524035 SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]' node scripts/tavus-pal.mjs --apply
TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 SITE_URL=https://www.spectrumweb.co SITE_SERVER_SECRET=... TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]' node scripts/tavus-pal.mjs --outbound --apply
TAVUS_API_KEY=... TAVUS_PAL_ID=p3d4964b89c3 TAVUS_CHAPTER_DOCUMENTS=<value read from Convex> node scripts/tavus-pal.mjs --check
TAVUS_API_KEY=... TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 node scripts/tavus-pal.mjs --check --outbound
```

Then read back `TAVUS_CHAPTER_DOCUMENTS` on Sydney Convex `loyal-scorpion-703` and compare it with the ready chapter map (`MEETINGS-SETUP.md:118`).

**Expected:** Both `--apply` runs exit 0. Both `--check` runs exit 0 with no `DRIFT` rows and no `INCOMPLETE` rows; the only `?` row is `layers.knowledge_base` (allowlisted by design). All 48 expected documents are `ready` under `swc-ming`, and no README document exists. Record the outcome in `MEETINGS-SETUP.md` Production ids if anything changed.

**Why human:** Tavus and Convex writes are operator acts. This verification made no provider request and holds no `TAVUS_API_KEY`; the stricter checker (`122628a`) has never been run live.

### 2. Ming speaks the SI wording and the in-video positions on the first live call (criterion 5; phase 40)

**Test:** On the first live call (phase 40 session), listen to Ming and watch the stage.

**Expected:** She discloses she is an SI host, says "I'm Ming", says SI (never AI) for the brand, says the call is transcribed, declines figures and dates, and answers from the recrawled documents while the in-video positions match the content.

**Why human:** Only observable on a real Tavus call. Tracked in `aimee-38-UAT.md` test 1 (pending).

## Gaps Summary

No code gaps at `220ce92`. The prior truths hold, and the code side is stronger than at the prior verification: the conferencing removal, voice skill gating, voice consent tool, README exclusion (`lib/ming-kb.ts:22-23`), recrawl-to-48 manifest (`scripts/tavus-pal.mjs:719` chapter list over 37 documents plus 11 decks), and GET-only drift check (`scripts/tavus-pal.mjs:1357`, `lib/tavus-drift.ts:330`) are all still present, and fix `122628a` adds loud presentation failures (CR-01), MCP removal plus tool-scope comparison (WR-01), `INCOMPLETE` on unreadable data (WR-02), malformed-conferencing-unknown (WR-03), bounded readiness await (WR-04), corrected doc counts (WR-05), and full pagination (WR-06) — all covered by the 47 passing targeted tests and both offline dry-runs at HEAD `220ce92`. Gatefix `220ce92` is a test-typing + doc-only change with no behavioral delta. The phase goal is not fully machine-proven because the Live legs in truths 3–4 rest on the 2026-11-19 record while the checker binary has changed since — the operator-freshness resume (four live commands plus the Convex read-back) is the documented human item, and criterion 5 awaits the phase 40 call. Status is `human_needed`, 4/5, unchanged in substance from the prior verification.

---

_Verified: 2026-11-26T15:36:43Z_
_Verifier: Claude (gsd-verifier)_
