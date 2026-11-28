# Decision Log — Rstack + TanStack upgrade

Date: 2026-11-23. All defaults from n2 + user clarifications. Spec: 01a208bd-1048-70c1-99e7-d7d0625f7e96.

## Settled (user answers, persisted in spec XML)

- q1 Scope = **full-replacement** (user chose over recommended marketing-only). Rebuild entire Next.js app on Rsbuild/Rspack, rebuild server features elsewhere. Risk accepted, do not relitigate beyond documenting triggers/rollback.
- q2 Docs access = **internal-curated** (recommended). Rspress/LightRAG internal; original lessons + excerpts/links, no verbatim republication.

## Defaults (non-blocking, proceed without asking)

- q3 Ingestion = **defer, retain locally**. Ship lessons in Rspress locally; prepare chunks/metadata, mark LightRAG ingestion blocked until endpoint/auth/metadata verified (no invention).
- q4 Vercel = **prepare build only**. Verify local build, document blocker (402 DEPLOYMENT_DISABLED billing) + next action; user deploys. No `vercel deploy --prod` attempt.

## Documented defaults for unknowns

| Ambiguity | Default | Not blocker unless… |
|---|---|---|
| Glitch page/cause | Unknown/blocked; sweep on XPS | Page reproduced → fix only that page. |
| Vercel status | Billing blocker, not code | Vercel re-enabled → resume audit. |
| Framework | Verified Next.js 16 (not Vite-only) | Plan remapped to full replacement. |
| rslib | No real library output (no exports) → document non-use | Library output appears → use Rslib. Trigger: package exports or shared lib/ package. |
| Rspress audience | Internal only | Licence proof for public verbatim → revisit. |
| TanStack done | Catalogue + matrix; adopt only justified | Unclear licence/maintenance → user decision, do not install. |
| Scraping | Curated notes if robots/licence blocks | Blocked → do not bypass; mark blocked. |
| LightRAG unavailable | Retain lessons locally in Rspress | Mark ingestion blocked, rerun later. |

## Rollback

- Dirty tree pre-existing (53 files) untouched. Create tag `pre-rstack-2026-11-23` before first toolchain edit (in Wave 3). Retain Vite rollback until: clean Rstack build + lint/tests green + rsdoctor no regression + XPS parity + Vercel live + LightRAG recall (if ingested). Any trigger in n6 (bundle growth, visual diff, lost tests, Vercel failure, unlicensed content, failed recall) reverts to rollback.

## TanStack adoption rule

One matrix row per library discovered live (web search at execution time). Adopt only if it replaces an existing pattern or fills a verified gap without visual/a11y regression. Start/Router = framework rewrite → defer/reject with reason (would replace Next already being replaced). No installs for completeness alone.
