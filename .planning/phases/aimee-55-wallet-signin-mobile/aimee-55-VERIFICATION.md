---
phase: aimee-55-wallet-signin-mobile
verified: 2026-10-31T12:59:20Z
status: human_needed
score: 8/8 must-haves verified
covered_files:
  - .planning/phases/aimee-55-wallet-signin-mobile/aimee-55-01-PLAN.md
  - .planning/phases/aimee-55-wallet-signin-mobile/aimee-55-01-SUMMARY.md
  - .planning/phases/aimee-55-wallet-signin-mobile/aimee-55-CONTEXT.md
  - .planning/phases/aimee-55-wallet-signin-mobile/aimee-55-REVIEW.md
  - .planning/phases/aimee-55-wallet-signin-mobile/aimee-55-SECURITY.md
  - components/account/SignOutForm.tsx
  - components/auth/wallet/WalletList.tsx
  - components/auth/wallet/WalletPanel.tsx
  - components/auth/wallet/WalletPicker.tsx
  - components/auth/wallet/WalletRelay.tsx
  - components/auth/wallet/wallet.css
  - docs/auth/bundle-size.md
  - docs/auth/wallets.md
  - e2e/auth-extensions.spec.ts
  - e2e/auth-wallet.spec.ts
  - lib/auth/wallet/codes.ts
  - lib/auth/wallet/detect.test.ts
  - lib/auth/wallet/detect.ts
  - lib/auth/wallet/errors.test.ts
  - lib/auth/wallet/errors.ts
  - lib/auth/wallet/evm.test.ts
  - lib/auth/wallet/evm.ts
  - lib/auth/wallet/flow.test.ts
  - lib/auth/wallet/flow.ts
  - lib/auth/wallet/links.test.ts
  - lib/auth/wallet/links.ts
  - lib/auth/wallet/messages.ts
  - lib/auth/wallet/registry.test.ts
  - lib/auth/wallet/registry.ts
  - lib/auth/wallet/relay-interleavings.test.ts
  - lib/auth/wallet/relay-session.test.ts
  - lib/auth/wallet/relay-session.ts
  - lib/auth/wallet/relay.test.ts
  - lib/auth/wallet/relay.ts
  - lib/auth/wallet/siwe.test.ts
  - lib/auth/wallet/siwe.ts
  - lib/auth/wallet/solana.test.ts
  - lib/auth/wallet/solana.ts
  - next.config.ts
  - package-lock.json
  - package.json
  - public/licenses/reown-appkit-license.md
  - public/licenses/walletconnect-community-license.md
covered_digest: "v3:sha256:df99d40f9b2039341f43ecf62515e865d08aa5f67ea10743eb3ab97d334238c5"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/8
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Reown and WalletConnect Community Licence acceptance, Reown project ID creation, Reown allow-list for production and preview domains, logo/branding decision, 500 MAU and 2.5M calls thresholds, privacy wording (owner decision, ROADMAP Phase 55 note)"
    expected: "Owner records the acceptance and sets NEXT_PUBLIC_REOWN_PROJECT_ID; only then is the Other wallets catch-all offered in production. Not passed by this verifier."
    why_human: "A licence acceptance and an account/project creation are owner acts; no repository check can make them."
  - test: "Tap each open-in-wallet link from iPhone Safari, Android Chrome and Samsung Internet, and inside the MetaMask, Phantom, Trust, Coinbase and OKX in-app browsers"
    expected: "Exactly one Continue-with action, a prompt showing the canonical domain and statement, a session landing on /account. Open questions (Coinbase dapp browser, Trust on iOS open_url and Solana coin id, Backpack /ul/v1/browse/ path, OKX universal link, iOS return to Safari) are answered."
    why_human: "Real wallet apps and OS deep-link handling cannot run in this repository's test harness."
  - test: "Relay on a phone: iOS Safari tap 2 after the async read, return to the right tab, session and pending request surviving a suspended page, Android Chrome with MetaMask and Trust, and a reload during a real hand-off"
    expected: "The two-tap sign-in completes or fails with a named message; a reload resumes or restarts cleanly."
    why_human: "Device, wallet and OS behaviour; the only live relay run used a simulated wallet in desktop headless Chromium. Reducer and relay-session unit tests cover the logic, not the device."
  - test: "Real Supabase web3 grant: Web3 Ethereum and Solana enabled on the project, https://www.spectrumweb.co/** on the redirect allow-list"
    expected: "A first live grant creates a user and a session; contract wallets are refused with the clear code."
    why_human: "Provider dashboard setting, and the first live grant creates a real user. Not read for this verification."
  - test: "VoiceOver (iOS) and TalkBack (Android) on the wallet sheet at 320 px; whether the owner's older phone parses and hydrates the page (documented floor Safari 16.4 / Chrome 94)"
    expected: "Dialog name, focus stays in the sheet, status announced once, 44 px targets usable; below the floor only the server-rendered anchors work."
    why_human: "ROADMAP Phase 55 success criterion 3 names screen-reader operation; mock-provider Playwright cannot prove it."
  - test: "Owner acceptance of the AWL-08 advisory caveat: ten packages (@reown/*, @coinbase/cdp-sdk, abitype) are flagged high through the zod advisory GHSA-mrhx-c7xc-m3w5 already present in the baseline; no new advisory id and no critical"
    expected: "Owner records acceptance, or asks for an overrides entry in a dedicated change."
    why_human: "Accepting a supply-chain risk is an owner decision; this verifier reports the facts and does not accept risk."
  - test: "Sign-out clears WalletConnect storage end to end (SignOutForm onSubmit to clearRelayStorage); no e2e seeds wc@2 keys"
    expected: "After sign-out, wc@2 and @appkit localStorage keys and WALLET_CONNECT_V2_INDEXED_DB are gone; auth.flow.v1 and Supabase tokens are handled as before."
    why_human: "Unit tests cover clearRelayStorage and the wiring is read in code; no browser run seeds the library's state. Not an AWL-01..08 truth, recorded for completeness."
---

# Phase 55: Wallet Sign-in on Mobile Verification Report

**Phase Goal:** Ethereum and Solana sign-in works on phones through open-in-wallet links, injected and in-wallet providers and a lazy WalletConnect catch-all, with a curated accessible picker and the login saved in Supabase (ROADMAP Phase 55; requirements AWL-01 to AWL-08, plan aimee-55-01).
**Verified:** 2026-10-31T12:59:20Z
**Status:** human_needed
**Re-verification:** Yes. Previous record 2026-10-29 (human_needed, 8/8) was stale: its covered digest `b0e7bbc8…` no longer matches the covered files. Recomputed digest `df99d40f…` (41 covered files, below). No gap was found against the previous record.

## Why the record was stale

The fingerprint command, run on the current tree, returns `v3:sha256:df99d40f…`. The stored digest does not match, and it matches no commit I could reconstruct (`git archive` of 4e1f2e0, 6ecc495, c25a75b, 964af4d, HEAD tried). The previous record covered `package.json` but not the lockfile. Since 4e1f2e0 the only covered non-planning change in `package.json` is the Next bump and `engines`; the lockfile, now covered, changed in the same commits:

- `c25a75b` (fix(deps)): `next` 16.3.6 to 16.4.3, with `sharp` 0.35.4 to 0.35.5 in the lockfile (package.json: one line).
- `964af4d` (fix: enforce patched Node LTS): `"engines": {"node": "^24.22.1"}` added to package.json and the lockfile root; `scripts/build.mjs` and CI gained the Node check. Not covered by the wallet code.
- `6ecc495` and `dea6f92` change the lockfile only (undici 7.30.0 to 7.30.1; engines on the lock root).

Wallet code (`lib/auth/wallet/**`, `components/auth/wallet/**`, `e2e/auth-wallet.spec.ts`, `next.config.ts`, `docs/auth/wallets.md`, licence copies): no commit since 4e1f2e0 touches it (`git log 4e1f2e0..HEAD -- <wallet paths>` is empty). The `@reown/appkit` 1.8.24, `@reown/appkit-universal-connector` 1.8.24 and `@wallet-standard/app` 1.1.1 entries are byte-identical in the lockfile between 4e1f2e0 and HEAD.

Whether the wallet criteria depend on the `next` change:

- **Runtime evidence was taken on Next 16.4.3.** The keyless build in the preflight log at f56f7f9 (an ancestor of HEAD, after c25a75b and 964af4d) compiled with `/login` in the route table; `.next/framework.json` in the repo reads `16.4.3`; the e2e run-A base was HEAD dea6f92 plus overlaid fixes, so its `auth-wallet.spec.ts` passes (61 entries, no failures) ran on 16.4.3.
- **Byte figures were not taken on 16.4.3.** `docs/auth/bundle-size.md` and `docs/auth/wallets.md` quote login and relay sizes measured on Next 16.3.6. Those numbers are stale. The code-level claim they illustrate (no wallet code in the first `/login` JavaScript) is checked below by import graph and by an e2e assertion that ran on 16.4.3. Re-measuring needs a build, which this verification does not run.
- **Audit improved.** See AWL-08: the baseline critical (`next`) is gone and high advisories fell from 13 to 11 packages at HEAD.
- **Engines and undici/sharp** do not touch wallet code. The Node floor only affects which runtime builds and tests are accepted.

## Commands and evidence used (none re-run except read-only ones)

- Not run by this verifier (forbidden): vitest, playwright, next build, tsc, eslint, npm install, preflight.
- Preflight log `local://ut-mvvqwxsa-84f89805-post-review-preflight.log` (f56f7f9, which contains every wallet commit): `Test Files 196 passed (196)`, `Tests 4032 passed (4032)`. The orchestrator note cited 4,027; the log says 4,032. The log is cited as recorded. Wallet files in that run, all passing: `relay-interleavings` 4, `relay-session` 51, `relay` 41, `evm` 25, `solana` 13, `siwe` 20, `flow` 57, `detect` 47, `errors` 37, `links` 25, `registry` 13 = 333 tests in 11 files (the earlier record had 273 in 10 files; `relay-interleavings.test.ts` is new since then).
- Build: preflight `✓ Compiled successfully`, `ƒ /login`, `ok build`, `SWC_PREFLIGHT_PASS` at gated commit dea6f92.
- E2E run-A (`local://ut-mvvqwxsa-84f89805-e2e-auth-fix-evidence.json`, log `/tmp/swc-auth/e2e-fix-run.log`): 275 passed, 2 failed; the two failures were the auth-oauth intent test, fixed in run-B (2 passed) and run-C (58 passed). Wallet spec: `auth-wallet.spec.ts` entries passing at 320x640, 390x844 and desktop, including line 549 "no wallet script is in the first JavaScript", line 571 "nothing of the relay loads before the tap", line 624 "a relay that fails to load says so".
- `npm audit --package-lock-only --omit=dev --json` on the lockfiles of 914669a (baseline), 4e1f2e0 (phase code) and HEAD. Read-only; no install.
- Read-only: `cmp` of both licence copies against `node_modules/@reown/appkit/LICENSE.md` and `node_modules/@walletconnect/core/LICENSE.md`: identical. Installed `@reown/appkit` 1.8.24, `@reown/appkit-universal-connector` 1.8.24, `@wallet-standard/app` 1.1.1, `next` 16.4.3.

## Goal Achievement

### Observable Truths

| # | Truth (requirement) | Status | Evidence |
|---|---------------------|--------|----------|
| 1 | **AWL-01** Curated registry builds open-in-wallet links from the canonical origin with table-tested encoding; excluded wallets listed with reasons | ✓ VERIFIED | `lib/auth/wallet/registry.ts:39` typed `ExcludedReason`; `:42-48` the `excluded` list (Exodus `ended`, Rabby `no_documented_link`, Safe and Base Account `contract_account`, and others). Link builders `lib/auth/wallet/links.ts:19` (`landingUrl` from the canonical origin with `wallet=1`), `:30` Coinbase `cb_url`, `:35` Trust `coin_id` 60/501 with `enc` encoding. Tests `links.test.ts` (25) and `registry.test.ts` (13) passed in the preflight run. `excluded` has no runtime caller; it is data for tests and docs, as intended. |
| 2 | **AWL-02** Detection: EIP-6963 plus legacy window providers (Ethereum) and Wallet Standard plus globals (Solana); inside a wallet browser the panel opens with one action; Solana connects before it signs | ✓ VERIFIED | `lib/auth/wallet/detect.ts:212` subscribes to `eip6963:announceProvider` before `:219` dispatches `eip6963:requestProvider`; `:214` `ethereum#initialized`; cleanup `:226`. Wallet Standard kept only with `solana:` chain and `standard:connect` plus `solana:signIn` or `solana:signMessage` (`:138-139`). `detect.test.ts` (47) passed. e2e `auth-extensions.spec.ts` (desktop wallet extensions, incl. Solana connect-then-sign cases) passed in run-A. |
| 3 | **AWL-03** Signature-only sign-in through `signInWithWeb3`, domain and URI from the canonical origin; no transaction, approval or network switch; unverifiable account fails with a clear code | ✓ VERIFIED | `lib/auth/wallet/evm.ts:13-22` `ALLOWED_METHODS` = `eth_requestAccounts`, `eth_chainId`, `personal_sign`; `guardProvider` rejects everything else before the provider sees it. `evm.test.ts:138` refuses `eth_sendTransaction`, `eth_sendRawTransaction`, `wallet_switchEthereumChain`, `wallet_addEthereumChain`, `eth_signTypedData_v4`, `wallet_requestPermissions`, `eth_sign` with zero provider calls (13 tests passed). Grep over `lib/auth components/auth` for transaction and switch methods: one hit, the refusal test. Solana: `solana.ts` and `siwe.ts` (auth-js equivalence test, 20 tests passed). e2e (run-A, 320/390/desktop) asserts the grant body `{chain, message, signature}` reaches fake Supabase. Contract wallets are refused by GoTrue and documented as such (human item 4). |
| 4 | **AWL-04** "Other wallets" catch-all lazy-loads a WalletConnect relay, hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set, two taps to sign in, library-load failure leaves other methods usable | ✓ VERIFIED (code and unit tests; e2e with a dummy project id; one simulated live relay run; Ethereum only) | Gate read at render time: `components/auth/wallet/WalletPicker.tsx:235` `relayConfigured(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)` and `:532` `relayAvailable && state.chain === "ethereum"`. `relayConfigured` is `Boolean(projectId?.trim())` (`lib/auth/wallet/relay.ts:11-13`), unit-tested for undefined, empty and whitespace (`relay.test.ts:48-52`). Library import is a literal `process.env` read with the `import("@reown/appkit-universal-connector")` inside the branch (`relay.ts:268-271`), and `next.config.ts:8` always defines the variable, trimmed. With no id, `createRelay` rejects `relay_not_configured` (`relay.test.ts:597`). Load failure: `WalletPanel.tsx:77` maps the boundary to `wallet_library_failed`; e2e line 624 passed at all three profiles. **Caveats:** the e2e build has a dummy id, so the unset-id UI path and the build-time elimination of the library were not observed on 16.4.3 by any run (see Gaps Summary); Solana is not offered through the relay. |
| 5 | **AWL-05** Distinct states and errors; old "no wallet found" copy deleted; reload during hand-off resumes or restarts cleanly | ✓ VERIFIED (resume proven by unit tests of the reducer and relay session; a real reload is human item 3) | Total reducer with states `detecting`, `nothing`, `choose`, `connecting`, `handoff`, `ready`, `signing`, `resuming`, `verifying`, `done`, `failed` in `lib/auth/wallet/flow.ts`; `flow.test.ts` (57 tests passed). Error codes in `codes.ts` and copy in `messages.ts`. Live line is one `role="status"` region, `WalletPicker.tsx:538`. Old copy absent: `rg "noWallet\|No wallet found in this browser\|not logged into any wallets" lib components app` has no match (plan gate, re-checked by grep in this run: no match). Resume: `relay-session.test.ts` (51) and `relay-interleavings.test.ts` (4) passed. This is a state-transition truth; the pre-existing tests exercise it and pass, so it is VERIFIED rather than PRESENT_BEHAVIOR_UNVERIFIED. |
| 6 | **AWL-06** Picker is a dialog with focus trap, Escape and focus return, wallet names as text, live region, 44 px targets, no horizontal scroll at 320 px, reduced motion, proven by mock-provider Playwright at 320 and 390 | ✓ VERIFIED (mock providers; no screen reader) | `WalletPicker.tsx:128` `role="dialog" aria-modal="true" aria-labelledby tabIndex={-1}`; `useSheet` (`:49-111`) hides HEADER/MAIN/FOOTER with `aria-hidden`, locks body scroll, focuses the dialog, wraps Tab, closes on Escape (`:92`), returns focus to the opener (`:75`). Live region `:538`. e2e at 320x640 and 390x844 passed in run-A (`auth-wallet.spec.ts`, `auth-degraded.spec.ts:114` "page behind the wallet sheet is hidden from assistive tech"). Screen-reader behaviour is not proven (human item 5; ROADMAP SC 3 names it). |
| 7 | **AWL-07** No wallet code in the initial `/login` JavaScript; chunks load when the panel opens; sizes before and after recorded | ✓ VERIFIED (static import graph and e2e on 16.4.3; byte figures stale, recorded on 16.3.6) | Static graph: `app/login/page.tsx:4` imports only `WalletList` (hook-free anchors, imports `detect` only as a type, `WalletList.tsx:2`). `SignIn.tsx:17` imports `WalletPanel`, which is client code with no wallet imports of its own (`WalletPanel.tsx:3-5`). The picker is `import("./WalletPicker")` in an effect (`WalletPanel.tsx:18`); `WalletRelay` is imported only by `WalletPicker.tsx:39`; `@reown` is imported only inside `relay.ts`'s branch. e2e line 549 "no wallet script is in the first JavaScript" passed in run-A on the 16.4.3 base; line 571 "nothing of the relay loads before the tap" passed. Sizes: `docs/auth/bundle-size.md` (login first load 267,242 B to 211,594 B gzip, measured on Next 16.3.6, 2026-10-28). The criterion asks that sizes be recorded; they are, for the previous Next minor. Re-measuring on 16.4.3 is a build step (Gaps Summary). |
| 8 | **AWL-08** Every new dependency has a written justification and `npm audit` shows no new high or critical advisory | ✓ VERIFIED with caveat (no new advisory id; no critical; 10 wallet-chain packages flagged high through an advisory already in the baseline) | Justifications: `docs/auth/wallets.md` (licence, cost, lazy import point, supply chain table). Dependencies: `@reown/appkit` and `@reown/appkit-universal-connector` pinned `1.8.24` (`package.json:25-26`), `@wallet-standard/app` `^1.1.1` (`:31`). Audit (read-only `npm audit --package-lock-only --omit=dev`): baseline 914669a: 1 critical (`next` 16.3.6), 3 high (`sharp`, `undici`, root `zod` GHSA-mrhx-c7xc-m3w5). Phase code 4e1f2e0: 1 critical, 13 high. **HEAD: 0 critical, 11 high** (`@reown/appkit`, `-universal-connector`, `-controllers`, `-pay`, `-scaffold-ui`, `-ui`, `-utils`, `-wallet`, `@coinbase/cdp-sdk`, `abitype` and nested `zod`, all through GHSA-mrhx-c7xc-m3w5), **low 4**. Advisory ids at HEAD are a subset of the baseline set, so no new advisory id. The caveat is package count, not advisory id; owner acceptance is human item 6. |

**Score:** 8/8 truths verified in code (AWL-04 through AWL-08 carry the caveats above). ROADMAP success criteria 1 to 4 are covered by truths 1 to 3, 5 to 6 and 7 to 8 respectively.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/wallet/{registry,links}.ts` | Curated data, pure link builders | ✓ VERIFIED | Consumed by `WalletList.tsx` and `WalletPicker.tsx`; tests pass in preflight |
| `lib/auth/wallet/{siwe,evm,solana}.ts` | Signature-only sign-in adapters | ✓ VERIFIED | `WalletPicker.tsx` imports `signInEvm`, `fromLegacyProvider`, `fromWalletStandard`, `signInSolana` (`:11`, `:35`) |
| `lib/auth/wallet/{detect,flow,errors,codes,messages}.ts` | Detection, reducer, normalizer, copy | ✓ VERIFIED | Pure modules with injected window and storage; all tested |
| `lib/auth/wallet/relay.ts`, `relay-session.ts` | Only importer of `@reown`, dynamic, gated | ✓ VERIFIED | `relay.ts:268-271` the only library import |
| `components/auth/wallet/{WalletPanel,WalletPicker,WalletList,WalletRelay}.tsx`, `wallet.css` | Lazy panel, dialog picker, hook-free links, relay UI | ✓ VERIFIED | `WalletPanel.tsx:18` lazy; `WalletList` server-renderable (imported by `app/login/page.tsx:4`) |
| `components/account/SignOutForm.tsx` | Sign-out clears WalletConnect storage | ✓ VERIFIED (wiring); end-to-end not proven | `onSubmit` calls `clearRelayStorage().catch(() => undefined)` inside `try`, so the POST is never cancelled; used by `app/account/page.tsx` |
| `public/licenses/{reown-appkit,walletconnect-community}-license.md` | Verbatim licence copies | ✓ VERIFIED | `cmp` against installed `LICENSE.md` files: identical in this run |
| `e2e/auth-wallet.spec.ts`, `e2e/auth-extensions.spec.ts` | Playwright guards | ✓ VERIFIED | Ran in run-A (orchestrator-observed); mock providers and a fake Supabase |
| `docs/auth/wallets.md`, `docs/auth/bundle-size.md` | Matrix, justification, bundle, CSP, device checklist | ✓ VERIFIED, byte figures stale | `bundle-size.md` and `wallets.md:97` quote Next 16.3.6 sizes |
| `package.json`, `package-lock.json`, `next.config.ts` | Only justified packages; env define for the gate | ✓ VERIFIED | Wallet entries unchanged since 4e1f2e0; `next` 16.3.6 to 16.4.3 and `engines` are the only package.json changes since |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `siwe.ts` message | `@supabase/auth-js` `createSiweMessage` | Injected-`fetch` equivalence test | ✓ WIRED | `siwe.test.ts` passed (20) |
| `links.ts` origin and `next` | `site.url`, `safeNext` | `walletLinkOrigin`, `landingUrl` | ✓ WIRED | `links.ts:19`; `evm.ts` and `solana.ts` use the same origin for domain and URI |
| `relay.ts` | `next.config.ts` env define | Literal `process.env` read, `import()` inside the branch | ✓ WIRED | `relay.ts:268-271`, `next.config.ts:8` |
| `WalletPicker.tsx` relay entry | `NEXT_PUBLIC_REOWN_PROJECT_ID` | `relayConfigured(process.env...)` and `chain === "ethereum"` | ✓ WIRED | `WalletPicker.tsx:235`, `:532` |
| `WalletPanel.tsx` | `WalletPicker.tsx` | `import("./WalletPicker")` in an effect | ✓ WIRED | `WalletPanel.tsx:18` |
| `SignIn.tsx` | `WalletPanel` (`autoOpen`) | `openWallet` prop | ✓ WIRED | `components/auth/SignIn.tsx:17` import, `:110` render |
| `app/account` sign-out | `clearRelayStorage` | `SignOutForm` `onSubmit` | ✓ WIRED in code, not e2e-proven | Human item 7 |
| `relayCopy.licences` | `public/licenses/*` | `WalletRelay.tsx` anchors | ✓ WIRED | `messages.ts` licence copy; files byte-identical |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `WalletPicker.tsx` list | `wallets` | `watchWallets` over the live window and the Wallet Standard registry | Yes: detects injected mock providers in e2e | ✓ FLOWING |
| EVM grant | `message`, `signature` | `buildSiweMessage` then the wallet's `personal_sign` | Yes: fake Supabase receives `{chain, message, signature}` | ✓ FLOWING |
| Relay account | `RelayAccount` | `UniversalConnector` session namespaces (`relay.ts` `accountOf`) | One live run with a simulated wallet (agent-observed) | ✓ FLOWING (single observation) |
| Failure text | `walletMessages[code]` | Normalizer output | Type-forced complete | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Wallet unit tests (11 files) | Preflight log at f56f7f9, not re-run | 333 tests passed | ✓ PASS (recorded) |
| No transaction or switch method in app code | `grep -rn "wallet_switchEthereumChain\|…" lib/auth components/auth` | One hit: `evm.test.ts:138` refusal test | ✓ PASS |
| Old dead-end copy absent | `rg` over `lib components app` for old phrases | No match | ✓ PASS |
| Licence copies identical | `cmp` against installed `LICENSE.md` | Both identical | ✓ PASS |
| Audit, current lockfile | `npm audit --package-lock-only --omit=dev --json` on HEAD lock | 4 low, 0 moderate, 11 high, 0 critical | ✓ PASS with AWL-08 caveat |
| Audit, baseline lockfile | same on 914669a lock | 4 low, 0 moderate, 3 high, 1 critical | recorded for comparison |
| Keyless build and route table | Preflight log at f56f7f9 | `Compiled successfully`; `ƒ /login` | ✓ PASS (recorded) |
| Playwright wallet specs | e2e evidence run-A, run-B, run-C | 61 `auth-wallet` entries passed; the two failures were auth-oauth, fixed | ✓ PASS (recorded) |
| Byte sizes on 16.4.3 | Would need `next build` and `next start` | Not run (forbidden) | ? SKIP, see Gaps Summary |

### Probe Execution

No probe scripts are declared for this phase. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AWL-01 | aimee-55-01 | Curated registry, canonical-origin links, table-tested encoding, excluded list | ✓ SATISFIED | Truth 1 |
| AWL-02 | aimee-55-01 | EIP-6963 and Wallet Standard detection; in-wallet one action; Solana connect-before-sign | ✓ SATISFIED (mock providers) | Truth 2 |
| AWL-03 | aimee-55-01 | Signature-only `signInWithWeb3`; canonical origin; clear code for unverifiable account | ✓ SATISFIED | Truth 3 |
| AWL-04 | aimee-55-01 | Lazy relay catch-all hidden until project id set; failure leaves other methods usable | ✓ SATISFIED (Ethereum only; dummy-id e2e; one simulated live run) | Truth 4 |
| AWL-05 | aimee-55-01 | Distinct states and errors; old copy deleted; reload resumes or restarts | ✓ SATISFIED (resume in unit tests) | Truth 5 |
| AWL-06 | aimee-55-01 | Dialog, trap, Escape, focus return, live region, 44 px, 320 px, reduced motion | ✓ SATISFIED (mock providers; no screen reader) | Truth 6 |
| AWL-07 | aimee-55-01 | No wallet code in initial `/login` JS; sizes recorded | ✓ SATISFIED (sizes recorded on Next 16.3.6) | Truth 7 |
| AWL-08 | aimee-55-01 | Dependencies justified; no new high or critical advisory | ✓ SATISFIED with caveat | Truth 8 |

Orphaned requirements: none. All eight AWL IDs appear in the plan and in ROADMAP Phase 55. `.planning/REQUIREMENTS.md` marks them complete; this verifier did not edit it.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/auth/wallet`, `components/auth/wallet` | — | `TODO/FIXME/XXX/placeholder/not implemented` | None | No matches in files covered by this phase |
| `lib/auth/wallet/evm.test.ts` | 138 | Forbidden method names in a test | ℹ️ Info | Refusal test; expected |
| `lib/auth/wallet/registry.ts` | 42 | `excluded` read only by tests and docs | ℹ️ Info | Intended by AWL-01 |
| `docs/auth/bundle-size.md`, `docs/auth/wallets.md` | 97–125 | Byte figures measured on Next 16.3.6 | ⚠️ Warning (doc staleness) | Not a code defect; re-measure after the next upgrade (Gaps Summary) |
| `docs/auth/owner-checklist.md` | 144 | Says `next` 16.3.6 is critical | ℹ️ Info | Superseded by the `c25a75b` upgrade; the doc is out of date |

### Human Verification Required

The following are owner, device, provider or assistive-technology acts. None is marked passed. The ROADMAP text names the Reown licence and project id, real wallet apps and the screen-reader check.

1. **Reown and WalletConnect Community Licence acceptance, Reown project ID, allow-list, logo and thresholds (owner).** Test: accept the licence terms, create the Reown project, set `NEXT_PUBLIC_REOWN_PROJECT_ID`, add production and preview domains to Reown's allow-list, decide on branding and the privacy wording. Expected: the catch-all is offered only after this. Why human: owner decision and account action.
2. **Real wallet apps and deep links (device).** Test: tap each open-in-wallet link from iOS Safari, Android Chrome and Samsung Internet, and in MetaMask, Phantom, Trust, Coinbase and OKX in-app browsers. Expected: one "Continue with" action, the canonical domain shown in the prompt, landing on `/account`. Open questions in `docs/auth/wallets.md`. Why human: real apps and OS handling.
3. **Relay on a phone, and reload during a real hand-off (device).** Test: iOS Safari tap 2, return to the right tab, suspended page, Android Chrome with MetaMask and Trust, reload mid-hand-off. Expected: completes or fails with a named message; reload resumes or restarts. Why human: the only live run used a simulated wallet in headless desktop Chromium.
4. **Real Supabase web3 grant (owner and provider).** Test: enable Web3 Ethereum and Solana, add `https://www.spectrumweb.co/**` to the redirect allow-list, then sign in once. Expected: a user is created; contract wallets are refused with the clear code. Why human: provider settings; the first grant creates a real user.
5. **Screen reader and old phones (device).** Test: VoiceOver on iOS and TalkBack on Android on the sheet at 320 px; check the owner's older phone parses and hydrates. Expected: dialog named, focus kept in the sheet, status announced once, 44 px targets usable. Why human: ROADMAP SC 3 names screen-reader operation; mock Playwright cannot prove it.
6. **AWL-08 owner acceptance (owner decision).** Test: review the ten packages flagged high through GHSA-mrhx-c7xc-m3w5 (already in the baseline through root zod). Expected: acceptance recorded, or an `overrides` change in a separate PR. Why human: risk acceptance is not a verifier act.
7. **Sign-out clears WalletConnect storage end to end (browser).** Test: sign in with a relay session, sign out, inspect `wc@2`, `@appkit` localStorage keys and `WALLET_CONNECT_V2_INDEXED_DB`. Expected: removed; `auth.flow.v1` and Supabase tokens handled as before. Why human: no e2e seeds the library's state. Not one of AWL-01..08.

### Gaps Summary

No code gap. Every AWL-01 to AWL-08 truth is delivered in code with file:line evidence in the current tree, and the tests and builds recorded for the same tree pass. The stale record came from `package.json` (Next 16.3.6 to 16.4.3, `engines`), and none of the wallet criteria fails because of it. Status is `human_needed` because the owner items above remain.

Not verified in this run, recorded so they are not lost:

- **Byte sizes on Next 16.4.3.** `docs/auth/bundle-size.md` and `docs/auth/wallets.md` quote 16.3.6 figures. Re-run `scripts/auth-bundle-size.mjs` against a keyless `next start` of the current tree, and update the two docs. This needs a build the verifier may not run.
- **Build-time elimination of the library with the id unset.** `relay.ts:262-267` says no project id means the library is not in the output. The e2e build has a dummy id, so no run observed this on 16.4.3. The present `.next` (16.4.3) has the library chunks and no `relay_not_configured` string, which fits an id-set build; its build env is not recorded. A keyless rebuild would confirm the claim.
- **Unset-id UI path.** `WalletPicker.tsx:532` hides the relay entry when unset. Only the unit test of `relayConfigured` covers this; no e2e renders the unset state.
- **Screen reader and old phones** (human item 5).

Items that depended on owner or device action and are unchanged from the previous record: Reown licence and project id, real wallet devices, Supabase web3 provider settings, screen-reader behaviour, sign-out end to end.

---

_Verified: 2026-10-31T12:59:20Z_
_Verifier: the agent (gsd-verifier), re-verification of 2026-10-29 record_
