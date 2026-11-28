---
phase: aimee-54-google-x-mobile-signin
status: NO_OPEN_CODE_THREATS_OWNER_CHECKS_PENDING
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-11-26
---

# Phase 54 Security Audit: Google and X sign-in on mobile

**Verdict:** SECURED (code). No threat is open in code at HEAD. One mitigation depends on hosted behaviour that nobody has tested (T-54-10, see [Not verified](#not-verified)); every other row is closed or accepted by code re-read at HEAD on 2026-11-26.
**ASVS level:** 1. **block_on:** high. **threats_open:** 0 (code). **Owner checks open:** 2 (the SEC-05 hosted check and the `NEXT_PUBLIC_SITE_URL` value).
**Disposition of the 11 registered threats:** 8 closed (T-54-01, 02, 03, 04, 06, 07 with a residual, 09, 11), 2 accepted by design at low severity (T-54-05, T-54-08), 1 mitigated in code with its hosted half unverified (T-54-10).
**Scope:** T-54-01 through T-54-11 from `aimee-54-01-PLAN.md` `<threat_model>`, re-verified against the code at HEAD on 2026-11-26, plus REV-S (SEC-xx), REV-C and REV-M findings that touch the same files.
**Method:** retro secure-phase verification (read-only). Each mitigation was located by grep/read in the cited file at HEAD; accepted risks were checked against the Accepted Risks log below. No implementation file was modified. No test, build or live request was run to produce this refresh; test files are cited by path from the earlier phase evidence, not re-executed here. No OAuth provider (Google, X, Supabase) was contacted.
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
| T-54-01 | Tampering: `next` open redirect and login CSRF to an attacker URL | high | mitigate | CLOSED | `safeNext` on start (`app/auth/start/[provider]/route.ts:20`) and callback (`app/auth/callback/route.ts:23`) over `safeReturnPath` (`lib/login-entry.ts:38-50`: rejects empty or over 512 characters, anything not starting `/`, `//`, any backslash or whitespace, control characters, then re-checks after `decodeURIComponent` and resolves against a probe origin). Redirect is `${base}${next}` (`callback/route.ts:56`), so a value starting with `/` cannot change the host; on failure `next` is `encodeURIComponent`ed into `/login` (`lib/auth/oauth/errors.ts:58-60`) and into `redirect_to` (`lib/auth/oauth/start.ts:13-15`). |
| T-54-02 | Tampering: provider path segment and the `provider` callback parameter | medium | mitigate | CLOSED | `isOAuthProvider` accepts exactly `google` and `x` (`lib/auth/oauth/start.ts:3-5`). Unknown provider answers 404 with no body and no log, before cookies or Supabase (`start/route.ts:18`). Callback `readCallbackParams` nulls any `provider` not allow-listed (`lib/auth/oauth/errors.ts:29`), so log `method` and lookup only see a known provider. |
| T-54-03 | Information disclosure: logs and URLs leak a code, verifier, token or the callback URL | high | mitigate | CLOSED | Closed log shape: `authLog` copies only `event`, `method`, `outcome`, `code`, `uaClass`, `ref`, `status`, `note` and redacts every string (`lib/auth/core/log.ts:42`, `:67`, `:72`); neither route passes `note`. Callback log calls carry `method`, `outcome`, `code`, `uaClass`, `ref`, `status` only (`callback/route.ts:37`, `:55`). `loginRedirect` carries `failed.code`, `failed.ref`, encoded `next` only (`errors.ts:58-60`); Supabase error messages never enter `/login` URLs. |
| T-54-04 | Information disclosure: a CDN caches a start or callback response that carries Set-Cookie | high | mitigate | CLOSED | Every response of both routes sets `Cache-Control: private, no-store` (`start/route.ts:11`, `:18`, `:28`; `callback/route.ts:10`, `:33`) after copying sink headers from `serverSupabase` (`start/route.ts:27`, `callback/route.ts:32`). `proxy.ts:21` forwards `@supabase/ssr` headers on refresh responses. `lib/supabase/server.ts:8-23` forwards whatever `@supabase/ssr` hands to `setAll`. HEAD correction: the route-level `NO_STORE` is the guarantee; do not rely on a library-supplied Cache-Control value. |
| T-54-05 | Spoofing: login CSRF, a third party links a visitor to `/auth/start` | low | accept | ACCEPTED | PKCE binds the flow to the browser that started it: the code can only be exchanged with that browser's verifier (`callback/route.ts:47`), and the visitor must still authenticate with the provider, so a link alone signs nobody in. A forced start overwrites the `-code-verifier` cookie and yields `interrupted_flow`. Logged in Accepted Risks. |
| T-54-06 | Tampering: code replay or double exchange | medium | mitigate | CLOSED | Single exchange: one `exchangeCodeForSession(code)` call (`callback/route.ts:47`); auth-js clears the verifier after the attempt. Duplicate delivery (`flow_state_not_found`, `pkce_code_verifier_not_found`) falls back to `getUser()` only (`callback/route.ts:49-51`); any other failure is reported even if signed in. |
| T-54-07 | Denial of service: prefetch or a bot hits the start route and overwrites the verifier | medium | mitigate | CLOSED | Plain same-tab anchors via `startHref` (`components/auth/AuthKeys.tsx:149`; `lib/auth/oauth/start.ts`), no `next/link` prefetch; `/auth/` disallowed in `app/robots.ts:4`; `locked` blocks overlapping starts (`AuthKeys.tsx:103-115`). Route is cheap and unauthenticated by design (accepted residual; see Accepted Risks). |
| T-54-08 | Tampering: spoofed or misdetected User-Agent | low | accept | ACCEPTED | The user agent only chooses between keys and notice on the client (`AuthKeys.tsx:74-75`, `noticeShown`), with a Show the keys anyway override (`InAppBrowserNotice.tsx` override button). Server reads UA for the log class only (`start/route.ts:22`); never gates. Logged in Accepted Risks. |
| T-54-09 | Tampering: notice builds an `intent:` or clipboard payload from the page | low | mitigate | CLOSED | `androidChromeIntent` only for `https:` with `encodeURIComponent` on the fallback URL and `;` escaping (`lib/auth/oauth/notice.ts:1`, `:6`, `:9-17`); null otherwise. `handoffUrl` is built from `window.location.origin` + `safeNext` (`InAppBrowserNotice.tsx:17-18`). React escapes the rest. |
| T-54-10 | Elevation of privilege: email-less X account merged into an existing account by email | medium | mitigate | CLOSED (code) / hosted half open | No email code path in the Google/X lane: `signInWithOAuth` appears only in `app/auth/start/[provider]/route.ts`; no `linkIdentity` call exists in `app`/`lib`/`components` at HEAD (grep confirms). Profile keyed on `user.id` (`lib/members.ts:63-81`; `ensureMember` upsert `onConflict: id`). GoTrue links identities only on verified emails (source reading, not live-tested). Owner hosted check remains open (see Not verified). |
| T-54-11 | Repudiation: a failed sign-in cannot be traced | low | mitigate | CLOSED | The `ref` in the `/login` URL equals the `ref` in the `authLog` line: `loginRedirect(base, failed, next)` carries `failed.ref` (`errors.ts:58-60`); both routes log the same `failed.ref` (`start/route.ts:32`; `callback/route.ts:37`). |

**Threat flags (SUMMARY `## Threat Flags`):** `aimee-54-01-SUMMARY.md` contains no `## Threat Flags` section and no unregistered attack surface was found at HEAD beyond the 11 registered threats. Unregistered flags: none.

## Review findings against the same boundary

| Finding | Severity | Component | Disposition | Status |
| --- | --- | --- | --- | --- |
| SEC-13 | low | `proxy.ts` dropped the no-store headers | Fixed `da4e80c`; `lib/supabase/proxy.test.ts` | CLOSED |
| COR-04 | minor | callback treated any failed exchange as success if someone was signed in | Fixed `5b4fa93`; `callback/route.test.ts:109` | CLOSED |
| COR-02 | minor | expired email links showed "same browser" or SMS copy | Fixed `5b4fa93`; `callback/route.test.ts:122` | CLOSED |
| COR-03 | minor | `redirectTo` from `origin(request)`: an inherited `NEXT_PUBLIC_SITE_URL` sends local and preview sign-in to production, where the host-only verifier does not exist (ends as `interrupted_flow`; availability, not a leak) | Documented only (`.env.example`, `oauth.md`) | ACCEPTED, owner check pending |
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
| 7 | Deep links, clipboard, injection sinks, Turnstile, CSP | CLEAN for this phase's files | T-54-09. Turnstile is phase 56. No CSP exists in the repository. |

Other REV-S items belong to other phases' boundaries; item 10 is quoted under T-54-10 for the email-less X account.

## Open (blocking: severity at or above block_on)

None. No high or critical threat is open in code, so `threats_open` is 0 under `block_on: high`.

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
| SEC-08 | Library-default cookie attributes (400-day verifier, `HttpOnly=false`, no `Secure`, no app HSTS) | low | Needs another bug (XSS or an http first hop) to matter; the browser client must read the cookie; Supabase default | REV-S section C ("accepted residual risk"); recorded in `docs/auth/architecture.md` |
| SEC-09 | Email-link login CSRF via `/auth/confirm` | low | A PKCE-bound email link would break opening the mail on another device; standard Supabase trade-off | REV-S section C; `architecture.md`; pre-existing |
| COR-03 | A copied `.env.example` or an inheriting preview sends the OAuth return to production and the sign-in ends as interrupted | low | Availability only, and now documented where it bites | Owner (the value in Vercel) |

"Accepted by" for rows that name the owner reflects the review's and the plan's classification and the decision to merge; nothing in the sources records an explicit sign-off by the owner.

## Not verified

- **Nothing was tested on a real phone.** Every statement about Gmail, the Gmail app, Google's 2-step Google prompt, Gmail's own tab, in-app browsers, the Android `intent:` handoff and the X app is from code, documentation, vendor threads or an emulated Chromium run. This includes the owner's Gmail report: no code path in this phase can open Gmail, but the actual cause is unproven (see `aimee-54-01-SUMMARY.md`). These real-phone Gmail/X checks are **external human checks — recorded, never pursued**: no OAuth provider contact was made to verify them.
- **The live Google and X legs.** Every e2e run used the fake Supabase and its fake identity-provider page; no request went to accounts.google.com, x.com or Supabase. This refresh likewise contacted no provider.
- **The X caveats are external.** x.com's logged-out 404, "Something went wrong" after consent, the Android X app capturing the authorize link, and the pay-per-usage balance depend on X, not on our code. None of them is a security finding.
- **Vercel behaviour:** that the Host header only reaches the project's own domains, that Vercel does not cache a cookie-setting response, that it adds HSTS, and how `request.url` is built on Vercel versus `next start`.
- **GoTrue behaviour from source or documentation, not a live test:** how an unconfirmed X email is stored, automatic identity linking by verified email, and that `redirect_to` outside the allow-list falls back to the Site URL.
- **RLS on `site_profiles`** was not readable by REV-S; the code relies on it.
- **The hosted dashboards** (Supabase, Google Cloud, X Developer Portal, Vercel) were read only through the public settings and the Management API in earlier research; nothing was written, and no setting in `docs/auth/oauth.md` was confirmed by the owner.
- **No test was run for this refresh**; test files are cited by path from the earlier phase evidence. This refresh re-reads the implementation at HEAD and does not re-execute the suite.

---

_Audited: 2026-11-26_
_Basis: planning threat model, REV-S, REV-C, REV-M, earlier implementer evidence, and an independent re-read of the implementation at HEAD (values above)_
_ASVS Level: 1_
