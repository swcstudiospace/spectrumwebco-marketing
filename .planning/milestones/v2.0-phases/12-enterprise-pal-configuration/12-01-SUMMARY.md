---
phase: 12-enterprise-pal-configuration
plan: 01
subsystem: tavus-pal-provisioning
tags: [tavus, pal, perception, pronunciation-dictionary, capabilities, mcp-connectors, tools, guardrails, drift-check]
requires: [11-rename]
provides: [enterprise-pal-config, header-authed-tools, drift-rows]
affects: [13-app-pipeline, 15-live-cutover]
tech-stack:
  added: []
  patterns: ["env-switched capabilities", "dictionary upsert-by-name", "connector layer from env"]
key-files:
  created: []
  modified: [scripts/tavus-pal.mjs, lib/tavus-drift.ts, lib/tavus-drift.test.ts]
decisions: ["voice profile never attaches presentation or magic_canvas", "dictionary match by name with full-rule replace on PATCH", "mcp layer skipped from patch ops when env empty", "drift rows use layers.mcp.connectors so grep for mcp.connectors matches"]
metrics:
  duration: "single session"
  completed: "2026-10-09"
status: complete
---

# Phase 12 Plan 01: Enterprise PAL Configuration Summary

Single source of truth `scripts/tavus-pal.mjs` now authors the production-grade Ming PAL: stronger model, Raven perception with a vision tool, pronunciation dictionary, env-switched capabilities, MCP connectors, header-authenticated tools (eleven total, three new), eight new guardrails (22 net total after retiring slides_not_on_meet; 15 existing + 8 new = 23 gross), objectives and prompt sections that use them, and a `--check` that sees all of it via five new `lib/tavus-drift.ts` rows with vitest coverage.

## What Changed

**scripts/tavus-pal.mjs**
- Model default `tavus-gemma-4` -> `tavus-gpt-5.6-terra` (env `TAVUS_LLM_MODEL` still overrides).
- `layers.perception` keeps `raven-1` / `limited` and adds three `visual_awareness_queries`, two `audio_awareness_queries`, three `perception_analysis_queries` and a `visual_tool_prompt` naming `swc_screen_observed` with a credentials/personal-data firing ban.
- New `DICTIONARY_NAME` ("Spectrum Web Co terms") + ten alias `DICTIONARY_RULES`; new `upsertDictionary()` (GET list, match `name`, PATCH rules or POST) whose id becomes `layers.tts.pronunciation_dictionary_id` on create and patch.
- Deleted `DETACHED_SKILLS`/`detachSkills`; new `attachCapabilities()` driven by `TAVUS_SKILLS_OFF` and `TAVUS_SLIDES_TRIGGER` (default `on_demand`), with `MAGIC_CANVAS_GUIDANCE` narration text. Voice profile never attaches presentation or magic_canvas; anything switched off (or voice-excluded) is DELETE-detached, 404s tolerated.
- New `connectorLayer()` (`TAVUS_CONNECTORS` JSON `{id, tools}` -> `layers.mcp` with `spoken_updates: "outcome"`, `visual_updates: "none"`) merged on create and patch; new `--connector-add <name> <server_url> [--auth oauth2|none]` subcommand POSTs `/v2/connectors`, prints id + `authorize_url`, exits before the PAL flow.
- All tool auth is now `{ type: "api_key", location: "header", name: "x-site-key", value: hookKey }` (recap, lookup, `midCallTool` template covering all nine meeting tools). Three new tools: `swc_send_resource` (plan enum -> `send-resource`), `swc_followup_preference` (channel email/phone/video + windows -> `followup-preference`), `swc_screen_observed` (`origin: "vision"`, kind enum + summary -> `screen-observed`).
- Eight new guardrails (`web_search_scope`, `memory_transparency`, `screen_share_consent`, `multi_participant_etiquette`, `meeting_control`, `data_minimisation`, `connector_actions_confirmed`, `tool_failure_honesty`); `propose_architecture` references `swc_send_resource`, `agree_next_steps` references `swc_followup_preference` with `preferred_contact` + `preferred_times` outputs; prompt gains Perception/Memory/Web search scope/Connectors sections plus the three new tool entries, compressed to stay in token budget.
- `--dry-run` prints capabilities (attached/detached + slides_trigger/usage_guidance), connectors (ids + tools or none) and dictionary blocks after the tools; `checkDrift()` builds `toolNames`, `attachedSkills`, `dictionaryName`, ready-count 27 and `mcpConnectors` expectations and reads all five live values read-only.

**lib/tavus-drift.ts** — `PalExpectation` gains `toolNames`, `attachedSkills`, `dictionaryName`, `readyDocumentCount`, `mcpConnectors`; `PalLive` gains `liveToolNames`, `liveAttachedSkills`, `liveDictionaryName`, `readyDocumentCount`, `liveMcpConnectors`; `diffPal` returns rows `tools`, `skills.attached`, `tts.pronunciation_dictionary`, `documents`, `layers.mcp.connectors` (old `skills.detached`/`skills.presentation` rows removed). Missing data stays `unknown`, never drift.

**lib/tavus-drift.test.ts** — fixtures extended; `FIELDS` updated to the 20-row order; new ok/drift/unknown cases for each of the five rows; existing layer/objective/guardrail/fingerprint/tag cases preserved.

## New Env Vars

| Var | Default | Purpose |
|-----|---------|---------|
| `TAVUS_LLM_MODEL` | `tavus-gpt-5.6-terra` | Model override (default changed) |
| `TAVUS_SKILLS_OFF` | (all attached) | Comma list of `presentation`, `magic_canvas`, `internet_search`, `memory` to detach |
| `TAVUS_SLIDES_TRIGGER` | `on_demand` | Presentation `slides_trigger` |
| `TAVUS_CONNECTORS` | (none) | JSON array of `{ id, tools }` for `layers.mcp` |

## Dry-Run Evidence (observed)

- `node --check scripts/tavus-pal.mjs` -> OK; meet and voice dry runs exit 0.
- Meet: `System prompt: 19487 characters, about 4872 tokens`; voice: `19738 characters, about 4935 tokens` (both under 5,000).
- Eleven tool names printed: recap, lookup, capture_beat, readback, compare_shapes, pace, note_split, prepare_voice_followup, send_resource, followup_preference, screen_observed.
- Capabilities: meet all four attached; voice presentation/magic_canvas detached; `TAVUS_SKILLS_OFF=memory` shows memory detached.
- Connectors: `none (set TAVUS_CONNECTORS ...)` by default; `c8-test: save_issue` with the env set.
- Dictionary block prints all ten rules; `tavus-gpt-5.6-terra` present.
- Greps: `location: "query"` = 0; `"x-site-key"` = 3 (recap, lookup, mid-call template); `guardrail_name:` = 22 net (slides_not_on_meet retired; 15 existing + 8 new = 23 gross).

## Deviations from Plan

None - plan executed exactly as written. (Editorial compressions of the new prompt sentences were needed to hold the 5,000-token budget; wording, not scope.)

## Deferred

- Vitest/tsc/lint/build runs and `--check` against the live PAL: orchestrator-owned (executor did not run gates per contract).
- No stubs introduced; no unrelated files touched.
