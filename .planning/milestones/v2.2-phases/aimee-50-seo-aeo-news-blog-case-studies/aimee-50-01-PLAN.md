---
phase: aimee-50-seo-aeo-news-blog-case-studies
plan: aimee-50-01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/seo.ts
  - lib/seo-text.ts
  - lib/seo-text.test.ts
  - lib/article-seo.ts
  - lib/entities.ts
  - lib/entities.test.ts
  - lib/related.ts
  - lib/related.test.ts
  - lib/schema.ts
  - lib/schema-case-studies.test.ts
  - lib/news.ts
  - lib/news.test.ts
  - lib/news-stage.test.ts
  - lib/blog.ts
  - lib/blog.test.ts
  - lib/product-case-studies.ts
  - lib/product-case-studies.test.ts
  - lib/case-study-pdf.test.ts
  - lib/seo-aeo.test.ts
  - components/seo/Breadcrumbs.tsx
  - components/seo/RelatedLinks.tsx
  - components/seo/seo.css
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
  - lib/case-study-seo-artifacts.ts
  - lib/case-study-seo-artifacts.test.ts
  - scripts/sync-case-study-seo.ts
  - docs/case-studies/seo/metadata-sheet.csv
  - docs/case-studies/seo/schema-organization.jsonld
  - docs/case-studies/seo/schema-autonogrammer.jsonld
  - docs/case-studies/seo/schema-faceless-desk.jsonld
  - docs/case-studies/seo/schema-hypergrok-trading-desk.jsonld
  - docs/case-studies/seo/schema-ompos.jsonld
  - docs/case-studies/seo/schema-programming-desk.jsonld
  - docs/case-studies/seo/schema-pumpgrok.jsonld
  - docs/case-studies/seo/schema-purple-team.jsonld
  - docs/case-studies/seo/schema-recruitment-desk.jsonld
  - lib/feed.ts
  - lib/feed.test.ts
  - lib/llms.ts
  - lib/markdown-twin.ts
  - lib/markdown-twin.test.ts
  - lib/xml-check.ts
  - lib/xml-check.test.ts
  - app/llms.txt/route.ts
  - app/llms.txt/route.test.ts
  - app/llms-full.txt/route.ts
  - app/llms-full.txt/route.test.ts
  - app/md/[collection]/[slug]/route.ts
  - app/md/[collection]/[slug]/route.test.ts
  - app/sitemap.ts
  - app/sitemap.test.ts
  - app/news-sitemap.xml/route.ts
  - app/news-sitemap.xml/route.test.ts
  - app/news-sitemap.xml/route.escaping.test.ts
  - lib/content-dates.test.ts
  - app/news/rss.xml/route.ts
  - app/news/rss.xml/route.test.ts
  - app/blog/rss.xml/route.ts
  - app/blog/rss.xml/route.test.ts
  - app/case-studies/rss.xml/route.ts
  - app/case-studies/rss.xml/route.test.ts
  - app/case-studies/opengraph-image.tsx
  - next.config.ts
autonomous: true
requirements:
  - SEO-01
  - SEO-02
  - SEO-03
  - SEO-04
  - SEO-05
  - SEO-06
  - SEO-07
must_haves:
  truths:
    - All 39 news stories have a title of at most 60 characters and a description of 120 to 160 characters, derived or validated, the visible headline and summary are unchanged, and an invalid seo_title or seo_description fails the load naming the story and field, per D-01.
    - News, blog and case study pages and their indexes show a visible breadcrumb built from the same data as the BreadcrumbList JSON-LD, per D-04.
    - News, blog and case study JSON-LD come from one articleNode builder with wordCount, timeRequired, articleSection, speakable selectors that exist, citation where sources have a public URL, ISO dates with a Z offset and derived mentions of the site's tools, and Open Graph carries the section, per D-03.
    - Related stories, posts and studies are chosen by shared tags and a mentioned-tools block links the tool pages an article names, both deterministic, per SEO-04.
    - /llms.txt lists every published page once and stays an index, /llms-full.txt carries every FAQ answer including each news story's with its sources, markdown twins, the case study feed and the /case-studies image exist, and sitemap lastmod and feed hygiene gaps are closed, per D-06.
    - Case study sources link to public repository files only, private repositories get no URL, and docs/case-studies/seo is generated and checked by a test, per D-08.
    - Acceptance tests iterate every published news story, blog post and case study with the real builders, and no editorial content is rewritten, per D-01 and SEO-07.
  artifacts:
    - lib/seo-text.ts exports SEO_TITLE_MAX, SEO_DESCRIPTION_MIN, SEO_DESCRIPTION_MAX, deriveSeoTitle, deriveSeoDescription, seoTitleIssue and seoDescriptionIssue.
    - lib/article-seo.ts exports newsMetadata, postMetadata and caseStudyMetadata.
    - lib/seo.ts exports Crumb, HOME, sectionTrail, articleTrail, trailItems and the section helpers.
    - lib/entities.ts exports TOOL_ENTITIES and findToolMentions, lib/related.ts exports relatedNews, relatedPosts and relatedStudies.
    - lib/llms.ts exports llmsIndex and llmsFull, lib/markdown-twin.ts exports markdownTwin and twinSlugs.
    - lib/case-study-seo-artifacts.ts exports buildCaseStudySeoArtifacts, diffArtifacts and SYNC_COMMAND.
    - lib/seo-aeo.test.ts, app/llms.txt/route.test.ts, app/sitemap.test.ts and the other route tests hold the acceptance checks.
  key_links:
    - lib/news.ts and lib/blog.ts call deriveSeoTitle and deriveSeoDescription (lib/seo-text.ts) when a story sets no override.
    - components/seo/Breadcrumbs.tsx and the BreadcrumbList node both read sectionTrail and articleTrail in lib/seo.ts.
    - lib/schema.ts articleNode reads findToolMentions (lib/entities.ts), wordCount from the loaders and citation from CaseStudySource.url.
    - next.config.ts rewrites /:collection/:slug.md to app/md/[collection]/[slug]/route.ts, which calls markdownTwin (lib/markdown-twin.ts).
    - app/sitemap.ts and the three feed routes share absUrl and latest from lib/feed.ts.
---

<objective>
Make every news story, blog article and case study discoverable and quotable by search and answer engines through shared helper and template code, so new content inherits it, without rewriting any editorial text. Purpose: close SEO-01 through SEO-07. Status: the code is done; the final verification evidence (the before and after crawl and Lighthouse run) is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-CONTEXT.md
@lib/seo.ts
@lib/schema.ts
@lib/news.ts
@lib/blog.ts
@lib/product-case-studies.ts
@lib/content.ts
@components/JsonLd.tsx
@app/sitemap.ts
@app/llms.txt/route.ts
@next.config.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Derived titles and descriptions</name>
  <files>lib/seo-text.ts, lib/seo-text.test.ts, lib/news.ts, lib/news.test.ts, lib/blog.ts, lib/blog.test.ts, content/news/_template.md</files>
  <action>Create the pure derivation: `deriveSeoTitle` (at most 60 characters, last natural break that fits, not inside brackets or quotes, no dangling word, word-boundary fallback) and `deriveSeoDescription` (whole summary sentences up to 160, abbreviation-safe, word-boundary cut with an ellipsis when short of 120). The news loader reads optional `seo_title` and `seo_description`, validates them with `seoTitleIssue` and `seoDescriptionIssue`, throws naming the story and field, and exposes the word count the reading time comes from. The blog loader names the source a numbered footnote points to. Document the two overrides in the news template, per D-01.</action>
  <verify>
    <automated>npx vitest run lib/seo-text.test.ts lib/news.test.ts lib/blog.test.ts</automated>
  </verify>
  <done>Every story derives a fitting title and description, an explicit override is used unchanged, and an out-of-range override fails with the story and field named.</done>
</task>

<task type="auto">
  <name>Task 2: Breadcrumb trail and visible component</name>
  <files>lib/seo.ts, components/seo/Breadcrumbs.tsx, components/seo/seo.css</files>
  <action>Add `Crumb`, `HOME`, `sectionTrail`, `articleTrail` and `trailItems` to lib/seo.ts, with `pageMetadata` carrying `published`, `modified`, `authors`, `tags` and `section` into Open Graph. Build `Breadcrumbs` (a `nav` labelled Breadcrumb with an ordered list, `aria-current="page"` on the last item, long headlines wrapping inside their item). Keep the trail out of the hero flow at desktop widths so the stage clearance guarantees hold, per D-04.</action>
  <verify>
    <automated>npx vitest run app/news/news-pages.test.ts</automated>
  </verify>
  <done>The visible trail equals the declared BreadcrumbList names, and the hero clearance e2e cases pass with the trail present.</done>
</task>

<task type="auto">
  <name>Task 3: One article node, metadata builders and entity mentions</name>
  <files>lib/schema.ts, lib/article-seo.ts, lib/entities.ts, lib/entities.test.ts, lib/product-case-studies.ts, lib/product-case-studies.test.ts, lib/schema-case-studies.test.ts, lib/case-study-pdf.test.ts, lib/news-stage.test.ts</files>
  <action>Fold the post, news and case study article JSON-LD into `articleNode` (wordCount, timeRequired, articleSection, speakable scoped to existing nodes, citation, mentions, about, ISO dates with Z, inline isPartOf). Add `findToolMentions` and `TOOL_ENTITIES` with the strict matching rules (full capitalised name, never in code, never another company's product, registry order). Add `newsMetadata`, `postMetadata` and `caseStudyMetadata`. The case study loader counts `words`, accepts an optional https `url` on a source and rejects anything else. Update the test fixtures that build case study and news records for the new `words` field, per D-02, D-03 and D-08.</action>
  <verify>
    <automated>npx vitest run lib/entities.test.ts lib/product-case-studies.test.ts lib/schema-case-studies.test.ts lib/case-study-pdf.test.ts lib/news-stage.test.ts</automated>
  </verify>
  <done>All three article kinds share one node shape, citation lists only sources with a public URL, and mentions name only tools the site has a page for. `toolSchema` in lib/schema.ts is changed in plan aimee-51-01.</done>
</task>

<task type="auto">
  <name>Task 4: Related links, page wiring and section markup</name>
  <files>lib/related.ts, lib/related.test.ts, components/seo/RelatedLinks.tsx, app/news/page.tsx, app/news/[slug]/page.tsx, app/news/news-pages.test.ts, app/blog/page.tsx, app/blog/[slug]/page.tsx</files>
  <action>Rank related items deterministically (`relatedNews`, `relatedPosts`, `relatedStudies`: shared tags, then desk or product, then newest, ties by slug). Render breadcrumbs, the related block and the mentioned-tools block on the news and blog pages from the shared builders, wrap the story in one article through `SpinePage`'s `story` flag, and replace the positional next story with related stories. The sections-as-`<section>` change lives in components/Spine.tsx, which plan aimee-49-01 owns. The news page test counts chapters by `data-scene`, asserts the visible trail against the JSON-LD and asserts one `article`, per D-04, D-05 and SEO-04.</action>
  <verify>
    <automated>npx vitest run lib/related.test.ts app/news/news-pages.test.ts</automated>
  </verify>
  <done>Related results are the same whatever order the pool arrives in, and each story page emits one article.</done>
</task>

<task type="auto">
  <name>Task 5: Feeds, sitemaps and the XML check</name>
  <files>lib/feed.ts, lib/feed.test.ts, lib/xml-check.ts, lib/xml-check.test.ts, app/sitemap.ts, app/sitemap.test.ts, app/news-sitemap.xml/route.ts, app/news-sitemap.xml/route.test.ts, app/news/rss.xml/route.ts, app/news/rss.xml/route.test.ts, app/blog/rss.xml/route.ts, app/blog/rss.xml/route.test.ts, app/case-studies/rss.xml/route.ts, app/case-studies/rss.xml/route.test.ts, app/case-studies/opengraph-image.tsx</files>
  <action>Share `absUrl`, `escapeXml`, `latest`, `sectionsHtml` and `rssResponse` from lib/feed.ts across the three feeds (news summary only, blog and case studies full text in `content:encoded`, `lastBuildDate` from the newest modified). Add `assertWellFormedXml` and `xmlValues` for the tests. Rebuild the sitemap with a real `lastmod` for every entry, no `changefreq` or `priority`, each index dated by its newest entry. Add the case study feed and the /case-studies Open Graph image. The news sitemap keeps only the last 48 hours, per D-06.</action>
  <verify>
    <automated>npx vitest run lib/feed.test.ts lib/xml-check.test.ts app/sitemap.test.ts app/news-sitemap.xml/route.test.ts app/news/rss.xml/route.test.ts app/blog/rss.xml/route.test.ts app/case-studies/rss.xml/route.test.ts</automated>
  </verify>
  <done>Every feed and sitemap is well-formed for hostile titles and CDATA terminators, each article is listed once with its modified date, and no URL is duplicated.</done>
</task>

<task type="auto">
  <name>Task 6: llms.txt, llms-full.txt and markdown twins</name>
  <files>lib/llms.ts, lib/markdown-twin.ts, lib/markdown-twin.test.ts, app/llms.txt/route.ts, app/llms.txt/route.test.ts, app/llms-full.txt/route.ts, app/llms-full.txt/route.test.ts, app/md/[collection]/[slug]/route.ts, app/md/[collection]/[slug]/route.test.ts, next.config.ts</files>
  <action>`llmsIndex` lists every published page once with a one-line description and points to `/llms-full.txt`, which `llmsFull` fills with every FAQ for pages, services, products, tools, posts, case studies and news, news answers with their sources. `markdownTwin(collection, slug)` returns the authored body plus FAQ and sources as markdown, null for a slug the loaders do not publish. The route handler serves it as `text/markdown` with `noindex,follow`, and `next.config.ts` rewrites `/:collection(news|blog|case-studies)/:slug.md` to `/md/:collection/:slug`, per D-06.</action>
  <verify>
    <automated>npx vitest run lib/markdown-twin.test.ts app/llms.txt/route.test.ts app/llms-full.txt/route.test.ts app/md</automated>
  </verify>
  <done>llms.txt stays an index, llms-full.txt carries every news answer, neither file links a private repository, and an unknown slug returns no twin.</done>
</task>

<task type="auto">
  <name>Task 7: Case study sources and generated SEO artifacts</name>
  <files>content/case-studies/hypergrok-trading-desk.md, content/case-studies/ompos.md, content/case-studies/programming-desk.md, content/case-studies/pumpgrok.md, content/case-studies/purple-team.md, lib/case-study-seo-artifacts.ts, lib/case-study-seo-artifacts.test.ts, scripts/sync-case-study-seo.ts, docs/case-studies/seo/metadata-sheet.csv, docs/case-studies/seo/schema-organization.jsonld, docs/case-studies/seo/schema-autonogrammer.jsonld, docs/case-studies/seo/schema-faceless-desk.jsonld, docs/case-studies/seo/schema-hypergrok-trading-desk.jsonld, docs/case-studies/seo/schema-ompos.jsonld, docs/case-studies/seo/schema-programming-desk.jsonld, docs/case-studies/seo/schema-pumpgrok.jsonld, docs/case-studies/seo/schema-purple-team.jsonld, docs/case-studies/seo/schema-recruitment-desk.jsonld</files>
  <action>Add `url` to a source only where the file returns 200 in a PUBLIC repository (OmpOS, programming-desk, PumpGrok, purple-team, hypergrok-autonomous-desk). Build the metadata sheet and the per-study JSON-LD from the loader and `caseStudySchema` in `buildCaseStudySeoArtifacts`, regenerate with `npx tsx scripts/sync-case-study-seo.ts`, and check the committed files with `diffArtifacts` in a test that fails on missing, changed or stale files and on sheet descriptions over 160 characters, per D-08.</action>
  <verify>
    <automated>npx vitest run lib/case-study-seo-artifacts.test.ts</automated>
  </verify>
  <done>The artifacts match the loader and schema builder, each published study has one sheet row and one JSON-LD file, and no private path appears as a link or citation.</done>
</task>

<task type="auto">
  <name>Task 8: Acceptance tests over every published page</name>
  <files>lib/seo-aeo.test.ts</files>
  <action>Load the real news, blog and case study content and assert for every article: title and description fit and are unique across the site, a derived news title and description cut at a word boundary, a news summary is shown in full on the page while the snippet is shorter, the canonical is absolute, Open Graph carries article data and a section, an article advertises its own section's feed and not another's, and case studies keep the PDF alternate only, per SEO-07.</action>
  <verify>
    <automated>npx vitest run lib/seo-aeo.test.ts</automated>
  </verify>
  <done>Adding a story or study that breaks a limit fails the suite.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Story frontmatter → metadata and JSON-LD | `seo_title`, `seo_description`, headlines and summaries cross into meta tags and a JSON script |
| Markdown body → twin and feeds | Authored HTML and markdown are re-emitted as `text/markdown`, RSS and `content:encoded` |
| Case study `url` → citation and link | A repository URL becomes a link and a `citation` node |
| Slug → twin route | The request slug selects a twin |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-50-01 | Tampering | Hostile text breaking feed XML or JSON-LD | medium | mitigate | Feeds escape through `escapeXml` and keep CDATA-terminator-safe body HTML (tested through `assertWellFormedXml`); JSON-LD goes through the existing `JsonLd` serialiser |
| T-50-02 | Information disclosure | A private repository path or URL in a citation, link, llms file or twin | high | mitigate | Source `url` is set only for files verified in public repositories, the loader accepts https URLs only, and the llms route test asserts no private repository link in either file |
| T-50-03 | Tampering | Twin route reading arbitrary content by slug | medium | mitigate | `markdownTwin` resolves only slugs the loaders publish and returns null otherwise; the rewrite matches only the three collection names |
| T-50-04 | Information disclosure | Duplicate content indexed through twins | low | mitigate | Twins are served `noindex,follow` |

</threat_model>

<verification>
Run once after all tasks land:
- `npx tsc --noEmit`
- `npm run lint`
- `npx vitest run`
- `npm run test:e2e` (the hero clearance and label sweep cases cover the breadcrumb placement)
- keyless `npm run build`
- `npx tsx scripts/sync-case-study-seo.ts` leaves `docs/case-studies/seo` unchanged

A before and after crawl of the same 55 URLs with a Lighthouse run is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator. No Tavus, PAL, Convex or env write.
</verification>

<success_criteria>
SEO-01 through SEO-07 are met in code. News titles and descriptions fit, breadcrumbs are visible and equal their data, one article node carries the structured data, related links and tool mentions are derived, llms.txt, llms-full.txt, twins, the case study feed and image exist, sources link public files only, and acceptance tests iterate every published page with no editorial content rewritten.
</success_criteria>

<output>
Create `.planning/phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-01-SUMMARY.md` when done
</output>
