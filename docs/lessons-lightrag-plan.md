# Lessons + LightRAG Plan (internal-curated)

Date: 2026-11-23. Spec n5 (SPE-37566) + n6 (SPE-37567). Audience: internal (q2). No verbatim republication.

## Sources (official, record URL + date + licence on ingest)

- TanStack: tanstack.com/libraries + per-library /(start|router|query|table|form|virtual|store|pacer|...) /latest (2026-11-23). Licence: MIT (verify per package at install).
- Rstack: rspack.rs/llms-full.txt + rsbuild.rs/guide/migration/vite + rstest.rs/guide/migration/vitest (2026-11-23). Licence: verify.
- Collect: curated notes with source links; scrape only where robots/licence permit. Raw vs cleaned separate; idempotent by hash (URL+version+text).

## Lessons (one per ADOPT row in tanstack-decision-matrix.md)

Query, Store, Table, Form, Virtual, Pacer — each: concept, when/not, minimal example matching site patterns (listings, draft card, tools, /book+/contact, listing windows, search debounce), pitfalls, perf/bundle. Frontmatter: library, source URL, version/date, licence, lesson type.

Publish: Rspress pages built 2026-11-23 (`npx rspress build` exit 0, 7 pages, `doc_build/` gitignored) — see `docs/rstack-migration-map.md` §2 step 7.

## LightRAG (Substrate) — blocked 2026-11-23, retained locally per q3 + graceful degradation

Attempts (programming-desk + agent-skills, fail-closed, nothing ingested):
- Schema discovered: page needs `{path, source_url, body}` — `no-source-url` without `source_url`; `outside-roots` for bare `lessons/...`, valid root is `docs/lessons/...`.
- `docs/lessons/query.md` → LightRAG `InternalServerError` at `chunk-000` (doc_ids `c13cf...`, `a975a...`); retry same name → `409 same-name conflict` (failed docs reserve names in shared namespace). Fabric `lightrag`/`tei` reports `ok` (2026-11-23T15:08:56Z); `corpus degraded` on freshness (580361s > 86400s). Backend processing, not infra — stop retrying (would poison namespace with failed docs).
- Recall probe 2026-11-23 (`mcp__substrate_docs_lightrag_query "TanStack Query server-state cache"`): backend `lightrag`, state `IDLE`/`served`, returns only unrelated Next.js chunk (score 0) — lessons miss as expected (not ingested). Query plane healthy; ingestion remains blocked. No recall pass claimed.

## Validation gates (n6)

Rsdoctor vs Next baseline (no unexplained growth), XPS parity (layout/focus/labels/contrast/reduced-motion), rslint/rstest no silent loss, license checks before install, sanitization before render, Vercel compatibility, rollback on any trigger (keep `pre-rstack` tag until Vercel live + parity + recall pass).
