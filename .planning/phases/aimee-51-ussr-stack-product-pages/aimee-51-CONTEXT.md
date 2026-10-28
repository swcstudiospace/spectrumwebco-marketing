# Phase 51: USSR Stack Product Pages - Context

**Gathered:** 2026-10-26
**Status:** Code done; final verification evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss) and curated by the orchestrator from the owner's request, read-only `gh api` checks of every repository and a product fact sheet. Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that already ships.

<domain>
## Phase Boundary

Owner request (2026-10-26): "We're also trying to introduce additional and updated pages for Ultrathink, Substrate, Swarm and Realm with correct GitHub URL's."

The "USSR stack" is Ultrathink, Substrate, Swarm and Realm (named in the Realm README). The site linked the old repository names.

Close PRD-01 through PRD-05.

In scope: a single registry of repository facts, the tool pages and the tools index, a new /tools/realm page with its own rig and a fifth Toolbench station, structured data for tools, the docs page, the build plans, the deck, Ming's knowledge docs, the two blog posts that carry stale facts, the README product notes, the registry-backed code addresses in `scripts/tavus-pal.mjs`, and tests. Planning records for this phase.

Out of scope: changing any repository's visibility, licence or metadata on GitHub (owner action); a Tavus re-provision (needs fresh authorisation); the news and blog stage rigs; closing phases 38-42, the phase 44 spoken grade or phase 45's operator step; any Convex or env write.

</domain>

<decisions>
## Implementation Decisions

### Resolving the open questions from repo evidence (nobody was asked)

- **D-01 [orchestrator]:** GitHub URLs were resolved with read-only `gh api`, not by asking.

  | Product | Repository | Visibility | Licence | Old name |
  |---------|------------|------------|---------|----------|
  | Ultrathink | `swcstudiospace/ultrathink` | public | AGPL | `claude-ultrathink` (redirects) |
  | Agent Substrate | `swcstudiospace/substrate` | PRIVATE | n/a | `agent-substrate` |
  | Agent Swarm | `swcstudiospace/swarm` | public | none | `agent-swarm` |
  | Realm | `swcstudiospace/realm` | public | AGPL-3.0-only | new; docs at `https://swcstudiospace.github.io/realm/` |
  | Omega Prime | `swcstudiospace/Omega-Prime` | public | AGPL-3.0-only | `omes-bot` |

- **D-02 [orchestrator]:** The page home is the existing `/tools/[slug]` pages (`ultrathink`, `agent-substrate`, `agent-swarm`, `omega`) plus a new `/tools/realm`. Slugs are unchanged, so no redirects are needed. The Ultrathink plan's default of "/products" was overridden by repo evidence.

### One source of repository facts

- **D-03 [orchestrator]:** `lib/repos.ts` is the single source: `RepoFact` entries with `visibility`, `license`, `version`, `release`, `docsUrl`, `hosts`, `platforms`, `counts`, `status`, `statusNote`, `verifiedAt` and `sources`, and accessors `repoUrl` (null for a private repository, so no link can exist), `repoPath`, `repoForTool`, `repoById`, `repoAccess`, `repoCta`, `repoTag`, `repoVersion`, `repoSpdx` and `repoCount` (fails loudly for a fact the registry does not record). Every entry is dated `2026-10-26` with its sources.

- **D-04 [orchestrator]:** `Tool` in `lib/content.ts` carries `repoId`; its `repo`, `url`, `license`, `version`, `tag` and `primaryCta` fields are removed and callers migrated. `tools.items` order is `agent-swarm`, `agent-substrate`, `realm`, `omega`, `ultrathink`; `tools.stack` describes the GSD-Core USSR Stack (`ultrathink`, `agent-substrate`, `agent-swarm`, `realm`). Tool copy never names a GitHub URL, so links can only come from the registry.

### Accuracy

- **D-05 [orchestrator]:** Agent Substrate: private, no GitHub link or path anywhere. The status "private, in build, early access by request" stays and is not claimed as "in use". The unverified "sandbox per agent" claims are removed because the repository does not support them; Realm is named as the stack's sandbox with its caveat.

- **D-06 [orchestrator]:** Agent Swarm is 30 agents A01-A30: 15 core, Cloud-Native A16-A20, Cluster A21-A25 and Web3 A26-A30. Drift-prone catalogue totals are dropped from copy. KanbanOS, the grid `problem` state, the hive and the Kanban readouts say 30 agents.

- **D-07 [orchestrator]:** Realm page content comes only from the verified fact sheet: pre-release; `realm up` refuses until an AgentOS driver is bound; the default advisory mode does not contain; Linux is the only verified platform; the package is private (a tarball); six tools (`exec`, `read`, `write`, `list`, `status`, `retry`). Structured data claims Linux only for Realm.

### The Realm rig and Toolbench

- **D-08 [orchestrator]:** New rig `realm` (walled enclosure with a gate, a policy ring, cells and a six-key console), lazy through `lib/rigs/registry.ts`, readout "Realm Sandbox" (`1 enclosure`, `6 tools`, `fail-closed mode`, `Linux`). The Toolbench gains a fifth station `sandbox`, placed between Substrate and Omega Prime; the bench widens (`BENCH_W`) and the camera orbit steps along it. Readouts say `5 tools` and `4 public repos`; the hive says `29 specialists`. Text clearance follows the news rule, proven by `lib/rigs/realm-stage-geometry.test.ts`.

### Downstream copy and budgets

- **D-09 [orchestrator]:** The PAL prompt budget: the extra Realm line pushed the Tavus meet and outbound dry-run prompts to about 5,008 and 5,001 tokens, over the 5,000 limit enforced by `lib/tavus-pal-script.test.ts`. The first sentences of tool definitions in `scripts/tavus-pal.mjs` were shortened to 4,968 and 4,960.

- **D-10 [orchestrator]:** `lib/deck.ts` derives the public tool count and names from the registry (Agent Substrate is private, so the label is "Public tools"). Build plans in `lib/example-build-plans.ts` read URLs and counts from the registry, and a test fails if a retired or private repository name is linked.

### Claude's Discretion

Realm rig part geometry and formation shapes inside D-08, page copy wording inside D-05 to D-07 (facts only), and the order of sections on the Realm page.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/content.ts`: the `tools` block (`items`, `stack`), `Tool`, `ToolSection`, and the product facts the pages render.
- `app/tools/[slug]/page.tsx` and `app/tools/page.tsx`: render a tool from the registry (`repoAccess`, `repoCta`, `repoTag`, `repoUrl`, `repoPath`, `statusNote`, `docsUrl`) and the stack peers.
- `lib/schema.ts` `toolSchema(tool)`: now reads `codeRepository`, `license`, `softwareVersion` and `sameAs` from the registry and emits no repository link for a private one. That file is edited in plan aimee-50-01 as well and is listed there.
- `lib/rigs/kit.ts`, `lib/rigs/reactor.ts` and the rig test pattern (`lib/rigs/news-stage-geometry.test.ts`, `lib/rigs/tools.test.ts`).
- `lib/example-build-plans.ts`: build plans with `rig`, `mode` and `labels` per tool, now including `realm`.

### Integration Points
- `lib/rigs/registry.ts` (lazy `realm`), `lib/rigs/types.ts` (rig name union), `lib/rigs/states/index.ts` (`realmStates`), `lib/rigs/meta.ts` (readouts, shared with the case study entry from phase 48), `lib/rigs/states/tools.ts` and `lib/rigs/tools-layout.ts` (station order and widths), `lib/rigs/hive.ts` and `lib/rigs/states/hive.ts` (30-agent wording), `lib/rigs/states/grid.ts` ("One box, thirty agents").
- `app/docs/page.tsx`: docs index with a Realm entry (`index.md`, `docs/acp-agent-stdio.md`, `docs/agent-protocol-surfaces.md`).
- `docs/ming/01-what-we-build.md`, `02-solution-architecture-playbook.md`, `03-reference-architectures.md`, `04-discovery-questions.md`, `29-products-services-tools.md`: Ming's knowledge, published to Tavus only on re-provision.
- `content/blog/cowork-applications.md` and `content/blog/introducing-spectrum-web-co.md`: facts only (URLs, agent count); no editorial rewrite.
- README.md: the product facts section, the 30-agent KanbanOS row, and the rig and SEO notes from phases 48 and 50 live in this one file.

### Measured gaps (baseline)
- The site linked `claude-ultrathink`, `agent-swarm`, `agent-substrate` and `omes-bot`; copy said fifteen agents; Substrate claimed a sandbox per agent; Realm had no page.

</code_context>

<specifics>
## Specific Ideas

- Toolbench order: Agent Swarm, Agent Substrate, Realm (`sandbox`), Omega Prime (`desk`), Ultrathink (`plan`).
- Realm anchors the page binds to are checked by `lib/rigs/realm.test.ts`; `buildRealmRig()` is the loader target.
- Verification of a registry entry: `gh api repos/swcstudiospace/<name>` (visibility, default branch, licence, archived, pushed_at; a renamed repository redirects) and `gh api repos/swcstudiospace/<name>/releases/latest`, then update `verifiedAt` and `sources`.

</specifics>

<deferred>
## Deferred Ideas

Owner flags, none actioned here:

1. The Tavus knowledge base still holds the old `docs/ming` text until an operator re-provisions it with `scripts/tavus-pal.mjs` (fresh authorisation needed).
2. `app/docs/page.tsx` still lists private repositories (agent-skills, grok-cloud-sessions, ship-desk, spectrumwebco-marketing, the ultrathink-ship-smoke throwaway, substrate) as plain-text knowledge entries; removing them is recommended.
3. The GitHub organisation default repository permission is "read" with `members_can_create_repositories`: an invited member can read every private repository (substrate and others). The repo-access flow copy does not warn about it.
4. Upstream repository metadata is stale: the Ultrathink description omits Prime Agent and its homepage and README still say `claude-ultrathink`; the Swarm description says "Fifteen"; the Omega-Prime README clone command says `omes-bot`.
5. `lib/deck.ts` still says "30 3D engine rigs" while the registry now has 35 rigs.
6. `/tools/agent-substrate` cannot show a GitHub link until the repository is made public (owner action, not taken).

</deferred>

---

*Phase: 51-ussr-stack-product-pages*
*Context gathered: 2026-10-26*
