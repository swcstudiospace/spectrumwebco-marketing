---
phase: aimee-55-wallet-signin-mobile
verified: 2026-11-01T02:15:18Z
status: human_needed
score: 7/8 must-haves verified (AWL-07 WARNING, decision requested)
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
covered_digest: "v3:sha256:7f563bd53067f6e8062816790587bb9a37a98f752fe90159a17226343a08d514"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 7/8
  gaps_closed:
    - "Login bundle re-measured at a0e7a01 on Next 16.4.3 with the forbid list: 13 scripts, 214,966 B gzip, forbidden markers absent (docs/auth/bundle-size.md:100-106; /tmp/swc-orch/auth-bundle-a0e7a01.json)"
  gaps_remaining:
    - "AWL-07: wallet copy and error codes ride the first /login JavaScript (3w-7h6un7t4ww.js, 0-ibdyn0uvjlt.js) through lib/auth/core/errors.ts:5-6. Decision requested; not a regression."
    - "docs/auth/wallets.md:97 still quotes Next 16.3.6 sizes; no wallet-specific before and after delta recorded"
    - "Build with NEXT_PUBLIC_REOWN_PROJECT_ID unset not re-observed (relay.ts:267-270)"
    - "Unset-id UI path (WalletPicker.tsx:532) covered by the unit test of relayConfigured only (relay.test.ts:48-54)"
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

**Phase Goal:** Ethereum and Solana sign-in works on phones through open-in-wallet links, injected and in-wallet providers and a lazy WalletConnect catch-all, with a curated accessible picker and the login saved in Supabase (ROADMAP Phase 55, lines 518-531; requirements AWL-01 to AWL-08, plan aimee-55-01).
**Verified:** 2026-11-01T02:15:18Z
**Status:** human_needed
**Re-verification:** Yes. Previous record 2026-11-01T01:24:06Z (human_needed, 7/8). Its covered digest `c1dd6535…` no longer matches. The covered change since that run is `docs/auth/bundle-size.md` (commit `f3f152e`, HEAD now): the login bundle was re-measured at `a0e7a01` and the forbid list was added. Covered code, `package.json`, `package-lock.json`, `next.config.ts` and `lib/auth/core/errors.ts` are unchanged since `a221053` (`git diff --stat a221053..HEAD -- <covered paths>` is empty). Since `4e1f2e0`, nothing under `components/auth`, `lib/auth/wallet`, `e2e/auth-wallet.spec.ts` or `next.config.ts` has changed; the `lib/auth/core` files that changed (`body.ts`, `rate-limit.ts`) are not covered by this record.

## Digest

The fingerprint command was run as `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-55-wallet-signin-mobile <repo-relative covered paths>`, with the covered paths listed in the frontmatter. Its `covered_files` and `covered_digest` output is copied verbatim into the frontmatter. The digest was regenerated at HEAD `f3f152e`, so the record is no longer stale.

## Commands and evidence used (none re-run)

- Not run by this verifier (forbidden): vitest, playwright, next build, tsc, eslint, npm install, npm audit, preflight, the audit harness.
- Preflight `/tmp/swc-orch/preflight-a0e7a01.log`: `Test Files 196 passed (196)`, `Tests 4032 passed (4032)`, lint 0 errors with one pre-existing warning (`lib/meetings-plan-sms.test.ts`), `typecheck:convex` ok, `ok build`. Wallet unit tests are part of this suite.
- `/tmp/swc-orch/tsc-a0e7a01.log`: `tsc_rc=0`.
- E2E: `/tmp/swc-auth/e2e-fix-run.log` (275 passed) shows `e2e/auth-wallet.spec.ts` entries passing (line 232, and lines 258-259 as cited in the 2026-10-31 record). That run predates `a0e7a01`; wallet code and wallet specs are unchanged since `a221053`, so it is cited as recorded. `/tmp/swc-orch/e2e-30-working.log` (115 passed) and `/tmp/swc-orch/e2e-hero-f53af40.log` cover case-study, stage, mobile-fit and hero specs, not the wallet specs.
- Bundle: `/tmp/swc-orch/auth-bundle-a0e7a01.json` (measured `2026-11-01T02:13:17Z`, node v24.22.2, Next 16.4.3, `next start` on the production build): `/login` 13 scripts, 691,929 B raw, 214,966 B gzip, HTML 68,485 B gzip. Forbidden markers `w3m-modal`, `w3m_`, `wc@2`, `walletconnect.org`, `walletconnect.com`, `eip155:1` are absent from the first load (`"forbidden": []`).
- Against `7a0f71c` (`/tmp/swc-orch/auth-bundle-7a0f71c.json`, 13 scripts, 214,959 B gzip): +7 B gzip from one chunk swap. `3561h-8r8uz50.js` (12,729 B gzip) is gone and `2vcar_v11po4d.js` (12,736 B gzip) is new. The new chunk's contents were not identified. The 13 chunk names are present in `.next/static/chunks/` (directory built 02:12). Their byte counts were not re-measured.
- Read-only string search of the 13 `/login` chunks in `.next/static/chunks/` (see AWL-07). No build or test was run.
- Audit: `npm audit --package-lock-only --omit=dev` as recorded on 2026-10-31 (HEAD then: 4 low, 0 moderate, 11 high, 0 critical; baseline `914669a`: 1 critical, 3 high). `package.json` and `package-lock.json` are unchanged since `a221053`, so those numbers still describe the lockfile. Not re-run.

## Goal Achievement

### Observable Truths

| # | Truth (requirement) | Status | Evidence |
|---|---------------------|--------|----------|
| 1 | **AWL-01** Curated registry builds open-in-wallet links from the canonical origin; excluded wallets listed with reasons | ✓ VERIFIED | `lib/auth/wallet/registry.ts:39` typed `ExcludedReason`; `:42-50` the `excluded` list (Exodus `ended`, Rabby `no_documented_link`, Glow, Ledger Solana, Safe and Base Account `contract_account`, Brave `nothing_to_link`). `lib/auth/wallet/links.ts:10-14` `walletLinkOrigin` (https, loopback only), `:18-20` `landingUrl` with `wallet=1`, `:29-31` Coinbase `cb_url`, `:34-36` Trust `coin_id` 60/501. Tests `links.test.ts`, `registry.test.ts:51-54`. `excluded` has no runtime caller, as intended. |
| 2 | **AWL-02** Detection: EIP-6963 and legacy providers (Ethereum), Wallet Standard and globals (Solana); one action inside a wallet browser; Solana connects before it signs | ✓ VERIFIED (mock providers) | `lib/auth/wallet/detect.ts:212` subscribes to `eip6963:announceProvider`, `:219` dispatches `eip6963:requestProvider`, `:214` `ethereum#initialized`, cleanup `:224-229`. Wallet Standard kept only with a `solana:` chain, `standard:connect`, and `solana:signIn` or `solana:signMessage` (`:137-139`). `detect.test.ts`; e2e `auth-extensions.spec.ts` per the 2026-10-31 record. |
| 3 | **AWL-03** Signature-only sign-in through `signInWithWeb3`; domain and URI from the canonical origin; no transaction, approval or network switch; unverifiable account fails with a clear code | ✓ VERIFIED | `lib/auth/wallet/evm.ts:13` `ALLOWED_METHODS` = `eth_requestAccounts`, `eth_chainId`, `personal_sign`; `:15-22` `guardProvider` rejects everything else before the provider sees it. `evm.ts:57-58` `verifyEvm` calls `signInWithWeb3({chain:"ethereum", message, signature})`. `solana.ts:137-140` `signInSolana` calls `signInWithWeb3` with `chain:"solana"`. `evm.test.ts:138-141` refuses `eth_sendTransaction`, `eth_sendRawTransaction`, `wallet_switchEthereumChain`, `wallet_addEthereumChain`, `eth_signTypedData_v4`, `wallet_requestPermissions`, `eth_sign`. |
| 4 | **AWL-04** "Other wallets" catch-all lazy-loads a WalletConnect relay, hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set, two taps to sign in, library-load failure leaves other methods usable | ✓ VERIFIED (code and unit tests; e2e with dummy project id; one simulated live relay run; Ethereum only) | Gate at render: `components/auth/wallet/WalletPicker.tsx:235` `relayAvailable = relayConfigured(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)`; `:532` `relayAvailable && state.chain === "ethereum"`. `lib/auth/wallet/relay.ts:11-13` `relayConfigured` = `Boolean(projectId?.trim())`, tested at `relay.test.ts:48-54`. The only library import is inside a literal branch: `relay.ts:267-276` (`createRelay` loader), `:269` `if (process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)`, `:270` `await import("@reown/appkit-universal-connector")`. `next.config.ts` always defines the variable (`:6-8`). |
| 5 | **AWL-05** Distinct states and errors; old "no wallet found" copy deleted; reload during hand-off resumes or restarts cleanly | ✓ VERIFIED (resume by unit tests; a real reload is human item 3) | Total reducer, `lib/auth/wallet/flow.ts:7` `WalletStep` = detecting, nothing, choose, connecting, handoff, ready, signing, resuming, verifying, done, failed. `flow.ts:156` `relay_lost` moves ready or signing to `resuming`; `:165` back from the wallet app to `resuming`; `:286` saved hand-off resumes when the wallet is available, else cleared. `flow.test.ts` and `relay-session.test.ts` per the 2026-10-31 record. Live line is one `role="status"` region, `WalletPicker.tsx:538`. "Looking for your wallets…" is `flow.ts:212`. A grep of the `lib/` tree for the old dead-end phrases found no match (2026-10-31 record). |
| 6 | **AWL-06** Picker is a dialog with focus trap, Escape and focus return; wallet names as text; live region; 44 px targets; no horizontal scroll at 320 px; reduced motion; proven by mock-provider Playwright at 320 and 390 | ✓ VERIFIED (mock providers; no screen reader) | `WalletPicker.tsx:128` `role="dialog" aria-modal="true" aria-labelledby tabIndex={-1}`. `useSheet` `:51-116`: `:68-69` HEADER, MAIN and FOOTER set `aria-hidden` while open, `:60-64` body scroll lock, `:71` focus the dialog, `:75` return focus to the opener, `:92-95` Escape closes, `:97-112` Tab wraps. Live region `:538`. Playwright 320x640 and 390x844 passed (`e2e-fix-run.log`, `auth-wallet.spec.ts:255` family). Screen-reader behaviour is human item 5. |
| 7 | **AWL-07** No wallet code in the initial `/login` JavaScript; chunks load when the panel opens; sizes before and after recorded | ⚠️ WARNING (decision requested) | **Holds for the picker, relay, adapters and detection.** `app/login/page.tsx:4` imports only `WalletLinks` from `WalletList`; `WalletList.tsx:1-5` imports only `site`, types and the pure registry and link functions. `components/auth/SignIn.tsx:17` imports `WalletPanel`, which lazy-loads the picker in an effect (`WalletPanel.tsx:18`). `WalletRelay` is imported only by `WalletPicker.tsx`. `@reown` is imported only at `relay.ts:270`. Read-only string search of the 13 `/login` chunks at `a0e7a01`: `Looking for your wallets`, `eip6963`, `appkit` (as library code), `w3m`, `wc@2` are absent. **Does not hold for copy and codes.** `Other wallets` and `wallet_library_failed` appear in `3w-7h6un7t4ww.js` (the `Q` and `errors` copy tables, including `Connects through WalletConnect, a third-party service.` and the `Reown AppKit` licence label). `wallet_library_failed` also appears in `0-ibdyn0uvjlt.js` (the `CatchBoundary` that calls `fail(...("wallet_library_failed"))`). The route is reached through `lib/auth/core/errors.ts:5-6`, which statically imports `wallet/codes` and `wallet/messages`. The 2026-10-31 record said no wallet code was in this bundle; that was not fully accurate. Total bytes are in Commands. |
| 8 | **AWL-08** Every new dependency has a written justification and `npm audit` shows no new high or critical advisory | ✓ VERIFIED with caveat (no new advisory id; no critical; ten wallet-chain packages flagged high through an advisory already in the baseline) | `package.json:25-26` `@reown/appkit` and `@reown/appkit-universal-connector` pinned `1.8.24`; `:31` `@wallet-standard/app` `^1.1.1`; `:37` `next` at 16.4.3. Justifications in `docs/auth/wallets.md`. `package.json` and `package-lock.json` unchanged since `a221053`. Audit figures as recorded (see Commands). The baseline's critical `next` 16.3.6 is gone at 16.4.3. |

**Score:** 7/8 truths verified in code (AWL-04 to AWL-06 and AWL-08 carry the caveats above). AWL-07 is a WARNING: the picker, relay and adapters are kept out of `/login`, but wallet copy and error codes are not. ROADMAP success criteria 1 to 4 map to truths 1 to 3, 4 to 6 and 7 to 8 respectively.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/wallet/{registry,links}.ts` | Curated data, pure link builders | ✓ VERIFIED | `registry.ts:35-50`, `links.ts:10-36`; consumed by `WalletList.tsx:4-5` and `WalletPicker.tsx` |
| `lib/auth/wallet/{siwe,evm,solana}.ts` | Signature-only sign-in adapters | ✓ VERIFIED | `evm.ts:13-22`, `:57-58`; `solana.ts:135-140` |
| `lib/auth/wallet/{detect,flow,errors,codes,messages}.ts` | Detection, reducer, normalizer, copy | ✓ VERIFIED (with AWL-07 WARNING) | `detect.ts:212-229`, `flow.ts:7`; `codes.ts` and `messages.ts` are reached from the login chunk via `lib/auth/core/errors.ts:5-6` |
| `lib/auth/wallet/relay.ts`, `relay-session.ts` | Only importer of `@reown`, dynamic, gated | ✓ VERIFIED | `relay.ts:267-276` the loader, `:270` the only library import; `relay-session.ts` |
| `components/auth/wallet/{WalletPanel,WalletPicker,WalletList,WalletRelay}.tsx`, `wallet.css` | Lazy panel, dialog picker, hook-free links, relay UI | ✓ VERIFIED | `WalletPanel.tsx:18` lazy; `WalletList.tsx` server-renderable anchors; `app/login/page.tsx:4` |
| `components/account/SignOutForm.tsx` | Sign-out clears WalletConnect storage | ✓ VERIFIED (wiring); end-to-end not proven | `SignOutForm.tsx:4` import, `:16-22` `onSubmit` calls `clearRelayStorage().catch(() => undefined)` inside `try`; the form posts to `/auth/signout` regardless |
| `public/licenses/{reown-appkit,walletconnect-community}-license.md` | Verbatim licence copies | ✓ VERIFIED (2026-10-31) | `cmp` against installed `LICENSE.md` files identical in the 2026-10-31 run; not re-run |
| `e2e/auth-wallet.spec.ts`, `e2e/auth-extensions.spec.ts` | Playwright guards | ✓ VERIFIED (recorded) | Run evidence in `/tmp/swc-auth/e2e-fix-run.log`. The guard does not yet check the initial scripts for `wallet_library_failed` or `Other wallets` |
| `docs/auth/wallets.md`, `docs/auth/bundle-size.md` | Matrix, justification, bundle, CSP, device checklist | ✓ VERIFIED, byte figures partly stale | `bundle-size.md:100-106` gives the 16.4.3 `/login` total for `a0e7a01`; `wallets.md:97` still quotes 16.3.6 figures; `bundle-size.md` header says 2026-10-31, the measurement file says 2026-11-01T02:13:17Z |
| `package.json`, `package-lock.json`, `next.config.ts` | Only justified packages; env define for the gate | ✓ VERIFIED | `package.json:25-26`, `:31`, `:37`; `next.config.ts:6-8` always defines `NEXT_PUBLIC_REOWN_PROJECT_ID` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `evm.ts` / `solana.ts` message | `@supabase/auth-js` `signInWithWeb3` | `verifyEvm` `evm.ts:57-58`; `signInSolana` `solana.ts:137` | ✓ WIRED | Tests `evm.test.ts`, `solana.test.ts` |
| `links.ts` origin and `next` | `site.url`, `safeNext` | `walletLinkOrigin` `links.ts:10`; `landingUrl` `:18-20` | ✓ WIRED | `WalletList.tsx` uses `site.url` |
| `relay.ts` | `next.config.ts` env define | Literal `process.env` read at `relay.ts:269`; define `next.config.ts:8` | ✓ WIRED | Build elimination with id unset not re-observed (see Gaps) |
| `WalletPicker.tsx` relay entry | `NEXT_PUBLIC_REOWN_PROJECT_ID` | `WalletPicker.tsx:235`, `:532` | ✓ WIRED | Ethereum only |
| `WalletPanel.tsx` | `WalletPicker.tsx` | `import("./WalletPicker")` `WalletPanel.tsx:18` | ✓ WIRED | |
| `SignIn.tsx` | `WalletPanel` (`autoOpen`) | `SignIn.tsx:17` import | ✓ WIRED | |
| `app/login` | wallet messages and codes | `app/login/page.tsx` → `lib/auth/core/errors.ts:5-6` | ⚠️ WIRED into the initial bundle | AWL-07 WARNING |
| `app/account` sign-out | `clearRelayStorage` | `SignOutForm.tsx:4`, `:18` | ✓ WIRED in code, not e2e-proven | Human item 7 |
| `relayCopy.licences` | `public/licenses/*` | `messages.ts` labels; `WalletRelay.tsx` anchors | ✓ WIRED | Licence files cited in the 2026-10-31 record |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `WalletPicker.tsx` list | `wallets` | `watchWallets` (`detect.ts:196-230`) over the live window and the Wallet Standard registry | Yes: detects injected mock providers in e2e | ✓ FLOWING |
| EVM grant | `message`, `signature` | `prepareEvm` then the wallet's `personal_sign` (`evm.ts:57-58`) | Yes: fake Supabase receives `{chain, message, signature}` (`evm.test.ts`) | ✓ FLOWING |
| Relay account | `RelayAccount` | `UniversalConnector` session namespaces (`relay.ts`) | One live run with a simulated wallet (2026-10-31 record) | ✓ FLOWING (single observation) |
| Failure text | `walletMessages[code]` | Normalizer output | Type-forced complete | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Wallet unit tests | Preflight `/tmp/swc-orch/preflight-a0e7a01.log` | `Test Files 196 passed (196)`, `Tests 4032 passed (4032)` (suite-wide) | ✓ PASS (recorded, not re-run) |
| No transaction or switch method in app code | Grep over `lib/` for the forbidden method names (2026-10-31) | One hit: `evm.test.ts:138` refusal test | ✓ PASS |
| Login chunks carry no picker or library code | Read-only grep of the 13 `/login` chunks in `.next/static/chunks/` for `eip6963`, `appkit` (library), `w3m`, `wc@2`, `Looking for your wallets` | None found, apart from `appkit` as the licence label in `3w-7h6un7t4ww.js` | ✓ PASS for picker and library |
| Login chunks carry no wallet copy or codes | Read-only grep of the same chunks for `Other wallets` and `wallet_library_failed` | Found in `3w-7h6un7t4ww.js` and `0-ibdyn0uvjlt.js` | ⚠️ FAIL against ROADMAP SC 4 as written (AWL-07) |
| Login route size on 16.4.3 | `/tmp/swc-orch/auth-bundle-a0e7a01.json` | 13 scripts, 214,966 B gzip; forbid list absent | ✓ PASS (recorded, total only) |
| Licence copies identical | `cmp` against installed `LICENSE.md` | Identical in the 2026-10-31 run | ✓ PASS (recorded) |
| Audit, current lockfile | `npm audit --package-lock-only --omit=dev` | 2026-10-31 recorded: 0 critical, 11 high | ✓ PASS with AWL-08 caveat (recorded) |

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
| AWL-07 | aimee-55-01 | No wallet code in initial `/login` JS; sizes recorded | ⚠️ PARTIAL (WARNING): picker, relay and adapters excluded; wallet copy and codes included; total re-measured on 16.4.3 at a0e7a01 | Truth 7 |
| AWL-08 | aimee-55-01 | Dependencies justified; no new high or critical advisory | ✓ SATISFIED with caveat | Truth 8 |

Orphaned requirements: none. All eight AWL IDs appear in the plan and in ROADMAP Phase 55. This verifier did not edit `.planning/REQUIREMENTS.md`, `ROADMAP.md` or `STATE.md`.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/auth/core/errors.ts` | 5-6 | Wallet messages and codes imported by the login error module | ⚠️ Warning | Puts wallet copy and codes in the first `/login` JavaScript (AWL-07) |
| `lib/auth/wallet/evm.test.ts` | 138 | Forbidden method names in a test | ℹ️ Info | Refusal test; expected |
| `lib/auth/wallet/registry.ts` | 42 | `excluded` read only by tests and docs | ℹ️ Info | Intended by AWL-01 |
| `docs/auth/wallets.md` | 97 | Byte figures measured on Next 16.3.6 | ⚠️ Warning (doc staleness) | Not a code defect; the 16.4.3 total is in `bundle-size.md:100-106` |
| `docs/auth/bundle-size.md` | 100 | Header dated 2026-10-31; measurement file dated 2026-11-01T02:13:17Z | ℹ️ Info | Date inconsistency in docs; not a code defect. Not edited by this verifier |
| `docs/auth/owner-checklist.md` | 144 | Says `next` 16.3.6 is critical | ℹ️ Info | Superseded by the `c25a75b` upgrade; not in the covered set |
| `convex/_generated/aimee-55-01-PLAN.md` | — | Untracked 42.9K copy of the phase plan inside a generated-code directory | ℹ️ Info | Not in the covered set and not tracked; not touched by this verifier |

### Human Verification Required

The following are owner, device, provider or assistive-technology acts. None is marked passed. Each is still open.

1. **Reown and WalletConnect Community Licence acceptance, Reown project ID, allow-list, logo and thresholds (owner).** Test: accept the licence terms, create the Reown project, set `NEXT_PUBLIC_REOWN_PROJECT_ID`, add production and preview domains to Reown's allow-list, decide on branding and the privacy wording. Expected: the catch-all is offered only after this. Why human: owner decision and account action. **Open.**
2. **Real wallet apps and deep links (device).** Test: tap each open-in-wallet link from iOS Safari, Android Chrome and Samsung Internet, and in MetaMask, Phantom, Trust, Coinbase and OKX in-app browsers. Expected: one "Continue with" action, the canonical domain shown in the prompt, landing on `/account`. Open questions in `docs/auth/wallets.md`. Why human: real apps and OS handling. **Open.**
3. **Relay on a phone, and reload during a real hand-off (device).** Test: iOS Safari tap 2, return to the right tab, suspended page, Android Chrome with MetaMask and Trust, reload mid-hand-off. Expected: completes or fails with a named message; reload resumes or restarts. Why human: the only live run used a simulated wallet in headless desktop Chromium. **Open.**
4. **Real Supabase web3 grant (owner and provider).** Test: enable Web3 Ethereum and Solana, add `https://www.spectrumweb.co/**` to the redirect allow-list, then sign in once. Expected: a user is created; contract wallets are refused with the clear code. Why human: provider settings; the first grant creates a real user. **Open.**
5. **VoiceOver, TalkBack and old phones (device).** Test: VoiceOver on iOS and TalkBack on Android on the sheet at 320 px; check the owner's older phone parses and hydrates (floor Safari 16.4 / Chrome 94). Expected: dialog named, focus kept in the sheet, status announced once, 44 px targets usable. Why human: ROADMAP SC 3 names screen-reader operation; mock Playwright cannot prove it. **Open.**
6. **AWL-08 advisory acceptance (owner decision).** Test: review the ten packages flagged high (`@reown/*`, `@coinbase/cdp-sdk`, `abitype`) through GHSA-mrhx-c7xc-m3w5, already in the baseline through root zod. Expected: acceptance recorded, or an `overrides` change in a separate PR. Why human: risk acceptance is not a verifier act. This is distinct from AWL-07 below. **Open.**
7. **Sign-out clears WalletConnect storage end to end (browser).** Test: sign in with a relay session, sign out, inspect `wc@2`, `@appkit` localStorage keys and `WALLET_CONNECT_V2_INDEXED_DB`. Expected: removed; `auth.flow.v1` and Supabase tokens handled as before. Why human: no e2e seeds the library's state. Not one of AWL-01..08. **Open.**

### Decision requested (AWL-07, not an owner item)

Decide whether the wallet copy and error codes in the first `/login` JavaScript (chunks `3w-7h6un7t4ww.js` and `0-ibdyn0uvjlt.js`, via `lib/auth/core/errors.ts:5-6`) meet ROADMAP Phase 55 success criterion 4 as written ("no wallet code in the initial `/login` bundle"). Options: accept it as copy only, or move the wallet message and code tables out of `errors.ts`'s static imports. If accepted, extend the e2e guard to check the initial scripts for `wallet_library_failed` and `Other wallets` so the boundary is enforced. This verifier does not change code.

### Gaps Summary

No BLOCKER. Every AWL-01 to AWL-08 truth has file:line evidence in the current tree (HEAD `f3f152e`). Code under `lib/auth/wallet`, `components/auth/wallet`, `e2e/auth-wallet.spec.ts` and `next.config.ts` is unchanged since `4e1f2e0`, and the only covered change since the last record is the `docs/auth/bundle-size.md` re-measurement at `a0e7a01`.

Open, recorded so they are not lost:

- **AWL-07 WARNING** (above): wallet copy and error codes ride the first `/login` JavaScript through `lib/auth/core/errors.ts:5-6`. Library and picker code do not.
- **Chunk swap at a0e7a01.** The +7 B gzip against `7a0f71c` is one chunk replaced (`3561h-8r8uz50.js` out, `2vcar_v11po4d.js` in). Its contents are not identified.
- **Wallet-specific before and after sizes.** `docs/auth/bundle-size.md:100-106` gives only the 16.4.3 total for `/login`. `docs/auth/wallets.md:97` still quotes 16.3.6 figures. Update `wallets.md`, and record a wallet delta if AWL-07 is to be fully evidenced.
- **Build-time elimination with the id unset.** `relay.ts:267-270` says no project id means the library is not in the output. No keyless build was observed for this. Re-check with a keyless build in a separate run.
- **Unset-id UI path.** `WalletPicker.tsx:532` hides the relay entry when unset. Only the unit test of `relayConfigured` covers it (`relay.test.ts:48-54`).
- **Screen reader and old phones** (human item 5).

Items that depend on owner or device action and are unchanged from the previous record: Reown licence and project id, real wallet devices, Supabase web3 provider settings, screen-reader behaviour, sign-out end to end, AWL-08 acceptance.

---

_Verified: 2026-11-01T02:15:18Z_
_Verifier: the agent (gsd-verifier), re-verification of 2026-11-01T01:24:06Z record_
