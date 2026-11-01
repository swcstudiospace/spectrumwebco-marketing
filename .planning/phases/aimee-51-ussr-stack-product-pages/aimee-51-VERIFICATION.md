---
phase: aimee-51-ussr-stack-product-pages
verified: 2026-11-01T01:25:10Z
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
covered_digest: "v3:sha256:dd3ed95ad69acaa4e35d7dfb2d1816fb26c68b7eecba18a8bff3b4c012095f69"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "4/5 must-haves verified"
  previous_head: d8e96b3
  head: 3cfd21a
  gaps_closed:
    - "PRD-04 Realm advisory sentence (lib/content.ts:1896, :1941) now traced to code. A Realm write is routed to the daemon (src/omp/plugin.ts:139-140). With the daemon unreachable the socket failure becomes REALM_NOT_ACTIVE (src/daemon/channel.ts:228-236) and the host tool maps it to a refusal (src/omp/tools.ts:195-197). Advisory allow-with-warning in decideMutation (src/core/policy.ts:151-161) applies only inside the daemon, once a write reaches it."
    - "PRD-02 Swarm runtime sentence, default and grok clauses, fixed at 3c3ffd4 (lib/content.ts:1758). auto picks grok or claude (scripts/swarm_run.py:353-356). Grok dispatch is refused (:364-365)."
    - "Realm sandbox-per-session rig label (app/tools/[slug]/page.tsx:56) now sourced: realm docs/integration/runtime-decision.md:25 and :69 (one sandbox per session)."
  gaps_remaining:
    - "PRD-01 scope: public case-study repository URLs and hand-written repository URLs, versions, licences and counts in docs/ming sit outside lib/repos.ts (owner decision)."
    - "PRD-02 phrase: lib/content.ts:1758 still says the option 'takes claude or omp'. The argument list accepts auto, claude, grok and omp (scripts/swarm_run.py:2447, RUNTIMES at :337)."
    - "PRD-05 external: Tavus knowledge base re-provision (owner act)."
  regressions: []
human_verification:
  - test: "Owner decides whether PRD-01's 'lib/repos.ts is the only place' rule covers (a) public repository URLs in content/case-studies/{programming-desk,pumpgrok,purple-team,hypergrok-trading-desk,ompos}.md and docs/case-studies/seo/*.jsonld, and (b) hand-written repository URLs, versions, licences and counts in docs/ming/01, 02, 03 and 29."
    expected: "Owner records that these sit outside the five-repository registry, or moves them to a source the site reads. PRD-01 then moves to VERIFIED or FAILED."
    why_human: "PRD-01 text is written for the registry. The registry records only the five USSR repositories, and PRD-05 requires Ming's docs to carry the corrected URLs, so the rule and the requirement pull against each other for docs and case studies."
  - test: "Operator re-provisions Ming's Tavus knowledge base from docs/ming."
    expected: "Ming's knowledge base carries the 30-agent count and the corrected docs after re-provision."
    why_human: "Owner act outside this repository. docs/ming is not live until then (README.md:216)."
---

# Phase 51: USSR Stack Product Pages Verification Report

**Phase goal:** Ultrathink, Agent Substrate, Agent Swarm and Realm (the USSR stack) each have an accurate page with correct GitHub URLs read from one source.
**Requirements covered (ROADMAP.md:454-468):** PRD-01, PRD-02, PRD-03, PRD-04, PRD-05. REQUIREMENTS.md lines 127-131 match.
**Verified:** 2026-11-01. **Scope:** HEAD 3cfd21a. Code changed since the last record (d8e96b3) only in 3c3ffd4 (lib/content.ts:1758, one sentence) and 366ffeb (README.md count line). 7a0f71c (lib/content.ts:1828) and 31f2e20 (README) are earlier. This record replaces the d8e96b3 record.
**Mode:** Read-only. No vitest, playwright, next build, tsc, eslint, npm or audit harness run in this pass. Gate results are cited from logs only.
**Upstream sources:** read-only `gh api` GET calls and raw fetches against live default branches, plus `grep` and `sed` at HEAD. No fetch, no ref changes.

## Blocking finding: none

No truth is FAILED. No artifact is missing or a stub. No BLOCKER remains.

## Goal Achievement

### Observable Truths

| # | Truth (PRD) | Status | Evidence |
| --- | --- | --- | --- |
| 1 | PRD-01: `lib/repos.ts` is the only place a URL, visibility, licence, version or agent count is written; a private repo produces no link | ⚠️ UNCERTAIN (WARNING, owner decision) | Registry holds URL, visibility, licence, version and counts (`lib/repos.ts:56-151`). `repoUrl` and `repoPath` return null for private entries (`lib/repos.ts:158-165`). Substrate is `visibility: "private"` with no `github` block (`lib/repos.ts:77-93`). Tests assert no URL, path, `github` or `greptileName` for a private repo (`lib/repos.test.ts:5-12`, `:14-21`). Tool page, schema (`lib/schema.ts:278-282`) and llms read the registry. Outside the registry: public case-study repository URLs in `content/case-studies/{programming-desk,pumpgrok,purple-team,hypergrok-trading-desk,ompos}.md` and `docs/case-studies/seo/*.jsonld`; hand-written repository URLs, versions and licences in `docs/ming/01-what-we-build.md:44-48`, `docs/ming/02-solution-architecture-playbook.md:77-78` and `docs/ming/29-products-services-tools.md:55-63`. The PRD-01 text itself names owner-curated lists outside the registry as flagged, not changed. Owner decision below. |
| 2 | PRD-02: Ultrathink, Agent Swarm and Omega Prime pages and every mention link the current repos and state only verified claims, including 30 Swarm agents | ✓ VERIFIED (WARNING) | Links are current and registry-derived: `ultrathink`, `swarm`, `Omega-Prime` (`lib/repos.ts:61`, `:97`, `:136`). Former names appear only in `formerNames` (`lib/repos.ts:61`, `:97`, `:136`) and in prose history (`docs/ming/01-what-we-build.md:44,46,47`, `content/blog/introducing-spectrum-web-co.md:155`). Count 30: registry `lib/repos.ts:107`; copy `lib/content.ts:1746`, `:1750`; live `agents.json` on `main` (raw fetch, this pass): 30 agents, A01 to A30, version 1.0.0; live `.claude/agents` holds 30 `a##-*.md` files. The 3c3ffd4 fix is verified for two clauses: `auto` picks grok or claude (`scripts/swarm_run.py:353-356`; `SWARM_RUNTIME=omp` is the explicit request at `:351`), and grok dispatch is refused (`:364-365`). WARNING remains on one phrase: `lib/content.ts:1758` says the runtime option "takes claude or omp". The argument parser accepts `["auto", *RUNTIMES]`, i.e. auto, claude, grok and omp (`scripts/swarm_run.py:337`, `:2447`). The owner's "fixed at 3c3ffd4" holds for the auto and grok clauses, not for this phrase. |
| 3 | PRD-03: Substrate page shows no GitHub URL, says private with access by request, and drops the sandbox-per-agent claim | ✓ VERIFIED | No GitHub URL: no `github` block (`lib/repos.ts:77-93`), `repoUrl` null, and the tool page renders the access chapter in place of a link (`app/tools/[slug]/page.tsx:104-106`, `:219-221`). Private: `gh api repos/swcstudiospace/agent-substrate` returns `visibility: private` (this pass). Access by request: `lib/repos.ts:89` ("early access is by request"), `lib/content.ts:1836` and `:1870` ("private and in build ... no public repository"), CTA "Talk to us about early access" (`lib/content.ts:1876`). Sandbox wording at `lib/content.ts:1828` ("one sandbox per Graph ID", deny-all egress, "staged and not installed") matches upstream: `.env.example:1024-1025` ("Unset is deny-all"), `docs/runbooks/lane-a-host.md:12` ("Staged, not installed") and `:17` ("OPERATOR-GATED"), `packages/host/src/sandbox-options.ts:11` (`substrate.graph_id` label), `packages/host/src/vm.ts:1` ("one actor per graph id"). No sandbox-per-agent claim remains for Substrate in site copy. |
| 4 | PRD-04: `/tools/realm` with registry facts, caveats, FAQ, structured data, rig, Toolbench station, index, sitemap, llms.txt, docs | ✓ VERIFIED (WARNING) | Wiring: rig `lib/rigs/realm.ts` and `lib/rigs/states/realm.ts`, registered at `lib/rigs/registry.ts:36` and `lib/rigs/states/index.ts:29,67`. Toolbench station `sandbox: st("Realm", ...)` at `lib/rigs/states/tools.ts:31`. Tools index entry `app/tools/page.tsx:16-21`. Docs `app/docs/page.tsx:24`. Structured data: `lib/schema.ts:274-300` reads `repoUrl`, `license` and `version` from the registry. Facts: version 0.3.26 (`lib/repos.ts:114-121`; realm `package.json:3`), private npm package (`package.json:4`), Node `>=22.13.0` (`package.json:50`; `lib/content.ts:1908`), six tools `exec, read, write, list, status, retry` (`lib/content.ts:1920`; realm `src/contract/tools.schema.json` properties, this pass), licence AGPL-3.0-only (`lib/repos.ts:120`), latest release v0.3.26 (`gh api releases/latest`, this pass). Rig label "Sandbox per session" (`app/tools/[slug]/page.tsx:56`) is sourced: realm `docs/integration/runtime-decision.md:25`, `:69`. Advisory copy (`lib/content.ts:1896`, `:1941`): a Realm write is routed to the daemon (realm `src/omp/plugin.ts:139-140`); with the daemon unreachable the socket failure becomes `REALM_NOT_ACTIVE` (realm `src/daemon/channel.ts:228-236`) and the host tool maps it to a refusal (realm `src/omp/tools.ts:195-197`). Advisory warn-and-proceed is in `decideMutation` (realm `src/core/policy.ts:151-161`). The copy matches Realm's own `docs/policy-reference.md:74`. WARNING carried only as a note: the daemon-side advisory path is not exercised here. |
| 5 | PRD-05: build plans, deck, Ming docs, blog and README carry the corrected URLs and counts; Tavus prompts within limit; Tavus re-provision still needed | ✓ VERIFIED (WARNING) | Build plans: `lib/example-build-plans.ts:61` and `:300` read the agent count from the registry. Deck: `lib/deck.ts:4-7` reads `swarmCounts.agents` and `coreAgents` from the registry; `lib/deck.ts:99` uses them. Ming docs read 30 (A01 to A30) with 15 core agents (`docs/ming/01:46`, `docs/ming/02:76`, `docs/ming/03:32`, `docs/ming/29:47`). Blog reads 30 (`content/blog/introducing-spectrum-web-co.md:157`). README names the registry (`README.md:207`) and has no hard agent count. Tavus prompt budgets: `/tmp/swc-orch/preflight-3c3ffd4.log` lines 2-4 ("ok dry-run meet: about 4957 tokens", "voice: about 4950", "phone: about 1762"). WARNING: Ming's hard-coded repository URLs are in truth 1. Open, not verifiable here: Tavus re-provision (README.md:216). |

**Score:** 4/5 truths verified (PRD-02, PRD-03, PRD-04, PRD-05; PRD-02 and PRD-04 and PRD-05 each carry a WARNING note). PRD-01 is UNCERTAIN, with an owner decision requested. No truth is FAILED.
**behavior_unverified:** 0. These truths are copy, wiring and registry data. No state-transition invariant is claimed.

### Requirements Coverage

| Requirement | Source plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| PRD-01 | aimee-51-01 | Registry is the only source of URL, visibility, licence, version and count | ⚠️ UNCERTAIN (WARNING) | Truth 1. Private Substrate produces no link. Case-study URLs and docs/ming hand-written facts sit outside the registry. |
| PRD-02 | aimee-51-01 | Ultrathink, Swarm and Omega Prime link current repos and state only verified claims, including 30 agents A01 to A30 | ✓ SATISFIED (WARNING) | Truth 2. "takes claude or omp" phrase remains inaccurate against the argument parser. |
| PRD-03 | aimee-51-01 | Substrate: no URL, private, access by request, no sandbox-per-agent | ✓ SATISFIED | Truth 3. |
| PRD-04 | aimee-51-01 | `/tools/realm` and its wiring | ✓ SATISFIED | Truth 4. Advisory copy traced to daemon client code. |
| PRD-05 | aimee-51-01 | Build plans, deck, Ming, blog, README corrected | ✓ SATISFIED (WARNING) | Truth 5. Tavus re-provision open (owner act). |

Orphaned requirements: none. REQUIREMENTS.md maps PRD-01 to PRD-05 to phase 51.

## Live spot-checks

Read-only `gh api` GET against default branches, with the registry and copy read at HEAD 3cfd21a.

| Claim (site location) | Live source | Verdict |
| --- | --- | --- |
| Swarm: 30 agents, A01 to A30 (`lib/repos.ts:107`, `lib/content.ts:1746`) | `swarm` `agents.json` (raw, main): 30 agents A01 to A30, version 1.0.0 (this pass) | ✓ VERIFIED |
| Swarm: "runtime option, which takes claude or omp" (`lib/content.ts:1758`) | `swarm` `scripts/swarm_run.py:2447` choices `["auto", *RUNTIMES]`; `:337` `RUNTIMES = ("claude", "grok", "omp")` | ⚠️ WARNING. Phrase omits auto and grok from the argument list. |
| Swarm: "auto picks grok or claude and never picks omp, so omp must be requested" (`lib/content.ts:1758`) | `swarm` `scripts/swarm_run.py:347-356`; `SWARM_RUNTIME=omp` at `:351` is the explicit request | ✓ VERIFIED (3c3ffd4) |
| Swarm: "The run script refuses grok" (`lib/content.ts:1758`) | `swarm` `scripts/swarm_run.py:364-365` | ✓ VERIFIED (3c3ffd4) |
| Swarm: default 4 in parallel, ceiling 32 (`lib/content.ts:1783`) | `swarm` `scripts/swarm_run.py` defaults (prior record, not re-read this pass) | ✓ VERIFIED (carried) |
| Swarm: no licence (`lib/repos.ts:99`) | `gh api repos/swcstudiospace/swarm`: `license` null (prior record) | ✓ VERIFIED (carried) |
| Ultrathink: package 1.4.0; AGPL-3.0-or-later; latest release v0.3.0 (`lib/repos.ts:63-65`) | prior record | ✓ VERIFIED (carried) |
| Omega Prime: 0.1.0, AGPL-3.0-only (`lib/repos.ts:138-139`) | prior record | ✓ VERIFIED (carried) |
| Substrate: private (`lib/repos.ts:80`) | `gh api repos/swcstudiospace/agent-substrate`: `visibility: private` (this pass) | ✓ VERIFIED |
| Substrate: "Staged, not installed"; OPERATOR-GATED (`lib/content.ts:1828`) | `agent-substrate` `docs/runbooks/lane-a-host.md:12,17` (this pass) | ✓ VERIFIED |
| Substrate: deny-all egress unless `SUBSTRATE_SANDBOX_EGRESS` (`lib/content.ts:1828`) | `agent-substrate` `.env.example:1024-1025` (this pass) | ✓ VERIFIED |
| Substrate: one sandbox per Graph ID (`lib/content.ts:1828`) | `agent-substrate` `packages/host/src/sandbox-options.ts:11`, `packages/host/src/vm.ts:1` (this pass) | ✓ VERIFIED |
| Realm: `REALM_UNBOUND`, `REALM_STOPPING`, `REALM_NOT_ACTIVE` (`lib/content.ts:1941`) | realm `src/core/policy.ts:139`, `:164-174` (this pass) | ✓ VERIFIED |
| Realm: advisory refuses a Realm write with `REALM_NOT_ACTIVE` when the daemon is unreachable (`lib/content.ts:1896`, `:1941`) | realm `src/omp/plugin.ts:139-140`, `src/daemon/channel.ts:228-236`, `src/omp/tools.ts:195-197`; `docs/policy-reference.md:74` (this pass) | ✓ VERIFIED (routing and refusal traced; the daemon-side advisory allow path is separate and applies only once the daemon answers) |
| Realm: version 0.3.26; private package; Node >=22.13.0 (`lib/repos.ts:114-121`, `lib/content.ts:1908`) | realm `package.json:3,4,50` (this pass) | ✓ VERIFIED |
| Realm: six tools (`lib/content.ts:1920`, `lib/repos.ts:126`) | realm `src/contract/tools.schema.json` properties (this pass) | ✓ VERIFIED |
| Realm: "Sandbox per session" (`app/tools/[slug]/page.tsx:56`) | realm `docs/integration/runtime-decision.md:25,69` (this pass) | ✓ VERIFIED |
| Realm: public; latest release v0.3.26 (`lib/repos.ts:115`) | `gh api repos/swcstudiospace/realm` visibility `public`; `releases/latest` v0.3.26 (this pass) | ✓ VERIFIED |
| Realm: licence AGPL (`lib/repos.ts:120`) | realm `LICENSE` (prior record); SPDX `AGPL-3.0-only` (prior record) | ✓ VERIFIED (carried) |

## Digest

`gsd_run query verification.fingerprint` was run over the same implementation file list as the d8e96b3 record. The planning PLAN and SUMMARY files are added by the command. The output `covered_files` and `covered_digest` are copied verbatim into the frontmatter. The digest is regenerated: `v3:sha256:dd3ed95ad69acaa4e35d7dfb2d1816fb26c68b7eecba18a8bff3b4c012095f69`. The previous digest was `v3:sha256:21c1db41...`, which is stale because lib/content.ts and README.md changed.

## Evidence logs (cited, not re-run)

| Log | Content | Verdict |
| --- | --- | --- |
| `/tmp/swc-orch/preflight-3c3ffd4.log` | "gated commit 3c3ffd4"; lint with one pre-existing warning; `typecheck:convex` ok; Test Files 196 passed; Tests 4032 passed; build ok; dry-run token budgets 4957, 4950, 1762 | Cited for lint, convex typecheck, vitest and build at 3c3ffd4. Covers HEAD's copy change. |
| `/tmp/swc-orch/ci-parity-7cf99ec.log` | "HEAD 7cf99ec"; install, lint, typegen, tsc, test and build all rc=0; "CI PARITY OK" | Cited for root `tsc` at 7cf99ec. Predates 7a0f71c and 3c3ffd4, whose changes are one-line copy edits in lib/content.ts. |
| `/tmp/swc-orch/e2e-30-working.log` | Header "HEAD 6fa66c2 / overlaid: 17 files"; "115 passed (17.4m)"; "playwright rc=0" | Cited with caveat: run at 6fa66c2 plus overlay. Does not cover 3cfd21a. Covers case-study, stage and mobile-fit specs, not the Realm or Substrate product pages. |
| `/tmp/swc-orch/vitest-after-swarm15.log` | 196 files passed; 4031 tests passed | Historical. Superseded by the 4032 count in preflight-3c3ffd4. |
| `/tmp/swc-orch/tsc-30.log` | 0 bytes | Not usable as evidence. The exit-0 claim for tsc is not supported by this file. |

## Could not verify

- Build, lint, test and typecheck were not re-run. Results are cited from the logs above, with the labelling caveats. The root `tsc` result is from 7cf99ec. `tsc-30.log` is empty.
- The Realm e2e result is at 6fa66c2 plus overlay, not at HEAD.
- The daemon-side advisory allow path (`src/core/policy.ts:151-161` as reached from the daemon's write dispatch) was read as code, not executed. No Realm clone was made.
- Carried from the earlier record and not re-read in full this pass: the Ultrathink and Omega Prime registry facts; Swarm `scripts/swarm_run.py` default concurrency (4 and 32); the Podman 5.7.1 live run on 2026-10-28; OpenShell 0.1.5; the `claude mcp add realm -- realm mcp` line; the Substrate FAQ collector claims for Claude Code, Hermes Agent, Grok Build and Muse Code; Realm LICENSE SPDX.
- Live behaviour of any tool. Upstream repositories were read through `gh api` and raw content only; no code was run.
- Tavus knowledge base re-provision (owner act, outside this repository). OPEN.

## Gaps Summary

- **No BLOCKER.** The Swarm count is 30 on the registry, on the copy and on the live `main` branch (agents.json, 30 entries). The Substrate sandbox wording (7a0f71c) matches both upstream sources. The Realm advisory copy (1896, 1941) is traced to the daemon client.
- **UNCERTAIN, PRD-01 scope (owner decision, OPEN):** public case-study repository URLs and hand-written repository URLs, versions, licences and counts in `docs/ming` sit outside the five-repository registry. PRD-01's "only place" wording is broader than the registry, and PRD-05 requires the Ming docs to carry the URLs. Flagged, not changed.
- **WARNING, PRD-02 phrase (not changed):** `lib/content.ts:1758` says the runtime option "takes claude or omp". The default and grok clauses are correct after 3c3ffd4. The argument parser accepts auto, claude, grok and omp.
- **Open, external (OPEN):** Tavus knowledge base re-provision. Owner act. Phase 51 items 1 and 5 remain open until it is done.

No code, copy, test, config or planning file was edited in this pass, apart from this record. REQUIREMENTS.md, ROADMAP.md and STATE.md are unchanged.

---

_Verified: 2026-11-01_
_Verifier: the agent (gsd-verifier)_
