---
phase: aimee-55-wallet-signin-mobile
plan: aimee-55-01
type: execute
wave: 2
depends_on:
  - aimee-53-01
  - aimee-53-02
files_modified:
  - package.json
  - package-lock.json
  - lib/content.ts
  - lib/auth/wallet/codes.ts
  - lib/auth/wallet/messages.ts
  - lib/auth/wallet/errors.ts
  - lib/auth/wallet/errors.test.ts
  - lib/auth/wallet/registry.ts
  - lib/auth/wallet/registry.test.ts
  - lib/auth/wallet/links.ts
  - lib/auth/wallet/links.test.ts
  - lib/auth/wallet/siwe.ts
  - lib/auth/wallet/siwe.test.ts
  - lib/auth/wallet/evm.ts
  - lib/auth/wallet/evm.test.ts
  - lib/auth/wallet/solana.ts
  - lib/auth/wallet/solana.test.ts
  - lib/auth/wallet/detect.ts
  - lib/auth/wallet/detect.test.ts
  - lib/auth/wallet/flow.ts
  - lib/auth/wallet/flow.test.ts
  - lib/auth/wallet/relay.ts
  - lib/auth/wallet/relay.test.ts
  - components/auth/wallet/WalletPanel.tsx
  - components/auth/wallet/WalletPicker.tsx
  - components/auth/wallet/WalletList.tsx
  - components/auth/wallet/WalletRelay.tsx
  - components/auth/wallet/wallet.css
  - e2e/auth-wallet.spec.ts
  - e2e/login.spec.ts
  - docs/auth/wallets.md
autonomous: true
requirements:
  - AWL-01
  - AWL-02
  - AWL-03
  - AWL-04
  - AWL-05
  - AWL-06
  - AWL-07
  - AWL-08
must_haves:
  truths:
    - A curated registry builds open-in-wallet links from the canonical origin https://www.spectrumweb.co with table-tested encoding, never the apex or a preview host, and lists every excluded wallet with its reason, per D-03 and D-04.
    - Detection merges EIP-6963, window.ethereum.providers and window.ethereum for Ethereum, and Wallet Standard plus window globals for Solana; the Solana path connects before it signs; inside a wallet browser the panel opens with one "Continue with <wallet>" action (through the autoOpen prop), per D-06, D-07 and D-08.
    - Sign-in is signature-only through Supabase signInWithWeb3 with the domain and URI from the canonical origin and a lower-case Ethereum address; it never requests a transaction, an approval or a network switch; a contract wallet fails with unsupported_account, per D-05.
    - The "Other wallets" catch-all is a lazy WalletConnect relay (Reown AppKit), hidden until NEXT_PUBLIC_REOWN_PROJECT_ID is set, signs in with two taps, and a library load failure leaves every other method usable, per D-09, D-10 and D-11.
    - The picker shows distinct states (detecting, nothing detected, connecting, hand-off, awaiting signature, resuming, verifying) and distinct errors (no wallet, locked, rejected, pending, timed out, unsupported account, network, unsupported environment, library load); the old "no wallet found in this browser" copy is deleted; a reload during hand-off resumes or restarts cleanly, per D-13, D-14 and D-15.
    - The picker is a dialog with a focus trap, Escape, focus return, wallet names as text, a local live region, 44 px targets, no horizontal scroll at 320 px and reduced motion, proven by mock-provider Playwright tests at 320 and 390 px, per D-16.
    - No wallet code is in the initial /login JavaScript, sizes before and after are recorded, and every new dependency has a written justification with no new high or critical npm audit advisory, per D-12 and D-17.
  artifacts:
    - lib/auth/wallet/registry.ts and links.ts are the data and the pure link builders; excluded[] carries typed reasons.
    - lib/auth/wallet/{detect,evm,solana,siwe,flow,errors,relay}.ts are pure modules with injected window, storage, clock, Supabase client and importer, each with a vitest file.
    - components/auth/wallet/{WalletPanel,WalletPicker,WalletList,WalletRelay}.tsx and wallet.css hold the UI; WalletPanel is a thin shell that dynamic-imports the picker.
    - e2e/auth-wallet.spec.ts is the Playwright guard at 320x640 and 390x844 against the phase 53 fake Supabase.
    - docs/auth/wallets.md holds the wallet matrix, the dependency justification table, the bundle measurements, the CSP host list, the device checklist and the smart-contract-wallet bridge note.
    - package.json and package-lock.json add @wallet-standard/app and the spike-chosen @reown/appkit adapter set, and nothing else.
  key_links:
    - lib/auth/wallet/siwe.ts must produce the same message as @supabase/auth-js for the same inputs (proved by an injected-fetch equivalence test) and lower-case the address like auth-js, because GoTrue keys the identity on the address as written.
    - lib/auth/wallet/links.ts origin comes from site.url in lib/content.ts and next from safeNext in lib/http.ts; the message domain and URI use the same origin.
    - lib/auth/wallet/codes.ts supabaseCodes and messages.ts are composed by lib/auth/core/errors.ts, so a missing message fails typecheck.
    - components/auth/wallet/WalletPanel.tsx uses the use-auth-flow handle from phase 53 and is mounted by components/auth/SignIn.tsx, which phase 57 wires for autoOpen and WalletLinks.
    - lib/auth/wallet/relay.ts is the only importer of @reown/appkit (dynamic import only); lib/auth/wallet/detect.ts is the only importer of @wallet-standard/app.
    - The two superseded wallet tests of e2e/login.spec.ts are removed here and replaced by e2e/auth-wallet.spec.ts.
---

<objective>
Make Ethereum and Solana sign-in work on phones: server-renderable open-in-wallet links for the common wallets, injected and in-wallet providers through one signature-only path, and a lazy WalletConnect catch-all, behind a curated, accessible picker, with the login saved in Supabase through signInWithWeb3. Purpose: close AWL-01 through AWL-08 and remove the "no wallet found in this browser" dead end that every mobile browser hits today. Status: not started; phase 53 must be complete first. Phases 54 and 56 run in parallel and own other directories.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-55-wallet-signin-mobile/aimee-55-CONTEXT.md
@/tmp/swc-auth/facts.md
@/tmp/swc-auth/phase-specs.md
@/tmp/swc-auth/recon-ra.md
@/tmp/swc-auth/recon-rd.md
@/tmp/swc-auth/recon-sf.md
@components/auth/wallet/WalletPanel.tsx
@lib/auth/core/types.ts
@lib/auth/core/errors.ts
@lib/auth/core/environment.ts
@lib/auth/core/pending.ts
@lib/auth/core/use-auth-flow.ts
@lib/auth/wallet/codes.ts
@lib/auth/wallet/messages.ts
@e2e/support/fake-supabase.mjs
@e2e/support/login.ts
@e2e/login.spec.ts
@e2e/mobile-fit.spec.ts
@lib/content.ts
@lib/http.ts
@lib/login-entry.ts
@app/members.css
@node_modules/next/dist/docs/03-architecture/supported-browsers.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Dependency spike, justification and install</name>
  <files>package.json, package-lock.json, docs/auth/wallets.md</files>
  <action>Work in a PRIVATE snapshot (recipe in /tmp/swc-auth/facts.md section 5), never in the shared tree, with nice -n 10 and `NEXT_TELEMETRY_DISABLED=1`. Time-box: one session. (1) Record `npm audit --omit=dev` before. (2) Install `@wallet-standard/app` and confirm in its installed README or source the register and ready event names (`wallet-standard:register-wallet`, `wallet-standard:app-ready` [INFERENCE: confirm]) and that it needs no polyfill on Safari 16.4. (3) Run the D-09 spike: install route A (`@reown/appkit` + `@reown/appkit-adapter-ethers`), route B (`@reown/appkit` + `@reown/appkit-adapter-wagmi`) and measure route C (`@walletconnect/ethereum-provider`) for comparison; for each, build a throwaway lazy entry that calls `createAppKit` with `features` all off, `themeVariables`, `metadata.url` and `projectId` of a dummy string, imports through a dynamic `import()` in a client component, and run a Turbopack `next build`; record gzip of the entry chunk and of all lazy chunks from `.next/static/chunks` (gzip -9) and the peer dependencies each route adds. In the installed typings and sources confirm: the account subscription API and the CAIP address field, how to read the EIP-1193 provider (`getWalletProvider`), `disconnect`, the exact option names for the feature switches and `metadata.redirect`, `themeMode`/`themeVariables` keys, and the storage keys written (`wc@2:`, `@appkit`, `W3M_`, `WALLETCONNECT_DEEPLINK_CHOICE` prefixes) and the WalletConnect error codes 5000 and 5100-5104 in `@walletconnect/utils` `getSdkError`. (4) Apply D-09's rule to choose the route; decide Solana-over-relay by the 100 KB gzip and no-extra-peer rule and note the result. (5) In the SHARED tree install ONLY the chosen packages (caret ranges, like the other dependencies), confirm `package-lock.json` changes only for them, and run `npm audit --omit=dev` again: no new high or critical advisory. If one appears, pick the next route or pin a fixed version; if none is clean, stop and report the blocker instead of shipping the relay. (6) Write the dependency justification table and the spike table into docs/auth/wallets.md (licence, maintenance date of the latest release, advisories before and after, gzip cost, lazy import point, Node engine) plus the Reown Community License obligations of D-12. No other script or dependency changes.</action>
  <verify>
    <automated>npm audit --omit=dev; git diff --stat package.json package-lock.json; rg -n "@reown|@wallet-standard|viem|wagmi|ethers" package.json</automated>
  </verify>
  <done>package.json lists only the chosen packages as additions; the audit shows no new high or critical advisory; docs/auth/wallets.md has the spike table (entry and lazy gzip per route), the justification table and the licence note; the decisions of the spike (route, Solana-over-relay yes or no, confirmed option names and storage keys) are written at the top of the wallets doc for the relay task.</done>
</task>

<task type="auto">
  <name>Task 2: Wallet codes, messages and the error normalizer</name>
  <files>lib/auth/wallet/codes.ts, lib/auth/wallet/messages.ts, lib/auth/wallet/errors.ts, lib/auth/wallet/errors.test.ts</files>
  <action>Read the files phase 53 created and keep their exports (`WalletCode` union, `supabaseCodes`, `Record<WalletCode, AuthMessage>`). In `codes.ts` add the Supabase mapping of D-14 (`validation_failed` to signature_invalid; `web3_provider_disabled` and `web3_unsupported_chain` to wallet_server_failed; confirm the strings exist in the ErrorCode union of the installed auth-js before relying on them) and amend the union only if the flow needs a code the initial list lacks (record it in the SUMMARY). In `messages.ts` give every code its message in the tone of `lib/content.ts` `auth` (plain, no blame, no jargon): `text`, `tone`, `retryable`, and an `action` of the right `kind` (`open_wallet`, `unlock_wallet`, `retry`, `other_method`, `wait`, `open_browser`); the awaiting-signature reassurance ("free, no funds move") and the hand-off texts are step messages that live in `flow.ts` constants, not codes. Create `errors.ts` with `normalizeWalletError(input: unknown, ctx: { step: "connecting" | "handoff" | "signing" | "verifying"; online: boolean }): AuthErrorCode` following the order of D-14, handling non-Error throwables (strings, plain objects with `code` and `message`, WalletConnect `{ code }` shapes, `DOMException` abort) without throwing, and `isUserCancel(code)` (request_rejected and cancelled) so the UI can stay quiet instead of showing an error. Tests (`errors.test.ts`, table driven with `it.each`): every EIP-1193 code in D-14; WalletConnect 5000 and 5100-5104; each fixed auth-js string verbatim; library-load rejection shapes (`ChunkLoadError`, `Failed to fetch dynamically imported module`); offline; timeout step labels; signature shape (accepts `0x` + 130 hex, rejects 132 hex, rejects a Safe-style long signature, rejects missing `0x`); Supabase codes through `supabaseCodes`; unknown input becomes `unexpected`; no input value is ever echoed into the returned code. Do not pin message wording.</action>
  <verify>
    <automated>npx vitest run lib/auth/wallet/errors.test.ts --testTimeout=120000</automated>
  </verify>
  <done>The normalizer maps every code listed in D-14 and falls through to unexpected; typecheck proves every WalletCode has a message; the test file passes.</done>
</task>

<task type="auto">
  <name>Task 3: Registry and open-in-wallet link builders</name>
  <files>lib/auth/wallet/registry.ts, lib/auth/wallet/registry.test.ts, lib/auth/wallet/links.ts, lib/auth/wallet/links.test.ts</files>
  <action>`links.ts`: pure builders. `walletLinkOrigin(raw: string): string` returns `new URL(raw).origin` for https or for http on localhost and 127.0.0.1 only (the e2e build), throws otherwise. `landingUrl(origin, next)` returns `${origin}/login?next=${encodeURIComponent(safeNext(next))}&wallet=1` (reuse `safeNext` from lib/http.ts; an unsafe `next` becomes the default). One builder per template of D-04 taking `{ origin, next, chain }`: MetaMask (target without scheme, appended raw after `/dapp/`), Coinbase `cb_url`, Trust (`coin_id` 60 for ethereum, 501 for solana), Phantom, Solflare and Backpack (`encodeURIComponent` of the full target URL, `ref` = encoded origin), OKX (the inner `okx://wallet/dapp/url?dappUrl=<enc target>` is encoded again as the `deeplink` value, so it is encoded exactly twice). `registry.ts`: typed data `WalletEntry = { id; name; chains: Chain[]; rdns?: string[]; flags?: string[]; link: Partial<Record<Chain, (a: LinkArgs) => string>> | null; monogram: string }`, the two curated orders of D-04 as exported arrays `EVM_ORDER` and `SOLANA_ORDER`, `excluded: { id; name; reason: ExcludedReason }[]` with the typed reasons of D-04 (`ended`, `no_documented_link`, `chain_not_live`, `contract_account`, `nothing_to_link`, `solana_only_unmaintained`), `matchDetected(info)` that maps an announced `rdns` or legacy flags to a registry id for DISPLAY ORDER AND NAME only (never security), and a `registryLinks(chain, origin, next)` selector returning only entries that have a builder, in order. No remote icon URLs anywhere. Tests: for each wallet and chain, parse the produced URL with `new URL` and assert host, path and decoded params (a `next` of `/guides/a b?x=1&y=2` round-trips; `ref` equals the origin; OKX double encoding decodes to `okx://wallet/dapp/url?dappUrl=` plus the landing URL; MetaMask carries no `https://`); default `site.url` yields `www.spectrumweb.co` in every link and never `://spectrumweb.co`; `walletLinkOrigin` rejects `http://example.com`, `javascript:` and accepts loopback; a hostile `next` (`//evil.example`, `/\evil`, a CRLF) falls back to the default path; Rainbow and Zerion exist with `link: null`; Exodus is absent from the curated arrays and present in `excluded` with reason `ended`; every excluded entry has a reason; ids are unique; curated order matches D-04.</action>
  <verify>
    <automated>npx vitest run lib/auth/wallet/registry.test.ts lib/auth/wallet/links.test.ts --testTimeout=120000</automated>
  </verify>
  <done>The builders produce the verified templates for both chains from the canonical origin only, hostile next values cannot change the target, and the registry lists every offered and excluded wallet with typed reasons.</done>
</task>

<task type="auto">
  <name>Task 4: SIWE message and the two sign-in adapters</name>
  <files>lib/auth/wallet/siwe.ts, lib/auth/wallet/siwe.test.ts, lib/auth/wallet/evm.ts, lib/auth/wallet/evm.test.ts, lib/auth/wallet/solana.ts, lib/auth/wallet/solana.test.ts</files>
  <action>`siwe.ts`: `buildSiweMessage({ origin, address, chainId, statement, issuedAt, nonce })` producing exactly the format of auth-js `createSiweMessage` (domain = `new URL(origin).host`, URI = `new URL(origin).href`, address lower-cased after `/^0x[a-fA-F0-9]{40}$/` validation, Version 1, Chain ID, Nonce, Issued At ISO; throws on a statement containing `\n`, a nonce shorter than 8, a non-integer chain id), `newNonce(crypto)` using `crypto.getRandomValues` (alphanumeric, 16 characters; throws a typed error mapped to wallet_env_unsupported when crypto is missing, no Math.random fallback), `toHex(message)` with TextEncoder like auth-js, and `isEoaSignature(sig)` (`/^0x[0-9a-fA-F]{130}$/`). `evm.ts`: `signInEvm({ provider, client, origin, statement, onStep, now })` runs `eth_requestAccounts` (step connecting), reads the chain with `eth_chainId` (parseInt of the hex) only for injected providers (the relay passes `chainId` in), builds the message (step signing), calls `personal_sign` with `[toHex(message), address]`, checks `isEoaSignature` (else throws the typed unsupported-account failure), then `client.auth.signInWithWeb3({ chain: "ethereum", message, signature })` (step verifying), returns `{ error }` unchanged so the caller normalizes. It never sends any method outside `eth_requestAccounts`, `eth_chainId`, `personal_sign`; wrap the provider so a stray call throws in tests. `prepareEvm` / `signPrepared` split the same logic for the relay (message prepared ahead, `personal_sign` called synchronously from the click). `solana.ts`: adapter constructors of D-06 returning an object that satisfies auth-js `SolanaWallet`: `fromWalletStandard(wallet)` (connect via `standard:connect`, then `{ signIn }` wrapper if `solana:signIn` exists, else `{ publicKey: { toBase58 }, signMessage }` over `solana:signMessage` returning the signature bytes), `fromLegacyProvider(provider)` (await `provider.connect()` first; use `signIn` when present, else `publicKey` and `signMessage`), `signInSolana({ wallet, client, origin, statement, onStep })` calling `client.auth.signInWithWeb3({ chain: "solana", statement, wallet, options: { url: origin } })` with `onSigned` fired when the wrapped wallet function resolves, then a best-effort `standard:disconnect` or `provider.disconnect()` in try/catch after success. Tests (injected fake wallets and a fake client, no network): the siwe golden check; an equivalence test that drives a real `GoTrueClient` from `@supabase/auth-js` with an injected `fetch` that records the POST body, a fake EIP-1193 provider, `options.url` and `signInWithEthereum.{issuedAt,nonce,chainId}`, and asserts our `buildSiweMessage` output equals the `message` in the recorded body byte for byte (lower-case address included); a lower-case address even when the provider returns a checksummed one; the provider receives only the allow-listed methods in order; a rejected `eth_requestAccounts` (code 4001) never reaches `personal_sign`; a 132-hex or Safe-style signature fails before the client call; Solana: Phantom-like wallet with `signIn` connects first and passes `signIn`; Solflare-like wallet without `signIn` calls `connect()` before `signMessage` and exposes `publicKey.toBase58()` (the regression for the current bug); Wallet Standard wallet with only `solana:signMessage`; the domain and URI passed to the client equal the canonical origin; `onSigned` fires between the wallet answer and the client resolution.</action>
  <verify>
    <automated>npx vitest run lib/auth/wallet/siwe.test.ts lib/auth/wallet/evm.test.ts lib/auth/wallet/solana.test.ts --testTimeout=120000</automated>
  </verify>
  <done>One EVM sign path and the Solana adapters are signature-only, connect before signing, use the canonical origin and a lower-case Ethereum address, and match the auth-js reference message.</done>
</task>

<task type="auto">
  <name>Task 5: Detection of injected and in-wallet providers</name>
  <files>lib/auth/wallet/detect.ts, lib/auth/wallet/detect.test.ts</files>
  <action>`detect.ts` is the only importer of `@wallet-standard/app`. Types: `DetectedWallet = { key: string; name: string; chain: Chain; source: "eip6963" | "legacy" | "wallet-standard" | "window"; registryId: string | null; icon: string | null; provider: unknown }`. `watchWallets(win: WalletWindow, onChange: (list: DetectedWallet[]) => void): () => void` subscribes to `eip6963:announceProvider` BEFORE dispatching `eip6963:requestProvider`, reads `window.ethereum.providers` and `window.ethereum` and the vendor globals of D-07, reads `getWallets().get()` and `.on("register")` for Wallet Standard wallets whose chains include a `solana:` chain and whose features include `standard:connect` and (`solana:signIn` or `solana:signMessage`), falls back to `window.phantom.solana`, `window.solana`, `window.solflare`, `window.backpack`, `window.braveSolana`, `window.okxwallet.solana`, `window.trustwallet.solana`, dedupes by provider identity and lets a Wallet Standard wallet win over a legacy global with the same registry id, orders by the curated arrays (detected unknown wallets after the curated ones, alphabetical), and returns an unsubscribe that removes every listener. Move the name logic of the current `evmName` here (MetaMask without Brave, Coinbase, Brave, Phantom, Rabby, Trust, `providerName`, fallback). `sanitizeIcon(value)` accepts only `data:image/(png|jpeg|webp|svg+xml)` under 20 KB. `walletBrowserAction(env, list)` returns the single wallet for the one-action state when `env.walletBrowser` is set or exactly one wallet is detected, else null. Every access to `win` is in try/catch (hostile or throwing getters must not break the panel). Tests with a mock `win` (EventTarget, plain objects) and a mock Wallet Standard registry: zero wallets; one `window.ethereum` only; several EIP-6963 announcements with duplicates; `ethereum.providers` array; announce arriving after subscription; Phantom with `signIn`; Solflare legacy without `signIn`; Wallet Standard and legacy duplicate of the same wallet (one entry, standard wins); a `solana:` wallet without connect is ignored; a throwing `window.ethereum` getter; an icon that is `javascript:` or oversized is dropped; unsubscribe removes the listeners; order follows the curated arrays; an announced rdns never changes anything but name and order.</action>
  <verify>
    <automated>npx vitest run lib/auth/wallet/detect.test.ts --testTimeout=120000</automated>
  </verify>
  <done>Detection returns the merged, deduplicated, ordered list for both chains from injected providers, survives hostile windows, and cleans up its listeners.</done>
</task>

<task type="auto">
  <name>Task 6: Flow state machine, timers and persisted resume</name>
  <files>lib/auth/wallet/flow.ts, lib/auth/wallet/flow.test.ts</files>
  <action>Pure reducer `reduceWallet(state, event)` over the steps of D-13 (`detecting`, `nothing`, `choose`, `connecting`, `handoff`, `signing`, `resuming`, `verifying`, `done`, `failed`) with events `detected(list)`, `pick(wallet)`, `connected`, `handoff_started`, `app_didnt_open`, `signed`, `verified`, `visible`, `hidden`, `timeout(step)`, `fail(code)`, `cancel`, `reset`, `resume(record)`. Export the timer constants `CONNECT_TIMEOUT_MS = 90_000`, `HANDOFF_TIMEOUT_MS = 120_000`, `SIGN_TIMEOUT_MS = 90_000`, `APP_DIDNT_OPEN_MS = 2_000`, `PREPARED_MESSAGE_MAX_AGE_MS = 240_000`, the step-message keys (text lives next to the constants), `toAuthPhase(step)` per D-13, `isBusyStep(step)`, and `shouldAutoStart({ autoOpen, list, resumed, signedIn })` per D-08. Persistence glue with injected storage and clock through core `pending.ts` (`savePending/loadPending/clearPending`): `persistStep(step, walletId, chain)` stores only the allow-listed data of D-15 with expiry at most 10 minutes; `resumeFrom(loadResult, list)` returns the resume event or a clean-restart event (expired or corrupt record cleared, restart message shown once). `appDidntOpen(visibility, elapsedMs)` is true only when the page stayed visible for `APP_DIDNT_OPEN_MS` after the link tap. Tests (fake timers where needed, no DOM): every legal transition, every illegal event ignored, each timeout lands on the right failure code (connection_timeout), cancel from each busy step, `visible` after `hidden` during hand-off yields the resume path, the pending record never contains an address, signature, nonce or message (assert on the serialized storage), expired and corrupt records both end in a clean idle state with the restart message once, `toAuthPhase` is total, `shouldAutoStart` truth table (no provider, provider and autoOpen, resumed, already signed in).</action>
  <verify>
    <automated>npx vitest run lib/auth/wallet/flow.test.ts --testTimeout=120000</automated>
  </verify>
  <done>The reducer is total and table-tested, timers and the 2 s hand-off hint are constants the component only schedules, and the persisted record holds nothing sensitive.</done>
</task>

<task type="auto">
  <name>Task 7: Lazy relay loader</name>
  <files>lib/auth/wallet/relay.ts, lib/auth/wallet/relay.test.ts</files>
  <action>`relay.ts` is the only file that references `@reown/appkit` and only through a dynamic `import()` held behind an injectable `importer` parameter (default is the real import). API: `relayConfigured(env)` (true only for a non-empty `NEXT_PUBLIC_REOWN_PROJECT_ID`; the same flag as core `methods.relay`), `loadRelay(deps: { importer; projectId; origin; statement; theme: Record<string, string>; storage }): Promise<Relay>` where `Relay = { open(): void; onAccount(cb: (a: { address: string; chainId: number } | null) => void): () => void; prepare(a): { message: string; preparedAt: number }; signPrepared(prepared): Promise<string>; disconnect(): Promise<void> }`. Built from the spike results written at the top of docs/auth/wallets.md: `createAppKit` options with `metadata.url` and `redirect.universal` per D-10, features off, `themeVariables` from `theme`, EVM network only unless the spike enabled Solana. The chain id is parsed from the CAIP address, never requested over the relay. `signPrepared` calls `personal_sign` on the AppKit wallet provider synchronously (no `await` before the provider call) and validates with `isEoaSignature`. `loadRelay` rejects with a typed library failure when the importer rejects or the module shape is wrong, and clears its cached promise so a retry can succeed. `clearRelayStorage(storage)` removes the key prefixes found in the spike (at least `wc@2:`, `@appkit`, `W3M_`, `WALLETCONNECT_DEEPLINK_CHOICE`) and nothing else, each in try/catch. Tests with an injected AppKit stub (no network, no real library): `relayConfigured` for empty, whitespace and set; a rejected importer maps to wallet_library_failed through the normalizer and a second call retries; the stub's account callback delivers a lower-case address and the chain id parsed from `eip155:<id>:<address>`; `prepare` uses the canonical origin and a lower-case address; the prepared message age check rebuilds after `PREPARED_MESSAGE_MAX_AGE_MS`; `signPrepared` issues the provider call in the same tick (assert with a stub that records call order against a microtask marker); a wrong-shape signature fails as unsupported_account; `disconnect` followed by `clearRelayStorage` removes only the listed prefixes from a fake storage holding unrelated keys; the module never reads or writes `window` at import time.</action>
  <verify>
    <automated>npx vitest run lib/auth/wallet/relay.test.ts --testTimeout=120000; rg -n "from \"@reown|require\(\"@reown" lib components app</automated>
  </verify>
  <done>The relay API is an injectable lazy loader, a load failure is typed and retryable, and the only reference to @reown in the app is a dynamic import in relay.ts.</done>
</task>

<task type="auto">
  <name>Task 8: Picker UI, styles and the content deletion</name>
  <files>components/auth/wallet/WalletPanel.tsx, components/auth/wallet/WalletPicker.tsx, components/auth/wallet/WalletList.tsx, components/auth/wallet/WalletRelay.tsx, components/auth/wallet/wallet.css, lib/content.ts</files>
  <action>Read the `WalletPanel.tsx` phase 53 left (props, the `use-auth-flow` handle, how `SignIn.tsx` mounts it) and keep its public props, adding only `autoOpen?: boolean`. `WalletPanel.tsx` (client, tiny): `next/dynamic` import of `WalletPicker` with a minimal loading state, renders nothing wallet-related itself, so the initial login chunks carry none of it (D-17). `WalletList.tsx`: exports `WalletLinks({ chain, next })`, a hook-free component (no "use client") that renders the registry anchors of Task 3 as plain `<a href>` elements with `rel="noopener noreferrer"`, visible wallet names, 44 px targets, origin from `site.url` via `walletLinkOrigin`, and a short hint that the link opens this page inside the wallet app and that you will sign in there; it also renders the detected-wallet buttons given as props. `WalletPicker.tsx` (client): owns `watchWallets`, the reducer, the timers, `persistStep`/`resumeFrom` and the dialog of D-16 (role, aria-modal, aria-labelledby, focus trap that cycles Tab and Shift+Tab, Escape closes, focus returns to the element focused at open, scroll lock restored in the cleanup, `pageshow` and `visibilitychange` listeners removed in the cleanup, its own `role="status"` live region, chain segment control using `auth.methods.ethereum` and `auth.methods.solana`, sections: detected wallets, "open in" links, "Other wallets" only when `relayConfigured`). On a detected wallet it calls `signInEvm` or `signInSolana`, reports through the flow handle (`begin("wallet")`, `fail(failure(normalizeWalletError(...), "wallet"))`, `succeed()`), ignores user cancel quietly (`isUserCancel`), and on success calls `window.location.assign(next)` exactly as before. States render the distinct texts of D-13 with the right actions: nothing detected (install, open in wallet links, Other wallets; the Brave note only for Brave), connecting (cancel), hand-off (waiting for the wallet, "App didn't open" after 2 s with open again and cancel), awaiting signature (reassurance), resuming, verifying; with a wallet browser or one detected wallet and `autoOpen` it skips the dialog and shows one "Continue with <wallet>" button (`shouldAutoStart`). Icons render only through `sanitizeIcon` as `<img alt="">`, else a registry monogram. `WalletRelay.tsx` (client, imported lazily by the picker): the two-tap flow of D-11 (tap 1 `loadRelay` then `open()`, account arrives, message prepared and the "Sign in" button enabled, tap 2 `signPrepared` then `signInWithWeb3({ chain: "ethereum", message, signature })`), the 4-minute rebuild timer, the `visibilitychange` re-check with "Sign in again" and "return to the site" text, `disconnect` plus `clearRelayStorage` after success, `wallet_library_failed` shown inside the picker without disabling anything else. `wallet.css` (imported by WalletPanel or WalletPicker with `import "./wallet.css"`, classes prefixed `wallet-`, no edit to app/members.css or app/globals.css): bottom sheet at 320 to 480 px, `max-height: 90vh` then `dvh` under `@supports (height: 1dvh)`, `min-width: 0` on grid and flex children, `overflow-wrap: anywhere` on names, 44 px targets, 16 px text for any input, AA contrast with the existing tokens, `prefers-reduced-motion: reduce` removes transitions, `env(safe-area-inset-bottom)` padding, dialog z-index above the header and below `.swc-toasts`. `lib/content.ts`: delete `states.noWallet` (the only edit) and confirm with `rg` that nothing else references it. No `any`, no dead code, comments only for why.</action>
  <verify>
    <automated>npx tsc --noEmit -p . 2>&1 | rg "components/auth/wallet|lib/auth/wallet|lib/content.ts"; rg -n "noWallet|No wallet found in this browser" lib components app</automated>
  </verify>
  <done>No type error in the wallet files, no reference to the deleted copy remains in lib, components or app, the shell imports the picker dynamically, and the relay is only reachable after the user taps Other wallets.</done>
</task>

<task type="auto">
  <name>Task 9: Playwright guard, login spec cleanup, bundle measurement and the wallets doc</name>
  <files>e2e/auth-wallet.spec.ts, e2e/login.spec.ts, docs/auth/wallets.md</files>
  <action>Run Playwright ONLY in a private snapshot (facts.md section 5) with a unique port in 3490-3599, `nice -n 10`, generous timeouts, against the phase 53 fake Supabase and the e2e build (NEXT_PUBLIC_REOWN_PROJECT_ID unset). In `e2e/login.spec.ts` delete exactly the two test blocks found with `rg -n wallet e2e/login.spec.ts` (the no-wallet hint and the single Ethereum button posting the grant) and nothing else. `e2e/auth-wallet.spec.ts`, describes at 320x640 and at 390x844 (`isMobile`, `hasTouch`), mock providers through `page.addInitScript` registered before navigation, helper functions inside the file: (1) no provider: tap the wallet key, the dialog opens, the deep-link anchors for MetaMask, Coinbase Wallet, Trust, Phantom, Solflare, Backpack and OKX are present with hrefs whose host, path and decoded params match the verified templates and the canonical origin, wallet names are visible text, and the text matches neither `/not logged into any wallets/i` nor `/No wallet found in this browser/i`; "Other wallets" is absent. (2) Keyboard: Tab and Shift+Tab stay inside the dialog, Escape closes it, focus returns to the key that opened it, every interactive element is at least 44 px high and no element rect passes the viewport width (compare rects like e2e/mobile-fit.spec.ts, because html and body clip overflow). (3) Reduced motion (`page.emulateMedia({ reducedMotion: "reduce" })`): the dialog and its children have zero transition and animation duration. (4) Injected EVM: a mock `window.ethereum` recording every `request` method; picking it POSTs `/auth/v1/token?grant_type=web3` with chain ethereum, a message containing the canonical host from `site.url`, the `auth.statement` text and a lower-case address (checksummed address from the mock), a signature of 132 characters, and the recorded methods are a subset of `eth_requestAccounts`, `eth_chainId`, `personal_sign` (no switch, no send). (5) Two EIP-6963 announcements are both listed by name. (6) Injected Solana: a Wallet Standard mock registered through the `wallet-standard:register-wallet` handshake with `solana:signIn` posts the grant with chain solana; a legacy `window.solflare` without `signIn` records `connect` before `signMessage` and posts the grant. (7) Wallet browser: with `test.use({ userAgent: <MetaMaskMobile UA> })` and an injected provider, the panel shows one "Continue with MetaMask" action and no picker. (8) Errors: a mock that rejects with code 4001 shows a quiet, retryable state (no error text), a mock rejecting -32002 shows the pending state with an action, and a mock returning a 66-byte signature shows the unsupported-account state. (9) Bundle: collect the script responses before tapping the wallet key and assert none contains `eip6963:announceProvider`; after the tap assert one does; record the total gzip size of the initial scripts (log, no assertion). (10) Hermetic: no request leaves for a host other than 127.0.0.1. `docs/auth/wallets.md` (keep the Task 1 sections): the wallet matrix with link templates and read dates, the excluded wallets and reasons, the flow and error table, the canonical-origin rule and its preview-host limitation, the lower-case-address rule and why, the AppKit CSP host list and a note that no CSP is set today, the bundle measurement (login route first-load JS before and after from the private snapshot's build, the picker chunk and the relay entry and lazy chunk sizes), the smart-contract-wallet bridge note (Next route with `admin.createUser`, `generateLink(magiclink)`, `verifyOtp(token_hash)`, a server nonce table and a merge policy; never mint a JWT), the owner steps and pending-user device checks from the CONTEXT, and the hand-offs to phase 57 (`autoOpen`, `WalletLinks` in server markup, one page-level live region, `.env.example` and AUTH-SETUP entries for `NEXT_PUBLIC_REOWN_PROJECT_ID`, docs index). Record the exact Playwright command and timings for the SUMMARY.</action>
  <verify>
    <automated>npm run test:e2e -- e2e/auth-wallet.spec.ts e2e/login.spec.ts (run in the private snapshot with its own port, not in the shared tree)</automated>
  </verify>
  <done>The spec passes at 320 and 390 px against the fake Supabase, proves no wallet code in the initial scripts, covers keyboard, reduced motion, both chains, the wallet-browser action and the error states, and the doc carries the measurements, the owner steps and the device checklist.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Link target (our server-rendered anchors → wallet app deep-link hosts) | We choose the destination URL; the wallet vendor's universal-link host receives it |
| Browser page → injected provider (extensions, in-app wallet browsers) | Any extension can claim any name, rdns or icon; EIP-6963 data is untrusted display input |
| Browser → WalletConnect relay (api.web3modal.org, relay.walletconnect.org and the other AppKit hosts) | A third-party service loaded lazily; receives the public project id, the page metadata and relay traffic |
| Browser → Supabase `/auth/v1/token?grant_type=web3` | The signed message and signature cross to GoTrue; it verifies EOAs only and checks the 10-minute window and the domain and URI allow-list |
| Browser storage (pending flow, WalletConnect keys) → later page loads | Persisted state is readable by any script on the origin |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-55-01 | Spoofing | A crafted `next` or origin turns an open-in-wallet link into a redirect to another site or a phishing page | high | mitigate | Link origin only from `walletLinkOrigin(site.url)` (https or loopback), `next` only through `safeNext`; tests with hostile `next` values (`//evil.example`, backslash, CRLF) and non-https origins |
| T-55-02 | Tampering | A message with a different domain or URI is signed and replayed elsewhere; GoTrue has no server nonce so a captured message is replayable for 10 minutes | medium | mitigate | Domain and URI fixed to the canonical origin, fresh `Issued At`, random nonce, prepared message rebuilt after 4 minutes, signature never logged or persisted; residual replay window accepted and documented (recon-rd), bridge with a server nonce table documented for later |
| T-55-03 | Spoofing | A hostile extension claims a trusted rdns, name or icon in EIP-6963 | low | mitigate | rdns and flags used for display order and name only; icons rendered only as sanitized `data:image` URIs under 20 KB through `<img>`; the user still approves the signature inside their own wallet |
| T-55-04 | Elevation of privilege | The sign-in request is turned into a transaction, approval or chain switch | high | mitigate | One sign path whose provider wrapper throws on any method outside `eth_requestAccounts`, `eth_chainId`, `personal_sign` (unit and Playwright assertions); an rg check bans transaction and switch methods in `lib/auth` and `components/auth` |
| T-55-05 | Spoofing | Address casing creates a second Supabase user for the same wallet (`provider_id` keeps the address as written) | medium | mitigate | Lower-case on every EVM path (injected and relay) and an auth-js equivalence test; the project has 0 web3 identities today so the convention is free (recon-rd) |
| T-55-06 | Information disclosure | The relay sends traffic to third-party hosts and loads a licensed library; metadata and project id are exposed | medium | mitigate | Lazy dynamic import on tap only, hidden until the project id is set, analytics and extras off, hosts documented for a future CSP, the project id is public by design and restricted to our domains by the owner, Community License obligations recorded |
| T-55-07 | Information disclosure | Addresses, signatures, nonces or messages leak into logs, the pending record or telemetry | medium | mitigate | Pending record allow-list of `{ step, walletId, chain }`, a test asserts the serialized storage holds none of them; telemetry goes only through core `reportAuthEvent` and `authLog`, which redact tokens, addresses and phones; WalletConnect keys cleared after verification |
| T-55-08 | Denial of service | `rate_limit_web3` is 30 per 5 minutes per IP and many mobile users share a carrier IP; the relay or a retry loop could burn the budget | low | accept | No probing of the web3 endpoint from the client, one grant per user action, retries only on tap; the owner can review the limit (owner action 2); monitor after launch |
| T-55-09 | Tampering | A new dependency introduces a vulnerable or malicious package, or a build break (Turbopack and WalletConnect `pino`) | medium | mitigate | `npm audit --omit=dev` before and after with no new high or critical, justification table, only the chosen packages in the lockfile diff, dynamic import only, a Turbopack build in the spike and again on a Vercel preview (owner or orchestrator) |
| T-55-10 | Denial of service | A phone that cannot hydrate or a library that fails to load leaves the user stuck | low | mitigate | Anchors are plain `<a>` and exported for server markup (`WalletLinks`), the relay failure is contained (wallet_library_failed, other methods untouched), the page never depends on the relay for first paint |
| T-55-11 | Repudiation | Contract and passkey wallet users cannot sign in and do not know why | low | mitigate | Signature-shape check returns the clear `unsupported_account` code with a next action (use another wallet or another method) |

</threat_model>

<verification>
Run once after the tasks land and after phase 53 (and phases 54 and 56 for the integrated tree). The Playwright and build steps run in a PRIVATE snapshot with their own port in 3490-3599, never in the shared tree:
- `npx vitest run lib/auth/wallet --testTimeout=120000`
- `npx tsc --noEmit` (errors in files owned by other phases are not this plan's)
- `npm audit --omit=dev` compared with the before-run of Task 1
- `npm run test:e2e -- e2e/auth-wallet.spec.ts e2e/login.spec.ts` (private snapshot; fake Supabase on 3481 started by the config)
- `rg -n "noWallet|No wallet found in this browser|not logged into any wallets" lib components app` returns nothing (the e2e spec holds the only absence regexps)
- `rg -n "wallet_switchEthereumChain|wallet_addEthereumChain|eth_sendTransaction|eth_sendRawTransaction|signTransaction|signAllTransactions" lib/auth components/auth` returns nothing
- `rg -n "@reown|@wallet-standard" components lib app` shows `@reown` only as a dynamic import in lib/auth/wallet/relay.ts and `@wallet-standard/app` only in lib/auth/wallet/detect.ts
- `rg -n "as any|: any\b" lib/auth/wallet components/auth/wallet` returns nothing
- Bundle: login route first-load JS before and after recorded in docs/auth/wallets.md (budget: shell no more than 2 KB gzip), plus the picker chunk and the relay entry and lazy chunk sizes; a Turbopack production build in the private snapshot succeeds
- Pending-user device checks from the CONTEXT are listed in docs/auth/wallets.md and are NOT claimed as done
</verification>

<success_criteria>
AWL-01 through AWL-08 are met. The curated registry builds the verified open-in-wallet links from the canonical origin and lists excluded wallets with reasons. Injected, in-wallet and relay paths sign a message only through Supabase signInWithWeb3 for both chains, with the Solana connect-before-sign bug fixed and a contract wallet failing with a clear code. The picker shows distinct states and errors, resumes after a reload, and is operable by keyboard and screen reader at 320 px. No wallet code is in the initial /login JavaScript, sizes are recorded, every dependency is justified and audited, and a library load failure leaves every other method usable. What remains is only what needs a phone or the owner's Reown project id, recorded as pending-user checks.
</success_criteria>

<output>
Create `.planning/phases/aimee-55-wallet-signin-mobile/aimee-55-01-SUMMARY.md` when done. Include: the spike table and the chosen route, the Solana-over-relay decision, the Playwright command and timings, the bundle before and after, any CORE-DELTA requests, the decisions the spec left open, and the hand-offs to phase 57.
</output>
