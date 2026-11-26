---
phase: aimee-50-seo-aeo-news-blog-case-studies
status: SECURED
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-11-26
---

# Phase 50 Security Audit: SEO/AEO for news, blog and case studies

**Verdict:** SECURED
**ASVS level:** 1. **block_on:** high. **threats_open:** 0
**Closed:** 11/11 threats (T-50-01 to T-50-04 from `aimee-50-01-PLAN.md` `<threat_model>`, T-50-05 to T-50-11 added at close from the trust boundaries below). 9 mitigated, 2 accepted (T-50-07, T-50-10), plus the accepted infos listed under Accepted Risks.
**Scope:** retro verify against HEAD `9214d5d` (2026-11-26). All mitigations re-checked in current source: grep for `escapeXml`/`xmlUrl`/`cdata` in `lib/feed.ts`, `toStamp` in `lib/blog.ts`, `repositoryNote` in `lib/llms.ts`, `HTTPS_RULE` (`^https:\/\/\S+$`) in `lib/product-case-studies.ts`, `dynamicParams = false` + `noindex, follow` in `app/md/[collection]/[slug]/route.ts`, draft/`published` filters in `lib/news.ts` / `lib/blog.ts` / `lib/product-case-studies.ts`, `\u003c` serialiser in `components/JsonLd.tsx`, `isHttpsOrSitePath` / `^https?:\/\/` in `lib/news.ts`, `rel="noopener noreferrer"` on new-tab anchors, `ARTIFACT_FILE` + `rmSync` bounds in `lib/case-study-seo-artifacts.ts` / `scripts/sync-case-study-seo.ts`, and no `process.env`/`fetch` in the new lib files. The prior read-only review (2026-10-26: 3 low, 6 info, no critical/high/medium) and hardening wave H3 evidence still applies: no mitigation moved or regressed since. `verification.status` for this phase reports `stale` (covered sources moved after the 2026-11-12 verifier run) — that staleness is a verification-refresh note, not a security gap; every mitigation above was re-verified at HEAD.
**External human items (recorded, never pursued — no browser lab):** SEO title-length interpretation (rendered `<title>` can be 61–62 chars when the brand suffix fits; VERIFICATION N2) and short-summary description floor relaxation (VERIFICATION N-a). Both are owner/editorial decisions recorded in VERIFICATION.md; they are not threats, carry no `threats_open` weight, and were not investigated further.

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
| 2026-11-26 | Retro verify at HEAD `9214d5d` | All 11 mitigations present in current source; SECURED, `threats_open: 0`. Title-length and short-summary items recorded as external human decisions (no browser lab). |

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-50-01 | Tampering | medium | mitigate | CLOSED | **Escaping:** feed titles, descriptions, creators, categories use `escapeXml` (`lib/feed.ts:7`); every `<link>`, `<guid>`, channel link and `atom:link` uses `xmlUrl` (`lib/feed.ts:11,82,99`), and the news sitemap uses `xmlUrl` for `<loc>` and `escapeXml` for `publication_date`, title and image (`app/news-sitemap.xml/route.ts:23`). **CDATA:** `]]>` split (`lib/feed.ts:42-43`). **Dates:** `toStamp` throws for unparseable date (`lib/blog.ts:117`). Review low (slug `x&y.md`) fixed; `app/news-sitemap.xml/route.escaping.test.ts` pins it. Re-checked at HEAD. |
| T-50-02 | Information disclosure | high | mitigate | CLOSED | **Links:** `repositoryNote` emits `Repository:` only when registry yields a URL, nothing for private repositories (`lib/llms.ts:11-14`); `app/llms.txt/route.test.ts:13` asserts no private-repo link in either file. **Case study URLs:** `^https:\/\/\S+$` (`lib/product-case-studies.ts:79`); JSON-LD cites only sources with `url` (`lib/schema.ts:534+`). Re-checked at HEAD. |
| T-50-03 | Tampering | medium | mitigate | CLOSED | `dynamicParams = false`, `force-static`, `generateStaticParams` enumerates only `twinSlugs`; `isCollection` checks `TWIN_COLLECTIONS`; non-published slug → `throw` fails prerender (`app/md/[collection]/[slug]/route.ts:5,10,24`); `markdownTwin` resolves via loaders only (`lib/markdown-twin.ts`). Traversal probes (`../`, `%2e%2e%2f`, `_template`, `%00`, CRLF) 404 per prior review. Re-checked at HEAD. |
| T-50-04 | Information disclosure | low | mitigate | CLOSED | `X-Robots-Tag: noindex, follow` + `Link: <canonical>; rel="canonical"` on every twin response (`app/md/[collection]/[slug]/route.ts:27-28`). Re-checked at HEAD. |
| T-50-05 | Information disclosure | medium | mitigate | CLOSED | Loaders exclude `_`-prefixed files and drafts (`lib/news.ts:158`, `lib/blog.ts:148`), case studies filter on `published` (`lib/product-case-studies.ts`); twin/llms/sitemap/feeds read only those loaders. Prior review confirmed unpublished `openflow.md` returns 404 and appears nowhere. Re-checked at HEAD. |
| T-50-06 | Tampering | high | mitigate | CLOSED | `components/JsonLd.tsx` replaces `<` with `\u003c` after `JSON.stringify`; `articleNode` fields from validated frontmatter/registry only (`lib/schema.ts:351`), `mentions` from tool table, `citation` only from `sources[].url`. Re-checked at HEAD. |
| T-50-07 | Tampering | medium | accept | CLOSED (accepted) | Unsanitised `marked` HTML (`lib/blog.ts:4`, no sanitizer) reaches `content:encoded` and twins — same sink as HEAD, team-committed content, built output clean (0 `<script`/`<iframe`/`javascript:`/`onerror=`). Accepted; revisit if news content ever becomes machine-generated. |
| T-50-08 | Tampering | medium | mitigate | CLOSED | `isHttpsOrSitePath` (`lib/news.ts:77`), `^https?:\/\/` for sources (`lib/news.ts:99`), `^https:\/\/\S+$` for case-study URLs; every `target="_blank"` anchor carries `rel="noopener noreferrer"` (`app/case-studies/[slug]/page.tsx:160`, `app/news/[slug]/page.tsx:116,128,139,207`). Re-checked at HEAD. |
| T-50-09 | Tampering | low | mitigate | CLOSED | Deletion bounded to `ARTIFACT_FILE` (`^(metadata-sheet\.csv\|schema-.+\.jsonld)$`) names in `SEO_ARTIFACT_DIR` (`lib/case-study-seo-artifacts.ts:12,72`); `fs.rmSync` non-recursive; `scripts/sync-case-study-seo.ts:13`. Drift test pins artifacts. Residual cwd caveat accepted (IN-06). Re-checked at HEAD. |
| T-50-10 | Denial of service | low | accept | CLOSED (accepted) | Prerendered `force-static` routes answer non-GET with 200 from response cache (Next behaviour, no app-level switch); handler exports `GET` only, body is read-only public content, no side effects. Accepted. |
| T-50-11 | Elevation of privilege | low | mitigate | CLOSED | No `process.env`/`fetch`/XHR/WebSocket in new lib files; only `NEWS_CONTENT_DIR` (server-only, mirrors `lib/news.ts`). New CSS adds no `@import`/external `url()`. No Tavus/PAL/Convex/env write. Re-checked at HEAD. |

## Open (blocking: severity at or above block_on)

None.

## Open (non-blocking: severity below block_on)

None.

## Unregistered Flags

`aimee-50-01-SUMMARY.md` has no `## Threat Flags` section. Items outside this phase's files: registry reaching client bundle and `/docs` printing private repo (phase 51), quadratic tokenizer in `lib/case-study-reading.ts` (phase 49, unreachable via `marked`), untracked `.claude/` / `.vitest/json/output.json` (no secrets; explicit-path staging).

## Accepted Risks

| ID | Risk | Severity | Rationale | Evidence |
|----|------|----------|-----------|----------|
| T-50-07 | Unsanitized markdown HTML in `content:encoded` and twin | medium | Same input/sink as HEAD; team-committed content; built output clean | See T-50-07 |
| T-50-10 | Non-GET on twin returns 200 | low | Read-only public static content; Next static-route behaviour | See T-50-10 |
| IN-03 | Twin reachable at two URLs and with `.MD` | info | Both `noindex, follow` + canonical | `app/md/[collection]/[slug]/route.ts:27-28` |
| IN-05 | Case-study source `path` for private repos in `llms-full.txt`/feed/twin | info | Page already printed `source.path` on main; no URL emitted | `lib/llms.ts:120` |
| IN-06 | `scripts/sync-case-study-seo.ts` cwd-relative | info | Manual command run from repo root; bounded deletion | `lib/case-study-seo-artifacts.ts:8` |
| External human (VERIFICATION N2/N-a) | Title-length interpretation (61–62 char rendered `<title>`) + short-summary floor | n/a | Owner/editorial decisions, recorded not pursued; no browser lab | `aimee-50-VERIFICATION.md` Human Verification Required |

**threats_open:** 0
