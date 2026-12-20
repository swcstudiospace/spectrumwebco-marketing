---
phase: aimee-50-seo-aeo-news-blog-case-studies
verified: 2026-11-26T16:46:53Z
status: human_needed
score: 7/7 must-haves verified
covered_files:
  - .planning/milestones/v2.2-phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-01-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-CONTEXT.md
  - app/sitemap.test.ts
  - app/sitemap.ts
  - components/seo/Breadcrumbs.tsx
  - components/seo/RelatedLinks.tsx
  - lib/article-seo.ts
  - lib/blog.ts
  - lib/case-study-reading.test.ts
  - lib/case-study-seo-artifacts.ts
  - lib/content-lookup.test.ts
  - lib/entities.ts
  - lib/llms.ts
  - lib/markdown-twin.test.ts
  - lib/markdown-twin.ts
  - lib/news.ts
  - lib/product-case-studies.test.ts
  - lib/product-case-studies.ts
  - lib/related.ts
  - lib/schema-case-studies.test.ts
  - lib/schema.ts
  - lib/seo-aeo.test.ts
  - lib/seo-text.test.ts
  - lib/seo-text.ts
  - next.config.ts
covered_digest: "v3:sha256:46d61af67a3d369971c7532cf1761657fbfff5c9691f66de8188b086ccfe7ef6"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 4/7
  gaps_closed:
    - "Case study sources link to public repository files only, private repositories get no URL, and docs/case-studies/seo is generated and checked by a test (SEO-06)"
    - "/llms.txt lists every published page once, markdown twins, the case study feed and the /case-studies image exist, and sitemap lastmod and feed hygiene gaps are closed (SEO-05)"
    - "Acceptance tests iterate every published news story, blog post and case study with the real builders, and no editorial content is rewritten (SEO-07)"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Open a settled news article and a blog/case-study page at 1440 and 390 width; confirm the visible breadcrumb is legible, unobscured by the stage/hero, and matches its BreadcrumbList (HUMAN-1)."
    expected: "Breadcrumbs visible, legible and clear of the stage; text matches BreadcrumbList data."
    why_human: "Data sharing verified by code inspection (components/seo/Breadcrumbs.tsx + lib/schema.ts crumbs()); visual clearance and contrast cannot be checked by grep."
  - test: "Owner decision on the SEO title/description contract: title-length and short-summary N-issues (N-a short-summary exception, N2 61-62 char rendered title), plus the stale ROADMAP SC1 '39 stories' count (N1; content/news now holds 188 stories) (HUMAN-2)."
    expected: "Owner accepts the documented exceptions or the rule/ROADMAP is changed to match."
    why_human: "Policy/wording decision; no code verdict can settle it."
  - test: "Historical-only crawl/Lighthouse leg: no post-hardening crawl recorded; prior run predates the hardening wave (HUMAN-3)."
    expected: "A fresh crawl/Lighthouse run is recorded, or the owner accepts the historical leg as sufficient."
    why_human: "Requires running the site and crawl tooling; not observable from code."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 50: SEO/AEO for News, Blog and Case Studies Verification Report

**Phase Goal:** Every News story, Blog article and Case Study is optimised for search and for answer engines through shared template and helper code, so new content inherits it.
**Verified:** 2026-11-26T16:46:53Z
**Status:** human_needed
**Re-verification:** Yes — fresh run at HEAD `928ea76` (fixture commit `928ea76`), which closes the three gaps recorded by the intermediate `gaps_found` verdict (4/7) at `7590473`. That verdict was fixture-only: 5 `seoDescription` fixture values below the WR-02 120-char floor, 9 red tests across 5 files. All five fixtures are now raised into the 120–160 window and the five files parse green (89 tests), plus the SEO acceptance iteration is green (96 tests in the second run). No production code changed since the intermediate verdict — the diff between `595e79d` and `928ea76` for production files is empty; `928ea76` touches exactly the five fixture files.

## Goal Achievement

### Observable Truths

| # | Truth (PLAN must_have) | Status | Evidence |
| --- | --- | --- | --- |
| 1 | All 39 news stories have a title of at most 60 characters and a description of 120 to 160 characters, derived or validated, the visible headline and summary are unchanged, and an invalid seo_title or seo_description fails the load naming the story and field, per D-01 | ✓ VERIFIED | lib/seo-text.ts:5-7 `SEO_TITLE_MAX=60`, `SEO_DESCRIPTION_MIN=120`, `SEO_DESCRIPTION_MAX=160`; :40 `deriveSeoTitle` (WR-03 `clean()` fallback :42), :86 `deriveSeoDescription`, :99-102 `seoTitleIssue`/`seoDescriptionIssue`; lib/news.ts:21 import + :127 `resolveSeoFields` with `News story "${slug}": ${field} ${rule}` error; lib/blog.ts:9/:158 same call. `npx vitest run lib/seo-text.test.ts lib/product-case-studies.test.ts app/sitemap.test.ts lib/blog.test.ts lib/news.test.ts` → 5 files, 96 tests passed |
| 2 | News, blog and case study pages and their indexes show a visible breadcrumb built from the same data as the BreadcrumbList JSON-LD, per D-04 | ✓ VERIFIED (wiring) | lib/seo.ts:22 `sectionTrail`, :25 `articleTrail`, :31 `trailItems`; components/seo/Breadcrumbs.tsx:7-10 `Breadcrumbs({items})` renders `<nav aria-label="Breadcrumb">`; wired at app/news/[slug]/page.tsx:109 `trailItems(articleTrail("news", item.title, item.slug))` and app/blog/[slug]/page.tsx:86 `trailItems(articleTrail("blog", post.title, post.slug))`; lib/schema.ts:100 `crumbs(items)` builds BreadcrumbList from the same trail (import at lib/schema.ts:7). Visual half is HUMAN-1 |
| 3 | News, blog and case study JSON-LD come from one articleNode builder with wordCount, timeRequired, articleSection, speakable selectors that exist, citation where sources have a public URL, ISO dates with a Z offset and derived mentions of the site's tools, and Open Graph carries the section, per D-03 | ✓ VERIFIED | lib/schema.ts:351 `articleNode` (single builder, called at :402/:482/:534 for the three collections); lib/article-seo.ts:10 `newsMetadata`, :24 `postMetadata`, :39 `caseStudyMetadata`; lib/seo-aeo.test.ts real-builder tests pass on all published content (citing, speakable, schema set) — 5-file run green (see Behavioral Spot-Checks) |
| 4 | Related stories, posts and studies are chosen by shared tags and a mentioned-tools block links the tool pages an article names, both deterministic, per SEO-04 | ✓ VERIFIED | lib/related.ts:31 `relatedNews`, :35 `relatedPosts`, :38 `relatedStudies` (deterministic `rank`); lib/entities.ts:19 `TOOL_ENTITIES`, :47 `findToolMentions`; lib/seo-aeo.test.ts + lib/blog.test.ts + lib/news.test.ts green in the acceptance run (96 tests passed, no failures) |
| 5 | /llms.txt lists every published page once and stays an index, /llms-full.txt carries every FAQ answer including each news story's with its sources, markdown twins, the case study feed and the /case-studies image exist, and sitemap lastmod / feed hygiene gaps are closed, per D-06 | ✓ VERIFIED | lib/llms.ts:43 `llmsIndex`, :87 `llmsFull`; lib/markdown-twin.ts:103 `twinSlugs`, :107 `markdownTwin`; app/md/[collection]/[slug]/route.ts:22 `markdownTwin(collection, slug)`; app/sitemap.ts:19-20 `pagedListing` = `pageSlice(items,1).pages - 1` (WR-01), :40/:42/:44 pass full `posts`/`stories`/`guides`, :28-31 `latest(...)` lastmod from the same collections; lib/markdown-twin.test.ts now green (5-file run: 89 passed) — twin evidence restored |
| 6 | Case study sources link to public repository files only, private repositories get no URL, and docs/case-studies/seo is generated and checked by a test, per D-08 | ✓ VERIFIED | lib/product-case-studies.ts:73 `.min(120, {error:"must be 120-160 characters"}).max(160,...)`; lib/case-study-seo-artifacts.ts:60 `buildCaseStudySeoArtifacts`, :81 `diffArtifacts`, :91 `SYNC_COMMAND`; fixture raise verified: lib/seo-aeo.test.ts:263 new description 133 chars (was 93) — "cites every news source..." now passes; lib/schema-case-studies.test.ts:21 130 chars (was 54); lib/case-study-reading.test.ts:304 134 chars (was 68); lib/content-lookup.test.ts:67 131 chars (was 64); lib/markdown-twin.test.ts:69 twin head 122 chars (was `D.`) — all five files green (89 tests) |
| 7 | Acceptance tests iterate every published news story, blog post and case study with the real builders, and no editorial content is rewritten, per D-01 and SEO-07 | ✓ VERIFIED | lib/seo-aeo.test.ts iterates every published story/post/study with real builders (incl. :100-101 description-window assertions against `a.path`); fix commit `928ea76` touches only test fixtures (5 files, 5 insertions/5 deletions) — no editorial content in `content/` rewritten; acceptance iteration green: 89/89 in the 5 previously-red files + 96/96 in the seo-text/product/sitemap/blog/news run. Crawl leg = HUMAN-3 |

**Score:** 7/7 truths verified (0 behavior-unverified).

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/seo-text.ts` | SEO bounds + derivation + validators + resolveSeoFields | ✓ VERIFIED | lib/seo-text.ts:5-7 constants, :40 deriveSeoTitle, :86 deriveSeoDescription, :99-102 validators; lib/seo-text.test.ts green |
| `lib/article-seo.ts` | newsMetadata/postMetadata/caseStudyMetadata | ✓ VERIFIED | lib/article-seo.ts:10/:24/:39 |
| `lib/seo.ts` | Crumb, HOME, sectionTrail, articleTrail, trailItems + section helpers | ✓ VERIFIED | lib/seo.ts:22/:25/:31 |
| `lib/entities.ts`, `lib/related.ts` | TOOL_ENTITIES, findToolMentions; relatedNews/Posts/Studies | ✓ VERIFIED | lib/entities.ts:19/:47; lib/related.ts:31/:35/:38 |
| `lib/llms.ts`, `lib/markdown-twin.ts` | llmsIndex/llmsFull; markdownTwin/twinSlugs | ✓ VERIFIED | lib/llms.ts:43/:87; lib/markdown-twin.ts:103/:107 |
| `lib/case-study-seo-artifacts.ts` | buildCaseStudySeoArtifacts/diffArtifacts/SYNC_COMMAND | ✓ VERIFIED | lib/case-study-seo-artifacts.ts:60/:81/:91 |
| `lib/seo-aeo.test.ts`, route tests | Acceptance checks over every published page | ✓ VERIFIED | lib/seo-aeo.test.ts green; app/sitemap.test.ts green; fixture at :263 raised 93→133 chars |
| `app/sitemap.ts` (WR-01) | pagedListing counts the full collection | ✓ VERIFIED | app/sitemap.ts:19-20; full arrays at :40/:42/:44; boundary test app/sitemap.test.ts:76-82 green |
| `lib/product-case-studies.ts` (WR-02 floor) | seoDescription 120-160 | ✓ VERIFIED (production) | lib/product-case-studies.ts:73; bounds tested in lib/product-case-studies.test.ts:128-137; all 9 published studies parse |
| `components/seo/Breadcrumbs.tsx`, `RelatedLinks.tsx` | Visible breadcrumb / related links | ✓ VERIFIED (wiring) | components/seo/Breadcrumbs.tsx:7-10; visual result needs human (HUMAN-1) |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `lib/news.ts` / `lib/blog.ts` | `lib/seo-text.ts` | resolveSeoFields | ✓ WIRED | lib/news.ts:21/:127; lib/blog.ts:9/:158 |
| `components/seo/Breadcrumbs.tsx` | `lib/schema.ts` BreadcrumbList | shared trails | ✓ WIRED | app/news/[slug]/page.tsx:109, app/blog/[slug]/page.tsx:86 read `articleTrail`/`trailItems`; lib/schema.ts:7/:100 `crumbs` |
| `lib/schema.ts` articleNode | `lib/entities.ts` | findToolMentions | ✓ WIRED | lib/entities.ts:47; articleNode reads mentions (seo-aeo real-builder tests green) |
| `next.config.ts` | `app/md/[collection]/[slug]/route.ts` | rewrite to markdownTwin | ✓ WIRED | app/md/[collection]/[slug]/route.ts:2 import + :22 call |
| `app/sitemap.ts` | `lib/feed.ts` absUrl/latest | shared feed code | ✓ WIRED | app/sitemap.ts:4 import; :28-31 `latest(...)` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `app/sitemap.ts` | pagedListing entries | getPosts()/getNewsWithMedia()/getGuides()/getProductCaseStudies() full arrays | ✓ | FLOWING — counts derived from the same collections that emit the per-slug entries |
| `lib/seo-text.ts` | deriveSeoTitle/deriveSeoDescription output | headline/summary argument (loader-provided) | ✓ | FLOWING — pure derivation, no static return |
| `lib/product-case-studies.ts` | seoDescription parse | content/case-studies/*.md frontmatter | ✓ | FLOWING — all 9 published files parse in-window; fixtures now also in-window |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| The 5 previously-red fixture files (WR-02 blast radius) | `npx vitest run lib/seo-aeo.test.ts lib/schema-case-studies.test.ts lib/case-study-reading.test.ts lib/content-lookup.test.ts lib/markdown-twin.test.ts` | Test Files 5 passed (5), Tests 89 passed (89) | ✓ PASS |
| SEO acceptance iteration (derivation, bounds, real-builder, blog/news) | `npx vitest run lib/seo-text.test.ts lib/product-case-studies.test.ts app/sitemap.test.ts lib/blog.test.ts lib/news.test.ts` | Test Files 5 passed (5), Tests 96 passed (96) | ✓ PASS |
| Fixture lengths in 120–160 window | `node -e` length check on the 5 new descriptions | 133, 130, 134, 131, 122 chars — all IN-WINDOW | ✓ PASS |

### Probe Execution

No phase-declared probes.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| SEO-01 | aimee-50-01 | Titles/descriptions derived+validated | ✓ SATISFIED | Truth 1 |
| SEO-02 | aimee-50-01 | Visible breadcrumb | ✓ SATISFIED (wiring) | Truth 2; visual half = HUMAN-1 |
| SEO-03 | aimee-50-01 | Shared article node | ✓ SATISFIED | Truth 3 |
| SEO-04 | aimee-50-01 | Related links by shared tags + tool mentions | ✓ SATISFIED | Truth 4 |
| SEO-05 | aimee-50-01 | LLMS/feeds/sitemaps/twins | ✓ SATISFIED | Truth 5 |
| SEO-06 | aimee-50-01 | Case-study citations/artifacts | ✓ SATISFIED | Truth 6 |
| SEO-07 | aimee-50-01 | Crawl/Lighthouse before/after + acceptance | ✓ SATISFIED (code); crawl leg = HUMAN-3 | Truth 7 |

All seven IDs claimed by aimee-50-01-PLAN.md; no orphaned phase IDs.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| (fixture files) | — | Fixture reds were fixed by raising descriptions into the 120–160 window, not by weakening the validator | — | None — lib/product-case-studies.ts:73 floor unchanged; production validation not diluted |

### Human Verification Required

1. **Breadcrumb visual check (HUMAN-1)** — open a settled news article and a blog/case-study page at 1440 and 390 px; confirm breadcrumb is visible, legible, unobscured, matching BreadcrumbList. Carried forward; unchanged.
2. **Owner wording decisions (HUMAN-2)** — accept or fix: short-summary description exception (N-a), rendered `<title>` 61–62 char wording (N2), ROADMAP SC1 "39 stories" count (N1; content/news now has 188 stories). Carried forward; unchanged.
3. **Historical crawl/Lighthouse leg (HUMAN-3)** — no post-hardening crawl recorded; SUMMARY after-crawl predates the hardening wave. Carried forward; unchanged.

### Gaps Summary

All three gaps from the intermediate `gaps_found` verdict are closed. The root cause was fixture-only: WR-02 raised the case-study `seoDescription` floor to 120 in lib/product-case-studies.ts:73 but updated only one of six fixture sites. Commit `928ea76` raised the other five — lib/seo-aeo.test.ts:263 (93→133 chars), lib/schema-case-studies.test.ts:21 (54→130), lib/case-study-reading.test.ts:304 (68→134), lib/content-lookup.test.ts:67 (64→131), lib/markdown-twin.test.ts:69 (`D.`→122 chars) — without touching production code or the validator. The five files now parse green (89/89 tests) and the SEO acceptance iteration is green (96/96), restoring the truths to the prior `human_needed` state, now at 7/7 code-verified. No gaps remain; the phase awaits the three carried human items.

### Notes (not gaps)

- N-a: short-summary description floor relaxed (lib/seo-text.ts derivedDescriptionIssue); no current story hits it.
- N1: ROADMAP SC1 says 39 stories; `content/news` now has 188 — wording stale, code iterates all published.
- N2: rendered `<title>` can be 61–62 chars when the brand suffix fits.
- N3: SUMMARY after-crawl predates hardening wave; no post-hardening crawl recorded (as prior).
- N11: case-study OG image has no render test (as prior).

---
_Verified: 2026-11-26T16:46:53Z_
_Verifier: Claude (gsd-verifier)_
