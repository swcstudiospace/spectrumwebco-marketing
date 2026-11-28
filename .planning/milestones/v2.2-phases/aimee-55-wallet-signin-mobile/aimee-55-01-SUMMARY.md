---
phase: aimee-55-wallet-signin-mobile
plan: 01
subsystem: auth
tags: [wallet, siwe, eip-6963, wallet-standard, walletconnect, reown, deep-links, mobile, playwright, vitest]
requires:
  - phase: "53"
    provides: auth core contracts (flow, errors, pending, log), WalletPanel shell, hermetic fake Supabase
provides:
  - Curated open-in-wallet registry and link builders from the canonical origin (AWL-01)
  - Injected-provider detection for Ethereum and Solana and the Solana connect-before-sign fix (AWL-02)
  - Signature-only EVM path with a self-built EIP-4361 message and a Solana adapter layer (AWL-03)
  - Lazy "Other wallets" WalletConnect relay through Reown, two taps (AWL-04)
  - Wallet flow state machine, one error normalizer, persisted resume (AWL-05)
  - Accessible bottom-sheet picker (AWL-06)
  - Lazy-loading structure and recorded sizes (AWL-07)
  - Dependency justification, audit delta and licence record (AWL-08)
affects: [phase-57]
actuals:
  tokens: 0
  tasks: 9
  commits: 4
tech-stack:
  added: ["@wallet-standard/app 1.1.1", "@reown/appkit 1.8.24 (exact)", "@reown/appkit-universal-connector 1.8.24 (exact)"]
  patterns: [pure modules with injected IO, one dynamic import point, one sign path for injected and relay providers, hand-written focus trap]
key-files:
  created:
    - lib/auth/wallet/{errors,registry,links,siwe,evm,solana,detect,flow,relay,relay-session}.ts
    - lib/auth/wallet/{errors,registry,links,siwe,evm,solana,detect,flow,relay,relay-session}.test.ts
    - components/auth/wallet/{WalletPicker,WalletList,WalletRelay}.tsx
    - components/auth/wallet/wallet.css
    - e2e/auth-wallet.spec.ts
    - docs/auth/wallets.md
    - public/licenses/reown-appkit-license.md
    - public/licenses/walletconnect-community-license.md
  modified:
    - lib/auth/wallet/{codes,messages}.ts
    - components/auth/wallet/WalletPanel.tsx
    - lib/auth/core/errors.test.ts
    - lib/content.ts
    - lib/legal.ts
    - lib/sms.ts
    - e2e/login.spec.ts
    - package.json
    - package-lock.json
key-decisions:
  - D-09 resolved by the spike to route E (appkit plus appkit-universal-connector), not the plan's default route A
  - D-05 one EVM sign path for injected and relay providers, provider wrapped by guardProvider
  - D-03 canonical origin for every link and for the message domain and URI
  - Solana is not offered through the relay (size, hard dependencies, never connected to a wallet)
  - Contract wallets are unsupported and fail as unsupported_account
duration: 1 day
completed: 2026-10-28
---

# Phase 55 Plan 01 Summary

Branch `feat/auth-mobile-login`, base `914669a`. Lane commit `0c870d0` (55-01); later changes to this phase's files are in `5b4fa93`, `13e9397`, `59e3001`, `7975fa0` (build gate) and `3d52053` (sign-out clearing, wallet focus after a failure) (see "What the review wave changed"). No phone, no real wallet and no WebKit were used at any point; every statement about a phone below is a design claim or an open item.

## Built

Three layers, from the plan (D-01):

- **Layer 0, links** (`lib/auth/wallet/registry.ts`, `links.ts`, `WalletLinks` in `components/auth/wallet/WalletList.tsx`), AWL-01.
  - Data-driven registry. Curated EVM links: MetaMask, Coinbase Wallet, Trust, OKX. Curated Solana links: Phantom, Solflare, Backpack, Trust, OKX. Rainbow and Zerion are named only when detected (no documented link). Templates are in `docs/auth/wallets.md`, "Wallet matrix".
  - Every link is `<canonical origin>/login?next=<safeNext(next)>&wallet=1` (`landingUrl`, `links.ts:18-20`) with the encoding each vendor needs (MetaMask appends without scheme, OKX encodes twice).
  - `excluded[]` lists Exodus (`ended`), Rabby (`no_documented_link`), Glow (`solana_only_unmaintained`), Ledger on Solana (`chain_not_live`), Safe and Base Account (`contract_account`), Brave Wallet as a link (`nothing_to_link`).
  - `WalletLinks` is hook-free so it can server-render; phase 57 mounts it inside a collapsed `<details>` in the server markup (reports: wave3-auth-integration-1.1).
- **Layer 1, injected providers** (`detect.ts`, `evm.ts`, `solana.ts`, `siwe.ts`), AWL-02 and AWL-03.
  - Ethereum detection merges EIP-6963 (listener first, then `eip6963:requestProvider`, `detect.ts:212-219`), `window.ethereum.providers`, `window.ethereum` and the Trust and OKX globals, deduplicated by provider identity, with one re-scan after `LATE_RESCAN_MS = 300` (`detect.ts:181`) for late injectors. `rdns` and legacy flags only order and name wallets; MetaMask ranks last because Coinbase, Phantom, Trust, Brave and Rabby also set `isMetaMask` (`detect.ts:66`).
  - Solana detection uses Wallet Standard (`@wallet-standard/app`) plus the Phantom, Solflare, Backpack, Brave, OKX and Trust globals. Icons pass `sanitizeIcon` (`data:image/(png|jpeg|webp|svg+xml)`, at most 20 KB; `detect.ts:26-32`).
  - EVM path (`evm.ts`): `eth_requestAccounts`, `eth_chainId`, one `personal_sign` of a message built in `siwe.ts`, then `signInWithWeb3({ chain: "ethereum", message, signature })`. `guardProvider` (`evm.ts:13-22`) rejects every other method on injected and relay providers. A signature that is not `0x` plus 130 hex fails as `unsupported_account` before any round trip (`evm.ts:52`).
  - Solana path (`solana.ts`): the wallet is connected before it signs (`fromWalletStandard`, legacy provider branch). This fixes the old panel, which handed Solflare, Backpack and Brave to auth-js unconnected. auth-js builds the SIWS message with `options.url` = canonical origin (`solana.ts:137-143`).
  - Inside a wallet browser, or with `?wallet=1` and a detected wallet, the picker shows one "Continue with <wallet>" action; nothing signs without a tap.
- **Layer 2, relay** (`relay.ts`, `relay-session.ts`, `WalletRelay.tsx`), AWL-04.
  - `relay.ts` is the only file that names the library, through one `import("@reown/appkit-universal-connector")` (`relay.ts:201`, inside the build gate described below). Ethereum mainnet only (`eip155:1`), method `personal_sign` only (`relay.ts:129`).
  - Two-tap flow in `relay-session.ts`: tap 1 connects and prepares the SIWE message; tap 2 sends `personal_sign` from the click handler with nothing awaited first. A prepared message older than `PREPARED_MESSAGE_MAX_AGE_MS` is rebuilt synchronously inside tap 2.
  - After success, cancel or failure the session is cleared (`clearRelayStorage`, `relay.ts:86`): `localStorage` keys `wc@2*`, `@appkit*`, `WALLETCONNECT_*` and the `WALLET_CONNECT_V2_INDEXED_DB` database, within a 2 s budget (`CLEAR_BUDGET_MS`, `relay-session.ts:51`).
  - The "Other wallets" button is hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set and appears on the Ethereum tab only. The notice "Connects through WalletConnect, a third-party service." sits beside it and on the ready screen. Since `7975fa0` the variable is also a build switch: with it unset the build contains no Reown or WalletConnect library code (see "What the review wave changed").
  - A failure to load or start the library is `wallet_library_failed`; the other methods and the link list stay usable.
- **Flow and errors** (`flow.ts`, `errors.ts`, `codes.ts`, `messages.ts`), AWL-05. Steps: detecting, nothing, choose, connecting (90 s), handoff (120 s, "didn't open" hint after 2 s of the page staying visible), ready, signing (90 s), resuming, verifying, done, failed. One table-tested normalizer maps library-load failures, offline, our own timers, EIP-1193 `4001/4100/4200/-32002`, WalletConnect `5000-5003` and `5100-5104`, the fixed auth-js strings, the GoTrue clock-window rejections (`device_clock_off`, `errors.ts:80`), then the shared Supabase table. Persisted resume uses core `auth.flow.v1` with data limited to step, wallet id and chain. `lib/content.ts` `auth.states.noWallet` is deleted.
- **Picker UI** (`WalletPicker.tsx`, `wallet.css`), AWL-06. `role="dialog"`, `aria-modal="true"`, `aria-labelledby` (`WalletPicker.tsx:122`), hand-written focus trap, Escape closes, focus returns to the key, bottom sheet portaled to `document.body`. The sheet unmounts while the library's own wallet list is open and returns on ready, failure or cancel, so two modals never hold focus (`relayListOpen` in `flow.ts`).
- **Lazy structure** (`WalletPanel.tsx` loads `WalletPicker` on demand; the picker chunk owns detection, adapters and `@wallet-standard/app`; the relay chunk loads on the second tap), AWL-07.

## Dependency spike (Task 1, route E)

Measured 2026-10-28 (`/tmp/swc-auth/spike-reown.md`): Next 16.3.6 Turbopack, headless Chromium, dummy project id, throwaway project outside the repo. Sizes are encoded (gzip) JS fetched after the click.

| Route | After click | Files | Largest chunk | Build |
|---|---|---|---|---|
| **E** appkit + universal-connector | **501,828 B** | 26 | 135,851 B | clean, no alias |
| C `@walletconnect/ethereum-provider` | 609,279 B | 25 | 135,851 B | not cleanly built alone |
| D appkit headless + ethers adapter | 865,788 B | 26 | 197,125 B | needs 20-alias workaround |
| B appkit + wagmi adapter | 1,103,411 B | 55 | 135,851 B | needs alias |
| A appkit + ethers adapter (plan default) | 1,121,598 B | 47 | 197,125 B | needs alias |
| S route A + Solana adapter | 1,233,496 B (A + 111,898 B) | 51 | 197,125 B | needs alias |

- **Chosen: route E**, with exact pins `@reown/appkit` 1.8.24 and `@reown/appkit-universal-connector` 1.8.24. It is smallest, has no peer dependencies, needs no `next.config` change, accepts native `--apkt-*` theme variables and feature switches, and gives an EIP-1193-style `request`. Routes A, B, D and S fail the Turbopack build until the 20 `@x402/*` specifiers (optional peers of `@coinbase/cdp-sdk`) are aliased.
- **Audit delta** (`npm audit --omit=dev`, repo lockfile, 2026-10-28): high 3 to 13, critical 1 to 1, total 8 to 18. No new advisory id; every added high package is flagged only through GHSA-mrhx-c7xc-m3w5 (zod `<4.6.6`), because `@reown/appkit-wallet` pins zod 3.22.4 and `@coinbase/cdp-sdk` needs `^3.25.76`. `npm update zod` moved the repo's root zod 4.1.12 to 4.6.7 (inside `^4.1.12`) and did not change the counts. The one critical is the repo's own `next` 16.3.6 (baseline, separate owner follow-up). 224 lockfile entries added, none existing changed.
- **Licence:** Reown Community License (release 25 August 2025) for `@reown/*`, WalletConnect Community License (20 August 2025) for `@walletconnect/*`, identical clauses. Obligations: attribution notice and licence copy on distribution; use must connect to Reown's gateway; commercial licence at 500 monthly authenticated EOAs or 2.5M RPC calls (thresholds changeable); modifications assigned to Reown, so `node_modules` is never patched. Sections 8 and 10 (termination, arbitration) were not reviewed in depth.
- **Engines and floor:** no package's `engines.node` excludes Node 24 (the Vercel project Node version was not read). The relay chunks use BigInt literals and `??=` (syntax floor Chrome 85, Safari 14) and `Object.hasOwn` and `.at()` (Chrome 93, Safari 15.4); the review later found `replaceAll`, `crypto.randomUUID` and `adoptedStyleSheets` too (see MOB-01 in the REVIEW).
- **Flow validated end to end in the spike** against a simulated WalletConnect wallet on the real relay (connect, `personal_sign` from a click, signature recovered to the wallet address, restore after reload, pickup of a session approved while the page was away, `clear()`), including `restored()` also reading `provider.client.session.getAll()`.
- **Not verified in the spike:** any real wallet, phone or WebKit; whether iOS honours the sign client's deep link on tap 2, which fires after an async storage read.

## Relay verification

- **Hermetic.** `e2e/auth-wallet.spec.ts` relay tests at 320, 390 and desktop with the six WalletConnect hosts and the WebSocket aborted (the spec says they are BLOCKED; only those hosts and the library's own "Failed to fetch" rejections are exempt from the leak and page-error guards). They assert: no script fetched before the taps contains the picker marker `eip6963:announceProvider` or the relay marker `w3m-modal`; the tap loads the relay, closes our sheet and opens the wallet list once; cancel brings the sheet back and a second tap builds no second list; a relay that fails to load says so and the links and every other method stay usable. `lib/auth/wallet/relay.test.ts` and `relay-session.test.ts` drive the logic with an injected AppKit stub.
- **One live run against Reown** (script `/tmp/swc-l55b-live.cjs`, not in the repo): a simulated WalletConnect wallet (`@walletconnect/sign-client`, throwaway key) paired with the built app in headless Chromium on `localhost`, Reown's documented localhost-only project id, fake Supabase behind it. Observed: the lazy chunk loaded, our sheet closed, one `w3m-modal` appeared; the wallet approved and the sheet returned with "Sign in as 0x7675…e862"; tap 2 made the wallet receive `personal_sign` for exactly the prepared message (domain `www.spectrumweb.co`, lower-case address, chain 1); the grant posted and the signature recovered to the wallet address; the page reached `/account`; library `localStorage` keys and the IndexedDB database were gone after the navigation; no page errors. Hosts contacted: `api.web3modal.org`, `verify.walletconnect.org`, `pulse.walletconnect.org`, `wss://relay.walletconnect.org`; none to `fonts.reown.com` (`--apkt-font-family: inherit`).
- **Nothing was verified on a phone.** The live run used Chromium, a Node-side simulated wallet and `localhost`, not `www.spectrumweb.co`.

## Requirements

| ID | Status | Basis |
|---|---|---|
| AWL-01 | satisfied in code | `registry.ts`, `links.ts`; `links.test.ts` (12) covers encoding per wallet, hostile `next`, non-https origin; `excluded[]` carries reasons. No link was followed on a device. |
| AWL-02 | satisfied in code | `detect.ts` (EIP-6963, legacy, Wallet Standard, globals), `solana.ts` connect-first, wallet-browser one-action in `WalletPicker.tsx`; Playwright mock providers. `?wallet=1` auto-open is the `autoOpen` prop wired by phase 57. |
| AWL-03 | satisfied in code | `guardProvider` plus `siwe.ts`; `siwe.test.ts` posts the message through a real `GoTrueClient` and compares it byte for byte; `unsupported_account` before the round trip. Solana contract-wallet behaviour is not separately checked (auth-js builds that message). |
| AWL-04 | satisfied with a documented gap | Built, hermetic tests and one live run; not run on a phone; Solana is not offered through the relay (decision below). Needs the owner's Reown project id to appear, and the library is built only when that id is set at build time (`7975fa0`). |
| AWL-05 | satisfied in code | `flow.ts` states, `errors.ts` normalizer, `auth.states.noWallet` deleted. WalletConnect `5000-5003` and `5100-5104` meanings were not confirmed against `@walletconnect/utils` [INFERENCE]. |
| AWL-06 | satisfied in code | Dialog, trap, Escape, focus return, live region, 44 px and no horizontal scroll at 320 and 390 px, reduced motion, proven by mock-provider Playwright. The keyboard focus-return test is intermittent (see Tests). VoiceOver and TalkBack were not tested. |
| AWL-07 | satisfied in code | Structural and asserted on every run by `auth-wallet.spec.ts`; sizes recorded in `docs/auth/wallets.md` ("Bundle"). The plan's budget "shell no more than +2 KB gzip" was not isolated: the lane-only before/after first-load figure was never measured. |
| AWL-08 | satisfied with a documented gap | Justification table and audit delta are in `docs/auth/wallets.md` ("Dependencies", "Supply chain", "Licence"). No new advisory id; read as "high count must not rise", it fails (3 to 13). Owner decision recorded as accepted risk; no `overrides` entry tried. |

## Decisions and deviations

- **Route E instead of the plan's default A.** The plan's tie-break favoured A; the measurement made E smaller by about 620 KB gzip, with no peers and no build workaround. Recorded in `docs/auth/wallets.md`.
- **Solana through the relay: no.** Reown's Solana adapter adds +111,898 B gzip (over the 100 KB threshold), `@solana/web3.js` 1.98.4 and `@solana/spl-token` as hard dependencies and further advisories. The WalletConnect registry lists Trust, OKX, Backpack, Ledger and others for Solana, but nobody connected one, so "works through the relay" was never shown. Solana stays links plus injected wallets. An unmeasured idea (a second `solana` namespace with `solana_signMessage` and our own wrapper) is noted, not built.
- **Contract wallets unsupported.** Supabase verifies EOA signatures only; the failure is the clear code `unsupported_account`. The server-nonce bridge for EIP-1271 and EIP-6492 is documented ("If smart-contract wallets are ever needed"), not built.
- **Message rebuild.** The plan's 4-minute timer for rebuilding the prepared message became a synchronous rebuild inside tap 2: simpler, and just as safe for the iOS gesture.
- **Relay shape.** The relay exposes a guarded `provider` instead of a `sign()` method, so `requestSignature`, `prepareEvm`, `isEoaSignature` and `verifyEvm` are the single EVM path. `createRelayLoader(importer, deps)` holds the one module-level promise (cleared on failure).
- **Sheet focus.** Close and reopen the sheet around the library's list rather than release the trap.
- **Connect errors.** `UniversalConnector` re-throws with only a message, so `connectError` (`relay.ts:66`) restores code 5000 and the timer name from its wording. It is the one place the normalizer relies on wording.
- **`metadata.url`.** In the live run the wallet saw the page's own origin, not the canonical value passed; the library replaces a `url` that differs from the page. `redirect.universal` passed through unchanged.
- **WalletConnect code range.** `5000-5003` mapped to rejected (the plan said `5000`), unconfirmed against `getSdkError`.
- **Login spec.** The plan said to delete two wallet tests from `e2e/login.spec.ts`; there were three (no provider, injected Ethereum, injected Solana). All three were deleted, with their now-unused imports and constants.
- **`watchWallets(win, onChange, { registry, schedule })`** takes options, not a bare registry; `listWallets` is not exported; `detected` and `chain` events carry a `count`.
- **Pending store.** Core `loadPending` returns null for both no record and an expired one, so the store is read first to tell them apart.
- **E2E build id.** `package.json` `build:e2e` bakes a dummy `NEXT_PUBLIC_REOWN_PROJECT_ID` (`0123456789abcdef0123456789abcdef`) so the button exists in tests. The live run used Reown's localhost-only id in a private snapshot; the repo keeps the dummy.
- **CORE-DELTA.** `lib/auth/core/errors.test.ts`: one line pinning `no_wallet_detected` to the deleted `auth.states.noWallet` was removed. No other core change.

## Tests added

Counts from the implementers' reports; not re-run by this scribe.

- **Vitest, `lib/auth/wallet`:** 10 test files, 259 tests passed (relay-complete report, before the later `relayListOpen` additions); first half: `lib/auth` 23 files, 671 tests. Source-level `it(` declarations: detect 26, errors 14, evm 13, flow 31, links 12, registry 13, relay-session 27, relay 20, siwe 9, solana 13 (178; `it.each` expands them).
- **Later totals:** whole suite on `59e3001` in a clean copy: 177 files, 2952 tests passed with `--testTimeout=120000` (the default 5 s timeout failed 45 unrelated heavy tests while the machine was overloaded; CI parity otherwise passed: `npm ci`, lint, typegen and `tsc`, production build with `CONVEX_DEPLOY_KEY` unset); this run is before `7975fa0` and `ebcf534`, whose new tests are not in it. Lane counts: `lib/auth lib/legal app/api/auth lib/sms.test.ts` 857 tests in 34 files after hardening; `lib/auth` 820 tests in 30 files at the final fix report. `7975fa0` added two `createRelay` tests to `relay.test.ts` (below). E2E totals are not recorded here; the final record is `aimee-57-VERIFICATION.md`.
- **Build gate tests (`7975fa0`):** `lib/auth/wallet/relay.test.ts`, `createRelay`: "never loads the library when no project id was configured at build time" (the mocked library's factory is not evaluated and the call rejects with `relay_not_configured`) and "loads the library and starts it with the options once a project id is configured". The 78-versus-148 build-file comparison has no test.
- **Playwright `e2e/auth-wallet.spec.ts`:** 16 tests per profile at 320x640, 390x844 and desktop plus one "wallet browser" test (49 runs by source count). First half: 37 of 40 passed in 30 min; the 3 failures were the reduced-motion test, whose threshold the implementer corrected because the site's global rule clamps durations to 0.01 ms, not 0; it passed on re-run. Relay completion: wallet and login specs together 62 passed, 1 failed. The failing test is desktop "keyboard: focus returns to the key after Escape"; re-runs gave two different failures at 390x844 and 320x640 (sheet never opened after the tap). UI-fix run (`auth-wallet` + `auth-oauth`): 104 passed, 3 failed; the same keyboard test failed once more, and once earlier on `/tmp/swc-57a-pw5.log` before the UI fixes. Not proven to predate the relay and not re-run in a quiet environment: pending; the final e2e record is `aimee-57-VERIFICATION.md`.
- **Run method:** private snapshots on their own ports (3510/3511 and 3540/3541 for this lane); `build:e2e` once (about 13 min under load) and served by hand with a start-only config, because the Playwright `webServer` was unreliable on the shared machine.

## What the review wave changed in this phase's code

Details and dispositions are in `aimee-55-REVIEW.md`.

- **SEC-04** (replay window): `docs/auth/wallets.md` "Known limitation: replay window", why-comment in `siwe.ts`, and the `device_clock_off` mapping for GoTrue's two clock-window rejections (`errors.ts:80`, message in `messages.ts:47`).
- **SEC-06** (licence): verbatim licence copies in `public/licenses/`, notice and links beside the button and on the ready screen (`RelayLicence`, `WalletRelay.tsx:97`).
- **SEC-07** (privacy): `lib/legal.ts` names WalletConnect (Reown) and Cloudflare Turnstile, with a new `updated` date for the privacy page.
- **SEC-14** (leftover sessions): `clearRelayStorage()` defaults to the browser's own storage; `RelaySession.leave()` plus a `pagehide` listener that skips `persisted` events (`0c870d0`). Sign-out wiring landed in `3d52053`: the account page's sign-out is `components/account/SignOutForm.tsx`, a client form that stays a plain POST to `/auth/signout` and clears the WalletConnect and AppKit storage on submit without delaying it and without loading the library. Residual: a killed tab that is never signed out from that browser. No test asserts the sign-out clear.
- **Landed in `0c870d0`:** these hardening edits were made before the lane commit, so `0c870d0` contains them (checked with `git show 0c870d0:` on `errors.ts`, `wallets.md` and `lib/legal.ts`).
- **MOB-07, MOB-09, MOB-12, MOB-14** (commit `13e9397`): `WalletPanel.tsx` imports the picker itself and throws a failed load into a class error boundary (`flow.fail(wallet_library_failed)`, Try again); hand-off copy; duplicate note removed; page regions `aria-hidden` while the sheet is open; `aria-controls` on the key. `app/login/error.tsx` is the net. MOB-01 changed docs only.
- **Correctness cleanups** (`5b4fa93`, `59e3001`): `links.ts` comment corrected (loopback branch is unit-tested only), "Hand-offs to phase 57" deleted from `wallets.md`, a stale `relay.ts` comment reworded, a data-shape assertion removed from `registry.test.ts`.
- **SEC-06 build gate** (`7975fa0`): `next.config.ts` defines `NEXT_PUBLIC_REOWN_PROJECT_ID` as `(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID ?? "").trim()` and `createRelay` imports the library only inside `if (process.env.NEXT_PUBLIC_REOWN_PROJECT_ID) { … }`, so with the variable unset the Reown and WalletConnect library code is not in the build and the licence obligations start only when the owner sets the variable and redeploys. Measured by the implementer on two real builds: 78 files without it, 148 with it, `/login` first load about 214 KB gzip either way (commit message; not re-measured by this scribe). `docs/auth/wallets.md` ("Build gate") and owner-checklist items 10 and 13 were updated in the same commit.
- **Wallet focus after a failure** (`3d52053`): found by the desktop extension spec (`2f32076`, phase 57-02 task 6). After a failed request the sheet's focus repair landed on the header Close button; it now lands on the first wallet in the list, else the first other action. The spec's expected-fail tripwire became a real assertion.

## Deferred

- Solana through the relay (custom `solana` namespace idea, unmeasured), smart-contract wallets (server-nonce bridge), wallet linking to an existing member, Solana Mobile Wallet Adapter, Rainbow, Zerion and Rabby deep links if their vendors document them, a Reown-free catch-all if the thresholds are crossed, a server nonce table or captcha on the web3 grant.
- Clearing relay storage on sign-out: done in `3d52053` (see above); the residual is a killed tab never signed out from that browser.
- A `turbopack.resolveAlias` or `overrides` for the nested zod: not tried.
- Weak wallet tests named in the correctness review (exact registry order and `href` strings at `e2e/auth-wallet.spec.ts:256-258`; accessible names at `:311`, `:520`, `:542`): still present.
- Re-running the intermittent keyboard focus-return test in a quiet environment.

## Owner and device items still pending

Owner:

1. **Decide the licence first (item 2), then** create the Reown web-app project, add `www.spectrumweb.co` (and the preview pattern) to its allowed domains, set `NEXT_PUBLIC_REOWN_PROJECT_ID` for Production and Preview in Vercel and redeploy (it is inlined at build time, and the redeploy is what adds the library to the build). Until then the "Other wallets" button is hidden, the library is not part of the build, and everything else works. Dashboard field names are [INFERENCE]; without the allow-list the wallet list answers 403 (seen with a dummy id).
2. Accept the licence terms before step 1, decide where the Reown notice lives (it sits beside the button now; the licence names the website's about section), confirm Reown's logo and branding requirement, and accept the 500 users and 2.5M calls thresholds (the live project had 7 users on 2026-10-28; the Starter plan's free limit and pause behaviour are unverified).
3. Review the privacy-policy wording in `lib/legal.ts` (United States locations for Cloudflare and Reown are from general knowledge; the Reown licence gives a US notice address).
4. Supabase dashboard read-only check: Web3 Ethereum and Solana enabled, `https://www.spectrumweb.co/**` in the redirect allow-list, `rate_limit_web3` (30 per 5 minutes per IP; carriers share IPs).
5. Vercel Node.js 22 or newer (`@wallet-standard/app` declares `engines.node >=22`).
6. The separate upgrade of `next` 16.3.6, which today's advisory database flags critical and high.
7. A Turbopack production build on a Vercel preview with the relay packages: a local `build:e2e` with them succeeded, a Vercel preview build was not run.

Device (none done, each needs a phone):

- Tap each link from iPhone Safari, Android Chrome and Samsung Internet; record failures. Open questions: whether the classic Coinbase dapp browser survived the 2026 rebrand, Trust on iOS `open_url` and the Trust Solana coin id, Backpack `/ul/v1/browse/` versus `/ul/browse/`, the OKX universal link, Samsung Internet everywhere.
- Inside the MetaMask, Phantom, Trust, Coinbase and OKX browsers: one "Continue with" action, a prompt showing our domain and statement, and a session landing on `/account`. The first live `web3` grant creates a user in the shared Supabase project, so it was not done from here.
- Relay on a real phone: a WalletConnect wallet from Safari and Chrome, whether iOS honours the deep link on tap 2, whether the return reaches the same tab, whether "Sign in again" recovers it, whether a wallet warns when `metadata.url` and the page origin differ.
- Clock skew on a real phone, `pagehide` behaviour on iOS and Android, VoiceOver and TalkBack containment behind the sheet.
- The owner's old phone: model, OS and browser version; does the page hydrate, and if not do the anchors work.

## Wave 6 Unit 6B re-hardening (SPE-34659 / SPE-35597, 2026-11-21)

Targeted re-verification of the four Unit 6B checks (gates/formatters skipped per assignment; code
edited only where a check failed). Code-side results — all read, not inferred:

- **Registry + excluded reasons (verified, now rendered).** `lib/auth/wallet/registry.ts` `excluded[]`
  still carries typed reasons for all seven wallets, and `links.ts` still builds every link from
  `walletLinkOrigin(site.url)` (canonical `https://www.spectrumweb.co`, never apex/preview) with
  `safeNext`. Gap found: the reasons were never rendered — `WalletList.tsx` showed only the links, so
  the EC-12 empty-state row ("registry + reasons listed") held in data/docs only. Fixed:
  `EXCLUDED_REASON_COPY` (`registry.ts`, one plain-language clause per reason) + `ExcludedWalletNotes`
  (`WalletList.tsx`, hook-free, plain-text list, no anchors) rendered in the picker's "Open in a wallet
  app" section (`WalletPicker.tsx:538`). New pin in `registry.test.ts`: every excluded reason has
  non-empty copy. Behaviour unchanged for detected wallets (plain `<li>`, not focusable, outside the
  `a[data-wallet]` selector the e2e asserts).
- **EC-12 no injected wallet at 320px (verified, e2e pending for the reasons list).** `e2e/auth-wallet.spec.ts:255` "without a wallet the
  sheet lists the open-in-wallet links and a way forward" runs at 320x640, 390x844 and desktop; it
  asserts curated order per chain, the canonical-origin hrefs, the old dead-end strings absent, and
  `fake.requests /auth/v1/token == []` — no sign attempt. The picker `nothing` step shows the registry
  links plus the new reasons list; nothing signs without a tap. **Correction (review WR-02):** the reasons
  list itself has no e2e assertion — the spec never selects `[data-excluded]` — so the "reasons render" part
  stays unit-pinned (heading + copy in `registry.test.ts`) until an e2e assertion lands; the landed
  `[data-excluded]` check lives on the verifier record, not in the e2e spec.
- **Message-only signing, Ethereum + Solana (verified).** `evm.ts` `ALLOWED_METHODS` is exactly
  `eth_requestAccounts` / `eth_chainId` / `personal_sign` with `guardProvider` rejecting everything else
  (transaction/switch denylist live only in `evm.test.ts:138` as negative cases); non-EOA signatures
  throw `unsupported_account` before the grant; the grant is `signInWithWeb3({chain:"ethereum", …})`.
  `solana.ts` connects before it signs (`standard:connect` / legacy `connect()` before
  `signIn`/`signMessage`); Solana grants via `signInWithWeb3`. Unit re-run here:
  `npx vitest run lib/auth/wallet/{registry,links,flow,evm}.test.ts` — 4 files, 121/121 passed.
- **Zero wallet code in initial /login bundle (verified).** `WalletPanel.tsx:18` dynamic-imports
  `WalletPicker` (picker chunk carries `eip6963:announceProvider` + `@wallet-standard/app`); `relay.ts:270`
  is the only `@reown` dynamic import, guarded by the literal env read, with `next.config.ts:8` inlining
  the id (blank = no library in the build); `e2e/auth-wallet.spec.ts:549` and `:571` assert no wallet/relay
  script before the tap. Not re-measured (no build per assignment); evidence cited is the landed spec.
- **Reown project + wallet relay stay blocked, not complete.** `relayConfigured` /
  `NEXT_PUBLIC_REOWN_PROJECT_ID` gate means "Other wallets" is hidden without the owner's project id;
  the live relay, live GoTrue web3 grant, on-device link taps and screen-reader checks remain the owner
  items listed above. No hosting-restoration claim is made.
- **Out of scope (review WR-05):** the uncommitted `package.json` / `package-lock.json` (rstack dev
  dependencies) and `docs/auth/README.md` working-tree changes are **not** phase-55 truth and are not
  committed by this phase. They belong to their owning lanes; adopting them here would misattribute the
  dependencies.
