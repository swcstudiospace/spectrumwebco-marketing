export const deck = {
  seo: {
    title: "Daytona Startup Grid Pitch Deck",
    description:
      "Spectrum Web Co's application to the Daytona Startup Grid: four agent-driven products, one Sydney collective, and a 12-month plan for $100K in sandbox credits.",
  },
  eyebrow: "Daytona Startup Grid · Application",
  headline: "Our agents need somewhere safe to run.",
  intro:
    "Spectrum Web Co is a Sydney Software Engineering Collective. Every product we ship is driven by coding agents, and every one of those agents needs an isolated sandbox. We own one VPS. This deck is the case for $100K in Daytona credits over twelve months.",
  who: {
    title: "A collective that ships with agents, not just for them.",
    lead: "Founded by Ove Govender in Sydney, Australia. Bootstrapped. A core team of two to five engineers running fifteen-plus specialised agents across every product.",
    facts: [
      "SI and Web3 software, sold as monthly services",
      "Four live products of our own and four open-source agent tools",
      "Agents already in production: Claude Code, Codex, Hermes, Omega Prime, Grok Build",
      "Aim: Australia's premier Software Engineering Collective",
    ],
  },
  problem: {
    title: "One box, five agents, no isolation.",
    lead: "Today every agent we run shares a single Hostinger VPS. Databases sit on Railway, sites on Vercel, auth on Supabase — but the compute agents actually execute code on is one machine with no sandboxing.",
    facts: [
      { label: "What breaks", text: "Agents overwrite each other's work, a bad plan can take the box down, and we cannot run untrusted or customer work at all." },
      { label: "What it blocks", text: "Hosting KanbanOS for customers, running Agent Swarm's fifteen agents in parallel, and paying out Bounty Bots on verified work." },
      { label: "What we have tried", text: "Local containers via cua and herdr. They isolate, but they do not spawn in milliseconds, snapshot, or scale past one machine." },
    ],
  },
  products: {
    title: "Four product lanes. All of them agent-driven.",
    lead: "Each product is a lane of sandbox demand. None of them can reach production scale on the infrastructure we have.",
    items: [
      { name: "KanbanOS", category: "SI · Agentic SDLC", line: "A board where every card is worked by a coding agent. One sandbox per card, retired on merge.", href: "/products/kanbanos" },
      { name: "ClippyOS", category: "SI · Creative operations", line: "Autonomous clipping for agencies. CPU jobs today, GPU render pipelines next.", href: "/products/clippyos" },
      { name: "Desk Lanes", category: "SI · Pay-to-rank", line: "A public board of Grok Bots. Every ranked bot gets a verified, isolated runtime.", href: "/products/desk-lanes" },
      { name: "Auctioning", category: "Web3 · Solana", line: "Business racing on Solana. Agents simulate race weekends and settle on-chain.", href: "/products/auctioning" },
    ],
    tools: [
      { name: "Agent Swarm", line: "15 agents, signed hand-offs, fail-closed gates", href: "/tools/agent-swarm" },
      { name: "Agent Substrate", line: "Shared memory, synced skills, a sandbox per agent", href: "/tools/agent-substrate" },
      { name: "Omega Prime", line: "Hermes and oh-my-pi behaviour ports, Prime off by default", href: "/tools/omega" },
      { name: "Ultrathink", line: "Graph-of-thought planning before a line is written", href: "/tools/ultrathink" },
    ],
  },
  fit: {
    title: "Spawn, run, verify, retire.",
    lead: "Daytona's shape matches how our agents already work: short-lived, parallel, stateful while they run, disposable when they are done.",
    items: [
      { title: "Sub-90ms spawn", line: "A KanbanOS card goes from planned to executing in the time it takes to render the board. VM provisioning measured in minutes was never an option." },
      { title: "Per-second billing", line: "Agent work is bursty. Fifteen agents for forty minutes, then nothing. We pay for the burst, not the idle." },
      { title: "Snapshots", line: "Omega Prime verification runs need a reproducible starting state for every sub-issue. Snapshot once, fork for every PRD." },
      { title: "One SDK, every agent", line: "We integrate Daytona once inside Agent Substrate. Every agent in the roster inherits sandboxing for free." },
      { title: "Fully managed", line: "A two-to-five person team should be shipping products, not operating a Kubernetes cluster." },
    ],
  },
  plan: {
    title: "Twelve months, four phases, $100K.",
    lead: "Priced at Daytona's published rates: a standard agent sandbox (2 vCPU · 4 GiB · 10 GiB) costs about $0.166 an hour; a verification sandbox (4 vCPU · 8 GiB) about $0.33; an RTX 4090 preemptible GPU $0.57.",
    phases: [
      { months: "Months 1–3", name: "Move the substrate", credit: "$10K", line: "Agent Substrate and the KanbanOS pilot move to Daytona. About 60K sandbox-hours — 27 sandboxes running around the clock." },
      { months: "Months 4–6", name: "Every PR verified", credit: "$25K", line: "Agent Swarm's fifteen agents run in parallel; Omega Prime red-teams every sub-issue in its own verification sandbox. ~90K standard plus ~30K verification hours." },
      { months: "Months 7–9", name: "Customers on the grid", credit: "$30K", line: "KanbanOS hosted for design partners with one sandbox per card, and Bounty Bots working untrusted bounties in isolation. ~180K sandbox-hours." },
      { months: "Months 10–12", name: "Media and scale", credit: "$35K", line: "ClippyOS clip pipelines on preemptible GPUs (~25K GPU-hours) alongside ~125K standard hours as customer lanes grow." },
    ],
    total: "≈ 500K sandbox-hours · ≈ 25K GPU-hours · $100K",
  },
  milestones: {
    title: "Gates we will hit to earn each tranche.",
    lead: "The program releases credits against milestones. Here are ours, in writing, with dates from acceptance.",
    items: [
      "Day 30 — Agent Substrate runs on Daytona; the open-source Daytona driver is published",
      "Day 90 — KanbanOS pilot live with one sandbox per card; public write-up on the blog and X",
      "Day 180 — Agent Swarm and Omega Prime verification gates run on Daytona; Daytona is the default sandbox in our docs",
      "Day 270 — First paying KanbanOS customers hosted on the grid",
      "Day 365 — ClippyOS GPU pipeline live; joint case study delivered",
    ],
  },
  give: {
    title: "What Daytona gets back.",
    lead: "We are not a quiet consumer of credits. Everything we build on Daytona ships in the open and gets written about.",
    items: [
      { title: "Integrations in the open", line: "Omega Prime and Ultrathink are open source under AGPL. Agent Swarm's code is public on GitHub with no licence, and Agent Substrate is in early access. Daytona becomes a first-class sandbox provider in each." },
      { title: "A reference in Australia", line: "A Sydney-based design partner with a national footprint and a product catalogue that proves the coding-agents use case end to end." },
      { title: "Content, continuously", line: "A blog and newswire that cover SI, Tech and Web3, posted to X, Instagram, TikTok and LinkedIn as @spectrumwebco." },
      { title: "Honest usage data", line: "Four distinct workloads — SDLC, verification, customer hosting, media — on one account, with milestone reports you can publish." },
    ],
  },
  ask: {
    title: "The ask.",
    facts: [
      { label: "Credits", text: "$100,000 over twelve months, released against the milestones above." },
      { label: "Use case", text: "Coding Agents — sandboxes for planning, execution and verification across four products." },
      { label: "Compute", text: "CPU for the first nine months; preemptible GPU for ClippyOS from month ten." },
      { label: "Consumption", text: "Fully managed (PaaS). We will not be bringing our own cloud — we are applying because we do not have one." },
    ],
    closing: "Accept us and we are on Daytona inside thirty days.",
  },
} as const;
