---
phase: aimee-53-auth-foundations-and-test-harness
verified: 2026-10-29T06:00:00Z
status: human_needed
score: 11/11 must-haves verified
covered_files:
  - .planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-PLAN.md
  - .planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-SUMMARY.md
  - .planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-PLAN.md
  - .planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-SUMMARY.md
  - .planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-CONTEXT.md
  - .planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-REVIEW.md
  - .planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-SECURITY.md
  - app/api/auth/event/route.test.ts
  - app/api/auth/event/route.ts
  - app/login/page.tsx
  - components/auth/AuthKeys.tsx
  - components/auth/AuthStatus.tsx
  - components/auth/EmailPanel.tsx
  - components/auth/RecoveryPanel.tsx
  - components/auth/SignIn.tsx
  - components/auth/phone/PhonePanel.tsx
  - components/auth/wallet/WalletPanel.tsx
  - e2e/auth-oauth.spec.ts
  - e2e/login.spec.ts
  - e2e/support/fake-supabase.mjs
  - e2e/support/login.ts
  - lib/auth/core/body.test.ts
  - lib/auth/core/body.ts
  - lib/auth/core/environment.test.ts
  - lib/auth/core/environment.ts
  - lib/auth/core/errors.test.ts
  - lib/auth/core/errors.ts
  - lib/auth/core/flow.test.ts
  - lib/auth/core/flow.ts
  - lib/auth/core/log.test.ts
  - lib/auth/core/log.ts
  - lib/auth/core/methods.test.ts
  - lib/auth/core/methods.ts
  - lib/auth/core/pending.test.ts
  - lib/auth/core/pending.ts
  - lib/auth/core/report.test.ts
  - lib/auth/core/report.ts
  - lib/auth/core/types.ts
  - lib/auth/core/use-auth-flow.ts
  - package.json
  - playwright.config.ts
covered_digest: "v3:sha256:5d0df75fe0b69e6d8bbba09ae570015e218d8e3cdb5593e297619a4b4a7ffd39"
behavior_unverified: 0
overrides_applied: 2
overrides:
  - must_have: "AUF-05 / D-12: the availability model adds the relay and CAPTCHA flags read from public configuration"
    reason: "The relay and captcha fields were added in 19bea2c and deliberately removed in 5b4fa93 as dead code (COR-06: nothing read them). lib/auth/core/methods.ts now returns exactly google, x, email, phone and wallet. The REQUIREMENTS.md clause is superseded by the code; the rest of AUF-05 (injectable fetch, settings parse, X and Web3 probes, failure branches) holds."
    accepted_by: "orchestrator review wave (COR-06, commit 5b4fa93)"
    accepted_at: "2026-10-28"
  - must_have: "53-02 truth: the baseline spec was green on the unsplit SignIn.tsx and is green again, with no edit, after the split"
    reason: "After the split 16 of 20 baseline tests were identical and 4 differed only by intended copy changes (legacy ?error=confirm at two viewports, OTP messages). The spec was edited to expect the corrected copy (COR-01, COR-02: e2e/login.spec.ts:132). 'No edit' was therefore not literally true; the DOM contract (selectors) did not change."
    accepted_by: "orchestrator (REVIEW 'Baseline e2e finding'; 53-02 SUMMARY)"
    accepted_at: "2026-10-28"
---

# Phase 53: Auth Foundations and Test Harness Verification Report

**Phase Goal:** Give every later auth phase one shared contract (error codes and messages, environment detection, a pending-flow record, redacted logging and a telemetry endpoint, an injectable availability model), split the login screen into per-method components around one live region without changing the flows, and prove it with a hermetic Playwright harness (a fake Supabase server, no network to the real project) at desktop and 390x844 (AUF-01 to AUF-06).
**Verified:** 2026-10-29T06:00:00Z
**Status:** human_needed
**Re-verification:** No, initial verification

No SUMMARY, REVIEW or SECURITY claim is trusted: each truth below cites file:line read in this run. Vitest was re-run by this verifier; every Playwright, CI-parity, control and live-read figure is cited as orchestrator-observed (`/tmp/swc-auth/final-evidence.md`), never as run here. The e2e specs run against a fake Supabase, not the hosted project.

## Goal Achievement

### Observable Truths

Plan 53-01 (truths 1 to 6), plan 53-02 (truths 7 to 9), cross-cutting (10, 11).

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Every sign-in failure has one code from one exhaustive union, with a message and next action, and table-tested normalizers map Supabase errors, provider callback parameters and wallet (EIP-1193) errors to codes without returning raw provider text (AUF-01; D-02 to D-04) | ✓ VERIFIED | One union `authErrorCodes = [...commonCodes, ...oauthCodes, ...walletCodes, ...smsCodes]` (`lib/auth/core/errors.ts:11-15`); `authMessages: Record<AuthErrorCode, AuthMessage>` fails to compile if a code lacks a message (`errors.ts:17-18`); `AuthMessage` carries `text`, `tone`, optional `action` (`lib/auth/core/types.ts:26-28`). Supabase normalizer `fromSupabaseError` copies no message text, reads it only for the legacy "provider is off" regex (`errors.ts:90-107`); callback normalizer `fromCallbackParams` (`errors.ts:112-119`); `parseLoginFailure` accepts only a known code or a well-formed ref (`errors.ts:132-139`). Wallet provider errors: `normalizeWalletError` over `providerErrorCodes` (`lib/auth/wallet/errors.ts:77,93`, `lib/auth/wallet/codes.ts:29`), landed by phase 55, table-tested at `lib/auth/wallet/errors.test.ts:7-76` (numeric 4001-style codes, wrapped `cause`). Tests: complete message per code (`errors.test.ts:26`), disjoint lanes (`:40`), "never surfaces the raw error message" (`:166`), "never echoes hostile input" (`:213`). Re-run by this verifier: green (see Behavioral Spot-Checks) |
| 2 | `detectEnvironment` classifies the AUF-02 in-app browsers plus OS and browser class and fails open for unknown or empty agents (AUF-02; D-10) | ✓ VERIFIED | `IN_APP` table covers messenger, facebook, instagram, threads, tiktok, snapchat, linkedin, x, line, wechat, kakao, pinterest, with the Messenger/Facebook order rule (`lib/auth/core/environment.ts:32-45`); `; wv)` gives `android_webview` and a WebKit UA without `Safari/` on iOS gives `ios_webview` (`:73-75`); null or empty UA returns `os: "other"`, `browser: "other"`, `inApp: null`, input capped at 1024 chars (`:29,68-69,77-83`). Real user-agent strings in `environment.test.ts` (Android WebView `Build/QP1A... wv`, MetaMaskMobile at `:96-97`), all 14 `InAppBrowser` ids enumerated (`:121`), Messenger not reported as Facebook (`:125`), 20 000-char UA bounded (`:136`) |
| 3 | A pending flow is a schema-validated record of at most 10 minutes that holds no token, signature, nonce, address or phone number by shape, lives in localStorage then sessionStorage then memory, and is cleared when expired or corrupt (AUF-03; D-11) | ✓ VERIFIED | Key `auth.flow.v1`, TTL 600 000 ms, `data` keys limited to `chain wallet step provider attempt` (`lib/auth/core/pending.ts:8-10`); values only boolean, integer 0 to 1000 or `^[a-z][a-z0-9_-]{0,23}$` (`:14,30-34`); unknown record or data keys reject (`:39-41,50`); `end - start > PENDING_TTL_MS` rejects and `returnTo` must equal its own `safeReturnPath` (`:57-58`). Hand validation, no `zod/mini` (00fb3f9; `grep zod/mini lib/auth app components` empty). Chain localStorage, sessionStorage, memory (`:98-108`); expired (`now < expiresAt`) or corrupt record is removed from the store that held it (`:148,159-161`). Tests: round trip (`pending.test.ts:34`), `now == expiresAt` expired and cleared (`:40`), 8 reject cases (`:48-66`) and 12 more at `:119-137` incl. `__proto__`, fractional numbers, null data, extra `token` key, each asserting `loadPending` is null and the key is gone; blocked stores fall through (`:84`), no window uses memory (`:110`), stores a snapshot (`:148`). Wired: `AuthKeys.tsx:6`, `SignIn.tsx:6`, `wallet/flow.ts:2` |
| 4 | `authLog` writes one redacted line per event from a closed key set, and `POST /api/auth/event` accepts one schema-validated event of at most 1 KB, answers 204, 400 or 413 and never reflects input (AUF-04; D-08, D-09) | ✓ VERIFIED | `LOG_KEYS` closed list, every string through `redact`, `note` cut to 48, one `JSON.stringify` line (`lib/auth/core/log.ts:67-81`); redactors for JWT, email, `0x`+40 hex, 64-hex runs, 32+ char opaque runs, phone-like runs (`:33-50`). Route: strict zod schema of enums plus `REF_PATTERN`, no free text (`app/api/auth/event/route.ts:16-24`); limiter before body read answers 429 empty (`:29`); `readBoundedText` 1024 bytes answers 413 empty, including chunked bodies (`:10,31-32`, `lib/auth/core/body.ts`, SEC-03 fix da4e80c); bad JSON or schema answers 400 empty (`:35-42`); user-agent class derived from the header, never the body (`:44`); 204 (`:45`). Tests: `log.test.ts:19-33` (11 sensitive shapes removed), `:52-81` (closed set, note limit); `route.test.ts:33` (one redacted line, 204), `:50` (client `uaClass` rejected), `:62-81` (12 inputs each 400 with empty body and no log), `:82-115` (413 by header, by body, chunked, exact limit accepted), `:116` (per-client limit); `body.test.ts:24-67`. Client side: `report.ts:7-34` drops events over 1024 chars and never throws; `report.test.ts:39`. Wired: `use-auth-flow.ts` reports start, failure, success; `AuthStatus.tsx:5` |
| 5 | `authMethods` lives in `lib/auth/core/methods.ts` with an injectable fetch and cache window and tests for the settings parse, the X and Web3 probes and every failure branch; `lib/auth-methods.ts` is gone (AUF-05; D-12 to D-14) | ✓ VERIFIED (relay and CAPTCHA clause: OVERRIDE, see frontmatter) | `MethodsDeps { fetch, env, revalidate }` (`lib/auth/core/methods.ts:13-18`); window from `deps.revalidate`, else `AUTH_SETTINGS_REVALIDATE_SECONDS` (integer, 0 allowed), else 300 (`:25-29`). Branches: unconfigured gives all false with no call (`:72`), non-OK or throw or non-JSON gives email only (`:82,93-96`), `phone: Boolean(ext.phone)`, `email: ext.email !== false` (`:92`), web3 keys decide else the POST probe (`:85,90,53-67`), X probe requires an absolute `Location` without an `error` param (`:39-48`). Tests: `methods.test.ts:27` (no env, never calls out), `:34` (503, throw, HTML, `null`), `:41,48`, X probe `:101-116`, web3 probe `:118-144` (400 live, 422/disabled off, 5xx/network off, bad payload posted), cache window `:146-179` (default 300, env, garbage ignored, `deps.revalidate` wins and reaches the probes). Cutover: `ls lib/auth-methods.ts` fails; no `.ts/.tsx/.mjs` file names it (grep over app, lib, components, scripts, e2e clean; only `.planning` text mentions it); the one importer is `app/login/page.tsx:7` (`lib/auth/doctor.ts` mentions `authMethods` in comments only). Relay/captcha: `grep -n "relay\|captcha\|turnstile" lib/auth/core/methods.ts` empty; the `AuthMethods` type has five keys (`:3-9`). That AUF-05 sentence is superseded by 5b4fa93 and recorded as an override, not a gap |
| 6 | The login screen is split into AuthKeys, EmailPanel, PhonePanel, WalletPanel, RecoveryPanel and one AuthStatus live region around a pure flow reducer, with the same DOM, class names and copy (AUF-06 split half; D-05 to D-07) | ✓ VERIFIED | `SignIn` composes all six (`components/auth/SignIn.tsx:12-17,96-133`); `AuthStatus` is the single `role="status" aria-live="polite" aria-atomic="true"` paragraph with `data-ref` (`AuthStatus.tsx:102`); `app/login/page.tsx:3-7` renders `SignIn` and uses `parseLoginFailure` and `authMethods`. Pure `reduceFlow` with exhaustive event switch and `phaseForCode` (`lib/auth/core/flow.ts:32-56`), unit-tested for every phase (`flow.test.ts:9-85`); `useAuthFlow` has a synchronous busy guard, `begin() => boolean`, and reports through `report.ts` (`use-auth-flow.ts:28-60`). Wallet sign-in calls `signInWithWeb3` from one place per chain (`lib/auth/wallet/evm.ts:58`, `solana.ts:137`; phase 55 later rewrote the wallet lane, so "one call" is now two lane files, not the 53-01 single call). Same DOM is proven by the selector-based baseline, not by reading: 16 of 20 identical, 4 differ only by intended copy (orchestrator-observed; truth 8) |
| 7 | A fake Supabase runs as a second Playwright web server on loopback, the e2e app points at it with a dummy key, nothing in app code imports it, and no browser request names the live project (AUF-06 harness half; D-15) | ✓ VERIFIED | `server.listen(PORT, "127.0.0.1")` (`e2e/support/fake-supabase.mjs:326`), issuer and every self-URL built on `127.0.0.1` (`:26,167,285`); Node built-ins only (`:23-24`). `playwright.config.ts:29-44`: second `webServer` for the fake with `/health` readiness, app server run with `NEXT_PUBLIC_SUPABASE_URL=${FAKE_URL}`, dummy key `sb_publishable_e2e_dummy_key` (`:10,39`), `reuseExistingServer: false`; `package.json` `build:e2e` bakes `http://127.0.0.1:${E2E_FAKE_SUPABASE_PORT:-3481}` and the same dummy key. Never imported by app code: the only files that reference `fake-supabase` or `e2e/support` are `e2e/login.spec.ts`, `e2e/auth-oauth.spec.ts`, `e2e/auth-phone.spec.ts`, `playwright.config.ts`, `package.json` (repo-wide grep, no `app/`, `components/`, `lib/` hit). Hermetic guard aborts any request naming the live project ref and records any request leaving `127.0.0.1:{app,fake}` (`e2e/support/login.ts:96-109`), asserted empty in `afterEach` (`e2e/login.spec.ts:33-37`); `login.spec.ts:140-145` asserts the server hit the fake (`source: "server"`) and the HTML never contains the live ref. Caveat: the browser guard cannot see server-side fetches, so server hermeticity rests on the build-time URL plus the recorded `source: "server"` settings request, not on an interception |
| 8 | Settings and responses switch per test through control endpoints and the server sees each change; the specs cover Google, X, email, text and wallet plus legacy error parameters at 1440x900 and 390x844 touch (53-02; D-13, D-16) | ✓ VERIFIED | Control API `POST /__control/reset`, `POST /__control/config`, `GET /__control/requests`, `/__control/profiles` (`fake-supabase.mjs:261-273`), `null` in `settings.external` deletes a key (header, `:15-16`); per-request overrides with `once` and `delayMs` (`:315-320`); every request recorded with `source` browser or server (`:301-313`). Server sees changes because `AUTH_SETTINGS_REVALIDATE_SECONDS=0` (`playwright.config.ts:39`) pairs with `methods.ts:25-29`. `PROFILES` = 1440x900 and 390x844 `isMobile hasTouch` (`e2e/support/login.ts:14-17`), looped at `e2e/login.spec.ts:18-19`. Seven tests per viewport remain in the loop (14 runs; the baseline's wallet-panel tests moved to `e2e/auth-wallet.spec.ts` in commit f2cb0ef, and the baseline's 20 became 7 per viewport here): keys follow settings (`:38`), Google and X PKCE redirect never falling back to email (`:55-56`), email OTP with every failure kind (`:72`), text sign-in E.164 (`:97`), legacy error parameters (`:131`), hermeticity (`:140`). Results (orchestrator-observed): baseline 20/20 on the unsplit screen; all auth specs on final HEAD ebcf534: 222 passed, 4 flaky on retry, 2 failed during CPU starvation from concurrent control runs and passed in isolation (3 of 3); not run by this verifier |
| 9 | After the split the baseline is green with the same DOM contract; the one divergence is intended copy (53-02; D-17) | ✓ VERIFIED (override: "no edit" was not literal, see frontmatter) | Selectors the plan fixed as the DOM contract (`.auth__keys .auth-key`, `p.auth__status`, `#auth-email`, `#auth-phone`, `#auth-code`) are still what `openLogin` and the specs use (`e2e/support/login.ts:114-117`, `login.spec.ts:38-45`). Divergence: legacy `?error=confirm` now expects `authMessages.callback_invalid` and `callback` expects `authMessages.unexpected` (`login.spec.ts:132`), per COR-02 (5b4fa93). 16 of 20 identical and 4 intended-copy differences (orchestrator-observed, REVIEW "Baseline e2e finding") |
| 10 | The availability model keeps the `"x" in ext \|\| ext.twitter` precedence and a test pins the LIVE hosted settings shape (regression fix 46e4b51) | ✓ VERIFIED | Precedence line verbatim in code, with the why-comment: `"x" in ext \|\| ext.twitter ? Boolean(ext.x \|\| ext.twitter) : providerLive(ctx, "x")` (`lib/auth/core/methods.ts:87-89`). Nine-case "X precedence" table (`methods.test.ts:53-75`): explicit `x:true`/`x:false` never probe, `x:false` beats `twitter:false`, `twitter:true` on without probe, `twitter:false` alone defers to the probe (redirect to x.com on; redirect with `error`, 400, network failure off), neither key defers. Live-shape test feeds the hosted payload (26 provider keys, `twitter:false`, no `x`, no `web3*`) and expects `x:true, wallet:true` (`:77-89`). E2E twin at both viewports: `e2e/auth-oauth.spec.ts:137-140` with `settings: { external: { twitter: false, x: null, google: true } }`. Live hosted state (orchestrator-observed, 2026-10-28): `/auth/v1/settings` lists only `twitter:false`, `authorize?provider=x` answers 302 to x.com. Caveat: the unit and e2e tests encode the payload as read on 2026-10-28; the code was not re-run against the hosted project by this verifier |
| 11 | The fake is one shared stateful server, so Playwright runs one worker | ✓ VERIFIED | `fullyParallel: false`, `workers: 1` (`playwright.config.ts:14-15`), with the comment tying it to the shared fake (`:26-28`). A 2-worker run produced 19 spurious failures (orchestrator-observed; excluded from the evidence) |

**Score:** 11/11 truths verified (2 with a recorded override: truth 5's relay and CAPTCHA clause, truth 9's "no edit").

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/core/{types,errors,messages,environment,pending,log,report,methods,flow,use-auth-flow}.ts` | Shared contract, one import point | ✓ VERIFIED | All exist, each with a `.test.ts` except `types`, `messages` (covered by the catalog test) and `use-auth-flow` (no DOM test, see Gaps). Plus `body.ts` and `rate-limit.ts` added by da4e80c, with tests |
| `lib/auth/{oauth,wallet,sms}/{codes,messages}.ts` | Lane code arrays and messages | ✓ VERIFIED | All six exist; consumed by `errors.ts:1-9` |
| `app/api/auth/event/route.ts` | The one client-to-log endpoint | ✓ VERIFIED | 46 lines, POST only (`route.test.ts:42`), wired from `report.ts` `AUTH_EVENT_PATH` |
| `components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx`, `phone/PhonePanel.tsx`, `wallet/WalletPanel.tsx` | Split login screen | ✓ VERIFIED | All exist and are composed in `SignIn.tsx:96-133`; later phases 54 to 56 extended AuthKeys, PhonePanel and WalletPanel |
| `app/login/page.tsx` | Imports the new model | ✓ VERIFIED | `:7` imports `authMethods` from `lib/auth/core/methods` |
| `lib/auth-methods.ts` | Deleted | ✓ VERIFIED | File absent |
| `e2e/support/fake-supabase.mjs`, `e2e/support/login.ts`, `e2e/login.spec.ts` | Hermetic harness and baseline | ✓ VERIFIED | 327-line fake, helpers, 7 tests per viewport (6 `test(` entries, one inside a google/x loop) |
| `playwright.config.ts`, `package.json` (`build:e2e`, `e2e:fake`) | Two web servers, ports, dummy key | ✓ VERIFIED | `playwright.config.ts:29-44`; `package.json:12-13` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `errors.ts` `authMessages` | `messages.ts` + lane `messages.ts` | Record spread typed `Record<AuthErrorCode, AuthMessage>` | ✓ WIRED | `errors.ts:17-18`: a missing message is a compile error |
| `methods.ts` cache window | `AUTH_SETTINGS_REVALIDATE_SECONDS` in the e2e start command | env read at call time | ✓ WIRED | `methods.ts:25-29`, `playwright.config.ts:39` |
| e2e start and `build:e2e` | same fake URL and dummy key | shell env inlined at build | ✓ WIRED | `package.json:12` and `playwright.config.ts:39` carry `127.0.0.1:${port}` and `sb_publishable_e2e_dummy_key` |
| `report.ts` | `app/api/auth/event/route.ts` | `AUTH_EVENT_PATH = "/api/auth/event"`, both bound to 1024 | ✓ WIRED | `report.ts:6-7,18`; `route.ts:10`; shared enums from `log.ts:6,9,13` |
| `route.ts` | `log.ts` `authLog` / `userAgentClass` | direct import | ✓ WIRED | `route.ts:4,44` |
| `pending.ts` | `login-entry.safeReturnPath` | `returnTo` equality check | ✓ WIRED | `pending.ts:1,58,119` |
| `e2e/login.spec.ts` selectors | components DOM | class names `.auth__keys .auth-key`, `p.auth__status` | ✓ WIRED | `AuthStatus.tsx:102`; `login.ts:114` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `/login` page keys | `methods` | `authMethods()` against `/auth/v1/settings` and the two probes | Yes; in e2e the source is the fake, in production the hosted project | ✓ FLOWING |
| `AuthStatus` live region | `flow.status` | `describe(failure)` from the normalizers | Yes; copy comes from the catalog, never provider text | ✓ FLOWING |
| Telemetry | `reportAuthEvent` to `authLog` | beacon or keepalive fetch to the route, validated, logged | Yes (unit-proven); no production log was inspected | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase unit suite | `npx vitest run lib/auth/core lib/auth/oauth lib/auth/wallet lib/auth/sms app/api/auth/event --testTimeout=120000 --hookTimeout=120000` (run by this verifier, final tree) | 27 files, 760 tests passed, 13 s | ✓ PASS |
| Full CI parity on final HEAD ebcf534 | lint, typegen, tsc, build ok; `npm test` with default 5 s timeout: 30 tests in 11 unrelated files timed out under load 55, 2927 passed; with `--testTimeout=120000`: 177 files, 2957 tests all passed | orchestrator-observed | ✓ PASS with the load caveat; none of the default-timeout failures is an auth file |
| Hermetic e2e | All auth specs, serial, 1 worker, final HEAD | 222 passed, 4 flaky, 2 failed under starvation then passed alone (orchestrator-observed) | ✓ PASS (not run here) |
| Older stage, mobile-fit, hero-clearance specs | same environment | not shown green on this loaded machine; fail or flake identically on origin/main in controls (orchestrator-observed) | Not part of this phase's contract |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AUF-01 | 53-01 | Stable code union, messages, table-tested normalizers, no raw provider text | ✓ SATISFIED | Truth 1 |
| AUF-02 | 53-01 | `detectEnvironment` with the named in-app browsers, fails open, real UA strings | ✓ SATISFIED | Truth 2 |
| AUF-03 | 53-01 | Schema-validated pending flow, short expiry, storage chain, corrupt cleared | ✓ SATISFIED | Truth 3 |
| AUF-04 | 53-01 | `authLog` redacted line and `POST /api/auth/event` at most 1 KB, 204 | ✓ SATISFIED | Truth 4 |
| AUF-05 | 53-01 | Availability model replaces `lib/auth-methods.ts`, injectable, tested; relay and CAPTCHA flags | ✓ SATISFIED with override | Truth 5; the relay/CAPTCHA clause was removed on purpose (5b4fa93) and the REQUIREMENTS.md wording is stale (orchestrator owns that file) |
| AUF-06 | 53-01, 53-02 | Per-method split plus hermetic Playwright harness at two viewports | ✓ SATISFIED in code | Truths 6 to 9 and 11; the gates (tsc, lint, vitest, keyless build) are orchestrator-observed above |

REQUIREMENTS.md maps AUF-01..06 only to Phase 53 (`REQUIREMENTS.md:337-342`, still marked Pending); no orphaned requirements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/auth/core`, `lib/auth/{oauth,wallet,sms}`, `app/api/auth/event`, `components/auth`, `e2e/login.spec.ts`, `e2e/support`, `playwright.config.ts` | n/a | `TODO`, `FIXME`, `XXX`, `not implemented`, `as any`, `@ts-ignore`, `@ts-expect-error` | None | Zero matches (grep run in this verification) |
| `components/auth/phone/PhonePanel.tsx` | 272 | `placeholder=` | Info | An input attribute showing a sample number, not a stub |
| `e2e/support/fake-supabase.mjs` | 326 | `console.log` | Info | Startup banner of a dev-only server with a fixed string, no value logged |
| `lib/auth/core/log.ts` | 72 | default sink `console.info(line)` | Info | The intended output of `authLog`, one redacted JSON line |
| `lib/auth/core/use-auth-flow.ts` | n/a | No DOM-level test | Info | Reducer, `describe` and the reporter are unit-tested; the hook is covered only through e2e (53-01 SUMMARY "Deferred") |
| Relay, captcha, `fromProviderError`, `numericCode` | n/a | Dead code removed | None | Confirmed absent from `methods.ts`; `providerErrorCodes` stays because `wallet/errors.ts:77` uses it |
| Security residuals (SECURITY rows 1, 5, 7, 12) | n/a | Fake events possible; limiter per instance; 6-digit codes not redacted; web3 probe spends `rate_limit_web3` | ℹ️ Info | Documented and accepted in `aimee-53-SECURITY.md`; none escalated |

### Human Verification Required

1. **Owner's phone: engine and hydration.** 53-CONTEXT "Device checks that remain pending-user": after the branch is on a preview deployment, the owner reports (a) the phone's make, model, OS version and browser version, (b) whether `/login` shows the five keys and whether tapping "Sign in with a wallet" opens a panel (shows whether the page hydrates on that engine), (c) whether the same page opened from a link inside Gmail behaves differently from one typed in the address bar. No step of this phase depends on the answers, but the phase cannot claim the owner's reported device problem fixed. Nothing was tested on a real phone, an old phone, or Safari/WebKit (the harness is Chromium only, D-18).
2. **Hosted availability after deploy.** The X key staying enabled depends on the hosted `/auth/v1/settings` shape and the authorize probe on the deployed site. It was read live once by the orchestrator on 2026-10-28 and pinned in tests; confirming the deployed `/login` shows X enabled is a post-deploy look (orchestrator-observed live read is not a deployed-branch check).
3. **Owner decision (carried, not a gap in this phase):** REQUIREMENTS.md AUF-05 still lists the relay and CAPTCHA flags; the orchestrator decides whether to reword it to match the code.

### Gaps Summary

No gaps: every must-have is delivered in code and tested. Remaining items are human or recorded process caveats, not missing deliverables:

- **Human:** the three device observations above; no real phone, wallet, SMS provider or dashboard was involved in any pass here.
- **Harness limits, as the records say them:** the plan's mutation check ("break a behaviour, see a test fail") was never run (53-02 SUMMARY, REVIEW), so the suite's ability to fail rests on assertions read, not a mutation. Several specs compare displayed text with the same message constants the UI renders from, so wrong copy can pass them; COR-01 and COR-02 were caught by review, not by those specs, and the assertions at `login.spec.ts:132` were changed to compare against intended copy (the weakness is not removed everywhere).
- **Baseline narrowed since the plan:** `e2e/login.spec.ts` held 20 tests (10 per viewport) at 53-02; wallet-panel and injected-wallet tests moved out in f2cb0ef (now `e2e/auth-wallet.spec.ts`), so the file today runs 14. The orchestrator's final-evidence line says "login 20"; that count does not match the file as read here, so treat that figure as describing the baseline suite, not this file's current size [INFERENCE].
- **Run caveats:** the full login suite never completed through the real `webServer` config inside plan 53-02; the e2e totals above are from the orchestrator's later serial runs against `next start` plus the fake. Two e2e failures occurred under CPU starvation and passed in isolation; four flaked on retry. The default-timeout `npm test` failed only on unrelated heavy tests under machine load and passed with long timeouts. The older stage, mobile-fit and hero-clearance specs were not shown green here and fail or flake identically on origin/main in controls.
- **Docs follow-up:** README.md, AUTH-SETUP.md, GMAIL-SETUP.md and DASHBOARD-NOTE.md named `lib/auth-methods.ts` at 53-01 time; a text search of the repo now finds no source or markdown outside `.planning` naming it, so the references appear cleaned (verified by grep, not by reading each doc).

---

_Verified: 2026-10-29T06:00:00Z_
_Verifier: Claude (gsd-verifier)_
