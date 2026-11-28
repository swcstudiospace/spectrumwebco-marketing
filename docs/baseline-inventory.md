# Baseline Inventory — Spectrum Web Co (spectrumwebco-marketing)

Evidence date: 2026-11-23. Host: linux x64 (not XPS 15 owner machine). Branch: main (53 dirty files pre-existing, untouched).
Spec: /root/.omp/agent/ultrathink/sessions/01a208bd-1048-70c1-99e7-d7d0625f7e96.xml (n1 / SPE-37562).

## 1. Framework (verified, not assumed)

- package.json: Next.js 16.4.6, React 19.2.8, TypeScript ^5, Node ^24.22.1, single package `swc-site` (no monorepo, no exports).
- tsconfig.json: ES2017, bundler resolution, `@/* -> ./*`, excludes convex (separate convex/tsconfig.json).
- app/ App Router: 32 page.tsx routes (home, about, account, blog/[slug]+page/[n], book, case-studies, contact, deck, docs, guides, login, meeting/[token], meetings/[token], news, newsletter, products/[slug], services/[slug], tools/[slug], privacy, terms).
- API routes: app/api/ (meetings, tavus/webhook, account, auth, sms/inbound, gmail/inbound, contact). Middleware present (Vercel inspect shows `_middleware` lambda).
- Data: Convex 1.46.0 (Sydney `loyal-scorpion-703`), Supabase SSR 0.12.7 (auth: Google/X/email/wallet/phone). Server secrets via .env (SITE_SERVER_SECRET, TAVUS_*, TWILIO_*, RESEND_*) — see .env.example.
- Vercel: vercel.json regions syd1 + cron /api/gmail/inbound */15. Framework nextjs, Node 24.x. Project prj_7DOPQRiYex58CvX60uS9BurhjSnA, team swcstudiospace.

## 2. Vite mapping (baseline table)

Vite exists ONLY as Vitest's engine. No vite.config.*. `ls vite.config.*` → not found.

| Surface | Verified config | Rstack mapping (full-replacement scope) |
|---|---|---|
| Test runner | vitest.config.mts: `tsconfigPaths:true`, projects convex (edge-runtime, inline convex-test, convex/**) + node (lib/app/scripts/components). 234 files with describe/it, 107 *.test.* files. | Rstest: migrate projects, edge-runtime → Rstest environment, keep timeouts 15s. No Vite plugins/aliases to map. |
| Vite plugins | None found (grep vite/vitest refs: only vitest imports + `vi.mock`). | No equivalent needed; record gap as none. |
| Aliases | tsconfig `@/*`, vitest `tsconfigPaths:true`. | Rstest/Rspack: `resolve.alias` `@` → root. |
| Env | Next inline (`NEXT_PUBLIC_*`), runtime (Convex/Supabase/Tavus). scripts/build.mjs blanks CONVEX_URL + NEXT_PUBLIC_CONVEX_OFFLINE=1 for offline preview build. | Rsbuild/Rspack `define` for public vars; server vars stay Node (Convex actions / API routes). |
| Build | `node scripts/build.mjs` → runtime guard (Node ^24.22.1 + Bundled Undici >=7.30.1) → `convex deploy --cmd next build` on Vercel, `next build` locally. | **Full replacement decision**: `next build` (Turbopack) must be replaced by `rsbuild build` (Rspack). All Next server features (API routes, middleware, SSR, sitemap/robots, SEO handlers) must be rebuilt as Rsbuild output + serverless functions. See docs/rstack-migration-map.md (Wave 2). |
| Lint | eslint.config.mjs: next + next/core-web-vitals + typescript, ignore .next/out/build/next-env.d.ts/.planning qa-harness/convex/_generated. | Rslint: map nextVitals/typescript intent; Next-specific rules (e.g. no-img-element override for news/og) have no direct Rslint equivalent → itemise in docs/rslint-gaps.md. |
| E2E/visual | playwright.config.ts (local build+fake Supabase, 1 worker, 1440x900), playwright.audit.config.ts (deployed-site audit, 15 projects 320→2560, DPR 1-3, Chromium+WebKit). | Keep Playwright; Rsdoctor replaces bundle inspection (currently Next output). |

## 3. Pages, breakpoints, visual baseline

- CSS: globals.css tokens (--max 1360px, --header-h 64px), breakpoints max-width 1359px (desktop→compact), max-width 899px (phone, MOB-04 floor hide), hover/pointer, prefers-reduced-motion. content-card.css 3x3 windows (max-width 70% rules), cyber.css stage, listing.css, members.css.
- Rendered reference: owner reports XPS 15 local render looks cleaner / better resolution-optimised. This host cannot reproduce XPS DPR/scale; record as owner-trusted reference, compare before/after at 1440x900@1x (primary audit), 1920x1080@1x, 390x844@3x (primary).
- Accessibility baseline: semantic landmarks, skip-link, :focus-visible 2px violet, .visually-hidden, labels on forms, contrast fixes phase 52 (6008 cards, false positives), reduced-motion media queries present. No change yet.
- States baseline: loading (skeletons/CSS), empty (listings), error (login/error.tsx, not-found.tsx, Vercel DEPLOYMENT_DISABLED plain text), success (production Ready deployment dpl_Cieu6xQW6MLBBUtb6QTcBnhMeyTK). To be re-checked after migration.

## 4. Baselines (measured)

- Lint: `npm run lint` → `ESLint: No issues found`, exit 0 (2026-11-23).
- Tests: `npm test` (vitest run, 64.75s) → Test Files 1 failed | 233 passed (234); Tests 6 failed | 4885 passed (4891). All 6 failures in scripts/build.test.ts (`ENOENT: .../invocations` at runBuild line 155 — probe fixture race / missing build stub; pre-existing, no code changed yet except docs/). Recorded as baseline; do not treat as migration breakage.
- Build: not re-run in baseline (dirty tree + 53 pre-existing mods risk confusion). Prior baseline on c9628b8 tree: `next build` 279 static pages (STATE.md). `vercel inspect` size 44,664,540 lambda digest for home. Rsdoctor comparison pending Wave 3/4.
- Git rollback: `git status` 53 dirty (planning docs + app/api/lib/components). Tag/branch not created (no code changes yet). Rollback = `git stash` dirty + `git checkout -- .` for upgrade files only.

## 5. Vercel outage (see docs/diagnosis.md)

402 DEPLOYMENT_DISABLED on www.spectrumweb.co + direct vercel.app. Deployment records READY (4-5 days ago). Code cannot fix; billing/team disable. Blocker documented.

## 6. Glitch page (see docs/diagnosis.md)

Not yet reproduced on this host. Sweep requires XPS 15 (owner) + audit harness. Candidates: home (cyber stage), /news (3x3 window), /tools (cards), /meeting (glass). Do not guess fix.

## 7. Unknowns / defaults (n2)

- Glitch page/viewport: unknown → mark blocked, sweep on XPS.
- Vercel error: evidenced (402 DEPLOYMENT_DISABLED) → blocker, not code.
- Framework: verified Next.js (not Vite-only) → plan remapped to full replacement per user q1.
- rslib: no library exports → default no-op, document trigger.
- Substrate/LightRAG: interface unverified → Markdown lessons + deferred ingestion.
- Rspress audience: internal curated (user q2).
- TanStack done = catalogue + matrix, adopt justified only.
