---
phase: aimee-51-ussr-stack-product-pages
verified: 2026-10-31T13:49:35Z
status: human_needed
score: 4/5 must-haves verified
covered_files:
  - README.md
  - app/docs/page.tsx
  - app/tools/[slug]/page.tsx
  - app/tools/page.tsx
  - components/EngineStage.tsx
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
  - lib/rigs/reactor.ts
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
covered_digest: "v3:sha256:15f909d849ee89707d2cbf8b9fc4c745b888665861967d0d602e4823834f550d"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 3/5
  previous_covered_digest: "v3:sha256:6a3fdff05cf45826a906c260b2c55edbfc7645f3c612cf71ace8ac50450995bc"
  head: 7b06010
  gaps_closed:
    - "Realm write refusal no longer names the Omp guard. content/blog/introducing-spectrum-web-co.md:160, lib/content.ts:1896 and lib/content.ts:1941 now read 'the policy refuses host edit and Realm write calls' (grep for 'Omp guard' across app, components, lib, content, docs, README and scripts returns nothing). Matches upstream v0.3.26 policy.ts denyCodeFor and plugin.ts:139-141, and README.md:15 / docs/policy-reference.md:82 no longer conflict with the visitor surfaces."
    - "Per-state codes match upstream v0.3.26 denyCodeFor: REALM_UNBOUND (unbound), REALM_STOPPING (stopping), REALM_NOT_ACTIVE (connecting, degraded, error)."
    - "README preflight count corrected to 196 test files and 4,032 tests (2e4e988), matching /tmp/swc-orch/preflight-final-7b06010.log lines 29-30."
  gaps_remaining:
    - "Ultrathink and Omega Prime copy not checked claim by claim against upstream (carried; not a failure of PRD-02 on its own)."
    - "lib/tools.test.ts:78-81 pins only 'Linux is the only verified platform'. 5b1d1a5 deleted the two Realm copy pins deliberately ('Wording-only assertions pinning the stale copy are deleted'); no replacement pin covers the default-mode, advisory or deny-code sentences, and no shipping-code guard test exists for licence or count literals (WARNING, carried)."
  regressions: []
behavior_unverified_items: []
coincidental_reliance_items: []
human_verification:
  - test: "Check each claim in the Ultrathink and Omega Prime entries of lib/content.ts (tools items, slugs 'ultrathink' at about line 2036 and 'omega' at about line 1962, including definition, FAQ, about and highlights) against the upstream repositories at their verified sources (claude-ultrathink checkout for Ultrathink; Omega-Prime for Omega Prime). Correct any claim the source does not support."
    expected: "Every claim is supported by the source or removed. Claims that match are recorded as verified."
    why_human: "Not checked in this pass; the claims are long prose and the owner decides how far to go before the page is considered verified. PRD-02 is not failed for this alone."
  - test: "Decide whether the Realm copy guard is required: add assertions on lib/tools.test.ts near line 80 for the fail-closed default, the explicit advisory opt-in and the per-state deny codes, plus a test that scans app/, components/, lib/ and scripts/ (excluding lib/repos.ts and tests) for licence and version literals; or accept the current coverage."
    expected: "Either the assertions and guard are added and pass, or the owner records acceptance of the current coverage."
    why_human: "A coverage decision, not a defect in the shipped copy. The copy matches upstream v0.3.26 in this pass."
  - test: "Decide whether licence and version literals in content/blog/introducing-spectrum-web-co.md (AGPL-3.0-or-later, AGPL-3.0-only, 1.4.0, v0.3.0 at lines 158-160) and docs/ming/01, 02, 03, 29 are accepted as hand-corrected prose, as README.md 'Product repository facts' documents, or moved to a source the site can generate."
    expected: "Owner records acceptance. The literal values match lib/repos.ts (checked in this pass)."
    why_human: "PRD-01 wording says lib/repos.ts is the only place a licence or version is written; the README documents the prose exception. The exception is an owner decision."
---

# Phase 51: USSR Stack Product Pages Verification Report

**Phase Goal:** Ultrathink, Agent Substrate, Agent Swarm and Realm (the USSR stack) each have an accurate page with correct GitHub URLs read from one source
**Verified:** 2026-10-31T13:49:35Z
**Status:** human_needed
**Re-verification:** Yes, after gap closure (previous record gaps_found 3/5 at fe2a962)

Scope: refresh of PRD-01 to PRD-05 at HEAD 7b06010. Read-only: no vitest, playwright, next build, tsc, eslint, npm install or preflight run. Gate results cite /tmp/swc-orch/preflight-final-7b06010.log.

## Goal Achievement

### Observable Truths

| #   | Truth (PRD) | Status | Evidence |
| --- | ----------- | ------ | -------- |
| 1 | PRD-01: lib/repos.ts is the only place a URL, visibility, licence, version or agent count is written; a private repo produces no link | ✓ VERIFIED (WARNING) | No AGPL, GPL-, 0.3.x, "30 agents", "A01 to A30" or "1.4.0" literal in app/, components/, lib/ or scripts/ outside lib/repos.ts and tests. lib/content.ts:2061 uses repoSpdx and repoVersion. repoUrl and repoPath return null for private entries (lib/repos.ts:158-166). Substrate has no github block (lib/repos.ts:77-93). WARNING: authored prose in content/blog and docs/ming carries licence and version literals by hand; README "Product repository facts" documents that as the exception (see human items). |
| 2 | PRD-02: Ultrathink, Agent Swarm and Omega Prime pages and every mention link the current repos and state only verified claims | ? UNCERTAIN (WARNING) | Links: github.com/swcstudiospace/ultrathink, swarm, Omega-Prime and realm are the registry names (grep over app, components, lib, content, docs, README, scripts). Former names appear only in lib/repos.ts formerNames and as prose history (blog:158 "formerly claude-ultrathink"). Swarm 30 agents: repos.ts swarm counts.agents = 30, roster A01-A30. Realm gap from the previous record is closed (see gaps_closed). Ultrathink and Omega Prime copy not checked claim by claim (see human item 1). Not failed for that alone. |
| 3 | PRD-03: Substrate page shows no GitHub URL, says private with access by request, drops the sandbox-per-agent claim | ✓ VERIFIED | lib/repos.ts substrate: visibility private, no github block, repoUrl null. lib/content.ts:1828 denies per-agent sandboxing as a published claim. lib/content.ts:1819-1870 say private, in build, early access by request. Grep over app, components, lib, content, docs, README and scripts finds no "sandbox per agent/bot" claim attributed to Substrate. content/blog/bots-vs-agents.md:140 lists "A sandbox per bot" as a general recommendation with a Substrate link after it and does not attribute sandboxing to Substrate (unchanged since the previous record). |
| 4 | PRD-04: /tools/realm with registry facts, caveats, FAQ and structured data, own rig, Toolbench station, index, sitemap, llms.txt, docs | ✓ VERIFIED | Realm copy at lib/content.ts:1884, 1896, 1941 and lib/repos.ts:128 now says "the policy refuses host edit and Realm write calls" (or "refuses host edit and Realm write calls"), with per-state codes matching upstream v0.3.26 denyCodeFor (src/core/policy.ts:164-175: unbound to REALM_UNBOUND, stopping to REALM_STOPPING, connecting/degraded/error to REALM_NOT_ACTIVE). Advisory described as explicit opt-in, allowing writes with a warning only while the daemon is reachable (policy.ts:155-159, policy-reference.md:74). Wiring unchanged: lib/rigs/registry.ts:36 realm rig, lib/rigs/states/tools.ts (Toolbench station), app/tools/page.tsx:16, app/docs/page.tsx:24, app/sitemap.ts:47 (tools.items), lib/llms.ts:57 and :116 (tools.items), app/llms.txt/route.ts. |
| 5 | PRD-05: build plans, deck, Ming docs, blog and README carry corrected URLs and counts; tsc, lint, vitest, keyless build pass | ✓ VERIFIED | README.md:11 reads 196 test files and 4,032 tests, matching preflight-final-7b06010.log:29-30. lib/deck.ts has no "public repo" or "73" row (fe2a962). lib/example-build-plans.ts and lib/deck.ts read the registry. Preflight log at 7b06010: dry-run budgets meet 4984 (meet), 4977 (voice), 1762 (phone) tokens; lint ok (line 15); typecheck:convex ok (line 20); keyless build ran (CONVEX_DEPLOY_KEY not set, line 40); gated commit 7b06010 (line 231). Owner note (not gating, outside ROADMAP scope which states "no Tavus re-provision"): REQUIREMENTS.md PRD-05 says the Tavus knowledge base needs an operator re-provision. |

**Score:** 4/5 truths verified (PRD-01, PRD-03, PRD-04, PRD-05); PRD-02 uncertain (0 presence failures)
**behavior_unverified:** 0. No truth here is a state transition or cancellation invariant; the rest is copy and wiring.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/repos.ts` | Single registry of URL, visibility, licence, version, counts | ✓ VERIFIED | Private substrate entry has no github block; statusNote and Realm statusNote read "refuses host edit and Realm write calls" (repos.ts:128). |
| `lib/content.ts` | Tool copy for Realm, Substrate, Swarm, Ultrathink, Omega | ✓ VERIFIED (Realm); UNCERTAIN (Ultrathink, Omega prose) | Realm refusal sentences fixed at 1884, 1896, 1941. Ultrathink (~2036) and Omega (~1962) prose not checked claim by claim. |
| `content/blog/introducing-spectrum-web-co.md` | Visitor copy agrees with Realm sentences on lib/content.ts | ✓ VERIFIED | Line 160: "the policy refuses host edit and Realm write calls. That is a guard, not containment of Omp's own tools." |
| `README.md` | Corrected count | ✓ VERIFIED | Line 11 matches preflight log. |
| `lib/tools.test.ts` | Pins corrected Realm copy | ? UNCERTAIN (WARNING) | Lines 78-81 pin only "Linux is the only verified platform". Deliberate removal in 5b1d1a5; no replacement pin (human item 2). |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| lib/tools.test.ts / app pages | lib/repos.ts | repoSpdx, repoVersion, repoUrl imports | ✓ WIRED | lib/content.ts:2061 and repos-derived calls. |
| lib/rigs/registry.ts | lib/rigs/realm.ts | lazy import buildRealmRig | ✓ WIRED | registry.ts:36. |
| app/sitemap.ts, lib/llms.ts | lib/content.ts tools.items | map over tools.items | ✓ WIRED | sitemap.ts:47; llms.ts:57, :116. |
| Realm copy | upstream v0.3.26 denyCodeFor and plugin.ts | content verified against source | ✓ WIRED | Copy matches src/core/policy.ts:164-175 and the advisory allow-with-warning at policy.ts:155-159. |

### Data-Flow Trace (Level 4)

Tool pages, deck, build plans and llms read the registry at build time (static data by design). Level 4 applies to registry values, which are real `repos` entries with verifiedAt and sources, so the data flows. Status: ✓ FLOWING for registry-driven copy.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Build, lint, typecheck and tests on 7b06010 | none run by verifier (restricted) | preflight-final-7b06010.log: 196 files, 4032 tests passed; lint ok; typecheck:convex ok; keyless build ran | ? SKIP (cited evidence; not re-run) |
| Auth and mobile e2e | not in phase scope | not applicable | SKIPPED (not PRD criteria) |

### Probe Execution

No probes declared in PLAN or SUMMARY and the phase is not a migration or tooling phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| PRD-01 | aimee-51-01 | Registry is the only source of URL, visibility, licence, version, count | ✓ SATISFIED (WARNING) | Truth 1. |
| PRD-02 | aimee-51-01 | Ultrathink, Swarm, Omega pages link current repos and state only verified claims | ? NEEDS HUMAN (WARNING) | Truth 2. Not failed for the unverified copy alone. |
| PRD-03 | aimee-51-01 | Substrate: no URL, private, no sandbox-per-agent | ✓ SATISFIED | Truth 3. |
| PRD-04 | aimee-51-01 | /tools/realm and its wiring | ✓ SATISFIED | Truth 4. |
| PRD-05 | aimee-51-01 | Build plans, deck, Ming, blog, README corrected; gates pass | ✓ SATISFIED | Truth 5. |

Orphaned requirements: none. REQUIREMENTS.md maps PRD-01 to PRD-05 to Phase 51 and no other ID.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| (13 files changed since 5b1d1a5^) | - | TBD, FIXME or XXX markers | - | None found (grep returned nothing). |
| content/blog/introducing-spectrum-web-co.md, docs/ming/*.md | 160, 44-63 | Licence and version literals in prose outside lib/repos.ts | ⚠️ Warning | Documented exception (README); human item 3. |
| lib/tools.test.ts | 78-81 | Realm copy test pins one sentence | ⚠️ Warning | Human item 2. |

### Human Verification Required

### 1. Ultrathink and Omega Prime copy, claim by claim

**Test:** Check each claim in the Ultrathink (lib/content.ts tools slug "ultrathink") and Omega Prime (slug "omega") entries against the upstream repositories.
**Expected:** Each claim is supported by the source or removed.
**Why human:** Not checked in this pass. PRD-02 is not failed for this alone.

### 2. Realm copy guard coverage

**Test:** Add assertions to lib/tools.test.ts near line 80 for the fail-closed default, the explicit advisory opt-in and the per-state deny codes, plus a guard over app/, components/, lib/ and scripts/ for licence and version literals; or accept the current coverage.
**Expected:** Assertions and guard added and passing, or owner acceptance recorded.
**Why human:** Coverage decision. Shipped copy matches upstream in this pass.

### 3. Literals in hand-corrected prose

**Test:** Decide whether licence and version literals in content/blog/introducing-spectrum-web-co.md (lines 158-160) and docs/ming/01, 02, 03, 29 stay as hand-corrected prose, as README "Product repository facts" documents, or move to a generated source.
**Expected:** Owner acceptance recorded. Values match lib/repos.ts (checked).
**Why human:** PRD-01 wording is stricter than the README exception.

## Could not verify

- Ultrathink and Omega Prime copy, claim by claim (not checked in this pass).
- Swarm "Command Center v2.2", "Omp is the default in the README" and "no tagged release" beyond the empty remote tag list (not checked in this pass).
- Substrate "Shipped so far: v1.1 and v1.2" (private repository; not readable).
- Realm "Built by Spectrum Web Co in Sydney" (company fact; not an upstream claim).
- Realm live behaviour on a device or a model-driven run (upstream docs say the live check is pending).
- Tavus knowledge-base re-provision (owner act; outside the ROADMAP scope, which says no re-provision).
- Build, lint, test and typecheck were not re-run; results are cited from /tmp/swc-orch/preflight-final-7b06010.log only.

## Gaps Summary

No gaps block the phase goal. The previous blocker (Realm write refusal attributed to the Omp guard on the blog line 160 and lib/content.ts 1896 and 1941) is closed at 7b06010. The remaining items are a human decision on Ultrathink and Omega Prime copy, a coverage decision on Realm copy tests, and a licence-literal exception in prose. None of these is a failed must-have.

---

_Verified: 2026-10-31T13:49:35Z_
_Verifier: the agent (gsd-verifier)_
