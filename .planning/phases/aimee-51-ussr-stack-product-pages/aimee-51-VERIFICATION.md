---
phase: aimee-51-ussr-stack-product-pages
verified: 2026-10-26T23:30:00Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .planning/phases/aimee-51-ussr-stack-product-pages/aimee-51-01-PLAN.md
  - .planning/phases/aimee-51-ussr-stack-product-pages/aimee-51-01-SUMMARY.md
  - README.md
  - app/docs/page.tsx
  - app/tools/[slug]/page.tsx
  - app/tools/page.tsx
  - content/blog/cowork-applications.md
  - content/blog/introducing-spectrum-web-co.md
  - docs/ming/01-what-we-build.md
  - docs/ming/02-solution-architecture-playbook.md
  - docs/ming/03-reference-architectures.md
  - docs/ming/04-discovery-questions.md
  - docs/ming/29-products-services-tools.md
  - lib/content.ts
  - lib/deck.ts
  - lib/example-build-plans.test.ts
  - lib/example-build-plans.ts
  - lib/repos.test.ts
  - lib/repos.ts
  - lib/rigs/hive.ts
  - lib/rigs/meta.ts
  - lib/rigs/realm-stage-geometry.test.ts
  - lib/rigs/realm.test.ts
  - lib/rigs/realm.ts
  - lib/rigs/registry.ts
  - lib/rigs/states/grid.ts
  - lib/rigs/states/hive.ts
  - lib/rigs/states/index.ts
  - lib/rigs/states/realm.ts
  - lib/rigs/states/tools.ts
  - lib/rigs/tools-layout.ts
  - lib/rigs/tools.test.ts
  - lib/rigs/tools.ts
  - lib/rigs/types.ts
  - lib/schema-tools.test.ts
  - lib/tools.test.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:560c219dced10a4b0a9e5bf3229fc8f2a0c1d998e6388c94a232d911441d4691"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 51: USSR Stack Product Pages Verification Report

**Phase Goal:** Correct USSR-stack product pages (Ultrathink, Substrate, Swarm, Realm) plus Omega Prime with verified repository facts, a new /tools/realm page, and corrected downstream copy (PRD-01 through PRD-05).
**Verified:** 2026-10-26T23:30:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | lib/repos.ts is the only place a repository URL, visibility, licence, version or agent count is written, repoUrl and repoPath return null for a private repository, and a test fails if copy names a GitHub URL or a private repository path (PRD-01) | ✓ VERIFIED | `lib/repos.ts:153-165` — `repoUrl`/`repoPath` return null unless `isPublicRepo`; private substrate entry (`lib/repos.ts:76-92`) carries no `github`/`greptileName` block (discriminated union, H4). Guards: `lib/repos.test.ts:5-12` (null URL/path for every private entry), `:14-22` (no `github` prop, JSON never contains `GITHUB_OWNER`, `publicRepoById` throws), `:57-58` (private entries carry `statusNote`), `lib/tools.test.ts:57-62` (tool copy never contains `github.com` or `swcstudiospace/substrate\|agent-substrate`), `lib/schema-tools.test.ts:25-29` (no `codeRepository` for Substrate), `lib/example-build-plans.test.ts:86-87` (no private/retired name linked). Repo-wide grep for `swcstudiospace/substrate` and `swcstudiospace/agent-substrate`: 0 hits outside the intentional guard lists. Owner-curated plain-text private names on `app/docs/page.tsx` are outside the registry per clarified PRD-01 and correctly left as an owner follow-up, not a gap. |
| 2 | The Ultrathink, Agent Swarm and Omega Prime pages and every other mention link swcstudiospace/ultrathink, swarm and Omega-Prime, state only verified claims, and Agent Swarm is 30 agents A01-A30 (PRD-02) | ✓ VERIFIED | Registry: `lib/repos.ts:59-74` (ultrathink), `:93-112` (swarm, `counts: {agents: 30, coreAgents: 15, ...}`), `:133-151` (Omega-Prime, `formerNames: ["omes-bot"]`). Copy derives counts: `lib/content.ts:1585` (`${swarmAgentCount} specialised SI agents, A01 to A${swarmAgentCount}`), `:1587-1593` (FAQ roster A01-A30), `lib/deck.ts:4-7` (throws unless registry holds roster counts). Ming docs carry corrected URLs: `docs/ming/01-what-we-build.md:43` (ultrathink URL + formerly claude-ultrathink), `:45` (swarm URL + 30 agents A01-A30), `:46` (Omega-Prime + renamed from omes-bot); `docs/ming/29-products-services-tools.md:43,47` same. Blog: `content/blog/introducing-spectrum-web-co.md:153` (30 agents). Former-name mentions are `formerNames` on public entries only — no stale link target remains. |
| 3 | The Agent Substrate page shows no GitHub URL, says the repository is private with access by request, and no longer claims a sandbox per agent (PRD-03) | ✓ VERIFIED | Page wiring renders the link only when `repoUrl` returns one: `app/tools/[slug]/page.tsx:104-105,136` (`const url = repoUrl(repo)`; `{url ? <ButtonLink href={url}> : <ButtonLink href={secondaryCta}>}`), so Substrate renders `repoCta` "Request early access" with no repository link. Copy: `lib/content.ts:1694` ("It is private, in build, with early access by request, and there is no public repository"), `:1717` ("Agent Substrate is private and in build. There is no public repository, and early access is by request"), `:1674-1675` (FAQ "Does Agent Substrate sandbox SI coding agents?" — "per-agent sandboxing is not one of its published claims ... Sandboxed execution is the job of Realm"), `:1705-1706` (ledger section points at Realm for sandboxing). Schema: `lib/schema.ts:284-288` omits `codeRepository`/`sameAs` when null (test `lib/schema-tools.test.ts:25-29`). |
| 4 | /tools/realm exists with the sourced facts and caveats of D-07, FAQ and structured data, its own rig, a fifth Toolbench station, and entries in the tools index, sitemap, llms.txt and the docs page (PRD-04) | ✓ VERIFIED | Tool entry: `lib/content.ts:1727-1731` (`slug: "realm"`, `repoId: "realm"`, definition with `repoSpdx(realmRepo)`), `:1736-1802` (FAQ: what is Realm, advisory-mode default, licensing/versioning, USSR-stack relation, pre-release caveats), realm tool count via `repoCount(realmRepo, "tools")` (`:1553`). Page: `app/tools/[slug]/page.tsx:26` realm rig mapping renders like every tool (registry → `repoById`/`repoUrl`/`repoPath`, structured data `toolSchema(tool)`). Rig: `lib/rigs/realm.ts` exports `buildRealmRig`; `lib/rigs/states/realm.ts` exports `REALM`/`realmStates`; wired via `lib/rigs/registry.ts:36` (lazy `realm: () => import(...buildRealmRig)`) and `lib/rigs/states/index.ts:29,67`. Fifth station: `lib/rigs/states/tools.ts:31-38` (`sandbox: st("Realm", ...)`), formations `tools:sandbox` in `lib/rigs/tools.ts:174-189`, layout spot `sandbox` in `lib/rigs/tools-layout.ts:10`, index labels in `app/tools/page.tsx:15-21` (`sandbox → Realm`). Sitemap derives from registry (`app/sitemap.ts:47` maps `tools.items` → `/tools/<slug>`); docs page lists realm docs (`app/docs/page.tsx:24`); llms route reads the same tools list. |
| 5 | Build plans, the deck, Ming's knowledge docs, the blog and the README carry the corrected URLs and counts, the Tavus prompts stay within the 5,000-token limit, and the knowledge base still needs an operator re-provision (PRD-05) | ✓ VERIFIED | Build plans derive from registry: `lib/example-build-plans.ts:58-61` (`publicRepo("agent-swarm")`, required counts), `:296-300` (Swarm outcome uses `${SWARM_AGENTS}`); guard `lib/example-build-plans.test.ts:92-96`. Deck: `lib/deck.ts:4-7` (registry-derived `SWARM_AGENTS`, throws if missing). Ming: `docs/ming/01-what-we-build.md:43-47` corrected URLs/counts; `29-products-services-tools.md:43,47` same. Blog `introducing-spectrum-web-co.md:153` (30 agents). README product-repository-facts section carries corrected URLs. Tavus: `scripts/tavus-pal.mjs:125-128` (`toolCode` via `repoUrl(repoById(...))`, "Not public yet." when null), `:932` budget log, enforced by `lib/tavus-pal-script.test.ts:67-82` (both dry-run prompts under `PROMPT_TOKEN_LIMIT`). KB re-provision correctly remains an operator step (needs fresh authorisation; `scripts/tavus-pal.mjs` never run here) — recorded as follow-up, not a gap. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/repos.ts` (registry, accessors) | Single source; null URL/path for private | ✓ VERIFIED | Discriminated union; substrate entry has no `github` block; `repoUrl`/`repoPath` null-gated; `publicRepoById` throws for private; `repoVersion`/`repoSpdx`/`repoCount` throw for unrecorded facts |
| `lib/content.ts` (realm entry, `repoId`) | Realm tool + `Tool.repoId` migration | ✓ VERIFIED | `Tool` carries `repoId`; realm/swarm/substrate/omega/ultrathink entries derive licence/version/counts from registry; order agent-swarm, agent-substrate, realm, omega, ultrathink |
| `app/tools/[slug]/page.tsx` | Registry-driven page, link only when URL exists | ✓ VERIFIED | `repoById(tool.repoId)` → `repoUrl`/`repoPath`; link-or-CTA branch; `statusNote` rendered; realm renders through the same path |
| `app/tools/page.tsx` | Index with fifth station label | ✓ VERIFIED | `sandbox → Realm` label; scenes map `realm: "sandbox"` |
| `app/docs/page.tsx` | Realm docs + owner-curated private list untouched | ✓ VERIFIED | Realm doc list present; otherKnowledge private names are plain text outside the registry (owner follow-up per clarified PRD-01) |
| `lib/rigs/realm.ts` + `lib/rigs/states/realm.ts` | Realm rig + states | ✓ VERIFIED | `buildRealmRig` loader target; `REALM`/`realmStates` mapped in registry + states index |
| `lib/rigs/tools.ts`, `states/tools.ts`, `tools-layout.ts` | Fifth Toolbench station | ✓ VERIFIED | `tools:sandbox` formation, `sandbox` state + layout spot |
| `lib/schema.ts` toolSchema | Registry-driven codeRepository/licence/version | ✓ VERIFIED | `codeRepository` only when `repoUrl` non-null; licence/version from repo |
| `lib/deck.ts`, `lib/example-build-plans.ts` | Registry-derived counts | ✓ VERIFIED | Both throw/fail without registry facts; no hardcoded 30 |
| `docs/ming/*`, blog, README | Corrected URLs/counts | ✓ VERIFIED | Spot-checked above; former names only for public repos |
| `scripts/tavus-pal.mjs` | Registry-backed toolCode, token budget | ✓ VERIFIED | `repoUrl`/`repoById` backed; budget test enforced |
| Test files (repos, tools, schema-tools, realm, realm-geometry, rigs/tools) | Registry/page/schema/rig invariants | ✓ VERIFIED | Present; orchestrator-observed runs: vitest 139 files / 2011 tests passed; only suites named in the plan scope plus shared-suite totals |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/tools/[slug]/page.tsx` | registry | `repoForTool`/`repoById`, `repoUrl` link gate | ✓ WIRED | Link rendered only when `url` non-null; Substrate gets CTA instead |
| `lib/schema.ts` toolSchema | registry | `repoById` + `repoUrl` | ✓ WIRED | `codeRepository`/`sameAs` omitted for private; licence/version from repo |
| `lib/rigs/registry.ts` + `states/index.ts` | realm rig | lazy `buildRealmRig`, `realm: realmStates` | ✓ WIRED | Loader target = anchor-tested rig |
| `lib/deck.ts`, `lib/example-build-plans.ts` | registry | `repoForTool`, `publicRepo`, `repoCount` | ✓ WIRED | Throw on missing facts; tests pin derived numbers |
| `scripts/tavus-pal.mjs` | registry | `repoUrl`, `repoById` | ✓ WIRED | `toolCode` returns "Not public yet." for Substrate |
| registry → sitemap/llms/docs/feeds | tools index | `tools.items` mapping | ✓ WIRED | `/tools/realm` reachable through the same derived listings |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| tool page link | `url = repoUrl(repo)` | `lib/repos.ts` public `github.repo` | Yes — null for Substrate, URL for public | ✓ FLOWING |
| schema `codeRepository` | `repoUrl(repo)` | same | Yes — omitted for Substrate | ✓ FLOWING |
| Swarm 30-agent copy | `swarmAgentCount`/`repoCount` | registry `counts.agents` | Yes — build fails if missing | ✓ FLOWING |
| Realm caveats | `realmRepo.statusNote`/release | registry entry | Yes — rendered on page + FAQ | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Private repo yields no link material | `node -e` on `lib/repos.ts` pure accessors (repoUrl/repoPath null for substrate) + `lib/repos.test.ts`, `lib/tools.test.ts`, `lib/schema-tools.test.ts` guards | Observed by the orchestrator: vitest 139 files / 2011 tests passed; built-output grep 0 hits for `swcstudiospace/substrate` in `.next/static` + `.next/server/app` | ✓ PASS (orchestrator-observed) |
| Realm page serves with rig + FAQ + structured data | `curl http://127.0.0.1:3477/tools/realm` + Playwright stage/case-study specs + SEO crawl (breadcrumb, wordCount, JSON-LD valid on all 55 URLs) | Observed by the orchestrator: production build of the final tree served; realm included in 312-run responsive audit; SEO crawl valid | ✓ PASS (orchestrator-observed) |
| Type/lint/build gates | `npx tsc --noEmit`, `npm run lint`, keyless `npm run build` | Observed by the orchestrator: tsc exit 0; lint 0 errors; build exit 0, 243 static pages | ✓ PASS (orchestrator-observed) |

No verifier-run builds, tests, or dev servers were started (machine saturated; orchestrator runs cited as observed evidence per assignment).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PRD-01 | aimee-51-01-PLAN.md | Single registry; private-in-registry yields no URL/path/link | ✓ SATISFIED | Truth 1 |
| PRD-02 | aimee-51-01-PLAN.md | Correct Ultrathink/Swarm/Omega links; verified claims; 30 agents A01-A30 | ✓ SATISFIED | Truth 2 |
| PRD-03 | aimee-51-01-PLAN.md | Substrate: no URL, private-by-request, no sandbox-per-agent | ✓ SATISFIED | Truth 3 |
| PRD-04 | aimee-51-01-PLAN.md | /tools/realm + rig + station + index/sitemap/llms/docs | ✓ SATISFIED | Truth 4 |
| PRD-05 | aimee-51-01-PLAN.md | Corrected downstream copy; Tavus prompts in budget; KB re-provision is operator step | ✓ SATISFIED | Truth 5 |

No orphaned requirements: all five PRD-01–PRD-05 IDs in the plan map to the phase's truths above.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | `TBD`/`FIXME`/`XXX` in phase files | None | No hits in the phase's implementation files |
| `lib/repos.ts` | 128 | Realm `statusNote` lost markdown backticks (plain text after late edit) | ℹ️ Info | Intentional per orchestrator note; plain text renders correctly; fingerprinted after the edit |
| `lib/deck.ts` | 31 | "30 3D engine rigs" vs 35 rigs in registry | ℹ️ Info | Pre-existing upstream-count drift, recorded as owner follow-up in SUMMARY; outside this phase's URL/count scope |
| `app/docs/page.tsx` | 28-39 | Other private repo names as plain text in `otherKnowledge` | ℹ️ Info | Owner-curated list outside the registry; explicitly excluded from PRD-01 by clarification; owner follow-up |

### Human Verification Required

None. All truths are verified against code read at file:line plus orchestrator-observed test/build/crawl evidence. The only remaining operator item (Tavus KB re-provision, `scripts/tavus-pal.mjs` needs fresh authorisation) is an out-of-scope owner/operator action, not a code gap, and is not claimed as verified behavior.

### Gaps Summary

No gaps. Every must-have truth is VERIFIED with code evidence, the clarified PRD-01 scope is honored (registry-private rule enforced; docs-page plain-text list left as flagged owner follow-up), and the late `statusNote` plain-text edit is fingerprinted in.

---

_Verified: 2026-10-26T23:30:00Z_
_Verifier: Claude (gsd-verifier, wave7-verifiers-4)_
