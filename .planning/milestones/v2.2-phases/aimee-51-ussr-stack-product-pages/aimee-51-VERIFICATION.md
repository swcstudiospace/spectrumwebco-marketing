---
phase: aimee-51-ussr-stack-product-pages
verified: 2026-11-19T03:10:00Z
status: gaps_found
score: 3/5 must-haves verified
covered_files:
  - ".planning/milestones/v2.2-REQUIREMENTS.md"
  - ".planning/milestones/v2.2-phases/aimee-51-ussr-stack-product-pages/aimee-51-01-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-51-ussr-stack-product-pages/aimee-51-01-SUMMARY.md"
  - "README.md"
  - "app/case-studies/[slug]/page.tsx"
  - "app/docs/page.tsx"
  - "app/llms.txt/route.test.ts"
  - "app/products/[slug]/page.tsx"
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
  - "lib/rigs/realm.ts"
  - "lib/rigs/registry.ts"
  - "lib/rigs/states/grid.ts"
  - "lib/rigs/states/hive.ts"
  - "lib/rigs/states/index.ts"
  - "lib/rigs/states/realm.ts"
  - "lib/rigs/states/tools.ts"
  - "lib/rigs/types.ts"
  - "lib/schema-tools.test.ts"
  - "lib/schema.ts"
  - "lib/tools.test.ts"
  - "next.config.ts"
  - "scripts/tavus-pal.mjs"
covered_digest: "v3:sha256:0344a255679716536bedb362649f3bf7135ffd88acefd0a3bbe60120a857d41b"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "2/5 must-haves verified"
  previous_head: bb70a9a
  head: 35dd8bc
  gaps_closed:
    - "PRD-01: Swarm's missing licence is now a registry fact read through {{repo:swarm.licence}} (lib/repo-tokens.ts:8, :21, lib/repos.ts:213-215) and repoLicence/repoLicenceClause (lib/content.ts:1756, :1777, :1787); docs/ming/01:46, 02:76, 04:57, 29:47 and both blog posts (bots-vs-agents.md:100, introducing-spectrum-web-co.md:26, :157) use the token. lib/repo-tokens.test.ts:119 fails any hand-written 'no licence' prose in case studies, blog posts and Ming docs. Live swarm: license null, public."
    - "PRD-05 republish: both Ming PALs republished from main and --check exits 0 with 0 drift (orchestrator evidence 2026-11-19: meet p3d4964b89c3 102 ok, voice p59f24f7ac73 101 ok, one 'unknown' each for layers.knowledge_base, which the API does not report). Knowledge base: 48 swc-ming documents, all ready, recrawled 2026-11-18/19; 01-what-we-build (d2-31ae39980303) last crawled 2026-11-19T02:59:18Z from https://www.spectrumweb.co/ming/kb/01-what-we-build.md (tavus_document_list, read-only)."
    - "Owner items carried since a147187: recruitment-desk.md no longer cites the 404 recruitment-swarm repository (rg finds no 'recruitment-swarm' in content, lib or app), and app/docs/page.tsx prints no github.com URL and no private repository name."
  gaps_remaining:
    - "PRD-04: the Realm release line and the host-id caveat are stale again (below)."
    - "PRD-05: the published Ming docs carry the same stale Realm release line."
  regressions:
    - "Realm started milestone v6.0 at 2026-11-18T18:30:25Z (2e59babd, 'release line 0.6.x'); v0.6.0 published 18:44:33Z and v0.6.6 is latest at 2026-11-19T02:53:31Z (live main 1e7ca3ed, package.json 0.6.6, release/milestone.json {milestone v6.0, minor 6}). The site and Ming docs say the v0.5.x line (lib/repos.ts:137, :145). Live README.md:21: 'Only the latest release line is supported: currently 0.5.x, and 0.6.x from its first release', and 0.6.x has had its first release."
    - "Realm dbd42cfa (2026-11-18T20:15:31Z, '#196 host ids and recipes for Muse Code, Prime Agent and Grok Build; launchers carry --host') gave those three hosts host ids muse-code, prime-agent and grok-build (live README.md:258-261, :273). lib/content.ts:1919 still says Grok Build 'has no host id of its own' and 'Muse Code and Prime Agent have no host id, so their launcher stays realm mcp: use the opt-out ...'."
    - "Both upstream changes predate the a5ea4cf merge (2026-11-19T01:44:49Z), so /tools/realm was stale when PR #263 deployed. A release line is not stable either: Realm opened v4.0, v5.0 and v6.0 within 22 hours (milestone.json history 20a3eb8d, 2159258d, 2e59babd)."
gaps:
  - truth: "/tools/realm carries sourced facts with honest pre-release caveats (PRD-04, SC4)"
    status: failed
    reason: "Two facts are wrong against live Realm main 1e7ca3ed (gh api, 2026-11-19 ~03:05Z), both served on production https://www.spectrumweb.co/tools/realm (curl 200). (1) 'v0.5.x is the current release line' and 'on the v0.5.x release line' (lib/repos.ts:137, :145 via repoReleaseLine at lib/content.ts:1915, :1927, :1945, :1968, and in the hero, FAQ and FAQPage JSON-LD); live latest is v0.6.6 on the 0.6.x line (milestone v6.0, minor 6). (2) lib/content.ts:1919 says Grok Build has no host id and Muse Code and Prime Agent have no host id and must use the opt-out; live README.md:258-261 and :273 give host ids grok-build, muse-code and prime-agent, registered with --host by realm host install. The --host claude route (:1919) and Hermes --host hermes are correct. Still correct: AGPL-3.0-only, private package, Node >=22.13.0 (package.json:4-5, :50), six tools exec/read/write/list/status/retry (src/contract/tools.schema.json), tarball release assets (agent-realm-0.6.6.tgz, .cdx.json, SHA256SUMS), 0.<milestone>.<part> with a release per green push (README.md Versioning), Linux only (README.md:23), fail-closed default (README.md:15)."
    artifacts:
      - path: "lib/repos.ts"
        issue: ":137 releaseLine 'v0.5.x' (comment :136 cites minor 5), :145 statusNote 'v0.5.x is the current release line', :134-135 0.5.9/v0.5.9, verifiedAt :146 2026-11-18"
      - path: "lib/content.ts"
        issue: ":1919 'has no host id of its own' (Grok Build) and 'Muse Code and Prime Agent have no host id, so their launcher stays realm mcp: use the opt-out ...'"
    missing:
      - "Refresh Realm to the v0.6.x line (release/milestone.json minor 6), 0.6.6/v0.6.6 for the record, and bump verifiedAt; or stop quoting a line that turns over about daily and say 'pre-release 0.x, a GitHub release on every green push; see Releases'."
      - "Rewrite the :1919 host paragraph: Muse Code, Prime Agent and Grok Build have host ids muse-code, prime-agent and grok-build, and realm host install <id> writes the launcher with --host; a Grok Build session on the shared Claude bundle is attributed claude; the opt-out (capabilityTokens.mode off) is only for a bare launcher."
      - "Update the lib/repos.ts:144 comment: upstream README.md:21 now names 0.5.x and 0.6.x, not 0.3.x."
  - truth: "Build plans, the deck, Ming's knowledge docs, the blog and the README carry the corrected URLs and counts; Tavus re-provision publishes the docs (PRD-05, SC5)"
    status: partial
    reason: "URLs, counts and licences are correct and published: Ultrathink 1.21.2, Swarm 30 agents, 'no licence file', Substrate with no URL (served at /ming/kb/01-what-we-build.md and in Tavus chunk d2-31ae39980303_chunk_10). Both PALs check clean. But the published Ming docs state the stale Realm line: production /ming/kb/01-what-we-build.md, 02-solution-architecture-playbook.md and 29-products-services-tools.md serve 'the v0.5.x release line' ({{repo:realm.line}} at docs/ming/01:48, 02:78, 29:63), and Tavus recrawled 01-what-we-build at 2026-11-19T02:59:18Z from that URL."
    artifacts:
      - path: "docs/ming/01-what-we-build.md"
        issue: ":48 {{repo:realm.line}} resolves to v0.5.x (live 0.6.x)"
      - path: "docs/ming/02-solution-architecture-playbook.md"
        issue: ":78 {{repo:realm.line}} resolves to v0.5.x"
      - path: "docs/ming/29-products-services-tools.md"
        issue: ":63 {{repo:realm.line}} resolves to v0.5.x"
    missing:
      - "After the PRD-04 fix deploys, recrawl the three Realm-bearing swc-ming documents (01-what-we-build, 02-solution-architecture-playbook, 29-products-services-tools) and re-run node scripts/tavus-pal.mjs --check and --check --outbound (exit 0)."
human_verification:
  - test: "In the live intro call (docs/OWNER-ACTIONS-v2.2.md section 3, 'Before you start', third tick: both Ming PALs check clean), ask Ming what Realm is and which release line it is on, and what Swarm's licence is."
    expected: "Ming says Realm is pre-release on the current line from Releases (after the PRD-04 fix and recrawl), and that Swarm's code is public with no licence file."
    why_human: "What Ming says from the knowledge base is observable only on a live call."
  - test: "Owner decides whether hypergrok-trading-desk.md:37 and :90 (the upstream authors' MIT release) stay as hand-written third-party facts."
    expected: "Kept as third-party attribution, or tokenised."
    why_human: "The registry records SWC's fork, not the upstream project. Whether an upstream licence counts as a PRD-01 fact is a scope call."
---

# Phase 51: USSR Stack Product Pages Verification Report

## Re-verification 2026-11-19 (main 35dd8bc)

**Scope:** branch chore/v22-closeout-records from origin/main 35dd8bc. PR #263 merged as a5ea4cf (2026-11-19T01:44:49Z) and deployed; PR #262 a7f9337 and PR #264 35dd8bc change no Realm, registry or token copy. Every covered file matches 35dd8bc (`git status` lists only other phases' planning files).
**Upstream read this pass (`gh api`, 2026-11-19 ~03:05Z, read-only):** ultrathink main cad5914f (22 commits since c3348a2a; they change CHANGELOG.md, docs/configuration.md (+1) and docs/ship.md (+3 -1, a CLI flag note), not README.md or package.json); realm main 1e7ca3ed (latest release v0.6.6); swarm main faa3c5b0 (unchanged); Omega-Prime main 9ead689c (unchanged); substrate main 0be585e7 (private, 0 commits since the last pass).
**Production read (curl, 2026-11-19):** https://www.spectrumweb.co/tools/realm, /tools/swarm and /ming/kb/{01-what-we-build,02-solution-architecture-playbook,29-products-services-tools}.md, all HTTP 200.
**Tavus (read-only):** `tavus_document_list` and `tavus_document_chunks` for 01-what-we-build (d2-31ae39980303): status ready, last crawled 2026-11-19T02:59:18Z. PAL republish and `--check` results are orchestrator evidence (2026-11-19), not re-run here.
**This pass ran:** `npx vitest run lib/repo-tokens.test.ts lib/repos.test.ts lib/tools.test.ts lib/schema-tools.test.ts app/llms.txt/route.test.ts lib/example-build-plans.test.ts lib/ming-kb.test.ts lib/blog.test.ts`: 8 files, 308 tests passed.

| # | Criterion | Status | Evidence at 35dd8bc |
| --- | --- | --- | --- |
| 1 (PRD-01) | Registry is the only place a repo URL, visibility, licence, version or agent count is written; a private repo never links | ✓ VERIFIED | The licence token closes the bb70a9a gap: `{{repo:<id>.licence}}` renders the SPDX id or "no licence file" (`lib/repo-tokens.ts:8, :21`, `lib/repos.ts:213-215`); `repoLicenceClause` renders "under …" or "with no licence file" (`lib/repos.ts:219`). Swarm copy uses them: `lib/content.ts:1756, :1777, :1787`; `docs/ming/01:46, 02:76, 04:57, 29:47`; `content/blog/bots-vs-agents.md:100`; `content/blog/introducing-spectrum-web-co.md:26, :157`. Guards: raw registry URLs (`lib/repo-tokens.test.ts:74`), every token resolves (`:80`), no patch number or `.version`/`.release` token near an every-push repository (`:106`), no hand-written "no licence" prose (`:119`), all passing. The only remaining hand-written "ships no licence file" lines are the registry `statusNote` fields (`lib/repos.ts:122`, `lib/case-study-repos.ts:85`). Live: swarm license null, public; purple-team and hypergrok-autonomous-desk MIT, public; substrate private, and no `github.com/swcstudiospace/(agent-)substrate` string in app, lib, content, docs, components or README.md. The carried owner items are gone: no `recruitment-swarm` citation, and app/docs/page.tsx prints no github.com URL. |
| 2 (PRD-02) | Ultrathink, Swarm and Omega Prime pages link current repos and state only verified claims, incl. 30 agents | ✓ VERIFIED | Ultrathink: `lib/repos.ts:74` 1.21.2 = live cad5914f `package.json:3`; AGPL-3.0-or-later (`:7`); Bun >=1.2 (`:19`); v0.3.0 is the only release. The hosts table (README.md "Supported hosts": Claude Code, Grok Build, Hermes Agent, Muse Code, Prime Agent, Omp, Cursor source only) matches `lib/repos.ts:79`. The 22 upstream commits change no README or package.json, and the docs/ship.md deletion rewrites a CLI flag note, so the Ship/Linear/Notion FAQ (`lib/content.ts:2081`) still holds. Swarm: agents.json version 1.0.0 with 30 agents (raw read), no release, licence null, main faa3c5b0 unchanged, so the tool and skill counts (`lib/repos.ts:120`) carry. Omega-Prime: pyproject.toml `version = "0.1.0"` (:3), AGPL-3.0-only (:6), no release, main unchanged. |
| 3 (PRD-03) | Substrate: no GitHub URL, private with access by request, no unverified sandbox claim | ✓ VERIFIED | Registry entry private, licence null, statusNote "The repository is private and early access is by request." (`lib/repos.ts:91-92, :101`). No sandbox-per-agent wording in app, lib, content, docs/ming or components (rg, this pass). Live: private, main 0be585e7, 0 commits since the bb70a9a read, so the sandbox FAQ sources carry. |
| 4 (PRD-04) | /tools/realm with sourced facts, pre-release caveats, rig, Toolbench station, structured data, sitemap, docs | ✗ FAILED (gap) | **Fixed since bb70a9a:** copy quotes the release line, never a patch number (`lib/content.ts:1915, :1927, :1945, :1968` via `repoReleaseLine`), and the guard enforces it; the Claude Code route is `claude mcp add realm -- realm mcp --host claude` (`:1919`) = live `docs/hosts/snippets/claude-code.md:128`; Hermes `realm mcp --host hermes` = README.md:260. Wiring (rig, station, tools index, sitemap, llms.txt, docs entry) unchanged and its tests pass. **Fails again:** (a) the line. Production serves "v0.5.x is the current release line" (hero, `lib/repos.ts:145`) and "on the v0.5.x release line" (FAQ and FAQPage JSON-LD). Live Realm is on 0.6.x: milestone v6.0 started 2026-11-18T18:30:25Z (2e59babd), v0.6.0 at 18:44:33Z, v0.6.6 latest at 2026-11-19T02:53:31Z, package.json 0.6.6, release/milestone.json minor 6. (b) the host caveat. `:1919` says Grok Build "has no host id of its own" and "Muse Code and Prime Agent have no host id, so their launcher stays realm mcp: use the opt-out". Since dbd42cfa (2026-11-18T20:15:31Z) they have host ids `grok-build`, `muse-code` and `prime-agent`, and `realm host install` writes each launcher with `--host` (live README.md:258-261, :273). Both changes predate the a5ea4cf merge. **Still correct:** AGPL-3.0-only, private package, Node >=22.13.0, six tools (exec, read, write, list, status, retry), tarball release assets, Linux only, fail-closed default, one release per green push. |
| 5 (PRD-05) | Build plans, deck, Ming docs, blog and README carry corrected URLs and counts; Tavus re-provision publishes them | ✗ PARTIAL (gap) | **Done:** both PALs republished, `--check` 0 drift and exit 0 for meet p3d4964b89c3 and voice p59f24f7ac73; chapter_documents ok; 48 swc-ming documents ready (orchestrator evidence). Published content carries the corrected facts: production `/ming/kb/01-what-we-build.md` and Tavus chunk d2-31ae39980303_chunk_10 state Swarm as "public code, no licence file, manifest version 1.0.0", 30 agents A01 to A30, and Substrate with no public repository. Build plans derive Swarm's clause from the registry (`lib/example-build-plans.ts`); its tests pass. **Stale:** production `/ming/kb/01-what-we-build.md`, `02-solution-architecture-playbook.md` and `29-products-services-tools.md` serve "the v0.5.x release line" (`{{repo:realm.line}}` at docs/ming/01:48, 02:78, 29:63), and Tavus recrawled 01 at 02:59:18Z, after Realm moved to 0.6.x. Same root cause as PRD-04. |

**Score:** 3/5 (PRD-01, PRD-02, PRD-03). PRD-01 moved to verified. PRD-04 failed for a third time because Realm moved after the last fix: a new release line and host ids for three hosts. PRD-05's publish step is done, but what it published repeats the stale Realm line.
**behavior_unverified:** 0.

### Remaining items

1. **Code (orchestrator):** PRD-04. In `lib/repos.ts`, set Realm `releaseLine` to "v0.6.x" (comment: release/milestone.json minor 6), record 0.6.6/v0.6.6, rewrite `statusNote` (:145), update the :144 comment (upstream README.md:21 now names 0.5.x and 0.6.x), and bump verifiedAt. Or stop quoting a line, because Realm opened three lines in 22 hours. Rewrite the host paragraph at `lib/content.ts:1919`: Muse Code, Prime Agent and Grok Build have host ids, `realm host install <id>` writes the `--host` launcher, and the opt-out is only for a bare launcher.
2. **Operator, after item 1 deploys:** recrawl the swc-ming documents 01-what-we-build, 02-solution-architecture-playbook and 29-products-services-tools, then `node scripts/tavus-pal.mjs --check` and `--check --outbound` (exit 0).
3. **Owner, live call (docs/OWNER-ACTIONS-v2.2.md section 3, "Before you start", third tick):** confirm Ming states the current Realm line and Swarm's licence.
4. **Owner (scope; no OWNER-ACTIONS section):** keep or tokenise the upstream-author MIT attribution at `hypergrok-trading-desk.md:37, :90`.

### Fingerprint (35dd8bc)

`node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/milestones/v2.2-phases/aimee-51-ussr-stack-product-pages <53 files>`. The files are the bb70a9a set plus `docs/ming/04-discovery-questions.md`, which now carries `{{repo:swarm.licence}}`. The tool lists 55 entries, including the archived PLAN and SUMMARY. Output `covered_digest`: `v3:sha256:0344a255679716536bedb362649f3bf7135ffd88acefd0a3bbe60120a857d41b`.

## Re-verification 2026-11-18 (HEAD bb70a9a)

### Update (HEAD bb70a9a)

**Scope:** branch chore/v22-milestone-closeout, HEAD bb70a9a (PR #263, not merged). Since ea6cda0, e5c5e9c changed the covered files: the registry refresh (Ultrathink 1.21.2, Realm v0.5.8, v0.5.x line, Prime Agent host), case-study licence tokens, the Swarm build-plan licence clause, and blog token resolution. `git diff --name-only e5c5e9c HEAD` touches no covered path, only app CSS from eb8e9a7. `git status` is clean for every covered file.
**Upstream read this pass (`gh api`, 2026-11-18 ~12:50Z):** ultrathink main c3348a2a; realm main abf7993a; swarm main faa3c5b0 (unchanged); Omega-Prime main 9ead689c (unchanged); substrate 0be585e7 (private, unchanged). No upstream write.
**Gates (orchestrator, this branch, Node 24.22.3):** full vitest 232 files, 4,750 passed, 0 failed; `CONVEX_DEPLOY_KEY="" node scripts/build.mjs` exit 0; tsc, `tsc -p convex/tsconfig.json` and eslint exit 0. Full Playwright at 54d1d8c, and its 8 failures fixed and re-run green (see the ea6cda0 pass below). **This pass ran:** `npx vitest run lib/repo-tokens.test.ts lib/repos.test.ts lib/tools.test.ts lib/schema-tools.test.ts app/llms.txt/route.test.ts lib/example-build-plans.test.ts lib/rigs/news-rigs.test.ts lib/ming-kb.test.ts lib/blog.test.ts`: 9 files, 220 tests passed at bb70a9a (local Node 24.18; none of these files depend on the engines check).

| # | Criterion | Status | Evidence at bb70a9a |
| --- | --- | --- | --- |
| 1 (PRD-01) | Registry is the only place a repo URL, visibility, licence, version or agent count is written; a private repo never links | ✗ PARTIAL (gap) | **Closed since ea6cda0:** `purple-team.md:135` and `hypergrok-trading-desk.md:4, :7, :15, :46` use `{{repo:<id>.spdx}}`. Live: purple-team and hypergrok-autonomous-desk are both MIT and public. `lib/example-build-plans.ts:63` derives the Swarm clause from `SWARM.repo.license` (used at `:302, :329, :353`). The blog loader resolves tokens before front matter (`lib/blog.ts:134-147`), and the guard now scans `content/blog` too (`lib/repo-tokens.test.ts`). Private handling is unchanged: Substrate is private live. **Still open:** Swarm's "no licence" fact is literal prose in `lib/content.ts:1753, :1756, :1777, :1787`, `docs/ming/01-what-we-build.md:46`, `content/blog/introducing-spectrum-web-co.md:26, :157` and `content/blog/bots-vs-agents.md:100`. It is true live (swarm `license` null), but it is written outside the registry and no guard checks it. No token field renders a null licence (`lib/repo-tokens.ts:17, :31`). Owner scope item: `hypergrok-trading-desk.md:37, :90` (upstream authors' MIT). |
| 2 (PRD-02) | Ultrathink, Swarm and Omega Prime pages link current repos and state only verified claims, incl. 30 agents | ✓ VERIFIED | `lib/repos.ts:70` 1.21.2 = live c3348a2a `package.json:3`; release v0.3.0 is the only release (`gh api releases`). Hosts (`lib/repos.ts:74`) = README.md:49-60 (Claude Code, Grok Build, Hermes Agent, Muse Code, Prime Agent, Omp; Cursor source only). AGPL-3.0-or-later = README.md:5, :231-235. Bun >=1.2 = package.json:18-19. The 7 upstream commits since 29026ed change no README, package.json or getting-started file; docs/ship.md and docs/configuration.md gained additive rows only, so the Ship/Linear/Notion FAQ (`lib/content.ts:2081`) still holds. Swarm: agents.json 1.0.0 with 30 agents, no release, no licence, public. Omega-Prime: pyproject 0.1.0, AGPL-3.0-only (`lib/repos.ts` omega entry), no release; GitHub reports NOASSERTION, which the "badge shows Other" copy (`lib/content.ts:2001`) states. |
| 3 (PRD-03) | Substrate: no GitHub URL, private with access by request, no unverified sandbox claim | ✓ VERIFIED | Unchanged since ea6cda0 (no Substrate path in e5c5e9c). Live: private, main 0be585e7, same SHA as the ea6cda0 read. |
| 4 (PRD-04) | /tools/realm with sourced facts and honest pre-release caveats | ✗ FAILED (gap) | **Holds:** AGPL-3.0-only (package.json:5); private package (:4); tarball releases (latest assets: agent-realm-0.5.9.tgz, .cdx.json, SHA256SUMS) and "0.<milestone>.<part>, each green push publishes" = README.md:285; v0.5.x line = release/milestone.json minor 5; fail-closed guard wording = README.md:15; Linux only = README.md:23; the 2026-10-28 Podman 5.7.1 live-suite date = docs/integration/openshell.md:253, :264; Prime Agent host = README.md:261. **Fails:** (a) "The latest release is v0.5.8" (`lib/content.ts:1915, :1927, :1945, :1968`). Live latest is v0.5.9, published 12:29:34Z, after e5c5e9c. Five releases shipped on 2026-11-18 alone, so any pinned patch number goes stale. (b) The FAQ gives `claude mcp add realm -- realm mcp` (`:1919`). Capability tokens default to `enforce`, and a launcher with no `--host` is refused `POLICY_DENIED` (README.md:273). Upstream gives `claude mcp add realm -- realm mcp --host claude` (docs/hosts/snippets/claude-code.md:128). (c) The page has no caveat that Muse Code, Prime Agent and Grok Build have no host id and need the opt-out or a `--host` label (README.md:273). |
| 5 (PRD-05) | Build plans, deck, Ming docs, blog and README carry the corrected URLs and counts; Tavus re-provision publishes them | ✗ PARTIAL (gap + operator) | Ming docs resolve Ultrathink 1.21.2 and the 30-agent count (docs/ming/01:44, :46; 02:76; 29:59). Blog posts resolve tokens (`lib/blog.ts:147`). Deck and README counts are unchanged and current (ea6cda0 pass). `docs/ming/01:48` and `29:63` resolve `{{repo:realm.release}}` to v0.5.8 (live v0.5.9). The Ming PAL republish is not done (orchestrator: after this branch deploys). |

**Score:** 2/5 (PRD-02, PRD-03). PRD-02 moved to verified. PRD-04 failed again for a new reason: Realm moved again today (v0.5.9 and enforced capability tokens). PRD-01 is down to Swarm's licence prose. PRD-05 needs the Realm wording and then the operator republish.
**behavior_unverified:** 0.

#### Remaining items

1. **Code (orchestrator):** PRD-04. Fix the Claude Code route at `lib/content.ts:1919` (`--host claude`), add the capability-token caveat for Muse Code, Prime Agent and Grok Build, and stop pinning the Realm patch number. State the v0.5.x line and link Releases, or refresh to v0.5.9 knowing it will drift. Then bump `lib/repos.ts:137` verifiedAt.
2. **Code (orchestrator):** PRD-01. Add a licence token or helper that renders the SPDX id or "no licence file", and use it in the eight Swarm lines listed in row 1. Extend the guard so it catches hand-written licence prose.
3. **Owner: OWNER-ACTIONS §3 "Before you start" (`docs/OWNER-ACTIONS-v2.2.md:95`, "both Ming PALs check clean"):** after items 1-2 deploy, republish both Ming PALs; `node scripts/tavus-pal.mjs --check` must exit 0 for each.
4. **Owner (scope; no OWNER-ACTIONS section):** keep or tokenise the upstream-author MIT attribution at `hypergrok-trading-desk.md:37, :90`.
5. **Upstream (Realm maintainer, optional):** README.md:21 and SECURITY.md:5 still name 0.3.x as the supported line while v0.5.9 ships.

#### Fingerprint (bb70a9a)

`node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/milestones/v2.2-phases/aimee-51-ussr-stack-product-pages <52 files>`. The files are the ea6cda0 set plus `lib/blog.ts` and `lib/blog.test.ts`; the tool lists 54 entries with the archived PLAN and SUMMARY. Output `covered_digest`: `v3:sha256:a9163eec8c851c18fa59f72f013452cb3fafefbde0d72756fc15f32b7d70335c`.

### Earlier pass the same day (HEAD ea6cda0, superseded by the update above)

**Scope:** branch chore/v22-milestone-closeout, HEAD ea6cda0 (PR #263, not merged). The tree matches HEAD for every covered file. 169 commits since the a147187 pass; covered paths changed include lib/repos.ts, lib/content.ts, app/docs/page.tsx, the case studies, docs/ming and the token resolver (e0c8314).
**Upstream read this pass (2026-11-18):** local clones whose origin/main equals live main: ultrathink (`/root/src/repos/claude-ultrathink`, 29026ed = `gh api .../commits/main`), swarm (`agent-swarm`, faa3c5b), substrate (`agent-substrate`, 0be585e7, private). Realm (60dba2b2) and Omega-Prime (9ead689c) read through `gh api` contents. No upstream write.
**Gates (orchestrator evidence, this branch):** tsc, `tsc -p convex/tsconfig.json` and eslint exit 0 at 54d1d8c; tsc exit 0 at ea6cda0. Full vitest at 54d1d8c: 4,705 passed, the only 6 failures in scripts/build.test.ts from local Node 24.18 < engines ^24.22.1 (environment). Keyless e2e build ran the full Playwright suite at 54d1d8c; the 8 failures were fixed and re-run green (ea6cda0, a8e1739, 069ba60, 3ea93c1). **This pass ran:** `npx vitest run lib/repo-tokens.test.ts lib/repos.test.ts lib/tools.test.ts lib/schema-tools.test.ts app/llms.txt/route.test.ts lib/example-build-plans.test.ts lib/rigs/news-rigs.test.ts lib/ming-kb.test.ts` → 8 files, 190 tests passed at ea6cda0.

### Success criteria

| # | Criterion | Status | Evidence |
| --- | --- | --- | --- |
| 1 (PRD-01) | Registry is the only place repository URL, visibility, licence, version, agent count is written; private repo never links | ✗ PARTIAL (gap) | **Holds:** `lib/repo-tokens.ts:7-44` resolves `{{repo:id.field}}` from `lib/repos.ts` + `lib/case-study-repos.ts`; a private repo throws for url/path (`:31`; test `lib/repo-tokens.test.ts:28-32`). Wired in `lib/ming-kb.ts:46,66`, `lib/product-case-studies.ts:84`, `lib/markdown-twin.ts:112`. 46 token lines in content/case-studies + docs/ming; guard `lib/repo-tokens.test.ts:47-62` (no raw registry URL, every token resolves) passes. Docs page private names gone (`app/docs/page.tsx:29-33` all public live); private registry entries render `"<name> (private)"` with no link (`:41`). recruitment-desk: private text, no URL, unpublished. Unpublished studies are filtered (`lib/product-case-studies.ts:163`). **Fails:** hand-written licence/visibility for registry repos at `purple-team.md:135`, `hypergrok-trading-desk.md:4,7,15`, `lib/example-build-plans.ts:300`. Note: the requirement text names `lib/repos.ts` alone; `lib/case-study-repos.ts` is the owner-approved second registry (e0c8314, 2026-11-18). REQUIREMENTS wording should say so (orchestrator file). |
| 2 (PRD-02) | Ultrathink, Swarm, Omega Prime pages link current repos and state only verified claims, incl. 30 agents | ✗ FAILED (gap) | **Verified vs live main:** Ultrathink hosts (Claude Code, Grok Build, Hermes Agent, Muse Code, Prime Agent, Omp; `lib/repos.ts:74`) = README.md:52-60, each tested with a version; Cursor source-only, not live (:50, :60); Bun ≥1.2 = package.json engines; host engine defaults = docs/how-to/choose-engine.md:21, :48; AGPL-3.0-or-later = README.md:5; only release v0.3.0 (`gh api releases`). Install FAQ `lib/content.ts:2071` = README.md:127-166 (clone once; marketplace add/install; Hermes symlinks; muse plugins install; omp plugin link; setup.ts apply for Prime); its "a symlink for Grok Build" is short of README.md:141-145 (symlink + `grok plugin enable` + setup.ts apply) but points to the README step (info). Config merge order = README.md:208-214. Linear/Notion/Ship FAQ `:2079` = README.md:176-187 (tracking off until configured), :113 (autoMerge, deleteBranch), :206 (Ship off by default, Greptile until 5/5). KanbanOS sentence is SWC's own product claim (`lib/content.ts:226`), not an upstream fact. Swarm: agents.json version 1.0.0, 30 agents A01-A30; docs/tools/catalog.md:5 394/25; docs/skills/catalog.md:5 376; no licence (GitHub `license: none`) — all = `lib/repos.ts:104-113`. Omega Prime: pyproject 0.1.0, `license = AGPL-3.0-only`, no release — = `lib/repos.ts:143-147`. Old slugs redirect (`next.config.ts:26-27`; guard `app/llms.txt/route.test.ts:53-54`). **Fails:** Ultrathink version 1.4.0 rendered at `:2067`, `:2075`; live package.json:3 = 1.21.2. |
| 3 (PRD-03) | Substrate page: no GitHub URL, private with access by request, no unverified sandbox claim | ✓ VERIFIED | Registry entry private, license null (`lib/repos.ts:86-87`); statusNote "private and early access is by request" (`:95`) rendered at `app/tools/[slug]/page.tsx:125-127, 231`; definition "private and in build, with no public repository" (`lib/content.ts:1824`). Sandbox FAQ `:1841` matches substrate main 0be585e7: docs/runbooks/lane-a-host.md:6 (one VM per Graph ID), :11-12 ("Staged, not installed"), docs/config-reference.md:355 (egress deny-all default), README.md:39-48 (per-node lease), :21, :25 (hash chain). Live visibility private (`gh api repos/swcstudiospace/substrate`). |
| 4 (PRD-04) | /tools/realm with sourced facts, pre-release caveats, rig, Toolbench station, structured data, sitemap, docs | ✗ FAILED (gap) | **Wiring holds:** `lib/rigs/realm.ts`, `lib/rigs/states/realm.ts` exist; tools index order includes realm (`lib/tools.test.ts:29, :38`); licence via registry (`:78`); docs knowledge entry `app/docs/page.tsx:24`; tests pass. Licence AGPL-3.0-only (package.json:5) and 6 tools (tools.schema.json properties) still match. **Fails:** "latest release is v0.3.26" (`lib/content.ts:1913, 1925, 1943, 1966`) and "v0.3.x is the current release line" (`lib/repos.ts:134`) vs live v0.5.8 / package.json 0.5.8. |
| 5 (PRD-05) | Build plans, deck, Ming docs, blog, README carry corrected URLs and counts; gates pass; Tavus re-provision | ✗ PARTIAL (gap + human) | URLs and counts resolved through the registry (`lib/ming-kb.ts`, blog `introducing-spectrum-web-co.md:155` "Four ... public", "All five"); gates as above. But Ming docs carry the stale Ultrathink and Realm versions through tokens (`docs/ming/01:44,48`, `02:76,78`, `29:59,63`), and the Ming PAL republish is not done (Tavus `--check` drift: prompt, hotwords, 48-doc set). |

**Score:** 1/5 (PRD-03). One root cause drives gaps 2, 3 and part of 5: registry facts are dated (`verifiedAt` 2026-10-26 / 2026-10-31) and upstream moved. Gap 1 is a narrow tokenisation miss in licence prose.

### Anti-patterns

No TBD/FIXME/XXX in `lib/repo-tokens.ts`, `lib/case-study-repos.ts` or `lib/repos.ts`. The registry comment (`lib/repos.ts:1-6`) says to re-check facts against sources before changing them; nothing re-checks them automatically, so drift is silent (info).

### Remaining items

1. **Code (orchestrator):** refresh `lib/repos.ts` ultrathink.version and realm.version/release/statusNote from live GitHub, bump verifiedAt, update the `lib/repo-tokens.test.ts:15` pin.
2. **Code (orchestrator):** tokenise the licence prose in `purple-team.md:135`, `hypergrok-trading-desk.md:4,7,15`; derive `lib/example-build-plans.ts:300` from the registry.
3. **Owner (OWNER-ACTIONS §3 "Before you start", PAL tick):** after deploy and items 1-2, republish both Ming PALs; `scripts/tavus-pal.mjs --check` must exit 0.
4. **Owner (scope):** keep or tokenise the upstream-author MIT attribution at `hypergrok-trading-desk.md:37, :90`.
5. **Upstream (Realm maintainer, optional):** README.md:21 still calls v0.3.x the current line while v0.5.8 is released.

### Fingerprint

`node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/milestones/v2.2-phases/aimee-51-ussr-stack-product-pages <49 files>` at ea6cda0 (files as in `covered_files`, adding lib/repo-tokens.ts, lib/repo-tokens.test.ts, lib/case-study-repos.ts, lib/ming-kb.ts, lib/markdown-twin.ts, next.config.ts and the archived v2.2-REQUIREMENTS.md; the tool added the archived PLAN and SUMMARY): `v3:sha256:f114b7070f5a97bc17f14561cc3e6abbe72360a97007510ae86576144baccbcf`.

---

## History (earlier passes, kept unchanged below)

# Phase 51: USSR Stack Product Pages Verification Report

**Phase goal:** Ultrathink, Agent Substrate, Agent Swarm and Realm (the USSR stack) each have an accurate page with correct GitHub URLs read from one source.
**Requirements covered (.planning/ROADMAP.md:454-468):** PRD-01, PRD-02, PRD-03, PRD-04, PRD-05. .planning/REQUIREMENTS.md:123-131 match.
**Verified:** 2026-11-01. **Scope:** HEAD a147187 (`git log -1`); code HEAD 28e19a9. `git show --stat a147187` lists seven phase VERIFICATION records and no covered path. The working tree matches HEAD for every covered file (`git status` is empty for them). This record replaces the e453dcc record.
**Changes since e453dcc:** none in covered paths (`git diff --name-only e453dcc a147187` lists only .planning verification files). This pass re-read the meta literals, rig states, registry, test pins and consumers, and recomputed the digest. It made no network call, so GitHub and upstream facts are carried from the e453dcc pass; in the tables, "(this pass)" means that pass.
**Mode:** Read-only. No vitest, playwright, next build, tsc, eslint, npm, audit or network call. Gate results cited from logs only.
**Upstream:** carried from the e453dcc pass (`gh api` GET and raw reads of live `main`, saved under /tmp/tv51). Live `main` SHAs at that pass: ultrathink 3e0dd5f2, swarm c900a510, Omega-Prime a7c9dfa, realm 3be6b70. agent-substrate b1b42f9 resolves to swcstudiospace/substrate through a rename redirect and is private. "live ultrathink" = swcstudiospace/ultrathink; "live swarm" = swcstudiospace/swarm. Bare paths such as `lib/...` are the working tree at HEAD.

## Blocking finding: none

No check is red and no artifact is missing. At 28e19a9 the logs show lint with 0 errors (one pre-existing warning), the convex typecheck, root tsc (`tsc_rc=0`), vitest (196 files, 4,032 tests) and the keyless build passing. Owner items stay OPEN and are not marked passed: PRD-01 scope, the /docs private names, recruitment-swarm, the Claude Code install route and the Tavus re-provision. None is a BLOCKER. The config contradiction that held PRD-02 at 95377c6 is closed.

## Goal Achievement

### Observable Truths

| # | Truth (PRD) | Status | Evidence |
| --- | --- | --- | --- |
| 1 | PRD-01: `lib/repos.ts` is the only place a URL, visibility, licence, version or agent count is written; a private repo produces no link | ⚠️ NOT PASSED (owner items 1-3 OPEN) | Registry holds URL, visibility, licence, version and counts (`lib/repos.ts:56-151`). `repoUrl` and `repoPath` return null for private entries (`lib/repos.ts:158-165`); `lib/repos.test.ts:5-12` asserts no URL or path and `:14-22` asserts no identifiers. The tool page renders no link for Substrate (`app/tools/[slug]/page.tsx:103-106`, `:219-232`). Not met: (a) five published case studies hold public repository URLs outside the registry (`content/case-studies/programming-desk.md:20`, `pumpgrok.md:19`, `purple-team.md:19`, `ompos.md:19`, `hypergrok-trading-desk.md:20`; all five repositories public on live GitHub, rechecked this pass), rendered as source links by `app/case-studies/[slug]/page.tsx:158-161` and mirrored in `docs/case-studies/seo/schema-*.jsonld`. Hand-written repository URLs also sit in `docs/ming/01-what-we-build.md:44,46-48`, `02-solution-architecture-playbook.md:77-78` and `29-products-services-tools.md:47,55,59,63`. (b) `app/docs/page.tsx:29,32,36,37,38` names five private repositories as labels (all five `private: true` on live GitHub, rechecked this pass); no test covers that page, and `lib/tools.test.ts:57-62` guards only the substrate names. (c) `content/case-studies/recruitment-desk.md:17-26` (published, `:36`) cites `recruitment-swarm`; `gh api repos/swcstudiospace/recruitment-swarm` returned 404 Not Found this pass. The desk's own note at `:87` says the repository has no git history in this checkout. |
| 2 | PRD-02: Ultrathink, Agent Swarm and Omega Prime pages and every mention link the current repos and state only verified claims, including 30 Swarm agents | ⚠️ NOT PASSED (owner item 4 OPEN; two FAQ answers and Omega copy unchecked) | The three copy items the owner asked about now match live sources. Install: clone once, every host loads from the clone (`lib/content.ts:2057`) matches live `README.md:128`; marketplace commands `README.md:138-139`; per-host steps `:142`, `:149`, `:154`, `:158`, `:161`; Bun 1.2 at `README.md:80`; host's own engine `README.md:81` and `docs/configuration.md:3`; quick skip `README.md:190`, `:197` and `docs/commands.md:75`, `:181`. Config: "three JSON files are merged key by key, with later files winning" (`lib/content.ts:2057`) matches `README.md:203-209`, `docs/configuration.md:29-35` (table) and `:39` (merge per key inside each section). "Credentials are kept in a separate store" matches `README.md:102`, `docs/install.md:387` and `docs/configuration.md:654`. Swarm runtime (`lib/content.ts:1758`) matches live `scripts/swarm_run.py`: `--runtime` choices are auto, claude, grok and omp (`:2447`; `RUNTIMES` at `:337`); auto resolves to grok or claude and never picks omp (`:346-355`; docstring `:10-11`); omp is requested with `--runtime omp` or `SWARM_RUNTIME=omp` (`:351`, `:2449`); grok dispatch is refused (`:364-367`, `:14-15`, `:407`); SUBSTRATE_URL is optional and the runner works without it (`:21-24`). The rest of the sentence matches live swarm: signed swarm.v1 envelopes and the SQLite Task Store (`README.md:89`); ACP as the in-repo message fabric (`docs/acp-topology.md:3`); parallel disjoint lanes reviewed once with Greptile after they merge (`agents/A01-orchestrator.md:37`, `skills/a01-orchestrator/SKILL.md:4`); Cursor cloud sessions advisory and unsigned (`README.md:195`); agents generated for Grok Build and Cursor (`README.md:97`, `:193`). Scheduler default 4 and ceiling 32 (`lib/content.ts:1754`) match `swarm_run.py:40-41`. 30 agents: live `agents.json` has 30 entries (this pass); `lib/repos.ts:107`; `lib/content.ts:1746`, `:1750`. Omega: live `pyproject.toml:3` (0.1.0) and `:6` (AGPL-3.0-only) at a7c9dfa; `lib/repos.ts:136`, `:138-139`. Not met: owner item 4 (route decision). Also never checked in any pass: the Ultrathink FAQ hosts list (`lib/content.ts:2053`), the Linear and Notion answer (`:2065`) and Omega copy beyond manifest facts, so "state only verified claims" is not yet shown for those clauses. |
| 3 | PRD-03: Substrate page shows no GitHub URL, says it is private with access by request, and drops the sandbox-per-agent claim | ✓ VERIFIED | No GitHub URL: Substrate has no `github` block (`lib/repos.ts:76-92`); visibility `private` at `:80`; `statusNote` at `:89`. `repoUrl` is null, so the tool page shows the access chapter without a link (`app/tools/[slug]/page.tsx:103-106`, `:219-232`); copy guard `lib/tools.test.ts:53-55`. Private: live `agent-substrate` (redirects to `swcstudiospace/substrate`) is private (this pass). Access by request: `lib/content.ts:1836` ("private and in build ... Use the contact link below to ask about access"), `:1870`, CTA `:1876`. Sandbox: the copy says one sandbox per Graph ID with outbound network access denied by default, not installed (`lib/content.ts:1828`). The phrase "sandbox per agent" appears nowhere in app, lib, content, docs/ming or components (grep this pass; the case-insensitive pattern matches `lib/content.ts:1828` as its positive control). |
| 4 | PRD-04: `/tools/realm` with registry facts, caveats, FAQ, structured data, rig, Toolbench station, index, sitemap, llms.txt, docs | ✓ VERIFIED (WARNING carried) | Unchanged since 72f0720: no Realm path in `git diff --stat 72f0720 HEAD`. Spot-checked at HEAD: rig `lib/rigs/registry.ts:36`; Toolbench station `lib/rigs/states/tools.ts:31`; index `app/tools/page.tsx:16`; docs `app/docs/page.tsx:24`; structured data `lib/schema.ts:274-300`; Node copy `lib/content.ts:1908`; registry `lib/repos.ts:113-131` (version `:120`, licence `:119`, release `:121`). Live realm `package.json` at 3be6b70: `agent-realm` 0.3.26 (`:3`), `private: true` (`:4`), AGPL-3.0-only (`:5`), engines node `>=22.13.0` (`:49-50`); latest release v0.3.26 and public visibility carried from the prior record at the unchanged SHA. WARNING carried: the fail-closed default is a guard, not containment (`lib/repos.ts:128`). |
| 5 | PRD-05: build plans, deck, Ming docs, blog and README carry the corrected URLs and counts; tsc, lint, vitest and keyless build pass; Tavus prompts within budget | ⚠️ NOT PASSED (Tavus re-provision OPEN) | Deck count closed: `lib/deck.ts:31` is `String(Object.keys(rigMeta).length)` with label "3D engine rigs" (import at `:1`). `lib/rigs/meta.ts:5` types `rigMeta` as `Record<RigName, ...>`, with 22 keys at `:6-27` and 13 at `:29-41` (35 in all); `lib/rigs/types.ts:1-36` lists 35 `RigName` members. No literal rig count in app, lib, content, docs, README.md, components, convex or public (grep this pass). Build plans read the registry (`lib/example-build-plans.ts:61`, `:300`) and state "two automatic rework loops" (`:312`), matching live `agents/A01-orchestrator.md:40` (max 2 loops). Ming docs state 30 agents, A01 to A30 (`docs/ming/01-what-we-build.md:46`, `02-solution-architecture-playbook.md:76`, `03-reference-architectures.md:32`, `29-products-services-tools.md:47`); their hand-written URLs are owner item 1. Blog: `content/blog/introducing-spectrum-web-co.md:157` and `content/blog/bots-vs-agents.md:143` (carried). README: `README.md:11` cites 28e19a9 (this pass). Gates: see Evidence logs. Tavus: dry-runs about 4,957 (meet), 4,950 (voice) and 1,762 (phone) tokens (`preflight-28e19a9.log:2-4`), against the 5,000-token recommendation at `scripts/tavus-pal.mjs:926`. Re-provision: `README.md:216` (operator act, OPEN). |

**Score:** 2/5 truths verified (PRD-03, PRD-04). PRD-01, PRD-02 and PRD-05 are not passed: each has an owner item open, and PRD-02 also has two FAQ answers and Omega copy not yet checked. No check is red.
**behavior_unverified:** 0. These truths are copy, wiring, registry data and upstream facts. No state-transition invariant is claimed.

### PRD-01 WARNING: literal counts in lib/rigs/meta.ts

Rule applied: a literal is a PRD-01 category only if it states a repository URL, visibility, licence, version or agent count that `lib/repos.ts` should supply. Each line below was read at a147187 with its rig state, its consumers and the registry.

| meta.ts line | Rig | Literal | Category | Cited evidence |
| --- | --- | --- | --- | --- |
| 6 | engine | "27 units" | Rig geometry, not PRD-01 | `lib/engine/parts.ts:85` `UNIT_COUNT = 27`; `lib/motion/spine.ts:278` builds that many swarm instances |
| 7 | hub | "27 units" | Rig geometry, not PRD-01 | `lib/engine/parts.ts:85`; `lib/motion/spine.ts:278` |
| 10 | mast | "4 formats", "2 proof feeds", "27 stories" | Caption text, not PRD-01. "2 proof feeds" and "27 stories" have no source in `lib`; the mast states hold state names only (`lib/rigs/states/mast.ts:10`, `:18`) | `lib/news-stage.ts:56` builds the news "more stories" count from data, not from this string |
| 11 | carousel | "4 products" | Product copy, not PRD-01 | Four bays, `lib/rigs/states/carousel.ts:39-42` (p0 to p3); copy `lib/deck.ts:45` "Four products live.", `docs/ming/01-what-we-build.md:35` |
| 16 | constellation | "4 products" | Product copy, not PRD-01 | Bays `lib/rigs/states/constellation.ts:34` (bay-0 to bay-3); copy `lib/content.ts:202` "Spectrum Web Co’s own four products" |
| 34 | tools | "5 tools" | Product copy about the Toolbench set. Not PRD-01, and not Realm's count. Its "4 public repos" is derived (`repos.filter(isPublicRepo)`) | `lib/content.ts:1726` "Five tools cover agentic software engineering end to end."; test pin `lib/tools.test.ts:40`; Realm's registry tools count is 6 (`lib/repos.ts:126`), a different fact |
| 40 | catalogue | "27 units", "8 studies" | Geometry, and a fixed module constant. Not read from `content/case-studies/` | `lib/rigs/catalogue.ts:6` `CATALOGUE_MODULES = 8`; state label `lib/rigs/states/catalogue.ts:8` "Eight studies"; `UNIT_COUNT` as line 6 |
| 41 | casestudy | "27 units" | Rig geometry, not PRD-01 | `lib/engine/parts.ts:85` |

Checked by reading each line: none carries a `github` path, an SPDX licence, a version string or an agent count. The agent captions (`meta.ts:12` and `:29`) are derived through `repoCount(repoById("swarm"), "agents")`, which is 30 (`lib/repos.ts:107`), and sit outside the eight lines. Caption text is rendered as `data-text` spans in `.stage__spec` (`components/EngineStage.tsx:79-81`) inside a stage marked `aria-hidden="true" data-nosnippet` (`:22`). No caller passes a `spec` override.

**Outcome.** None of the eight lines (6, 7, 10, 11, 16, 34, 40, 41) is a PRD-01 category. The WARNING is closed as not PRD-01 and keeps no PRD-01 item open. PRD-01 stays NOT PASSED on owner items 1 to 3.

Observations for the owner (copy accuracy, not PRD-01 gaps):
- "27 units" is not the agent count. The Swarm has 30 agents; 27 is the fixed geometry constant `UNIT_COUNT`.
- "8 studies" is a fixed module count and is not read from the folder. `content/case-studies/` holds nine .md files; at least four set `published: true` (`autonogrammer.md:43`, `faceless-desk.md:10`, `hypergrok-trading-desk.md:10`, `ompos.md:61`). This pass did not decide the public study count.
- "27 stories" and "2 proof feeds" are unsourced captions.
- Other literal counts on lines outside the eight (for example `12 lanes` at meta.ts:14 and `27 cars` at :15) were not classified in this pass.

### Requirements Coverage

| Requirement | Source plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| PRD-01 | aimee-51-01 | Registry is the only source of URL, visibility, licence, version and count; private repo produces no link; a test fails on a URL or private path | ⚠️ NOT PASSED (owner items 1-3 OPEN) | Truth 1. The meta.ts literal WARNING is classified: none of its eight lines is a PRD-01 category (section above). |
| PRD-02 | aimee-51-01 | Ultrathink, Swarm and Omega link current repos and state only verified claims, including 30 agents A01 to A30 | ⚠️ NOT PASSED (owner item 4 OPEN; FAQ answers and Omega copy unchecked) | Truth 2. Install, config and Swarm runtime copy now match live sources. |
| PRD-03 | aimee-51-01 | Substrate: no URL, private, access by request, no sandbox-per-agent | ✓ SATISFIED | Truth 3. |
| PRD-04 | aimee-51-01 | `/tools/realm` and its wiring | ✓ SATISFIED (WARNING carried) | Truth 4. |
| PRD-05 | aimee-51-01 | Build plans, deck, Ming, blog, README corrected | ⚠️ NOT PASSED (Tavus re-provision OPEN) | Truth 5. Deck count derived. |

Orphaned requirements: none. REQUIREMENTS.md maps PRD-01 to PRD-05 to phase 51.

## Live spot-checks

Read-only `gh api` GET and raw reads of live `main`, compared with the working tree at e453dcc. The working tree at a147187 has no covered-path change. "(carried)" and "(this pass)" in these tables mean the e453dcc pass; no network call was made at a147187.

| Claim (site location) | Live source | Verdict |
| --- | --- | --- |
| Install: clone once; every host loads from the clone (`lib/content.ts:2057`) | live ultrathink `README.md:128` | ✓ VERIFIED (this pass) |
| Install: marketplace add and install (`lib/content.ts:2057`) | `README.md:138-139` | ✓ VERIFIED (this pass) |
| Install: Grok Build and Hermes symlinks; Muse, Omp and Prime steps (`lib/content.ts:2057`) | `README.md:142`, `:149`, `:154`, `:158`, `:161` | ✓ VERIFIED (this pass) |
| Install: Bun 1.2 or newer (`lib/content.ts:2057`) | `README.md:80`; `docs/install.md:54` | ✓ VERIFIED (this pass) |
| Install: host's own engine by default (`lib/content.ts:2057`) | `docs/configuration.md:3`; `README.md:81` | ✓ VERIFIED (this pass) |
| Install: skip with /ultrathink-quick or raw:, message sent unchanged (`lib/content.ts:2057`) | `README.md:190`, `:197`; `docs/commands.md:75`, `:181` | ✓ VERIFIED (this pass) |
| Config: optional; three JSON files merged key by key, later files winning, in the order ~/.config/ultrathink/config.json, ~/.claude/ultrathink.json, project .claude/ultrathink.json (`lib/content.ts:2057`) | `README.md:203-209`; `docs/configuration.md:3`, `:29-35`, `:39` | ✓ VERIFIED (this pass; closes the 95377c6 contradiction) |
| Config: credentials kept in a separate store (`lib/content.ts:2057`) | `README.md:102`; `docs/install.md:387`; `docs/configuration.md:654` | ✓ VERIFIED (this pass) |
| Install route: GitHub-direct marketplace install for Claude Code (upstream only) | `docs/getting-started.md:57`; `docs/install.md:65`, `:111` | ⚠️ CONFLICT with `README.md:128` (owner item 4; the site copy does not state it) |
| Upstream README still names claude-ultrathink (owner item 6) | `README.md:131` | ✓ VERIFIED (this pass; upstream stale) |
| Swarm runtime values auto, claude, grok, omp (`lib/content.ts:1758`) | live swarm `scripts/swarm_run.py:2447`, `:337` | ✓ VERIFIED (this pass) |
| Swarm runtime: default auto never picks omp; omp requested by `--runtime omp` or `SWARM_RUNTIME=omp` (`lib/content.ts:1758`) | `scripts/swarm_run.py:10-11`, `:346-355`, `:2447-2449` | ✓ VERIFIED (this pass) |
| Swarm runtime: grok accepted as a name, dispatch refused (`lib/content.ts:1758`) | `scripts/swarm_run.py:364-367`, `:14-15`, `:407` | ✓ VERIFIED (this pass) |
| Swarm runtime: SUBSTRATE_URL optional; runner works without it (`lib/content.ts:1758`) | `scripts/swarm_run.py:21-24`; `README.md:25` | ✓ VERIFIED (this pass) |
| Swarm: signed swarm.v1 envelopes; SQLite Task Store with lifecycle state machine (`lib/content.ts:1758`) | `README.md:89` | ✓ VERIFIED (this pass) |
| Swarm: in-repo ACP message fabric (`lib/content.ts:1758`) | `docs/acp-topology.md:3` (`swarm/acp.py`) | ✓ VERIFIED (this pass) |
| Swarm: parallel disjoint lanes reviewed once with Greptile after they merge (`lib/content.ts:1758`) | `agents/A01-orchestrator.md:37`; `skills/a01-orchestrator/SKILL.md:4` | ✓ VERIFIED (this pass) |
| Swarm: Cursor cloud sessions advisory and unsigned; agents generated for Grok Build and Cursor (`lib/content.ts:1758`) | `README.md:195`; `README.md:97`, `:193` | ✓ VERIFIED (this pass) |
| Swarm: scheduler default 4 in parallel, ceiling 32 (`lib/content.ts:1754`) | `scripts/swarm_run.py:40-41` | ✓ VERIFIED (this pass) |
| Swarm: 30 agents A01 to A30 (`lib/repos.ts:107`; `lib/content.ts:1746`, `:1750`) | live swarm `agents.json` (30 entries, jq `.agents \| length`) | ✓ VERIFIED (this pass) |
| Swarm: two automatic rework loops (`lib/example-build-plans.ts:312`; `content/blog/bots-vs-agents.md:143`) | live `agents/A01-orchestrator.md:40` | ✓ VERIFIED (this pass) |
| Swarm: no licence (`lib/repos.ts:99`, `:109`) | gh api `license` null (carried) | ✓ VERIFIED (carried) |
| Omega Prime: 0.1.0, AGPL-3.0-only (`lib/repos.ts:138-139`) | live Omega-Prime `pyproject.toml:3`, `:6` at a7c9dfa | ✓ VERIFIED (this pass) |
| Substrate: private; name resolves to swcstudiospace/substrate (`lib/repos.ts:80`) | gh api `agent-substrate` (redirect), visibility private | ✓ VERIFIED (this pass) |
| Substrate: not installed; deny-all egress; one sandbox per Graph ID (`lib/content.ts:1828`) | live `docs/runbooks/lane-a-host.md:12`, `.env.example:1024-1025`, `packages/host/src/sandbox-options.ts:66`, `packages/host/src/vm.ts:1` (carried at b1b42f9) | ✓ VERIFIED (carried) |
| Realm: 0.3.26; private package; Node >=22.13.0; AGPL-3.0-only (`lib/repos.ts:119-121`, `lib/content.ts:1908`) | live realm `package.json:3-5`, `:49-50` at 3be6b70 | ✓ VERIFIED (this pass) |
| Ultrathink: package 1.4.0 and AGPL-3.0-or-later; latest release v0.3.0 (`lib/content.ts:2061`, `lib/repos.ts:63-65`) | live `package.json`; `releases/latest` at 3e0dd5f2 (carried) | ✓ VERIFIED (carried) |
| recruitment-swarm: cited as source repository (`content/case-studies/recruitment-desk.md:17-26`) | gh api `repos/swcstudiospace/recruitment-swarm` returns 404 Not Found | ⚠️ OPEN (owner item 3) |
| /docs private names (`app/docs/page.tsx:29,32,36,37,38`) | gh api: agent-skills, grok-cloud-sessions, ship-desk, spectrumwebco-marketing, ultrathink-ship-smoke all `private: true` | ⚠️ OPEN (owner item 2) |
| Case-study public URLs (five repositories) | gh api: hypergrok-autonomous-desk, OmpOS, programming-desk, PumpGrok, purple-team all public | ⚠️ OPEN (owner item 1) |
| Deck: count 35 derived (`lib/deck.ts:31`) | `lib/rigs/meta.ts:5-41`; `lib/rigs/types.ts:1-36` | ✓ VERIFIED (local; derived) |
| Deck: no literal rig-count copy | grep of app, lib, content, docs, README.md, components, convex, public (this pass) | ✓ VERIFIED |
| Sandbox-per-agent wording absent (PRD-03) | grep of app, lib, content, docs/ming, components (this pass) | ✓ VERIFIED |
| Tavus prompt budget (PRD-05) | `preflight-28e19a9.log:2-4`; `scripts/tavus-pal.mjs:926` | ✓ VERIFIED (dry-run, cited) |

## Owner items (OPEN; never marked passed)

1. **PRD-01 scope (owner decision).** Does "lib/repos.ts is the only place" cover (a) public repository URLs in the five published case studies (programming-desk, pumpgrok, purple-team, ompos, hypergrok-trading-desk; all five repositories public on live GitHub, rechecked this pass) and their generated `docs/case-studies/seo/schema-*.jsonld`, and (b) hand-written URLs, versions, licences and counts in `docs/ming/01, 02, 03, 29`? Internal ledgers `docs/case-studies/ledger-*.md` and `open-confirmations.md` also hold repository paths; they are not rendered and were not assessed against the rule. Reason: the registry holds only the five USSR repositories, and PRD-05 requires the Ming docs to carry the corrected URLs.
2. **Private repository names on /docs (owner flag 2).** `app/docs/page.tsx:29,32,36,37,38` lists agent-skills, grok-cloud-sessions, ship-desk, spectrumwebco-marketing and ultrathink-ship-smoke, all private on live GitHub (rechecked this pass). PRD-01 text calls this an owner-curated list that is "flagged, not changed". Reason: T-51-01 bars private paths in copy (`aimee-51-01-PLAN.md:194`), and no test covers /docs. The phase CONTEXT recommends removal (`aimee-51-CONTEXT.md:106`); not actioned.
3. **recruitment-swarm (owner confirm).** `content/case-studies/recruitment-desk.md:17-26` (published, `:36`) cites `recruitment-swarm` as its source repository. `gh api repos/swcstudiospace/recruitment-swarm` returned 404 Not Found this pass. The desk's own note at `:87` says the repository has no git history in this checkout, so the source may be local-only. Reason: existence and visibility cannot be decided here.
4. **Claude Code install route (owner or upstream decision; keeps PRD-02 open).** The site copy at `lib/content.ts:2057` follows live `README.md:128` (clone once), which is verified. Upstream `docs/getting-started.md:57` and `docs/install.md:65,111` still document a GitHub-direct install for Claude Code (`/plugin marketplace add swcstudiospace/claude-ultrathink`). Reason: the two upstream sources disagree and the choice belongs to the owner or the upstream maintainer. If clone-once is confirmed, lib/content.ts:2057 stays as it is; if the marketplace route is confirmed, it must add it. The GitHub marketplace install was not executed.
5. **Tavus knowledge base re-provision (operator act).** Ming's knowledge base is not live until an operator re-provisions it with `scripts/tavus-pal.mjs` (`README.md:216`). The threat register makes this an owner and operator action (`aimee-51-01-PLAN.md:196`, T-51-03). Not taken.
6. **Upstream metadata (owner action on GitHub; carried).** Live ultrathink description omits Prime Agent. Live swarm description reads "Fifteen SDLC subagents" (the site uses 30; see item 10). Live ultrathink README still names claude-ultrathink (`README.md:131`, re-read this pass; `:6` and `:70` carried). Live Omega README clone command uses omes-bot (`:108-112`, carried). These are upstream metadata, not site claims, so they do not block PRD-02.
7. **Org default repository permission (owner flag 3; owner action; carried).** `default_repository_permission` is read and `members_can_create_repositories` is true. The repo-access flow copy does not warn.
8. **Substrate visibility (owner flag 6; T-51-03).** Live Substrate is private (this pass), now under `swcstudiospace/substrate` (`agent-substrate` redirects). `/tools/agent-substrate` cannot show a GitHub link until the owner makes it public. Not taken.
9. **Phase 48 planning text (GSD amendment; carried).** "from the deck" at `.planning/phases/aimee-48-case-study-engine-stage/aimee-48-01-PLAN.md:103` needs a GSD amendment (listed at `.planning/phases/aimee-47-news-stage-parity/aimee-47-VERIFICATION.md:142`). Not edited here.
10. **Owner decisions, not PRD criteria (as recorded in the brief; carried).** q1 removed the case-study surface, so the case-study ping stays on the floor (surface 0). q6 keeps the floor ping (surface 0). The code lifts the ping only for `wire` and `paper` (`lib/rigs/news-rigs.test.ts:170-174`, carried). q5 fixes the Swarm count at 30 (live `agents.json`: 30 entries, this pass). q2 covers the radio label counts (not checked this pass).

## Evidence logs (cited, not re-run)

| Log | Content | Verdict |
| --- | --- | --- |
| `/tmp/swc-orch/preflight-28e19a9.log` | Node 24.22.2 accepted (`:1`); Tavus dry-runs about 4,957 (meet), 4,950 (voice) and 1,762 (phone) tokens (`:2-4`); lint 0 errors and 1 warning at `lib/meetings-plan-sms.test.ts` (`:10-13`); `ok lint` (`:15`); `ok typecheck:convex` (`:20`); Test Files 196 passed and Tests 4032 passed (`:29-30`); `ok test` (`:34`); keyless build, "CONVEX_DEPLOY_KEY not set: building Next.js only" (`:40`); `ok build` (`:229`); `gated commit 28e19a9` (`:230`). The log records no exit code; the brief states exit 0. Line 231 reads "note: tracked files are modified". This pass found no covered file modified: `git status` is empty for the covered paths. | Cited; gates green per the log. |
| `/tmp/swc-orch/tsc-28e19a9.log` | `tsc_rc=0` (`:1`) | Root tsc at 28e19a9. |
| `/tmp/swc-orch/e2e-30-working.log` | `HEAD 6fa66c2` (`:1`) and `overlaid: 17 files` (`:2`); `115 passed (17.4m)` (`:146`); `playwright rc=0` (`:147`) | Not HEAD and not the USSR product pages. Cited with caveat. |
| `/tmp/swc-orch/e2e-hero-f53af40.log` | `HEAD f53af40` (`:1`); `3 passed (1.9m)` (`:37`); `playwright rc=0` (`:38`) | Hero-clearance specs only; not HEAD and not the product pages. |

## Could not verify

- Build, lint, test and typecheck were not re-run. Results are cited from the logs above.
- Not re-read this pass, carried from earlier records at the same SHAs: Swarm rework and arbitration clauses beyond `agents/A01-orchestrator.md:37,40`; Substrate v1.1 and v1.2 item detail; the Graph ID format "ut-<token>-<8 hex>" (`lib/content.ts:1852`); Omega Prime copy beyond manifest facts; Realm copy beyond the facts above, including the latest release and repository visibility.
- Never checked in any pass: Ultrathink FAQ answers other than the install, configuration and licence answers, including the hosts list (`lib/content.ts:2053`) and the Linear and Notion answer (`:2065`). Deck copy other than the count, such as "Shipped across five marketing sites in six weeks", was not checked.
- Live behaviour of any tool. Upstream content was read through `gh api` raw reads; no clone was used for upstream claims. The GitHub marketplace install was not executed.
- Tavus knowledge base re-provision (operator act, outside this repository).
- recruitment-swarm existence and visibility (404 to this token, this pass).

## Gaps Summary

- **No BLOCKER.**
- **Closed this pass:** the PRD-02 config sentence (`lib/content.ts:2057`) now describes the three merged files that live `README.md:203-209` and `docs/configuration.md:29-35` list. The credential-store clause is accurate. The install line (`:2057`) and the Swarm runtime sentence (`lib/content.ts:1758`) match live sources. The deck rig count (`lib/deck.ts:31`, 35) and `README.md:11` are current.
- **WARNING classified (a147187 pass):** the meta.ts literal counts are not PRD-01 categories (section above). The owner copy observations there (the unsourced "stories" caption; "8 studies" against nine case-study files) are not PRD-01 gaps.
- **OPEN, owner decision:** PRD-01 scope (item 1); /docs private names (item 2); recruitment-swarm (item 3); Claude Code install route (item 4, which keeps PRD-02 NOT PASSED).
- **OPEN, operator act:** Tavus re-provision (item 5).
- **Carried, not re-checked this pass:** upstream metadata, org permission and Substrate visibility (items 6-8); phase 48 text (item 9).
- **Unchecked copy, not a known error:** the Ultrathink FAQ hosts list and Linear/Notion answer (`lib/content.ts:2053`, `:2065`) and Omega copy beyond manifest facts. PRD-02 cannot pass until they are checked or the owner rules them out of scope.
- **PRD-03 and PRD-04:** verified as recorded; the citations were spot-checked at e453dcc. No PRD-03 or PRD-04 path changed since 72f0720, and none changed at a147187.

No code, copy, test, config or planning file was edited in this pass, apart from this record. `.planning/REQUIREMENTS.md` (NST-04 and NST-05, lines 85 and 86) and `.planning/ROADMAP.md` (line 400) carry uncommitted working-tree edits that this pass did not make and did not rely on. The PRD-05 text cited here (`ROADMAP.md:454-468`, `REQUIREMENTS.md:123-131`) lies outside those edits. STATE.md was not read.

## Digest

`gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-51-ussr-stack-product-pages` needs the covered files as arguments; a bare run fails with "at least one covered file required". Run at HEAD a147187 with the 43 implementation files; the command adds the PLAN and SUMMARY, 45 entries in all. Output: `v3:sha256:234d5c84cb378e8e6180c6a39913dbbaaead82b6a437e7d4316d4b7d6a0ba041`, identical to the e453dcc value. `git diff --name-only e453dcc a147187` lists no covered path, and `git status` is empty for them. Later edits to any covered file will mark this record stale.

---
_Verified: 2026-11-01_
_Verifier: the agent (gsd-verifier)_
