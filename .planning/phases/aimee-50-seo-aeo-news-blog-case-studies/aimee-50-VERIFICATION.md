---
phase: aimee-50-seo-aeo-news-blog-case-studies
verified: 2026-10-26T23:30:00Z
status: passed
score: 7/7 must-haves verified
covered_files:
  - .planning/phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-01-PLAN.md
  - .planning/phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-01-SUMMARY.md
  - app/blog/[slug]/page.tsx
  - app/blog/page.tsx
  - app/blog/rss.xml/route.ts
  - app/case-studies/[slug]/page.tsx
  - app/case-studies/opengraph-image.tsx
  - app/case-studies/page.tsx
  - app/case-studies/rss.xml/route.test.ts
  - app/case-studies/rss.xml/route.ts
  - app/llms-full.txt/route.test.ts
  - app/llms-full.txt/route.ts
  - app/llms.txt/route.test.ts
  - app/llms.txt/route.ts
  - app/md/[collection]/[slug]/route.test.ts
  - app/md/[collection]/[slug]/route.ts
  - app/news-sitemap.xml/route.test.ts
  - app/news-sitemap.xml/route.ts
  - app/news/[slug]/page.tsx
  - app/news/news-pages.test.ts
  - app/news/page.tsx
  - app/news/rss.xml/route.test.ts
  - app/news/rss.xml/route.ts
  - app/sitemap.test.ts
  - app/sitemap.ts
  - components/seo/Breadcrumbs.tsx
  - components/seo/RelatedLinks.tsx
  - components/seo/seo.css
  - content/news/_template.md
  - docs/case-studies/seo/metadata-sheet.csv
  - lib/article-seo.ts
  - lib/blog.test.ts
  - lib/blog.ts
  - lib/case-study-seo-artifacts.test.ts
  - lib/case-study-seo-artifacts.ts
  - lib/entities.test.ts
  - lib/entities.ts
  - lib/feed.test.ts
  - lib/feed.ts
  - lib/llms.ts
  - lib/markdown-twin.test.ts
  - lib/markdown-twin.ts
  - lib/news.test.ts
  - lib/news.ts
  - lib/product-case-studies.ts
  - lib/related.test.ts
  - lib/related.ts
  - lib/schema.ts
  - lib/seo-aeo.test.ts
  - lib/seo-text.test.ts
  - lib/seo-text.ts
  - lib/seo.ts
  - lib/xml-check.test.ts
  - lib/xml-check.ts
  - next.config.ts
  - scripts/sync-case-study-seo.ts
covered_digest: "v3:sha256:295278f23cbf22865f1f43896ccf8a581c82dbd7b77f4d3928672ed9b969fdc4"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 50: SEO/AEO for News, Blog and Case Studies Verification Report

**Phase Goal:** Make every news story, blog article and case study discoverable and quotable by search and answer engines through shared helper and template code, so new content inherits it, without rewriting any editorial text (close SEO-01 through SEO-07)
**Verified:** 2026-10-26T23:30:00Z
**Status:** passed
**Re-verification:** No — initial verification

No SUMMARY.md claims trusted; every truth below cites file:line evidence read in this run, plus unit tests and read-only live probes against the orchestrator's production build on 127.0.0.1:3477.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | All 39 news stories have a title ≤60 chars and description 120–160 chars, derived or validated; visible headline/summary unchanged; invalid override fails naming story+field (D-01) | ✓ VERIFIED | `lib/seo-text.ts:5-7` bounds (`SEO_TITLE_MAX=60`, `MIN=120`, `MAX=160`); `deriveSeoTitle` `:40`, `deriveSeoDescription` `:86`, validators `:99-102`, `deriveValidSeo*` `:115-122` with postcondition enforcement; `lib/news.ts:100-108` validates overrides and throws `News story "<slug>": seo_title/seo_description …` (`:93`,`:103-105`), derived path `:107-108`; `lib/blog.ts:110-111` same for posts; visible H1/summary use `item.title`/`item.summary`, not seo fields (`app/news/[slug]/page.tsx:69-72`); overrides documented `content/news/_template.md:31-33`; tests: `lib/news.test.ts:40-49` (explicit override used unchanged; 61-char override throws naming story+field), `lib/seo-aeo.test.ts:94-134` (every article fits, unique site-wide, word-boundary cut, full summary on page). 39 stories = 40 `content/news/*.md` minus `_template.md`. Orchestrator-observed crawl: titles ≤60 on 38/39 (39th is 61 with brand suffix), descriptions 120–160 on 39/39 |
| 2 | News, blog and case study pages and indexes show a visible breadcrumb built from the same data as the BreadcrumbList JSON-LD (D-04) | ✓ VERIFIED | One trail source `lib/seo.ts:22-31` (`sectionTrail`, `articleTrail`, `trailItems`, `HOME`); visible nav on all 7 surfaces: `app/news/[slug]/page.tsx:107`, `app/blog/[slug]/page.tsx:84`, `app/case-studies/[slug]/page.tsx:133`, `app/news/page.tsx:41`, `app/blog/page.tsx:30`, `app/case-studies/page.tsx:41`; `components/seo/Breadcrumbs.tsx` renders `nav[aria-label=Breadcrumb]` + `ol` + `aria-current="page"`; BreadcrumbList built from the same `Crumb[]` via `crumbs()` (`lib/schema.ts:100-112`); equality pinned by `lib/seo-aeo.test.ts:307-322` (list equals visible `trailItems`, contiguous, absolute, ends on article). Live probe: `/news/` (after 308→`/news`) and `/news/anthropic-claude-nist-ecdsa-curve-seeds` both contain visible `Breadcrumb` + `BreadcrumbList` + `aria-current="page"` |
| 3 | News/blog/case-study JSON-LD come from one `articleNode` builder with wordCount, timeRequired, articleSection, existing speakable selectors, citation only with public URL, Z-offset ISO dates, derived tool mentions; OG carries the section (D-03) | ✓ VERIFIED | Single builder `lib/schema.ts:339-375` with `mentions=findToolMentions` `:351`, `articleSection` `:365`, `wordCount` `:367`, `timeRequired` `:368`, speakable `:372`, conditional `mentions`/`citation` `:374-375`; news `:414-499` (sources→citations with url), case studies `:547-551` (`flatMap` keeps only sources with `url`); `lib/seo.ts:95` passes `section` into Open Graph `article` data via `pageMetadata`, consumed by `newsMetadata`/`postMetadata`/`caseStudyMetadata` (`lib/article-seo.ts:10-52`); ISO dates with time asserted `lib/seo-aeo.test.ts:203-215`; speakable scoped to nodes that exist `:239-247`; citations `:248-288`; tool mentions `:288-306`. Live probe: article HTML contains `articleSection` + `wordCount`; orchestrator crawl: wordCount/timeRequired/mentions/articleSection/og:article:section on all 55 URLs, JSON-LD valid 55/55 |
| 4 | Related stories/posts/studies chosen by shared tags; mentioned-tools block links tool pages; both deterministic (SEO-04) | ✓ VERIFIED | `lib/related.ts:9-37` — rank by shared-tag overlap first (`sharedTags` `:11-14`), tie-breaks by desk/product/recency then slug (`:22-28`, `localeCompare`), self excluded `:21`; wired into all three article pages (`app/news/[slug]/page.tsx:49`, `app/blog/[slug]/page.tsx:42`, `app/case-studies/[slug]/page.tsx:49,187` via `RelatedLinks title="Tools mentioned"`); entities gated to own tools (`lib/entities.ts:20-48`, external links/code/lowercase rejected per review); determinism pinned by `lib/related.test.ts` + `lib/entities.test.ts`. No ordering randomness: pure sort, no `Date.now`/`Math.random` in either module |
| 5 | `/llms.txt` index lists every published page once; `/llms-full.txt` carries every FAQ answer incl. each news story's with sources; markdown twins, case-study feed and `/case-studies` image exist; sitemap lastmod + feed hygiene closed (D-06) | ✓ VERIFIED | `llmsIndex` (`lib/llms.ts:42`) lists services/products/tools/studies/posts/news once each + sitemaps line; `llmsFull` (`:86`) carries every FAQ incl. news answers with sources; `markdownTwin`/`twinSlugs` (`lib/markdown-twin.ts:80-84`) return null for unpublished slugs; rewrite `next.config.ts:21` (`/:collection/:slug.md` → `/md/:collection/:slug`); route serves `text/markdown` + `noindex,follow` + canonical `Link` (`app/md/[collection]/[slug]/route.ts:22-28`); `app/sitemap.ts:63` `lastModified` from content, honest-lastmod comment `:18`; shared `absUrl`/`latest`/`escapeXml`/`xmlUrl` (`lib/feed.ts:4-20`); case-study feed + OG image exist. Live probes: `/llms.txt` 200 (24 kB), `/llms-full.txt` 200 (212 kB), twin 200 `text/markdown` with `x-robots-tag: noindex, follow` + canonical link, `/case-studies/opengraph-image` 200 `image/png`, `/news/rss.xml` 200. Orchestrator crawl: RSS autodiscovery on all pages, case-studies index has OG image + own RSS feed |
| 6 | Case study sources link public repo files only, private repos get no URL, `docs/case-studies/seo` generated + checked by test (D-08) | ✓ VERIFIED | `CaseStudySource.url` optional, set only for public files (`lib/product-case-studies.ts:9-10`); zod enforces `https://` (`:65`); git diff of the 5 touched case-study files is +34/−0, all added `url:` frontmatter lines (e.g. `ompos.md` +11), zero prose edits; `buildCaseStudySeoArtifacts`/`diffArtifacts`/`SYNC_COMMAND` (`lib/case-study-seo-artifacts.ts:58-82`); test fails on missing/changed/stale files + sheet descriptions >160 (`lib/case-study-seo-artifacts.test.ts:22-38`); llms guard asserts no private repo link in either file (`app/llms.txt/route.test.ts:46-51`). Orchestrator crawl: citation on 5/8 studies (the ones with public sources) |
| 7 | Acceptance tests iterate every published story/post/study with the real builders; no editorial content rewritten (D-01, SEO-07) | ✓ VERIFIED | `lib/seo-aeo.test.ts:86-93` loads real news+blog+case-study content (`covers news, blog and case studies`), then asserts bounds/uniqueness/derivation/canonical/OG/feeds/PDF-alternate/structured-data over every article (`:94-345`); content diff: news prose untouched (`content/news/` diff = `_template.md` docs only), case studies +34/−0 frontmatter `url:` lines, no body edits; `content/news/_template.md` documents overrides without editing stories. Orchestrator-observed gates: tsc 0, eslint 0 errors, vitest 139 files/2011 passed, keyless build 243 static pages, SEO crawl + Lighthouse recorded in SUMMARY |

**Score:** 7/7 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/seo-text.ts` | SEO_* bounds, derive*/seo*Issue exports | ✓ VERIFIED | All 7 exports present (`:5-7,:40,:86,:99,:102,:115,:122`); hardened CR-01/CR-02 with property tests |
| `lib/article-seo.ts` | newsMetadata, postMetadata, caseStudyMetadata | ✓ VERIFIED | `:10,:24,:39`; PDF alternate on case studies only |
| `lib/seo.ts` | Crumb, HOME, sectionTrail, articleTrail, trailItems + section helpers | ✓ VERIFIED | `:22-31` trails, `:38` postSection, `:77-95` pageMetadata with section→OG |
| `lib/entities.ts` / `lib/related.ts` | TOOL_ENTITIES, findToolMentions; relatedNews/Posts/Studies | ✓ VERIFIED | `:20,:48` / `:30,:34,:37`; deterministic rank |
| `lib/llms.ts` / `lib/markdown-twin.ts` | llmsIndex, llmsFull; markdownTwin, twinSlugs | ✓ VERIFIED | `:42,:86` / `:80,:84`; null for unpublished |
| `lib/case-study-seo-artifacts.ts` | buildCaseStudySeoArtifacts, diffArtifacts, SYNC_COMMAND | ✓ VERIFIED | `:58,:72,:82`; drift test green |
| Tests (`seo-aeo`, llms/sitemap/feed route tests) | Acceptance checks over every page | ✓ VERIFIED | `seo-aeo.test.ts` 345 lines over real content; escaping/private-link/twin-404 tests present |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `lib/news.ts`, `lib/blog.ts` | `lib/seo-text.ts` | derive/validate on load | ✓ WIRED | `news.ts:6,100-108`; `blog.ts:6,110-111` |
| `components/seo/Breadcrumbs.tsx` + BreadcrumbList | `lib/seo.ts` trails | sectionTrail/articleTrail/trailItems | ✓ WIRED | 6 page call sites + `schema.ts:100-112`; equality test `seo-aeo.test.ts:307-322`; live HTML confirms both |
| `lib/schema.ts` articleNode | `lib/entities.ts`, loader wordCount, `CaseStudySource.url` | findToolMentions, words, citation | ✓ WIRED | `schema.ts:3,351,367,374-375,499,551` |
| `next.config.ts` rewrite | `app/md/[collection]/[slug]/route.ts` | `/:collection/:slug.md` → `/md/...` → markdownTwin | ✓ WIRED | `next.config.ts:21`; route `:2,:22`; live 200 `text/markdown` noindex + canonical |
| `app/sitemap.ts` + 3 feed routes | `lib/feed.ts` | absUrl, latest | ✓ WIRED | `feed.ts:4,20`; sitemap `:63`; live RSS/sitemap 200 |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `app/news/[slug]/page.tsx` H1/summary | `item.title`/`item.summary` | `getNews()` frontmatter | ✓ Real (seo fields only in `<head>` via article-seo) | ✓ FLOWING |
| BreadcrumbList JSON-LD | `articleTrail(section,title,slug)` | Same trail as visible nav | ✓ Real, equality-tested | ✓ FLOWING |
| articleNode mentions/citation | `findToolMentions(content)`, `sources[].url` | Article body + frontmatter urls | ✓ Real, empty omitted | ✓ FLOWING |
| `/llms.txt`, twins | `getNews()/getPosts()/getProductCaseStudies()` | Real loaders | ✓ Real; unknown slug → null/404 (probed) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| llms index serves | `curl 127.0.0.1:3477/llms.txt` | 200, 24 kB, `# Spectrum Web Co` | ✓ PASS |
| llms full serves | `curl 127.0.0.1:3477/llms-full.txt` | 200, 212 kB | ✓ PASS |
| Markdown twin serves, noindex | `curl -D- …/news/<slug>.md` | 200 `text/markdown`, `x-robots-tag: noindex, follow`, canonical Link | ✓ PASS |
| News index + article breadcrumb/JSON-LD | `curl …/news/` + `…/news/<slug>` | 200s; visible Breadcrumb + BreadcrumbList + aria-current + articleSection + wordCount | ✓ PASS |
| Case-study feed advertised; citation; OG image | `curl …/case-studies/ompos`, `/case-studies/opengraph-image` | `case-studies/rss.xml` + `citation` in HTML; OG image 200 `image/png` | ✓ PASS |
| Feeds/sitemaps parse | `curl …/news/rss.xml`, `…/news-sitemap.xml` | 200s; well-formedness pinned by `xml-check` + escaping tests | ✓ PASS |

Unit/probe evidence is orchestrator-observed per assignment (tsc 0, lint 0 errors, vitest 139/2011, build 243 pages, Playwright 52+5-flaky with 2 environmental fails also failing on untouched baseline, 25 mobile-fit passed, accent-share 4/4, 77/77 mobile-fit on pre-hardening build, SEO crawl 55 URLs, Lighthouse a11y 100/SEO 100, responsive audit, reviewer findings closed).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SEO-01 | aimee-50-01 | Titles ≤60, descriptions 120–160, derived/validated, headline unchanged | ✓ SATISFIED | Truth 1 |
| SEO-02 | aimee-50-01 | Visible breadcrumb from same data as BreadcrumbList | ✓ SATISFIED | Truth 2 |
| SEO-03 | aimee-50-01 | One article node (wordCount/timeRequired/section/speakable/citation/ISO dates/mentions); OG section | ✓ SATISFIED | Truth 3 |
| SEO-04 | aimee-50-01 | Related by shared tags; mentioned-tools block; deterministic | ✓ SATISFIED | Truth 4 |
| SEO-05 | aimee-50-01 | llms.txt index, llms-full.txt answers, case-study feed + OG image, sitemap lastmod + feed hygiene | ✓ SATISFIED | Truth 5 |
| SEO-06 | aimee-50-01 | Public-only source links feed citation; feed advertised; generated artifacts checked by test | ✓ SATISFIED | Truth 6 |
| SEO-07 | aimee-50-01 | Acceptance tests over every page with real builders; crawl recorded; no rewrite | ✓ SATISFIED | Truth 7 |

All 7 PLAN-declared IDs match REQUIREMENTS.md's Phase 50 mapping (SEO-01..07). No orphaned requirements: no other IDs map to this phase.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Covered lib/components/route set | `TODO/FIXME/XXX/TBD/PLACEHOLDER/coming soon/not implemented` | — | None | Zero matches |
| Same set | `console.log` | — | None | Zero matches |
| `lib/entities.ts:35-38`, `markdown-twin.ts:40,57,66,87`, `RelatedLinks.tsx:8` | `return null` | ℹ️ Info | None — legitimate guards (non-own host, unpublished slug, empty links), each covered by tests (unpublished twin 404, external-link rejection) | No action |

### Human Verification Required

None. All truths are code-verifiable with tests plus read-only live probes; visual/UX spot-checks were already performed by the orchestrator (hero/breather/news/realm/mobile screenshots legible, cards unobstructed). No Tavus re-provision or operator action is claimed by any must-have.

### Gaps Summary

No gaps. All 7 truths verified against the current tree with file:line evidence, all 7 PLAN artifacts and 5 key links wired, data flowing from real loaders to meta/JSON-LD/feeds/llms/twins, invalid-override and drift behaviors pinned by failing tests, and the orchestrator-observed full gates (tsc 0, eslint 0 errors, vitest 139 files/2011 tests, keyless build 243 pages, 55-URL SEO crawl, Lighthouse, responsive audit, review+security close-out with `aimee-50-REVIEW.md`/`aimee-50-SECURITY.md` SECURED) cited per assignment. Known non-gaps: news-sitemap 48 h window may legitimately be near-empty; the 39th title at 61 chars with brand suffix exceeds the 60-char derivation bound only via the documented suffix rule, not via `deriveSeoTitle`; `ompos.md` cites a `01-VERIFICATION.md` source with no URL because that file 404s on main (owner follow-up, explicitly out of scope).

---

_Verified: 2026-10-26T23:30:00Z_
_Verifier: Claude (gsd-verifier)_
