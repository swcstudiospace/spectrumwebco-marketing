---
phase: aimee-54-google-x-mobile-signin
verified: 2026-10-31T12:55:24Z
status: human_needed
score: 7/7 must-haves verified
covered_files:
  - .planning/phases/aimee-54-google-x-mobile-signin/aimee-54-01-PLAN.md
  - .planning/phases/aimee-54-google-x-mobile-signin/aimee-54-01-SUMMARY.md
  - .planning/phases/aimee-54-google-x-mobile-signin/aimee-54-CONTEXT.md
  - .planning/phases/aimee-54-google-x-mobile-signin/aimee-54-REVIEW.md
  - .planning/phases/aimee-54-google-x-mobile-signin/aimee-54-SECURITY.md
  - app/auth/callback/route.test.ts
  - app/auth/callback/route.ts
  - app/auth/start/[provider]/route.test.ts
  - app/auth/start/[provider]/route.ts
  - components/auth/AuthKeys.tsx
  - components/auth/oauth/InAppBrowserNotice.tsx
  - components/auth/oauth/oauth.css
  - docs/auth/oauth.md
  - e2e/auth-oauth.spec.ts
  - lib/auth/oauth/codes.ts
  - lib/auth/oauth/errors.test.ts
  - lib/auth/oauth/errors.ts
  - lib/auth/oauth/messages.ts
  - lib/auth/oauth/notice.test.ts
  - lib/auth/oauth/notice.ts
  - lib/auth/oauth/start.test.ts
  - lib/auth/oauth/start.ts
  - lib/members-identity.test.ts
  - lib/members.ts
  - lib/supabase/server.test.ts
  - lib/supabase/server.ts
  - proxy.ts
covered_digest: "v3:sha256:fb9a4e12ef445715e2342306301c98c3c163f916ebbb9f08fee2963a0454e08f"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 7/7
  previous_verified: 2026-10-29T06:00:00Z
  reason: e2e/auth-oauth.spec.ts changed in 515c622 (intent test teardown); no covered production file changed since 4e1f2e0
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 54: Google and X Mobile Sign-in Verification Report

**Phase Goal:** Google and X sign-in work on a phone, including an old one: a server-started, same-tab PKCE redirect that needs no client JavaScript and never touches email, a callback that explains every failure, an in-app browser notice, recovery copy for app switching and the X login caveat, and an email-less X account that signs in and is labelled by its username (plan objective, AOA-01..AOA-06).
**Verified:** 2026-10-31T12:55:24Z
**Status:** human_needed
**Re-verification:** Yes — stale-record refresh (see the paragraph below)

No SUMMARY.md claim is trusted. This is a stale-record refresh: the 2026-10-29 record went stale because `e2e/auth-oauth.spec.ts` changed in 515c622. `git diff 4e1f2e0 HEAD` over the covered list touches that spec only, so the production truths below keep the file:line evidence from the 2026-10-29 run and are carried forward, not re-read. Per assignment, no vitest, Playwright, tsc, lint or build was run in this pass; the spec result comes from the recorded run-C log.

**Scope of what the code proves.** The Gmail symptom ("opens Gmail, we send emails") is NOT reproduced and NOT proven. The code can only show that nothing on the Google or X path sends email or opens a mail client, and that the e2e records no `/auth/v1/otp` request. Whether the symptom is gone is decided on a real phone (Human Verification). X's mobile behaviour (a logged-out visitor gets x.com's 404 on the authorize page) is external to this code. All e2e specs run against a fake Supabase, not the live project.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `GET /auth/start/{google,x}` starts OAuth with PKCE on the server, sets the verifier cookie on the 302, sends `prompt=select_account` for Google only, validates `next`, answers no-store, 404 for any other provider, and 303s to `/login` with a code and ref when Supabase is unconfigured or the call fails. The user agent is never read for a decision (AOA-01) | ✓ VERIFIED | `app/auth/start/[provider]/route.ts`: unknown provider → 404 with `private, no-store` before any Supabase call (`:18`); `next = safeNext(...)` (`:20`); one Headers sink fed by `serverSupabase(sink)` (`:38`) is copied onto the redirect and `Cache-Control` is forced to no-store (`:25-30`); `!supabaseReady` → 303 `not_configured` (`:36`); the only `signInWithOAuth` call in the repo (`:39`, repo-wide `rg` run in this pass: that line only, tests excluded); error, missing `data.url` or a throw → 303 `/login` with a code and ref, Supabase message not put in the URL (`:40,43-44`; `loginRedirect` `lib/auth/oauth/errors.ts:58-60`); success → 302 to the provider (`:42`). `uaClass` is used only in `authLog` (`:23,32,41`); no branch reads it. `prompt` only for Google: `lib/auth/oauth/start.ts:22`; no `skipBrowserRedirect` anywhere outside tests (`rg` empty). PKCE is real because the route uses the unmocked `serverSupabase` and `@supabase/ssr` in `route.test.ts` (verifier cookie, `code_challenge_method`, prompt, unsafe-`next` and 404 cases at `route.test.ts:39-134`, passed on my run). Orchestrator-observed: e2e asserts the verifier cookie and the `302 app/auth/start/<p>` → `302 authorize` → idp chain (`e2e/auth-oauth.spec.ts:104-134`) |
| 2 | The Google and X keys are same-tab anchors to the start route, so they work with JavaScript off, and no email code path exists anywhere in the Google or X flow (AOA-01, AOA-04) | ✓ VERIFIED | `components/auth/AuthKeys.tsx:145` renders `<a className="auth-key" href={startHref(k.id, next)}>` (`lib/auth/oauth/start.ts:8-10`); plain `<a>`, no `next/link` (`rg "next/link"` empty), no `target`, no `download`. When the method is off, a disabled button with the `Soon` chip (`:148-152`). `rg "mailto\|signInWithOtp\|emailRedirectTo"` over `AuthKeys.tsx`, `components/auth/oauth`, `lib/auth/oauth`, `app/auth/start`, `app/auth/callback` returned nothing in this run. `signInWithOtp` appears only in `components/auth/EmailPanel.tsx:25` (Email key) and `components/auth/phone/PhonePanel.tsx:160` (text key): a separate method, not reachable from a Google or X tap. Orchestrator-observed: e2e `afterEach` asserts zero `/auth/v1/otp` requests after every test in the spec (`e2e/auth-oauth.spec.ts:100`), the first recorded request after the tap is `GET /auth/v1/authorize` (`:115`), and a `javaScriptEnabled: false` context still reaches the authorize request (`:153-165`) |
| 3 | `/auth/callback` reads `error`, `error_code`, `error_description` before the code, maps them with the fixed precedence, exchanges the code exactly once, continues to `next` only for a duplicate delivery that finds the user signed in, redirects every failure to `/login?error=<code>&ref=<id>&next=<next>`, and never logs a code, verifier, token or URL (AOA-02) | ✓ VERIFIED | `app/auth/callback/route.ts:41-42` calls `callbackFailure(params)` first and refuses before any exchange; one `exchangeCodeForSession(code)` (`:47`); `readCallbackParams` trims, caps at 512 and nulls the provider unless allow-listed (`lib/auth/oauth/errors.ts:14-31`); precedence is specific `error_code` → `access_denied` as `cancelled` (even with `unexpected_failure`) → "code verifier"/"flow state" description → any other error → missing code `callback_invalid` (`errors.ts:41-56`). **Fallback limit:** `DUPLICATE_DELIVERY_CODES = ["flow_state_not_found", "pkce_code_verifier_not_found"]` (`route.ts:11-16`); `getUser()` is called only when the exchange error is one of those (`:51`), so every other refusal is reported even if someone is signed in (commit `5b4fa93`, diff read; test `route.test.ts:95-120` covers duplicate delivery, flow-state gone, and "refuses any other failed exchange even when someone is already signed in"). Every refusal builds `loginRedirect` with code, `ref` and encoded `next` (`:36-39`; `errors.ts:58-60`). Logging: `authLog` carries fixed metadata only (`:37,55`), no query value; test "never logs the code, the description or any token" (`route.test.ts:173`). Orchestrator-observed: e2e covers cancel, expired flow, sign-up closed, unverified email, provider error and code-without-verifier returns, each ending on `/login` with a code, a ref equal to the status line's `data-ref`, and no echo of the code or description (`e2e/auth-oauth.spec.ts:229-267`) |
| 4 | A known in-app browser sees an "Open in your browser" notice with steps, Copy link and a "Show the keys anyway" override instead of the Google and X keys; email, text and wallet stay usable; an unknown or empty user agent is never blocked (AOA-03) | ✓ VERIFIED | `AuthKeys.tsx:74-75,100,141-142`: `noticeShown = env.inApp !== null && !keysForced && (methods.google \|\| methods.x)`; the notice replaces only the OAuth keys, the `panelKeys` map still renders (`:154-166`). The user agent is read with `useSyncExternalStore` whose server snapshot is empty, so the server HTML and first client render are identical (anchors for everyone, `:45-47,74`). `InAppBrowserNotice.tsx:39-64`: heading, per-OS steps (`messages.ts:46-50`), Copy link (`:22-36`, with the selected read-only input + `execCommand("copy")` fallback), `Open in Chrome` only when an intent exists (`:54-58`), override button (`:61`). `androidChromeIntent` is https-only and escapes `;` (`lib/auth/oauth/notice.ts:9-19`; tests `notice.test.ts`). Detection is `detectEnvironment` from core, which treats an empty or unknown agent as not in-app (`lib/auth/core/environment.ts:68-73`, tests in `environment.test.ts`). Orchestrator-observed: e2e for Instagram-iOS and Facebook-Android shows no start links, three enabled other keys, no intent on an http origin, intent on an https origin, the override restoring two links, Copy link on the clipboard, the no-Clipboard-API fallback, the server never gating on the agent, and an unrecognised agent never blocked (`e2e/auth-oauth.spec.ts:294-380`) |
| 5 | Busy is reset on a bfcache return, overlapping starts are blocked, and a return without a callback shows the X or Google hint (AOA-04, D-10) | ✓ VERIFIED | `AuthKeys.tsx:79-97`: `pageshow` with `event.persisted` clears `starting` and releases the shell (`:81-85,92-94`); `onStart` returns with `preventDefault()` while `locked` (`:105-108`) and ignores modified/non-primary clicks (`:109`); `aria-busy` on the active anchor and `aria-disabled` on the rest (`:145`); panel keys `disabled={locked \|\| !k.on}` (`:160`). Return hint: a saved record whose method is google or x is cleared and its `returnHints[...]` shown unless the URL carries `error` (`:86-89,168-172`; copy `lib/auth/oauth/messages.ts:38-41`). A fresh navigation drops a leftover record instead of showing the hint (`lib/auth/screen.ts:12-14`, wired `SignIn.tsx` layout effect). Orchestrator-observed: e2e "Back from the provider resets the keys, shows the return hint and allows a second start", "a busy key blocks every other key and a bfcache return releases it", and "a return that skipped the callback shows the hint once" (`e2e/auth-oauth.spec.ts:167-227`). **Caveat:** a real bfcache restore is not exercised (headless Chromium disables bfcache; the spec dispatches a synthetic `pageshow` with `persisted: true` and also uses `goBack`) |
| 6 | An X account without an email signs in and is labelled by its username; the wallet label is unchanged (AOA-04) | ✓ VERIFIED | `lib/members.ts:41-55`: email, then phone, then `preferred_username` / `user_name` (trimmed, one leading `@` stripped, capped) as `@handle`, then the wallet branch, then `"Member"`; used by `app/account/page.tsx:61`. Callback accepts a user with no email: `route.test.ts:88` ("signs in an X account that has no email"); label tests `lib/members-identity.test.ts:10-36` (email and phone win, handle not numeric id, `user_name` fallback, no doubled `@`, cap, wallet still clipped, `Member`), all passed on my run |
| 7 | `docs/auth/oauth.md` lists the exact Supabase, Google Cloud and X Developer Portal steps, the X log-in-first caveat, the Google two-step prompt note and how to read Auth logs (AOA-05); Vitest and Playwright at 390x844 cover the builders, mapping, both routes and the label, and the first request after tapping Google (AOA-06) | ✓ VERIFIED | Docs: Supabase Site URL, Redirect URLs per environment and `external_x_email_optional` ("Allow users without an email") (`docs/auth/oauth.md:23-46`), Google Cloud redirect URI, JS origins, publishing status (`:48-54`), X portal: OAuth 2.0 Web App, callback, "Request email from users", usage credits (`:56-65`), `NEXT_PUBLIC_SITE_URL` (`:67-72`), X log-in-first caveat with the X forum thread (`:76-84`), Google "Google prompt" note (`:85-89`), error-code table and the four-step Auth-log trace (`:102-126`), device-check table left blank on purpose (`:128-141`). `rg` for secrets (`sb_secret_`, `sb_publishable_`, JWTs, `apps.googleusercontent.com`, the project ref) printed nothing; the section-heading `rg -c` reported 10 matching lines (plan floor: 6). Tests (my run): `lib/auth/oauth` (start, errors, notice), `app/auth` (start route, callback), `lib/supabase/server.test.ts`, `lib/members-identity.test.ts` = 9 files, 85 tests, all passed. Playwright 390x844 plus desktop: `e2e/auth-oauth.spec.ts` runs under both `PROFILES` (`:82-83`) |

**Score:** 7/7 truths verified in code (0 present but behavior-unverified). Truths 1 to 6 also depend on orchestrator-observed e2e runs against the fake Supabase; none was proven on a phone.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/oauth/codes.ts` | Provider allow-list, supabase and callback code tables | ✓ VERIFIED | `OAUTH_PROVIDERS` (`:2`), `supabaseCodes` (`:9-19`), `callbackCodes` with `access_denied` → `cancelled` (`:22-31`); consumed by `lib/auth/core/errors.ts` |
| `lib/auth/oauth/messages.ts` | One message per OAuth code, `returnHints`, `noticeCopy` | ✓ VERIFIED | `Record<OAuthCode, AuthMessage>` (`:4-35`) so a missing code fails typecheck; hints (`:38-41`); notice copy (`:43-58`). House tone with curly apostrophes |
| `lib/auth/oauth/start.ts` | Allow-list guard, `startHref`, `callbackUrl`, `oauthOptions` | ✓ VERIFIED | 24 lines, pure. `callbackUrl` is exported but used only inside `start.ts` and its tests (see Anti-Patterns) |
| `lib/auth/oauth/errors.ts` | `readCallbackParams`, `callbackFailure`, `loginRedirect` | ✓ VERIFIED | Precedence documented in a comment and pinned by `errors.test.ts`; wired into both routes |
| `lib/auth/oauth/notice.ts` | `handoffUrl`, `androidChromeIntent` | ✓ VERIFIED | https-only, semicolons escaped; wired into `InAppBrowserNotice.tsx` |
| `lib/supabase/server.ts` | `serverSupabase(responseHeaders?)` copying `setAll` headers | ✓ VERIFIED | `:13-14` copies every header onto the sink with `set` before the cookie write inside the try/catch; default call unchanged (`:25-28`); 4 tests in `server.test.ts` incl. throwing cookie store and no sink |
| `proxy.ts` | no-store from `setAll` on refresh (da4e80c) | ✓ VERIFIED (by reading) | `setAll(list, headers)` copies `headers` onto the refreshed response (`:16-22`); matcher includes `/auth/:path*` (`:30`). No unit test exists for `proxy.ts` (see Anti-Patterns) |
| `app/auth/start/[provider]/route.ts` | Only caller of `signInWithOAuth`, `GET` only | ✓ VERIFIED | 46 lines, exports only `GET`; 9 route tests |
| `app/auth/callback/route.ts` | Hardened callback, single exchange, bounded fallback | ✓ VERIFIED | 57 lines; 17 test cases |
| `lib/members.ts` `identityLabel` | `@handle` for an email-less X account | ✓ VERIFIED | `:41-55`; 6 tests |
| `components/auth/AuthKeys.tsx` | Anchors, busy, pageshow, hint, notice host | ✓ VERIFIED | 175 lines; no component unit test, covered by e2e only |
| `components/auth/oauth/InAppBrowserNotice.tsx` + `oauth.css` | Notice and the lane's only CSS | ✓ VERIFIED | 66 + 100 lines; `AuthKeys.tsx:12` imports the CSS; `app/members.css` and `app/globals.css` untouched by the lane's own plan |
| `e2e/auth-oauth.spec.ts` | 390x844 + desktop proof against the fake | ✓ VERIFIED | 382 lines, uses 53-02 helpers; orchestrator-observed result below |
| `docs/auth/oauth.md` | Owner checklist, no values | ✓ VERIFIED | 141 lines, no secret hits |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Start route `redirectTo` | Callback reader | Same `next` and `provider` parameter names | ✓ WIRED | `start.ts:14` writes `?next=&provider=`; `errors.ts:21-30` reads `provider` and `route.ts:23` reads `next`; round-trip test in `start.test.ts`; e2e parses `redirect_to` (`e2e/auth-oauth.spec.ts:122-125`) |
| `oauth/codes.ts` + `messages.ts` | `lib/auth/core/errors.ts` | `oauthCodes`, `oauthMessages`, `callbackCodes`, `supabaseCodes` consumed by core | ✓ WIRED | `rg` finds each used in `lib/auth/core/errors.ts`; typecheck (orchestrator-observed) passes |
| `AuthKeys` | `detectEnvironment` | Client-only classification | ✓ WIRED | `AuthKeys.tsx:4,75`; the start route does not import it |
| Route log lines | `/login` URL ref | `authLog` + `failure().ref` | ✓ WIRED | `start route :32` and `callback route :37` log `ref: failed.ref`, the same value passed to `loginRedirect`; tests "logs the same reference the visitor sees" (`route.test.ts:118`, `:168`) |
| `serverSupabase(sink)` | Redirect responses of both routes | Sink copied onto `NextResponse.redirect` | ✓ WIRED | `start route :22,38,25-30`; `callback route :28,46,30-35`; test "applies the headers Supabase hands over with the session cookies" (`callback route.test.ts:150`) |
| `identityLabel` | `/account` | Import | ✓ WIRED | `app/account/page.tsx:9,61` |
| `e2e/auth-oauth.spec.ts` | Fake Supabase harness | `fake`, `openLogin`, `press`, `waitForRequest` | ✓ WIRED | Imports at `:3`; `playwright.config.ts` pins `workers: 1` (orchestrator-observed rule) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Start route | `data.url` | Real `@supabase/ssr` PKCE client inside route tests; the fake authorize endpoint in e2e | Yes: tests parse the real authorize URL (`code_challenge`, `redirect_to`) and the cookie store holds a real `-code-verifier` | ✓ FLOWING |
| `/login` status | `error`, `ref` query → `AuthStatus` message | `loginRedirect` → page reads `error` → `oauthMessages` | Yes: e2e asserts a non-empty message and `data-ref` equals the URL ref | ✓ FLOWING |
| `AuthKeys` hint | `loadPending()` record | Written by `onStart` (`savePending`, `AuthKeys.tsx:114-115`) | Yes: e2e Back test reads the record and shows the hint | ✓ FLOWING |
| `/account` label | `user.user_metadata.preferred_username` | Supabase X identity payload | Yes in tests with an X-shaped user; a live X payload was not read | ⚠️ UNVERIFIED on live (owner device check) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase unit tests | `npx vitest run lib/auth/oauth app/auth lib/supabase lib/members-identity.test.ts --testTimeout=120000` (run by this verifier) | 9 files, 85 tests passed | ✓ PASS |
| No email path in the lane | `rg -n "mailto\|signInWithOtp\|emailRedirectTo" components/auth/AuthKeys.tsx components/auth/oauth lib/auth/oauth app/auth/start app/auth/callback` (run by this verifier) | no output | ✓ PASS |
| One OAuth call site | `rg -n "signInWithOAuth" app components lib` excluding tests (run by this verifier) | only `app/auth/start/[provider]/route.ts:39` | ✓ PASS |
| No redirect-suppress flag | `rg -n "skipBrowserRedirect:\|skip_http_redirect" app lib components` excluding tests (run by this verifier) | no output | ✓ PASS |
| Docs carry no values | secret-pattern `rg` over `docs/auth/oauth.md` (run by this verifier) | no output; 10 section matches | ✓ PASS |
| Auth e2e on final HEAD `ebcf534` | `npm run test:e2e` auth specs, serial, hermetic (orchestrator-observed) | 228 tests: 222 passed, 4 flaky (passed on retry, including Facebook-on-Android intent and "Show the keys anyway" at 390), 2 failed under CPU starvation from the orchestrator's own control runs: `auth-oauth` "Back from the provider resets the keys..." at 390x844 and an `auth-phone` clock test; both passed in isolation on the same HEAD at `nice -n -10` | ✓ PASS (orchestrator-observed, with those two re-runs) |
| auth-oauth.spec.ts, full spec, on HEAD dea6f92 plus 14 overlaid working-tree files (spec content = 515c622 per evidence record run-C) | `nice -n 10 npx playwright test e2e/auth-oauth.spec.ts --workers=1 --retries=2` (orchestrator-observed; log read in this pass: `/tmp/swc-auth/oauth-full.log`) | 58 passed, 0 failed, no `✘` or retry lines, rc=0; covers both 390x844 and desktop projects including the first-request Google and X authorize checks, no-JS, Back/bfcache, return errors, in-app notice and the Open in Chrome intent | ✓ PASS (orchestrator-observed; the overlay snapshot was deleted, so spec bytes rest on the evidence record, not a re-diff) |
| CI parity on `ebcf534` | `npm ci`, lint, typegen + tsc, build (orchestrator-observed) | ok; `npm test` default 5 s timeout: 30 unrelated heavy tests timed out under load 55 (none in an auth file); with `--testTimeout=120000`: 177 files, 2957 tests all passed | ✓ PASS (the default-timeout run is NOT a pass) |

Step 7b constraints honoured in this pass: no servers started, no test runners, builds or installs; only `gsd-tools query verification.fingerprint` and read-only git were run.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AOA-01 | aimee-54-01 | Server-started PKCE start route, no-store, 404 for unknown providers, keys are same-tab links that work without JS | ✓ SATISFIED in code | Truths 1 and 2 |
| AOA-02 | aimee-54-01 | Callback reads provider and Supabase errors first, redirects to `/login?error&ref` with message and next action, one exchange, no secret logging | ✓ SATISFIED in code | Truth 3 |
| AOA-03 | aimee-54-01 | Known in-app browser gets the notice with Copy link and steps; other methods stay usable; unknown agent never blocked | ✓ SATISFIED in code | Truth 4 |
| AOA-04 | aimee-54-01 | No email path on the Google path, Back or bfcache resets busy, email-less X account labelled by username | ✓ SATISFIED in code (the "proven by search and the first request in e2e" part) | Truths 2, 5, 6; the on-device Gmail outcome is Human Verification |
| AOA-05 | aimee-54-01 | Owner checklist names every Supabase, Google Cloud and X Portal setting | ✓ SATISFIED as a document | Truth 7; whether the dashboards actually hold those values is Human Verification |
| AOA-06 | aimee-54-01 | Vitest and Playwright (390x844) prove the routes, mapping, detection use and no-OTP first request | ✓ SATISFIED | Truth 7; Playwright is orchestrator-observed against a fake Supabase |

No orphaned requirements: `.planning/REQUIREMENTS.md` maps AOA-01..06 (lines 155-160, 343-348) to Phase 54 and all six are claimed by the one plan. The REQUIREMENTS.md checkboxes still read pending; updating them is the orchestrator's job, not this report's.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (phase files) | — | `TODO/FIXME/XXX/placeholder/not implemented/as any/@ts-ignore/@ts-expect` | None | Zero matches in `lib/auth/oauth`, `app/auth`, `AuthKeys.tsx`, `components/auth/oauth`, `lib/supabase/server.ts`, `proxy.ts`, `e2e/auth-oauth.spec.ts`, `docs/auth/oauth.md` |
| `e2e/auth-oauth.spec.ts` | 133 | `console.log` of the redirect chain | ℹ️ Info | Test diagnostic only; the chain is built with query values redacted (`trackChain`, `:60-74`), so no code or token is printed. Not in shipped code |
| `lib/auth/oauth/start.ts` | 13 | `callbackUrl` exported, used only inside `start.ts` and by its tests | ℹ️ Info | Not dead (it builds `redirectTo` in `oauthOptions` and is test-pinned); the export is for the round-trip test |
| `proxy.ts` | 16-22 | No unit test for the no-store header copy | ℹ️ Info | Verified by reading plus the `serverSupabase` and route tests for the same mechanism; the proxy itself has no direct test |
| `components/auth/AuthKeys.tsx` | — | No component unit test | ℹ️ Info | Busy, pageshow, hint and notice behaviour is covered only by Playwright, which is not run by CI (`.github/workflows/ci.yml` does not run e2e per orchestrator evidence) |
| `lib/auth/oauth/errors.ts` | 40 | Wrapper deviates from core's lookup order | ℹ️ Info | Documented in a comment and the plan allowed it; precedence is pinned by `errors.test.ts` |

### Human Verification Required

Every automated check passes. These cannot be settled from code, and the Gmail and X mobile symptoms stay hypotheses until they are run (`docs/auth/oauth.md:128-141` has the blank result table; record device, OS, browser, result, date):

1. **The Gmail symptom.** On an old Android and an old iPhone logged in to Gmail with the Gmail app installed, tap Google with and without a 2-step "Google prompt" and finish approval in the Gmail app. Confirm no email is sent and the visitor lands signed in. Also open the login link from inside Gmail and tap Google (Gmail's own tab is not detectable as an in-app browser). This is the check that decides the owner's report; the code can only show that its own path sends no email. The Gmail root cause is **not proven**: it has not been reproduced, and this item cannot be closed from code.
2. **X on a phone.** X logged out of x.com in the phone browser (x.com answers a "page doesn't exist" 404, which is X's behaviour and cannot be fixed or even observed here), then log in at x.com and retry from the hint. On Android with the X app installed, check whether the app takes over the authorize link ([INFERENCE], untested). The "Something went wrong after consent" report to X (2026-10) is also external.
3. **Instagram and Facebook in-app browsers on a real phone.** The notice shows, Copy link and `Open in Chrome` behave, email, text and wallet stay usable (e2e covers a spoofed user agent only).
4. **An X account with no confirmed email** signs in against the live project and `/account` shows its `@handle` (the live `external_x_email_optional` was read as true on 2026-10-28; GoTrue's no-link behaviour for an unconfirmed X email is from source reading only, owner-checklist item 15).
5. **JavaScript off or a very old browser:** the anchors reach the provider. The site's script parse floor is Safari 16.4 / Chrome 94 (orchestrator-observed mobile review), below which only the anchor path works.
6. **A real bfcache Back** from a provider page: headless Chromium disables bfcache, so only a synthetic `pageshow` was exercised.
7. **Owner dashboard state** (nothing was written to a hosted system): Supabase Site URL, Redirect URLs with the `/**` glob per environment, Google and X providers enabled with "Skip nonce check" off, `external_x_email_optional` on, the project email limit (live read: 2 per hour); Google Cloud authorized redirect URI is the Supabase callback only and the consent screen is *In production*; X Developer Portal OAuth 2.0 Web App, callback, "Request email from users", and usage credits (a zero balance surfaces as `provider_error`); Vercel `NEXT_PUBLIC_SITE_URL` equals the production host and is unset on previews and locally.

### Gaps Summary

No code gaps. All 7 truths for AOA-01..06 are delivered in the tree at HEAD (final code `ebcf534`; no source change after it, `git diff ebcf534 HEAD` touches only one docs line, `docs/auth/architecture.md`). Status is `human_needed` solely because the phase's own symptoms (Gmail on a phone, X mobile) and the owner's dashboard checks cannot be proven in code.

Caveats stated exactly:

- The Gmail symptom is **not reproduced and not proven fixed**. The code proves only: no `mailto`, no email send, no `signInWithOtp` or `emailRedirectTo` on the Google or X path, and the e2e asserts no `/auth/v1/otp` request in any test of the spec.
- Re-verification 2026-10-31: the only covered file changed since 2026-10-29 is `e2e/auth-oauth.spec.ts` (515c622, intent test wrapped in `try/finally` with `unrouteAll`). Its 58 tests passed in run-C. The Gmail takeover remains unreproduced and its root cause is not proven by this code.
- The callback's session fallback is **limited to duplicate-delivery codes** (`flow_state_not_found`, `pkce_code_verifier_not_found`, `5b4fa93`); the serverSupabase cache-header copy, the proxy no-store (`da4e80c`) and the in-app notice are in place as read above.
- The e2e specs run against a **fake Supabase**; the relay (phase 55) and everything else live was a one-off; none of that is this phase's claim.
- On the final HEAD the orchestrator saw two spec failures under CPU starvation, one of them in this phase's spec ("Back from the provider resets the keys..." at 390x844); it passed in isolation on the same HEAD. Four tests across the auth specs, two of them in this spec, were flaky and passed on retry.
- The default-timeout `npm test` failed only on unrelated heavy tests under machine load and passed with long timeouts (not a default-timeout pass). The older stage, mobile-fit and hero-clearance e2e specs were not shown green on this loaded machine and fail or flake identically on origin/main in controls; they are outside this phase.

---

_Verified: 2026-10-31T12:55:24Z_
_Verifier: Claude (gsd-verifier)_
