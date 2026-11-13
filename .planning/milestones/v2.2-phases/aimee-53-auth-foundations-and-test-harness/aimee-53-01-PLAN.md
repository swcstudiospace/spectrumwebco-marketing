---
phase: aimee-53-auth-foundations-and-test-harness
plan: aimee-53-01
type: execute
wave: 1
depends_on: []
files_modified:
  - lib/auth/core/types.ts
  - lib/auth/core/errors.ts
  - lib/auth/core/errors.test.ts
  - lib/auth/core/messages.ts
  - lib/auth/core/environment.ts
  - lib/auth/core/environment.test.ts
  - lib/auth/core/pending.ts
  - lib/auth/core/pending.test.ts
  - lib/auth/core/log.ts
  - lib/auth/core/log.test.ts
  - lib/auth/core/report.ts
  - lib/auth/core/report.test.ts
  - lib/auth/core/methods.ts
  - lib/auth/core/methods.test.ts
  - lib/auth/core/flow.ts
  - lib/auth/core/flow.test.ts
  - lib/auth/core/use-auth-flow.ts
  - lib/auth/oauth/codes.ts
  - lib/auth/oauth/messages.ts
  - lib/auth/wallet/codes.ts
  - lib/auth/wallet/messages.ts
  - lib/auth/sms/codes.ts
  - lib/auth/sms/messages.ts
  - app/api/auth/event/route.ts
  - app/api/auth/event/route.test.ts
  - components/auth/SignIn.tsx
  - components/auth/AuthKeys.tsx
  - components/auth/AuthStatus.tsx
  - components/auth/EmailPanel.tsx
  - components/auth/RecoveryPanel.tsx
  - components/auth/phone/PhonePanel.tsx
  - components/auth/wallet/WalletPanel.tsx
  - app/login/page.tsx
  - lib/auth-methods.ts
autonomous: true
requirements:
  - AUF-01
  - AUF-02
  - AUF-03
  - AUF-04
  - AUF-05
  - AUF-06
must_haves:
  truths:
    - Every sign-in failure has one code from one exhaustive union, each code has a message and a next action, and a table-tested normalizer maps Supabase errors, provider callback parameters and EIP-1193 wallet errors to those codes without returning raw provider text, per D-02, D-03 and D-04.
    - detectEnvironment classifies the in-app browsers named in AUF-02 plus the OS and browser class from real user-agent strings and fails open for unknown or empty agents, per D-10.
    - A pending sign-in flow is a schema-validated record of at most 10 minutes that holds no token, signature, nonce, address or phone number by shape, lives in localStorage then sessionStorage then memory, and is cleared when expired or corrupt, per D-11.
    - authLog writes one redacted line per auth event from a closed set of fields, and POST /api/auth/event accepts one schema-validated event of at most 1 KB, answers 204, 400 or 413 and never reflects input, per D-08 and D-09.
    - authMethods lives in lib/auth/core/methods.ts with an injectable fetch and cache window, tests for the settings parse, the X and Web3 probes and every failure branch, and relay and captcha flags; lib/auth-methods.ts no longer exists and no TypeScript file imports it, per D-12, D-13 and D-14.
    - The login screen is split into AuthKeys, EmailPanel, PhonePanel, WalletPanel, RecoveryPanel and one AuthStatus live region around a pure flow reducer, with the same DOM, class names and copy for every existing flow and the duplicated wallet chain branches collapsed to one call, per D-05, D-06 and D-07.
  artifacts:
    - lib/auth/core exports the shared contract of the phase specs (types, errors, messages, environment, pending, log, report, methods, flow, use-auth-flow) and is the only place a lane imports shared auth types from.
    - lib/auth/{oauth,wallet,sms}/{codes,messages}.ts hold each lane's code array, Supabase and provider tables and its Record of messages; phases 54, 55 and 56 own them afterwards.
    - app/api/auth/event/route.ts is the one client-to-log endpoint.
    - components/auth/* is the split login screen; AuthKeys passes to phase 54, PhonePanel to phase 56 and WalletPanel to phase 55.
  key_links:
    - lib/auth/core/errors.ts composes authMessages from lib/auth/core/messages.ts and the three lane messages.ts files; a missing code fails tsc.
    - lib/auth/core/log.ts exports the event and outcome sets that app/api/auth/event/route.ts and lib/auth/core/report.ts share, and the redactor that authLog applies.
    - lib/auth/core/methods.ts reads AUTH_SETTINGS_REVALIDATE_SECONDS; plan 53-02 sets it to 0 for the e2e server so the fake Supabase settings can change between tests.
    - app/login/page.tsx passes parseLoginFailure(searchParams) to SignIn as the failure prop, and /auth/callback and /auth/confirm keep emitting the legacy error=callback and error=confirm values that parseLoginFailure still understands.
    - components/auth/AuthKeys.tsx and the panels keep the class names and DOM that e2e/login.spec.ts (plan 53-02) pins.
---

<objective>
Give every sign-in method one typed contract (codes, messages, normalizers, environment detection, pending-flow state, redacted logging, availability), replace lib/auth-methods.ts, and split components/auth/SignIn.tsx into per-method components around one status live region without changing any existing flow. Purpose: close AUF-01 through AUF-05 and the split half of AUF-06 so phases 54, 55 and 56 can work in separate directories on a measurable base. Status: planned.

Execution order inside wave 1 (D-17): tasks 1 to 4 first; then plan 53-02 builds the fake Supabase and records the baseline against the unsplit SignIn.tsx; then tasks 5 and 6, after which the same e2e specs must pass unchanged.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-CONTEXT.md
@/tmp/swc-auth/facts.md
@/tmp/swc-auth/phase-specs.md
@components/auth/SignIn.tsx
@app/login/page.tsx
@lib/auth-methods.ts
@lib/content.ts
@lib/http.ts
@lib/login-entry.ts
@lib/phone.ts
@app/api/auth/sms-hook/route.ts
@app/api/auth/sms-hook/route.test.ts
@vitest.config.mts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Shared contract, lane code and message files, normalizers</name>
  <files>lib/auth/core/types.ts, lib/auth/core/messages.ts, lib/auth/core/errors.ts, lib/auth/core/errors.test.ts, lib/auth/oauth/codes.ts, lib/auth/oauth/messages.ts, lib/auth/wallet/codes.ts, lib/auth/wallet/messages.ts, lib/auth/sms/codes.ts, lib/auth/sms/messages.ts</files>
  <action>
**types.ts.** Export exactly the contract in /tmp/swc-auth/phase-specs.md (AuthMethod, AuthFlowPhase, AuthFailure, AuthFlowState, AuthAction, AuthMessage). Next to `AuthMethod` export the runtime array `AUTH_METHOD_IDS = ["google","x","email","phone","wallet","recovery"] as const` and derive the type from it, so the event route can build a zod enum from the same source. `AuthFailure` imports `AuthErrorCode` as a type from errors.ts (a type-only cycle is fine). Keep optional keys absent, never `undefined`, because `AuthFailure` is passed from the server page to a client component as a prop.

**Lane files.** For each lane create `codes.ts` with `export const <lane>Codes = [...] as const`, `export type OAuthCode | WalletCode | SmsCode = (typeof <lane>Codes)[number]`, and the tables below, and `messages.ts` with `export const <lane>Messages: Record<LaneCode, AuthMessage>`. Codes are the ones in phase-specs.md: oauth interrupted_flow, provider_error, email_needs_verification, signup_disabled, callback_invalid; wallet no_wallet_detected, wallet_locked, request_rejected, request_pending, connection_timeout, unsupported_account, signature_invalid, wallet_server_failed, wallet_env_unsupported, wallet_library_failed; sms invalid_phone, country_unsupported, otp_expired, otp_invalid, otp_attempts_exceeded, sms_unavailable, captcha_failed.
- `supabaseCodes: Partial<Record<string, LaneCode>>` in every lane. oauth: flow_state_not_found, flow_state_expired, pkce_code_verifier_not_found to interrupted_flow; bad_oauth_state, bad_oauth_callback to callback_invalid; provider_email_needs_verification to email_needs_verification; signup_disabled to signup_disabled. wallet: validation_failed and bad_json to signature_invalid; unexpected_failure to wallet_server_failed. sms: otp_expired to otp_expired; otp_disabled and sms_send_failed to sms_unavailable; captcha_failed to captcha_failed; validation_failed to invalid_phone. (`validation_failed` is deliberately in two lanes; the method in the error context picks the lane, see errors.ts.)
- oauth also exports `callbackCodes: Partial<Record<string, OAuthCode | "cancelled">>` for GoTrue `error_code` and OAuth `error` values: access_denied to cancelled; server_error, temporarily_unavailable, unauthorized_client, invalid_scope and unexpected_failure to provider_error; invalid_request to callback_invalid; plus the same entries as its `supabaseCodes`.
- wallet also exports `providerErrorCodes: Partial<Record<number, WalletCode | "cancelled">>` for EIP-1193 numeric codes: 4001 to request_rejected, 4100 to wallet_locked, 4200 to wallet_env_unsupported, -32002 to request_pending. Wallet-library error names (Solana adapters) are left to phase 55; do not guess them.
- Messages: each `text` is plain, friendly, at most 140 characters, uses curly apostrophes like lib/content.ts `auth.states`, names no provider internals, and never interpolates input. `tone`, `retryable` and `action.kind` per code: oauth interrupted_flow error/true/retry, provider_error error/true/other_method, email_needs_verification error/false/other_method, signup_disabled error/false/other_method, callback_invalid error/true/retry; wallet no_wallet_detected error/false/open_wallet, wallet_locked error/true/unlock_wallet, request_rejected neutral/true/retry, request_pending error/true/wait, connection_timeout error/true/retry, unsupported_account error/false/other_method, signature_invalid error/true/retry, wallet_server_failed error/true/retry, wallet_env_unsupported error/false/open_wallet, wallet_library_failed error/true/other_method; sms invalid_phone error/true/none, country_unsupported error/false/other_method, otp_expired error/true/retry, otp_invalid error/true/none, otp_attempts_exceeded error/false/wait, sms_unavailable error/false/other_method, captcha_failed error/true/retry. Reuse the legacy strings by reference: wallet `no_wallet_detected.text` is `auth.states.noWallet` and sms `invalid_phone.text` is `auth.states.phoneFormat` (import `auth` from "@/lib/content"; do not edit content.ts).

**core/messages.ts.** `commonMessages: Record<CommonCode, AuthMessage>` for not_configured (text `auth.states.unavailable`, error, false, other_method), rate_limited (error, true, wait), network (error, true, retry), offline (error, true, retry), timeout (error, true, retry), unsupported_env (error, false, open_browser), cancelled (neutral, true, retry), unexpected (text `auth.states.failed`, error, true, retry); and `workingMessage` (text `auth.states.working`, tone ok, retryable false). Action labels are short imperatives (for example "Try again", "Pick another method").

**errors.ts.** Export `commonCodes`, `CommonCode`, `authErrorCodes` (the concatenation of all four arrays), `AuthErrorCode`, `isAuthErrorCode(value: string)`, `authMessages` (spread of common and lane messages, typed `Record<AuthErrorCode, AuthMessage>`), `failure(code, method?, retryAfterSeconds?)` (fresh `refId()` from log.ts), `describe(failure): AuthMessage`, and the three normalizers:
- `fromSupabaseError(error: unknown, ctx: { method?: AuthMethod; online?: boolean }): AuthFailure`, structural (no `instanceof`, so it works across bundles). Precedence: `ctx.online === false` gives offline; a network failure (`name === "AuthRetryableFetchError"`, `status === 0`, a `TypeError`, or status 502 or 503) gives network, status 504 gives timeout; status 429 or a rate-limit code gives rate_limited; then the code lookup in this order: the lane for `ctx.method` (google and x oauth, wallet wallet, phone sms, email and recovery oauth), the common table (over_request_rate_limit, over_email_send_rate_limit, over_sms_send_rate_limit to rate_limited; request_timeout and hook_timeout to timeout; provider_disabled, email_provider_disabled, phone_provider_disabled, oauth_provider_not_supported to not_configured; unexpected_failure to unexpected), then the other lanes; with no `code`, the legacy regex `/not enabled|disabled|unsupported|provider/i` on the message gives not_configured; otherwise unexpected. The error message text is read only for that regex and is never copied into the result.
- `fromCallbackParams(params: { error?: string | null; error_code?: string | null; error_description?: string | null }): AuthFailure`: `error_code` first through oauth `callbackCodes`, then the merged Supabase tables, then `error`, then a case-insensitive "code verifier" or "flow state" in the description gives interrupted_flow; any other present parameter gives provider_error; none present gives unexpected.
- `fromProviderError(error: unknown): AuthFailure`: numeric `code` (or `error.code` of a nested `cause`) through wallet `providerErrorCodes`; a Supabase-shaped error is delegated to `fromSupabaseError` with method wallet; anything else unexpected. Method is wallet.
- `parseLoginFailure(params: URLSearchParams | Record<string, string | string[] | undefined>): AuthFailure | null`: null when there is no `error` parameter; `error` is accepted only if `isAuthErrorCode`; legacy `callback` gives unexpected, `confirm` gives interrupted_flow, any other string gives unexpected; `ref` is accepted only if it matches `^[a-z0-9]{6,16}$`, else a fresh ref; the input string is never echoed anywhere.

**errors.test.ts** (vitest, pure). Behaviour, not wording: (a) every code in `authErrorCodes` has a message with a non-empty `text`, a tone in the set, a boolean `retryable`, and an action whose `label` is non-empty and whose `kind` is in the set; no text contains "supabase", "gotrue", "auth-js" or "undefined"; (b) the four code arrays are pairwise disjoint and `authErrorCodes` has no duplicates; (c) `it.each` table for `fromSupabaseError` covering every key of every `supabaseCodes` and the common table with the right method, the `validation_failed` collision resolved by method (wallet gives signature_invalid, phone gives invalid_phone, no method gives unexpected), status 429, status 504, `AuthRetryableFetchError` shape, a `TypeError`, `online: false`, a message-only "provider is not enabled" error, an unknown code, a string, null and undefined input (all return a failure with a fresh ref and never throw); (d) `fromCallbackParams` table: access_denied gives cancelled, error_code beats error, the "PKCE code verifier not found" description gives interrupted_flow, unknown error gives provider_error, empty gives unexpected; (e) `fromProviderError` for 4001, 4100, 4200, -32002, an unknown number, a `{ code: "x" }` string code and a plain Error; (f) `parseLoginFailure`: no error gives null, each code round-trips, `callback` and `confirm` legacy values, an unknown or hostile string (`<script>`) gives unexpected and never appears in the result, array-valued params use the first value, a bad `ref` is replaced; (g) `failure()` refs differ between calls and match the ref pattern; (h) the legacy copy is kept by reference (`authMessages.unexpected.text === auth.states.failed`, `not_configured` to `unavailable`, `no_wallet_detected` to `noWallet`, `invalid_phone` to `phoneFormat`).
  </action>
  <verify>
    <automated>npx vitest run lib/auth/core/errors.test.ts --testTimeout=120000</automated>
    <automated>npx tsc --noEmit 2>&1 | rg "lib/auth/(core|oauth|wallet|sms)" ; test $? -eq 1</automated>
  </verify>
  <done>The test passes, tsc reports nothing in lib/auth, and deleting one entry from a lane messages record makes tsc fail on errors.ts (checked once by hand and reverted).</done>
</task>

<task type="auto">
  <name>Task 2: Environment detection and pending-flow state</name>
  <files>lib/auth/core/environment.ts, lib/auth/core/environment.test.ts, lib/auth/core/pending.ts, lib/auth/core/pending.test.ts</files>
  <action>
**environment.ts** (pure, no `window` access at import time). Export `OsClass = "ios" | "android" | "other"`, `BrowserClass = "safari" | "chrome" | "samsung" | "firefox" | "edge" | "opera" | "other"`, `InAppBrowser = "facebook" | "messenger" | "instagram" | "threads" | "tiktok" | "snapchat" | "linkedin" | "x" | "line" | "wechat" | "kakao" | "pinterest" | "android_webview" | "ios_webview"`, `Environment = { os; browser; mobile: boolean; inApp: InAppBrowser | null; walletBrowser: string | null }`, `detectEnvironment(ua: string | null | undefined): Environment`, `uaClass(env: Environment): string`, `Capabilities` and `probeCapabilities(win)`.
- Order of checks: name tokens first, most specific first (Messenger `FBAN/Messenger|Orca-Android` before Facebook `FBAN|FBAV|FB_IAB|FBIOS|FB4A`; Instagram; Threads `Barcelona`; TikTok `musical_ly|trill_|TikTok|BytedanceWebview`; Snapchat; LinkedIn `LinkedInApp`; X `Twitter for (iPhone|Android)`; Line `\bLine/`; WeChat `MicroMessenger`; Kakao `KAKAOTALK`; Pinterest), then shape fallbacks: Android `; wv)` gives android_webview; an iOS user agent (iPhone, iPod, iPad) with `AppleWebKit` and no `Safari/` gives ios_webview. iPadOS 13+ sends a Macintosh user agent and is not detected as iOS (state this limit in a comment).
- OS: iPhone, iPad or iPod gives ios; Android gives android; else other. Browser: `CriOS` chrome, `FxiOS` firefox, `EdgA|EdgiOS|Edg/` edge, `OPR|OPiOS` opera, `SamsungBrowser` samsung, `Chrome/` chrome, iOS or macOS user agent with `Version/` and `Safari/` safari, `Firefox/` firefox, else other. `mobile` is `/Mobi|Android|iPhone|iPod/`.
- `walletBrowser`: `MetaMaskMobile` gives "metamask" (required). Add Trust, Coinbase, Phantom, OKX or Rainbow tokens only where you can cite a real user-agent sample in the test header comment; otherwise leave them out and list them in the plan summary (do not guess). A wallet browser keeps both fields: an iOS WKWebView MetaMask sets `inApp` to ios_webview and `walletBrowser` to "metamask", because Google still blocks it.
- Fail open: `null`, `undefined`, "", a 20 KB string and a string of control characters return `{ os: "other", browser: "other", mobile: false, inApp: null, walletBrowser: null }` or the best partial answer, never throw, and cap the input at 1024 characters before matching (also avoids pathological regex time).
- `uaClass`: `${os}-${inApp ?? browser}`, lowercase, no version, for example ios-safari, android-chrome, ios-instagram, other-other.
- `probeCapabilities(win)` returns `{ secureContext, fetch, url, textEncoder, cryptoSubtle, localStorage, sessionStorage, cookies, bigint }` booleans from a structural `win` parameter (`isSecureContext`, `fetch`, `URL`, `TextEncoder`, `crypto?.subtle`, `navigator.cookieEnabled`, `typeof BigInt`); each storage probe does a write, read and remove inside try/catch (Safari private mode and blocked cookies throw on access, even on the property read).

**environment.test.ts.** One table of real user-agent strings with the expected `{ os, browser, mobile, inApp, walletBrowser }` and `uaClass`: iOS Safari (current and iOS 12), Android Chrome (current UA-reduced and Chrome 80 on Android 8), Samsung Internet, Firefox Android, Firefox iOS, Edge Android, Chrome iOS, Facebook (Android and iOS), Messenger, Instagram (Android and iOS), Threads, TikTok, Snapchat, LinkedIn, X (iPhone), Line, WeChat, Kakao, Pinterest, a generic Android WebView (`; wv)`), an iOS WKWebView (no `Safari/`), MetaMask Mobile (Android and iOS), desktop Chrome, desktop Safari, and the fail-open inputs. Take each string from a public source and put the source and the retrieval date in a comment above the table; where a vendor string could not be sourced, mark that row `[INFERENCE]` in a comment and keep it out of the table instead of inventing it. Also assert: Messenger is not reported as facebook, Instagram on iOS (which ends in `Safari/604.1`) is detected by name, `uaClass` never contains a digit or a space, an over-long input returns in under 50 ms. `probeCapabilities` is tested with fake windows: all present, secure context false, storage that throws on property access, storage that throws on `setItem`, no `crypto.subtle`.

**pending.ts** (zod 4, no storage access at import time). Export `PENDING_KEY = "auth.flow.v1"`, `PENDING_TTL_MS = 600_000`, `PENDING_DATA_KEYS = ["chain","wallet","step","provider","attempt"]`, the zod schema (strict object `{ v: 1, flowId: /^[a-z0-9]{16,32}$/, method: one of AUTH_METHOD_IDS, phase: "initiating" | "handoff" | "returning", startedAt: int, expiresAt: int, returnTo: string, data?: record }`; refine `expiresAt > startedAt` and `expiresAt - startedAt <= PENDING_TTL_MS`; `data` keys only from the allow-list, values a boolean, an integer 0 to 1000, or a string matching `^[a-z][a-z0-9_-]{0,23}$`), `type PendingFlow`, `type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">`, `type PendingDeps = { storage?: readonly StorageLike[]; now?: () => number }`, `defaultStorage()` (localStorage if a write/read/remove probe works, sessionStorage likewise, then a module-level in-memory store; every property access in try/catch), `newPending(input: { method; returnTo; data? }, deps?): PendingFlow | null` (flowId from `crypto.getRandomValues` with a `Math.random` fallback, `returnTo` through `safeReturnPath` from "@/lib/login-entry" with fallback "/account", null when the result fails the schema), `savePending(flow, deps?): boolean` (re-validates; writes to the first store that accepts the write; false when none does or validation fails), `loadPending(deps?): PendingFlow | null` (checks the chain in order; JSON parse, schema validation and expiry `now() >= expiresAt`; an invalid or expired record is removed from every store; returns the first valid one), `clearPending(deps?)` (removes from every store; never throws).

**pending.test.ts.** With fake `StorageLike` objects (Map-backed, plus ones that throw on `getItem`, on `setItem` and on `removeItem`) and an injected clock: save and load round trip; expiry at the boundary (now equal to expiresAt is expired) clears the key; corrupt JSON, a wrong `v`, an extra key, a TTL over 10 minutes, a bad `returnTo` (`//evil.example`, `https://evil.example`, a backslash) are rejected and cleared; `data` with a key outside the allow-list, a 42-character `0x` address, a 44-character base58 string, a JWT-shaped string, a phone number and a 64-character hex string are all rejected by `savePending`; falls through localStorage to sessionStorage to memory when earlier stores throw; load finds a record written to a later store; `clearPending` empties all stores and survives throwing ones; `newPending` produces a record that `savePending` accepts and whose `returnTo` is the safe fallback for hostile input.
  </action>
  <verify>
    <automated>npx vitest run lib/auth/core/environment.test.ts lib/auth/core/pending.test.ts --testTimeout=120000</automated>
    <automated>rg -n "window\.|localStorage|sessionStorage|document\." lib/auth/core/environment.ts lib/auth/core/pending.ts</automated>
  </verify>
  <done>Both tests pass. The rg check shows window, localStorage, sessionStorage or document only inside function bodies and try/catch blocks (none at module top level). Every InAppBrowser value in the union appears in at least one table row.</done>
</task>

<task type="auto">
  <name>Task 3: Redacted logging, client reporter and the event endpoint</name>
  <files>lib/auth/core/log.ts, lib/auth/core/log.test.ts, lib/auth/core/report.ts, lib/auth/core/report.test.ts, app/api/auth/event/route.ts, app/api/auth/event/route.test.ts</files>
  <action>
**log.ts** (imports nothing from Node; the client bundle uses `refId`). Export `AUTH_EVENTS = ["sign_in","callback","notice","support","environment"] as const`, `AUTH_OUTCOMES = ["start","success","failure","cancel","info"] as const`, their types, `type AuthLogEvent = { event; method?: AuthMethod; outcome; code?: AuthErrorCode; uaClass?: string; ref?: string; status?: number }`, `refId(random?: (n: number) => Uint8Array): string` (8 to 12 lowercase base32 characters from `crypto.getRandomValues`, `Math.random` fallback when it is missing), `redact(value: string): string`, `userAgentClass(headers: Pick<Headers, "get">): string` (`uaClass(detectEnvironment(headers.get("user-agent")))`), and `authLog(event: AuthLogEvent, sink?: (line: string) => void): void` (default sink `console.info`).
- `authLog` builds `{ scope: "auth", ts: new Date().toISOString(), event, method, outcome, code, uaClass, ref, status }`, picks only those keys (an unknown key is dropped, not logged), omits undefined values, applies `redact` to every string value and writes one `JSON.stringify` line.
- `redact` replaces with `[redacted]`: JWT shapes (`eyJ` segments), `0x` followed by 40 or more hex characters, hex runs of 64 or more, base58 runs of 32 to 44 characters, emails, phone numbers (a `+` or leading `0` followed by 8 to 15 digits with optional separators), and any run of 32 or more URL-safe characters. Benign tokens (`ios-safari`, `rate_limited`, a 8 to 12 character ref) pass untouched.

**log.test.ts.** `redact` table (JWT, Ethereum address, Solana address, email, +61 and 04xx numbers, a 130-character hex signature, a 40-character opaque token, text embedding a secret in a sentence) and the benign passes; `authLog` calls the sink exactly once, the line parses as JSON with only allowed keys, an injected extra key and a token-like `ref` do not appear, `ts` is ISO, `status` stays a number; `refId` matches `^[a-z2-7]{8,12}$`, differs across 1000 calls, and works with `crypto` removed; `userAgentClass` for a Headers object with and without a user agent.

**report.ts** (client). `type ReportableEvent = { event; method?; outcome; code?; ref? }`, `reportAuthEvent(event, deps?: { beacon?: (url: string, data: BodyInit) => boolean; fetch?: typeof fetch; url?: string }): void`. Serialize once; if the JSON exceeds 1024 characters return silently; try `navigator.sendBeacon(url, new Blob([json], { type: "application/json" }))`; when it is missing or returns false use `fetch(url, { method: "POST", body: json, headers: { "content-type": "application/json" }, keepalive: true })` with the promise's rejection swallowed; wrap everything in try/catch so it never throws and never returns a promise to the caller. Default url `/api/auth/event`. Old browsers without `Blob` or `keepalive` simply drop the event.

**report.test.ts.** Beacon preferred and called once with the endpoint; fallback to fetch when the beacon is missing, returns false or throws; no throw when both fail and when fetch rejects asynchronously; oversize input sends nothing; the body parses to exactly the event.

**app/api/auth/event/route.ts.** `export const runtime = "nodejs"`; `POST(request: Request)` only. Steps: (1) reject when `content-length` exceeds 1024 with 413; (2) `const body = await request.text()` and reject with 413 when `Buffer.byteLength(body)` exceeds 1024; (3) per-instance limiter: a module-level `Map` of `{ count, windowStart }` keyed by `sha256(salt + clientAddress)` where `salt` is `randomBytes(16)` created at module load and the address is the first entry of `x-forwarded-for`, else `x-real-ip`, else "unknown"; 30 events per 60 seconds, answer 429 with no body above that; bound the map at 5000 keys by dropping the oldest entries; comment that serverless instances do not share memory so this is best effort; (4) `JSON.parse` in try/catch, then a zod strict schema built from `AUTH_EVENTS`, `AUTH_OUTCOMES`, `AUTH_METHOD_IDS`, `authErrorCodes` and `ref` matching `^[a-z0-9]{6,16}$`; on failure answer 400 with no body; (5) `authLog({ ...parsed, uaClass: userAgentClass(request.headers) })`; (6) `new Response(null, { status: 204 })`. The client address is hashed for the limiter only and is never logged; the body never gets echoed. The handler does not read cookies or the session.

**route.test.ts** (call `POST` directly, the pattern of app/api/auth/sms-hook/route.test.ts; `vi.spyOn(console, "info")` for the sink; a distinct `x-forwarded-for` per test so limiter state does not leak). Cases: a valid event answers 204 with an empty body and writes exactly one log line whose `uaClass` comes from the request user agent and whose text contains neither the client address nor any field that was not in the schema; a body claiming `uaClass` is rejected (strict schema); invalid JSON, an unknown event, an unknown code, a bad ref, a non-object body and an empty body answer 400 with an empty body; 1025 bytes answers 413 both through a false `content-length` header and through the real length; the 31st request from one address inside a minute answers 429 and a different address is unaffected; `GET` is not exported (`"GET" in route` is false); a hostile code string (`<script>`) never appears in the log output.
  </action>
  <verify>
    <automated>npx vitest run lib/auth/core/log.test.ts lib/auth/core/report.test.ts app/api/auth/event/route.test.ts --testTimeout=120000</automated>
    <automated>rg -n "from \"node:|from 'node:|server-only" lib/auth/core --glob '!*.test.ts' ; test $? -eq 1</automated>
  </verify>
  <done>The tests pass and no non-test file under lib/auth/core imports a Node built-in, so the client bundle can use refId, authErrorCodes and report.ts.</done>
</task>

<task type="auto">
  <name>Task 4: Availability model, cutover from lib/auth-methods.ts</name>
  <files>lib/auth/core/methods.ts, lib/auth/core/methods.test.ts, lib/auth-methods.ts, app/login/page.tsx, components/auth/SignIn.tsx</files>
  <action>
**methods.ts.** Export `type AuthMethods = { google: boolean; x: boolean; email: boolean; phone: boolean; wallet: boolean; relay: boolean; captcha: boolean }` and `authMethods(deps?: { fetch?: typeof fetch; env?: MethodsEnv; revalidate?: number }): Promise<AuthMethods>` where `MethodsEnv = { url: string; key: string; reownProjectId?: string; turnstileSiteKey?: string }`. Defaults: `fetch` is the global; `env` is `{ url: supabaseUrl, key: supabaseKey, reownProjectId: process.env.NEXT_PUBLIC_REOWN_PROJECT_ID, turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY }` read through literal `process.env.NEXT_PUBLIC_*` accesses (so Next can inline them) from "@/lib/supabase/config"; `revalidate` is `deps.revalidate`, else `AUTH_SETTINGS_REVALIDATE_SECONDS` parsed as an integer of 0 or more (anything else, including unset, means 300). Every fetch carries `{ next: { revalidate } }`, as today.
- Keep today's semantics (see D-12): not configured (empty url or key) returns all false; settings fetch that throws, answers non-OK, returns invalid JSON or a non-object body returns email only (`relay` and `captcha` still reflect env because they need no network); `external` missing means email true, others false; `google` and `phone` are `Boolean(ext.google)` and `Boolean(ext.phone)`; `email` is `ext.email !== false`; `x` is `Boolean(ext.x || ext.twitter)` when either key is present in `ext` and `providerLive("x")` only when both are absent; `wallet` is true when any `web3*` key is true, false when keys exist but none is true, and `web3Live()` only when there are no `web3*` keys.
- `providerLive`: GET `${url}/auth/v1/authorize?provider=x` with `redirect: "manual"` and the apikey header; true only for a 3xx status whose `location` header parses as an absolute URL without an `error` query parameter; any throw or other status is false.
- `web3Live`: POST `${url}/auth/v1/token?grant_type=web3` with the same fabricated body as today; true only for status 400 whose `${error_code} ${msg}` text does not match `/disabled|not enabled|unsupported/`; a JSON parse failure is treated as an empty body; a throw is false. Comment that this spends the project's web3 rate limit and why it stays (D-12).
- `relay` is `Boolean(env.reownProjectId)`, `captcha` is `Boolean(env.turnstileSiteKey)`.

**methods.test.ts** (injected fetch and env; assert request URLs, methods and that the revalidate option is passed). Table: not ready; settings throws; 500; 200 with invalid JSON; 200 with `null`; empty `external`; each of google, phone, email false, and email absent; `x` true and `twitter` true and both absent with the probe returning a redirect, a redirect carrying `error=`, a 400, a 200 and a throw; wallet with `web3_ethereum` true, with `web3_solana` only, with keys all false (probe must not be called), with no keys and the probe returning 400 with a generic message, 400 with "disabled", 400 with "not enabled", 500, a non-JSON 400 body and a throw; the probe is not called when the settings carry the keys; `relay` and `captcha` follow env; the revalidate option is 300 by default, honours `deps.revalidate`, and parses `AUTH_SETTINGS_REVALIDATE_SECONDS` (use `vi.stubEnv`: "0" gives 0, "abc" and "-1" give 300).

**Cutover (clean).** Change the import in app/login/page.tsx and the type import in components/auth/SignIn.tsx to "@/lib/auth/core/methods" and delete lib/auth-methods.ts. Nothing else in those two files changes in this task. README.md, AUTH-SETUP.md, GMAIL-SETUP.md and DASHBOARD-NOTE.md still name lib/auth-methods.ts; do not edit them (phase 57 owns docs, D-14) and list them in the SUMMARY under CORE-DELTA together with the new variables AUTH_SETTINGS_REVALIDATE_SECONDS, NEXT_PUBLIC_REOWN_PROJECT_ID and NEXT_PUBLIC_TURNSTILE_SITE_KEY for `.env.example` and AUTH-SETUP.
  </action>
  <verify>
    <automated>npx vitest run lib/auth/core/methods.test.ts --testTimeout=120000</automated>
    <automated>rg -n "lib/auth-methods|auth-methods\"" --glob '*.ts' --glob '*.tsx' --glob '*.mjs' . ; test $? -eq 1</automated>
    <automated>test ! -e lib/auth-methods.ts</automated>
  </verify>
  <done>The test passes, no TypeScript or script file references the old module, the file is gone, and app/login/page.tsx and SignIn.tsx still type-check. Hand-off point: plan 53-02 may now build the harness and record its baseline against the unsplit SignIn.tsx.</done>
</task>

<task type="auto">
  <name>Task 5: Flow reducer and the client hook</name>
  <files>lib/auth/core/flow.ts, lib/auth/core/flow.test.ts, lib/auth/core/use-auth-flow.ts</files>
  <action>
**flow.ts** (pure). `type FlowEvent = { type: "begin"; method: AuthMethod } | { type: "handoff" } | { type: "returning"; method?: AuthMethod } | { type: "succeed" } | { type: "settle" } | { type: "fail"; failure: AuthFailure } | { type: "cancel" } | { type: "reset" }`; `reduceFlow(state: AuthFlowState, event: FlowEvent): AuthFlowState`; `isBusy(state): boolean`; `phaseForCode(code: AuthErrorCode): AuthFlowPhase` (rate_limited to rate_limited, not_configured to not_configured, unsupported_env to unsupported_env, timeout to timeout, offline to offline, cancelled to cancelled, everything else to unexpected).
- Transitions: `begin` from any non-busy state gives `{ phase: "initiating", method }` and is ignored (state returned unchanged) while busy; `handoff` only from initiating; `returning` from idle or handoff; `succeed` from initiating, handoff or returning; `settle` from initiating gives idle (an operation that ended with an announcement and no navigation: email link sent, code sent); `fail` from any state gives `{ phase: phaseForCode(code), method: failure.method, failure }`; `cancel` from initiating or handoff gives cancelled; `reset` gives `{ phase: "idle" }`; every other combination returns the state unchanged. `isBusy` is true for initiating, handoff, returning and success (D-05: today the keys stay disabled until a successful sign-in navigates).

**flow.test.ts.** A transition table covering every event from every phase (use `it.each` over phases and events, asserting changed versus unchanged), `begin` ignored while busy, `fail` mapping for each code family, `isBusy` for all twelve phases, `settle` clearing busy, `reset` from any state, and that the reducer never mutates its input (`Object.freeze` the state).

**use-auth-flow.ts** (client hook, no JSX). `export type AuthStatusValue = { text: string; tone: "ok" | "error" | "neutral"; ref?: string }`; `export type AuthFlow = { state: AuthFlowState; status: AuthStatusValue | null; busy: boolean; begin(method: AuthMethod): boolean; fail(failure: AuthFailure): void; succeed(): void; settle(message: { text: string; tone: "ok" | "neutral" }): void; cancel(): void; reset(): void }`; `useAuthFlow(initial?: AuthFailure): AuthFlow`.
- Built on `useReducer(reduceFlow)` plus a ref that tracks busy synchronously, so `begin()` returns false for a second tap that lands before React re-renders (slow phones) and handlers write `if (!flow.begin("google")) return;`.
- `begin` sets the status to `workingMessage` (tone ok) and reports `{ event: "sign_in", method, outcome: "start" }`; `fail` sets the status from `describe(failure)` (text, tone, `ref`) and reports `{ event: "sign_in", method, outcome: "failure", code, ref }`; `succeed` reports success; `cancel` reports cancel and sets the status from `authMessages.cancelled`; `settle` sets the status from the message and clears busy; `reset` clears status and busy. `initial` seeds state, status and ref from `describe(initial)` without reporting (the server already logged or the user just landed).
- Reports go through `reportAuthEvent` from "./report" and are never awaited. No test for the hook: the repository has no DOM test environment (jsdom is not installed) and the logic worth testing is in `reduceFlow`, `describe` and `reportAuthEvent`, each covered above; the hook is exercised by the e2e baseline of plan 53-02.
  </action>
  <verify>
    <automated>npx vitest run lib/auth/core/flow.test.ts --testTimeout=120000</automated>
    <automated>npx tsc --noEmit 2>&1 | rg "lib/auth/core" ; test $? -eq 1</automated>
  </verify>
  <done>The reducer test passes, tsc reports nothing under lib/auth/core, and the hook compiles against the contract types.</done>
</task>

<task type="auto">
  <name>Task 6: Split the login screen and plumb the failure code</name>
  <files>components/auth/SignIn.tsx, components/auth/AuthKeys.tsx, components/auth/AuthStatus.tsx, components/auth/EmailPanel.tsx, components/auth/RecoveryPanel.tsx, components/auth/phone/PhonePanel.tsx, components/auth/wallet/WalletPanel.tsx, app/login/page.tsx</files>
  <action>
Behaviour-preserving refactor. The DOM, class names, attribute set, order of elements and every string stay as listed in the CONTEXT code insights; only code organization, error handling and the status plumbing change. Keep `"use client"` on every component that uses hooks or browser APIs.

- **AuthStatus.tsx.** `AuthStatus({ status }: { status: AuthStatusValue | null })` renders `<p className={status ? \`auth__status auth__status--${tone}\` : "auth__status"} role="status" aria-live="polite" data-ref={status?.ref}>{status?.text}</p>`; the neutral tone adds no modifier class (the stylesheet has only `--ok` and `--error`); the ref lives in `data-ref` only (D-06). One live region per screen; nothing else on the page announces.
- **AuthKeys.tsx.** Move `EMBLEMS` and `Emblem` here. Props `{ methods: AuthMethods; panel: AuthPanel | null; busy: boolean; onOAuth(provider: "google" | "x"): void; onPanel(panel: "email" | "phone" | "wallet"): void }` with `export type AuthPanel = "email" | "phone" | "wallet" | "recovery"`. Render the five `button.auth-key` exactly as lines 246-262 of the current SignIn.tsx (index, emblem, label, `auth-key__soon` when off, `aria-expanded` only on email, phone and wallet, `disabled={busy || !on}`). Labels come from `auth.methods`.
- **EmailPanel.tsx.** Props `{ flow: AuthFlow; redirectTo(): string }`. The form markup of lines 265-273. On submit: trim, return on empty; `if (!flow.begin("email")) return;` call `browserSupabase().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo(), shouldCreateUser: true } })`; on error `flow.fail(fromSupabaseError(err, { method: "email", online: navigator.onLine }))`; else `flow.settle({ text: auth.states.emailSent, tone: "ok" })`. Anything thrown becomes `flow.fail(fromSupabaseError(thrown, ...))` (today a thrown error leaves the keys disabled; fix it here).
- **PhonePanel.tsx.** Props `{ flow; next: string; phone: string; onPhone(value: string): void; codeSent: boolean; onCodeSent(): void }` (D-07). The two forms of lines 277-308. `sendCode`: `auMobile` to E.164 as today; an invalid number is `flow.fail(failure("invalid_phone", "phone"))` without `begin` (as today the keys are not disabled); otherwise `begin("phone")`, `signInWithOtp({ phone })`, error to `fromSupabaseError(err, { method: "phone", ... })`, success to `onCodeSent()` and `flow.settle({ text: auth.states.codeSent, tone: "ok" })`. `verifyCode`: trim, return on empty; `begin("phone")`; no valid number is `flow.fail(failure("unexpected", "phone"))`; `verifyOtp({ phone: to, token, type: "sms" })`; error to `fromSupabaseError`; success `flow.succeed()` then `window.location.assign(next)`.
- **WalletPanel.tsx.** Props `{ flow: AuthFlow; next: string }`. Move `evmName`, `detectInjectedWallets`, the types and the EIP-6963 effect (listen for `eip6963:announceProvider`, dispatch `eip6963:requestProvider`; the effect now runs on mount because the panel mounts only while open) unchanged, including the injected-wallet buttons, the hint and the two fallback chain buttons (`title={item.label}` stays). The sign-in handler collapses the duplicated chain branches into one call: `const credentials = { chain, statement: auth.statement, ...(provider ? { wallet: provider } : {}) } as Web3Credentials;` with `Web3Credentials` imported as a type from "@supabase/supabase-js", one comment saying TypeScript cannot correlate `chain` with the wallet type, then `await browserSupabase().auth.signInWithWeb3(credentials)`. Delete the `as never` casts. No provider and no `window.ethereum` or `window.solana` is `flow.fail(failure("no_wallet_detected", "wallet"))` without `begin` (text unchanged by D-04). Otherwise `begin("wallet")`; an error result or a throw becomes `flow.fail(fromSupabaseError(...))` (a thrown object with a numeric `code` goes through `fromProviderError`); success `flow.succeed()` then `window.location.assign(next)`. Do not change what is detected or passed to the library in this phase; phase 55 replaces it (the missing `connect()` for non-Phantom Solana wallets is a known issue recorded in the CONTEXT, not fixed here).
- **RecoveryPanel.tsx.** Props `{ flow: AuthFlow }`. Move `RECOVERY_BODY`, `RECOVERY_SENT` and `toast` here with the form of lines 349-366. On submit: `begin("recovery")`; POST /api/auth/recovery as today; non-OK or a throw is `flow.fail(failure("unexpected", "recovery"))` plus the error toast with `describe(...)`'s text; success `flow.settle({ text: RECOVERY_SENT, tone: "ok" })` plus the ok toast. The route itself (which swallows errors) is not touched.
- **SignIn.tsx.** Becomes composition: `export function SignIn({ next, methods, failure }: { next: string; methods: AuthMethods; failure?: AuthFailure })`; `const flow = useAuthFlow(failure)`; state `panel`, `phone`, `codeSent`; `redirectTo = () => \`${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}\``; `oauth(provider)` keeps `signInWithOAuth` with `redirectTo()`, guarded by `if (!flow.begin(provider)) return;`, error to `flow.fail(fromSupabaseError(err, { method: provider, online: navigator.onLine }))` (no settle on success: the page navigates); the keys, panels in the same order as today (email, phone, wallet), the "Trouble signing in?" toggle (`button.auth__trouble.text-link`, `aria-expanded`), the recovery panel, `<AuthStatus status={flow.status} />`, and the terms paragraph unchanged. Remove everything that moved.
- **app/login/page.tsx.** Replace `error={Boolean(params.error)}` with `failure={parseLoginFailure(params) ?? undefined}`; keep `labels`, chapters and the redirect as they are. `params` is the awaited `searchParams` object (string or string[] values) which `parseLoginFailure` accepts.

After the edit, check by reading that the rendered markup for each panel is the same as before (the e2e baseline of plan 53-02 is the machine check): same element order, same `id`s (`auth-email`, `auth-phone`, `auth-code`, `auth-recovery-email`), same `name`s, `autoComplete`, `inputMode`, `maxLength` and `placeholder`.
  </action>
  <verify>
    <automated>npx tsc --noEmit 2>&1 | rg "components/auth|app/login|lib/auth" ; test $? -eq 1</automated>
    <automated>rg -n ": any\b|as any\b|<any>|as never" components/auth lib/auth app/api/auth/event ; test $? -eq 1</automated>
    <automated>npx eslint components/auth lib/auth app/api/auth/event app/login</automated>
    <automated>npx playwright test e2e/login.spec.ts (run in a private snapshot with E2E_PORT and E2E_FAKE_SUPABASE_PORT, see plan 53-02; the spec is unchanged since the baseline run)</automated>
  </verify>
  <done>No type, lint or any-cast findings in the touched trees; SignIn.tsx is composition only and well under 385 lines; the same e2e/login.spec.ts that was green before this task is green after it with zero edits to the spec; /login?error=callback, ?error=confirm and ?error=rate_limited each show the status text of their code and `data-ref` carries a ref (observed once in the e2e run or by hand in a snapshot).</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Browser to /api/auth/event | Untrusted JSON of any size and shape; only a closed set of enum values and a ref is accepted |
| URL query to /login | `error` and `ref` are attacker-controlled; only enum codes and a ref pattern are accepted, never reflected |
| Client storage to the pending-flow loader | localStorage and sessionStorage are readable and writable by script on the origin; contents are re-validated on every load |
| Server logs | Operators and log tools read them; they must carry no PII, token or signature |
| Supabase settings and probes to the availability model | Network and provider responses; every failure degrades to email only |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-53-01 | Information disclosure | authLog, /api/auth/event | high | mitigate | Closed event type, per-string redaction (JWT, hex, addresses, emails, phones, opaque tokens), client address hashed for the limiter only and never logged, tests with hostile inputs |
| T-53-02 | Denial of service | /api/auth/event | medium | mitigate | 1 KB cap on header and body, strict zod schema, 204 or empty 400/413/429, in-memory limiter with bounded map (best effort, documented), nothing stored |
| T-53-03 | Tampering, spoofing | /login `error` and `ref` parameters | medium | mitigate | Only `authErrorCodes` and a `^[a-z0-9]{6,16}$` ref are accepted; unknown values become `unexpected`; the raw value is never rendered; a test feeds `<script>` |
| T-53-04 | Information disclosure | pending-flow record in web storage | medium | mitigate | Shape-based allow-list (no value of address, signature, token or phone shape can pass), 10-minute expiry, validated on load, cleared when invalid, `returnTo` through `safeReturnPath` |
| T-53-05 | Spoofing | client-supplied `uaClass`, `ref`, `code` in events | low | mitigate | `uaClass` derived from the request header and rejected in the body by the strict schema; code and ref validated against enums and a pattern |
| T-53-06 | Repudiation | auth failures with no trace | low | mitigate | Every client failure carries a ref, is reported best effort and is logged with method, code and user-agent class |
| T-53-07 | Elevation of privilege | availability model trusting probe output | low | accept | The model only decides which keys are enabled; Supabase enforces every provider server-side; probe failures disable keys |
| T-53-08 | Denial of service | web3 availability probe spends `rate_limit_web3` | low | accept | Unchanged from today and only runs when settings omit `web3*` keys; recorded in D-12 |

</threat_model>

<verification>
Run once after all tasks land (and after plan 53-02), by the orchestrator in the shared tree:
- `npx tsc --noEmit`
- `npm run lint`
- `npx vitest run`
- `npm run test:e2e -- e2e/login.spec.ts` (plan 53-02; Chromium, fake Supabase, ports from the environment)
- keyless `npm run build`
- `rg -n "lib/auth-methods" --glob '*.ts' --glob '*.tsx' --glob '*.mjs' .` returns nothing

Not verifiable here and recorded in the SUMMARY: behaviour on a real phone (CONTEXT, device checks).
</verification>

<success_criteria>
AUF-01 through AUF-05 are met by tested pure modules and one endpoint, and the split half of AUF-06 holds: the login screen is composed of per-method components around one status live region, the existing flows are unchanged (proved by the baseline e2e of plan 53-02 passing before and after the split), lib/auth-methods.ts is gone, and tsc, lint, vitest and the keyless build pass.
</success_criteria>

<output>
Create `.planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-SUMMARY.md` when done. Include a CORE-DELTA list for the orchestrator: the docs that still name lib/auth-methods.ts (README.md, AUTH-SETUP.md, GMAIL-SETUP.md, DASHBOARD-NOTE.md), the new variables for `.env.example` and AUTH-SETUP (AUTH_SETTINGS_REVALIDATE_SECONDS, NEXT_PUBLIC_REOWN_PROJECT_ID, NEXT_PUBLIC_TURNSTILE_SITE_KEY), any wallet-browser user-agent tokens that could not be sourced, and every decision the plan left open.
</output>
