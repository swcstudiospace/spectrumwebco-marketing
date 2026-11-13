---
phase: aimee-53-auth-foundations-and-test-harness
plan: aimee-53-02
type: execute
wave: 1
depends_on: []
files_modified:
  - e2e/support/fake-supabase.mjs
  - e2e/support/login.ts
  - e2e/login.spec.ts
  - playwright.config.ts
  - package.json
autonomous: true
requirements:
  - AUF-06
must_haves:
  truths:
    - A fake Supabase (Node http, 127.0.0.1, port 3481 by default) runs as a second Playwright web server, the e2e build and server point at it through NEXT_PUBLIC_SUPABASE_URL and a dummy publishable key, and no request from the browser or the page HTML ever names or reaches the live project, per D-15.
    - Settings and responses switch per test through POST /__control/reset, POST /__control/config and GET /__control/requests, and the server sees each change because the e2e server runs with AUTH_SETTINGS_REVALIDATE_SECONDS=0, per D-13 and D-15.
    - e2e/login.spec.ts covers Google, X, email, text and wallet sign-in plus the legacy error parameters at 1440x900 and at 390x844 with isMobile and hasTouch, finds elements by structure and compares shown text with the constants in lib/content.ts, per D-16.
    - The spec was green on the unsplit SignIn.tsx (baseline) and is green again, with no edit, after plan 53-01 splits it, per D-17.
  artifacts:
    - e2e/support/fake-supabase.mjs is the fake GoTrue: settings, authorize with a fake IdP page, otp, verify, token (web3, refresh_token, pkce), user, JWKS, health and the control endpoints, with CORS and a request recorder.
    - e2e/support/login.ts holds the profiles, the control client, the hermetic guard, the login opener and the mock wallet and /account stub helpers.
    - playwright.config.ts has two web servers and port variables; package.json build:e2e bakes in the fake URL and dummy key.
    - e2e/login.spec.ts is the baseline the later phases extend.
  key_links:
    - lib/auth/core/methods.ts (plan 53-01 task 4) reads AUTH_SETTINGS_REVALIDATE_SECONDS; without it the Next data cache keeps the first settings response for 300 seconds and per-test settings cannot change.
    - The e2e start command and build:e2e must carry the same NEXT_PUBLIC_SUPABASE_URL and dummy key so the client bundle and the server agree.
    - The selectors in e2e/login.spec.ts (.auth__keys .auth-key, .auth__panel, p.auth__status, .auth__hint, #auth-email, #auth-phone, #auth-code) are the DOM contract that plan 53-01 task 6 must keep.
    - Phase 54 adds the callback round trip to the fake (/auth/v1/token?grant_type=pkce is already implemented) and phases 55 and 56 reuse the control endpoints.
---

<objective>
Build the hermetic test harness for /login: a fake Supabase server, the Playwright wiring that points the e2e build at it, and a baseline spec for the five sign-in methods at a desktop and a phone viewport. Purpose: close the harness half of AUF-06 and give phases 54, 55 and 56 a safe place to prove behaviour. Status: planned. Run order: after plan 53-01 task 4 (D-17), baseline before plan 53-01 task 6, same spec again after it.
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
@.planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-PLAN.md
@/tmp/swc-auth/facts.md
@/tmp/swc-auth/phase-specs.md
@playwright.config.ts
@package.json
@e2e/mobile-fit.spec.ts
@components/auth/SignIn.tsx
@lib/auth/core/methods.ts
@lib/supabase/config.ts
@proxy.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Fake Supabase server</name>
  <files>e2e/support/fake-supabase.mjs</files>
  <action>
One ESM file, Node built-ins only (`node:http`, `node:crypto`, `node:url`), no dependency, lint-clean (eslint covers .mjs; no unused variables), terse why-comments. Listens on `127.0.0.1` at `Number(process.env.E2E_FAKE_SUPABASE_PORT ?? 3481)`; closes cleanly on SIGINT and SIGTERM. Caps request bodies at 64 KB and parses JSON or `application/x-www-form-urlencoded`; an unparseable body is a 400 JSON error.

**State** (module-level, restored by reset): `settings` (default shaped like GoTrue's `GET /auth/v1/settings` and like the live project: `external` with google true, x true, email true, phone false, web3_ethereum true, web3_solana true; plus `disable_signup: false`, `mailer_autoconfirm: false`, `phone_autoconfirm: false`, `sms_provider: "twilio"`, `saml_enabled: false`), `otpCode` ("123456"), `overrides` (map from `"METHOD /path"` to `{ status, body, headers?, once? }`), `requests` (array), `refreshTokens` (set), `n` counter.

**Recorder.** Every request except `/health` and `/__control/*` is recorded as `{ n, method, path, query (object of strings), source: "browser" | "server" (browser when an Origin header is present), contentType, hasAuthorization: boolean, body (parsed JSON or form object or null), handled: boolean }`. The apikey and bearer values are never stored.

**CORS.** The browser at the Next port calls this server at another port, so every response carries `access-control-allow-origin` (the request Origin, else `*`), `access-control-allow-headers` echoing `access-control-request-headers` (a wildcard does not cover Authorization), `access-control-allow-methods`, `access-control-expose-headers: *` and `vary: origin`; `OPTIONS` answers 204 and is not recorded.

**Endpoints** (anything else answers 404 `{ code: 404, error_code: "not_found", msg }` with `handled: false`, so a spec can fail on an unexpected call). An override matching `"METHOD /path"` wins over the handler (`once: true` consumes it).
- `GET /health` answers `ok`.
- `GET /auth/v1/settings`: 401 JSON when the `apikey` header is missing (catches code that forgets it), else 200 with the current settings.
- `GET /auth/v1/authorize?provider=`: provider `x` is enabled when `external.x` or `external.twitter` is true, otherwise `external[provider]` must be true; a disabled or unknown provider answers 400 `{ code: 400, error_code: "validation_failed", msg: "Unsupported provider: provider is not enabled" }` (this is what the X availability probe expects); an enabled one answers 302 to `http://127.0.0.1:<port>/__idp?provider=<p>&redirect_to=<encoded redirect_to>&state=fake-state`.
- `GET /__idp`: a tiny HTML page (`<title>Fake IdP</title>`, `data-testid="fake-idp"`) with an Approve link to `<redirect_to>?code=fake-auth-code` and a Deny link to `<redirect_to>?error=access_denied&error_code=access_denied&error_description=denied` (appended with `&` when `redirect_to` already has a query), so phase 54 can drive the callback.
- `POST /auth/v1/otp`: needs an `email` or a `phone` string in the body, else 400 `validation_failed`; email requires `external.email !== false` else 400 `email_provider_disabled`; phone requires `external.phone` true else 400 `phone_provider_disabled`; success is `{}` for email and `{ message_id: "fake-message" }` for phone.
- `POST /auth/v1/verify`: body `{ type: "sms", phone, token }`; the token must equal `otpCode`, else 403 `{ code: 403, error_code: "otp_expired", msg: "Token has expired or is invalid" }`; success returns a session for that phone.
- `POST /auth/v1/token?grant_type=`: `web3` needs `chain` in ethereum or solana, a string `message` and a string `signature`; the chain's `web3_<chain>` flag must not be false (else 400 `validation_failed`, msg "Web3 provider is not enabled"); a message without the text "wants you to sign in with your" answers 400 `validation_failed` "Invalid message" (this is how the Web3 availability probe's junk body is rejected without matching its disabled pattern); success returns a session whose user carries the address parsed from the message's second line in `user_metadata.custom_claims.address`. `refresh_token` needs a known token, else 400 `refresh_token_not_found`, and rotates it. `pkce` needs non-empty `auth_code` and `code_verifier`, else 400 `flow_state_not_found`; success returns a session. Any other grant type answers 400 `unsupported_grant_type`.
- `GET /auth/v1/user`: accepts a bearer token minted here (three dot-separated parts, payload `iss` equal to this server's issuer, `exp` in the future) and returns its user; anything else 401 `{ code: 401, error_code: "bad_jwt", msg: "invalid JWT" }`.
- `GET /auth/v1/.well-known/jwks.json`: `{ "keys": [] }` (the tokens are unsigned, so there is nothing to publish).
- `POST /__control/reset`: restore defaults and clear requests and overrides; 204.
- `POST /__control/config`: body `{ settings?: { external?: Record<string, boolean | null>, ...other settings keys }, otpCode?: string, overrides?: Record<string, Override | null> }`; `settings.external` entries merge key by key and `null` deletes a key (this models a settings response that omits `x` or the `web3*` keys); an override of `null` removes it; 204.
- `GET /__control/requests`: the recorded array as JSON.

**Sessions.** `session(user)` returns `{ access_token, token_type: "bearer", expires_in: 3600, expires_at, refresh_token, user }`. The access token is JWT-shaped but unsigned and generated at run time: base64url of `{ alg: "none", typ: "JWT" }`, base64url of `{ iss, aud: "authenticated", sub, role: "authenticated", iat, exp, email?, phone?, app_metadata }` and a fixed dummy third segment, so supabase-js can read `exp`; no real GoTrue accepts it. The user is `{ id (uuid from node:crypto), aud, role, email?, phone?, app_metadata: { provider }, user_metadata, identities: [], created_at }`. No token or key literal is committed.

No test file: the fake is exercised through e2e/login.spec.ts, and vitest includes only lib and app test files.
  </action>
  <verify>
    <automated>node --check e2e/support/fake-supabase.mjs</automated>
    <automated>E2E_FAKE_SUPABASE_PORT=3591 node e2e/support/fake-supabase.mjs & p=$!; sleep 1; curl -s -o /dev/null -w "health %{http_code}\n" http://127.0.0.1:3591/health; curl -s -H "apikey: k" http://127.0.0.1:3591/auth/v1/settings; curl -s -o /dev/null -w "settings-without-key %{http_code}\n" http://127.0.0.1:3591/auth/v1/settings; curl -s -o /dev/null -w "authorize %{http_code} %{redirect_url}\n" "http://127.0.0.1:3591/auth/v1/authorize?provider=google&redirect_to=http%3A%2F%2Flocalhost%2Fcb"; curl -s -X POST -H "content-type: application/json" -d '{"phone":"+61412345678"}' http://127.0.0.1:3591/auth/v1/otp; kill $p</automated>
  </verify>
  <done>The smoke run shows health 200, the settings JSON with phone false, settings 401 without the apikey, a 302 to /__idp, and the phone OTP refused with phone_provider_disabled (phone is off by default); the process is stopped by PID.</done>
</task>

<task type="auto">
  <name>Task 2: Playwright wiring and e2e build environment</name>
  <files>playwright.config.ts, package.json</files>
  <action>
**playwright.config.ts.** Read `const WEB_PORT = Number(process.env.E2E_PORT ?? 3468)` and `const FAKE_PORT = Number(process.env.E2E_FAKE_SUPABASE_PORT ?? 3481)` (so a private-snapshot run can use its own ports in 3590-3599 without editing the file; the existing specs use only relative URLs, so nothing else changes), define `const FAKE_URL = \`http://127.0.0.1:${FAKE_PORT}\`` and `const DUMMY_KEY = "sb_publishable_e2e_dummy_key"`, set `use.baseURL` to `http://127.0.0.1:${WEB_PORT}`, and turn `webServer` into an array: (1) the fake: `command: "node e2e/support/fake-supabase.mjs"`, `url: \`${FAKE_URL}/health\``, `timeout: 30_000`, `reuseExistingServer: false`, `env: { ...process.env, E2E_FAKE_SUPABASE_PORT: String(FAKE_PORT) }` (Playwright's `webServer.env` replaces the inherited environment, so spread `process.env` first); (2) the app, the existing command extended with the three variables on the start side: `npm run build:e2e && PORT=${WEB_PORT} AUTH_SETTINGS_REVALIDATE_SECONDS=0 NEXT_PUBLIC_SUPABASE_URL=${FAKE_URL} NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${DUMMY_KEY} NEWS_CONTENT_DIR=e2e/fixtures/news node node_modules/next/dist/bin/next start`, same `url` (`/news`) and 600 s timeout. Shell variables beat `.env.local` in Next's load order, so the server talks to the fake even though `.env.local` names the live project. Keep one worker, no retries, the SwiftShader args, the 1440x900 default. Add a comment that the dummy key is not a credential and that FAKE_PORT must also reach `npm run build:e2e` (it inherits the environment).

**package.json.** Change only the `build:e2e` script to `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:${E2E_FAKE_SUPABASE_PORT:-3481} NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_e2e_dummy_key NEWS_CONTENT_DIR=e2e/fixtures/news node node_modules/next/dist/bin/next build` so the client bundle and the server bundle bake the fake URL in (NEXT_PUBLIC variables are inlined at build time). `build`, `start`, `dev` and every dependency stay as they are; the production build never sees the fake.
  </action>
  <verify>
    <automated>npx tsc --noEmit 2>&1 | rg "playwright.config" ; test $? -eq 1</automated>
    <automated>rg -n "127.0.0.1:3481|sb_publishable_e2e_dummy_key" package.json playwright.config.ts scripts .env.example vercel.json ; true</automated>
    <automated>node -e "const p=require('./package.json').scripts; if(p.build.includes('127.0.0.1')||p.start.includes('127.0.0.1')||p.dev.includes('127.0.0.1')) process.exit(1); console.log('prod scripts clean')"</automated>
  </verify>
  <done>tsc is clean for the config; the fake URL and dummy key appear only in package.json build:e2e and playwright.config.ts; the production build, start and dev scripts and `.env.example` do not mention them.</done>
</task>

<task type="auto">
  <name>Task 3: Support helpers and the baseline login spec</name>
  <files>e2e/support/login.ts, e2e/login.spec.ts</files>
  <action>
**e2e/support/login.ts.** Typed (strict, no `any`), imports `@playwright/test` types. Exports:
- `PROFILES`: `{ name: "desktop", use: { viewport: { width: 1440, height: 900 } } }` and `{ name: "mobile 390x844", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } }`.
- `fake`: a small client over the fake's control endpoints using Node's global `fetch` and `E2E_FAKE_SUPABASE_PORT ?? 3481`: `reset()`, `config(patch)`, `requests(filter?: { method?; path?; source? })` (returns the recorded array, filtered), `unhandled()` (recorded requests with `handled: false`).
- `press(locator: Locator, page)`: `tap()` when the context has touch (the mobile profile), else `click()`.
- `guardHermetic(page)`: registers `page.on("request")` and collects every request URL whose host is not `127.0.0.1:<WEB_PORT>` or `127.0.0.1:<FAKE_PORT>`; also `page.route` aborts any request whose URL contains the live project ref `xpfoidcvbwmpbwodjvqb` (so a leak cannot succeed). Returns `{ leaks(): string[] }`.
- `openLogin(page, query = "")`: `goto("/login" + query)`, wait for `.auth__keys .auth-key` (five), then wait for hydration of the first key (`page.waitForFunction` that some own property of the element starts with `__reactProps`) so a tap before hydration cannot be lost; the stage pins the scroll briefly after boot (see the comment in e2e/mobile-fit.spec.ts), so scroll the keys into view with `scrollIntoViewIfNeeded` before acting. Generous timeouts (60 s navigation, 20 s waits): the machine is shared and slow.
- `key(page, id: "google" | "x" | "email" | "phone" | "wallet")`: `page.locator(".auth__keys .auth-key").nth(index)` by the fixed order.
- `mockEthereum(page, options?: { name?: "metamask" | "plain" })`: returns `calls: string[]` and uses `page.exposeFunction("__recordEth", ...)` plus `page.addInitScript` that defines `window.ethereum` with `request({ method, params })` (it calls `window.__recordEth(method)` first, so the order survives the navigation that follows a successful sign-in) answering `eth_requestAccounts` with a clearly fake address (`0x` followed by 40 `1` characters), `eth_chainId` with `"0x1"`, `personal_sign` with `0x` followed by 130 `a` characters, any other method rejected with `{ code: 4200 }`; `isMetaMask: true` for "metamask"; `on` and `removeListener` are no-ops.
- `stubAccount(page)`: `page.route((url) => url.pathname === "/account", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>stub</title>" }))`, because a real /account render would call Supabase REST tables the fake does not implement; a successful sign-in navigates there with `window.location.assign`.

**e2e/login.spec.ts.** `import { auth } from "@/lib/content"` (specs already import from `@/lib`, see e2e/hero-clearance.spec.ts). `test.describe.configure({ timeout: 120_000 })`. For each profile in `PROFILES` a `test.describe` with `test.use(profile.use)`; in each: `beforeEach` calls `fake.reset()` and `guardHermetic(page)`; `afterEach` asserts `leaks()` is empty, `fake.unhandled()` is empty and no page error occurred. Never assert typed-in wording: compare shown text with `auth.*` constants; find elements by structure.
1. **Keys follow the settings.** Default fake settings (phone off): five keys; phone key is disabled and contains `.auth-key__soon`; the others are enabled; `aria-expanded` is present on email, phone and wallet and absent on google and x. Then `fake.config({ settings: { external: { phone: true, x: false } } })`, reload: phone enabled with no soon chip, X disabled with one. Proves the server fetch reaches the fake and the cache window is 0.
2. **Google.** Tap the key; wait for the URL to be the fake IdP; the browser-sourced recorded request to `/auth/v1/authorize` has `provider=google`, a non-empty `code_challenge`, `code_challenge_method` matching `/^s256$/i`, and a `redirect_to` whose path is `/auth/callback` and whose `next` is `/account`; no request to `/auth/v1/otp` was recorded (Google never falls back to email); a cookie whose name ends `-code-verifier` exists in the context.
3. **X.** Same with `provider=x`.
4. **Email.** Open the email panel (`aria-expanded` true, `form.auth__panel` visible), fill `#auth-email` with `person@example.com`, submit; the recorded `POST /auth/v1/otp` has `email` equal to it and a `redirect_to` query path `/auth/callback`; `p.auth__status` has class `auth__status--ok` and text `auth.states.emailSent`. Then `fake.config({ overrides: { "POST /auth/v1/otp": { status: 400, body: { code: 400, error_code: "email_provider_disabled", msg: "Email logins are disabled" } } } })`, submit again: status class `--error` and text `auth.states.unavailable`; and a `{ status: 500, body: { code: 500, error_code: "unexpected_failure", msg: "boom" } }` override: text `auth.states.failed`.
5. **Wallet without a provider.** Open the wallet panel: `.auth__hint` is visible with text `auth.states.noWallet` and two fallback buttons (`.auth__panel .btn--secondary`) exist; tap the Ethereum fallback (the second button): status class `--error` with text `auth.states.noWallet` and no request to `/auth/v1/token` was recorded.
6. **Wallet with a mock provider.** `mockEthereum` and `stubAccount` before `openLogin`; open the wallet panel: the injected wallet button is present; tap it; the recorded `POST /auth/v1/token?grant_type=web3` has `chain` `ethereum`, a `message` containing the page host (`127.0.0.1:<WEB_PORT>`) and `auth.statement`, and a non-empty `signature`; the page reaches `/account` (stub); the `calls` array returned by `mockEthereum` lists `eth_requestAccounts` before `personal_sign`; the first `.auth__panel .btn--secondary` is the injected wallet and, because an Ethereum wallet is present, no Ethereum fallback button is rendered.
7. **Text.** `fake.config({ settings: { external: { phone: true } } })`, reload, open the phone panel: submitting `123` shows status `--error` with text `auth.states.phoneFormat` and records no `/auth/v1/otp`; submitting `0412 345 678` records `POST /auth/v1/otp` with `phone` equal to `+61412345678`, shows `#auth-code` and status text `auth.states.codeSent`; entering `123456` records `POST /auth/v1/verify` with `type` `sms`, the same phone and the token, and reaches `/account` (stubbed). With `fake.config({ otpCode: "654321" })` the code `123456` shows status `--error` with text `auth.states.failed`.
8. **Legacy error parameters.** `openLogin(page, "?error=callback")` and `"?error=confirm"` show status `--error` with text `auth.states.failed` immediately after load (no interaction).
9. **Hermetic.** The fake recorded a `source: "server"` `GET /auth/v1/settings` after `openLogin` (the server page really talks to the fake); the page HTML (`await page.content()`) does not contain `xpfoidcvbwmpbwodjvqb`; `leaks()` is empty.

In addition, `afterEach` asserts that no `pageerror` was raised (collect with `page.on("pageerror")` from the start of each test).

Both profiles run the same checks; tap versus click is the only behavioural difference (`press`). Selector and wording contract with plan 53-01: do not add class names or text that the split might not keep; record anything you had to adapt in the SUMMARY.
  </action>
  <verify>
    <automated>npx tsc --noEmit 2>&1 | rg "e2e/(support/login|login.spec)" ; test $? -eq 1</automated>
    <automated>npx eslint e2e/support/login.ts e2e/login.spec.ts e2e/support/fake-supabase.mjs</automated>
  </verify>
  <done>The spec and helpers type-check and lint clean; every test body asserts structure, requests recorded by the fake, or equality with a `lib/content.ts` constant, and no assertion contains typed-in user-facing text.</done>
</task>

<task type="auto">
  <name>Task 4: Baseline run, then re-run after the split</name>
  <files>none (commands and timings are recorded in the plan SUMMARY)</files>
  <action>
Run in a private snapshot, never in the shared tree (recipe in the CONTEXT: rsync excluding .next, node_modules, .git and test-results; `cp -al` node_modules), with unique ports in 3590-3599 (two different ports), `NEXT_TELEMETRY_DISABLED=1` and `nice -n 10`:
`E2E_PORT=<p1> E2E_FAKE_SUPABASE_PORT=<p2> NEXT_TELEMETRY_DISABLED=1 nice -n 10 npx playwright test e2e/login.spec.ts --timeout=120000`
1. **Baseline.** Snapshot the tree after plan 53-01 task 4 (methods.ts in place, SignIn.tsx not yet split). The suite must be green (18 tests: nine per profile). Record the command, ports, pass count and wall time of the build and of the tests in the SUMMARY. A first run may need one adjustment of a selector or wait; fix the spec, never the application, and record each change.
2. **Mutation check.** In the snapshot only, flip one expectation's source (for example make the fake answer `external.phone` false while the spec enables it, or break the `/auth/callback` redirect path in the snapshot's SignIn.tsx) and confirm the matching tests fail; restore. This proves the spec can fail.
3. **After the split.** Snapshot again after plan 53-01 task 6 and run the identical spec with no edits. It must be green. If a test fails because the split changed DOM or copy, fix plan 53-01's code, not this spec.
Never touch ports 3468 or 3470-3480 from a snapshot and never `pkill -f next`; stop servers by the PID Playwright reports or by letting Playwright tear them down.
  </action>
  <verify>
    <automated>Playwright results of both runs recorded in aimee-53-02-SUMMARY.md: counts, ports, wall times, the mutation check, and "no edit between baseline and post-split run"</automated>
  </verify>
  <done>18 of 18 pass against the unsplit UI and 18 of 18 against the split UI with an unchanged spec; the mutation check fails the expected tests; no request reached a host other than the two local ones.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Test browser and Next server to the fake | Loopback only; the fake accepts anything a test sends |
| e2e environment to the production build | The fake URL and dummy key must exist only in the e2e scripts |
| Test code to the live Supabase project | Must be impossible: no browser request, no server request and no HTML reference |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-53-09 | Tampering | NEXT_PUBLIC_SUPABASE_URL set to the fake | high | mitigate | Set only by `build:e2e` and the Playwright command; `build`, `start`, `dev`, `.env.example` and `vercel.json` checked by rg and a node one-liner; the fake binds 127.0.0.1 |
| T-53-10 | Information disclosure | A test or the e2e server reaching the live project | medium | mitigate | Server and client both use the baked fake URL; the guard aborts and collects any request to another host or to the live ref; the HTML is checked for the ref; the fake's recorded server request proves where the server points |
| T-53-11 | Information disclosure | Secret-looking literals in the harness | low | mitigate | Tokens are unsigned (`alg: none`), generated at run time, rejected by any real GoTrue; the publishable key is a dummy; no real credential appears; wallet values are obviously fake |
| T-53-12 | Denial of service | Fake control endpoints exposed | low | accept | Loopback only, body cap 64 KB, lives only for the test run |
| T-53-13 | Repudiation | A green suite that cannot fail | low | mitigate | Task 4 mutation check; unhandled-request and leak assertions run after every test |

</threat_model>

<verification>
Run once after plan 53-01 and this plan land, by the orchestrator:
- `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, keyless `npm run build`
- In a private snapshot: `E2E_PORT=<p1> E2E_FAKE_SUPABASE_PORT=<p2> NEXT_TELEMETRY_DISABLED=1 nice -n 10 npx playwright test e2e/login.spec.ts --timeout=120000` (also run the existing e2e specs once against the new build environment to confirm the fake URL changed nothing there: `npx playwright test e2e/mobile-fit.spec.ts`)
- `rg -n "xpfoidcvbwmpbwodjvqb" e2e` returns only the guard constant in e2e/support/login.ts

Not verifiable here and recorded in the SUMMARY: real browsers other than Chromium, real devices (CONTEXT, device checks).
</verification>

<success_criteria>
The harness half of AUF-06 is met: a hermetic Playwright suite with a fake Supabase covers Google, X, email, text and wallet sign-in and the legacy error parameters at a desktop and a 390x844 touch viewport, passes against the unsplit and the split login screen without edits, fails when the behaviour is broken, and sends nothing to the live project.
</success_criteria>

<output>
Create `.planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-SUMMARY.md` when done, with the run commands, ports, test counts, wall times, the mutation check result and every adaptation made to the spec.
</output>
