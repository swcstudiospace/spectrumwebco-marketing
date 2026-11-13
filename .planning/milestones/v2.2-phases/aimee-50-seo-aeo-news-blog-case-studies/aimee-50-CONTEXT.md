# Phase 50: SEO/AEO for News, Blog and Case Studies - Context

**Gathered:** 2026-10-26
**Status:** Code done; final verification evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss) and curated by the orchestrator from the owner's request and a measured crawl and Lighthouse audit of 55 URLs. Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that already ships.

<domain>
## Phase Boundary

Owner request (2026-10-26): "We need to optimise those pages for SEO/AEO all of our News pages and all of our BLog articles and all of our Case Studies. SEO/AEO optimised please."

Baseline (HEAD 1338ff1, production build served read-only from a worktree; 55 URLs: 3 indexes, 39 news stories, 5 blog posts, 8 case studies):
- Lighthouse SEO 100 and accessibility 100 on every run, so the gaps were structural.
- News descriptions 230-442 characters (0 of 39 in range); 30 of 39 news titles over 60 characters.
- No news answers in llms.txt (about 218 Q&As missing).
- No visible breadcrumbs on news or blog; no wordCount, timeRequired or mentions anywhere; og:article:section never emitted.
- No /case-studies Open Graph image; case study pages lacked RSS autodiscovery; case study sources were plain text.
- 8-18 `<article>` elements per page.

Close SEO-01 through SEO-07.

In scope: derived titles and descriptions, the visible breadcrumb, one article node builder for post, news and case study, entity mentions and related links, the answer-engine endpoints (`/llms.txt`, `/llms-full.txt`, markdown twins), feeds and sitemaps, the case study feed and Open Graph image, case study source links and the generated SEO artifacts, and acceptance tests over every published page. Planning records for this phase.

Out of scope: any rewrite of editorial content (D-01); Lighthouse performance work (D-07); the case study chapter flow (phase 49, whose page file this phase also touches for metadata); the news and blog look and stage; any Tavus, PAL, Convex or env write.

</domain>

<decisions>
## Implementation Decisions

### Editorial content is never edited

- **D-01 [orchestrator]:** Titles and descriptions are derived deterministically, never hand-rewritten, by `lib/seo-text.ts`: a title of at most 60 characters cut at the last natural clause break that fits (never inside brackets or quotes, never ending on a dangling word), and a description of 120 to 160 characters built from whole summary sentences, with a word-boundary cut and an ellipsis only when whole sentences fall short. A story may override with `seo_title` and `seo_description` in its frontmatter; overrides are validated against the same limits, an invalid one fails the load naming the story and field, and `content/news/_template.md` documents both. No FAQ or H2 is rewritten and no story is edited. The visible headline and summary stay as written.

### Structured data

- **D-02 [orchestrator]:** The news author stays an Organization because no named reporter exists. The founder Person is enriched only from real site data.

- **D-03 [orchestrator]:** One `articleNode()` builder in `lib/schema.ts` serves posts, news and case studies: `wordCount`, `timeRequired`, `articleSection`, `speakable` selectors scoped to nodes that exist in the page, `citation` when sources have a public URL, `mentions` of the site's own tools through `lib/entities.ts`, `about`, dates in one ISO form with a `Z` offset, and `isPartOf` inline. Open Graph carries `article:section` through `pageMetadata` in `lib/seo.ts`. The per-kind metadata builders are `newsMetadata`, `postMetadata` and `caseStudyMetadata` in `lib/article-seo.ts`.

- **D-04 [orchestrator]:** One source for breadcrumbs: `sectionTrail` and `articleTrail` in `lib/seo.ts` feed both the visible `components/seo/Breadcrumbs.tsx` and the BreadcrumbList JSON-LD, so the two cannot disagree. At desktop widths the breadcrumb sits out of the hero flow so the rig-clearance guarantees from phases 47 and 48 hold (the first full e2e run failed three hero and label-sweep cases with the trail inside the hero; the fix is in `components/seo/seo.css`).

- **D-05 [orchestrator]:** `Chapter` and `IntroChapter` render `<section>` and `SpinePage`'s `story` flag wraps one `<article>`, so a parser sees one document per story instead of 8-18. The news page test counts sections by `data-scene`.

### Answer engines and feeds

- **D-06 [orchestrator]:** `/llms.txt` is a concise index of every published page (about 101 KB down to about 24 KB), and `/llms-full.txt` (about 210 KB) carries every FAQ answer including about 218 news answers with their sources. Markdown twins at `/news/<slug>.md`, `/blog/<slug>.md` and `/case-studies/<slug>.md` come from `lib/markdown-twin.ts` through a `next.config.ts` rewrite to `app/md/[collection]/[slug]` (a route handler cannot share a segment with a page), served `noindex,follow`. Added: the case study feed `/case-studies/rss.xml`, the `/case-studies` Open Graph image, sitemap `lastmod` equal to each page's modified date with `changefreq` and `priority` dropped (Google ignores them), and feed hygiene (`lastBuildDate` from the newest modified, well-formed XML checked by `lib/xml-check.ts`). Related links are by shared tags (`lib/related.ts`), replacing the positional next story.

### Skipped with evidence

- **D-07 [orchestrator]:** Not done, each for a recorded reason: per-slug `og:image:alt` (the Next 16 `alt` export is static, and per-item alternatives would change the image URL the JSON-LD references); blog `citation`; content and H2 rewrites (D-01); Lighthouse performance work (LCP and TBT are gated by hydration, a separate effort).

### Case study sources and artifacts

- **D-08 [orchestrator]:** Case study `sources` gain an optional `url`, set only for files verified to return 200 in PUBLIC repositories (OmpOS, programming-desk, PumpGrok, purple-team, hypergrok-autonomous-desk); private repositories get none, so no private path is ever cited or linked. The loader validates `url` as https. `docs/case-studies/seo/*` is now generated by `scripts/sync-case-study-seo.ts` from `lib/case-study-seo-artifacts.ts` and checked by `lib/case-study-seo-artifacts.test.ts` instead of hand-kept.

### Claude's Discretion

Clause-break heuristics inside D-01, the entity matching rules in `lib/entities.ts` (full name only, capitalised, never in code, never another company's product), and the sitemap and feed shapes inside D-06.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/seo.ts`: `pageMetadata({ title, description, path, type, absolute, noindex, published, modified, authors, tags, section })`, `HOME`, `Crumb`, `sectionTrail`, `articleTrail`, `trailItems`, `CASE_STUDY_SECTION`, `caseStudyStamp`, `postSection`.
- `lib/schema.ts`: `postSchema`, `newsArticleSchema`, `caseStudySchema` and the internal `articleNode`.
- `lib/content.ts`: `tools.items` (the entity table behind `TOOL_ENTITIES`), the `news` and `blog` blocks.
- `lib/news.ts` and `lib/blog.ts`: loaders; `lib/product-case-studies.ts`: the case study loader with `words` and `sources[].url`.
- `components/JsonLd.tsx` renders the graph.
- `lib/feed.ts`: `absUrl`, `escapeXml`, `latest`, `sectionsHtml`, `rssResponse`.

### Integration Points
- Pages: `app/news/page.tsx`, `app/news/[slug]/page.tsx`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, and the case study pages (wired in phase 49).
- Endpoints: `app/llms.txt/route.ts`, `app/llms-full.txt/route.ts`, `app/md/[collection]/[slug]/route.ts`, `app/sitemap.ts`, `app/news-sitemap.xml/route.ts`, `app/news/rss.xml/route.ts`, `app/blog/rss.xml/route.ts`, `app/case-studies/rss.xml/route.ts`, `app/case-studies/opengraph-image.tsx`.
- `next.config.ts` holds the `.md` rewrite.
- `scripts/sync-case-study-seo.ts` regenerates `docs/case-studies/seo/`.

### Measured results (snapshot crawl of the same 55 URLs after waves 2 and 3)
- News titles at most 60 characters: 38 of 39 (the 39th is 61 because the brand suffix fits the 62-character rule); descriptions 120-160: 39 of 39.
- Breadcrumbs visible on 52 of 52 articles and indexes; wordCount, timeRequired, mentions and articleSection on all; og:article:section on all.
- Case study RSS autodiscovery 8 of 8, citation 5 of 8 (the studies with public repository sources), ISO dates with timezone 8 of 8.

</code_context>

<specifics>
## Specific Ideas

- Limits: `SEO_TITLE_MAX = 60`, `SEO_DESCRIPTION_MIN = 120`, `SEO_DESCRIPTION_MAX = 160`; `seoTitleIssue` and `seoDescriptionIssue` return the message the loader throws.
- `TWIN_COLLECTIONS = ["news", "blog", "case-studies"]`; `twinSlugs(collection)` and `markdownTwin(collection, slug)` return null for a slug the loaders do not publish.
- Case study speakable selectors: `.hero__title` and `.lede--wide`.
- Regenerate artifacts with `npx tsx scripts/sync-case-study-seo.ts` (`SYNC_COMMAND`).
- README.md carries the SEO notes (`/llms.txt`, feeds, news sitemap window, markdown twins); it is listed in plan aimee-51-01 which owns the file. `lib/content.ts` news and blog strings are edited there too.

</specifics>

<deferred>
## Deferred Ideas

- Per-slug `og:image:alt`: blocked by Next 16, where `alt` is a static export (D-07).
- News question-form H2s and FAQ additions: they need editorial work, and D-01 forbids rewriting content here.
- A named reporter or author profile for news (D-02).
- Blog `citation` data.
- Performance work on LCP and TBT (hydration-gated).

</deferred>

---

*Phase: 50-seo-aeo-news-blog-case-studies*
*Context gathered: 2026-10-26*
