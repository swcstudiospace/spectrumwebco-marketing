---
phase: aimee-54-google-x-mobile-signin
plan: 01
subsystem: auth
tags: [oauth, google, x, pkce, mobile, in-app-browser, route-handler, playwright, vitest]
requires:
  - phase: "53"
    provides: core contracts (errors, environment, pending, log, methods), AuthKeys split, fake Supabase harness
provides:
  - GET /auth/start/{google|x}, a server-started same-tab PKCE redirect (AOA-01)
  - Callback that maps every provider and Supabase error parameter to a code and exchanges once (AOA-02)
  - In-app browser notice with Copy link, an Android Chrome intent and a "Show the keys anyway" override (AOA-03)
  - No email path in the Google or X flow, busy reset on bfcache return, return hints, @handle label for email-less X (AOA-04)
  - docs/auth/oauth.md owner checklist (AOA-05)
  - Vitest and Playwright (390x844) coverage (AOA-06)
affects: [phase-55, phase-56, phase-57]
actuals:
  tasks: 8
  commits: 2
key-files:
  created:
    - app/auth/start/[provider]/route.ts
    - app/auth/start/[provider]/route.test.ts
    - app/auth/callback/route.test.ts
    - lib/auth/oauth/start.ts
    - lib/auth/oauth/errors.ts
    - lib/auth/oauth/notice.ts
    - lib/auth/oauth/start.test.ts
    - lib/auth/oauth/errors.test.ts
    - lib/auth/oauth/notice.test.ts
    - lib/supabase/server.test.ts
    - lib/members-identity.test.ts
    - components/auth/oauth/InAppBrowserNotice.tsx
    - components/auth/oauth/oauth.css
    - e2e/auth-oauth.spec.ts
    - docs/auth/oauth.md
  modified:
    - app/auth/callback/route.ts
    - lib/supabase/server.ts
    - lib/members.ts
    - lib/auth/oauth/codes.ts
    - lib/auth/oauth/messages.ts
    - components/auth/AuthKeys.tsx
    - components/auth/SignIn.tsx
key-decisions:
  - D-01 the start route is a Route Handler that answers 302 to the provider; the keys are plain anchors
  - D-02 no skipBrowserRedirect (auth-js ignores it on the server and forwards it to the provider)
  - D-04 prompt=select_account for Google only
  - D-06 callback reads error parameters before the code; one precedence table, pinned by tests
  - D-08 in-app detection is client-side advice with an override; the server never gates on the user agent
  - D-11 email-less X accounts are labelled by their handle
duration: 1 day
completed: 2026-10-28
---

# Phase 54 Plan 01 Summary

Branch `feat/auth-mobile-login`, base `914669a`. The plan landed in commit `867ae5b` (8 tasks, 22 files, +1560/-50). One follow-up commit, `46e4b51`, fixed a regression in the availability model that would have greyed out the X key. The later review wave (commits `da4e80c`, `5b4fa93`, `13e9397`) changed this phase's code; see [Review wave changes](#what-the-review-wave-changed-in-this-phases-code). Nothing was run on a phone and nothing was written to a hosted system (Supabase, Google Cloud, the X Developer Portal, Vercel, Convex).

## The Gmail report: what is and is not known

The owner's report was: Google "opens Gmail, we send emails and then it logs in properly but we have to send an email which is weird".

**The root cause is NOT proven.** Nothing was tested on a phone, and nothing in the sign-in code was observed to open Gmail. What the code and the reviews establish:

- **Nothing in our Google path can open Gmail.** A search of `components/auth/AuthKeys.tsx`, `components/auth/oauth`, `lib/auth/oauth`, `app/auth`, `proxy.ts` and `lib/supabase` for `mailto:`, `signInWithOtp`, `emailRedirectTo` finds nothing, and `signInWithOAuth` appears once in the lane, in `app/auth/start/[provider]/route.ts:39` (this scribe re-ran the search). The mobile review (REV-M, Q6) searched `components`, `lib` and `app` more widely: `mailto:` appears only in the footer, legal pages, about and the deck, and `intent:` only in the Android in-app notice (target `com.android.chrome`). The only email send reachable from `/login` is `signInWithOtp({ email })` behind the Email key and the recovery panel.
- **Likely causes, all outside our code, none confirmed:**
  1. A Google 2-step "Google prompt" approval, which Google delivers to the Gmail, Google, YouTube or Photos app (support.google.com/accounts/answer/7026266). That moves the visitor into Gmail mid-sign-in; on a low-memory old phone the browser tab may be reloaded or dropped, and the 5-minute flow state may expire.
  2. The login page was opened from a link inside Gmail (a Chrome Custom Tab on Android, an embedded Safari view on iOS). That presents itself as a normal Chrome or Safari, so it cannot be detected (CONTEXT, REV-M Q5).
  3. After a failed Google step, the visitor used the Email key, or mis-tapped it. REV-M notes the Email key (key 03) sits about 10 px under X. The old generic failure text ("Try again or pick another method") pointed at the email key, and the email send is capped at 2 per hour project-wide on the live project (CONTEXT live facts, read 2026-10-28), so that fallback is throttled.
- **What this phase did instead:** removed the code-side contributors it could find. The Google and X keys no longer depend on client JavaScript, every failed return now ends on `/login` with a specific message and a reference id (the old text told the visitor to pick another method), and a return that skipped the callback shows a hint naming the Gmail or Google app approval. Whether any of this fixes the owner's symptom is unknown until the device checks below are run.

## Built

- **Start route** (`app/auth/start/[provider]/route.ts`), AOA-01:
  - An unknown provider answers `404` with `Cache-Control: private, no-store`, before any Supabase call (`:18`). `next` goes through `safeNext` (`:20`), the base through `origin(request)` (`:21`).
  - `serverSupabase(sink).auth.signInWithOAuth` runs on the server (`:38-39`); the route answers `302` to the returned authorize URL (`:42`) with the verifier cookie and the library's no-store headers copied onto the response (`:25-30`). It is the only caller of `signInWithOAuth` in `app`, `components` and `lib`.
  - Google is sent `prompt=select_account`, X no extra parameter, and no `skipBrowserRedirect` (`lib/auth/oauth/start.ts:18-24`).
  - Supabase not configured, an error, a missing `data.url` or a throw answers `303` to `/login?error=<code>&ref=<id>&next=<next>`; the provider's message is never put in the URL (`:31-45`).
  - Log lines use the closed `authLog` event set: `sign_in` with outcome `start` or `failure`, with the same `ref` the visitor sees.
- **Callback** (`app/auth/callback/route.ts`), AOA-02:
  - Reads `error`, `error_code`, `error_description`, `provider` and `code` through `readCallbackParams` (each trimmed, capped at 512 characters, `provider` only if allow-listed) and maps them with `callbackFailure` before touching the code (`:25`, `:41-42`). A failure never exchanges, even when a code is present.
  - Exchanges the code exactly once (`:47`), runs `ensureMember`, and redirects to `${base}${next}` (`:54-56`). Every failure redirects to `/login?error=<code>&ref=<id>&next=<next>` and logs outcome `failure` or `cancel`.
  - Nothing from the query string is logged. The route is shared with the email link and recovery, which send no `provider`.
  - The precedence table (first match wins), as implemented in `lib/auth/oauth/errors.ts:33-56`:

    | Rule | Condition | Login `error` |
    | --- | --- | --- |
    | 1 | Specific `error_code`: `pkce_code_verifier_not_found`, `flow_state_not_found`, `flow_state_expired` | `interrupted_flow` |
    | | `provider_email_needs_verification` | `email_needs_verification` |
    | | `signup_disabled` | `signup_disabled` |
    | | `over_request_rate_limit`, `over_email_send_rate_limit`, `over_sms_send_rate_limit` | `rate_limited` |
    | | `request_timeout`, `hook_timeout` | `timeout` |
    | | `provider_disabled`, `oauth_provider_not_supported` | `not_configured` |
    | | `bad_oauth_state`, `bad_oauth_callback`; `otp_expired` (added later, COR-02) | `callback_invalid` |
    | 2 | `error` or `error_code` is `access_denied`, even with `error_code=unexpected_failure` | `cancelled` |
    | 3 | `error_description` matches `code verifier` or `flow state` (case-insensitive) | `interrupted_flow` |
    | 4 | Any other `error` or `error_code`, via core's callback table | `provider_error` or `callback_invalid` (`invalid_request`) |
    | 5 | No error and no code | `callback_invalid` |

  - Rule 2 lives in the lane wrapper because core's `fromCallbackParams` tries `error_code` before `error`, and GoTrue sends `error=access_denied&error_code=unexpected_failure` on a Google cancel; core alone would answer `provider_error`. No core file was edited.
- **No-store headers** (`lib/supabase/server.ts:8-23`), AOA-01: `serverSupabase(responseHeaders?: Headers)` copies the headers `@supabase/ssr` hands to `setAll` onto the caller's sink (`set`, not `append`) before writing cookies, and still copies them when the cookie store refuses the write (a Server Component). The default call is unchanged.
- **Keys** (`components/auth/AuthKeys.tsx`), AOA-01 and AOA-04:
  - Google and X are plain `<a className="auth-key" href="/auth/start/<provider>?next=...">` (`:145`), never `next/link` (a prefetched start route would write a verifier cookie), with no `target`. A disabled provider keeps the disabled button with the `Soon` chip.
  - Busy: `starting` locks every other key (`aria-disabled`, `aria-busy` on the active one) and a second click is `preventDefault`ed (`:104-108`). A click with a modifier key or a non-primary button does not set busy (`:109`).
  - A `pageshow` with `persisted` clears `starting` (`:92-94`); mount and `pageshow` also read the pending record and, when the URL carries no `error` parameter, show the return hint and clear the record (`:86-89`).
  - Hints (`lib/auth/oauth/messages.ts`): X "asks you to be logged in to x.com in this browser first; if X said the page doesn't exist, log in at x.com, then tap X again"; Google "may ask you to approve on your phone in the Gmail or Google app. Finish there and come back, or tap Google again."
- **In-app notice** (`components/auth/oauth/InAppBrowserNotice.tsx`, `lib/auth/oauth/notice.ts`), AOA-03:
  - The user agent is read with `useSyncExternalStore` (empty on the server) and classified by core `detectEnvironment`, so the first client render matches the HTML and the notice swaps in after hydration. When `inApp` is set and Google or X is on, one notice replaces both keys; email, text and wallet keep their index numbers.
  - The notice has per-OS steps, a `Copy link` button (Clipboard API, then a visible selected read-only input plus `document.execCommand("copy")`), on Android an `intent://` anchor for Chrome built from our own https origin with `S.browser_fallback_url` (null for any non-https origin, semicolons in the path or query escaped), and `Show the keys anyway`.
  - An unknown or empty agent is never blocked. Gmail's own tab is not detected.
- **Email-less X** (`lib/members.ts`), AOA-04: `identityLabel` returns `@<preferred_username | user_name>` after email and phone and before the wallet branch (which reads `user_metadata.sub`, a numeric id for X). `ensureMember` and `mailWelcome` are unchanged: the profile is keyed on `user.id`, and the welcome mail already runs only when `user.email` exists.
- **`docs/auth/oauth.md`**, AOA-05: the owner checklist (Supabase, Google Cloud, X Developer Portal, Vercel, per environment), the X log-in-first caveat, the X "Something went wrong" reports, the Google "Google prompt" note, the in-app browser table, the error-code table, how to trace a `ref` through Vercel and Supabase Auth logs, and the pending-device table. Names only, no values.
- **`SignIn.tsx`**: the `oauth()` handler, the `fromSupabaseError` and `browserSupabase` imports and the `onOAuth` prop are gone; `next` is passed to `AuthKeys`.

## Requirements

| Id | Status | Basis |
| --- | --- | --- |
| AOA-01 | Satisfied in code | Route, anchors, PKCE verifier cookie, `prompt=select_account`, `safeNext`, 404 for other providers, no-store. Route tests and e2e (authorize request, verifier cookie on the 302, no-JavaScript context). The real Google and X legs were not run. |
| AOA-02 | Satisfied in code | Error parameters mapped before the code, single exchange, every failure on `/login` with code and `ref`, no code or token logged. Callback and wrapper tests, e2e returns. |
| AOA-03 | Satisfied with a documented gap | Notice, steps, Copy link, intent, override, never blocks an unknown agent: code and e2e at two in-app user agents. The gap: Gmail's own tab is not detectable, and whether any real WebView honours the `intent:` link is untested. |
| AOA-04 | Satisfied with a documented gap | No email path (search above; e2e `afterEach` asserts zero `POST /auth/v1/otp` on the OAuth paths), bfcache reset (synthetic `pageshow` only, headless Chromium has no bfcache), `@handle` label (unit-tested). An email-less X account was never signed in against the live X provider. |
| AOA-05 | Satisfied in code | `docs/auth/oauth.md`. The owner has not run the checklist. |
| AOA-06 | Satisfied with a documented gap | Vitest and Playwright at 390x844 exist (see [Tests](#tests-added)). The final spec was not re-run in full by its author, and in the last full run (uifix) 3 of 107 tests across `auth-wallet` and `auth-oauth` failed, one of them in this lane's spec (Facebook on Android, a harness fetch error); see [Verification](#verification). |

## Decisions and deviations

- **Callback precedence applied in the lane wrapper, not in core.** See rule 2 above. Reason: core tries `error_code` before `error`. No CORE-DELTA was raised.
- **The start route reads the user agent for the log line only.** CONTEXT D-08 says the route "does not look at the user agent at all"; the code calls `userAgentClass(request.headers)` (`app/auth/start/[provider]/route.ts:23`) so the `uaClass` field appears in the log. No decision depends on it; a test sends an Instagram iOS, a Facebook Android and an empty agent and expects `302` for each (`route.test.ts:110`).
- **`provider` rides on the callback URL** (`?next=...&provider=...`, `lib/auth/oauth/start.ts:13-15`) because Supabase does not return it; the Supabase redirect entry must therefore be a `/**` glob (documented in `docs/auth/oauth.md`).
- **Return hint class is `.oauth-hint`, not `.auth__hint`**: the wallet panel's baseline test locates `.auth__hint` by selector and a shared class would collide in Playwright strict mode.
- **The notice shows only when Google or X is enabled**; it is hidden once the visitor taps `Show the keys anyway`.
- **The start route logs `start` without a `ref`** (no failure to trace); failures carry the `ref` that is also in the `/login` URL.
- **`NEXT_PUBLIC_SITE_URL` and the host-bound verifier cookie.** `redirectTo` is built from `origin(request)`, which prefers `NEXT_PUBLIC_SITE_URL`. A copied `.env.example` sets that variable to production, so a local or preview run returns to production, where the host-only verifier cookie does not exist (COR-03, documented only; see Review).
- **Rejected, per CONTEXT D-13**: Google Identity Services and `signInWithIdToken`, any popup or `window.open`, an Edge Function or Auth Hook, `appendPkceFlowIdToRedirects`, `linkIdentity` for email-less X.
- **LANE-DELTA (harness, not fixed here):** Next builds `request.url` on `localhost` whatever host the request used, even with `next start -H 127.0.0.1`, while the harness's `baseURL` is `127.0.0.1` and the verifier cookie is host-bound. The spec works around it with `baseURL: http://localhost:<port>` and a local `guardHermetic`; phase 57 later moved the workaround into `e2e/support/login.ts` (`APP_ORIGIN`). No CORE-DELTA.

## Tests added

Counts are `it`/`test` declarations read from the files; `it.each` tables expand at run time (rows noted). This scribe ran none of them.

| File | Declarations | Notes |
| --- | --- | --- |
| `lib/auth/oauth/start.test.ts` | 5 | allow-list, `next` round trip, `prompt` for Google only, never `skipBrowserRedirect`, `redirectTo` shape |
| `lib/auth/oauth/errors.test.ts` | 8 | precedence table of 22 rows, provider naming, no raw description in the failure, unique refs, `loginRedirect` round trip |
| `lib/auth/oauth/notice.test.ts` | 4 | encoding, Chrome intent with https fallback, null for non-https, semicolon escaping |
| `lib/supabase/server.test.ts` | 4 | headers copied, replaced not appended, copied when the store refuses, default call untouched |
| `app/auth/start/[provider]/route.test.ts` | 9 | real `serverSupabase` and `@supabase/ssr`; verifier cookie present, no-store, unsafe `next`, 404 before cookies, 303 on not configured and on a throw, no user-agent gating, log carries the visitor's `ref` and no PKCE material |
| `app/auth/callback/route.test.ts` | 17 | provider-error table of 7 rows, single exchange, no provider and no `next`, X without email, duplicate delivery, other refusals while signed in, expired email link, no-store on every outcome, never logs the code or description |
| `lib/members-identity.test.ts` | 6 | email and phone beat the handle, `@handle` not a clipped id, `user_name` fallback, no doubled `@`, 40-character cap, wallet unchanged, `Member` fallback |
| `e2e/auth-oauth.spec.ts` | 28 per profile, 56 in total (desktop and 390x844; counted from the spec file, the report gave 54 before `46e4b51`) | Google and X authorize request first with no OTP, no-JavaScript anchors, Back and return hint, busy lock and bfcache release, six callback returns, no echo of the code, email-link style return, 404 for another provider, two in-app user agents (notice, Show the keys anyway, Copy link, no-Clipboard fallback, Android intent over https only, server never gates), an unrecognised browser never blocked, the hosted settings shape for X (added by `46e4b51`) |

Reported totals: the lane's own run was `vitest run lib/auth/oauth app/auth lib/supabase lib/members-identity.test.ts lib/auth/core`, 14 files, 366 tests, all green. Its Playwright run of `e2e/auth-oauth.spec.ts` was 52 of 54 (the two failures were the spec's own wrong expectation of an `intent://` anchor over http; the four Facebook-on-Android tests passed after the fix and the full spec was not re-run). `46e4b51` added one e2e test per profile (56 in total) and nine X-precedence cases to `lib/auth/core/methods.test.ts`.

## X availability regression (46e4b51)

The hosted Supabase public settings carry `twitter: false` and no `x` key while X OAuth 2 is on. The phase 53 availability model treated a present `twitter: false` as decisive, so the X key would have read "Soon" in production. Found by the phase 57 doctor work (CORE-DELTA reported as a live defect), fixed in `lib/auth/core/methods.ts` by restoring the old precedence: only an explicit `x` key or a true `twitter` is decisive, otherwise the authorize probe decides. Pinned by the `X precedence` block in `methods.test.ts` (nine cases, including the literal hosted settings block) and an e2e case with the same shape. The fake Supabase's own authorize handler cannot model that shape, so the e2e uses an override.

## What the review wave changed in this phase's code

| Commit | Change | Finding |
| --- | --- | --- |
| `da4e80c` | `proxy.ts` `setAll` now copies the library's no-store headers onto the response it rebuilds; pinned by `lib/supabase/proxy.test.ts` (2 tests). The matcher covers `/auth/:path*`. | SEC-13 |
| `da4e80c` | `docs/auth/oauth.md`: the manual-linking statement corrected (automatic linking by shared verified email), and the X linking reading added. | SEC-05 |
| `5b4fa93` | The callback falls back to `getUser()` only for `flow_state_not_found` and `pkce_code_verifier_not_found`; any other failed exchange is refused with its own code. | COR-04 |
| `5b4fa93` | `callbackFailure` looks codes up with `params.provider ?? "email"`; `otp_expired` mapped to `callback_invalid` in `lib/auth/oauth/codes.ts`; `confirm` mapped to `callback_invalid` in core. | COR-02 |
| `5b4fa93` | `.env.example` comment and an `oauth.md` sentence on `NEXT_PUBLIC_SITE_URL`. | COR-03 (docs only) |
| `13e9397` | Notice steps now say "Choose Open in browser (it may read Safari, Chrome or external browser)" and add "No such menu item? Tap Copy link, then paste the link into your browser." `AuthKeys` gained an `onOpening` prop so a Google or X tap is announced through the single status region. | MOB-08; the announcement is the "Opening Google..." part of the MOB-03 fix list |
| `f2cb0ef` | A layout effect in `SignIn` drops a Google or X pending record on a fresh navigation so the return hint no longer shows after sign-out (the lane's own known limitation); back, forward and reload keep it. | lane report, phase 57 |
| `00fb3f9` | `pending.ts` validates the record with a hand-written check instead of `zod/mini` ("same strictness"); the Supabase browser client loads on demand. Both are read by `AuthKeys`. | performance pass |

Details and test pins are in `aimee-54-REVIEW.md`.

## Deferred

- Google Identity Services (popup or redirect mode) with `signInWithIdToken` (needs the Authorized JavaScript origins change in Google Cloud).
- `linkIdentity` from `/account` to merge an email-less X account with another account (needs `security_manual_linking_enabled`).
- `appendPkceFlowIdToRedirects` with a flow id on exchange, if concurrent flows ever matter.
- A server signal for Android WebViews (`X-Requested-With`) [INFERENCE: not verified]; a server-side guard on the start route for known in-app browsers (would need a "try anyway" escape to keep phase 53 D-10).
- An experiment sending X users through `x.com/i/flow/login` first.
- `intent://` verification across non-Chrome WebViews.
- `NEXT_PUBLIC_SITE_URL` doctor warning when the variable is set while running on a different host (COR-03, suggested by the reviewer, not built).
- A real bfcache restore is unverified: headless Chromium disables it.

## Owner and device items still pending

Owner dashboard checks (nothing was written to a hosted system; each is a check, recorded in `docs/auth/oauth.md` and `docs/auth/owner-checklist.md`):

1. Supabase: Site URL; Redirect URLs with the `/**` glob per environment; Google and X providers enabled with "Skip nonce check" off; "Allow users without an email" (`external_x_email_optional`) on (it was true on the live project when read on 2026-10-28); the project-wide email limit (live: 2 per hour).
2. Google Cloud: the Web OAuth client's authorized redirect URI is the Supabase callback only; consent screen publishing status *In production* (not re-checked).
3. X Developer Portal: OAuth 2.0 Web App, callback, website URL, "Request email from users" on, and usage credits (X is pay-per-usage and Supabase calls the profile endpoint on every X login; at a zero balance X refuses and sign-in surfaces as `provider_error`).
4. Vercel: `NEXT_PUBLIC_SITE_URL` equals the production host, unset on previews and local.
5. Owner-checklist item 15: the one-time check of how GoTrue treats an unconfirmed X email.

Device checks (nobody has run these; record device, OS, browser, result, date):

- Old Android and old iPhone, logged in to Gmail, Gmail app installed: tap Google with and without a 2-step Google prompt and finish approval in the Gmail app. **This is the check that decides the Gmail report.**
- Open the login link from inside Gmail and tap Google.
- Instagram and Facebook in-app browsers: the notice shows, Copy link and the Android Chrome intent behave, email, text and wallet stay usable.
- X logged out of x.com in the phone browser (expect X's 404, which the hint explains), then log in at x.com and retry; Android with the X app installed (does the app capture the authorize URL, [INFERENCE] untested).
- An X account with no confirmed email signs in and the account page shows `@handle`.
- JavaScript off or a very old browser: the anchors still reach the provider. Note the real parse floor of the site's scripts is Safari 16.4 / Chrome 94 (REV-M MOB-01), below which only the anchor path works.

## Verification

Observed from the implementer reports, not re-run by this scribe:

- Lane run: 14 files, 366 tests green (vitest); eslint clean on touched files; `tsc --noEmit` clean in a private snapshot after `next typegen` (in the main tree `RouteContext<"/auth/start/[provider]">` errors until route types are regenerated, which is normal for a new route).
- Playwright in a private snapshot on free ports: 52 of 54 on `auth-oauth.spec.ts` before the spec fix; the 4 affected tests passed afterwards. Baseline `login.spec`: 9 of 20 passed, and the 11 failures were wallet and phone tests and the legacy `?error=confirm` case, none caused by this lane (the baseline was later aligned by phases 55-57 and `5b4fa93`).
- Redirect chain recorded at desktop and 390x844: Google `302 app/auth/start/google` -> `302 fake-supabase/auth/v1/authorize` -> `200 fake idp`; X the same without `prompt`. The first fake request after the tap was `GET /auth/v1/authorize`; no `/auth/v1/otp` request was recorded in any test. The start response sets three cookies (`...-code-verifier`, a flow-id-keyed one and an index), all `path=/`, `SameSite=Lax`, about 400 days.
- Last full browser run covering this spec (uifix, after `13e9397`'s UI work): `auth-wallet` plus `auth-oauth`, all profiles, 104 pass and 3 fail. The oauth failure is "Facebook on Android... intent" with the harness error `route.fulfill: Fetch response has been disposed` in the spec's `swc.test` proxy route (the same file had Facebook-on-Android failures in an earlier log); the wallet failures are a keyboard-focus test that also failed before that change and a hydration timeout that passed on re-run. The in-app notice copy change (MOB-08) was not seen in a screenshot; it is checked by e2e only through unchanged blocks.
- The final end-to-end record for this phase is `aimee-54-VERIFICATION.md`; the Playwright figures above are the implementers' at the time, not final totals.
- Acceptance greps from the lane: no `mailto|signInWithOtp|emailRedirectTo` in the lane; `signInWithOAuth` only in the start route; no `skipBrowserRedirect:` or `skip_http_redirect` outside tests; `docs/auth/oauth.md` carries no secrets or values.

## Unit 6A hardening record (SPE-35597, 2026-11-21)

Issue: SPE-34658 (phase 54) + SPE-35597 Unit 6A. Scope: `/auth/start/google`, `/auth/start/x` and the callback files named in the plan only. Gates/formatters skipped per assignment (edit only); no builds, tests, linters or smoke runs were executed by this unit — the orchestrator verifies once at wave end. Method: static inspection of the owned files plus the acceptance greps below. No code edit was made: every Unit 6A acceptance point is present in the current code and pinned by existing tests.

| Unit 6A acceptance point | Code evidence (file:line) | Test evidence (file:line, existing) |
|---|---|---|
| Server-started PKCE same-tab links | `app/auth/start/[provider]/route.ts:13-14,38-42` (server `signInWithOAuth`, 302, verifier cookie on response); `lib/auth/oauth/start.ts:8-22` (plain `startHref`, `prompt=select_account` Google only, no `skipBrowserRedirect`); `components/auth/AuthKeys.tsx:46-48` (plain anchors, server snapshot matches HTML) | `app/auth/start/[provider]/route.test.ts:39-66` (302 to authorize, `s256`, `code_challenge`, prompt Google-only, no `skip_http_redirect`, `-code-verifier` cookie); `e2e/auth-oauth.spec.ts:104-131` (first request after tap is `GET /auth/v1/authorize`, no OTP, verifier cookie, 390x844) |
| Callback error->code mapping | `app/auth/callback/route.ts:41-44` (`callbackFailure` before any exchange; a failure never exchanges, even with a code present); `lib/auth/oauth/errors.ts:41-56` (five-rule precedence: specific `error_code`, `access_denied` -> `cancelled`, verifier/flow-state description -> `interrupted_flow`, any other error -> `provider_error`, none -> `callback_invalid`); `loginRedirect` carries `error`+`ref`+`next` (`errors.ts:58-60`) | `lib/auth/oauth/errors.test.ts:11-38` (22-row precedence table incl. `access_denied`+`unexpected_failure` -> `cancelled`, missing-verifier description -> `interrupted_flow`); `app/auth/callback/route.test.ts:36-57` (7-row provider-error table, no exchange, no `ensureMember`, `ref`+`next` on `/login`) |
| In-app "Open in your browser" notice | `components/auth/oauth/InAppBrowserNotice.tsx:10-18,48-61` (advice not gate; Copy link with clipboard fallback to selected input, Android `intent://` only for https, "Show the keys anyway" override); `components/auth/AuthKeys.tsx` swaps notice in only for a known in-app agent after hydration | `e2e/auth-oauth.spec.ts` in-app cases (notice, override, Copy link, no-Clipboard fallback, Android intent over https only, unrecognised browser never blocked) — cited from the spec, not re-run |
| Missing `code`/`error` -> error->code, no session (EC-11/REG-11) | `app/auth/callback/route.ts:43-44` (`!code` -> `callback_invalid`); empty query reaches it via `callbackFailure` rule 5 (`errors.ts:46`) | `app/auth/callback/route.test.ts:60-66` ("neither a code nor an error" -> `callback_invalid`, `exchangeCodeForSession` not called); `route.test.ts:147` (empty query answers no-store, no session); `errors.test.ts:29-30` (empty/provider-only -> `callback_invalid`) |
| No email code path for Google | `rg -n "mailto\|signInWithOtp\|emailRedirectTo\|signInWithOAuth"` over `components/auth/AuthKeys.tsx components/auth/oauth lib/auth/oauth app/auth/callback app/auth/start` -> only hit is `app/auth/start/[provider]/route.ts:39` (`signInWithOAuth`); email key is separate (phase 53/56 lane) | `e2e/auth-oauth.spec.ts:100,126` (asserts zero `POST /auth/v1/otp` on the OAuth paths); start-route test 404 for `email` provider (`route.test.ts:75-83`) |
| X-without-email works | `lib/members.ts:45-51` (`identityLabel` returns `@<preferred_username\|user_name>` after email/phone, before wallet); `app/auth/callback/route.ts:48-56` (exchange -> `ensureMember` -> next; welcome mail only when email exists via `lib/members.ts:77-81`) | `app/auth/callback/route.test.ts:88-93` (email-less X user signs in, `ensureMember` receives it); `lib/members-identity.test.ts:16-25` (`@handle`, no clipped numeric id, `user_name` fallback, no doubled `@`) |

Additional checks: `rg -n "signInWithOAuth" app components lib --glob "!*.test.ts"` prints only `app/auth/start/[provider]/route.ts:39`; `rg -n "skipBrowserRedirect\|skip_http_redirect"` outside tests prints nothing. Callback never logs query-string material (`app/auth/callback/route.ts:18-20`, `route.test.ts:173-181`); duplicate delivery is a success only for the lost-verifier shape (`route.ts:49-51`, `route.test.ts:95-120`).

Status: phase 54 local legs verified by inspection (SPE-34658); real-phone Gmail, X-app, real-WebView, Gmail-tab and bfcache device checks stay `blocked` (human-needed) per `.planning/edge-case-verification.md` EC-11/REG-11 — not complete and not claimed as such. No provider writes; no hosting-restoration claim.
