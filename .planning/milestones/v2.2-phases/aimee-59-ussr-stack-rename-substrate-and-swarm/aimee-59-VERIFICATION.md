---
phase: 59-ussr-stack-rename-substrate-and-swarm
verified: 2026-11-28T00:00:00Z
status: passed
score: 6/6 must-haves verified
covered_files: [".planning/phases/aimee-59-ussr-stack-rename-substrate-and-swarm/aimee-59-01-SUMMARY.md",
  "app/sitemap.ts", "app/tools/[slug]/page.tsx", "convex/lib/draft.ts", "lib/content.ts",
  "lib/entities.ts", "lib/repos.ts", "next.config.ts"]
covered_digest: "v3:sha256:63ded459a234451d54d1828b89654429c1d9f5873e100d3436def1207fc4a5aa"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 6/6
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 59: USSR Stack Rename: Substrate and Swarm Verification Report

**Phase Goal:** Swarm and Substrate are the product names across the whole site, links and URLs included, with permanent redirects from the old slugs (ROADMAP Phase 59; requirement SPE-32674; `skip_discuss=true`)
**Verified:** 2026-11-28, at HEAD `388f7a6bb8462609119872b6bf8eb7e6f03652b0`
**Status:** passed
**Re-verification:** Yes — prior VERIFICATION.md (2026-11-26, passed 6/6 at `26229637`) existed with no gaps; full re-audit at current HEAD, no regressions.

Prior SUMMARY (`aimee-59-01-SUMMARY.md`, completed 2026-11-16) was treated as claims, not evidence. Every claim was re-checked against the code at HEAD with `rg` file:line evidence. No full suites were run.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Product names are Swarm/Substrate in all site content (pages, labels, FAQ, SEO, JSON-LD) | ✓ VERIFIED | `lib/content.ts:1750` `name: "Swarm"`, `lib/content.ts:1822` `name: "Substrate"`; registry entries drive all rendered surfaces (`app/tools/[slug]/page.tsx:19-20` static params from `tools.items`) |
| 2 | Links and URLs use `/tools/swarm` and `/tools/substrate` | ✓ VERIFIED | Slugs `lib/content.ts:1749`, `lib/content.ts:1821`; sitemap built from registry `app/sitemap.ts:55` (`` `/tools/${t.slug}` ``); internal links e.g. `content/blog/introducing-spectrum-web-co.md:160-161`, `content/blog/cowork-applications.md:138`; no internal link points at an old `/tools/agent-*` slug |
| 3 | Permanent (308) redirects from `/tools/agent-swarm` and `/tools/agent-substrate`, including subpaths and OG images | ✓ VERIFIED | `next.config.ts:28-30`: `permanent: true` rules mapping `/tools/agent-:tool(swarm\|substrate)` → `/tools/:tool` and `/:path+` subpaths (covers OG images); redirect regex executed against `/tools/agent-swarm`, `/tools/agent-substrate/foo`, `/tools/agent-swarm/opengraph-image`, `/tools/agent-substrate/opengraph-image` — all MATCH (Step 7b). Bonus: ming PDF/KB legacy redirects `next.config.ts:31-32` |
| 4 | No user-facing "Agent Swarm"/"Agent Substrate" remains; residuals are intentional-only | ✓ VERIFIED | Site-wide `rg -i "agent[ _-]?(substrate\|swarm)"`: user-facing hits are only `content/blog/cowork-applications.md:62,87` (Moonshot AI's own Kimi "Agent Swarm" — third-party product, intentional; acknowledged by `scripts/visual-audit/audit.spec.ts:32-33`) and generic lowercase "agent swarm" prose in `content/case-studies/recruitment-desk.md:2,4,15,33` (generic term, explicitly kept per SUMMARY). All other residuals intentional: `next.config.ts` redirect sources, `lib/repos.ts:109` `formerNames: ["agent-swarm"]` (GitHub's real repo redirect), `convex/lib/draft.ts:215` `LEGACY_PLAN_IDS` backwards-compat, canonicalization tests (`convex/lib/draft.test.ts:272-273`, `convex/draft.test.ts:207` legacy-seed test, `lib/ming-build-plan-scene.test.ts:46-58`, `app/api/meetings/genui/route.test.ts:167-173`, `app/api/tavus/tools/*/route.test.ts`), historical note `MEETINGS-SETUP.md:117` |
| 5 | "USSR" appears only as the retained "GSD-Core USSR Stack" family name, paired with the new member names | ✓ VERIFIED | Family name `lib/content.ts:1746` `name: "GSD-Core USSR Stack", members: ["ultrathink","substrate","swarm","realm"]`; all other USSR hits pair it with new names — `lib/content.ts:1738`, `content/blog/introducing-spectrum-web-co.md:160`, `docs/ming/01-what-we-build.md:48`. No "Agent" product naming inside any USSR Stack context |
| 6 | Ming plan ids and files renamed (`swarm`/`substrate`) | ✓ VERIFIED | Plan ids `convex/lib/draft.ts:215` with legacy map; mock-meeting files `docs/ming/33-mock-meeting-substrate.md`, `docs/ming/34-mock-meeting-swarm.md` (no `agent-*` files remain in `docs/ming/`); legacy ids resolve via `canonicalPlanId` with test coverage |

**Score:** 6/6 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/content.ts` | Tool slugs/names `swarm`/`Swarm`, `substrate`/`Substrate` | ✓ VERIFIED | Substantive registry; slugs at :1749/:1821, names at :1750/:1822; wired into sitemap, slug pages, links |
| `lib/repos.ts` | Repo ids renamed, `formerNames` records redirect | ✓ VERIFIED | `swarm` entry :107-109 with `formerNames: ["agent-swarm"]`; no `agent-*` repo ids |
| `lib/entities.ts` | Entity rules treat Swarm/Substrate like Realm | ✓ VERIFIED | Exists, substantive; own-host/third-party name guards |
| `app/tools/[slug]/page.tsx` | Static params from registry (new slugs only) | ✓ VERIFIED | `generateStaticParams` maps `tools.items` slugs; `dynamicParams = false` so old slugs 404 → redirect |
| `app/sitemap.ts` | Sitemap from registry (new URLs) | ✓ VERIFIED | `/tools/${t.slug}` mapping; no hardcoded old slugs |
| `next.config.ts` | `permanent: true` redirects old → new | ✓ VERIFIED | Tool + subpath rules (:28-30) plus ming PDF/KB legacy rules (:31-32) |
| `convex/lib/draft.ts` | Renamed plan ids + legacy compat map | ✓ VERIFIED | `LEGACY_PLAN_IDS` :215, `canonicalPlanId` resolves old → new |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `lib/content.ts` registry | `app/tools/[slug]/page.tsx` | `tools.items` slugs via `generateStaticParams` | WIRED | New slugs render; old slugs excluded by `dynamicParams = false` |
| `lib/content.ts` registry | `app/sitemap.ts` | `` `/tools/${t.slug}` `` mapping | WIRED | Sitemap emits new URLs only |
| `next.config.ts` redirects | old `/tools/agent-*` URLs | `permanent: true` (308) source rules | WIRED | Regex-verified for base, subpath, OG-image paths |
| `convex/lib/draft.ts` | stored legacy plan ids | `canonicalPlanId` via `LEGACY_PLAN_IDS` | WIRED | Old drafts read as renamed plans; covered by `convex/draft.test.ts:207`, `convex/lib/draft.test.ts:272-273` |
| Site copy | new tool pages | `/tools/swarm`, `/tools/substrate` internal links | WIRED | Blog/content links use new slugs; zero internal old-slug links |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `app/tools/[slug]/page.tsx` | `tool` | `tools.items.find(t => t.slug === slug)` registry lookup | Yes — renamed entries | ✓ FLOWING |
| `app/sitemap.ts` | tool entries | `tools.items.map(t => /tools/${t.slug})` | Yes — new slugs | ✓ FLOWING |
| `convex/lib/draft.ts` | `canonicalPlanId` | `PLAN_IDS` + `LEGACY_PLAN_IDS` map | Yes — legacy resolves to renamed | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Redirect pattern matches old tool URLs incl. subpaths/OG | `echo "<path>" \| grep -Eq '^/tools/agent-(swarm\|substrate)(/.+)?$'` for 4 paths | `/tools/agent-swarm`, `/tools/agent-substrate`, `/tools/agent-swarm/foo`, `/tools/agent-substrate/opengraph-image` all MATCH | ✓ PASS |
| Rename-related tests exist | `rg -n "names the USSR stack\|canonicalPlanId\(.agent\|legacy agent-swarm" lib/tools.test.ts convex/lib/draft.test.ts app/api/meetings/genui/route.test.ts` | Found (`lib/tools.test.ts:36`, `convex/lib/draft.test.ts:272-273`, `app/api/meetings/genui/route.test.ts:167`) | ✓ PASS |
| No `agent-*` mock-meeting files remain | `ls docs/ming/ \| rg -i agent` | No output (only `33-mock-meeting-substrate.md`, `34-mock-meeting-swarm.md`) | ✓ PASS |

Full suites were not run (orchestrator verifies at wave end). SUMMARY's live-HTTP 308 check is corroborated at HEAD by the declarative config + regex execution above.

### Probe Execution

No probes declared for this phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SPE-32674 | aimee-59-01 | Agent Swarm/Agent Substrate → Swarm/Substrate across pages, links, URLs, metadata, with 308 redirects | ✓ SATISFIED | Truths 1-6 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `docs/lessons/store.md` | 26 | TanStack Store demo example uses legacy `"agent-substrate"` planId | ℹ️ Info | Internal docs example only; not site-facing product naming. `canonicalPlanId` still resolves it. Not a blocker; harmonize opportunistically. |

Null-guard `return null` hits in `lib/entities.ts:34,37`, `convex/lib/draft.ts:218`, `app/tools/[slug]/page.tsx:91` and the `placeholder: "you@company.com"` form label in `lib/content.ts:1343` are legitimate code, not stubs. No `TODO`/`FIXME`/`TBD`/`XXX`/stub patterns in the renamed surface. No missing artifacts.

### Human Verification Required

None. The one out-of-code item lives outside this phase's codebase truths: SUMMARY notes the live Tavus PAL still carried old plan ids and an owner must run `node scripts/tavus-pal.mjs` then set `TAVUS_CHAPTER_DOCUMENTS`. That is an operator step, not a site/rename defect.

### Gaps Summary

No gaps. At HEAD `388f7a6` the rename is complete and consistent with no regressions since the prior pass: Swarm/Substrate naming everywhere on the renamed surface, new URLs live and in sitemap, 308 redirects for every old path (plus ming PDF/KB legacy redirects), Ming ids/files renamed, and every residual old-name reference is intentional (redirects, GitHub former-name, backwards-compat plan-id mapping + tests, third-party product name, generic lowercase prose, historical note). "USSR" survives only as the owner-approved family name "GSD-Core USSR Stack" listing the new member names.

---
_Verified: 2026-11-28_
_Verifier: gsd-verifier (Verify59-2)_
