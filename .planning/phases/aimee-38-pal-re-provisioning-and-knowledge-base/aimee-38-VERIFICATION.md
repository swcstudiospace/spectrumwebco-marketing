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
covered_digest: "v3:sha256:eebbbf8ce5e81a99dbfc0d4c04377a3de1b61c593ab171841b6abd334b46eea3"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 4/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "2026-10-14 fourth pass after phase 44 edited scripts/tavus-pal.mjs. Structural checks re-run against the live PALs; criterion 5 still deferred."
human_verification:
  - test: "On the first live call (phase 40), listen to Ming and watch the stage: she speaks the SI wording and the in-video positions from the recrawled knowledge base."
    expected: "Ming's speech and on-screen positions match the recrawled KB content (criterion 5; the spoken leg of PROV-04)."
    why_human: "Only observable on a real Tavus call; no log, check row, or document-readiness state proves spoken wording. Deferred to phase 40 by ROADMAP and CONTEXT D-10/D-13 scope. Tracked in aimee-38-UAT.md test 1 (pending)."
---

# Phase 38: PAL Re-provisioning and Knowledge Base — Verification Report (Re-verification)

**Phase goal:** Both live PALs carry the final v2.2 tool schema, prompts and knowledge base, Convex production points at them, and `--check` proves there is no drift.
**Status:** human_needed — criteria 1–4 proven; criterion 5 is observable only on the phase 40 live call.
**Re-verification:** Yes — third verification. The previous report (status human_needed, 4/5, written earlier today) went stale because `aimee-38-02-SUMMARY.md` changed after it was written: a Greptile review found the SUMMARY wrongly said the chapter map is compared for the outbound profile. What changed since the previous report, and what was re-checked rather than trusted:
1. 02 SUMMARY voice `--check --outbound` section rewritten (re-checked verbatim): `chapter_documents` is skipped for the outbound profile — the voice profile carries no presentations, so neither an expected nor a live map exists and the row is omitted, never unknown. The 2 `?` rows are `default_face_id` and `layers.knowledge_base`, and a clean voice check says nothing about the chapter map.
2. The corrected claim verified directly in code (read, not trusted): `lib/tavus-drift.ts:122-131` `chapterDocumentsRow` returns `[]` when neither `want` nor `have` exists (comment at `:109-111`: "With neither side present (the outbound profile, which carries no presentations) the row is skipped, never unknown"); `scripts/tavus-pal.mjs:1333-1335` passes a null live map with no expectation for outbound, and `:1361` only sets the `chapterDocuments` expectation when `env("TAVUS_CHAPTER_DOCUMENTS") && !outbound`; `:1257` prints the chapter map only for the meet run. The face row (`lib/tavus-drift.ts:321-323`) is unknown when `TAVUS_FACE_ID` is unset and compared once passed.
3. Rest of the evidence re-checked and still holding: the 03 SUMMARY evidence map (O-marked orchestrator re-checks), the meet 3-unknown versus voice 2-unknown arithmetic against the code above, the operator doc `MEETINGS-SETUP.md` Production ids (2026-10-14), `convex/room.ts:153` as the sole `TAVUS_CHAPTER_DOCUMENTS` reader, and the PROV marks in `.planning/REQUIREMENTS.md` (PROV-01, 02, 03, 05, 06, 07 complete; PROV-04 open with the corpus-done/spoken-on-phase-40 status note).
4. Fourth pass, 2026-10-14, after phase 44 changed the identity paragraph in `scripts/tavus-pal.mjs` (a covered file, so the previous digest was stale). The chapter-row, conferencing, tool and connector code cited above was not part of that edit. Live re-check after WORD-03, with `TAVUS_FACE_ID=r16378524035` and the unchanged Sydney chapter map: meet `p3d4964b89c3` (`updated_at` 2026-10-14T09:43:13Z, prompt 19,904 characters / 4,976 tokens) `--check` exit 0, 0 drift, 102 ok, 1 unknown (`layers.knowledge_base`); voice `p59f24f7ac73` (`updated_at` 2026-10-14T10:01:10Z, prompt 19,875 characters / 4,969 tokens) `--check --outbound` exit 0, 0 drift, 101 ok, 1 unknown, chapter row still absent. `system_prompt` ok means the live prompt matches the authored prompt, which is now the phase 44 wording. The 06:02 and 06:04 timestamps in truth 1 are the phase 38 run record, not the current live timestamps. Criterion 5 stays deferred. The phase 40 grader should hear the Tavus disclosure before a greeting that opens "I'm Ming" (phase 44 D-12).

## Goal Achievement

### Observable Truths (roadmap success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Meet PAL re-provisioned: no conferencing layer or invite identity, carries the in-video system prompt; voice PAL re-provisioned with the FIX-01 voice tool and no presentation or Magic Canvas skill | ✓ VERIFIED | 02 SUMMARY: meet run exit 0 (`Updated Ming (meet)`, prompt ~4,990 tokens), voice run exit 0 (`Updated Ming (voice)`, prompt ~4,982 tokens). Live reads: meet `p3d4964b89c3` `updated_at` 2026-10-14T06:02:10Z, `layers.conferencing` = `{allowlist: [], username: null}` with no email field (oracle rows `conferencing.username`/`conferencing.allowlist` ok — code proves these rows pass iff no live username/non-empty allowlist); voice `p59f24f7ac73` `updated_at` 2026-10-14T06:04:45Z, skills `memory` + `internet_search` only, `swc_prepare_voice_followup` with `consent` parameter (FIX-01 shape, parameters row ok). Objectives superseded (`o8e17af29176d`→`o8004efddf8e5`, `oae31651b64d3`→`od4c3ec01e00f`), 13 tools incl. created `swc_confirm_draft` `t77b77ce81f31`. |
| 2 | No `docs/ming/README.md` document and no `swc-ming` operator-instruction document in Tavus; every `/ming/kb` manifest document and every chapter deck ready under `swc-ming` after the recrawl | ✓ VERIFIED | 02 SUMMARY task 2: docs confirmed `DELETE /v2/documents/{id}`; re-read `d9-34c16767644f` → 200 `document_name=README`; DELETE → 204; re-read → 404. Security auditor independently re-read README → 404 and the tagged set with no README (SECURITY.md T-38-04/T-38-09). Readiness poll: 38/38 `ready` on first attempt — 32 manifest slugs (`00`–`31`, incl. newly created `31-build-plan-and-checklist` `d0-bae8d996a085`) + 6 chapter decks, none missing, none not-ready, none extra; full 38-row id table recorded. Cross-check: plan-01 baseline (38 docs incl. README + 6 chapters, corpus gap at `31`) → 02 table (38 docs, README gone, `31` present). |
| 3 | `--check` and `--check --outbound` both exit 0 against live payloads, reporting every `TAVUS_CONNECTORS` connector with only its listed tools, or no MCP layer when empty | ✓ VERIFIED (with stated caveat) | 02 SUMMARY: meet `--check` exit 0 (0 drift, 100 ok, 3 unknown: `default_face_id`, `chapter_documents`, `layers.knowledge_base`); voice `--check --outbound` exit 0 (0 drift, 100 ok, 2 unknown: `default_face_id`, `layers.knowledge_base` — chapter row skipped, not unknown, per the code cited above). 03 SUMMARY: orchestrator re-runs — with chapter map set, meet 0 drift/101 ok/2 unknown, voice 0 drift/100 ok/2 unknown (map correctly changes nothing for outbound); with `TAVUS_FACE_ID=r16378524035` also passed, meet 0 drift/102 ok/1 unknown, voice 0 drift/101 ok/1 unknown. Count arithmetic verified against code (`scripts/tavus-pal.mjs:1360-1361`, `lib/tavus-drift.ts:122-131,321-323`): each newly supplied env input flips exactly one `?` row to `ok`; the outbound profile has no chapter row to flip. Caveat (disclosed in 03 SUMMARY, unchanged): the `layers.mcp.connectors` row compares connector ids only; the per-connector tool list is proven by live reads (both PALs exactly `cb-957c05c70ed8`/`save_issue`). |
| 4 | Sydney Convex `loyal-scorpion-703` has `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID`, `TAVUS_FACE_ID` pointing at the provisioned PALs and Ming's face, with `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set | ✓ VERIFIED (on recorded read-back) | 03 SUMMARY task 1: `env set TAVUS_CHAPTER_DOCUMENTS` exit 0 on `loyal-scorpion-703`; read-back byte-identical to the meet-run map (`how-we-build=d7-ca577c0763c1,video-intake=d5-09e44c57dc5e,convex-and-supabase=d9-c212e9ab42a7,rag-assistant=dc-62c895f1dfa8,consented-voice=d2-ce63785e4be1,member-dashboard=df-343eb12a328d`). Id reads match (`p3d4964b89c3` / `p59f24f7ac73` / `r16378524035`); both secrets confirmed set by name only. Code fact checked: `convex/room.ts:153` is the sole reader (`parseChapterDocuments(process.env.TAVUS_CHAPTER_DOCUMENTS)`), so Convex-only placement is correct. |
| 5 | On the first live call (phase 40), Ming speaks the SI wording and the in-video positions from the recrawled knowledge base | ⏳ DEFERRED to phase 40 | Not observable in this phase by design (ROADMAP: "graded on the first live call"; CONTEXT out-of-scope; 03 SUMMARY open item; UAT test 1 pending). Listed under Human Verification with the exact observation. |

**Score:** 4/5 truths verified; 1 deferred (human, phase 40).

### What each `--check` row does and does not prove (code-side facts, read in this re-verification)

| Row | Proves | Does NOT prove |
|-----|--------|----------------|
| `system_prompt` (hash + length ok) | Live prompt text is byte-identical to the repo-authored prompt (both profiles) | That Ming will say any particular wording aloud (criterion 5 needs the live call) |
| `conferencing.username` / `conferencing.allowlist` (ok) | No live invite identity and no allowlist entry (null username, empty allowlist both pass) | Nothing further — but combined with the script's unconditional conferencing-removal PATCH, the identity is gone, not merely hidden |
| `tools` + per-tool definition rows (ok) | All 13 authored tools incl. `swc_confirm_draft` present with matching URL/method/auth/parameter sets; voice `consent` parameter present (FIX-01 shape) | Live tool delivery on a call (phase 40) |
| `skills.attached` (ok) | Voice has exactly `memory` + `internet_search` (no presentation/Magic Canvas); meet has all four | On-screen behaviour (phase 40/41) |
| `documents` (ok) | Live ready-name set equals the expected manifest + chapters set (README would be drift — hence check-after-delete ordering) | Spoken use of the documents |
| `chapter_documents` (meet: unknown → ok once map passed; voice: row absent) | Meet: Convex map equals the live ready chapter-id map (order-insensitive map comparison). Voice: nothing — the row is skipped by the `!outbound` guards, so a clean voice check says nothing about the chapter map | — |
| `layers.mcp.connectors` (ok) | Live connector id set equals the expected id set | The per-connector tool list (ids-only comparison — covered by live reads instead) |
| `layers.knowledge_base` (?) | Nothing — unknown by API limitation, not by phase failure | RAG behaviour on a call |
| `default_face_id` (? → ok once id passed) | Live face equals `r16378524035` once compared | — |

### Requirements Coverage (PROV-01 → PROV-07)

| Requirement | Proof | Status |
|-------------|-------|--------|
| PROV-01 meet PAL re-provisioned, no conferencing, in-video prompt | Truth 1 evidence (run exit 0, live conferencing emptied, oracle rows ok, prompt carries Overlays per 03 SUMMARY (O) live read) | ✓ SATISFIED |
| PROV-02 voice PAL re-provisioned, FIX-01 tool, no presentation/Magic Canvas | Truth 1 evidence (voice run exit 0, skills read, consent-parameter row ok) | ✓ SATISFIED |
| PROV-03 README deleted, no operator-instruction doc | Truth 2 evidence (200→204→404; expected-set comparison shows no extra; auditor re-read agrees) | ✓ SATISFIED |
| PROV-04 KB recrawled, all ready, Ming speaks SI wording/positions | Corpus leg proven (Truth 2); speech leg = Truth 5, phase 40. REQUIREMENTS.md leaves PROV-04 open with exactly this status note; neither the 38-02 nor the 38-03 SUMMARY claims it | ◐ PARTIAL (corpus ✓, speech deferred) — not a gap; open by design |
| PROV-05 both `--check` exit 0 | Truth 3 evidence (all count stages: meet 100/101/102 ok, voice 100/101 ok with no chapter row, always 0 drift) | ✓ SATISFIED |
| PROV-06 Sydney Convex env | Truth 4 evidence (single authorised write + identical read-back + id reads; auditor re-read agrees) | ✓ SATISFIED |
| PROV-07 connectors linked, only listed tools, reported by `--check` | Truth 3 caveat evidence incl. ids-only disclosure; plan-01 connector GET `oauth_status: linked`; live reads show exactly `cb-957c05c70ed8`/`save_issue` on both PALs | ✓ SATISFIED (with disclosed caveat) |

Note on PROV-07 vs CONTEXT D-05 (unchanged, still consistent): the plan-01 tracer ran voice `--check` with `TAVUS_CONNECTORS` unset (5 drift incl. `layers.mcp.connectors`), then found via direct GET that the live voice PAL already carried the Linear layer; D-05 was revised 2026-10-14 to run voice with the same connector value. The voice run/check therefore prove the keep-connector state, not the originally assumed empty state. The script never removes a live `layers.mcp` (layerOps only add/replace authored layers), so keeping the pre-existing layer is the conservative reading of D-01, and the revision is documented in CONTEXT, the 02 SUMMARY and the 03 SUMMARY deviations.

### Cross-SUMMARY Consistency Checks (re-run against the changed files)

- **Chapter map:** identical string in 02 SUMMARY (meet-run print), 03 SUMMARY (set value + read-back), and `MEETINGS-SETUP.md` Production ids. ✓
- **Chapter row semantics:** 02 SUMMARY now states the voice profile skips `chapter_documents` (neither map exists) and lists the 2 voice unknowns as `default_face_id` + `layers.knowledge_base` — matches `lib/tavus-drift.ts:122-131` and `scripts/tavus-pal.mjs:1333-1335,1361` read in this re-verification. A clean voice check says nothing about the chapter map; the map is proven by the meet check (101/102 ok stages) and the Convex read-back. ✓
- **Document count:** 01 inventory (31 kb `00`–`30` + README + 6 chapters = 38) → 02 table (32 manifest `00`–`31` + 6 chapters = 38, README gone). ✓
- **Tool count:** 01 baseline 12 live tool ids (lacked `swc_confirm_draft`) → 02 run reports 13 tools incl. created `t77b77ce81f31` = `swc_confirm_draft`; both exit-0 checks show all per-tool rows ok. ✓
- **Objectives:** meet `o8e17af29176d` → `o8004efddf8e5`; voice `oae31651b64d3` → `od4c3ec01e00f`; superseded sets deleted by the script (D-03 authorised). Matches baselines. ✓
- **Check counts:** 02 meet check 100 ok/3 unknown (chapter map + face id unset) → orchestrator re-run 101 ok/2 unknown (map set) → 102 ok/1 unknown (face id also passed); voice 100 ok/2 unknown (chapter row absent, so no map stage) → 101 ok/1 unknown (only the face row flips). Each `+1 ok` is exactly one env input flipping one `?` row — consistent with the code, not contradictory. ✓
- **Proof-strength check:** every PROV maps to a run artifact (exit code, live GET, DELETE status chain, poll table, env read-back) — not to a weaker claim. The one soft spot (ids-only connector comparison) is disclosed, with the tool list covered by live reads. ✓
- **Requirements-completed consistency:** 01 SUMMARY `[]` (zero-write baseline, both checks exit 1) → 02 SUMMARY `[PROV-01, PROV-02, PROV-03, PROV-05, PROV-07]` (no Convex write by plan 02, so no PROV-06; no PROV-04 spoken leg) → 03 SUMMARY adds PROV-06. Matches REQUIREMENTS.md (PROV-01, 02, 03, 05, 06, 07 complete; PROV-04 open). ✓
- **Security/UAT consistency:** SECURITY.md SECURED 9/9 with 0 open (residual Linear-write risk recorded as owner decision SEC-38-R1, below the high block threshold); UAT holds exactly the one deferred observation (criterion 5) as pending. ✓

### Anti-Patterns / Redaction

Secret-pattern scan posture per SECURITY.md Examination 1 (auditor-run, 9-file scope): no `sk-`/`tvs-` values, no long hex/base64 tokens, no secret values, no email addresses or phone numbers in any artifact or in `MEETINGS-SETUP.md` new text. Only pre-existing runbook mentions of the `x-site-key` header *name* and the `@tavusinvite.com` domain pattern (documentation, not values). New phase-38 text carries names and non-secret ids only. `MEETINGS-SETUP.md` "Production ids" reads "(2026-10-14)" with the outcome; the "phase 38 sets …" future-tense line is replaced. ✓ (Verifier did not re-run the secret scan — the auditor's same-day scan stands; no covered file changed after it except the 02 SUMMARY wording fix and this report, both names-and-ids only.)

### Notes (not gaps — outside any PROV requirement)

1. **Hindsight env unset:** `HINDSIGHT_API_URL` / `HINDSIGHT_API_KEY` are set neither on Sydney Convex nor in Vercel production, so call memory is inert until the owner supplies them. Phase 40 prerequisite (CALL-07 / FIX-05 live confirmation depend on it). Must not hold up this phase. (CONTEXT D-13, 03 SUMMARY open items.)
2. **Voice PAL keeps a Linear connector:** the `save_issue` write connector (left by the 2026-10-10 provisioning) was deliberately preserved on the voice PAL per the D-05 resolution. Whether it should stay is an open owner question (STATE.md, SECURITY.md SEC-38-R1 residual risk, below blocking threshold).

### Human Verification Required

#### 1. Ming speaks the SI wording and the in-video positions on the first live call

**Test:** On the first live call (the phase 40 session), listen to Ming and watch the stage: she speaks the SI wording and the in-video positions from the recrawled knowledge base.
**Expected:** Ming's speech and on-screen positions match the recrawled KB content (criterion 5; the spoken leg of PROV-04). She says SI (never AI) for the brand, discloses that she is an SI host and that the call is transcribed, and answers from the recrawled documents.
**Why human:** Only observable on a real Tavus call; no log, check row, or document-readiness state proves spoken wording. Deferred to phase 40 by ROADMAP and CONTEXT D-10/D-13 scope. Tracked in `aimee-38-UAT.md` test 1 (pending).

### Gaps Summary

No gaps. Criteria 1–4 each have real proof (run exit codes + live reads + exit-0 oracles + read-backs, cross-checked for internal consistency and against the code's actual comparison semantics in `scripts/tavus-pal.mjs` and `lib/tavus-drift.ts`, including the corrected outbound chapter-row skip). Criterion 5 cannot be proven until the phase 40 live call, so the phase verifies as `human_needed` for that single deferred observation. PROV-04 stays open by design for the same reason.

---
_Verified: 2026-10-14_
_Verifier: Reverify38Again (goal-backward re-verification)_
