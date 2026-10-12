# Roadmap: Ming Chen Solutions-Architect PAL (formerly Aimee Kim)

## Overview

Turn Tavus PAL pf4fee2148aa (face r2821874203e, Aimee Kim) into Spectrum Web Co's production Solutions Architect for intro calls: a RAG-ready knowledge base served from the site, an extended provisioning script with a candidate-architecture step, objective and guardrail, richer recap wiring, end-to-end verification, then mid-call tools with a draft card, allowlisted build plans with chapter decks and practice transcripts, and a consented audio-only voice follow-up. Milestone v1.0.

## Milestone v2.0: All-in Embedded Room (approved 2026-10-09)

User decision: drop the Google Meet fallback entirely for a uniform experience. The embedded Tavus room on `/meetings/<token>` (Ming centered, overlays orbit, no background change) is the only venue. Consequence: Google credentials no longer gate anything; Phase 15 VER-04 is rewritten room-only by Phase 16. Case-study showcase stays OUT (banned until Ove supplies real consented stories + brief amendment). Phases 1-15 below are this milestone's phase directories; the batch recorded as phases 16-21 has no directories and is listed at the end of this section.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3) = planned milestone work
- Decimal phases (2.1, 2.2) = urgent insertions

- [x] **Phase 1: Aimee Knowledge Base** - Write docs/aimee/*.md, the Solutions Architect documentation (completed 2026-10-08)
- [x] **Phase 2: Public KB Route** - Serve the docs at /aimee/kb/<slug>.md with a JSON manifest, noindex (completed 2026-10-08)
- [ ] **Phase 3: PAL Provisioning** - Extend scripts/tavus-pal.mjs and run it against pf4fee2148aa
- [ ] **Phase 4: App Wiring** - Convex context, recap fields, email, site copy, env, MEETINGS-SETUP.md
- [ ] **Phase 5: Verification** - Tests, build, Tavus text-mode probes, preview deploy, human sign-off
- [ ] **Phase 6: Mid-call Tools and Draft Card** - Seven allowlisted tool routes under app/api/tavus/tools/*, Convex draft storage and the token-addressed /meetings/[token] draft card
- [x] **Phase 7: Build Plans, Chapter Decks and Practice Transcripts** - lib/aimee-plans.ts BUILD_PLANS, /aimee/presentations/<slug>.pdf chapter decks, docs 07 and 10 (completed 2026-10-08)
- [ ] **Phase 8: Consented Voice Follow-up** - convex/voice.ts startVoice, the voice-followup tool and the --outbound Voice Architect PAL profile
- [ ] **Phase 9: New PAL Hardening** - Create-and-cut-over support for a fresh Tavus PAL: voice-room continuity, a read-only drift check, create-path guidance, tool auth tests, a wider banned-content guard, voice readiness and the cutover runbook
- [ ] **Phase 10: Ming Chen Persona, Deployment Knowledge and Guardrails** - Rename the host to Ming Chen, add vendor-landscape knowledge, mock meetings paired with build plans, probing how-tos by customer type, new guardrails and edge cases, all ready to sync when the new face finishes
- [x] **Phase 11: Rename aimee to ming** - Move docs/aimee, app/aimee and lib/aimee-* to ming, repoint every importer, route, robots/sitemap rule, the Tavus tag, usernames and crawl URLs in the script, and the public prose, so nothing but history says Aimee (completed 2026-10-09)
- [x] **Phase 12: Enterprise PAL Configuration** - scripts/tavus-pal.mjs authors the best-in-class PAL: stronger model, perception awareness queries and a vision tool, pronunciation dictionary, presentation, Magic Canvas, web search and memory capabilities behind env switches, MCP connectors with scoped tools, header-authenticated tools, three new tools, eight new guardrails, richer objectives, a wider --check (completed 2026-10-09)
- [x] **Phase 13: Meeting Pipeline Wiring** - Convex and Next.js carry the new pipeline: memory participant tags, perception analysis in the recap, the send-resource, follow-up-preference and screen-observed tool routes with header auth, new draft fields on the card and recap, tests (completed 2026-10-09)
- [x] **Phase 14: Documentation and Privacy Copy** - Knowledge docs, MEETINGS-SETUP.md, the runbook and the visitor-facing copy describe the enterprise PAL: capabilities, connectors, env switches, memory and perception honesty (completed 2026-10-09)
- [ ] **Phase 15: Live Provisioning and Cutover** - Create Ming's PALs in the Spectrum Web Co workspace, link connectors, check drift, cut Convex over, run the live Meet tests and retire the old PAL

## Phase Details

### Phase 1: Aimee Knowledge Base

**Goal**: docs/aimee/ holds the eight Solutions Architect documents Aimee will cite, written for RAG chunking from lib/content.ts, MEETINGS-SETUP.md and the Greptile knowledge bases (org swcstudio)
**Depends on**: Nothing (first phase)
**Requirements**: KB-01, KB-02
**Success Criteria** (what must be TRUE):
  1. docs/aimee/ contains 00-aimee-brief.md, 01-what-we-build.md, 02-solution-architecture-playbook.md, 03-reference-architectures.md, 04-discovery-questions.md, 05-engagement-model-and-boundaries.md, 06-faq-and-objections.md and README.md
  2. Every document is under ~1,500 words, uses H2 per topic, plain Australian English, no marketing fluff
  3. No document states a price, effort figure, date, invented client or case study; stacks named are only those Spectrum Web Co actually uses (Next.js on Vercel, Supabase, Convex, Tavus, Vercel AI Gateway/AI SDK, Solana, Agent Swarm/Substrate/Omega/Ultrathink)
  4. 02 and 03 give a repeatable method (outcome → users → current state → data/integrations → constraints → candidate architecture → first slice → risks) and five worked reference architectures with first slices

**Plans**: 1/1 plans complete

Plans:
- [x] 01-01: Brief, capability catalogue, playbook, reference architectures, discovery questions, engagement model, FAQ and README

### Phase 2: Public KB Route

**Goal**: Tavus can crawl the knowledge base from spectrumweb.co while search engines ignore it
**Depends on**: Phase 1
**Requirements**: ROUTE-01, ROUTE-02, ROUTE-03, ROUTE-04
**Success Criteria** (what must be TRUE):
  1. GET /aimee/kb/<slug>.md returns the markdown with text/markdown; charset=utf-8, Cache-Control: public, max-age=300, X-Robots-Tag: noindex; unknown or traversal slugs return 404
  2. GET /aimee/kb returns { documents: [{ slug, title, url }] } covering every docs/aimee file
  3. app/sitemap.ts excludes /aimee/ and app/robots.ts disallows it
  4. Vitest covers the lib/aimee-kb.ts loader (allowlist, traversal, manifest) and npm test stays green

**Plans**: 1/1 plans complete

Plans:
- [x] 02-01: lib/aimee-kb.ts loader, routes, sitemap/robots, tests

### Phase 3: PAL Provisioning

**Goal**: scripts/tavus-pal.mjs provisions Aimee as a Solutions Architect with Knowledge documents, and PAL pf4fee2148aa reflects it
**Depends on**: Phase 2
**Requirements**: PAL-01, PAL-02, PAL-03, PAL-04, PAL-05, PAL-06, PAL-07, PAL-08
**Success Criteria** (what must be TRUE):
  1. System prompt names Aimee a Solutions Architect and adds a "Candidate architecture, about five minutes" step between qualification and summary, framed as a draft Ove confirms in writing; no effort, dates, team size or price
  2. Objective propose_architecture sits between qualify_constraints and budget_check; guardrail architecture_is_draft exists alongside the six existing ones, all tagged swc-aimee
  3. Script upserts Knowledge documents from the /aimee/kb manifest (POST /v2/documents or recrawl by name, tag swc-aimee), sets document_tags and layers.knowledge_base RAG settings, detaches memory/internet_search/magic_canvas, sets pal_name "Aimee Kim - Spectrum Web Co Solutions Architect" and the extra hotwords
  4. node scripts/tavus-pal.mjs --dry-run prints prompt, objectives, guardrails, documents and a token estimate under ~5,000
  5. The live run with TAVUS_PAL_ID=pf4fee2148aa TAVUS_FACE_ID=r2821874203e (secrets from Convex env, never echoed, TAVUS_FORCE=1 if 409) succeeds and tavus_pal_get confirms prompt, objectives_id, 7 guardrails, document_tags, face and no detached skills

**Plans**: 1 plan

Plans:
- [ ] 03-01: Prompt, objective, guardrail, hotwords, pal_name, recap fields, knowledge document upsert, skills detach and dry-run in the script

Note: the live run against pf4fee2148aa and the Tavus MCP verification (formerly 03-02) are carried out in Phase 5.

### Phase 4: App Wiring

**Goal**: The surrounding app carries the Solutions Architect role end to end
**Depends on**: Phase 3
**Requirements**: APP-01, APP-02, APP-03, APP-04, APP-05
**Success Criteria** (what must be TRUE):
  1. candidateArchitecture and firstSlice flow through convex/lib/recap.ts, lib/recap.ts, emails/MeetingRecap.tsx and their tests
  2. convex/lib/tavus.ts callContext briefs Aimee as the Solutions Architect and asks for a draft architecture after qualification
  3. Convex production env has TAVUS_PAL_ID=pf4fee2148aa and TAVUS_FACE_ID=r2821874203e
  4. lib/content.ts FAQ and booking host copy call Aimee an AI Solutions Architect host with the no-quote sentence intact; MEETINGS-SETUP.md documents the KB route, tag, skills policy and run steps

**Plans**: 1 plan

Plans:
- [ ] 04-01: Recap fields, Convex context, site copy and MEETINGS-SETUP.md

### Phase 5: Verification

**Goal**: Aimee is proven production-ready
**Depends on**: Phase 4
**Requirements**: VER-01, VER-02, VER-03, VER-04
**Success Criteria** (what must be TRUE):
  1. npm test, npm run lint and npm run build pass
  2. Tavus text-mode probes (tavus_chat_start/turn/end) pass: architecture proposal with "Ove confirms in writing", price refusal, AI disclosure, prompt-integrity refusal, sensitive-data stop
  3. A Vercel preview serves /aimee/kb and one .md; documents are recrawled after the production deploy
  4. Human sign-off recorded: a live "Start now" call where Aimee joins the Meet and the recap email shows the two new fields

**Plans**: 1 plan

Plans:
- [ ] 05-01: Automated checks, probes, preview deploy, human gate

### Phase 6: Mid-call Tools and Draft Card

**Goal**: Aimee has seven allowlisted mid-call tools backed by Next.js routes and Convex, and every meeting has a token-addressed draft card the visitor can open; nothing she stores carries a price, date, effort or team size.
**Depends on**: Phase 5
**Requirements**: TOOL-01, TOOL-02, TOOL-03, TOOL-04, TOOL-05, TOOL-06, TOOL-07, CARD-01, CARD-02
**Success Criteria** (what must be TRUE):
  1. POST /api/tavus/tools/build-plan, compare-shapes, capture-beat, readback, pace, note-split and voice-followup exist, require the Tavus query key (siteKey("tavus") or legacyTavusKey), and every non-build-plan outcome returns a `say` line; build-plan returns the plan JSON or 404 unknown_plan.
  2. convex/draft.ts stores beats, shape choice and split positions on the meeting; cleanBeat rejects price, rate, cost, week, date and team-size text; publicCard exposes only PUBLIC_KEYS plus voiceUrl.
  3. /meetings/[token] renders only stored beats and says it is a draft, not a quote; cardToken is created at booking and returned by meetings:book.
  4. scripts/tavus-pal.mjs registers swc_lookup_build_plan and the six swc_* mid-call tools with static_filler "Let me look into that for you." and upserts them by name on the PAL.
  5. docs/aimee/08-speech-and-edge-cases.md and 09-tools-slides-and-voice.md document the holding lines, each tool, the draft card and the skills that stay off.
  6. Vitest covers every tool route, the shared lib/tavus-tool-body.ts helpers (authorised, readToolBody) and the convex/lib/draft helpers.

**Plans**: 1 plan

Plans:
- [ ] 06-01: Tool routes, lib/tavus-tool-body.ts, convex/draft.ts and convex/lib/draft.ts, cardToken and /meetings/[token] draft card, tool registration in scripts/tavus-pal.mjs, docs 08 and 09, tests

### Phase 7: Build Plans, Chapter Decks and Practice Transcripts

**Goal**: Aimee can retrieve five allowlisted sample build plans with two shapes each, a matching chapter deck per plan, and five practice call flows, all free of prices, dates, effort and team size.
**Depends on**: Phase 6
**Requirements**: PLAN-01, PLAN-02, DECK-01, TRANS-01
**Success Criteria** (what must be TRUE):
  1. lib/aimee-plans.ts exports BUILD_PLANS with exactly video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard, plus lookupPlan, compareShapes and shapeSpoken; convex/lib/draft.ts PLAN_IDS lists the same five ids.
  2. GET /aimee/presentations/how-we-build.pdf and /aimee/presentations/<plan id>.pdf serve application/pdf with the KB cache and noindex headers; unknown or traversal slugs return 404.
  3. docs/aimee/07-sample-build-plans.md documents the drafting method and all five ids; docs/aimee/10-sample-meeting-transcripts.md holds five practice flows, one per id, labelled practice (not clients, not case studies), with tool calls in square brackets.
  4. scripts/tavus-pal.mjs derives the tool enums, CHAPTERS and the presentation-skill prompt from BUILD_PLANS; no hard-coded plan-id lists remain.
  5. Tests assert the catalogue and shapes are free of $, price, week, date and team-size text, and that /api/tavus/tools/build-plan returns the member-dashboard plan.

**Plans**: 1/1 plans complete

Plans:
- [x] 07-01: BUILD_PLANS catalogue and helpers, /aimee/presentations/[slug] PDF route and decks, docs 07 and 10, PLAN_IDS derived in scripts/tavus-pal.mjs and convex/lib/draft.ts, tests

### Phase 8: Consented Voice Follow-up

**Goal**: A visitor who already booked or asked to keep talking can be given a Tavus audio-only room from the call, provisioned by a separate voice PAL profile; no phone-network dialling and no cold calls anywhere in code or docs.
**Depends on**: Phase 6
**Requirements**: VOICE-01, VOICE-02, VOICE-03
**Success Criteria** (what must be TRUE):
  1. convex/voice.ts startVoice creates an audio-only Tavus conversation for an existing meeting through startConsentedVoice, stores voiceUrl and voiceConversationId, and returns the existing url with duplicate: true on a second call.
  2. /api/tavus/tools/voice-followup resolves the meeting by conversation id, calls voice:startVoice, and never puts the room URL in the tool response.
  3. scripts/tavus-pal.mjs --outbound builds the "Voice Architect" profile from TAVUS_OUTBOUND_PAL_ID with the voice preface, the same tools and the no_unsolicited_calls guardrail; --dry-run --outbound exits 0.
  4. MEETINGS-SETUP.md "Voice follow-up" and docs/aimee/09-tools-slides-and-voice.md state audio_only, not the phone network, no cold calls, phone follow-up stays with Ove.
  5. Vitest covers the voice-followup route (missing meeting, duplicate, ready).

**Plans**: 1 plan

Plans:
- [ ] 08-01: convex/voice.ts startVoice and startConsentedVoice, voice-followup tool route, --outbound Voice Architect profile in scripts/tavus-pal.mjs, MEETINGS-SETUP.md and docs 09 voice sections, tests

### Phase 9: New PAL Hardening

**Goal**: A fresh Tavus PAL can be created from the script and cut over safely: voice-room conversations resolve to their meeting and produce a labelled recap, live PAL drift from the script is detectable without a dashboard, the create path explains the conferencing-username collision, every tool route proves its key check, the banned-content guard catches currency and effort phrasing, booking status reports voice readiness, and the runbook describes the cutover from pf4fee2148aa.
**Depends on**: Phase 8
**Requirements**: HARD-01, HARD-02, HARD-03, HARD-04, HARD-05, HARD-06, HARD-07
**Success Criteria** (what must be TRUE):
  1. convex/schema.ts indexes voiceConversationId (by_voice_conversation); a shared lookup resolves a conversation id through tavusConversationId first and voiceConversationId second, and convex/draft.ts and meetings:tavusEvent both use it, so the seven mid-call tools work inside the audio-only room.
  2. Events from a voice conversation are stored as voiceTranscript, voiceRecap and voiceRecapError on the meeting (never overwriting the Meet transcript or recap); the first voice transcript sends one "Voice follow-up recap" email to Ove with the structured recap when it has already arrived, and voiceRecapSentAt stops a second send.
  3. node scripts/tavus-pal.mjs --check (also with --outbound) reads the live PAL and reports drift against the script for pal_name, system_prompt, greeting, disclosures, default_face_id, objectives_id presence and objective names, guardrail names, document_tags, conferencing username and allowlist, detached skills and the presentation skill; it never writes to Tavus, prints one line per field, and exits 1 on drift. The comparison lives in lib/tavus-drift.ts with vitest coverage.
  4. Creating a PAL while the conferencing username is taken fails with a message naming the username, saying an existing PAL holds it, and showing TAVUS_CONFERENCING_USERNAME with a suggested suffix; after a create the script prints the Convex env line for TAVUS_PAL_ID (or TAVUS_OUTBOUND_PAL_ID).
  5. One vitest file exercises all seven tool routes: missing key and wrong key return an empty 401, siteKey("tavus") and legacyTavusKey() are accepted.
  6. cleanBeat rejects currency words (dollars, AUD, USD, bucks), amounts like 50k, "per hour/day/week/month", number-prefixed months, hours, sprints and fortnights, and "ballpark", while every BUILD_PLANS line and the plain beats still pass; lib/aimee-plans.test.ts uses the shared BANNED regex.
  7. meetings:status reports voice: Boolean(TAVUS_API_KEY and TAVUS_OUTBOUND_PAL_ID) and bookingStatus surfaces it; MEETINGS-SETUP.md and 05-USER-SETUP.md describe creating the new PAL (fresh TAVUS_CONFERENCING_USERNAME, --check, Convex cutover, retiring pf4fee2148aa) instead of updating pf4fee2148aa in place.

**Plans**: 1 plan

Plans:
- [ ] 09-01: Voice-room continuity, --check drift report, create-path guidance, tool auth matrix test, wider banned guard, voice readiness, cutover docs

### Phase 10: Ming Chen Persona, Deployment Knowledge and Guardrails

**Goal**: The new PAL ships as Ming Chen (she/her) with a knowledge base that also covers the biggest vendors a visitor already runs, five mock meetings each paired with the build plan they lead to, probing how-tos per customer type, and guardrails and edge cases for the situations a live deployment meets; everything is on the branch so one script run syncs it once the face is ready.
**Depends on**: Phase 9
**Requirements**: PAL2-01, DOC-01, DOC-02, DOC-03, DOC-04, GUARD-01, SYNC-01
**Success Criteria** (what must be TRUE):
  1. convex/lib/site.ts exports AGENT "Ming" and AGENT_SURNAME "Chen"; the PAL script, prompt, emails, site copy, draft card, intro-call guide, MEETINGS-SETUP.md and every docs/aimee document say Ming Chen (she/her); no "Aimee" or "Kim" remains in those surfaces except the historical blog post, fixture strings in tests and the internal slugs /aimee, docs/aimee, swc-aimee and spectrumweb-aimee.
  2. docs/aimee/11-vendor-landscape-cloud-and-ai.md covers AWS, Microsoft Azure and Google Cloud service families and OpenAI, Anthropic, Google Gemini/Vertex AI, Azure OpenAI and Amazon Bedrock, each with what it offers in plain words, how Spectrum Web Co's default stack coexists with it, and a Sources list of official URLs; no prices, no comparisons or criticism, under ~1,500 words.
  3. docs/aimee/12-vendor-landscape-business-saas.md covers Stripe, Shopify, Salesforce, HubSpot, Atlassian, Xero, Auth0/Okta and Twilio the same way.
  4. Five mock meetings (docs/aimee/13- to 17-, one per BUILD_PLANS id) each hold a labelled practice transcript with Visitor:/Ming: turns and bracketed tool calls, followed by a Build plan section (outcome, users, current state, data and integrations, constraints, draft spoken, first slice, open questions, next step, what Ove confirms); lib/aimee-mock-meetings.test.ts parses them and asserts the plan id exists, Ming speaks the catalogue draft verbatim, the first slice matches, no line trips BANNED, hostSummary finds a playback and keyExcerpts yields at least three excerpt groups.
  5. docs/aimee/18-how-to-probe-by-customer-type.md and 19-how-to-probe-by-customer-type-part-2.md describe ten customer types (founder with an idea, stalled or half-built product, non-technical operator wanting automation, technical team with a mandated stack, compliance-heavy enterprise buyer, agency or partner, Web3/Solana project, hiring manager, creator or brand for Social Narratives, product or tool user) with how they talk, the first three probes, signals, traps, the plan id or track they usually map to, and when to stop.
  6. scripts/tavus-pal.mjs carries five new guardrails (english_only_call, no_vendor_claims, no_system_access, visitor_pitch_or_job_seeker, compliance_assurance_deferred) and docs/aimee/08 gains edge cases for another language, vendor pricing or limits, a job seeker or sales pitch, a request to log into their systems or share credentials on screen, compliance or data-residency assurance, someone joining mid-call, running out of time, a no-show or silence, and asking for Ove right now; docs/aimee/00 lists the matching may-nots; both dry runs still exit 0 under ~5,000 tokens.
  7. docs/aimee/README.md lists every document, the prompt's knowledge sentence names the new groups, MEETINGS-SETUP.md and 05-USER-SETUP.md carry the new document count and Ming's name and face placeholder; npm test, lint and build pass.

**Plans**: 1 plan

Plans:
- [ ] 10-01: Persona rename, vendor landscape, mock meetings with build plans and association test, probing how-tos, guardrails and edge cases, sync bookkeeping

### Phase 11: Rename aimee to ming

**Goal**: The repository matches the persona: the knowledge base, routes, libraries, tests, provisioning script contracts (tag, usernames, crawl URLs), setup docs, runbook and public prose all say ming; only the planning history, the unrelated product name aimeecodes and the retirement note for the old PAL still say aimee.
**Depends on**: Phase 10
**Requirements**: REN-01, REN-02, REN-03, REN-04
**Success Criteria** (what must be TRUE):
  1. `docs/ming/` holds the 21 documents (00-ming-brief.md ... 19-, README.md) and `docs/ming/presentations/` the 6 PDFs; `docs/aimee/` and `app/aimee/` no longer exist; `app/ming/kb/route.ts`, `app/ming/kb/[slug]/route.ts` and `app/ming/presentations/[slug]/route.ts` serve `/ming/kb`, `/ming/kb/<slug>.md` and `/ming/presentations/<slug>.pdf` with the same headers and 404 behaviour; `lib/ming-kb.ts` (DEFAULT_KB_DIR docs/ming) and `lib/ming-plans.ts` replace the aimee modules and every importer (routes, tools, meetings page, tests, scripts/tavus-pal.mjs) uses the new specifiers; `app/robots.ts` disallows `/ming/` and `app/sitemap.ts` excludes `/ming/`.
  2. scripts/tavus-pal.mjs uses TAG `swc-ming`, default conferencing usernames `spectrumweb-ming` (meet) and `spectrumweb-ming-voice` (voice), fetches `${SITE_URL}/ming/kb` and `${SITE_URL}/ming/presentations/<name>.pdf`, and its help, warnings and collision hint name the new values; lib/tavus-drift.test.ts fixtures follow; both dry runs exit 0 and print `swc-ming` and `spectrumweb-ming`.
  3. MEETINGS-SETUP.md, .planning/phases/05-verification/05-USER-SETUP.md, .planning/tavus/mutation-plan.md, docs/ming/README.md, content/guides/ai-hosted-intro-call.md and content/blog/introducing-spectrum-web-co.md use the ming paths, tag and usernames and call the host Ming; MEETINGS-SETUP.md keeps one retirement note that the old PAL pf4fee2148aa holds `spectrumweb-aimee` and the `swc-aimee` documents, to be deleted after cutover.
  4. `git grep -n -i aimee -- ':!.planning'` returns only the `aimeecodes` product line in docs/ming/01-what-we-build.md and the MEETINGS-SETUP.md retirement note; npm run lint, npm test and npm run build pass.

**Plans**: 1/1 plans complete

Plans:
- [x] 11-01: Move the folders and modules, repoint importers and routes, update the script contracts, docs and prose

### Phase 12: Enterprise PAL Configuration

**Goal**: scripts/tavus-pal.mjs, still the single source of truth, authors a production-grade PAL that uses everything Tavus offers for a meeting host: a stronger model, perception that watches for shared screens and extra participants, a pronunciation dictionary, the presentation, Magic Canvas, web search and memory capabilities (each switchable by env), MCP connectors with per-PAL tool scoping, header-authenticated tools including three new ones, eight new guardrails, objectives that use them, and a --check that sees all of it.
**Depends on**: Phase 11
**Requirements**: CFG-01, CFG-02, CFG-03, CFG-04, CFG-05, CFG-06, CFG-07, CFG-08, CFG-09, CFG-10
**Success Criteria** (what must be TRUE):
  1. `layers.llm.model` defaults to `tavus-gpt-5.6-terra` (env TAVUS_LLM_MODEL overrides); `layers.perception` keeps `raven-1` and `emotion_recognition: "limited"` and adds at least three `visual_awareness_queries` (screen shared and what is on it; more than one person present; signs of confusion or wanting to wrap up), at least two `audio_awareness_queries` (a second speaker; reading aloud vs thinking), three `perception_analysis_queries` and a `visual_tool_prompt`; a vision-origin tool `swc_screen_observed` (parameters `kind` enum dashboard/code/diagram/document/other and `summary` string) delivers to `${SITE_URL}/api/tavus/tools/screen-observed`.
  2. The script upserts (by name) a pronunciation dictionary "Spectrum Web Co terms" with alias rules for Supabase, Vercel, Tavus, Next.js, Solana, Web3, RAG, MVP, Xero and Twilio and sets `layers.tts.pronunciation_dictionary_id` on the PAL; the dry run prints the rules; --check reports the dictionary row.
  3. Capabilities are attached per profile unless listed in env TAVUS_SKILLS_OFF (comma list of presentation, magic_canvas, internet_search, memory): `presentation` with `slides_trigger` from env TAVUS_SLIDES_TRIGGER (default on_demand) and the six decks, `magic_canvas` with `usage_guidance` text, `internet_search`, `memory`; the voice profile never attaches presentation or magic_canvas; DETACHED_SKILLS is gone and anything in TAVUS_SKILLS_OFF is detached; --check reports `skills.attached` against the expected set.
  4. Env TAVUS_CONNECTORS (JSON array of `{ "id": "<connector id>", "tools": ["<tool name>"] }`) becomes `layers.mcp` = `{ connectors, connector_tools, spoken_updates: "outcome", visual_updates: "none" }` on create and patch; `node scripts/tavus-pal.mjs --connector-add <name> <server_url> [--auth oauth2|none]` POSTs /v2/connectors and prints the connector id and, for oauth2, the authorize_url, then exits without touching the PAL; --check compares `layers.mcp.connectors`.
  5. Every tool's `delivery.api.auth` is `{ type: "api_key", location: "header", name: "x-site-key", value: siteKey("tavus") }`; the recap post-call tool, the build-plan lookup and all mid-call tools use it; three new tools exist: `swc_send_resource` (`plan` enum PLAN_IDS → POST `${SITE_URL}/api/tavus/tools/send-resource`), `swc_followup_preference` (`channel` enum email/phone/video, `windows` string → `/api/tavus/tools/followup-preference`), `swc_screen_observed` (vision origin as above); the dry run prints eleven tools.
  6. Eight new guardrails exist with these exact names: web_search_scope, memory_transparency, screen_share_consent, multi_participant_etiquette, meeting_control, data_minimisation, connector_actions_confirmed, tool_failure_honesty (22 total net: the eight new ones bring 15 to 23, minus slides_not_on_meet, retired when the embedded room became the only venue); objectives `propose_architecture` and `agree_next_steps` reference swc_send_resource and swc_followup_preference and `agree_next_steps` outputs preferred_contact and preferred_times; the system prompt gains short sections on what Ming can see and hear (with consent), memory, web search scope, connectors and the new tools; both dry runs exit 0 under 5,000 tokens.
  7. --dry-run prints capabilities, connectors and the dictionary; --check adds rows for attached tools (name set), skills.attached, pronunciation dictionary, documents (ready count) and layers.mcp.connectors, all backed by lib/tavus-drift.ts with tests; node --check passes.

**Plans**: 1/1 plans complete

Plans:
- [x] 12-01: Layers, perception, dictionary, capabilities, connectors, tool auth and new tools, guardrails, objectives, prompt, dry-run and --check

### Phase 13: Meeting Pipeline Wiring

**Goal**: The app side of the pipeline carries the new PAL: conversations opt into memory with a stable participant tag, perception analysis lands in the recap, the three new tools have routes that store to the draft card and send email, header auth is accepted everywhere, and the card and recap show the new fields.
**Depends on**: Phase 11
**Requirements**: PIPE-01, PIPE-02, PIPE-03, PIPE-04, PIPE-05, PIPE-06
**Success Criteria** (what must be TRUE):
  1. `joinMeeting` and `startConsentedVoice` send `participant_tags: ["swc-" + first 24 hex of sha256(lowercased email)]` unless env TAVUS_MEMORY is "off"; the Convex tests assert the tag and its absence.
  2. The draft gains `observedOnScreen`, `preferredContact` and `preferredTimes` (schema, DraftCard, PUBLIC_KEYS, readbackSay, the /meetings/[token] card rows); the meeting gains `resourcesSent` (string array) and `perceptionAnalysis` (string).
  3. Routes `app/api/tavus/tools/send-resource/route.ts`, `followup-preference/route.ts` and `screen-observed/route.ts` exist with tests: send-resource emails the plan's chapter deck URL and the draft card link to the visitor via a new `mailResource` in lib/mailers.ts, refuses a second send of the same plan (say line), and never returns the email address; followup-preference stores channel and windows through `draft:notePreference`; screen-observed stores `observedOnScreen` through `draft:observeScreen` and answers with a say line that names the kind; lib/tavus-tool-body.ts `authorised` accepts the `x-site-key` header or the `key` query (both keys), as do the build-plan route and the webhook; app/api/tavus/tools/auth.test.ts covers all ten tool routes and the header.
  4. The webhook parses `application.perception_analysis` (`properties.analysis`) into `{ event, perception }`, `meetings:tavusEvent` stores it as `perceptionAnalysis` on the meet channel, and emails/MeetingRecap.tsx renders a "What Ming noticed" block when present; lib/recap.test.ts covers the parse and the render.
  5. npm run lint, npm test and npm run build pass.

**Plans**: 1/1 plans complete

Plans:
- [x] 13-01: Participant tags, draft and meeting fields, three tool routes with header auth, mailResource, perception analysis in the recap, tests

### Phase 14: Documentation and Privacy Copy

**Goal**: Everything an operator or visitor reads matches the enterprise PAL: the knowledge documents teach Ming the new tools, perception, memory, web search and connector rules; MEETINGS-SETUP.md and the runbook explain the capabilities, env switches, connector linking and the Meet limits; the confirmation email and the intro-call guide tell visitors honestly what Ming sees, remembers and sends.
**Depends on**: Phase 12, Phase 13
**Requirements**: DOC-05, DOC-06, DOC-07, DOC-08, DOC-09
**Success Criteria** (what must be TRUE):
  1. docs/ming/09-tools-slides-and-voice.md documents all eleven tools, the capabilities (presentation and Magic Canvas on a Tavus surface only, web search scope, memory with correction), perception (screens, extra participants, consent) and connectors (confirm before writing, never delete); docs/ming/08-speech-and-edge-cases.md adds edge cases for a screen share that shows secrets, several participants disagreeing, a request to write to an external system, a memory the visitor says is wrong, and a tool failure; docs/ming/00-ming-brief.md lists the matching may-nots; docs/ming/README.md lists every document.
  2. MEETINGS-SETUP.md has sections for the model and perception layers, capabilities and TAVUS_SKILLS_OFF, TAVUS_SLIDES_TRIGGER, TAVUS_MEMORY, TAVUS_CONNECTORS and --connector-add with a Linear example (team Spectrum Web Co, save_issue scoped), the pronunciation dictionary, header tool auth, and what works in Google Meet versus a Tavus room; .planning/phases/05-verification/05-USER-SETUP.md and .planning/tavus/mutation-plan.md carry the new create sequence (tag swc-ming, username spectrumweb-ming, connector linking, env flags) and the live tests for perception, memory and the presentation attempt in Meet.
  3. emails/MeetingConfirmed.tsx, content/guides/ai-hosted-intro-call.md and lib/content.ts booking copy say that Ming can see a shared screen, keeps notes between calls with the same email and can email a deck during the call; no copy still promises transcript-only; the rendered email test passes.
  4. npm run lint, npm test and npm run build pass; both dry runs exit 0.

**Plans**: 1/1 plans complete

Plans:
- [x] 14-01: Knowledge docs, setup guide, runbook, visitor copy

### Phase 15: Live Provisioning and Cutover

**Goal**: Ming is live in the Spectrum Web Co Tavus workspace with everything phases 11-14 authored: both PALs created and drift-free, connectors linked, Convex cut over, the live room tests passed (perception, tools, memory on a second call, the chapter on the room screen) and the old PAL pf4fee2148aa retired.
**Depends on**: Phase 14
**Requirements**: LIVE-01, LIVE-02, LIVE-03, LIVE-04
**Success Criteria** (what must be TRUE):
  1. The Tavus MCP or TAVUS_API_KEY in the shell is scoped to the workspace that holds pf4fee2148aa and the Ming face; `node scripts/tavus-pal.mjs` (meet) and `--outbound` (voice) create the PALs and `--check` exits 0 for both.
  2. The connectors in TAVUS_CONNECTORS exist, show oauth_status linked, and are scoped to the listed tools.
  3. Convex production has TAVUS_PAL_ID, TAVUS_OUTBOUND_PAL_ID, TAVUS_FACE_ID and the env switches set; a live Start-now call in the embedded room on /meetings/<token> shows Ming joining, reading a shared screen, capturing beats, emailing a deck and recording a follow-up preference; a second call from the same email shows memory; the chapter shown on the room screen is recorded in MEETINGS-SETUP.md (VER-04 room-only).
  4. pf4fee2148aa and its tagged documents are deleted or renamed as retired; MEETINGS-SETUP.md drops the retirement note.

**Plans**: 1 plan

Plans:
- [ ] 15-01: Workspace auth, create and check, connector linking, cutover, live tests, retirement

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 (12 and 13 may run in parallel after 11)

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Aimee Knowledge Base | 1/1 | Complete    | 2026-10-08 |
| 2. Public KB Route | 1/1 | Complete    | 2026-10-08 |
| 3. PAL Provisioning | 0/1 | Code complete — verification deferred (human/live) | - |
| 4. App Wiring | 0/1 | Code complete — verification deferred (human/live) | - |
| 5. Verification | 0/1 | Code complete — verification deferred (human/live) | - |
| 6. Mid-call Tools and Draft Card | 0/1 | Code complete — verification deferred (human/live) | - |
| 7. Build Plans, Chapter Decks and Practice Transcripts | 1/1 | Complete    | 2026-10-08 |
| 8. Consented Voice Follow-up | 0/1 | Code complete — verification deferred (human/live) | - |
| 9. New PAL Hardening | 0/1 | Code complete — verification deferred (human/live) | - |
| 10. Ming Chen Persona, Deployment Knowledge and Guardrails | 0/1 | Code complete — verification deferred (human/live) | - |
| 11. Rename aimee to ming | 1/1 | Complete    | 2026-10-09 |
| 12. Enterprise PAL Configuration | 1/1 | Complete    | 2026-10-09 |
| 13. Meeting Pipeline Wiring | 1/1 | Complete    | 2026-10-09 |
| 14. Documentation and Privacy Copy | 1/1 | Complete    | 2026-10-09 |
| 15. Live Provisioning and Cutover | 0/1 | Cut over 2026-10-10 — PALs checked, Convex live, room probe passed, Linear oauth linked; VER-04 human call still open. pf4fee2148aa and r2821874203e already 400/404, so do not roll back to them | - |

### Embedded-room batch recorded as phases 16-21 (no phase directories)

Delivered on 2026-10-09 outside GSD phase directories; part of the milestone above.

| Phase | Goal | Status |
|-------|------|--------|
| 16. Meet Removal | Room-only provision/summon/emails/docs/tests; VER-04 rewritten room-only | Complete 2026-10-09 |
| 17. screenVideo Slide Track | Ming centered + PiP + ChapterStage fallback, zero new deps | Complete 2026-10-09 |
| 18. Orbit Overlay Panels | GenUI-extend branded collapsible aria panels, no AI SDK | Complete 2026-10-09 |
| 19. Realtime Send | New email kinds via mailResource pattern; SMS consent store + STOP + quiet hours (copy sign-off pending) | Complete 2026-10-09 |
| 20. Post-call PDF Build Plan | @react-pdf/renderer + BANNED guard + draft-not-commitment line | Complete 2026-10-09 |
| 21. Whiteboard | Canvas-only decision recorded, BANNED covers canvas text | Complete 2026-10-09 |

## Milestone v2.1: Immersive Call Experience (approved 2026-10-11)

User request (2026-10-10/11): make the Ming intro call the best, most consistent 30-minute solutions-architect experience, with the interactive call visuals around Ming as the priority. Execution decision (2026-10-11): AgentSwarm is skipped (see STATE.md "Swarm Decision"); GSD planner/executor agents implement these phases. No Tavus conversation, preview, booking submission, provider write or deployment is authorised; the Tavus allocation stays reserved and every live check stays human-deferred. Real client case studies stay out until Ove supplies approved, consented stories; only the plumbing and honest empty state ship. Phase numbers 22-26 avoid the v2.0 table labels 16-21.

### Phase 22: Meeting Link Contract and Build Plan Scene Model

**Goal**: Every attendee link is `https://<site>/meeting/<cardToken>` (booking response, confirmation and invite emails, resource and card-link emails, SMS, ICS, PDF), the plural `/meetings/<token>` keeps working, and a single typed, BANNED-guarded Build Plan scene model plus discovery checklist exists for the room, the PDF and the recap to consume.
**Depends on**: Phase 15 (code); no live dependency
**Requirements**: URL-01, URL-02, MODEL-01, MODEL-02, MODEL-03
**Success Criteria** (what must be TRUE):
  1. `cardPath()` in convex/lib/draft.ts returns `/meeting/<token>`; the booking route, notify route, send-resource route, mailers, SMS texts and ICS all build links through it; `/meetings/<token>` still renders the same page; robots keeps both disallowed; every test that asserted `/meetings/` is updated.
  2. lib/ming-build-plan-scene.ts (name may follow repo convention) exports a typed model derived from BUILD_PLANS, PLAN_FLOWS and the draft card: architecture nodes and edges, design patterns, two alternatives with a chosen/confirmed marker, open questions, and visitor confirmations; every string passes BANNED; a pure builder is the only source the room and PDF read.
  3. lib/discovery-checklist.ts holds the eight-question product checklist and the 22/8 minute split from docs/ming/28, with a pure progress function over the draft card; DISCOVERY_PROMPTS stays consistent with it.
  4. Convex draft gains optional confirmation and checklist-progress fields (schema, PUBLIC_KEYS, publicCard, readbackSay) with cleanBeat on every write and tests; no price, date, effort or team size can be stored.
  5. npm test, lint and build pass for the changed surface.

**Plans**: 2/2 plans complete

Plans:
- [x] 22-01: singular /meeting card link across call sites, Convex confirmed and checklistProgress fields
- [x] 22-02: BANNED-guarded Build Plan scene model and eight-question discovery checklist

### Phase 23: Reactive GenUI Whiteboard and Branded Call Stage

**Goal**: The embedded room shows a branded stage and a floating deck that transforms with the call, an interactive architecture whiteboard built from the scene model, and Vercel AI SDK scene selection that reacts to the live transcript; it works on desktop and mobile without covering Ming or the call controls.
**Depends on**: Phase 22
**Requirements**: UI-01, UI-02, UI-03, UI-04, UI-05
**Success Criteria** (what must be TRUE):
  1. app/api/meetings/genui and lib/call-scene-ai.ts use the AI SDK structured output to choose among allowlisted scene elements (plan, pattern, alternative, diagram nodes, checklist focus, chapter) from recent transcript lines and the draft card; the model writes no free text that reaches the screen; any failure, timeout or banned line falls back to the deterministic catalogue scene; tests cover schema, fallback and banned-line rejection.
  2. The whiteboard renders the architecture diagram (nodes and edges as accessible SVG or HTML), lets the visitor tap a node for its role, pin an item, and ask Ming about it through the existing ask channel; there is no freehand drawing or free text entry stored on the card.
  3. The floating deck and BrandFrame use the email design tokens (logo, name, tagline) and transform as beats, plan and checklist progress change; the case-study slide appears only for a consented catalogue row and the empty catalogue renders nothing.
  4. At 390px and 1440px widths nothing overlaps the video, call bar or transcript; touch targets are at least 44px; focus order and aria labels are valid; component tests cover the narrow and wide paths.
  5. npm test, lint and build pass; no Tavus call is made.

**Plans**: 1/1 plans complete

Plans:
- [x] 23-01: enums-only AI scene focus, interactive whiteboard, branded transforming deck, room wiring (plus review fixes)

### Phase 24: Build Plan PDF Diagrams and Automatic Attendee Delivery

**Goal**: After a call the attendee automatically receives, once, a designed Build Plan PDF with architecture diagram, patterns, alternatives, confirmations and the checklist outcome, by email, plus an authorised link by text where consent exists; in-call requests keep working.
**Depends on**: Phase 22
**Requirements**: PDF-01, PDF-02, PDF-03, DLV-01, DLV-02
**Success Criteria** (what must be TRUE):
  1. lib/build-plan-pdf.tsx renders the scene model (diagram drawn with react-pdf primitives, patterns, alternatives with the confirmed one marked, open questions, visitor confirmations, checklist outcome) with brand tokens, and refuses to render when any line trips BANNED; the draft-not-commitment line stays on every page.
  2. The recap path sends the attendee one Build Plan email with the PDF attached when a transcript or draft exists, using the existing mailBuildPlanPdf idempotency pattern and a Convex sent marker so a retry or duplicate webhook never sends twice; the owner recap is unchanged and a failure never blocks it.
  3. A token-addressed PDF route serves the same document for the SMS link; a text carrying that link is sent only with a stored opt-in of a new `plan` kind, outside quiet hours, within the per-call budget and one segment; STOP is honoured.
  4. The send-resource tool's plan-pdf kind uses the same renderer; tests cover render, blocked content, once-only delivery, SMS gating and route auth.
  5. npm test, lint and build pass; no email, SMS or Tavus call is made live.

**Plans**: 2/2 plans complete

Plans:
- [x] 24-01: scene-driven PDF renderer, once-only attendee email, sweep retry
- [x] 24-02: token plan.pdf route, plan SMS consent kind, in-call and automatic link text (plus review fixes and PDF polish)

### Phase 25: Branded Invitation, SMS Join Flow and Mobile Polish

**Goal**: Booking produces a matching branded invitation email and a consented text with the `/meeting/<token>` link, and the join page works cleanly from a phone: clear join states, no dead ends, matching brand.
**Depends on**: Phase 24 (shares lib/mailers.tsx)
**Requirements**: INV-01, INV-02, INV-03
**Success Criteria** (what must be TRUE):
  1. emails/MeetingInvite.tsx and the confirmation variants share one branded header, a join button, a "join from your phone" line, the 30-minute agenda and the draft-not-quote line; rendered-email tests cover subject, link shape and plain text.
  2. The SMS invitation and card-link texts use the `/meeting/<token>` link in one GSM-7 segment with STOP wording, gated by the stored invite consent kind, quiet hours, budget and claim-then-confirm (asserted by tests). Scheduled reminder texts are deferred, not delivered: the user asked for an invitation and join flow by text, not reminders, and reminders need a new sent-marker and sweep hook; recorded 2026-10-11.
  3. The join page shows early, open, joining, over and unsupported-browser states with mobile-sized controls and readable copy; tests cover each state.
  4. npm test, lint and build pass; no live send.

**Plans**: 1/1 plans complete

Plans:
- [x] 25-01: shared agenda block in invitation emails, SMS gate tests, join-support module, over and unsupported join states

### Phase 26: Ming Documentation and Knowledge Base Upgrade

**Goal**: Operator and public documentation and Ming's knowledge documents describe exactly what shipped in phases 22-25, with stale Meet and delivery wording removed, ready for a later authorised publish and provider recrawl.
**Depends on**: Phase 25
**Requirements**: DOC-10, DOC-11, DOC-12
**Success Criteria** (what must be TRUE):
  1. docs/ming/09, 26, 27 and 28 and README (tool count) match the implemented tools, invitation templates, `/meeting/<token>` links, scene model, whiteboard and PDF delivery; a new docs/ming document describes the Build Plan and checklist; word and no-banned-content tests pass.
  2. docs/ming/presentations/video-intake.pdf and its source say embedded room, not Meet, and the preceding tests pass.
  3. MEETINGS-SETUP.md documents the link shape, the `plan` SMS consent kind, automatic Build Plan delivery, the empty case-study catalogue and how Ove adds a consented row, plus the explicit note that web publication and Tavus recrawl are separate, unrun steps.
  4. npm test, lint and build pass; no provider write.

**Plans**: 1/1 plans complete

Plans:
- [x] 26-01: docs 09, 26, 27, 28, new doc 31, README, video-intake.pdf, MEETINGS-SETUP.md

### Phase 27: Interactive Overlay Completion and Delivery Hardening

**Goal**: The overlay is live-ready and the call's structure is visible: a visitor's confirmation reaches the card and the Build Plan, AI scene selection runs in production but only for a real meeting, the attendee's Build Plan email copies Ove, the room shows the call agenda, and Ming's prompt knows the overlays and fits Tavus's token guidance.
**Depends on**: Phase 26
**Requirements**: OVL-01, OVL-02, OVL-03, OVL-04, OVL-05
**Success Criteria** (what must be TRUE):
  1. A `swc_confirm_draft` tool exists: route app/api/tavus/tools/confirm-draft/route.ts (x-site-key auth, readToolBody, BANNED-guarded through the existing `draft:confirmCard` mutation, a `say` line), registered in scripts/tavus-pal.mjs, covered by app/api/tavus/tools/auth.test.ts, a route test and the lib/tavus-drift.test.ts tool names. The live card shows a "You confirmed" row and the Build Plan PDF "What you confirmed" section fills from it. Today `draft:confirmCard` has no caller, so that section is always empty.
  2. `refineCallScene` runs when `AI_GATEWAY_API_KEY` is set or the runtime is Vercel. The project has OIDC enabled (checked 2026-10-11 through the Vercel API) and production has no gateway key, so the AI scene never runs live today. app/api/meetings/genui calls the model only when `draft:publicCard` returns a card (a real meeting) and at most once per token every few seconds; an unknown token or a throttled request returns the deterministic scene with no model call. Tests cover each path.
  3. The attendee Build Plan email (automatic post-call and the in-call plan-pdf kind) blind-copies Ove: `sendEmail` accepts `bcc`, once-only and failure-isolation semantics are unchanged, and tests assert bcc on those sends only. Decision recorded 2026-10-11: auto-send and copy Ove.
  4. The room shows a compact call agenda built from `checklistProgress` and `DISCOVERY_MINUTES`: N of 8 answered, the next question, and time left when the scheduled end is known; polite live-region semantics, readable at 390px and 1440px, hidden when there is no data.
  5. Ming's prompt gains a short overlays section and the new tool line, and `node scripts/tavus-pal.mjs --dry-run` reports at most 5,000 tokens (about 5,170 today) by trimming redundant prompt text, with the removed lines listed in the SUMMARY. Both dry runs (meet and `--outbound`) exit 0 and lib/tavus-drift.test.ts passes. No provisioning is run.
  6. npm test, lint and build pass; any convex/ change also passes the esbuild bundle check from the local-build lesson (a local build never bundles Convex functions).

**Plans**: 4/4 plans complete

Plans:
- [x] 27-01: swc_confirm_draft tool and route, Overlays prompt section, prompt trimmed to 4,992 (meet) and 4,982 (outbound) tokens
- [x] 27-02: AI scene runs on a key or the Vercel runtime, genui route gates the model to real meetings with a throttle and bounded replay cache
- [x] 27-03: Build Plan PDF email blind-copies Ove
- [x] 27-04: call agenda strip in the room and the "You confirmed" card row (plus review fixes)

### Phase 28: Visual QA, Documentation and Knowledge Base Upgrade

**Goal**: The embedded room and the Build Plan PDF are proven in a real browser on phone, tablet and desktop, defects found are fixed, and the docs and knowledge documents describe exactly what shipped in phases 22-27.
**Depends on**: Phase 27
**Requirements**: QA-01, QA-02, DOC-13, DOC-14
**Success Criteria** (what must be TRUE):
  1. A throwaway harness outside the repo (headless Chrome, esbuild, stubs for `convex/react` and `@daily-co/daily-js`) renders the real MingRoom and LiveCompanionDraft in the states early, joining, live with no plan, live with a plan and AI focus, chapter open, screen sharing, over and unsupported browser, at 390x844, 768x1024 and 1440x900. Screenshots are inspected; every overlap, clipped text, horizontal scroll, touch target under 44px and low-contrast text found is fixed, with a regression test where one is practical. 28-VERIFICATION.md records a state-by-viewport pass/fail table.
  2. The Build Plan PDF for each of the five plan ids renders at most two pages with no clipped text and is inspected visually.
  3. docs/ming 09 (tool count and the confirm tool), 27 (AI scene on Vercel through OIDC or a key, the agenda), 28 and 31 (confirmation capture, the copy to Ove), README and MEETINGS-SETUP.md (env names `AI_GATEWAY_API_KEY` optional on Vercel and `GENUI_MODEL`, the blind copy, the unrun publication, recrawl and PAL provisioning steps, and a human QA script for what automation cannot check) match the merged code. BANNED clean; existing doc tests pass.
  4. npm test, lint and build pass; no provider write, Tavus call, live email or SMS.

**Plans**: 3/3 plans complete

Plans:
- [x] 28-01: room visual QA harness on a production-faithful page shell, three rounds of defect fixes (touch targets, face-safe floating deck from the measured stage width, wide breakout, fold-fit stage, header and HUD clearance, pinned phone stage with compact agenda, deck controls, review fixes)
- [x] 28-02: seven Build Plan PDFs rendered and read page by page, visitor-neutral checklist copy, automated two-page guard
- [x] 28-03: docs 09, 27, 28, 31, README and MEETINGS-SETUP aligned to the shipped code, environment names, harness section, unrun steps and a nine-step human QA script

### Phase 29: Milestone Audit Gap Closure

**Goal**: The two milestone audits (2026-10-12) found real defects that unit tests and per-phase verification missed; they are fixed in code, content and docs so both milestones can close with only live, human-only checks open.
**Depends on**: Phase 28
**Requirements**: GAP-01, GAP-02, GAP-03, GAP-04, GAP-05, GAP-06, GAP-07
**Success Criteria** (what must be TRUE):
  1. Consent texts never promise an opt-out they cannot keep: the invite, the post-call plan text and the in-call plan text end with the provider's `{optout}` token, which the platform expands to the right opt-out instruction for the sender type (a reply line for a dedicated number, the account opt-out link for an alphanumeric sender); length, GSM-7 and one-segment checks run on the expanded text; nothing hard-codes "Reply STOP"; sign-in code texts are unchanged. Tests cover each text.
  2. `POST /api/sms/inbound` verifies the provider's `X-MM-Timestamp` and `X-MM-Signature` (HMAC-SHA256 over the timestamp, a full stop and the raw body, keyed with `MOBILE_MESSAGE_WEBHOOK_SECRET`, five-minute freshness, timing-safe, fail closed when the secret is unset), records STOP through `sms:recordStop` for the provider's `unsubscribe` events and for inbound STOP words from `sender` only, ignores every other event, answers 200 fast, 401 on a bad signature, and never echoes or logs the number. Tests cover each path.
  3. The plan text, its sweep retry and the in-call plan text require this booking's opt-in, stored with the booking (the checkbox is not stored today); the invite says the meeting is booked (not ready) and the booking hint states the sending hours; the unreachable `sms-card` and `sms-deck` kinds are removed from the tool enum, the prompt, the route and the docs, and the prompt budget stays at or under 5,000 tokens on both dry runs.
  4. No document under docs/ming describes Google Meet or Google Calendar as the intro-call venue (a customer's own calendar as an integration of their product, and a negated mention, are allowed); every plan deck's first slice equals the build-plan catalogue's and names no technology its plan does not; vitest guards both; the public blog FAQ says the embedded video room.
  5. A plan switch clears the plan-bound draft fields (the chosen shape and the confirmation) so no PDF, card or scene ever shows another plan's marker or confirmation; a Build Plan email that landed but could not be marked is never claimed again by a retry.
  6. The owner recap shows what the visitor confirmed and the chosen shape; `plan.pdf` renders the same document as the emailed PDF (card link included); the chosen-shape marker reads "Your pick"; the room's fallback scene uses the stored beats; the deck's live question and the agenda's next question agree; checklist wording says topics noted, not questions asked.
  7. `.env.example` lists every environment name the code reads; MEETINGS-SETUP.md documents the SMS provider setup (dedicated number or opt-out link, inbound webhook URL, secret), the corrected web-publication note and the unrun steps; retired-PAL rollback instructions and stale runbook counts are marked superseded; docs 09, 26, 27, 28, 31 and README match the phase 29 code.
  8. npm test, lint and build pass; any convex/ change passes the esbuild bundle check; no provider write, Tavus call, live email or text.

**Plans**: 8/8 plans executed

Plans:
**Wave 1**
- [x] 29-01: invite, post-call plan text and in-call plan text gated on a configured opt-out line, truthful invite and booking-hint copy, sms-card and sms-deck out of the PAL enum and prompt (the configured-line design is replaced by 29-08)
- [x] 29-02: POST /api/sms/inbound that records STOP through sms:recordStop with a URL secret (the URL-secret auth is replaced by 29-08)
- [x] 29-04: venue claims out of the knowledge base and the blog, plan decks match the catalogue, venue and deck guards, route hardening and key parity
- [x] 29-05: plan switch clears plan-bound fields, owner recap shows the confirmation and chosen shape, plan.pdf equals the emailed PDF, "Your pick" marker and topics-noted checklist sentences

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 29-06: agenda says topics noted, fallback scene uses stored beats, one next question for the deck and the agenda
- [x] 29-08: SMS provider alignment: consent texts end with the platform's {optout} token and the inbound webhook verifies the provider's HMAC signature, replacing the configured opt-out line and the URL secret

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 29-03: this booking's opt-in stored and required by every plan-text gate, sms-card and sms-deck deleted from the route and lib/sms.ts, a landed Build Plan email never claimed again

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 29-07: environment names and SMS provider setup documented, superseded runbooks, docs matching the code, env-example guard

### Milestone v2.1 progress (2026-10-11)

| Phase | Plans | Status |
|-------|-------|--------|
| 22. Meeting Link Contract and Build Plan Scene Model | 2/2 | Complete, verified passed (22-VERIFICATION.md) |
| 23. Reactive GenUI, Whiteboard and Branded Call Stage | 1/1 | Code complete, human_needed: 390px/1440px visual check and live-room behaviour (23-VERIFICATION.md) |
| 24. Build Plan PDF Diagrams and Automatic Attendee Delivery | 2/2 | Code complete, human_needed: real email/SMS delivery and browser PDF check (24-VERIFICATION.md) |
| 25. Branded Invitation, SMS Join Flow and Mobile Polish | 1/1 | Complete, verified passed; scheduled reminder texts deferred (25-VERIFICATION.md) |
| 26. Documentation and Knowledge Base Upgrade | 1/1 | Complete, verified passed; web publication and Tavus recrawl not run (26-VERIFICATION.md) |
| 27. Interactive Overlay Completion and Delivery Hardening | 4/4 | Code complete, human_needed: provisioned PAL calls the confirm tool, live AI scene on Vercel OIDC, real Build Plan email with the blind copy, agenda on a real call (27-VERIFICATION.md) |
| 28. Visual QA, Documentation and Knowledge Base Upgrade | 3/3 | Code complete, human_needed: real Tavus video and audio, iOS Safari and Android Chrome engines, live email and SMS, PAL provisioning, publication and recrawl (28-VERIFICATION.md) |
| 29. Milestone Audit Gap Closure | 8/8 | Complete, verified passed (29-VERIFICATION.md): STOP now recorded through a signed provider webhook, consent texts carry the provider opt-out token, per-booking opt-in stored, plan-switch and recap defects fixed, knowledge base and env docs corrected. Code review and security audit closed (29-REVIEW.md, 29-SECURITY.md) |

Stale verification refreshed 2026-10-11 and 2026-10-12: phases 1, 2, 7, 14, 22, 25, 26 and 29 are passed. Phases 3, 4, 5, 6, 8, 9, 10, 15, 23, 24, 27 and 28 stay human-deferred (see STATE.md Deferred Verification). Real client case studies remain unshipped: CASE_STUDIES is empty until Ove supplies approved, consented stories.
