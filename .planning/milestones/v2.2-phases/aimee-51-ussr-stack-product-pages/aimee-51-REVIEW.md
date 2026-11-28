---
phase: aimee-51-ussr-stack-product-pages
reviewed: 2026-11-26T00:00:00Z
depth: standard
files_reviewed: 14
files_reviewed_list:
  - lib/repos.ts
  - lib/content.ts
  - app/tools/[slug]/page.tsx
  - app/tools/page.tsx
  - app/docs/page.tsx
  - lib/rigs/realm.ts
  - lib/rigs/states/realm.ts
  - lib/rigs/tools.ts
  - lib/schema.ts
  - app/sitemap.ts
  - lib/llms.ts
  - lib/deck.ts
  - lib/example-build-plans.ts
  - scripts/tavus-pal.mjs
findings:
  critical: 0
  warning: 4
  info: 3
  total: 7
status: issues_found
---

# Phase 51: Code Review Report

**Reviewed:** 2026-11-26
**Depth:** standard
**Files Reviewed:** 14
**Status:** issues_found
**HEAD:** `9214d5d`

## Summary

Refresh of the stale 2026-10-26 review at HEAD `9214d5d` (code moved since `1338ff1`). Scope is phase 51's own surface: the repository registry (`lib/repos.ts`), the product pages (`app/tools/[slug]/page.tsx`, `app/tools/page.tsx`), the Realm rig (`lib/rigs/realm.ts`, `lib/rigs/states/realm.ts`, Toolbench station in `lib/rigs/tools.ts`), structured data and feeds (`lib/schema.ts`, `app/sitemap.ts`, `lib/llms.ts`), plus the downstream copy consumers (`lib/deck.ts`, `lib/example-build-plans.ts`, `scripts/tavus-pal.mjs`) that the phase SUMMARY lists as changed. Fix45's `canonicalPlanId` work (`lib/ming-plans.ts`, build-plan routes) is **not** re-litigated here; it is noted only where phase-51 files intersect it.

What holds at HEAD: the private-repository guard from the old review is still sound. `PrivateRepo` carries no `github` / `greptileName` (`lib/repos.ts:57`), `repoUrl`/`repoPath` return `null` for private entries (`lib/repos.ts:176-183`), and the docs page still narrows on `isPublicRepo` so a private repo is named without a path or documents (`app/docs/page.tsx:41`). Copy still derives every count, licence and version from the registry (`lib/content.ts:1714-1721`), and no `github.com` literal survives in tool copy (pinned by `lib/tools.test.ts`).

### Rename-era assessment (agent-swarm/agent-substrate → swarm/substrate)

The registry and every phase-51 page now use the new ids: `RepoId` is `"swarm" | "substrate"` (`lib/repos.ts:12`), tools carry `repoId: "swarm" | "substrate"` (`lib/content.ts:1752,1824`), and `repoById("swarm")` is the only Swarm lookup (`app/tools/[slug]/page.tsx:33`). A grep for `agent-swarm` / `agent-substrate` over `lib/repos.ts`, `lib/content.ts`, `app/tools/**`, `lib/schema.ts`, `lib/llms.ts`, `app/sitemap.ts`, `lib/deck.ts`, `lib/example-build-plans.ts`, `lib/rigs/realm.ts`, `lib/rigs/tools.ts` and `scripts/tavus-pal.mjs` returns exactly one hit: `formerNames: ["agent-swarm"]` (`lib/repos.ts:109`), which is the intentional GitHub-redirect record, never linked (the `repo-tokens.test.ts` / `example-build-plans.test.ts` guards assert former names are excluded from links). No phase-51 file still references `agent-swarm` / `agent-substrate` as a live id, slug, or URL. The only other old-id occurrences in the tree are Fix45's canonicalisation shim and its test (`lib/ming-build-plan-scene.test.ts:46-58`, `app/meeting/[token]/plan.pdf/route.test.ts:67` mock) — adjacent scope, correctly excluded from this review.

Four warnings and three info items below; none is a crash, a secret leak, or a wrong public URL.

## Warnings

### WR-01: Structured data advertises a `softwareVersion` for repositories that have published no GitHub release

**File:** `lib/schema.ts:290-292`
**Issue:** `toolSchema` emits `softwareVersion: repo.version.value` whenever `repo.version && !repo.releaseLine`. Swarm (`lib/repos.ts:112`, `version: 1.0.0`, `release: null`) and Omega Prime (`lib/repos.ts:157`, `version: 0.1.0`, `release: null`) therefore advertise `softwareVersion`, while the copy for both says "it has no GitHub release" (`lib/content.ts:1777`). `softwareVersion` in `SoftwareSourceCode` / `SoftwareApplication` strongly implies a released version a consumer can fetch; asserting one for an unreleased repo is misleading structured data, and the existing release-line guard (which correctly suppresses Realm) does not catch the no-release case.
**Fix:**
```ts
// lib/schema.ts, toolSchema
...(repo.version && !repo.releaseLine && repo.release ? { softwareVersion: repo.version.value } : {}),
```
Or, if the manifest version is intentionally published, add an explicit `versionIsRelease: boolean` to the registry so the rule is data, not inference.

### WR-02: Sitemap `lastModified` for every `/tools/*` page is frozen at `site.updated` (2026-10-08), older than the facts it describes

**File:** `app/sitemap.ts:55` (fed by `lib/content.ts:24`)
**Issue:** All tool pages get `{ path: \`/tools/${t.slug}\`, modified: site.updated }`, and `site.updated` is `"2026-10-08"`. The registry facts those pages render were verified later — Swarm on 2026-10-31 (`lib/repos.ts:123`, including volatile counts) and Realm on 2026-11-19 (`lib/repos.ts:146`). Crawlers see a `lastmod` that predates the current content, which weakens recrawl priority for the pages phase 51 exists to publish, and contradicts the per-repo `verifiedAt` the registry itself records.
**Fix:**
```ts
// app/sitemap.ts
...tools.items.map((t): Entry => ({ path: `/tools/${t.slug}`, modified: repoById(t.repoId).verifiedAt })),
```

### WR-03: Module-init agent-count arithmetic (`agents - 1`, `coreAgents - 1`) has no guard against degenerate registry counts

**File:** `app/tools/[slug]/page.tsx:33`, `lib/content.ts:1753,1761`
**Issue:** The Swarm rig label computes `${repoCount(repoById("swarm"), "agents") - 1} specialist agents` at module scope, and `lib/content.ts` derives `${swarmCoreCount - 1}` core specialists and `${swarmAgentCount - swarmCoreCount}` extension specialists. The only invariant pinned is `agents > coreAgents` (`lib/repos.test.ts:76-79`). If a future registry edit set `agents: 1` or `coreAgents: 1`, the page would render "0 specialist agents" / "0 of them are core" — nonsense, not a build failure. Because the computation runs at import time, the degenerate case throws nothing; it silently publishes.
**Fix:** promote the existing test to also assert `agents > 1` and `coreAgents > 1` (or assert in `lib/repos.ts` that the Swarm entry satisfies `agents > coreAgents > 1` on construction), so a regressed count fails the build instead of rendering.

### WR-04: The tool-rig map is typed `Record<string, …>`, so a missing rig entry only fails at render time

**File:** `app/tools/[slug]/page.tsx:28,109`
**Issue:** `rigs` is `Record<string, { rig; mode; labels }>` and is dereferenced via `must(rigs[tool.slug], "tool rig")`. `Tool["slug"]` is an open `string`, so adding a tool without adding its rig entry compiles cleanly and throws only when that slug is first rendered (the same class of failure the `must` helper was meant to make loud at build time). The exhaustive check — every `tools.items` slug has a rig and every rig key is a live slug — is currently only exercised by render, not by the type system.
**Fix:**
```ts
const rigs: Record<Tool["slug"], { rig: RigName; mode: string; labels: StageLabel[] }> = { ... };
```
(or `Record<RepoId, …>` keyed by `repoId` if slugs and ids are kept distinct), so an orphaned tool is a compile error.

## Info

### IN-01: Greptile doc paths in the docs page are hard-coded strings outside the registry

**File:** `app/docs/page.tsx:24-30`
**Issue:** `toolKnowledge` maps `RepoId → readonly string[]` (e.g. `realm: ["index.md", "docs/acp-agent-stdio.md", "docs/agent-protocol-surfaces.md"]`) with no expiry or verification hook beyond the 2026-10-26 comment. If Realm renames a doc, `/docs` silently lists a dead path; nothing in the registry — the single source phase 51 established — would even notice.
**Fix:** add a `docsPaths` field to the public registry entries (or a `verifiedAt` beside the map, checked by a test that fails when the entry is older than the repo's `verifiedAt`).

### IN-02: Realm's `docsUrl` uses a different host pattern than every other tool

**File:** `lib/repos.ts:135`
**Issue:** Realm points at `https://swcstudiospace.github.io/realm/` while Ultrathink, Swarm and Omega Prime point at `https://github.com/${GITHUB_OWNER}/<repo>/tree/main/docs`. Not wrong (the Pages site is the published docs), but the single exception is invisible, and the "Read the docs" button (`app/tools/[slug]/page.tsx:234`) silently serves two different kinds of URL.
**Fix:** no code change required; add a one-line comment on the entry stating the Pages site is intentional, so a future registry pass does not "fix" it into a 404.

### IN-03: The former repo name `agent-swarm` ships in the client bundle

**File:** `lib/repos.ts:109`
**Issue:** `formerNames: ["agent-swarm"]` on the public Swarm entry is embedded in every client chunk that reaches the registry through `lib/content.ts` (the same route documented in the old WR-01). The name is public (GitHub redirects it), and the link guards correctly exclude it, so this is not a privacy leak — but it is the one deliberate exception to "old ids are gone", and it ships permanently (`cache-control: immutable`).
**Fix:** accept as-is; this note exists so the exception is a recorded decision. If the redirect is ever dropped upstream, delete the entry rather than leaving the stale name.

---

_Reviewed: 2026-11-26_
_Reviewer: gsd-code-reviewer (Review51)_
_Depth: standard_
