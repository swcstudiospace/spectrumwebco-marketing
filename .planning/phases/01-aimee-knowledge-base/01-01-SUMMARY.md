---
phase: 01-aimee-knowledge-base
plan: 01
subsystem: docs
tags: [tavus, knowledge-base, rag, markdown, solutions-architect]
provides:
  - "KB-01: docs/aimee/ holds 00-aimee-brief, 01-what-we-build, 02-solution-architecture-playbook, 03-reference-architectures, 04-discovery-questions, 05-engagement-model-and-boundaries, 06-faq-and-objections and README, one H1 plus H2 per topic, plain Australian English"
  - "KB-02: no prices, effort figures, dates, invented clients, case studies or team sizes in any document"
  - "Repeatable architecture method in 02 and five worked reference architectures with first slices in 03"
affects: [02-public-kb-route, 03-pal-provisioning, tavus-knowledge-documents]
actuals:
  tokens: 15000
  tasks: 3
  commits: 2
tech-stack:
  added: []
  patterns: [one H1 plus standalone H2 sections per document for RAG chunking, sources limited to lib/content.ts, MEETINGS-SETUP.md, convex/lib/tavus.ts, scripts/tavus-pal.mjs and Greptile knowledge bases]
key-files:
  created: [docs/aimee/00-aimee-brief.md, docs/aimee/01-what-we-build.md, docs/aimee/02-solution-architecture-playbook.md, docs/aimee/03-reference-architectures.md, docs/aimee/04-discovery-questions.md, docs/aimee/05-engagement-model-and-boundaries.md, docs/aimee/06-faq-and-objections.md, docs/aimee/README.md]
  modified: []
key-decisions:
  - "The ROADMAP's 01-01/01-02 split was executed as a single plan and one commit (4e9dcbd)"
  - "The brief's 4-6 week first-slice sizing was left out as an effort figure; docs say the size comes from Ove in writing"
  - "Vercel AI Gateway/AI SDK described generically because the repo has no ai/@ai-sdk dependency"
  - "Desk Lanes and Auctioning product price mechanics kept out of the engagement document"
duration: unrecorded
completed: 2026-10-08
status: complete
commits: [4e9dcbd, b0cefbf]
---

# Phase 1 summary: Aimee knowledge base

## Outcome

`docs/aimee/` now holds the eight Solutions Architect documents Aimee cites through Tavus Knowledge (RAG). Committed as `4e9dcbd` ("docs(aimee): add Solutions Architect knowledge base for the Tavus PAL").

## Files written (word counts)

| File | Words |
| --- | --- |
| docs/aimee/00-aimee-brief.md | 934 |
| docs/aimee/01-what-we-build.md | 1,393 |
| docs/aimee/02-solution-architecture-playbook.md | 1,527 |
| docs/aimee/03-reference-architectures.md | 1,582 |
| docs/aimee/04-discovery-questions.md | 1,327 |
| docs/aimee/05-engagement-model-and-boundaries.md | 1,006 |
| docs/aimee/06-faq-and-objections.md | 1,461 |
| docs/aimee/README.md | 311 |

Every file is one H1 plus H2 sections written to stand alone as RAG chunks, in plain Australian English. 02 and 03 sit slightly over 1,500 words after trimming; everything else is under.

## Sources used

- `lib/content.ts`: home copy (about, build, how, who, FAQ), services (Ship a Product, Recruiting & Talent Placement, Social Narratives), products (KanbanOS, ClippyOS, Desk Lanes, Auctioning), tools (Ultrathink, Agent Substrate, Agent Swarm, Omega/Omes Bot), about, contact and booking copy including the consent and host wording.
- `MEETINGS-SETUP.md`: the booking → Convex → Google Calendar/Meet → Tavus → recap flow, retries and sweep, used for reference architecture A.
- `convex/lib/tavus.ts`: TRACKS (Ship a Product, Recruiting, Social Narratives interest, Other), `callContext` briefing and greeting.
- `convex/lib/site.ts`: AGENT, BRAND, FOUNDER, FOUNDER_ROLE.
- `scripts/tavus-pal.mjs`: Hard Rules, budget rule, objectives, guardrails, recap fields; the docs keep the same boundaries and the `swc-aimee` tag.
- Greptile knowledge bases (org `swcstudio`): spectrumwebco-marketing (`index.md`, `docs/backend-data-and-workflows.md`, `docs/identity-and-member-access.md`) for the Supabase/Convex split and password-free identity; `index.md` of agent-swarm, agent-substrate, clippyos, ship-desk, programming-desk, grokrouter, rust-ai, omes-bot and aimeecodes for product/tool descriptions.

## Verified product and tool names included

Products: KanbanOS, ClippyOS, Desk Lanes, Auctioning. Tools: Ultrathink (claude-ultrathink), Agent Substrate, Agent Swarm, Omega (Omes Bot). Internal repositories named only briefly, from their KB index pages: Ship Desk, Programming Desk, GrokRouter, aimeecodes, rust-ai (Anda).

## Omitted as unverifiable, or flagged

- Vercel AI Gateway, AI SDK and "Fluid Compute" are not referenced in this repository's code or site copy (`package.json` has no `ai`/`@ai-sdk` dependency). They are included in the default stack because the phase brief and roadmap name them; they are described generically with no product claims.
- Resend is used for email per `MEETINGS-SETUP.md` and is mentioned only as the supporting mail service.
- The "4–6 week" first-slice sizing requested by the brief is not stated in site copy and would read as an effort figure, which the Hard Rules and the roadmap success criteria forbid. The docs describe a first slice as a vertical slice that proves value "in weeks, not months" and say its size comes from Ove in writing.
- `app/privacy/page.tsx` contains no transcript or Tavus wording; disclosure and privacy rules are taken from `lib/content.ts` (booking consent, host points) and the PAL script.
- No clients, prices, dates, case studies or team sizes appear anywhere; Desk Lanes and Auctioning price mechanics ($5 seats, $1 = 1 RP) are site copy about those products, not Spectrum Web Co service pricing, and were kept out of the engagement document.
- `scripts/tavus-pal.mjs` was modified on disk by a parallel phase while this phase ran (it now names "Aimee Kim" and upserts Knowledge documents from `SITE_URL/aimee/kb`); it was not touched by this phase. `00-aimee-brief.md` uses "Aimee Kim" once to match.

## Not touched

`.mcp.json`, `SUPABASE-CONSOLIDATION.md`, `SUPABASE-MCP.md`, `supabase/migrations/` and the modified `scripts/tavus-pal.mjs` were left uncommitted.
