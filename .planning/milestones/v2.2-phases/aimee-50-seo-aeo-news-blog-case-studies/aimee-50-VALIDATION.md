---
phase: aimee-50-seo-aeo-news-blog-case-studies
slug: seo-aeo-news-blog-case-studies
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
---

# Phase 50 — Nyquist validation (refreshed over the current tree)

**Refreshed:** 2026-11-26 over HEAD `9214d5d`. This supersedes the prior VALIDATION state and the historical "passed 2026-11-04 rerun" signal: the prior `aimee-50-VERIFICATION.md` (2026-11-12, HEAD `b8ab49f`) is **stale** — `gsd-tools query verification.status` on this phase dir reports **stale** with 33 moved files (`app/blog/[slug]/page.tsx`, `app/sitemap.ts`, `lib/news.ts`, `lib/seo-text.ts`, `lib/schema.ts`, `lib/seo-aeo.test.ts`, `next.config.ts`, etc.). This refresh does not re-bind it; it re-derives the Nyquist map from the current sources and one fresh targeted run. The pre-hardening before/after crawl and Lighthouse figures in `aimee-50-01-SUMMARY.md` are historical context, **not** HEAD evidence — no post-hardening crawl exists.

Verdict: **PARTIAL (`nyquist_compliant: false`)**. All seven SEO requirements have real automated behavioural cores, re-run green at HEAD (224/224 across the 23 phase files), but one standing human visual item (breadcrumb clearance, SEO-02) is recorded below and **not** waived. A `true` claim would fabricate coverage.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest ^5.1.1 (node project, `lib/**/*.test.ts`, `app/**/*.test.ts`); @playwright/test on bundled Chromium |
| **Config file** | `vitest.config.mts`, `playwright.config.ts` |
| **Quick run command** | `npx vitest run lib/seo-text.test.ts lib/news.test.ts lib/blog.test.ts lib/entities.test.ts lib/product-case-studies.test.ts lib/schema-case-studies.test.ts lib/case-study-pdf.test.ts lib/news-stage.test.ts lib/related.test.ts app/news/news-pages.test.ts lib/feed.test.ts lib/xml-check.test.ts app/sitemap.test.ts app/news-sitemap.xml/route.test.ts app/news/rss.xml/route.test.ts app/blog/rss.xml/route.test.ts app/case-studies/rss.xml/route.test.ts lib/markdown-twin.test.ts app/llms.txt/route.test.ts app/llms-full.txt/route.test.ts app/md lib/case-study-seo-artifacts.test.ts lib/seo-aeo.test.ts` |
| **Full suite command** | `npm test` (`vitest run`) && `npm run test:e2e` (run `node scripts/build.mjs` after e2e). Orchestrator wave gates own these; not run here. |
| **Estimated runtime** | Targeted vitest 14.67 s (observed this refresh, 224 tests) |

## Fresh gate evidence (this refresh, HEAD `9214d5d`)

- `npx vitest run <23 phase files listed above>` — **23 files, 224 tests, all passed** (13.02 s test time, 14.67 s wall, vitest 5.1.1). Includes `lib/seo-aeo.test.ts`, which iterates the real loaders (`getNews`, `getPosts`, `getCaseStudies`) over `content/` at HEAD: 188 news files on disk besides `_template.md` (drafts excluded by `parseStory`), 5 blog files, 9 case-study files — every published article flows through the real metadata and schema builders in the acceptance tests.
- e2e (`npm run test:e2e`), tsc, lint, full vitest and the keyless build were **not** re-run in this refresh (the assignment permits targeted checks only; e2e rebuilds `.next`). The breadcrumb hero-clearance e2e leg is therefore historical only at HEAD (see HUMAN-1).
- Current-tree facts re-checked this refresh: `lib/seo-text.ts` still exports `SEO_TITLE_MAX` 60 / `SEO_DESCRIPTION_MIN` 120 / `SEO_DESCRIPTION_MAX` 160 (lines 5–7); the short-summary exception is live (`lib/seo-text.ts:82-85` — summary under 120 chars returned whole; `deriveValidSeoDescription` at `:109-111` applies only the ceiling to short summaries); rendered `<title>` may reach 62 chars (`lib/seo.ts:5` `MAX_TITLE = 62`, brand suffix fit); `app/case-studies/opengraph-image.tsx` exists (401 B, delegates to `ogImage`) with no test that renders it.

## Requirement Verification Map (current tree)

| Req | Behaviour at HEAD | Automated test (re-run green unless noted) | Status |
|-----|-------------------|---------------------------------------------|--------|
| SEO-01 | Every news story gets a title ≤60 and description 120–160 chars, derived from headline/summary or validated `seo_title`/`seo_description` overrides; visible headline and summary unchanged. Out-of-range overrides fail the load naming story and field; derived values outside bounds fail via `deriveValid*`. Documented exceptions: short summaries under 120 chars are returned whole (only the 160 ceiling applies); rendered `<title>` can be 61–62 chars when the 62-char brand-suffix rule fits. | `lib/seo-text.test.ts` (boundaries + 3000-string property test); `lib/news.test.ts`, `lib/blog.test.ts` (loaders, override rejection); `lib/seo-aeo.test.ts` ("fit a results page for every article", "show a news story's summary in full on the page while the snippet is shorter"). | ✅ green (exceptions recorded; owner acceptance open — HUMAN-2) |
| SEO-02 | News, blog and case-study pages and their indexes show a visible breadcrumb built from the same data as the BreadcrumbList JSON-LD (`sectionTrail`/`articleTrail` in `lib/seo.ts`; visible `components/seo/Breadcrumbs.tsx` and the BreadcrumbList node both read the same trail). At ≥900px the trail is absolutely positioned above the eyebrow, out of the hero flow. | `app/news/news-pages.test.ts` (visible trail asserted against the JSON-LD, one `article` per story). The equality leg is green; visual clearance and contrast are not proven by any test that runs at HEAD — e2e hero-clearance cases exist historically but were not re-run. | ⚠️ human_needed (HUMAN-1) |
| SEO-03 | One `articleNode()` builder in `lib/schema.ts` carries `wordCount`, `timeRequired`, `articleSection`, speakable selectors scoped to existing nodes, `citation` only where sources have a public URL, ISO dates with `Z`, and `mentions` from `findToolMentions` (`lib/entities.ts`). Open Graph carries `article:section` via `pageMetadata`; per-kind builders are `newsMetadata`/`postMetadata`/`caseStudyMetadata` (`lib/article-seo.ts`). | `lib/entities.test.ts`; `lib/schema-case-studies.test.ts`; `lib/case-study-pdf.test.ts`; `lib/news-stage.test.ts`; `lib/product-case-studies.test.ts`; `lib/seo-aeo.test.ts` ("has one article node of the right type with the shared properties"). | ✅ green |
| SEO-04 | Related stories/posts/studies from shared tags, then desk/product, then newest, ties by slug (`relatedNews`/`relatedPosts`/`relatedStudies` in `lib/related.ts`); mentioned-tools block links tool pages (`findToolMentions`, `components/seo/RelatedLinks.tsx`). Both derived and deterministic. | `lib/related.test.ts` (pool-order invariance); `app/news/news-pages.test.ts`. | ✅ green |
| SEO-05 | `/llms.txt` is a concise index of every published page; `/llms-full.txt` carries every FAQ including each news story's with sources; markdown twins via `markdownTwin` behind the `next.config.ts` rewrite; `/case-studies/rss.xml` feed and `/case-studies` OG image exist; sitemap has real `lastmod` with no `changefreq`/`priority`; news sitemap keeps 48h; feeds share `absUrl`/`escapeXml`/`latest`/`rssResponse` and are well-formed for hostile titles and CDATA terminators. | `app/llms.txt/route.test.ts`, `app/llms-full.txt/route.test.ts`, `app/md/[collection]/[slug]/route.test.ts`, `lib/markdown-twin.test.ts`, `app/sitemap.test.ts`, `app/news-sitemap.xml/route.test.ts` + `route.escaping.test.ts`, the three feed route tests, `lib/feed.test.ts`, `lib/xml-check.test.ts`, `lib/content-dates.test.ts`. The case-study OG image file exists (see fact above) but has no render test (N11, unchanged). | ✅ green (N11 open) |
| SEO-06 | Case-study sources link public repository files only (private repos get no URL; loader validates `url` as https); `citation` comes only from sources with a `url`; case-study pages advertise the case-study feed and keep the PDF alternate; `docs/case-studies/seo/*` is generated from the loader and `caseStudySchema` via `buildCaseStudySeoArtifacts` / `npx tsx scripts/sync-case-study-seo.ts` and checked by `diffArtifacts` in a test. 9 case-study files on disk; 8 `schema-*.jsonld` + `schema-organization.jsonld` + `metadata-sheet.csv` on disk under `docs/case-studies/seo/`. | `lib/case-study-seo-artifacts.test.ts` (missing/changed/stale files, sheet descriptions ≤160); `lib/product-case-studies.test.ts`; `lib/seo-aeo.test.ts` (case studies keep PDF alternate, section feed advertising). Public external URL reachability is not checked (owner item, unchanged); the `ompos` 404 source is still an owner item per SUMMARY follow-ups. | ✅ green (external reachability not checked) |
| SEO-07 | Acceptance tests iterate every published news story, blog post and case study with the real builders; before/after crawl + Lighthouse recorded in the phase SUMMARY; no editorial content rewritten. | `lib/seo-aeo.test.ts` over `getNews`/`getPosts`/`getCaseStudies` (re-run green above); `lib/markdown-twin.test.ts` (all published twins, 30 s budget). The crawl/Lighthouse record is the pre-hardening snapshot only (38/39 titles ≤60 with the 62-char suffix exception, 39/39 descriptions in range, 52/52 breadcrumbs) — no post-hardening crawl exists. | ✅ green (test leg); ⚠️ crawl leg historical only (N3) |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 50-01-01 | 01 | 1 | SEO-01 | — | N/A | unit | `npx vitest run lib/seo-text.test.ts lib/news.test.ts lib/blog.test.ts` | ✅ | ✅ green |
| 50-01-02 | 01 | 1 | SEO-02 | — | N/A | unit | `npx vitest run app/news/news-pages.test.ts` | ✅ | ⚠️ human_needed (HUMAN-1; equality leg green) |
| 50-01-03 | 01 | 1 | SEO-03, SEO-06 | T-50-02 | Source `url` accepted only for https; private repos never cited or linked | unit | `npx vitest run lib/entities.test.ts lib/product-case-studies.test.ts lib/schema-case-studies.test.ts lib/case-study-pdf.test.ts lib/news-stage.test.ts` | ✅ | ✅ green |
| 50-01-04 | 01 | 1 | SEO-02, SEO-04 | — | N/A | unit | `npx vitest run lib/related.test.ts app/news/news-pages.test.ts` | ✅ | ✅ green (wiring); ⚠️ HUMAN-1 for the visual leg |
| 50-01-05 | 01 | 1 | SEO-05 | T-50-01 | Feeds escape via `escapeXml`, CDATA-terminator-safe; `assertWellFormedXml` in tests; JSON-LD via the `JsonLd` serialiser | unit | `npx vitest run lib/feed.test.ts lib/xml-check.test.ts app/sitemap.test.ts app/news-sitemap.xml/route.test.ts app/news/rss.xml/route.test.ts app/blog/rss.xml/route.test.ts app/case-studies/rss.xml/route.test.ts` | ✅ | ✅ green |
| 50-01-06 | 01 | 1 | SEO-05 | T-50-03, T-50-04 | Twin resolves only published slugs (null otherwise); rewrite matches only the three collections; twins served `noindex,follow` | unit | `npx vitest run lib/markdown-twin.test.ts app/llms.txt/route.test.ts app/llms-full.txt/route.test.ts app/md` | ✅ | ✅ green |
| 50-01-07 | 01 | 1 | SEO-06 | T-50-02 | Generated artifacts checked by test; no private path as link or citation | unit | `npx vitest run lib/case-study-seo-artifacts.test.ts` | ✅ | ✅ green |
| 50-01-08 | 01 | 1 | SEO-07 | — | N/A | unit | `npx vitest run lib/seo-aeo.test.ts` | ✅ | ✅ green (test leg); ⚠️ crawl leg historical (N3) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky / human_needed / gaps_found*

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Vitest and Playwright are configured. The gap tests use the existing node project and the real loaders over `content/`.

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Breadcrumb is visible, legible, unobscured by the stage/hero and matches its BreadcrumbList at 1440 and 390 width | SEO-02 | The DOM-text leg is automated (`app/news/news-pages.test.ts`); visual clearance and contrast were only ever checked from a pre-settle screenshot historically and cannot be checked by grep or unit test | Open a settled news article and a blog/case-study page at 1440 and 390 width. The breadcrumb must be visible, clear of the stage, and match the BreadcrumbList names. |
| Short-summary description exception and 62-char rendered-title cap | SEO-01 | Policy/wording decisions; the code documents both and the tests enforce them consistently, but only the owner can accept the rule wording against the requirement text | Owner accepts the documented exceptions (summary under 120 chars returned whole; `<title>` up to 62 chars with the brand suffix) or the rule/ROADMAP wording is changed to match. |

## Standing items (recorded, not resolved by this file)

- **HUMAN-1 — SEO-02 visual leg (existing).** DOM/DOM equality between the visible trail and the BreadcrumbList is proven at HEAD by `app/news/news-pages.test.ts`. Visual clearance against the stage/hero and contrast have no HEAD proof: the e2e hero-clearance cases that once passed were not re-run in this refresh, and prior evidence captured DOM text only. Reopening requires a settled-page check at 1440/390 (or a fresh e2e run) recorded as evidence.
- **HUMAN-2 — SEO-01 contract wording (existing).** The tests and code agree: `SEO_TITLE_MAX` 60 for the derived title, 62 for the rendered `<title>`; 120–160 description, ceiling-only for short summaries. Whether that is acceptable against the literal requirement wording is an owner decision. This file does not close it.
- **N1 (doc count, unchanged).** Requirement text and the 55-URL baseline cite 39 news stories; the tree now carries 188 news files on disk (drafts excluded by the loader). The acceptance tests iterate the loaders, so the drift is documentary, not behavioural — but a literal "39" reading fails.
- **N3 (crawl timing, unchanged).** The before/after crawl snapshot in the SUMMARY predates the hardening wave; there is no post-hardening crawl of the same 55 URLs and no post-hardening Lighthouse rerun. SEO-07's test leg is verified; the crawl leg remains historical.

## Warnings

- **W-1 (N11, unchanged):** the case-study Open Graph image (`app/case-studies/opengraph-image.tsx`) has no render test. The file exists and delegates to `ogImage`; presence is verified, rendering is not.
- **W-2 (SEO-06 reachability, unchanged):** public repository URLs cited from case studies are not re-checked for external reachability in this refresh; the known `ompos` source file that 404s on main is still an owner item per the SUMMARY follow-ups.

## Security hold (unchanged, not re-audited)

`aimee-50-SECURITY.md` is SECURED (T-50-01..T-50-04 mitigations as cited in the task map: feed XML escaping, private-repo non-disclosure via https-only `url`, twin slug resolution, twin `noindex,follow`) and `aimee-50-REVIEW.md` plus its hardening wave are resolved per the SUMMARY. This refresh is a Nyquist re-derivation and re-verifies neither; the hardening behaviour is proven only where the targeted vitest set above exercises it (feed escaping, twin/llms surface, artifact diffing).

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags
- [x] Feedback latency 14.67 s for the targeted vitest set (23 files / 224 tests)
- [ ] `nyquist_compliant: true` **withheld**: the automated behavioural cores are real (224/224 re-run at HEAD), but HUMAN-1 and HUMAN-2 remain open, the e2e/build leg is unproven at HEAD, and the verification digest is stale. `nyquist_compliant: false` records a partial, not a failure — every SEO requirement's core is tested.

**Approval:** partial 2026-11-26 (refreshed over HEAD `9214d5d`; targeted vitest 23 files / 224 tests passed; e2e, tsc, lint and build not re-run; human items HUMAN-1/HUMAN-2 and notes N1/N3 carried as recorded gaps)

## Refresh Audit 2026-11-26 (vs prior state)

| Metric | Count |
|--------|-------|
| Requirements re-derived (SEO-01..07) | 7 |
| Automated core re-run green at HEAD | 5 (SEO-01, SEO-03, SEO-04, SEO-05, SEO-06) |
| Human-needed | 1 (SEO-02 visual leg, HUMAN-1) |
| Historical-only leg (no HEAD rerun) | 1 (SEO-07 crawl/Lighthouse, N3) |
| Escalated as implementation bugs | 0 |
| Implementation files modified | 0 (this file only) |
