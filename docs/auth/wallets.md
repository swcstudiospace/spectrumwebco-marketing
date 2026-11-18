# Wallet sign-in on mobile (phase 55)

Status: all three layers are built and verified hermetically (fake Supabase, injected wallets, a blocked relay) and once against the real WalletConnect network with a simulated wallet. **Nothing is verified on a phone**: see "Unverified on device". The "Other wallets" button stays hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set.

## How it works

1. **Layer 0, links.** Server-renderable anchors (`WalletLinks` in `components/auth/wallet/WalletList.tsx`) open this login page inside the wallet app's own browser, where the wallet injects a provider. They are built from the canonical origin only.
2. **Layer 1, injected providers.** `lib/auth/wallet/detect.ts` merges EIP-6963, `window.ethereum.providers`, `window.ethereum` and the Trust/OKX globals for Ethereum, and Wallet Standard (`@wallet-standard/app`) plus the Phantom/Solflare/Backpack/Brave/OKX/Trust globals for Solana. Inside a wallet browser the picker shows one "Continue with <wallet>" action.
3. **Layer 2, relay.** A lazy WalletConnect catch-all ("Other wallets", Ethereum only), hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set. See "Relay".

Sign-in is signature-only and goes through Supabase `signInWithWeb3`; Convex is unchanged. No Edge Function, no custom session minting.

- Ethereum: `eth_requestAccounts`, `eth_chainId`, one `personal_sign` of an EIP-4361 message built in `siwe.ts`, then `signInWithWeb3({ chain, message, signature })`. `guardProvider` in `evm.ts` rejects every other method (no transaction, approval, spender, value or chain switch). A signature that is not `0x` + 130 hex (a contract wallet) fails as `unsupported_account` before any round trip.
- Solana: the wallet is **connected before** it signs (the old panel handed Solflare/Backpack/Brave to auth-js unconnected, so `publicKey.toBase58()` failed); auth-js then builds the SIWS message.

### Canonical origin

Every link, and the message `domain` and `URI`, use `site.url` (`https://www.spectrumweb.co`, honouring `NEXT_PUBLIC_SITE_URL`), never the apex or a preview host. GoTrue requires `URI.host == domain` and both on the redirect allow-list; Phantom rejects a mismatched SIWS domain. Known limitation: on a Vercel preview host a wallet may warn or reject the mismatch; wallet sign-in is verified on the canonical host only. `walletLinkOrigin` accepts https, plus http on localhost/127.0.0.1 for a local `NEXT_PUBLIC_SITE_URL`; only its unit tests exercise the loopback branch, because no e2e build sets that variable.

### Lower-case Ethereum address

The address is lower-cased in the SIWE message on every path, exactly as `@supabase/auth-js` does (`getAddress`). GoTrue stores `provider_id = web3:ethereum:<address as written>`, so a checksummed address on one path would create a second user for one wallet. `siwe.test.ts` posts through a real `GoTrueClient` with an injected `fetch` and compares the message byte for byte.

### Known limitation: replay window

A signed wallet message can be replayed for about ten minutes. GoTrue (supabase/auth `internal/api/web3.go`) has **no server nonce**: the random 16-character nonce in our SIWE message is never checked, and Solana messages built by auth-js carry no nonce at all. What GoTrue does check is that `Issued At` is within plus or minus `MaximumValidityDuration` (ten minutes) of its own clock. Anyone who obtains a signed message and its signature can post them to `/auth/v1/token?grant_type=web3` inside that window and be signed in as that wallet. Capturing one needs either a phishing page that asks the wallet to sign this exact message, or access to the visitor's traffic.

- **Why a phishing page can ask for it.** The message domain is always the canonical host (`www.spectrumweb.co`, see "Canonical origin"), never the host the visitor is on, so a copy of the page elsewhere can request a byte-identical message. A wallet that compares the SIWE domain with the origin that is asking (MetaMask-class wallets for SIWE, Phantom for SIWS) warns or refuses; wallets that do not compare them show a normal-looking request.
- **Why this is accepted.** Binding the message to the canonical domain is what lets a wallet notice a mismatch at all (the cost is the preview-host warning above). A real fix needs server state, which Supabase's `web3` grant does not offer, and nothing sensitive is signed: no transaction, approval or spend is possible, only a sign-in.
- **No `Expiration Time` is added on purpose.** GoTrue enforces an Ethereum `Expiration Time` only together with `Not Before`, so it would not shorten the window, and a short expiry measured on a phone whose clock is wrong would make skewed clocks fail more. See the comment in `siwe.ts`.
- **Clock skew on old phones.** Because `Issued At` is the phone's own time, a phone whose date or time is more than ten minutes out is refused by GoTrue ("Ethereum message was issued too long ago" or "... too far in the future", an OAuth `invalid_grant`, the same wording for Solana). The normalizer maps exactly those two to `device_clock_off` (only while verifying), and the message asks the visitor to check that the date and time are set automatically, then try again.
- **The future fix** is the server-nonce bridge described in [architecture.md](./architecture.md#why-there-is-no-edge-function-and-what-a-bridge-would-be) and, for smart-contract wallets, "If smart-contract wallets are ever needed" below: a Next route that verifies the signature and a server nonce consumed atomically in a table, then signs the user in through `admin.generateLink` and `verifyOtp`. Documented, not built.

## Wallet matrix (links read 2026-10-28; none verified on a device)

| Wallet | Chains | Link template (`<enc>` = `encodeURIComponent`, target = `/login?next=<safe>&wallet=1`) |
|---|---|---|
| MetaMask | Ethereum | `https://link.metamask.io/dapp/<target without scheme>` |
| Coinbase Wallet | Ethereum | `https://go.cb-w.com/dapp?cb_url=<enc target>` |
| Trust Wallet | Ethereum (`coin_id=60`), Solana (`501`, SLIP-44, not exercised) | `https://link.trustwallet.com/open_url?coin_id=<id>&url=<enc target>` |
| OKX Wallet | Ethereum, Solana | `https://web3.okx.com/download?deeplink=<enc okx://wallet/dapp/url?dappUrl=<enc target>>` (encoded twice) |
| Phantom | Solana | `https://phantom.com/ul/browse/<enc target>?ref=<enc origin>` |
| Solflare | Solana | `https://solflare.com/ul/v1/browse/<enc target>?ref=<enc origin>` |
| Backpack | Solana | `https://backpack.app/ul/v1/browse/<enc target>?ref=<enc origin>` |
| Rainbow, Zerion | Ethereum | no documented link: named when detected inside their own browser, otherwise via the relay |

`next` always goes through `safeNext`. Excluded (`excluded[]` in `registry.ts`): Exodus (`ended`), Rabby (`no_documented_link`), Glow (`solana_only_unmaintained`), Ledger on Solana (`chain_not_live`), Safe and Base Account (`contract_account`), Brave Wallet as a link (`nothing_to_link`; it is detected when injected).

### Unverified on device

Whether the classic Coinbase dapp browser survived the 2026 rebrand; Trust on iOS `open_url` and the Trust Solana coin id; Backpack `/ul/v1/browse/` versus `/ul/browse/`; the OKX universal link (its doc page 404ed for the researcher); Samsung Internet everywhere; iOS return-to-Safari after a wallet app. Phantom injects only on https/localhost and the link must be tapped, not pasted.

## Flow and errors

States (`lib/auth/wallet/flow.ts`): detecting, nothing, choose, connecting (90 s), handoff (120 s, "didn't open" hint after 2 s of the page staying visible), signing (90 s, "free, no funds move"), resuming, verifying, done, failed. A reload during hand-off resumes from `auth.flow.v1` (data: step, wallet id, chain only; never an address, nonce, message or signature) or restarts with a notice if the record expired or is unreadable.

One normalizer (`errors.ts`): library load failures, offline, our own typed failures, EIP-1193 `4001/4100/4200/-32002`, WalletConnect `5000-5003` (rejected) and `5100-5104` (unsupported), the fixed auth-js strings, GoTrue's two clock-window rejections (`device_clock_off`, see "Known limitation: replay window"), then the shared Supabase table. `request_rejected` is quiet: the sheet returns to the list. The GoTrue codes `web3_provider_disabled` and `web3_unsupported_chain` are from supabase/auth `errorcode.go`; they are not in the auth-js `ErrorCode` union.

## Dependencies

| Package | Licence | Cost | Lazy point | Maintenance (npm registry, queried 2026-11-04) |
|---|---|---|---|---|
| `@wallet-standard/app` 1.1.1 (+ `@wallet-standard/base`) | Apache-2.0 | about 0.9 KB gzip; `engines.node >=22` (check the Vercel Node version) | imported only by `detect.ts`, so it is in the picker chunk, not the first `/login` JavaScript | pinned 1.1.1 published 2026-06-03 (both packages), 3 maintainers each |
| `@reown/appkit` **1.8.24** and `@reown/appkit-universal-connector` **1.8.24** | Reown Community License (see Licence) | 226 lockfile package entries added by 4e1f2e0 and none removed (659 at 301b2d3 and 885 at 4e1f2e0, historical, measured 2026-11-04; 891 at 7556383, the last commit on `main` to change `package-lock.json`, and still 891 at 3f3e5ff, counted 2026-11-18 with `Object.keys(lock.packages).length`, which counts the root `""` entry, so 890 installed packages; the six added after 4e1f2e0 are the `happy-dom` entries, see its row); 4e1f2e0 also bumps root zod 4.1.12 to 4.6.7 and changes the dev flag on 25 existing entries; lazy payload in "Bundle" | the one `import("@reown/appkit-universal-connector")` in `lib/auth/wallet/relay.ts`, run when "Other wallets" is tapped | pinned 1.8.24 published 2026-09-16 (both), 2 maintainers each |
| `@supabase/auth-js` **2.117.2** (devDependency) | MIT | none at runtime: the same release already ships through `@supabase/supabase-js` ^2.117.2, which requires exactly 2.117.2 | test files only: `GoTrueClient` in `lib/auth/wallet/{evm,siwe,solana}.test.ts`; no production file imports it | pinned 2.117.2 published 2026-09-25, 2 maintainers |
| `happy-dom` **21.0.4** (devDependency, `^21.0.4`), added in 7556383 | MIT | none shipped: devDependency only. Six lockfile entries (`happy-dom`, its nested `entities` 7.0.1, `@types/ws`, `@types/whatwg-mimetype`, `whatwg-mimetype`, `buffer-image-size`) | not applicable: never in the app bundle. Purpose: DOM tests for `ListingGrid` (`components/listing/ListingGrid.dom.test.tsx`, added in 7556383) and `WalletPanel` (`components/auth/wallet/WalletPanel.dom.test.tsx`, added in 7469606). Each file loads it through `// @vitest-environment happy-dom` on its first line; no other test file uses it | locked at 21.0.4, published 2026-10-20, 1 maintainer, `engines.node >=20.0.0` (npm registry, queried 2026-11-15) |

Both Reown packages are pinned **exactly** (no caret): the connector depends on exactly `@reown/appkit` 1.8.24, and a caret on either would let the two drift apart. Apart from `@wallet-standard/app`, and the `@supabase/auth-js` and `happy-dom` devDependencies in the table, nothing else was added: no ethers, wagmi, viem adapter or Solana adapter (viem, `@walletconnect/universal-provider` 2.23.7 and the rest come in as the connector's own dependencies). `next.config.ts` has one addition for the wallet lane, the `env` define that makes the Reown import droppable (see "Build gate"); this route needs no `turbopack.resolveAlias` (the adapter routes need 20 `@x402/*` aliases). npm 11 skipped the install scripts of four packages (`@reown/appkit`'s `postinstall` is a local version check with no network call); builds and the live run work without them.

`@supabase/auth-js` is a devDependency pinned exactly to 2.117.2, the version that `@supabase/supabase-js` 2.117.2 requires (`package-lock.json`). No production file imports it. Three wallet test files use a real `GoTrueClient` from it: `siwe.test.ts` requires our SIWE message to match the one auth-js posts byte for byte, `evm.test.ts` checks that the message and signature reach auth-js unchanged, and `solana.test.ts` runs the sign-in through auth-js with an injected fetch. It is a devDependency because the runtime copy already arrives through `@supabase/supabase-js`, and the exact pin keeps the test reference on the release production runs.

### Supply chain (`npm audit --omit=dev`, 2026-10-28)

| | low | moderate | high | critical | high or critical packages |
|---|---|---|---|---|---|
| Before the install (the repo as found) | 4 | 0 | 3 | 1 | `next`, `sharp`, `undici`, `zod` |
| After installing the two Reown packages | 4 | 0 | 13 | 1 | the four above plus `@reown/appkit`, `-controllers`, `-pay`, `-scaffold-ui`, `-ui`, `-universal-connector`, `-utils`, `-wallet`, `@coinbase/cdp-sdk`, `abitype` |
| After `npm update zod` (root zod 4.1.12 to 4.6.7) | 4 | 0 | 13 | 1 | unchanged: `zod` is still listed, now only through the two nested 3.x copies (the root copy is clear) |
| Re-run on the current lockfile (2026-11-03, `npm audit --omit=dev`) | 4 | 0 | 11 | 0 | every listed package is on the 2026-10-28 list: `@coinbase/cdp-sdk`, the eight `@reown/appkit*` packages, `abitype` and `zod`. `next`, `sharp` and `undici` no longer appear, and `@supabase/auth-js` has no entry. |

- **No new advisory id.** Every added high package is flagged only through GHSA-mrhx-c7xc-m3w5 (zod "can exhaust memory while validating oversized constrained collections", CWE-770, range `<4.6.6`), which the repo's own zod already carried. `@reown/appkit-wallet` pins `zod` 3.22.4 exactly and `@coinbase/cdp-sdk` needs `^3.25.76`, so no bump of ours reaches them. npm reports `fixAvailable: false` for `zod` and `@reown/appkit`, and `true` for `@reown/appkit-scaffold-ui` (checked 2026-11-15 with `npm audit --omit=dev --json`: high, `fixAvailable: true`, no target version given), `@coinbase/cdp-sdk` and `abitype`; the last two are flagged only through `zod`. We have not run `npm audit fix`, because it would change dependencies. The advisory is only fixed in zod 4.6.6 and later.
- **Accepted risk, no `overrides` entry.** An override would move a nested dependency across a major version (3 to 4) under code we do not own, and would have to be shown to build and run through the whole flow again; it was not tried. The advisory needs oversized attacker-controlled collections; the nested zod only validates messages inside the visitor's own tab, and `@reown/appkit-wallet`'s schemas belong to the email and social wallet frame we switch off. Revisit if Reown releases a build on zod 4.
- **Direct zod.** `npm update zod` moved the root version within the existing `^4.1.12` range (the range itself is unchanged), clearing the advisory for our own code (`/api/auth/event`, `lib/auth/core/pending.ts`). `npm ls zod` shows one root version (4.6.7) plus the two nested 3.x copies above. The whole vitest suite result is in the phase report.
- **`next` was 16.3.6 when this was recorded on 2026-10-28, and that day's advisory database flagged it** (for example the image-optimisation and `use cache` RCE advisories, fixed in later 16.3 and 16.4 releases). `package.json:37` now pins `next` 16.4.3, and the 2026-11-03 audit has no `next` entry, so this follow-up is closed.

### Licence

`@reown/*` ship the Reown Community License Agreement (release 25 August 2025) and `@walletconnect/*` the WalletConnect Community License Agreement (release 20 August 2025), with the same clauses. The text is in `node_modules/@reown/appkit/LICENSE.md` (and `node_modules/@walletconnect/universal-provider/LICENSE.md`). In short, and quoted loosely from that file:

- Use for developing your applications is royalty-free.
- **Attribution:** section 2(a) of both licences says a distributed product or service must (i) carry the copyright notice "Portions © 2025 Reown, Inc. All Rights Reserved" in its notices, readme or the about section of the website, (ii) provide a copy of the licence with any application containing the library, and (iii) show "applicable logo and branding". The two licences require the same notice text. They differ only in the title, the release date, the product they name (AppKit and the Blockchain-API, or WalletKit) and the opening paragraph; the terms are otherwise identical, and every `@walletconnect/*` package in the tree ships the same file (`core`, `sign-client`, `types`, `universal-provider`, `utils`), as does every `@reown/appkit*` package.
  - **What is built.** Verbatim copies are in `public/licenses/reown-appkit-license.md` and `public/licenses/walletconnect-community-license.md` (served at `/licenses/...`). The notice and links to both copies sit beside the "Other wallets" button and on its ready screen (`RelayLicence` in `WalletRelay.tsx`, text in `relayCopy`), under the existing "Connects through WalletConnect, a third-party service." line. Refresh the copies when the packages are upgraded (`cmp` them against `node_modules`).
  - **Placement is the owner's decision.** The licence names the about section of the website; the notice is placed at the point of use because that is where this lane can put it. Moving it to the About page or the footer is the owner's call and only changes where `relayCopy.licenceNotice` is rendered.
  - **Logo and branding are not bundled.** Reown's own library draws its logo inside the wallet list; no Reown logo is added to our pages, since the licence points to Reown's marks guidelines and the files are not in the packages. The owner should confirm with Reown whether the modal alone satisfies "applicable logo and branding".
- **Network:** all use must connect to Reown's gateway infrastructure and the WalletConnect messaging protocol, and the requirement must not be circumvented. So the hosts below must not be proxied or blocked in production.
- **Commercial licence:** needed above 2,500,000 remote processing calls or 500 monthly active users a month (an MAU is a unique externally owned account that authenticates and connects in 30 days). Reown may change the thresholds.
- **Modifications are assigned to Reown.** Never patch `node_modules` and never vendor a modified copy; our code that uses the library is not a derivative work.
- Sections 8 and 10 (termination, arbitration) were not reviewed in depth.

## Bundle

Measured in a private build on 2026-10-28 (headless Chromium at 390x844, encoded response sizes, Next 16.3.6 Turbopack):

| Step | Scripts | Encoded bytes |
|---|---|---|
| `/login` first load | 15 to 17 (varies with when the 3D stage's own chunks arrive) | 311,043 to 522,474 |
| After opening the wallet panel (the picker chunk) | 4 to 6 | 15,996 (the spec logs the picker's own chunks, about 15 KB gzip) |
| After tapping "Other wallets" (the relay) | 15, largest 156,186 | **374,711** |

The first-load figure moves with the stage, not the wallet code: the invariant that matters is asserted by the Playwright spec on every run at 320, 390 and desktop. No script fetched before the wallet key is tapped contains `eip6963:announceProvider` (the picker) or `w3m-modal` (the relay), the first one fetched after the wallet key does carry the picker, and the first ones fetched after "Other wallets" carry the relay. The spike (a throwaway Next app with the same library, before this build) measured the first load as identical with and without the library (134,861 B against 135,016 B on route pages) and 501,828 B in 26 files after the click; the smaller figure here is this build's chunk grouping and the wallet list not rendering with the relay hosts blocked, so use roughly 375 to 500 KB gzip as the order of magnitude.

## Build gate

The Reown and WalletConnect packages are part of the build only when `NEXT_PUBLIC_REOWN_PROJECT_ID` is set at build time (security review SEC-06: the licence obligations, section 2 of both licences, start when the code is distributed, so they now start when the owner sets the id, not at the first deploy). Three parts make that true, and each one is needed (found with probe builds of a minimal Next app with the same library, before the real builds below):

1. `next.config.ts` defines `env: { NEXT_PUBLIC_REOWN_PROJECT_ID: (process.env.NEXT_PUBLIC_REOWN_PROJECT_ID ?? "").trim() }`. An unset `NEXT_PUBLIC_` variable is not a build-time constant, so without this define the import stays in the output (probe: 75 chunk files, 3.2 MB, library present). Trimming gives the same "whitespace counts as unset" rule as `relayConfigured`.
2. `lib/auth/wallet/relay.ts` reads it as the literal `process.env.NEXT_PUBLIC_REOWN_PROJECT_ID` (a helper or a variable cannot be folded) in an `if`.
3. The `import("@reown/appkit-universal-connector")` is INSIDE the `if` block, with the failure after it. Putting the throw first (`if (!id) throw ...;` then the import) folds the check but still bundles the library, because Turbopack drops only the code of a branch it knows is dead, not the code after an unconditional throw (probe: the guard became `throw Error(...)`, the 75 chunk files stayed). With all three the probe built 7 files, 592 KB, and none contained the library.

When the id is unset, `createRelay` rejects with `relay_not_configured` (the importer never reaches the library), which the relay session reports as `wallet_library_failed`, the same path as a chunk that fails to load. The picker never offers "Other wallets" in that state, so this path is a guard, not something a visitor reaches. `relay.test.ts` asserts that with the variable blank the library module is never evaluated, and that with it set the library is loaded and started with the options.

Two real builds of this tree from one private snapshot, keyless (no `.env*` file, `CONVEX_DEPLOY_KEY=""`, no Supabase variables), `npx next build` with `nice -n 10`, one after the other, 2026-10-28:

| | id unset | id set (dummy 32-hex) |
|---|---|---|
| files in `.next/static` | 78, 2,711,744 B | 148, 5,297,237 B |
| chunks containing `w3m-modal` | 0 | 2 |
| chunks containing the library's own hosts or markup (`w3m-modal`, `api.web3modal`, `relay.walletconnect`, `pulse.walletconnect`) | 0 | 4 |
| chunks matching `w3m-modal\|@reown\|walletconnect\|WalletConnect\|appkit` | 2 (our own text, below) | 10 (325,442 B gzip together) |
| `/login` first load (`scripts/auth-bundle-size.mjs`, mobile user agent) | 13 scripts, 213,782 B gzip, 689,433 B raw | 13 scripts, 214,202 B gzip, 690,273 B raw |
| `--forbid w3m-modal,w3m_,wc@2,walletconnect.org,walletconnect.com,eip155:1` | not run | passes: none in the first load |

The two chunks that match when the id is unset hold our text, not the library: the copy in `lib/auth/wallet/messages.ts` ("Connects through WalletConnect, a third-party service." and the Reown licence notice and links, in a first-load chunk) and `relay.ts` with its storage-key pattern (`wc@2|@appkit|WALLETCONNECT_`), the database name `WALLET_CONNECT_V2_INDEXED_DB` and the `--apkt-` theme variable names (in the lazy wallet chunk, which also carries the rejecting `createRelay`). The copy only renders when the entry shows, so it is harmless, but a `--forbid` list with `reown` or `appkit` fails against this tree for that reason, whatever the id (the first-load chunk carries the notice); forbid `w3m-modal` and the hosts instead. `npm run build:e2e` sets a dummy id, so the Playwright build has the relay chunks and the spec's "no relay script before the tap" check stays meaningful. Commands:

```bash
rsync -a --exclude node_modules --exclude .next --exclude .git --exclude '.env*' ./ /tmp/swc-gater/ && cp -al node_modules /tmp/swc-gater/node_modules
cd /tmp/swc-gater && CONVEX_DEPLOY_KEY="" nice -n 10 npx next build            # id unset
rg -l "w3m-modal|@reown|walletconnect|WalletConnect|appkit" .next/static           # two text-only chunks
CONVEX_DEPLOY_KEY="" NEXT_PUBLIC_REOWN_PROJECT_ID=0123456789abcdef0123456789abcdef nice -n 10 npx next build   # id set
npx next start -p 3590 &  node scripts/auth-bundle-size.mjs --base http://127.0.0.1:3590 --route /login --forbid "w3m-modal,w3m_,wc@2,walletconnect.org,walletconnect.com,eip155:1"
```

Changing the id later needs a rebuild in both directions: setting it adds the chunks, and clearing it takes them out again.

## Relay

`lib/auth/wallet/relay.ts` is the only file that names the library, and only through a dynamic import. `relay-session.ts` is the framework-free two-tap state machine, `components/auth/wallet/WalletRelay.tsx` the hook and the three small screens, and `WalletPicker.tsx` the owner of the step state.

1. **Tap 1, "Other wallets".** Imports the library, creates one connector (one `w3m-modal` per page, however often it is tapped), picks up a session that is already stored or opens the wallet list, and waits for the wallet to approve. Our sheet closes while the library's list is open and comes back when the wallet answers, fails or is cancelled, so two modals never hold focus at once (`relayListOpen` in `flow.ts`).
2. **Ready.** The EIP-4361 message is prepared (`prepareEvm`, the same function the injected path uses) and the sheet shows "Sign in as 0x12ab…ab34" with a "Sign in" button.
3. **Tap 2, "Sign in".** Sends `personal_sign` from the click handler with nothing awaited first (iOS follows a wallet deep link only inside a tap), then `verifyEvm` posts the `web3` grant. The signature must be a 65-byte EOA signature (`isEoaSignature`), the address is lower-cased, and `guardProvider` allows no other method. A message prepared more than four minutes ago is rebuilt synchronously inside the tap, so `Issued At` stays inside GoTrue's ten-minute window.
4. **After success, and on cancel or any failure,** the session is cleared: the connector is disconnected, the list is closed, localStorage keys matching `wc@2`, `@appkit` and `WALLETCONNECT_` are removed and the `WALLET_CONNECT_V2_INDEXED_DB` database is deleted. The database delete is queued by the browser until the page's own connection closes, which the navigation after sign-in does. The gate that keeps a clear from taking a retry's connection with it lives on the shared connector, in the `Relay` object that `createRelayLoader` caches (`relay.ts`), not in a session: the hook builds a new session for every tap and drops it on Cancel, while the connector is one per page. `relay.clear()` runs clears one at a time, in the order they were asked for, never rejects and is not capped; `relay.held()` and `relay.restored()` are `null` while a clear is queued or running (a dying session is never handed out) and `relay.connect(attempt)` starts only after every earlier clear has settled, however many are queued while it waits. A new attempt, from the same session or from a new one (a retry after a declined signature, a cancel and a fresh tap, the picker closing and reopening), therefore waits inside `connect()` before it asks the connector anything, however slow the network is. That wait is not capped; it ends with the library's own publish timeout on the disconnect, the 90 second `connection_timeout` of the connecting step, or the visitor's Cancel (the waiting start ends without opening a wallet list, and Cancel itself does not wait for a clear that is not its own). The one capped wait is the clear after a verified sign-in: the page waits at most two seconds (`CLEAR_BUDGET_MS`, in `relay-session.ts`) for the wallet to be told, because the next thing it does is navigate; the clear carries on in the background and a later attempt still waits for it.

   **The rule for a Cancel and a late approval: the attempt's own liveness decides, and it is asked at the point of no return and on every approval.** The relay never infers a Cancel from what else happened on the connector. `connect(attempt)` takes the caller's `{ cancelled }` (the session passes `() => stale(token)`, which a Cancel, a lost session or a newer start flips). It is asked (1) once the last clear has finished, in the same synchronous run as the call that opens the wallet list, with no `await` in between: a Cancel that arrived while `connect()` was waiting ends it with `WalletFlowError("cancelled")` and the list is never opened, so a Cancel never reopens the wallet list; and (2) when the wallet answers: a cancelled attempt is refused with the `cancelled` code (which the session already treats as a quiet decline) instead of being handed the account. The late session is dropped with one queued clear unless a newer connect owns the connector, meaning it has begun and nothing has cleared since (the relay keeps one number for this, reset by every clear; a newer connect that was itself cancelled and cleared no longer owns anything, so the late session is dropped then too). A newer, live connect clears its own connection when it is done with it, so it is left alone. A normal approval is returned as it always was.

   **Two questions about the stored session, answered by two queries.** Both read the library's session in one place and both are `null` while a clear is queued or running; they differ only in what an earlier attempt's connect that is still waiting for its wallet means. `relay.restored()` asks for ADOPTION: may a new attempt take over a session that is already stored instead of opening the wallet list? While a given-up connect is still pending, whatever is stored may be that connect's late approval, which the visitor refused, so it answers `null`; `start()` uses it. `relay.held()` asks for LIVENESS: does the connection this attempt already holds still exist? It does not look at other attempts' pending connects, because they say nothing about this attempt's session; `recheck()` uses it (a retry that connected while its predecessor's wallet was still deciding keeps its session when the visitor comes back). `restored()` is `held()` plus the pending-connect refusal, so the library is read in one place.

   `relay-interleavings.test.ts` replays every order of the taps, Cancels, sign taps, wallet answers and refusals, clears, returns to the page (`recheck()`) and library drops (the wallet disconnected while the visitor was away) of up to three consecutive attempts on one relay, at several microtask offsets, and checks these rules: no wallet list after a Cancel, no `connect()` while a clear runs, a never-cancelled attempt ends where its own taps lead and keeps its connection, a late approval is discarded exactly once unless a newer connect owns the connector, nothing speaks after a Cancel, no connection outlives its owner, a return never reports a held session lost (and always does after a real drop), `restored()` is never non-null while a given-up connect is pending, and a sign in flight is never cancelled or ignored by a return.
5. **Coming back from the wallet app** (`visibilitychange`), the session is re-checked with `relay.held()` (the liveness question: does the connection this attempt holds still exist, whatever other attempts' connects are doing); if it is gone the sheet offers "Sign in again" and the session clears what the library kept, so a late approval of an earlier attempt cannot land on a connector nobody owns. A return never uses `restored()`, the stricter adoption question that `start()` asks. A session restored from storage can be old (WalletConnect sessions can live for days, unmeasured), so a request that never gets an answer ends in the 90 second `connection_timeout`, the session is cleared, and the next attempt connects afresh.
6. **Errors** go through the same normalizer as every other wallet path: 4001, 4100, -32002, WalletConnect 5000 to 5104, timers, offline, and any failure to load or start the library (a chunk that cannot be fetched, a syntax error on an old browser, an unreachable relay) as `wallet_library_failed`, after which the other methods and the link list stay usable. UniversalConnector re-throws with only a message, so `connectError` restores the rejection code (5000) and the timer name from its wording; that is the one place wording is matched.

**Abandoned sessions (SEC-14).** `clearRelayStorage()` (no argument: this browser's `localStorage` and the WalletConnect IndexedDB) is exported from `relay.ts`; the sign-out form on `/account` (`components/account/SignOutForm.tsx`) calls it on submit, without delaying or cancelling the POST and without loading the Reown library, and `WalletRelay.tsx` calls the session's `leave()` on `pagehide` while the step is connecting or ready. A `pagehide` with `persisted` set (the page goes into the back/forward cache and may come back with its in-memory session) is left alone, so a tab that Safari puts in the cache can still keep the leftover until the cache evicts it.

Configuration (`createRelay` in `relay.ts`): Ethereum mainnet only (`eip155:1`), method `personal_sign` only, events `accountsChanged` and `chainChanged`; light theme with `--apkt-accent` from the site's `--violet-600`, `--apkt-font-family: inherit` and `--apkt-z-index: 150` (above our sheet at 90, below the toasts at 200); `features` email, socials, onramp, swaps and analytics off and the wallet guide off. `metadata.url` is the canonical origin and `metadata.redirect.universal` the exact page URL. Observed in the live run: the wallet saw `redirect.universal` as given, and `metadata.url` as the page's own origin (the library replaces a `url` that differs from the page), which on `www.spectrumweb.co` is the same value.

### What the real servers did (measured once, live)

A simulated wallet (`@walletconnect/sign-client` with a throwaway key, in Node) was paired with the built app in headless Chromium on `localhost`, against Reown's real servers and the documented localhost-only project id, with the fake Supabase behind it: the lazy chunk loaded, our sheet closed and one `w3m-modal` appeared; the wallet approved; the sheet returned with "Sign in as 0x7675…e862"; tapping "Sign in" made the wallet receive `personal_sign` for exactly the prepared message (domain `www.spectrumweb.co`, lower-case address, chain 1); the grant posted with that message and the wallet's signature (which recovered to the wallet's address); the page reached `/account`; localStorage keys of the library and the IndexedDB database were gone after the navigation; no page error. That script is not in the repo (it needs the network and a project id); it is the closest check to a phone that exists here.

Hosts the page contacted: `api.web3modal.org` (wallet list, config, images), `verify.walletconnect.org`, `pulse.walletconnect.org`, and the WebSocket `wss://relay.walletconnect.org`. `--apkt-font-family: inherit` removes the 7 requests to `fonts.reown.com` the library otherwise makes. **Analytics is not fully off:** the library records `INITIALIZE` and `CONNECT_SUCCESS` to `pulse.walletconnect.org` whatever `features.analytics` says (source: `EventsController.sendEvent`), which is why the screen carries the line "Connects through WalletConnect, a third-party service." beside the button and again on the ready screen. Decide whether the privacy page should say so too.

Storage the library writes: IndexedDB `WALLET_CONNECT_V2_INDEXED_DB` (store `keyvaluestorage`: keys `wc@2:client:0.3:proposal|session`, `wc@2:core:0.3:expirer|history|keychain|pairing|subscription|messages`, `wc@2:universal_provider:*`) and localStorage `@appkit/connection_status`, `@appkit/disconnected_connector_ids`, `@appkit/active_caip_network_id`, `@appkit/active_namespace` (plus `@appkit/recent_wallet(s)` and `WALLETCONNECT_DEEPLINK_CHOICE` after a mobile wallet connects).

If a CSP is ever added (none is set today), allow `api.web3modal.org`, `pulse.walletconnect.org`, `verify.walletconnect.org` and `wss://relay.walletconnect.org` (all observed), `secure.walletconnect.org`, `rpc.walletconnect.org` and `echo.walletconnect.com` (named by the library, not observed), and the wallet icon CDN reached through `api.web3modal.org/public/getAssetImage/...`. `fonts.reown.com` is not needed.

### Why there is no Solana through the relay

Reown's Solana adapter adds `@solana/web3.js`, `@solana/spl-token` and the wallet-adapter packages: +111,898 B gzip (over the 100 KB limit) on a build that needs the 20-alias workaround, plus seven more moderate and further high advisories. The WalletConnect registry lists Trust, OKX, Backpack, Ledger and others for Solana, but nobody connected one, so "it works through the relay" was never shown. Solana stays link plus injected wallets. An unmeasured idea: `UniversalConnector` accepts a second `solana` namespace with a custom network and the method `solana_signMessage`, which would avoid the adapter, with our own `{ publicKey, signMessage }` wrapper for `signInWithWeb3`; it was not built or sized.

### Browser floor

The relay chunks are untranspiled ES2021 (`??=`, BigInt literals, class fields) and use `Object.hasOwn`, `replaceAll`, `crypto.randomUUID` and `adoptedStyleSheets`: Safari 16.4 / Chrome 94 or newer, the same floor as the whole page (Next's own first-load chunk has a class static block; see [mobile-troubleshooting.md](./mobile-troubleshooting.md)). A phone below it never runs the page's scripts at all, so the wallet key does nothing there and the server-rendered open-in-wallet links are what works. On a phone that does run the page, a relay chunk that fails to load or parse is the `wallet_library_failed` path: the rest of the picker works. A failed load of the picker itself shows the same message with Try again inside the wallet panel (an error boundary in `WalletPanel.tsx`), never a replaced page.

## If smart-contract wallets are ever needed

Not built. The safe bridge is a Next route that verifies the signature (EIP-1271/6492) and a server nonce (consumed atomically in a table), creates the user with `admin.createUser`, calls `admin.generateLink({ type: "magiclink" })` and `verifyOtp({ token_hash })`, with an explicit merge policy for the resulting email identity. Never mint a JWT.

## Owner steps

1. **Reown (only for "Other wallets"):** first settle the licence decision (step 2): the Reown and WalletConnect code is not in the build, and so is not distributed, until the id is set ("Build gate"). Then create a free web-app project at dashboard.reown.com; add `www.spectrumweb.co` and your preview pattern to its allowed domains (without it the wallet list answers 403; `localhost` is always allowed); set `NEXT_PUBLIC_REOWN_PROJECT_ID` in Vercel for Production and Preview and redeploy (it is read at build time, so the redeploy is what adds the library). Until it is set the button is hidden and the library is not built.
2. **Accept the licence terms** (see Licence): decide whether the notice and licence copy belong on the About page as well as beside the button (they are beside the button now), confirm the logo and branding position with Reown, and accept the 500 monthly authenticated users and 2.5M calls thresholds (the Starter plan is free to that point and may pause at its limit; unverified).
3. **Privacy page:** done in `lib/legal.ts` (privacy policy, "Who we share it with"): WalletConnect (Reown) for "Other wallets" and Cloudflare Turnstile for bot protection when it is switched on are named. Review the wording.
4. Supabase dashboard (read-only check): Web3 Ethereum and Solana enabled; `https://www.spectrumweb.co/**` in the redirect allow-list; consider `rate_limit_web3` (30 per 5 minutes per IP; carriers share IPs).
5. Vercel: Node.js 22 or newer.
6. Separate follow-up: upgrade `next` (see Supply chain).

## Unverified on device

None of this was run on a phone or in WebKit.

- **iOS Safari, tap 2.** The sign client issues the wallet deep link after an asynchronous storage read inside our click handler. The library's own source says iOS Safari blocks a redirect issued after an await; whether it is allowed here is unknown. The "Open <wallet>" links in the sheet remain as the fallback.
- **The return to the right tab** after the wallet app (`metadata.redirect.universal` is set to the exact page URL; whether a real wallet honours it, and whether iOS returns to the same Safari tab, is unmeasured), and whether the session and the pending request survive a suspended page.
- **Android Chrome, MetaMask and Trust** through the list: the connection, the approval, and the return.
- Whether the wallet list is usable on the owner's older phone (Lit web components, `adoptedStyleSheets`), and whether it parses at all (see Browser floor).
- Whether a wallet shows a warning when `metadata.url` and the page origin differ (preview hosts).
- Contract wallets (EIP-1271) still fail Supabase's signature check; only an EOA-style signature round trip was shown.

## Device checks still pending (need a phone)

Tap each link from iPhone Safari, Android Chrome and Samsung Internet and record which fail; in MetaMask, Phantom, Trust, Coinbase and OKX browsers confirm one "Continue with" action, a prompt showing our domain and statement, and a session landing on /account (the first live web3 grant creates a user, so it is not done from here); the owner's old phone: does the page hydrate, and if not do the anchors work.
