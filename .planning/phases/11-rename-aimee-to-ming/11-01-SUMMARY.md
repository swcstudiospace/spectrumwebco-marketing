---
phase: 11-rename-aimee-to-ming
plan: 01
subsystem: ming-rename
tags: [rename, tavus, knowledge-base, routes]
provides:
  - docs/ming (21 documents incl. 00-ming-brief.md + README.md) and docs/ming/presentations (6 PDFs) with git history preserved
  - app/ming/kb and app/ming/presentations routes serving /ming/kb, /ming/kb/<slug>.md and /ming/presentations/<slug>.pdf
  - lib/ming-kb.ts and lib/ming-plans.ts with repointed importers, robots/sitemap on /ming/
  - scripts/tavus-pal.mjs contracts on swc-ming, spectrumweb-ming / spectrumweb-ming-voice, /ming/kb and /ming/presentations
affects: [phase 12 enterprise PAL configuration, phase 15 live cutover]
actuals:
  tokens: 12000
  tasks: 4
  commits: 0
tech-stack:
  added: []
  patterns:
    - "git mv for every path rename so history follows the files; exported symbol names unchanged, only module paths change"
key-files:
  moved:
    - docs/aimee/** -> docs/ming/** (00-aimee-brief.md -> 00-ming-brief.md)
    - app/aimee/** -> app/ming/**
    - lib/aimee-kb.ts -> lib/ming-kb.ts
    - lib/aimee-kb.test.ts -> lib/ming-kb.test.ts
    - lib/aimee-plans.ts -> lib/ming-plans.ts
    - lib/aimee-plans.test.ts -> lib/ming-plans.test.ts
    - lib/aimee-mock-meetings.test.ts -> lib/ming-mock-meetings.test.ts
  modified:
    - app/ming/kb/route.ts
    - app/ming/kb/[slug]/route.ts
    - app/ming/kb/route.test.ts
    - app/ming/presentations/[slug]/route.ts
    - app/ming/presentations/[slug]/route.test.ts
    - lib/ming-kb.ts
    - lib/ming-kb.test.ts
    - lib/ming-plans.test.ts
    - lib/ming-mock-meetings.test.ts
    - docs/ming/README.md
    - app/api/tavus/tools/build-plan/route.ts
    - app/api/tavus/tools/build-plan/route.test.ts
    - app/api/tavus/tools/compare-shapes/route.ts
    - app/meetings/[token]/page.tsx
    - app/robots.ts
    - app/sitemap.ts
    - scripts/tavus-pal.mjs
    - lib/tavus-drift.test.ts
    - MEETINGS-SETUP.md
    - content/blog/introducing-spectrum-web-co.md
    - .planning/phases/05-verification/05-USER-SETUP.md
    - .planning/tavus/mutation-plan.md
key-decisions:
  - "Mechanical rename per plan mapping (spectrumweb-ming, spectrumweb-ming-2, spectrumweb-ming-voice, swc-ming, /ming/...); the 'belongs to the previous PAL' advice stays structurally identical with the new names"
  - "Exactly one retirement note keeps the old names (MEETINGS-SETUP.md cutover step 5); mutation-plan.md Before-column history (Aimee Kim, old username held by pf4fee2148aa) stays as history, all forward-looking values renamed"
  - "aimeecodes in docs/ming/01-what-we-build.md untouched (unrelated product name); .planning/phases/01-aimee-knowledge-base and all other historical planning files untouched"
duration: 20min
completed: 2026-10-09
status: complete
---

# Phase 11 Plan 01: Rename aimee to ming Summary

**Every aimee path, module, route, Tavus contract and prose reference now says ming; only planning history, the aimeecodes product name and one retirement note still say aimee.**

## Performance
- **Duration:** about 20 minutes wall clock
- **Tasks:** 4
- **Files moved:** 37 paths (21 docs md + 6 PDFs + 5 app routes/tests + 5 lib modules/tests); **files edited:** 22

## Accomplishments
- Task 1: `git mv` moved docs/aimee to docs/ming (00-aimee-brief.md to 00-ming-brief.md), app/aimee to app/ming, and the five lib/aimee-* modules/tests to lib/ming-*; internal contents updated (DEFAULT_KB_DIR docs/ming, presentations dir, mock dir, relative imports, /ming/kb manifest URLs, /ming test URLs, ming fixture strings).
- Task 2: the four `@/lib/aimee-plans` importers repointed to `@/lib/ming-plans`; robots disallows /ming/, sitemap filters /ming/.
- Task 3: scripts/tavus-pal.mjs loads ../lib/ming-plans.ts with TAG swc-ming, defaults spectrumweb-ming / spectrumweb-ming-voice, manifest /ming/kb, decks /ming/presentations, updated help/warning/comments; drift fixtures on swc-ming / spectrumweb-ming-2.
- Task 4: MEETINGS-SETUP.md fully on ming names with exactly one retirement note; blog host Aimee to Ming (2 spots); 05-USER-SETUP.md on ming names except the retire-old-PAL sentence; mutation-plan.md forward values on ming, Before-column history kept.

## Files Created/Modified
Moved (git mv, history preserved): docs/ming/00-ming-brief.md + 19 docs + README.md + 6 presentations PDFs; app/ming/kb/route.ts, app/ming/kb/[slug]/route.ts, app/ming/kb/route.test.ts, app/ming/presentations/[slug]/route.ts, app/ming/presentations/[slug]/route.test.ts; lib/ming-kb.ts, lib/ming-kb.test.ts, lib/ming-plans.ts, lib/ming-plans.test.ts, lib/ming-mock-meetings.test.ts.
Edited (contents): all moved .ts files above plus docs/ming/README.md, app/api/tavus/tools/build-plan/route.ts + test, app/api/tavus/tools/compare-shapes/route.ts, app/meetings/[token]/page.tsx, app/robots.ts, app/sitemap.ts, scripts/tavus-pal.mjs, lib/tavus-drift.test.ts, MEETINGS-SETUP.md, content/blog/introducing-spectrum-web-co.md, .planning/phases/05-verification/05-USER-SETUP.md, .planning/tavus/mutation-plan.md.
Created: this SUMMARY (`.planning/phases/11-rename-aimee-to-ming/11-01-SUMMARY.md`).
Not committed (orchestrator commits per phase); no test/lint/build run (orchestrator gates).

## Decisions & Deviations
- None - plan executed exactly as written. Two judgement calls inscribed in the plan were applied: the script username-collision hint carries no literal old name so nothing was added there; mutation-plan.md Before-column entries (Aimee Kim, spectrumweb-aimee held by pf4fee2148aa) were kept as history while After/commands/paths/tags moved to ming.

## Verification
- `node --check scripts/tavus-pal.mjs` passes (only check run).
- `git status --short` shows R/RM renames plus modifications; docs/aimee, app/aimee, lib/aimee-* no longer exist.
- `grep -rn 'aimee' app lib --include='*.ts' --include='*.tsx'` returns nothing.
- Acceptance grep output (exact):
  - `MEETINGS-SETUP.md:93` retirement note (single line mentioning spectrumweb-aimee and swc-aimee)
  - `docs/ming/01-what-we-build.md:55` (aimeecodes, intentionally kept)
- `ls docs/ming | wc -l` = 22 (21 .md incl. 00-ming-brief.md + presentations/ with 6 PDFs).

## Next Phase Readiness
Phase 12 can configure the enterprise PAL on top of the ming paths, tag and usernames; Phase 15 retires pf4fee2148aa, its spectrumweb-aimee username and the swc-aimee documents.
