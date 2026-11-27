# Rstack Migration Map — Full Replacement (q1)

Date: 2026-11-23. Spec n3 (SPE-37565). Scope: full replacement of Next.js app on Rsbuild/Rspack. Vite = Vitest engine only.

## 1. Mapping table (every discovered Vite/Next option → Rstack)

| # | Discovered (baseline) | File | Equivalent | Notes / gap |
|---|---|---|---|---|
| V1 | vitest, vite 8.3.8, `defineConfig` from vitest/config, tsconfigPaths | vitest.config.mts, package.json | Rstest config (Rspack-powered). Projects: convex edge-runtime → Rstest env; node → node env. Keep 15s timeouts. | Rstest migrate-from-vitest guide: same API, no Vite plugins to map. Verify `npm view rstest` at install. |
| V2 | `@/*` alias + tsconfigPaths:true | tsconfig.json | Rsbuild/Rspack `resolve.alias` `@` → repo root | Direct. |
| N1 | `next build` (Turbopack) via scripts/build.mjs + `convex deploy --cmd` | scripts/build.mjs, package.json build | `rsbuild build` (Rspack) output → Vercel static + serverless. **Highest risk**: API routes, middleware, SSR, sitemap/robots, OG image handlers must be rebuilt (see §3). | No direct equivalent — this is the rewrite. Rollback = keep `scripts/build.mjs` until parity. |
| N2 | Redirects/rewrites/headers (tools/agent-* → tools/:tool, md twins, HSTS/CSP) | next.config.ts | Rsbuild server (or Vercel vercel.json redirects/headers) | Map 1:1 in vercel.json. |
| N3 | Turbopack root, inlineCss, optimizePackageImports animejs/three | next.config.ts | Rspack optimization + Rsbuild plugins (keep animejs/three lazy) | Inline CSS not needed on Rsbuild. |
| L1 | eslint next + core-web-vitals + typescript | eslint.config.mjs | Rslint (typescript-go). Next-specific rules have no equivalent → gaps in docs/rslint-gaps.md | `lint` script swaps to `rslint` after parity; keep eslint until then (no competing build path — linter is not build). |
| D1 | No library exports | package.json | Rslib: **not applicable**. Trigger for future use: publish shared `lib/` as npm package or extract component library. | Do not invent library. Re-verified 2026-11-27: `package.json` is `private: true` with no `exports`/`main`/`module`/`types`/`files`/`publishConfig`; no `rslib.config.*` anywhere; `rsbuild.config.ts` declares only app entries (`source.entry`), no library/dts output. Tool exists (`@rslib/core 1.1.0`, MIT per `npm view`) but there is no publish entry to wire — do not add the dep. Trigger: a real `exports` + `rslib.config.ts` + publish need appears; wire then. |
| D2 | docs/ming KB served via /ming/kb handlers | app/ming, docs/ming | Rspress: MDX docs site for lessons (internal). KB handlers stay on new server until parity. | Rspress `rspress build` must succeed, no broken links. Re-run 2026-11-27 (`npx rspress build`, exit 0): `doc_build/` 604K, 8 HTML (7 content pages + 404) covering Store/Form/Virtual/Pacer + Query/Table lessons. SSG falls back to CSR on several pages (Rspress warning, not an error); output tree stays gitignored via `doc_build/` in `.gitignore` (note in `docs/lessons-lightrag-plan.md`). |
| A1 | Next bundle (44.6MB lambda home) | vercel inspect | Rsdoctor (`@rsdoctor/rspack-plugin`) on Rsbuild output vs Next baseline | Largest contributors: three.js, animejs, Supabase, Convex. No unexplained growth allowed. |

## 2. Order (n3 decomposition — do not skip)

1. This map (done).
2. Rsbuild + Rspack parity build: static marketing routes first (home, about, blog, news, case-studies, guides, docs, tools, products/services), then server features (API routes, middleware, auth). Verify clean `rsbuild build` + dev reload on XPS.
3. Rslib evaluation (document non-use + trigger — done above, re-check at build time).
4. Rsdoctor comparison vs Next baseline in docs/rsdoctor-comparison.md.
5. Rslint migration (config + gaps file, clean or waived list).
6. Rstest migration (config + helpers, full suite green, no deleted tests).
7. Rspress scaffold (config under docs/rspress/ or docs/ — exact name confirmed in baseline; build + preview + links).
8. Vite removal (remove vite devDep + vitest config, keep migration note) only after parity + Vercel live. Tag `pre-rstack-2026-11-23` before step 2.

## 3. Server rebuild inventory (full replacement)

- API: /api/meetings, /api/tavus/webhook, /api/account/*, /api/auth/* (email/sms hooks, event, recovery), /api/contact, /api/gmail/inbound, /api/sms/inbound, /api/meetings/notify|genui.
- Supabase SSR auth (5 methods) + PKCE cookie model, Convex client/server, Tavus room join.
- SEO: sitemap.ts, robots.ts, llms.txt/llms-full.txt, OG images, md twins rewrites.
- Middleware: auth/session gating (Vercel `_middleware`).
Each must have parity tests (existing Vitest → Rstest) before cutover.

## 4. Package verification (do not invent)

Verified via `npm view` 2026-11-23 (all MIT): @rsbuild/core 2.3.3, @rspack/core 2.3.3, rspress 1.47.2, @rsdoctor/rspack-plugin 1.6.5, @rstest/core 0.12.6 (`rstest` npm name 404 — use @rstest/core + @rstest/coverage-istanbul 0.12.6 + @rstest/adapter-rsbuild 0.12.6), @rslint/core 0.10.1 (`rslint` 404, @rslint/cli 0.0.1 placeholder — use @rslint/core). TanStack (for Wave 4): @tanstack/react-query 5.108.4, @tanstack/react-form 1.33.5, @tanstack/react-table 9.3.1, @tanstack/react-virtual 3.14.28, @tanstack/react-store 0.11.4 (alpha), @tanstack/pacer 0.23.1 (beta). Never `npm install rstest`/`rslint` (unpublished names). Re-verify at install time.

## 5. Vercel output

Rsbuild `output.dist` must be Vercel-compatible (static + functions). vercel.json regions syd1 + cron preserved; add redirects/headers moved from next.config.ts. If Vercel cannot consume output → blocker, not a reason to abandon deployment.
