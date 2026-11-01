---
phase: aimee-51-ussr-stack-product-pages
verified: 2026-11-01T01:17:28Z
status: human_needed
score: 4/5 must-haves verified
covered_files:
  - ".planning/phases/aimee-51-ussr-stack-product-pages/aimee-51-01-PLAN.md"
  - ".planning/phases/aimee-51-ussr-stack-product-pages/aimee-51-01-SUMMARY.md"
  - "README.md"
  - "app/llms.txt/route.test.ts"
  - "app/products/[slug]/page.tsx"
  - "app/tools/[slug]/page.tsx"
  - "content/blog/introducing-spectrum-web-co.md"
  - "content/case-studies/openflow.md"
  - "docs/ming/01-what-we-build.md"
  - "docs/ming/02-solution-architecture-playbook.md"
  - "docs/ming/03-reference-architectures.md"
  - "docs/ming/29-products-services-tools.md"
  - "lib/content.ts"
  - "lib/deck.ts"
  - "lib/example-build-plans.ts"
  - "lib/ming-plans.ts"
  - "lib/repos.test.ts"
  - "lib/repos.ts"
  - "lib/rigs/hive.ts"
  - "lib/rigs/meta.ts"
  - "lib/rigs/states/grid.ts"
  - "lib/rigs/states/hive.ts"
covered_digest: "v3:sha256:21c1db41a484d23e576b525bc78ab873412695004688a8ae2e8b80d35ecc70c2"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "3/5 must-haves verified"
  previous_head: 7cf99ec
  head: d8e96b3
  gaps_closed:
    - "Substrate FAQ at lib/content.ts:1828 now reads 'one sandbox per Graph ID' with deny-all egress and 'staged and not installed'. Both upstream sources agree on the per-Graph-ID scope and on a sandbox host, so the earlier noun WARNING ('sandbox container' against upstream 'agentOS VM') is resolved. Commit 7a0f71c, the only code change since 7cf99ec."
    - "PRD-03 regression from 7cf99ec resolved by the same wording change."
    - "PRD-04 Realm copy re-checked on HEAD for refusal codes, version, licence, Node engine, tool count and wiring (see the spot-check table). The earlier not-re-checked gap is closed, apart from the advisory sentence noted under PRD-04."
  gaps_remaining:
    - "PRD-01 scope: public case-study repository URLs and hand-written repository URLs, versions, licences and counts in docs/ming sit outside lib/repos.ts (owner decision)."
    - "PRD-02 wording: the Swarm runtime sentence says the option 'takes claude or omp'. The argument list also accepts grok, which the run script then refuses (lib/content.ts:1758)."
  regressions: []
human_verification:
  - test: "Owner decides whether PRD-01's 'lib/repos.ts is the only place' rule covers (a) public repository URLs in content/case-studies/*.md and docs/case-studies/seo/*.jsonld, and (b) hand-written repository URLs, versions, licences and counts in docs/ming/01, 02, 03 and 29."
    expected: "Owner records that these sit outside the five-repository registry, or moves them to a source the site reads. PRD-01 then moves to VERIFIED or FAILED."
    why_human: "PRD-01 text is written for the registry. The registry records only the five USSR repositories, and PRD-05 requires Ming's docs to carry the corrected URLs, so the rule and the requirement pull against each other for docs."
  - test: "Check the Realm advisory sentence against the Realm runtime, not only its docs: lib/content.ts:1896 and :1941 say that with the daemon unreachable, a Realm write under advisory policy is refused with REALM_NOT_ACTIVE."
    expected: "The daemon-unreachable refusal is implemented on the write path. Realm docs/policy-reference.md:74 states it, but policy.ts decideMutation allows advisory writes in any non-active state."
    why_human: "The copy matches the Realm documentation. The code path that refuses on an unreachable daemon was not located in the core decision function. Locating it needs a clone of swcstudiospace/realm, which this read-only pass did not make."
  - test: "Operator re-provisions Ming's Tavus knowledge base from docs/ming."
    expected: "Ming's knowledge base carries the 30-agent count and the corrected docs after re-provision."
    why_human: "Owner act outside this repository. docs/ming is not live until then (README.md:216)."
---

# Phase 51: USSR Stack Product Pages Verification Report

**Phase goal:** Ultrathink, Agent Substrate, Agent Swarm and Realm (the USSR stack) each have an accurate page with correct GitHub URLs read from one source.
**Requirements covered (ROADMAP.md:454-468):** PRD-01, PRD-02, PRD-03, PRD-04, PRD-05. REQUIREMENTS.md lines 127-131 match.
**Verified:** 2026-11-01. **Scope:** HEAD d8e96b3. Code changed since the last record (7cf99ec) only in 7a0f71c (lib/content.ts:1828). 31f2e20 and d8e96b3 change README.md and docs/auth/bundle-size.md only. This record replaces the 7cf99ec record.
**Mode:** Read-only. No vitest, playwright, next build, tsc, eslint, npm or audit harness run in this pass. Gate results are cited from logs only.
**Upstream sources:** read-only `gh api` GET calls and raw fetches against the live default branches, plus `git show`, `git diff` and `grep` at HEAD. No fetch, no ref changes.

## Blocking finding: none

No truth is FAILED. No artifact is missing or a stub. No BLOCKER remains.

## Goal Achievement

### Observable Truths

| # | Truth (PRD) | Status | Evidence |
| --- | --- | --- | --- |
| 1 | PRD-01: `lib/repos.ts` is the only place a URL, visibility, licence, version or agent count is written; a private repo produces no link | ⚠️ UNCERTAIN (WARNING, owner decision) | Registry holds URL, visibility, licence, version and counts (`lib/repos.ts:58-149`). `repoUrl` and `repoPath` return null for private entries (`lib/repos.ts:158-165`). Substrate has no `github` block (`lib/repos.ts:77-93`). Tests at `lib/repos.test.ts:5,14` assert no URL, identifier or path for a private repo. Tool page, schema and llms read the registry. No `agent-substrate` repository path appears in any site source. Outside the registry: (a) public case-study repository URLs in `content/case-studies/{programming-desk,pumpgrok,purple-team,hypergrok-trading-desk,ompos}.md` and `docs/case-studies/seo/schema-*.jsonld`; (b) hand-written repository URLs, versions, licences and counts in `docs/ming/01-what-we-build.md:44-48`, `02-solution-architecture-playbook.md:77-78`, `03-reference-architectures.md:32` and `29-products-services-tools.md:47-63`. PRD-01's "only place" wording covers these. Flagged, not changed. |
| 2 | PRD-02: Ultrathink, Agent Swarm and Omega Prime pages and every mention link the current repos and state only verified claims, including 30 Swarm agents | ✓ VERIFIED (WARNING) | Links are current and registry-derived: `ultrathink`, `swarm`, `Omega-Prime` (`lib/repos.ts:61`, `:97`, `:136`). Former names (`claude-ultrathink`, `agent-swarm`, `omes-bot`) appear only in `formerNames` and prose history (`docs/ming/01-what-we-build.md:44,46,47`, `content/blog/introducing-spectrum-web-co.md:158`). Count: 30 on the registry (`lib/repos.ts:107`), 30 on the live branch (`agents.json`, A01 to A30, re-read this pass). No literal 15-agent copy remains. WARNING: `lib/content.ts:1758` says the runtime option "takes claude or omp"; the live script's argument list is `("claude", "grok", "omp")`, and it refuses grok at dispatch. |
| 3 | PRD-03: Substrate page shows no GitHub URL, says private with access by request, and drops the sandbox-per-agent claim | ✓ VERIFIED | No GitHub URL: no `github` block, `repoUrl` null, and the tool page renders the access note in place of a link (`app/tools/[slug]/page.tsx`). Private: live `visibility: private` (prior record). Access by request: `lib/repos.ts` statusNote ("early access is by request"), `lib/content.ts:1836` and `:1870` ("private and in build ... no public repository"), CTA "Talk to us about early access" (`lib/content.ts:1876`). Sandbox: FAQ at `lib/content.ts:1828` now states one sandbox per Graph ID, deny-all egress unless `SUBSTRATE_SANDBOX_EGRESS` lists host:port entries, and "staged and not installed". Live: `agent-substrate` `docs/runbooks/lane-a-host.md:12` reads "Staged, not installed", and `:17` and `:163` read "OPERATOR-GATED". The per-Graph-ID scope and the "sandbox host" wording agree with both upstream sources. No "sandbox per agent" phrase remains in site copy. The "Sandbox per session" rig label on the Realm page is not the Substrate claim. |
| 4 | PRD-04: `/tools/realm` with registry facts, caveats, FAQ, structured data, rig, Toolbench station, index, sitemap, llms.txt, docs | ✓ VERIFIED (WARNING) | Wiring, checked at HEAD: rig `lib/rigs/realm.ts` and `lib/rigs/states/realm.ts`, registered at `lib/rigs/registry.ts:36` and `lib/rigs/states/index.ts:29,67`. Toolbench station `sandbox: st("Realm", ...)` at `lib/rigs/states/tools.ts:31`, the third of five product stations. Tools index `app/tools/page.tsx:16,21`. Docs `app/docs/page.tsx:24`. Sitemap and llms.txt iterate `tools.items` (`app/sitemap.ts`, `lib/llms.ts:57,116`), and Realm is a tool item. Structured data: `toolSchema` reads `codeRepository`, `license` and `softwareVersion` from the registry (`lib/schema.ts:274-300`). Facts: version 0.3.26 (live `package.json`), `private: true` (live, matches "not on npm"), Node `>=22.13.0` (live, matches FAQ), six tools `exec, read, write, list, status, retry` (live `src/contract/tools.schema.json`, matches `lib/content.ts:1920`). Refusal codes REALM_UNBOUND, REALM_STOPPING and REALM_NOT_ACTIVE exist in live `src/core/errors.ts`, and `src/core/policy.ts` maps unbound, stopping and connecting/degraded/error to them, matching `lib/content.ts:1941`. WARNING: the advisory sentence ("with the daemon unreachable, a Realm write is refused", `lib/content.ts:1896` and `:1941`) matches Realm's own `docs/policy-reference.md:74`, but the core `decideMutation` allows advisory writes in any non-active state. The daemon path that produces the refusal was not located (human item). Carried, not re-read: the Podman 5.7.1 live run on 2026-10-28 and OpenShell 0.1.5 (both appear in live Realm docs), and the `claude mcp add` line. |
| 5 | PRD-05: build plans, deck, Ming docs, blog and README carry the corrected URLs and counts; Tavus prompts within limit; Tavus re-provision still needed | ✓ VERIFIED (WARNING) | Build plans: `lib/example-build-plans.ts:50` uses `repoUrl`, and `:61`, `:82`, `:88`, `:300` read the agent count from the registry. Deck: `lib/deck.ts:6-7` reads `swarmCounts.agents` and `coreAgents` from the registry, with `:29`, `:35`, `:39`, `:88`, `:99`, `:120` using them. Ming docs read 30 (A01 to A30) with 15 core agents (`docs/ming/01:46`, `02:76`, `03:32`, `29:47`). Blog reads 30 (`content/blog/introducing-spectrum-web-co.md:157`). README has no hard count and names the registry at `README.md:207`. WARNING: the Ming docs hard-code repository URLs (see truth 1). Open, not a code defect: Tavus knowledge base re-provision (`README.md:216`). |

**Score:** 4/5 truths verified (PRD-02, PRD-03, PRD-04, PRD-05). PRD-01 is UNCERTAIN, with an owner decision requested. No truth is FAILED.
**behavior_unverified:** 0. These truths are copy, wiring and registry data. No state-transition invariant is claimed.

### Requirements Coverage

| Requirement | Source plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| PRD-01 | aimee-51-01 | Registry is the only source of URL, visibility, licence, version and count | ⚠️ UNCERTAIN (WARNING) | Truth 1. Private Substrate produces no link. Case-study URLs and docs/ming hand-written facts sit outside the registry. |
| PRD-02 | aimee-51-01 | Ultrathink, Swarm and Omega Prime link current repos and state only verified claims, including 30 agents A01 to A30 | ✓ SATISFIED (WARNING) | Truth 2. Swarm runtime wording is inaccurate in one sentence. |
| PRD-03 | aimee-51-01 | Substrate: no URL, private, access by request, no sandbox-per-agent | ✓ SATISFIED | Truth 3. Noun WARNING from 7cf99ec resolved at 7a0f71c. |
| PRD-04 | aimee-51-01 | `/tools/realm` and its wiring | ✓ SATISFIED (WARNING) | Truth 4. Advisory sentence sourced from Realm docs; runtime path not located. |
| PRD-05 | aimee-51-01 | Build plans, deck, Ming, blog, README corrected | ✓ SATISFIED (WARNING) | Truth 5. Tavus re-provision open (owner act). |

Orphaned requirements: none. REQUIREMENTS.md maps PRD-01 to PRD-05 to phase 51.

## Live spot-checks

Read-only `gh api` GET against default branches, with the registry and copy read at HEAD d8e96b3.

| Claim (site location) | Live source | Verdict |
| --- | --- | --- |
| Swarm: 30 agents, A01 to A30 (`lib/repos.ts:107`, `lib/content.ts:1746`) | `swarm` `agents.json` (raw, main): 30 entries, A01 to A30 | ✓ VERIFIED (re-read this pass) |
| Swarm: "runtime option, which takes claude or omp"; "The run script refuses grok" (`lib/content.ts:1758`) | `swarm` `scripts/swarm_run.py:337` `RUNTIMES = ("claude", "grok", "omp")`; grok refused at dispatch, `:364-365` | ⚠️ WARNING. Refusal correct; argument list wording inaccurate. |
| Swarm: `auto` never picks omp (`lib/content.ts:1758`) | `swarm` `scripts/swarm_run.py:10`, `:347-348` | ✓ VERIFIED |
| Swarm: default 4 in parallel, ceiling 32 (`lib/content.ts:1783`) | `swarm` `scripts/swarm_run.py` defaults (prior record) | ✓ VERIFIED |
| Swarm: no licence (`lib/repos.ts:99`) | `gh api repos/swcstudiospace/swarm`: `license: null` (prior record) | ✓ VERIFIED |
| Ultrathink: Prime Agent has no prompt hook (`lib/content.ts`, Ultrathink FAQ) | `ultrathink` `README.md:58`: "Prime Agent has no prompt hook: the agent calls await ultrathink" | ✓ VERIFIED (re-read this pass) |
| Ultrathink: package 1.4.0; AGPL-3.0-or-later; latest release v0.3.0 (`lib/repos.ts:63-65`) | `package.json`, `README.md:5`, `releases/latest` (prior record) | ✓ VERIFIED |
| Omega Prime: 0.1.0, AGPL-3.0-only (`lib/repos.ts:138-139`) | `Omega-Prime` `pyproject.toml:3,6` (prior record) | ✓ VERIFIED |
| Realm: REALM_UNBOUND, REALM_STOPPING, REALM_NOT_ACTIVE (`lib/content.ts:1941`) | `realm` `src/core/errors.ts`, `src/core/policy.ts` `MutationDenyCode` and `denyCodeFor` (main) | ✓ VERIFIED (re-read this pass) |
| Realm: advisory refuses Realm write with REALM_NOT_ACTIVE when daemon unreachable (`lib/content.ts:1896`, `:1941`) | `realm` `docs/policy-reference.md:74` states it; `src/core/policy.ts` `decideMutation` allows advisory writes in any non-active state | ⚠️ WARNING. Docs match copy; core decider does not show the refusal. |
| Realm: version 0.3.26; private package; Node >=22.13.0 (`lib/repos.ts:114-131`, `lib/content.ts:1908`) | `realm` `package.json`: `version 0.3.26`, `private: true`, `node >=22.13.0` (re-read this pass) | ✓ VERIFIED |
| Realm: six tools exec, read, write, list, status, retry (`lib/content.ts:1920`) | `realm` `src/contract/tools.schema.json` properties (re-read this pass) | ✓ VERIFIED |
| Realm: licence AGPL (`lib/repos.ts:120`) | `realm` `LICENSE`: GNU Affero GPL v3 (re-read this pass). SPDX `AGPL-3.0-only` taken from the prior record | ✓ VERIFIED (SPDX from prior record) |
| Realm: latest release v0.3.26 (`lib/repos.ts:115`) | `gh api releases/latest` (prior record) | ✓ VERIFIED |
| Substrate: private (`lib/repos.ts:77-93`) | `gh api repos/swcstudiospace/agent-substrate`: `visibility: private` (prior record) | ✓ VERIFIED |
| Substrate: "Staged, not installed"; OPERATOR-GATED (`lib/content.ts:1828`) | `agent-substrate` `docs/runbooks/lane-a-host.md:12,17,163` (re-read this pass) | ✓ VERIFIED |
| Substrate: egress deny-all unless SUBSTRATE_SANDBOX_EGRESS lists host:port (`lib/content.ts:1828`) | `agent-substrate` `.env.example:1024`: "Unset is deny-all" (prior record) | ✓ VERIFIED |
| Substrate: one sandbox per Graph ID (`lib/content.ts:1828`) | `agent-substrate` `packages/host/src/sandbox-options.ts` (Docker) and `packages/host/src/vm.ts` (agentOS VM), per the 7a0f71c commit; both scope to Graph ID (prior record, ROADMAP.md:81, :459) | ✓ VERIFIED. Wording now states only what both sources agree on. |

## Evidence logs (cited, not re-run)

| Log | Content | Verdict |
| --- | --- | --- |
| `/tmp/swc-orch/preflight-7a0f71c.log` | "gated commit 7a0f71c"; "ok dry-run meet: about 4957 tokens", "voice: about 4950", "phone: about 1762"; "Runtime accepted: Node 24.22.2, bundled Undici 7.30.1" | Cited for the 7a0f71c preflight: token budgets within limit. Exit 0 and the 196-file and 4032-test counts are as the orchestrator stated; the tail of the log was not re-read beyond the lines shown. |
| `/tmp/swc-orch/ci-parity-7cf99ec.log` | "HEAD 7cf99ec"; install, lint, typegen, tsc, test and build all rc=0 | Cited. Clean archive of 7cf99ec, so it does not cover 7a0f71c. Only lib/content.ts:1828 changed, and the preflight covers it. |
| `/tmp/swc-orch/e2e-30-working.log` | Header "HEAD 6fa66c2 / overlaid: 17 files"; "115 passed (17.4m)"; "playwright rc=0" | Cited with a caveat: this run is at 6fa66c2 plus an overlay, not at HEAD. It does not cover 7cf99ec or 7a0f71c. |

## Could not verify

- Build, lint, test and typecheck were not re-run. Results are cited from the logs above, with the labelling caveats.
- The Realm e2e result is at 6fa66c2 plus overlay, not at HEAD.
- The daemon-unreachable refusal under advisory policy: the code path that produces it was not located in `src/core/policy.ts`. The Realm clone was not made.
- Carried from the earlier record and not re-read in full: the Podman 5.7.1 live run on 2026-10-28, OpenShell 0.1.5, the `claude mcp add realm -- realm mcp` line, the Substrate FAQ claims about Claude Code, Hermes Agent, Grok Build and Muse Code collectors, and the Realm rig label "Sandbox per session" (`app/tools/[slug]/page.tsx:56`).
- Live behaviour of any tool. The Substrate repository was read through `gh api` contents only; its code was not run.
- Tavus knowledge base re-provision (owner act, outside this repository).

## Gaps Summary

- **No BLOCKER.** The Swarm count is 30 on the registry, on the copy and on the live branch. The Substrate sandbox wording now states only what both upstream sources agree on.
- **UNCERTAIN, PRD-01 scope (owner decision):** public case-study repository URLs and hand-written repository URLs, versions, licences and counts in `docs/ming` sit outside the five-repository registry. PRD-01's "only place" wording is broader than the registry, and PRD-05 requires the Ming docs to carry the URLs. Flagged, not changed.
- **WARNING, PRD-02 wording:** the Swarm runtime sentence (`lib/content.ts:1758`) says the option "takes claude or omp". The refusal of grok is correct; the argument list is not. Flagged, not changed.
- **WARNING, PRD-04 advisory sentence:** the Realm copy (`lib/content.ts:1896`, `:1941`) matches Realm's own docs. The core decider does not show the daemon-unreachable refusal. Flagged for a runtime-path check.
- **Open, external:** the Tavus knowledge base re-provision.

No code, copy, test, config or planning file was edited in this pass, apart from this record. REQUIREMENTS.md, ROADMAP.md and STATE.md are unchanged.

---

_Verified: 2026-11-01_
_Verifier: the agent (gsd-verifier)_
