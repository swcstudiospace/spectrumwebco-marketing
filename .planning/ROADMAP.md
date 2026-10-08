# Roadmap: Aimee Kim Solutions-Architect PAL

## Overview

Turn Tavus PAL pf4fee2148aa (face r2821874203e, Aimee Kim) into Spectrum Web Co's production Solutions Architect for intro calls: a RAG-ready knowledge base served from the site, an extended provisioning script with a candidate-architecture step, objective and guardrail, richer recap wiring, and end-to-end verification. Milestone v1.0.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3) = planned milestone work
- Decimal phases (2.1, 2.2) = urgent insertions

- [ ] **Phase 1: Aimee Knowledge Base** - Write docs/aimee/*.md, the Solutions Architect documentation
- [ ] **Phase 2: Public KB Route** - Serve the docs at /aimee/kb/<slug>.md with a JSON manifest, noindex
- [ ] **Phase 3: PAL Provisioning** - Extend scripts/tavus-pal.mjs and run it against pf4fee2148aa
- [ ] **Phase 4: App Wiring** - Convex context, recap fields, email, site copy, env, MEETINGS-SETUP.md
- [ ] **Phase 5: Verification** - Tests, build, Tavus text-mode probes, preview deploy, human sign-off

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
**Plans**: TBD

Plans:
- [ ] 01-01: Brief, capability catalogue, engagement boundaries, FAQ/objections
- [ ] 01-02: Playbook, reference architectures, discovery questions, README

### Phase 2: Public KB Route
**Goal**: Tavus can crawl the knowledge base from spectrumweb.co while search engines ignore it
**Depends on**: Phase 1
**Requirements**: ROUTE-01, ROUTE-02, ROUTE-03, ROUTE-04
**Success Criteria** (what must be TRUE):
  1. GET /aimee/kb/<slug>.md returns the markdown with text/markdown; charset=utf-8, Cache-Control: public, max-age=300, X-Robots-Tag: noindex; unknown or traversal slugs return 404
  2. GET /aimee/kb returns { documents: [{ slug, title, url }] } covering every docs/aimee file
  3. app/sitemap.ts excludes /aimee/ and app/robots.ts disallows it
  4. Vitest covers the lib/aimee-kb.ts loader (allowlist, traversal, manifest) and npm test stays green
**Plans**: TBD

Plans:
- [ ] 02-01: lib/aimee-kb.ts loader, routes, sitemap/robots, tests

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
**Plans**: TBD

Plans:
- [ ] 03-01: Prompt, objective, guardrail, hotwords, pal_name, recap fields in the script
- [ ] 03-02: Knowledge document upsert, skills detach, dry-run, live run and MCP verification

### Phase 4: App Wiring
**Goal**: The surrounding app carries the Solutions Architect role end to end
**Depends on**: Phase 3
**Requirements**: APP-01, APP-02, APP-03, APP-04, APP-05
**Success Criteria** (what must be TRUE):
  1. candidateArchitecture and firstSlice flow through convex/lib/recap.ts, lib/recap.ts, emails/MeetingRecap.tsx and their tests
  2. convex/lib/tavus.ts callContext briefs Aimee as the Solutions Architect and asks for a draft architecture after qualification
  3. Convex production env has TAVUS_PAL_ID=pf4fee2148aa and TAVUS_FACE_ID=r2821874203e
  4. lib/content.ts FAQ and booking host copy call Aimee an AI Solutions Architect host with the no-quote sentence intact; MEETINGS-SETUP.md documents the KB route, tag, skills policy and run steps
**Plans**: TBD

Plans:
- [ ] 04-01: Recap fields, Convex context, env
- [ ] 04-02: Site copy and MEETINGS-SETUP.md

### Phase 5: Verification
**Goal**: Aimee is proven production-ready
**Depends on**: Phase 4
**Requirements**: VER-01, VER-02, VER-03, VER-04
**Success Criteria** (what must be TRUE):
  1. npm test, npm run lint and npm run build pass
  2. Tavus text-mode probes (tavus_chat_start/turn/end) pass: architecture proposal with "Ove confirms in writing", price refusal, AI disclosure, prompt-integrity refusal, sensitive-data stop
  3. A Vercel preview serves /aimee/kb and one .md; documents are recrawled after the production deploy
  4. Human sign-off recorded: a live "Start now" call where Aimee joins the Meet and the recap email shows the two new fields
**Plans**: TBD

Plans:
- [ ] 05-01: Automated checks, probes, preview deploy, human gate

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Aimee Knowledge Base | 0/2 | Not started | - |
| 2. Public KB Route | 0/1 | Not started | - |
| 3. PAL Provisioning | 0/2 | Not started | - |
| 4. App Wiring | 0/2 | Not started | - |
| 5. Verification | 0/1 | Not started | - |
