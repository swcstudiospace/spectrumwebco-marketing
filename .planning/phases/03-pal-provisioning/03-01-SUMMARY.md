---
phase: 03-pal-provisioning
plan: 01
subsystem: tavus-provisioning
tags: [tavus, pal, knowledge-documents, rag, objectives, guardrails, cli]
provides:
  - "scripts/tavus-pal.mjs provisions Aimee as Solutions Architect: prompt step 5 candidate architecture, propose_architecture objective, architecture_is_draft guardrail, new pal_name and hotwords"
  - "Knowledge document upsert from the /aimee/kb manifest (create or recrawl, tag swc-aimee) with document_tags and layers.knowledge_base RAG settings"
  - "Detach of memory, internet_search and magic_canvas skills via DELETE /v2/pals/{id}/skills/{skill_id}"
  - "--dry-run without TAVUS_API_KEY printing prompt, objectives, guardrails, documents and a token estimate"
affects: [04-app-wiring, 05-verification, convex/lib/recap.ts]
actuals:
  tokens: 2500
  tasks: 4
  commits: 2
tech-stack:
  added: []
  patterns: ["Manifest-driven document upsert keyed by document_name slug", "JSON Patch for PAL fields, per-layer merge for layers.knowledge_base, DELETE for skills", "snake_case fallback for recap params"]
key-files:
  created: []
  modified: [scripts/tavus-pal.mjs]
key-decisions:
  - "Script extended, not rewritten; live run deferred (ROADMAP 03-02) to Phase 5's human gate"
  - "document_tags patched only when at least one tagged document exists"
  - "Inline knowledge() trimmed and FAQs dropped in favour of RAG documents to stay under the token budget"
duration: 1h
completed: 2026-10-08
status: complete
---

# Phase 3, Plan 1: PAL provisioning script (summary)

Scope: `scripts/tavus-pal.mjs` extended (not rewritten) to provision Aimee Kim as the Spectrum Web Co Solutions Architect. Script-only; no live run was performed in this plan. Commit `a8e9514`.

## What changed

- Identity: `pal_name` is now `Aimee Kim - Spectrum Web Co Solutions Architect`; "Identity & Role" describes an AI Solutions Architect who hosts intro calls, sketches a candidate architecture and first slice as a draft, and never closes, prices or promises. Personality, response-style and hard rules kept.
- New hard rules: cite only stacks, products and patterns from the knowledge documents (otherwise "Ove will confirm"); any architecture, stack, first slice or sequence is a draft for Ove to confirm in writing.
- Call flow: step 5 "Candidate architecture, about five minutes" sits between qualification and the playback summary (two or three spoken sentences, draft framing, no effort, dates, team size or price). Discovery/qualification trimmed to about twelve and four minutes; the header says the call context gives the length (site copy still says 30 minutes).
- Objectives: `propose_architecture` inserted between `qualify_constraints` and `budget_check` (links fixed on both neighbours) with output variables `candidate_stack`, `first_slice`, `architecture_open_questions`. Chain: confirm_time -> identify_need -> discover_* -> qualify_goal -> qualify_constraints -> propose_architecture -> budget_check -> playback_summary -> agree_next_steps.
- Guardrails: `architecture_is_draft` added (7 total, all `modality: verbal`, tags `[swc-aimee]`).
- Knowledge: `fetchManifest()` reads `${SITE_URL}/aimee/kb`; `upsertDocuments()` lists `/v2/documents?tags=swc-aimee` (handles `{ data: [...] }` or a bare array), recrawls by `document_name === slug` (`POST /v2/documents/{id}/recrawl` with `crawl: { depth: 1, max_pages: 1 }`, tolerating 409/429) or creates (`POST /v2/documents` with `document_url`, `document_name: slug`, `tags: [swc-aimee]`, `crawl`). `document_tags: ["swc-aimee"]` is patched only when at least one tagged document exists; `layers.knowledge_base: { rag_n_chunks: 6, rag_score_threshold: 0.6 }` is merged per layer. `--skip-documents` skips upload/recrawl but still reuses existing tagged documents.
- Skills: GET `/v2/pals/{id}` returns `skills` as an object keyed by skill id; the script detaches `memory`, `internet_search`, `magic_canvas` via `DELETE /v2/pals/{id}/skills/{skill_id}` only when the GET shows them attached (skills are not part of the JSON Patch surface).
- Recap: `candidateArchitecture` and `firstSlice` fields added; `RECAP_PARAMS` falls back to snake_case (`candidate_architecture`, `first_slice`) until `convex/lib/recap.ts` carries them.
- Hotwords: Supabase, Convex, Vercel, RAG, Solutions Architect added (Tavus, Solana already present).
- Inline `knowledge()` trimmed (one sentence per service/product/tool, FAQs dropped in favour of the RAG documents) to stay under the token budget.
- `--dry-run`: prints pal_name, full prompt, greeting, PAL JSON, objectives, guardrails, redacted recap tool, the manifest (or "skipped"/"unavailable") and the token estimate; needs no `TAVUS_API_KEY`.

## Verification

- `node --check scripts/tavus-pal.mjs`: OK.
- `SITE_URL=https://www.spectrumweb.co TAVUS_PAL_ID=pf4fee2148aa TAVUS_FACE_ID=r2821874203e node scripts/tavus-pal.mjs --dry-run --skip-documents`: exit 0, 13 objectives, 7 guardrails, system prompt 15,306 characters, about 3,827 tokens (was 4,596 before trimming).
- `npm run lint` (eslint covers `scripts/`): clean.
- `tavus_pal_get pf4fee2148aa` (read-only) confirmed the current PAL has `skills: { memory, magic_canvas, internet_search }`, empty `document_tags`, face `r2821874203e`, no objectives or guardrails.

## How to run live (plan 03-02)

Deploy the site so `https://www.spectrumweb.co/aimee/kb` serves the manifest (it returned 404 at the time of writing), then from the repo root with secrets taken from the Convex env (never echoed):

```
TAVUS_API_KEY=... SITE_SERVER_SECRET=... SITE_URL=https://www.spectrumweb.co \
TAVUS_PAL_ID=pf4fee2148aa TAVUS_FACE_ID=r2821874203e \
node scripts/tavus-pal.mjs
```

Add `TAVUS_FORCE=1` if the PATCH returns 409 (unapplied PAL Maker changes), or `--skip-documents` to provision everything except the Knowledge documents. Afterwards verify with `tavus_pal_get` (prompt, `objectives_id`, 7 guardrails, `document_tags`, face, no `memory`/`internet_search`/`magic_canvas`) and `tavus_document_list` with tag `swc-aimee` until every document is `ready`.

## Open points

- Tavus documents the create endpoint for `.pdf/.txt/.docx/...` files and website URLs; `.md` served as `text/markdown` is expected to be treated as a website snapshot but has not been exercised. If creation fails with `file_format_unsupported`, serve the docs as `.txt` or HTML.
- `layers.knowledge_base` is not in the public OpenAPI spec but matches the Tavus MCP `tavus_pal_knowledge_settings` tool.
- Recrawl has a one-hour cooldown per document (429 is tolerated and logged).
