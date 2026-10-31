---
phase: aimee-50-seo-aeo-news-blog-case-studies
verified: 2026-10-31T11:23:39Z
status: passed
score: 5/5 must-haves verified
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
covered_digest: "v3:sha256:9ef6e87d254e0dedc0d39aac2db41fc2bb673d0d6706e336612de045b2c67038"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 7/7
  previous_covered_digest: "v3:sha256:295278f23cbf22865f1f43896ccf8a581c82dbd7b77f4d3928672ed9b969fdc4"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 50: SEO/AEO for News, Blog and Case Studies Verification Report

**Phase Goal:** Every News story, Blog article and Case Study is optimised for search and for answer engines through shared template and helper code, so new content inherits it (ROADMAP.md Phase 50, `Type: Code`; SEO-01..07).
**Verified:** 2026-10-31T11:23:39Z
**Status:** passed
**Re-verification:** Yes — refresh of the 2026-10-26 passed report against HEAD `dea6f92`. The prior report had no `gaps:` section, so every check was re-run from source, not carried forward.

Evidence basis: current source at `dea6f92`; the post-review preflight log `local://ut-mvvqwxsa-84f89805-post-review-preflight.log` (196 files, 4032 tests passed, lint 0 errors, tsc pass); `aimee-50-01-SUMMARY.md` for crawl and Lighthouse records; `aimee-50-SECURITY.md` for the security verdict. No tests, builds, or preflight were run by this verifier. "log `:N`" means a line of that preflight log. Owner-live items belong to phases 39, 40 and 41 and are not acceptance criteria here.

## Goal Achievement

### ROADMAP Success Criteria

| # | Success criterion (ROADMAP.md Phase 50) | Status | Evidence |
|---|------------------------------------------|--------|----------|
| 1 | All news stories have a title of at most 60 characters and a description of 120 to 160 characters, derived or validated, and the visible headline is unchanged | ✓ VERIFIED | Bounds `lib/seo-text.ts:5-7`; derivation with postconditions `deriveSeoTitle` `:40`, `deriveSeoDescription` `:86`, `deriveValidSeoTitle/Description` `:115-122`. Override validation and throw on failure `lib/news.ts:93-108` (`seoFields`); blog derivation `lib/blog.ts:112-113`. Visible H1 and summary use `item.title`/`item.summary`, not seo fields: `app/news/[slug]/page.tsx:69-71`. seo fields reach only metadata: `lib/article-seo.ts:10-20`. Tests: `lib/seo-aeo.test.ts` 22 passed (log `:1238`), iterating real loaders `:86-93`, title 20–60 and description 120–160 for every article `:94-103`, visible headline keeps the seo title as its prefix `:117,:122`; `lib/seo-text.test.ts` 30 passed (log `:455`); `lib/news.test.ts` 12 passed (log `:1342`); `app/news/news-pages.test.ts` 5 passed (log `:1235`). See notes N1 and N2. |
| 2 | News, blog and case study pages show a visible breadcrumb that equals their BreadcrumbList data | ✓ VERIFIED | One trail source `lib/seo.ts:22-31` (`sectionTrail`, `articleTrail`, `trailItems`). Visible nav component `components/seo/Breadcrumbs.tsx:6-30` (`nav[aria-label=Breadcrumb]`, `aria-current` on last item). Six call sites: `app/news/[slug]/page.tsx:107`, `app/blog/[slug]/page.tsx:84`, `app/case-studies/[slug]/page.tsx:130`, `app/news/page.tsx:41`, `app/blog/page.tsx:30`, `app/case-studies/page.tsx:41`. BreadcrumbList from the same `Crumb[]`: `lib/schema.ts:100-112` (`crumbs`), linked from the article node `lib/schema.ts:358`. Equality test `lib/seo-aeo.test.ts:307-322` (`is contiguous, absolute, ends on the article and equals the visible trail`), passed in log `:1238`; `app/news/news-pages.test.ts:67` passed (log `:1235`). |
| 3 | News, blog and case study JSON-LD come from one article node builder with wordCount, timeRequired, articleSection, speakable, citation where sources exist, and derived mentions of the site's tools | ✓ VERIFIED | Single builder `lib/schema.ts:349-375` (`articleNode`): `mentions` source `findToolMentions` `:351`, `articleSection` `:365`, `wordCount` `:367`, `timeRequired` `:368`, `speakable` `:372`, conditional `mentions` `:374`, `citation` `:375`. Three callers: blog `lib/schema.ts:401` (BlogPosting), news `:481` (NewsArticle), case study `:534` (Article). Citations only from sources with a URL: news `lib/schema.ts:499` (every news source carries a URL), case studies `lib/schema.ts:551` (`flatMap` keeps `url` only); type rule `lib/product-case-studies.ts:9-10,73`. Speakable selectors exist in the markup: lists `lib/schema.ts:322-323`; `.hero__title` `components/Spine.tsx:46` inside `IntroChapter` (`.chapter--intro` `components/Spine.tsx:41`); `.lede` `app/news/[slug]/page.tsx:71`, `app/blog/[slug]/page.tsx:58`; `.lede--wide` `app/case-studies/[slug]/page.tsx:122`. Tests: `lib/seo-aeo.test.ts:185` (one node per type), `:203-206` (ISO dates), `:239-244` (speakable scoping; static list check, DOM presence checked by grep here), all passed in log `:1238`. |
| 4 | `/llms.txt` is a concise index and `/llms-full.txt` carries every FAQ answer including each news story's; the case study feed and its image exist; sitemap and feed hygiene gaps are closed | ✓ VERIFIED | Index `lib/llms.ts:42`: news one line per story `:73-74`, sitemaps line `:80`. Full text `lib/llms.ts:86`, news summaries and numbered sources `:148-150`. Case study feed `app/case-studies/rss.xml/route.ts`, advertised via `lib/seo.ts:61-66,83` (`feedFor`, `application/rss+xml`) from `caseStudyMetadata` (`lib/article-seo.ts:39`, used at `app/case-studies/[slug]/page.tsx:36`). Case study OG image `app/case-studies/opengraph-image.tsx` (`ogImage` with title "Product case studies"; no unit test in the log). Sitemap `app/sitemap.ts:63` `lastModified` from article `modified`; `app/sitemap.test.ts:15` (every published article once, lastmod equals modified) passed (log `:463`). Feed hygiene: `app/news-sitemap.xml/route.ts:19,21` (`xmlUrl`, `escapeXml`); `lib/feed.ts:7-11` (escaping and `xmlUrl`); `lib/feed.ts:42-43` (CDATA split at `]]>`); `lib/feed.ts:14-17` (throws on an invalid date). Tests passed in log: `app/llms.txt/route.test.ts` `:242`; `app/llms-full.txt/route.test.ts` `:445-447` ("carries every FAQ answer on the site, news included"); `app/case-studies/rss.xml/route.test.ts` `:1213`; `app/news/rss.xml/route.test.ts` `:460`; `app/blog/rss.xml/route.test.ts` `:1210`; `app/news-sitemap.xml/route.test.ts` `:1211`; `app/news-sitemap.xml/route.escaping.test.ts` `:1355`; `lib/feed.test.ts` `:1360`; `lib/xml-check.test.ts` `:1434`. Concise-index size (about 24 kB, down from about 101 kB) is recorded in `aimee-50-01-SUMMARY.md:159`, not reproduced here. |
| 5 | Acceptance tests iterate every published page, and a before and after crawl plus Lighthouse run is recorded in the phase summary | ✓ VERIFIED | Acceptance suite over real loaders: `lib/seo-aeo.test.ts:86-93` (news, blog and case studies loaded from content), then per-article assertions `:94-345`; 22 passed (log `:1238`). Route-level acceptance: `app/news/news-pages.test.ts` 5 passed (log `:1235`). Crawl and Lighthouse recorded: `aimee-50-01-SUMMARY.md:158` (baseline, 55 URLs), `:159` (after-crawl snapshot), `:160` (Lighthouse before/after on six runs). These records are not reproduced by this verifier. Note N3 on the after-crawl timing. |

**Score:** 5/5 ROADMAP success criteria verified (0 present-but-behavior-unverified)

### Requirements Coverage (REQUIREMENTS.md SEO-01..07, all mapped to Phase 50)

| Requirement | Status | Evidence |
|-------------|--------|----------|
| SEO-01 | ✓ SATISFIED | SC1 evidence; `lib/seo-text.ts:5-7`, `lib/news.ts:93-108` |
| SEO-02 | ✓ SATISFIED | SC2 evidence; `lib/seo.ts:22-31`, `components/seo/Breadcrumbs.tsx` |
| SEO-03 | ✓ SATISFIED | SC3 evidence; `lib/schema.ts:349-375`, OG section `lib/seo.ts:77-96`, `lib/article-seo.ts:10-52` |
| SEO-04 | ✓ SATISFIED | `lib/related.ts:9-37` (shared-tag rank, deterministic tie-breaks); `lib/entities.ts:20-48` (own tools only); `lib/related.test.ts` 7 passed (log `:1396`); `lib/entities.test.ts` 12 passed (log `:1430`) |
| SEO-05 | ✓ SATISFIED | SC4 evidence; markdown twin rewrite `next.config.ts:26`; `lib/markdown-twin.ts:89-96`; `lib/markdown-twin.test.ts` 6 passed (log `:207`) |
| SEO-06 | ✓ SATISFIED | Public-only source links `lib/product-case-studies.ts:9-10,73`; artifact builder `lib/case-study-seo-artifacts.ts:58-82`; `lib/case-study-seo-artifacts.test.ts` 3 passed (log `:1444`); private-repo guard `app/llms.txt/route.test.ts:46-51`; artifact `docs/case-studies/seo/metadata-sheet.csv` |
| SEO-07 | ✓ SATISFIED | Acceptance suite and crawl record (SC5). No editorial rewrite on phase 50 surfaces: `git diff --numstat 1338ff1 914669a -- content/news` shows deletions only in `content/news/_template.md` (6/2, docs-only); `content/case-studies` is 34 added, 0 deleted (`url:` frontmatter). See N4 for two blog body edits in the same landing commit. |

All seven IDs match the Phase 50 rows of REQUIREMENTS.md (`:413-419`). No orphaned requirements.

### Notes (not gaps)

- **N1 — News count in SC1 is stale.** The ROADMAP wording "All 39 news stories" is a baseline count. `content/news/` holds 46 stories at landing commit `914669a` and 50 at HEAD (`git ls-tree`), with no `draft: true`. The criterion is about every story, and the loader enforces it for every loaded story (`lib/news.ts:93-108`), so it passes as worded in substance. The owner should update the ROADMAP count; not edited here.
- **N2 — Post-preflight stories and the 60-character contract.** Four stories were added 2026-10-30, after the preflight log (2026-10-26): `content/news/canada-cohere-equity-investment.md` (has `seo_title`), `gemini-4-carbon-frontier-model.md`, `google-deepmind-genie-4-world-model.md`, `mistral-large-4-open-weights.md`. Their bounds are guaranteed by code (throw-on-invalid override, derived postconditions `lib/seo-text.ts:115-122`), but no recorded test run covers them. The main agent should run `lib/seo-aeo.test.ts` and `lib/news.test.ts` once at HEAD to close this. The 60-character bound is checked on `seo_title`, as SEO-01 says ("validated from `seo_title`") and REQUIREMENTS.md `:317` confirms. The rendered `<title>` appends ` — Spectrum Web Co` when the total fits in 62 characters (`lib/seo.ts:4-5,55-57`), so a rendered title can reach 61–62 characters; the SUMMARY records one at 61 (`aimee-50-01-SUMMARY.md:159`). If the owner reads SC1 as the rendered element, that is a wording decision for the owner.
- **N3 — After-crawl timing.** The recorded "after" crawl is the snapshot taken after waves 2 and 3, before the hardening wave (`aimee-50-01-SUMMARY.md:159`). SC5 needs a before and after record, which is present. No post-hardening crawl is recorded.
- **N4 — Blog body edits in the landing commit.** `content/blog/introducing-spectrum-web-co.md` (+6/−5) and `content/blog/cowork-applications.md` (+1/−1) changed sentences to add Realm to the tool list in commit `914669a`. This is phase 51 content (USSR stack), not SEO rewriting. Owner or phase 51 verifier to confirm.
- **N5 — Test fixtures.** `TBD` matches in `lib/news.test.ts:84,101`, `lib/feed.test.ts:57`, `lib/blog.test.ts:50` are invalid-date fixtures, not debt markers. `lib/product-case-studies.ts:41` `BANNED` is a content guard.
- **N6 — Config change since the security audit.** `next.config.ts` changed after the SECURED audit. Commit `4e1f2e0` (phases 53–57) added `env: { NEXT_PUBLIC_REOWN_PROJECT_ID }` at `next.config.ts:8`, and `26e8f1b` removed the `/meeting/:token` rewrite. The SEO twin rewrite is intact at `next.config.ts:26`. The phase-50 SECURED audit did not review these lines; carry to the phase 53–57 security verification.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/seo-text.ts` | SEO bounds; derive and validate exports | ✓ VERIFIED | `:5-7`, `:40`, `:86`, `:99-104`, `:115-122` |
| `lib/news.ts`, `lib/blog.ts` | Validate overrides, derive on load | ✓ VERIFIED | `lib/news.ts:93-108`; `lib/blog.ts:112-113` |
| `lib/seo.ts` | Trails, section helpers, metadata | ✓ VERIFIED | `:22-31`, `:55-57`, `:61-66`, `:77-96` |
| `lib/article-seo.ts` | newsMetadata, postMetadata, caseStudyMetadata | ✓ VERIFIED | `:10`, `:24`, `:39` |
| `lib/schema.ts` | Single articleNode builder; BreadcrumbList | ✓ VERIFIED | `:100-112`, `:322-323`, `:349-375` |
| `lib/entities.ts`, `lib/related.ts` | Tool mentions; related ranking | ✓ VERIFIED | `lib/entities.ts:20,46-48`; `lib/related.ts:9-37` |
| `lib/llms.ts`, `lib/markdown-twin.ts` | Index, full text, twins | ✓ VERIFIED | `lib/llms.ts:42,86`; `lib/markdown-twin.ts:89,93-96` |
| `lib/case-study-seo-artifacts.ts` | Generated artifacts and drift check | ✓ VERIFIED | `:58,72,82`; test passes (log `:1444`) |
| `app/case-studies/opengraph-image.tsx`, `app/case-studies/rss.xml/route.ts` | Case study image and feed | ✓ VERIFIED | Both present; feed test passes (log `:1213`) |
| `components/seo/Breadcrumbs.tsx`, `components/seo/RelatedLinks.tsx` | Visible nav and related block | ✓ VERIFIED | `Breadcrumbs.tsx:6-30`; `RelatedLinks.tsx:8` returns null on empty; used by the news, blog and case study pages |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `lib/news.ts`, `lib/blog.ts` | `lib/seo-text.ts` | derive/validate on load | ✓ WIRED | `news.ts:93-108`; `blog.ts:112-113` |
| Breadcrumbs and BreadcrumbList | `lib/seo.ts` trails | `sectionTrail`/`articleTrail`/`trailItems` | ✓ WIRED | Six call sites; `schema.ts:100-112`; equality test `seo-aeo.test.ts:307-322` |
| `articleNode` | `lib/entities.ts`, `CaseStudySource.url` | `findToolMentions`, `words`, citation | ✓ WIRED | `schema.ts:351,367,374-375,551` |
| `next.config.ts` rewrite | `app/md/[collection]/[slug]/route.ts` | `/:collection/:slug.md` → `/md/...` | ✓ WIRED | `next.config.ts:26`; `app/md/[collection]/[slug]/route.test.ts` 4 passed (log `:1185`) |
| `app/sitemap.ts`, feed routes | `lib/feed.ts` | `absUrl`, `xmlUrl`, `escapeXml` | ✓ WIRED | `app/news-sitemap.xml/route.ts:19,21`; `lib/feed.ts:7-17` |
| Article pages | `lib/article-seo.ts` | `newsMetadata`/`postMetadata`/`caseStudyMetadata` | ✓ WIRED | `app/news/[slug]/page.tsx:38`; `app/blog/[slug]/page.tsx:31`; `app/case-studies/[slug]/page.tsx:36` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| News H1 and summary | `item.title`, `item.summary` | `getNews()` frontmatter (`lib/news.ts:144-151`) | ✓ Real | ✓ FLOWING |
| Metadata title and description | `seoTitle`, `seoDescription` | Validated override or derived from headline/summary | ✓ Real, bounded | ✓ FLOWING |
| BreadcrumbList | `articleTrail(...)` | Same trail as visible nav | ✓ Real, equality-tested | ✓ FLOWING |
| `mentions`, `citation` | `findToolMentions(content)`, `sources[].url` | Article body and frontmatter | ✓ Real, empty omitted | ✓ FLOWING |
| `/llms.txt`, `/llms-full.txt`, twins | `getNews()`, `getPosts()`, `getProductCaseStudies()` | Real loaders | ✓ Real; unpublished slug returns null (`lib/markdown-twin.ts:42,59,68`) | ✓ FLOWING |

### Behavioral Spot-Checks

Step 7b was not run as commands: this verifier may not run tests, builds or servers. Behavior evidence is the recorded preflight log and the SUMMARY's live probes (not reproduced here). Step 7c: no probe scripts are declared for this phase.

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Acceptance suite over real content passes | Log, `lib/seo-aeo.test.ts` | 22 passed (log `:1238`) | ✓ PASS (log) |
| Feeds, sitemaps, llms, twins pass | Log, route tests | All listed in SC4 passed | ✓ PASS (log) |
| Live routes 200 with markup | SUMMARY `:131-133` | Not reproduced | ? SKIP (no server run) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Covered product files | — | `TODO`/`FIXME`/`XXX`/`TBD`/`HACK`/`PLACEHOLDER` | None | No matches in product code; test fixtures only (N5) |
| `lib/entities.ts:35-38`, `lib/markdown-twin.ts:42,59,68,96`, `components/seo/RelatedLinks.tsx:8` | `return null` | ℹ️ Info | None | Legitimate guards (non-own host, unpublished slug, empty list), covered by tests |
| `lib/news.test.ts:84,101`, `lib/feed.test.ts:57`, `lib/blog.test.ts:50` | `date: TBD` | ℹ️ Info | None | Invalid-date fixtures, not debt markers |

### Security

`aimee-50-SECURITY.md`: **SECURED**, `threats_open: 0`, ASVS 1, `block_on: high`, 11/11 threats closed (T-50-01..11; 9 mitigated, 2 accepted: T-50-07 and T-50-10). Scope note: the audit covered the uncommitted tree against base `1338ff1`; that tree landed as `914669a`. Since then, phase-50 files changed only in `next.config.ts` (N6). The SECURED verdict is carried, not re-audited.

### Human Verification Required

None for Phase 50 code criteria. Owner-live items (Tavus, live provider sends, device checks) belong to phases 39, 40 and 41.

### Gaps Summary

No gaps. All five ROADMAP success criteria pass with evidence. Open follow-ups are notes only: the owner should correct the "39" count in ROADMAP SC1 (N1), a main-agent run of `lib/seo-aeo.test.ts` and `lib/news.test.ts` at HEAD covers the four post-preflight stories (N2), and phases 51 and 53–57 own N4 and N6.

---

_Verified: 2026-10-31T11:23:39Z_
_Verifier: Claude (gsd-verifier)_
