# Phase 12: Enterprise PAL Configuration - Context

**Gathered:** 2026-10-09
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

scripts/tavus-pal.mjs, still the single source of truth, authors a production-grade PAL that uses everything Tavus offers for a meeting host: a stronger model, perception that watches for shared screens and extra participants, a pronunciation dictionary, the presentation, Magic Canvas, web search and memory capabilities (each switchable by env), MCP connectors with per-PAL tool scoping, header-authenticated tools including three new ones, eight new guardrails, objectives that use them, and a --check that sees all of it. No app routes or Convex code in this phase (Phase 13 owns them); the tool contracts below are fixed so both phases can proceed in parallel.
</domain>

<decisions>
## Implementation Decisions

### User decisions (2026-10-09)

- "Configure our PAL with guardrails, custom tools, connectors, everything possible to introduce the most engaging interactive Meeting experience. It doesn't need to feel like an AI meeting and it doesn't need to mimic human behaviour; it can be better." Floating slideshows in the meeting are welcome but the mandate for now is the PAL and the pipeline.
- Memory, web search and Magic Canvas are attached by default; `TAVUS_SKILLS_OFF` (comma list of presentation, magic_canvas, internet_search, memory) detaches any of them. The voice profile never attaches presentation or magic_canvas (audio-only rooms get neither).
- Default model `tavus-gpt-5.6-terra`; `TAVUS_LLM_MODEL` overrides.
- Connectors come from env `TAVUS_CONNECTORS` (JSON array of `{ "id": "<connector id>", "tools": ["<tool name>", ...] }`); the script never creates connectors on a normal run. `node scripts/tavus-pal.mjs --connector-add <name> <server_url> [--auth oauth2|none]` creates one and prints the id and authorize_url, then exits.
- Emotion recognition stays "limited".

### Fixed contracts shared with Phase 13 (do not change names)

- Tool auth: every tool's `delivery.api.auth` is `{ type: "api_key", location: "header", name: "x-site-key", value: siteKey("tavus") }`; `app_message: false`.
- New tools (all `origin` llm unless stated, `on_call: "static_filler"`, `static_filler: "Let me look into that for you."`, `on_resolve: "generate_response"`, timeout 15):
  - `swc_send_resource`: parameters `{ plan: enum PLAN_IDS }` (required) -> POST `${SITE_URL}/api/tavus/tools/send-resource`, body_template `{ conversation_id: "{tavus_conversation_id}", plan: "{plan}" }`. Purpose: email the visitor the chapter deck and their draft card link during the call.
  - `swc_followup_preference`: parameters `{ channel: enum ["email","phone","video"], windows: string }` (both required) -> POST `${SITE_URL}/api/tavus/tools/followup-preference`, body `{ conversation_id, channel, windows }`. Purpose: record how and when the visitor wants Ove to follow up.
  - `swc_screen_observed`: `origin: "vision"`, parameters `{ kind: enum ["dashboard","code","diagram","document","other"], summary: string }` (both required) -> POST `${SITE_URL}/api/tavus/tools/screen-observed`, body `{ conversation_id, kind, summary }`. Purpose: when the visitor shares a screen that shows their product, dashboard, code, architecture or a document, note the current state on the card. Never fires on credentials or personal data (guardrail + visual_tool_prompt).
- Draft fields the routes will store (Phase 13): observedOnScreen, preferredContact, preferredTimes; meeting fields resourcesSent, perceptionAnalysis.
- Pronunciation dictionary name "Spectrum Web Co terms"; alias rules for Supabase, Vercel, Tavus, Next.js, Solana, Web3, RAG, MVP, Xero, Twilio (sensible English spellings, e.g. Supabase -> "Soo-pa-base", Vercel -> "ver-SELL", Tavus -> "TAH-vus", Next.js -> "Next jay ess", Web3 -> "web three", RAG -> "rag", MVP -> "em vee pee", Xero -> "ZEER-oh", Twilio -> "TWIL-ee-oh", Solana -> "so-LAH-na").
- Eight guardrail names: web_search_scope, memory_transparency, screen_share_consent, multi_participant_etiquette, meeting_control, data_minimisation, connector_actions_confirmed, tool_failure_honesty.

### Claude's Discretion

Exact prompt wording (keep both profiles under 5,000 tokens: trim or move detail to docs/ming knowledge documents where needed), the awareness query wording, the usage_guidance text for Magic Canvas, how `--check` renders the new rows, and how the dictionary is matched by name (GET list, match `name`, PATCH rules or POST).
</decisions>

<code_context>
## Existing Code Insights

- `local://pal-provisioning-map.md` (session artifact) maps the script today: layers (lines 208-221), objectives 235-325, guardrails 327-394, tools 396-574, documents 481-490 and 695-763, create/patch 785-872, --check 874-932; `lib/tavus-drift.ts` diffPal and its tests.
- `local://tavus-api-facts.md` (session artifact) holds the verified API shapes for layers, skills, tools, connectors, pronunciation dictionaries, participant tags and callback events. Use it; do not invent fields.
- Phase 11 renamed paths: the script loads `../lib/ming-plans.ts`, TAG is `swc-ming`, usernames `spectrumweb-ming` / `spectrumweb-ming-voice`, manifest `/ming/kb`, decks `/ming/presentations/<name>.pdf`.
- `lib/tavus.ts` siteKey("tavus") is the HMAC key the routes verify; Phase 13 makes the routes accept it from the `x-site-key` header as well as the `key` query.
- The existing presentation skill prompt and `slides_not_on_meet` guardrail say slides are not visible on Google Meet; keep that honesty (presentation works on Tavus surfaces; Meet is an experiment recorded in Phase 15).
</code_context>

<specifics>
## Specific Ideas

- `--dry-run` must print, after the tools block: capabilities (name -> attached/detached and config), connectors (from env) and the dictionary rules, so an operator can review everything before a live run.
- The `--check` rows to add: `tools` (set of attached tool names vs the eleven authored), `skills.attached` (expected set per profile vs GET /v2/pals/{id}/skills), `tts.pronunciation_dictionary` (id present and matches the dictionary named "Spectrum Web Co terms"), `documents` (count of `ready` documents under the tag vs 27), `mcp.connectors` (set vs env).
</specifics>

<deferred>
## Deferred Ideas

- A Tavus-hosted "Ming room" deployment (landing page / embed / widget) where Magic Canvas and slides render; a later milestone.
- Objectives rework beyond the two touched here.
</deferred>
