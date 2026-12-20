---
phase: 30-si-wording-across-meeting-and-site
plan: "01"
type: execute
wave: 1
depends_on: []
files_modified:
  - components/draft/MingRoom.tsx
  - components/booking/BookingFlow.tsx
  - app/book/page.tsx
  - lib/rigs/states/booth.ts
  - app/api/meetings/route.ts
  - lib/ming-plan-flows.ts
  - lib/discovery-prompts.ts
  - scripts/render-emails.tsx
  - content/blog/bots-vs-agents.md
  - content/blog/cowork-applications.md
  - content/blog/typesafe-jev-decision-model.md
  - lib/og.tsx
  - lib/deck.ts
  - lib/rigs/states/console.ts
  - app/account/page.tsx
  - components/account/MemberStudio.tsx
  - app/news/page.tsx
  - docs/ming/04-discovery-questions.md
autonomous: true
requirements:
  - SIW-01
  - SIW-02
  - SIW-03
  - SIW-04
  - SIW-05
estimate:
  tokens: 30000
  raw_tokens: 20000
  tasks: 3
  confidence: high
must_haves:
  truths:
    - The room eyebrow reads "SI Solutions Architect" and the join card says Ming is "an SI (Super Intelligence) host, not a person"
    - The three blog posts carry the tag SI instead of AI on post pages, post cards and RSS categories, with article bodies unchanged
    - The social card, deck page, account page, members studio, console rig and news desk labels say SI
    - docs/ming/04-discovery-questions.md says "SI coding agents" and /ming/kb still lists 33 documents
    - A scan of the built HTML and RSS for a standalone AI finds only keep-list items; lint, tests and build pass
  artifacts:
    - components/draft/MingRoom.tsx (two SI lines, landing before Phase 31 restructures it)
    - content/blog/bots-vs-agents.md (frontmatter tag SI)
    - content/blog/cowork-applications.md (frontmatter tag SI)
    - content/blog/typesafe-jev-decision-model.md (frontmatter tag SI)
    - docs/ming/04-discovery-questions.md (SI coding agents line)
  key_links:
    - Blog frontmatter tags flow through app/blog/[slug]/page.tsx, components/PostCard.tsx and app/blog/rss.xml/route.ts with no tag routes to update
    - MingRoom.tsx SI copy is the base Phase 31 starts from
---

<objective>
Replace every self-descriptive "AI" with the brand term "SI (Super Intelligence)" across the meeting journey, blog tags, brand labels and Ming's knowledge base, keeping third-party names, vendor categories, visitor quotes, the ban list, code comments, article bodies and the guide slug untouched.

Purpose: The owner spotted "AI" where the brand term is SI (meeting, blog tags); the phase extends that to every place the site describes its own host, services or products.
Output: Copy-only edits in 18 tracked files plus a throwaway built-output scan proving only keep-list AI remains.
</objective>

<context>
@.planning/STATE.md
@.planning/ROADMAP.md
@.planning/REQUIREMENTS.md
@.planning/phases/aimee-30-si-wording-across-meeting-and-site/aimee-30-CONTEXT.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Meeting journey says SI (SIW-01)</name>
  <files>components/draft/MingRoom.tsx, components/booking/BookingFlow.tsx, app/book/page.tsx, lib/rigs/states/booth.ts, app/api/meetings/route.ts, lib/ming-plan-flows.ts, lib/discovery-prompts.ts, scripts/render-emails.tsx</files>
  <read_first>components/draft/MingRoom.tsx:760-770, components/draft/MingRoom.tsx:1030-1040, components/booking/BookingFlow.tsx:310-320, app/book/page.tsx:10-20, lib/rigs/states/booth.ts:35-45, app/api/meetings/route.ts:220-228, lib/ming-plan-flows.ts:8-26, lib/discovery-prompts.ts:8-34, scripts/render-emails.tsx:70-90, lib/content.ts:218-222</read_first>
  <action>Apply the CONTEXT inventory exactly, using the quoted current text as the anchor (line numbers verified 2026-10-12; drift of a line or two is fine, the anchor strings are exact): in MingRoom.tsx change the eyebrow `{AGENT} · AI Solutions Architect` to `{AGENT} · SI Solutions Architect` and the disclosure `{AGENT} is an AI host.` to `{AGENT} is an SI (Super Intelligence) host, not a person.` keeping the not-a-person disclosure unambiguous; in BookingFlow.tsx change `Hosted by {AGENT}, our AI host.` to `Hosted by {AGENT}, our SI (Super Intelligence) host.`; in app/book/page.tsx change the stage label `AI host · Embedded video room` to `SI host · Embedded video room`; in booth.ts change `st("Your AI host", …)` to `st("Your SI host", …)`; in app/api/meetings/route.ts change the calendar description `our AI video host` to `our SI video host`; in ming-plan-flows.ts change `"3. AI video meeting"` to `"3. SI video meeting"` and `"The AI host meets the visitor…"` to `"The SI host meets the visitor…"`, leaving line 23 `role: "Vercel AI Gateway"` untouched; in discovery-prompts.ts change the question `"Are there any AI or Web3 parts, and what do they need to do?"` to `"Are there any SI or Web3 parts, and what do they need to do?"` and the line-31 comment `AI/Web3 probe` to `SI/Web3 probe`; in scripts/render-emails.tsx change the fixture line `I'm Ming, the AI host for Spectrum Web Co.` to `I'm Ming, the SI host for Spectrum Web Co.`, leaving the visitor topic lines (73, 147, 226) untouched. Never touch the AGENT constant itself. Do the two MingRoom.tsx lines first in this task so Phase 31 starts from the SI copy. Match the existing SI style in lib/content.ts:220 ("an SI Solutions Architect"). No test changes: no test pins these strings, and wording tests are forbidden.</action>
  <verify>
    <automated>grep -n "AI Solutions Architect\|is an AI host\|our AI host\|AI host · Embedded\|Your AI host\|our AI video host\|AI video meeting\|The AI host meets\|AI or Web3 parts\|AI/Web3 probe\|the AI host for Spectrum" components/draft/MingRoom.tsx components/booking/BookingFlow.tsx app/book/page.tsx lib/rigs/states/booth.ts app/api/meetings/route.ts lib/ming-plan-flows.ts lib/discovery-prompts.ts scripts/render-emails.tsx; test $? -eq 1</automated>
    <fails_when>exit code 0 or any matched line printed (a self-descriptive AI string survived)</fails_when>
    <automated>grep -oh "SI Solutions Architect\|SI (Super Intelligence) host, not a person\|our SI (Super Intelligence) host\|SI host · Embedded\|Your SI host\|our SI video host\|SI video meeting\|The SI host meets\|SI or Web3 parts\|SI/Web3 probe\|the SI host for Spectrum" components/draft/MingRoom.tsx components/booking/BookingFlow.tsx app/book/page.tsx lib/rigs/states/booth.ts app/api/meetings/route.ts lib/ming-plan-flows.ts lib/discovery-prompts.ts scripts/render-emails.tsx | wc -l</automated>
    <fails_when>count is not 11 (an expected SI string is missing)</fails_when>
  </verify>
  <done>Every SIW-01 inventory string reads SI, the Vercel AI Gateway role and visitor topic lines are untouched, and both MingRoom.tsx lines land before the Phase 31 restructure.</done>
  <acceptance_criteria>Every SIW-01 inventory string reads SI, the Vercel AI Gateway role and visitor topic lines are untouched, and both MingRoom.tsx lines land before the Phase 31 restructure.</acceptance_criteria>
</task>

<task type="auto">
  <name>Task 2: Blog tags, brand labels and knowledge base say SI (SIW-02, SIW-03, SIW-04)</name>
  <files>content/blog/bots-vs-agents.md, content/blog/cowork-applications.md, content/blog/typesafe-jev-decision-model.md, lib/og.tsx, lib/deck.ts, lib/rigs/states/console.ts, app/account/page.tsx, components/account/MemberStudio.tsx, app/news/page.tsx, docs/ming/04-discovery-questions.md</files>
  <read_first>content/blog/bots-vs-agents.md:1-14, content/blog/cowork-applications.md:1-14, content/blog/typesafe-jev-decision-model.md:1-14, lib/og.tsx:180-188, lib/deck.ts:12-18, lib/deck.ts:32-38, lib/deck.ts:82-88, lib/rigs/states/console.ts:18-26, app/account/page.tsx:18-26, components/account/MemberStudio.tsx:15-40, components/account/MemberStudio.tsx:115-120, components/account/MemberStudio.tsx:245-260, components/account/MemberStudio.tsx:370-376, components/account/MemberStudio.tsx:414-420, app/news/page.tsx:20-28, docs/ming/04-discovery-questions.md:48-54</read_first>
  <action>Blog tags (frontmatter only, bodies untouched): in each of bots-vs-agents.md, cowork-applications.md and typesafe-jev-decision-model.md change the frontmatter tag `- AI` to `- SI`; do not touch titles, seo fields, bodies or FAQs (they discuss the industry and stay). No changes are needed in app/blog/[slug]/page.tsx, components/PostCard.tsx or app/blog/rss.xml/route.ts (they render tags generically; there are no tag routes). Brand labels: in lib/og.tsx change `AI · WEB3 · SYDNEY, AUSTRALIA` to `SI · WEB3 · SYDNEY, AUSTRALIA`; in lib/deck.ts change `Web3 and AI software, sold as monthly services` to `SI and Web3 software, sold as monthly services` (site order SI-and-Web3), the three categories `AI · Agentic SDLC`, `AI · Creative operations`, `AI · Pay-to-rank` to `SI · …`, and `cover AI, Tech and Web3` to `cover SI, Tech and Web3`; in console.ts change `AI & Web3 Studio` to `SI & Web3 Studio` and the same string in app/account/page.tsx:22; in MemberStudio.tsx change line 19 `an interactive AI solutions architect (Tavus PAL)` to `an interactive SI Solutions Architect (Tavus PAL)`, line 118 `### AI Primitives` to `### SI Primitives`, line 247 comment `{/* AI Primitives */}` to `{/* SI Primitives */}`, line 258 `AI & Agent Primitives` to `SI & Agent Primitives`, line 374 `selected AI/Web3 modules` to `selected SI/Web3 modules`, line 417 `🤖 AI Agent:` to `🤖 SI Agent:`, leaving line 35 `Vercel AI Gateway` untouched; in app/news/page.tsx change text `AI desk` to `SI desk`, leaving key `ai` (internal anchor id) untouched. Knowledge base: in docs/ming/04-discovery-questions.md:51 change `teams running AI coding agents for KanbanOS` to `teams running SI coding agents for KanbanOS` (matches lib/content.ts:216 "SI coding agents"); the manifest must still list 33 documents. The Tavus recrawl is owner-run and out of scope; the guide slug ai-hosted-intro-call stays. No new tests and no wording tests.</action>
  <verify>
    <automated>grep -n "  - AI$" content/blog/bots-vs-agents.md content/blog/cowork-applications.md content/blog/typesafe-jev-decision-model.md; test $? -eq 1</automated>
    <fails_when>exit code 0 or a matched line printed (an AI frontmatter tag survived)</fails_when>
    <automated>grep -n "AI · WEB3\|Web3 and AI software\|AI · Agentic\|AI · Creative\|AI · Pay-to-rank\|cover AI, Tech\|AI & Web3 Studio\|interactive AI solutions\|### AI Primitives\|AI & Agent Primitives\|selected AI/Web3\|AI Agent:\|text: \"AI desk\"\|running AI coding agents" lib/og.tsx lib/deck.ts lib/rigs/states/console.ts app/account/page.tsx components/account/MemberStudio.tsx app/news/page.tsx docs/ming/04-discovery-questions.md; test $? -eq 1</automated>
    <fails_when>exit code 0 or any matched line printed (a self-descriptive AI brand label survived)</fails_when>
  </verify>
  <done>All three posts are tagged SI with bodies unchanged, every SIW-03 label reads SI with Vercel AI Gateway and the news key untouched, and the KB line reads SI coding agents with 33 documents still served.</done>
  <acceptance_criteria>All three posts are tagged SI with bodies unchanged, every SIW-03 label reads SI with Vercel AI Gateway and the news key untouched, and the KB line reads SI coding agents with 33 documents still served.</acceptance_criteria>
</task>

<task type="auto">
  <name>Task 3: Keep-list holds and built-output scan proves it (SIW-05)</name>
  <files>components/draft/MingRoom.tsx, components/booking/BookingFlow.tsx, app/book/page.tsx, lib/rigs/states/booth.ts, app/api/meetings/route.ts, lib/ming-plan-flows.ts, lib/discovery-prompts.ts, scripts/render-emails.tsx, content/blog/bots-vs-agents.md, content/blog/cowork-applications.md, content/blog/typesafe-jev-decision-model.md, lib/og.tsx, lib/deck.ts, lib/rigs/states/console.ts, app/account/page.tsx, components/account/MemberStudio.tsx, app/news/page.tsx, docs/ming/04-discovery-questions.md</files>
  <read_first>.planning/phases/aimee-30-si-wording-across-meeting-and-site/aimee-30-CONTEXT.md:46-54</read_first>
  <action>Confirm the keep-list by inspection (no edits): third-party names stay (Vercel AI Gateway, AI SDK, OpenAI, xAI, Azure OpenAI, Azure AI Search, Vertex AI, Google AI Studio, Agentforce, HubSpot Breeze; lib/ming-plan-flows.ts:23, MemberStudio.tsx:35; rag-assistant.pdf says only "Vercel AI Gateway" so no deck regeneration), vendor categories stay ("AI providers", "a third-party AI video provider"), visitor words stay (docs/ming/18:75, the tavus-pal.mjs:502 guardrail "a person, a bot or an AI", render-emails.tsx visitor topic lines), the ban "As an AI language model" stays (tavus-pal.mjs:184, docs/ming/08:13), code comments stay, the guide slug ai-hosted-intro-call stays, blog article bodies stay. Then run the SIW-05 proof as a throwaway scan only (never a permanent test): run `npm run build` (local build skips convex deploy), then grep the prerendered HTML under .next/server/app/ and the blog RSS output for a standalone word-boundary AI and show that every remaining hit is a keep-list item (Vercel AI Gateway, AI SDK, vendor names or categories, visitor quotes, article bodies); also confirm /ming/kb still lists 33 documents via the manifest source under app/ming or docs/ming. Also run the repo gates `npx tsc --noEmit -p .`, `npm run lint` (4 pre-existing warnings in untracked convex/_generated are expected; 0 errors) and `npm test` (75 files, 1039 tests at baseline). Report the scan hits grouped by keep-list class and the gate results.</action>
  <verify>
    <automated>npm run build && grep -rhoE '\bAI\b' .next/server/app/ | sort | uniq -c | sort -rn | head -30</automated>
    <fails_when>non-zero build exit, or any standalone-AI hit outside the keep-list classes (Vercel AI Gateway, AI SDK, vendor names/categories, visitor quotes, article bodies)</fails_when>
    <automated>npm test 2>&1 | tail -5</automated>
    <fails_when>non-zero exit, or the summary shows fewer than 1039 passed or any failed suite</fails_when>
  </verify>
  <done>Built HTML and RSS contain standalone AI only in keep-list items, /ming/kb lists 33 documents, and tsc, lint (0 errors) and the full test suite pass.</done>
  <acceptance_criteria>Built HTML and RSS contain standalone AI only in keep-list items, /ming/kb lists 33 documents, and tsc, lint (0 errors) and the full test suite pass.</acceptance_criteria>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| visitor→meeting-join | The join-card disclosure crosses here: it must stay unambiguous that Ming is not a person |
| site→calendar-provider | The calendar invite description crosses here: hosted-copy wording must not misrepresent the host |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-30-01 | Spoofing | components/draft/MingRoom.tsx:1035 disclosure | low | mitigate | The disclosure reads "an SI (Super Intelligence) host, not a person" per the locked inventory, keeping the not-human statement verbatim alongside the brand term; Task 1 verify greps the exact string |
| T-30-02 | Information Disclosure | app/api/meetings/route.ts:224 calendar description | low | mitigate | Change is host-label wording only ("our SI video host"); no attendee data, token or URL is added or altered; Task 1 verify greps the exact string |
</threat_model>

<verification>
Source greps in Tasks 1-2 show zero surviving self-descriptive AI strings and the expected SI strings present; Task 3 shows the built-HTML/RSS standalone-AI scan contains only keep-list items, /ming/kb lists 33 documents, and npx tsc --noEmit -p ., npm run lint (0 errors) and npm test (1039 tests) pass.
</verification>

<success_criteria>
1. Meeting journey reads SI per SIW-01 with the not-a-person disclosure intact and both MingRoom.tsx lines landed before Phase 31.
2. The three blog posts are tagged SI with bodies unchanged; all brand labels read SI; the KB line reads SI coding agents.
3. Standalone AI in built HTML and RSS is keep-list only; gates green.
</success_criteria>

<output>
Create `.planning/phases/aimee-30-si-wording-across-meeting-and-site/aimee-30-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

None. No new files, routes, components, functions, exports or symbols: the phase edits copy strings inside 18 existing tracked files only, and the SIW-05 proof is a throwaway grep of build output, not a permanent test or script.
