---
phase: 59-ussr-stack-rename-substrate-and-swarm
verified: 2026-11-26T17:43:41Z
status: passed
score: 6/6 must-haves verified
covered_files: [".planning/phases/aimee-59-ussr-stack-rename-substrate-and-swarm/aimee-59-01-SUMMARY.md",
  "app/sitemap.ts", "app/tools/[slug]/page.tsx", "convex/lib/draft.ts", "lib/content.ts",
  "lib/entities.ts", "lib/repos.ts", "next.config.ts"]
covered_digest: "v4:sha256:5e860ca195bcac2cf8a25dc46892cb77d73b309d8db839890e0e29bea3d71930"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 59: USSR Stack Rename: Substrate and Swarm Verification Report

**Phase Goal:** Swarm and Substrate are the product names across the whole site, links and URLs included, with permanent redirects from the old slugs (ROADMAP Phase 59; requirement SPE-32674)
**Verified:** 2026-11-26T17:43:41Z, at HEAD `2622963799193263c4f659b9466cd34201f52c44`
**Status:** passed
**Re-verification:** No — initial verification (no prior VERIFICATION.md; SUMMARY-only phase)

Prior SUMMARY (`aimee-59-01-SUMMARY.md`, completed 2026-11-16) was treated as claims, not evidence. Every claim was re-checked against the code at HEAD with `rg` file:line evidence.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Product names are Swarm/Substrate in all site content (pages, labels, FAQ, SEO, JSON-LD) | ✓ VERIFIED | `lib/content.ts:1750` `name: "Swarm"`, `lib/content.ts:1822` `name: "Substrate"`; registry entries drive all rendered surfaces |
| 2 | Links and URLs use `/tools/swarm` and `/tools/substrate` | ✓ VERIFIED | Slugs `lib/content.ts:1749`, `lib/content.ts:1821`; sitemap built from registry `app/sitemap.ts:55` (`/tools/${t.slug}`); static params `app/tools/[slug]/page.tsx:19-20`; internal blog links e.g. `content/blog/introducing-spectrum-web-co.md:39,157,161` |
| 3 | Permanent (308) redirects from `/tools/agent-swarm` and `/tools/agent-substrate`, including subpaths and OG images | ✓ VERIFIED | `next.config.ts:28-30`: `permanent: true` rules mapping `agent-:tool(swarm|substrate)` → `:tool` and `:path+` subpaths; redirect regex executed against `/tools/agent-swarm`, `/tools/agent-substrate/foo`, `/tools/agent-swarm/opengraph-image` — all MATCH (Step 7b) |
| 4 | No user-facing "Agent Swarm"/"Agent Substrate" remains; residuals are intentional-only | ✓ VERIFIED | Live non-test copy search: only `content/blog/cowork-applications.md:62,87` (Moonshot AI's own Kimi "Agent Swarm" — third-party product, intentional). Residuals: `next.config.ts` redirect sources (intentional), `lib/repos.ts:109` `formerNames: ["agent-swarm"]` (GitHub's real repo redirect, intentional), `convex/lib/draft.ts:215` `LEGACY_PLAN_IDS` backwards-compat (intentional — mailed decks/PAL KB still carry old names, `next.config.ts:22-24`), canonicalization tests (`convex/lib/draft.test.ts:272-273`, `lib/ming-build-plan-scene.test.ts:46-58`), historical note `MEETINGS-SETUP.md:117` |
| 5 | "USSR" appears only as the retained "GSD-Core USSR Stack" family name, paired with the new member names | ✓ VERIFIED | Family name `lib/content.ts:1746` `name: "GSD-Core USSR Stack", members: ["ultrathink","substrate","swarm","realm"]`; all other USSR hits use `(Ultrathink, Substrate, Swarm, Realm)` with new names (e.g. `lib/content.ts:1738`, `content/blog/introducing-spectrum-web-co.md:160`, `docs/ming/01-what-we-build.md:48`). No "Agent" product naming inside any USSR Stack context |
| 6 | Ming plan ids and files renamed (`swarm`/`substrate`) | ✓ VERIFIED | Plan ids `convex/lib/draft.ts:215`; mock-meeting files `docs/ming/33-mock-meeting-substrate.md`, `34-mock-meeting-swarm.md`; chapter PDFs `docs/ming/presentations/substrate.pdf`, `swarm.pdf`; no `*agent-swarm*`/`*agent-substrate*` files remain under `docs/` |

**Score:** 6/6 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/content.ts` | Tool registry with `swarm`/`substrate` slugs, names, SEO, FAQ | ✓ VERIFIED | `lib/content.ts:1749-1752`, `1821-1824`; stack members `1746` |
| `lib/repos.ts` | Repo ids `swarm`/`substrate` with former-name redirect recorded | ✓ VERIFIED | `lib/repos.ts:88-89`, `106-109`; `formerNames` comment `51-52` |
| `lib/entities.ts` | Swarm/Substrate treated like Realm in entity rules | ✓ VERIFIED | `TOOL_ENTITIES` derived from registry `lib/entities.ts:19` — new names flow automatically |
| `next.config.ts` | 308 redirects from old tool URLs | ✓ VERIFIED | `next.config.ts:25-31` |
| `convex/lib/draft.ts` | Canonical plan ids with legacy mapping | ✓ VERIFIED | `convex/lib/draft.ts:215-220` `canonicalPlanId` |
| `app/sitemap.ts`, `app/tools/[slug]/page.tsx` | New URLs generated from registry | ✓ VERIFIED | `app/sitemap.ts:55`; `app/tools/[slug]/page.tsx:19-24` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `lib/content.ts` registry | `/tools/swarm`, `/tools/substrate` pages | `generateStaticParams` maps registry slugs | ✓ WIRED | `app/tools/[slug]/page.tsx:19-20` |
| `lib/content.ts` registry | sitemap, `llms.txt` entries | `tools.items.map` | ✓ WIRED | `app/sitemap.ts:55` |
| `next.config.ts` redirects | new tool pages | `permanent: true` (308) | ✓ WIRED | `next.config.ts:28-30`, regex spot-checked |
| `lib/entities.ts` | structured-data tool mentions | `TOOL_ENTITIES` from registry | ✓ WIRED | `lib/entities.ts:19` |
| `convex/lib/draft.ts` | Ming plan consumers | `canonicalPlanId` normalizes legacy ids | ✓ WIRED | `convex/lib/draft.ts:215-220`, tests at `convex/lib/draft.test.ts:272-273` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `lib/content.ts` swarm/substrate entries | slug, name, definition, seo, faq | hand-authored registry content (single source) | ✓ | ✓ FLOWING |

No dynamic DB/render chain is in scope for a rename phase; all surfaces derive from the registry, which was inspected directly.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Redirect pattern matches old tool URLs incl. subpaths/OG | `echo "<path>" \| grep -Eq '^/tools/agent-(swarm|substrate)(/.+)?$'` for 3 paths | `/tools/agent-swarm`, `/tools/agent-substrate/foo`, `/tools/agent-swarm/opengraph-image` all MATCH | ✓ PASS |
| Rename-related tests exist | `rg -n "names the USSR stack|canonicalPlanId\(.agent" lib/tools.test.ts convex/lib/draft.test.ts` | Found (`lib/tools.test.ts:36`, `convex/lib/draft.test.ts:272-273`) | ✓ PASS |

Full suites were not run (wave gate owns them). SUMMARY's live-HTTP 308 check is corroborated at HEAD by the declarative config + regex execution above.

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

No `TODO`/`FIXME`/`placeholder`/stub patterns found in changed surface. No missing artifacts.

### Human Verification Required

None. The one out-of-code item lives outside this phase's codebase truths: SUMMARY notes the live Tavus PAL still carried old plan ids and an owner must run `node scripts/tavus-pal.mjs` then set `TAVUS_CHAPTER_DOCUMENTS`. That is an operator step, not a site/rename defect, and already tracked in the SUMMARY.

### Gaps Summary

No gaps. At HEAD the rename is complete and consistent: Swarm/Substrate naming everywhere on the renamed surface, new URLs live and in sitemap, 308 redirects for every old path, Ming ids/files renamed, and every residual old-name reference is intentional (redirects, GitHub former-name, backwards-compat plan-id mapping, third-party product name, historical note). "USSR" survives only as the owner-approved family name "GSD-Core USSR Stack" listing the new member names.

---
_Verified: 2026-11-26T17:43:41Z_
_Verifier: gsd-verifier (Verify59)_
