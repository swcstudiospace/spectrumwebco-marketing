---
phase: aimee-55-wallet-signin-mobile
verified: 2026-11-03T10:18:02Z
status: gaps_found
score: 7/8 AWL requirements evidenced in code and the unit suite at HEAD 25ab7e9 (AWL-01 to AWL-06 and AWL-08; their e2e and live claims not verified); AWL-07 gap (ROADMAP SC4 as written)
covered_files:
  - ".planning/phases/aimee-55-wallet-signin-mobile/aimee-55-01-PLAN.md"
  - ".planning/phases/aimee-55-wallet-signin-mobile/aimee-55-01-SUMMARY.md"
  - "components/account/SignOutForm.tsx"
  - "components/auth/wallet/WalletList.tsx"
  - "components/auth/wallet/WalletPanel.tsx"
  - "components/auth/wallet/WalletPicker.tsx"
  - "components/auth/wallet/WalletRelay.tsx"
  - "components/auth/wallet/wallet.css"
  - "docs/auth/bundle-size.md"
  - "docs/auth/wallets.md"
  - "e2e/auth-extensions.spec.ts"
  - "e2e/auth-wallet.spec.ts"
  - "e2e/login.spec.ts"
  - "lib/auth/wallet/codes.ts"
  - "lib/auth/wallet/detect.test.ts"
  - "lib/auth/wallet/detect.ts"
  - "lib/auth/wallet/errors.test.ts"
  - "lib/auth/wallet/errors.ts"
  - "lib/auth/wallet/evm.test.ts"
  - "lib/auth/wallet/evm.ts"
  - "lib/auth/wallet/flow.test.ts"
  - "lib/auth/wallet/flow.ts"
  - "lib/auth/wallet/links.test.ts"
  - "lib/auth/wallet/links.ts"
  - "lib/auth/wallet/messages.ts"
  - "lib/auth/wallet/registry.test.ts"
  - "lib/auth/wallet/registry.ts"
  - "lib/auth/wallet/relay-interleavings.test.ts"
  - "lib/auth/wallet/relay-session.test.ts"
  - "lib/auth/wallet/relay-session.ts"
  - "lib/auth/wallet/relay.test.ts"
  - "lib/auth/wallet/relay.ts"
  - "lib/auth/wallet/siwe.test.ts"
  - "lib/auth/wallet/siwe.ts"
  - "lib/auth/wallet/solana.test.ts"
  - "lib/auth/wallet/solana.ts"
  - "lib/content.ts"
  - "next.config.ts"
  - "package-lock.json"
  - "package.json"
  - "public/licenses/reown-appkit-license.md"
  - "public/licenses/walletconnect-community-license.md"
covered_digest: "v3:sha256:9b008b4838b9eb971309ed6c0ec37ea9472d97a77d7877ee3b12274212438520"
behavior_unverified: 4
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 6/8
  previous_head: d7e58f0
  verified_head: 25ab7e9
  gaps_closed:
    - "AWL-08: @supabase/auth-js 2.117.2 devDependency is justified in docs/auth/wallets.md:65-69; the orchestrator's 2026-11-03 npm audit (/tmp/npm-audit-current.json) shows no new high or critical advisory and no entry for auth-js."
  gaps_remaining:
    - "AWL-07: wallet copy and error codes are statically imported into the /login module graph (app/login/page.tsx:6 -> lib/auth/core/errors.ts:5-6 -> lib/auth/wallet/codes.ts and messages.ts). ROADMAP SC4 as written says no wallet code is in the initial /login bundle. Decision on the reading requested; no code changed in this pass."
  regressions: []
  regression_note: "No runtime regression. git diff --name-only e958d1c 25ab7e9 lists no covered runtime file: the changes are the phase 53-57 verification records (d7e58f0) and docs/auth/wallets.md, changed at 0c41656 (auth-js justification and audit row) and at 3287f80 (lines 80 and 83 corrected). The AWL-08 regression in the prior record (no justification; 'nothing else was added' inaccurate) is resolved. Bundle figures and the Next 16.3.6 citation in wallets.md are carried forward, not re-measured."
---

# Phase 55: Wallet Sign-in on Mobile Verification Report

**Phase Goal:** Ethereum and Solana sign-in works on phones through open-in-wallet links, injected and in-wallet providers and a lazy WalletConnect catch-all, with a curated accessible picker and the login saved in Supabase (ROADMAP Phase 55; requirements AWL-01 to AWL-08, plan aimee-55-01).
**Verified:** 2026-11-03T10:18:02Z at HEAD `25ab7e9` (worktree `/tmp/swc-verify7`, clean at start)
**Status:** gaps_found
**Re-verification:** Yes. The committed record (d7e58f0, 6/8) recorded AWL-08 as a gap. Commit `0c41656` added the auth-js justification and the audit row; `3287f80` corrected lines 80 and 83 of `docs/auth/wallets.md`. Those docs changes moved the covered digest. This pass re-derives AWL-08 from the evidence below. AWL-07 is unchanged. The covered runtime is identical at 25ab7e9, so the e958d1c line citations for AWL-01 to AWL-06 still apply.

## Verification scope

- HEAD `25ab7e9` (`docs(planning): reopen phase 50 SC5 as gaps_found under its own G1 rule`). Worktree `/tmp/swc-verify7`; `git status --short` was empty at the start of this pass.
- `git diff --name-only e958d1c 25ab7e9`, output verbatim: the six `.planning/phases/aimee-{50,53,54,55,56,57}-*/…-VERIFICATION.md` records and `docs/auth/wallets.md`. No covered runtime file is in the list, so the `e958d1c` line citations for AWL-01 to AWL-06 apply at `25ab7e9`. Commits in range: `d7e58f0`, `0c41656`, `3287f80`, `25ab7e9`.
- Read-only commands used: `git -C /tmp/swc-verify7` with `rev-parse`, `log`, `status --short`, `diff --name-only|--stat`; reads and the file grep tool over `/tmp/swc-verify7` (the auth-js import search used the grep tool, because `git grep` is not in the read-only git list); `node -e` JSON parse of `/tmp/npm-audit-current.json` and `/tmp/swc-verify7/package-lock.json`; `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` (read-only), cwd `/tmp/swc-verify7`.
- Not run: npm, npx, node test or build runs, vitest, Playwright, `next build`, `npm audit`, tsc, eslint, installs, servers.
- Fingerprint: 40 implementation files plus the phase's PLAN and SUMMARY (42 entries; the committed record's list, same order). The tool rejects absolute paths ("escapes the project root"), so it was run with the same paths relative to the cwd `/tmp/swc-verify7`, which resolves inside the worktree. A re-run returned the same digest. The digest changed from `7ad00f…` to `9b008b…` because `docs/auth/wallets.md` changed.
- Orchestrator audit (read, not re-run): `/tmp/npm-audit-current.json` is `npm audit --omit=dev --json` on the committed lockfile, 2026-11-03. Metadata: low 4, moderate 0, high 11, critical 0, total 15. No entry for `@supabase/auth-js` or `next`. Per package: `@coinbase/cdp-sdk` high, fixAvailable true (via `abitype`, `zod`); `abitype` high, true (via `zod`); `zod` high, false; `@reown/appkit` high, false. The only advisory on the high entries is GHSA-mrhx-c7xc-m3w5 (`zod`, range `<4.6.6`).
- Shared files the covered code now depends on but that are outside the digest: `lib/auth/core/errors.ts` (AWL-07 evidence), `lib/login-entry.ts` (`safeReturnPath`, imported by `links.ts`), `app/login/page.tsx` (AWL-07 evidence). They are cited, not digested.

## Evidence logs (cited lines)

| Log | Lines cited | What it shows |
|-----|-------------|---------------|
| `/tmp/chain-preflight.log` | 27 `Test Files 204 passed (204)`; 28 `Tests 4139 passed (4139)`; 38 `CONVEX_DEPLOY_KEY not set`; 228 `ok build`; 229 `gated commit 488a767` | Gated preflight at `488a767`. Identical runtime. Totals only. |
| `/tmp/chain.log` | line 5 `PREFLIGHT_EXIT=0 head=488a767…` | Exit 0 at `488a767`. |
| `/tmp/final-preflight.log` | 46 `Test Files 1 failed \| 203 passed (204)`; 47 `Tests 1 failed \| 4138 passed (4139)`; 26 and 33 the `lib/markdown-twin.test.ts` timeout | `e958d1c`, host-load timeout in one file that is not covered. **Not a green final-tree gate.** |
| `/tmp/rerun-watch.log` | line 1 only: `09:41:49 watch start head=e958d1c…` | Rerun started; no `PREFLIGHT_EXIT=0`. **Not cited as a pass.** |
| `/tmp/chain-e2e-head.log`, `/tmp/chain-e2e-control.log` | 474 `24 passed` / 456 `17 failed` (HEAD); 546 `20 passed` / 525 `20 failed` (control) | Stage, case-study-stage and motion-recovery only. **No wallet or extension spec appears.** |
| `/tmp/npm-audit-current.json` (orchestrator, 2026-11-03) | `metadata.vulnerabilities`; per-package entries | low 4, moderate 0, high 11, critical 0, total 15; no `@supabase/auth-js` or `next` entry. Read this pass; `npm audit` not re-run. |

Not cited, by rule: `/tmp/swc-auth/e2e-fix-run.log` (the prior record's wallet e2e lines), `/tmp/swc-orch/auth-bundle-a0e7a01.json`, `/tmp/swc-orch/preflight-a0e7a01.log`, and the chunk grep of `.next/static/chunks/` recorded in the prior record.

## Goal Achievement

### Observable Truths

Each row cites lines read at e958d1c. The covered runtime is identical at 25ab7e9 (see Verification scope). The AWL-07 and AWL-08 rows were re-read at 25ab7e9. "Suite" is the `488a767` total applied to identical runtime code.

| # | Truth (requirement) | Status | Evidence (e958d1c lines; identical runtime at 25ab7e9) |
|---|---------------------|--------|---------------------|
| 1 | **AWL-01** Curated registry builds open-in-wallet links from the canonical origin; excluded wallets are listed with reasons | ✓ VERIFIED (code; suite) | `lib/auth/wallet/registry.ts:35` `SOLANA_ORDER`; `:39` typed `ExcludedReason`; `:42-50` `excluded` list (`ended`, `no_documented_link`, `contract_account`, `nothing_to_link`, `solana_only_unmaintained`, `chain_not_live`). `lib/auth/wallet/links.ts:10` origin comment; `:14` throws for a non-https origin; `:18-20` `landingUrl` now takes its guard from `@/lib/login-entry` as `safeReturnPath(next, "/account")` (changed since a0e7a01; `lib/login-entry.ts:38` exports it); `:31` Coinbase `cb_url`; `:36` Trust `coin_id` 60 or 501. `links.test.ts` and `registry.test.ts` are in the suite. |
| 2 | **AWL-02** Detection: EIP-6963 and legacy providers (Ethereum); Wallet Standard and globals (Solana); one action inside a wallet browser; Solana connects before it signs | ✓ VERIFIED (code; suite). Mock-provider e2e not verified | `lib/auth/wallet/detect.ts:137-139` Wallet Standard kept only with a `solana:` chain, `standard:connect`, and a sign feature; `:196` `watchWallets`; `:212` `eip6963:announceProvider`; `:214` `ethereum#initialized`; `:219` `eip6963:requestProvider`; `:224-229` cleanup. `detect.test.ts` in the suite. `e2e/auth-extensions.spec.ts` not verified. |
| 3 | **AWL-03** Signature-only sign-in through `signInWithWeb3`; domain and URI from the canonical origin; no transaction, approval or network switch; an unverifiable account fails with a clear code | ✓ VERIFIED (code; suite) | `lib/auth/wallet/evm.ts:13` `ALLOWED_METHODS = eth_requestAccounts, eth_chainId, personal_sign`; `:15-22` `guardProvider` rejects everything else before the provider sees it; `:57-58` `verifyEvm` calls `signInWithWeb3({chain: "ethereum", message, signature})`. `lib/auth/wallet/solana.ts:135` `signInSolana`; `:137` `client.auth.signInWithWeb3`. Refusal test for `eth_sendTransaction` and related methods is in `evm.test.ts` (suite). |
| 4 | **AWL-04** "Other wallets" catch-all lazy-loads a WalletConnect relay, hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set, two taps to sign in, library-load failure leaves other methods usable | ✓ VERIFIED (code; suite). e2e with a dummy id and the one simulated live run: not verified | Gate: `components/auth/wallet/WalletPicker.tsx:235` `relayAvailable = relayConfigured(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)`; `:532` `relayAvailable && state.chain === "ethereum" ? <RelayEntry …>`. `lib/auth/wallet/relay.ts:11-13` `relayConfigured`; `:267` `createRelay`; `:269` `if (process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)`; `:270` the only `@reown` import, dynamic. `next.config.ts:8` always defines the variable (blank when unset). `relay.test.ts` in the suite. `e2e/auth-wallet.spec.ts` changed after a0e7a01 and is not verified. |
| 5 | **AWL-05** Distinct states and errors; old "no wallet found" copy deleted; reload during hand-off resumes or restarts cleanly | ✓ VERIFIED (code; suite). Real reload on a device: human item | `lib/auth/wallet/flow.ts:7` `WalletStep` (detecting, nothing, choose, connecting, handoff, ready, signing, resuming, verifying, done, failed); `:156` `relay_lost` moves `ready` or `signing` to `resuming`; `:165` returning from the wallet app to `resuming`; `:212` "Looking for your wallets…"; `:286` a saved hand-off resumes when the wallet is available. `components/auth/wallet/WalletPicker.tsx:538` one `role="status"` region. `flow.test.ts` and `relay-session.test.ts` in the suite. |
| 6 | **AWL-06** Picker is a dialog with focus trap, Escape and focus return; wallet names as text; live region; 44 px targets; no horizontal scroll at 320 px; reduced motion; proven by mock-provider Playwright at 320 and 390 | ✓ VERIFIED (code). Mock-provider Playwright and screen-reader behaviour not verified | `WalletPicker.tsx:128` `role="dialog" aria-modal="true" aria-labelledby tabIndex={-1}`; `useSheet` `:51-116`: `:68` HEADER, MAIN and FOOTER get `aria-hidden` while open; `:71` focus the dialog; `:75` return focus to the opener; `:92` Escape closes; `:97` Tab wraps; `:538` live region. Playwright result not cited. Screen reader: human item. |
| 7 | **AWL-07** No wallet code in the initial `/login` JavaScript; chunks load when the panel opens; sizes before and after recorded | ✗ NOT MET as written (gap). Lazy loading holds for the picker, relay and adapters; wallet copy and codes are statically imported into the login module graph | Static import chain, read this pass: `app/login/page.tsx:6` imports `parseLoginFailure` from `@/lib/auth/core/errors`. `lib/auth/core/errors.ts:5` imports the wallet table (`supabaseCodes as walletTable, walletCodes`) from `../wallet/codes`; `:6` imports `walletMessages` from `../wallet/messages`. `app/login/page.tsx:4` imports `WalletLinks` from `WalletList.tsx`, which imports the pure registry (`WalletList.tsx:5`). Lazy: `components/auth/SignIn.tsx:17` imports `WalletPanel`; `components/auth/wallet/WalletPanel.tsx:18` `import("./WalletPicker")`. Not re-read in this pass: the emitted `/login` chunks (no build run; the prior record's chunk grep is not cited). The strict reading of SC4 is not met by the static graph; the copy-only reading is decision-dependent (see Decision below). |
| 8 | **AWL-08** Every new dependency has a written justification; `npm audit` shows no new high or critical advisory | ✓ VERIFIED (justification; audit read) | Justification: `docs/auth/wallets.md:65` gives the `@supabase/auth-js` 2.117.2 devDependency row (MIT, none at runtime, test files only); `:69` gives the reason (the runtime copy already ships through `@supabase/supabase-js` ^2.117.2, which requires exactly 2.117.2; the exact pin keeps the test reference on the release production runs); `:67` says "Apart from `@wallet-standard/app` and the `@supabase/auth-js` devDependency in the table, nothing else was added" (accurate at HEAD). Pin: `package.json:46` `"@supabase/auth-js": "2.117.2"`; `package.json:28` `"@supabase/supabase-js": "^2.117.2"`; `package-lock.json` root devDependencies `@supabase/auth-js` 2.117.2; `node_modules/@supabase/auth-js` 2.117.2 (MIT, `tslib` only); `node_modules/@supabase/supabase-js` requires `@supabase/auth-js` 2.117.2; no nested copy. Import check: `from "@supabase/auth-js"` appears only at `lib/auth/wallet/evm.test.ts:1`, `siwe.test.ts:1`, `solana.test.ts:1`; no production file imports it. Audit (`/tmp/npm-audit-current.json`, Evidence 2): no `@supabase/auth-js` entry; high 11 (13 after the Reown install, `docs/auth/wallets.md:76`); critical 0 (was 1). Every high package is on the recorded list at `docs/auth/wallets.md:78`: `@coinbase/cdp-sdk`, the eight `@reown/appkit*` packages, `abitype`, `zod`. The only high advisory is GHSA-mrhx-c7xc-m3w5, already in the baseline (`docs/auth/wallets.md:80`). Lines `:80` and `:83` are now accurate. |

**Score:** 7 of 8 AWL requirements are evidenced in code and the unit suite (AWL-01 to AWL-06 and AWL-08). Their e2e and live-run claims are not verified. AWL-07 is not met as written.

### Decision (AWL-07 reading; not an owner act, not changed in this pass)

ROADMAP Phase 55 success criterion 4 reads "No wallet code is in the initial /login bundle." The static graph at HEAD puts wallet copy and error codes on the `/login` path through `lib/auth/core/errors.ts:5-6`. The choice is between:

- **Strict reading (as written):** move the wallet message and code tables out of `errors.ts`'s static imports (for example, load them with the wallet panel), rebuild, and record a wallet-specific before and after size. Until then the criterion is not met.
- **Copy-only reading:** record that SC4 means wallet logic and libraries, add the e2e guard the prior record proposed (check the initial scripts for `wallet_library_failed` and `Other wallets`), and state the reading in ROADMAP. This is a scope decision for the owner or orchestrator. It is not made here.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/wallet/{registry,links}.ts` | Curated data, pure link builders | ✓ VERIFIED (code) | `registry.ts:35-50`; `links.ts:10-36`. `links.ts` now imports from `lib/login-entry`, not `lib/http`, with a comment on why (client graph). |
| `lib/auth/wallet/{siwe,evm,solana}.ts` | Signature-only sign-in adapters | ✓ VERIFIED (code) | `evm.ts:13-22`, `:57-58`; `solana.ts:135-140`. |
| `lib/auth/wallet/{detect,flow,errors,codes,messages}.ts` | Detection, reducer, normalizer, copy | ◐ Code verified; AWL-07 gap | `detect.ts:137-229`; `flow.ts:7`. `codes.ts` and `messages.ts` reach `/login` through `lib/auth/core/errors.ts:5-6`. |
| `lib/auth/wallet/relay.ts`, `relay-session.ts` | Only importer of `@reown`, dynamic, gated | ✓ VERIFIED (code) | `relay.ts:267-276`; `:270` the only library import. |
| `components/auth/wallet/{WalletPanel,WalletPicker,WalletList,WalletRelay}.tsx`, `wallet.css` | Lazy panel, dialog picker, server-renderable links, relay UI | ✓ VERIFIED (code) | `WalletPanel.tsx:18` lazy; `WalletPicker.tsx:128`; `WalletList.tsx:1,5`. |
| `components/account/SignOutForm.tsx` | Sign-out clears WalletConnect storage | ✓ VERIFIED (wiring); end-to-end not verified | `SignOutForm.tsx:4` import; `:16-22` `onSubmit` calls `clearRelayStorage().catch(...)`. |
| `public/licenses/{reown-appkit,walletconnect-community}-license.md` | Verbatim licence copies | Carried forward | `cmp` result from the 2026-10-31 run is not re-run. |
| `e2e/auth-wallet.spec.ts`, `e2e/auth-extensions.spec.ts`, `e2e/login.spec.ts` | Playwright guards | ◐ NOT VERIFIED at e958d1c | The two wallet specs changed after a0e7a01. No cited log. The guard does not check the initial scripts for `wallet_library_failed` or `Other wallets`. |
| `docs/auth/wallets.md`, `docs/auth/bundle-size.md` | Matrix, justification, bundle, CSP, device checklist | ◐ Justification complete (AWL-08); bundle figures stale | Justification `wallets.md:65`, `:67`, `:69`; audit rows `:76-78`; `:80` and `:83` corrected in `3287f80` and accurate now. `wallets.md:101` still quotes Next 16.3.6 sizes (the prior record's `:97`, which has moved). `bundle-size.md:100-106` gives the 16.4.3 `/login` total for `a0e7a01` (`214,966 B gzip`, `:104`). |
| `package.json`, `package-lock.json`, `next.config.ts` | Justified packages; env define for the gate | ✓ AWL-08 closed for auth-js; next.config changed | `package.json:25-26`, `:28`, `:31`, `:37` (`next` 16.4.3), `:46` (`@supabase/auth-js` 2.117.2); lock: `node_modules/@supabase/auth-js` 2.117.2, no nested copy. `next.config.ts:6-8` define; `:38-39` HSTS and Permissions-Policy headers added after a0e7a01 (not wallet-specific; no effect on wallet behaviour is shown). |
| `lib/content.ts` | Copy | ✓ Changed copy only | Hunk at `:1435` (account copy) and an FAQ entry; no wallet copy in the hunk. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `evm.ts` / `solana.ts` message | `@supabase/auth-js` `signInWithWeb3` | `evm.ts:57-58`; `solana.ts:137` | ✓ WIRED | Unit tests in the suite. |
| `links.ts` origin and `next` | `safeReturnPath` (`lib/login-entry.ts:38`) | `landingUrl` `links.ts:18-20` | ✓ WIRED | Changed after a0e7a01. |
| `relay.ts` | `next.config.ts` env define | `relay.ts:269` literal read; define `next.config.ts:8` | ✓ WIRED | Build elimination with the id unset is not observed (see Unverified). |
| `WalletPicker.tsx` relay entry | `NEXT_PUBLIC_REOWN_PROJECT_ID` | `WalletPicker.tsx:235`, `:532` | ✓ WIRED | Ethereum only. |
| `WalletPanel.tsx` | `WalletPicker.tsx` | `import("./WalletPicker")` `WalletPanel.tsx:18` | ✓ WIRED | Lazy. |
| `SignIn.tsx` | `WalletPanel` | `SignIn.tsx:17` | ✓ WIRED | |
| `app/login/page.tsx` | wallet codes and messages | `page.tsx:6` → `errors.ts:5-6` | ✗ WIRED into the `/login` graph | AWL-07 gap. |
| `app/account` sign-out | `clearRelayStorage` | `SignOutForm.tsx:4`, `:18` | ✓ WIRED in code | End-to-end not verified (human item 7). |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `WalletPicker.tsx` list | `wallets` | `watchWallets` (`detect.ts:196`) over the live window and the Wallet Standard registry | Yes in code | ✓ FLOWING (code) |
| EVM grant | `message`, `signature` | `prepareEvm` then the wallet's `personal_sign` (`evm.ts:57-58`) | Yes in unit tests | ✓ FLOWING (unit) |
| Relay account | `RelayAccount` | `UniversalConnector` session (`relay.ts:270`) | One simulated live run recorded by the prior record; not re-observed | ◐ NOT VERIFIED at e958d1c |
| Failure text | `walletMessages[code]` | Normalizer output | Type-forced complete | ✓ FLOWING (code) |

### Behavioral Spot-Checks

| Behavior | Source | Result | Status |
|----------|--------|--------|--------|
| Unit suite at `488a767` (identical runtime) | `chain-preflight.log:27-28` | `204 passed (204)`; `4139 passed (4139)` | ✓ PASS (totals; not re-run) |
| Suite at `e958d1c` | `final-preflight.log:46-47` | `203 passed (204)`; `4138 passed (4139)`; failing file `lib/markdown-twin.test.ts` | ◐ NOT GREEN. No wallet file is named as failing (inference) |
| Refusal of transaction and switch methods | Not re-run this pass; `evm.ts:13-22` allow-list and guard read this pass | `evm.ts:13` allow-list only; refusal test named at `evm.test.ts:138` (prior record, not re-read) | ✓ PASS (code); test row carried |
| Login chunks carry no wallet copy | not re-run | — | ✗ NOT VERIFIED at e958d1c; the static graph (AWL-07) says they do |
| Login route size on 16.4.3 | `a0e7a01` measurement, recorded in `bundle-size.md:104` | not re-measured | NOT VERIFIED at e958d1c |
| Audit on the current lockfile | Orchestrator's `npm audit --omit=dev --json` (2026-11-03), read from `/tmp/npm-audit-current.json`; not re-run | low 4, moderate 0, high 11, critical 0; no `@supabase/auth-js` or `next` entry | ✓ READ (orchestrator run) |
| Licence copies identical | not re-run | — | NOT VERIFIED at e958d1c |

### Probe Execution

No probe scripts are declared for this phase; skipped.

### Requirements Coverage

| Requirement | Description | Status | Evidence |
|-------------|-------------|--------|----------|
| AWL-01 | Curated registry, canonical-origin links, excluded list | ✓ SATISFIED (code; suite) | Truth 1 |
| AWL-02 | EIP-6963 and Wallet Standard detection | ✓ SATISFIED (code; suite); mock-provider e2e not verified | Truth 2 |
| AWL-03 | Signature-only `signInWithWeb3`; clear code for unverifiable account | ✓ SATISFIED (code; suite) | Truth 3 |
| AWL-04 | Lazy relay catch-all hidden until project id set; failure leaves other methods usable | ✓ SATISFIED (code; suite); e2e and live run not verified | Truth 4 |
| AWL-05 | Distinct states and errors; reload resumes or restarts | ✓ SATISFIED (code; suite); real reload is a human item | Truth 5 |
| AWL-06 | Dialog, trap, Escape, focus return, live region, 320 px | ✓ SATISFIED (code); Playwright and screen reader not verified | Truth 6 |
| AWL-07 | No wallet code in initial `/login` JS; sizes recorded | ✗ NOT SATISFIED as written | Truth 7 |
| AWL-08 | Dependencies justified; no new high or critical advisory | ✓ SATISFIED (justification; audit counts read) | Truth 8. Audit figures are the orchestrator's 2026-11-03 run, read here and not re-run; the `@supabase/auth-js` justification is at `docs/auth/wallets.md:65-69`. Owner acceptance of the existing advisories stays open (human item 6). |

Orphaned requirements: none. All eight AWL IDs are in the plan and in ROADMAP Phase 55.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/auth/core/errors.ts` | 5-6 | Wallet table and messages statically imported by the login error module | ⚠️ Warning | Puts wallet copy and codes on the `/login` path (AWL-07). |
| `docs/auth/wallets.md` | 67 | "Apart from ... nothing else was added" | ℹ️ Info | Accurate at HEAD: `@supabase/auth-js` is named in the same sentence and justified at `:65` and `:69`. (At e958d1c this was line 66 and was the AWL-08 gap.) |
| `docs/auth/wallets.md` | 101 | Byte figures measured on Next 16.3.6 (cited as `:97` in the prior record; line moved) | ⚠️ Warning (docs) | Not a code defect; carried from the prior record. |
| `docs/auth/bundle-size.md` | 100 | Section header and measurement date differ | ℹ️ Info | Carried from the prior record. |
| `lib/auth/wallet/evm.test.ts` | 138 | Forbidden method names in a refusal test | ℹ️ Info | Expected. |
| `lib/auth/wallet/registry.ts` | 42 | `excluded` read only by tests and docs | ℹ️ Info | Intended by AWL-01. |
| `package.json` | 46 | Devdependency pinned exactly (`2.117.2`) while `@supabase/supabase-js` uses a caret | ℹ️ Info | Not a defect: the exact pin is the reason given at `docs/auth/wallets.md:69`. |

## Human Verification Required

These are owner, device, provider or assistive-technology acts. None is marked passed.

1. **Reown and WalletConnect Community Licence, Reown project ID, allow-list, logo and thresholds (owner).** Accept the licence terms, create the Reown project, set `NEXT_PUBLIC_REOWN_PROJECT_ID`, add production and preview domains to the allow-list, decide on branding and privacy wording. The catch-all is offered only after this. **Open.**
2. **Real wallet apps and deep links (device).** Tap each open-in-wallet link from iOS Safari, Android Chrome and Samsung Internet, and in MetaMask, Phantom, Trust, Coinbase and OKX in-app browsers. Expected: one "Continue with" action, the canonical domain in the prompt, landing on `/account`. **Open.**
3. **Relay on a phone, and reload during a real hand-off (device).** iOS Safari tap 2 after the async read, return to the right tab, a suspended page, Android Chrome with MetaMask and Trust, a reload mid-hand-off. The only live run used a simulated wallet in headless desktop Chromium. **Open.**
4. **Real Supabase web3 grant (owner and provider).** Enable Web3 Ethereum and Solana and add `https://www.spectrumweb.co/**` to the redirect allow-list, then sign in once. The first grant creates a real user. **Open.**
5. **VoiceOver, TalkBack and old phones (device).** The sheet at 320 px; whether the owner's older phone parses and hydrates the page (floor Safari 16.4 / Chrome 94). ROADMAP SC3 names screen-reader operation. **Open.**
6. **AWL-08 advisory acceptance (owner decision).** Eleven packages are flagged high, all through GHSA-mrhx-c7xc-m3w5 (zod, range `<4.6.6`): the eight `@reown/appkit*` packages, `@coinbase/cdp-sdk`, `abitype` and `zod` (the nested 3.x copies; root zod 4.6.7 is clear). The current figures are the orchestrator's 2026-11-03 audit, not re-run here; `docs/auth/wallets.md:76-81` records the fixAvailable state and the accepted risk. The acceptance decision is the owner's. **Open.**
7. **Sign-out clears WalletConnect storage end to end (browser).** Sign in with a relay session, sign out, and check `wc@2`, `@appkit` localStorage and `WALLET_CONNECT_V2_INDEXED_DB`. No e2e seeds the library's state. **Open.**

## Unverified Items

- `e2e/auth-wallet.spec.ts` and `e2e/auth-extensions.spec.ts` at `e958d1c` (both changed after a0e7a01). No cited log.
- Emitted `/login` chunk contents and sizes at `e958d1c` (no build run; the prior chunk grep and `a0e7a01` measurement are not cited).
- `npm audit` figures: the 2026-11-03 run is the orchestrator's and was read, not re-run here. This verifier did not execute `npm audit`.
- Keyless build with `NEXT_PUBLIC_REOWN_PROJECT_ID` unset (`relay.ts:267-270`), not observed.
- Final-tree gate at `e958d1c` is not green (`final-preflight.log:46-47`). The rerun has not completed.
- Standalone `tsc` at `e958d1c`: not run.

## Gaps Summary

**Gap 1, AWL-07 (ROADMAP SC4 as written).** The static import graph places wallet copy and error codes on the `/login` path (`app/login/page.tsx:6` → `lib/auth/core/errors.ts:5-6`). To close: decide the reading (see Decision). Under the strict reading, move those tables out of the static import, rebuild, and record wallet-specific sizes. Under the copy-only reading, record the decision in ROADMAP and add the e2e guard.

**Gap 2, AWL-08 (closed in this pass).** `@supabase/auth-js` 2.117.2 is justified at `docs/auth/wallets.md:65-69`; the orchestrator's 2026-11-03 audit shows no new high or critical advisory (Truth 8). The owner's acceptance of the existing advisories remains human item 6.

No code was changed in this pass. Status is `gaps_found` because AWL-07 is not met as written. The AWL-07 reading is the owner's decision (see Decision). Human items remain open and are not counted as passes.

---

_Verifier: gsd-verifier (read-only refresh at 25ab7e9; fingerprint via `gsd-tools query verification.fingerprint`, run with relative paths from /tmp/swc-verify7)_
