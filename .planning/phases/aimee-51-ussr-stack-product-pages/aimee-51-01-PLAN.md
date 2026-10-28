---
phase: aimee-51-ussr-stack-product-pages
plan: aimee-51-01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/repos.ts
  - lib/repos.test.ts
  - lib/content.ts
  - lib/tools.test.ts
  - lib/schema-tools.test.ts
  - app/tools/page.tsx
  - app/tools/[slug]/page.tsx
  - app/docs/page.tsx
  - lib/rigs/realm.ts
  - lib/rigs/realm.test.ts
  - lib/rigs/realm-stage-geometry.test.ts
  - lib/rigs/states/realm.ts
  - lib/rigs/tools.ts
  - lib/rigs/tools.test.ts
  - lib/rigs/states/tools.ts
  - lib/rigs/tools-layout.ts
  - lib/rigs/hive.ts
  - lib/rigs/states/hive.ts
  - lib/rigs/states/grid.ts
  - lib/rigs/meta.ts
  - lib/rigs/registry.ts
  - lib/rigs/types.ts
  - lib/rigs/states/index.ts
  - lib/example-build-plans.ts
  - lib/example-build-plans.test.ts
  - lib/deck.ts
  - docs/ming/01-what-we-build.md
  - docs/ming/02-solution-architecture-playbook.md
  - docs/ming/03-reference-architectures.md
  - docs/ming/04-discovery-questions.md
  - docs/ming/29-products-services-tools.md
  - content/blog/cowork-applications.md
  - content/blog/introducing-spectrum-web-co.md
  - README.md
  - scripts/tavus-pal.mjs
autonomous: true
requirements:
  - PRD-01
  - PRD-02
  - PRD-03
  - PRD-04
  - PRD-05
must_haves:
  truths:
    - lib/repos.ts is the only place a repository URL, visibility, licence, version or agent count is written, repoUrl and repoPath return null for a private repository, and a test fails if copy names a GitHub URL or a private repository path, per D-03 and D-04.
    - The Ultrathink, Agent Swarm and Omega Prime pages and every other mention link swcstudiospace/ultrathink, swarm and Omega-Prime, state only verified claims, and Agent Swarm is 30 agents A01-A30, per D-01 and D-06.
    - The Agent Substrate page shows no GitHub URL, says the repository is private with access by request, and no longer claims a sandbox per agent, per D-05.
    - /tools/realm exists with the sourced facts and caveats of D-07, FAQ and structured data, its own rig, a fifth Toolbench station, and entries in the tools index, sitemap, llms.txt and the docs page, per D-07 and D-08.
    - Build plans, the deck, Ming's knowledge docs, the blog and the README carry the corrected URLs and counts, the Tavus prompts stay within the 5,000-token limit, and the knowledge base still needs an operator re-provision, per D-09 and D-10.
  artifacts:
    - lib/repos.ts exports GITHUB_OWNER, repos, repoUrl, repoPath, repoForTool, repoById, repoAccess, repoCta, repoTag, repoVersion, repoSpdx and repoCount.
    - lib/rigs/realm.ts exports buildRealmRig and lib/rigs/states/realm.ts exports REALM and realmStates.
    - lib/content.ts holds the realm tool entry and Tool has repoId in place of repo, url, license, version, tag and primaryCta.
    - lib/repos.test.ts, lib/tools.test.ts, lib/schema-tools.test.ts, lib/rigs/realm.test.ts, lib/rigs/realm-stage-geometry.test.ts and lib/rigs/tools.test.ts hold the registry, page, structured data and rig invariants.
  key_links:
    - app/tools/[slug]/page.tsx reads the registry through repoForTool and repoById and links only what repoUrl returns.
    - toolSchema in lib/schema.ts reads the registry for codeRepository, license and softwareVersion.
    - lib/rigs/registry.ts loads buildRealmRig lazily and lib/rigs/states/index.ts maps realm to realmStates.
    - lib/deck.ts and lib/example-build-plans.ts derive tool counts, names, URLs and agent counts from lib/repos.ts.
    - scripts/tavus-pal.mjs reads repoUrl and repoById from lib/repos.ts and its tool definitions feed lib/tavus-pal-script.test.ts, which enforces the 5,000-token prompt limit.
---

<objective>
Give Ultrathink, Agent Substrate, Agent Swarm and Realm (the USSR stack) accurate pages with correct GitHub URLs read from one source, add the Realm page, rig and Toolbench station, and correct every downstream copy of the old URLs and counts. Purpose: close PRD-01 through PRD-05 without changing any repository's visibility or re-provisioning Tavus. Status: the code is done; the final verification evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-51-ussr-stack-product-pages/aimee-51-CONTEXT.md
@lib/content.ts
@app/tools/[slug]/page.tsx
@app/tools/page.tsx
@lib/schema.ts
@lib/rigs/registry.ts
@lib/rigs/tools.ts
@lib/rigs/states/tools.ts
@lib/rigs/reactor.ts
@lib/example-build-plans.ts
@lib/deck.ts
@lib/tavus-pal-script.test.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Repository registry</name>
  <files>lib/repos.ts, lib/repos.test.ts</files>
  <action>Create the registry with `RepoFact` entries for ultrathink, substrate (private, in-build), swarm (30 agents, no licence file), realm (pre-release, AGPL-3.0-only) and omega-prime, each dated 2026-10-26 with its sources, and the accessors `repoUrl`, `repoPath`, `repoForTool`, `repoById`, `repoAccess`, `repoCta`, `repoTag`, `repoVersion`, `repoSpdx`, `repoCount`. A private repository has no URL or path and its page explains why. Tests: no URL or path for a private repository, canonical https URLs for public ones, unique ids, tool slugs and names with former names kept off current names, every entry dated and sourced, lookup by tool slug, loud failure for an unrecorded fact, per D-01 and D-03.</action>
  <verify>
    <automated>npx vitest run lib/repos.test.ts</automated>
  </verify>
  <done>The registry holds the five entries and the tests pass.</done>
</task>

<task type="auto">
  <name>Task 2: Tool model, copy and the Realm entry</name>
  <files>lib/content.ts, lib/tools.test.ts</files>
  <action>Replace `repo`, `url`, `license`, `version`, `tag` and `primaryCta` on `Tool` with `repoId`, reorder `tools.items` to `agent-swarm`, `agent-substrate`, `realm`, `omega`, `ultrathink`, describe the GSD-Core USSR Stack in `tools.stack`, rewrite Substrate's copy to drop the unverified sandbox claims and name Realm as the stack's sandbox, state Swarm as 30 agents A01-A30, add the `realm` entry from the fact sheet (D-07) with its sections, FAQ and caveats, and update the KanbanOS agent counts. Tests: each tool maps to a registry entry and back, published order, sections match the rig, FAQs distinct and bounded, titles and descriptions short enough, copy never names a GitHub URL or a private repository path, per D-04 to D-07.</action>
  <verify>
    <automated>npx vitest run lib/tools.test.ts</automated>
  </verify>
  <done>Every tool has a registry entry, Realm is named among the USSR stack, and no copy writes a GitHub URL.</done>
</task>

<task type="auto">
  <name>Task 3: Tool pages, tools index, docs page and structured data</name>
  <files>app/tools/[slug]/page.tsx, app/tools/page.tsx, app/docs/page.tsx, lib/schema-tools.test.ts</files>
  <action>Render access label, call to action, status tag, status note, repository link, `live-link` and docs link from the registry, show stack peers on a USSR stack member's page, and use the status note in place of the hard-coded Substrate sentence. Add Realm to the tools index and the docs page. `toolSchema` (lib/schema.ts, plan aimee-50-01) takes `codeRepository`, `sameAs`, `license`, `softwareVersion` and the operating system from the registry and omits what it does not record. Tests: no repository link for a private repository, the registry URL for a public one, Linux claimed only for Realm, the `#app` anchor and FAQ node kept, every tool listed in order in the collection ItemList, per D-02 and D-05.</action>
  <verify>
    <automated>npx vitest run lib/schema-tools.test.ts lib/tools.test.ts</automated>
  </verify>
  <done>No page links a private repository, and /tools/realm, the index, the sitemap and llms.txt list it (the sitemap and llms.txt read `tools.items`).</done>
</task>

<task type="auto">
  <name>Task 4: Realm rig</name>
  <files>lib/rigs/realm.ts, lib/rigs/states/realm.ts, lib/rigs/realm.test.ts, lib/rigs/realm-stage-geometry.test.ts, lib/rigs/registry.ts, lib/rigs/types.ts, lib/rigs/states/index.ts</files>
  <action>Build `buildRealmRig`: a walled enclosure with a gate, a policy ring that spins in every scene, cells and a six-key console, with `REALM` constants and a state per page scene. Register `realm` lazily, add it to the rig name union and map `realmStates`. Tests: registration and spec, every label anchor exists, every page scene has its own state, only built parts are posed, spun or labelled, 27 finite units inside the plinth footprint, units pass through the gate only, loop jumps only while faded out, and the news clearance rule on the real camera chain (chapters clear, hero and chapters no worse than the reactor), per D-08.</action>
  <verify>
    <automated>npx vitest run lib/rigs/realm.test.ts lib/rigs/realm-stage-geometry.test.ts</automated>
  </verify>
  <done>The Realm page has a rig of its own and the geometry test passes.</done>
</task>

<task type="auto">
  <name>Task 5: Fifth Toolbench station and 30-agent readouts</name>
  <files>lib/rigs/tools.ts, lib/rigs/tools.test.ts, lib/rigs/states/tools.ts, lib/rigs/tools-layout.ts, lib/rigs/hive.ts, lib/rigs/states/hive.ts, lib/rigs/states/grid.ts, lib/rigs/meta.ts</files>
  <action>Add the `sandbox` station between Substrate and Omega Prime: a Realm station in the Toolbench rig, `BENCH_W` and station spots left to right in chapter order, a `sandbox` state with the Realm label, and a camera orbit that turns steadily from the swarm end to the Ultrathink end in small steps. Change the readouts to `5 tools` and `4 public repos`, rename the grid `problem` state to "One box, thirty agents", the hive opening state to "Thirty agents" with `29 specialists`, and the Delivery Board to `30 agents`. The `Realm Sandbox` readout and the `casestudy` readout of plan aimee-48-01 live in lib/rigs/meta.ts. Tests: five tools and four public repos, stations left to right in chapter order, a scene per tool plus hero and outro, only built parts posed, labels anchored above their station, cubes focused on the scene's station, a steady orbit in small steps, per D-06 and D-08.</action>
  <verify>
    <automated>npx vitest run lib/rigs/tools.test.ts lib/rigs/news-rigs.test.ts</automated>
  </verify>
  <done>The Toolbench shows five stations in page order and every readout says 30 agents.</done>
</task>

<task type="auto">
  <name>Task 6: Build plans and deck</name>
  <files>lib/example-build-plans.ts, lib/example-build-plans.test.ts, lib/deck.ts</files>
  <action>Read build plan URLs, access labels and the Swarm roster from the registry, add the `realm` build plan (`rig: "realm"`, labels Realm, Policy, Sandbox per session, 6 tools, Fail-closed mode) and a `sandbox` label for the Toolbench plan. Derive the deck's public tool count and names from the registry with the label "Public tools". Tests: no private repository or retired name is linked, the stated agent count equals the registry's, "no licence file" appears only while the registry has no licence, per D-06 and D-10.</action>
  <verify>
    <automated>npx vitest run lib/example-build-plans.test.ts</automated>
  </verify>
  <done>Build plans and the deck cannot drift from lib/repos.ts.</done>
</task>

<task type="auto">
  <name>Task 7: Ming's knowledge docs, blog facts and README</name>
  <files>docs/ming/01-what-we-build.md, docs/ming/02-solution-architecture-playbook.md, docs/ming/03-reference-architectures.md, docs/ming/04-discovery-questions.md, docs/ming/29-products-services-tools.md, content/blog/cowork-applications.md, content/blog/introducing-spectrum-web-co.md, README.md</files>
  <action>Correct the repository URLs, the 30-agent roster, the Substrate status and the sandbox claims in the five Ming documents and in the two blog posts (facts only, no editorial rewrite). In README.md add the "Product repository facts" section (the registry as source of truth, the `gh api` commands to re-verify an entry, the note that `docs/ming/` reaches Tavus only on re-provision), change the KanbanOS row to a 30-agent swarm, and keep the case study rig row and the SEO endpoint notes from plans aimee-48-01 and aimee-50-01, per D-05, D-06 and PRD-05.</action>
  <verify>
    <automated>npx vitest run lib/repos.test.ts lib/tools.test.ts</automated>
  </verify>
  <done>No document links a retired repository name or a private repository.</done>
</task>

<task type="auto">
  <name>Task 8: Tavus registry-backed addresses and prompt budget</name>
  <files>scripts/tavus-pal.mjs</files>
  <action>Load `lib/repos.ts` in the PAL script and build each tool's spoken code address with `toolCode`, which says "Not public yet." when `repoUrl` returns null, so a private repository's address is never spoken. The Realm entry adds a prompt line that pushed both dry-run prompts past 5,000 tokens, so shorten the first sentences of the tool definitions until both stay under (4,968 and 4,960 after the change), per D-09. Do not run the script against Tavus: a re-provision needs fresh authorisation and is an operator step.</action>
  <verify>
    <automated>npx vitest run lib/tavus-pal-script.test.ts</automated>
  </verify>
  <done>The prompt budget test passes and nothing was sent to Tavus.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Registry → page, schema, feeds, llms files, deck | A repository fact becomes a visible link or claim |
| `gh api` results → registry | Verified facts are copied in by hand with their sources |
| Private repository existence → public copy | The name and path of a private repository must not leak |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-51-01 | Information disclosure | A private repository (substrate) linked or pathed in a page, schema, llms file, build plan or doc | high | mitigate | `repoUrl` and `repoPath` return null for private entries; tests assert no link, no path in tool copy, build plans, schema and llms files |
| T-51-02 | Spoofing | Stale or wrong repository claims presented as verified | medium | mitigate | Each entry carries `verifiedAt` and `sources`; `repoCount` fails loudly for an unrecorded fact; unverified claims were removed rather than kept |
| T-51-03 | Tampering | Unauthorised change to Tavus or a repository | high | accept-with-guard | No Tavus, PAL, Convex or env write and no repository visibility change; the knowledge-base re-provision and the Substrate visibility decision stay owner and operator actions |

</threat_model>

<verification>
Run once after all tasks land:
- `npx tsc --noEmit`
- `npm run lint`
- `npx vitest run`
- `npm run test:e2e`
- keyless `npm run build`

The registry, tool, schema and rig tests are the proof for PRD-01 to PRD-04; the build plan and Tavus script tests are the proof for PRD-05. The final evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator. The owner flags in the CONTEXT deferred section stay open.
</verification>

<success_criteria>
PRD-01 through PRD-05 are met in code. One registry feeds every repository fact, a private repository can never produce a link, the Ultrathink, Agent Swarm and Omega Prime pages link the renamed repositories, Agent Substrate links nothing, /tools/realm exists with its rig and station, and the build plans, deck, Ming docs, blog and README carry the corrected URLs and counts.
</success_criteria>

<output>
Create `.planning/phases/aimee-51-ussr-stack-product-pages/aimee-51-01-SUMMARY.md` when done
</output>
