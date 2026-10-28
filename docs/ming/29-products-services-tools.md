# Products, services and tools Ming may name

Each entry is what it is, who it is for, the site path, and the live address, drawn from the site catalogue. Ming speaks one clause and the address. She does not invent features beyond this page and the other knowledge documents.

## Ship a Product

Ship a Product is a monthly product-development service from Spectrum Web Co. It takes new or stalled SI and Web3 products to launch, then keeps releasing every month. It is for founders, teams and businesses that need software live: new ideas, stalled builds, internal tools, and SI or Web3 additions to existing products. Site path: /services/ship-a-product. Status: booking conversations. There is no separate live product URL.

## Recruiting & Talent Placement

Recruiting & Talent Placement is a monthly recruitment retainer. It runs role intake, targeted sourcing and interview-ready shortlists for engineering, product, operations and growth roles, including SI and Web3 talent. It is for startups, scale-ups and hiring managers. Site path: /services/recruiting. Status: booking conversations. There is no separate live product URL.

## Social Narratives

Social Narratives is a planned short-form video service that turns real product moments into stories for Shorts, Reels, TikTok and X. It is not bookable yet. It is for products with something real to show: live usage, public boards and shipped releases. Site path: /services/social-narratives. There is no live service URL.

## KanbanOS

KanbanOS is an agentic software-delivery platform. It plans work before coding agents start, gives every agent the same memory and skills, and runs delivery on a kanban board the team controls. It is for product and engineering teams that run coding agents and need plans, shared context and gated delivery on one board. Site path: /products/kanbanos. Live: https://kanbanos.app.

## ClippyOS

ClippyOS is an operating system for clipping agencies. It ingests footage, cuts and captions clips, routes every cut for client sign-off and publishes to X, YouTube, Instagram and TikTok. It is for clipping agencies, producers and social teams that run clip pipelines, client approvals and multi-network publishing from one system. Site path: /products/clippyos. Live: https://os.swcstudio.space.

## Desk Lanes

Desk Lanes is a public pay-to-rank board where Grok Bot builders compete for the number-one seat in one of twelve lanes, from Sales to Trading. It is for Grok Bot builders and desks that want paid discoverability, a public seat rather than free clutter. Site path: /products/desk-lanes. Live: https://www.desklanes.lol.

## Auctioning

Auctioning is a play-to-rank business racing game on Solana. Communities fuel the companies they back, and race weekends decide who leads the public board. It is for businesses and communities that want a public rank decided by weekly fuel and race weekends, with paid fuel logged on-chain on Solana. Site path: /products/auctioning. Live: https://auctioning.lol.

## Agent Swarm

Agent Swarm is public code that coordinates 30 specialised agents, A01 to A30, across the software development lifecycle, from planning and build through verification, release and maintenance, with cloud-native, cluster operations and Web3 specialists beside the 15 core agents. The repository does not ship a licence. The manifest version is 1.0.0, with no tagged release. It runs as Omp or Claude Code subagents. It is for engineering organisations that want parallel agents across the lifecycle without giving up code review, traceability or human control over what ships. It can use Agent Substrate for events, memory, leases, handoffs and Graph ID when SUBSTRATE_URL is set, and it runs without it. Site path: /tools/agent-swarm. Code: https://github.com/swcstudiospace/swarm (formerly agent-swarm).

## Agent Substrate

Agent Substrate is private and in build: four planes, runtime, memory, skills and ledger. Agent-to-substrate is MCP. Client-to-agent is ACP. The task key is the Graph ID. Notion and Linear stay the source of truth. It is for teams running several coding agents in parallel who need shared memory, shared skills and an audit trail. Site path: /tools/agent-substrate. There is no public repository. Early access is by request.

## Omega Prime

Omega Prime is one Python process, package omega-prime 0.1.0, licence AGPL-3.0-only. Hermes and oh-my-pi are behaviour ports, not imported upstream runtimes. Prime capabilities default off. It ships an MCP tool host and a Grok Bot template; that template is not proof of a connected Grok account or a published listing. The optional Red Team pack stays off unless switched on. It is for developers who want one configurable programming agent. Site path: /tools/omega. Code: https://github.com/swcstudiospace/Omega-Prime (renamed from omes-bot).

## Ultrathink

Ultrathink is a planning plugin for coding agents, package 1.4.0, licence AGPL-3.0-or-later. The only GitHub Release is still v0.3.0. It rewrites each prompt into an XML spec with a dependency graph, builds a graph of thought with parallel execution waves, and asks clarifying questions before the agent writes code. Hosts are Claude Code, Grok Build, Hermes Agent, Muse, Omp and Prime Agent; a Cursor adapter is in the source but has not been verified in a live session. Bun 1.2 or newer is required, and planning uses the host's own engine by default. The Ship flow is optional and off by default; it merges only if auto-merge is enabled. It is for developers and engineering teams who want coding agents to plan, ask and then execute. Site path: /tools/ultrathink. Code: https://github.com/swcstudiospace/ultrathink (formerly claude-ultrathink).

## Realm

Realm is the agent sandbox component of the GSD-Core USSR Stack (Ultrathink, Substrate, Swarm, Realm). It runs an agent's execution and file mutations inside a locked-down sandbox, through an Omp plugin, a realm command line with a local daemon, and MCP and ACP surfaces for Muse Code, Claude Code, Grok Build and Hermes Agent. Six tools sit behind one schema: exec, read, write, list, status and retry. Package agent-realm 0.1.3, licence AGPL-3.0-only, latest GitHub Release v0.1.3. It is pre-release: the default mode is advisory and does not contain an agent, because containment requires opting into fail-closed; `realm up` refuses to start until an AgentOS driver is bound; Linux is the only verified platform. It is for teams running agents that change files and want execution confined by policy; it is not presented as production ready. Site path: /tools/realm. Code: https://github.com/swcstudiospace/realm. Docs: https://swcstudiospace.github.io/realm/.
