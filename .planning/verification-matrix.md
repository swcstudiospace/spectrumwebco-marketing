# Verification Matrix — v2.2 Closeout (n2)

Records the n1 gate evidence from `.planning/STATE.md` "Local Baseline Inventory — Ultrathink n1 (2026-11-21)" (2026-11-21). No gates were run for n2 (skipped per assignment; edit only). Mocked integrations only — no provider writes. Parent: [SPE-34645](https://linear.app/swcstudio/issue/SPE-34645/v22-milestone-closeout-phases-34-38-42-44-45-47-51-57); this file is the verification companion to [SPE-35595 (n2)](https://linear.app/swcstudio/issue/SPE-35595/n2-decompose-remaining-gsd-phases-and-issue-traceability). Per-issue rows live in `.planning/issue-traceability.md`; this matrix records the gate evidence they rest on.

## Pre-existing failures (evidence, not new failures)

| # | Symptom | Root cause | Resolution | Evidence (n1) |
|---|---|---|---|---|
| F1 | `npm test` on host Node `24.18.0`: 4864/4870 passed, 6 failed in `scripts/build.test.ts` | Runtime gate `^24.22.1` / `>=7.30.1` (package.json `engines`) vs host `24.18.0` / `7.28.0`; `ENOENT invocations` | Installed compliant Node `24.22.3` + undici `7.30.2` in `~/.local/node24` (no repo change) | `--check-runtime` exit 0; `build.test.ts` 6/6 passed |
| F2 | First `npm run build` after baseline: `SecurityFatalError` | `node_modules/next` stale `16.4.3` vs locked `16.4.6` (pre-#262 install) | `npm ci` synced to locked `16.4.6`; rebuild exit 0 (115.7s, routes listed) | n1 baseline commands section |
| F3 (hosting, not code) | `HTTP/2 402` `x-vercel-error: DEPLOYMENT_DISABLED` on `/` and `/ming/kb` | Billing/deployment disabled, not code | Hosting-vs-code ruling: local build + server smoke green on compliant Node after env resync establishes code ≠ hosting. No code fix claims hosting restoration | n1 hosting-vs-code ruling |

F1 and F2 are environmental (wrong host Node, stale install), not phase failures: no traceability row is marked `failed` for them, and no code change was made to "fix" them.

## n1 gate evidence on compliant Node (24.22.3)

| Gate (package.json script) | Command | Result (n1) | Covers traceability rows |
|---|---|---|---|
| Lint | `npm run lint` | exit 0, no issues | All code-refresh rows (34, 38, 45, 47, 51-57) |
| Types (Convex) | `npm run typecheck:convex` | exit 0 | All code-refresh rows |
| Unit/contract tests | `npm test` (`vitest run`) on 24.22.3 | 233 files, 4870/4870 passed (84.15s) — supersedes the 6 host-Node failures (F1) | All code-refresh rows; owner-live rows (39-42, 44) only as local smoke |
| Build | `npm run build` (`node scripts/build.mjs`) after `npm ci` to `16.4.6` | exit 0 (115.7s) | All rows (local smoke) |
| Server smoke | `next start` on `:3210` from fresh `.next` | `/` 200, `/book` 200, `/news` 200, unknown route 404 controlled | All rows (local smoke only) |
| Preflight | `npm run preflight` (`node scripts/preflight.mjs`) | Green on merged v2.2 code (phase 38 entry criterion); #265 gates on 24.22.3: tsc, eslint, 11 targeted Vitest files 360/360 | 38 entry; code-refresh rows |

Node for gates: `~/.local/node24/bin/node` v24.22.3 (host v24.18.0 fails the `scripts/build.mjs` gate `^24.22.1`).

## What is NOT verified (blocked, not complete)

- Owner-live phases 39, 40, 41, 42, 44, 45 (SPE-34648..SPE-34653): live SMS, live call, real devices, opt-out/newsletter, greeting grade + D-14 — need owner/live/provider steps. Local smoke only.
- Phase-level human-needed/gaps_found items (ROADMAP Progress table, lines 367-394): 34 (gaps_found, formal review/security/QA), 38 (criterion 5 spoken wording on phase 40 call), 51 (owner items 1-5), 52 (owner decisions P5, 2, 3, 4, P6), 54 (real-phone Gmail/X), 55 (Reown project + wallet relay), 56 (Turnstile + provider), 57 (AID-07, device, dashboard).
- Ultrathink nodes SPE-35593, SPE-35594, SPE-35596, SPE-35597: titles/acceptance not stated in repo sources — TBD, blocked. SPE-35595 (this wave): blocked pending main-agent gate verification.

## Completeness statement

No unverified issue is marked complete. `verified-local` in `.planning/issue-traceability.md` means local/mocked criteria evidenced by the table above only. All owner-live and human-needed criteria remain open and blocked until their live/owner steps run and are recorded.
