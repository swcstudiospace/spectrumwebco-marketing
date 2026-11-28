---
phase: aimee-50-seo-aeo-news-blog-case-studies
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 21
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
  - lib/seo.ts
  - lib/article-seo.ts
  - lib/related.ts
  - lib/xml-check.ts
  - lib/case-study-seo-artifacts.ts
  - lib/listing-pages.ts
  - app/sitemap.ts
  - components/seo/Breadcrumbs.tsx
  - components/seo/RelatedLinks.tsx
findings:
  critical: 0
  warning: 3
  info: 5
  total: 8
status: issues_found
---

# Phase 50: Code Review Report

**Reviewed:** 2026-11-26 (refresh at HEAD `9214d5d`)
**Depth:** deep
**Files Reviewed:** 21 (phase 50 key files and their direct wiring)
**Status:** issues_found

## Summary

This refreshes the 2026-10-26 review (HEAD `1338ff1`) against current HEAD. The phase's
prior findings were re-verified at HEAD and still hold (see
`aimee-50-REVIEW-DISPOSITION.md`): CR-01 and CR-02 (SEO title/description derivation
bounds) are fixed in `lib/seo-text.ts` with `deriveValidSeoTitle` /
`deriveValidSeoDescription` enforced by `resolveSeoFields` in `lib/news.ts:127` and
`lib/blog.ts:158`; CR-03 (duplicate H2 title) is fixed by `uniqueId` in
`lib/product-case-studies.ts`; CR-04 (feed absolutizing) is fixed in `lib/feed.ts`;
SR-03 (unescaped XML interpolation) and IN-01 are fixed (`escapeXml` /
`xmlUrl` / `utcDate` in `lib/feed.ts`, `lib/blog.ts` `toStamp`).

No critical finding. Three new warnings were found at HEAD: a latent sitemap
off-by-one for paged listings (WR-01), a missing description lower bound for case
studies (WR-02), and a dangling-word gap in the short-title path (WR-03). Five
info items record accepted/known behaviour or minor hardening notes. No source
files were modified.

## Warnings

### WR-01: Paged listings are computed from `items.slice(1)`, dropping the last page when the count is 1 mod page size

**File:** `app/sitemap.ts:19-20,40-46`
**Issue:** `pagedListing` computes its page count with `pageSlice(items.slice(1), 1).pages`
for blog, news and guides, i.e. `ceil((n - 1) / 9)`, where `9` is `PAGE_SIZE`
(`lib/listing-pages.ts:4`). The true page count over the full collection is
`ceil(n / 9)`. When a collection has `n ≡ 1 (mod 9)` items (10, 19, 28, …) the
final listing page (e.g. `/news/page/2` at 10 stories) is missing from the sitemap,
even though the route exists. Case studies avoids this only because it passes the
un-sliced list (`app/sitemap.ts:46`), making the three other calls inconsistent with
it. Current corpora do not sit on that boundary, so this is latent, not a live
omission. `app/sitemap.test.ts` asserts article entries, lastmod dates and duplicate
freedom, but never asserts the `page/2` entries, so the gap has no test.
**Fix:** compute page counts over the full collection in `pagedListing` (take the
unsliced list and generate `/page/2..pages`), and add a test that asserts a 10-item
collection yields a `/page/2` entry.

### WR-02: Case study `seoDescription` enforces the ceiling but not the 120-character floor

**File:** `lib/product-case-studies.ts:73`
**Issue:** `seoDescription: text.max(160, …)` bounds only the top end, while news and
blog enforce the full `120–160` window (`seoDescriptionIssue`,
`lib/seo-text.ts`; explicit overrides go through `resolveSeoFields`). A case study
with a 20-character description loads, ships its metadata, and is recorded in
`docs/case-studies/seo/metadata-sheet.csv` with no failure. All nine current
descriptions are 135+ characters, so nothing shipped is wrong today; the validator
gap means the first short description would ship silently and the sheet would show
the violation without anything failing. SEO-01's truth text names news stories, so
this is outside the verified requirement, but the inconsistency is in one file and
one line.
**Fix:** add `.min(120, …)` (with the same message shape as
`seoDescriptionIssue`) to `seoDescription` in `frontmatterSchema`, or document the
case study bound as 160-only in one comment so the intent is explicit.

### WR-03: `deriveSeoTitle` returns short headlines verbatim and can ship a dangling ending

**File:** `lib/seo-text.ts:42`
**Issue:** when the squashed headline is 60 characters or fewer, `deriveSeoTitle`
returns it immediately, without the `clean()` check (balanced, non-dangling) that
the clause and word paths apply. A short headline ending in a dangling word (e.g.
`All you need to know about AI in the`) becomes the story's `seoTitle`, passes
`seoTitleIssue` (length only), and ships in `<title>`. The module's own comments
state that a dangling ending "reads as cut off", but the one path a short headline
takes skips that rule. Affects derived titles only; explicit `seo_title` overrides
are author intent and correctly not `clean`-checked.
**Fix:** in `deriveSeoTitle`, return the original text only when it is `clean(text)`;
otherwise fall through to the word path (which already handles this via
`words.join(" ")` + `clean`).

## Info

### IN-01: News sources accept `http://`, so citations can cite non-https URLs

**File:** `lib/news.ts` (`toSources`: `/^https?:\/\//`)
**Issue:** case study `sources.url` is https-only (zod `^https:\/\/`, threat T-50-02),
but news `toSources` accepts `http://` too. `lib/schema.ts` then emits those URLs as
`citation` nodes, so a structured-data citation can be a plaintext-HTTP link. Editorial
links, not a security boundary; recorded for consistency. The phase threat register's
"the loader accepts https URLs only" sentence covers case studies, so this does not
violate T-50-02.
**Fix:** accept only `^https://` in `toSources`, or state in a comment that news
sources deliberately allow HTTP.

### IN-02: RSS namespace prefixes and URIs are interpolated without escaping

**File:** `lib/feed.ts` (`rssResponse`, xmlns declaration)
**Issue:** `xmlns:${prefix}="${uri}"` injects `prefix` and `uri` raw. The only caller
namespaces today is `app/news/rss.xml/route.ts` with a static Media RSS URI, so there
is no path from content to this string; recorded as a hardening note for any future
caller.
**Fix:** `escapeXml` the URI (and validate the prefix as a name), or keep namespaces
closed to a fixed enum.

### IN-03: Markdown structure can be broken by front matter in llms/twin output

**File:** `lib/llms.ts` (`faqBlock`, news Sources lines), `lib/markdown-twin.ts`
**Issue:** FAQ questions become `#### ${item.q}` and news sources render `[${source.title}](url)`.
`toFaq` (`lib/blog.ts:123-131`) trims the question but does not collapse internal
newlines, and nothing sanitises `]` / `(` in a source title. A question containing a
newline or a title containing a bracket breaks the markdown structure of
`/llms.txt`, `/llms-full.txt` and twins. All content is authored in-repo, so this is
robustness, not a vulnerability.
**Fix:** collapse whitespace in `toFaq` questions, take the first line, and
bracket-escape source titles before emitting markdown links.

### IN-04: Rendered `<title>` can be 61–62 characters (`MAX_TITLE = 62` vs `SEO_TITLE_MAX = 60`)

**File:** `lib/seo.ts:4-5,53-55`
**Issue:** `fullTitle` appends the brand suffix when the total is within
`MAX_TITLE = 62`, so a valid 60-character `seoTitle` renders a 61–62 character
`<title>`. Already recorded as N2 in `aimee-50-VERIFICATION.md` and accepted; kept
here so the two constants are not "reconciled" by surprise. No action required.

### IN-05: `hardCut` bypasses the `balanced()` check its siblings apply

**File:** `lib/seo-text.ts:34-36,55`
**Issue:** when one over-long token remains (no usable word break), `deriveSeoTitle`
returns `hardCut(text, max)`, which is not passed through `clean()`/`balanced()`.
A token containing `(` (e.g. one long URL-ish slug) can produce an unbalanced
title. Length is guaranteed by `seoTitleIssue` + `deriveValidSeoTitle`; this is a
cosmetic gap in the module's own `clean` promise. Low frequency, editorial sources.
**Fix:** after `hardCut`, if `!balanced(title)`, drop the offending bracket or fall
back to the trimmed word piece.

## Prior findings — re-verified at HEAD

See `aimee-50-REVIEW-DISPOSITION.md`, rows P-01 to P-05. CR-01, CR-02, CR-03, CR-04
and SR-03/IN-01 resolutions from 2026-10-26 were checked against the current source
and still hold; no regression was observed. Verification notes N-a, N1, N2, N3, N11
and the `ompos` source-URL owner item from `aimee-50-VERIFICATION.md` are
outcomes/owner decisions, not code defects, and are not re-raised here.

## Scope note

In-scope per the plan's `files_modified`: all 21 files above, spanning
`lib/seo-text.ts`, the loaders, `lib/feed.ts`, the schema builders, twin/llms
routes, the sitemap and Breadcrumbs wiring (verified: visible breadcrumbs and
BreadcrumbList share `sectionTrail` / `articleTrail` from `lib/seo.ts`). Test files
were used only as evidence, not reviewed. Nothing outside the phase list was
reviewed.

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
