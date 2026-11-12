---
phase: aimee-51-ussr-stack-product-pages
status: SECURED
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-10-26
---

# Phase 51 Security Audit: USSR stack product pages

**Verdict:** SECURED
**ASVS level:** 1. **block_on:** high. **threats_open:** 0
**Closed:** 12/12 registered threats (3 from `aimee-51-01-PLAN.md`, 9 added from the review): 8 mitigated and closed (T-51-01, 02, 04 to 09), 4 accepted with reason (T-51-03 guarded, T-51-10 info, T-51-11 low, T-51-12 owner-side). See Accepted Risks.
**Scope:** the trust boundaries of `aimee-51-01-PLAN.md` `<threat_model>`: registry to page, schema, feeds, llms files, deck; `gh api` results to registry; private repository existence to public copy. Files: `lib/repos.ts`, `lib/content.ts`, `lib/schema.ts` (toolSchema), `app/tools/[slug]/page.tsx`, `app/tools/page.tsx`, `app/docs/page.tsx`, `lib/deck.ts`, `lib/example-build-plans.ts`, `lib/rigs/realm.ts`, `scripts/tavus-pal.mjs`, `docs/ming/*`, `content/blog/*`, `README.md`.
**Method:** compiled from the read-only security review of the whole branch (`review-security.md`: 0 critical/high/medium, 3 low, 6 info; curl, source and built-output evidence against the HEAD `1338ff1` working tree) and a re-read of the current files after the hardening wave (H4). This pass made no product edits and ran no builds, tests, e2e or network calls. The orchestrator observed the built-output grep and the gate runs cited below.

## Audit History

| Date | Pass | Result |
|------|------|--------|
| 2026-10-26 | Security review of the branch (pre-hardening tree) | Two low findings in this phase: the registry incl. the private entry in a public client chunk (T-51-04) and `swcstudiospace/substrate` printed on `/docs` (T-51-05). No github.com URL for the private repository anywhere. |
| 2026-10-26 | Re-read after hardening (H4) | SECURED, `threats_open: 0`. `RepoFact` is a discriminated union; a private entry holds no repository identifier; `/docs` renders only `Agent Substrate (private)`. Built output: `swcstudiospace/substrate` and `swcstudiospace/agent-substrate` occur 0 times in `.next/static` and `.next/server/app` (observed by the orchestrator). |

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-51-01 | Information disclosure | high | mitigate | CLOSED | **No link by construction:** `repoUrl` and `repoPath` return null unless `isPublicRepo` (`lib/repos.ts:153-165`); the tool page renders the repository link only when both are set (`app/tools/[slug]/page.tsx:104-105`, `136`, `223`) and shows `statusNote` otherwise. **Tests:** `lib/repos.test.ts:5-12` (null URL and path for every private entry), `lib/schema-tools.test.ts:25` (no repository link in JSON-LD for Substrate), `lib/tools.test.ts:53-62` (tool copy has no `github.com` and no `swcstudiospace/substrate` or `agent-substrate`), `lib/example-build-plans.test.ts:6`, `86-87` (no private or retired name linked). **Reviewer sweep:** grep of the non-ignored repo and of `.next/server/app` and `.next/static` found no github.com, `.git` or raw URL for substrate; `curl` of `/tools/agent-substrate`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/products/kanbanos`, `/tools`, `/deck` and all feeds returned 0 hits. Former names are printed only for public repositories. |
| T-51-02 | Spoofing | medium | mitigate | CLOSED | **Dated and sourced:** every entry carries `verifiedAt: "2026-10-26"` and `sources` (`lib/repos.ts:73-74`, `90-91`, `110-111`, `129-130`, `148-149`); `lib/repos.test.ts` asserts each entry is dated and sourced. **Loud failure:** `repoVersion`, `repoSpdx` and `repoCount` throw when a fact is not recorded (`lib/repos.ts:184-199`), so copy cannot render `undefined` or a guessed number. **Removal over keeping:** the unverified Substrate sandbox-per-agent claims are removed (CONTEXT D-05); Swarm catalogue totals are kept in the registry but not quoted in copy (D-06). **Claim guards:** `lib/tools.test.ts:64-76` ties the "no licence file" wording to the registry and quotes version, licence and agent count from it; Realm claims Linux only (`lib/schema-tools.test.ts:58-60`). **Residual:** hand-copied values drift upstream by definition; `README.md` "Product repository facts" gives the `gh api` re-verify commands. |
| T-51-03 | Tampering | high | accept (guarded) | ACCEPTED | **Guard:** the phase writes no Tavus, PAL, Convex or env value and changes no repository visibility (CONTEXT scope). `scripts/tavus-pal.mjs` was edited but not run. The knowledge-base re-provision and the Substrate visibility decision stay operator and owner actions (Follow-ups in `aimee-51-01-SUMMARY.md`). |
| T-51-04 | Information disclosure | low | mitigate | CLOSED | **Finding:** the registry reached a public, immutable client chunk through `components/SiteHeader.tsx` and `components/draft/ExampleBuildPlans.tsx`, carrying the private entry's `github.repo`, `formerNames`, `greptileName` and repository-naming `sources` (review S-1). **Fix (H4):** `PrivateRepo = RepoBase & { visibility: "private" }` has no `github` or `greptileName` and its only source is `"GitHub API repository visibility"` (`lib/repos.ts:42-52`, `76-92`); `lib/repos.test.ts:14-22` asserts the absence, that the JSON never contains `GITHUB_OWNER`, and that `publicRepoById` throws. **Built output:** 0 occurrences of either private repository path in `.next/static` and `.next/server/app` (orchestrator). The reviewer's alternative (`import "server-only"`) was not used; the data no longer needs it. |
| T-51-05 | Information disclosure | low | mitigate | CLOSED | **Finding:** `/docs` printed `swcstudiospace/substrate` with `index.md`, `docs/audit-policy-and-records.md`, `docs/audit.md` (review S-2). **Fix (H4):** registry-derived rows narrow on `isPublicRepo`; a private entry yields `{ label: "<name> (private)", paths: [] }` (`app/docs/page.tsx:43-50`); the hard-coded substrate row is gone. Covered by the built-output grep above (page, `.rsc` and segments). |
| T-51-06 | Tampering | low | mitigate | CLOSED | **Scheme and source:** repository and docs URLs are constants in `lib/repos.ts` (https only; `docsUrl` is `https://github.com/swcstudiospace/<repo>/tree/main/docs` or `https://swcstudiospace.github.io/realm/`) and are built from `GITHUB_OWNER` and the public `github.repo`; no request or content input reaches them. **`rel`:** the repository `live-link` is `target="_blank" rel="noopener noreferrer"` (`app/tools/[slug]/page.tsx:224`), the `ButtonLink external` links carry the same (reviewer: all `target="_blank"` links), and the docs page repository and item links do too (`app/docs/page.tsx:146`, `175`). |
| T-51-07 | Tampering | low | mitigate | CLOSED | **JSON-LD:** `toolSchema` reads `codeRepository`, `sameAs`, `license`, `softwareVersion` and `operatingSystem` from the registry and omits what is not recorded (`lib/schema-tools.test.ts:45-57`); values are static source constants, not content-derived. `components/JsonLd.tsx` (unchanged) `JSON.stringify`s and replaces `<` with `\u003c`, so nothing can close the script (reviewer, check 3). New markup and sinks: none; no `dangerouslySetInnerHTML` was added in this phase's files. |
| T-51-08 | Information disclosure | low | mitigate | CLOSED | **Feeds and llms files:** sitemap and llms.txt read `tools.items` (PLAN Task 3); `llms.txt` and `llms-full.txt` emit `Repository:` only for swarm, realm, Omega-Prime and ultrathink (reviewer, check 2); the Substrate entry has no URL to emit (T-51-01). The deck derives public tool names from `repos.filter(visibility === "public")` (`lib/deck.ts:10`, `28`). |
| T-51-09 | Tampering | low | mitigate | CLOSED | **Script diff:** adds only `load("../lib/repos.ts")` and `toolCode()` (`scripts/tavus-pal.mjs:5`, `124-128`); no new env var, fetch or write (reviewer, check 6). `toolCode` speaks "Not public yet." when `repoUrl` is null. **Dry run:** `--dry-run` exits (`process.exit(0)`, line 933) before the first `api()` call that sends the `x-api-key` header (line 941-944); its only network read is a GET of the public knowledge manifest, skipped by `--skip-documents`. The API key is never logged. **Prompt budget:** `lib/tavus-pal-script.test.ts` enforces the 5,000-token limit (4,968 and 4,960 after the change per CONTEXT D-09). Nothing was sent to Tavus. |
| T-51-10 | Information disclosure | info | accept | ACCEPTED | See Accepted Risks. |
| T-51-11 | Information disclosure | low | accept | ACCEPTED | See Accepted Risks. |
| T-51-12 | Information disclosure | medium | accept (owner) | ACCEPTED | See Accepted Risks. |

## Open (blocking: severity at or above block_on)

None.

## Open (non-blocking: severity below block_on)

None. T-51-10 to T-51-12 are accepted with reasons below and are not open threats of this phase's code.

## Unregistered Flags

`aimee-51-01-SUMMARY.md` has no `## Threat Flags` section. The reviewer's undeclared-risk sweep found, for this phase's files, only T-51-04 and T-51-05, both now registered and closed. The report's other info items belong to other phases and are recorded in their audits: markdown twin route behaviour, unsanitised markdown in feeds, private-repo file paths in case-study sources, the SEO sync script's cwd-relative deletion scope, the quadratic reading tokenizer (phases 48-50), and untracked `.claude/` and `.vitest/json/output.json` not covered by `.gitignore` (repo-wide: a blanket `git add -A` would commit them; they hold no secrets per the reviewer's scan).

## Accepted Risks

| ID | Risk | Severity | Rationale | Evidence |
|----|------|----------|-----------|----------|
| T-51-03 | An unauthorised change to Tavus or a repository by this phase. | high | **Not performed:** no Tavus, PAL, Convex or env write and no visibility change were made; the re-provision and the Substrate visibility decision need fresh authorisation or an owner decision. The residual is process, not code. | CONTEXT scope; `aimee-51-01-SUMMARY.md` Follow-ups. |
| T-51-10 | The registry module still reaches client bundles through `lib/content.ts`, so public entries' `sources`, `verifiedAt`, `statusNote`, `docsUrl`, counts and `formerNames` are downloadable from a cached chunk. | info | **Public by nature:** public repositories' URLs, licences, versions and the former names are visible on GitHub and on the site; `sources` lists file names in public repositories. The private entry carries no identifier (T-51-04). | `lib/repos.ts:56-151`; `lib/repos.test.ts:14-22`. |
| T-51-11 | Hand-written prose in `docs/ming/*`, `content/blog/*` and `README.md` has no automated guard against naming a private repository path (only tool copy and build plans are tested). | low | **Checked by reading:** a grep over `app`, `lib`, `components`, `content`, `docs`, `scripts` and `README.md` (test files excluded) for `swcstudiospace/substrate`, `swcstudiospace/agent-substrate` and a github.com URL ending in `substrate` finds nothing at the time of writing. The Ming documents name Agent Substrate as "private, in build, early access by request, no public repository", which the public tool page also states. Existence of the product is public; a path is not given. | `docs/ming/01-what-we-build.md:44`; `README.md` "Product repository facts". |
| T-51-12 | The GitHub organisation default repository permission is "read" and members can create repositories, so an invited member can read every private repository, including substrate. | medium | **Out of scope, owner action:** an organisation setting, not site code, and not changed by this phase. It is recorded as an owner flag; the repo-access flow copy does not warn about it yet. | CONTEXT deferred item 3. |

**threats_open:** 0
