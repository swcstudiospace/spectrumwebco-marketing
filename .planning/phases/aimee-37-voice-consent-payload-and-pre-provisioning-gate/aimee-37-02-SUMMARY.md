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
  and voice dry runs captured (only the two budget lines printed, strict below-limit, missing
  line fails), then lint, test and build with inherited stdio, stopping at the first failure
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

## Gate evidence run (for Main to fill)

Main owns the D-14 zero-exit run after all code is merged. Record here:

- Meet budget line: (to fill, e.g. `ok dry-run meet: about N tokens`)
- Voice budget line: (to fill, e.g. `ok dry-run voice: about N tokens`)
- Exit code: (to fill, must be 0)
- Gated commit: (to fill, `git rev-parse --short HEAD` at run time)
- Dirty-tree note: (to fill, present or absent)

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
