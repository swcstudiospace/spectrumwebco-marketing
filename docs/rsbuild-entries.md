# Rsbuild Entries Inventory — Wave 3 Parity Order

Date: 2026-11-23 (updated 2026-12-19). Spec n3 (SPE-37565) step 2. Probe today: `src/index.tsx` only (190.4kB). Full parity needs all entries below + server rebuild. Order: static marketing first, then server features. `npm run build:rsbuild` builds the Rsbuild entries and runs non-blocking in CI (2026-12-19, SPE-52461: 27 entries, exit 0; `continue-on-error` until parity concludes); `rspress build` is not wired as an npm script or CI step because it rendered its pages but did not exit within 150 s. Do not point `npm run build` at Rsbuild until parity + Vercel + XPS pass (rollback tag `pre-rstack-2026-11-23` retained).

## Static entries (32 page routes → Rsbuild `source.entry`)

| Entry | Next route | Rsbuild entry (planned) | Notes |
|---|---|---|---|
| index (probe, done) | `/` (app/page.tsx) | `src/index.tsx` | Static shell only; real home needs Spine/rig/3D — not parity yet. |
| about | `/about` | `src/entries/about.tsx` | Product-card chapters, no fetch. |
| blog | `/blog`, `/blog/[slug]`, `/blog/page/[n]` | `src/entries/blog.tsx` | Listing windows + article; uses ListingGrid HTML pattern. |
| news | `/news`, `/news/[slug]`, `/news/page/[n]` | `src/entries/news.tsx` | NewsFeed (Pacer-wired) + ListingGrid; RSS/sitemap stay. |
| case-studies | `/case-studies`, `/case-studies/[slug]`, pagination | `src/entries/case-studies.tsx` | Engine chapters; SEO entities. |
| guides | `/guides`, `/guides/[slug]`, pagination | `src/entries/guides.tsx` | Same window pattern. |
| tools | `/tools`, `/tools/[slug]` | `src/entries/tools.tsx` | Product cards (Table deferred — no table markup). |
| products/services | `/products`, `/products/[slug]`, `/services`, `/services/[slug]` | `src/entries/products.tsx`, `src/entries/services.tsx` | Registry-driven copy. |
| account/book/contact/deck/docs/login/newsletter/meeting | member/auth/booking | LAST (server-coupled) | Need Supabase SSR + Convex + Tavus; do not start until static parity green. |

Static cutoff: build marketing entries, `RSDOCTOR=true rsbuild build`, compare vs Next client bundles, XPS screenshots at 1440/1920/390. No visual redesign.

Status 2026-11-23: 15 shells built (490.8kB). Remaining `[slug]`/`page/[n]` (11 entries) are **blocked on TanStack Router decision** (matrix defers Router post-parity) — one entry per pattern resolving `slug`/`n` at runtime, not 11 hardcoded files. Do not fake them as first-record shells. Account/book/login/meeting (server-coupled) stay LAST until static parity green + server rebuild ordered.

## Server rebuild (after static green)

API routes (`app/api/meetings`, `tavus/webhook`, `account/*`, `auth/*`, `sms/inbound`, `gmail/inbound`, `contact`, `meetings/notify|genui`) + middleware (`_middleware`) + SEO handlers (`sitemap.ts`, `robots.ts`, `llms.txt`, OG images, `md/` twins) + rewrites/redirects/headers from `next.config.ts` → `vercel.json` + serverless functions. Each needs Rstest parity tests (see `docs/rstest-gaps.md` atomic cutover) before cutover. `convex/` stays (Convex actions, not a bundler).

## Duality + Vite removal

Unify `@rsbuild/core` 2.x (root) vs 1.3.22 (rspress nest) on Rspress v2 upgrade before cutover. Remove `vite`/`vitest.config.mts` only after: clean Rsbuild build + lint/tests green or waived + Rsdoctor no regression + XPS parity + Vercel live + LightRAG recall (if ingested). Rslib stays non-applicable (no library exports; trigger = publish `lib/`).
