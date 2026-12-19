# Dependency advisory exceptions

Date: 2026-12-19 (rechecked; first written 2026-11-19). Recheck by: **2027-01-19**, then monthly.

Owner decision (phase 34 threat T-34-SC): upgrade every dependency that has an advisory fix, and accept the rest with a dated exception and a monthly recheck. This file is the exception record. The Security workflow runs the base-branch copy of `scripts/audit-gate.mjs` and this exception list against the PR lockfile (a minimal install check via `npm ci --ignore-scripts` runs first).

## Counts

`npm audit` counts vulnerable *packages*, so one advisory deep in the tree is counted once for every package above it.

| | Packages flagged | High | Moderate | Distinct advisories |
|---|---|---|---|---|
| Before (main at a7f9337) | 18 | 11 | 7 | 2 |
| After (this change) | 11 | 11 | 0 | 1 |

GitHub withdrew the picomatch advisory GHSA-fc5q-39xc-vjpf on 2026-11-18, so `npm audit` no longer flags picomatch or the packages that were flagged only through it (vite, vitest, eslint tooling, the WalletConnect packages). The two Next.js advisories were fixed by the upgrade to next 16.4.6 in PR #262. The seven moderates removed here are minimatch and the six `typescript-eslint` / `@typescript-eslint/*` packages above it. The one remaining advisory is zod 3 (below).

## Recheck 2026-12-19

`npm audit --omit=dev` found three advisories that were not in this record, all fixable inside the current semver ranges, and one new moderate one. They were fixed with a lockfile-only update (`npm update convex ws viem semver --package-lock-only`); no `package.json` range changed:

| Package | Advisory | From → to |
|---|---|---|
| convex (direct) | GHSA-qw8j-4xj7-6f28 (high), GHSA-9mw5-7p28-rvv4 (moderate): local-development CLI flaws, fixed in 1.48.0 | 1.46.0 → 1.52.0 |
| ws (hoisted; pinned exactly by viem) | GHSA-37g9-w4hg-h9qr (high): memory exhaustion through unbounded pong replies | 8.21.0 → 8.23.1 (viem 2.57.13 → 2.58.14); nested copies 8.23.0 → 8.23.4 and 7.5.13 → 7.5.16 |
| semver | GHSA-rfgr-cjwv-66j6 (moderate) | 6.3.1 → 6.3.2, 7.8.5 → 7.8.6 |

`npm audit fix` was not used as is: it also moved `@solana/*` from 5.5.1 to 8.7.0 (a major) and `commander` to 15, which is a wallet-runtime change that needs its own review.

The zod 3 chain below is unchanged and is the only high advisory the audit gate (`scripts/audit-gate.mjs`, ids in `docs/security/audit-exceptions.json`) accepts. The Reown project id in Vercel Production was not checked in this recheck.

The exception entry lists the packages it covers; an advisory showing up on any other package is blocking until the record is updated.

### viem 2.58.14 transitive stack (reviewed)

The ws fix rides on viem 2.57.13 -> 2.58.14, which stays inside the existing semver range and also moves nested ox 0.14.59 -> 0.16.7 and adds mppx, fastslhdsa and @noble/post-quantum 0.4.1 to the lockfile. `npm audit --omit=dev` reports no advisory for ox, mppx, fastslhdsa or @noble/post-quantum, and `package.json` ranges are unchanged. This is the lockfile-only `npm update convex ws viem semver` above; the transitive additions are recorded here as the review note for that wallet-crypto dependency move; no advisory is known for these pinned versions and the monthly recheck audits them with the rest of the tree. viem has no direct package.json entry (it is transitive through @reown/appkit) and its optional peer mppx is not installed; convex ^1.46.0 in package.json resolves 1.52.0 within range. No present advisory affects @noble/post-quantum, ox, mppx or fastslhdsa; a future advisory there blocks the audit gate until a new exception is reviewed (the versions allowlist pins only the zod copies because GHSA-mrhx-c7xc-m3w5 is zod-only). The convex 1.52.0 lockfile entry states engines.node >=22; package.json already requires ^24.22.1 (the Node 24.22.1 runtime in .nvmrc and CI), so this repo's floor is unchanged.

## Upgraded

| Package | Advisory | From → to | How |
|---|---|---|---|
| minimatch (under `@typescript-eslint/typescript-estree`) | GHSA-g3hv-75wg-m249 (moderate) | 10.2.6 → 11.0.9 | `typescript-eslint` and `@typescript-eslint/*` 8.70.1 → 8.73.0, which require `minimatch ^11.0.1`; lockfile via `npm audit fix` |
| zod (direct) | GHSA-mrhx-c7xc-m3w5 (high) | range `^4.1.12` → `^4.6.6` (installed 4.6.7) | direct; the floor is now the first patched version |
| vite | none | 8.3.3 → 8.3.8 | direct, inside the current major |
| vitest | none | 5.0.3 → 5.1.1 | direct, inside the current major |

After these changes `npm audit fix` (no `--force`) has nothing left to change.

No `overrides` entry was added. Every candidate was either already at its latest version or would not remove the advisory (see abitype below).

## Open advisories

### picomatch: GHSA-fc5q-39xc-vjpf (withdrawn)

ReDoS through single-branch repeated extglobs, listed for every version up to 4.0.7. GitHub withdrew the advisory on 2026-11-18, and `npm audit` no longer reports it. No exception is needed. If it is republished, its exposure here was dev tooling (vite, vitest, eslint) plus picomatch 2.3.2 under the Reown relay's `unstorage`, which never receives a user-supplied glob.

### zod 3.x: GHSA-mrhx-c7xc-m3w5 (high)

Memory exhaustion while validating oversized constrained collections. Fixed only in zod 4.6.6. Our own code uses zod 4.6.7. The vulnerable 3.x copies are pinned by third parties:

- `@reown/appkit-wallet` 1.8.24 pins `zod 3.22.4` exactly. The newest release, 2.0.0, also pins `3.22.4`, so no Reown version fixes it.
- `@coinbase/cdp-sdk` 1.60.0 (an optional dependency of `@base-org/account`, pulled in by `@reown/appkit-utils`) depends on `zod ^3.25.76` and pins `abitype 1.0.6`, which also depends on zod 3. The latest cdp-sdk (1.62.0) still uses zod 3.
- Overriding zod 3 to 4 would cross a major and break these libraries.
- **abitype was not overridden.** An override from 1.0.6 to 1.3.0 would remove abitype from the list, but cdp-sdk would still bring in zod 3.25.76 directly, so the real exposure would not change. It would also put an abitype built against zod 4 inside cdp-sdk's zod 3 schemas (`policies/evmSchema.js` mixes `abitype/zod`'s `Abi` into a zod 3 `z.union`), which risks breaking at runtime.

Exposure: only in the Reown relay (below), running in the visitor's own browser on data from their own wallet session. The worst outcome is that the visitor's own tab runs out of memory.

### Reown chain (high, through zod 3)

These packages are flagged only for the zod advisory above. They have no advisories of their own. No fixed Reown release exists.

Packages: `@reown/appkit`, `@reown/appkit-universal-connector` (both direct, pinned at 1.8.24), `@reown/appkit-controllers`, `-pay`, `-scaffold-ui`, `-ui`, `-utils`, `-wallet`, `abitype`, `@coinbase/cdp-sdk`.

Exposure:

- The library is loaded only by `createRelay` in `lib/auth/wallet/relay.ts`, a dynamic `import()` that runs only for the "Other wallets" option on `/login`.
- That code runs only when `NEXT_PUBLIC_REOWN_PROJECT_ID` is set. `next.config.ts` always defines that variable, so when it is blank Turbopack drops the import, and the library is not in the build output at all.
- The production environment pull in the main checkout (`.env.vercel-prod`, pulled 2026-10-10) does not set `NEXT_PUBLIC_REOWN_PROJECT_ID`. [INFERENCE: production has not set it since then; check the Vercel dashboard at recheck time.]
- Even when the variable is set, the library runs only client-side, in the visitor's browser, after they choose that wallet option.

## Recheck (by 2026-12-19)

1. Run `npm audit --json` and compare it against the tables above.
2. Look for a Reown release that drops zod 3 (or `@reown/appkit-wallet` on zod ≥ 4.6.6) and `@coinbase/cdp-sdk` on zod 4. Check whether the picomatch advisory has been republished.
3. Check whether any new advisory affects next 16.4.6.
4. Confirm whether `NEXT_PUBLIC_REOWN_PROJECT_ID` is set in Vercel Production. If it is, the Reown exposure applies to production.
5. Update this file with the new date.
