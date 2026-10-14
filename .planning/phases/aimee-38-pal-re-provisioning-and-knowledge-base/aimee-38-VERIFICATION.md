---
phase: 38-pal-re-provisioning-and-knowledge-base
verified: 2026-10-14T00:00:00Z
status: human_needed
score: 4/5 success criteria verified (criterion 5 deferred to phase 40 by design)
covered_files:
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-CONTEXT.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-PLAN.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-PLAN.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-PLAN.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-01-SUMMARY.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-02-SUMMARY.md
  - .planning/phases/aimee-38-pal-re-provisioning-and-knowledge-base/aimee-38-03-SUMMARY.md
  - MEETINGS-SETUP.md
  - scripts/tavus-pal.mjs
  - lib/tavus-drift.ts
  - convex/room.ts
covered_digest: "v3:sha256:cb72cb28e0e85ebc7f30d3b351baaa1e5b4c2abe9898d2e396a06c12c21cd6c6"
human_verification:
  - test: "On the first live call (phase 40), listen to Ming and watch the stage: she speaks the SI wording and the in-video positions from the recrawled knowledge base."
    expected: "Ming's speech and on-screen positions match the recrawled KB content (criterion 5)."
    why_human: "Only observable on a real Tavus call; no log, check row, or document-readiness state proves spoken wording. Deferred to phase 40 by ROADMAP and CONTEXT D-10/D-13 scope."
---

# Phase 38: PAL Re-provisioning and Knowledge Base — Verification Report

**Phase goal:** Both live PALs carry the final v2.2 tool schema, prompts and knowledge base, Convex production points at them, and `--check` proves there is no drift.
**Status:** human_needed — criteria 1–4 proven; criterion 5 is observable only on the phase 40 live call.
**Re-verification:** No — initial verification. No prior VERIFICATION.md exists.

## Goal Achievement

### Observable Truths (roadmap success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Meet PAL re-provisioned: no conferencing layer or invite identity, carries the in-video system prompt; voice PAL re-provisioned with the FIX-01 voice tool and no presentation or Magic Canvas skill | ✓ VERIFIED | 02 SUMMARY: meet run exit 0 (`Updated Ming (meet)`, prompt ~4,990 tokens), voice run exit 0 (`Updated Ming (voice)`, prompt ~4,982 tokens). Live reads: meet `p3d4964b89c3` `updated_at` 2026-10-14T06:02:10Z, `layers.conferencing` = `{allowlist: [], username: null}` (no identity; oracle rows `conferencing.username`/`conferencing.allowlist` ok); voice `p59f24f7ac73` `updated_at` 2026-10-14T06:04:45Z, skills `memory` + `internet_search` only, `swc_prepare_voice_followup` present with `consent` parameter (`tools.swc_prepare_voice_followup.parameters` row ok). Code fact checked: `scripts/tavus-pal.mjs` `main()` PATCHes `remove /layers/conferencing` on every update when a live layer exists, and `expectedSkills()` restricts the outbound profile to `internet_search` + `memory` (presentation/magic_canvas never attached on voice). |
| 2 | No `docs/ming/README.md` document and no `swc-ming` operator-instruction document in Tavus; every `/ming/kb` manifest document and every chapter deck ready under `swc-ming` after the recrawl | ✓ VERIFIED | 02 SUMMARY task 2: docs confirmed `DELETE /v2/documents/{id}`; re-read `d9-34c16767644f` → 200 `document_name=README`; DELETE → 204; re-read → 404. Readiness poll: 38/38 `ready` on first attempt — 32 manifest slugs (`00`–`31`, incl. newly created `31-build-plan-and-checklist` `d0-bae8d996a085`) + 6 chapter decks, none missing, none not-ready, none extra. Full 38-row id table recorded. Cross-check: plan-01 baseline (38 docs incl. README, no `31`) → plan-02 table (38 docs incl. `31`, no README) is arithmetically consistent. |
| 3 | `--check` and `--check --outbound` both exit 0 against live payloads, reporting every `TAVUS_CONNECTORS` connector with only its listed tools, or no MCP layer when empty | ✓ VERIFIED (with stated caveat) | 02 SUMMARY: meet `--check` exit 0 (0 drift, 100 ok, 3 unknown); voice `--check --outbound` exit 0 (0 drift, 100 ok, 2 unknown). 03 SUMMARY: orchestrator re-ran with the chapter map set — meet 0 drift/101 ok/2 unknown, voice 0 drift/100 ok/2 unknown (the `+1 ok` is the `chapter_documents` row flipping from `?` once the map existed — consistent, not contradictory). Unknowns are by-design: `default_face_id` (D-07 forbids create-time face use), `layers.knowledge_base` (not reported by the API). **Caveat, explicitly disclosed in 03 SUMMARY and confirmed in code:** `layers.mcp.connectors` compares connector **ids only** (`lib/tavus-drift.ts`: `mcpConnectors: string[]`, `set()` over id sets); the tool allow-list (`save_issue`) is proven by the live PAL reads (both PALs carry exactly `cb-957c05c70ed8` + `save_issue`), not by the check row. The empty-variable leg (no MCP layer) was not exercised — both runs passed the connector — so it holds vacuously. |
| 4 | Sydney Convex `loyal-scorpion-703` has `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID` on the provisioned PALs/face, with `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set | ✓ VERIFIED (on recorded read-back) | 03 SUMMARY task 1: `env set TAVUS_CHAPTER_DOCUMENTS` exit 0 on `loyal-scorpion-703`; read-back byte-identical to the meet-run map (`how-we-build=d7-ca577c0763c1,video-intake=d5-09e44c57dc5e,convex-and-supabase=d9-c212e9ab42a7,rag-assistant=dc-62c895f1dfa8,consented-voice=d2-ce63785e4be1,member-dashboard=df-343eb12a328d`). Id reads match (`p3d4964b89c3` / `p59f24f7ac73` / `r16378524035`); both secrets confirmed set by name only. Code fact checked: `convex/room.ts` (`parseChapterDocuments(process.env.TAVUS_CHAPTER_DOCUMENTS)`) is the only reader, so Convex-only placement is correct. Chapter map is byte-identical across the 02 SUMMARY print, the 03 SUMMARY value, and `MEETINGS-SETUP.md` — no transcription drift. (Provider re-read not repeated here: secrets-gated, and the orchestrator already re-checked independently per 03 SUMMARY.) |
| 5 | On the first live call (phase 40), Ming speaks the SI wording and the in-video positions from the recrawled knowledge base | ⏳ DEFERRED to phase 40 | Not observable in this phase by design (ROADMAP: "graded on the first live call"; CONTEXT out-of-scope; 03 SUMMARY open item). Listed under Human Verification with the exact observation. |

**Score:** 4/5 truths verified; 1 deferred (human, phase 40).

### Requirements Coverage (PROV-01 → PROV-07)

| Requirement | Proof | Status |
|-------------|-------|--------|
| PROV-01 meet PAL re-provisioned, no conferencing, in-video prompt | Truth 1 evidence (run exit 0, live conferencing emptied, oracle rows ok, prompt carries Overlays per 03 SUMMARY (O) live read) | ✓ SATISFIED |
| PROV-02 voice PAL re-provisioned, FIX-01 tool, no presentation/Magic Canvas | Truth 1 evidence (voice run exit 0, skills read, consent-parameter row ok) | ✓ SATISFIED |
| PROV-03 README deleted, no operator-instruction doc | Truth 2 evidence (200→204→404; expected-set comparison shows no extra) | ✓ SATISFIED |
| PROV-04 KB recrawled, all ready, Ming speaks SI wording/positions | Corpus leg proven (Truth 2); speech leg = Truth 5, phase 40 | ◐ PARTIAL (corpus ✓, speech deferred) |
| PROV-05 both `--check` exit 0 | Truth 3 evidence | ✓ SATISFIED |
| PROV-06 Sydney Convex env | Truth 4 evidence | ✓ SATISFIED |
| PROV-07 connectors linked, only listed tools, reported by `--check` | Truth 3 evidence incl. ids-only caveat; plan-01 connector GET `oauth_status: linked` | ✓ SATISFIED (with caveat) |

Note on PROV-07 vs CONTEXT D-05: the plan-01 tracer ran voice `--check` with `TAVUS_CONNECTORS` unset (5 drift incl. `layers.mcp.connectors`), then found via direct GET that the live voice PAL already carried the Linear layer; D-05 was revised 2026-10-14 to run voice with the same connector value. The voice run/check therefore prove the keep-connector state, not the originally assumed empty state. Internally consistent; the revision is documented in CONTEXT, the 02 SUMMARY key-decisions, and the 03 SUMMARY.

### Cross-SUMMARY Consistency Checks

- **Chapter map:** identical string in 02 SUMMARY (meet-run print), 03 SUMMARY (set value + read-back), and `MEETINGS-SETUP.md` Production ids. ✓
- **Document count:** 01 inventory (31 kb `00`–`30` + README + 6 chapters = 38) → 02 table (32 manifest `00`–`31` + 6 chapters = 38, README gone). ✓
- **Tool count:** 01 baseline 12 live tool ids (lacked `swc_confirm_draft`) → 02 run reports 13 tools incl. created `t77b77ce81f31` = `swc_confirm_draft`; both exit-0 checks show all per-tool rows ok. ✓
- **Objectives:** meet `o8e17af29176d` → `o8004efddf8e5`; voice `oae31651b64d3` → `od4c3ec01e00f`; superseded sets deleted by the script. Matches baselines. ✓
- **Check counts:** 02 meet check 100 ok/3 unknown (chapter map unset → `chapter_documents` = `?`) → orchestrator re-run 101 ok/2 unknown (map set → row ok). Explained, consistent. ✓
- **Proof-strength check:** every PROV maps to a run artifact (exit code, live GET, DELETE status chain, poll table, env read-back) — not to a weaker claim. The one soft spot (ids-only connector comparison) is disclosed, with the tool list covered by live reads. ✓

### Anti-Patterns / Redaction

Secret-pattern scan over the three SUMMARY files and `MEETINGS-SETUP.md`: no `sk-`/`tvs-` values, no long hex/base64 tokens, no secret values, no email addresses or phone numbers. Only pre-existing runbook mentions of the `x-site-key` header *name* and the `@tavusinvite.com` domain pattern (documentation, not values). New phase-38 text carries names and non-secret ids only. `MEETINGS-SETUP.md` "Production ids" now reads "(2026-10-14)" with the outcome; the "phase 38 sets …" future-tense line is replaced. ✓

### Notes (not gaps — found 2026-10-14, outside any PROV requirement)

1. **Hindsight env unset:** `HINDSIGHT_API_URL` / `HINDSIGHT_API_KEY` are set neither on Sydney Convex nor in Vercel production, so call memory is inert until the owner supplies them. Phase 40 prerequisite (CALL-07 / FIX-05 live confirmation depend on it). Must not hold up this phase.
2. **Voice PAL keeps a Linear connector:** the `save_issue` write connector (left by the 2026-10-10 provisioning) was deliberately preserved on the voice PAL per the D-05 resolution. Whether it should stay is an open owner question.

### Gaps Summary

No gaps. Criteria 1–4 each have real proof (run exit codes + live reads + exit-0 oracles + read-backs, cross-checked for internal consistency and against the code's actual comparison semantics). Criterion 5 cannot be proven until the phase 40 live call, so the phase verifies as `human_needed` for that single deferred observation.

---
_Verified: 2026-10-14_
_Verifier: Verify38Provisioning (goal-backward verification)_
