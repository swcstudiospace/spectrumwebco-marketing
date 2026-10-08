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

**Coverage:**
- v1 requirements: 23 total
- Mapped to phases: 23
- Unmapped: 0 ✓

---
*Requirements defined: 2026-10-08*
*Last updated: 2026-10-08 after Phase 5 verification*
