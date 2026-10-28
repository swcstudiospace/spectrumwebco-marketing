---
phase: aimee-54-google-x-mobile-signin
plan: aimee-54-01
type: execute
wave: 2
depends_on:
  - aimee-53-01
  - aimee-53-02
files_modified:
  - lib/auth/oauth/codes.ts
  - lib/auth/oauth/messages.ts
  - lib/auth/oauth/start.ts
  - lib/auth/oauth/start.test.ts
  - lib/auth/oauth/errors.ts
  - lib/auth/oauth/errors.test.ts
  - lib/auth/oauth/notice.ts
  - lib/auth/oauth/notice.test.ts
  - lib/supabase/server.ts
  - lib/supabase/server.test.ts
  - app/auth/start/[provider]/route.ts
  - app/auth/start/[provider]/route.test.ts
  - app/auth/callback/route.ts
  - app/auth/callback/route.test.ts
  - lib/members.ts
  - lib/members-identity.test.ts
  - components/auth/AuthKeys.tsx
  - components/auth/oauth/InAppBrowserNotice.tsx
  - components/auth/oauth/oauth.css
  - e2e/auth-oauth.spec.ts
  - docs/auth/oauth.md
autonomous: true
requirements:
  - AOA-01
  - AOA-02
  - AOA-03
  - AOA-04
  - AOA-05
  - AOA-06
must_haves:
  truths:
    - GET /auth/start/google and /auth/start/x start OAuth with PKCE on the server, set the verifier cookie on the 302 response, send prompt=select_account for Google only, validate next with safeNext, answer no-store, answer 404 for any other provider and 303 to /login with a code and ref when Supabase is not configured or the call fails, and never read the user agent for a decision, per D-01 to D-04 and D-08.
    - The Google and X keys are same-tab anchors to the start route, so they work with JavaScript off, and no email code path exists anywhere in the Google or X flow, per D-01 and D-05.
    - /auth/callback reads error, error_code and error_description before the code, maps them with the fixed precedence to a code, exchanges the code exactly once, continues to next when a duplicate delivery finds the user already signed in, redirects every failure to /login?error=<code>&ref=<id>&next=<next>, and never logs a code, verifier, token or URL, per D-06.
    - A known in-app browser sees an Open in your browser notice with steps, Copy link and a Show the keys anyway override instead of the Google and X keys, email, text and wallet stay usable, and an unknown or empty user agent is never blocked, per D-08 and D-09.
    - Busy is reset on a bfcache return, overlapping starts are blocked, and a return without a callback shows the X or Google hint, per D-10.
    - An X account without an email signs in and is labelled by its username, and the wallet label is unchanged, per D-11.
    - docs/auth/oauth.md lists the exact Supabase, Google Cloud and X Developer Portal steps, the X log-in-first caveat, the Google two-step prompt note and how to read Auth logs, per D-15 and AOA-05.
    - Vitest covers the builders, the mapping table, both routes and the label, and Playwright at 390x844 proves the first request after tapping Google is the Google authorize request with no OTP call and that cancel, deny, interrupted, provider-error and in-app returns end in a clear state, per D-14 and AOA-06.
  artifacts:
    - lib/auth/oauth/start.ts holds the provider allow-list, the callback and start URL builders and the signInWithOAuth options builder shared by the route, AuthKeys and the tests.
    - lib/auth/oauth/errors.ts holds the callback parameter reader, the thin wrapper over core fromCallbackParams that pins the D-06 precedence, and the login redirect builder.
    - lib/auth/oauth/notice.ts holds the pure browser hand-off builder (https URL and Android Chrome intent).
    - app/auth/start/[provider]/route.ts is the only caller of signInWithOAuth in the repository.
    - components/auth/AuthKeys.tsx renders the Google and X keys as anchors, owns busy, pageshow and the return hint.
    - components/auth/oauth/InAppBrowserNotice.tsx and oauth.css are the notice and the lane's only CSS.
    - docs/auth/oauth.md is the owner checklist.
  key_links:
    - The start route's redirectTo (start.ts callbackUrl) and the callback's reader (errors.ts readCallbackParams) agree on the next and provider parameter names.
    - lib/auth/oauth/codes.ts supabaseCodes and messages.ts are composed by lib/auth/core/errors.ts (phase 53); a code missing from messages.ts fails typecheck.
    - AuthKeys classifies the user agent with detectEnvironment from lib/auth/core/environment.ts; the start route does not.
    - The route's log lines use authLog and refId from lib/auth/core/log.ts; the ref in the /login URL is the ref in the log line.
    - serverSupabase(responseHeaders) in lib/supabase/server.ts feeds the no-store headers into the redirect responses of both routes.
    - e2e/auth-oauth.spec.ts uses the fake Supabase webServer, control endpoints and helpers from phase 53-02 (e2e/support/fake-supabase.mjs, e2e/support/login.ts).
    - lib/members.ts identityLabel is used by app/account/page.tsx.
---

<objective>
Make Google and X sign-in work on a phone, including an old one: a server-started, same-tab PKCE redirect that needs no client JavaScript and never touches email, a callback that explains every failure, an in-app browser notice, recovery copy for app switching and the X login caveat, and an email-less X account that signs in and is labelled by its username. Purpose: close AOA-01 through AOA-06. The Gmail symptom and the X mobile failure are hypotheses until the owner's phone is tested (see the CONTEXT root cause note); this plan removes the code-side contributors and adds recovery, and the device checks decide the rest.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-54-google-x-mobile-signin/aimee-54-CONTEXT.md
@.planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-CONTEXT.md
@node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md
@app/auth/callback/route.ts
@app/auth/confirm/route.ts
@lib/supabase/server.ts
@lib/supabase/config.ts
@lib/http.ts
@lib/login-entry.ts
@lib/members.ts
@proxy.ts
@components/auth/SignIn.tsx
@components/auth/AuthKeys.tsx
@app/members.css
@playwright.config.ts
@e2e/mobile-fit.spec.ts
@app/md/[collection]/[slug]/route.test.ts
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: OAuth lane library (codes, messages, start, errors, notice)</name>
  <files>lib/auth/oauth/codes.ts, lib/auth/oauth/messages.ts, lib/auth/oauth/start.ts, lib/auth/oauth/start.test.ts, lib/auth/oauth/errors.ts, lib/auth/oauth/errors.test.ts, lib/auth/oauth/notice.ts, lib/auth/oauth/notice.test.ts</files>
  <action>Read the files phase 53-01 left in lib/auth/core (types, errors including `failure`, `fromSupabaseError` and `fromCallbackParams`, environment, pending, log) and lib/auth/oauth/{codes,messages}.ts first; use their real names where this action names them from the contract, and never edit core (record any need as CORE-DELTA in the summary). The normalizers live in core (53 D-03); this task owns the lane tables and a thin wrapper, not a second classifier.

codes.ts: keep the seeded `OAuthCode` union (interrupted_flow, provider_error, email_needs_verification, signup_disabled, callback_invalid), export `OAUTH_PROVIDERS = ["google", "x"] as const`, `OAuthProvider`, and complete the lane tables in the shape core reads (`supabaseCodes` and `callbackCodes`): pkce_code_verifier_not_found, flow_state_not_found and flow_state_expired map to interrupted_flow; provider_email_needs_verification to email_needs_verification; signup_disabled to signup_disabled; unexpected_failure to provider_error; the OAuth `error` value access_denied maps to the common `cancelled` in the callback table.

messages.ts: one `AuthMessage` per OAuth code in the house tone of `auth` in lib/content.ts (curly apostrophes, plain words). interrupted_flow: the sign-in must finish in the same browser it started in, and an app switch or a slow approval can lose it (retry). provider_error: the provider did not complete, try again or use another method (retry). email_needs_verification: the provider did not give a verified email, use another method (other_method). signup_disabled: new accounts are not open for this method (other_method). callback_invalid: the return link was incomplete (retry). Also export `returnHints: Record<OAuthProvider, string>` (D-10: X needs a log-in at x.com in this browser and says the page does not exist otherwise; Google may ask for approval in the Gmail or Google app) and the notice strings (title, per-OS steps, Copy link label, copied and failed toasts, the Show the keys anyway label). No message mentions an email fallback for Google or X. `AuthMessage.action` is carried, not rendered (53 D-06).

start.ts (pure, no IO): `isOAuthProvider(value: string): value is OAuthProvider`; `startHref(provider, next)` returns `/auth/start/<provider>?next=<encodeURIComponent(next)>`; `callbackUrl(base, next, provider)` returns `<base>/auth/callback?next=<encoded>&provider=<provider>`; `oauthOptions(provider, base, next)` returns `{ redirectTo, queryParams }` with `queryParams: { prompt: "select_account" }` for google and `undefined` for x, and NO `skipBrowserRedirect` (D-02). Callers pass an already-validated `next`.

errors.ts (pure): `readCallbackParams(url: URL)` returns `{ code, error, errorCode, errorDescription, provider }` with every value trimmed, capped at 512 characters and empty strings as null, and `provider` null unless it passes `isOAuthProvider`. `callbackFailure(params): AuthFailure | null` returns null when there is a `code` and no error, and otherwise delegates to core `fromCallbackParams` with `method` set from `provider`; its tests pin the D-06 precedence exactly (specific error_code, then error === "access_denied" as `cancelled`, then a description containing "code verifier" or "flow state" case-insensitively as interrupted_flow, then any error or error_code as provider_error, then a missing code as callback_invalid). If core's lookup order cannot express that order through the lane tables, apply the order here and delegate only the table lookups, and record a CORE-DELTA. `loginRedirect(base, failure, next)` returns `<base>/login?error=<failure.code>&ref=<failure.ref>&next=<encoded>` (use an equivalent core builder if one exists instead). Exchange errors go straight through core `fromSupabaseError(error, { method })`; there is no lane copy of it.

notice.ts (pure): `handoffUrl(origin, next)` returns `<origin>/login?next=<encoded>`; `androidChromeIntent(url)` returns `intent://<host><path><search>#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=<encodeURIComponent(url)>;end` for an https URL and null for anything else (so a non-https origin never produces an intent).

Tests (vitest, assert behaviour only): start.test.ts: allow-list accepts google and x and rejects "", "GOOGLE", "facebook", "x/", "google "; startHref and callbackUrl round-trip a next with `&`, `#`, a space and a `%2F` and the parsed parameters equal the input; oauthOptions has prompt=select_account for google only and never has skipBrowserRedirect. errors.test.ts: a table covering every precedence step through `callbackFailure`, including error=access_denied together with error_code=unexpected_failure staying `cancelled`, a missing-verifier description without error_code, an unknown error_code with an error becoming provider_error, no params becoming callback_invalid, a code alone returning null, an unlisted provider parameter ignored, oversized values capped, and a failure never containing the raw error_description; the real AuthPKCECodeVerifierMissingError from @supabase/supabase-js passed through `fromSupabaseError` yields interrupted_flow; loginRedirect output parses back to the code, a non-empty ref and the next, and two failures get different refs. notice.test.ts: handoffUrl encodes next; the intent parses (scheme, package, fallback URL decodes back to the input), is null for http and for a non-URL, and contains no unescaped `;` from the input.</action>
  <verify>
    <automated>npx vitest run lib/auth/oauth --testTimeout=120000</automated>
  </verify>
  <done>The builders, the precedence table and the notice helpers are pure, exhaustive over the OAuth codes (typecheck fails if a code lacks a message) and covered by behaviour tests.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Cache headers from setAll on auth responses</name>
  <files>lib/supabase/server.ts, lib/supabase/server.test.ts</files>
  <action>Change `serverSupabase()` to `serverSupabase(responseHeaders?: Headers)`. In `setAll(list, headers)`, first copy every entry of `headers` onto `responseHeaders` when one is given (`set`, not `append`), then write the cookies exactly as today inside the existing try/catch (a Server Component still swallows the write error). No other caller changes; the default call behaves as before. Test with `vi.mock("next/headers")` (a Map-backed cookie store) and `vi.mock("@/lib/supabase/config")`: capture the options passed to `createServerClient` (mock `@supabase/ssr`), call `options.cookies.setAll` and assert the sink receives Cache-Control, Expires and Pragma, the store receives the cookies, a throwing `store.set` does not throw and the headers are still copied, and no argument leaves the sink untouched.</action>
  <verify>
    <automated>npx vitest run lib/supabase/server.test.ts --testTimeout=120000</automated>
  </verify>
  <done>Routes can pass a Headers sink and apply the library's no-store headers to their redirect responses; existing callers are unaffected.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 3: Start route</name>
  <files>app/auth/start/[provider]/route.ts, app/auth/start/[provider]/route.test.ts</files>
  <action>Read node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md (params is a Promise; GET handlers are dynamic) and follow app/md/[collection]/[slug]/route.ts for `RouteContext<"/auth/start/[provider]">`. Export only `GET`.

Order of work: await params; if the provider is not in the allow-list return 404 (no body detail, no log of the raw value). Compute `next = safeNext(url.searchParams.get("next"))` and `base = origin(request)`. Build one Headers sink for the response. The route does not read the User-Agent for any decision (D-08). When `!supabaseReady` answer 303 with `not_configured`. Otherwise `const supabase = await serverSupabase(sink)` and `const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: oauthOptions(provider, base, next) })` inside try/catch; on error, a missing `data.url` or a throw answer 303 to `loginRedirect(base, ...)` with the code from core `fromSupabaseError` (`unexpected` when nothing maps) and never include the Supabase message in the URL. On success `NextResponse.redirect(data.url, 302)` and copy the sink headers onto it, then set `Cache-Control: private, no-store` last so it wins (the cookie writes were made through `cookies()`, which Next merges into the response; do not set cookies by hand). Call `authLog` once per outcome: the start event from the closed set in lib/auth/core/log.ts (if none fits record a CORE-DELTA), method, outcome redirect or the failure code, uaClass from `userAgentClass(request.headers)` (used for logs only), ref, status; never log the URL, the query, the next value or the Location.

Tests (vi.mock `next/headers` with a Map cookie store, `@/lib/supabase/config` with a dummy project URL and key and a switchable `supabaseReady`, `@/lib/auth/core/log` to capture log calls; use the REAL `serverSupabase` and @supabase/ssr so the verifier cookie is real): google answers 302, Location starts with `<project>/auth/v1/authorize`, parsed parameters have provider=google, code_challenge_method=s256, a non-empty code_challenge, prompt=select_account, no skip_http_redirect, and redirect_to parses to `<base>/auth/callback` with next and provider=google; the cookie store holds a name ending `-code-verifier` after the call; Cache-Control contains no-store; x has no prompt; an unsafe next (`//evil.example`, `/\evil`, `https://evil.example`) falls back to /account in redirect_to; an unknown provider is 404 and creates no cookie; not configured and a throwing client are 303 to /login with error and ref and no cookie; an Instagram, a Facebook and an empty user agent all still reach the provider (the route never gates on the user agent); the ref in the Location equals the ref in the captured log call; no captured log argument contains the code_challenge or the verifier value.</action>
  <verify>
    <automated>npx vitest run "app/auth/start" --testTimeout=120000</automated>
  </verify>
  <done>The route starts both providers with PKCE on the server, never an email request, and every failure ends on /login with a code and a ref.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 4: Callback hardening</name>
  <files>app/auth/callback/route.ts, app/auth/callback/route.test.ts</files>
  <action>Rewrite GET around the lane helpers, keeping `ensureMember(supabase, data.user)` and the success redirect `${base}${next}` unchanged. Steps: `url`, `next = safeNext(...)`, `base = origin(request)`, `params = readCallbackParams(url)`, `method = params.provider ?? undefined`. If `callbackFailure(params)` returns a failure, redirect with `loginRedirect(base, failure, next)` and do NOT exchange (an error response may still carry a code). Otherwise create `serverSupabase(sink)` and call `exchangeCodeForSession(params.code)` exactly once. On an error or no user: call `supabase.auth.getUser()`; if it returns a user continue as success (duplicate delivery of the URL, D-06), otherwise redirect with core `fromSupabaseError(error, { method })`. On success `await ensureMember`, then `NextResponse.redirect` with the sink headers and `Cache-Control: private, no-store`. Every redirect, success or failure, carries the sink headers. `authLog` with the callback event from the closed set in core log (CORE-DELTA if none fits), method, outcome, code, uaClass, ref and status only; never the params, URL or tokens. The route must still work with no `provider` (email-link PKCE, recovery in app/api/auth/recovery/route.ts) and no `next`.

Tests (mock `@/lib/supabase/server` with a fake client exposing `auth.exchangeCodeForSession` and `auth.getUser`, `@/lib/members` ensureMember, `@/lib/auth/core/log`): each error parameter combination of the D-06 table redirects to /login with the expected code, a ref and the next, and neither exchange nor ensureMember is called; a clean code exchanges exactly once and redirects to next; a failed exchange with a signed-in user redirects to next without an error; a failed exchange without a user redirects with interrupted_flow for the real verifier-missing error and `unexpected` for an unmapped one; an X user with no email (`email` undefined, metadata with preferred_username) succeeds and ensureMember receives it; missing code and no error is callback_invalid; `provider=google|x` shows up as method in the log call and an unlisted value does not; no captured log argument contains the code value or any token; absence of `provider` and `next` still succeeds with the /account default.</action>
  <verify>
    <automated>npx vitest run "app/auth/callback" --testTimeout=120000</automated>
  </verify>
  <done>Every callback error shape lands on /login with a mapped code and ref, the code is exchanged at most once, and nothing secret is logged.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 5: Username label for email-less X accounts</name>
  <files>lib/members.ts, lib/members-identity.test.ts</files>
  <action>In `identityLabel`, after the email and phone branches and BEFORE the wallet branch, return `@<username>` when `user.user_metadata.preferred_username` or `user_name` is a non-empty string (prefer `preferred_username`; strip one leading `@`; cap at 40 characters). The wallet branch keeps reading `custom_claims.address` then `sub`, and "Member" stays the last fallback. `displayName`, `ensureMember` and `mailWelcome` do not change. Tests in lib/members-identity.test.ts (vi.mock `@/lib/mailers` as the route tests do): email wins over username, phone wins over username, an X-shaped user (no email, preferred_username, `sub` numeric) gets `@handle` and not a clipped id, `user_name` is used when preferred_username is missing, a leading `@` is not doubled, a wallet user (custom_claims.address, no username) still gets the clipped address, and an empty user gets "Member".</action>
  <verify>
    <automated>npx vitest run lib/members-identity.test.ts --testTimeout=120000</automated>
  </verify>
  <done>An X account without an email is labelled by its handle on /account and no other label changes.</done>
</task>

<task type="auto">
  <name>Task 6: AuthKeys anchors, busy handling, return hint and the in-app notice</name>
  <files>components/auth/AuthKeys.tsx, components/auth/oauth/InAppBrowserNotice.tsx, components/auth/oauth/oauth.css</files>
  <action>Read components/auth/AuthKeys.tsx as phase 53-01 left it; keep its props and the DOM of the email, text and wallet keys, the index numbers and the `Soon` chip unchanged (the 53-02 baseline pins them). It needs `next`; if it is absent add the prop and report CORE-DELTA for the SignIn.tsx line that passes it.

Google and X keys: when the method is on, render `<a className="auth-key" href={startHref(provider, next)}>` with the same inner structure (index, emblem, label) instead of a button. Plain `<a>`, never `next/link` (no prefetch: a prefetched start route would write a verifier cookie), no `target`, no `download`. When the method is off keep the disabled button with the `Soon` chip. The `oauth()` function and every `signInWithOAuth`, `signInWithOtp` and `emailRedirectTo` reference leave the Google and X path.

Busy: state `starting: OAuthProvider | null`, combined with any shared `busy` prop 53-01 passes (`disabled = busy || starting !== null`). The anchor's `onClick` returns early with `preventDefault()` when a start is already running; otherwise it sets `starting`, calls `savePending` (phase 53 `auth.flow.v1`: method, phase handoff, returnTo next, `data: { provider }`; wrapped so a storage failure never blocks the navigation) and lets the browser follow the link. While `starting` is set, the other keys render `aria-disabled="true"` and ignore clicks (anchors) or are `disabled` (buttons), and the active anchor has `aria-busy="true"`. A `pageshow` listener with `event.persisted` (and the mount effect) clears `starting`.

Return hint: on mount and on `pageshow`, if `loadPending()` returns an unexpired record whose method is google or x, and `location.search` has no `error` parameter, show `returnHints[method]` in an `<p className="auth__hint" role="note">` under the grid and `clearPending()`; a record from a failed callback is cleared silently (the status line already explains it). The hint is not a live region.

In-app notice: `inApp` state starts null (identical server and first client render), an effect sets it from `detectEnvironment(navigator.userAgent).inApp` (the environment also supplies `os` for the steps). When set and the visitor has not tapped the override, render `<InAppBrowserNotice os next onShowKeys />` in place of the Google and X keys (full grid row), keep the other keys. InAppBrowserNotice.tsx (client): a `<section aria-labelledby>` with a heading, the per-OS steps from messages.ts, a `Copy link` button (`navigator.clipboard.writeText(handoffUrl(window.location.origin, next))`; on a missing API or a rejection fall back to a visible read-only `<input readOnly>` pre-filled with the URL, selected, plus `document.execCommand("copy")`, leaving it selected for a long-press; report through the `swc:toast` event, never a second live region), on Android only an `<a href={androidChromeIntent(url)}>` "Open in Chrome" (omitted when `androidChromeIntent` returns null), and a `text-link` button "Show the keys anyway" that calls `onShowKeys` (a false-positive escape, D-08). Import "./oauth.css" from this component.

oauth.css: `a.auth-key` link reset (no underline, inherit colour), `.auth-key[aria-disabled="true"]` (the same dimming as `.auth-key:disabled`, `cursor: not-allowed`), `.auth-key[aria-busy="true"]`, the notice card using existing tokens (`--ink`, `--violet-*`, `--muted`), 44px minimum targets, 16px input text, wrapping long URLs (`overflow-wrap: anywhere`, `min-width: 0` on grid and flex children), nothing wider than 320px, a `prefers-reduced-motion` safe transition. Do not edit app/members.css or app/globals.css.</action>
  <verify>
    <automated>npx tsc --noEmit 2>&1 | rg "components/auth/(AuthKeys|oauth/)"; rg -n "mailto|signInWithOtp|emailRedirectTo|signInWithOAuth" components/auth/AuthKeys.tsx components/auth/oauth lib/auth/oauth app/auth/callback</automated>
  </verify>
  <done>Both commands print nothing, and `rg -n "signInWithOAuth" app components lib --glob "!*.test.ts"` prints only app/auth/start/[provider]/route.ts; the keys are same-tab anchors that reset on a bfcache return, and the notice replaces them only for a known in-app browser and can be dismissed.</done>
</task>

<task type="auto">
  <name>Task 7: Playwright spec at 390x844</name>
  <files>e2e/auth-oauth.spec.ts</files>
  <action>Follow e2e/mobile-fit.spec.ts (`test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })`, generous timeouts for the shared machine) and use the 53-02 helpers in e2e/support/login.ts and the fake Supabase control endpoints for reset, settings (google and x enabled) and reading recorded requests. Read the fake's recorded request list as a slice: note its length after the login page has loaded (the page itself fetches /auth/v1/settings server-side) and assert on what is recorded after the tap.

Cases: (1) Google tap (`a.auth-key[href^="/auth/start/google"]`, `locator.tap()`): the first request after the tap is GET /auth/v1/authorize with provider=google, code_challenge_method=s256, prompt=select_account and a redirect_to whose parsed pathname is /auth/callback with provider=google and the page's next (never compare its origin), no /auth/v1/otp request in the slice, and `context.cookies()` holds a cookie whose name ends `-code-verifier` (proves the Set-Cookie on the 302). (2) X: same with provider=x and no prompt. (3) A context with `javaScriptEnabled: false`: the anchors exist in the HTML and tapping navigates to the authorize request (the progressive-enhancement proof). (4) Back: after landing on the fake provider page, `page.goBack()` returns to /login, the keys are not `aria-disabled`, and a second tap sends a second authorize request; with a stored pending record for x and no `error` parameter the return hint is visible and then gone after a reload. (5) Return table by navigating to `/auth/callback?...` the way GoTrue redirects: error=access_denied (cancel and deny share this code), error_code=flow_state_expired, error_code=signup_disabled, error_code=provider_email_needs_verification, error_code=unexpected_failure with error=server_error, and `?code=x` with no verifier cookie (the real route throws the verifier-missing error and maps it): each ends on /login with the expected `error` value, a `ref`, the original `next`, a non-empty `p.auth__status` whose `data-ref` equals the `ref` parameter, keys enabled, and tapping Google again starts a new authorize request; no assertion pins message wording. (6) In-app: with `test.use({ userAgent })` for a real Instagram iOS and a Facebook Android user agent (copied from the 53-01 environment corpus), no `a[href^="/auth/start"]` exists, the notice is visible, email, text and wallet keys are present and enabled, Copy link writes the login URL to the clipboard (grant clipboard permissions), with `navigator.clipboard` removed by `addInitScript` the fallback input is selected and `document.execCommand("copy")` was called (stub it), on Android an `intent://` anchor exists, "Show the keys anyway" restores both anchors, and an unknown user agent keeps the anchors with no notice; a direct `page.request.get("/auth/start/google", { maxRedirects: 0 })` with the Instagram user agent is still a 302 (the server never gates). (7) `request.get("/auth/start/facebook", { maxRedirects: 0 })` is 404. Every test asserts that no browser request left for a host other than the two local ones (53 D-15).

Run from a private snapshot on free ports with `E2E_PORT` and `E2E_FAKE_SUPABASE_PORT` set (53 D-15); the file only needs the web server entries and helpers from 53-02.</action>
  <verify>
    <automated>npm run test:e2e -- e2e/auth-oauth.spec.ts</automated>
  </verify>
  <done>The spec passes on the final code and fails if the Google key stops being an anchor to the start route, if any OTP request precedes the authorize request, or if a return state ends without a code and a reference.</done>
</task>

<task type="auto">
  <name>Task 8: Owner checklist docs/auth/oauth.md</name>
  <files>docs/auth/oauth.md</files>
  <action>Write the owner checklist (AOA-05), using the structure and the dashboard steps of the CONTEXT specifics, no values and no secrets (names only): what the flow does in four lines (start route, provider, Supabase callback, our callback); per environment (production, Vercel preview, local) the Supabase Site URL and Redirect URLs entries, the Google Cloud authorized redirect URI (the Supabase callback only), the consent screen publishing status, the X app User authentication settings (OAuth 2.0, Web App, callback, Request email from users ON), `external_x_email_optional` ("Allow users without an email") ON and what happens when it is off, `NEXT_PUBLIC_SITE_URL` per environment, the email rate limit note; the X log-in-first caveat and the "Something went wrong after consent" report with the external-thread dates; the X credit balance note; the Google two-step "Google prompt" delivered to the Gmail or Google app note and what the visitor sees; the in-app browser table (what is detected, what is not: Gmail's own tab); how to read failures (the login error codes and what each means, Supabase Auth logs filter, the `ref` to Vercel log line); the device checks that remain pending-user as a table to fill (device, OS, browser, result, date). Link, do not copy, the research URLs. Every setting is marked as a check by the owner; the doc states that the code never writes to a hosted system.</action>
  <verify>
    <automated>rg -n "sb_secret_|sb_publishable_|eyJ[A-Za-z0-9_-]{10,}|apps\.googleusercontent\.com|xpfoidcvbwmpbwodjvqb" docs/auth/oauth.md; rg -c "Redirect URL|Authorized redirect|Request email|external_x_email_optional|log in to x.com|Google prompt" docs/auth/oauth.md</automated>
  </verify>
  <done>The first rg prints nothing, the second reports at least six matching lines, and a reader can complete every dashboard check without asking a question.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Browser to /auth/start | Untrusted provider path segment, `next` query and User-Agent header cross into a server redirect and a cookie write |
| Identity provider via Supabase to /auth/callback | Untrusted query parameters (`code`, `error`, `error_code`, `error_description`, `provider`, `next`) |
| Server to Supabase | The PKCE exchange; the verifier and code are secrets |
| Server to log sink | Only redacted metadata may cross |
| Page to clipboard and `intent:` link | Notice builds links from our own origin |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-54-01 | Tampering | `next` redirect (open redirect, login CSRF to an attacker URL) | high | mitigate | `safeNext` on start and callback; tests with `//evil.example`, `/\evil`, absolute URLs; `next` is encoded into `redirect_to` |
| T-54-02 | Tampering | Provider path segment | medium | mitigate | Allow-list google and x; anything else 404 before any Supabase call; `provider` in the callback is ignored unless allow-listed |
| T-54-03 | Information disclosure | Logs and URLs leak a code, verifier, token or the full callback URL | high | mitigate | authLog fields are fixed metadata; tests scan captured log arguments for the code, verifier and challenge; Supabase error messages never go into /login URLs |
| T-54-04 | Information disclosure | A CDN caches the start or callback response with its Set-Cookie | high | mitigate | `Cache-Control: private, no-store` plus the headers from `setAll` (Task 2) on every response of both routes |
| T-54-05 | Spoofing | Login CSRF: a third party links a visitor to /auth/start | low | accept | PKCE binds the flow to the visitor's own browser and the visitor must still authenticate with the provider; nothing is signed in by the link alone |
| T-54-06 | Tampering | Code replay or double exchange | medium | mitigate | Single exchange; auth-js clears the verifier after every attempt; duplicate delivery finds the user already signed in or ends in interrupted_flow |
| T-54-07 | Denial of service | Prefetch or a bot hits the start route and overwrites the verifier of a real flow | medium | mitigate | Plain anchors (no `next/link` prefetch), /auth/ already disallowed in robots, busy lock blocks overlapping starts; the start route is cheap and unauthenticated by design |
| T-54-08 | Tampering | Spoofed or misdetected User-Agent | low | accept | The user agent only chooses between the keys and the notice on the client, with a Show the keys anyway override; the server never decides on it, and Google enforces its own embedded-webview block |
| T-54-09 | Tampering | Notice builds an `intent:` or clipboard payload from the page | low | mitigate | Built only from `window.location.origin` over https with `encodeURIComponent` on every part; null otherwise; React escapes the rest |
| T-54-10 | Elevation of privilege | Email-less X account merged into an existing account by email | medium | mitigate | No email, no auto link (GoTrue links only on verified emails); profile keyed on `user.id`; `linkIdentity` stays off and deferred |
| T-54-11 | Repudiation | A failed sign-in cannot be traced | low | mitigate | The `ref` in the /login URL equals the ref in the authLog line |
</threat_model>

<verification>
Run once after all tasks land (phase 53 must be merged; run Playwright from a private snapshot on a free port on the shared machine):
- `npx tsc --noEmit`
- `npx vitest run lib/auth/oauth app/auth lib/supabase lib/members-identity.test.ts`
- `npm run lint`
- `E2E_PORT=<free port> E2E_FAKE_SUPABASE_PORT=<free port> npm run test:e2e -- e2e/auth-oauth.spec.ts` (and `e2e/login.spec.ts` from 53-02 to prove the baseline still holds; if it queries the Google or X key by button role, report a CORE-DELTA)
- `rg -n "mailto|signInWithOtp|emailRedirectTo" components/auth/AuthKeys.tsx components/auth/oauth lib/auth/oauth app/auth/start app/auth/callback` prints nothing
- `rg -n "signInWithOAuth" app components lib --glob "!*.test.ts"` prints only app/auth/start/[provider]/route.ts
- `rg -n "skipBrowserRedirect:|skip_http_redirect" app lib components --glob "!*.test.ts"` prints nothing
- `rg -n "api[_-]?key|secret|token" docs/auth/oauth.md` shows names only, no values

Not verifiable here and recorded as pending-user in the summary: the owner dashboard checks and the device checks listed in the CONTEXT.
</verification>

<success_criteria>
AOA-01 through AOA-06 are met in code, tests and docs: Google and X start on the server with PKCE through same-tab anchors that work without JavaScript, no email path exists in either flow, the callback maps every provider and Supabase error parameter to a code with a message and next action and exchanges once, a known in-app browser gets the notice (dismissible) and unknown agents are never blocked, an email-less X account signs in and shows its handle, and the owner checklist names every Supabase, Google Cloud and X setting. The Gmail and X mobile symptoms stay hypotheses until the pending-user device checks are recorded.
</success_criteria>

<output>
Create `.planning/phases/aimee-54-google-x-mobile-signin/aimee-54-01-SUMMARY.md` when done, with the command results, any CORE-DELTA, and the pending-user checks.
</output>
