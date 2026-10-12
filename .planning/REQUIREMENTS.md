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

### Rename aimee to ming

- [x] **REN-01**: docs/aimee, app/aimee, lib/aimee-kb.ts, lib/aimee-plans.ts and their tests move to ming (docs/ming with 00-ming-brief.md, app/ming serving /ming/kb, /ming/kb/<slug>.md and /ming/presentations/<slug>.pdf, lib/ming-kb.ts, lib/ming-plans.ts); every importer uses the new specifiers; robots and sitemap protect /ming/
- [x] **REN-02**: scripts/tavus-pal.mjs uses the tag swc-ming, default usernames spectrumweb-ming and spectrumweb-ming-voice, and the /ming/kb manifest and /ming/presentations decks; lib/tavus-drift.test.ts fixtures follow; both dry runs exit 0 and print the new values
- [x] **REN-03**: MEETINGS-SETUP.md, 05-USER-SETUP.md, .planning/tavus/mutation-plan.md, docs/ming/README.md, content/guides/ai-hosted-intro-call.md and content/blog/introducing-spectrum-web-co.md use the ming paths, tag and usernames and call the host Ming; one retirement note keeps the old pf4fee2148aa identity (spectrumweb-aimee, swc-aimee)
- [x] **REN-04**: git grep -i aimee outside .planning matches only aimeecodes and the retirement note; lint, tests and build pass

### Enterprise PAL configuration

- [x] **CFG-01**: layers.llm.model defaults to tavus-gpt-5.6-terra (TAVUS_LLM_MODEL overrides)
- [x] **CFG-02**: layers.perception keeps raven-1 and limited emotion recognition and adds visual_awareness_queries, audio_awareness_queries, perception_analysis_queries and a visual_tool_prompt; a vision-origin tool swc_screen_observed delivers to /api/tavus/tools/screen-observed
- [x] **CFG-03**: A pronunciation dictionary "Spectrum Web Co terms" is upserted by name with alias rules and set as layers.tts.pronunciation_dictionary_id
- [x] **CFG-04**: presentation (TAVUS_SLIDES_TRIGGER), magic_canvas (usage_guidance), internet_search and memory are attached unless listed in TAVUS_SKILLS_OFF; the voice profile skips presentation and magic_canvas; DETACHED_SKILLS is removed; --check reports skills.attached
- [x] **CFG-05**: TAVUS_CONNECTORS JSON becomes layers.mcp (connectors, connector_tools, spoken_updates outcome, visual_updates none); --connector-add creates a connector and prints its id and authorize_url; --check compares connectors
- [x] **CFG-06**: Eight new guardrails: web_search_scope, memory_transparency, screen_share_consent, multi_participant_etiquette, meeting_control, data_minimisation, connector_actions_confirmed, tool_failure_honesty
- [x] **CFG-07**: All tools authenticate with the x-site-key header (api_key, location header); new tools swc_send_resource, swc_followup_preference and swc_screen_observed exist; the dry run prints eleven tools
- [x] **CFG-08**: propose_architecture and agree_next_steps reference the new tools; agree_next_steps outputs preferred_contact and preferred_times
- [x] **CFG-09**: The prompt has short sections on perception with consent, memory, web search scope, connectors and the new tools; both profiles stay under 5,000 tokens
- [x] **CFG-10**: --dry-run prints capabilities, connectors and the dictionary; --check adds rows for tools, skills.attached, the dictionary, documents and connectors with lib/tavus-drift.ts tests

### Meeting pipeline wiring

- [x] **PIPE-01**: joinMeeting and startConsentedVoice send participant_tags ["swc-" + sha256(email)[0:24]] unless TAVUS_MEMORY is off
- [x] **PIPE-02**: Draft fields observedOnScreen, preferredContact, preferredTimes; meeting fields resourcesSent and perceptionAnalysis; card and readback show them
- [x] **PIPE-03**: Routes send-resource, followup-preference and screen-observed with tests; header auth accepted by every tool route, the build-plan route and the webhook; the auth matrix covers ten routes and the header
- [x] **PIPE-04**: application.perception_analysis is parsed, stored as perceptionAnalysis and rendered in the recap email as "What Ming noticed"
- [x] **PIPE-05**: mailResource emails the chapter deck and card link once per plan; the tool never returns the address
- [x] **PIPE-06**: lint, tests and build pass

### Documentation and privacy copy

- [x] **DOC-05**: docs/ming/09 documents the eleven tools, capabilities, perception and connectors
- [x] **DOC-06**: docs/ming/08 adds the five new edge cases; docs/ming/00 lists the may-nots; README lists every document
- [x] **DOC-07**: MEETINGS-SETUP.md explains layers, capabilities, env switches, connectors with a Linear example, the dictionary, header auth and Meet versus Tavus-room limits
- [x] **DOC-08**: 05-USER-SETUP.md and mutation-plan.md carry the new create sequence and live tests
- [x] **DOC-09**: MeetingConfirmed.tsx, the intro-call guide and booking copy tell visitors what Ming sees, remembers and sends; no transcript-only promise remains

### Live provisioning and cutover

- [ ] **LIVE-01**: Workspace-scoped credentials; both PALs created; --check exits 0 for both
- [ ] **LIVE-02**: Connectors linked and scoped
- [ ] **LIVE-03**: Convex env cut over; live Meet tests passed; presentation attempt recorded
- [ ] **LIVE-04**: pf4fee2148aa and swc-aimee documents retired; retirement note removed

## Milestone v2.1 Requirements: Immersive Call Experience

Added 2026-10-12 so milestone v2.1 (phases 22-28) is traceable in the same file as v2.0. Boxes stay unchecked until each phase's verification passes; a phase that is `human_needed` keeps its requirements pending.

### Meeting link contract and Build Plan scene model

- [x] **URL-01**: Every attendee link is `https://<site>/meeting/<cardToken>`, built through `cardPath()` (booking response, confirmation and invitation emails, resource and card-link emails, texts, ICS, PDF)
- [x] **URL-02**: The plural `/meetings/<token>` page keeps rendering the same notes page, and robots keeps both paths disallowed
- [x] **MODEL-01**: A typed, BANNED-guarded Build Plan scene model (`buildPlanScene`) is the single source the room, PDF and recap read
- [x] **MODEL-02**: The eight-question discovery checklist and its 22/8 minute split exist as data with a pure progress function, consistent with the discovery prompts
- [x] **MODEL-03**: The Convex draft card stores an optional confirmation and checklist progress, cleaned on every write; no price, date, effort or team size can be stored

### Reactive GenUI, whiteboard and branded call stage

- [ ] **UI-01**: Vercel AI SDK structured output chooses only among allowlisted scene elements; no model text reaches the screen and any failure falls back to the catalogue scene
- [ ] **UI-02**: An interactive architecture whiteboard lets the visitor tap a node for its role, pin it and ask Ming about it, with no freehand drawing or stored visitor text
- [ ] **UI-03**: A token-branded frame and floating deck transform as the call and plan progress; the case-study slide appears only for a consented catalogue row
- [ ] **UI-04**: At 390px and 1440px nothing overlaps the video, call bar or transcript; touch targets are at least 44px; focus order and labels are valid
- [ ] **UI-05**: Tests, lint and build pass and no Tavus call is made

### Build Plan PDF and automatic attendee delivery

- [ ] **PDF-01**: A scene-driven Build Plan PDF carries the diagram, patterns, alternatives with the confirmed one marked, confirmations and checklist outcome, and refuses to render any banned line
- [ ] **PDF-02**: After the call the attendee receives the PDF once by email, claimed then confirmed, and the owner recap stays isolated from attendee failures
- [ ] **PDF-03**: A token-addressed PDF route serves the same document for the plan text link
- [ ] **DLV-01**: The in-call `plan-pdf` kind uses the same renderer as the automatic send
- [ ] **DLV-02**: A plan text with the PDF link goes only to a stored `plan` consent, outside quiet hours, within the per-call budget, in one GSM-7 segment, and STOP is honoured

### Branded invitation, SMS join flow and mobile polish

- [x] **INV-01**: A matching branded invitation email carries the shared agenda, a join button, a join-from-phone line and the draft-not-quote line
- [x] **INV-02**: A consented invitation text carries the `/meeting/<token>` link in one GSM-7 segment with STOP wording (scheduled reminder texts are deferred)
- [x] **INV-03**: The join page shows early, open, joining, over and unsupported-browser states with mobile-sized controls

### Documentation and knowledge base

- [x] **DOC-10**: docs/ming and the knowledge documents match the merged implementation
- [x] **DOC-11**: Stale Meet and delivery wording is gone and the chapter PDF says embedded room
- [x] **DOC-12**: MEETINGS-SETUP.md documents the link shape, plan text kind, automatic delivery, the empty case-study catalogue recipe and the unrun publication and recrawl steps

### Interactive overlay completion and delivery hardening

- [ ] **OVL-01**: A `swc_confirm_draft` tool stores the visitor's confirmation on the card; it shows as "You confirmed" and fills the PDF
- [ ] **OVL-02**: AI scene selection runs on a key or the Vercel runtime, only for a real meeting and at most once per token every few seconds
- [ ] **OVL-03**: The attendee Build Plan email blind-copies Ove
- [ ] **OVL-04**: The room shows a compact call agenda: questions covered, phase and time left
- [ ] **OVL-05**: Ming's prompt knows the overlays and fits the 5,000-token guidance

### Visual QA, documentation and knowledge base upgrade

- [ ] **QA-01**: The room is proven in a real browser harness on a production-faithful page across phone, tablet and desktop, with defects fixed
- [ ] **QA-02**: The Build Plan PDFs for every plan render in at most two pages with no clipped text and are inspected
- [ ] **DOC-13**: docs/ming and MEETINGS-SETUP.md match the merged code (tool count, AI gating, blind copy, pinned stage, breakout, deck, HUD, harness)
- [ ] **DOC-14**: Environment names and the human QA script for what automation cannot check are documented

### Milestone audit gap closure

- [x] **GAP-01**: Consent texts carry the SMS provider's own opt-out token, so the platform adds the correct opt-out instruction for the sender type and no text hard-codes a "Reply STOP" promise it cannot keep; sign-in code texts are unchanged
- [x] **GAP-02**: `POST /api/sms/inbound` verifies the provider's webhook signature, records STOP for the provider's unsubscribe events and inbound STOP words through `sms:recordStop`, and ignores everything else
- [x] **GAP-03**: The plan text, its retry and the in-call plan text require this booking's opt-in; invite and hint copy are truthful about timing; the unreachable `sms-card` and `sms-deck` kinds are removed
- [x] **GAP-04**: No knowledge document describes Google Meet or Calendar as the intro-call venue; every chapter deck matches the build-plan catalogue; tests guard both
- [x] **GAP-05**: A plan switch clears the plan-bound draft fields (chosen shape and confirmation); a sent-but-unconfirmed Build Plan email is never claimed again
- [x] **GAP-06**: The owner recap shows the confirmation and chosen shape; `plan.pdf` equals the emailed PDF; the marker reads "Your pick"; the fallback room scene uses stored beats; the deck and the agenda agree on the next question; checklist wording says topics noted
- [x] **GAP-07**: Environment names, the SMS provider setup, the publication note and stale runbook counts are corrected in `.env.example`, MEETINGS-SETUP.md and the runbooks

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
| REN-01 | Phase 11 | Complete |
| REN-02 | Phase 11 | Complete |
| REN-03 | Phase 11 | Complete |
| REN-04 | Phase 11 | Complete |
| CFG-01 | Phase 12 | Complete |
| CFG-02 | Phase 12 | Complete |
| CFG-03 | Phase 12 | Complete |
| CFG-04 | Phase 12 | Complete |
| CFG-05 | Phase 12 | Complete |
| CFG-06 | Phase 12 | Complete |
| CFG-07 | Phase 12 | Complete |
| CFG-08 | Phase 12 | Complete |
| CFG-09 | Phase 12 | Complete |
| CFG-10 | Phase 12 | Complete |
| PIPE-01 | Phase 13 | Complete |
| PIPE-02 | Phase 13 | Complete |
| PIPE-03 | Phase 13 | Complete |
| PIPE-04 | Phase 13 | Complete |
| PIPE-05 | Phase 13 | Complete |
| PIPE-06 | Phase 13 | Complete |
| DOC-05 | Phase 14 | Complete |
| DOC-06 | Phase 14 | Complete |
| DOC-07 | Phase 14 | Complete |
| DOC-08 | Phase 14 | Complete |
| DOC-09 | Phase 14 | Complete |
| LIVE-01 | Phase 15 | Pending |
| LIVE-02 | Phase 15 | Pending |
| LIVE-03 | Phase 15 | Pending |
| LIVE-04 | Phase 15 | Pending |
| URL-01 | Phase 22 | Complete |
| URL-02 | Phase 22 | Complete |
| MODEL-01 | Phase 22 | Complete |
| MODEL-02 | Phase 22 | Complete |
| MODEL-03 | Phase 22 | Complete |
| UI-01 | Phase 23 | Pending (human gate: verified in code; live room check) |
| UI-02 | Phase 23 | Pending (human gate: verified in code; live room check) |
| UI-03 | Phase 23 | Pending (human gate: verified in code; live room check) |
| UI-04 | Phase 23 | Pending (human gate: browser harness passed; real phone and desktop check) |
| UI-05 | Phase 23 | Pending (human gate: tests, lint and build passed; phase awaits live check) |
| PDF-01 | Phase 24 | Pending (human gate: verified in code; real PDF on a phone) |
| PDF-02 | Phase 24 | Pending (human gate: verified in code; real post-call email) |
| PDF-03 | Phase 24 | Pending (human gate: verified in code; real link on a phone) |
| DLV-01 | Phase 24 | Pending (human gate: verified in code; real in-call email) |
| DLV-02 | Phase 24 | Pending (human gate: verified in code; real text, STOP and quiet hours) |
| INV-01 | Phase 25 | Complete |
| INV-02 | Phase 25 | Complete |
| INV-03 | Phase 25 | Complete |
| DOC-10 | Phase 26 | Complete |
| DOC-11 | Phase 26 | Complete |
| DOC-12 | Phase 26 | Complete |
| OVL-01 | Phase 27 | Pending (human gate: needs the PAL provisioned, then a real call) |
| OVL-02 | Phase 27 | Pending (human gate: live AI scene on Vercel OIDC) |
| OVL-03 | Phase 27 | Pending (human gate: real email with the blind copy) |
| OVL-04 | Phase 27 | Pending (human gate: agenda on a real call) |
| OVL-05 | Phase 27 | Pending (human gate: prompt only takes effect once the PAL is provisioned) |
| QA-01 | Phase 28 | Pending (human gate: harness passed with a stand-in video; real engines and live video) |
| QA-02 | Phase 28 | Pending (human gate: PDFs inspected here; real viewer and delivery) |
| DOC-13 | Phase 28 | Pending (human gate: docs verified against code; publication and recrawl not run) |
| DOC-14 | Phase 28 | Pending (human gate: names and script documented; script not yet run) |
| GAP-01 | Phase 29 | Complete |
| GAP-02 | Phase 29 | Complete |
| GAP-03 | Phase 29 | Complete |
| GAP-04 | Phase 29 | Complete |
| GAP-05 | Phase 29 | Complete |
| GAP-06 | Phase 29 | Complete |
| GAP-07 | Phase 29 | Complete |

**Coverage:**
- v1 requirements: 82 total
- Milestone v2.1 requirements: 37 total
- Mapped to phases: 119
- Unmapped: 0 ✓

---
*Requirements defined: 2026-10-08*
*Last updated: 2026-10-12 after adding the milestone v2.1 requirements*
