---
phase: aimee-51-ussr-stack-product-pages
verified: 2026-10-31T11:26:25Z
status: gaps_found
score: 4/5 must-haves verified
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
covered_digest: "v3:sha256:0235b6a797c3b080a95264c05976e9e58e72cec636a10955dfb8af6cfd944a95"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  previous_covered_digest_present: true
  previous_covered_digest: "v3:sha256:560c219dced10a4b0a9e5bf3229fc8f2a0c1d998e6388c94a232d911441d4691"
  previous_digest_state: stale (verification.status before this refresh; moved files listed below)
  gaps_closed: []
  gaps_remaining:
    - "PRD-01 literal licence and counts written outside lib/repos.ts (criterion 1)"
  regressions:
    - "lib/content.ts:2044 AGPL-3.0-or-later literal introduced by 1cdf374 after the last verification"
gaps:
  - truth: "lib/repos.ts is the only place a repository URL, visibility, licence, version or agent count is written (ROADMAP criterion 1, PRD-01)"
    status: failed
    reason: "Shipping TypeScript and TSX still write a licence and repository counts as literals. No test scans for them, so the existing guards pass."
    artifacts:
      - path: "lib/content.ts"
        issue: "Line 2044, Ultrathink seo.description ends with the literal 'AGPL-3.0-or-later.' (blame: 1cdf374, 2026-10-30)"
      - path: "app/tools/[slug]/page.tsx"
        issue: "Line 57, Realm rig label text '6 tools' (blame: 914669a)"
      - path: "lib/rigs/meta.ts"
        issue: "Line 11 '30 agents' (kanban), line 31 '6 tools' (realm), line 32 '4 public repos' (tools) (blame: 914669a)"
      - path: "lib/rigs/states/realm.ts"
        issue: "Line 80 'Six tools, one contract' (blame: 914669a)"
    missing:
      - "lib/content.ts:2044: build the description with a template literal using repoSpdx(ultrathinkRepo) in place of the literal licence"
      - "app/tools/[slug]/page.tsx:57: text becomes `${repoCount(repoById(\"realm\"), \"tools\")} tools`"
      - "lib/rigs/meta.ts:11, :31, :32: derive 30, 6 and the public-repo count from lib/repos.ts (repoCount for agents and tools; repos.filter(isPublicRepo).length for public repos)"
      - "lib/rigs/states/realm.ts:80: derive the 6 from repoCount(repoById(\"realm\"), \"tools\") or keep the word form from that value"
      - "Add a guard test that scans app/, components/, lib/ and scripts/ (excluding lib/repos.ts and tests) for the Ultrathink licence and for each registry count, so a literal cannot return"

---

# Phase 51: USSR Stack Product Pages Verification Report

**Phase Goal:** Ultrathink, Agent Substrate, Agent Swarm and Realm (the USSR stack) each have an accurate page with correct GitHub URLs read from one source, plus Omega Prime, /tools/realm and corrected downstream copy (PRD-01 to PRD-05).
**Verified:** 2026-10-31T11:26:25Z
**Status:** gaps_found
**Re-verification:** Yes — refresh of a stale passed report. No prior `gaps:` section existed, so every criterion was re-evaluated from source rather than carried forward.

**Scoring note:** 4/5 means criteria 2 to 5 pass on their wording; criterion 1 fails on its licence and count half. Its private-link half passes.

## Freshness of the previous report

- Previous report (2026-10-26T23:30Z): passed, 5/5, `covered_digest` present (`v3:sha256:560c219d…`).
- `verification.status` before this refresh returned `stale`. Moved files: README.md, content/blog/introducing-spectrum-web-co.md, docs/ming/01-what-we-build.md, docs/ming/04-discovery-questions.md, docs/ming/29-products-services-tools.md, lib/content.ts, scripts/tavus-pal.mjs. My own `git diff 914669a HEAD` over the covered list reports the same seven files, and README.md also has an uncommitted change.
- The stored digest cannot be reproduced from git. A `git archive` of 914669a also reads stale. The phase commit 914669a (2026-10-27 03:00Z) postdates the report timestamp, so the true verified-time tree is not recoverable. This refresh uses 914669a as the baseline and HEAD (dea6f92) as current.

## Changed covered files since the last verification, and criterion impact

| File | Change since baseline | Alters a criterion? |
|---|---|---|
| lib/content.ts | 1cdf374 rewrote USSR tool copy and services; added the literal AGPL licence at line 2044 | **Yes.** Criterion 1 now fails on the licence literal. Other edits keep the Substrate private wording and the Swarm A01-A30 copy intact. |
| README.md | f56f7f9, dc7a53d and 4e1f2e0 changed runtime and verification prose. The uncommitted edit is also prose. The registry paragraph (lines 207-213) is unchanged. | No. Note: line 1 of the verification-boundary paragraph states "196 test files, 4,027 tests". The preflight log says 4032. |
| docs/ming/01-what-we-build.md | 1cdf374. URLs and counts at lines 43-48 match the registry. The Realm version at line 48 (0.1.3) is stale. | No change in criterion wording. Drift is noted under criterion 4. |
| docs/ming/04-discovery-questions.md | 1cdf374. Social Narratives copy only; no repository facts changed. | No |
| docs/ming/29-products-services-tools.md | 1cdf374. Tool copy at lines 47-63. The Realm version at line 63 is stale. | No change in criterion wording. Drift is noted under criterion 4. |
| content/blog/introducing-spectrum-web-co.md | 1cdf374. Tool bullets at lines 39 and 155-161 match the registry. | No |
| scripts/tavus-pal.mjs | 1cdf374 removed `${toolCode(tool)}` from the tool lines. `toolCode` at line 126 is now unused and produces the lint warning. 3c8807c changed the KB corpus check. | No criterion names the Tavus prompt. Note: the PAL no longer speaks the code URL for tools. Owner should confirm that is intended. |

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Criterion (ROADMAP Phase 51 / PRD) | Status | Evidence |
|---|---|---|---|
| 1 | `lib/repos.ts` is the only place a repository URL, visibility, licence, version or agent count is written, and a private repository can never produce a link (PRD-01) | ✗ FAILED (licence and count half); ✓ private-link half | Registry and derivation: `lib/repos.ts:7` (`GITHUB_OWNER`), `:42-52` (public/private union, no `github` on private), `:76-92` (substrate entry, `statusNote` at `:89`), `:153-165` (`repoUrl`/`repoPath` return null unless public). Pages read through it: `app/tools/[slug]/page.tsx:10,17-21,36,223-232`; `app/tools/page.tsx:5,42`; `app/docs/page.tsx:4,41-47,92-96`; `lib/schema.ts:275-288`; `lib/llms.ts:10-14`; `lib/deck.ts:1-7`; `lib/example-build-plans.ts:58-69`; `scripts/tavus-pal.mjs:123-126`; `app/sitemap.ts:47`. The `repoUrl`/`repoPath` guard is `lib/repos.test.ts:5-12` and `:14-22`. **Fail:** `lib/content.ts:2044` (licence literal, from 1cdf374); `app/tools/[slug]/page.tsx:57` (`"6 tools"`); `lib/rigs/meta.ts:11,31,32` (`"30 agents"`, `"6 tools"`, `"4 public repos"`); `lib/rigs/states/realm.ts:80`. No test catches these. Markdown copies (docs/ming, README, blog) also write URLs, versions and counts. PRD-05 requires those copies, so they are not counted as failures here, but they carry drift risk. |
| 2 | Ultrathink, Agent Swarm and Omega Prime pages and mentions link the renamed repositories, state only verified claims, and Agent Swarm is 30 agents A01-A30 (PRD-02) | ✓ VERIFIED | Registry: `lib/repos.ts:57-74` (ultrathink, `formerNames` claude-ultrathink, release v0.3.0), `:93-112` (swarm, `counts.agents` 30, `coreAgents` 15), `:133-151` (Omega-Prime, `formerNames` omes-bot). Copy derives from the registry: `lib/content.ts:5` (`swarmAgentCount`), `:1748-1757` (A01-A30 FAQ), `:2040,2061` (Ultrathink definition and licence/version/release). Public URLs in docs match: `docs/ming/01-what-we-build.md:44,46,47`; `docs/ming/02-solution-architecture-playbook.md:77`. Source spot checks: GitHub API `repos/swcstudiospace/ultrathink/releases` lists one release, v0.3.0 (matches "only GitHub Release"). `repos/swcstudiospace/swarm` is public with license null (matches). `Omega-Prime/LICENSE` reads AGPL-3.0-only (matches the registry; GitHub's detector shows NOASSERTION, which is a display note only). Local `agent-swarm` README lines 3, 34, 94 and 132 confirm 30 agents A01-A30, `--max-parallel` default 4 with ceiling 32. |
| 3 | The Agent Substrate page links no GitHub URL, says the repository is private with access by request, and drops the unverified sandbox claims (PRD-03) | ✓ VERIFIED | `lib/repos.ts:76-92` (private, no `github`, `statusNote` "The repository is private and early access is by request." at `:89`). Page: `app/tools/[slug]/page.tsx:223-232` shows the status note and no link when there is no URL; `:38-49` labels carry no sandbox claim. `lib/content.ts:1868-1869` ("Private, in build."); `:1827-1828` denies per-agent sandboxing. No `github.com/swcstudiospace/substrate` or `agent-substrate` URL exists outside test guards (`app/llms.txt/route.test.ts:13`, `lib/tools.test.ts:59`). `lib/schema.ts:284-288` adds `sameAs`/`codeRepository` only when a URL exists. GitHub API `repos/swcstudiospace/agent-substrate` returns 404 when anonymous, consistent with private. |
| 4 | `/tools/realm` exists with sourced facts and its honest pre-release caveats, its own rig, a Toolbench station, structured data, a sitemap entry and a docs entry (PRD-04) | ✓ VERIFIED on wording; facts stale (see note) | Route: `lib/content.ts:1880` (realm item), `app/tools/[slug]/page.tsx:18-20` (`generateStaticParams` from `tools.items`), `:50-60` (realm rig labels). Facts and caveats: `lib/content.ts:1884,1900,1908,1916,1953`; `lib/repos.ts:117-130` (sources, `statusNote`). Own rig: `lib/rigs/registry.ts:36`, `lib/rigs/realm.ts`, `lib/rigs/states/realm.ts`. Toolbench station: `lib/rigs/tools-layout.ts:7-13` (`sandbox`), `lib/rigs/states/tools.ts:30-37` ("Realm" state), `lib/rigs/tools.ts:78-90,174-189`, `lib/rigs/tools.test.ts:20`. Structured data `lib/schema.ts:169,267,274-304`. Sitemap `app/sitemap.ts:47`. Tools index `app/tools/page.tsx:32`. Docs `app/docs/page.tsx:92-96,164`. llms `lib/llms.ts:57,116-119`. Realm source spot checks in the local `agent-realm` checkout: README lines 15, 20-21, 26 (advisory default, `realm up` binding, Linux only, Podman 5.x, Node 22.13.0); `docs/integration/openshell.md:382` (one sandbox per session); `.planning/STATE.md:196` (`AGENTOS_NOT_CONFIGURED`). All match the statements on the page. **Freshness:** the registry records `version` 0.1.3 and `release` v0.1.3 at `lib/repos.ts:120-121` (verifiedAt 2026-10-26). GitHub's latest release for `swcstudiospace/realm` is v0.3.26, published 2026-10-30 (API `repos/swcstudiospace/realm/releases/latest`). The local checkout's package.json reads 0.3.3. The stale value is copied to `docs/ming/01-what-we-build.md:48`, `docs/ming/02-solution-architecture-playbook.md:78` and `docs/ming/29-products-services-tools.md:63`. The criterion asks for sourced facts, which exist, so it passes; the refresh belongs in the criterion 1 fix pass. |
| 5 | Build plans, the deck, Ming's knowledge docs and the blog carry the corrected URLs and counts, and tsc, lint, vitest and the keyless build pass (PRD-05) | ✓ VERIFIED | Build plans: `lib/example-build-plans.ts:58-69` (registry counts, URLs and licence); test `lib/example-build-plans.test.ts`. Deck: `lib/deck.ts:1-7` throws unless the registry holds Swarm counts. Ming docs: corrected URLs at `docs/ming/01:43-48`, `docs/ming/02:77-78`, `docs/ming/29:47-63`. Blog: `content/blog/introducing-spectrum-web-co.md:39,155-161`. README registry paragraph: `README.md:207-213`. Preflight log (`local://ut-mvvqwxsa-84f89805-post-review-preflight.log`): typegen and frontend tsc pass (lines 3-4); `typecheck:convex` ok (31); lint "0 errors, 2 warnings" (24, 26), with the warnings at `scripts/tavus-pal.mjs:126` and `lib/meetings-plan-sms.test.ts:1`; vitest "Test Files 196 passed (196)", "Tests 4032 passed (4032)" (1455-1456, 1460); keyless `next build` "ok build" (1656); gate line "gated commit dea6f92" and `SWC_PREFLIGHT_PASS` (1657-1658). The log is the only test evidence: I did not run any check, per the brief. The README says "4,027 tests" for f56f7f9. The log is dated against dea6f92, so the gap is the two commits between them and is not a failure. |

**Score:** 4/5 criteria verified (criterion 1 fails on its licence and count half; its private-link half passes)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| lib/repos.ts | single source of repo facts; private entry has no link | ✓ VERIFIED | `:42-52`, `:76-92`, `:153-165` |
| lib/repos.test.ts | guards for private links and canonical URLs | ✓ VERIFIED | `:5-22`, `:24-32` |
| app/tools/[slug]/page.tsx | registry-driven detail page with realm rig | ⚠️ PARTIAL | literal `"6 tools"` at `:57` |
| lib/content.ts | tool copy from registry | ✗ FAILED | literal licence at `:2044` |
| lib/rigs/meta.ts | rig labels | ✗ FAILED | literal counts at `:11,31,32` |
| lib/rigs/states/realm.ts | realm states | ⚠️ PARTIAL | literal count at `:80` |
| scripts/tavus-pal.mjs | Tavus prompt | ⚠️ NOTE | `toolCode` at `:126` now unused (lint warning); tool lines no longer speak the code URL |

### Key Link Verification

| From | To | Via | Status |
|---|---|---|---|
| app/tools/[slug]/page.tsx | lib/repos.ts | `repoUrl`/`repoPath`/`repoTag`/`repoCount` (`:10,17-21,32,36`) | ✓ WIRED |
| lib/schema.ts | lib/repos.ts | `repoUrl`, `repo.license`, `repo.version` (`:275-290`) | ✓ WIRED |
| lib/llms.ts | lib/repos.ts | `repoForTool`, `repoUrl` (`:10-14`) | ✓ WIRED |
| lib/deck.ts, lib/example-build-plans.ts | lib/repos.ts | registry counts (`deck.ts:1-7`, `example-build-plans.ts:58-69`) | ✓ WIRED |
| scripts/tavus-pal.mjs | lib/repos.ts | `repoUrl(repoById(...))` in `toolCode` (`:123-126`), no longer called | ⚠️ ORPHANED helper |

### Requirements Coverage

| Requirement | Plan | Description | Status | Evidence |
|---|---|---|---|---|
| PRD-01 | aimee-51-01-PLAN.md | Single registry; private yields no URL/path/link | ✗ BLOCKED on licence and count literals | Criterion 1 |
| PRD-02 | aimee-51-01-PLAN.md | Correct Ultrathink/Swarm/Omega links; verified claims; 30 agents A01-A30 | ✓ SATISFIED | Criterion 2 |
| PRD-03 | aimee-51-01-PLAN.md | Substrate: no URL, private-by-request, no sandbox-per-agent | ✓ SATISFIED | Criterion 3 |
| PRD-04 | aimee-51-01-PLAN.md | /tools/realm + rig + station + index/sitemap/llms/docs | ✓ SATISFIED | Criterion 4 (facts drift noted) |
| PRD-05 | aimee-51-01-PLAN.md | Corrected downstream copy; KB re-provision is an operator step | ✓ SATISFIED | Criterion 5 |

No orphaned requirements. REQUIREMENTS.md maps PRD-01 to PRD-05 to Phase 51, and all five appear in the plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| lib/content.ts | 2044 | Licence literal in SEO copy | 🛑 Blocker | Criterion 1 |
| app/tools/[slug]/page.tsx | 57 | Count literal in rig label | ⚠️ Warning | Criterion 1 |
| lib/rigs/meta.ts | 11, 31, 32 | Count literals in rig specs | ⚠️ Warning | Criterion 1 |
| lib/rigs/states/realm.ts | 80 | Count literal in copy | ⚠️ Warning | Criterion 1 |
| scripts/tavus-pal.mjs | 126 | Unused `toolCode`, lint warning | ℹ️ Info | Tavus PAL no longer speaks tool code URLs; confirm intent |
| lib/repos.ts | 120-121, 128 | Realm version and release stale against GitHub | ⚠️ Warning | Criterion 4 facts; see note |
| app/docs/page.tsx | 28-39 | Owner-curated repo names as text | ℹ️ Info | Carried from prior report; not a registry private repo |

## Human Verification Required

None needed for Code criteria. The Tavus knowledge-base re-provision in PRD-05 is an operator step and is not a Phase 51 success criterion (the ROADMAP says "no Tavus re-provision"). This report assigns it no phase. Owner-live items belong to phases 39, 40 and 41 and are not claimed here.

## Gaps Summary

Criterion 1 fails on evidence. The registry rule holds for URLs, paths and private entries, and the pages read through it. But a licence and several counts are still written as literals in shipping code, and nothing in the test suite catches them. The fix list is in the `gaps:` block above.

Carried notes (no criterion changes):
- Realm facts drift: registry 0.1.3 and v0.1.3 against GitHub's v0.3.26 (2026-10-30). Refresh `lib/repos.ts` and the three docs copies in the same pass.
- README test count (4,027) differs from the preflight log (4,032 at dea6f92).
- Tavus `toolCode` is dead code, and the PAL no longer speaks the code URL. Owner to confirm.

---

_Verified: 2026-10-31T11:26:25Z_
_Verifier: Claude (gsd-verifier, refresh)_
