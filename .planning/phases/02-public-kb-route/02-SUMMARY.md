# Phase 2 Summary: Public KB Route

**Status**: Complete
**Commit**: feat(aimee): serve the Solutions Architect knowledge base at /aimee/kb

## What was built

- `lib/aimee-kb.ts` — filesystem loader for `docs/aimee/`.
  - `listDocuments(dir = docs/aimee)` → `{ slug, title, file }[]` sorted by slug; slug is the filename without `.md` (README included as `README`); title is the first `# ` heading or the slug. Only top-level `*.md` files whose slug matches `^[A-Za-z0-9][A-Za-z0-9._-]*$` are listed. Missing directory → `[]`.
  - `readDocument(slug, dir)` → markdown string or `null`. Rejects slugs failing the regex, containing `..`, `/` or `\`, and anything not in the `listDocuments` allowlist; additionally asserts the resolved path's dirname is the KB dir. Encoded input (`%2e%2e`) never matches the regex, so traversal is impossible.
  - `validSlug(slug)` and `KB_HEADERS` exported for the routes/tests. No caching, so `next dev` always reads the latest files.
- `app/aimee/kb/[slug]/route.ts` — GET strips an optional trailing `.md`, returns 200 `text/markdown; charset=utf-8` or a plain-text 404. Node runtime (default).
- `app/aimee/kb/route.ts` — GET JSON manifest `{ documents: [{ slug, title, url }] }`; `url` is `${origin}/aimee/kb/${slug}.md`, origin from `lib/http.origin()` (prefers `NEXT_PUBLIC_SITE_URL`, falls back to the request origin).
- `app/robots.ts` — added `"/aimee/"` to the existing disallow list.
- `app/sitemap.ts` — explicit page list (no dynamic crawl); added a defensive `.filter` excluding any `/aimee/` path.

## Headers (both routes, including the 404)

- `Cache-Control: public, max-age=300, s-maxage=300`
- `X-Robots-Tag: noindex`

## Tests

`lib/aimee-kb.test.ts` (fixtures in a vitest temp dir):
- listDocuments › lists only top-level .md files, sorted by slug, with the first H1 as title
- listDocuments › returns an empty list for a missing directory
- readDocument › returns the markdown for a known slug
- readDocument › rejects `../etc/passwd`, `..`, `%2e%2e`, `%2e%2e/outside-aimee-kb`, `foo/bar`, `nested/hidden`, `..\x`, `.hidden`, `""`, `01-what-we-build.md`, `unknown`
- readDocument › does not treat an encoded traversal as a valid slug

`app/aimee/kb/route.test.ts` (module mock points the loader at a fixture dir):
- GET /aimee/kb/[slug] › serves markdown with cache and noindex headers, with or without .md
- GET /aimee/kb/[slug] › returns a plain-text 404 for `missing.md`, `..%2F..%2Fetc%2Fpasswd`, `../etc/passwd`, `README.md.md`
- GET /aimee/kb › returns the manifest with absolute .md urls from the request origin
- GET /aimee/kb › prefers NEXT_PUBLIC_SITE_URL over the request origin

Results: `npm test` 11 files / 140 tests passing (22 new); `npm run lint` clean; `npx tsc --noEmit` reports no errors in the new files (pre-existing errors remain in unrelated stale `.next/types` and `app/news|tools/[slug]/page.tsx`).

## Notes

- `docs/aimee/` was being written concurrently by Phase 1, so tests use temp fixtures and never depend on its contents.
- Manifest URL shape for the Tavus crawler: `https://www.spectrumweb.co/aimee/kb/<slug>.md`.
