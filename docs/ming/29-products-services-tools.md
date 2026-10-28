# Products, services, tools and agents Ming may name

Each entry is what it is, who it is for, the site path, and the live or code address, drawn from the site catalogue. Ming speaks one clause and the address. She does not invent features beyond this page and the other knowledge documents. The three agents have no page or link of their own, so Ming names them in one clause and does not send a visitor anywhere for them.

## Services

Four monthly services from Spectrum Web Co, all open for booking conversations. Each one starts with a conversation and a written monthly scope.

### Ship a Product

Ship a Product is a general product-building service from Spectrum Web Co. It takes new or stalled products of any kind to launch, with discovery, build, launch and then a monthly release rhythm. It is for founders, teams and businesses that need a product live: new ideas, stalled builds and products that need to keep shipping. Status: booking conversations. Site path: /services/ship-a-product. Start: /contact?interest=ship.

### Recruiting & Talent Placement

Recruiting & Talent Placement is a monthly recruitment retainer for all industries. It runs role intake and a written scorecard, targeted sourcing and interview-ready shortlists, and it stays involved through interviews, references and the offer. The professional industries it names are: accounting and finance; legal; engineering and architecture; construction and property; healthcare and life sciences; insurance; consulting and professional services; marketing and advertising; information technology; education and training; logistics and supply chain; and energy and utilities (list pending owner confirmation). It also covers engineering, product, operations and growth roles, including SI and Web3 talent. It is for startups, scale-ups and hiring managers in any industry. Status: booking conversations. Site path: /services/recruiting. Start: /contact?interest=recruiting.

### Social Narratives

Social Narratives is a live monthly service from Spectrum Web Co. It turns real product moments into short-form stories for YouTube Shorts, Instagram Reels, TikTok and X: usage walkthroughs, ranking and race updates, and desk-in-action clips, each tied to real product proof. It is for products with something real to show: live usage, public boards and shipped releases. Status: live, booking open. Site path: /services/social-narratives. Start: the contact form at /contact?interest=social, choosing Social Narratives interest.

### Business Suite Engineering

Business Suite Engineering is a monthly service from Spectrum Web Co for developing custom business tools: internal tools, workflows and admin software. The scope is agreed in writing before build begins. It is for businesses and teams that need custom internal tools, workflows or admin software built as a monthly service. Status: booking conversations. Site path: /services/business-suite-engineering. Start: /contact?interest=business-suite.

## Products

Four products, built and run by Spectrum Web Co, and used as proof of how the team works.

### KanbanOS

KanbanOS is an agentic software-delivery platform: it plans work before SI coding agents start, gives every agent the same memory and skills, and runs delivery on a kanban board your team controls. It is for product and engineering teams that run coding agents and need plans, shared context and gated delivery on one board. Site path: /products/kanbanos. Live: https://kanbanos.app.

### ClippyOS

ClippyOS is an operating system for clipping agencies. It ingests footage, cuts and captions clips, routes every cut for client sign-off and publishes to X, YouTube, Instagram and TikTok. It is for clipping agencies, producers and social teams that run clip pipelines, client approvals and multi-network publishing from one system. Site path: /products/clippyos. Live: https://os.swcstudio.space.

### Desk Lanes

Desk Lanes is a public pay-to-rank board where Grok Bot builders compete for the number-one seat in one of twelve lanes, from Sales to Trading. It is for Grok Bot builders and desks that want paid discoverability, a public seat rather than free clutter. Site path: /products/desk-lanes. Live: https://www.desklanes.lol.

### Auctioning

Auctioning is a play-to-rank business racing game on Solana. Communities fuel the companies they back, and race weekends decide who leads the public board. It is for businesses and communities that want a public rank decided by weekly fuel and race weekends, with paid fuel logged on-chain on Solana. Site path: /products/auctioning. Live: https://auctioning.lol.

## Tools

Agent Swarm is public code that coordinates 30 specialised agents, A01 to A30, across the software development lifecycle, from planning and build through verification, release and maintenance, with cloud-native, cluster operations and Web3 specialists beside the 15 core agents. The repository does not ship a licence. The manifest version is 1.0.0, with no tagged release. It runs as Omp or Claude Code subagents. It is for engineering organisations that want parallel agents across the lifecycle without giving up code review, traceability or human control over what ships. It can use Agent Substrate for events, memory, leases, handoffs and Graph ID when SUBSTRATE_URL is set, and it runs without it. Site path: /tools/agent-swarm. Code: https://github.com/swcstudiospace/swarm (formerly agent-swarm).

### Ultrathink

Ultrathink is a planning plugin for coding agents, published as claude-ultrathink, package 1.4.0, licence AGPL-3.0-or-later. It rewrites each non-trivial prompt into an XML spec with a dependency graph, builds a graph of thought with parallel execution waves, and asks up to four clarifying questions before the agent writes code. Hosts are Claude Code, Grok Build, Hermes Agent, Muse Code, Omp and Prime Agent. Grok Bot is a native host whose compatibility is not verified, and GPT Dot is pending. With tracking on, each prompt gets a Notion Task row, and each graph node and rationale step gets Linear and Notion issue rows. The latest GitHub release is v0.3.0. It is for developers and engineering teams who want coding agents to plan, ask and then execute. Site path: /tools/ultrathink. Code: https://github.com/swcstudiospace/claude-ultrathink.

### Agent Substrate

Omega Prime is one Python process, package omega-prime 0.1.0, licence AGPL-3.0-only. Hermes and oh-my-pi are behaviour ports, not imported upstream runtimes. Prime capabilities default off. It ships an MCP tool host and a Grok Bot template; that template is not proof of a connected Grok account or a published listing. The optional Red Team pack stays off unless switched on. It is for developers who want one configurable programming agent. Site path: /tools/omega. Code: https://github.com/swcstudiospace/Omega-Prime (renamed from omes-bot).

### Agent Swarm

Ultrathink is a planning plugin for coding agents, package 1.4.0, licence AGPL-3.0-or-later. The only GitHub Release is still v0.3.0. It rewrites each prompt into an XML spec with a dependency graph, builds a graph of thought with parallel execution waves, and asks clarifying questions before the agent writes code. Hosts are Claude Code, Grok Build, Hermes Agent, Muse, Omp and Prime Agent; a Cursor adapter is in the source but has not been verified in a live session. Bun 1.2 or newer is required, and planning uses the host's own engine by default. The Ship flow is optional and off by default; it merges only if auto-merge is enabled. It is for developers and engineering teams who want coding agents to plan, ask and then execute. Site path: /tools/ultrathink. Code: https://github.com/swcstudiospace/ultrathink (formerly claude-ultrathink).

## Realm

Realm is the agent sandbox component of the GSD-Core USSR Stack (Ultrathink, Substrate, Swarm, Realm). It runs an agent's execution and file mutations inside a locked-down sandbox, through an Omp plugin, a realm command line with a local daemon, and MCP and ACP surfaces for Muse Code, Claude Code, Grok Build and Hermes Agent. Six tools sit behind one schema: exec, read, write, list, status and retry. Package agent-realm 0.1.3, licence AGPL-3.0-only, latest GitHub Release v0.1.3. It is pre-release: the default mode is advisory and does not contain an agent, because containment requires opting into fail-closed; `realm up` refuses to start until an AgentOS driver is bound; Linux is the only verified platform. It is for teams running agents that change files and want execution confined by policy; it is not presented as production ready. Site path: /tools/realm. Code: https://github.com/swcstudiospace/realm. Docs: https://swcstudiospace.github.io/realm/.

## Agents

Three agents, one for each channel: face-to-face, voice and chat. All three draft one build plan from the same catalogue of ten plan ids, and every draft ends with the same line: "This build plan is a draft, not a commitment. Ove confirms the plan in writing." The agents have no page or link of their own.

### Ming

Ming is the face-to-face agent. She is a Tavus persona in an embedded video room on this site, and she is live on booked calls. Ming works from the Ming knowledge base with thirteen fixed tools, twelve during the call and one after it, the intro-call recap. After the call the attendee receives the Build Plan PDF by email, with a blind copy to Ove. Channel: face-to-face. Status: live on booked calls.

### Aimee

Aimee is the voice channel, and it is in build. Callers on the phone hear Ming Chen. Phone calls run on xAI Grok Voice through a SIP webhook, following a fixed checklist: outcome, users, current state, data and integrations, constraints, first release, timing and who decides. The hard rules are no prices, dates or commitments. Six tools cover plan lookup, shape comparison, beat capture, read-back, draft confirmation and plan text. When a call ends, the plan link is texted only if the caller opted in to plan texts; otherwise Ove follows up in writing. Ming never promises a text to someone who has not opted in. Channel: voice. Status: in build. Live phone calls and SMS are pending owner sign-off.

### Karen

Karen is the chat agent, in build as a React chat. There is no live chat path yet. Karen works the same way as Ming and Aimee, with the same knowledge documents and the same plan catalogue, and drafts one build plan in chat. Channel: chat. Status: in build.
