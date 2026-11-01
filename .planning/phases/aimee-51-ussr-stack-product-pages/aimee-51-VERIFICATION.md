---
phase: aimee-51-ussr-stack-product-pages
verified: 2026-11-01T01:37:27Z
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
covered_digest: "v3:sha256:207988cdf961b41ebbf916712e7d823de1e53fec251f98ba6bc5e3a8f7802013"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "4/5 must-haves verified"
  previous_head: 3cfd21a
  head: ba45a5d
  gaps_closed:
    - "PRD-02 phrase: lib/content.ts:1758 now reads 'through its run script's runtime option (auto, claude or omp)' (f53af40). The parser agrees: argparse choices are auto plus RUNTIMES at scripts/swarm_run.py:2447, RUNTIMES at :337, and grok is refused by validate_runtime_approval at :364-365. The copy names grok's refusal in the next sentence of the same answer."
  gaps_remaining:
    - "PRD-01 scope: public case-study repository URLs and hand-written repository URLs, versions, licences and counts in docs/ming sit outside lib/repos.ts (owner decision)."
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
**Verified:** 2026-11-01. **Scope:** HEAD ba45a5d. Tracked changes since the last record (3cfd21a) are f53af40 (lib/content.ts:1758, one sentence), 696c73f (README.md:8, Node runtime line, not a phase 51 claim) and ba45a5d (GSD records only). README.md:207 and :216 are unchanged. This record replaces the 3cfd21a record.
**Mode:** Read-only. No vitest, playwright, next build, tsc, eslint, npm or audit harness run in this pass. Gate results are cited from logs only.
**Upstream sources:** read-only `gh api` GET calls and raw fetches against live default branches, plus reads at HEAD. No fetch, no ref changes.

## Blocking finding: none

No truth is FAILED. No artifact is missing or a stub. No BLOCKER remains.

## Goal Achievement

### Observable Truths

| # | Truth (PRD) | Status | Evidence |
| --- | --- | --- | --- |
| 1 | PRD-01: `lib/repos.ts` is the only place a URL, visibility, licence, version or agent count is written; a private repo produces no link | ⚠️ UNCERTAIN (WARNING, owner decision) | Registry holds URL, visibility, licence, version and counts (`lib/repos.ts:56-151`). `repoUrl` and `repoPath` return null for private entries (`lib/repos.ts:158-165`). Substrate is `visibility: "private"` with no `github` block (`lib/repos.ts:77-93`). Tests assert no URL, path, `github` or `greptileName` for a private repo (`lib/repos.test.ts:5-12`, `:14-21`). Tool page, schema (`lib/schema.ts:274-300`) and llms read the registry. Outside the registry: public case-study repository URLs in `content/case-studies/{programming-desk,pumpgrok,purple-team,hypergrok-trading-desk,ompos}.md` and `docs/case-studies/seo/*.jsonld`; hand-written repository URLs, versions and counts in `docs/ming/01-what-we-build.md:44-48`, `docs/ming/02-solution-architecture-playbook.md:76`, `docs/ming/03-reference-architectures.md:32`, `docs/ming/29-products-services-tools.md:47`. PRD-01 text says "only place"; owner must decide scope. |
| 2 | PRD-02: Ultrathink, Agent Swarm and Omega Prime pages and every mention link the current repos and state only verified claims, including 30 Swarm agents | ✓ VERIFIED | Links are current and registry-derived: `ultrathink`, `swarm`, `Omega-Prime` (`lib/repos.ts:61`, `:97`, `:136`). Former names appear only in `formerNames` and in prose history (`docs/ming/01-what-we-build.md:44,46,47`, `content/blog/introducing-spectrum-web-co.md:155`). Count 30: registry `lib/repos.ts:107`; copy `lib/content.ts:1746`, `:1750`; live `agents.json` on `swarm` main (this pass): 30 agents, A01 to A30, version 1.0.0. Runtime sentence, `lib/content.ts:1758`, now reads "(auto, claude or omp)". Live parser `scripts/swarm_run.py` (this pass): `--runtime` choices `["auto", *RUNTIMES]` (`:2447`), `RUNTIMES = ("claude", "grok", "omp")` (`:337`), auto resolution (`:347-356`: explicit value, then `SWARM_RUNTIME=grok\|omp`, then grok only when on PATH and claude is not, else claude, never omp from PATH), grok refused (`:364-365`). The sentence therefore matches the parser: argparse accepts grok as a value, but dispatch refuses it, and the copy says so in the next sentence. Default 4 in parallel, ceiling 32 (`lib/content.ts:1783`) matches `scripts/swarm_run.py:40-41` (this pass). The f53af40 sentence falls under this criterion (Swarm page states only verified claims); it is verified. |
| 3 | PRD-03: Substrate page shows no GitHub URL, says private with access by request, and drops the sandbox-per-agent claim | ✓ VERIFIED | No GitHub URL: no `github` block (`lib/repos.ts:77-93`), `repoUrl` null, and the tool page renders the access chapter in place of a link (`app/tools/[slug]/page.tsx:104-106`, `:219-221`). Private: `gh api repos/swcstudiospace/agent-substrate` returns `visibility: private` (this pass). Access by request: `lib/repos.ts:89` ("early access is by request"), `lib/content.ts:1836` and `:1870` ("private and in build ... no public repository"), CTA "Talk to us about early access" (`lib/content.ts:1876`). Sandbox wording at `lib/content.ts:1828` ("one sandbox per Graph ID", deny-all egress, "staged and not installed") matches upstream: `docs/runbooks/lane-a-host.md:12,17` (this pass: "Staged, not installed"; "OPERATOR-GATED"), `.env.example:1024-1025` (this pass: unset is deny-all), `packages/host/src/vm.ts:1` ("one actor per graph id", this pass) and `packages/host/src/sandbox-options.ts:11` (graph label). The per-Graph-ID claim is taken from the VM definition's own comment, which says actor, not sandbox; the copy's wording is a close paraphrase. |
| 4 | PRD-04: `/tools/realm` with registry facts, caveats, FAQ, structured data, rig, Toolbench station, index, sitemap, llms.txt, docs | ✓ VERIFIED (WARNING carried) | Wiring: rig `lib/rigs/realm.ts` and `lib/rigs/states/realm.ts`, registered at `lib/rigs/registry.ts:36` and `lib/rigs/states/index.ts:29,67`. Toolbench station `sandbox: st("Realm", ...)` at `lib/rigs/states/tools.ts:31`. Tools index entry `app/tools/page.tsx:16-21`. Docs `app/docs/page.tsx:24`. Structured data: `lib/schema.ts:274-300` reads `repoUrl`, `license` and `version` from the registry. Facts: version 0.3.26 (`lib/repos.ts:114-121`; realm `package.json` version and `private: true`, this pass), Node `>=22.13.0` (`lib/content.ts:1908`), six tools (`lib/content.ts:1920` reads `realmToolCount`; `lib/repos.ts:126` `counts: { tools: 6 }`; schema property list read in the 3cfd21a pass). Advisory copy: `lib/content.ts:1896` and `:1941`. Tracing (this pass): a Realm write is not guarded in the host and reaches the daemon (`realm src/omp/plugin.ts:139-140`); with the daemon unreachable, socket failure becomes `REALM_NOT_ACTIVE` (`realm src/daemon/channel.ts:228-236`) and the host tool maps it to a refusal (`realm src/omp/tools.ts:195-197`). The advisory allow-with-warning is `realm src/core/policy.ts:151-161` and applies only inside the daemon, once a write reaches it. Sandbox-per-session rig label (`app/tools/[slug]/page.tsx:56`) matches `realm docs/integration/runtime-decision.md:25,69` (this pass). Licence AGPL-3.0-only matches realm `package.json` `license` (this pass). Warning carried: the Realm copy describes its own pre-release status, which is an owner-facing claim, not a source-verifiable fact. |
| 5 | PRD-05: build plans, deck, Ming docs, blog and README carry the corrected URLs and counts; tsc, lint, vitest and keyless build pass | ✓ VERIFIED (Tavus re-provision OPEN) | Build plans: `lib/example-build-plans.ts:61` and `:300` read the agent count from the registry. Deck: `lib/deck.ts:4-7` reads `swarmCounts.agents` and `coreAgents` from the registry; `lib/deck.ts:99` uses them. Ming docs read 30 (A01 to A30) with 15 core agents (`docs/ming/01-what-we-build.md:46`: A01 plus 14 core SDLC specialists; `docs/ming/02-solution-architecture-playbook.md:76`; `docs/ming/03-reference-architectures.md:32`; `docs/ming/29-products-services-tools.md:47`). Blog reads 30 (`content/blog/introducing-spectrum-web-co.md:157`). README names the registry (`README.md:207`). Gates for this criterion are cited from logs in the Evidence section below. Tavus knowledge base re-provision is an owner act outside this repository; ROADMAP.md:457 says the phase has no Tavus re-provision, so it is recorded as an open owner item, not a criterion. |

**Score:** 4/5 truths verified (PRD-02, PRD-03, PRD-04, PRD-05). PRD-01 is UNCERTAIN, with an owner decision requested. No truth is FAILED.
**behavior_unverified:** 0. These truths are copy, wiring and registry data. No state-transition invariant is claimed.

### Requirements Coverage

| Requirement | Source plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| PRD-01 | aimee-51-01 | Registry is the only source of URL, visibility, licence, version and count | ⚠️ UNCERTAIN (WARNING) | Truth 1. Private Substrate produces no link. Case-study URLs and docs/ming hand-written facts sit outside the registry. |
| PRD-02 | aimee-51-01 | Ultrathink, Swarm and Omega Prime link current repos and state only verified claims, including 30 agents A01 to A30 | ✓ SATISFIED | Truth 2. The runtime sentence now matches `scripts/swarm_run.py`. |
| PRD-03 | aimee-51-01 | Substrate: no URL, private, access by request, no sandbox-per-agent | ✓ SATISFIED | Truth 3. |
| PRD-04 | aimee-51-01 | `/tools/realm` and its wiring | ✓ SATISFIED | Truth 4. Advisory copy traced to daemon client code. |
| PRD-05 | aimee-51-01 | Build plans, deck, Ming, blog, README corrected | ✓ SATISFIED | Truth 5. Tavus re-provision open (owner act, not a roadmap criterion). |

Orphaned requirements: none. REQUIREMENTS.md maps PRD-01 to PRD-05 to phase 51.

## Live spot-checks

Read-only `gh api` GET against default branches, with the registry and copy read at HEAD ba45a5d.

| Claim (site location) | Live source | Verdict |
| --- | --- | --- |
| Swarm: 30 agents, A01 to A30 (`lib/repos.ts:107`, `lib/content.ts:1746`) | `swarm` `agents.json` (main, this pass): 30 agents A01 to A30, version 1.0.0 | ✓ VERIFIED |
| Swarm: runtime option "(auto, claude or omp)" (`lib/content.ts:1758`) | `swarm` `scripts/swarm_run.py:2447` choices `["auto", *RUNTIMES]`; `:337` `RUNTIMES = ("claude", "grok", "omp")` (this pass) | ✓ VERIFIED. Parser accepts grok as a value; dispatch refuses it (below). |
| Swarm: "auto picks grok or claude and never picks omp, so omp must be requested" (`lib/content.ts:1758`) | `swarm` `scripts/swarm_run.py:347-356` (this pass); `SWARM_RUNTIME=omp` is the explicit request | ✓ VERIFIED |
| Swarm: "Grok dispatch is refused" (`lib/content.ts:1758`) | `swarm` `scripts/swarm_run.py:364-365` (this pass) | ✓ VERIFIED |
| Swarm: default 4 in parallel, ceiling 32 (`lib/content.ts:1783`) | `swarm` `scripts/swarm_run.py:40-41` (this pass) | ✓ VERIFIED |
| Swarm: no licence (`lib/repos.ts:99`) | `gh api repos/swcstudiospace/swarm` `license` null (this pass) | ✓ VERIFIED |
| Ultrathink: package 1.4.0; AGPL-3.0-or-later; latest release v0.3.0 (`lib/repos.ts:63-65`) | `ultrathink` `package.json` version 1.4.0 and `"license": "AGPL-3.0-or-later"` (line 7); `releases/latest` v0.3.0 (this pass) | ✓ VERIFIED |
| Omega Prime: 0.1.0, AGPL-3.0-only (`lib/repos.ts:138-139`) | `Omega-Prime` `pyproject.toml` version 0.1.0 and `license = { text = "AGPL-3.0-only" }` (line 6) (this pass). GitHub reports the licence as NOASSERTION; the declared licence is from the manifest. | ✓ VERIFIED (declared in manifest) |
| Substrate: private (`lib/repos.ts:80`) | `gh api repos/swcstudiospace/agent-substrate` `visibility: private` (this pass) | ✓ VERIFIED |
| Substrate: "Staged, not installed"; OPERATOR-GATED (`lib/content.ts:1828`) | `agent-substrate` `docs/runbooks/lane-a-host.md:12,17` (this pass) | ✓ VERIFIED |
| Substrate: deny-all egress unless `SUBSTRATE_SANDBOX_EGRESS` (`lib/content.ts:1828`) | `agent-substrate` `.env.example:1024-1025` (this pass) | ✓ VERIFIED |
| Substrate: one sandbox per Graph ID (`lib/content.ts:1828`) | `agent-substrate` `packages/host/src/vm.ts:1` ("one actor per graph id"), `packages/host/src/sandbox-options.ts:11` (this pass) | ✓ VERIFIED (close paraphrase; see Truth 3) |
| Realm: `REALM_UNBOUND`, `REALM_STOPPING`, `REALM_NOT_ACTIVE` (`lib/content.ts:1941`) | realm `src/core/policy.ts:139`, `:164-174` (3cfd21a pass) | ✓ VERIFIED (carried) |
| Realm: advisory refuses a Realm write with `REALM_NOT_ACTIVE` when the daemon is unreachable (`lib/content.ts:1896`, `:1941`) | realm `src/omp/plugin.ts:139-140`, `src/daemon/channel.ts:228-236`, `src/omp/tools.ts:195-197` (this pass); `src/core/policy.ts:151-161` (this pass) | ✓ VERIFIED (routing and refusal traced; the daemon-side advisory allow path is separate and applies only once the daemon answers) |
| Realm: version 0.3.26; private package; Node >=22.13.0 (`lib/repos.ts:114-121`, `lib/content.ts:1908`) | realm `package.json` version 0.3.26 and `private: true` (this pass); Node engine per 3cfd21a pass | ✓ VERIFIED |
| Realm: six tools (`lib/content.ts:1920`, `lib/repos.ts:126`) | realm `src/contract/tools.schema.json` properties (3cfd21a pass) | ✓ VERIFIED (carried) |
| Realm: "Sandbox per session" (`app/tools/[slug]/page.tsx:56`) | realm `docs/integration/runtime-decision.md:25,69` (this pass) | ✓ VERIFIED |
| Realm: public; latest release v0.3.26 (`lib/repos.ts:115`) | `gh api repos/swcstudiospace/realm` visibility `public`; `releases/latest` v0.3.26 (this pass) | ✓ VERIFIED |
| Realm: licence AGPL-3.0-only (`lib/repos.ts:120`) | realm `package.json` `"license": "AGPL-3.0-only"` (this pass) | ✓ VERIFIED |

## Digest

`gsd_run query verification.fingerprint` was run at HEAD ba45a5d over the same implementation file list as the 3cfd21a record, with the phase PLAN and SUMMARY files added automatically by the command. The output `covered_files` and `covered_digest` are copied verbatim into the frontmatter. The digest is regenerated: `v3:sha256:207988cdf961b41ebbf916712e7d823de1e53fec251f98ba6bc5e3a8f7802013`. The previous digest was `v3:sha256:dd3ed95ad69acaa4e35d7dfb2d1816fb26c68b7eecba18a8bff3b4c012095f69`, which is stale because lib/content.ts:1758 and README.md changed.

## Evidence logs (cited, not re-run)

| Log | Content | Verdict |
| --- | --- | --- |
| `/tmp/swc-orch/preflight-f53af40.log` | "gated commit f53af40"; `ok lint` with one pre-existing warning (`'Mock' is defined but never used`, line 11); `ok typecheck:convex`; Test Files 196 passed (196); Tests 4032 passed (4032); `ok test`; `ok build` | Cited for lint, convex typecheck, vitest and build at f53af40. The log's last line reads "note: tracked files are modified", so the working tree was not clean during that run; f53af40 is the gated commit. Commits after f53af40 are 696c73f (README.md, one line) and ba45a5d (GSD records). |
| `/tmp/swc-orch/tsc-f53af40.log` | `tsc_rc=0` | Cited for root `tsc` at f53af40. |
| `/tmp/swc-orch/ci-parity-7cf99ec.log` | "HEAD 7cf99ec"; install, lint, typegen, tsc, test and build all rc=0; "CI PARITY OK" | Cited for CI parity at 7cf99ec. Predates f53af40; the change since is one copy line in lib/content.ts. |
| `/tmp/swc-orch/e2e-hero-f53af40.log` | "HEAD f53af40"; `3 passed`; `playwright rc=0` (`e2e/hero-clearance.spec.ts`) | Cited for f53af40. Covers the hero-clearance specs, not the USSR product pages. |
| `/tmp/swc-orch/e2e-30-working.log` | Header "HEAD 6fa66c2 / overlaid: 17 files"; "115 passed (17.4m)"; "playwright rc=0" | Cited with caveat: run at 6fa66c2 plus overlay. Does not cover ba45a5d. Covers case-study, stage and mobile-fit specs, not the Realm or Substrate product pages. |
| `/tmp/swc-orch/vitest-after-swarm15.log` | 196 files passed; 4031 tests passed | Historical. Superseded by the 4032 count in preflight-f53af40. |

## Could not verify

- Build, lint, test and typecheck were not re-run. Results are cited from the logs above, with the labelling caveats. The root `tsc` result is from f53af40 and the CI parity result from 7cf99ec.
- The Realm e2e result is at 6fa66c2 plus overlay, not at HEAD. No product-page e2e covers Realm or Substrate at HEAD.
- The daemon-side advisory allow path (`realm src/core/policy.ts:151-161` as reached from the daemon's write dispatch) was read as code, not executed. No Realm clone was made.
- Carried from the 3cfd21a record and not re-read this pass: the Ultrathink and Omega Prime registry lines; Realm `src/contract/tools.schema.json` tool list; Realm `src/core/policy.ts:139, 164-174`; the Podman 5.7.1 live run on 2026-10-28; OpenShell 0.1.5; the `claude mcp add realm -- realm mcp` line; the Substrate FAQ collector claims for Claude Code, Hermes Agent, Grok Build and Muse Code.
- Live behaviour of any tool. Upstream repositories were read through `gh api` and raw content only; no code was run.
- Tavus knowledge base re-provision (owner act, outside this repository). OPEN.

## Gaps Summary

- **No BLOCKER.** The Swarm count is 30 on the registry, on the copy and on the live `main` branch (agents.json, 30 entries). The Swarm runtime sentence (`lib/content.ts:1758`) matches `scripts/swarm_run.py` on the live branch. The Substrate sandbox wording matches the upstream runbook, env and VM sources. The Realm advisory copy (`lib/content.ts:1896`, `:1941`) is traced to the daemon client.
- **UNCERTAIN, PRD-01 scope (owner decision, OPEN):** public case-study repository URLs and hand-written repository URLs, versions, licences and counts in `docs/ming` sit outside the five-repository registry. PRD-01's "only place" wording is broader than the registry, and PRD-05 requires the Ming docs to carry the URLs. Flagged, not changed.
- **Open, external (OPEN):** Tavus knowledge base re-provision. Owner act. Ming's knowledge base is not live until it is done (`README.md:216`).
- **Closed this pass:** the PRD-02 runtime-phrase WARNING from the 3cfd21a record. `lib/content.ts:1758` no longer says "takes claude or omp".

No code, copy, test, config or planning file was edited in this pass, apart from this record. REQUIREMENTS.md, ROADMAP.md and STATE.md are unchanged.

---

_Verified: 2026-11-01_
_Verifier: the agent (gsd-verifier)_
