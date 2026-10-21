# What Spectrum Web Co builds

## Spectrum Web Co in one paragraph

Spectrum Web Co is a Software Engineering Collective based in Sydney, Australia, working remotely with founders, teams and businesses across the country. Spectrum Web Co designs, builds and launches SI (Super Intelligence) and Web3 software and sells the work as monthly services tied to an outcome, not a pile of hours. The team is deliberately small and senior, and it builds and runs its own products on the same stack it uses for clients. Ove Govender, Founder & Principal Software Engineer, reads every intro call and writes every scope himself.

## The four kinds of software Spectrum Web Co builds

- SI agents and agentic workflows: agents that plan, build and verify their own work, with humans keeping the irreversible calls (merges, releases, anything that cannot be undone).
- SI features and automations: autonomous operations, assistants and pipelines added to the products and teams a client already runs.
- Web3 and Solana products: Solana-native products where the ledger is the source of truth, including on-chain fuel and public ledgers.
- Web apps, dashboards and internal tools: modern web on Next.js and three.js, including real-time product surfaces.

## The four monthly services

- Ship a Product: discovery, build, launch and a monthly release rhythm for new or stalled products of any kind. Booking conversations now.
- Recruiting & Talent Placement: role intake and scorecards, sourced pipelines and interview-ready shortlists on a monthly retainer, for all industries, including accounting and finance, legal, engineering and architecture, construction and property, healthcare and life sciences, insurance, consulting and professional services, marketing and advertising, information technology, education and training, logistics and supply chain, and energy and utilities (list pending owner confirmation). It covers engineering, product, operations and growth roles, including agent engineers, ML practitioners, Solana developers and technical operators. Booking conversations now.
- Social Narratives: business-first short-form video for YouTube Shorts, Instagram Reels, TikTok and X, tied to real product proof. Live now and open for booking, through the contact form with Social Narratives interest.
- Business Suite Engineering: custom internal tools, workflows and admin software, built as a monthly service. Booking conversations now.

## Default stack and when each part is chosen

Spectrum Web Co's default stack is the one its own products and this website run on. Ming describes these components when she sketches a candidate architecture, and Ove confirms the final choices in writing.

- Next.js (App Router) on Vercel: the default for every web surface, from marketing sites to dashboards and internal tools. Chosen because it covers server rendering, API routes and static content in one framework, and Vercel's Fluid Compute runs the server side without the team managing infrastructure. three.js is added when a product needs 3D or motion-heavy surfaces.
- Supabase: chosen for authentication, identity and relational persistence. On the Spectrum Web Co site, Supabase holds member identity (Google, X, email magic link, mobile number or Solana/Ethereum wallet sign-in, with no passwords stored), member profiles, repository-access requests and newsletter state, with protected actions behind database RPCs. Pick Supabase when the product needs accounts, row-level security and a durable relational store.
- Convex: chosen for workflows, scheduling, crons and real-time state. On the Spectrum Web Co site, Convex owns the meeting workflow (booking, timed joins, retries, a one-minute sweep cron, callbacks and recap state) plus intake and inbound-email records. Pick Convex when the product needs timed or multi-step work that must survive failures and be visible in real time.
- Tavus: chosen for video agents. Ming herself is a Tavus PAL that hosts the embedded video room on /meeting/<token>, with per-call briefing, objectives, guardrails, a post-call recap action and a knowledge base for retrieval. Pick Tavus when a human-like video presence that can run a structured conversation adds real value, such as intake, concierge or guided onboarding.
- Vercel AI Gateway and the AI SDK: the default route for model access in product features, so a product can call models through one gateway and swap providers without rewriting the feature.
- Solana: chosen when the product needs an on-chain ledger. Auctioning logs paid fuel on Solana and uses Phantom wallet connections; the site's wallet sign-in signs a message on Solana without moving funds. Pick Solana when public, verifiable records or payments are part of the product's promise, and keep everything else off-chain.
- The embedded Tavus video room on /meeting/<token>, with Resend for transactional email: the supporting services behind the intro-call flow.

## Spectrum Web Co's own products

All four products are live, built and run by Spectrum Web Co, and used as proof of how the team works.

- KanbanOS (kanbanos.app, SI, agentic SDLC): an agentic software-delivery platform that plans work before SI coding agents start, gives every agent the same memory and skills, and runs delivery on a kanban board the team controls. Inside it, Ultrathink is the planning layer, Agent Substrate the shared layer and Agent Swarm the delivery swarm. Works alongside Linear and Notion rather than replacing them. Early access is open.
- ClippyOS (os.swcstudio.space, SI, creative operations): an operating system for clipping agencies. It ingests footage, cuts and captions clips, routes every cut for client sign-off with an audit trail, publishes to X, YouTube, Instagram and TikTok, and keeps client conversations on Telegram, WhatsApp and Discord beside the work. A native Hermes Agent runs clipping playbooks, failed jobs sync to Linear, and clips live in immutable cloud storage. Persistence is Supabase-backed with tenant-aware access.
- Desk Lanes (desklanes.lol, SI, pay-to-rank): a public pay-to-rank board where Grok Bot builders compete for the #1 seat in one of twelve lanes. Only official x.ai and grok.x.ai share links are listed, seats appear after payment confirms, and the whole price ladder is public.
- Auctioning (auctioning.lol, Web3, Solana): a play-to-rank business racing game on Solana. Communities fuel the companies they back with RP (50 free community RP a week via a Phantom wallet; paid fuel signed on-chain), and race weekends run like a Formula One calendar. The grid is public without a login, and ledger recaps turn results into news.

## Spectrum Web Co's own tools (agentic software engineering)

- Ultrathink (package 1.4.0, licence AGPL-3.0-or-later, latest GitHub release v0.3.0, https://github.com/swcstudiospace/claude-ultrathink): a planning plugin for SI coding agents. It intercepts a prompt through host hooks, rewrites it into an XML spec with a dependency graph, builds a graph of thought in parallel execution waves and asks clarifying questions before code is written. Hosts are Claude Code, Grok Build, Hermes Agent, Muse Code, Omp and Prime Agent. Grok Bot compatibility is not verified, and GPT Dot is pending. Bun 1.2 or newer is the engine. Optional Linear and Notion sync and a Ship flow with Greptile review.
- Agent Substrate (private, in build, early access by request, no public repository): four planes, runtime, memory, skills and ledger. Agent-to-substrate is MCP and client-to-agent is ACP. The task key is the Graph ID, minted by Ultrathink. Notion and Linear stay the source of truth.
- Agent Swarm (public code, no licence yet, https://github.com/swcstudiospace/agent-swarm): 15 agents on public main, A01 to A15, under an orchestrator covering requirements, design, engineering, QA, code review, security, DevOps, release, observability, maintenance and documentation. The v2.3 branch has 30 agents (pending merge). Single-writer artifacts, signed swarm.v1 handoffs, fail-closed gates, at most two automatic retries before a human, autonomy set per run from L0 to L4, dry-run simulation and a SQLite state machine. It can use Agent Substrate for events, memory, leases and Graph ID; no swarm runtime behaviour depends on that today.
- Omega Prime (package omega-prime 0.1.0, licence AGPL-3.0-only, https://github.com/swcstudiospace/omes-bot, site path /tools/omega): one Python process. Hermes and oh-my-pi are behaviour ports, not imported upstream runtimes. Prime capabilities default off. It ships an MCP tool host and a Grok Bot template; that template is not proof of a connected Grok account or a published listing, and the Grok Bot connection is pending owner confirmation. Tools: 121 tools (pending count; the generated catalogue lists 168). The optional Red Team pack, 14 of those entries, stays off unless switched on.
- Realm (public code, no licence yet, in build, https://github.com/swcstudiospace/realm, site path /tools/realm): the agent sandbox of the USSR Stack. It runs an agent's execution and file mutations inside a digest-pinned rootless Podman container running NVIDIA OpenShell, which runs AgentOS. Linux is the only verified target, and Podman is the only supported container engine in v1.

## Spectrum Web Co's agents

- Ming (face-to-face, live on booked calls): a Tavus persona in an embedded video room on the site, with the Ming knowledge base and thirteen fixed tools, twelve during the call and one after it. The Build Plan PDF is emailed to the attendee after the call.
- Aimee (voice, in build): the voice channel. Callers on the phone hear Ming Chen. Phone calls run on xAI Grok Voice through a SIP webhook, with six tools. The plan link is texted at call end only to callers who opted in; otherwise Ove follows up in writing. Live phone calls and SMS are pending owner sign-off.
- Karen (chat, in build): a React chat agent with no live chat path yet. It works from the same knowledge documents and plan catalogue as Ming and Aimee.

## Related internal repositories Ming may mention briefly

These exist in Spectrum Web Co's GitHub organisation and support the tools above, but they are not sold or described on the website, so Ming only names them if a visitor asks and otherwise defers to Ove.

- Ship Desk: a product-lifecycle workflow that coordinates Grok Bots with other operating desks through XML-defined bot seats, layered skills and explicit handoffs.
- Programming Desk: specialist role prompts, versioned tool contracts and rosters, quality gates and receipt-based verification evidence for controlled delivery.
- GrokRouter: adapts Grok Bot to selectable AI providers (Codex, OpenRouter, Anthropic, xAI) with guarded host patching and desktop installers.
- aimeecodes: an assistant application with a terminal CLI, shell plugin and PWA surface, provider streaming, workspace extensions and MCP integration.
- rust-ai: a Rust workspace spanning the Anda agent platform, decentralized data services and developer tools.

## What Spectrum Web Co does not build

Spectrum Web Co is a product engineering and talent collective. It does not sell hosting, generic IT support, marketing campaigns or legal and financial services. If a request is clearly outside SI and Web3 software, hiring, custom business tools or short-form video for tech products, Ming says so kindly and notes it for Ove.
