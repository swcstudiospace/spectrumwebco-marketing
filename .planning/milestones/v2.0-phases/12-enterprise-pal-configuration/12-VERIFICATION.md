---
phase: 12-enterprise-pal-configuration
verified: 2026-10-09T00:00:00Z
status: passed
score: 7/7 must-haves verified
---

# Phase 12: Enterprise PAL Configuration Verification Report

**Phase Goal:** scripts/tavus-pal.mjs, still the single source of truth, authors a production-grade PAL that uses everything Tavus offers for a meeting host: a stronger model, perception that watches for shared screens and extra participants, a pronunciation dictionary, the presentation, Magic Canvas, web search and memory capabilities (each switchable by env), MCP connectors with per-PAL tool scoping, header-authenticated tools including three new ones, eight new guardrails, objectives that use them, and a --check that sees all of it.
**Verified:** 2026-10-09
**Status:** passed
**Re-verification:** No — initial verification

All seven plan must_haves (covering ROADMAP.md Phase 12 success criteria 1–7 / CFG-01…CFG-10) verify against the working tree. Gate results below are cited from the orchestrator per assignment (tsc 0 errors, eslint 0 problems, vitest 31 files / 332 tests pass, next build ok serving /ming/* and /api/tavus/tools/{send-resource,followup-preference,screen-observed} routes, both script dry runs exit 0 with meet 4,872 tokens / voice 4,935 tokens, eleven tools, capabilities/connectors/dictionary blocks); the verifier independently re-ran only the allowed script commands (`node --check scripts/tavus-pal.mjs` → pass; meet, `--outbound`, `TAVUS_SKILLS_OFF=memory`, and `TAVUS_CONNECTORS` dry runs → exit 0 with the expected blocks).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `layers.llm.model` defaults to `tavus-gpt-5.6-terra` (`TAVUS_LLM_MODEL` overrides); `layers.perception` keeps `raven-1` + `limited` and adds ≥3 `visual_awareness_queries`, ≥2 `audio_awareness_queries`, 3 `perception_analysis_queries`, a `visual_tool_prompt`; vision-origin `swc_screen_observed` (kind enum + summary) delivers to `${SITE_URL}/api/tavus/tools/screen-observed` | ✓ VERIFIED | `scripts/tavus-pal.mjs:40` `env("TAVUS_LLM_MODEL", "tavus-gpt-5.6-terra")`; `:290-291` `raven-1` / `limited`; `:292-296` three visual queries (screen shared + what is on it; more than one person; confusion/wrap-up); `:297-300` two audio queries (second speaker; reading vs thinking aloud); `:301-305` three perception_analysis_queries; `:306-307` `visual_tool_prompt` naming `swc_screen_observed` with credentials/personal-data ban; `:718-728` `swc_screen_observed` with `origin: "vision"`, kind enum dashboard/code/diagram/document/other, summary required, path `screen-observed`; dry run prints `"model": "tavus-gpt-5.6-terra"` and `"perception_model": "raven-1"` |
| 2 | Script upserts (by name) dictionary "Spectrum Web Co terms" with alias rules for Supabase, Vercel, Tavus, Next.js, Solana, Web3, RAG, MVP, Xero, Twilio; sets `layers.tts.pronunciation_dictionary_id`; dry run prints rules; --check reports dictionary row | ✓ VERIFIED | `scripts/tavus-pal.mjs:51` `DICTIONARY_NAME = "Spectrum Web Co terms"`; `:52-63` `DICTIONARY_RULES` ten alias rules with the sensible spellings from CONTEXT; `:998-1008` `upsertDictionary()` (GET list, match `name`, PATCH rules = full replace, else POST); `:1051` live layers set `pronunciation_dictionary_id`; `:798-799` dry-run dictionary block; `:1200` `checkDrift` expects `dictionaryName: DICTIONARY_NAME`; `lib/tavus-drift.ts` `text("tts.pronunciation_dictionary", …)` row + ok/drift/unknown tests; dry run prints all ten `text -> pronunciation` lines |
| 3 | Capabilities attached per profile unless in `TAVUS_SKILLS_OFF` (presentation w/ `slides_trigger` from `TAVUS_SLIDES_TRIGGER` default `on_demand` + six decks, magic_canvas w/ `usage_guidance`, internet_search, memory); voice never attaches presentation/magic_canvas; `DETACHED_SKILLS` gone; --check reports `skills.attached` | ✓ VERIFIED | `scripts/tavus-pal.mjs:19-21` `MAGIC_CANVAS_GUIDANCE` + `KNOWN_SKILLS`; `:46-50` `skillsOff` parse (trim/lowercase/filter) + `slidesTrigger` default `on_demand`; `:952-955` `expectedSkills()` — voice base is internet_search+memory only, filters `skillsOff`; `:957-991` `attachCapabilities()` PUTs each wanted skill (404-tolerant DELETE for the rest); `grep -c DETACHED_SKILLS/detachSkills` = 0; dry runs: meet all four attached, `--outbound` shows presentation/magic_canvas detached, `TAVUS_SKILLS_OFF=memory` shows memory detached (all re-run by verifier); `set("skills.attached", …)` row + tests |
| 4 | `TAVUS_CONNECTORS` JSON becomes `layers.mcp` = `{ connectors, connector_tools, spoken_updates: "outcome", visual_updates: "none" }` on create+patch; `--connector-add <name> <server_url> [--auth oauth2\|none]` POSTs `/v2/connectors`, prints id + `authorize_url`, exits; --check compares `layers.mcp.connectors` | ✓ VERIFIED | `scripts/tavus-pal.mjs:65-82` `connectorLayer()` (empty→undefined, invalid JSON throws naming `TAVUS_CONNECTORS`); `:80-81` `spoken_updates: "outcome"`, `visual_updates: "none"` + `connector_tools`; merged on create (`:311`) and patch loop; `:94` usage `--connector-add <name> <server_url> [--auth oauth2\|none]`; `:1011-1030` `addConnector()` POSTs `/v2/connectors` with `auth_config` oauth2/none, prints id + `authorize_url`, exits before PAL flow (no other POST /v2/connectors in main); `TAVUS_CONNECTORS='[{"id":"c8-test","tools":["save_issue"]}]'` dry run prints `c8-test: save_issue` (re-run); `set("layers.mcp.connectors", …)` row + connector drift/unknown tests |
| 5 | Every `delivery.api.auth` is `{ type: "api_key", location: "header", name: "x-site-key", value: hookKey }`; recap + lookup + all mid-call tools use it; new `swc_send_resource` (plan enum → send-resource), `swc_followup_preference` (channel email/phone/video + windows → followup-preference), `swc_screen_observed` (vision); dry run prints eleven tools | ✓ VERIFIED | `grep -n 'location:'` → exactly 3 hits (`:560` recap, `:598` lookup, `:631` midCallTool template), all `header` + `x-site-key` + `hookKey`; `grep -c 'location: "query"'` = 0; `:697-706` send_resource (PLAN_IDS enum, required plan, body plan `{plan}`); `:707-717` followup_preference (channel enum email/phone/video + windows, both required); `:718-728` screen_observed (vision, kind/summary, bodies use `{kind}`/`{summary}`); midCallTool defaults `on_call: "static_filler"`, `static_filler: "Let me look into that for you."`, `on_resolve: "generate_response"`, timeout 15; dry run `"name": "swc_` count = 11 (re-run) |
| 6 | Eight new guardrails with exact names (22 net total after retiring slides_not_on_meet; 15 existing + 8 new = 23 gross); `propose_architecture` references `swc_send_resource`, `agree_next_steps` references `swc_followup_preference` + outputs `preferred_contact`/`preferred_times`; prompt gains Perception/Memory/Web-search-scope/Connectors/new-tools sections; both dry runs exit 0 under 5,000 tokens | ✓ VERIFIED | `grep -n guardrail_name` → 22 rows (fifteen existing + eight new minus retired slides_not_on_meet, the eight new names verbatim); `:392` propose_architecture mentions `swc_send_resource`; `:412` agree_next_steps mentions `swc_followup_preference`, `:413` outputs `["preferred_contact", "preferred_times"]`; prompt `:238-242` new-tool entries, `:247-256` `## Perception` / `## Memory` / `## Web search scope` / `## Connectors` sections; dry runs exit 0 with meet 4,872 tokens / voice 4,935 tokens (re-run; orchestrator cites same) |
| 7 | `--dry-run` prints capabilities, connectors, dictionary; `--check` adds rows tools / skills.attached / pronunciation dictionary / documents / layers.mcp.connectors backed by `lib/tavus-drift.ts` with tests; `node --check` passes | ✓ VERIFIED | Dry run prints `--- capabilities`, `--- connectors`, `--- dictionary (Spectrum Web Co terms)` after tools (re-run); `lib/tavus-drift.ts` PalExpectation gains `toolNames/attachedSkills/dictionaryName/readyDocumentCount/mcpConnectors`, PalLive gains `liveToolNames/liveAttachedSkills/liveDictionaryName/readyDocumentCount/liveMcpConnectors`, `diffPal` returns rows `tools`, `skills.attached`, `tts.pronunciation_dictionary`, `documents`, `layers.mcp.connectors` (missing data → unknown, never drift); `lib/tavus-drift.test.ts` FIELDS is the 20-row order with ok/drift/unknown cases per new row; `node --check scripts/tavus-pal.mjs` → pass (re-run) |

**Score:** 7/7 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/tavus-pal.mjs` | Enterprise PAL authoring: model, perception, dictionary, capabilities, connectors, header-authed tools, guardrails, objectives, prompt, dry-run + check | ✓ VERIFIED | 1,236 lines; all truths 1–7 evidence above; `node --check` passes |
| `lib/tavus-drift.ts` | PalExpectation/PalLive extended with tools, skills.attached, dictionary, documents, mcp.connectors rows | ✓ VERIFIED | 169 lines; five new expectation/live fields, five new `diffPal` rows, unknown-on-missing preserved |
| `lib/tavus-drift.test.ts` | Vitest coverage for the new drift rows | ✓ VERIFIED | 301 lines; TOOL_NAMES eleven, FIELDS 20-row order, ok/drift/unknown cases per new row (orchestrator: suite green within 31 files / 332 tests) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/tavus-pal.mjs` | `lib/tavus-drift.ts` | `checkDrift` builds extended PalExpectation, `diffPal` compares vs live PAL | ✓ WIRED | `:1196-1203` expected object (toolNames from authored tools, attachedSkills via `expectedSkills(CHAPTERS)`, dictionaryName, ready count 27, mcpConnectors); `:1204-1212` live object (tools/skills/dictionary/documents/mcp reads, all null-tolerant); `:1213` `diffPal(expected, …)`; row names match drift lib exactly |
| `scripts/tavus-pal.mjs` | `lib/ming-plans.ts` | PLAN_IDS enum drives `swc_send_resource` parameters + presentation deck list | ✓ WIRED | `:43` `PLAN_IDS = Object.keys(BUILD_PLANS)`; `:700` send_resource enum; `:614` CHAPTERS = how-we-build + PLAN_IDS for presentation `document_ids` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| PAL create/patch | `layers.mcp` | `connectorLayer()` parsing `TAVUS_CONNECTORS` env | Yes — dry run with env prints `c8-test: save_issue` in both the layers JSON and connectors block | ✓ FLOWING |
| PAL create/patch | `pronunciation_dictionary_id` | `upsertDictionary()` GET-list → match name → PATCH/POST | Yes — code path complete; live id resolution is the human `--check` item below | ✓ FLOWING (live call human-verified) |
| `--check` rows | `liveToolNames/liveAttachedSkills/liveDictionaryName/readyDocumentCount/liveMcpConnectors` | GET `/v2/pals/{id}[/tools\|/skills]`, dictionaries list, tagged documents, `layers.mcp` | Yes — all reads null-tolerant with `unknown` fallback; live run is the human item below | ✓ FLOWING |

### API Field-Name Check (against `local://tavus-api-facts.md`)

| Field used | Facts allowlist | Status |
|------------|-----------------|--------|
| `layers.llm.model`, `layers.perception` (perception_model, emotion_recognition, visual/audio_awareness_queries, perception_analysis_queries, visual_tool_prompt), `layers.tts.pronunciation_dictionary_id`, `layers.mcp` (connectors, connector_tools, spoken_updates, visual_updates) | All keys documented in facts (llm/perception/tts/mcp sections) | ✓ No invented fields |
| Skills PUT/DELETE `/v2/pals/{id}/skills/{skill_id}` with `{ config }`; presentation (`document_ids`, `slides_trigger`, `prompt`), magic_canvas (`usage_guidance`), internet_search/memory (`{}`) | Documented in facts skills section | ✓ No invented fields |
| Tools top-level (name, description, parameters, origin, on_call/static_filler, on_resolve, delivery.api with url/method/timeout/auth/body_template, `app_message: false`); auth `{ type: "api_key", name, value, location: "header" }` | Documented in facts tools section | ✓ No invented fields |
| Connectors POST `/v2/connectors { name, server_url, auth_config }` with `{ type: "oauth2" }` / `{ type: "none" }`, response `authorize_url` | Documented in facts connectors section | ✓ No invented fields |
| Dictionaries POST `{ name, rules }`, PATCH `{ rules }` (full replace), GET list match `name` | Documented in facts dictionaries section | ✓ No invented fields |

No invented Tavus API fields found — no gap.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Script syntax | `node --check scripts/tavus-pal.mjs` | pass (re-run by verifier) | ✓ PASS |
| Meet dry run | `SITE_URL=https://www.spectrumweb.co node scripts/tavus-pal.mjs --dry-run --skip-documents` | exit 0; 11 `swc_` tools, `tavus-gpt-5.6-terra`, capabilities/connectors/dictionary blocks, ~4,872 tokens (re-run) | ✓ PASS |
| Voice dry run | same + `--outbound` | exit 0; presentation/magic_canvas detached, ~4,935 tokens (re-run) | ✓ PASS |
| Skills-off | `TAVUS_SKILLS_OFF=memory … --dry-run --skip-documents` | memory detached (re-run) | ✓ PASS |
| Connectors env | `TAVUS_CONNECTORS='[{"id":"c8-test","tools":["save_issue"]}]' … --dry-run --skip-documents` | `c8-test: save_issue` in layers + connectors block (re-run) | ✓ PASS |
| Voice excludes canvas/slides | `--outbound` dry run | presentation/magic_canvas detached; voice prompt contains no canvas/slides attach (re-run) | ✓ PASS |
| tsc / eslint / vitest / next build | orchestrator gates | tsc 0 errors, eslint 0 problems, 31 files / 332 tests pass, build ok with `/ming/*` + three new tool routes (cited, not re-run per assignment) | ✓ PASS (cited) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CFG-01 | 12-01 | Model defaults to tavus-gpt-5.6-terra, TAVUS_LLM_MODEL overrides | ✓ SATISFIED | Truth 1 |
| CFG-02 | 12-01 | Perception queries + visual_tool_prompt; vision tool to screen-observed | ✓ SATISFIED | Truth 1 |
| CFG-03 | 12-01 | Dictionary upsert by name + pronunciation_dictionary_id | ✓ SATISFIED | Truth 2 |
| CFG-04 | 12-01 | Env-switched capabilities; voice skips slides/canvas; DETACHED_SKILLS removed; skills.attached check | ✓ SATISFIED | Truth 3 |
| CFG-05 | 12-01 | TAVUS_CONNECTORS → layers.mcp; --connector-add; connectors check | ✓ SATISFIED | Truth 4 |
| CFG-06 | 12-01 | Eight new guardrails | ✓ SATISFIED | Truth 6 |
| CFG-07 | 12-01 | x-site-key header auth; three new tools; eleven in dry run | ✓ SATISFIED | Truth 5 |
| CFG-08 | 12-01 | Objectives reference new tools; preferred_contact/preferred_times outputs | ✓ SATISFIED | Truth 6 |
| CFG-09 | 12-01 | Prompt sections; both profiles under 5,000 tokens | ✓ SATISFIED | Truth 6 |
| CFG-10 | 12-01 | Dry-run blocks; --check rows + drift tests | ✓ SATISFIED | Truth 7 |

No orphaned requirements: all ten CFG IDs mapped to Phase 12 are claimed by 12-01 and satisfied.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | — | No TODO/FIXME/XXX/TBD, stubs, placeholders, empty handlers, or hardcoded empty render data in the three phase files | — | — |

`git status --short` shows only pre-existing untracked scaffolding (`.mcp.json`, `.planning/milestone.lock`, `SUPABASE-*.md`, `supabase/migrations/`) — untouched per contract, not phase output. HEAD `07b74b1` bundles phases 12–13; no phase-12 file outside `scripts/tavus-pal.mjs`, `lib/tavus-drift.ts`, `lib/tavus-drift.test.ts` was modified by this phase.

### Human Verification Required

#### 1. Live --check against the real PAL

**Test:** With credentials set, run `TAVUS_API_KEY=... TAVUS_PAL_ID=... node scripts/tavus-pal.mjs --check` (meet and `--outbound` with `TAVUS_OUTBOUND_PAL_ID`) after a live provision.
**Expected:** Exit 0 with rows `tools`, `skills.attached`, `tts.pronunciation_dictionary`, `documents` (27 ready), `layers.mcp.connectors` all `ok` (or `unknown` only where the API does not report).
**Why human:** No Tavus credentials in this environment; live API reads (tool/skill/dictionary/document lists) cannot be exercised here.

### Gaps Summary

No gaps. All seven ROADMAP success criteria (ten CFG requirements) hold in the working tree with file:line, grep, and dry-run evidence gathered by the verifier; no invented Tavus API fields; no stubs or debt markers; orchestrator gates cited per assignment. Status is `passed`; Phase 13 may proceed (its contracts — the three tool paths, header auth, draft/meeting fields — are fixed as authored here).

---

_Verified: 2026-10-09_
_Verifier: Claude (gsd-verifier)_
