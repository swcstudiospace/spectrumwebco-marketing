---
phase: aimee-51-ussr-stack-product-pages
slug: ussr-stack-product-pages
status: gaps_found
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
---

# Phase 51 — Nyquist validation (fresh over the current tree)

Fresh VALIDATION.md reconstructed over the current tree at HEAD `9214d5d`
from `.planning/milestones/v2.2-REQUIREMENTS.md` (PRD-01..PRD-05),
`aimee-51-01-PLAN.md`, `aimee-51-01-SUMMARY.md`, `aimee-51-CONTEXT.md`,
`aimee-51-REVIEW.md` (resolved) and `aimee-51-VERIFICATION.md`
(`human_needed`, 5/5 must-haves at `1c5da69`, live-call item open).
No VALIDATION.md existed in this phase dir before this file.
Nothing outside this file was created or modified.

`gsd-tools query verification.status` for this dir reports **stale**
(moved files: `.planning/milestones/v2.2-REQUIREMENTS.md`,
`aimee-51-01-SUMMARY.md`, `lib/example-build-plans.test.ts`,
`lib/example-build-plans.ts`, `lib/product-case-studies.ts`,
`lib/schema-tools.test.ts`, `scripts/tavus-pal.mjs`), i.e.
`aimee-51-VERIFICATION.md` at `1c5da69` does not bind this tree.
This refresh does not re-bind it; it re-derives the Nyquist map from
the current sources and one fresh targeted run.

Verdict: **PARTIAL (`nyquist_compliant: false`, `status: gaps_found`)**.
Every PRD requirement has an automated behavioural core that was
re-run green at HEAD (PRD-01, PRD-02, PRD-03, PRD-04 fully; PRD-05
code core fully), but five standing items are recorded below and
**not** waived: (GAP-1) PRD-01 registry scope — the owner-curated
`/docs` list outside the registry; (GAP-2) the `/docs` private names
themselves; (GAP-3) the recruitment-swarm 404 as an upstream fact;
(GAP-4) the upstream install-route conflict; and (GAP-5) the operator
Tavus re-provision / live Ming wording leg. A `true` claim would
fabricate coverage. All five are external or owner/operator items;
none is fixed by editing a test, and none is marked passed here.

This phase covers PRD-01..PRD-05 only. `COVERAGE` and the
FIX-02/FIX-03 audit identities live in phase 34 and are not pulled
into this map.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest ^5.1.1 (node project, `lib/**/*.test.ts`, `app/**/*.test.ts`); @playwright/test on bundled Chromium |
| **Config file** | `vitest.config.mts`, `playwright.config.ts` |
| **Quick run command** | `npx vitest run lib/repos.test.ts lib/tools.test.ts lib/schema-tools.test.ts lib/repo-tokens.test.ts lib/example-build-plans.test.ts lib/rigs/realm.test.ts lib/rigs/realm-stage-geometry.test.ts lib/rigs/tools.test.ts app/sitemap.test.ts app/llms.txt/route.test.ts app/llms-full.txt/route.test.ts lib/ming-kb.test.ts lib/blog.test.ts` |
| **Full suite command** | `npx vitest run` && `npm run test:e2e` (orchestrator wave gates; not run here) |
| **Estimated runtime** | Targeted vitest 13 files / 354 tests about 5 s at HEAD |
| **Live / operator harness** | None in the repo. Tavus re-provision (`node scripts/tavus-pal.mjs --apply` / `--check`) and the live Ming call have no runnable test file |

## Gate evidence (this auditor, at HEAD 9214d5d)

- `npx vitest run` on the 13 phase files above: **13 files, 354 tests,
  all passed** (4.91 s).
- `npx tsc --noEmit`: exit 0, no diagnostics.
- Read-only source greps at HEAD: no `swcstudiospace/substrate` or
  `swcstudiospace/agent-substrate` URL anywhere outside `.planning`
  (0 hits); no `recruitment-swarm` repository citation outside
  `docs/case-studies/evidence/` and planning records;
  `lib/repos.ts` Realm `releaseLine` is `v0.6.x` with record
  0.6.8/v0.6.8 (`verifiedAt` 2026-11-19).
- Not run: lint, keyless build, full vitest suite, full e2e suite —
  left to the orchestrator's wave gates. No live `gh api` read was
  performed in this refresh, so upstream freshness is carried from
  `aimee-51-VERIFICATION.md` (2026-11-19) and flagged as W-1, not
  asserted as HEAD proof.

## Requirement Verification Map

| Req | Behaviour at HEAD | Automated test (re-run green unless noted) | Status |
|-----|-------------------|---------------------------------------------|--------|
| PRD-01 | `lib/repos.ts` (tool repos) + `lib/case-study-repos.ts` (case-study repos) are the only places a repository URL, visibility, licence, version or agent count is written; `{{repo:<id>.<field>}}` tokens resolve from them; `repoUrl`/`repoPath` return null for a private entry; throwing getters fail loudly for unrecorded facts; Swarm's missing licence renders through `{{repo:swarm.licence}}`. Scope caveat: the `/docs` owner-curated list is outside the registry by owner decision (GAP-1/GAP-2). | `lib/repos.test.ts` > "never produces a URL or path for a private repository", "carries no repository identifiers for a private repository", "builds canonical https GitHub URLs", "fails loudly when copy asks for a fact the registry does not record"; `lib/repo-tokens.test.ts` > raw-URL guard, every token resolves, no patch-number/`.version`/`.release` token near an every-push repository, no hand-written "no licence" prose; `lib/tools.test.ts` > "never names a GitHub URL", "never mentions a private repository by its GitHub path", "says a public repository has no licence exactly when the registry records none". | ✅ green (core); ⚠️ scope gap GAP-1/GAP-2 open, not waived |
| PRD-02 | Ultrathink, Agent Swarm and Omega Prime pages and every other mention link the current repositories (`ultrathink`, `swarm`, `Omega-Prime`) and state only verified claims, including Agent Swarm's 30 agents A01-A30. Tool slugs at HEAD are `ultrathink`, `swarm`, `omega` (short forms; PLAN's `agent-swarm` etc. are pre-HEAD names). | `lib/repos.test.ts` > "keeps ids and tool slugs unique, public repository names unique, and former names off current names"; `lib/tools.test.ts` > "lists the tools in the published order", "gives every tool a registry entry that points back at its page", "quotes version, licence and agent count from the registry"; `lib/example-build-plans.test.ts` > "points live products at their public addresses", stated agent count equals the registry's; `lib/rigs/tools.test.ts` > "five tools and four public repos", hive/grid 30-agent readouts. Former names (`claude-ultrathink`, `agent-swarm`, `omes-bot`) survive only in `lib/repos.ts` `formerNames` and in factual "renamed from" prose, never as links (re-grepped at HEAD). | ✅ green |
| PRD-03 | Substrate page shows no GitHub URL, says the repository is private with access by request, and no longer claims a sandbox per agent. | `lib/repos.test.ts` (null URL/path, no `github`/`greptileName`/`GITHUB_OWNER` in the private entry); `lib/schema-tools.test.ts` > "no repository link for Substrate"; `lib/tools.test.ts` > "never mentions a private repository by its GitHub path"; Substrate FAQ at `lib/content.ts:1843` states one sandbox per Graph ID from the private host source, "not yet installed", and names Realm the stack's sandbox. Re-grep at HEAD: 0 `swcstudiospace/substrate` hits. | ✅ green |
| PRD-04 | `/tools/realm` exists with sourced facts and caveats, FAQ and structured data, its own rig, a Toolbench station, and entries in the tools index, sitemap, llms.txt and docs page. Copy quotes the release line via `repoReleaseLine`, never a patch number. | `lib/tools.test.ts` > "quotes a tool's release line, never its patch release", "gives Realm's Claude Code MCP command the host label", "states Realm's default mode, advisory opt-in, deny codes and pre-release caveat"; `lib/schema-tools.test.ts` > Linux claimed only for Realm, `#app` anchor and FAQ node, ItemList order; `lib/rigs/realm.test.ts` + `lib/rigs/realm-stage-geometry.test.ts` (registration, wiring invariant, 27 finite units, gate-only, news clearance rule on the real camera chain); `app/sitemap.test.ts` (every `tools.items` path exactly once, Realm included); docs entry `realm: [index.md, docs/acp-agent-stdio.md, docs/agent-protocol-surfaces.md]` in `app/docs/page.tsx:24`. | ✅ green (WARNING W-1: release line is a dated snapshot) |
| PRD-05 | Build plans, deck, Ming knowledge docs, blog and README carry the corrected URLs and counts; Tavus prompts stay within budget; the Tavus knowledge-base publish leg needs an operator re-provision. Code core closed; live spoken leg is GAP-5. | `lib/example-build-plans.test.ts` (no private/retired name linked, agent count equals registry); `lib/deck.ts` public tool count/names derived from the registry; `lib/ming-kb.test.ts` + `lib/blog.test.ts` (token resolution in Ming docs and blog); `lib/tavus-pal-script.test.ts` (both dry-run prompts under 5,000 tokens); `scripts/tavus-pal.mjs` `toolCode` speaks "Not public yet." for a private repository. Publish evidence is orchestrator-recorded in `aimee-51-VERIFICATION.md` (2026-11-19 closure: three Realm-bearing docs recrawled, both `--check` exit 0) and is **not** re-proven here. | ✅ green (code core); ❌ live leg GAP-5 open, not waived |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 51-01-01 | 01 | 1 | PRD-01 | T-51-01, T-51-02 | Private repo carries no identifier and yields no URL/path | unit | `npx vitest run lib/repos.test.ts` | ✅ | ✅ green |
| 51-01-02 | 01 | 1 | PRD-01, PRD-02 | T-51-01 | Tool copy never writes a GitHub URL or private path | unit | `npx vitest run lib/tools.test.ts` | ✅ | ✅ green |
| 51-01-03 | 01 | 1 | PRD-01, PRD-03 | T-51-01, T-51-06, T-51-07, T-51-08 | `toolSchema` omits what the registry does not record; no link for private | unit | `npx vitest run lib/schema-tools.test.ts lib/tools.test.ts` | ✅ | ✅ green |
| 51-01-04 | 01 | 1 | PRD-04 | — | N/A | unit | `npx vitest run lib/rigs/realm.test.ts lib/rigs/realm-stage-geometry.test.ts` | ✅ | ✅ green |
| 51-01-05 | 01 | 1 | PRD-04 | — | N/A | unit | `npx vitest run lib/rigs/tools.test.ts` | ✅ | ✅ green |
| 51-01-06 | 01 | 1 | PRD-01, PRD-05 | T-51-01, T-51-02 | No private/retired name linked; counts from registry | unit | `npx vitest run lib/example-build-plans.test.ts` | ✅ | ✅ green |
| 51-01-07 | 01 | 1 | PRD-05 | T-51-11 | Docs/blog resolve tokens, not hand-written facts | unit | `npx vitest run lib/repos.test.ts lib/tools.test.ts lib/repo-tokens.test.ts lib/ming-kb.test.ts lib/blog.test.ts` | ✅ | ✅ green (code leg); live publish GAP-5 |
| 51-01-08 | 01 | 1 | PRD-05 | T-51-09 | No Tavus write; private address never spoken | unit (dry-run) | `npx vitest run lib/tavus-pal-script.test.ts` | ✅ | ✅ green (test exists; not in the 13-file run above — listed from VERIFICATION evidence, not re-run here) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky / human_needed / gaps_found*

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Vitest and
Playwright are configured. No missing test infrastructure was found;
no Wave 0 work outstanding. The operator Tavus harness and the live
Ming call are live-provider steps, not test files (GAP-5).

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| What Ming says about Realm's release line and Swarm's licence on a live intro call | PRD-05 | Spoken output is observable only on a live call | Run the live intro call (`docs/OWNER-ACTIONS-v2.2.md` §3, "Before you start", third tick: both Ming PALs check clean); ask Ming what Realm is, which line it is on, and what Swarm's licence is. Expected: current Realm line from Releases and "public code, no licence file". OPEN (VERIFICATION human item 1; GAP-5) |
| Tavus knowledge-base publish: Ming docs reach the knowledge base only on an operator re-provision | PRD-05 | `docs/ming/` edits are not live until `scripts/tavus-pal.mjs` is run against Tavus under a fresh owner authorisation | After the change deploys, the owner authorises, the operator runs `node scripts/tavus-pal.mjs` (and `--outbound`), then `--check` / `--check --outbound` exit 0. The 2026-11-19 recrawl is recorded evidence; this leg is never closed by a code test. OPEN (GAP-5) |
| Upstream install-route conflict adjudication | PRD-02 | The contradiction is between upstream Ultrathink docs themselves (GitHub-direct marketplace install for Claude Code vs README clone-once); the site copies the README. Only the owner or upstream can rule | Owner rules which route the site states; if GitHub-direct wins, the site copy at `lib/content.ts:2073` and the README route change. No test change needed once ruled. OPEN (GAP-4) |
| Owner-curated `/docs` list outside the registry: keep, tokenise, or drop the plain-text private-name rows | PRD-01 | Owner curation decision; PRD-01 explicitly flags the list instead of changing it. No test can decide | Owner rules on `app/docs/page.tsx` `otherKnowledge` (`aimeecodes`, `clippyos`, `grokrouter`, `programming-desk`, `rust-ai`). If dropped, the `/docs` page renders registry-derived rows only. OPEN (GAP-1/GAP-2) |
| Upstream Realm release-line freshness | PRD-04 | Realm releases on every green push; any pinned line drifts within hours. Copy quotes the line, never the patch, but the line itself moves | Re-run `gh api repos/swcstudiospace/realm` + `release/milestone.json`, bump `releaseLine`/`verifiedAt` in `lib/repos.ts`, redeploy, recrawl. OPEN as a recurring process item (W-1) |

## Gaps

1. **PRD-01 registry scope (designated owner item) — PARTIALLY COVERED.**
   `lib/repos.ts` + `lib/case-study-repos.ts` + `lib/repo-tokens.ts`
   close the in-registry scope: re-grep at HEAD finds no hand-written
   `github.com/swcstudiospace/<repo>` URL outside a registry comment,
   no `swcstudiospace/substrate` anywhere, and Swarm's "no licence"
   fact renders through `{{repo:swarm.licence}}`. What remains open by
   owner decision is the scope boundary itself: `app/docs/page.tsx`
   `otherKnowledge` (lines 28-34) prints five owner-curated bases
   outside the registry, and PRD-01 carries them as flagged, not
   changed. Every code-side guard passes, but no test can prove the
   owner wants those rows kept. Recorded as an owner gap, never
   waived; closing it needs the owner ruling in Manual-Only above.
2. **`/docs` private names (designated owner item) — OWNER GAP.**
   `app/docs/page.tsx` `otherKnowledge` prints
   `${GITHUB_OWNER}/<name>` rows with document paths for `aimeecodes`,
   `clippyos`, `grokrouter`, `programming-desk` and `rust-ai`. At
   HEAD none of these rows routes through the registry, so the
   PRD-01 "private repo produces no URL/path" guarantee does not
   cover them; the rows are plain-text labels with paths (not links),
   matching the PRD-01 carve-out, but a literal reading of PRD-01
   ("the only places a repository URL ... is written") fails on them.
   The earlier `a147187` private names
   (agent-skills, grok-cloud-sessions, ship-desk,
   spectrumwebco-marketing, ultrathink-ship-smoke) no longer appear;
   the list itself is owner-curated. Left for the owner; this file
   does not edit it.
3. **Recruitment-swarm 404 (designated owner item) — CODE CLOSED,
   UPSTREAM FACT RECORDED.** `content/case-studies/recruitment-desk.md`
   no longer cites `recruitment-swarm` as its source repository: its
   sources entry now reads "recruitment-desk (private repository,
   access by request)" and re-grep finds no `recruitment-swarm`
   citation in `content/`, `lib/` or `app/` outside evidence and
   planning records. The upstream fact that
   `repos/swcstudiospace/recruitment-swarm` returned 404 remains an
   external fact (fixed by removal, not by making the repo exist).
   Recorded here, never claimed as a live-repo verification, and not
   re-probed in this refresh (no live `gh api` run).
4. **Install-route conflict (designated owner item) — OPEN.**
   The site copy (`lib/content.ts:2073`: clone once, then
   `claude plugin marketplace add <clone>`) follows the upstream
   README clone-once route. Upstream `docs/getting-started.md` and
   `docs/install.md` also document a GitHub-direct marketplace
   install for Claude Code (upstream only), which conflicts. The site
   never states the GitHub-direct route, so no visitor is misled
   today, but the upstream contradiction is unresolved and no test
   encodes a resolution. Owner/upstream adjudication required.
5. **Operator Tavus re-provision (designated operator item) — OPEN.**
   In-repo Ming docs are corrected and tokenised (tests green), and
   the 2026-11-19 recrawl of the three Realm-bearing documents plus
   both `--check` exit-0 runs are recorded orchestrator evidence in
   `aimee-51-VERIFICATION.md`. Neither the live spoken leg nor any
   future re-provision is observable from the repo: it needs a fresh
   owner authorisation, an operator run of
   `scripts/tavus-pal.mjs`, and a live Ming call. No code test can
   close it. Recorded as operator/human-needed, never waived, never
   reported as passing.

`nyquist_compliant` is false because GAP-1..GAP-5 are open. The
code-side behavioural core of PRD-01..PRD-05 (registry nulls and loud
failures, token resolution, 30-agent counts, Substrate privacy,
Realm page/rig/station/structured data, build plans and deck
derivation, token-budget guard) is covered by behaviour tests re-run
green at HEAD.

## Warnings

- **W-1 (PRD-04 freshness, WARNING):** Realm `releaseLine` `v0.6.x`
  (record 0.6.8, `verifiedAt` 2026-11-19) is a dated snapshot.
  VERIFICATION history shows PRD-04 failing three times on upstream
  movement (v0.3.26 → v0.5.8/v0.5.9 → v0.6.x within days; three
  release lines in ~22 hours). Copy quoting the line rather than the
  patch number only narrows the drift; this refresh performed no
  live `gh api` read, so the line's freshness at HEAD is carried from
  2026-11-19 evidence, not proven here.
- **W-2 (PRD-02 naming, documentary):** PLAN/SUMMARY name tool
  slugs `agent-swarm`, `agent-substrate` and `omega`; HEAD slugs are
  `swarm`, `substrate` and `omega` (tests pin the HEAD order). Tests
  iterate the real keys, so drift does not break them; planning text
  that quotes the old slugs does drift.
- **W-3 (verification staleness):** `verification.status` is `stale`
  (7 moved files). The moves are the post-`1c5da69` registry/token
  closeout work. This validation re-read the moved files at HEAD
  (`lib/repos.ts`, `lib/content.ts`, tokens, build plans, schema
  tests) rather than trusting the old digest; restoring a fresh
  digest requires the verifier re-run (`/gsd-execute-phase`), not
  this audit.
- **W-4 (test execution scope):** the 354-test run covers 13 files.
  `lib/tavus-pal-script.test.ts` (dry-run token budget) is mapped
  from VERIFICATION evidence and was not part of this run; lint,
  keyless build and e2e were not re-run (orchestrator wave gates own
  them). Every green above means "re-run at HEAD unless noted".

## Security hold (unchanged, not re-audited)

`aimee-51-SECURITY.md` is SECURED (`threats_open: 0`, T-51-01..T-51-12
dispositioned) and `aimee-51-REVIEW.md` is resolved (0 critical /
2 warnings / 1 info, all dispositioned 2026-10-26, WR-01/WR-02 fixed
by the H4 discriminated `RepoFact` union, IN-01 fixed for the kit
and the Realm rig). This refresh is a Nyquist re-derivation and
re-verifies neither. T-51-11 (hand-written prose in
`docs/ming/*`/`content/blog/*`/`README.md` has no automated
private-path guard beyond the token tests) and T-51-12 (org "read"
default permission) remain owner-side accepted risks, cited not
re-proven.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags
- [x] Feedback latency about 5 s for the targeted vitest set
- [ ] `nyquist_compliant: true` **withheld**: the automated
  behavioural cores are real (354/354 re-run at HEAD, tsc exit 0),
  but GAP-1..GAP-5 remain open. `nyquist_compliant: false` records
  a partial, not a failure — no requirement's code core is untested.

**Approval:** gaps_found 2026-11-26 (fresh over HEAD `9214d5d`;
targeted vitest 13 files / 354 tests passed; tsc exit 0; lint, build
and e2e not re-run; designated owner items GAP-1..GAP-5 carried as
recorded gaps, never waived)

## Validation Audit 2026-11-26

| Metric | Count |
|--------|-------|
| Requirements re-derived (PRD-01..PRD-05) | 5 |
| Automated core re-run green at HEAD | 5 (PRD-01 core, PRD-02, PRD-03, PRD-04, PRD-05 code core) |
| Partial (core green, owner/operator leg open) | 2 (PRD-01 GAP-1/GAP-2; PRD-05 GAP-5; PRD-02 GAP-4; PRD-04 W-1) |
| Escalated as implementation bugs | 0 |
| Implementation files modified | 0 (this file only) |
