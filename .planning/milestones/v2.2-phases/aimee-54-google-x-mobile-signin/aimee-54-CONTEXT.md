# Phase 54: Google and X Sign-in on Mobile - Context

**Gathered:** 2026-10-28
**Status:** Planned, not started. Code only; every hosted setting in this document is an owner action, and nothing here writes to Supabase, Google Cloud, the X Developer Portal, Vercel or Convex.
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss) and curated by the orchestrator from the owner's request, read-only live probes on 2026-10-28 and the research reports RB (Google and X on mobile), SF (auth-js and @supabase/ssr internals) and SE (repo map). Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that ships or from a verified fact.

<domain>
## Phase Boundary

Owner request (2026-10-28): upgrade the Supabase sign-in module so it works on mobile phones, including a fairly old one. For this phase the symptoms are:

- Google: "opens Gmail, we send emails and then it logs in properly but we have to send an email which is weird".
- X: "must be verified" (the owner asked that X sign-in be checked, no failure was reported).

Baseline (HEAD 914669a, branch feat/auth-mobile-login), read from the files as they are now:

- `components/auth/SignIn.tsx` starts Google and X in the browser: `oauth()` calls `browserSupabase().auth.signInWithOAuth({ provider, options: { redirectTo: callback() } })` from a `<button onClick>`. The keys are inert until React hydrates. A thrown or returned error only sets the generic `auth.states.failed` text ("Try again or pick another method").
- `app/auth/callback/route.ts` reads only `code`. A provider denial, an expired flow or a missing verifier all collapse to `/login?error=callback`, and `SignIn` shows the same generic failure for every case. Nothing logs the outcome.
- `lib/supabase/server.ts` ignores the second argument of `setAll` (the `Cache-Control: private, no-cache, no-store` headers @supabase/ssr hands over).
- `lib/members.ts` `identityLabel` returns "Member" for an X account without an email, or worse a clipped provider id (the wallet branch reads `user_metadata.sub`, which X also sets).
- No in-app browser handling and no tests exist for any of this.

Close AOA-01 through AOA-06.

In scope:

- `GET /auth/start/{google|x}`: server-started, same-tab PKCE redirect; the keys become same-tab anchors.
- Callback hardening: error parameter mapping, exchange exactly once, login redirect with a code and a reference id, no secret in logs.
- The in-app browser notice (client only; the server never gates on the user agent, D-08).
- The Back and bfcache busy reset, and a return hint after an abandoned hand-off (the X "log in to x.com first" caveat and the Google two-step "Google prompt" note).
- The cache headers from `setAll` applied on the auth responses.
- An email-less X account labelled by its username.
- `docs/auth/oauth.md` (the owner checklist with the exact dashboard steps).
- Vitest, and Playwright at 390x844 against the fake Supabase from phase 53-02.

Out of scope:

- Google Identity Services (popup, One Tap, redirect mode) and `signInWithIdToken` (D-12).
- Any popup or `window.open` flow, any new dependency.
- Wallet sign-in (phase 55) and text sign-in (phase 56). Both edit other lanes; this phase never touches `lib/auth/wallet`, `lib/auth/sms`, `components/auth/wallet`, `components/auth/phone`.
- `lib/auth/core/*`, `components/auth/SignIn.tsx`, `app/login/page.tsx`, `app/members.css`, `app/globals.css`, `lib/content.ts`, `.env.example`, `AUTH-SETUP.md`, `README.md` (phases 53 and 57; needs are reported as CORE-DELTA).
- `linkIdentity` and account merging for email-less X users (needs manual linking, which is off: `security_manual_linking_enabled` false).
- Convex (D-B in the orchestrator bundle: unchanged) and any hosted write.

</domain>

<decisions>
## Implementation Decisions

### Start of the flow

- **D-01 [orchestrator]:** `GET /auth/start/{google|x}` is a Route Handler. It calls `serverSupabase().auth.signInWithOAuth` on the server and answers `302` to the returned authorize URL with `Cache-Control: private, no-store`. The verifier cookie is written by @supabase/ssr through `setAll` on that same response (RB section 1: on the server a `-code-verifier` item is flushed immediately through `setAll`). The Google and X keys become plain same-tab `<a href="/auth/start/<provider>?next=...">`. Why: it works with no client JavaScript, so an old phone that cannot hydrate the bundle still signs in (Next 16.3.6 compiles for Chrome 111, Edge 111, Firefox 111, Safari 16.4 by default, `node_modules/next/dist/docs/03-architecture/supported-browsers.md`, and `package.json` has no browserslist; D-I of the orchestrator bundle keeps that floor). It is a full top-level navigation in the browser that holds the verifier cookie, and a same-origin URL that no Universal Link or App Link can claim. Rejected: the current client `signInWithOAuth` from a button (needs hydration, silent failure), a popup (popup blockers, the opener is lost when the phone switches apps), a `<form method="get">` (an anchor is simpler and keeps the `next` query).

- **D-02 [orchestrator]:** The route does NOT pass `skipBrowserRedirect`. The master phase spec listed it; the installed auth-js 2.117.2 shows it does nothing on the server: `_handleProviderSignIn` redirects only when `isBrowser()` (`GoTrueClient.js` line 4075), and the only effect of the option is to append `skip_http_redirect=true` to the authorize URL (line 4826), which GoTrue then forwards to the identity provider (RB section 2 tested the live `/auth/v1/authorize?provider=google&skip_http_redirect=true`: still a 302, the extra parameters reach accounts.google.com). A test asserts the built URL carries no `skip_http_redirect`.

- **D-03 [orchestrator]:** `redirectTo` is `origin(request)` (`lib/http.ts`) plus `/auth/callback?next=<safeNext>&provider=<google|x>`. `provider` is an allow-listed attribution parameter so the callback can name the method in logs and the login message (Supabase does not pass the provider back). `origin()` stays the single source (it prefers `NEXT_PUBLIC_SITE_URL`, the house pattern of every auth route); the verifier cookie is host-bound, so the owner must keep `NEXT_PUBLIC_SITE_URL` equal to the host the visitor is on for each environment (docs/auth/oauth.md; unset on previews). The existing client call already sends `?next=` in `redirect_to`, so one more query parameter has the same allow-list shape (`www.spectrumweb.co/**`); the Supabase redirect list is still an owner check.

- **D-04 [assumption]:** Google gets `queryParams: { prompt: "select_account" }`, X gets none. Why: a phone signed in to several Google accounts (the Gmail app signs one in) must not silently pick one. The parameter does reach Google (RB section 2). Rejected: `prompt=consent` (forces the consent screen on every sign-in, only needed for refresh tokens we do not use), `login_hint`.

- **D-05 [orchestrator]:** No email code path exists in the Google or X flow: no `signInWithOtp`, `emailRedirectTo` or `mailto:` in the keys, the start route, the callback or the notice. A failed Google or X step ends on `/login` with a message; it never sends mail. Proven by search (`rg`) and by the first request in Playwright (AOA-04).

### Callback

- **D-06 [orchestrator]:** `/auth/callback` reads `error`, `error_code` and `error_description` from the query before touching `code` (GoTrue redirects provider errors to `redirectTo` with all three in the query and again in the fragment, RB section 2). Mapping uses the one normalizer phase 53 put in core (`fromCallbackParams`, `fromSupabaseError`, 53 D-03), fed by the lane tables in `lib/auth/oauth/codes.ts`; this phase owns the tables and the thin wrapper in `lib/auth/oauth/errors.ts`, not a second classifier. The precedence the wrapper's tests pin, so the table is deterministic: (1) a specific `error_code` (verifier or flow state lost: `pkce_code_verifier_not_found`, `flow_state_not_found`, `flow_state_expired`; `provider_email_needs_verification`; `signup_disabled`); (2) `error=access_denied` (cancel or deny; OAuth has one code for both) becomes the common `cancelled`; (3) the description mentions the code verifier or the flow state (the text path) becomes `interrupted_flow`; (4) any other `error` or `error_code` becomes `provider_error`; (5) no error and no `code` becomes `callback_invalid`. If the frozen core lookup order cannot express that order through the tables, the wrapper applies the order itself, delegates only the table lookups to core, and the summary records a CORE-DELTA. With a `code`, `exchangeCodeForSession(code)` runs exactly once: auth-js removes the stored verifier after every attempt, success or not (`GoTrueClient.js` lines 1639 and 1657), so a repeat of the same URL cannot succeed. If that single exchange fails and `supabase.auth.getUser()` already returns a user (a reload or a duplicate delivery of the callback URL after the first one won), the route continues to `next` instead of showing an error; otherwise the exchange error goes through core `fromSupabaseError`. Every failure redirects to `/login?error=<code>&ref=<id>&next=<next>` using the shared `failure()` builder (a fresh ref per failure, the same ref in the log line; the login screen exposes it as `data-ref` on the status line, 53 D-06). `authLog` records the outcome; the code, the verifier, the tokens and the full URL never enter a log line (a test searches the captured log arguments for the code value). `ensureMember` stays as it is.

- **D-07 [orchestrator]:** `serverSupabase(responseHeaders?: Headers)` copies the headers `setAll` receives onto the caller's `Headers`, and the start and callback routes apply them to their redirect response. Why: a Route Handler cannot set response headers through `cookies()`, the CDN must not cache a response that carries the verifier or session cookies (the @supabase/ssr types ask for exactly this), and RB section 5 flagged it. The default call (no argument) behaves as today.

### In-app browsers

- **D-08 [orchestrator]:** Google refuses embedded webviews with `disallowed_useragent`, and the error appears on accounts.google.com after our redirect, so detection must happen before the tap (RB section 1 and 3). After hydration `AuthKeys` calls `detectEnvironment(navigator.userAgent)` (phase 53); when `inApp` is set the Google and X keys are replaced by one `InAppBrowserNotice`, while email, text and wallet keys stay. An unknown, empty or unparseable agent is never blocked (`inApp` null), and the start route does not look at the user agent at all: phase 53 D-10 ("detection informs copy and layout; it never gates a method, because a false positive would lock a real user out") is kept, and a server-side block would have no escape hatch. The notice therefore also carries a "Show the keys anyway" text button for a false positive. Both providers are treated the same: X is reported to dislike WebViews too (devcommunity.x.com thread 262920, 2026-04-17; a single forum claim, so the X half is [INFERENCE]) and one rule is simpler to explain. The first server render shows the anchors for everyone (no user agent in the static HTML), so an in-app visitor sees the keys swap for the notice at hydration; a tap before hydration or with JavaScript off reaches Google, which shows its own disallowed_useragent page (accepted: same outcome as today).
  Gmail's own tab (a Chrome Custom Tab on Android, an embedded Safari view on iOS) presents a normal Chrome or Safari agent and cannot be detected (RB section 3); the Gmail symptom is therefore handled by recovery copy (D-10), not by blocking.

- **D-09 [assumption]:** The notice offers: a steps list per OS (iOS has no API to force Safari, so "open the share or menu button, then Open in Safari"; Android "open the menu, then Open in Chrome"), a `Copy link` button (`navigator.clipboard.writeText`, then a selected read-only input plus `document.execCommand("copy")` when the Clipboard API is missing; the input stays selected so a long-press copy works), on Android only a tappable `intent://` anchor for Chrome with `S.browser_fallback_url` set to the https login URL, and the "Show the keys anyway" override of D-08. The intent is never fired from a timer (Chrome ignores intents without a user gesture), only built from our own origin with `encodeURIComponent` on the parts, and whether a given WebView honours `intent:` is [INFERENCE] (RB section 3), which is why Copy link is always shown. The copy result is announced through the existing `swc:toast` event, not a second live region (phase 57 owns the single live region).

### Return and recovery

- **D-10 [orchestrator]:** Two things survive an app switch or a Back. (a) `AuthKeys` resets busy on `pageshow` when `event.persisted` (bfcache restores the page with busy still set). (b) On tap, the anchor's click handler writes a pending record (`savePending`, phase 53 `auth.flow.v1`: method, phase `handoff`, no secret). On mount and on `pageshow`, if a record exists, is unexpired and the URL carries no `error` parameter (the user came back without passing through the callback), the keys show a one-line return hint for that method and clear the record: for X, "X asks you to be logged in to x.com in this browser first; if X said the page does not exist, log in there and tap X again" (the hint is the only mitigation for the external X 404, RB section 4); for Google, "Google may ask you to approve on your phone in the Gmail or Google app; finish there and come back, or tap Google again". While busy, the other keys carry `aria-disabled` and ignore taps, and a second tap on the busy key is ignored, because two overlapping starts overwrite the verifier cookie (RB section 1: two flows in one browser overwrite each other). Copy for these hints lives in `lib/auth/oauth/messages.ts` (`returnHints`). Rejected: a countdown or polling (no signal exists), `visibilitychange` timers (phase 57 owns the cross-method recovery).

### X without an email

- **D-11 [orchestrator]:** `external_x_email_optional` is already TRUE on the live project (2026-10-28), so an X user with no confirmed email signs in as a separate, email-less Supabase user (RB section 4: GoTrue only uses `confirmed_email`; with the flag off the sign-in hard-fails with "Error getting user email from external provider"). The profile is keyed on `user.id` only (`site_profiles.id = auth.users.id`), which is already right; `ensureMember` needs no change and `mailWelcome` already runs only when `user.email` exists. Only `identityLabel` changes: after email and phone it falls back to `@<preferred_username | user_name>` BEFORE the wallet branch, because that branch reads `user_metadata.sub`, which X also sets (it would render a clipped numeric id). Wallet users carry no username [INFERENCE: wallet metadata is `custom_claims` with an address, not verified for a username key], and a test pins that a wallet user still labels as its address. Account merging by `linkIdentity` stays deferred.

- **D-12 [assumption]:** The label tests live in `lib/members-identity.test.ts`, not `lib/members.test.ts`: phase 57 owns `lib/members.test.ts` (fake client for the idempotent `ensureMember`), so a separate file avoids a same-file conflict between parallel phases. Phase 57 may fold it in.

### Rejected and left alone

- **D-13 [orchestrator]:** Not built, with reasons. Google Identity Services (popup, One Tap, redirect mode) plus `signInWithIdToken`: Google supports it only on the latest two versions of each browser, iOS needs redirect mode because of ITP, it loads a third-party script, it needs the Google Cloud Authorized JavaScript origins changed (a hosted write) and it adds a second Google path to test; it would help the newest phones only. A Supabase Edge Function or Auth Hook: the redirect needs same-origin cookies and the server already verifies everything (D-A). `appendPkceFlowIdToRedirects` (concurrent flows): the busy lock (D-10) covers it and the option changes allow-list matching. Redirect-mode GIS `login_uri` POST: no old-phone gain, extra console registration. Auto-firing an `intent://` from a timer: Chrome ignores it without a user gesture. A Gmail-tab detector: not possible from the user agent. A standalone PWA: `app/manifest.ts` is `display: "browser"`, so Safari and the installed icon share one cookie jar (a standalone iOS PWA has separate storage and would lose the verifier); that must stay true.

### Tests and docs

- **D-14 [orchestrator]:** Unit tests assert behaviour (URLs parsed, codes returned, headers and cookies set, no secret in logs), never copy. The vitest `node` project includes only `lib/**` and `app/**` tests and has no jsdom, so component behaviour (busy, pageshow, notice, clipboard) is proven in Playwright at 390x844 against the fake Supabase of 53-02 (D-H), with a no-JavaScript context for the anchor path and in-app user agents for the notice. The e2e asserts the parsed `redirect_to` path and parameters, not its origin (the e2e build may inline a different `NEXT_PUBLIC_SITE_URL`).

- **D-15 [orchestrator]:** `docs/auth/oauth.md` is the owner checklist (AOA-05): exact dashboard steps without values, the X and Google caveats, how to read the Supabase Auth logs. `docs/auth/index` and `AUTH-SETUP.md` link to it in phase 57.

### Claude's Discretion

Exact copy of the messages and hints (kept in the house tone of `lib/content.ts` auth), notice markup inside the existing `.auth*` classes, the Android intent builder's internals, and the fake-Supabase control calls used by the spec (whatever 53-02's `e2e/support/login.ts` exposes).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/http.ts`: `origin(request)` (prefers `NEXT_PUBLIC_SITE_URL`), `safeNext(value, fallback = "/account")` over `safeReturnPath` in `lib/login-entry.ts` (rejects `//`, backslashes, control characters and anything that does not resolve on the probe origin).
- `lib/supabase/server.ts`: `serverSupabase()` (createServerClient with `cookies()` getAll/setAll, `setAll` swallowing the Server Component error); `lib/supabase/config.ts`: `supabaseUrl`, `supabaseKey`, `supabaseReady`.
- `app/auth/callback/route.ts` (17 lines, code only) and `app/auth/confirm/route.ts` (token_hash for the email hook link, the pattern the new routes sit beside). `app/api/auth/recovery/route.ts` also sends users to `/auth/callback` with no `next`, so the callback must keep working without `provider`.
- `proxy.ts`: session refresh; its matcher already covers `/auth/:path*`, so `/auth/start/*` passes through it. `app/robots.ts` already disallows `/auth/`.
- `app/members.css`: `.auth`, `.auth__keys` (two columns, one column at 899px and below), `.auth-key` (grid: index, emblem, label, Soon chip; `:hover:not(:disabled)`, `.is-open` and `:disabled` styles are written for buttons, so anchors need their own disabled and link rules), `.auth__status`. `.auth__hint` is used by `SignIn.tsx` but has no CSS rule today. New CSS goes to `components/auth/oauth/oauth.css` (the `components/seo/*.tsx` + `seo.css` import pattern), never into members.css.
- `lib/content.ts` `auth`: `methods`, `states` (`failed`, `unavailable`, `working`) and the tone to follow. Copy for the new codes lives in the lane's `messages.ts`, not here.
- `components/auth/SignIn.tsx` `Emblem` and `EMBLEMS` (moved into `AuthKeys.tsx` by phase 53); the `swc:toast` CustomEvent helper (`toast(tone, message)`).
- Route test pattern: `app/md/[collection]/[slug]/route.test.ts` (`RouteContext` handler called with `{ params: Promise.resolve(...) }`), `app/api/auth/*/route.test.ts` (`vi.mock` of `@/lib/*`).
- Phase 53 contract (not yet in the repo at planning time; the implementer reads the real files first): `lib/auth/core/{types,errors,environment,pending,log,methods}.ts`, `lib/auth/oauth/{codes,messages}.ts` seeds, `components/auth/{SignIn,AuthKeys,AuthStatus}.tsx`, `e2e/support/fake-supabase.mjs` + `e2e/support/login.ts` + the `playwright.config.ts` second webServer.

### Integration Points
- `components/auth/AuthKeys.tsx` is created by 53-01 from the current keys grid and owned by this phase afterwards. It must receive `next` (the Google and X hrefs need it); if 53-01 left it out, add the prop here and report a CORE-DELTA for the one-line `SignIn.tsx` change.
- `lib/auth/core/errors.ts` composes `authMessages` and the lane tables (`supabaseCodes`, plus `callbackCodes` for oauth, 53 D-03) from `lib/auth/oauth/{codes,messages}.ts`, and owns `failure()`, `fromSupabaseError` and `fromCallbackParams`; amending the lane files is this phase's right, editing core is not. Core `log.ts` fixes the `authLog` event shape as a closed set (53 D-08); event names for the start and callback outcomes come from that set, and a missing one is a CORE-DELTA.
- `app/login/page.tsx` (53) turns `?error=<code>&ref=<id>` into the visible message through `parseLoginFailure`; this phase only has to produce valid codes. The `next` parameter on the redirect keeps "Start again" on the original destination.
- The 53-02 baseline (`e2e/login.spec.ts`) locates the keys by structure (`.auth__keys .auth-key` by index) and compares text with `lib/content.ts` constants (53 D-16), so turning Google and X into anchors keeps it green unless a baseline step uses a button role or `toBeDisabled()` on those two keys; if one does, report it as a CORE-DELTA for the orchestrator to update (that file belongs to phase 53). The baseline's Google and X tap steps keep passing because the same /auth/v1/authorize request now follows a 302 from /auth/start.
- GoTrue contract used here: the `/auth/v1/authorize` redirect with `code_challenge_method=s256` (auth-js writes it in lower case), `prompt` forwarded to Google, errors back to `redirectTo` as `error`, `error_code`, `error_description`.
- `@supabase/ssr` 0.12.7 forces `flowType: "pkce"`; verifier cookie `sb-<project-ref>-auth-token-code-verifier`, `path=/`, `SameSite=Lax`, not HttpOnly, `maxAge` 400 days (cannot be overridden). Lax cookies ride the top-level cross-site GET back from supabase.co, so a same-browser flow works.

### Live facts (read-only, 2026-10-28)
- Supabase project `xpfoidcvbwmpbwodjvqb` ("ClippyOS") is shared with other apps. Google provider ON (skip_nonce_check false); X provider ON (OAuth 2.0, scopes `users.email tweet.read users.read offline.access`, PKCE) with `external_x_email_optional` TRUE; email ON; `rate_limit_email_sent` is 2 per hour project-wide (this is what throttles the email-link fallback the owner fell into); manual linking OFF; Site URL `https://www.spectrumweb.co`; redirect allow-list covers `www.spectrumweb.co/**` and the Vercel preview patterns.
- `GET /auth/v1/authorize?provider=x` answers 302 to `https://x.com/i/oauth2/authorize?...scope=users.email+tweet.read+users.read+offline.access&code_challenge_method=S256...`. Google OAuth answers HTTP 200 to old Android Chrome 80 and iOS 12 Safari user agents (curl only: it shows the page is served, not that it renders).
- The Gmail takeover is not a link claim: Apple's AASA for accounts.google.com lists only a Google sign-in sample app and a YouTube path; `accounts.google.com/.well-known/assetlinks.json` lists only the Play Store; `www.google.com` and `mail.google.com` AASA do not mention OAuth. Apple: "Universal Links do not work with redirects" (developer.apple.com/forums/thread/26760).
- X: the production iOS app's AASA contains `NOT /i/oauth2/*` (not claimed); on Android `x.com/.well-known/assetlinks.json` claims `/*` for `com.twitter.android` with `handle_all_urls` and no OAuth exclusion, so an authorize URL can open the X app on a phone that has it (X threads report the app opening and the flow failing, 2024-07; whether a redirect chain from supabase.co launches it on a given phone is [INFERENCE], untested).
- X staff (devcommunity.x.com, 2026-04-16): `/i/oauth2/authorize` needs the user logged in to x.com first and shows a 404 page otherwise, especially in mobile and in-app browsers; on 2026-10-13 X staff wrote that they are looking at OAuth 2.0 failures with "Something went wrong" after the consent screen on mobile (no resolution seen). An external problem; this phase only mitigates it with copy.
- X is pay-per-usage and Supabase calls `GET /2/users/me` on every X login (75 requests per 15 minutes per user); at a zero balance X blocks API requests, which would surface as `unexpected_failure` ("Error getting user profile from external provider"). The owner should check the X console balance.
- Vercel production holds no secret this phase needs (no new variable).

### Root cause note (confirmed versus hypothesis)
Nothing below was reproduced: no phone was available and the managed browser failed to start in the research session.
- **Confirmed (read from code and live endpoints):** the Gmail takeover is not an Apple or Android link claim on the Google OAuth URL; the current Google and X keys depend on client JavaScript; the callback collapses every failure into one generic message that tells the visitor to "pick another method", which points them at the email key; `rate_limit_email_sent` is 2 per hour, so that fallback is throttled; `identityLabel` mislabels an email-less X account.
- **Hypotheses, ranked (RB):** (a) the owner's Google account uses 2-step "Google prompt" approval, which Google delivers to the Gmail, Google, YouTube or Photos app (support.google.com/accounts/answer/7026266), so Gmail opens mid-flow and the browser tab may then be reloaded or evicted on a low-memory old phone, in which case the 5-minute flow state may also expire; (b) the login page was opened from a link inside Gmail (a Custom Tab or embedded view), which looks like a normal browser; (c) after a failed Google step the owner chose the email link. This phase cannot prove which; it removes the code-side contributors (hydration dependence, generic errors, no recovery) and adds recovery copy for (a) and (b). The device checks below decide.

</code_context>

<specifics>
## Specific Ideas

### Owner and user actions this phase needs (dashboard steps, no values)
All are checks or changes on hosted systems; the code does not make them. Record the result of each in the phase SUMMARY.
1. **Supabase** (Dashboard, project `xpfoidcvbwmpbwodjvqb`): Authentication, URL Configuration: Site URL is the canonical https origin; Redirect URLs include `<origin>/auth/callback` with a `/**` glob for production, the Vercel preview pattern and (if used) the local dev origin. Authentication, Providers, Google: enabled, client id and secret saved, "Skip nonce check" off. Providers, X (Twitter): enabled, client id and secret saved, "Allow users without an email" ON (this is `external_x_email_optional`). Authentication, Rate Limits: raise the email-sent limit if the email link is meant to stay a usable fallback (2 per hour is project-wide and shared with other apps). Leave "manual linking" as is (D-11).
2. **Google Cloud Console**: APIs and Services, Credentials, the Web OAuth client: Authorized redirect URIs contain exactly the Supabase callback (`https://<project-ref>.supabase.co/auth/v1/callback`), never the site's own `/auth/callback`. OAuth consent screen: publishing status "In production" (a project left in Testing limits sign-in to test users, and Google documents that; not re-checked in this session), with only the default scopes (openid, email, profile). No Authorized JavaScript origins are needed (D-13).
3. **X Developer Portal**: the app, User authentication settings: OAuth 2.0 on, type Web App (confidential client), callback URI is the same Supabase callback, website URL set, "Request email from users" ON. Check that the developer account has usage credits (D-11).
4. **Vercel**: `NEXT_PUBLIC_SITE_URL` equals the host visitors use in production and is unset on previews.
5. **Reading failures**: Supabase Dashboard, Logs, Auth logs (filter on the `/callback` path and status 400 or above; the `error_code` field names the case), plus the Vercel function log lines with `"scope":"auth"` (the `ref` in the user's `/login?ref=` links to the line).

### Device checks that stay pending-user
Nobody has run these on a phone. Record device, OS, browser and the result.
- Old Android (Chrome or Samsung Internet) and old iPhone (Safari), logged in to Gmail: tap Google, with the Gmail app installed, with and without 2-step "Google prompt", and finish approval in the Gmail app.
- Open the login link from inside Gmail (Android Custom Tab, iOS embedded view) and tap Google.
- Instagram, Facebook and Gmail-less in-app browsers: the notice shows, Copy link and the Android Chrome intent behave, email, text and wallet stay usable.
- X: tap X logged out of x.com in the mobile browser (expect the 404 the hint explains), then log in at x.com and retry; Android with the X app installed (does the app capture the authorize URL).
- An X account without a confirmed email signs in and the account page shows `@handle`.
- JavaScript off or a very old browser: the anchors still reach the provider.

### Numbers and shapes
- Start route statuses: `302` to the provider; `404` for any other provider; `303` to `/login?error=<code>&ref=<id>&next=<next>` for not configured and for an unexpected failure.
- Playwright viewport 390x844 (`isMobile`, `hasTouch`); the in-app user agents are real Instagram (iOS) and Facebook (Android) strings from the 53-01 environment corpus.

</specifics>

<deferred>
## Deferred Ideas

- Google Identity Services (popup or redirect mode) with `signInWithIdToken` as an enhancement for current phones (D-13); needs the Authorized JavaScript origins change in Google Cloud.
- `linkIdentity` from `/account` to merge an email-less X account with a Google or email account (needs `security_manual_linking_enabled`).
- `auth.experimental.appendPkceFlowIdToRedirects` with `exchangeCodeForSession(code, { flowId })` if concurrent flows ever matter.
- A server signal for Android WebViews (`X-Requested-With` request header, [INFERENCE] not verified).
- An experiment to send X users through `x.com/i/flow/login` first (reported to drop the redirect for SSO logins; treat as an experiment only).
- `intent://` handoff verification across non-Chrome WebViews once a device is available.
- A server-side guard on the start route for known in-app browsers (would need a "try anyway" escape to respect 53 D-10).
- Support details panel, one live region, focus management and the cross-method sweep (phase 57).

</deferred>

---

*Phase: 54-google-x-mobile-signin*
*Context gathered: 2026-10-28*
