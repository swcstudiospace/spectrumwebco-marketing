---
phase: aimee-51-ussr-stack-product-pages
status: SECURED
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-10-26
re_audited: 2026-11-26
secure_phase_reverified: 2026-11-26
verified_head: 9214d5d12939cb8961b60836ea4b75e6f31c51ff
---

# Phase 51 Security Audit: USSR stack product pages

**Verdict:** SECURED
**ASVS level:** 1. **block_on:** high. **threats_open:** 0
**Closed:** 12/12 registered threats (3 from `aimee-51-01-PLAN.md`, 9 added from the review): 8 mitigated and closed (T-51-01, 02, 04 to 09), 4 accepted with reason (T-51-03 guarded, T-51-10 info, T-51-11 low, T-51-12 owner-side). See Accepted Risks.
**Scope:** the trust boundaries of `aimee-51-01-PLAN.md` `<threat_model>`: registry to page, schema, feeds, llms files, deck; `gh api` results to registry; private repository existence to public copy. Files: `lib/repos.ts`, `lib/content.ts`, `lib/schema.ts` (toolSchema), `app/tools/[slug]/page.tsx`, `app/tools/page.tsx`, `app/docs/page.tsx`, `lib/deck.ts`, `lib/example-build-plans.ts`, `lib/rigs/realm.ts`, `scripts/tavus-pal.mjs`, `docs/ming/*`, `content/blog/*`, `README.md`.
**Method:** retro-verified against HEAD `9214d5d12939cb8961b60836ea4b75e6f31c51ff` (2026-11-26). All mitigations re-checked in current source by read-only grep/read of the phase files; no product edits, no builds, no tests, no network or `gh api` / Tavus calls. Line references below are HEAD line numbers for the re-checked patterns (they moved since the 2026-10-26 pass as entries gained `verifiedAt` updates and `repoLicence`/`repoLicenceClause` were added). The 2026-10-26 history is kept unchanged below.

## Audit History

| Date | Pass | Result |
|------|------|--------|
| 2026-10-26 | Security review of the branch (pre-hardening tree) | Two low findings in this phase: the registry incl. the private entry in a public client chunk (T-51-04) and `swcstudiospace/substrate` printed on `/docs` (T-51-05). No github.com URL for the private repository anywhere. |
| 2026-10-26 | Re-read after hardening (H4) | SECURED, `threats_open: 0`. `RepoFact` is a discriminated union; a private entry holds no repository identifier; `/docs` renders only `Agent Substrate (private)`. Built output: `swcstudiospace/substrate` and `swcstudiospace/agent-substrate` occur 0 times in `.next/static` and `.next/server/app` (observed by the orchestrator). |
| 2026-11-26 | Secure-phase retro verification at HEAD `9214d5d12939cb8961b60836ea4b75e6f31c51ff` | SECURED, `threats_open: 0`. Every mitigate pattern still present at HEAD: `PrivateRepo` union (`lib/repos.ts:57`), `isPublicRepo` (`lib/repos.ts:171`), `repoUrl`/`repoPath` null-for-private (`lib/repos.ts:176-182`), dated/sourced entries (`lib/repos.ts:84,102,123,146,166`), throwing getters (`lib/repos.ts:203,208,228`), tool page conditional link (`app/tools/[slug]/page.tsx:105-106,225,231`), `/docs` private-name-only row (`app/docs/page.tsx:41`), `toolSchema` registry read (`lib/schema.ts:275,278,289`), deck public filter (`lib/deck.ts:11`), and Tavus prompt budget test (`lib/tavus-pal-script.test.ts:45-50`). No `swcstudiospace/substrate` in `lib/repos.ts`, `app/tools/`, `app/docs/`, `lib/content.ts`, `lib/deck.ts` or `lib/example-build-plans.ts` at HEAD grep. External owner/operator items listed under "External human items" were recorded, never pursued — no live calls. |

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-51-01 | Information disclosure | high | mitigate | CLOSED | **No link by construction:** `repoUrl` and `repoPath` return null unless public (`lib/repos.ts:176-182`); `isPublicRepo` narrows on `visibility === "public"` (`lib/repos.ts:171`). The tool page reads `url`/`path` from the registry (`app/tools/[slug]/page.tsx:105-106`), renders the repository link only when both are set (`app/tools/[slug]/page.tsx:225`) and shows `statusNote` otherwise (`app/tools/[slug]/page.tsx:125-127,231`). **Tests:** `lib/repos.test.ts:5-12` (null URL and path for every private entry), `lib/schema-tools.test.ts` (no repository link in JSON-LD for Substrate), `lib/tools.test.ts` (tool copy has no `github.com` and no `swcstudiospace/substrate` or `agent-substrate`), `lib/example-build-plans.test.ts` (no private or retired name linked). **HEAD sweep:** grep for `swcstudiospace/substrate` over `lib/repos.ts`, `app/tools/`, `app/docs/`, `lib/content.ts`, `lib/deck.ts`, `lib/example-build-plans.ts` returns no hits. Former names are printed only for public repositories. |
| T-51-02 | Spoofing | medium | mitigate | CLOSED | **Dated and sourced:** every entry carries `verifiedAt` and `sources` (`lib/repos.ts:45-46,84,102,123,146,166`); `lib/repos.test.ts` asserts each entry is dated and sourced. **Loud failure:** `repoVersion`, `repoSpdx` and `repoCount` throw when a fact is not recorded (`lib/repos.ts:203-233`), so copy cannot render `undefined` or a guessed number. **Removal over keeping:** the unverified Substrate sandbox-per-agent claims are removed (CONTEXT D-05); Swarm catalogue totals are kept in the registry but not quoted in copy (D-06). **Claim guards:** `lib/tools.test.ts` ties the "no licence file" wording to the registry and quotes version, licence and agent count from it; Realm claims Linux only (`lib/schema-tools.test.ts`). **Residual:** hand-copied values drift upstream by definition; `README.md` "Product repository facts" gives the `gh api` re-verify commands. Re-verified at HEAD: Realm `verifiedAt: "2026-11-19"` and release line moved since the first pass, which is exactly the drift the dated entries are designed to expose. |
| T-51-03 | Tampering | high | accept (guarded) | ACCEPTED | **Guard:** the phase writes no Tavus, PAL, Convex or env value and changes no repository visibility (CONTEXT scope). `scripts/tavus-pal.mjs` was edited but not run. The knowledge-base re-provision and the Substrate visibility decision stay operator and owner actions (Follow-ups in `aimee-51-01-SUMMARY.md`). See also "External human items" (Tavus re-provision). |
| T-51-04 | Information disclosure | low | mitigate | CLOSED | **Finding:** the registry reached a public, immutable client chunk through `components/SiteHeader.tsx` and `components/draft/ExampleBuildPlans.tsx`, carrying the private entry's `github.repo`, `formerNames`, `greptileName` and repository-naming `sources` (review S-1). **Fix (H4):** `PrivateRepo = RepoBase & { visibility: "private" }` has no `github` or `greptileName` (`lib/repos.ts:57-59`); the private entry carries only `"GitHub API repository visibility"` as its source (`lib/repos.ts:91-103`); `lib/repos.test.ts:14-22` asserts the absence, that the JSON never contains `GITHUB_OWNER`, and that `publicRepoById` throws. **HEAD check:** type still present at `lib/repos.ts:57`; grep for `swcstudiospace/substrate` in the phase files returns no hits. The reviewer's alternative (`import "server-only"`) was not used; the data no longer needs it. |
| T-51-05 | Information disclosure | low | mitigate | CLOSED | **Finding:** `/docs` printed `swcstudiospace/substrate` with `index.md`, `docs/audit-policy-and-records.md`, `docs/audit.md` (review S-2). **Fix (H4), re-verified at HEAD:** registry-derived rows narrow on `isPublicRepo`; a private entry yields `{ label: "<name> (private)", paths: [] }` (`app/docs/page.tsx:41`); the hard-coded substrate row is gone. Covered by the built-output grep above (page, `.rsc` and segments). The owner-curated `otherKnowledge` list at `app/docs/page.tsx:28-33` is a separate external item (see below); it does not re-introduce the substrate path. |
| T-51-06 | Tampering | low | mitigate | CLOSED | **Scheme and source:** repository and docs URLs are constants in `lib/repos.ts` (https only; `docsUrl` is `https://github.com/swcstudiospace/<repo>/tree/main/docs` or `https://swcstudiospace.github.io/realm/`) and are built from `GITHUB_OWNER` (`lib/repos.ts:10`) and the public `github.repo` (`lib/repos.ts:177,182`); no request or content input reaches them. **`rel`:** the repository `live-link` is `target="_blank" rel="noopener noreferrer"` (`app/tools/[slug]/page.tsx:225`; `app/docs/page.tsx:144,175`). |
| T-51-07 | Tampering | low | mitigate | CLOSED | **JSON-LD:** `toolSchema` reads `codeRepository`, `sameAs`, `license`, `softwareVersion` and `operatingSystem` from the registry and omits what is not recorded (`lib/schema.ts:275-289`); values are static source constants, not content-derived. `components/JsonLd.tsx` (unchanged) `JSON.stringify`s and replaces `<` with `\u003c`, so nothing can break out of the script block. |
| T-51-08 | Information disclosure | low | mitigate | CLOSED | **Feeds and llms files:** sitemap and llms.txt read `tools.items` (PLAN Task 3); `llms.txt` and `llms-full.txt` emit `Repository:` only for swarm, realm, Omega-Prime and ultrathink (reviewer, check 2); the Substrate entry has no URL to emit (T-51-01). The deck derives public tool names from `repos.filter(visibility === "public")` (`lib/deck.ts:11`). |
| T-51-09 | Tampering | low | mitigate | CLOSED | **Script diff:** adds only the registry load and `toolCode()`; no new env var, fetch or write (reviewer, check 6). `toolCode` speaks "Not public yet." when `repoUrl` is null. **Dry run:** `--dry-run` exits before the first `api()` call that sends the `x-api-key` header; the API key is never logged. **Prompt budget:** `lib/tavus-pal-script.test.ts:45-50` enforces the 5,000-token limit. Nothing was sent to Tavus by this audit. |
| T-51-10 | Information disclosure | info | accept | ACCEPTED | See Accepted Risks. |
| T-51-11 | Information disclosure | low | accept | ACCEPTED | See Accepted Risks. |
| T-51-12 | Information disclosure | medium | accept (owner) | ACCEPTED | See Accepted Risks. |

## Open (blocking: severity at or above block_on)

None.

## Open (non-blocking: severity below block_on)

None. T-51-10 to T-51-12 are accepted with reasons below and are not open threats of this phase's code.

## Unregistered Flags

`aimee-51-01-SUMMARY.md` has no `## Threat Flags` section. The reviewer's undeclared-risk sweep found, for this phase's files, only T-51-04 and T-51-05, both now registered and closed. The report's other info items belong to other phases and are recorded in their audits: markdown twin route behaviour, unsanitised markdown in feeds, private-repo file paths in case-study sources, the SEO sync script's cwd-relative deletion scope, the quadratic reading tokenizer (phases 48-50), and untracked `.claude/` and `.vitest/json/output.json` not covered by `.gitignore` (repo-wide: a blanket `git add -A` would commit them; they hold no secrets per the reviewer's scan).

## External human items (recorded, never pursued — no live calls)

The following are owner / operator / live-upstream decisions recorded in `aimee-51-VERIFICATION.md` and `aimee-51-CONTEXT.md`. They are **not** registered phase threats, carry no `threats_open` weight, and were not investigated here: this audit made no `gh api`, Tavus, Palm or browser calls, executed no install, and re-provisioned nothing.

1. **PRD-01 registry scope (owner).** Whether repository facts outside `lib/repos.ts` (case-study repositories in `lib/case-study-repos.ts`, hand-written case-study URLs, rig geometry literals) count as in-scope for "the registry is the only place a URL/visibility/licence/version/count is written". VERIFICATION carries this as an owner item from the `a147187` pass. A token resolver (`lib/repo-tokens.ts`) now reads tool + case-study facts, but the scope decision itself is the owner's and was not re-litigated here.
2. **/docs private names (owner).** `app/docs/page.tsx:28-33` `otherKnowledge` is an owner-curated knowledge-base list (`aimeecodes`, `clippyos`, `grokrouter`, `programming-desk`, `rust-ai`). An earlier VERIFICATION pass recorded live `gh api` results showing the then-listed `agent-skills`, `grok-cloud-sessions`, `ship-desk`, `spectrumwebco-marketing` and `ultrathink-ship-smoke` as private; the list has since changed, and current visibility was not re-checked live here (no `gh api` call made). The registry-derived Substrate row itself is safe (T-51-05, `app/docs/page.tsx:41`).
3. **recruitment-swarm 404 (owner confirm).** VERIFICATION records `gh api repos/swcstudiospace/recruitment-swarm` returning 404 while `content/case-studies/recruitment-desk.md` cited it as its source repository. At HEAD, grep finds no `recruitment-swarm` in `content/`, `lib/` or `app/` (only in `docs/case-studies/evidence/` internal records), consistent with VERIFICATION's "no longer cites" note; existence/visibility of the upstream repository and any restoration remain owner/live items, not re-checked here.
4. **Claude Code install-route conflict (owner or upstream decision).** VERIFICATION item 4: site copy (`lib/content.ts`) follows upstream `README.md` clone-once, while upstream `docs/getting-started.md` / `docs/install.md` still document a GitHub-direct marketplace install for Claude Code. The two upstream sources disagree; which route is confirmed is an owner/upstream decision. No install was executed here.
5. **Operator Tavus re-provision (operator).** CONTEXT deferred item 1 and T-51-03: the Ming knowledge base held the old `docs/ming` text until an operator re-provisions it with `scripts/tavus-pal.mjs` under fresh authorisation. VERIFICATION's PRD-05 closure cites the orchestrator's 2026-11-19 live republish evidence (`--check` exit 0); this audit neither confirms nor re-runs any live Tavus state and makes no Tavus call.

## Accepted Risks

| ID | Risk | Severity | Rationale | Evidence |
|----|------|----------|-----------|----------|
| T-51-03 | An unauthorised change to Tavus or a repository by this phase. | high | **Not performed:** no Tavus, PAL, Convex or env write and no visibility change were made; the re-provision and the Substrate visibility decision need fresh authorisation or an owner decision. The residual is process, not code. | CONTEXT scope; `aimee-51-01-SUMMARY.md` Follow-ups. |
| T-51-10 | The registry module still reaches client bundles through `lib/content.ts`, so public entries' `sources`, `verifiedAt`, `statusNote`, `docsUrl`, counts and `formerNames` are downloadable from a cached chunk. | info | **Public by nature:** public repositories' URLs, licences, versions and the former names are visible on GitHub and on the site; `sources` lists file names in public repositories. The private entry carries no identifier (T-51-04). | `lib/repos.ts:56-151`; `lib/repos.test.ts:14-22`. |
| T-51-11 | Hand-written prose in `docs/ming/*`, `content/blog/*` and `README.md` has no automated guard against naming a private repository path (only tool copy and build plans are tested). | low | **Checked by reading:** a grep over `app`, `lib`, `components`, `content`, `docs`, `scripts` and `README.md` (test files excluded) for `swcstudiospace/substrate`, `swcstudiospace/agent-substrate` and a github.com URL ending in `substrate` finds nothing at the time of writing. The Ming documents name Agent Substrate as "private, in build, early access by request, no public repository", which the public tool page also states. Existence of the product is public; a path is not given. | `docs/ming/01-what-we-build.md:44`; `README.md` "Product repository facts". |
| T-51-12 | The GitHub organisation default repository permission is "read" and members can create repositories, so an invited member can read every private repository, including substrate. | medium | **Out of scope, owner action:** an organisation setting, not site code, and not changed by this phase. It is recorded as an owner flag; the repo-access flow copy does not warn about it yet. | CONTEXT deferred item 3. |

**threats_open:** 0

## SECURED

**Phase:** aimee-51 — USSR Stack Product Pages
**Threats Closed:** 12/12
**ASVS Level:** 1

### Threat Verification
| Threat ID | Category | Severity | Disposition | Evidence |
|-----------|----------|----------|-------------|----------|
| T-51-01 | Information disclosure | high | mitigate | `lib/repos.ts:176-182`; `app/tools/[slug]/page.tsx:105-106,225`; no `swcstudiospace/substrate` at HEAD |
| T-51-02 | Spoofing | medium | mitigate | `lib/repos.ts:84,102,123,146,166,203-233` |
| T-51-03 | Tampering | high | accept | guarded (no Tavus/env/visibility write); CONTEXT scope |
| T-51-04 | Information disclosure | low | mitigate | `lib/repos.ts:57-59,91-103`; `lib/repos.test.ts:14-22` |
| T-51-05 | Information disclosure | low | mitigate | `app/docs/page.tsx:41` |
| T-51-06 | Tampering | low | mitigate | `lib/repos.ts:10,177,182`; `app/tools/[slug]/page.tsx:225` |
| T-51-07 | Tampering | low | mitigate | `lib/schema.ts:275-289` |
| T-51-08 | Information disclosure | low | mitigate | `lib/deck.ts:11`; sitemap/llms via `tools.items` |
| T-51-09 | Tampering | low | mitigate | `scripts/tavus-pal.mjs` (no new write); `lib/tavus-pal-script.test.ts:45-50` |
| T-51-10 | Information disclosure | info | accept | Accepted Risks |
| T-51-11 | Information disclosure | low | accept | Accepted Risks |
| T-51-12 | Information disclosure | medium | accept | Accepted Risks (owner) |

### Unregistered Flags
None. External owner/operator items (PRD-01 registry scope, /docs private names, recruitment-swarm 404, install-route conflict, operator Tavus re-provision) are recorded above — recorded, never pursued, no live calls.

**threats_open:** 0
