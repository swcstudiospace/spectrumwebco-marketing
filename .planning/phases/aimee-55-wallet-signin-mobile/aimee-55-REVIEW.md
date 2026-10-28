---
phase: aimee-55-wallet-signin-mobile
reviewed: 2026-10-28T00:00:00Z
depth: deep
files_reviewed: 24
files_reviewed_list:
  - lib/auth/wallet/{registry,links,siwe,evm,solana,detect,flow,relay,relay-session,errors,codes,messages}.ts
  - components/auth/wallet/{WalletPanel,WalletPicker,WalletList,WalletRelay}.tsx
  - components/auth/wallet/wallet.css
  - app/login/error.tsx
  - lib/legal.ts
  - public/licenses/{reown-appkit-license,walletconnect-community-license}.md
  - docs/auth/wallets.md
  - e2e/auth-wallet.spec.ts
  - e2e/auth-degraded.spec.ts
  - package.json
  - package-lock.json
findings:
  critical: 0
  high: 3
  medium: 3
  low: 6
  info: 3
  total: 15
status: resolved_with_owner_items
---

# Phase 55: Code Review Report

**Reviewed:** 2026-10-28
**Depth:** deep
**Files Reviewed:** 24 (the phase's own files; the wallet-related parts of the shared screen are noted per finding)
**Status:** resolved, with owner and device items open (see Resolution)

## Summary

Three read-only reviews covered the whole branch `feat/auth-mobile-login` (base `914669a`): security (`/tmp/swc-auth/review-security.md`, HEAD plus working tree), correctness (`review-correctness.md`, `914669a..HEAD`) and mobile (`review-mobile.md`, HEAD `da4e80c`, one headless Chromium build, no phone). None of them ran the full test suite. The security review found no critical or high finding on the whole branch; the mobile review's three high findings that touch this phase are MOB-01, MOB-02 and MOB-07. Mapped by file path, 15 findings touch this phase's files or wallet behaviour: 3 high (MOB-01, MOB-02, MOB-07), 3 medium (SEC-02 in part, SEC-04, MOB-09), 6 low (SEC-06, SEC-07, SEC-14, COR-03, MOB-12, MOB-14) and 3 info or nit (SEC-16, COR-06, COR-08). Severities are the reviewers' own, except SEC-04, which the reviewer rated "medium inherent, low once documented".

No reviewer found a defect in the signature-only request surface (`guardProvider`, EOA-only check, lower-case address, canonical domain), the deep-link builders, the icon sanitiser or the lazy boundary. The findings are a documented-but-unmentioned replay window, licence and privacy gaps around the relay, leftover relay storage, a page-killing chunk failure and hand-off copy.

Not run by any reviewer and not run by the scribe: Playwright, a phone, a real wallet, WebKit. `e2e/auth-wallet.spec.ts` has 16 tests per profile plus one wallet-browser test; the keyboard focus-return test is intermittent (see Self-review notes).

## Findings that touch phase 55

| Id | Review | Severity | Disposition |
|----|--------|----------|-------------|
| SEC-04 | security | medium inherent, low once documented | Accepted and documented (fixed in `0c870d0`) |
| SEC-06 | security | low | Partly fixed (`0c870d0`); owner decisions open; build-time gate in progress |
| SEC-07 | security | low | Fixed in `0c870d0`; owner reviews wording |
| SEC-14 | security | low | Partly fixed (`0c870d0`); sign-out wiring open (LANE-DELTA) |
| SEC-16 | security | info | Accepted, no change |
| SEC-02 | security | medium | Owner decision (project-wide); wallet grants still send no token |
| COR-03 (wallet part) | correctness | minor | Documented only |
| COR-06, COR-08 (wallet parts), weak tests | correctness | nit | Fixed in `5b4fa93` and `59e3001`, weak e2e pins not done |
| MOB-01 | mobile | high | Docs fixed in `13e9397`; floor accepted |
| MOB-02 (wallet links part) | mobile | high | Fixed in `13e9397` (phase 57 owns the markup) |
| MOB-07 | mobile | high | Fixed in `13e9397` |
| MOB-09 | mobile | medium | Fixed in `13e9397` |
| MOB-12 | mobile | low | Fixed in `13e9397` |
| MOB-14 | mobile | low | Fixed in `13e9397` except one sub-item |

### SEC-04 (medium inherent, low once documented): signed SIWE/SIWS messages can be replayed for ten minutes

**Files:** `lib/auth/wallet/siwe.ts:25-36`, `lib/auth/wallet/solana.ts:137-143`, `docs/auth/wallets.md` "Known limitation: replay window"
**Evidence:** the EVM message carries a random 16-character nonce that GoTrue never checks, an `Issued At` and no `Expiration Time`. Solana messages are built by auth-js with no nonce and no expiry. GoTrue accepts `Issued At` within plus or minus ten minutes (hardening report: supabase/auth `internal/api/web3.go`, read by the implementer). The domain is always the canonical host, so a phishing page can request a byte-identical message; wallets that compare the SIWE domain with the requesting origin warn, others do not. The planning CONTEXT was the only place that recorded the replay window.
**Disposition: accepted and documented.** The reviewer's own reasoning is adopted: binding to the canonical domain is what lets a wallet notice a mismatch, and a server nonce needs the unbuilt bridge. The reviewer's cheap hardening (an `Expiration Time` about two minutes out) was **not** done, deliberately: GoTrue enforces an Ethereum `Expiration Time` only together with `Not Before` (`web3.go:247`, per the implementer), so it would not shorten the window, and an expiry judged against a phone whose clock is wrong would make skewed clocks fail more. The why-comment is at `siwe.ts:25-27`.
**What changed:** "Known limitation: replay window" section in `docs/auth/wallets.md` (no server nonce, the ten-minute window, the phishing scenario, why accepted, the future bridge); the `device_clock_off` code and message for GoTrue's two clock-window rejections (`lib/auth/wallet/errors.ts:80`, `messages.ts:47`), mapped only while verifying and for all four Ethereum and Solana strings. A phone more than ten minutes out is refused and the visitor is told to set the date and time automatically.
**Pinned by:** `lib/auth/wallet/errors.test.ts:39-46` (the four strings map to `device_clock_off` at `verifying`, not at `signing`, and other `invalid_grant` texts still map to `signature_invalid`). The doc paragraph and the absence of `Expiration Time` are not pinned by a test (the `siwe.test.ts` byte-for-byte test pins the message layout).
**Verdict:** the residual is real and inherent to Supabase's `web3` grant. Accepted by the owner of the project (see SECURITY).

### SEC-06 (low): licence obligations start at the first deploy, not when the button is enabled

**Files:** `lib/auth/wallet/relay.ts:193-199`, `components/auth/wallet/WalletRelay.tsx:97`, `lib/auth/wallet/messages.ts:78-86`, `public/licenses/`
**Evidence:** 15 added packages carry `SEE LICENSE IN LICENSE.md` (all `@reown/appkit*` and five `@walletconnect/*`). Section 2(a) requires the notice "Portions © 2025 Reown, Inc. All Rights Reserved" and a licence copy on distribution, section 1(c) assigns modifications to Reown, and the licence sets commercial thresholds and an arbitration clause. The lazy chunk is built and served whether or not `NEXT_PUBLIC_REOWN_PROJECT_ID` is set, so distribution starts at deploy. No page carried the notice.
**Disposition: partly fixed; the rest is an owner decision.**
- **Fixed in `0c870d0`:** verbatim licence copies in `public/licenses/reown-appkit-license.md` and `public/licenses/walletconnect-community-license.md` (`cmp` clean against `node_modules`, per the hardening report); `RelayLicence` (`data-relay="licence"`, `WalletRelay.tsx:97-111`) shows the notice and both links, beside the "Other wallets" button and on the ready screen. Links open in a new tab with `rel="noopener noreferrer"`.
- **Owner decision, open:** where the notice lives (the licence names the website's about section; it sits at the point of use today), whether the modal alone satisfies "applicable logo and branding" (no Reown logo is bundled), acceptance of the arbitration clause (sections 8 and 10 were not read in depth) and of the 500 monthly authenticated EOAs and 2.5M RPC call thresholds. The implementers' live project showed 7 users on 2026-10-28.
- **Build-time gate, in progress (another agent).** The finding says distribution begins at deploy. The intended fix is that the relay code is built and served only when `NEXT_PUBLIC_REOWN_PROJECT_ID` is set. **This was not in the tree when this document was written:** `lib/auth/wallet/relay.ts:193-199` still imports `@reown/appkit-universal-connector` unconditionally, and `NEXT_PUBLIC_REOWN_PROJECT_ID` is read only at `WalletPicker.tsx:221` and `WalletRelay.tsx:11` (a grep of `next.config.ts`, `package.json` scripts and `lib` finds no gate). Read `lib/auth/wallet/relay.ts` for the final state before relying on this file; until the gate lands, the notice and licence copies shipped under `public/licenses` are the mitigation, and `docs/auth/wallets.md` (owner step 2) and owner-checklist item 13 say the obligations start at deploy.
**Side effect found by the performance pass:** `messages.ts` now carries the notice and the two licence labels in the first-load JavaScript (text, not the library). A bundle check that forbids the bare words `reown` or `appkit` fails; use the library's own markers (`w3m-modal`, `wc@2`, `@walletconnect`) instead (review-lenses report).
**Pinned by:** no test pins the notice or the copies; `e2e/auth-wallet.spec.ts` locates `data-relay="notice"` by `relayCopy.notice`, which the licence paragraph did not change.
**Verdict:** the legal minimum that code can do is done; the decisions and the gate remain.

### SEC-07 (low): the privacy policy does not name the new third parties

**Files:** `lib/legal.ts:272`
**Evidence:** the policy named Vercel, Supabase, Resend, Tavus, Google, X, an SMS provider, GitHub and "your chosen wallet", not WalletConnect/Reown (`api.web3modal.org`, `verify`, `pulse` and `relay.walletconnect.org`) or Cloudflare Turnstile. The library sends connect events to `pulse.walletconnect.org` whatever `features.analytics` says (`relay.ts:136-138`).
**Disposition: fixed in `0c870d0`.** The "Who we share it with" list now has "WalletConnect (Reown) … receives your IP address and device details … Based in the United States" and Cloudflare Turnstile; the privacy page's `updated` date is "28 October 2026". The United States location for Cloudflare and Reown is from general knowledge (the Reown licence gives a US notice address). **Owner reviews the wording** (owner-checklist item 14).
**Pinned by:** nothing; `lib/legal` has no tests. The first-party `/api/auth/event` telemetry has no consent switch (reviewer checklist 11); unchanged.

### SEC-14 (low): leftover WalletConnect sessions on a shared device

**Files:** `lib/auth/wallet/relay.ts:86-102`, `lib/auth/wallet/relay-session.ts:44-47,178`, `components/auth/wallet/WalletRelay.tsx:85-88`, `app/account/page.tsx:168`
**Evidence:** cleanup ran after a verified sign-in, decline or failure, but a tab closed mid-flow left `wc@2*`, `@appkit*` and the `WALLET_CONNECT_V2_INDEXED_DB` database, and sign-out did not clear them. The next visitor tapping "Other wallets" would get `restored()` and "Sign in as 0x12ab…ab34"; the wallet would still have to approve the request. No credential is stored.
**Disposition: partly fixed; one part open.**
- **Fixed in `0c870d0`:** `clearRelayStorage()` with no argument clears this browser's own `localStorage` and the database; `RelaySession.leave()` clears when the step is connecting or ready and does nothing while signing or verifying (the wallet app may have taken the visitor away); `useWalletRelay` calls `leave()` on `pagehide` and skips events with `persisted: true` (a bfcache page can return with its in-memory session, and clearing it would leave the UI stuck in "connecting").
- **Open (LANE-DELTA, not applied):** sign-out. `app/account/page.tsx:168` is a server-rendered `<form action="/auth/signout" method="post">` and the route is server-only. It needs a small client component whose `onSubmit` calls `clearRelayStorage()` before the native submit. `docs/auth/architecture.md` says sign-out does not clear it; update that sentence if the form change lands.
**Pinned by:** `lib/auth/wallet/relay.test.ts:73` (no-argument call) and `relay-session.test.ts` `leave()` cases at lines 299, 313, 322-338 and 376 (connecting, ready, signing left alone, idle, live session left alone). `pagehide` on a phone is not tested; Safari puts most leaves into the back/forward cache, so the `persisted` skip may leave the stored session in place there (documented in `wallets.md`).
**Verdict:** the common abandoned-tab case is covered on desktop browsers; sign-out and iOS bfcache remain.

### SEC-16 (info): supply chain

**Files:** `package.json`, `package-lock.json`
**Evidence (reviewer):** 226 packages added, 1 changed (`zod` 4.1.12 to 4.6.7, inside `^4.1.12`), 0 removed; every entry resolves to `registry.npmjs.org` with an integrity hash; 76 optional; only `@reown/appkit` has an install script (`postinstall: node scripts/appkit-version-check.js`, a local semver check with no network call); `@reown/*` pinned exactly, `@wallet-standard/app` is `^1.1.1`; `@reown/appkit` declares `viem >=2.55.13` and the lock pins 2.57.13. The reviewer could not run `npm audit` (no network) and could not re-verify the implementer's counts. Lazy boundary confirmed: `@reown/*` is imported at `relay.ts:195` only; `@wallet-standard/app` only at `detect.ts:1`.
**Count note:** the reviewer counts 226 added packages; the implementer's `docs/auth/wallets.md` and SUMMARY say 224 added lockfile entries (the spike measured the repo lockfile before and after). The difference is not explained in the sources; the reviewer's figure compares against `914669a`, which includes the earlier phases' additions [INFERENCE].
**Disposition: accepted, with the documented audit delta.** `npm audit --omit=dev` (implementer, 2026-10-28): high 3 to 13, critical 1 to 1, total 8 to 18; no new advisory id; every added high package is flagged only through GHSA-mrhx-c7xc-m3w5 (zod `<4.6.6`), because `@reown/appkit-wallet` pins zod 3.22.4 and `@coinbase/cdp-sdk` needs `^3.25.76`. No `overrides` entry was tried. Read as "high count must not rise", the plan's own criterion fails; the owner accepted the risk (SUMMARY, AWL-08). The critical one is `next` 16.3.6, baseline, separate follow-up.
**Verdict:** accepted risk, recorded.

### SEC-02 (medium, owner decision): CAPTCHA is not wired for wallet grants

**Files:** `lib/auth/wallet/evm.ts:58`, `lib/auth/wallet/solana.ts:137`
**Evidence:** `signInWithWeb3` is called with no `options.captchaToken`. If the owner enables CAPTCHA in Supabase as the old checklist said, the wallet grants (and the email panel) would fail for every user of the shared project.
**Disposition: owner decision; no code change in this phase.** The docs were corrected instead (hardening-a-3.3: owner-checklist item 6 now says leave CAPTCHA off until email and wallet send tokens; the tracked follow-up is not built). The wallet code is unchanged. The server nonce table or captcha on the web3 grant is listed under Deferred in the SUMMARY.

### COR-03 (minor, wallet part): SIWE domain and URI come from the canonical origin, not the page host

**Files:** `components/auth/wallet/WalletPicker.tsx:155-161`, `docs/auth/wallets.md:18`
**Evidence:** on a preview or apex host the message domain differs from the page. The correctness review notes it is stated as a known limitation and that no e2e asserts the page host (the spec compares against `site.url` itself, `e2e/auth-wallet.spec.ts:19`).
**Disposition: documented only.** This is decision D-03 (canonical origin), kept because it is what makes a domain mismatch visible to the wallet. The `.env.example` and `docs/auth/oauth.md` notes added for COR-03 in `5b4fa93` concern `NEXT_PUBLIC_SITE_URL`.

### COR-06, COR-08 and weak tests (nit): wallet parts

- **COR-06:** `links.ts:9` claimed the e2e build can set `NEXT_PUBLIC_SITE_URL`; neither `build:e2e` nor `playwright.config.ts` does, so only unit tests exercise the loopback branch. Fixed in `5b4fa93` (comment and `wallets.md:18`). The `relay.ts` comment pointing at the deleted `core methods.relay` flag was reworded in `59e3001`; `relay` and `captcha` were removed from `AuthMethods` in `5b4fa93` and `docs/auth/README.md:14` was corrected in `59e3001`. The reviewer called `providerErrorCodes` dead; `fix-c1` found `wallet/errors.ts:77` uses it, so it stays.
- **COR-08 item 1:** "Hand-offs to phase 57" in `wallets.md` was deleted in `5b4fa93`.
- **Weak tests the review named for this phase.** `lib/auth/wallet/registry.test.ts:17` (`JSON.stringify(REGISTRY)` must not match a URL or icon pattern): the regex line was removed in `59e3001`; the uniqueness checks stay. Still present, not done: `e2e/auth-wallet.spec.ts:256-258` (exact registry order and four `href` strings), `:311`, `:520`, `:542` (accessible names "Choose a wallet", "Cancel", "Close"), and `:290-291`, `:490` (`relayCopy.*` compared with the constant that renders it). These pin data or copy, not behaviour; a data change fails them. Left as is because changing them risks the sweep and the suite was not re-run here.

### MOB-01 (high): the JS floor is Safari 16.4 / Chrome 94, and nothing below hydrates

**Files:** `docs/auth/wallets.md` "Browser floor", `docs/auth/mobile-troubleshooting.md`; relay chunks in the build
**Evidence (reviewer, acorn over 134 built chunks):** Next's own first-load chunk has a class static block (ES2022), so the whole site, not this phase, sets the floor. For the relay specifically, the lazy chunks use BigInt literals, class fields and `??=` (Safari 14, Chrome 85), `Object.hasOwn`, `.at()`, and also `replaceAll`, `crypto.randomUUID` and `adoptedStyleSheets` (Safari 16.4, Chrome 73) that Next does not polyfill. The SUMMARY's spike-time floor (Chrome 85/93, Safari 14/15.4) was therefore a notch low for the relay: it needs a newer floor than the rest of the picker. A relay chunk that does not parse lands in the existing `wallet_library_failed` path; a phone below the floor never runs the page's scripts at all.
**Disposition: accepted floor; docs fixed in `13e9397`.** The reviewer offered (a) accept the floor and fix the docs, or (b) add a `browserslist` and re-run the chunk check, with an unverified claim that Turbopack then down-levels `next/dist`. Option (a) was taken. `docs/auth/wallets.md` "Browser floor" now says Safari 16.4 / Chrome 94 with the picker boundary; `mobile-troubleshooting.md` gives the real floor (Safari 16.4 / Chrome 94 / Samsung 17 / Firefox 93), the cause and what a below-floor phone sees. On such a phone the server-rendered open-in-wallet links are what works (see MOB-02). The owner's own phone model and browser version are still unknown (device item).
**Pinned by:** no test. The floor was measured by the review's chunk script (`/tmp/swc-auth/chunk-floor.cjs`, not in the repo).

### MOB-02 (high, wallet-links part): the wallet links hid in a collapsed `<details>` with no marker

**Files:** `components/auth/SignIn.tsx` (phase 57 markup), `components/auth/wallet/WalletList.tsx` (`WalletLinks`), `components/auth/auth.css`
**Disposition: fixed in `13e9397`** (phase 57's markup, listed because it exposes this phase's `WalletLinks`). The `<details>` is `open` with a drawn chevron; a server-rendered line under the keys explains what works before hydration; the line lists wallet links only when they render. Proven with all chunks aborted (`e2e/auth-degraded.spec.ts:28`: four or more wallet links with `https` hrefs and the Google and X anchors). Aborting every chunk is not the same as a parse failure on a real old phone.

### MOB-07 (high): a failed picker chunk replaced the whole login page

**Files:** `components/auth/wallet/WalletPanel.tsx:39-77`, `app/login/error.tsx`
**Evidence:** with the picker chunks aborted, tapping the wallet key replaced the page with Next's "This page couldn't load" (reproduced by the reviewer, `revm2 C_pickerBlocked.signInStillThere:false`). There was no error boundary and no `app/error.tsx`. The wallet doc and spec covered only the relay failing.
**Disposition: fixed in `13e9397`.** `WalletPanel.tsx` imports `./WalletPicker` itself and throws a failed load into a class `WalletBoundary` (`getDerivedStateFromError`, `componentDidCatch`, which also catches a render crash in the picker). On catch it calls `flow.fail(wallet_library_failed)`, so the one status region carries the message and reference, and the panel offers Try again, which resets the flow first. `next/dynamic` was dropped because a rejected `React.lazy` is cached for good, so a retry could never re-fetch; a retry after an aborted chunk does fetch it again under Turbopack. `app/login/error.tsx` is the net and uses the `retry` prop (stable since Next 16.3.0).
**Pinned by:** `e2e/auth-degraded.spec.ts:69` "the sign-in screen stays, says what failed, and Try again loads the sheet once the network is back" (5 of 5 in that file passed at 390x844 in the fix report). `app/login/error.tsx` was **not** exercised live (no render error was forced through it).

### MOB-09 (medium): the hand-off ends in the wallet's browser and the first tab never says so

**Files:** `lib/auth/wallet/flow.ts:168-175`, `lib/auth/wallet/messages.ts:97-98`, `components/auth/wallet/WalletPicker.tsx:421-453`
**Evidence:** an open-in-wallet link opens the page in the wallet's own browser, where the session cookies are set. The first tab, back in `resuming`, said "Welcome back. Continue to finish signing in" and offered to start again even if the visitor was already signed in inside the wallet's browser; the hand-off note did not say "signed in there". Follows from the design [UNVERIFIED on a device].
**Disposition: fixed in `13e9397`, copy only.** Hand-off note: "You’ll sign in inside {name} and stay signed in there. If this page still asks you to sign in, carry on in the app." `stepText(step, name, canContinue)` shows "Did {name} open and sign you in? Carry on in the app. Otherwise open it again." when the resuming tab has no injected provider to continue with.
**Pinned by:** `lib/auth/wallet/flow.test.ts:226-227` (`stepText("resuming", …, false)` differs from the continue text). Whether the new copy reads correctly in a real wallet browser is a device item.

### MOB-12 (low): the picker repeated "No wallet is open on this page yet." twice

**Files:** `components/auth/wallet/WalletPicker.tsx`
**Disposition: fixed in `13e9397`.** The wallet note drops its first sentence when the live line already says it; the sheet screenshot shows one occurrence. No test.

### MOB-14 (low): semantics

**Files:** `components/auth/wallet/WalletPicker.tsx:63-71`, `AuthKeys.tsx`, `Toast.tsx`
**Evidence:** (a) accessible names began with the index digits; (b) `aria-expanded` keys had no `aria-controls`; (c) a second status region existed while the sheet was open and carried the same text as `AuthStatus` on failure; (d) the sheet portals to `body` and `main` stayed exposed, so containment relied on `aria-modal` and the hand-written Tab trap, and a VoiceOver or TalkBack swipe may leave the dialog [UNVERIFIED].
**Disposition: fixed in `13e9397` except the toast nesting.** Index `aria-hidden`; `panelId()` ids with `aria-controls` only while a panel is open; while the sheet is mounted `header`, `main` and `footer` get `aria-hidden="true"` and it is restored on close (not `inert`, to keep Playwright role queries and old browsers unchanged); while the sheet is open its own status is the single announcement. **Not done:** the Toast container's nested live regions (not this phase's file).
**Pinned by:** `e2e/auth-degraded.spec.ts:114` (`aria-controls` and the panel exist; `main` is `aria-hidden` while the dialog is open and not after Escape). VoiceOver and TalkBack containment: not tested.

### Also touched: MOB-11, MOB-13 (low)

`wallet.css` and the picker-failed screen changed with these (the trouble link reset, input and wallet-item borders to violet-400, 3.04:1 against white from 1.39:1 by the fix report's own computation). No wallet-specific finding.

## Verified clean (no finding)

From the three reviews, checked against this phase's code:

- **Signature-only request surface (security checklist 6):** `guardProvider` allows only `eth_requestAccounts`, `eth_chainId` and `personal_sign` (`evm.ts:13-22`) on injected and relay providers; the relay declares `methods: ["personal_sign"]` on `eip155:1` (`relay.ts:129`); Solana uses only the Wallet Standard `connect`/`disconnect`/`signIn`/`signMessage` features and the legacy `connect`/`signIn`/`signMessage`/`disconnect`, no `signTransaction`. `evm.test.ts:138` rejects seven other methods.
- **EOA only:** `isEoaSignature` demands `0x` plus 130 hex before any round trip (`siwe.ts:60`; `evm.test.ts:101`).
- **Message construction:** layout equals auth-js `createSiweMessage` (`siwe.test.ts:44` posts both through a real `GoTrueClient`); address validated and lower-cased; one-line statement guard; 16-character unbiased nonce from `crypto.getRandomValues` with no `Math.random` fallback.
- **Deep links and anchors (checklist 7):** origin from `walletLinkOrigin(site.url)` (https, or loopback http), the only other input is `next` after `safeNext`, encoded; MetaMask appends without scheme, OKX is double-encoded as designed; anchors use `rel="noopener noreferrer"`. `links.test.ts` (12) covers the encodings, hostile `next` and non-https origins.
- **Icons and names from page scripts:** accepted only as `data:image/(png|jpeg|webp|svg+xml)` up to 20 KB, shown through `<img>`; names are one short line without control characters (`detect.ts:26-32,55`; `detect.test.ts` covers `sanitizeIcon`).
- **Client storage (checklist 8):** `auth.flow.v1` data is limited to step, wallet id and chain, and cannot hold an address, nonce, message or signature; after success, decline or failure the relay clears its own keys (residual: SEC-14).
- **Lazy boundary:** nothing third-party loads on first `/login` paint; `@reown/*` only at `relay.ts:195`, `@wallet-standard/app` only at `detect.ts:1`. The performance pass found none of `@reown`, `w3m_`, `wc@2`, `@walletconnect`, `walletconnect.org` or `walletconnect.com` in the first-load scripts.
- **Wallet members and linking (checklist 10):** wallet members have no email identity and are never merged with an email member.

## Self-review notes (what the implementers flagged)

From the 55-01 reports and the SUMMARY; none of these were reviewer findings.

- **Intermittent keyboard test.** `e2e/auth-wallet.spec.ts:295` "keyboard: Tab stays in the sheet, Escape closes it and focus returns to the key" failed in the relay-completion run (desktop; re-runs failed at 390x844 and 320x640 with the sheet never opening after the tap), in an earlier run of `/tmp/swc-57a-pw5.log` (320x640) and once more in the UI-fix run (focus on `body` after Escape; 3 of 4 repeat runs passed). No clean baseline was run; the machine was at load 40 to 100. Not proven to predate the change. Re-run in a quiet environment.
- **Reduced-motion test.** Three first-half failures came from the test's threshold: the site's global rule clamps durations to 0.01 ms, not 0. The implementer corrected the threshold and it passed.
- **Unconfirmed WalletConnect code range.** `5000-5003` is mapped to rejected and `5100-5104` to unsupported without checking `@walletconnect/utils` `getSdkError` [INFERENCE].
- **Unmeasured budget.** The plan's "shell no more than +2 KB gzip" was not isolated; the lane-only before/after first-load figure was never measured. The invariant that is asserted is the lazy boundary.
- **`metadata.url`.** In the live run the wallet saw the page's origin, not the canonical value passed, because the library replaces a differing `url`; the same value on `www.spectrumweb.co`.
- **Solana contract wallets** are not separately checked (auth-js builds that message).
- **iOS tap 2.** The sign client's deep link is issued after an asynchronous storage read inside the click handler; the library's own source says iOS Safari blocks a redirect issued after an await. The "Open <wallet>" links remain as the fallback.
- **Test counts changed under the later wave:** `lib/auth` was 671 tests in 23 files at the first half, 857 across `lib/auth lib/legal app/api/auth lib/sms.test.ts` after hardening, and 820 in 30 files at the final fix report (the subsets differ; the scribe did not re-run them).

## Resolution

Resolved 2026-10-28 as far as code can. Counts above are the findings that touch this phase.

- **Fixed with a pinning test:** SEC-04 mapping (`errors.test.ts:39-46`), SEC-14 cleanup (`relay.test.ts:73`, `relay-session.test.ts` leave cases), MOB-07 (`auth-degraded.spec.ts:69`), MOB-09 copy (`flow.test.ts`), MOB-14 (`auth-degraded.spec.ts:114`).
- **Fixed without a test:** SEC-07 wording, SEC-06 notice and copies, MOB-12, COR-06 comments, COR-08 item 1.
- **Accepted:** SEC-04 replay window, SEC-16 audit delta, MOB-01 floor, COR-03 canonical domain.
- **Owner decision open:** SEC-06 (notice placement, branding, arbitration, thresholds), SEC-07 (wording), SEC-02 (CAPTCHA), the Reown project id, the `next` upgrade.
- **Not done:** the build-time relay gate (in progress, another agent; read `relay.ts`), sign-out clearing the relay storage (LANE-DELTA at `app/account/page.tsx:168`), the weak wallet e2e pins, the toast live-region nesting, `app/login/error.tsx` forced render.
- **Device items:** every behaviour above that depends on a phone, a wallet app or WebKit: link taps, the one-action prompt inside wallet browsers, iOS tap 2, `pagehide` and clock skew, VoiceOver and TalkBack, the owner's old phone. None was run.

---

_Reviewed: 2026-10-28_
_Reviewers: read-only security, correctness and mobile reviewers over the whole branch_
_Depth: deep_
