---
phase: aimee-51-ussr-stack-product-pages
verified: 2026-11-26T00:00:00Z
status: human_needed
score: 4/5 must-haves verified
covered_files:
  - ".planning/milestones/v2.2-REQUIREMENTS.md"
  - ".planning/milestones/v2.2-phases/aimee-51-ussr-stack-product-pages/aimee-51-01-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-51-ussr-stack-product-pages/aimee-51-01-SUMMARY.md"
  - "README.md"
  - "app/case-studies/[slug]/page.tsx"
  - "app/docs/page.tsx"
  - "app/llms.txt/route.test.ts"
  - "app/products/[slug]/page.tsx"
  - "app/sitemap.ts"
  - "app/tools/[slug]/page.tsx"
  - "app/tools/page.tsx"
  - "content/blog/bots-vs-agents.md"
  - "content/blog/introducing-spectrum-web-co.md"
  - "content/case-studies/hypergrok-trading-desk.md"
  - "content/case-studies/ompos.md"
  - "content/case-studies/openflow.md"
  - "content/case-studies/programming-desk.md"
  - "content/case-studies/pumpgrok.md"
  - "content/case-studies/purple-team.md"
  - "content/case-studies/recruitment-desk.md"
  - "docs/ming/01-what-we-build.md"
  - "docs/ming/02-solution-architecture-playbook.md"
  - "docs/ming/03-reference-architectures.md"
  - "docs/ming/04-discovery-questions.md"
  - "docs/ming/29-products-services-tools.md"
  - "lib/blog.test.ts"
  - "lib/blog.ts"
  - "lib/case-study-repos.ts"
  - "lib/content.ts"
  - "lib/deck.ts"
  - "lib/example-build-plans.test.ts"
  - "lib/example-build-plans.ts"
  - "lib/llms.ts"
  - "lib/markdown-twin.ts"
  - "lib/ming-kb.ts"
  - "lib/ming-plans.ts"
  - "lib/product-case-studies.ts"
  - "lib/repo-tokens.test.ts"
  - "lib/repo-tokens.ts"
  - "lib/repos.test.ts"
  - "lib/repos.ts"
  - "lib/rigs/hive.ts"
  - "lib/rigs/meta.ts"
  - "lib/rigs/news-rigs.test.ts"
  - "lib/rigs/realm-stage-geometry.test.ts"
  - "lib/rigs/realm.test.ts"
  - "lib/rigs/realm.ts"
  - "lib/rigs/registry.ts"
  - "lib/rigs/states/grid.ts"
  - "lib/rigs/states/hive.ts"
  - "lib/rigs/states/index.ts"
  - "lib/rigs/states/realm.ts"
  - "lib/rigs/states/tools.ts"
  - "lib/rigs/tools-layout.ts"
  - "lib/rigs/tools.test.ts"
  - "lib/rigs/tools.ts"
  - "lib/rigs/types.ts"
  - "lib/schema-tools.test.ts"
  - "lib/schema.ts"
  - "lib/tools.test.ts"
  - "next.config.ts"
  - "scripts/tavus-pal.mjs"
covered_digest: "v3:sha256:4336bd93e08c820d1c35e1e5ba07b4ad7b140cd2dcc24427551233865fdc8a1c"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "5/5 must-haves verified"
  previous_head: 35dd8bc
  head: 9214d5d
  gaps_closed:
    - "PRD-01 registry scope: five case studies + Ming docs now read repository facts through {{repo:...}} tokens resolved by lib/repo-tokens.ts (grep: hypergrok 11, ompos 11, programming-desk 5, pumpgrok 5, purple-team 9, ming docs 1-4 each). No hand-written github.com/swcstudiospace URLs remain in content/case-studies/*.md at HEAD (empty grep)."
    - "recruitment-swarm 404: no recruitment-swarm as a site link at HEAD. Remaining hits are internal repo docs (docs/case-studies/evidence/recruitment-swarm.md naming local checkout path /root/src/repos/recruitment-swarm), not site copy; content/case-studies/recruitment-desk.md cites no 404 repository."
    - "/docs private names: implemented per PRD-01 'flagged, not changed' — app/docs/page.tsx:37-41 lists a private repository by name only with paths: []."
  gaps_remaining:
    - "Tavus knowledge-base re-provision (operator): scripts/tavus-pal.mjs --check cannot run here (needs TAVUS_API_KEY/TAVUS_PAL_ID env, usage error observed 2026-11-26). Prior pass recorded 0 drift after recrawl; not re-proven at HEAD by this pass."
    - "Claude Code install-route owner decision: carried open from prior passes; no new evidence to close it."
    - "Spoken Ming-call leg: owner live-call item (human_needed since 2026-11-19), not closable from the tree."
  regressions: []
human_verification:
  - test: "Operator re-runs scripts/tavus-pal.mjs --check (and --outbound --check) against live PALs after deploy"
    expected: "Exit 0 with 0 drift for both PALs"
    why_human: "Needs live Tavus API keys and provider state — not observable from the tree"
  - test: "Owner rules on the Claude Code install-route conflict and the spoken Ming-call wording"
    expected: "Owner decision recorded; copy adjusted if required"
    why_human: "Owner decision, not verifiable from code"
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 51: USSR Stack Product Pages Verification Report

**Phase Goal:** Ultrathink, Agent Substrate, Agent Swarm and Realm (the USSR stack) each have an accurate page with correct GitHub URLs read from one source.
**Verified:** 2026-11-26 at HEAD 9214d5d (main). Verification-refresh: prior VERIFICATION.md (2026-11-19, human_needed, digest adbb59e0) was stale per `verification.status` (7 moved covered files); this report re-reads the current tree and regenerates the fingerprint.
**Rename note:** Agent Swarm / Agent Substrate are the HEAD names (slugs `swarm`, `substrate` at lib/content.ts:1749, 1821) — assessed against HEAD, the rename having landed in phases 59-62. No page exists under old names; none is required.
**Mode:** Read-only. No build/lint/full-suite run (orchestrator wave gate). One targeted Vitest run below.

## Goal Achievement

### Observable Truths

| # | Truth (PRD) | Status | Evidence |
|---|---|---|---|
| 1 | PRD-01: `lib/repos.ts` + `lib/case-study-repos.ts` are the only places a URL/visibility/licence/version/count is written; private repo produces no link | ✓ VERIFIED | `lib/repos.ts:10` GITHUB_OWNER; entries ultrathink/substrate/swarm/realm/omega-prime `lib/repos.ts:71,91,109,130,153`; `repoUrl`/`repoPath` return null for private `lib/repos.ts:177,180`. Tokens: `lib/repo-tokens.ts:4-10,59` rejects stray tokens; usage grep above. `lib/repos.test.ts` + `lib/repo-tokens.test.ts` pass (271-test targeted run). Case studies: no hand-written github.com/swcstudiospace URLs at HEAD (empty grep) |
| 2 | PRD-02: Ultrathink, Swarm, Omega Prime pages link current repos, verified claims only, 30 agents | ✓ VERIFIED (code leg) | `lib/repos.ts:71` ultrathink (former claude-ultrathink), `:109` swarm (former agent-swarm), `:153` Omega-Prime; counts from `agents.json` A01-A30 per `lib/repos.ts:119,124`; rendered via `app/tools/[slug]/page.tsx:104-105,268` and `lib/schema.ts:277-278`. Spoken-copy leg is owner item (see Human Verification) |
| 3 | PRD-03: Substrate shows no GitHub URL, private-by-request, no sandbox-per-agent claim | ✓ VERIFIED | Private entry carries no github block `lib/repos.ts:91` (`PrivateRepo` `lib/repos.ts:57`); page/llms/schema emit no link (`repoUrl` null → no link, `app/tools/[slug]/page.tsx:105`); copy states private + request access `lib/content.ts:1851,1885`; sandbox FAQ names one sandbox per Graph ID from the private host source and says it is not yet installed `lib/content.ts:1842-1843` — the unverified per-agent claim is gone |
| 4 | PRD-04: `/tools/realm` with sourced facts, caveats, FAQ, structured data, own rig, Toolbench station, index/sitemap/llms/docs entries | ✓ VERIFIED | Slug `realm` `lib/content.ts:1895`; registry entry `lib/repos.ts:130` (verifiedAt 2026-11-19, releaseLine v0.6.x); rig `lib/rigs/realm.ts` + `lib/rigs/states/realm.ts` wired via `lib/rigs/registry.ts` + `states/index.ts` realm mapping; sitemap from `tools.items` `app/sitemap.ts:55`; llms from `tools.items` `lib/llms.ts:58,117`; docs entry `app/docs/page.tsx:24`; rig tests pass in targeted run |
| 5 | PRD-05: Build plans, deck, Ming docs, blog, README carry corrected URLs/counts; Tavus KB needs operator re-provision | ⚠️ CODE VERIFIED / OPERATOR OPEN | `lib/deck.ts:2-5`, `lib/example-build-plans.ts:48-50` derive from registry; `lib/rigs/meta.ts` agent counts derive from registry; Ming docs + blog use `{{repo:}}` tokens (grep counts above). Operator re-provision NOT re-proven at HEAD (see Human Verification) — carried as human_needed, never waived |

**Score:** 4/5 truths verified; 1 operator-open (human_needed overall).

### Required Artifacts

| Artifact | Status | Details |
|---|---|---|
| `lib/repos.ts` | ✓ VERIFIED | Registry + accessors present, substantive, wired; `repos.test.ts` passes |
| `lib/rigs/realm.ts`, `lib/rigs/states/realm.ts` | ✓ VERIFIED | Build + states, wired via registry; geometry + rig tests pass |
| `lib/content.ts` realm entry + `repoId` | ✓ VERIFIED | Five USSR tools incl. realm, omega, ultrathink |
| `lib/repos.test.ts`, `lib/tools.test.ts`, `lib/schema-tools.test.ts`, `lib/rigs/realm.test.ts`, `lib/rigs/tools.test.ts`, `lib/repo-tokens.test.ts` | ✓ VERIFIED | All pass (271 tests, 6 files) |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `app/tools/[slug]/page.tsx` | `lib/repos.ts` | `repoById` + `repoUrl` | ✓ WIRED | :11 import, :104-105 usage |
| `lib/schema.ts` | registry | `codeRepository` from `repoUrl` | ✓ WIRED | :277-278 |
| `lib/deck.ts`, `lib/example-build-plans.ts` | registry | `repoForTool`, counts, URLs | ✓ WIRED | deck :2-5; plans :48-50 |
| sitemap/llms/docs | `tools.items` | single derivation | ✓ WIRED | sitemap :55, llms :58/:117, docs :24 |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Registry/page/rig/token tests | `npx vitest run lib/repos.test.ts lib/tools.test.ts lib/schema-tools.test.ts lib/rigs/realm.test.ts lib/rigs/tools.test.ts lib/repo-tokens.test.ts` | 6 files, 271 tests passed | ✓ PASS |
| Tavus drift check | `node scripts/tavus-pal.mjs --check` | Usage error: needs TAVUS_API_KEY/TAVUS_PAL_ID | ? SKIP → human |

Full `npm test` / `lint` / `build` NOT run (per assignment; orchestrator wave gate).

### Requirements Coverage

| Requirement | Status | Evidence |
|---|---|---|
| PRD-01 | ✓ SATISFIED (code) | Truth 1; owner scope items closed at HEAD as recorded above |
| PRD-02 | ✓ SATISFIED (code) | Truth 2; spoken leg owner-open |
| PRD-03 | ✓ SATISFIED | Truth 3 |
| PRD-04 | ✓ SATISFIED | Truth 4 |
| PRD-05 | Code ✓ / publish operator-open | Truth 5 |

No orphaned requirements: all PRD-01..05 claimed by aimee-51-01.

### Anti-Patterns Found

None in covered paths at HEAD (grep for hostname literals in case studies is empty; token stray-guard `lib/repo-tokens.ts:59` throws on unresolved tokens).

### Human Verification Required

See frontmatter: (1) operator Tavus `--check` re-run against live PALs; (2) owner Claude Code install-route decision + spoken Ming-call wording.

---

_Verified: 2026-11-26_
_Verifier: gsd-verifier (Verify51)_
