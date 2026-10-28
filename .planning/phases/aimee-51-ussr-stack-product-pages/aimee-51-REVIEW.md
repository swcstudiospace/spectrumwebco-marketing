---
phase: aimee-51-ussr-stack-product-pages
reviewed: 2026-10-26T00:00:00Z
depth: deep
files_reviewed: 12
files_reviewed_list:
  - lib/repos.ts
  - lib/content.ts
  - app/tools/[slug]/page.tsx
  - app/tools/page.tsx
  - app/docs/page.tsx
  - lib/deck.ts
  - lib/example-build-plans.ts
  - lib/rigs/realm.ts
  - lib/rigs/tools.ts
  - lib/rigs/kit.ts
  - scripts/tavus-pal.mjs
  - README.md
findings:
  critical: 0
  warning: 2
  info: 1
  total: 3
status: resolved
---

# Phase 51: Code Review Report

**Reviewed:** 2026-10-26
**Depth:** deep
**Files Reviewed:** 12
**Status:** issues_found

## Summary

Two read-only reviewers covered the whole branch against HEAD `1338ff1`: a correctness and maintainability review (7 findings, proven by `tsx` probes) and a security review (0 critical/high/medium, 3 low, 6 info). Findings are mapped to this phase by file path. Two security findings (both low) touch the registry and the docs page; one correctness finding (the idle-loop and instance-buffer leak) applies to the rig kit that the Realm rig mounts on. The reviewers' severity "low" is reported here as a warning. Neither report found a github.com URL for the private repository. No finding changed the user-visible copy.

## Warnings

### WR-01: The repository registry, including the private `substrate` entry, shipped in a public client chunk

**File:** `lib/repos.ts:67-84` (the substrate entry at review time), reached from `lib/content.ts:2` and `lib/example-build-plans.ts:7`
**Source:** security review, finding 1 (low)
**Issue:** `components/SiteHeader.tsx` is a client component that imports `@/lib/content`, which imports `./repos` and calls `repoById("swarm")`. `components/draft/ExampleBuildPlans.tsx` reaches the registry through `lib/example-build-plans.ts`. The reviewer fetched `/_next/static/chunks/2p0vp0b-8i3bq.js` (HTTP 200, `cache-control: public, max-age=31536000, immutable`, referenced by every page) and found `{id:"substrate", ... github:{repo:"substrate", formerNames:["agent-substrate"]}, visibility:"private", ... greptileName:"substrate", ... sources:["GitHub API repos/swcstudiospace/substrate (visibility)", ...]}`. No github.com URL was produced, but the private repository's canonical name, former name and provenance notes were downloadable and permanently cached. The guard tests inspected only rendered HTML, feeds and JSON-LD, not client bundles.
**Resolution:** Fixed in the hardening wave (H4), by a different route than the reviewer's minimal fix (no `server-only` import):
- `RepoFact` is now `PublicRepo | PrivateRepo` (`lib/repos.ts:42-52`). `PrivateRepo` is `RepoBase & { visibility: "private" }`, so `github`, `greptileName` and any repository-naming source cannot be written on it; reading them only compiles after narrowing with `isPublicRepo`.
- The substrate entry (`lib/repos.ts:76-92`) carries `visibility`, `status`, `statusNote` and `sources: ["GitHub API repository visibility"]` only.
- `lib/repos.test.ts:14-22` asserts that no private entry has a `github` or `greptileName` property, that its JSON never contains `GITHUB_OWNER`, and that `publicRepoById` throws for it.
- Consumers were migrated: `lib/content.ts` reads Ultrathink through `publicRepoById("ultrathink")` (`lib/content.ts:1549`, which throws for a private entry); `scripts/tavus-pal.mjs` and the tool pages go through `repoUrl`/`repoPath`.
- Observed by the orchestrator on the built output: `swcstudiospace/substrate` and `swcstudiospace/agent-substrate` occur 0 times in `.next/static` and `.next/server/app`.
- Not done: the registry module still reaches client bundles. The public entries' `sources`, `verifiedAt`, `statusNote` and `docsUrl` ship in the chunk; all of it is public information already on the site or on GitHub (accepted, see `aimee-51-SECURITY.md` T-51-10).

### WR-02: `/docs` printed the private repository as `swcstudiospace/substrate` with its document paths

**File:** `app/docs/page.tsx:29` (at review time)
**Source:** security review, finding 2 (low)
**Issue:** The `otherKnowledge` row was built as `` `${GITHUB_OWNER}/${repoById("substrate").greptileName}` `` with paths `index.md`, `docs/audit-policy-and-records.md`, `docs/audit.md`. `curl /docs` showed `<li>swcstudiospace/substrate<ul><li>index.md</li>...`. It is not a link, but it is an owner/repo path plus the file layout of the private repository, and the only place in the built site where that string appeared as page content. `main` printed the former name `swcstudiospace/agent-substrate`; the diff had replaced it with the current canonical name.
**Resolution:** Fixed in H4. `app/docs/page.tsx:41-50` builds the registry-derived rows from `repos`: a non-public entry returns `[{ label: `${repo.name} (private)`, paths: [] }]` (rendered as `Agent Substrate (private)`), a public entry returns `${GITHUB_OWNER}/${repo.greptileName}` with `toolKnowledge[repo.id]` paths. The hard-coded substrate row is gone. The built-output grep above (0 occurrences in `.next/server/app`) covers the page, its `.rsc` and its segments.

## Info

### IN-01: Idle loop handles and instance buffers on the rigs this phase touched

**File:** `lib/rigs/realm.ts:332-337`, `lib/rigs/tools.ts:217-224`, `lib/rigs/kit.ts:270-285`
**Source:** correctness review, findings 3 and 4 (reported against `lib/rigs/casestudy.ts` and `lib/rigs/kit.ts`); mapping to these two rigs is this scribe's reading of the same pattern, not a reported finding.
**Issue:** `animate(..., { loop: true })` keeps ticking on the global engine after unmount unless its handle is cancelled, and `kit.dispose()` did not call `swarm.dispose()` on the `InstancedMesh`. The new Realm rig and the edited Toolbench rig both build on the kit.
**Resolution:**
- Fixed for the kit and the Realm rig (H2): `kit.loop(animation)` records the handle and `dispose()` cancels recorded loops first, then calls `swarm?.dispose()` (`lib/rigs/kit.ts:241-245`, `270-274`). Every idle starter in `lib/rigs/realm.ts:332-337` wraps its animation in `k.loop`, and the two `k.ripple` rings go through it inside the kit (`lib/rigs/kit.ts:234-235`). `lib/rigs/kit-dispose.test.ts` is the phase 48 proof.
- Accepted for `lib/rigs/tools.ts`: its idle starters still return bare `animate(...)` handles, as the other older rigs do. The change is additive and those rigs can adopt `k.loop` later; recorded as a follow-up in `aimee-51-01-SUMMARY.md`. The Toolbench ripple (`lib/rigs/tools.ts:32`) is covered because it goes through the kit.

## Verified clean (no finding)

- **Private repository, rendered output:** the security reviewer grepped the non-ignored repo and `.next/server/app` plus `.next/static` for a github.com, `.git` or raw URL for substrate and found none. `curl` of `/tools/agent-substrate`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/products/kanbanos`, `/tools`, `/deck` and all feeds returned 0 hits. Former names are printed only for public repositories. The only hits were WR-01 and WR-02, now closed.
- **`scripts/tavus-pal.mjs`:** the diff adds only `load("../lib/repos.ts")` and `toolCode()` (`scripts/tavus-pal.mjs:5`, `124-128`); no new env var, fetch or write; the `--dry-run` path is unchanged; the API key goes only into the `x-api-key` header and is not logged. `toolCode` returns "Not public yet." when `repoUrl` is null.
- **Link attributes:** every `target="_blank"` on the tool and docs pages carries `rel="noopener noreferrer"` (`app/tools/[slug]/page.tsx:224`, `ButtonLink external`; `app/docs/page.tsx:146`, `175`).
- **Throwing getters:** `repoVersion`, `repoSpdx` and `repoCount` name the repository and the fact in their message (`Agent Swarm records no "x" count`); every call site in `lib/content.ts` passes a fact that is recorded, so the failure is fail-fast and not confusing (correctness review, "What was checked and found sound").
- **No new env, secret or third-party call** in the new files; secret-pattern scan over the changed trees found no match.
- **Registry as single source:** `lib/tools.test.ts` fails if tool copy contains `github.com` or `swcstudiospace/substrate|agent-substrate`; `lib/example-build-plans.test.ts` fails if a private or retired name is linked.

## Resolution

Resolved 2026-10-26. Counts above are unchanged.

- **WR-01:** fixed (H4). The private registry entry holds no repository identifier; guarded by `lib/repos.test.ts` and verified on built output (0 occurrences).
- **WR-02:** fixed (H4). `/docs` renders `Agent Substrate (private)` with no path or documents; the registry-derived rows narrow on `isPublicRepo`.
- **IN-01:** kit and Realm rig fixed (H2); the Toolbench and other older rigs accepted, additive follow-up.

Not a code finding, still open for the owner: the hard-coded `otherKnowledge` list in `app/docs/page.tsx:28-39` still names other private repositories as plain text (agent-skills, grok-cloud-sessions, ship-desk, spectrumwebco-marketing, ultrathink-ship-smoke). It is outside the reviewed finding and listed under Follow-ups in `aimee-51-01-SUMMARY.md`.

---

_Reviewed: 2026-10-26_
_Reviewer: read-only branch reviewers (correctness, security); findings mapped by the phase scribe_
_Depth: deep_
