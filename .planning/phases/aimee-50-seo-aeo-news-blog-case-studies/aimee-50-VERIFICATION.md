---
phase: aimee-50-seo-aeo-news-blog-case-studies
verified: 2026-11-02
status: gaps_found
score: 4/5 ROADMAP success criteria verified; SC5 partial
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
  - app/news-sitemap.xml/route.escaping.test.ts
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
  - content/news (56 stories, none with draft: true, six added since a147187)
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
  - lib/own-url.ts
  - lib/own-url.test.ts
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
covered_digest: "not recomputed: this re-verification did not reproduce the v3 digest scheme"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  previous_evidence_head: a147187
  gaps_closed:
    - "N2 (post-preflight stories): the bounds run now covers the full loaded corpus at HEAD 7efb5b4; lib/seo-aeo.test.ts 22 passed, lib/news.test.ts 12 passed, including the six stories added since a147187"
    - "N7 (uncommitted seo.css change): committed; git status shows components/seo/seo.css clean at HEAD"
  gaps_remaining:
    - "G1: lib/markdown-twin.test.ts 'has a twin for every published page' exceeds its own 30000 ms cap under the parallel run (SC5, SEO-05)"
  regressions:
    - "lib/markdown-twin.test.ts full-walk test passed at a147187 and times out at its own 30000 ms cap in 2 of 2 parallel runs at HEAD 7efb5b4; it passes alone (25896 ms)"
---

# Phase 50: SEO/AEO for News, Blog and Case Studies Verification Report

**Phase Goal:** Every News story, Blog article and Case Study is optimised for search and for answer engines through shared template and helper code, so new content inherits it (ROADMAP.md Phase 50, `Type: Code`; SEO-01..07).
**Verified:** 2026-11-02 at HEAD `7efb5b4` (branch `feat/mob-closeout-2`; `3168136` is an ancestor of HEAD).
**Status:** gaps_found
**Re-verification:** Yes. This re-checks the 2026-11-01 passed report (evidence at `a147187`) against HEAD `7efb5b4`. The working tree has uncommitted changes outside this phase (`app/globals.css`, `app/news/news.css`, `lib/motion/reveal.ts`, `lib/motion/spine.ts`; untracked `.claude/`, `convex/_generated/`, `scripts/responsive-rest-contrast.mjs`). None is covered by phase 50. None was edited, staged or committed here.

## Evidence basis

Commands run (vitest only through `/tmp/gates/heavy.sh`, after `source /tmp/gates/env.sh`, with `--testTimeout=180000 --hookTimeout=180000`):

- **Run A** (23 phase 50 files in one invocation): 22 files passed. `lib/markdown-twin.test.ts` failed 1 of 6 tests: "has a twin for every published page, titled and canonicalised to its HTML page" timed out. Its reported duration was 35709 ms against its explicit 30000 ms budget. Total wall time 49.4 s.
- **Run B** (same 23 files, JSON report at `/tmp/p50-vitest-rerun.json`, outside the repo): 184 tests, 183 passed, 1 failed. The failure was the same test, "Test timed out in 30000ms".
- **Run C** (`lib/markdown-twin.test.ts` alone, verbose): 6 of 6 passed. The target test took 25896 ms; the other five took 600 to 1080 ms.
- **Per-file results, Run B:** `lib/seo-text.test.ts` 30 passed; `lib/seo-aeo.test.ts` 22; `lib/news.test.ts` 12; `lib/news-stage.test.ts` 23; `lib/blog.test.ts` 10; `lib/related.test.ts` 7; `lib/entities.test.ts` 12; `lib/schema-case-studies.test.ts` 5; `lib/feed.test.ts` 7; `lib/xml-check.test.ts` 10; `lib/own-url.test.ts` 3; `lib/case-study-seo-artifacts.test.ts` 3; `app/news/news-pages.test.ts` 5; `app/llms.txt/route.test.ts` 3; `app/llms-full.txt/route.test.ts` 5; `app/news/rss.xml/route.test.ts` 3; `app/case-studies/rss.xml/route.test.ts` 3; `app/blog/rss.xml/route.test.ts` 3; `app/sitemap.test.ts` 4; `app/news-sitemap.xml/route.test.ts` 3; `app/news-sitemap.xml/route.escaping.test.ts` 1; `app/md/[collection]/[slug]/route.test.ts` 4; `lib/markdown-twin.test.ts` 5 of 6 (the sixth is G1).
- **Sync, run once at the repo root:** `npx tsx scripts/sync-case-study-seo.ts` printed `case-study SEO artifacts: 0 written, 0 updated, 0 removed, 10 unchanged` and exited 0. `git status -- docs/case-studies/seo` is clean.
- **Diff `a147187..HEAD` over covered paths** (13 files): `lib/news.ts` (OWN_HOST helpers moved to `lib/own-url.ts`; `seoFields` unchanged), `lib/case-study-seo-artifacts.ts` (`SEO_ARTIFACT_DIR` now resolved from `import.meta.url`), `lib/markdown-twin.test.ts` (timeout raised to `30_000`), `next.config.ts` (two headers added; the twin rewrite is unchanged), `components/seo/seo.css` (`max-width: 100%` now committed), `lib/http.ts` (`origin()` changed; no covered file imports it), and six new `content/news` stories. No existing content file changed.
- **Static reads at HEAD**: cited in the sections below.
- **Not run:** `npm run test:e2e`, keyless `npm run build`, `tsc`, lint, and the full vitest suite. This re-verification was targeted to the phase 50 criteria.

## Goal Achievement

### ROADMAP Success Criteria

| # | Success criterion (ROADMAP.md Phase 50) | Status | Evidence |
|---|------------------------------------------|--------|----------|
| 1 | All news stories have a title of at most 60 characters and a description of 120 to 160 characters, derived or validated, and the visible headline is unchanged | ✓ VERIFIED (see N-a) | Bounds `lib/seo-text.ts:5-7`. Title derivation `deriveSeoTitle` `:40`, description derivation `deriveSeoDescription` `:86`, validated wrappers `deriveValidSeoTitle` and `deriveValidSeoDescription` `:115-127`. Override validation and throw naming slug and field: `lib/news.ts:83-94` (`seoFields`; `invalid(slug, "seo_title" \| "seo_description", rule)` at `:87` and `:89`). Visible H1 and lede use `item.title` and `item.summary`: `app/news/[slug]/page.tsx:69-72`. Tests: `lib/seo-aeo.test.ts` 22 passed (title 20 to 60 and description 120 to 160 for every loaded article, `:94-102`); `lib/seo-text.test.ts` 30 passed; `lib/news.test.ts` 12 passed. Corpus: `content/news` holds 57 entries including `_template.md` (56 stories), none with `draft: true`. |
| 2 | News, blog and case study pages show a visible breadcrumb that equals their BreadcrumbList data | ✓ VERIFIED | One trail source `lib/seo.ts:22-31` (`sectionTrail`, `articleTrail`, `trailItems`). Visible nav `components/seo/Breadcrumbs.tsx:7-28` (`nav[aria-label="Breadcrumb"]`, `aria-current="page"` on the last item, non-link last item). Six call sites (grep at HEAD): `app/news/page.tsx:41`, `app/news/[slug]/page.tsx:107`, `app/blog/page.tsx:30`, `app/blog/[slug]/page.tsx:84`, `app/case-studies/page.tsx:41`, `app/case-studies/[slug]/page.tsx:130`. BreadcrumbList from the same `Crumb[]`: `lib/schema.ts:99-112` (`crumbs`), passed at `:147`, `:420`, `:474`, `:503`, `:527`, `:562`. Tests: `app/news/news-pages.test.ts` 5 passed (rendered trail equals JSON-LD); `lib/seo-aeo.test.ts` 22 passed. |
| 3 | News, blog and case study JSON-LD come from one article node builder with wordCount, timeRequired, articleSection, speakable, citation where sources exist, and derived mentions of the site's tools | ✓ VERIFIED | Single builder `lib/schema.ts:349-378` (`articleNode`): `mentions` from `findToolMentions` `:351`; `articleSection` `:365`; `wordCount` `:367`; `timeRequired` `:368`; `speakable` `:372`; conditional `about` `:373`, `mentions` `:374`, `citation` `:375`. Three callers: `BlogPosting` `:401`, `NewsArticle` `:481`, `Article` (case study) `:534`. Citations only from sources with a URL: news `:499` (`lib/news.ts` `toSources` rejects any non-`https?://` URL, `:71`); case studies `:551` (`flatMap` keeps `url` only). Case study source `url` is https-only and optional: `lib/product-case-studies.ts:73`. Tests: `lib/schema-case-studies.test.ts` 5 passed; `lib/entities.test.ts` 12 passed; `lib/related.test.ts` 7 passed; `lib/blog.test.ts` 10 passed. |
| 4 | `/llms.txt` is a concise index and `/llms-full.txt` carries every FAQ answer including each news story's; the case study feed and its image exist; sitemap and feed hygiene gaps are closed | ✓ VERIFIED (see N-b) | Index `lib/llms.ts:42-83`: news one line per story `:71-74`, sitemap line `:80`, case study line with feed `:59-64`. Full text `lib/llms.ts:86` with `faqBlock` `:16` used for services `:99` and products `:112`, plus news summaries and sources. Route tests: `app/llms.txt/route.test.ts` 3 passed (includes the private-repository guard, `:46-49`); `app/llms-full.txt/route.test.ts` 5 passed. Case study feed `app/case-studies/rss.xml/route.ts` present and advertised via `lib/seo.ts:64-69` (`feedFor`) and `pageMetadata` alternates `:83`; `app/case-studies/rss.xml/route.test.ts` 3 passed. Case study image `app/case-studies/opengraph-image.tsx` present (`ogImage`, title "Product case studies"). Sitemap `app/sitemap.ts:63` (`lastModified` from data, `changefreq`/`priority` absent per the comment at `:18`); `app/sitemap.test.ts` 4 passed; `app/news-sitemap.xml/route.test.ts` 3 passed and `route.escaping.test.ts` 1 passed. |
| 5 | Acceptance tests iterate every published page, and a before and after crawl plus Lighthouse run is recorded in the phase summary | ◐ PARTIAL (see G1) | Acceptance suites iterate the real loaders: `lib/seo-aeo.test.ts` 22 passed (loads at least 30 news stories, the blog posts and the case studies, `:86-92`); `app/news/news-pages.test.ts` 5 passed. The twin walk, `lib/markdown-twin.test.ts` "has a twin for every published page", iterates every twin slug and fails its own 30000 ms cap under the parallel run (Runs A and B); it passes alone (Run C). Before and after records are present in `aimee-50-01-SUMMARY.md` Verification section (baseline, snapshot crawl after waves 2 and 3, Lighthouse before and after on six runs). This re-verification did not re-crawl or re-run Lighthouse. |

**Score:** 4 of 5 ROADMAP success criteria verified. SC5 is partial: its assertions pass, but one of its acceptance tests does not pass reliably under the parallel run.

### Requirements Coverage (REQUIREMENTS.md SEO-01..07, all mapped to Phase 50)

| Requirement | Status | Evidence |
|-------------|--------|----------|
| SEO-01 | ✓ SATISFIED | SC1 evidence; `lib/seo-text.ts:5-7`, `lib/news.ts:83-94`; `lib/seo-aeo.test.ts` 22 passed; `lib/news.test.ts` 12 passed. Latent edge in N-a. |
| SEO-02 | ✓ SATISFIED | SC2 evidence; `lib/seo.ts:22-31`, `components/seo/Breadcrumbs.tsx:7-28`; `app/news/news-pages.test.ts` 5 passed. |
| SEO-03 | ✓ SATISFIED | SC3 evidence; `lib/schema.ts:349-378`, `lib/seo.ts:77-96` (OG `section` and `publishedTime`). |
| SEO-04 | ✓ SATISFIED | `lib/related.ts` 7 passed; `lib/entities.ts` 12 passed; `components/seo/RelatedLinks.tsx` used by news, blog and case study pages. |
| SEO-05 | ◐ PARTIAL | Twin rewrite intact at `next.config.ts:26` (`/:collection(news\|blog\|case-studies)/:slug.md`); `app/md/[collection]/[slug]/route.ts:27` sends `X-Robots-Tag: noindex, follow`; `app/md/[collection]/[slug]/route.test.ts` 4 passed; `lib/markdown-twin.test.ts` 5 of 6 pass, and the full-walk test is G1. |
| SEO-06 | ✓ SATISFIED | Public-only source links: `lib/product-case-studies.ts:9-10` (type comment) and `:73` (https-only `url`); `lib/case-study-seo-artifacts.test.ts` 3 passed (drift check and metadata sheet); `app/llms.txt/route.test.ts` 3 passed (private-repository guard). Sync run: 10 unchanged. |
| SEO-07 | ✓ SATISFIED (assertions); G1 applies | Acceptance suites iterate real content (SC5). No editorial content changed since `a147187`: the diff adds six new `content/news` files and changes none. |

All seven IDs match the Phase 50 rows of REQUIREMENTS.md. No orphaned requirements.

### Notes and gaps

- **G1 — gap (test timing, SC5 and SEO-05).** `lib/markdown-twin.test.ts` "has a twin for every published page" sets its own budget at `30_000` (added at HEAD). An explicit per-test timeout overrides the CLI `--testTimeout=180000`, so the requested budget has no effect on this test. Measured: 35709 ms and a 30000 ms timeout under the parallel run (Runs A and B, reproduced); 25896 ms alone (Run C). The assertions were not reached as failures. The file's comment says the walk takes "about 3 s locally", which does not match the 25.9 s measured here. Resolving this requires either a larger budget or a faster walk. This lane does not edit product or test code, so the owner or the test lane must decide. Until then the suite is not reliably green under the prescribed run.
- **N-a — latent description-bound edge.** `deriveSeoDescription` returns a summary shorter than 120 characters whole (`lib/seo-text.ts:84-85`), and `derivedDescriptionIssue` (`:110-113`) relaxes the floor for such summaries. The loader therefore accepts a short derived description, which contradicts D-01's "120 to 160". No current story hits this: `lib/seo-aeo.test.ts:99` requires at least 120 for every article and passes. A future short-summary story would fail only the acceptance suite, not the loader. Owner decision: pad the rule, or accept the exception and document it in D-01.
- **N1 — stale count in ROADMAP SC1.** "All 39 news stories" is the baseline count. `content/news` now holds 56 stories (57 entries including `_template.md`). The loader checks every story, so the criterion holds as worded. The owner should update the ROADMAP count; not edited here.
- **N2 — rendered `<title>` wording (carried).** `fullTitle` (`lib/seo.ts:55-57`) appends ` — ${site.brand}` (`SUFFIX`, `lib/seo.ts:4`) only when the result fits `MAX_TITLE = 62` (`lib/seo.ts:5`); otherwise the bare title is rendered. The 60-character bound applies to `seo_title` itself, so the rendered `<title>` can differ from the bounded value. The owner decides the wording.
- **N3 — after-crawl timing (carried).** The "after" crawl is the snapshot taken after waves 2 and 3, before the hardening wave (`aimee-50-01-SUMMARY.md` Verification). No post-hardening crawl is recorded.
- **N4 — blog body edits in the landing commit (carried).** `content/blog/introducing-spectrum-web-co.md` and `content/blog/cowork-applications.md` changed in `914669a` to add Realm. This is phase 51 content. Owner or phase 51 verifier to confirm.
- **N5 — test fixtures (carried).** `TBD` matches in `lib/news.test.ts`, `lib/feed.test.ts` and `lib/blog.test.ts` are invalid-date fixtures, not debt markers. `lib/product-case-studies.ts` `BANNED` is a content guard.
- **N6 — `next.config.ts` changed since the security audit.** Since `a147187`, `next.config.ts` gained a `Strict-Transport-Security` header and a `Permissions-Policy` header in the global headers block (diff `+3`). The twin rewrite at `:26` is intact. The phase-50 SECURED audit did not review these lines. Carry to the phase 53–57 security verification.
- **N7 — `components/seo/seo.css` closed.** The `max-width: 100%` change that the previous report listed as uncommitted is now committed at HEAD; `git status` shows the file clean.
- **N8 — `lib/http.ts` `origin()` change (SEC-15): no phase 50 dependency.** `origin()` now uses the canonical site URL in production when `NEXT_PUBLIC_SITE_URL` is unset. No phase 50 file imports `lib/http`; the only importers are newsletter and auth routes outside this phase. Phase 50 absolute URLs come from `site.url` (`lib/content.ts:18`) through `absUrl` (`lib/feed.ts:5`) and `pageMetadata` (`lib/seo.ts:79`), so no phase 50 claim depends on `origin()`, the sitemap origin, or the canonical URL source it changed. Verified at HEAD by grep and by the Run B results.
- **N9 — `isOwnUrl` moved (no stale importers).** `lib/news.ts` no longer exports `isOwnUrl`; the host helpers now live in `lib/own-url.ts`. `components/news/XPostCard.tsx` imports from `@/lib/own-url`. No file imports `isOwnUrl` from `lib/news`. `lib/own-url.test.ts` 3 passed.
- **N10 — case study artifact directory (changed; partly verified).** `SEO_ARTIFACT_DIR` now resolves from `import.meta.url` (`lib/case-study-seo-artifacts.ts`). Only `lib/case-study-seo-artifacts.test.ts` and `scripts/sync-case-study-seo.ts` import the module. The drift check passes (3 passed) and the sync script run at the repo root reports 10 unchanged. Not verified here: that the script writes to the same directory from another working directory, which the code comment claims.
- **N11 — case study OG image has no unit test (carried).** `app/case-studies/opengraph-image.tsx` exists and delegates to `ogImage`; no test in the log exercises it.
- **N12 — security verdict carried, not re-audited.** `aimee-50-SECURITY.md` is SECURED for the `1338ff1` tree (11 of 11 threats closed; 9 mitigated, 2 accepted). Changes since are listed in N6, N8 and N10. The verdict is carried, not re-audited.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/seo-text.ts` | SEO bounds; derive and validate exports | ✓ VERIFIED | `:5-7`, `:40`, `:86`, `:99-127` (N-a at `:84-85`, `:110-113`) |
| `lib/news.ts`, `lib/blog.ts` | Validate overrides, derive on load | ✓ VERIFIED | `lib/news.ts:83-94`; `lib/blog.ts:112-113` (blog derivation unchanged since a147187) |
| `lib/seo.ts` | Trails, section helpers, metadata | ✓ VERIFIED | `:13-31`, `:64-69`, `:77-106` |
| `lib/article-seo.ts` | newsMetadata, postMetadata, caseStudyMetadata | ✓ VERIFIED | Imported by the article pages (`app/news/[slug]/page.tsx`, `app/blog/[slug]/page.tsx`, `app/case-studies/[slug]/page.tsx`) |
| `lib/schema.ts` | Single articleNode builder; BreadcrumbList | ✓ VERIFIED | `:99-112`, `:349-378` |
| `lib/entities.ts`, `lib/related.ts` | Tool mentions; related ranking | ✓ VERIFIED | `lib/entities.ts:48` (`findToolMentions`); tests 12 and 7 passed |
| `lib/llms.ts`, `lib/markdown-twin.ts` | Index, full text, twins | ✓ VERIFIED | `lib/llms.ts:42,86`; `lib/markdown-twin.ts` (route test 4 passed; full-walk test G1) |
| `lib/case-study-seo-artifacts.ts` | Generated artifacts and drift check | ✓ VERIFIED | Drift test 3 passed; sync run 10 unchanged (N10) |
| `app/case-studies/opengraph-image.tsx`, `app/case-studies/rss.xml/route.ts` | Case study image and feed | ✓ VERIFIED (image has no test, N11) | Both present; feed test 3 passed |
| `components/seo/Breadcrumbs.tsx`, `components/seo/RelatedLinks.tsx` | Visible nav and related block | ✓ VERIFIED | `Breadcrumbs.tsx:7-28`; used by all six pages |
| `components/seo/seo.css` | Breadcrumb layout, hero trail truncation | ✓ VERIFIED | Committed at HEAD; N7 |
| `docs/case-studies/seo/*` | Generated SEO artifacts | ✓ VERIFIED | Drift test 3 passed; sync run 0 written, 10 unchanged; tree clean |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `lib/news.ts`, `lib/blog.ts` | `lib/seo-text.ts` | derive/validate on load | ✓ WIRED | `lib/news.ts:83-94`; `lib/blog.ts:112-113` |
| Breadcrumbs and BreadcrumbList | `lib/seo.ts` trails | `sectionTrail`/`articleTrail`/`trailItems` | ✓ WIRED | Six call sites; `lib/schema.ts:99-112`; `news-pages` 5 passed |
| `articleNode` | `lib/entities.ts`, `CaseStudySource.url` | `findToolMentions`, `words`, citation | ✓ WIRED | `lib/schema.ts:351,367,374-375,551` |
| `next.config.ts` rewrite | `app/md/[collection]/[slug]/route.ts` | `/:collection/:slug.md` → `/md/...` | ✓ WIRED | `next.config.ts:26`; route test 4 passed |
| `app/sitemap.ts`, feed routes | `lib/feed.ts` | `absUrl`, `xmlUrl`, `escapeXml` | ✓ WIRED | `lib/feed.ts:5,7,11`; `app/news-sitemap.xml/route.ts` |
| Article pages | `lib/article-seo.ts` | metadata builders | ✓ WIRED | `app/news/[slug]/page.tsx`, `app/blog/[slug]/page.tsx`, `app/case-studies/[slug]/page.tsx` |
| Phase 50 absolute URLs | `site.url` (not `origin()`) | `absUrl` and `pageMetadata` | ✓ WIRED | `lib/content.ts:18`, `lib/feed.ts:5`, `lib/seo.ts:79`; no phase 50 import of `lib/http` (N8) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| News H1 and summary | `item.title`, `item.summary` | `getNews()` frontmatter (`lib/news.ts`) | ✓ Real | ✓ FLOWING |
| Metadata title and description | `seoTitle`, `seoDescription` | Validated override or derived from headline and summary | ✓ Real, bounded | ✓ FLOWING |
| BreadcrumbList | `articleTrail(...)` | Same trail as the visible nav | ✓ Real, equality-tested | ✓ FLOWING |
| `mentions`, `citation` | `findToolMentions(content)`, `sources[].url` | Article body and frontmatter | ✓ Real, empty omitted | ✓ FLOWING |
| `/llms.txt`, `/llms-full.txt`, twins | `getNews()`, `getPosts()`, `getProductCaseStudies()` | Real loaders | ✓ Real; unpublished slug returns null | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Acceptance suite over real content | `vitest run lib/seo-aeo.test.ts` (Run B) | 22 passed | ✓ PASS |
| Breadcrumb renders its BreadcrumbList | `vitest run app/news/news-pages.test.ts` (Run B) | 5 passed | ✓ PASS |
| Feeds, sitemaps, llms, twin route | route and feed tests (Run B) | All 22 other files passed | ✓ PASS |
| Markdown twin full walk | `vitest run lib/markdown-twin.test.ts` alone (Run C) | 6 passed; target test 25896 ms | ◐ PASS, near cap |
| Markdown twin full walk in parallel run | 23-file invocation (Runs A, B) | Timed out at 30000 ms, twice | ✗ FAIL (G1) |
| Sync artifacts unchanged | `npx tsx scripts/sync-case-study-seo.ts` | 0 written, 0 updated, 0 removed, 10 unchanged; exit 0 | ✓ PASS |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/markdown-twin.test.ts` | 18-19 | Comment "about 3 s locally" against measured 25.9 s; explicit `30_000` budget | ⚠️ Warning | Root of G1; the comment understates the runtime |
| `lib/seo-text.ts` | 84-85, 110-113 | Summaries under 120 characters returned whole; floor relaxed | ⚠️ Warning | N-a: contradicts D-01's 120 to 160 for such summaries |
| Covered product files | — | `TODO`/`FIXME`/`XXX`/`TBD`/`HACK`/`PLACEHOLDER` | None | No matches in product code; test fixtures only (N5) |
| `lib/entities.ts`, `lib/markdown-twin.ts`, `components/seo/RelatedLinks.tsx` | `return null` | Guards | ℹ️ Info | Legitimate: non-own host, unpublished slug, empty list |

### Security

`aimee-50-SECURITY.md`: **SECURED** for the `1338ff1` tree, `threats_open: 0`, ASVS 1, `block_on: high`, 11 of 11 threats closed. Changes since then are in N6 (`next.config.ts` headers, unreviewed by the phase 50 audit), N8 (`lib/http.ts`, no phase 50 dependency), and N10 (artifact directory resolution). The verdict is carried, not re-audited.

### Human Verification Required

None for Phase 50 code criteria. Owner-live items (Tavus, live provider sends, device checks) belong to phases 39, 40 and 41. The before and after crawl and Lighthouse numbers are recorded in the SUMMARY and were not re-measured here.

### Gaps Summary

One gap blocks a clean `passed`: **G1**. The markdown-twin full-walk acceptance test ("has a twin for every published page") exceeds its own 30000 ms budget under the parallel phase 50 run, reproduced in two of two runs. It passes alone at 25896 ms, and its assertions were not reached as failures. Fix options (a larger budget or a faster walk) are in the test lane, and no product or test code was edited here.

Open follow-ups, not gaps: N-a (short-summary description edge, owner decision), N1 (ROADMAP "39" count), N2 (rendered title suffix wording), N3 (no post-hardening crawl), N4 (phase 51 blog edits), N6 (`next.config.ts` headers for the phase 53–57 security verification), N10 (sync run from other working directories), N11 (case study OG image has no unit test).

---

_Verified: 2026-11-02_
_Verifier: Claude (gsd-verifier, re-verification at HEAD 7efb5b4)_
