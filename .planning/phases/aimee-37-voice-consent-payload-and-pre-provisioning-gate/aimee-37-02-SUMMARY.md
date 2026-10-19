---
phase: aimee-37-voice-consent-payload-and-pre-provisioning-gate
plan: 2
subsystem: preflight-gate
tags: [tavus, dry-run, offline-gate, vitest, node, docs]
requires: [aimee-37-01]
provides:
  - shared offline preflight helpers with the strict sub-5000 budget rule
  - committed npm run preflight gate with stripped child envs and first-failure stop
  - gate documentation as the phase 38 entry criterion
affects: [phase 38 PAL re-provisioning entry criterion reads npm run preflight exit 0]
actuals:
  tokens: 14000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [tsImport-loaded shared helpers, stripped-env child processes, captured dry-run with budget-line-only output, strict below-limit budget check]
key-files:
  created: [lib/preflight.ts, lib/preflight.test.ts, scripts/preflight.mjs]
  modified: [package.json, lib/tavus-pal-script.test.ts, MEETINGS-SETUP.md]
key-decisions:
  - "The strip list stays private string names and prefixes; the unit test pins its full contents behaviorally with an exact-match assertion"
  - "The gate checks run.error before run.status and uses a 16 MiB maxBuffer so a full prompt dump cannot surface as ENOBUFS"
  - "Task 3 precondition (phases 34-36 merged) governs the evidence run, which Main owns; docs were written now per Main's instruction"
requirements-completed: [FIX-08]
coverage:
  - id: T1
    description: "Shared helpers, gate script and npm entry with the full strip list, both argument lists, budget parse and no-match cases"
    requirement: "FIX-08"
    verification:
      - kind: unit
        ref: "npx vitest run lib/preflight.test.ts (strip-list exact match, fresh-copy, arg lists, parse, no-match); node --check scripts/preflight.mjs"
        status: not-run
    human_judgment: false
  - id: T2
    description: "Both dry-run tests run through the shared helpers with tokens strictly below the exported limit and the retired switches still set after stripping"
    requirement: "FIX-08"
    verification:
      - kind: unit
        ref: "npx vitest run lib/tavus-pal-script.test.ts (renamed under-budget test, no inline env loop, arg array or budget regex)"
        status: not-run
    human_judgment: false
  - id: T3
    description: "Gate subsection with command, five steps, exit codes, offline guarantees and non-proofs; cutover step gated on zero exit; recorded zero-exit evidence run"
    requirement: "FIX-08"
    verification:
      - kind: script-scan
        ref: "grep -F 'npm run preflight' MEETINGS-SETUP.md"
        status: not-run
      - kind: gate-run
        ref: "npm run preflight (exit 0 with both budget lines and the gated commit recorded below)"
        status: not-run
    human_judgment: true
duration: 45min
completed: 2026-10-13
status: complete
---

# Phase 37 Plan 02: Pre-Provisioning Gate Summary

FIX-08 ships as code plus docs: `lib/preflight.ts` holds the one offline budget rule, both
dry-run tests and the new `scripts/preflight.mjs` gate consume it, `npm run preflight` runs the
five steps with every child stripped of provider credentials, and MEETINGS-SETUP.md documents
the gate as phase 38's entry criterion. No dependency or lockfile change; no provider call.

## Changes

- `lib/preflight.ts` (new): node-only module with no framework imports and no path aliases so
  the gate loads it through `tsImport`. Exports `PROMPT_TOKEN_LIMIT = 5000`, `offlineEnv`
  (copies its input, removes the three provider prefixes plus the seven D-11 credentials,
  keeps unrelated keys), `dryRunArgs` (script path with dry-run and skip-documents flags plus
  outbound only for voice), and `promptTokens` (token group of the budget line, null on miss).
- `lib/preflight.test.ts` (new): relative import; exact-match strip assertion over all three
  prefixes plus all seven named keys with `SITE_URL`/`SITE_SERVER_SECRET` kept; fresh-copy
  test proving the input is unmutated; both argument lists; parse and no-match cases. No
  subprocess, no `process.env` mutation.
- `scripts/preflight.mjs` (new): loads the helpers via `tsImport`, strips once, runs the meet
  and voice dry runs captured (only the token counts from the two budget lines printed,
  strict below-limit, missing line fails), then lint, test and build with inherited stdio, stopping at the first failure
  with `FAIL <step> (exit N)`; prints the gated commit plus an informational dirty-tree note.
  `run.error` checked, generous `maxBuffer`, win32 shell flag for npm per `build.mjs`.
- `package.json`: added `"preflight": "node scripts/preflight.mjs"` only; no dependency change.
- `lib/tavus-pal-script.test.ts`: both dry-run tests use `offlineEnv`/`dryRunArgs`/
  `promptTokens` with `toBeLessThan(PROMPT_TOKEN_LIMIT)`; the retired conferencing switches are
  still set on top of the stripped copy in the second test; first budget test renamed to
  "under"; no inline env loop, arg array or budget regex remains. All conferencing, overlays
  and pal-section assertions unchanged.
- `MEETINGS-SETUP.md`: new `### Pre-provisioning gate` subsection directly after the payload
  preview block (command in a bare fence, five steps, ok/FAIL shapes with exit semantics,
  offline guarantees with the full strip list, qa-harness cleanup note, non-proofs, and the
  zero-exit-before-provisioning rule); cutover step 1 now starts with
  "After `npm run preflight` exits 0,".

## Deviations from Plan

None in scope. Two in-execution repairs, both verified by raw re-reads:

1. A stray misspelled `GOOGLE_REFESH_TOKEN` key left in the strip-test input (it would be kept
   and break the exact-match assertion); removed, and the `SUPABASE_SERVICE_ROLE_KEY` line an
   off-by-one edit had overwritten was restored.
2. A missing blank line between the preview fence and the new gate heading; inserted per
   house style.

Note on the project tiny-function rule: `dryRunArgs` and `promptTokens` are one-expression
exported functions, but they are plan-mandated shared-contract names consumed in lockstep by
the gate script, both dry-run tests and the unit test, which is the rule's allowed case
(exported stable names with three-plus call sites).

## Gate evidence run

The orchestrator ran the D-14 zero-exit run on 2026-10-13 with phases 34, 35, 36 and 37 all committed on `gsd/live-launch` and a clean tracked tree. No provider was called. Log: `/tmp/v22-preflight-evidence.log`.

- Meet budget line: `ok dry-run meet: about 4987 tokens`
- Voice budget line: `ok dry-run voice: about 4979 tokens`
- Lint, tests and build: `ok lint`, `ok test` (82 files, 1,277 tests), `ok build`
- Exit code: 0
- Gated commit: `1b7e428`
- Dirty-tree note: absent

The full orchestrator gate before that run was GREEN across tsc, lint (0 errors, 4 baseline warnings), 1,277/1,277 tests, the Convex type-check, the build, and the phase-28 harness at exact counts: sweep 72, resize 11, keyboard 12, cue 9, speech 4.

Final run at the pre-ship HEAD, closing security advisory A4. The orchestrator re-ran `npm run preflight` on a clean tracked tree at `535523a`, after the review fixes (dfdcfd1) and the phase 34 UI fixes (af264b9, 06c54a9). The result:
- exit 0;
- `ok dry-run meet: about 4987 tokens` and `ok dry-run voice: about 4979 tokens`;
- `ok lint`, `ok test` (1,283/1,283) and `ok build`;
- no dirty-tree note.

Log: `/tmp/v22-preflight-final.log`.

## Verification

Per the executor contract no gates were run here; the orchestrator runs them. Plan verify
commands for the orchestrator:

- `npx vitest run lib/preflight.test.ts`
- `node --check scripts/preflight.mjs`
- `npx vitest run lib/tavus-pal-script.test.ts`
- `grep -F 'npm run preflight' MEETINGS-SETUP.md`
- `npm run preflight` (exit 0 with both budget lines and the gated commit, recorded above)

Only the plan's six files plus this summary were edited; the phase-28 QA harness and all
other neighbours untouched.

## Review fixes (aimee-37-REVIEW.md: 0 critical, 2 warnings, 3 info)

- WR-01 (`lib/tavus-drift.ts`): `wantCarried`/`liveCarried` now derive from `carriedTyped`,
  the carried names filtered to typed-only authored entries as `wantTypes` does; the
  `as string` casts are gone. New case in `lib/tavus-drift.test.ts` proves an authored
  property without a type stays out of the row text (no `null`) with status `ok`.
- WR-02 (`scripts/preflight.mjs`): the closing `git rev-parse` and `git status` calls are
  wrapped so a git failure reports `FAIL gated-commit` / `FAIL dirty-tree` through `fail()`,
  never a stack trace.
- IN-01 (`MEETINGS-SETUP.md`, this summary): the gate prints derived token counts
  (`ok dry-run meet/voice: about N tokens`), not the raw budget lines; wording corrected
  in both places.
- IN-02 (`scripts/preflight.mjs`, `MEETINGS-SETUP.md`): the gate sets
  `NEXT_TELEMETRY_DISABLED` on the child env (bracket form, since the env-name guard
  documents dot-read names and this is a write-only build toggle, never operator config);
  the gate subsection notes the build fetches Google Fonts with no credential leaving
  the machine.
- IN-03 (`lib/tavus-pal-script.test.ts`): both dry-run `execFileSync` calls pass
  `maxBuffer: 16 * 1024 * 1024` like the gate, keeping the 120 s timeouts.
