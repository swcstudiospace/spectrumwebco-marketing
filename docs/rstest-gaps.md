# Rstest Gaps — Vitest → Rstest

Date: 2026-11-23 (spec n3 step 5); updated 2026-11-26 (migration finish wave).
Guide: https://rstest.rs/guide/migration/vitest. Package: `@rstest/core 0.12.6` (installed with `--legacy-peer-deps`).
Runtime: Node 24.22.3. `happy-dom 21.0.4` (see Gap 4).

## Proven (full suite, parity)

- `npx rstest run` → **244 test files, 5007 tests, 0 failed** (2026-11-26, ~190s).
  Remaining failures: **0**. No documented deviations left open in this wave.
- `npx rstest lib/blog.test.ts` → 20 passed, 0 failed; `npx vitest run lib/blog.test.ts` → 20 passed, 0 failed. Same 20 tests, no silent loss.
- Mechanism (supersedes the earlier alias-only note): `resolve.alias: { vitest: tests/vitest-compat.ts }` in
  `rstest.config.ts` maps the module, but the `vi` binding needs the loader shim —
  `tests/rstest-vi-loader.mjs` (Rspack pre-loader, Rstest only) renames `vi.` → `rs.`,
  converts async mock factories to sync, and applies rules 4–5 below. Test files and
  `vitest.config.mts` are untouched, so both runners stay green on the same sources.
  `npm test` still runs Vitest (unchanged); the cutover swap is an orchestrator decision, not part of this wave.

## Gaps before full cutover

1. **`vi` → `rs` codemod — CLOSED via loader.** The original plan (atomic codemod of 126/234 files,
   then swap `npm test`) is no longer needed and is superseded: the loader + compat alias achieve
   dual parity per file without editing any test file. Verified by the full green run above.
2. **Convex edge-runtime project — CLOSED (re-scoped to node).** `edge-runtime` does not exist in
   Rstest 0.12.6 (`EnvironmentName` is `node | jsdom | happy-dom`), so `rstest.config.ts` runs the
   `convex` project in node env. `convex-test` and `import.meta.glob` were re-proven under node:
   the full run includes `convex/**/*.test.ts` and passes. This is not edge-runtime semantics,
   but the suite is green under node; revisit only if a convex test starts needing true edge APIs.
3. **Coverage — REPORT-ONLY.** `@rstest/coverage-istanbul` is installed and `rstest.config.ts` has a `coverage` block (istanbul, `text-summary` + `lcov` into the gitignored `./coverage`). `npm run test:coverage` runs it. No thresholds are set and CI does not run it; add thresholds from the first measured baseline.
3a. **The `vitest` package stays.** CI runs only rstest, but `tsc` resolves `from "vitest"` in about 250 test files to the real package types. Mapping `vitest` to `tests/vitest-compat.ts` in `tsconfig.json` `paths` was measured during this change and fails typecheck (`vi.mock` factory and `importOriginal` typings, `RstestUtilities` returned from hooks, untyped `importOriginal<T>()`). Retiring `vitest`, `vitest.config.mts` and `test:vitest` needs a typed shim first.
4. **Peer drift (happy-dom) — ACCEPTED, re-proven at 21.** `@rstest/core` peerOptional `happy-dom ^20.8.3`
   vs installed `happy-dom 21.0.4` (`--legacy-peer-deps`). The `dom` project (happy-dom env, 7
   `*.dom.test.tsx` files + `use-auth-flow.test.ts`) passes in the full run at 21, so the drift is
   tolerated today; record and revisit on the next Rstest upgrade. Do not downgrade.
5. **Snapshot header — NO ACTION.** The full run reports 0 unmatched snapshots; existing Vitest
   snapshots read verbatim and no `rstest -u` header normalization was needed.

## New gaps found and closed in the finish wave (all via `tests/rstest-vi-loader.mjs`)

6. **`requireActual` module identity (animejs adapter).** `lib/rigs/kit-dispose.test.ts` (6 fails):
   `rs.requireActual("animejs")` returns a distinct module instance, so the three-adapter
   registration on the real module never reached the mock's `animate`. Fix: `importOriginal()`
   rewrites to a hoisted `import * as __rstestImportActualN from "<mocked>" with { rstest:
   "importActual" }` (Rstest's documented sync-factory pattern), sharing the real instance.
7. **CJS single-`default` destructure shape.** `lib/ming-kb.test.ts` + `app/ming/kb/route.test.ts`
   (`TypeError: Cannot read properties of undefined (reading 'join')`):
   `rs.requireActual("node:path")` exposes a CJS-shaped object without `.default`, so
   `const { default: path } = await import("node:path")` yielded `undefined`. Fix: the loader
   wraps single-default destructures as `{ default: rs.requireActual("x") }`.
8. **Webpack failed-module cache (WalletPicker retry).** `components/auth/wallet/WalletPanel.dom.test.tsx`
   (1 test, "condition not met within 2000ms"): ruled out happy-dom/timing/fake-timer bleed by probe —
   the mock factory ran once and never again; webpack caches the failed evaluation, so the retry
   import returned empty cached exports. Vitest does not cache failed evaluations. Fix: a factory
   that throws at its own level is wrapped so the throw first calls `rs.resetModules()`, evicting
   the failed entry; the retry import re-runs the factory. Not an env incompatibility.
9. **Bare-promise factory return → `unhandledRejection`.** `lib/auth/wallet/wallet-panel.test.ts`
   (3 file-level `unhandledRejection: catalog unavailable`; all 6 tests passed but the file failed):
   the catalog factory returns `catalog.promise` bare; Rstest rejects promise-returning factories
   ("async mock factory is not supported") and discards the promise, leaving its rejection unhandled.
   Fix: the loader wraps bare `.promise` returns as `((p) => (p.then(() => {}, () => {}), p))(expr)`,
   attaching a handler through the factory itself; the import still rejects via the registry,
   matching the asserted outcome. Preferred then-chain rewrite was not needed — the registry throw
   path already drives the asserted `fail()` call.

## Commands (verified)

- Full suite: `npx rstest run` (244 files / 5007 tests, 0 failed, 2026-11-26).
- Subset: `npx rstest lib/blog.test.ts` (20/20), `npx vitest run lib/blog.test.ts` (20/20).
- The earlier Vitest baseline note (4885 passed / 6 pre-existing `scripts/build.test.ts` failures)
  is superseded as a cutover blocker: `scripts/**/*.test.ts` are inside the Rstest `node` project
  include and pass in the full green run above. `npm test` (Vitest) was not run or changed in this wave.
