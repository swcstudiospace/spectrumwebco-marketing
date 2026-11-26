---
phase: aimee-51-ussr-stack-product-pages
reviewed: 2026-11-26
head: 9214d5d
---

# Phase 51: Review Disposition

At HEAD `9214d5d`. Old-review WR-01 (private registry entry in client chunk) and WR-02 (docs page naming the private repo's path) were verified still resolved: `PrivateRepo` holds no `github`/`greptileName` and the docs page still narrows on `isPublicRepo`. Fix45 `canonicalPlanId` findings are adjacent and out of scope here; the phase-51 surface itself carries no stale `agent-swarm` / `agent-substrate` live ids (the single `formerNames: ["agent-swarm"]` record is intentional and never linked).

| Finding | Severity | Disposition | Detail |
|---|---|---|---|
| WR-01 — `softwareVersion` emitted for repos with no GitHub release (Swarm, Omega Prime) | WARNING | **Accept / fix in a follow-up** | Misleading structured data, no crash or wrong URL. Fix is the one-line `&& repo.release` gate in `lib/schema.ts:292`, or an explicit `versionIsRelease` registry field. Not a ship blocker. |
| WR-02 — `/tools/*` sitemap `lastModified` frozen at `site.updated` 2026-10-08 | WARNING | **Accept / fix in a follow-up** | Stale crawl signal only; URLs themselves are correct and complete. Fix is deriving `modified` from `repo.verifiedAt` in `app/sitemap.ts:55`. |
| WR-03 — Un-guarded `agents - 1` / `coreAgents - 1` arithmetic at module init | WARNING | **Accept (test-only fix)** | Degenerate counts would render "0 specialist agents" instead of failing loudly. Current counts (30/15) are sound. Fix is a test invariant (`agents > coreAgents > 1`) in `lib/repos.test.ts`; no production-code behaviour change needed. |
| WR-04 — `rigs` typed `Record<string, …>`, missing rig fails only at render | WARNING | **Accept / fix in a follow-up** | All five slugs currently have rigs, so nothing is broken today. Fix is re-typing the map to `Record<Tool["slug"], …>` so a future orphan is a compile error. |
| IN-01 — Hard-coded Greptile doc paths in `/docs` | INFO | **Accept** | Outside the registry's contract by design (paths are not links, per the code comment). A future `docsPaths` registry field is an enhancement, not a defect. |
| IN-02 — Realm `docsUrl` uses `github.io` instead of the tree/docs pattern | INFO | **Accept (document)** | Intentional (Pages is the published doc site). Suggested one-line comment only. |
| IN-03 — `agent-swarm` former name ships in client bundle | INFO | **Accept (recorded decision)** | Public redirect, never linked, guarded by tests. Delete if GitHub drops the redirect; no action now. |

No BLOCKER/CRITICAL findings. The phase-51 surface (registry, product pages, `/tools/realm` rig and page, structured data, sitemap) may ship as-is; WR-01 and WR-02 are the only items worth a follow-up commit.
