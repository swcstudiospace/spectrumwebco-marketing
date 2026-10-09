# Requirements: Aimee Kim Solutions-Architect PAL

**Defined:** 2026-10-08
**Core Value:** Aimee runs a realistic, well-guarded intro call that leaves Ove with a qualified lead and a draft architecture, without ever quoting prices, dates or binding scope.

## v1 Requirements

### Knowledge base

- [x] **KB-01**: docs/aimee/ contains 00-aimee-brief, 01-what-we-build, 02-solution-architecture-playbook, 03-reference-architectures, 04-discovery-questions, 05-engagement-model-and-boundaries, 06-faq-and-objections and README, each under ~1,500 words, H2 per topic, plain Australian English, sourced from lib/content.ts, MEETINGS-SETUP.md and Greptile knowledge bases
- [x] **KB-02**: Documents never state prices, effort, dates, invented clients or case studies

### Public route

- [x] **ROUTE-01**: GET /aimee/kb/<slug>.md returns the markdown with text/markdown, Cache-Control public max-age=300 and X-Robots-Tag noindex; unknown or traversal slugs return 404
- [x] **ROUTE-02**: GET /aimee/kb returns a JSON manifest { documents: [{ slug, title, url }] } listing every file in docs/aimee
- [x] **ROUTE-03**: /aimee/ is excluded from the sitemap and disallowed in robots
- [x] **ROUTE-04**: Vitest covers the loader allowlist, traversal rejection and manifest completeness

### PAL provisioning

- [x] **PAL-01**: System prompt identifies Aimee as Solutions Architect and adds a "Candidate architecture" call-flow step between qualification and summary, framed as a draft Ove confirms in writing
- [x] **PAL-02**: Objective propose_architecture (candidate_stack, first_slice, architecture_open_questions) sits between qualify_constraints and budget_check
- [ ] **PAL-03**: Guardrail architecture_is_draft is added; the six existing guardrails remain; all tagged swc-aimee
- [ ] **PAL-04**: Script upserts Tavus Knowledge documents from the /aimee/kb manifest (create or recrawl, tag swc-aimee) and sets document_tags plus layers.knowledge_base RAG settings on the PAL
- [x] **PAL-05**: Script detaches memory, internet_search and magic_canvas skills
- [ ] **PAL-06**: pal_name becomes "Aimee Kim - Spectrum Web Co Solutions Architect"; hotwords include Supabase, Convex, Vercel, RAG, Solutions Architect
- [x] **PAL-07**: --dry-run prints prompt, objectives, guardrails and documents with a token estimate under ~5,000
- [ ] **PAL-08**: Script run against TAVUS_PAL_ID=pf4fee2148aa with TAVUS_FACE_ID=r2821874203e succeeds; tavus_pal_get shows prompt, objectives_id, 7 guardrails, document_tags swc-aimee, face r2821874203e, no detached skills

### App wiring

- [x] **APP-01**: Recap gains candidateArchitecture and firstSlice in scripts/tavus-pal.mjs, convex/lib/recap.ts, lib/recap.ts, emails/MeetingRecap.tsx and tests
- [x] **APP-02**: convex/lib/tavus.ts callContext briefs Aimee as the Solutions Architect for the call and asks for a draft architecture after qualification
- [ ] **APP-03**: Convex production env has TAVUS_PAL_ID=pf4fee2148aa and TAVUS_FACE_ID=r2821874203e
- [x] **APP-04**: lib/content.ts FAQ and booking host copy describe Aimee as an AI Solutions Architect host, keeping the no-quote sentence verbatim
- [x] **APP-05**: MEETINGS-SETUP.md documents the KB route, swc-aimee tag, skills policy and run instructions

### Verification

- [x] **VER-01**: npm test, npm run lint and npm run build pass
- [x] **VER-02**: Tavus text-mode probes pass: architecture proposal with "Ove confirms in writing", price refusal, AI disclosure, prompt-integrity refusal, sensitive-data stop
- [ ] **VER-03**: Vercel preview serves /aimee/kb and one .md; documents recrawled after production deploy
- [ ] **VER-04**: Human sign-off: a live "Start now" call where Aimee joins the Meet and the recap email shows the two new fields

### Mid-call tools and draft card

- [x] **TOOL-01**: POST /api/tavus/tools/build-plan (app/api/tavus/tools/build-plan/route.ts) requires the Tavus query key and returns the allowlisted plan JSON or 404 unknown_plan
- [x] **TOOL-02**: POST /api/tavus/tools/compare-shapes returns a spoken `say` line comparing the two shapes of a plan via lib/aimee-plans.ts compareShapes
- [x] **TOOL-03**: POST /api/tavus/tools/capture-beat stores a cleaned beat on the meeting through convex/draft.ts and answers with a `say` line
- [x] **TOOL-04**: POST /api/tavus/tools/readback reads the stored beats back as a `say` line
- [x] **TOOL-05**: POST /api/tavus/tools/pace returns a `say` holding line for the current call stage
- [x] **TOOL-06**: POST /api/tavus/tools/note-split records the chosen split position on the meeting and answers with a `say` line
- [x] **TOOL-07**: POST /api/tavus/tools/voice-followup resolves the meeting by conversation id and starts the consented voice room without echoing the room URL
- [x] **CARD-01**: Every booking creates a cardToken (convex/meetings.ts, returned by meetings:book) and /meetings/[token] (app/meetings/[token]/page.tsx) renders only stored beats, labelled a draft, not a quote
- [x] **CARD-02**: convex/lib/draft.ts cleanBeat rejects price, rate, cost, week, date and team-size text and publicCard exposes only PUBLIC_KEYS plus voiceUrl

### Build plans, decks and transcripts

- [x] **PLAN-01**: lib/aimee-plans.ts BUILD_PLANS holds exactly video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard, each with two shapes, with lookupPlan, compareShapes and shapeSpoken helpers and tests that reject $, price, week, date and team-size text
- [x] **PLAN-02**: Plan ids are single-sourced: convex/lib/draft.ts PLAN_IDS and the tool enums, CHAPTERS and presentation-skill prompt in scripts/tavus-pal.mjs derive from BUILD_PLANS
- [x] **DECK-01**: GET /aimee/presentations/how-we-build.pdf and /aimee/presentations/<plan id>.pdf (app/aimee/presentations/[slug]/route.ts) serve docs/aimee/presentations/*.pdf as application/pdf with the KB cache and noindex headers; unknown or traversal slugs return 404
- [x] **TRANS-01**: docs/aimee/07-sample-build-plans.md documents the drafting method and all five ids; docs/aimee/10-sample-meeting-transcripts.md holds five practice flows labelled practice, with tool calls in square brackets

### Consented voice follow-up

- [x] **VOICE-01**: convex/voice.ts startVoice creates an audio-only Tavus conversation for an existing meeting via startConsentedVoice in convex/lib/tavus.ts, stores voiceUrl and voiceConversationId, and returns the existing url with duplicate: true on repeat
- [x] **VOICE-02**: app/api/tavus/tools/voice-followup/route.ts calls voice:startVoice and never includes the room URL in the tool response; Vitest covers missing meeting, duplicate and ready
- [x] **VOICE-03**: scripts/tavus-pal.mjs --outbound builds the "Voice Architect" profile from TAVUS_OUTBOUND_PAL_ID with the voice preface, the same tools and the no_unsolicited_calls guardrail; MEETINGS-SETUP.md and docs/aimee/09-tools-slides-and-voice.md state audio_only, no phone network, no cold calls

### New PAL hardening

- [ ] **HARD-01**: convex/schema.ts indexes voiceConversationId; a shared lookup resolves a conversation id through tavusConversationId then voiceConversationId, used by convex/draft.ts and meetings:tavusEvent, so mid-call tools work inside the audio-only room
- [ ] **HARD-02**: Voice-conversation events are stored as voiceTranscript, voiceRecap and voiceRecapError without touching the Meet transcript or recap; the first voice transcript sends one "Voice follow-up recap" email and voiceRecapSentAt stops repeats
- [ ] **HARD-03**: node scripts/tavus-pal.mjs --check (meet or --outbound) reports live-PAL drift against the script field by field, never writes, exits 1 on drift; comparison in lib/tavus-drift.ts with tests
- [ ] **HARD-04**: Creating a PAL whose conferencing username is taken fails with a message naming the holder and suggesting TAVUS_CONFERENCING_USERNAME with a suffix; a create prints the Convex env line for the new id
- [ ] **HARD-05**: One vitest file proves all seven tool routes reject a missing or wrong key with an empty 401 and accept siteKey("tavus") and legacyTavusKey()
- [ ] **HARD-06**: cleanBeat's BANNED regex also rejects currency words, 50k-style amounts, per-hour/day/week/month rates, number-prefixed months/hours/sprints/fortnights and "ballpark"; the plans catalogue still passes and lib/aimee-plans.test.ts uses the shared regex
- [ ] **HARD-07**: meetings:status and bookingStatus report voice readiness; MEETINGS-SETUP.md and 05-USER-SETUP.md describe creating the new PAL with a fresh username, --check, the Convex cutover and retiring pf4fee2148aa

### Ming Chen persona, deployment knowledge and guardrails

- [ ] **PAL2-01**: The host persona is Ming Chen (she/her): AGENT "Ming" and AGENT_SURNAME "Chen" in convex/lib/site.ts drive the PAL name, prompt, emails, site copy and draft card; docs/aimee, MEETINGS-SETUP.md and the intro-call guide are rewritten; internal slugs (/aimee, docs/aimee, swc-aimee, spectrumweb-aimee) and the historical blog post stay
- [ ] **DOC-01**: docs/aimee/11-vendor-landscape-cloud-and-ai.md describes AWS, Azure, Google Cloud and the OpenAI, Anthropic, Google Gemini/Vertex AI, Azure OpenAI and Amazon Bedrock offerings with coexistence notes and official sources; no prices or comparisons
- [ ] **DOC-02**: docs/aimee/12-vendor-landscape-business-saas.md describes Stripe, Shopify, Salesforce, HubSpot, Atlassian, Xero, Auth0/Okta and Twilio the same way
- [ ] **DOC-03**: Five mock meetings (docs/aimee/13- to 17-) pair a practice transcript with its build plan; lib/aimee-mock-meetings.test.ts proves the association against BUILD_PLANS, BANNED, hostSummary and keyExcerpts
- [ ] **DOC-04**: docs/aimee/18- and 19-how-to-probe-by-customer-type cover ten customer types with probes, signals, traps, the plan id or track and when to stop
- [ ] **GUARD-01**: Five new guardrails in scripts/tavus-pal.mjs and nine new edge cases in docs/aimee/08 with matching may-nots in docs/aimee/00; dry runs exit 0 under ~5,000 tokens
- [ ] **SYNC-01**: README, prompt knowledge sentence, MEETINGS-SETUP.md and 05-USER-SETUP.md reflect the new documents, count, name and face placeholder; gates pass

## v2 Requirements

### Later

- **LATER-01**: Dynamic greeting using memory for returning visitors (privacy review first)
- **LATER-02**: Magic Canvas architecture diagram when a web surface exists beyond Google Meet

## Out of Scope

| Feature | Reason |
|---------|--------|
| Prices, effort bands or dates on the call | Ove only, in writing |
| In-app chat agent | Tavus PAL is the agent |
| Stale local Supabase artefacts | Superseded; user decides |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| KB-01 | Phase 1 | Complete |
| KB-02 | Phase 1 | Complete |
| ROUTE-01 | Phase 2 | Complete (preview + tests) |
| ROUTE-02 | Phase 2 | Complete (preview) |
| ROUTE-03 | Phase 2 | Complete |
| ROUTE-04 | Phase 2 | Complete |
| PAL-01 | Phase 3 | Complete (MCP confirmed) |
| PAL-02 | Phase 3 | Complete (oc0275127289a) |
| PAL-03 | Phase 3 | Partial: 7 guardrails created, attach via script |
| PAL-04 | Phase 3 | Script verified; live documents pending prod deploy |
| PAL-05 | Phase 3 | Complete (MCP confirmed) |
| PAL-06 | Phase 3 | Partial: script OK; live name/hotwords reverted by PAL Maker |
| PAL-07 | Phase 3 | Complete |
| PAL-08 | Phase 3 | Partial: prompt, objectives, face, skills confirmed; guardrails, document_tags pending script run |
| APP-01 | Phase 4 | Complete |
| APP-02 | Phase 4 | Complete |
| APP-03 | Phase 4 | Pending (Convex env) |
| APP-04 | Phase 4 | Complete |
| APP-05 | Phase 4 | Complete |
| VER-01 | Phase 5 | Complete |
| VER-02 | Phase 5 | Complete (5/5 probes) |
| VER-03 | Phase 5 | Partial: preview verified; recrawl after prod deploy |
| VER-04 | Phase 5 | Pending (human gate) |
| TOOL-01 | Phase 6 | Complete |
| TOOL-02 | Phase 6 | Complete |
| TOOL-03 | Phase 6 | Complete |
| TOOL-04 | Phase 6 | Complete |
| TOOL-05 | Phase 6 | Complete |
| TOOL-06 | Phase 6 | Complete |
| TOOL-07 | Phase 6 | Complete |
| CARD-01 | Phase 6 | Complete |
| CARD-02 | Phase 6 | Complete |
| PLAN-01 | Phase 7 | Complete |
| PLAN-02 | Phase 7 | Complete |
| DECK-01 | Phase 7 | Complete |
| TRANS-01 | Phase 7 | Complete |
| VOICE-01 | Phase 8 | Complete |
| VOICE-02 | Phase 8 | Complete |
| VOICE-03 | Phase 8 | Complete |
| HARD-01 | Phase 9 | Pending |
| HARD-02 | Phase 9 | Pending |
| HARD-03 | Phase 9 | Pending |
| HARD-04 | Phase 9 | Pending |
| HARD-05 | Phase 9 | Pending |
| HARD-06 | Phase 9 | Pending |
| HARD-07 | Phase 9 | Pending |
| PAL2-01 | Phase 10 | Pending |
| DOC-01 | Phase 10 | Pending |
| DOC-02 | Phase 10 | Pending |
| DOC-03 | Phase 10 | Pending |
| DOC-04 | Phase 10 | Pending |
| GUARD-01 | Phase 10 | Pending |
| SYNC-01 | Phase 10 | Pending |

**Coverage:**
- v1 requirements: 53 total
- Mapped to phases: 53
- Unmapped: 0 ✓

---
*Requirements defined: 2026-10-08*
*Last updated: 2026-10-08 after reconciling phases 6-8*
