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

### SI wording (owner request 2026-10-12)

- [x] **SIW-01**: The meeting journey says SI, not AI: room eyebrow "SI Solutions Architect", join-card disclosure "an SI (Super Intelligence) host, not a person", booking hint, /book and booth stage labels, calendar invite description, plan-flow step and host line, the room's discovery question ("SI or Web3 parts"), and the email preview fixture's self-introduction
- [x] **SIW-02**: The three blog posts tagged AI are tagged SI, so post pages, post cards and RSS categories show SI; article bodies unchanged
- [x] **SIW-03**: Brand labels say SI: social-card image line, deck page lines and product categories, account page and members studio labels, console rig label, news desk label
- [x] **SIW-04**: Ming's knowledge base says SI wherever it describes Spectrum Web Co's own work as AI; 33 documents still served; recrawl stays owner-run
- [x] **SIW-05**: Third-party names, vendor categories, visitor quotes, the "As an AI language model" ban, code comments, article bodies and the guide slug keep AI; a scan of built HTML and RSS finds no other standalone AI

### In-video room overlays (owner request 2026-10-12)

- [x] **OVL-01**: While joined, every room element that sat around the video renders on top of it inside the stage (top corners, left and right orbit columns, bottom strip); nothing of the room stays in page flow beside or below the video
- [x] **OVL-02**: Overlay surfaces are transparent frosted glass (translucent tint, background blur, hairline border, no opaque card) with WCAG AA contrast on dark and bright frames
- [x] **OVL-03**: The central 40% of the stage width stays clear above the bottom strip in every state and viewport; columns scroll inside themselves
- [x] **OVL-04**: Phones get a taller pinned stage and an in-video tab row that opens one panel at a time over the lower part of the video, 44px targets, no horizontal scroll at 360px, call bar reachable in short landscape
- [x] **OVL-05**: A picked chapter fills the stage with Ming in picture-in-picture; a chapter or shared slide collapses the columns to the tab row; Hide chapter restores Ming; no layout switch restarts the call
- [x] **OVL-06**: Keyboard order, toggle names and expanded state, the transcript log, announced media status, join/leave focus, scroll-into-view and reduced motion keep working
- [x] **OVL-07**: Room copy, docs/ming 09 and 27, MEETINGS-SETUP.md, lib/stage-float and its tests, and the phase-28 QA harness describe and check the in-video layout

### 3D clarity (owner request 2026-10-12)

- [x] **GFX-01**: The WebGL stage renders at min(devicePixelRatio, 2) for the whole visit; frame-time adaptive resolution removed; ratio holds at 2.0 on a DPR 2 viewport under 4x CPU throttling while scrolling
- [x] **GFX-02**: A devicePixelRatio change (other screen, browser zoom) re-applies min(new ratio, 2) without a reload
- [x] **GFX-03**: 3D stage labels land on whole device pixels so their text stays sharp at DPR 1, 2 and 3

### v2.0 debt closure (owner decision 2026-10-12, from the milestone audit)

- [x] **DEBT-01**: A meeting starts at most one paid Tavus conversation: concurrent summons (booking, sweep) and a visitor joining the room never both create one (audit F4)
- [x] **DEBT-02**: A plan or chapter switch inside the generated-deck throttle window never shows the previous plan's scene (audit F1)
- [x] **DEBT-03**: Ming's PAL system prompt describes the in-video room the visitor sees, matching docs/ming 09 and 27, within the 5,000-token prompt budget for both profiles (audit T1)
- [x] **DEBT-04**: The booking route and BookingFlow carry no dead roomUrl/meetUrl contract, and the owner-issue condition keys on a value that can be set (audit F2)
- [x] **DEBT-05**: No unreachable notify kind or mailer remains in the meeting pipeline (audit F3)
- [x] **DEBT-06**: The voice recap mails the call analysis when Tavus delivers it, with a bounded transcript-only fallback (audit F5)
- [x] **DEBT-07**: Hindsight recall only returns what the current visitor said before (audit F7)
- [x] **DEBT-08**: Every draft mutation that stores visitor or model text cleans it itself; the unused checklist mutation and field are removed (audit F8)
- [x] **DEBT-09**: The operator README is neither served at /ming/kb nor ingested as a knowledge document (audit F9)
- [x] **DEBT-10**: The sample build plans match the room-only venue, guarded by a test (audit F10)
- [x] **DEBT-11**: The meet PAL carries no Tavus invite identity; the embedded room is the only way into a call (audit F11)
- [x] **DEBT-12**: Deck cues never point at a page the PDF does not have (audit F13)
- [x] **DEBT-13**: `--check` compares tool definitions and knowledge documents precisely, not tool names and a strict count (audit F15)
- [x] **DEBT-14**: The dead OrbitPanels wrapper and its unused helpers are removed (audit T3)
- [x] **DEBT-15**: No comment, doc or harness note names the deleted ChapterStage (audit T4)
- [x] **DEBT-16**: The QA harness drives tool-call deck cues and Daily camera errors through the rendered zones (audit T5)
- [x] **DEBT-17**: Email preview fixtures use real site content and no brand "AI" (audit T6)

## Milestone v2.1 Requirements: archived

Milestone v2.1 (Immersive Call Experience, phases 22-29, 37 requirements) was completed on 2026-10-12 as an override closeout. Its definitions and final traceability are archived in `.planning/milestones/v2.1-REQUIREMENTS.md` (that file is a copy of this one at the time of closing, so it also lists the v2.0 requirements below). Four of its phases (23, 24, 27, 28) are verified at code level and `human_needed`; their requirements are listed under Known Gaps in `.planning/MILESTONES.md`. This file now tracks only the open milestone v2.0.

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
| SIW-01 | Phase 30 | Complete |
| SIW-02 | Phase 30 | Complete |
| SIW-03 | Phase 30 | Complete |
| SIW-04 | Phase 30 | Complete |
| SIW-05 | Phase 30 | Complete |
| OVL-01 | Phase 31 | Complete (code + harness); live check deferred |
| OVL-02 | Phase 31 | Complete (code + harness); real-video legibility and owner sign-off deferred |
| OVL-03 | Phase 31 | Complete (code + harness); live check deferred |
| OVL-04 | Phase 31 | Complete (code + harness); iOS Safari and Android Chrome deferred |
| OVL-05 | Phase 31 | Complete (code + harness); live check deferred |
| OVL-06 | Phase 31 | Complete (code + harness); live check deferred |
| OVL-07 | Phase 31 | Complete |
| GFX-01 | Phase 32 | Complete |
| GFX-02 | Phase 32 | Complete |
| GFX-03 | Phase 32 | Complete |
| DEBT-01 | Phase 33 | Complete (code + tests); live round-trip deferred |
| DEBT-02 | Phase 33 | Complete (code + tests); live round-trip deferred |
| DEBT-03 | Phase 33 | Complete |
| DEBT-04 | Phase 33 | Complete (code + tests); live round-trip deferred |
| DEBT-05 | Phase 33 | Complete (code + tests); live round-trip deferred |
| DEBT-06 | Phase 33 | Complete (code + tests); live round-trip deferred |
| DEBT-07 | Phase 33 | Complete (code + tests); live check deferred |
| DEBT-08 | Phase 33 | Complete |
| DEBT-09 | Phase 33 | Complete (code + tests); live check deferred |
| DEBT-10 | Phase 33 | Complete |
| DEBT-11 | Phase 33 | Complete (code + tests); live check deferred |
| DEBT-12 | Phase 33 | Complete (code + tests + harness); screen-reader check deferred |
| DEBT-13 | Phase 33 | Complete (code + tests); live check deferred |
| DEBT-14 | Phase 33 | Complete |
| DEBT-15 | Phase 33 | Complete |
| DEBT-16 | Phase 33 | Complete (code + harness); live round-trip deferred |
| DEBT-17 | Phase 33 | Complete |

**Coverage:**
- v1 and v2.0 requirements: 114 total, in this file (82 earlier, 15 added on 2026-10-12 for phases 30-32, and 17 debt-closure requirements added the same day for phase 33)
- Milestone v2.1 requirements: 37 total, archived in `.planning/milestones/v2.1-REQUIREMENTS.md`
- Mapped to phases: 114 in this file (151 including the archived v2.1 set)
- Unmapped: 0 ✓

---
*Requirements defined: 2026-10-08*
*Last updated: 2026-10-12 after adding phases 30-32 (SI wording, in-video overlays, 3D clarity) to the open milestone v2.0*
