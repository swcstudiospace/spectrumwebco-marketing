---
phase: aimee-33-v2-0-debt-closure
plan: 03
subsystem: pal-script
tags: [tavus, drift, knowledge-base, vitest, prompt-budget]
requires: []
provides:
  - README-excluded listDocuments feeding the kb manifest and checkDrift expected names
  - Precise per-tool and document name-set comparison in lib/tavus-drift.ts
affects: [aimee-33-04 Hindsight recall (coexists on unrelated files)]
actuals:
  tokens: 12000
  tasks: 4
  commits: 0
tech-stack:
  added: []
  patterns: [AST source-scan guards for the PAL script, in-narrowing for unknown live payloads, name-set drift rows]
key-files:
  created: [lib/tavus-pal-script.test.ts]
  modified: [lib/ming-kb.ts, lib/ming-kb.test.ts, app/ming/kb/route.test.ts, docs/ming/README.md, scripts/tavus-pal.mjs, lib/tavus-drift.ts, lib/tavus-drift.test.ts, .env.example, MEETINGS-SETUP.md, docs/ming/09-tools-slides-and-voice.md]
key-decisions:
  - "Per-tool auth compares as one name-plus-location row (tools.<name>.auth), matching the PATTERNS row naming"
  - "Authored tools missing method default to POST, the documented Tavus default; live tools missing method stay unknown"
  - "Room identity print removed entirely with the conferencing branches; no static replacement line"
  - "Doc 09 meet budget figure recomputed arithmetically to 4,987 (-8 chars from the sentence swap); orchestrator dry-run confirms"
requirements-completed: [DEBT-03, DEBT-09, DEBT-11, DEBT-13]
duration: 45min
completed: 2026-10-12
status: complete
---

# Phase 33 Plan 03: PAL Script and Drift Summary

**README leaves the knowledge base, the prompt describes the in-video room, the conferencing identity is fully removed, and `--check` compares per-tool definitions and document name sets.**

## Task 1: Exclude the operator README from the knowledge base (D-15)

- `lib/ming-kb.ts`: `listDocuments` skips `readme.md` case-insensitively, so the README is not listed, not served (`/ming/kb/README.md` now 404s through `readDocument`), and not in the manifest the script ingests. Routes unchanged; they inherit through `listDocuments`.
- `lib/ming-kb.test.ts`: listing expects only the two numbered docs; `readDocument("README")` moved into the reject list; new explicit case proves a lower-case `readme.md` is never listed in any casing.
- `app/ming/kb/route.test.ts`: fixture keeps writing `README.md`; manifest expectation drops the README entry; `README.md`, `README` and `readme` join the 404 cases.
- `docs/ming/README.md`: heading to `## Documents (32)`, index line removed, count sentence to "Thirty-two documents in all (00-31)." with the mock-meetings sentence kept.
- `lib/ming-venue.test.ts` untouched (reads `readdirSync` directly, unaffected).

## Task 2: In-video prompt sentence and conferencing removal (D-11, D-12)

- `scripts/tavus-pal.mjs`: `overlaysSection` body replaced with the exact D-11 sentence (header and safety clauses kept, no extra sentence). Removed: the `conferencingOff`/`explicitUsername`/`username`/`allowlist` block (replaced with a two-line no-conferencing note), the usage flag line, `const conferencing`, the dry-run layer spread, the username pre-check, the create-layer branch (always `liveLayers`), the update branch (now only the unconditional remove-PATCH when a live layer exists), the `email` variable, the Room identity print, and the check-hint env construction.
- `lib/tavus-pal-script.test.ts` (new, under `lib/` so vitest collects it): AST guards proving the meet prompt carries the in-video sentence without "Beside your video", the `## Overlays` source is only the `${outbound ? "" : overlaysSection}` span, and the script text contains no `tavusinvite`, `TAVUS_CONFERENCING` or `TAVUS_INVITE_ALLOWLIST`. Never imports the script.
- `.env.example`: deleted the three conferencing lines; the `env-example` guard passes once the script stops reading them.
- `MEETINGS-SETUP.md`: every conferencing mention rewritten (venue, create command, username scarcity, optional vars, cutover steps, production ids, troubleshooting row, voice setup) to no invite identity with PATCH-away convergence and check-as-drift. The check paragraph and the knowledge-base paragraph also updated to the precise D-13 comparison (per-tool URL/method/auth/parameter names; ready name-set vs manifest).
- `docs/ming/09-tools-slides-and-voice.md`: Overlays paragraph reworded to the in-video room; meet figure 4,989 to 4,987 (the sentence swap removes exactly 8 chars, so the chars/4 estimate drops by 2; outbound stays 4,979). Orchestrator dry-runs confirm.

## Task 3: Precise tool and document comparison in check (D-13)

Tavus API reference read first via `tavus-docs` MCP: `GET /v2/pals/{id}/tools` returns `data[]` with `name`, `parameters` (JSON Schema), `delivery.api.{url, method, auth.{type, name, location}, body_template}` (secrets scrubbed); `GET /v2/documents` returns `data[]` with `document_name`, `status`, `tags`. Only these fields enter the comparison.

- `lib/tavus-drift.ts`: `PalExpectation` drops `conferencing`, gains `tools: AuthoredTool[]` and `documentNames: string[]`; `PalLive` gains full `liveTools` objects and `liveReadyDocumentNames`. `diffPal` keeps the no-identity conferencing rows unconditionally, emits the `tools` name-set row plus per-tool `url` (trailing-slash normalised), `method`, `auth` (name plus location), `parameters` and `required` name-set rows, and the `documents` name-set row. `body_template` text and schema ordering never count; extra server fields ignored; anything unreported is `unknown`. New code uses `in` narrowing with no local guard functions, per project rules.
- `lib/tavus-drift.test.ts`: rewritten with two representative authored tools (recap, lookup) plus server-extra fields proving extras are ignored, and generic face id `r-face-fixture`. Cases prove wrong URL/method/auth/parameter/required drift, trailing-slash and template-placeholder and description differences do not, stale/renamed documents drift while reorder does not, and unreported fields are unknown.
- `scripts/tavus-pal.mjs` `checkDrift`: keeps full live tool bodies, passes `[recapTool, lookupTool, ...meetingTools]` as expected tools, builds expected document names from `listDocuments()` (README excluded, offline via the existing `tsImport` loader) plus `CHAPTERS`, and maps ready tagged documents to `document_name`. The `readdirSync` import is gone.

## Task 4: MEETINGS-SETUP.md voice-recap timing note (D-05)

Rewrote only that paragraph: `application.transcription_ready` stores the transcript and arms `voiceRecapDueAt` without sending; `application.recap_ready` sends when the transcript is present and claimable; the sweep fallback sends through the `voice-recap` notify kind bounded by `MAX_RECAP_ATTEMPTS`. Backticked fields and the 90-second lease phrasing kept. Docs only, no code touched.

## Deviations

None structural. Minor judgments, all within the locked decisions: auth compared as one row per PATTERNS naming; POST default for authored tools missing method; Room identity print deleted rather than replaced; check/KB doc paragraphs updated for D-13 accuracy beyond the D-12 line list; doc 09 figure derived arithmetically pending dry-run proof; drift-test fixtures use two representative tools instead of all thirteen (row logic is per-tool identical).

## Review fixes

Wave-1 review (IN-04) found no automated check pinning the 5,000-token prompt budget, and two `tsc` rounds hardened the drift-test typing:
- `lib/tavus-pal-script.test.ts` gains "keeps both dry-run prompts within the 5,000-token budget": runs the real `node scripts/tavus-pal.mjs --dry-run --skip-documents` with and without `--outbound` via `execFileSync` (repo root cwd, `TAVUS_*` stripped from env so it stays offline and keyless), parses the script's own `System prompt: N characters, about T tokens` line, and asserts T ≤ 5000 for both profiles. Uses the script output as the source of truth, not a re-implementation.
- `lib/tavus-drift.test.ts` typing: the `live()` factory returns `PalLive & { liveTools: FixtureTool[] }` so the `recapApi`/`recapParameters` helpers narrow real optional properties with throw guards (no assertions); the missing/extra-tool test uses plain `PalLive` since it reassigns `liveTools` and needs no narrowed helpers.

## Validation fixes

Nyquist audit caught a DEBT-13 gap: `sameSet` counts as well as names, so a duplicated ready document name reported `documents: drift`, contradicting locked D-13 (name set, not strict count) and Task 3 acceptance (count-only differences do not drift).
- `lib/tavus-drift.ts` (`diffPal`): both name lists are deduped (`[...new Set(...)]`) before the `documents` row, so drift means a missing or extra name and duplicates alone are ok. Null still yields `unknown`. `sameSet`/`set` untouched, so tool, objective, guardrail, skill and connector rows keep strict counts-included behaviour.
- `lib/tavus-drift.test.ts`: new "ignores duplicated ready names but flags a missing or extra name" case (duplicate set ok with no drift; missing name drift with expected/live text; extra name alongside a duplicate drift).

## PR #29 review fixes

Greptile P2: `--check` read `<cwd>/docs/ming` via the bare `listDocuments()` default, so launching from `scripts/` (or any non-root cwd) yielded an empty manifest and false document drift.
- `scripts/tavus-pal.mjs`: new `KB_DIR = fileURLToPath(new URL("../docs/ming/", import.meta.url))` (plus the `node:url` import) passed as `listDocuments(KB_DIR)` in `checkDrift`. Audit of the script found no other cwd-dependent read: every `load()` is already `import.meta.url`-relative and the manifest fetch is intentionally network (`SITE_URL`).
- `lib/tavus-pal-script.test.ts`: the offline dry run cannot observe the local docs dir (with `--skip-documents` it prints "skipped"; without it fetches over the network), so no runtime test was forced. Instead "resolves the knowledge base from the script location, not the cwd" pins the fix structurally: every `listDocuments` call in the script AST must pass exactly one argument, and the source must contain the `fileURLToPath(new URL("../docs/ming/", import.meta.url))` resolution.
- Integration re-trace (W-C): "offers exactly the PREFERENCE_CHANNELS the mutation accepts" extracts the `swc_followup_preference` channel enum from the script AST (same `meetingTools`/`midCallTool` idiom as the voice-followup test) and asserts ordered equality with `PREFERENCE_CHANNELS` from `@/convex/lib/draft`. Both lists are `["email", "phone", "video"]`, so the script is unchanged.

## Verify (orchestrator runs; executor ran nothing per wave contract)

- `npx vitest run lib/ming-kb.test.ts app/ming/kb/route.test.ts`
- `npx vitest run lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts lib/ming-kb.test.ts lib/env-example.test.ts`
- `npx vitest run lib/tavus-drift.test.ts lib/tavus-pal-script.test.ts`
- `node scripts/tavus-pal.mjs --dry-run` and `node scripts/tavus-pal.mjs --dry-run --outbound` (exit 0, both budgets at most 5000; expect meet 4987, outbound 4979)
- `grep -q voiceRecapDueAt MEETINGS-SETUP.md && grep -q voice-recap MEETINGS-SETUP.md && grep -q MAX_RECAP_ATTEMPTS MEETINGS-SETUP.md && grep -q recap_ready MEETINGS-SETUP.md`
- `grep -rni tavusinvite scripts/ lib/ app/ convex/ components/ --include='*.mjs' --include='*.ts' --include='*.tsx'` must be empty outside `.planning` history
