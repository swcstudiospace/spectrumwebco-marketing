---
phase: aimee-54-google-x-mobile-signin
reviewed: 2026-10-28T00:00:00Z
depth: deep
files_reviewed: 14
files_reviewed_list:
  - app/auth/start/[provider]/route.ts
  - app/auth/callback/route.ts
  - proxy.ts
  - lib/supabase/server.ts
  - lib/http.ts
  - lib/members.ts
  - lib/auth/oauth/start.ts
  - lib/auth/oauth/errors.ts
  - lib/auth/oauth/notice.ts
  - lib/auth/oauth/messages.ts
  - lib/auth/oauth/codes.ts
  - components/auth/AuthKeys.tsx
  - components/auth/oauth/InAppBrowserNotice.tsx
  - docs/auth/oauth.md
findings:
  critical: 0
  high: 0
  medium: 1
  low: 7
  total: 8
status: resolved_with_open_owner_items
---

# Phase 54: Code Review Report

**Reviewed:** 2026-10-28
**Depth:** deep
**Files Reviewed:** 14
**Status:** resolved in code; owner and device items remain open (below)

## Summary

Three read-only reviews covered the whole branch `feat/auth-mobile-login` (base `914669a`). None ran a build, a test or a server against a phone; REV-M drove a keyless production build in a snapshot with Chromium and iOS and Android user-agent strings, and nothing in any of them is a real-device result.

| Review | Report | Findings in total | Touching this phase |
| --- | --- | --- | --- |
| REV-S, security (SEC-xx) | `/tmp/swc-auth/review-security.md` | 0 critical, 0 high, 1 medium (conditional), 14 low or info | SEC-05, SEC-08, SEC-09, SEC-13; checklist items 1, 2, 3 and 7 |
| REV-C, correctness (COR-xx) | `/tmp/swc-auth/review-correctness.md` | 0 blockers, 1 major, the rest minor | COR-02, COR-03, COR-04 |
| REV-M, mobile (MOB-xx, Q1-Q10) | `/tmp/swc-auth/review-mobile.md` | 16 findings | MOB-08; Q5 (in-app notice) and Q6 (the Google flow on a phone) |

Headline from REV-S: no critical or high finding, and no sign-in path lets an attacker-controlled value reach a Location header, a Supabase `redirect_to`, a wallet deep link or a log line. Headline from REV-M, Q6: nothing in our Google path can open Gmail; the remaining causes are outside our code (see the Gmail note below). The phase 54 routes were reviewed with no finding rated above medium.

## Findings that touch phase 54

| Id | Review | Severity | Disposition | Verdict |
| --- | --- | --- | --- | --- |
| COR-02 | REV-C | minor | Fixed in `5b4fa93` | Closed, pinned |
| COR-03 | REV-C | minor | Documented in `5b4fa93`; code behaviour accepted | Open for owner (Vercel value) |
| COR-04 | REV-C | minor | Fixed in `5b4fa93` | Closed, pinned |
| MOB-08 | REV-M | medium-low | Changed in `13e9397`; no device | Closed in code, unverified on a device |
| SEC-05 | REV-S | low, partly unverified | Docs fixed in `da4e80c`; hosted check open | Docs closed; owner check open |
| SEC-08 | REV-S | low | Accepted residual risk, documented | Accepted |
| SEC-09 | REV-S | low, pre-existing | Accepted, outside this phase's routes | Accepted |
| SEC-13 | REV-S | low | Fixed in `da4e80c` | Closed, pinned |

### COR-02 (minor): email-link failures got the wrong copy

**Files:** `lib/auth/core/errors.ts` (`confirm` mapping), `lib/auth/oauth/errors.ts` (`callbackFailure` lookup), `lib/auth/oauth/codes.ts`. The route `app/auth/confirm/route.ts` is not a phase 54 file and was not changed.
**Evidence:** `/auth/confirm` redirects to `/login?error=confirm` on any failure, and `parseLoginFailure` mapped `confirm` to `interrupted_flow` ("It has to end in the same browser it started in"), which is false for an expired, reused or scanner-consumed token-hash link. For a Supabase-verify link, the callback receives `error=access_denied&error_code=otp_expired` with no `provider`; `otp_expired` was known only to the SMS lane, so the visitor read "That code has expired. Ask for a new one." with a "Send a new code" action.
**Disposition: fixed in `5b4fa93`.**
- `confirm` now maps to `callback_invalid` ("That sign-in link didn't check out. Start again from this page.").
- `callbackFailure` looks codes up with `params.provider ?? "email"` (the returned failure still names only the real provider, or no method), and `otp_expired: "callback_invalid"` is in the OAuth `supabaseCodes`.
- Pinned by `lib/auth/oauth/errors.test.ts` (two rows: "an expired or reused email link, which names no provider" and "an expired email link that names a provider"), `app/auth/callback/route.test.ts:122` ("reports an expired email link, which names no provider, as callback_invalid"), `lib/auth/core/errors.test.ts` (legacy values and `otp_expired` per method) and `e2e/login.spec.ts` (the `confirm` case now expects `authMessages.callback_invalid`).
**Side effect, accepted:** `otp_expired` is now in two lane tables (OAuth: `callback_invalid`, SMS: `otp_expired`), so it resolves to `unexpected` when no method is passed. Callers must pass a method; the old test that used `otp_expired` with method `wallet` now uses `sms_send_failed`.
**Not fixed, not this phase's file:** `/auth/confirm` still redirects to `/login?error=confirm` and writes no `ref` or log line (reported as a LANE-DELTA by the 57-02 docs work).

### COR-03 (minor): OAuth return URL depends on `origin(request)`

**Files:** `lib/http.ts:17-19`, `lib/auth/oauth/start.ts:13-15`, `app/auth/start/[provider]/route.ts:21`, `.env.example`.
**Evidence:** the browser used to build `redirectTo` from `window.location.origin`, so the verifier cookie host and the callback host always matched. Now `redirectTo` is `NEXT_PUBLIC_SITE_URL || new URL(request.url).origin`. Failing cases: (a) `cp .env.example .env.local` sets the variable to production, so local Google or X returns to production, where the host-only verifier cookie does not exist, and ends as `interrupted_flow`; (b) a Vercel preview that inherits the variable behaves the same; (c) [UNVERIFIED by the reviewer] off Vercel, `next start` builds `request.url` from the server hostname, which is why `e2e/support/login.ts` opens the app on `localhost`.
**Disposition: documented in `5b4fa93`; code unchanged.** `.env.example` has a comment above the valued `NEXT_PUBLIC_SITE_URL` line (production origin; unset for local runs and previews; the verifier cookie is host-only), and the Vercel section of `docs/auth/oauth.md` says the same. The reviewer's other suggestions (take the request origin only when the variable is unset; a doctor warning when it is set on a different host) were not built. Whether the variable is set in Vercel production is an owner check (owner-checklist and `oauth.md`, "Vercel"); the Vercel production secret list in `/tmp/swc-auth/facts.md` did not name it.
**Verdict:** a trap that is now written down, not a removed one. It is deterministic and only affects non-production hosts that inherit the variable.

### COR-04 (minor): a failed exchange was reported as success if anyone was signed in

**File:** `app/auth/callback/route.ts:49-52`.
**Evidence:** after a failed `exchangeCodeForSession` the route fell back to `getUser()` for every failure (`bad_oauth_state`, `flow_state_expired`, `provider_email_needs_verification`, `signup_disabled`), logged `success` and redirected to `next` with no message. Scenario: member A is signed in; B's provider link is opened in A's browser (a shared phone, an in-app browser handing over); A lands on `/account` believing B signed in.
**Disposition: fixed in `5b4fa93`.** The route now falls back only for `flow_state_not_found` and `pkce_code_verifier_not_found` (the duplicate-delivery shapes, `DUPLICATE_DELIVERY_CODES` at `:11`); any other failure goes to `refuse(fromSupabaseError(error, { method }))`.
**Pinned by** `app/auth/callback/route.test.ts:109` (loops `signup_disabled`, `bad_oauth_state`, `flow_state_expired`, `provider_email_needs_verification` with a signed-in user and expects the mapped `/login?error=...`, no `getUser` call, no `ensureMember`, and only `failure` outcomes in the log), `:95` (a duplicate delivery with a signed-in user is a success) and `:103` (a gone flow state is a duplicate delivery too).

### MOB-08 (medium-low): the notice is generic and the Android button may not work

**Files:** `components/auth/oauth/InAppBrowserNotice.tsx`, `lib/auth/oauth/notice.ts`, `lib/auth/oauth/messages.ts`.
**Evidence (all [UNVERIFIED] on every device):** Instagram and Facebook Android WebViews decide what to do with `intent:` links (some open Chrome, some do nothing); if Chrome is missing, `S.browser_fallback_url` reloads the same page in the WebView and nothing appears to happen; a visitor whose default is Samsung Internet or Firefox is forced to Chrome; menu labels differ per app ("Open in external browser", "Open in browser"), so "Open in Safari" or "Open in Chrome" will not match every app; Snapchat and TikTok on iOS may have no such item.
**Disposition: changed in `13e9397`** (reviewer's smallest fix). The steps now read "Choose Open in browser (it may read Safari, Chrome or external browser)" (per OS), and the notice adds "No such menu item? Tap Copy link, then paste the link into your browser." The intent button stays on Android over https; Copy link is the fallback.
**Verification:** by code and lint only. The implementer's screenshot did not scroll to the notice, so the new copy was not seen, and no test asserts the new wording; the intent shape is pinned by `e2e/auth-oauth.spec.ts:323-324` and `lib/auth/oauth/notice.test.ts`. Whether any real WebView honours the intent, and whether the wording matches a given app, needs a phone (REV-M device matrix row 4).
**Verdict:** the generic limits of the approach remain: the notice is advice, not a guarantee.

### SEC-05 (low, partly unverified): account linking statement

**Files:** `docs/auth/oauth.md` (and `docs/auth/architecture.md`, not this phase's file).
**Evidence:** the docs said linking is off so one person signing in two ways has two members. `security_manual_linking_enabled` controls only the `linkIdentity` API; GoTrue's automatic linking of identities that share a verified email is separate, so Google plus an email link for one address are probably one member. The risk the reviewer flagged for this phase: with `external_x_email_optional` on, if GoTrue marks an X email verified when X did not confirm it, an attacker who puts a victim's address on an X account could pre-create or link into the victim's member [UNVERIFIED against GoTrue source].
**Disposition:**
- **Docs fixed in `da4e80c`.** `oauth.md` now says Supabase links identities that share a verified email, that wallet and phone members have no email identity and are never merged with an email member, and that GoTrue's X provider uses only `confirmed_email` (read from GoTrue master per the recon report, not from a live test). The statement cites Supabase's identity-linking guide, which says linking is by the same email address and avoids linking to an unverified address; it does not literally use the phrase "verified email".
- **Hosted check open (owner).** Owner-checklist item 15: put an unconfirmed email on a test X account where that address already belongs to an email or Google member, sign in with X, and confirm a separate member was created and the existing member gained no X identity. Not run.
**Verdict:** the doc is corrected; the safety of unconfirmed X emails rests on a source reading, not a test.

### SEC-08 (low): cookie attributes are the library defaults

**Files:** `lib/supabase/server.ts`, `proxy.ts` (pass no `cookieOptions`).
**Evidence:** `@supabase/ssr` writes `path=/`, `SameSite=Lax`, `HttpOnly=false`, a 400-day `maxAge` and no `Secure`; the PKCE verifier inherits the 400-day lifetime. The app sets no `Strict-Transport-Security` in `next.config.ts`; whether Vercel adds one was [UNVERIFIED] by the reviewer.
**Disposition: accepted residual risk.** Impact needs another bug (XSS, or an http first hop without HSTS); the browser client must read the cookie; it is the documented Supabase default. Recorded in `docs/auth/architecture.md` ("Known limitations and accepted risks"), where the Vercel HSTS value is taken from the orchestrator's brief and **was not checked by the scribe**. Optional hardening not done: `cookieOptions: { secure: ... }` and an HSTS header.

### SEC-09 (low, pre-existing): email-link login CSRF through `/auth/confirm`

**Files:** `app/auth/confirm/route.ts`, `lib/auth-email.ts` (unchanged by this branch, not phase 54 files).
**Relevance to this phase:** the Google and X flow is PKCE-bound and does not have this weakness (REV-S checklist item 2): a third party can force a start, which overwrites the single verifier cookie and yields an `interrupted_flow` message, a nuisance and not a takeover.
**Disposition: accepted.** The token-hash link is deliberately not bound to the requesting browser (a PKCE-bound link would break opening the mail on another device). Recorded in `architecture.md`. Accept unless members enter sensitive data into their account.

### SEC-13 (low): `proxy.ts` dropped the no-store headers

**File:** `proxy.ts:16-22`. The matcher (`proxy.ts:30`) covers `/auth/:path*`, so `/auth/start/*` and `/auth/callback` pass through it.
**Evidence:** `setAll` ignored its second argument, though `node_modules/@supabase/ssr/src/types.ts:134-135` says middleware that refreshes cookies must send `Cache-Control: private, no-store`. A token refresh in the proxy wrote a session cookie on a response with no `Cache-Control`. Defence in depth: whether Vercel caches a response that sets cookies was [UNVERIFIED].
**Disposition: fixed in `da4e80c`.** `setAll(list, headers)` now sets each received header on the rebuilt response. Pinned by `lib/supabase/proxy.test.ts` (2 tests: the headers are sent with a cookie write; none are added when no cookie was written). The root `proxy.ts` is outside the vitest include globs, so the test lives under `lib/supabase` and imports `../../proxy`.

## REV-S threat checklist items that apply

| # | Item | Result | Notes |
| --- | --- | --- | --- |
| 1 | Open redirect and parameter tampering | CLEAN | `safeReturnPath` walked against `//host`, `/\host`, `/%5chost`, `/%2f/host`, `/%09/host`, `javascript:x`, `http://x`, 513 characters and bad percent-encoding. Every consumer re-roots on a fixed base (`${base}${next}`), `provider` is allow-listed on both routes, `next` is encoded inside `redirect_to` and GoTrue re-validates `redirectTo` against its list. (SEC-01 was the recovery route, a separate route.) |
| 2 | CSRF and login CSRF | CLEAN | `GET /auth/start/[provider]` only builds a URL locally (auth-js makes no network call on the server) and writes a verifier cookie; the returned code is bound to the browser that started it, so an attacker's code fails in the victim's browser. SEC-09 is pre-existing. |
| 3 | PKCE cookie, fixation, replay, error reflection | CLEAN | Writes go through `serverSupabase(sink)`; no-store headers reach both redirect responses; no pre-login session id exists; codes are single use and the verifier is dropped after any attempt; `/login?error=` accepts only a known code and `ref` only `^[a-z0-9]{6,16}$`, `error_description` is never copied (asserted by `e2e/auth-oauth.spec.ts`) and nothing from the query is logged. SEC-08 notes attributes. |
| 7 | Deep links, clipboard, injection sinks, Turnstile, CSP | CLEAN for this phase's files | The Copy link writes `handoffUrl(window.location.origin, next)` only (no code, token or error parameter); the Android intent has a fixed `/login` path, an encoded query, escaped `;` and refuses non-https; no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `window.open`, `postMessage` or `target=` in the searched directories. No CSP exists in the repository. |

## Self-review notes (implementers)

- **Callback precedence lives in `lib/auth/oauth/errors.ts`**, because core's `fromCallbackParams` tries `error_code` before `error` and GoTrue labels a Google cancel `access_denied` with `error_code=unexpected_failure`. The lane flagged this as the plan's "cannot be expressed through the tables" case; no core edit.
- **Return hint class is `.oauth-hint`**, not the plan's `.auth__hint`, to avoid a strict-mode collision with the wallet panel's selector.
- **Known limitation the lane reported:** a successful sign-in left the pending record for up to 10 minutes, so a sign-out and a fresh `/login` within that time would show the return hint once. Fixed by phase 57 in `f2cb0ef`.
- **Harness gap:** Next builds `request.url` on `localhost` whatever host the request used (verified with curl by the implementer), which broke the host-bound verifier cookie on the shared `127.0.0.1` baseURL; worked around in the spec, later centralised in `e2e/support/login.ts`.
- **Not verifiable by the lane:** the Gmail takeover, X's 404 for a visitor not logged in to x.com, the Google 2-step prompt, Gmail's own tab, WebView `intent:` behaviour and a true bfcache restore (headless Chromium has none; a synthetic `pageshow` with `persisted: true` stands in).
- **The final e2e spec was not re-run in full by its author** (52 of 54, then 4 tests re-run). Later runs: see Verification in `aimee-54-01-SUMMARY.md`.
- **Final e2e record:** `aimee-54-VERIFICATION.md` holds the final end-to-end results; the totals above are the lane's own, at the time.
- **A regression caught before merge:** the availability model read the hosted settings' `twitter: false` as decisive and would have greyed out the X key in production. Found while building the phase 57 doctor (the public settings do not list `x`), reported as a live defect and fixed in `46e4b51` with tests pinned to the literal hosted shape. REV-C confirmed the precedence is restored (`lib/auth/core/methods.ts`) and pinned.

## Reviewed, no finding

- **Gmail (REV-M Q6).** A search of `components`, `lib` and `app` finds `mailto:` only in the footer, legal pages, about and deck, and `intent:` only in the Android in-app notice (target `com.android.chrome`). The e2e `afterEach` asserts zero `POST /auth/v1/otp` on both OAuth paths. The honest remaining causes are outside our code: a Google 2-step Google prompt delivered to the Gmail or Google app (the Google return hint says so), a link opened from inside Gmail, and a mis-tap on "Email me a magic link" (key 03, about 10 px under X), which spends one of the project-wide 2 emails an hour and sends the visitor to Gmail for the link. **This was inferred from code and a Chromium run. It was not tested on a phone and the root cause of the owner's report is not proven.**
- **In-app detection (REV-M Q5).** In the reviewer's run Instagram Android, Facebook iOS and TikTok iOS showed the notice in place of the Google and X keys, with email, text and wallet kept. Gmail's own tab is not detected (it presents as Chrome or a Safari view and Google allows Custom Tabs), so the Gmail path gets no notice.
- **`lib/members.ts` `ensureMember` (REV-S item 10).** The id is `user.id` from the verified exchange, insert is `ON CONFLICT (id) DO NOTHING`, and the label is used only on the member's own account page. Email-less X: no welcome mail, nothing authorizes on the handle. RLS on `site_profiles` was not readable by the reviewer [UNVERIFIED]; the code relies on it.
- **Wiring regression sweep (REV-C, handler by handler).** `app/auth/callback/route.ts`: no code is a failure with `next` preserved; duplicate delivery handled; unsafe `next` ignored; every outcome `private, no-store`. `SignIn.tsx` `oauth()`: replaced by the anchor path; the client-side `signInWithOAuth` is gone.

## X mobile caveats (external, not findings)

None of these can be changed from our code; each is mitigated by copy and documented in `docs/auth/oauth.md` "What a phone does".

- **x.com logged-out 404.** X's `/i/oauth2/authorize` needs the user logged in to x.com first and shows a "page doesn't exist" 404 otherwise, especially on mobile and in in-app browsers (X staff, devcommunity.x.com, 2026-04-16). The X return hint tells a visitor who comes back without finishing to log in at x.com and tap X again. It is the only mitigation.
- **"Something went wrong" after the consent screen** on mobile: X staff wrote on 2026-10-13 that they are looking at OAuth 2.0 failures of this shape; no resolution had been seen. The visitor lands back on `/login` with a message and a reference id.
- **The X app may capture the authorize link on Android.** `x.com/.well-known/assetlinks.json` claims `/*` for `com.twitter.android` with `handle_all_urls` and no OAuth exclusion, and X threads report the app opening and the flow failing (2024-07). Whether a redirect chain from supabase.co launches the app on a given phone is [INFERENCE] and untested. The iOS app's association file excludes `/i/oauth2/*`.
- **X is pay-per-usage.** Supabase calls `GET /2/users/me` on every X login; at a zero balance X refuses API requests and sign-in surfaces as `provider_error` (`unexpected_failure`: "Error getting user profile from external provider"). Owner action: check the X console balance.
- **Email-less X accounts** sign in as separate users because `external_x_email_optional` is on (true on the live project when read on 2026-10-28); with it off the sign-in hard-fails with "Error getting user email from external provider".

## Resolution

Resolved 2026-10-28 in code. The eight findings above are fixed (COR-02, COR-04, SEC-13), fixed in docs (COR-03, SEC-05), changed without device proof (MOB-08) or accepted (SEC-08, SEC-09). Open and not code: the owner's Vercel `NEXT_PUBLIC_SITE_URL` check (COR-03), the unconfirmed-X-email check (SEC-05, owner-checklist item 15), and every device check listed in `aimee-54-01-SUMMARY.md`. After the fixes, the implementers reported lane and core vitest runs green (913 tests across `lib/auth app/auth app/api/auth lib/env-example.test.ts` in the `5b4fa93` run, 379 across `app/api/auth lib/auth/core lib/supabase` in the `da4e80c` run), eslint clean and `tsc --noEmit` clean on their files; no phone result exists for any of it.

---

_Reviewed: 2026-10-28_
_Reviewers: three read-only reviewers (security, correctness, mobile) over the whole branch_
_Depth: deep_
