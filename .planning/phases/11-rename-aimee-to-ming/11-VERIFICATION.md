---
phase: 11-rename-aimee-to-ming
verified: 2026-10-09T00:00:00Z
status: passed
score: 6/6 must-haves verified
---

# Phase 11: Rename aimee to ming Verification Report

**Phase Goal:** The repository matches the persona: the knowledge base, routes, libraries, tests, provisioning script contracts (tag, usernames, crawl URLs), setup docs, runbook and public prose all say ming; only the planning history, the unrelated product name aimeecodes and the retirement note for the old PAL still say aimee.
**Verified:** 2026-10-09
**Status:** passed
**Re-verification:** No — initial verification

All six plan must_haves (covering ROADMAP.md Phase 11 success criteria 1–4) verify against the working tree. Gate results below are cited from the orchestrator per assignment (tsc 0 errors, eslint 0 problems, vitest 27 files / 260 tests pass, next build ok serving /ming/* routes, both dry runs exit 0); the verifier independently re-ran only the two allowed script commands (`node --check scripts/tavus-pal.mjs` → pass; both dry runs → exit 0, printing `swc-ming` / `spectrumweb-ming` / `spectrumweb-ming-voice`).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `docs/ming` holds the 21 documents (`00-ming-brief.md` … `README.md`) and `docs/ming/presentations` the 6 PDFs; `docs/aimee` and `app/aimee` do not exist | ✓ VERIFIED | `ls docs/ming/*.md \| wc -l` = 21; `ls docs/ming/presentations/*.pdf \| wc -l` = 6; `ls docs/aimee` and `ls app/aimee` → No such file or directory; `ls lib/aimee-kb.ts` → absent, `lib/ming-kb.ts` + `lib/ming-plans.ts` present |
| 2 | `app/ming/kb/route.ts`, `app/ming/kb/[slug]/route.ts` and `app/ming/presentations/[slug]/route.ts` serve `/ming/kb`, `/ming/kb/<slug>.md` and `/ming/presentations/<slug>.pdf` with `KB_HEADERS` and the same 404 behaviour; manifest URLs are `/ming/kb/<slug>.md` | ✓ VERIFIED | `app/ming/kb/route.ts:1,9,11` imports `KB_HEADERS, listDocuments`, builds `` `/ming/kb/${slug}.md` ``; `app/ming/kb/[slug]/route.ts:1,7,9` 404 + `text/markdown` with `KB_HEADERS`; `app/ming/presentations/[slug]/route.ts:3,12,26` 404 + `application/pdf` with `KB_HEADERS` |
| 3 | `lib/ming-kb.ts` (`DEFAULT_KB_DIR` `docs/ming`) and `lib/ming-plans.ts` exist with the same exports; no file imports `@/lib/aimee-kb` or `@/lib/aimee-plans`; `scripts/tavus-pal.mjs` loads `../lib/ming-plans.ts` | ✓ VERIFIED | `lib/ming-kb.ts:6` `DEFAULT_KB_DIR = … "docs", "ming"`; `grep -rn "aimee-plans\|aimee-kb" app lib scripts` → 0 hits; `scripts/tavus-pal.mjs:10` `load("../lib/ming-plans.ts")`; `grep -rn 'aimee' app lib --include='*.ts' --include='*.tsx'` → nothing |
| 4 | `app/robots.ts` disallows `/ming/` and `app/sitemap.ts` excludes `/ming/`; neither mentions `/aimee/` | ✓ VERIFIED | `app/robots.ts:6` `disallow: ["/ming/", …]`; `app/sitemap.ts:64,66` comment + `!path.startsWith("/ming/")`; no `aimee` in either file |
| 5 | `scripts/tavus-pal.mjs`: TAG is `swc-ming`, defaults are `spectrumweb-ming` and `spectrumweb-ming-voice`, manifest is `${siteUrl}/ming/kb`, decks are `${siteUrl}/ming/presentations/<name>.pdf`; help, warnings and collision hint say the new names; drift fixtures follow | ✓ VERIFIED | `scripts/tavus-pal.mjs:17` `TAG = "swc-ming"`; `:33` defaults `spectrumweb-ming-voice` / `spectrumweb-ming`; `:481` manifest `/ming/kb`; `:729` decks `/ming/presentations/`; `:53` help, `:483` comment naming `app/ming/kb/route.ts`, `:702` "deploy the site with docs/ming first" warning, `:211` "swc-ming Knowledge documents" RAG comment; `node --check` passes; `lib/tavus-drift.test.ts:13-14,35,39,187` fixtures on `swc-ming` / `spectrumweb-ming-2`, zero `swc-aimee`/`spectrumweb-aimee`; both dry runs exit 0 printing `swc-ming` + `spectrumweb-ming(-voice)` (re-run by verifier) |
| 6 | `git grep -n -i aimee -- ':!.planning'` returns only `docs/ming/01-what-we-build.md` (`aimeecodes`) and one `MEETINGS-SETUP.md` retirement note | ✓ VERIFIED | Exact output (re-run by verifier): `MEETINGS-SETUP.md:93` retirement note (old PAL `pf4fee2148aa` holds `spectrumweb-aimee` + `swc-aimee` documents) and `docs/ming/01-what-we-build.md:55` (`aimeecodes`, unrelated product name, intentionally kept) — 2 hits, both allowed |

**Score:** 6/6 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/ming-kb.ts` | KB module at the new path | ✓ VERIFIED | `DEFAULT_KB_DIR` → `docs/ming`; exports unchanged; imported by both kb routes |
| `lib/ming-plans.ts` | `BUILD_PLANS` catalogue at the new path | ✓ VERIFIED | Loaded by `scripts/tavus-pal.mjs:10`; no `aimee-plans` importers remain |
| `app/ming/kb/route.ts` | Manifest at `/ming/kb` | ✓ VERIFIED | Builds `/ming/kb/<slug>.md` URLs, `KB_HEADERS` on response |
| `scripts/tavus-pal.mjs` | `swc-ming` tag, `spectrumweb-ming` usernames, `/ming` URLs | ✓ VERIFIED | TAG, both defaults, manifest + deck URLs, help/warnings all on new names |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/tavus-pal.mjs` | `app/ming/kb/route.ts` | `fetchManifest` GETs `${siteUrl}/ming/kb`, POSTs each document url to Tavus | ✓ WIRED | `:481` manifest URL; `:483` comment cites the route; dry run prints `swc-ming` docs flow (exit 0) |
| `app/ming/presentations/[slug]/route.ts` | `lib/ming-plans.ts` | Allowed slugs = `how-we-build` + keys of `BUILD_PLANS` | ✓ VERIFIED | Route imports from `@/lib/ming-plans`; no `aimee` specifier anywhere in `app`/`lib` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Manifest response | `documents` (`slug`, `title`, `url`) | `listDocuments()` over `docs/ming` | Yes — dry run fetches `${siteUrl}/ming/kb` and upserts 21 docs + 6 decks; 05-USER-SETUP.md step asserts 21-length manifest and 27 `ready` documents | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Script syntax | `node --check scripts/tavus-pal.mjs` | pass (re-run by verifier) | ✓ PASS |
| Meet dry run | `SITE_URL=https://www.spectrumweb.co node scripts/tavus-pal.mjs --dry-run --skip-documents` | exit 0, prints `swc-ming` + `"username": "spectrumweb-ming"` (re-run by verifier) | ✓ PASS |
| Outbound dry run | same + `--outbound` | exit 0, prints `swc-ming` + `"username": "spectrumweb-ming-voice"` (re-run by verifier) | ✓ PASS |
| tsc / eslint / vitest / next build | orchestrator gates | tsc 0 errors, eslint 0 problems, 27 files / 260 tests pass, build ok with `/ming` routes (cited, not re-run per assignment) | ✓ PASS (cited) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| REN-01 | 11-01 | Folders/modules move to ming; importers, robots/sitemap on `/ming/` | ✓ SATISFIED | Truths 1–4 above |
| REN-02 | 11-01 | Script tag/usernames/URLs on ming; drift fixtures; dry runs exit 0 | ✓ SATISFIED | Truth 5 above |
| REN-03 | 11-01 | Runbook, mutation plan, README, guide, blog on ming/Ming; one retirement note keeps old identity | ✓ SATISFIED | `docs/ming/README.md` (Ming, `swc-ming`, `/ming/kb`); `content/guides/ai-hosted-intro-call.md:13,17` (Ming Chen); blog lines 28/176 (Ming, no Aimee); `05-USER-SETUP.md` (`/ming/kb`, `swc-ming`, `spectrumweb-ming-2`, Ming); `mutation-plan.md` After/commands on ming, Before-column history only; `MEETINGS-SETUP.md` (`swc-ming` ×3, single `swc-aimee` line :93) |
| REN-04 | 11-01 | Acceptance grep + lint/tests/build pass | ✓ SATISFIED | Truth 6 above; orchestrator gates cited |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `.planning/phases/05-verification/05-USER-SETUP.md` | 48 | Parenthetical "(`spectrumweb-ming` belongs to `pf4fee2148aa`)" — factually wrong; `pf4fee2148aa` holds `spectrumweb-aimee`, not `spectrumweb-ming` (mechanical-rename artifact: the old name was replaced inside a sentence describing the OLD PAL's holdings) | ⚠️ Warning | Low — the commands around it are correct (they use the fresh `spectrumweb-ming-2`), but an operator reading the justification will get the wrong mental model of which username is taken. One-line fix, e.g. "(`spectrumweb-aimee` belongs to `pf4fee2148aa`, so mint a fresh `spectrumweb-ming-*` name)". Non-blocking: no success criterion is violated (the plan's Task 4 acceptance only requires no stray `aimee`, which holds — and re-adding the old name here would break the acceptance grep, so the fix must describe the old PAL without spelling the old username, or accept a third grep hit). Suggested owner: Phase 12 or a fast follow-up |
| `docs/ming/01-what-we-build.md` | 55 | `aimeecodes` | ℹ️ Info | Intentional — unrelated product name, explicitly excluded by plan/CONTEXT |
| `MEETINGS-SETUP.md` | 93 | `spectrumweb-aimee` + `swc-aimee` in retirement note | ℹ️ Info | Intentional — the single allowed retirement note (truth 6) |

No TODO/FIXME/XXX, stubs, placeholders, or console-log-only handlers found in phase files.

### Human Verification Required

None. No live Tavus/Convex credentials are needed for this phase: nothing is created, patched, or retired — the old PAL `pf4fee2148aa` is untouched until Phase 15, and both dry runs were re-run locally with `--skip-documents` (no network, no key).

### Gaps Summary

No gaps. All four ROADMAP success criteria (six plan must_haves) hold in the working tree with grep, file-read, and dry-run evidence gathered by the verifier. The single ⚠️ Warning above is a docs-accuracy nit that violates no criterion and is left for Phase 12 or a fast follow-up. Status is `passed`; Phase 12 may proceed.

---

_Verified: 2026-10-09_
_Verifier: Claude (gsd-verifier)_
