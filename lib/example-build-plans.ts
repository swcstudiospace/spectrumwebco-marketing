// Client-readable example build plans for the products and tools the site
// already names. Visitor strings are paraphrased from lib/content.ts,
// docs/ming/29-products-services-tools.md, lib/ming-plans.ts and
// lib/ming-plan-flows.ts. Commercial figures stay on the public site and out
// of the meeting. Services in doc 29 are not products and are not in this list.

import { isPublicRepo, repoForTool, repoLicenceClause, repoUrl } from "./repos";

export type ExampleBuildPlan = {
  id: string;
  name: string;
  catalogueIds: readonly string[];
  outcome: string;
  audience: string;
  goals: readonly string[];
  inScope: readonly string[];
  outOfScope: readonly string[];
  sequence: readonly { title: string; detail: string }[];
  deliverables: readonly string[];
  acceptance: readonly string[];
  clientInputs: readonly string[];
  risks: readonly { risk: string; mitigation: string }[];
  assumptions: readonly string[];
  openDecisions: readonly string[];
  definitionOfDone: string;
  sources: readonly string[];
};

const BOUNDARY =
  "This example is a draft, not a commitment. Ove confirms the shape, commercial terms, delivery arrangements and staffing in writing.";

const COMMERCIAL =
  "Commercial terms, timing and staffing are absent from this example and stay with Ove in writing.";

const SITE = "lib/content.ts";
const NAMES = "docs/ming/29-products-services-tools.md";
const CATALOGUE = "lib/ming-plans.ts";
const FLOWS = "lib/ming-plan-flows.ts";

// Repository URLs, versions, licences and roster sizes come from the registry so a rename, release or
// roster change reaches every plan instead of leaving a stale claim in this file.
function required<T>(value: T | null | undefined, what: string): T {
  if (value == null) throw new Error(`lib/repos.ts has no ${what}`);
  return value;
}

function publicRepo(toolSlug: string) {
  const repo = required(repoForTool(toolSlug), `repository for /tools/${toolSlug}`);
  if (!isPublicRepo(repo)) throw new Error(`lib/repos.ts lists ${repo.name} as private`);
  return { repo, url: required(repoUrl(repo), `public URL for ${repo.name}`) };
}

function sentenceList(items: readonly string[], conjunction: "and" | "or"): string {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${conjunction} ${items[items.length - 1]}`;
}

// Every registry lookup lives inside buildExamplePlans(), never at module
// scope, so importing this module cannot throw on registry drift (WR-02).
// The first data access fails loudly instead.
function buildExamplePlans(): readonly ExampleBuildPlan[] {
  const SWARM = publicRepo("swarm");
  const OMEGA = publicRepo("omega");
  const ULTRATHINK = publicRepo("ultrathink");
  const SWARM_AGENTS = required(SWARM.repo.counts.agents, "Swarm agent count");
  // publicRepo() refuses a private entry, so "public on GitHub" holds by construction; the licence clause follows the registry.
  const SWARM_LICENCE_CLAUSE = repoLicenceClause(SWARM.repo);
  const SWARM_RUNTIMES = sentenceList(SWARM.repo.hosts, "or");
  const OMEGA_FORMER_NAMES = OMEGA.repo.github.formerNames.join(", ");
  const ULTRATHINK_FORMER_NAMES = ULTRATHINK.repo.github.formerNames.join(", ");
  const ULTRATHINK_VERSION = required(ULTRATHINK.repo.version, "Ultrathink version").value;
  const ULTRATHINK_LICENCE = required(ULTRATHINK.repo.license, "Ultrathink licence").spdx;
  const ULTRATHINK_RELEASE = required(ULTRATHINK.repo.release, "Ultrathink release");
  const ULTRATHINK_HOSTS = sentenceList(ULTRATHINK.repo.hosts, "or");
  const ULTRATHINK_PLATFORMS = sentenceList(ULTRATHINK.repo.platforms, "and");

  return [
  {
    id: "kanbanos",
    name: "KanbanOS",
    catalogueIds: ["kanbanos"],
    outcome:
      "An agentic software-delivery platform that plans work before coding agents start, gives every agent the same memory and skills, and runs delivery on a kanban board the team controls.",
    audience:
      "Product and engineering teams that run coding agents and need plans, shared context and gated delivery on one board they control.",
    goals: [
      "Planning injected into the agents a team already runs",
      `A ${SWARM_AGENTS}-agent SDLC swarm with fail-closed gates`,
      "A kanban board agents can move, with people keeping irreversible calls",
    ],
    inScope: [
      "A graph-of-thought brief and one Graph ID that follows the work across the KanbanOS board, Linear and Notion",
      "Shared memory, skills and a ledger through Substrate, over MCP and ACP",
      `${SWARM_AGENTS} specialised agents from scoping to verification, with fail-closed gates on every handoff`,
      "A board where agents claim and move cards, and a person approves the merge and the release",
    ],
    outOfScope: [
      "KanbanOS does not replace Linear or Notion. It works alongside them.",
      "A missing plan does not lock a run: planning fails open.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Plan", detail: "A plain ask becomes a graph-of-thought brief with one Graph ID, before code is written." },
      { title: "Share context", detail: "Substrate gives every runtime the same memory, skills and ledger." },
      { title: "Run the swarm", detail: "Specialists work the lifecycle in parallel, and a handoff without a verdict does not advance." },
      { title: "Ship", detail: "The ship loop opens a pull request and drives review. A person approves the merge." },
    ],
    deliverables: [
      "Early access at https://kanbanos.app",
      "One Graph ID across the board, Linear and Notion",
      "A board a person can operate, with claimed cards visible",
    ],
    acceptance: [
      "A visitor can open https://kanbanos.app",
      "The public page states that KanbanOS does not replace Linear or Notion",
      "The public page states that people keep the merge and the release",
    ],
    clientInputs: ["The coding agents the team already runs, such as Claude Code, Grok Build or Hermes Agent."],
    risks: [
      {
        risk: "Uncertain agent work could be treated as finished.",
        mitigation: "Every handoff is a fail-closed gate, and a person keeps the merge.",
      },
    ],
    assumptions: [
      "KanbanOS works with the coding agents a team already runs rather than replacing them.",
      "Built by Spectrum Web Co in Sydney.",
    ],
    openDecisions: [COMMERCIAL],
    definitionOfDone:
      "Early access is open at https://kanbanos.app. Teams join as each layer comes online: planning, the shared substrate, the SDLC swarm and the board.",
    sources: [SITE, NAMES],
  },
  {
    id: "clippyos",
    name: "ClippyOS",
    catalogueIds: ["clippyos"],
    outcome:
      "An operating system for clipping agencies that ingests footage, cuts and captions clips, routes every cut for client sign-off, and publishes to X, YouTube, Instagram and TikTok.",
    audience:
      "Clipping agencies, producers and social teams that run clip pipelines, client approvals and multi-network publishing from one system.",
    goals: [
      "Command shows the pipeline and what ships next",
      "One Social Machine for X, YouTube, Instagram and TikTok",
      "Nothing public without a recorded sign-off",
    ],
    inScope: [
      "Ingest, caption, render and ship from one system, with a native Hermes agent running clipping playbooks",
      "Failed jobs, renders and agent runs synced to Linear so engineering and operations share one queue",
      "Publishing from a persistent machine inside the system that hibernates instead of being destroyed",
      "Client threads on Telegram, WhatsApp and Discord beside the pipeline stage they refer to",
      "An audit trail of who signed each cut, and an immutable cloud library rather than a single machine disk",
    ],
    outOfScope: [
      "A cut is not published until the client has given explicit sign-off.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Command", detail: "The pipeline by client and stage, and what ships next, on one screen." },
      { title: "Clip", detail: "Footage is ingested, captioned, rendered and queued. Failures land in Linear." },
      { title: "Publish", detail: "Approved clips go out through the Social Machine to the four networks." },
      { title: "Liaise and store", detail: "Client threads sit beside the work, and every clip is stored by its content." },
    ],
    deliverables: [
      "A live system at https://os.swcstudio.space",
      "A sign-off stage before anything is public",
      "An audit trail and a content-addressed clip library",
    ],
    acceptance: [
      "A visitor can open https://os.swcstudio.space",
      "The public page states that a cut is not published without explicit client sign-off",
      "The public page names X, YouTube, Instagram and TikTok as the four networks",
    ],
    clientInputs: ["Footage to ingest, and a client who can sign off a cut before it is public."],
    risks: [
      {
        risk: "A cut could go public without the client agreeing.",
        mitigation: "Sign-off is a stage in the pipeline, and the audit trail records who signed it.",
      },
    ],
    assumptions: ["ClippyOS is a live Spectrum Web Co product for clipping agencies.", "Built by Spectrum Web Co."],
    openDecisions: [COMMERCIAL],
    definitionOfDone: "Live at https://os.swcstudio.space. Access or a walkthrough is requested there.",
    sources: [SITE, NAMES],
  },
  {
    id: "desk-lanes",
    name: "Desk Lanes",
    catalogueIds: ["desk-lanes"],
    outcome:
      "A public pay-to-rank board where Grok Bot builders compete for the number-one seat in one of twelve lanes, from Sales to Trading.",
    audience: "Grok Bot builders and desks that want paid discoverability: a public seat rather than free clutter.",
    goals: [
      "Twelve lanes, one number-one seat each",
      "A public ladder anyone can read",
      "Official x.ai or grok.x.ai bot links only",
    ],
    inScope: [
      "Lanes: Sales, Recruiting, Engineering, Marketing, Operations, Content, Support, Research, Agency, Trading, Personal and Other",
      "A seat appears only after payment confirms, and it links to the official bot rather than hosting it",
      "An outbid seat stays on the board, so the whole ladder stays visible",
      "Forums and chat with a paid seat, and a launch window for early sellers before they pay for a seat",
    ],
    outOfScope: [
      "Screenshots and clones are not accepted.",
      "Desk Lanes does not host the bot. Buyers go to the official share link.",
      "The public site states the opener and the raise step. This example does not repeat those figures.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Pick a lane", detail: "The builder chooses the lane where the bot does its work and pastes an official share link." },
      { title: "Claim a seat", detail: "The seat appears once payment confirms. An empty lane opens at the published opener." },
      { title: "Hold or yield", detail: "The latest raise holds the number-one seat until the next raise. Earlier seats stay listed." },
      { title: "Tell the change", detail: "A change at the top of a lane can feed Social Narratives. The board itself stays the record." },
    ],
    deliverables: [
      "A live board at https://www.desklanes.lol",
      "Twelve public lanes with one number-one seat each",
      "A seat that appears only for an official bot link after payment confirms",
    ],
    acceptance: [
      "A visitor can open https://www.desklanes.lol",
      "The public page names the twelve lanes and refuses screenshots and clones",
      "The public page states that a seat appears only after payment confirms",
    ],
    clientInputs: ["An official x.ai or grok.x.ai share link for a Grok Bot, and a lane that matches the work it does."],
    risks: [
      {
        risk: "A listing could point at a clone or a screenshot instead of the bot.",
        mitigation: "Only official x.ai or grok.x.ai share links are accepted, and the seat appears after payment confirms.",
      },
    ],
    assumptions: ["Desk Lanes is a live Spectrum Web Co board for Grok Bot builders.", "Discovery does not mean hosting."],
    openDecisions: [
      "The opener and the raise step are published on the public site and are not repeated in this example.",
      COMMERCIAL,
    ],
    definitionOfDone: "The board is live at https://www.desklanes.lol. A builder can claim a seat or watch the lanes.",
    sources: [SITE, NAMES],
  },
  {
    id: "auctioning",
    name: "Auctioning",
    catalogueIds: ["auctioning"],
    outcome:
      "A play-to-rank business racing game on Solana. Communities fuel the companies they back, and race weekends decide who leads the public board.",
    audience:
      "Businesses and communities that want a public rank decided by weekly fuel and race weekends, with paid fuel logged on-chain on Solana.",
    goals: [
      "An open catalogue that starts at zero RP, with no inherited rank",
      "A free community RP claim through Phantom, separate from optional paid fuel",
      "Sprints, Grands Prix and a championship, with news written from the ledger",
    ],
    inScope: [
      "Any business can join with a URL. The grid, rankings and calendar are public without a login.",
      "Community RP is claimed through a Phantom wallet, is not money, and never cashes out.",
      "Paid fuel is optional and is signed on Solana. Championship points are tracked apart from RP.",
      "Points go to P1 through P10. A company page shows telemetry, and a stat the ledger has not written stays blank.",
      "A house blog and ledger recaps tell the result from what the ledger recorded.",
    ],
    outOfScope: [
      "Watching the grid does not require a wallet. A wallet is only for fuel.",
      "The public site states the free claim size and the paid fuel step. This example does not repeat those figures.",
      "Results are not invented. A blank stat stays blank.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Join the grid", detail: "A business lists with a URL and starts at zero RP. Nobody inherits rank." },
      { title: "Add fuel", detail: "A community claims free RP through Phantom, or adds optional paid fuel signed on Solana." },
      { title: "Race", detail: "Sprints, Grands Prix and a championship award points separately from RP." },
      { title: "Publish the ledger", detail: "The house blog and ledger recaps tell only what the ledger recorded." },
    ],
    deliverables: [
      "A live grid at https://auctioning.lol",
      "A public board that can be watched without a wallet",
      "On-chain paid fuel, and news that cites the ledger",
    ],
    acceptance: [
      "A visitor can open https://auctioning.lol and see the grid without signing in",
      "The public page states that community RP is not money and never cashes out",
      "The public page states that news is written from the ledger, not invented",
    ],
    clientInputs: ["A business URL to list, if the business wants a place on the grid. A wallet is required only to add fuel."],
    risks: [
      {
        risk: "A result could be told that the ledger did not record.",
        mitigation: "Recaps are written only from the ledger, and a missing stat stays blank.",
      },
    ],
    assumptions: [
      "Auctioning is a live Spectrum Web Co product on Solana.",
      "Paid fuel is logged on-chain. Community fuel is not money.",
    ],
    openDecisions: [
      "The free claim size and the paid fuel step are published on the public site and are not repeated in this example.",
      COMMERCIAL,
    ],
    definitionOfDone: "The grid is live at https://auctioning.lol. A business can enter it, and a spectator can watch without a wallet.",
    sources: [SITE, NAMES],
  },
  {
    id: "swarm",
    name: "Swarm",
    catalogueIds: ["swarm"],
    outcome:
      `A multi-agent system, public on GitHub ${SWARM_LICENCE_CLAUSE}, that coordinates ${SWARM_AGENTS} specialised agents, A01 to A${SWARM_AGENTS}, across planning, build, verification, release, maintenance, cloud-native and cluster operations and Web3 work, with one writer per artifact and a fail-closed gate before anything is promoted.`,
    audience:
      "Engineering organisations that want parallel agents across the software lifecycle without giving up code review, traceability or human control over what ships.",
    goals: [
      "One orchestrator and specialists, each owning one kind of artifact",
      "Validated handovers, and gates that fail closed",
      "A person keeps the merge and the release",
    ],
    inScope: [
      "A brief becomes a task graph. One specialist writes one artifact.",
      "A gate opens only when the result can be proven. A missing verdict is not a promotion.",
      "Autonomy ceilings run from L0 to L4 per action class, and runtime policy can lower them but never raise them.",
      "Failed work gets at most two automatic rework loops, then goes to arbitration and, if still unresolved, to a person.",
      `Agents run as ${SWARM_RUNTIMES} subagents, with task state in an inspectable SQLite state machine.`,
    ],
    outOfScope: [
      "The specialist who wrote an artifact does not override a refused gate.",
      "The orchestrator does not raise how much a specialist is allowed to do on its own.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Brief", detail: "One orchestrator turns a brief into a task graph." },
      { title: "Specialist", detail: "One specialist owns one artifact. Independent work can run in parallel." },
      { title: "Gate", detail: "Nothing is promoted without a verdict. A refused gate stays refused." },
      { title: "Person", detail: "A person keeps the merge, the release, and any call that cannot be undone." },
    ],
    deliverables: [
      `Public on GitHub at ${SWARM.url}, ${SWARM_LICENCE_CLAUSE}`,
      "Architecture documentation, a seven-level validation protocol, and deployment and scalability guides in the repository",
      "A first slice of one brief, one specialist, one artifact and one gate",
    ],
    acceptance: [
      `The repository is public at ${SWARM.url}`,
      "A refused gate is not promoted, including when the verdict is missing",
      "A person, not the specialist who wrote the artifact, can override a refusal",
    ],
    clientInputs: [
      "One artifact the first specialist should own, and the person who may override a refused gate.",
    ],
    risks: [
      {
        risk: "A missed check could still be called done.",
        mitigation: "The gate fails closed, retries are bounded, and a person keeps the merge.",
      },
    ],
    assumptions: [
      "Swarm is the SDLC swarm inside KanbanOS. Substrate can hold events, memory, leases and the Graph ID. Swarm can use it for them when SUBSTRATE_URL is set, and it runs without it.",
      "The repository is in active development.",
    ],
    openDecisions: [COMMERCIAL],
    definitionOfDone:
      `Public on GitHub ${SWARM_LICENCE_CLAUSE}, and in active development at ${SWARM.url}. The public page says to start with a dry run and a low autonomy level.`,
    sources: [SITE, NAMES, CATALOGUE, FLOWS],
  },
  {
    id: "substrate",
    name: "Substrate",
    catalogueIds: ["substrate"],
    outcome:
      "The shared layer under the coding agents a team runs: durable memory, skills and tools synced across sessions, and a ledger for claims, dispatch and results, over MCP and ACP.",
    audience:
      "Teams running several coding agents in parallel who need shared memory, shared skills and an audit trail.",
    goals: [
      "Durable memory shared by every agent",
      "Skills, tools and subagents synced across sessions",
      "Claims, dispatch and results on a ledger",
    ],
    inScope: [
      "Four planes in one MCP server: runtime, memory, skills and a ledger",
      "Notion and Linear stay the source of truth. A Graph ID is the task key. The index is a cache.",
      "One brief two agents can both read, and one event both can see",
      "Integrations for Claude Code, Grok Build, Hermes Agent, Omp and Muse Code are in the source",
    ],
    outOfScope: [
      "There is no public repository yet. Early access is by request.",
      "The first slice can be the brief alone. The event ledger waits until Ove confirms it.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Task key", detail: "One Graph ID for the ask." },
      { title: "Brief", detail: "One brief two agents can both read." },
      { title: "Ledger", detail: "One event both agents can see, once that shape is confirmed." },
      { title: "Record", detail: "Notion and Linear stay the record. The index is only a cache." },
    ],
    deliverables: [
      "A shared brief keyed by one Graph ID",
      "A ledger of claims, dispatch and results outside any one terminal",
      "Early access by request through the contact page",
    ],
    acceptance: [
      "Two named agents can both read the same brief for one Graph ID",
      "A claim is visible outside the terminal that made it",
      "The public page still says the project is in build and has no public repository yet",
    ],
    clientInputs: ["Which two agents should read the first brief, and which one event both of them should see."],
    risks: [
      {
        risk: "Important context could live only in one terminal and disappear when that session ends.",
        mitigation: "Memory, skills and the ledger sit in one shared layer that every runtime reads.",
      },
    ],
    assumptions: [
      "Substrate can hold events, memory, leases and the Graph ID. Swarm can use it for them when SUBSTRATE_URL is set, and runs without it. It is the shared layer inside KanbanOS.",
      "Spectrum Web Co is releasing it layer by layer.",
    ],
    openDecisions: ["Whether the event ledger sits in the first slice, or only the brief.", COMMERCIAL],
    definitionOfDone:
      "In build, with early access by request. There is no public repository yet. Site path: /tools/substrate.",
    sources: [SITE, NAMES, CATALOGUE, FLOWS],
  },
  {
    id: "omega",
    name: "Omega Prime",
    catalogueIds: ["omega", "omega-prime"],
    outcome:
      "One Python conversation loop: Hermes and oh-my-pi as behaviour ports in one Python process, an MCP tool host, and Prime capabilities left off until someone asks for one.",
    audience: "Developers who want one configurable programming agent they can read end to end, with behaviour defined in files.",
    goals: [
      "Hermes and oh-my-pi as behaviour ports behind one desk",
      "A desk defined by a skills folder, a tool roster and a prompt folder",
      "Prime capabilities stay off until one family is confirmed",
    ],
    inScope: [
      "One Python process with a visible tool roster and one local readiness check",
      "Upstream projects credited in the repository vendor notes and kept out of the runtime path",
      `The public name is Omega Prime. The GitHub repository is ${OMEGA.url} (renamed from ${OMEGA_FORMER_NAMES}), and the site path stays /tools/omega.`,
    ],
    outOfScope: [
      "Prime capability families stay off until Ove confirms one family.",
      "No formal releases yet. Interfaces may change between commits.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Loop", detail: "Hermes and oh-my-pi run as behaviour ports in one Python process." },
      { title: "Tools", detail: "One MCP roster shows what is enabled." },
      { title: "Prime", detail: "Prime capabilities stay off until one family is confirmed." },
      { title: "Readiness", detail: "One local readiness check before anyone calls it live." },
    ],
    deliverables: [
      `Open source at ${OMEGA.url}`,
      "A single-seat desk configured from skills, tools and prompts",
      "A first slice of one loop, one visible roster and one local readiness check",
    ],
    acceptance: [
      `The repository is public at ${OMEGA.url}`,
      "A reader can see which tools are enabled",
      "Prime capabilities are off unless one family has been confirmed in writing",
    ],
    clientInputs: ["Which one tool the first loop must be able to call, and whether any Prime family should be switched on."],
    risks: [
      {
        risk: "An early-stage agent could change behaviour between commits.",
        mitigation: "Pin a known commit, review changes before upgrading, and keep the roster limited to what the task needs.",
      },
    ],
    assumptions: [
      "The public name is Omega Prime. Hermes and oh-my-pi are behaviour ports, not imported runtimes. Prime capabilities stay off until one family is confirmed.",
      "The public page says to treat it as a working tool, not a finished product.",
    ],
    openDecisions: ["Which Prime capability family, if any, is switched on.", COMMERCIAL],
    definitionOfDone:
      `Open source and in active development at ${OMEGA.url}, with no formal releases yet. Site path: /tools/omega.`,
    sources: [SITE, NAMES, CATALOGUE, FLOWS],
  },
  {
    id: "ultrathink",
    name: "Ultrathink",
    catalogueIds: ["ultrathink"],
    outcome:
      "An open-source planning plugin that rewrites a prompt into an XML spec with a dependency graph, builds a graph of thought with parallel execution waves, and asks clarifying questions before the agent writes code.",
    audience: "Developers and engineering teams who want coding agents to plan, ask and then execute.",
    goals: [
      "A prompt becomes an XML spec and a dependency graph",
      "A graph of thought run in parallel waves",
      "An optional ship flow, off by default, through a pull request and Greptile review, with merge only when auto-merge is switched on",
    ],
    inScope: [
      `The plan reaches ${ULTRATHINK_HOSTS} through each host's own integration. A Cursor adapter is in the source but has not been verified in a live session.`,
      "Clarifying questions are asked before work starts",
      "Optional Linear and Notion sync, and an optional ship flow",
      `Package version ${ULTRATHINK_VERSION}, ${ULTRATHINK_LICENCE}. The GitHub Release is still ${ULTRATHINK_RELEASE}. It runs on ${ULTRATHINK_PLATFORMS}, and macOS is not covered by CI.`,
    ],
    outOfScope: [
      "A prompt that does not need a plan can skip it with the quick command or a raw prefix, and goes straight through.",
      "There is no licence fee for the plugin. Model usage is the caller's own engine.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Plan", detail: "The host integration turns the prompt into an XML spec with a dependency graph." },
      { title: "Ask", detail: "Clarifying questions are put to the person before work starts." },
      { title: "Waves", detail: "Independent tasks share a wave. Dependent tasks wait." },
      { title: "Ship", detail: "The optional ship flow, off by default, opens a pull request and runs Greptile review. It merges only when auto-merge is switched on." },
    ],
    deliverables: [
      `Open source at ${ULTRATHINK.url} (formerly ${ULTRATHINK_FORMER_NAMES})`,
      "A structured brief handed to the host agent",
      "Configuration in JSON under the ultrathink config directory",
    ],
    acceptance: [
      `The repository is public at ${ULTRATHINK.url}`,
      "A planned prompt reaches the agent as a spec, not only as the original line",
      "A skipped prompt reaches the agent unchanged",
    ],
    clientInputs: ["A supported host agent. Planning uses the host's own engine by default (Claude, Grok, Muse or the Omp session model), and the engine is configurable."],
    risks: [
      {
        risk: "An ambiguous prompt could be acted on before the open questions are settled.",
        mitigation: "Questions are drafted and asked before work starts, and a trivial prompt can skip planning.",
      },
    ],
    assumptions: [
      "Inside KanbanOS, Ultrathink is the planning layer.",
      "Install needs Bun 1.2 or newer and a supported planning engine.",
    ],
    openDecisions: [COMMERCIAL],
    definitionOfDone:
      `Open source, package version ${ULTRATHINK_VERSION}, ${ULTRATHINK_LICENCE}, at ${ULTRATHINK.url}. The GitHub Release is still ${ULTRATHINK_RELEASE}. Site path: /tools/ultrathink.`,
    sources: [SITE, NAMES],
  },
  {
    id: "ming",
    name: "Ming",
    catalogueIds: ["ming"],
    outcome: "One booking page, one embedded room and one recap for a host like the one on this call.",
    audience: "A visitor who wants that host product for their own visitors, not a generic booking form for a different studio.",
    goals: [
      "One booking form on Next.js and Vercel",
      "Convex for the meeting and the draft card, Tavus for the embedded room",
      "One recap inbox through Resend",
    ],
    inScope: [
      "The first slice is one booking form, one embedded room, one host and one recap inbox",
      "The room-and-draft-card shape, or the room alone if the draft card waits",
      "The host sketches a draft and does not promise a commercial figure or a delivery date on the call",
    ],
    outOfScope: [
      "If the visitor wants a booking tool for a studio that is not this one, the other plan is video-intake, not Ming.",
      "No other system, including a CRM, until the recap path works.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Booking", detail: "One booking form on Next.js and Vercel." },
      { title: "Meeting", detail: "Convex holds the meeting and the draft card." },
      { title: "Room", detail: "Tavus hosts one embedded room on this site." },
      { title: "Recap", detail: "Resend delivers one recap to the inbox the visitor names." },
    ],
    deliverables: [
      "A booking page, an embedded room and one recap",
      "A draft card the visitor can read before anyone writes back, when that shape is the one in use",
    ],
    acceptance: [
      "A visitor can book, join the embedded room, and the named inbox receives one recap",
      "The host does not state a commercial figure or a delivery date on the call",
      "A request that is only a booking tool for another studio is not given the Ming plan",
    ],
    clientInputs: ["Which inbox receives the one recap, and whether the first slice includes the draft card."],
    risks: [
      {
        risk: "The host could be heard as promising a fee or a date.",
        mitigation: "Those promises stay off the call. Ove confirms the shape in writing.",
      },
    ],
    assumptions: ["Ming is the host product on this site, and this plan is a worked example of that product."],
    openDecisions: ["Whether the draft card sits in the first slice.", COMMERCIAL],
    definitionOfDone:
      "A practice example of the live host on this site: one booking page, one embedded room, one host and one recap inbox.",
    sources: [CATALOGUE, FLOWS, "docs/ming/07-sample-build-plans.md"],
  },
  {
    id: "purple-team",
    name: "Purple Team",
    catalogueIds: ["purple-team"],
    outcome:
      "One console for an engagement that already has written permission: it lines up a finding, the detection that should have seen it, and a verdict, and it writes one posture ledger.",
    audience: "A visitor who already holds written permission to test a system they named, and who wants those notes on one ledger.",
    goals: [
      "Written permission comes first",
      "One finding, one detection and one verdict",
      "Nothing is written to the target",
    ],
    inScope: [
      "The first slice is one finding, one detection row, one verdict and one posture ledger",
      "The console runs only where written permission already exists",
      "The leave-it shape is no console until Ove confirms the engagement rules in writing",
    ],
    outOfScope: [
      "Purple Team has no public product page and no public URL.",
      "It changes nothing on the target. A system that is not named in the written permission is not sketched.",
      BOUNDARY,
    ],
    sequence: [
      { title: "Permission", detail: "The engagement already has written permission naming one system." },
      { title: "Finding", detail: "One finding from that engagement becomes one row." },
      { title: "Detection", detail: "One detection row records what should have seen it." },
      { title: "Ledger", detail: "One verdict and one posture ledger. Nothing on the target changes." },
    ],
    deliverables: ["One posture ledger that correlates a finding, a detection and a verdict", "No change to the named target"],
    acceptance: [
      "The ledger has one finding, one detection row and one verdict for a system named in existing written permission",
      "The target system is unchanged",
      "A system outside that permission is not given a sketched test",
    ],
    clientInputs: [
      "The written permission, the one system it names, and the person who reviews the ledger before a row is treated as closed.",
    ],
    risks: [
      {
        risk: "A test could be sketched for a system nobody has permission to touch, or the console could change the target.",
        mitigation: "Work stops when the system is not named in the written permission, and the console writes only the ledger.",
      },
    ],
    assumptions: [
      "This is a practice example. It is not a client, not a past engagement, and not a case study.",
      "Written permission is assumed to exist before any row is sketched.",
    ],
    openDecisions: [COMMERCIAL],
    definitionOfDone:
      "A practice example only. Purple Team has no public product page. The example is done when the ledger exists and the target is unchanged.",
    sources: [CATALOGUE, FLOWS, "docs/ming/07-sample-build-plans.md"],
  },
  ];
}

let builtPlans: readonly ExampleBuildPlan[] | null = null;

function builtPlanList(): readonly ExampleBuildPlan[] {
  builtPlans ??= buildExamplePlans();
  return builtPlans;
}

// The plan array itself, not a plain const: its contents build lazily on
// first use, so every existing importer (including the client component)
// keeps working while module import stays total. Registry drift still fails
// loudly, at the moment the plans are actually read.
export const EXAMPLE_BUILD_PLANS: readonly ExampleBuildPlan[] = new Proxy(
  [] as readonly ExampleBuildPlan[],
  {
    get(_target, property) {
      const plans = builtPlanList();
      const value = Reflect.get(plans, property);
      return typeof value === "function" ? value.bind(plans) : value;
    },
  },
);

let byKey: Map<string, ExampleBuildPlan> | null = null;

function buildByKey(): Map<string, ExampleBuildPlan> {
  const map = new Map<string, ExampleBuildPlan>();
  const claim = (plan: ExampleBuildPlan, key: string): void => {
    // A key re-claimed by the same plan is an idempotent self-alias (omega
    // maps to itself); only a collision between different plans must fail.
    const owner = map.get(key);
    if (owner !== undefined && owner !== plan) {
      throw new Error(`lib/example-build-plans.ts duplicate catalogue id ${key} for ${plan.id} (already ${owner.id})`);
    }
    map.set(key, plan);
  };
  for (const plan of builtPlanList()) {
    claim(plan, plan.id);
    for (const catalogueId of plan.catalogueIds) claim(plan, catalogueId);
  }
  return map;
}

export function exampleBuildPlan(id: string): ExampleBuildPlan | null {
  byKey ??= buildByKey();
  return byKey.get(id) ?? null;
}
