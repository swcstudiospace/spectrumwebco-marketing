---
phase: aimee-54-google-x-mobile-signin
status: NO_OPEN_CODE_THREATS_OWNER_CHECKS_PENDING
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-10-28
---

# Phase 54 Security Audit: Google and X sign-in on mobile

**Verdict:** no threat is open in code. One mitigation depends on hosted behaviour that nobody has tested (T-54-10, see [Not verified](#not-verified)); every other row is closed or accepted by code and a test that this scribe read.
**ASVS level:** 1. **block_on:** high. **threats_open:** 0 (code). **Owner checks open:** 2 (the SEC-05 hosted check and the `NEXT_PUBLIC_SITE_URL` value).
**Disposition of the 11 registered threats:** 8 closed (T-54-01, 02, 03, 04, 06, 07 with a residual, 09, 11), 2 accepted by design at low severity (T-54-05, T-54-08), 1 mitigated in code with its hosted half unverified (T-54-10).
**Scope:** T-54-01 through T-54-11 from `aimee-54-01-PLAN.md` `<threat_model>`, re-read against the final tree at the end of the branch (`feat/auth-mobile-login`, base `914669a`), plus REV-S (`/tmp/swc-auth/review-security.md`, SEC-xx), REV-C and REV-M findings that touch the same files. This document is written by the phase scribe from those sources and from the code; it is **not** an independent audit pass, and no tool, build, test or live request was run to produce it.
**Files:** `app/auth/start/[provider]/route.ts`, `app/auth/callback/route.ts`, `proxy.ts`, `lib/supabase/server.ts`, `lib/http.ts`, `lib/login-entry.ts`, `lib/members.ts`, `lib/auth/oauth/{start,errors,notice,codes,messages}.ts`, `lib/auth/core/{log,errors}.ts`, `components/auth/AuthKeys.tsx`, `components/auth/oauth/InAppBrowserNotice.tsx`, `docs/auth/oauth.md`.

## Trust boundary

**Assets:** the PKCE code verifier (a cookie on the visitor's browser) and the one-time authorization `code` (together they mint a session); the session cookies; the integrity of the redirect target; the member profile row keyed on `user.id`; the log stream (must stay free of credentials); the visitor's trust that a failure message is ours and honest.

**Entry points:**

| Entry | Untrusted input | Code |
| --- | --- | --- |
| `GET /auth/start/[provider]` | path segment `provider`, query `next`, request headers (User-Agent, Host) | `app/auth/start/[provider]/route.ts:16` |
| `GET /auth/callback` | query `code`, `error`, `error_code`, `error_description`, `provider`, `next`; the verifier cookie | `app/auth/callback/route.ts:21` |
| `proxy.ts` (matcher includes `/auth/:path*`) | request cookies; writes session cookies on refresh | `proxy.ts:6-31` |
| `serverSupabase(sink)` | cookie reads and writes through `next/headers`; headers handed over by `@supabase/ssr` | `lib/supabase/server.ts:8-23` |
| In-app browser notice (client) | `navigator.userAgent`; `window.location.origin`; the page's own `next` | `components/auth/AuthKeys.tsx:74-75`, `components/auth/oauth/InAppBrowserNotice.tsx:19-20` |
| Return hint and pending record (client) | the `auth.flow.v1` record written by the same page (`localStorage`, then `sessionStorage`, then memory; `lib/auth/core/pending.ts:96-101`): method, phase, `returnTo`, no secret | `components/auth/AuthKeys.tsx:86-89`, `:114-115` |

**Trust crossings:** browser to our server (all of the above); our server to Supabase (the PKCE exchange, the authorize URL build); the identity provider to Supabase to our callback (everything in the callback query is attacker-influenced, including `error_description`); our server to the log sink (only redacted, closed-key metadata may cross).

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| T-54-01 | Tampering: `next` open redirect and login CSRF to an attacker URL | high | mitigate | CLOSED | **Validation:** `safeNext` on start (`start/route.ts:20`) and callback (`callback/route.ts:23`) over `safeReturnPath` (`lib/login-entry.ts:38-50`: rejects empty or over 512 characters, anything not starting `/`, `//`, any backslash or whitespace, control characters, then re-checks after `decodeURIComponent` and resolves against a probe origin). **Re-rooting:** the redirect is `${base}${next}` (`callback/route.ts:56`), so a value starting with `/` cannot change the host; on failure `next` is `encodeURIComponent`ed into `/login` (`lib/auth/oauth/errors.ts:58-60`) and into `redirect_to` (`lib/auth/oauth/start.ts:13-15`). **Tests:** `start/route.test.ts:68` (unsafe `next` falls back to `/account`), `callback/route.test.ts:82` (ignores an unsafe `next`), `lib/auth/oauth/start.test.ts:15` (round trip of `&`, `#`, space, `%2F`), `e2e/auth-oauth.spec.ts` (`next` preserved on every return). **Reviewer:** REV-S checklist item 1 walked `//host`, `/\host`, `/%5chost`, `/%2f/host`, `/%09/host`, `javascript:x`, `http://x`, 513 characters, bad percent-encoding. **Base:** `origin(request)` is `NEXT_PUBLIC_SITE_URL` or the request URL origin (`lib/http.ts:17-19`); GoTrue re-validates `redirectTo` against its allow-list and falls back to the Site URL. |
| T-54-02 | Tampering: provider path segment and the `provider` callback parameter | medium | mitigate | CLOSED | **Allow-list:** `isOAuthProvider` accepts exactly `google` and `x` (`lib/auth/oauth/start.ts:3-5`). An unknown provider answers 404 with no body and no log, before cookies or Supabase (`start/route.ts:18`; test `route.test.ts:75`; `start.test.ts:7` rejects `""`, `GOOGLE`, `facebook`, `x/`, `google `). **Callback:** `readCallbackParams` nulls any `provider` that is not allow-listed (`lib/auth/oauth/errors.ts:29`), so the log `method` and the lookup only ever see a known provider (test `callback/route.test.ts:160`). **E2E:** the start route answers 404 for another provider. |
| T-54-03 | Information disclosure: logs and URLs leak a code, verifier, token or the callback URL | high | mitigate | CLOSED | **Closed log shape:** `authLog` copies only `event`, `method`, `outcome`, `code`, `uaClass`, `ref`, `status`, `note` and runs every string through the redactor (`lib/auth/core/log.ts:67-80`); neither route passes `note`. **Nothing from the query is logged:** the callback's log calls carry `method`, `outcome`, `code`, `uaClass`, `ref`, `status` only (`callback/route.ts:37`, `:55`). **No provider message in URLs:** `loginRedirect` carries `failed.code`, `failed.ref` and the encoded `next` only (`lib/auth/oauth/errors.ts:58-60`); `failure()` never takes the raw description (`errors.test.ts`: "never carries the raw error description into the failure"). **Reflection:** `/login?error=` accepts only a known code or the legacy `confirm`, and `ref` only `^[a-z0-9]{6,16}$` (`lib/auth/core/errors.ts:132-139`, `log.ts:13`), so a crafted link can show one of the fixed messages and a chosen 6-16 character token, not text. **Tests:** `callback/route.test.ts:173` (a code, a JWT-shaped description and an email address never reach the log), `start/route.test.ts:118` (the log carries the visitor's `ref` and neither the `code_challenge` nor any cookie value), `e2e/auth-oauth.spec.ts` ("the callback never echoes the code or the provider's description"). **Reviewer:** REV-S checklist item 3 CLEAN. |
| T-54-04 | Information disclosure: a CDN caches a start or callback response that carries Set-Cookie | high | mitigate | CLOSED | **Routes:** every response of both routes sets `Cache-Control: private, no-store` (`start/route.ts:11`, `:18`, `:28`; `callback/route.ts:10`, `:33`) after copying the sink headers (`start/route.ts:27`, `callback/route.ts:32`). **Library headers:** `serverSupabase(responseHeaders)` sets each header `@supabase/ssr` hands to `setAll` (`Cache-Control: private, no-cache, no-store, must-revalidate, max-age=0`, `Expires: 0`, `Pragma: no-cache`) on the sink before it writes cookies, and still does when the cookie store refuses the write (`lib/supabase/server.ts:13-20`). **Proxy (SEC-13, fixed in `da4e80c`):** `proxy.ts:21` now sets those headers on the response it rebuilds on a refresh; the matcher covers `/auth/:path*` (`proxy.ts:30`). **Tests:** `server.test.ts:30,40,47,62`, `proxy.test.ts:31,40`, `start/route.test.ts:55`, `callback/route.test.ts:146` (no-store on every outcome) and `:150` (the Supabase headers reach the response). **Residual:** whether Vercel would have cached a cookie-setting response without the header was never established [UNVERIFIED by REV-S]; the header makes that moot. |
| T-54-05 | Spoofing: login CSRF, a third party links a visitor to `/auth/start` | low | accept | ACCEPTED | PKCE binds the flow to the browser that started it: the returned code can only be exchanged with that browser's verifier (`callback/route.ts:47`), and the visitor must still authenticate with the provider, so a link alone signs nobody in (REV-S checklist item 2). A forced start overwrites the single `-code-verifier` cookie and yields an `interrupted_flow` message: a nuisance, not a takeover. |
| T-54-06 | Tampering: code replay or double exchange | medium | mitigate | CLOSED | **Single exchange:** the callback calls `exchangeCodeForSession` once (`callback/route.ts:47`); codes are single use at GoTrue and auth-js drops the verifier after every attempt. **Duplicate delivery:** the `getUser()` fallback runs only for `flow_state_not_found` and `pkce_code_verifier_not_found` (`:11`, `:51`). That narrowing is **COR-04**, fixed in `5b4fa93`; before it, any failed exchange with someone signed in was reported as success (a shared phone or an in-app browser handing over could land member A on `/account` believing B had signed in). **Tests:** `callback/route.test.ts:68` (once), `:95`, `:103` (duplicate delivery is a success), `:109` (four other refusals with a signed-in user end on `/login` with no `getUser` and no `ensureMember`). |
| T-54-07 | Denial of service: a prefetch or bot hits the start route and overwrites the verifier of a real flow | medium | mitigate | CLOSED with residual | **Plain anchors:** the keys are `<a>`, never `next/link`, so nothing prefetches the start route (`components/auth/AuthKeys.tsx:145`). **Not crawlable:** `app/robots.ts:4` disallows `/auth/`. **Busy lock:** `starting` blocks overlapping starts and the second click is `preventDefault`ed (`AuthKeys.tsx:104-108`); a modifier-key or non-primary click does not set busy (`:109`). **Bounded cookies:** auth-js caps concurrent verifier slots at 5 (REV-S, `auth-js/src/lib/constants.ts:56`). **Residual (accepted by design, plan wording):** the start route is cheap and unauthenticated and has no rate limiter; any client can start flows and overwrite its own verifier, and a third party can make a visitor's browser do so (T-54-05). |
| T-54-08 | Tampering: a spoofed or misdetected User-Agent | low | accept | ACCEPTED | The user agent only chooses, client-side, between the Google and X keys and the notice (`AuthKeys.tsx:74-75`, `:99-100`), and the override "Show the keys anyway" shows the keys regardless. An unknown or empty agent is never blocked. **Server:** the start route reads the user agent for the `uaClass` log field only (`start/route.ts:23`; this differs from the plan text, which said the route would not look at it) and makes no decision on it; `route.test.ts:110` sends an Instagram iOS, a Facebook Android and an empty agent and expects `302` for each. Google enforces its own embedded-webview block (`disallowed_useragent`) regardless of what we do. |
| T-54-09 | Tampering: the notice builds an `intent:` or clipboard payload from the page | low | mitigate | CLOSED | **Clipboard:** the payload is `handoffUrl(window.location.origin, next)` = origin + `/login?next=<encoded>` only (`lib/auth/oauth/notice.ts:1-3`, `InAppBrowserNotice.tsx:19`, `:25`): no code, token or error parameter. **Intent:** `androidChromeIntent` returns null unless the URL parses and is `https:` (`notice.ts:16`), escapes `;` in the path and query (`:6`, `:17`) and `encodeURIComponent`s the fallback URL (`:18`); the anchor only renders on Android (`InAppBrowserNotice.tsx:20`). **Sinks:** React escapes every other string; no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `window.open`, `postMessage` or `target=` in `components/auth lib/auth app/login app/auth app/api/auth` (REV-S checklist item 7). **Tests:** `lib/auth/oauth/notice.test.ts` (4: encoding, Chrome intent with https fallback, null for non-https, semicolon escaping); `e2e/auth-oauth.spec.ts:323-324` pins the intent shape. |
| T-54-10 | Elevation of privilege: an email-less X account merged into an existing account by email | medium | mitigate | MITIGATED IN CODE, hosted behaviour unverified | **No email, no welcome mail, no auto link:** an X user with no confirmed email has `user.email` undefined; `ensureMember` keys on `user.id` with `onConflict: "id", ignoreDuplicates: true` (`lib/members.ts:70`) and mails only `if (created && user.email)` (`:73`). **Label only:** `identityLabel` returns `@<preferred_username or user_name>` after email and phone (`lib/members.ts:41-46`); nothing authorizes on the handle, and it is rendered only on the member's own account page (REV-S item 10). **`linkIdentity` is never called** and `security_manual_linking_enabled` is off. **Docs corrected (SEC-05, `da4e80c`):** Supabase links identities that share a verified email automatically, independent of that flag; GoTrue's X provider uses only `confirmed_email` and stores it verified (`internal/api/provider/x.go`, read from source). **Tests:** `callback/route.test.ts:88` (an X user with no email succeeds and `ensureMember` receives it), `lib/members-identity.test.ts` (6). **Not verified:** that an unconfirmed email typed into an X profile cannot link into an existing member was read from GoTrue source and never tested live; owner-checklist item 15 is the check. |
| T-54-11 | Repudiation: a failed sign-in cannot be traced | low | mitigate | CLOSED | The `ref` in `/login?error=<code>&ref=<id>` is the `ref` in the `authLog` line: `refuse` logs `failed.ref` and puts the same value in the redirect on both routes (`start/route.ts:31-34`, `callback/route.ts:36-39`). Tested at `start/route.test.ts:118` and `callback/route.test.ts:168`. `docs/auth/oauth.md` "Reading failures" says how to trace it through Vercel function logs (`"scope":"auth"`) and Supabase Auth logs. |

## Review findings against the same boundary

| Finding | Severity | Component | Disposition | Status |
| --- | --- | --- | --- | --- |
| SEC-13 | low | `proxy.ts` dropped the no-store headers | Fixed `da4e80c`; `lib/supabase/proxy.test.ts` | CLOSED |
| COR-04 | minor | callback treated any failed exchange as success if someone was signed in | Fixed `5b4fa93`; `callback/route.test.ts:109` | CLOSED |
| COR-02 | minor | expired email links showed "same browser" or SMS copy | Fixed `5b4fa93`; `callback/route.test.ts:122` | CLOSED |
| COR-03 | minor | `redirectTo` from `origin(request)`: an inherited `NEXT_PUBLIC_SITE_URL` sends local and preview sign-in to production, where the host-only verifier does not exist (ends as `interrupted_flow`; a failure of availability, not a leak) | Documented only (`.env.example`, `oauth.md`) | ACCEPTED, owner check pending |
| SEC-08 | low | cookie attributes are the `@supabase/ssr` defaults (400-day `maxAge`, `HttpOnly=false`, no `Secure`; the app sets no HSTS) | Accepted, in `architecture.md` | ACCEPTED |
| SEC-09 | low | email-link login CSRF through `/auth/confirm` (pre-existing, not a phase 54 route) | Accepted, in `architecture.md` | ACCEPTED |
| SEC-05 | low | identity-linking statement wrong; X unconfirmed-email behaviour unverified | Docs fixed `da4e80c`; hosted check open | DOCS CLOSED, owner check open |
| MOB-08 | medium-low | notice wording and the Android intent may not work in the apps that need them | Changed `13e9397`; no device | Usability, not a security finding; see REVIEW |

## Security-review checklist (REV-S section D), items that apply

| # | Item | Result | Basis for this phase |
| --- | --- | --- | --- |
| 1 | Open redirect and parameter tampering | CLEAN | T-54-01, T-54-02. `provider` is checked against a closed list on both routes; `redirect_to` is not an app parameter; `next` is encoded into the callback URL given to Supabase. |
| 2 | CSRF and login CSRF | CLEAN for this surface | T-54-05. The start route only builds a URL locally and writes a verifier cookie; an attacker's code fails in the victim's browser. SEC-09 is pre-existing and outside the routes. |
| 3 | PKCE cookie, fixation, replay, error reflection | CLEAN (SEC-08 notes attributes) | T-54-03, T-54-04, T-54-06. No pre-login session identifier exists, so there is nothing to fixate; the session cookie is created only at exchange. |
| 7 | Deep links, clipboard, injection sinks, Turnstile, CSP | CLEAN for this phase's files | T-54-09. Turnstile is phase 56. No CSP exists in the repository; one would need nonces or hashes for Next's inline bootstrap (REV-S item 7). |

Other REV-S items (4, 5, 6, 8, 9, 10, 11, 12) belong to other phases' boundaries; item 10 is quoted under T-54-10 for the email-less X account.

## Open (blocking: severity at or above block_on)

None.

## Open (non-blocking: severity below block_on)

| Item | Severity | Owner | Note |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` value per environment (COR-03) | low | owner (Vercel) | Must equal the production host in production and be unset on previews and local; confirm in Vercel. `oauth.md` "Vercel". |
| Unconfirmed X email check (SEC-05 / owner-checklist item 15) | low | owner (hosted test) | One test account; sign in with X; confirm a separate member and no new identity on the existing one. Until run, T-54-10's hosted half rests on a source reading. |
| No rate limit on `/auth/start/[provider]` | low | accepted by the plan | Cheap and unauthenticated by design; see T-54-07. |

## Accepted Risks

| ID | Risk | Severity | Rationale | Accepted by |
| --- | --- | --- | --- | --- |
| T-54-05 | A third party can link a visitor to `/auth/start` and overwrite the visitor's verifier | low | PKCE binds the flow; nothing is signed in by the link; result is an `interrupted_flow` message | Phase plan; the owner by merging the branch |
| T-54-08 | A spoofed or wrong user agent shows or hides the notice | low | Advice only, with an override; the server never decides on it; Google enforces its own block | Phase plan; the owner by merging the branch |
| SEC-08 | Library-default cookie attributes (400-day verifier, `HttpOnly=false`, no `Secure`, no app HSTS) | low | Needs another bug (XSS or an http first hop) to matter; the browser client must read the cookie; Supabase default | REV-S section C ("accepted residual risk"); recorded in `docs/auth/architecture.md`; the Vercel HSTS value cited there was **not verified** by the scribe or by REV-S |
| SEC-09 | Email-link login CSRF via `/auth/confirm` | low | A PKCE-bound email link would break opening the mail on another device; standard Supabase trade-off | REV-S section C; `architecture.md`; pre-existing |
| COR-03 | A copied `.env.example` or an inheriting preview sends the OAuth return to production and the sign-in ends as interrupted | low | Availability only, and now documented where it bites | Owner (the value in Vercel) |

"Accepted by" for rows that name the owner reflects the review's and the plan's classification and the decision to merge; nothing in the sources records an explicit sign-off by the owner.

## Not verified

- **Nothing was tested on a phone.** Every statement about Gmail, the Gmail app, Google's 2-step Google prompt, Gmail's own tab, in-app browsers, the Android `intent:` handoff and the X app is from code, documentation, vendor threads or an emulated Chromium run. This includes the owner's Gmail report: no code path in this phase can open Gmail, but the actual cause is unproven (see `aimee-54-01-SUMMARY.md`).
- **The live Google and X legs.** Every e2e run used the fake Supabase and its fake identity-provider page; no request went to accounts.google.com, x.com or Supabase.
- **The X caveats are external.** x.com's logged-out 404, "Something went wrong" after consent, the Android X app capturing the authorize link, and the pay-per-usage balance depend on X, not on our code. None of them is a security finding.
- **Vercel behaviour:** that the Host header only reaches the project's own domains, that Vercel does not cache a cookie-setting response, that it adds HSTS (the value in `architecture.md` came from the orchestrator's brief), and how `request.url` is built on Vercel versus `next start`.
- **GoTrue behaviour from source or documentation, not a live test:** how an unconfirmed X email is stored, automatic identity linking by verified email, and that `redirect_to` outside the allow-list falls back to the Site URL.
- **RLS on `site_profiles`** was not readable by REV-S; the code relies on it.
- **The hosted dashboards** (Supabase, Google Cloud, X Developer Portal, Vercel) were read only through the public settings and the Management API in earlier research; nothing was written, and no setting in `docs/auth/oauth.md` was confirmed by the owner.
- **No test was run by this scribe**; test names and counts are read from files and from the implementers' reports.

---

_Audited: 2026-10-28_
_Basis: planning threat model, REV-S, REV-C, REV-M, implementer reports and a read of the final code_
_ASVS Level: 1_
