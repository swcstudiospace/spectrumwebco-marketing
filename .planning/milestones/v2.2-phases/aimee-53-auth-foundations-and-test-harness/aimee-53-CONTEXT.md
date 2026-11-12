# Phase 53: Auth Foundations and Test Harness - Context

**Gathered:** 2026-10-28
**Status:** Planned (plans 53-01 and 53-02 written; not yet executed)
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss) and curated by the orchestrator from the owner's request, read-only live probes, six research reports and a read of the current sign-in code. Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that already ships or from the research.

<domain>
## Phase Boundary

Owner request (2026-10-28, quoted in REQUIREMENTS.md): "We're working on our Google authentication module on mobile devices, we might as well check out our login for our WEB3 as well since both didn't really work on my fairly old mobile phone. So we're trying to upgrade the module to work properly on mobile devices." Reported symptoms: Google sign-in "opens Gmail, we send emails and then it logs in properly but we have to send an email which is weird"; Solana and Ethereum sign-in says the mobile browser is "not logged into any wallets"; X must be verified; text sign-in "isn't configured"; the owner wants a free way to text with Spectrum Web Co as the sender, many wallet options plus a catch-all, all on mobile, with logins still saved in Supabase.

Phases 53-57 upgrade the sign-in module (Google, X, email, text, Ethereum and Solana wallets). This phase is the foundation the other four stand on. It changes no user-visible behaviour. It gives every method one typed contract, makes failures observable, and puts a hermetic test harness around `/login` before anyone changes the flows.

Closes AUF-01 through AUF-06:
- one exhaustive error-code union with a message and next action per code, and table-tested normalizers for Supabase errors, provider callback parameters and wallet provider errors (AUF-01);
- `detectEnvironment(ua)` for in-app browsers and OS/browser class, tested with real user-agent strings (AUF-02);
- a schema-validated, short-lived, secret-free pending-flow record (AUF-03);
- `authLog` plus `POST /api/auth/event` (AUF-04);
- `lib/auth/core/methods.ts` replacing `lib/auth-methods.ts` (AUF-05);
- the login screen split into per-method components with one live region, proven by a hermetic Playwright harness against a fake Supabase at desktop and 390x844 (AUF-06).

In scope: `lib/auth/core/*`, the initial lane code and message files in `lib/auth/{oauth,wallet,sms}/`, `app/api/auth/event/route.ts`, the `components/auth/*` split, the `app/login/page.tsx` wiring, deletion of `lib/auth-methods.ts`, the fake Supabase server, the Playwright second web server, the e2e build environment and the baseline login specs.

Out of scope (owned elsewhere or deliberately left): any new sign-in behaviour (server-started OAuth, in-app notice: phase 54; wallet picker, deep links, relay: phase 55; OTP sender, country allow-list, CAPTCHA widget: phase 56; final wiring, support panel, member creation, docs, `.env.example`, AUTH-SETUP and README: phase 57); `app/members.css` and `app/globals.css` (no CSS is touched here); `lib/content.ts`; `lib/members.ts`; `proxy.ts`; the auth routes `app/auth/*`; `package.json` dependencies (phase 55 is the only dependency editor in the wave; phase 53 changes only the `build:e2e` script); any Supabase, Vercel, Convex or GitHub write, any deploy, any push.

## Evidence

Verified live (read-only, 2026-10-28; Management API and public endpoints; the project `xpfoidcvbwmpbwodjvqb` is shared with other apps):

| Fact | Consequence for this phase |
|------|----------------------------|
| Google, X (OAuth 2.0, PKCE), email and Ethereum plus Solana web3 are ON; `external_x_email_optional` is TRUE | The five keys exist server-side; the fake mirrors this shape |
| `external_phone_enabled` is FALSE while `hook_send_sms_enabled` is TRUE; GoTrue refuses phone OTP with `phone_provider_disabled` when the provider toggle is off | The text key is "Soon" today for a configuration reason, not a code bug; the fake's default settings keep phone off, as live |
| `rate_limit_email_sent` is 2 per hour (project-wide), `rate_limit_web3` 30, `rate_limit_sms_sent` 30, captcha OFF | `rate_limited` is a first-class code; the web3 availability probe spends the web3 budget |
| Vercel production has no `TWILIO_*` and no `SEND_SMS_HOOK_SECRET` | Phase 56 concern; recorded so no one enables the Phone provider early |
| Next 16.3.6 default browser targets: Chrome 111, Edge 111, Firefox 111, Safari 16.4 (`node_modules/next/dist/docs/03-architecture/supported-browsers.md`), no `browserslist` in package.json | A "fairly old" phone may sit below the floor; see the root-cause note |
| Convex reads no identity (no `getUserIdentity`); the browser holds capability tokens; Convex runs behind Next routes with `SITE_SERVER_SECRET` | Convex is untouched (D-B in the orchestrator bundle) |

Verified in the repository (HEAD 914669a, branch `feat/auth-mobile-login`):

- `components/auth/SignIn.tsx` is one 385-line client component with zero tests. `fail()` (line 119) discards the Supabase error and shows one of two strings, so a mobile failure leaves no trace anywhere. The two `signInWithWeb3` chain branches (lines 212-223) are byte-identical apart from the chain literal.
- `lib/auth-methods.ts` (49 lines) reads `GET /auth/v1/settings` server-side with `next.revalidate: 300`; `providerLive("x")` counts any 3xx as "on"; `web3Live()` posts a fabricated signature to the live token endpoint. No tests.
- `app/login/page.tsx` awaits `authMethods()` on the server, so `page.route` cannot intercept it, and the e2e build loads `.env.local`, which points at the live project. The current e2e setup is therefore not hermetic and cannot test `/login` at all. This is the blocker the fake Supabase removes.
- The house test pattern is pure modules with injected IO, vitest `node` project only (no jsdom, no testing-library), route tests that call the exported handler with signed requests (`app/api/auth/sms-hook/route.test.ts`). `vitest.config.mts` includes `lib/**/*.test.ts` and `app/**/*.test.ts`.
- Library facts (auth-js 2.117.2, ssr 0.12.7, recon-sf): `signInWithWeb3` falls back to `window.ethereum` / `window.solana` and throws "No compatible Ethereum wallet interface on the window object" when absent (GoTrueClient.js:1397-1398). `@supabase/ssr` forces PKCE and stores the verifier in a cookie ending `-code-verifier`. Error codes exist for rate limits (`over_request_rate_limit`, `over_email_send_rate_limit`, `over_sms_send_rate_limit`), `request_timeout`, `hook_timeout`, `provider_disabled`, `email_provider_disabled`, `phone_provider_disabled`, `signup_disabled`, `otp_expired`, `otp_disabled`, `flow_state_not_found`, `flow_state_expired`, `bad_oauth_state`, `bad_oauth_callback`, `provider_email_needs_verification`, `captcha_failed`, `sms_send_failed` (checked in `node_modules/@supabase/auth-js/dist/module/lib/error-codes.d.ts`; there is no `web3_*` provider-disabled code in this version). `AuthRetryableFetchError` carries network failures.
- Next 16: a `fetch` with `next.revalidate: 0` is not cached, and only `200` responses are stored by the data cache (`node_modules/next/dist/docs/01-app/03-api-reference/04-functions/fetch.md`, `node_modules/next/dist/server/lib/patch-fetch.js:696`). Shell environment variables win over `.env.local` (`node_modules/next/dist/docs/01-app/02-guides/environment-variables.md`, load order).

## Research conclusions (full reports in /tmp/swc-auth/recon-{ra,rb,rc,rd,se,sf}.md, read 2026-10-28)

- **The Gmail takeover is not an Apple Universal Link or Android App Link on the Google OAuth URL.** Apple's AASA CDN for `accounts.google.com` lists only a sign-in sample app and a YouTube path; `accounts.google.com/.well-known/assetlinks.json` lists only the Play Store (recon-rb section 0). Ranked likely causes, none reproduced: the owner's account approves 2-step sign-in with a "Google prompt" delivered to the Gmail app (https://support.google.com/accounts/answer/7026266); the page was opened from a link inside Gmail (Custom Tab or embedded view); a failed Google step led to the email-link fallback.
- **Google blocks embedded webviews** (`disallowed_useragent`; https://developers.google.com/identity/protocols/oauth2/policies#browsers). Gmail's own Custom Tab is allowed and cannot be detected by user agent. Detection can only inform, never gate.
- **X mobile has a live external problem.** X staff report that `/i/oauth2/authorize` 404s for users not logged in to x.com, especially on mobile and in-app browsers (https://devcommunity.x.com/t/oauth-2-0-authorization-endpoint-returning-page-doesnt-exist-for-all-apps/262920, 2026-04-16), and "Something went wrong" after consent on mobile (https://devcommunity.x.com/t/oauth-2-0-authorization-fails-after-consent-before-callback-app-id-33519619/277874, 2026-10-13). Mitigated with copy in phase 54; not fixable in our code.
- **Mobile wallets inject nothing into ordinary mobile browsers**, so `window.ethereum` / `window.solana` are absent and `auth.states.noWallet` shows. Fix paths (deep links into the wallet's browser, injected providers, a WalletConnect catch-all) are phase 55. Supabase verifies externally owned accounts only (ecrecover; Solana ed25519 and Ledger off-chain); no Edge Function is needed (recon-ra, recon-rd; D-A).
- **Free SMS with a branded sender does not exist for production**; the ACMA SMS Sender ID Register has been in force since 1 July 2026 and unregistered alphanumeric IDs show as "Unverified" (recon-rc). Phase 56 builds dark and writes the decision record.
- **Old-phone support floor:** server-rendered anchors work without hydration; everything else is progressive enhancement (D-I). This phase supplies the detection and capability data those fallbacks key off.

## Root-cause note (confirmed versus hypothesis)

No one has reproduced anything on a phone. The table is deliberate about what is known.

| Symptom | Status | Basis |
|---------|--------|-------|
| Wallet sign-in says no wallet on a phone | **Confirmed by code reading** (not on a device) | `SignIn.tsx:205-207` and `:313` show `auth.states.noWallet` whenever `window.ethereum` / `window.solana` is absent; auth-js throws the same condition. Mobile browsers do not inject wallets |
| Non-Phantom injected Solana wallets fail | **Confirmed in the code path, not per wallet** | `detectInjectedWallets` passes `solflare`, `backpack` and `braveSolana` objects without `connect()`; auth-js needs `publicKey.toBase58()` (recon-sf section 1). Which wallets expose a null `publicKey` before connect is [INFERENCE] |
| "Text me a code" is greyed out ("Soon") | **Confirmed** | Live `external_phone_enabled` is FALSE |
| A mobile failure cannot be diagnosed | **Confirmed** | `fail()` discards the error; there is no log, no code, no reference id. This is the root of this phase |
| `/login` cannot be tested end to end | **Confirmed** | Server-side settings fetch against the live project; no fake |
| Google "opens Gmail" | **Hypothesis**, three ranked causes above | Not a Universal Link (verified); the rest is inference from Google's help pages and secondary sources |
| Email link needed after Google | **Hypothesis** | The email-link key is the only other route; the project-wide 2-per-hour email limit makes it unreliable too (confirmed value) |
| X fails on the phone | **Hypothesis**, external | X staff posts above; our authorize request loads (HTTP 200, live probe); whether the owner's X developer app has credits and "Request email from users" is unchecked |
| The old phone cannot run the page | **Hypothesis** | Phone model, OS and browser are unknown. If its engine is below Chrome 111 / Safari 16.4 the client bundle may not hydrate; the 3D engine needs a modern browser regardless |

Nothing in this phase claims to fix a root cause. It makes the next four phases measurable.

</domain>

<decisions>
## Implementation Decisions

### Module layout and contract

- **D-01 [orchestrator]:** Lane-owned directories so parallel lanes never touch one file: `lib/auth/core/*` is created here and frozen afterwards (a lane that needs a core change records it as CORE-DELTA in its summary); `lib/auth/oauth/*` is phase 54, `lib/auth/wallet/*` phase 55, `lib/auth/sms/*` phase 56. This phase creates only each lane's `codes.ts` and `messages.ts`; the lanes own and may amend them. UI: `components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx` here (AuthKeys passes to phase 54), `components/auth/phone/PhonePanel.tsx` (phase 56 afterwards), `components/auth/wallet/WalletPanel.tsx` (phase 55 afterwards).

- **D-02 [orchestrator]:** `AuthErrorCode = CommonCode | OAuthCode | WalletCode | SmsCode`, built from `as const` arrays in the lane `codes.ts` files. `authMessages` is a `Record<AuthErrorCode, AuthMessage>` composed from the common messages and each lane's `Record<LaneCode, AuthMessage>`, so a code without a message fails typecheck. A runtime test asserts the lane unions are disjoint (a spread of records would silently let one lane overwrite another). All codes are lowercase snake_case, URL-safe, because they travel in `/login?error=<code>&ref=<id>`.

- **D-03 [assumption]:** The normalizers live in core and are table-driven from lane-exported maps, so AUF-01 is provable in this phase: `fromSupabaseError(error, ctx)` (reads `code`, `status`, retryable-fetch failures, `ctx.online === false`), `fromCallbackParams({ error, error_code, error_description })` (GoTrue redirects provider failures with these in the query) and `fromProviderError(error)` (numeric EIP-1193 codes: 4001 rejected, 4100 locked, 4200 unsupported method, -32002 pending; anything else becomes `unexpected`). Each lane's `codes.ts` exports its own table (`supabaseCodes` everywhere, plus `callbackCodes` for oauth and `providerErrorCodes` for wallet); phases 54 and 55 refine them in their own `errors.ts`. The raw error text is never returned. Rejected: leaving the normalizers to the lanes (AUF-01 would be unprovable here and three lanes would invent three shapes).

- **D-04 [orchestrator]:** Copy is preserved by reference. `unexpected` uses `auth.states.failed`, `not_configured` uses `auth.states.unavailable`, `no_wallet_detected` uses `auth.states.noWallet`, `invalid_phone` uses `auth.states.phoneFormat`; `lib/content.ts` is not edited. New copy (rate limit, offline, timeout, in-app, wallet, OTP) lives in the lane and core `messages.ts` files in the house tone (plain, friendly, curly apostrophes, no provider jargon). The legacy `unavailable()` regex (`not enabled|disabled|unsupported|provider` in the message) survives as the last fallback for an error without a `code`, so a provider that is switched off still reads as "isn't switched on yet". One visible change is intended and stays out of the baseline: a rate-limit, offline or timeout failure now reads as its own message instead of the generic "That didn't work" (that is what AUF-01 asks for).

- **D-05 [assumption]:** The flow reducer treats `success` as busy. Today `verifyCode` and `wallet` never clear `busy` on success; they navigate, and the keys stay disabled until the page changes. Keeping that avoids a double-submit flash. Email-sent and code-sent are not success: they end the flow with an `ok` announcement through a `settle` event, which clears busy (as `sendLink` and `sendCode` do today). `AuthFlowPhase` from the shared contract is unchanged; `settle` returns the state to `idle`.

- **D-06 [assumption]:** `AuthStatus` renders the same single `<p class="auth__status auth__status--<tone>" role="status" aria-live="polite">`. The reference id is exposed as a `data-ref` attribute, not as visible text: this phase adds no copy and no class names (the e2e baseline pins both). A `neutral` tone adds no modifier class (the stylesheet has `--ok` and `--error` only). `AuthMessage.action` is carried but not rendered here; phase 57 decides how actions appear.

- **D-07 [assumption]:** `phone` and `codeSent` stay in `SignIn` and reach `PhonePanel` as props. Today closing and reopening the phone panel keeps the typed number and the code screen because the state lives in `SignIn`; moving it into a conditionally rendered panel would reset it. Phase 56 may move the state once it owns the panel.

### Telemetry

- **D-08 [orchestrator]:** `authLog(event)` writes one JSON line per event: `{ scope: "auth", ts, event, method, outcome, code, uaClass, ref, status }`. The event type is a closed set of fields, so extra keys cannot be logged, and every string is passed through a redactor (JWT shapes, long hex, 0x addresses, base58 strings of address length, emails, phone numbers, any opaque token of 32 or more URL-safe characters). `refId()` is 8 to 12 lowercase base32 characters from `crypto.getRandomValues` with a `Math.random` fallback for old engines, in `log.ts` because the spec fixes it there; `log.ts` therefore imports nothing from Node so the client bundle can use it.

- **D-09 [assumption]:** `POST /api/auth/event` is best-effort: body at most 1 KB (413 above, checked on `content-length` and on the decoded body), zod strict schema (event, method?, outcome, code?, ref?), `uaClass` derived from the request header and never taken from the body, answer 204 with no body, invalid input 400 with no detail, an in-memory per-instance limiter of 30 events a minute keyed by a SHA-256 of the client address with a per-process random salt (documented as best effort: serverless instances do not share memory). Nothing is stored; the only sink is the log line. `sendBeacon` posts a `Blob`, so the route parses `request.text()` whatever the content type. `useAuthFlow` reports start, failure, success and cancel with method, code and ref only. Rejected: persisting events in Supabase (shared project, schema change, PII risk), Vercel custom events (plan-gated, not searchable by ref), a third-party error tracker (new dependency, new data processor).

### Environment and state

- **D-10 [orchestrator]:** `detectEnvironment(ua)` is pure and fails open: an unknown, empty or malformed user agent returns `{ os: "other", browser: "other", mobile: false, inApp: null, walletBrowser: null }`, never throws and never blocks a method. In-app list per AUF-02: Facebook (`FBAN|FBAV|FB_IAB|FBIOS|FB4A`), Messenger, Instagram, Threads (`Barcelona`), TikTok (`musical_ly|trill_|TikTok`), Snapchat, LinkedIn (`LinkedInApp`), X (`Twitter for (iPhone|Android)`), Line, WeChat (`MicroMessenger`), Kakao (`KAKAOTALK`), Pinterest, then shape fallbacks: Android `; wv)` and an iOS user agent without `Safari/`. iPadOS reports a Macintosh user agent, so the iOS shape check skips it. `uaClass(env)` returns a short stable class (`ios-safari`, `android-chrome`, `ios-instagram`) with no version, so logs stay low-cardinality. Detection informs copy and layout; it never gates a method, because Gmail's own tab is undetectable and a false positive would lock a real user out.

- **D-11 [assumption]:** The pending-flow record is `auth.flow.v1`: `{ v: 1, flowId, method, phase, startedAt, expiresAt, returnTo, data? }`, `expiresAt - startedAt` at most 10 minutes, `returnTo` passed through `safeReturnPath` (fallback `/account`), `data` limited to the keys `chain`, `wallet`, `step`, `provider`, `attempt` with values that are a boolean, an integer 0 to 1000, or a string matching `^[a-z][a-z0-9_-]{0,23}$`. That shape excludes addresses (42 characters, `0x`), Solana keys (at least 32 characters), signatures, tokens, nonces and phone numbers by construction, not by a blocklist. Storage chain localStorage, then sessionStorage, then a module-level map; every access is in try/catch (old Safari private mode throws on `setItem`). Writes go to the first store that accepts them; reads check the chain in order, return the first valid unexpired record, and clear any expired or corrupt one everywhere. localStorage is first because a return from an OAuth page or a wallet can land in a different tab of the same browser [INFERENCE: not tested on iOS]. Rejected: cookies (sent on every request, capped by ITP when written by script), IndexedDB (asynchronous, more failure modes, no benefit at this size).

### Availability model

- **D-12 [assumption]:** `authMethods(deps?)` keeps the live semantics and makes every branch explicit and tested: not configured gives all false; settings network error, non-OK status, invalid JSON or a non-object body gives email only; `external.x`/`external.twitter` decide X and only an absent key triggers the `providerLive("x")` probe; web3 keys decide the wallet and only their absence triggers the Web3 probe; `phone` is `Boolean(external.phone)`; `email` is `external.email !== false`. Two changes: the probe tightens "any 3xx" to "3xx with an absolute `Location` that carries no `error` query parameter", and the result gains `relay` (`NEXT_PUBLIC_REOWN_PROJECT_ID` set) and `captcha` (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` set). The Web3 probe's junk signature still spends `rate_limit_web3` (live: 30) but runs only when settings carry no `web3*` key; AUTH-SETUP.md records that on 2026-10-08 the live settings response listed `twitter` but no `x` key and no `web3*` keys (recon-se problem 7), and the keys may be missing again, so the probe stays as the fallback. Rejected: dropping the probe (would grey out a working wallet key if settings omit `web3*`).

- **D-13 [orchestrator]:** `authMethods` takes its cache window from `deps.revalidate`, else the server variable `AUTH_SETTINGS_REVALIDATE_SECONDS` (integer 0 or more, anything else means 300). Production never sets it, so the 300-second window is unchanged. The e2e start sets it to `0` because the Next data cache would otherwise keep the first settings response for five minutes and a test could not switch the fake's settings. Rejected alternatives: answering the fake's settings with a non-200 status so Next does not cache it (a fake that lies about GoTrue), a rebuild or a second Next server per scenario (minutes per run), intercepting in the browser only (the settings fetch is server-side), a route-segment `fetchCache` override in the page (changes production caching). The variable is a CORE-DELTA for phase 57 (`.env.example`, AUTH-SETUP).

- **D-14 [orchestrator]:** Clean cutover. `lib/auth-methods.ts` is deleted and every TypeScript importer (`app/login/page.tsx`, `components/auth/SignIn.tsx`) moves to `lib/auth/core/methods.ts` in the same plan. README.md, AUTH-SETUP.md, GMAIL-SETUP.md and DASHBOARD-NOTE.md still name the old file; docs belong to phase 57 (D-F), so this phase leaves them and the plan summary lists them for the orchestrator.

### Harness

- **D-15 [orchestrator]:** Hermetic by construction. `e2e/support/fake-supabase.mjs` (Node `http`, 127.0.0.1, default port 3481) is a second Playwright web server; `build:e2e` and the start command get `NEXT_PUBLIC_SUPABASE_URL` pointing at it and a dummy publishable key, so the client bundle and the server both talk to it (shell variables beat `.env.local`). Behaviour is switched per test through control endpoints (`/__control/reset`, `/__control/config`, `/__control/requests`). Ports are overridable (`E2E_PORT`, `E2E_FAKE_SUPABASE_PORT`) so private-snapshot runs use their own ports in 3490-3599. The fake answers CORS preflights because the browser at port 3468 calls it at port 3481. Its access tokens are unsigned and generated at run time with `alg: none`; no real GoTrue accepts them, and no token literal is committed. Every spec asserts that no browser request left for a host other than the two local ones and that the page HTML never names the live project.

- **D-16 [assumption]:** Specs locate things by structure (`.auth__keys .auth-key` by index, `.auth__panel`, `p.auth__status`) and compare shown text with the constants in `lib/content.ts` (`auth.states.*`), never with typed-in wording. That pins DOM and copy across the refactor without freezing a sentence in the test. Real navigation after a successful sign-in is stubbed by fulfilling `/account` in the browser, because the real route would call Supabase REST (`site_profiles`) which the fake does not implement. One worker, `reset()` before every test.

- **D-17 [orchestrator]:** Execution order inside wave 1. Both plans are wave 1 and declare no dependency, but they interleave: 53-01 tasks 1-4 (contracts, environment, telemetry, availability model and the importer cutover) land first, because the harness needs the `AUTH_SETTINGS_REVALIDATE_SECONDS` seam of task 4; then 53-02 builds the harness and records the baseline against the unsplit `SignIn.tsx`; then 53-01 tasks 5-6 (flow reducer, hook, the component split) land and the identical specs must still pass. This deviates from "baseline against the current code" in one respect only: `methods.ts` replaces `auth-methods.ts` before the baseline, a behaviour-equal change covered by its own unit tests. The UI, which is what the baseline pins, is still the pre-split UI.

- **D-18 [orchestrator]:** No new dependency (zod 4 is already installed), no `browserslist` change (D-I: the 3D engine needs a modern browser anyway; server-rendered anchors in phases 54 and 55 are the old-phone fallback). No WebKit Playwright project: the harness is Chromium only, like the rest of the e2e suite; Safari-engine coverage is a device check.

### Claude's Discretion

Exact event and outcome names inside the closed sets, the redactor's regular expressions, the in-memory limiter's window bookkeeping, message wording inside the house tone, and the internal helper names. Anything that changes a contract signature in `phase-specs.md` goes back to the orchestrator.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/login-entry.ts` `safeReturnPath` (via `lib/http.ts` `safeNext`): the one same-origin path validator; use it for `returnTo` and for any `next`.
- `lib/webhook.ts` and `app/api/auth/sms-hook/route.test.ts`: the model for route handler tests that call the exported `POST` directly.
- `lib/login-entry.test.ts`: the model for state-machine tests with injected IO.
- `components/Toast.tsx` listens for the `swc:toast` window event (`{ tone, message }`); `RecoveryPanel` keeps using it as `SignIn.tsx` does today.
- `e2e/mobile-fit.spec.ts`: the model for `test.use({ viewport, isMobile: true, hasTouch: true })` blocks and `page.on("pageerror")` collection. Specs already import `@/lib/...` (see `e2e/hero-clearance.spec.ts`), so a spec can import `auth` from `@/lib/content`.
- `playwright.config.ts`: one `webServer` today (`npm run build:e2e && PORT=3468 NEWS_CONTENT_DIR=e2e/fixtures/news ... next start`, url `/news`, timeout 600 s), one worker, SwiftShader args.
- Next route handler conventions: `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md` (Web `Request`/`Response`; an unexported method answers 405 automatically).

### Integration Points
- `app/login/page.tsx` today: `currentUser()` redirect, `authMethods()`, `labels` for the 3D "gate" rig (`key-0` to `key-4` name the five keys in order), `error={Boolean(params.error)}`. After this phase it passes `failure` (a plain serializable `AuthFailure` or undefined) from `parseLoginFailure(params)`. The `labels` array and the chapter structure do not change.
- `proxy.ts` matcher includes `/login` and `/auth/:path*`; it calls `getUser()`, which makes no network call without a session cookie, so `/login` in a fresh browser context touches the fake only for settings. After a stubbed sign-in the cookies stay in the browser but the stubbed `/account` never reaches the server.
- `app/auth/callback/route.ts` and `confirm/route.ts` still redirect with `?error=callback` and `?error=confirm`; `parseLoginFailure` keeps those two legacy values working (`callback` gives `unexpected`, `confirm` gives `interrupted_flow`) until phase 54 rewrites the callback.
- `components/auth/SignIn.tsx` map before the split (line numbers at HEAD 914669a): `detectInjectedWallets` 29-58 and `evmName` 18-27 (to `wallet/WalletPanel.tsx`), `EMBLEMS` and `Emblem` 60-84 (to `AuthKeys.tsx`), `unavailable` 86-88 (becomes the `fromSupabaseError` fallback), `RECOVERY_BODY` and `RECOVERY_SENT` 90-91 and `toast` 93-95 (to `RecoveryPanel.tsx`), state 98-103, announce effect 105-115 (to `WalletPanel`), `callback` 118, `oauth` 125-132, `sendLink` 134-143, `requestRecovery` 145-165, `e164`/`sendCode`/`verifyCode` 167-201 (to `PhonePanel`), `wallet` 203-234 (to `WalletPanel`, branches collapsed), keys 236-242 and key buttons 247-261 (to `AuthKeys`), panels 264-337, trouble toggle 339-346, recovery form 348-367, status 369-371 (to `AuthStatus`), terms 372-382.
- DOM that the baseline pins and the split must keep: wrapper `div.auth[data-reveal]`; `div.auth__keys` with five `button.auth-key` (class `auth-key is-open` when open; `aria-expanded` only on email, phone and wallet; `disabled` when busy or the method is off; spans `auth-key__index`, svg `auth-key__emblem`, `auth-key__label`, `auth-key__soon`); `form.auth__panel` or `div.auth__panel.auth__panel--row`; `button.auth__trouble.text-link`; `p.auth__status` with `role="status"` and `aria-live="polite"`; `p.auth__terms`.

### Gaps this phase closes (measured, not guessed)
- Tests for the auth surface: 0 today for `SignIn.tsx`, `lib/auth-methods.ts`, `lib/members.ts`, `app/auth/*`; the plan adds vitest for every new pure module and the event route, and an e2e baseline for the five methods.
- Mobile failure observability: 0 log lines today for a client-side auth failure.
- Duplicate wallet branches: 2 byte-identical, collapse to 1.

</code_context>

<specifics>
## Specific Ideas

### Owner and user actions this phase needs

None is needed to land or verify this phase; it is local only and writes nothing to a hosted system. For orientation, the dashboard steps that later phases need are listed once here (names only, never values; each is performed by the owner, never by the code):

| Step | Where | Needed by |
|------|-------|-----------|
| Confirm the project is shared before touching auth settings: Supabase dashboard, project xpfoidcvbwmpbwodjvqb, Authentication | Supabase | all |
| Raise the email send rate limit above 2 per hour: Authentication, Rate Limits, "Rate limit for sending emails" | Supabase | 54 (email stays a fallback) |
| Switch the Phone provider on only after `SEND_SMS_HOOK_SECRET` and the sign-in sender variable (`AUTH_SMS_SENDER` or `TWILIO_FROM`) are live in Vercel: Authentication, Providers, Phone | Supabase, Vercel | 56 |
| Check "Request email from users" and that the developer account has credit: developer console, the X app, User authentication settings and billing | X | 54 |
| Create a Reown project and copy its project id into `NEXT_PUBLIC_REOWN_PROJECT_ID` (Vercel, Production and Preview) | Reown, Vercel | 55 |
| Create a Turnstile site and put its site key in `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and its secret in the Supabase CAPTCHA settings | Cloudflare, Supabase | 56 (optional) |

### Device checks that remain pending-user

The harness proves behaviour in Chromium at 390x844 with touch. It cannot prove behaviour on the owner's phone. After this phase merges to a preview deployment the owner is asked for three observations (no step of this phase depends on the answers):
1. The phone's make, model, operating system version and browser name and version (Settings, About).
2. Whether `/login` shows the five keys and whether tapping "Sign in with a wallet" opens a panel (that tells us whether the page hydrates on that engine).
3. Whether the same page opened from a link inside Gmail behaves differently from one typed into the browser address bar.
Real-device checks for the flows themselves are recorded in the verification of phases 54 to 56 (Google prompt in the Gmail app, X with and without the app installed, a wallet's in-app browser).

### Private snapshot recipe for Playwright and builds

`rm -rf /tmp/swc-<id> && mkdir /tmp/swc-<id> && rsync -a --exclude .next --exclude node_modules --exclude .git --exclude test-results /root/src/repos/spectrumwebco-marketing/ /tmp/swc-<id>/ && cp -al /root/src/repos/spectrumwebco-marketing/node_modules /tmp/swc-<id>/node_modules`, then in the snapshot `E2E_PORT=<3590-3599> E2E_FAKE_SUPABASE_PORT=<3590-3599, different> NEXT_TELEMETRY_DISABLED=1 nice -n 10 npx playwright test e2e/login.spec.ts --timeout=120000`. Never use ports 3468 or 3470-3480 from a snapshot, and never `pkill -f next`.

### Numbers

- Event body limit 1024 bytes; limiter 30 events per minute per hashed address; pending record 10 minutes; ref id 8 to 12 characters; settings cache 300 seconds unless `AUTH_SETTINGS_REVALIDATE_SECONDS` says otherwise.
- Viewports for the baseline: 1440x900 and 390x844 with `isMobile` and `hasTouch`.

</specifics>

<deferred>
## Deferred Ideas

- A WebKit (Safari engine) Playwright project, and a hosted real-device farm: worth it once the flows are final (phase 57 sweep decides).
- jsdom or testing-library component tests: the house pattern is pure modules plus e2e, so components are covered by the harness.
- Persisting auth events (a table, or a log drain with search by `ref`): revisit if support requests need it.
- A Supabase Edge Function bridge for contract wallets (EIP-1271) and other chains: the safe design is recorded in D-A (Next route with `admin.createUser`, `generateLink(magiclink)`, `verifyOtp(token_hash)` and a server nonce table); never mint JWTs. Not built.
- Convex custom-JWT identity (ES256 JWKS verified live): documented in phase 57, not wired.
- Lowering the compile target with `browserslist` for pre-2023 phones: rejected for now (D-I, D-18); revisit only if the device checks show the page cannot hydrate and the owner wants those phones supported.
- Rendering `AuthMessage.action` as buttons (open in browser, unlock wallet, wait): phase 57.

</deferred>

---

*Phase: 53-auth-foundations-and-test-harness*
*Context gathered: 2026-10-28*
