---
phase: aimee-55-wallet-signin-mobile
verified: 2026-10-29T06:00:00Z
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
  - lib/auth/wallet/relay-session.test.ts
  - lib/auth/wallet/relay-session.ts
  - lib/auth/wallet/relay.test.ts
  - lib/auth/wallet/relay.ts
  - lib/auth/wallet/siwe.test.ts
  - lib/auth/wallet/siwe.ts
  - lib/auth/wallet/solana.test.ts
  - lib/auth/wallet/solana.ts
  - next.config.ts
  - package.json
  - public/licenses/reown-appkit-license.md
  - public/licenses/walletconnect-community-license.md
covered_digest: "v3:sha256:b0e7bbc879f4a32c1b3ed005d6503abc3bdcb83082347dac98e2d12dea008e9e"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 55: Wallet Sign-in on Mobile Verification Report

**Phase Goal:** A visitor on a phone can sign in with a wallet: open-in-wallet links from a curated registry, injected and in-wallet providers through one signature-only path, and a lazy WalletConnect catch-all, behind an accessible picker, with the old "no wallet found in this browser" dead end removed (AWL-01 to AWL-08, plan aimee-55-01).
**Verified:** 2026-10-29T06:00:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

No SUMMARY, REVIEW or SECURITY claim is trusted: every truth below cites file:line read in this run. I re-ran the phase's own vitest files (10 files in `lib/auth/wallet`: 273 tests passed, 4.7 s, `--testTimeout=120000`) and `npm audit --omit=dev --json` (read-only, live registry). The Playwright, build, CI-parity and relay-live results are **orchestrator-observed** (`/tmp/swc-auth/final-evidence.md`) or **agent-observed** (the wallet agent's one live relay run) and are cited as such; I did not run them.

Caveats that apply to every row:
- The e2e specs (`e2e/auth-wallet.spec.ts`, 16 tests per profile at 320x640, 390x844 and desktop, plus one "wallet browser" test) run against the hermetic fake Supabase with **mock providers** injected into the page. No real wallet app, phone, iOS deep link or Supabase web3 grant has run (`final-evidence.md` section 5).
- The relay was exercised live **once**, by the wallet agent, against Reown's real servers with a **simulated WalletConnect wallet** (throwaway key, headless Chromium on localhost, fake Supabase behind it): agent-observed, not reproducible by me (`docs/auth/wallets.md` "What the real servers did").
- Final HEAD ebcf534: the auth-spec serial run was 222 of 228 passed, 4 flaky on retry, 2 failed under CPU starvation from the orchestrator's own concurrent control runs and then passed in isolation (orchestrator-observed). The default-timeout `npm test` failed only on unrelated heavy tests under load (30 timeouts, none in an auth file) and passed in full with long timeouts (177 files, 2957 tests; orchestrator-observed).

## Goal Achievement

### Observable Truths

| # | Truth (requirement) | Status | Evidence |
|---|---------------------|--------|----------|
| 1 | **AWL-01** A curated registry (Ethereum and Solana) builds open-in-wallet links from the canonical origin with table-tested encoding, and lists every excluded wallet with its reason | ✓ VERIFIED | Registry: nine offered wallets with per-chain builders (`lib/auth/wallet/registry.ts:21-31`), curated display order per chain (`:34-37`), `excluded[]` with seven entries and typed reasons: Exodus `ended`, Rabby `no_documented_link`, Glow `solana_only_unmaintained`, Ledger Solana `chain_not_live`, Safe and Base Account `contract_account`, Brave `nothing_to_link` (`:39-50`). Builders: MetaMask scheme-less append, Coinbase `cb_url`, Trust `coin_id` 60/501, Phantom/Solflare/Backpack encoded target plus `ref`, OKX encoded twice (`lib/auth/wallet/links.ts:25-54`). Origin is https-only (loopback http for local) and throws otherwise (`links.ts:10-14`); `next` always passes `safeNext` (`links.ts:18-20`). Tests: unique ids, exclusions carry reasons, every href on the canonical origin, hostile `next` cannot change targets (`registry.test.ts:14,31,51,61`); per-template tests and 8 hostile `next` values (`links.test.ts:34,47-108`). The exclusion table is also printed in `docs/auth/wallets.md:47`. Vitest re-run passes. |
| 2 | **AWL-02** Detection uses EIP-6963 plus legacy window providers for Ethereum and Wallet Standard plus window globals for Solana; inside a wallet browser the panel opens by itself with one action; the Solana path connects before it signs | ✓ VERIFIED | `watchWallets` subscribes to `eip6963:announceProvider` **before** dispatching `eip6963:requestProvider` (`lib/auth/wallet/detect.ts:212` then `:219`), also `ethereum#initialized` and Wallet Standard `register`/`unregister` (`:213-218`); Wallet Standard wallets are kept only with a `solana:` chain, `standard:connect` and `solana:signIn` or `solana:signMessage` (`:137-139`); window globals for Solana (`:110`); cleanup returns every listener (`:224-229`); `@wallet-standard/app` is imported only here (`:1`; grep over `lib components app` shows no other importer). One action: `walletBrowserAction` returns the wallet's own entry or the only wallet (`detect.ts:234-240`), used with `shouldAutoStart` and the `autoOpen` prop (`components/auth/wallet/WalletPicker.tsx:149,216-220`; `lib/auth/wallet/flow.ts:193`), mounted by `components/auth/SignIn.tsx:110` (phase 57 wiring). Connect-before-sign, the old Solflare/Backpack/Brave bug: `fromWalletStandard` awaits `connect()` before anything else (`lib/auth/wallet/solana.ts:51-58`), `fromLegacyProvider` awaits `provider.connect()` and reads `publicKey` from the answer or the provider (`:80-101`); tests assert connect runs first for a Phantom-like, a Solflare-like and a Standard wallet (`solana.test.ts:71,87,162,183`). E2E (mock providers, orchestrator-observed passes): `e2e/auth-wallet.spec.ts:350-418` and the "wallet browser" test `:552`. A real wallet browser has not run it: Human item 1. |
| 3 | **AWL-03** Sign-in is signature-only through `signInWithWeb3`, domain and URI from the canonical origin; no transaction, approval or network switch; an account that cannot be verified fails with a clear code | ✓ VERIFIED | **Allow-list:** `guardProvider` rejects every method except `eth_requestAccounts`, `eth_chainId`, `personal_sign` before it reaches the wallet (`lib/auth/wallet/evm.ts:13-22`); every EVM call goes through it (`:32,51`). Test refuses `eth_sendTransaction`, `eth_sendRawTransaction`, `wallet_switchEthereumChain`, `wallet_addEthereumChain`, `eth_signTypedData_v4`, `wallet_requestPermissions`, `eth_sign` with zero calls reaching the provider (`evm.test.ts:138-143`). The plan's grep for transaction or switch methods over `lib/auth components/auth` returns only that refusal test. Solana only calls `connect` and `signIn`/`signMessage` (`solana.ts:51-101`). **EOA-only signature:** `isEoaSignature` is `^0x[0-9a-fA-F]{130}$` (`siwe.ts:6,60-62`); `requestSignature` throws `unsupported_account` otherwise, before any round trip (`evm.ts:50-54`); e2e "a signature that is not from a plain wallet account is refused before Supabase sees it" (`auth-wallet.spec.ts:445`). **Lower-case address, same message as auth-js:** `buildSiweMessage` validates the address and writes `address.toLowerCase()` with domain `url.host` and URI `url.href` from the one origin (`siwe.ts:30,34-36`); `prepareEvm` returns the lower-cased address (`evm.ts:42-46`). `siwe.test.ts` "is byte for byte the message @supabase/auth-js posts" drives a real `GoTrueClient` with an injected `fetch` using a **checksummed** address and asserts the posted message equals `buildSiweMessage(BASE)` (`siwe.test.ts:57-85`), plus the explicit lower-case layout test (`:12-29`). The grant is `client.auth.signInWithWeb3({ chain, message, signature })` (`evm.ts:57-59`); Solana passes `options.url = new URL(origin).href` (`solana.ts:137-142`), proved to use the canonical origin even when the page is elsewhere (`solana.test.ts:229`). Nonce uses `crypto.getRandomValues` with rejection sampling and **no** `Math.random` fallback; a missing crypto throws `wallet_env_unsupported` (`siwe.ts:41-51`). Replay window and missing server nonce are documented, accepted (`docs/auth/wallets.md:24-31`). A real GoTrue web3 grant has not run: Human item 2. |
| 4 | **AWL-04** An "Other wallets" catch-all lazy-loads a WalletConnect relay, hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set, signs in with two taps, and a library load failure leaves every other method usable | ✓ VERIFIED (code, hermetic e2e, one agent-observed live run; **no Solana through the relay**) | **Build-time gate (7975fa0):** `next.config.ts` defines `env.NEXT_PUBLIC_REOWN_PROJECT_ID` always, trimmed, blank when unset (`next.config.ts:6-8`); `relay.ts` reads the literal `process.env.NEXT_PUBLIC_REOWN_PROJECT_ID` and holds the `import("@reown/appkit-universal-connector")` **inside** the branch, throwing `relay_not_configured` otherwise (`lib/auth/wallet/relay.ts:198-206`). Vitest: with the variable blank `createRelay` rejects with `relay_not_configured` and never loads the library; with it set it loads and starts it (`relay.test.ts:235-250`). The only `@reown` reference in app code besides a `import type` is that dynamic import (grep: `relay.ts:1,201`; `messages.ts:78` is a comment). **Hidden until set:** `relayAvailable = relayConfigured(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)` (`WalletPicker.tsx:225`) and the entry renders only `relayAvailable && state.chain === "ethereum"` (`:504`); `relayConfigured` treats blank and whitespace as unset (`relay.ts:11-13`, `relay.test.ts:49-55`). Orchestrator-observed builds: 78 files in `.next/static` with the id unset against 148 with it set, no Reown or WalletConnect code in `/login` first load (`final-evidence.md` section 3; `docs/auth/wallets.md` "Build gate"). I did not rebuild. **Failure containment:** a failed library load maps to `wallet_library_failed` (`errors.ts:45,71`); the picker chunk's own failure is caught by a class boundary that leaves Google, X and email enabled and offers "Try again" (`components/auth/wallet/WalletPanel.tsx:35-86`); e2e "a relay that fails to load says so, and the links and every other sign-in method stay usable" (`auth-wallet.spec.ts:530-543`). **Two taps:** open, then "Sign in" on a prepared message so the signing request is issued from the user's own tap (`relay-session.ts:36-38` "Tap 1" opens the list and prepares the message, "Tap 2" signs it synchronously up to the wallet request; the step `ready` is the pause between them, `flow.ts:6-7`; e2e `auth-wallet.spec.ts:477-529`, relay hosts blocked, orchestrator-observed). **Live:** the wallet agent ran the real library once against Reown with a simulated wallet; the wallet received `personal_sign` for exactly the prepared message and the page reached `/account` (agent-observed, recorded in `docs/auth/wallets.md` "What the real servers did"; not reproducible by me). **Solana is not offered through the relay:** the relay is configured for `eip155:1` and `personal_sign` only (`relay.ts:15-17`), the entry is Ethereum-only (`WalletPicker.tsx:504`), the e2e asserts `[data-relay="open"]` count 0 on the Solana tab (`auth-wallet.spec.ts:283-287`), and the doc explains why (Solana adapter +111,898 B gzip over the 100 KB limit and more advisories; `docs/auth/wallets.md` "Why there is no Solana through the relay"). Solana reaches the page only through deep links and injected or Wallet Standard providers. A real wallet over the relay (iOS tap 2, return to the right tab) is unverified: Human item 3. |
| 5 | **AWL-05** Distinct states and errors; old "no wallet found" message deleted; a reload during hand-off resumes or restarts cleanly | ✓ VERIFIED (resume proven in unit tests only) | **States:** `detecting`, `nothing`, `choose`, `connecting`, `handoff`, `ready`, `signing`, `resuming`, `verifying`, `done`, `failed` in a total, table-tested reducer (`lib/auth/wallet/flow.ts:7` step union, `:42-85` state and events; `flow.test.ts`, 31 `it` blocks); live line is one `role="status"` region (`WalletPicker.tsx:510`). **Errors:** the eleven wallet codes cover no wallet, locked, rejected, pending, timed out, unsupported account, bad signature, wrong clock, server, unsupported environment and library load (`lib/auth/wallet/codes.ts:1-13`), each with plain text, tone, retryability and a typed action (`lib/auth/wallet/messages.ts:4-69`; `Record<WalletCode, AuthMessage>` makes a missing message a type error); network is the core `offline` code, returned when `navigator.onLine` is false (`errors.ts:72`). The normalizer never throws and never copies input (`errors.ts:93-99`). A decline returns quietly to the list (`errors.ts:102-104`; e2e `auth-wallet.spec.ts:418`; pending-request message `:433`). **Old copy deleted:** `rg -n "noWallet|No wallet found in this browser|not logged into any wallets" lib components app` returns nothing; the only occurrences are the e2e absence assertions (`auth-wallet.spec.ts:286-287`). **Reload:** persisted record holds step, wallet id and chain only; `resume`/`restart` events and `resumeFrom`/`readPending` are unit-tested ("resumes a saved hand-off, or restarts with a notice, only from an idle step", `flow.test.ts:183`). No Playwright test reloads mid-hand-off, and no real wallet app has taken the page to the background: Human item 3. |
| 6 | **AWL-06** The picker is a dialog with a focus trap, Escape and focus return, wallet names as text, a live region, 44 px targets, no horizontal scroll at 320 px, reduced motion, proven by mock-provider Playwright at 320 and 390 | ✓ VERIFIED (mock providers; no screen reader) | **Dialog semantics:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby` an `h2` title, `tabIndex={-1}`, portal to `document.body`, backdrop click closes (`WalletPicker.tsx:116-140`). **Trap, Escape, return, scroll lock:** `useSheet` focuses the dialog on mount, hides `HEADER`/`MAIN`/`FOOTER` with `aria-hidden` while open, locks body scroll, restores all of it and returns focus to the opener on close (`:49-75`); Tab wraps first/last (`:95-110`); Escape calls `onClose` (`:90-94`). **Focus fixes:** `13e9397` added the `aria-hidden` of the regions behind the sheet and the single announcement line; `3d52053` (`:77-86`) re-seats focus after a step change on the first `.wallet-item`, else the first control that is not `.wallet-close`, so Enter after a failure cannot dismiss the sheet being retried. Evidence: e2e "keyboard: Tab stays in the sheet, Escape closes it and focus returns to the key" (24 Tab and 24 Shift+Tab, `auth-wallet.spec.ts:295-313`); "after a failure focus is on an action of the wallet list, not on the dismiss control" asserts the focused element is inside the dialog and not `wallet-close` (`e2e/auth-extensions.spec.ts:581-594`); sheet focus assertions at `auth-extensions.spec.ts:627-656`. **Names as text:** wallet names render as text in anchors/buttons; icons pass `sanitizeIcon` (`detect.ts:31`), registry shows two-letter monograms and makes no third-party request (`registry.ts:16-17`); e2e checks `links.metamask?.text` contains "MetaMask" (`auth-wallet.spec.ts:275-276`). **44 px / 320 px:** controls `min-height: 44px` and 48px (`components/auth/wallet/wallet.css:100,150,244`), `min-width: 0` and `overflow-wrap: anywhere` (`:196-237`); e2e asserts every `a, button` in the sheet is at least 43.5 px tall on both chains and that nothing in `.wallet-overlay` passes the viewport edge (`auth-wallet.spec.ts:315-334`), run at 320x640, 390x844 and desktop (`:227`). **Reduced motion:** `@media (prefers-reduced-motion: reduce)` (`wallet.css:296`), e2e `auth-wallet.spec.ts:336`. The suite's 3 first-half failures on the reduced-motion threshold were resolved in the final serial run (orchestrator-observed). VoiceOver/TalkBack have not been run: Human item 4. |
| 7 | **AWL-07** No wallet code is in the initial `/login` JavaScript; chunks load when the panel opens; sizes before and after recorded | ✓ VERIFIED | `WalletPanel` imports the picker with `import("./WalletPicker")` in an effect, so detection, adapters, Wallet Standard and styles are a separate chunk (`WalletPanel.tsx:7-33`); only `WalletList` (hook-free anchors) is imported by the server page (`app/login/page.tsx:4,63`). E2E asserts no script fetched before the wallet key contains `eip6963:announceProvider`, that one fetched after does, and logs the gzip sizes at each profile (`auth-wallet.spec.ts:455-476`); a relay test asserts nothing of the relay loads before the tap (`:477-509`). Sizes recorded: login first load 267,242 B gzip on main, 333,087 B before the pass, 211,594 B after, with no Supabase, zod, Reown or WalletConnect code in it (orchestrator-observed, `final-evidence.md` section 3); picker chunk about 15 KB gzip, relay lazy payload 374,711 B encoded (`docs/auth/wallets.md` "Bundle"; `docs/auth/bundle-size.md`). The first-load figure moves with the 3D stage's chunk timing; the asserted invariant is "no wallet marker", not the byte count. |
| 8 | **AWL-08** Every new dependency has a written justification (licence, maintenance, advisories, gzip cost, lazy import point) and `npm audit` shows no new high or critical advisory | ✓ VERIFIED **with caveat** (no new advisory id; 10 more packages flagged high) | **Dependencies** added by the branch: `@reown/appkit` 1.8.24, `@reown/appkit-universal-connector` 1.8.24 (both pinned exactly) and `@wallet-standard/app` ^1.1.1 (`package.json` diff vs 914669a); `docs/auth/wallets.md:59-66` gives licence, cost and lazy import point for each, and "Supply chain" gives the advisory table (`:68-80`); the licence section is `:81-94`. **My `npm audit --omit=dev --json` today:** 4 low, 0 moderate, **13 high**, 1 critical (18 total). The high/critical packages are `@coinbase/cdp-sdk`, `@reown/appkit`, `-controllers`, `-pay`, `-scaffold-ui`, `-ui`, `-universal-connector`, `-utils`, `-wallet`, `abitype`, `next`, `sharp`, `undici`, `zod`. The doc's before-install row is 3 high, 1 critical (`next`, `sharp`, `undici`, `zod`), so the branch adds **10 flagged packages** (the nine `@reown/*` and `@coinbase/cdp-sdk` plus `abitype`). **Every added one is flagged only through `GHSA-mrhx-c7xc-m3w5`** (zod memory exhaustion on oversized constrained collections, range `<4.6.6`), the advisory the repo's own zod already carried; the nested zod 3.x is pinned by `@reown/appkit-wallet` (3.22.4) and `@coinbase/cdp-sdk` (`^3.25.76`) and no bump of ours reaches it. In my run the advisory ids present are those for `next`, `sharp`, `undici`, `zod` (GHSA-mrhx-c7xc-m3w5) and the already-present low chain `deepmerge` (GHSA-gcqx-w48m-w2h4, via `html-to-text` and `@react-email`; `deepmerge` is in the baseline lockfile). No advisory id I could trace to this branch is new. The requirement text says "no new high or critical advisory": read as **advisory ids**, it is met; read as **packages flagged high**, it is not (13 vs 3). `docs/auth/wallets.md` states this plainly ("No new advisory id", "Accepted risk, no `overrides` entry", `:70-72`), explains why an override was not tried, and the Reown pin means a future Reown release on zod 4 clears it. Reported as satisfied-with-caveat: the owner should accept or reject the 10 extra flagged packages. |

**Score:** 8/8 truths verified in code (AWL-04, AWL-05, AWL-06 and AWL-08 carry the caveats above; none of the eight depends on a real phone, wallet or provider account to be true *in code*, but several depend on one to be true *in the world*: see Human Verification Required).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/wallet/{registry,links}.ts` | Curated data, pure link builders | ✓ VERIFIED | 81 and 54 lines, 13 and 12 `it` blocks; consumed by `WalletList.tsx` and `WalletPicker.tsx` |
| `lib/auth/wallet/{siwe,evm,solana}.ts` | Signature-only sign-in adapters | ✓ VERIFIED | Substantive, wired to `WalletPicker.tsx` (`signInEvm`, `fromLegacyProvider`, `fromWalletStandard`, `signInSolana`); auth-js equivalence test |
| `lib/auth/wallet/{detect,flow,errors,codes,messages}.ts` | Detection, reducer, normalizer, copy | ✓ VERIFIED | Pure modules with injected window/storage; all tested |
| `lib/auth/wallet/relay.ts`, `relay-session.ts` | Only importer of `@reown`, dynamic, gated | ✓ VERIFIED | `relay-session.ts` and its test (391 lines) are an addition beyond the plan's file list (the session orchestration split out of the component) |
| `components/auth/wallet/{WalletPanel,WalletPicker,WalletList,WalletRelay}.tsx`, `wallet.css` | Lazy panel, dialog picker, hook-free links, relay UI | ✓ VERIFIED | `WalletPanel` thin and lazy; `WalletList` server-renderable; `WalletRelay` carries the licence notice |
| `components/account/SignOutForm.tsx` | Sign-out clears WalletConnect storage | ✓ VERIFIED (see Key Links) | Not in the plan's file list; added by `3d52053`, used at `app/account/page.tsx:169-173` |
| `public/licenses/{reown-appkit,walletconnect-community}-license.md` | Verbatim licence copies | ✓ VERIFIED | `cmp` against `node_modules/@reown/appkit/LICENSE.md` and `node_modules/@walletconnect/core/LICENSE.md` reports byte-identical |
| `e2e/auth-wallet.spec.ts` | Playwright guard at 320 and 390 | ✓ VERIFIED | 569 lines; runs orchestrator-observed; mock providers and a fake Supabase |
| `docs/auth/wallets.md` | Matrix, justification, bundle, CSP, device checklist | ✓ VERIFIED | 199 lines; unverified-on-device section is explicit |
| `package.json`, `package-lock.json`, `next.config.ts` | Only the justified packages; env define for the gate | ✓ VERIFIED | `package.json` adds exactly the three packages; `next.config.ts:6-8` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `siwe.ts` message | `@supabase/auth-js` `createSiweMessage` | Injected-`fetch` equivalence test | ✓ WIRED | `siwe.test.ts:57-85` compares the real client's posted body to ours with a checksummed address |
| `links.ts` origin / `next` | `site.url`, `safeNext` | `walletLinkOrigin`, `landingUrl` | ✓ WIRED | `links.ts:1,10,18`; message domain/URI use the same origin (`evm.ts:42-46`, `solana.ts:141`) |
| `relay.ts` | `next.config.ts` env define | Literal `process.env` read, `import()` inside the branch | ✓ WIRED | `relay.ts:198-206`, `next.config.ts:6-8`; the built effect (78 vs 148 files) is orchestrator-observed |
| `WalletPicker.tsx` relay entry | `NEXT_PUBLIC_REOWN_PROJECT_ID` | `relayConfigured(process.env...)` and `chain === "ethereum"` | ✓ WIRED | `WalletPicker.tsx:225,504` |
| `WalletPanel.tsx` | `WalletPicker.tsx` | `import("./WalletPicker")` in an effect | ✓ WIRED | Chunk split asserted by `auth-wallet.spec.ts:455-476` |
| `SignIn.tsx` | `WalletPanel` (`autoOpen`) | `openWallet` prop | ✓ WIRED | `components/auth/SignIn.tsx:110` (phase 57 owns the `?wallet=1` read) |
| `app/account/page.tsx` sign-out | `clearRelayStorage` | `SignOutForm` `onSubmit` | ✓ WIRED in code, **not e2e-proven** | See below |
| `relayCopy.licences` | `public/licenses/*` | `WalletRelay.tsx:96-111` anchors | ✓ WIRED | `messages.ts:78-85`; copies byte-identical to upstream |

**Sign-out clearing.** `components/account/SignOutForm.tsx:9-27` is a real `<form action="/auth/signout" method="post">` (works without JavaScript) whose `onSubmit` calls `clearRelayStorage()` inside `try/catch` and `.catch(() => undefined)`, so it never blocks or cancels the POST. `clearRelayStorage` removes only keys matching `^(wc@2|@appkit|WALLETCONNECT_)` and deletes `WALLET_CONNECT_V2_INDEXED_DB`, and resolves without hanging when the delete errors, is blocked or throws (`relay.ts:74-102`; `relay.test.ts:57-92`: removes the library's keys and nothing else, keeps `auth.flow.v1` and the Supabase token, no-argument form as sign-out uses it, and three no-hang cases). The form imports `relay.ts`, which holds only a type import and the gated dynamic import, so the library does not load on `/account`. **Gap in proof, not in code:** no e2e seeds `wc@2` keys and then signs out, and no test renders `SignOutForm`; the sign-out e2e (`e2e/auth-sweep.spec.ts:451`) checks the session and `auth.flow.v1` only. The wiring is verified by reading the code plus the function's unit tests.

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `WalletPicker.tsx` list | `wallets` | `watchWallets` over the live window and Wallet Standard registry | Yes: detects injected mock providers in e2e | ✓ FLOWING |
| EVM grant | `message`, `signature` | `buildSiweMessage` then the wallet's `personal_sign` | Yes: the fake Supabase receives `{chain, message, signature}` (`auth-wallet.spec.ts:350`) and the message equals auth-js's | ✓ FLOWING |
| Relay account | `RelayAccount` | `UniversalConnector` session namespaces (`relay.ts` `accountOf`) | Yes in the one live run (agent-observed) | ✓ FLOWING (single live observation) |
| Failure text | `walletMessages[code]` | Normalizer output | Yes; type-forced complete | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase unit tests | `npx vitest run lib/auth/wallet --testTimeout=120000 --hookTimeout=120000` | 10 files, 273 tests passed, 4.7 s | ✓ PASS |
| No transaction or switch method in app code | `rg -n "wallet_switchEthereumChain\|wallet_addEthereumChain\|eth_sendTransaction\|eth_sendRawTransaction\|signTransaction\|signAllTransactions" lib/auth components/auth` | One hit, the refusal test `evm.test.ts:138` | ✓ PASS |
| Old dead-end copy absent | `rg -n "noWallet\|No wallet found in this browser\|not logged into any wallets" lib components app` | No matches | ✓ PASS |
| `@reown` / `@wallet-standard` reference points | `rg -n "@reown\|@wallet-standard" components lib app` (non-test) | `relay.ts:1,201`, `detect.ts:1`, plus a comment in `messages.ts:78` | ✓ PASS |
| Licence copies are verbatim | `cmp` against the installed `LICENSE.md` files | Both identical | ✓ PASS |
| Audit shape | `npm audit --omit=dev --json` | 4 low, 0 moderate, 13 high, 1 critical; the nine `@reown/*`, `@coinbase/cdp-sdk` and `abitype` are high through zod | ✓ PASS with caveat (AWL-08) |
| Built output with the id unset or set; Playwright; CI parity | not run by me | orchestrator-observed: 78 vs 148 static files; auth specs 222/228 first pass, 2 failures green in isolation; CI-parity clean at ebcf534 | ? orchestrator-observed |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AWL-01 | aimee-55-01 | Curated registry, canonical-origin links, table-tested encoding, excluded list | ✓ SATISFIED | Truth 1 |
| AWL-02 | aimee-55-01 | EIP-6963/legacy and Wallet Standard/globals detection; in-wallet one action; Solana connect-before-sign | ✓ SATISFIED (mock providers) | Truth 2 |
| AWL-03 | aimee-55-01 | Signature-only `signInWithWeb3`, canonical origin, clear code for unverifiable account | ✓ SATISFIED | Truth 3 |
| AWL-04 | aimee-55-01 | Lazy relay catch-all hidden until the project id is set; failure leaves other methods usable | ✓ SATISFIED (Ethereum only; one live run) | Truth 4 |
| AWL-05 | aimee-55-01 | Distinct states and errors; old copy deleted; reload resumes or restarts | ✓ SATISFIED (resume in unit tests) | Truth 5 |
| AWL-06 | aimee-55-01 | Dialog, trap, Escape, focus return, live region, 44 px, 320 px, reduced motion | ✓ SATISFIED (mock providers, no screen reader) | Truth 6 |
| AWL-07 | aimee-55-01 | No wallet code in initial `/login` JS; sizes recorded | ✓ SATISFIED | Truth 7 |
| AWL-08 | aimee-55-01 | Dependencies justified; no new high or critical advisory | ✓ SATISFIED with caveat | Truth 8 |

`.planning/REQUIREMENTS.md` still shows AWL-01..AWL-08 as unchecked "Pending" (lines 163-171, 349-356); that file is not mine to edit, so the orchestrator should tick them if the status is accepted.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/auth/wallet`, `components/auth/wallet` | — | `TODO/FIXME/XXX/placeholder/not implemented/console.` | None | Zero matches (the plan's `as any` grep matched only the word "any" inside a comment, `detect.ts:65`, not a cast) |
| `lib/auth/wallet/evm.test.ts` | 138 | Method names in the forbidden-method grep | ℹ️ Info | The refusal test; expected |
| `lib/auth/wallet/registry.ts` | 42 | `excluded` is exported data read only by tests and docs, no runtime caller | ℹ️ Info | Intended: AWL-01 asks for the list; the doc prints it |
| several `lib/auth/wallet/*.ts` | — | Exports used only by tests or in-file (`sanitizeIcon`, `evmName`, `LATE_RESCAN_MS`, `CLEAR_BUDGET_MS`, `connectError`, `createRelayLoader`, `guardProvider`, `connectEvm`, `toAuthPhase`, timer constants) | ℹ️ Info | Test seams and in-file uses; no unreachable code found. `toAuthPhase` is used in `flow.ts:224` |
| `docs/auth/wallets.md` | 4, 186 | "Nothing is verified on a phone" | ℹ️ Info | Honest and consistent with this report |

### Human Verification Required

Every item below is an owner or device decision that no automated check in this repo can settle; none is claimed as done.

1. **Real wallet browsers and deep links.** Tap each open-in-wallet link from iPhone Safari, Android Chrome and Samsung Internet; inside the MetaMask, Phantom, Trust, Coinbase and OKX in-app browsers confirm exactly one "Continue with <wallet>" action, a prompt showing our domain and statement, and a session landing on `/account`. Open questions recorded in the doc: whether the classic Coinbase dapp browser survived its rebrand, Trust on iOS `open_url` and the Trust Solana coin id, Backpack `/ul/v1/browse/` versus `/ul/browse/`, the OKX universal link, iOS return to Safari.
2. **A real Supabase web3 grant.** Web3 Ethereum and Solana must be enabled on the project and `https://www.spectrumweb.co/**` on the redirect allow-list (owner checklist; the dashboard was not read for this). The first live grant creates a user, so no test did it; contract wallets (EIP-1271) will fail GoTrue's check and are refused by design.
3. **The relay on a phone.** iOS Safari tap 2 (the library issues the deep link after an async read; whether iOS allows it is unknown), the return to the right tab, whether the session and pending request survive a suspended page, Android Chrome with MetaMask and Trust, and a reload during a real hand-off. The one live run used a simulated wallet in desktop headless Chromium.
4. **Assistive tech and old phones.** VoiceOver and TalkBack on the sheet; whether the owner's older phone parses and hydrates the page (documented floor Safari 16.4 / Chrome 94; below it only the server-rendered anchors work).
5. **Owner decision before setting `NEXT_PUBLIC_REOWN_PROJECT_ID`.** Accept the Reown and WalletConnect Community Licence terms (distribution starts when the id is set at build, per the gate), decide whether the notice and licence copies must also sit on the About page (they sit beside the button now), confirm Reown's logo and branding requirement (no Reown logo is bundled), accept the 500 monthly authenticated users and 2.5M calls thresholds, create the project, add the production and preview domains to Reown's allow-list (without it the wallet list answers 403), and review the privacy wording (WalletConnect receives `INITIALIZE` and `CONNECT_SUCCESS` events whatever the analytics switch says).
6. **Owner acceptance of the AWL-08 caveat:** 10 more packages flagged high through the existing zod advisory GHSA-mrhx-c7xc-m3w5, no `overrides` entry, no new advisory id.
7. **Not proven by any run:** sign-out clearing of WalletConnect storage end to end (unit-tested function, code-verified wiring, no e2e seeding `wc@2` keys), and a reload during hand-off in a browser (reducer tests only).

### Gaps Summary

No gaps: every must-have (AWL-01 to AWL-08) is delivered in code with file:line evidence, and my own re-runs (273 unit tests, the plan's grep gates, a live `npm audit`, a byte comparison of the licence copies) agree with the claims. Status is `human_needed` rather than `passed` because the phase's real-world value depends on things only a person can settle: a phone and real wallet apps, the Supabase web3 provider settings, the Reown project id and its licence decision, and screen-reader and old-phone behaviour. Caveats stated rather than hidden: the e2e runs use mock providers and a fake Supabase; the relay ran live once with a simulated wallet; the relay offers Ethereum only (Solana uses deep links and injected providers); AWL-08 holds on advisory ids, not on the count of packages flagged high (10 more, all through the already-present zod advisory); sign-out clearing and mid-hand-off reload are proven at unit level only.

---

_Verified: 2026-10-29T06:00:00Z_
_Verifier: Claude (gsd-verifier)_
