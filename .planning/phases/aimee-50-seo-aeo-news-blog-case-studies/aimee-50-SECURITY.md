---
phase: aimee-50-seo-aeo-news-blog-case-studies
status: SECURED
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-10-26
---

# Phase 50 Security Audit: SEO/AEO for news, blog and case studies

**Verdict:** SECURED
**ASVS level:** 1. **block_on:** high. **threats_open:** 0
**Closed:** 11/11 threats (T-50-01 to T-50-04 from `aimee-50-01-PLAN.md` `<threat_model>`, T-50-05 to T-50-11 added at close from the trust boundaries below). 9 mitigated, 2 accepted (T-50-07, T-50-10), plus the accepted infos listed under Accepted Risks.
**Scope:** the uncommitted working tree against HEAD `1338ff1`. Evidence is the read-only security review (`/tmp/swc-orch/review-security.md`: 3 low, 6 info, no critical, high or medium; source reads, `curl` against a production build, one-off scripts), the correctness review (`/tmp/swc-orch/review-correctness.md`), and re-reading of the current files by the scribe. The hardening wave (H3) addressed every low finding on this phase's files. The scribe made no product edits and ran no builds, tests or servers.

## Trust boundaries

| Boundary | Description |
|----------|-------------|
| Story frontmatter to metadata and JSON-LD | `seo_title`, `seo_description`, headlines and summaries cross into meta tags and a JSON script |
| Markdown body to twin, feeds, `llms-full.txt` | Authored HTML and markdown are re-emitted as `text/markdown`, RSS `content:encoded` and plain text |
| Slugs and dates to XML | File names and dates are placed in feed and sitemap elements |
| Case study `url` and news source URLs to links and `citation` | An https URL becomes an anchor, a `citation` node and a markdown link |
| Request slug to twin route | The request path selects a twin |
| Registry and content to llms files | Repository links and source paths reach public text files |
| Sync script to `docs/case-studies/seo` | A maintenance script deletes and writes files |

## Audit History

| Date | Pass | Result |
|------|------|--------|
| 2026-10-26 | Read-only security review of the whole branch | No critical, high or medium. 3 low (one on this phase's files: slugs and dates unescaped in XML), 6 info. |
| 2026-10-26 | Hardening wave H3 and close-out | SECURED, `threats_open: 0`. XML escaping and date validation fixed; infos accepted with reasons. |

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-50-01 | Tampering | medium | mitigate | CLOSED | **Escaping:** feed titles, descriptions, creators, categories and `media:content` values use `escapeXml` (`lib/feed.ts:6-7`); every `<link>`, `<guid>`, channel link and `atom:link` uses `xmlUrl` (`lib/feed.ts:10,66,83`), and the news sitemap uses `xmlUrl` for `<loc>` and `escapeXml` for `publication_date`, title and image (`app/news-sitemap.xml/route.ts:19,21`). **CDATA:** `]]>` is split across sections (`lib/feed.ts:27`). **Dates:** `toStamp` and `utcDate` throw for an unparseable date, so `Invalid Date` can never be emitted (`lib/blog.ts:82-86`, `lib/feed.ts:13-17`). **Finding closed:** the review's low finding (slug `x&y.md` made the feeds malformed) is fixed; `app/news-sitemap.xml/route.escaping.test.ts` builds a slug `fish&chips's` and asserts `assertWellFormedXml` plus `<loc>…fish&amp;chips&apos;s</loc>`; `lib/feed.test.ts` covers hostile titles, a CDATA terminator and an `&` slug. **Live check:** all five endpoints parsed with an XML parser. |
| T-50-02 | Information disclosure | high | mitigate | CLOSED | **Links:** `Repository:` lines in the llms files come from `repositoryNote`, which asks the registry for a URL and emits nothing for a private repository (`lib/llms.ts:9-14`). `app/llms.txt/route.test.ts:12-13,46-51` asserts that neither file contains `github.com/<owner>/substrate` or `/agent-substrate`. **Case study URLs:** `sources[].url` is validated as `^https:\/\/\S+$` (`lib/product-case-studies.ts:65`) and is set only for files verified to return 200 in public repositories (OmpOS, programming-desk, PumpGrok, purple-team, hypergrok-autonomous-desk; `content/case-studies/*.md`); JSON-LD cites only sources with a `url` (`lib/schema.ts:551`). **Built output:** the review's grep of `.next/server/app` and `.next/static`, and `curl` of `/tools/agent-substrate`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/tools`, `/deck` and the feeds, found no github.com, `.git` or raw URL for the private repository. The two registry exposures the review did find (client bundle, `/docs`) are phase 51 (see `aimee-51-SECURITY.md`). **Source paths:** see accepted risk IN-05. |
| T-50-03 | Tampering | medium | mitigate | CLOSED | **Allow-list:** `collection` is checked against `TWIN_COLLECTIONS` and the rewrite matches only `news\|blog\|case-studies` (`app/md/[collection]/[slug]/route.ts:13,22`; `next.config.ts:21`). **Slug:** it is used in a path only after the loader's own published list contains it (`lib/markdown-twin.ts:84-88` calls `meta(slug)` first). **Probes:** `../`, `%2e%2e%2f`, `_template`, `%00` and CRLF slugs returned 404 (11 curl variants). `dynamicParams = false`, `force-static`, and `generateStaticParams` enumerates only `twinSlugs`. **Headers:** `Link` is built from validated values, so no header injection. **Unreachable branch:** replaced by a `throw` so a mismatch fails the prerender (`route.ts:23`). |
| T-50-04 | Information disclosure | low | mitigate | CLOSED | Every twin response carries `X-Robots-Tag: noindex, follow` and `Link: <canonical>; rel="canonical"` (`route.ts:26-28`). `robots.txt` does not block `/md`, so the `noindex` header can be seen (review check 1). Duplicate fetchable URLs (`/md/<collection>/<slug>`, `.MD`) carry the same headers and are accepted (IN-03). |
| T-50-05 | Information disclosure | medium | mitigate | CLOSED | **Draft leakage:** every loader excludes files starting with `_` and drafts (`lib/news.ts:147,149`; `lib/blog.ts:130,132`), and case studies filter on `published` (`lib/product-case-studies.ts:150,155`). The twin resolves slugs through those loaders only (`lib/markdown-twin.ts:37,54,63-77`), and `lib/llms.ts`, the sitemap and the feeds read the same loaders. The review confirmed the unpublished `content/case-studies/openflow.md` returns 404 as `/case-studies/openflow.md` and appears in no sitemap, `llms.txt` or feed (its name occurs only inside published Autonogrammer sources). `app/md/[collection]/[slug]/route.test.ts` asserts a slug the loaders do not publish never yields a twin. |
| T-50-06 | Tampering | high | mitigate | CLOSED | **Breakout:** `components/JsonLd.tsx` is unchanged and replaces every `<` with `\u003c` after `JSON.stringify`, so content cannot close the script or open a comment. U+2028 and U+2029 are not a hazard in `application/ld+json`. **New fields:** every `articleNode` field comes from validated frontmatter, loader output or the registry (`lib/schema.ts:349-377`); `mentions` come from the tool table (`lib/entities.ts:20`), not from page text; `citation` only from `sources[].url`. `mentions` and `citation` keys are omitted when empty, so no `undefined` leaks. |
| T-50-07 | Tampering | medium | accept | CLOSED (accepted) | **New surfaces:** `content:encoded` (blog and case study feeds, CDATA) and the markdown twin re-emit `toHtml` output verbatim. **Pre-existing sink:** `lib/blog.ts` renders markdown with `marked` (`gfm`, custom `link` renderer) and no sanitizer; the review measured `<script>`, `<img onerror>` and `javascript:` links passing through. The consumers on the site (`dangerouslySetInnerHTML` in the blog, news, guides and case study pages) are unchanged from HEAD. **Built output:** 0 occurrences of `<script`, `<iframe`, `javascript:` or `onerror=` in the three feeds and the sitemaps. **Reason for accepting:** content is committed by the team, so the feeds and twin only repeat what the pages already serve. [INFERENCE] The risk is real only if news content ever becomes machine-generated from third-party text without review; the fix then is a sanitizer in `toHtml` and a scheme allow-list in the `link` renderer. |
| T-50-08 | Tampering | medium | mitigate | CLOSED | **Scheme:** case study `url` must match `^https:\/\/\S+$` (`lib/product-case-studies.ts:65`); news source URLs must match `^https?://` or are dropped (`lib/news.ts:87`); hero image sources must be site-relative or `https://` (`lib/news.ts:71`). So `javascript:` and `data:` cannot reach an anchor or a `citation`. **rel:** every `target="_blank"` anchor added or touched carries `rel="noopener noreferrer"` (`app/case-studies/[slug]/page.tsx:162`; `app/news/[slug]/page.tsx:114,126,137,219`); `ButtonLink external` is the existing component. `components/seo/Breadcrumbs.tsx` and `RelatedLinks.tsx` render internal links only. |
| T-50-09 | Tampering | low | mitigate | CLOSED | **Deletion bounds:** the script removes only names that `readdirSync` returns for `SEO_ARTIFACT_DIR`, that match `^(metadata-sheet\.csv\|schema-.+\.jsonld)$` and that are absent from the expected set (`lib/case-study-seo-artifacts.ts:10,66-68,78`; `scripts/sync-case-study-seo.ts:13`). `fs.rmSync` is non-recursive and names from `readdirSync` cannot contain `/` or `..`; slugs are file names, so `schema-<slug>.jsonld` cannot traverse. **Drift check:** `lib/case-study-seo-artifacts.test.ts` fails on missing, changed or stale files. **Residual:** the working-directory caveat is accepted (IN-06). |
| T-50-10 | Denial of service | low | accept | CLOSED (accepted) | Prerendered `force-static` routes answer POST, PUT, DELETE and OPTIONS with 200 from the response cache before method resolution (measured by the review on `/case-studies/ompos.md` and `/md/case-studies/ompos`; also true for any route with `generateStaticParams`), while the handler exports `GET` only (test asserts the exported handlers equal `["GET"]`). **Reason for accepting:** the body is read-only public content, the response has no side effect and no write path exists; Next's static-params handling offers no app-level switch. |
| T-50-11 | Elevation of privilege | low | mitigate | CLOSED | **No new secret or network surface:** the review's grep over the new files for `process.env`, `fetch`, XHR and WebSocket found only `NEWS_CONTENT_DIR` in `lib/markdown-twin.ts:36`, which mirrors the existing `lib/news.ts:9` (server-only, `path.resolve`d, e2e fixtures only). No secret pattern matched in the changed trees. The new CSS (`components/seo/seo.css`) adds no inline style, `@import` or external `url()`. The phase made no Tavus, PAL, Convex or env write. |

## Open (blocking: severity at or above block_on)

None.

## Open (non-blocking: severity below block_on)

None.

## Unregistered Flags

`aimee-50-01-SUMMARY.md` has no `## Threat Flags` section. Items the review raised outside this phase's files: the registry reaching the client bundle and `/docs` printing the private repository (phase 51, `aimee-51-SECURITY.md`), the quadratic tokenizer in `lib/case-study-reading.ts` on unterminated tags (phase 49; not reachable from real content because `marked` escapes an unterminated `<a ` to `&lt;a `), and `.claude/` plus `.vitest/json/output.json` being untracked and not gitignored (no secrets found; the orchestrator stages by explicit path).

## Accepted Risks

| ID | Risk | Severity | Rationale | Evidence |
|----|------|----------|-----------|----------|
| T-50-07 | Unsanitized markdown HTML now also appears in `content:encoded` and the twin | medium | Same input and sink as HEAD; team-committed content; built output clean | See T-50-07 |
| T-50-10 | Non-GET methods on the twin route return 200 | low | Read-only public static content; Next static-route behaviour, no fix available | See T-50-10 |
| IN-03 (aimee-50-REVIEW.md) | The twin is reachable at two URLs and with `.MD` | info | Both carry `noindex, follow` and the canonical `Link`; no indexing risk | `app/md/[collection]/[slug]/route.ts:26-28` |
| IN-05 (aimee-50-REVIEW.md) | Case study source `path` strings for private repositories (for example `faceless-desk, crates/faceless-core/src/transition.rs`) appear in `llms-full.txt`, the case study feed and the twin | info | The page already printed `source.path` on main; no URL is emitted and JSON-LD cites only sources with a `url`. Treat the `path` field as public; if a repository name must stay confidential, remove it from the source `path` in the content file | `lib/llms.ts:135`; `lib/markdown-twin.ts:74`; `app/case-studies/[slug]/page.tsx` |
| IN-06 (aimee-50-REVIEW.md) | `scripts/sync-case-study-seo.ts` is cwd-relative; from another directory it would delete the `schema-*.jsonld` files of that directory's `docs/case-studies/seo` and create the tree | info | Manual maintenance command documented as run from the repo root; deletions are bounded to the artifact name pattern in one directory | `lib/case-study-seo-artifacts.ts:8` |
| Security review finding 8 (phase 49) | Tokenizer cost on unterminated raw tags in `lib/case-study-reading.ts` | info | Phase 49 file; unreachable from `marked` output, which escapes an unterminated `<a ` | `/tmp/swc-orch/review-security.md` |

**threats_open:** 0
