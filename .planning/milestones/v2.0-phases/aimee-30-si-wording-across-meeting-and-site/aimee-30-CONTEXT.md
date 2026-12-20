# Phase 30: SI Wording Across Meeting and Site - Context

**Gathered:** 2026-10-12
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss); decisions below made at Claude's discretion from the owner's request and a full repository scan

<domain>
## Phase Boundary

Everywhere Spectrum Web Co describes its own host, services or products, the site says SI (Super Intelligence), not AI: the meeting journey, the blog tags, the remaining brand labels and Ming's knowledge base. Copy only: no layout, behavior, route or slug changes. Requirements SIW-01 to SIW-05 (see ROADMAP Phase 30 success criteria).

Owner's words (2026-10-12): "we noticed in a few places we've still mentioned the AI like in our Meeting and also in the TAGs for our actual Blog articles."

</domain>

<decisions>
## Implementation Decisions

### Scope (Claude's discretion)
- "Like in our Meeting and also in the TAGs" reads as examples of missed brand wording, so the phase covers every place the site describes itself, its host or its products as AI.
- Blog: tags only, as asked. Article bodies discuss the industry and stay unchanged.

### Exact edits (inventory from a full scan on 2026-10-12, main 0789789)
Meeting journey (SIW-01):
- `components/draft/MingRoom.tsx:764` `{AGENT} · AI Solutions Architect` → `{AGENT} · SI Solutions Architect` (matches `lib/content.ts:220` "an SI Solutions Architect" and the PAL guardrail "the SI Solutions Architect").
- `components/draft/MingRoom.tsx:1035` `{AGENT} is an AI host.` → `{AGENT} is an SI (Super Intelligence) host, not a person.` (this is the disclosure line before joining; the wording mirrors `content/guides/ai-hosted-intro-call.md:19` "She's an SI (Super Intelligence) host, not a person", so the disclosure that the host is not human is kept).
- `components/booking/BookingFlow.tsx:316` `Hosted by {AGENT}, our AI host.` → `Hosted by {AGENT}, our SI (Super Intelligence) host.`
- `app/book/page.tsx:14` stage label `AI host · Embedded video room` → `SI host · Embedded video room`.
- `lib/rigs/states/booth.ts:40` `st("Your AI host", …)` → `st("Your SI host", …)`.
- `app/api/meetings/route.ts:224` calendar description `our AI video host` → `our SI video host`.
- `lib/ming-plan-flows.ts:12` `"3. AI video meeting"` → `"3. SI video meeting"` and `"The AI host meets the visitor…"` → `"The SI host meets the visitor…"`. Line 23 (`role: "Vercel AI Gateway"`) stays.
- `lib/discovery-prompts.ts:11` `"Are there any AI or Web3 parts, and what do they need to do?"` → `"Are there any SI or Web3 parts, and what do they need to do?"`; its comment on line 31 ("AI/Web3 probe") becomes "SI/Web3 probe" so code and copy agree.
- `scripts/render-emails.tsx:83` fixture line `I'm Ming, the AI host for Spectrum Web Co.` → `the SI host`. The fixture's visitor topic lines (73, 147, 226) are the visitor's words and stay.

Blog tags (SIW-02): in `content/blog/bots-vs-agents.md`, `content/blog/cowork-applications.md`, `content/blog/typesafe-jev-decision-model.md`, the frontmatter tag `- AI` → `- SI`. Tags render in `app/blog/[slug]/page.tsx` (chips and `tags` metadata), `components/PostCard.tsx` and `app/blog/rss.xml/route.ts` (categories); there are no tag routes, so nothing else changes.

Brand labels (SIW-03):
- `lib/og.tsx:184` `AI · WEB3 · SYDNEY, AUSTRALIA` → `SI · WEB3 · SYDNEY, AUSTRALIA` (the social card of every page).
- `lib/deck.ts:15` `Web3 and AI software, sold as monthly services` → `SI and Web3 software, sold as monthly services` (site order "SI and Web3"); lines 34-36 categories `AI · Agentic SDLC`, `AI · Creative operations`, `AI · Pay-to-rank` → `SI · …`; line 85 `cover AI, Tech and Web3` → `cover SI, Tech and Web3`.
- `lib/rigs/states/console.ts:22` `AI & Web3 Studio` → `SI & Web3 Studio`; `app/account/page.tsx:22` same.
- `components/account/MemberStudio.tsx`: line 19 `an interactive AI solutions architect (Tavus PAL)` → `an interactive SI Solutions Architect (Tavus PAL)`; line 118 `### AI Primitives` → `### SI Primitives`; line 247 comment `{/* AI Primitives */}` → `{/* SI Primitives */}`; line 258 `AI & Agent Primitives` → `SI & Agent Primitives`; line 374 `selected AI/Web3 modules` → `selected SI/Web3 modules`; line 417 `🤖 AI Agent:` → `🤖 SI Agent:`. Line 35 (`Vercel AI Gateway`) stays.
- `app/news/page.tsx:24` `{ key: "ai", text: "AI desk" }` → text `SI desk`; the key stays `ai` (an internal anchor id).

Knowledge base (SIW-04): `docs/ming/04-discovery-questions.md:51` `teams running AI coding agents for KanbanOS` → `teams running SI coding agents for KanbanOS` (matches `lib/content.ts:216` "SI coding agents"). Every other KB mention is a third-party name or vendor category (see below). The served KB at /ming/kb must still list 33 documents. The Tavus recrawl that carries the change into calls is owner-run and not part of this phase.

### Keep, on purpose (SIW-05)
- Third-party product names: Vercel AI Gateway, AI SDK, OpenAI, xAI, Azure OpenAI, Azure AI Search, Vertex AI, Google AI Studio, Agentforce "AI agents inside Salesforce", HubSpot Breeze "AI layer" (docs/ming 01, 02, 03, 07, 10, 11, 12, 15, 25, 27; `lib/ming-plans.ts`, `lib/call-scene.ts` STACK, `lib/ming-plan-flows.ts:23`, `MemberStudio.tsx:35`; `docs/ming/presentations/rag-assistant.pdf` says only "Vercel AI Gateway", so no deck regeneration).
- Vendor categories: "AI providers" (`docs/ming/01:54`, `docs/ming/11` title, `docs/ming/README.md:20`, `scripts/tavus-pal.mjs:290`), "a third-party AI video provider" (`content/guides/ai-hosted-intro-call.md:19`).
- Visitor words: `docs/ming/18:75` "Can AI just do this for me?"; the PAL guardrail "a person, a bot or an AI" (`scripts/tavus-pal.mjs:502`).
- The ban list: "As an AI language model" (`scripts/tavus-pal.mjs:184`, `docs/ming/08:13`).
- Code comments (CallWhiteboard, CallVisuals, discovery-checklist, ming-build-plan-scene, OrbitPanels, genui route, call-scene-ai) are internal and stay.
- The guide's URL slug `ai-hosted-intro-call` stays (its title already says "SI-hosted").
- Blog article bodies stay.

### Claude's Discretion
- Order of edits and grouping into tasks.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AGENT` from `convex/lib/site.ts` names the host; copy around it changes, never the constant.
- `lib/content.ts` already uses SI throughout ("SI (Super Intelligence)", "SI agents", "SI Solutions Architect"); match it.

### Established Patterns
- Visible copy lives inline in components and in `lib/*` data files; no i18n layer.
- No test pins any of the strings above (scan of `*.test.ts(x)` on 2026-10-12), so no test changes are expected; do not add wording tests.

### Integration Points
- `components/draft/MingRoom.tsx` is rewritten structurally by Phase 31; this phase lands first so Phase 31 starts from the SI copy.
- Built-output check: after `npm run build`, scan `.next/server/app/**/*.html`, `.next/server/app/blog/rss.xml.body` (or the route output) and the OG route for a standalone `AI` and confirm only the keep-list remains.

</code_context>

<specifics>
## Specific Ideas

- The disclosure must stay unambiguous that the host is not a person; "SI (Super Intelligence) host, not a person" does that while using the brand term.
- Proof: a throwaway grep of built HTML and RSS, not a permanent test.

</specifics>

<deferred>
## Deferred Ideas

- Tavus knowledge recrawl so Ming's spoken answers pick up the KB change (owner-run, needs the allocation).
- Renaming the guide slug `ai-hosted-intro-call` (would need a redirect; not requested).

</deferred>
