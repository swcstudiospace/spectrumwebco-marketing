---
phase: aimee-50-seo-aeo-news-blog-case-studies
reviewed: 2026-10-26T00:00:00Z
depth: deep
files_reviewed: 12
files_reviewed_list:
  - lib/seo-text.ts
  - lib/news.ts
  - lib/blog.ts
  - lib/product-case-studies.ts
  - lib/entities.ts
  - lib/feed.ts
  - lib/schema.ts
  - lib/llms.ts
  - lib/markdown-twin.ts
  - app/md/[collection]/[slug]/route.ts
  - app/news-sitemap.xml/route.ts
  - scripts/sync-case-study-seo.ts
findings:
  critical: 0
  high: 0
  medium: 2
  low: 3
  info: 6
  total: 11
status: resolved
---

# Phase 50: Code Review Report

**Reviewed:** 2026-10-26
**Depth:** deep
**Files Reviewed:** 12 (the files of this phase that the two reviews touch)
**Status:** resolved

## Summary

Two read-only reviewers covered the whole branch `feat/case-study-3d-redesign` against HEAD `1338ff1`: a correctness and maintainability review (`/tmp/swc-orch/review-correctness.md`, 7 findings proven by probes) and a security review (`/tmp/swc-orch/review-security.md`, 3 low and 6 info). This report keeps the findings that fall on phase 50 files, mapped by file path, and not the other phases' findings (listed at the end). Every finding was addressed by a hardening wave (H1 and H3) or accepted with a reason. After the wave the orchestrator re-ran `tsc` (0 errors) and lint (0 errors); the agents verified their changes with vitest.

No critical or high finding. Two medium findings (a derived title and a derived description could exceed the limits their own validator enforces) shipped no bad page on the current corpus, but would have fired on the first long-token headline or spaceless summary.

## Medium

### CR-01: `deriveSeoTitle` could return more than 60 characters

**File:** `lib/seo-text.ts` (word-trimming loop)
**Evidence:** the reviewer's probe `deriveSeoTitle("supercalifragilisticexpialidocious".repeat(3))` returned 102 characters and `seoTitleIssue` rejected it; the loop stopped at one word and returned it uncut. A second probe returned a lone `"a"`, a dangling article the module otherwise refuses. The loaders used the derived value without validation, so it would have shipped in `<title>`.
**Resolution:** fixed (H1). `deriveSeoTitle` now ends in `hardCut(text, SEO_TITLE_MAX)` (surrogate-safe, ends with `…`) when one word remains and it is too short, too long or not `clean`; the word loop only looks at the first 61 characters, so it is O(1) in headline length. `deriveValidSeoTitle` wraps it and makes the loaders throw `News story "<slug>": derived seo_title …` (and the blog equivalent) when the postcondition ever breaks (`lib/news.ts`, `lib/blog.ts`). Tests: single over-long token, surrogate pairs at the cut, and a seeded property test over 3000 strings (`lib/seo-text.test.ts`).

### CR-02: `deriveSeoDescription` returned about 300 characters for a spaceless summary

**File:** `lib/seo-text.ts` (`ellipsize`)
**Evidence:** `deriveSeoDescription("x".repeat(300))` returned 300 characters ending `xx…`; `lastIndexOf(" ")` gave `-1` and `slice(0, -1)` dropped one character instead of cutting to the maximum. Derived descriptions bypassed validation in `lib/news.ts`.
**Resolution:** fixed (H1). `ellipsize` now uses `Math.max(end, 0)` and falls back to `hardCut` when a word-boundary cut would be under 120 characters. `deriveValidSeoDescription` enforces 120-160 for any summary of at least 120 characters and the 160 ceiling for a shorter one (`derivedDescriptionIssue`). Tests: spaceless summary yields exactly 160 ending in `…`; surrogate pairs; property corpus.

## Low

### CR-03: a duplicate H2 title failed the whole case study build

**File:** `lib/product-case-studies.ts` (`bodySections`)
**Evidence:** `slugify` lowercases and strips punctuation, so `"FAQ"` and `"FAQ?"` collide; `planReading` (phase 49) throws `Duplicate section id` during static render, pointing at the planner, not at the content file.
**Resolution:** fixed (H3). `uniqueId` keeps the first id plain and suffixes later ones `-2`, `-3`, so existing anchors stay stable. Test: `lib/product-case-studies.test.ts` expects `["faq", "faq-2", "faq-3"]` and that `planReading` does not throw.

### CR-04: feed `absolutizeHtml` left `srcset` and single-quoted attributes relative

**File:** `lib/feed.ts`
**Evidence:** the old regex only rewrote double-quoted `href="/…"` and `src="/…"`; probe showed `srcset="/a.png 1x, /b.png 2x"` and single-quoted attributes unchanged, which feed readers resolve against the feed URL. Conditional: `toHtml` emits neither today.
**Resolution:** fixed (H3). `absolutizeHtml` rewrites `href` and `src` in both quote styles and every `srcset` candidate, leaving protocol-relative (`//host`) and absolute candidates alone, and only matches after whitespace so `data-src` is not touched. Test: `lib/feed.test.ts` single-quote and `srcset` case.

### SR-03: slugs and dates were interpolated unescaped into XML

**Files:** `lib/feed.ts`, `app/news-sitemap.xml/route.ts`, `lib/blog.ts` (`toStamp`)
**Evidence:** `new URL("/news/a&b", site).toString()` keeps `&` and `'`; a content file named `x&y.md` would make `/news/rss.xml` and `/news-sitemap.xml` malformed. `toStamp` returned the raw string for an unparseable date, giving `<pubDate>Invalid Date</pubDate>`. Repo-authored content, so robustness, not attack; all five live feeds parsed.
**Resolution:** fixed (H3). `xmlUrl()` (`escapeXml(absUrl(path))`) is used for every `<link>`, `<guid>`, channel link, `atom:link` and sitemap `<loc>`; `escapeXml` wraps `publication_date`. `toStamp(value, owner)` throws `Content file "<file>": date … is not a valid date` and news throws `News story "<slug>": …`; the feed's `utcDate` throws for an unparseable stamp. Tests: `app/news-sitemap.xml/route.escaping.test.ts` (slug `fish&chips's` stays well-formed), `lib/feed.test.ts`, `lib/content-dates.test.ts`.

## Info

### IN-01: `ANCHOR` in `lib/entities.ts` missed single-quoted `href`

**Evidence:** by inspection; no live miss (authored markdown renders double quotes).
**Resolution:** fixed (H3). The pattern is `href=["']([^"']*)["']`; test `lib/entities.test.ts` counts `<a href='/tools/ultrathink'>`.

### IN-02: `abs` in `lib/schema.ts` and `absUrl` in `lib/feed.ts` are byte-identical

**Resolution:** accepted. Both are one-line `new URL(path, site.url).toString()`; importing `feed.ts` into `schema.ts` would couple two unrelated modules for no behaviour change. The reviewer rated it zero-risk either way.

### IN-03: markdown twin route behaviour

**File:** `app/md/[collection]/[slug]/route.ts`, `next.config.ts`
**Evidence:** `/md/case-studies/ompos` returns the same 200 body as `/case-studies/ompos.md`, and the rewrite is case-insensitive (`.MD`); both carry `x-robots-tag: noindex, follow` and the canonical `Link`. POST, PUT, DELETE and OPTIONS return 200 (while `POST /llms.txt` returns 405). The handler's own `Not found` branch was unreachable: unknown slugs 404 through Next's HTML not-found page. Cache is `s-maxage=31536000` with redeploy refresh; the twin reads only the filesystem.
**Resolution:** the unreachable branch is fixed (H3): the handler now `throw`s `No markdown twin for <collection>/<slug>` so a `generateStaticParams`/loader mismatch fails the prerender instead of caching a 404, and it exports `GET` only (test: handlers equal `["GET"]`). Duplicate URLs accepted: noindex plus canonical remove any indexing risk. Non-GET 200 accepted: Next answers prerendered `force-static` routes from the response cache before method resolution (also true for any route with `generateStaticParams`), the content is read-only and public, and no app-level fix exists.

### IN-04: markdown rendered without a sanitizer (pre-existing), re-emitted by feeds and twins

**File:** `lib/blog.ts` (`Marked` with `gfm`, custom `link` renderer)
**Evidence:** `<script>`, `<img onerror>` and `javascript:` links pass through `toHtml` (measured by the reviewer); consumers are the existing `dangerouslySetInnerHTML` pages and, new in this phase, `content:encoded` and the twin. Built output has 0 of `<script`, `<iframe`, `javascript:`, `onerror=` in the feeds and sitemaps. CDATA `]]>` handling is correct.
**Resolution:** accepted. The sink is unchanged from HEAD; content is committed by the team. Risk exists only if news content becomes machine-generated from third-party text without review [INFERENCE: depends on how `content/news/*.md` is produced]. See `aimee-50-SECURITY.md` T-50-05.

### IN-05: private-repository file paths in `llms-full.txt`, the case study feed and the twin

**Files:** `lib/llms.ts`, `lib/markdown-twin.ts`
**Evidence:** sources without a `url` print `title (path)` such as `faceless-desk, crates/faceless-core/src/transition.rs`. `app/case-studies/[slug]/page.tsx` already printed `source.path` on main; JSON-LD cites only sources with a `url`; no private-repository GitHub URL is emitted.
**Resolution:** accepted. The path was public on the page before this phase; the new surfaces repeat it. Treat the `path` field as public in future source edits. See `aimee-50-SECURITY.md` T-50-02.

### IN-06: `scripts/sync-case-study-seo.ts` is cwd-relative

**Evidence:** `SEO_ARTIFACT_DIR` is `path.join("docs", "case-studies", "seo")`; deletions are non-recursive and limited to names matching `^(metadata-sheet\.csv|schema-.+\.jsonld)$` from `readdirSync`, so nothing outside that directory can be removed. Run from another directory, the loader returns no studies and the script would delete every `schema-*.jsonld` in that cwd's `docs/case-studies/seo` and create the tree.
**Resolution:** accepted. The header comment says to run from the repo root and the script is a manual maintenance command; `lib/case-study-seo-artifacts.test.ts` fails on any drift in the committed directory.

## Verified clean (no finding)

- **Derived copy contract:** title at most 60, description 120-160 for summaries of at least 120 characters, prefix and word-boundary properties hold over the seeded 3000-string corpus; explicit overrides are validated and fail the load naming story and field.
- **Twin route allow-list:** `collection` is checked against the three names; `slug` is used in a path only after the loader's own published list contains it, so `../`, `%2e%2e%2f`, `_template`, `%00` and CRLF slugs 404 (11 variants by curl); unpublished `openflow` has no twin.
- **XML:** titles, descriptions, creators, categories and `media:content` values go through `escapeXml`; namespaces are correct; all five endpoints parse (`/news/rss.xml`, `/blog/rss.xml`, `/case-studies/rss.xml`, `/news-sitemap.xml`, `/sitemap.xml`).
- **JSON-LD:** `components/JsonLd.tsx` is unchanged and escapes `<`; `articleNode` omits `mentions` and `citation` when empty and cites case study sources only when they have a `url`; speakable selectors exist in the page HTML.
- **`entities` and `related`:** common-noun `Realm`, another company's agent swarm, external links, code blocks and lowercase spellings are rejected; related results exclude the item itself, break ties by slug and do not depend on input order.
- **`llms.txt` and `llms-full.txt`:** deterministic (no time or random), `Repository:` only where the registry can produce a link.
- **Tests pin behaviour:** `lib/seo-aeo.test.ts` asserts length bounds and prefix derivation, the contracts CR-01 and CR-02 violated.

## Findings on other phases (not repeated here)

Correctness findings 3 and 4 (loop handles and `InstancedMesh` disposal in `lib/rigs/casestudy.ts` and `lib/rigs/kit.ts`) belong to phase 48; security findings 1 and 2 (private repository identifier in the client bundle and on `/docs`) to phase 51; security finding 8 (`lib/case-study-reading.ts` tokenizer cost) to phase 49; security finding 9 (untracked `.claude/` and `.vitest/json/output.json` not in `.gitignore`) is a commit-hygiene note carried in the SUMMARY follow-ups.

## Resolution

Resolved 2026-10-26. Counts above are unchanged.

- **CR-01, CR-02:** fixed in H1 (`lib/seo-text.ts`, `lib/news.ts`, `lib/blog.ts` and tests); the loaders now fail the build when a derived value is out of bounds.
- **CR-03, CR-04, SR-03, IN-01:** fixed in H3 (`lib/product-case-studies.ts`, `lib/feed.ts`, `app/news-sitemap.xml/route.ts`, `lib/blog.ts`, `lib/entities.ts` and tests).
- **IN-03:** unreachable branch fixed in H3 (throw, `GET` only); duplicate URLs and non-GET 200 accepted (noindex and canonical; Next static-route behaviour, documented).
- **IN-02, IN-04, IN-05, IN-06:** accepted for the reasons stated above.

---

_Reviewed: 2026-10-26_
_Reviewer: read-only correctness and security reviewers, resolutions written by the orchestrator's scribe_
_Depth: deep_
