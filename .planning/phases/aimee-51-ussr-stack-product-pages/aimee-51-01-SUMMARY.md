---
phase: aimee-51-ussr-stack-product-pages
plan: 01
subsystem: ui
tags: [tools, repos, realm, rigs, toolbench, seo, tavus]
requires:
  - phase: "46"
    provides: shared stage, StageKit and the rig test pattern
  - phase: "47"
    provides: news clearance rule and rig wiring invariant reused by the Realm geometry test
  - phase: "50"
    provides: toolSchema in lib/schema.ts (edited by both phases), llms.txt and sitemap read tools.items
provides:
  - lib/repos.ts, the single registry of repository facts (visibility, licence, version, release, counts, status), with accessors that never yield a link for a private repository
  - /tools/realm page with its own Realm Sandbox rig and a fifth Toolbench station
  - Tool.repoId in place of repo, url, license, version, tag and primaryCta
  - correct GitHub URLs for Ultrathink, Agent Swarm, Realm and Omega Prime; no link or path for Agent Substrate
  - 30-agent roster wording in copy, rigs, build plans, deck, Ming docs, blog and README
affects: [phase-51, phase-50, phase-48]
actuals:
  tokens: 0
  tasks: 8
  commits: 1
tech-stack:
  added: []
  patterns: [single-source registry with a discriminated union, accessor-null for private entries, throwing getters for unrecorded facts, registry-derived tests in place of literal pins]
key-files:
  created:
    - lib/repos.ts
    - lib/repos.test.ts
    - lib/tools.test.ts
    - lib/schema-tools.test.ts
    - lib/rigs/realm.ts
    - lib/rigs/realm.test.ts
    - lib/rigs/realm-stage-geometry.test.ts
    - lib/rigs/states/realm.ts
    - lib/rigs/tools.test.ts
  modified:
    - lib/content.ts
    - app/tools/page.tsx
    - app/tools/[slug]/page.tsx
    - app/docs/page.tsx
    - lib/rigs/tools.ts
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
key-decisions:
  - D-01 repository URLs resolved with read-only gh api, nobody asked
  - D-02 pages stay on /tools/[slug] plus a new /tools/realm; slugs unchanged, no redirects
  - D-03 lib/repos.ts is the only place a repository URL, visibility, licence, version or count is written
  - D-05 Agent Substrate private, no link or path, sandbox-per-agent claims removed
  - D-06 Agent Swarm is 30 agents A01-A30; drift-prone catalogue totals dropped from copy
  - D-09 PAL prompts shortened to stay under 5,000 tokens; no Tavus write
  - H4 RepoFact is a discriminated union, a private entry holds no repository identifier
duration: 1 day
completed: 2026-10-26
---

# Phase 51 Plan 01 Summary

Branch `feat/case-study-3d-redesign`, base HEAD `1338ff1`. All work uncommitted; the orchestrator commits per phase (`Refs ut-mvpaoom2-18277cf8`). Closes PRD-01 to PRD-05 in code.

## Built

- **Registry** (`lib/repos.ts`):
  - `repos` holds five entries: ultrathink, substrate, swarm, realm, omega-prime, each `verifiedAt: "2026-10-26"` with `sources`.
  - Resolved repositories: `swcstudiospace/ultrathink` (AGPL-3.0-or-later, former `claude-ultrathink`), `swarm` (no licence file, former `agent-swarm`), `realm` (AGPL-3.0-only, docs `https://swcstudiospace.github.io/realm/`), `Omega-Prime` (AGPL-3.0-only, former `omes-bot`); `substrate` is private.
  - Exports: `GITHUB_OWNER`, `repos`, `repoUrl`, `repoPath`, `repoForTool`, `repoById`, `repoAccess`, `repoCta`, `repoTag`, `repoVersion`, `repoSpdx`, `repoCount`, plus the types, `isPublicRepo` and `publicRepoById` added by the hardening wave.
  - `RepoFact = PublicRepo | PrivateRepo` (H4). A private entry has no `github` block, no `greptileName` and no repository-naming source (`sources: ["GitHub API repository visibility"]`). `repoUrl` and `repoPath` return null for it. `publicRepoById` throws for it.
  - `repoVersion`, `repoSpdx` and `repoCount` throw when the registry does not record the fact. Counts for Swarm: `agents: 30, coreAgents: 15`, plus catalogue totals that are kept in the registry but not quoted in copy.
- **Tool model and copy** (`lib/content.ts`): `Tool` carries `repoId`; `repo`, `url`, `license`, `version`, `tag` and `primaryCta` are removed. `tools.items` order: agent-swarm, agent-substrate, realm, omega, ultrathink; `tools.stack` describes the GSD-Core USSR Stack. Copy quotes versions, licences and the agent count through `repoVersion`, `repoSpdx`, `repoCount`. The unverified sandbox-per-agent claims are gone for Substrate; Realm is named as the stack's sandbox. The realm entry carries the D-07 caveats (pre-release, `realm up` refuses until an AgentOS driver is bound, advisory mode does not contain, Linux only, six tools).
- **Pages** (`app/tools/[slug]/page.tsx`, `app/tools/page.tsx`): access label, call to action, status tag, status note, `live-link` and docs link are read from the registry. A repository link renders only when `repoUrl` returns a value, with `target="_blank" rel="noopener noreferrer"`; Substrate shows its `statusNote` in place of a link. Realm is in the tools index; the sitemap and llms.txt read `tools.items`. `toolSchema` in `lib/schema.ts` (shared with phase 50) takes `codeRepository`, `sameAs`, `license`, `softwareVersion` and the operating system from the registry.
- **Docs page** (`app/docs/page.tsx`): tool knowledge bases come from the registry (`${GITHUB_OWNER}/${repo.greptileName}` for public entries, `toolKnowledge` paths for ultrathink, swarm, omega-prime, realm); a private entry renders only `Agent Substrate (private)` with no paths (H4, review S-2).
- **Realm rig** (`lib/rigs/realm.ts`, `lib/rigs/states/realm.ts`): `buildRealmRig` (enclosure, gate, policy ring, cells, six-key console), `REALM` constants, `realmStates`; lazy `realm` loader in `lib/rigs/registry.ts`, rig name in `types.ts`, `realmStates` mapped in `states/index.ts`; readout "Realm Sandbox" (`1 enclosure`, `6 tools`, `fail-closed mode`, `Linux`) in `meta.ts`. Idle loops go through `k.loop` (`lib/rigs/realm.ts:332-337`), so the H2 kit dispose cancels them.
- **Toolbench** (`lib/rigs/tools.ts`, `states/tools.ts`, `tools-layout.ts`): fifth station `sandbox` at `[0, TOP, 0.1]` between substrate and omega, `BENCH_W = 11`, camera orbit stepping along the bench; readouts `5 tools` and `4 public repos`.
- **30-agent wording:** grid state "One box, thirty agents", hive state "Thirty agents" and `29 specialists`, Delivery Board `30 agents`, KanbanOS counts in `lib/content.ts`, README KanbanOS row "30-agent swarm".
- **Build plans and deck:** `lib/example-build-plans.ts` reads URLs, access labels and the roster from the registry and adds the `realm` plan; `lib/deck.ts` derives the public tool count and names from the registry (label "Public tools") and the Swarm roster from `counts.agents`.
- **Knowledge docs, blog, README:** Ming documents 01-04 and 29 and the two blog posts carry the corrected URLs, former names, the 30-agent roster and the Substrate status (facts only). README adds "Product repository facts" (registry as source of truth, the two `gh api` re-verify commands, the note that `docs/ming/` reaches Tavus only on re-provision).
- **Tavus script** (`scripts/tavus-pal.mjs`): loads `lib/repos.ts`; `toolCode` speaks `Code: <url>.` from `repoUrl` or "Not public yet." for a private repository. Tool definitions shortened so both dry-run prompts stay under the 5,000-token limit (4,968 and 4,960 per CONTEXT D-09). Nothing was sent to Tavus.
- **Tests:**
  - `lib/repos.test.ts`: no URL or path for a private entry; a private entry has no `github` or `greptileName` property and its JSON contains no `GITHUB_OWNER`; canonical https URLs for public entries; unique ids; every entry dated and sourced; throwing getters.
  - `lib/tools.test.ts`: tool-to-registry mapping both ways, published order, sections match the rig, FAQs distinct and bounded, titles and descriptions bounded, copy never names `github.com` or `swcstudiospace/substrate|agent-substrate`, licence note only while the registry records none, Realm caveats.
  - `lib/schema-tools.test.ts`: no repository link for Substrate, registry URL for public entries, Linux only for Realm, `#app` anchor and FAQ node, ItemList order.
  - `lib/rigs/realm.test.ts`: registration, scene per state, wiring invariant, policy ring spins in every scene, 27 finite units inside the plinth, units pass through the gate only, loop jumps only while faded out, closed-gate and advisory-mode queue behaviour.
  - `lib/rigs/realm-stage-geometry.test.ts`: news clearance rule on the real camera chain (chapters 0 px at >=1280; hero and chapters no worse than the reactor).
  - `lib/rigs/tools.test.ts`: five tools and four public repos, stations left to right in chapter order, a scene per tool plus hero and outro, wiring invariant, label anchors, orbit steps.
  - `lib/example-build-plans.test.ts`: no private or retired name linked, stated agent count equals the registry's.

## Deviations

1. **D-02 overrides the Ultrathink plan's "/products" default.** Repo evidence showed the pages already live at `/tools/[slug]`; slugs are unchanged, so no redirects.
2. **Registry shape changed after review.** CONTEXT D-03 describes `RepoFact` entries with `github` and a Greptile name for every entry. The hardening wave (H4) made it a discriminated union so a private entry carries neither (see `aimee-51-REVIEW.md` S-1, S-2).
3. **Exports beyond the plan's artifact list:** `isPublicRepo`, `publicRepoById`, `PublicRepo`, `PrivateRepo` and the status and access types.
4. **Prompt budget.** The Realm line pushed the Tavus meet and outbound dry-run prompts to about 5,008 and 5,001 tokens; tool-definition first sentences were shortened (D-09).
5. **`lib/schema.ts` is not in this plan's `files_modified`.** `toolSchema` lives there and was edited in the same working tree for phases 50 and 51; it is recorded under phase 50.

## Assumptions (non-blocking defaults)

- q1: GitHub URLs are resolved from `gh api` evidence, not asked.
- q2: the page home is the existing `/tools/[slug]` pages plus `/tools/realm`.
- q3: "USSR stack" means Ultrathink, Substrate, Swarm and Realm, as named in the Realm README.
- q4: Agent Substrate stays "private, in build, early access by request"; it is not claimed as in use.

## Verification

Observed by the orchestrator:

- Pre-hardening tree: `npx tsc --noEmit` exit 0; eslint 0 errors (4 pre-existing warnings); `npx vitest run` 136 files / 1967 tests passed; full Playwright suite 136 passed, 0 failed (25.2 min).
- After hardening (H4 among others): `npx tsc --noEmit` exit 0, lint 0 errors. Final gate totals are recorded in `aimee-51-VERIFICATION.md`.
- Built output grep for `swcstudiospace/substrate` and `swcstudiospace/agent-substrate`: 0 occurrences in `.next/static` and `.next/server/app`.
- Responsive audit after all waves (312 runs, including `/tools/realm`): viewport-escape 447 -> 13 (all decorative `.final__floor`), card-escape 394 -> 0.
- Security: `aimee-51-SECURITY.md`. Code review: `aimee-51-REVIEW.md`.

## Follow-ups (owner flags and deferred, out of scope)

- Tavus knowledge base re-provisioning: `scripts/tavus-pal.mjs` was not run; `docs/ming` corrections are not live until an operator re-provisions it (fresh authorisation needed).
- `app/docs/page.tsx` still lists other private repositories as plain text in `otherKnowledge` (agent-skills, grok-cloud-sessions, ship-desk, spectrumwebco-marketing, ultrathink-ship-smoke); only the Substrate row was removed. Removal recommended.
- GitHub organisation default repository permission is "read" and members can create repositories: an invited member can read every private repository, including substrate. The repo-access flow copy does not warn about it.
- Stale upstream GitHub metadata: the Ultrathink description, homepage and README mention `claude-ultrathink` and omit Prime Agent; the Swarm description says "Fifteen"; the Omega-Prime README clone command mentions `omes-bot`.
- `lib/deck.ts` still says "30 3D engine rigs" (line 31); the registry has 35.
- `/tools/agent-substrate` cannot show a GitHub link until the repository is made public (owner action, not taken).
- `lib/rigs/tools.ts` (Toolbench) still discards its idle loop handles (`lib/rigs/tools.ts:217-224`); it can adopt `k.loop` like the Realm rig, as can the other older rigs.
