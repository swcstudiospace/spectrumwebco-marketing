# Phase 50 — Review Disposition

**Review:** `aimee-50-REVIEW.md` (refreshed at HEAD `9214d5d`, 2026-11-26)
**Companion:** each row cites the finding it dispositions. Rows P-* cover the
2026-10-26 review (HEAD `1338ff1`), re-verified at HEAD.

## Open findings

| ID | Severity | Finding | Disposition | Evidence/rationale |
|----|----------|---------|-------------|-------------------|
| WR-01 | Warning | Sitemap `pagedListing` computes page counts over `items.slice(1)` and drops the final listing page when a collection has `n ≡ 1 (mod 9)` items; no test covers `page/2` entries | **Fix required** (latent bug) | `app/sitemap.ts:19-20,40-46` passes `posts.slice(1)`, `stories.slice(1)`, `guides.slice(1)`; `pageSlice` is `ceil(len/9)` (`lib/listing-pages.ts:16-31`). Case studies passes the unsliced list (`app/sitemap.ts:46`), confirming the inconsistency. Current corpora are off the boundary, so nothing is missing today. |
| WR-02 | Warning | Case study `seoDescription` has no 120-character floor (`text.max(160)` only), unlike news/blog `120–160` | **Fix required** (one-line validator gap) | `lib/product-case-studies.ts:73` vs `seoDescriptionIssue` in `lib/seo-text.ts`. All nine current descriptions are 135+ chars, so this is a latent guard gap, not a shipped violation. |
| WR-03 | Warning | `deriveSeoTitle` returns headlines ≤ 60 chars verbatim, skipping its own `clean()` dangling/balance check | **Fix required** (small consistency fix) | `lib/seo-text.ts:42` early-returns `text`; `clean` is only consulted on cut paths (`lib/seo-text.ts:47-55`). Explicit `seo_title` overrides are unaffected. |
| IN-01 | Info | News `toSources` accepts `http://`; citations can cite plaintext URLs | **Consider** — tighten to https or document intent | `lib/news.ts` `toSources` uses `/^https?:\/\//`; case study sources are https-only (`lib/product-case-studies.ts` frontmatter schema, T-50-02). Editorial links; not a security boundary. |
| IN-02 | Info | RSS xmlns prefix/URI interpolated unescaped | **Consider** — harden when namespaces gain a dynamic caller | `lib/feed.ts` `rssResponse`; sole caller passes a static URI (`app/news/rss.xml/route.ts`). No content-to-XML path today. |
| IN-03 | Info | Front matter can break llms/twin markdown structure (`#### ${q}` with internal newlines; `[title](url)` with `]`/`(` in title) | **Consider** — collapse whitespace in `toFaq`, escape source titles | `lib/llms.ts` `faqBlock` + news Sources lines; `toFaq` (`lib/blog.ts:123-131`) trims ends only. Authored-in-repo content; robustness, not vulnerability. |
| IN-04 | Info | Rendered `<title>` can be 61–62 chars (`MAX_TITLE = 62` vs `SEO_TITLE_MAX = 60`) | **Accepted** — owner decision (VERIFICATION N2) | `lib/seo.ts:4-5,53-55`. Recorded so the two constants are not silently "fixed". |
| IN-05 | Info | `hardCut` title path bypasses `balanced()` | **Consider** — validate or drop the bracket after cutting | `lib/seo-text.ts:34-36,55`. Cosmetic; length is guaranteed by `deriveValidSeoTitle`. |

## Prior findings (2026-10-26) — re-verified at HEAD

| ID | Severity | Disposition | Evidence at HEAD |
|----|----------|-------------|------------------|
| CR-01 | Medium (was open) | **Fixed — still fixed** | `deriveSeoTitle` word loop only inspects the first 61 chars and ends in surrogate-safe `hardCut` (`lib/seo-text.ts:34-55`); `resolveSeoFields` throws on out-of-bounds derivations via `deriveValidSeoTitle` (`lib/news.ts:127`, `lib/blog.ts:158`). |
| CR-02 | Medium (was open) | **Fixed — still fixed** | `ellipsize` clamps with `Math.max(end, 0)` and falls back to `hardCut` below the 120 floor (`lib/seo-text.ts:71-81`); `derivedDescriptionIssue` enforces the window (`lib/seo-text.ts:99-103`). |
| CR-03 | Low (was open) | **Fixed — still fixed** | `uniqueId` keeps the first section id plain and suffixes collisions `-2`, `-3`, seeded from `FIXED_IDS` (`lib/product-case-studies.ts:99-117`). |
| CR-04 | Low (was open) | **Fixed — still fixed** | `absolutizeHtml` rewrites both quote styles and every `srcset` candidate, skipping protocol-relative URLs (`lib/feed.ts`). |
| SR-03 | Low (was open) | **Fixed — still fixed** | Feed values go through `escapeXml`/`xmlUrl`; invalid stamps throw via `utcDate` (`lib/feed.ts`) and `toStamp` (`lib/blog.ts`). |
| IN-01 (2026) | Info | **Fixed — still fixed** | `ANCHOR` in `lib/entities.ts` matches `href=[" ... "]` in both quote styles; `lib/entities.test.ts` covers the single-quoted case. |
| IN-02, IN-04, IN-05, IN-06 (2026) | Info | **Accepted** (unchanged) | Carry-over from the 2026-10-26 disposition; no HEAD evidence contradicts them. |
| IN-03 (2026) | Info | **Partially fixed; accepted remainder** | Twin route is GET-only with `dynamicParams = false` and throws on mismatch (`app/md/[collection]/[slug]/route.ts`); duplicate-URL / non-GET-on-static-route behaviour remains documented Next behaviour (accepted). |

## Out of scope for this disposition

Verification items N-a (short-summary floor relaxed), N1 (ROADMAP "39 stories"
count vs 56 on disk), N2 (rendered title 61–62 chars — same as IN-04), N3
(after-crawl predates hardening), N11 (no case-study OG render test), and the
`ompos` source-URL owner item are recorded in `aimee-50-VERIFICATION.md` and the
SUMMARY follow-ups. They are owner/editorial decisions, not code findings, and are
not dispositioned here.
