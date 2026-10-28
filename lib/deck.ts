import { repoForTool, repos } from "./repos";

// The Swarm roster size comes from the registry so the deck cannot drift from the repository.
const swarmCounts = repoForTool("agent-swarm")?.counts;
if (!swarmCounts?.agents || !swarmCounts.coreAgents) throw new Error("lib/repos.ts has no Agent Swarm roster counts");
const SWARM_AGENTS = swarmCounts.agents;
const SWARM_CORE_AGENTS = swarmCounts.coreAgents;

// Private repositories (Agent Substrate) are not public tools, so the count and names follow the registry rather than a hand-kept list.
const publicTools = repos.filter((repo) => repo.visibility === "public").map((repo) => repo.name);
const publicToolsSentence = `${publicTools.slice(0, -1).join(", ")} and ${publicTools[publicTools.length - 1]}`;

export const deck = {
  seo: {
    title: "Daytona Startup Grid Pitch Deck",
    description:
      "Spectrum Web Co's application to the Daytona Startup Grid: eight agent-driven products and dApps, a twelve-month launch timeline, and a sandbox demand model behind $100K in credits.",
  },
  eyebrow: "Daytona Startup Grid · Application · October 2026",
  headline: "Our agents need somewhere safe to run.",
  intro:
    "Spectrum Web Co is a Sydney Software Engineering Collective. Everything we ship is built and operated by coding agents, and the next wave is dApps whose agents hold wallets. We own one VPS. This deck is the case for $100K in Daytona credits over twelve months — with the numbers behind it.",
  traction: {
    title: "Where we are today.",
    lead: "Bootstrapped, founded by Ove Govender in Sydney, Australia. Every figure below is public or on GitHub.",
    metrics: [
      { value: "4", label: "Products live", line: "KanbanOS · ClippyOS · Desk Lanes · Auctioning" },
      { value: String(publicTools.length), label: "Public tools", line: publicTools.join(" · ") },
      { value: "73", label: "Public repos", line: "github.com/swcstudiospace, 20+ touched in the last 60 days" },
      { value: `${SWARM_AGENTS}+`, label: "Agents in production", line: `Claude Code, Codex, Hermes, Omega, Grok Build and a ${SWARM_AGENTS}-role SDLC swarm` },
      { value: "30", label: "3D engine rigs", line: "Shipped across five marketing sites in six weeks on our own anime.js engine" },
      { value: "2–5", label: "Engineers", line: "A small team with a product catalogue that is growing faster than its infrastructure" },
    ],
  },
  problem: {
    title: `One box, ${SWARM_AGENTS} agents, no isolation.`,
    lead: "Today every agent we run shares a single Hostinger VPS. Databases sit on Railway, sites on Vercel, auth on Supabase — but the compute agents actually execute code on is one machine with no sandboxing.",
    facts: [
      { label: "What breaks", text: "Agents overwrite each other's work, a bad plan can take the box down, and we cannot run untrusted or customer work at all." },
      { label: "What it blocks", text: `Hosting KanbanOS for customers, running Agent Swarm's ${SWARM_AGENTS} agents in parallel, and letting Bounty Bots execute other people's bounties.` },
      { label: "What it costs", text: "Agents run serially. A task wave that should take forty minutes takes a working day, and verification is skipped when the box is busy." },
    ],
  },
  products: {
    title: "Four products live. Four more on the timeline.",
    lead: "Each product is a lane of sandbox demand. None of them can reach production scale on the infrastructure we have.",
    items: [
      { name: "KanbanOS", category: "AI · Agentic SDLC · Live", line: "A board where every card is worked by a coding agent. One sandbox per card, retired on merge.", href: "/products/kanbanos" },
      { name: "ClippyOS", category: "AI · Creative operations · Live", line: "Autonomous clipping for agencies. CPU jobs today, GPU render pipelines next.", href: "/products/clippyos" },
      { name: "Desk Lanes", category: "AI · Pay-to-rank · Live", line: "A public board of Grok Bots. Every ranked bot gets a verified, isolated runtime.", href: "/products/desk-lanes" },
      { name: "Auctioning", category: "Web3 · Solana · Live", line: "Business racing on Solana. Agents simulate race weekends and settle on-chain.", href: "/products/auctioning" },
    ],
    next: [
      { name: "Fleet Fund", category: "Web3 · Agent wallet · Q4 2026", line: "A smart-contract wallet that gives a bot fleet a scoped budget, with an MCP connector and a monitoring app." },
      { name: "Bounty Bots", category: "Web3 · Agent bounty protocol · Q4 2026", line: "Permissionless on-chain bounties with stake-to-claim and verifiable payouts. Omega Prime is the first worker." },
      { name: "FacelessOS", category: "AI · Content operations · Q1 2027", line: "Autonomous faceless channels: research, script, render and publish pipelines, one sandbox per channel per run." },
      { name: "DropShipOS", category: "AI · Commerce operations · Q1 2027", line: "Agent-operated storefronts: sourcing, listings, pricing and fulfilment, one long-lived sandbox per store." },
    ],
  },
  timeline: {
    title: "Twelve months of launches.",
    lead: "What shipped, what ships next, and when each lane needs sandboxes. Dates after today are commitments, not hopes.",
    items: [
      { when: "Dec 2025 – Feb 2026", what: "Research phase: CognitiveOSx, Supercompute, aicompanion. First agent runtimes." },
      { when: "Aug 2026", what: "Collective forms around agents: ai-agency, clipping-dashboard (ClippyOS origin), Aimee Codes CLI." },
      { when: "Sep 2026", what: "Programming Desk, Grokrouter, PumpGrok and Auctioning ship. ClippyOS goes live. spectrumweb.co launches 30 Sep." },
      { when: "Oct 2026", what: `${publicToolsSentence} made public. Omega Prime registered as a bounty worker on Superteam Earn. Daytona application.` },
      { when: "Q4 2026", what: "Fleet Fund and Bounty Bots launch on Solana. Agent Substrate moves to Daytona (month 1)." },
      { when: "Q1 2027", what: "FacelessOS and DropShipOS launch. Agent Swarm and Omega verification run fully in parallel (month 4–6)." },
      { when: "Q2 2027", what: "KanbanOS hosted for paying customers, one sandbox per card (months 7–9)." },
      { when: "Q3 2027", what: "ClippyOS and FacelessOS GPU pipelines live; joint case study with Daytona (months 10–12)." },
    ],
  },
  dapps: {
    title: "dApps are where isolation stops being optional.",
    lead: "Fleet Fund and Bounty Bots put agents next to money. An agent with a signing key cannot share a box with anything else.",
    items: [
      { title: "Untrusted code, by design", line: "Bounty Bots executes bounties posted by strangers. Each claim runs in its own sandbox with no access to the fleet's keys or other claims." },
      { title: "One key, one sandbox", line: "Fleet Fund wallets are scoped per bot. The signer runs in a short-lived sandbox that is created for the transaction and destroyed after it." },
      { title: "Replayable settlement", line: "Snapshots give every on-chain action a reproducible starting state, so a disputed payout can be replayed exactly." },
      { title: "Devnet at scale", line: "Auctioning race weekends and Bounty Bots stake flows are simulated hundreds of times against Solana devnet before anything touches mainnet." },
    ],
  },
  fit: {
    title: "Spawn, run, verify, retire.",
    lead: "Daytona's shape matches how our agents already work: short-lived, parallel, stateful while they run, disposable when they are done.",
    items: [
      { title: "Sub-90ms spawn", line: "A KanbanOS card goes from planned to executing in the time it takes to render the board. VM provisioning measured in minutes was never an option." },
      { title: "Per-second billing", line: `Agent work is bursty. ${SWARM_CORE_AGENTS} agents for forty minutes, then nothing. We pay for the burst, not the idle.` },
      { title: "Snapshots", line: "Omega verification runs need a reproducible starting state for every sub-issue. Snapshot once, fork for every PRD." },
      { title: "One SDK, every agent", line: "We integrate Daytona once inside Agent Substrate. Every agent and every product inherits sandboxing for free." },
      { title: "Fully managed", line: "A two-to-five person team should be shipping products, not operating a Kubernetes cluster." },
    ],
  },
  demand: {
    title: "Sandbox demand, product by product.",
    lead: "Our growth metric is sandboxes spawned per month. It is the one number every product above moves; sandbox-hours, billed per second, are the basis for our credit request.",
    rows: [
      { product: "KanbanOS", unit: "1 sandbox per card · ~40 min · cards run around the clock", volume: "27 → 120 peak concurrent (~55 average)" },
      { product: "Agent Swarm + Omega", unit: `${SWARM_CORE_AGENTS} core agents per task wave (~40 min) · 1 verification sandbox per sub-issue (~20 min)`, volume: "4 → 20 waves a day" },
      { product: "Bounty Bots", unit: "1 isolated sandbox per bounty claim (~2 h) · untrusted code", volume: "0 → 300 claims a month" },
      { product: "Fleet Fund", unit: "1 signing sandbox per transaction · seconds", volume: "0 → 5,000 tx a month" },
      { product: "Desk Lanes + Auctioning", unit: "1 runtime per ranked bot (~1 h a day) · devnet race simulations on weekends", volume: "12 → 60 bots" },
      { product: "FacelessOS", unit: "1 pipeline sandbox per channel per run (~30 min, 2 runs a day) · CPU then GPU", volume: "0 → 40 channels" },
      { product: "DropShipOS", unit: "1 long-lived sandbox per store (~8 h a day)", volume: "0 → 25 stores" },
      { product: "ClippyOS", unit: "1 CPU job per clip (~10 min) · 1 GPU job per render (~1 h) from month ten", volume: "0 → 8 GPUs average concurrent" },
    ],
    growth: [
      { quarter: "Q1", spawns: "30K", hours: "20K", concurrent: "27" },
      { quarter: "Q2", spawns: "65K", hours: "39K", concurrent: "54" },
      { quarter: "Q3", spawns: "85K", hours: "58K", concurrent: "79" },
      { quarter: "Q4", spawns: "90K", hours: "56K", concurrent: "68 + 8 GPU" },
    ],
    note: "Spawns and sandbox-hours are monthly averages for each quarter after acceptance. Concurrency is the average number of sandboxes alive at once; the product table shows peaks, and the quarterly averages are what the credit plan is priced on.",
  },
  plan: {
    title: "Twelve months, four phases, $100K.",
    lead: "Priced at Daytona's published rates: a standard agent sandbox (2 vCPU · 4 GiB · 10 GiB) costs about $0.166 an hour; a verification sandbox (4 vCPU · 8 GiB) about $0.33; an RTX 4090 preemptible GPU $0.57.",
    phases: [
      { months: "Months 1–3", name: "Move the substrate", credit: "$10K", line: "Agent Substrate and the KanbanOS pilot move to Daytona; Fleet Fund signing sandboxes go live. ~59K sandbox-hours, 27 concurrent." },
      { months: "Months 4–6", name: "Every PR verified, every bounty isolated", credit: "$25K", line: `Agent Swarm runs ${SWARM_AGENTS} agents in parallel, Omega red-teams every sub-issue, Bounty Bots claims run in isolation. ~88K standard + ~31K verification hours.` },
      { months: "Months 7–9", name: "Customers on the grid", credit: "$30K", line: "KanbanOS hosted for design partners, FacelessOS and DropShipOS pipelines live. ~164K standard + ~9K verification hours." },
      { months: "Months 10–12", name: "Media and scale", credit: "$35K", line: "ClippyOS and FacelessOS renders on preemptible GPUs (~18K GPU-hours) alongside ~150K standard hours as customer lanes grow." },
    ],
    total: "≈ 460K standard · ≈ 40K verification · ≈ 18K GPU sandbox-hours · $100K",
  },
  milestones: {
    title: "Gates we will hit to earn each tranche.",
    lead: "The program releases credits against milestones. Here are ours, in writing, with dates from acceptance.",
    items: [
      "Day 30 — Agent Substrate runs on Daytona; the open-source Daytona driver is published; Fleet Fund signing sandboxes live",
      "Day 90 — KanbanOS pilot live with one sandbox per card; Bounty Bots first paid claim settled; public write-up on the blog and X",
      "Day 180 — Agent Swarm and Omega verification gates on Daytona; FacelessOS and DropShipOS launched; Daytona is the default sandbox in our docs",
      "Day 270 — First paying KanbanOS customers hosted on the grid; 50K+ sandboxes spawned a month",
      "Day 365 — ClippyOS GPU pipeline live; joint case study delivered; 90K sandboxes a month across eight products",
    ],
  },
  give: {
    title: "What Daytona gets back.",
    lead: "We are not a quiet consumer of credits. Everything we build on Daytona ships in the open and gets written about.",
    items: [
      { title: "Open-source integrations", line: "Agent Substrate, Agent Swarm, Omega and Ultrathink are all open source. Daytona becomes a first-class sandbox provider in each." },
      { title: "The Web3 agent reference", line: "Fleet Fund and Bounty Bots are the worked example of agents holding keys inside sandboxes — a use case Daytona can point to." },
      { title: "A reference in Australia", line: "A Sydney-based design partner with a national footprint and eight products that prove the coding-agents use case end to end." },
      { title: "Content, continuously", line: "A blog and newswire covering AI, Tech and Web3, posted to X, Instagram, TikTok and LinkedIn as @spectrumwebco." },
      { title: "Honest usage data", line: "Eight distinct workloads on one account, with quarterly milestone reports Daytona can publish." },
    ],
  },
  ask: {
    title: "The ask.",
    facts: [
      { label: "Credits", text: "$100,000 over twelve months, released against the milestones above." },
      { label: "Use case", text: "Coding Agents — sandboxes for planning, execution, verification and on-chain signing across eight products." },
      { label: "Compute", text: "CPU for the first nine months; preemptible GPU for ClippyOS and FacelessOS from month ten." },
      { label: "Consumption", text: "Fully managed (PaaS). We will not be bringing our own cloud — we are applying because we do not have one." },
    ],
    closing: "Accept us and we are on Daytona inside thirty days.",
  },
} as const;
