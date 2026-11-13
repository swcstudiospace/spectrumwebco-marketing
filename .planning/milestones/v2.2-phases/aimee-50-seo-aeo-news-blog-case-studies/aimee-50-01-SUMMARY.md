---
phase: aimee-50-seo-aeo-news-blog-case-studies
plan: 01
subsystem: seo
tags: [seo, aeo, json-ld, breadcrumbs, rss, sitemap, llms-txt, markdown-twin, news, blog, case-studies]
requires:
  - phase: "49"
    provides: case study page and reading flow (sections as `<section>`, `story` wrapper in components/Spine.tsx, section ids the planner requires unique)
provides:
  - Derived, bounded titles and descriptions for news and blog (editorial text untouched), with build-failing validation
  - One visible breadcrumb and one BreadcrumbList node from the same trail data
  - One `articleNode()` for post, news and case study, plus `newsMetadata`, `postMetadata` and `caseStudyMetadata`
  - Deterministic related items and a mentioned-tools block
  - `/llms.txt` as an index, `/llms-full.txt` with every FAQ answer, markdown twins for news, blog and case studies
  - Shared feed code, a case study feed and Open Graph image, sitemap `lastmod`, a 48-hour news sitemap
  - Case study source URLs for public repositories only, generated and checked SEO artifacts
  - Acceptance tests over every published page
affects: [phase-50]
actuals:
  tokens: 0
  tasks: 8
  commits: 1
tech-stack:
  added: []
  patterns: [one article node builder, one trail source for visible and structured breadcrumbs, derive-then-validate at load time, generated artifacts checked by a test, static-params route behind a rewrite]
key-files:
  created:
    - lib/seo-text.ts
    - lib/seo-text.test.ts
    - lib/article-seo.ts
    - lib/entities.ts
    - lib/entities.test.ts
    - lib/related.ts
    - lib/related.test.ts
    - lib/news.test.ts
    - lib/blog.test.ts
    - lib/seo-aeo.test.ts
    - lib/content-dates.test.ts
    - components/seo/Breadcrumbs.tsx
    - components/seo/RelatedLinks.tsx
    - components/seo/seo.css
    - lib/case-study-seo-artifacts.ts
    - lib/case-study-seo-artifacts.test.ts
    - scripts/sync-case-study-seo.ts
    - docs/case-studies/seo/schema-faceless-desk.jsonld
    - docs/case-studies/seo/schema-hypergrok-trading-desk.jsonld
    - docs/case-studies/seo/schema-programming-desk.jsonld
    - docs/case-studies/seo/schema-pumpgrok.jsonld
    - docs/case-studies/seo/schema-recruitment-desk.jsonld
    - lib/feed.ts
    - lib/feed.test.ts
    - lib/llms.ts
    - lib/markdown-twin.ts
    - lib/markdown-twin.test.ts
    - lib/xml-check.ts
    - lib/xml-check.test.ts
    - app/llms.txt/route.test.ts
    - app/llms-full.txt/route.ts
    - app/llms-full.txt/route.test.ts
    - app/md/[collection]/[slug]/route.ts
    - app/md/[collection]/[slug]/route.test.ts
    - app/sitemap.test.ts
    - app/news-sitemap.xml/route.test.ts
    - app/news-sitemap.xml/route.escaping.test.ts
    - app/news/rss.xml/route.test.ts
    - app/blog/rss.xml/route.test.ts
    - app/case-studies/rss.xml/route.ts
    - app/case-studies/rss.xml/route.test.ts
    - app/case-studies/opengraph-image.tsx
  modified:
    - lib/seo.ts
    - lib/schema.ts
    - lib/schema-case-studies.test.ts
    - lib/news.ts
    - lib/news-stage.test.ts
    - lib/blog.ts
    - lib/product-case-studies.ts
    - lib/product-case-studies.test.ts
    - lib/case-study-pdf.test.ts
    - app/news/page.tsx
    - app/news/[slug]/page.tsx
    - app/news/news-pages.test.ts
    - app/blog/page.tsx
    - app/blog/[slug]/page.tsx
    - content/news/_template.md
    - content/case-studies/hypergrok-trading-desk.md
    - content/case-studies/ompos.md
    - content/case-studies/programming-desk.md
    - content/case-studies/pumpgrok.md
    - content/case-studies/purple-team.md
    - docs/case-studies/seo/metadata-sheet.csv
    - docs/case-studies/seo/schema-organization.jsonld
    - docs/case-studies/seo/schema-autonogrammer.jsonld
    - docs/case-studies/seo/schema-ompos.jsonld
    - docs/case-studies/seo/schema-purple-team.jsonld
    - app/llms.txt/route.ts
    - app/sitemap.ts
    - app/news-sitemap.xml/route.ts
    - app/news/rss.xml/route.ts
    - app/blog/rss.xml/route.ts
    - next.config.ts
key-decisions:
  - D-01 editorial text is never edited; titles and descriptions are derived, overrides validated and documented in the news template
  - D-02 news author stays an Organization (no named reporter exists)
  - D-03 one `articleNode()` serves post, news and case study
  - D-04 one trail source feeds the visible breadcrumb and the BreadcrumbList; the trail leaves the hero flow at 900px and up
  - D-05 one `<article>` per story
  - D-06 llms.txt is an index; llms-full.txt carries the answers; twins are noindex,follow behind a rewrite
  - D-07 per-slug og:image:alt, blog citation, content rewrites and Lighthouse performance work skipped with recorded reasons
  - D-08 case study source `url` only for files verified public; artifacts generated, not hand-kept
duration: 1 day
completed: 2026-10-26
---

# Phase 50 Plan 01 Summary

Branch `feat/case-study-3d-redesign`, base HEAD `1338ff1`. Work is uncommitted; the orchestrator commits it as one commit referencing `ut-mvpaoom2-18277cf8`.

## Built

- **Derived search copy** (`lib/seo-text.ts`): `SEO_TITLE_MAX` 60, `SEO_DESCRIPTION_MIN` 120, `SEO_DESCRIPTION_MAX` 160.
  - `deriveSeoTitle` returns a title of at most 60 characters: the last clause break that fits (`CLAUSE_BREAKS`, not inside brackets or quotes, clause of at least 28 characters, no `DANGLING` last word), then the last whole words, then `hardCut` (surrogate-safe, ends with `…`). It looks at the first 61 characters only, so cost does not depend on headline length.
  - `deriveSeoDescription` joins whole summary sentences up to 160 (abbreviation-safe); short of 120 it cuts at a word boundary with `…`, or hard-cuts when there is no usable word boundary. A summary under 120 characters is returned whole.
  - `seoTitleIssue` and `seoDescriptionIssue` return the message the loaders throw. `deriveValidSeoTitle` and `deriveValidSeoDescription` make a derived value outside its bounds fail the load.
- **Loaders** (`lib/news.ts`, `lib/blog.ts`): news reads optional `seo_title` and `seo_description`, validates them and throws naming the story and field; both loaders derive through `deriveValid*` when no override is set. News and blog expose `words`, `published` and `modified` through `toStamp(value, owner)`, which throws naming the file for an unparseable date. `content/news/_template.md` documents both overrides.
- **Breadcrumbs** (`lib/seo.ts`, `components/seo/Breadcrumbs.tsx`, `components/seo/seo.css`): `HOME`, `sectionTrail`, `articleTrail`, `trailItems`, `CASE_STUDY_SECTION`, `caseStudyStamp`, `postSection`. The visible `nav` (`aria-label="Breadcrumb"`, ordered list, last item not a link) and the BreadcrumbList read the same trail. At 900px and up the trail is absolutely positioned above the eyebrow, `nowrap`, last item truncating, so hero rectangles are identical to baseline (see Deviations).
- **Article node** (`lib/schema.ts`): `articleNode()` emits `articleSection`, `wordCount`, `timeRequired` (`PT<n>M`), `speakable`, `isPartOf` inline, `about` when present, `mentions` from `findToolMentions` and `citation` only when citations exist. `postSchema`, `newsArticleSchema` and `caseStudySchema` build on it. Case study citations come only from sources with a `url`; news citations from the story's sources. Speakable selectors: `STORY_SPEAKABLE` for post and news, `CASE_STUDY_SPEAKABLE` (`.hero__title`, `.lede--wide`) for case studies.
- **Metadata** (`lib/article-seo.ts`, `lib/seo.ts`): `newsMetadata`, `postMetadata`, `caseStudyMetadata`; `pageMetadata` carries `published`, `modified`, `authors`, `tags` and `section` into Open Graph (`article:section`). A section's pages advertise that section's feed (`feedFor`); case studies keep the PDF alternate.
- **Entities and related** (`lib/entities.ts`, `lib/related.ts`, `components/seo/RelatedLinks.tsx`): `TOOL_ENTITIES` is derived from `tools.items`; `findToolMentions` ignores `<pre>`/`<code>`, counts own-page links (both quote styles) and owned prose mentions, returns registry order. `relatedNews`, `relatedPosts`, `relatedStudies` rank by shared tags, then desk or product, then newest, ties by slug.
- **Page wiring** (`app/news/page.tsx`, `app/news/[slug]/page.tsx`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`): breadcrumbs, related stories and the mentioned-tools block from the shared builders; the positional next story is replaced by related stories; each story page emits one `article` via `SpinePage`'s `story` flag.
- **Feeds and sitemaps** (`lib/feed.ts`, `lib/xml-check.ts`, three feed routes, `app/sitemap.ts`, `app/news-sitemap.xml/route.ts`): `absUrl`, `xmlUrl`, `escapeXml`, `latest`, `sectionsHtml`, `rssResponse`. Every URL and date placed in XML goes through `xmlUrl` or `escapeXml`; `]]>` is split across CDATA sections; `absolutizeHtml` rewrites `href` and `src` in both quote styles and every `srcset` candidate. `lastBuildDate` comes from the newest modified; an unparseable date throws. News feed carries summaries; blog and case study feeds carry full text in `content:encoded`. The sitemap has a real `lastmod` per entry, no `changefreq` or `priority`. The news sitemap keeps the last 48 hours and is well-formed when empty. New: `/case-studies/rss.xml` and `/case-studies` Open Graph image (`app/case-studies/opengraph-image.tsx`). `assertWellFormedXml` and `xmlValues` serve the tests.
- **Answer-engine files** (`lib/llms.ts`, `lib/markdown-twin.ts`, `app/llms.txt/route.ts`, `app/llms-full.txt/route.ts`, `app/md/[collection]/[slug]/route.ts`, `next.config.ts`): `llmsIndex` is a one-line-per-page index pointing at `/llms-full.txt`; `llmsFull` carries every FAQ including news answers with sources. `repositoryNote` emits `Repository:` only for a link the registry can produce, so a private repository yields none. `markdownTwin(collection, slug)` returns the authored body plus FAQ and sources, `null` for a slug the loaders do not publish. The route is `force-static`, `dynamicParams = false`, `generateStaticParams` from `twinSlugs`; it exports `GET` only and throws on a mismatch instead of caching a 404. It serves `text/markdown`, `X-Robots-Tag: noindex, follow` and a canonical `Link`. `next.config.ts` rewrites `/:collection(news|blog|case-studies)/:slug.md` to `/md/:collection/:slug`.
- **Case study sources and artifacts** (`lib/product-case-studies.ts`, `content/case-studies/*.md`, `lib/case-study-seo-artifacts.ts`, `scripts/sync-case-study-seo.ts`): a source accepts an optional `url` validated as `^https:\/\/\S+$`; section ids are made unique (`faq`, `faq-2`, `faq-3`) so the reading planner never sees a collision; `words` counted. `url` is set only for OmpOS, programming-desk, PumpGrok, purple-team and hypergrok-autonomous-desk files (`https://github.com/swcstudiospace/...`). `buildCaseStudySeoArtifacts` builds the metadata sheet and one JSON-LD file per study plus the organization node; `diffArtifacts` reports missing, changed and stale files; `SYNC_COMMAND` is `npx tsx scripts/sync-case-study-seo.ts`.
- **Tests:**
  - `lib/seo-text.test.ts`: boundary cases plus a seeded property test over 3000 strings (title at most 60 and a prefix of the headline).
  - `lib/seo-aeo.test.ts`: every published story, post and study through the real builders.
  - Route tests for llms.txt, llms-full.txt, md twin, sitemap, news sitemap (plus `route.escaping.test.ts`), the three feeds; `lib/feed.test.ts`, `lib/xml-check.test.ts`, `lib/markdown-twin.test.ts`, `lib/entities.test.ts`, `lib/related.test.ts`, `lib/content-dates.test.ts`, `lib/case-study-seo-artifacts.test.ts`.
  - `lib/news.test.ts` and `lib/blog.test.ts` are new; fixtures in `lib/news-stage.test.ts`, `lib/schema-case-studies.test.ts`, `lib/case-study-pdf.test.ts` and `lib/product-case-studies.test.ts` follow the new `words` field.

## Deviations

1. **Breadcrumb placement.** The first full e2e run failed three cases (paper hero clearance at 1280 and 1024, news label sweep at 1024x768) because the visible trail sat inside the hero flow. `components/seo/seo.css` now positions it absolutely above the eyebrow at 900px and up (`nowrap`, last item truncating); the orchestrator measured every hero rectangle identical to baseline to the pixel for six hero types at 1024, 1280 and 1440.
2. **Hardening wave after review** (details in `aimee-50-REVIEW.md`): derived titles and descriptions bounded for any input and enforced at load; unique case study section ids; feed `srcset` and single-quote handling; entities single-quoted hrefs; XML escaping of every URL and date; unparseable dates throw naming the file; the twin route throws instead of an unreachable 404 and exports `GET` only.
3. **Files owned by other plans.** Per the plan, the sections-as-`<section>` change lives in `components/Spine.tsx` (phase 49), `toolSchema` in `lib/schema.ts` and the README SEO notes belong to plan aimee-51-01, which also lists `lib/content.ts`; the news and blog strings in `lib/content.ts` were edited there (not listed in this plan's `files_modified`).
4. **Skipped with evidence (D-07):** per-slug `og:image:alt` (the Next 16 `alt` export is static, and per-item values would change the image URL the JSON-LD references), blog `citation`, content and H2 rewrites, Lighthouse performance work.

## Assumptions (non-blocking defaults)

- Titles and descriptions are derived, not rewritten, so no editorial text changes (D-01).
- The news author stays an Organization because no named reporter exists; the founder Person is enriched only from real site data (D-02).
- Markdown twins are `noindex,follow` and canonical to the HTML page, so they answer questions without competing in results (D-06).
- `changefreq` and `priority` are dropped from the sitemap because Google ignores them (D-06).

## Verification

Observed by the orchestrator:

- Baseline (HEAD `1338ff1`, 55 URLs: 3 indexes, 39 news, 5 blog, 8 case studies): Lighthouse SEO 100 and accessibility 100 on every run; news descriptions 230-442 characters (0 of 39 in range); 30 of 39 news titles over 60; no news answers in llms.txt (about 218 Q&As missing); no visible breadcrumbs on news or blog; no `wordCount`, `timeRequired` or `mentions`; `og:article:section` never emitted; 8-18 `<article>` elements per page.
- Snapshot crawl of the same 55 URLs after waves 2 and 3 (before the hardening wave): news titles at most 60 characters 38 of 39 (the 39th is 61 because the brand suffix fits the 62-character rule); descriptions 120-160 on 39 of 39; breadcrumbs visible on 52 of 52 articles and indexes; `wordCount`, `timeRequired`, `mentions`, `articleSection` and `og:article:section` on all; case study RSS autodiscovery 8 of 8; citation 5 of 8 (the studies with public repository sources); ISO dates with timezone 8 of 8. `/llms.txt` about 101 KB down to about 24 KB; `/llms-full.txt` about 210 KB.
- Lighthouse (lab, SwiftShader, 4x CPU throttle, very noisy shared machine), before to after: mobile performance news 49 to 37, blog 40 to 53, case study 46 to 51 (CLS 0.082 to 0.001); desktop news 71 to 90, blog 74 to 88, case study 53 to 76; accessibility 100, best-practices 96, SEO 100 on all six before and after. Three repeats of the news mobile run on baseline and final: baseline P41/48/38, final P52/47/38 (LCP 6.2/4.9/8.6 s vs 4.8/4.9/6.5 s): no regression beyond run-to-run variance.
- Pre-hardening tree: `tsc` 0, eslint 0 errors (4 pre-existing warnings), vitest 136 files and 1967 tests, full Playwright suite 136 passed and 0 failed (25.2 min).
- After hardening: `tsc` 0 and lint 0 errors re-run by the orchestrator; hardening agents verified their changes with vitest. A hook timeout on a heavily loaded machine in `lib/rigs/news-rigs.test.ts` was fixed with an explicit 60 s hook timeout. Final gate totals are recorded in `aimee-50-VERIFICATION.md`.
- Review and security: `aimee-50-REVIEW.md` and `aimee-50-SECURITY.md` (SECURED, threats_open 0).

## Follow-ups

- Lighthouse performance (LCP and TBT are gated by hydration on SwiftShader) is not addressed (D-07).
- News H2s are not question-form and the news author stays an Organization: editorial work, deferred (D-01, D-02).
- Per-slug `og:image:alt` is blocked by Next 16's static `alt` export; blog `citation` data is not provided.
- `content/case-studies/ompos.md` cites `ompos, .planning/phases/01-foundation/01-VERIFICATION.md` as a source with no `url`: the orchestrator found that file 404s on main, so no link was added. Owner: fix or replace the source.
- Known limit: Next prerendered `force-static` routes answer POST, PUT and DELETE with 200 from the response cache before method resolution (also true for any route with `generateStaticParams`); read-only static content, documented, not fixed.
- Markdown is still rendered without a sanitizer (pre-existing in `lib/blog.ts`); feeds and twins now re-emit it. Revisit if news content ever becomes machine-generated from third-party text.
- `scripts/sync-case-study-seo.ts` resolves `docs/case-studies/seo` against the working directory; run it from the repo root.
- `.claude/` and `.vitest/json/output.json` are untracked and not in `.gitignore`; the orchestrator stages by explicit path, not `git add -A`.
