---
phase: aimee-54-google-x-mobile-signin
verified: 2026-11-18T10:05:00Z
status: human_needed
score: "8/8 truths verified at ea6cda0 (targeted Vitest 7 files 81/81 at ea6cda0; app/auth 1,102/1,102 at ea6cda0; auth-oauth Playwright passed in the full 458-test run at 54d1d8c, phase code byte-identical since except lib/http.ts sameOriginRequest, which neither route calls); 0 code gaps; 8 owner device/live/dashboard items open"
covered_files:
  - ".planning/milestones/v2.2-phases/aimee-54-google-x-mobile-signin/aimee-54-01-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-54-google-x-mobile-signin/aimee-54-01-SUMMARY.md"
  - "app/auth/callback/route.test.ts"
  - "app/auth/callback/route.ts"
  - "app/auth/start/[provider]/route.test.ts"
  - "app/auth/start/[provider]/route.ts"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/oauth/InAppBrowserNotice.tsx"
  - "components/auth/oauth/oauth.css"
  - "docs/auth/oauth.md"
  - "e2e/auth-oauth.spec.ts"
  - "lib/auth/core/use-auth-flow.ts"
  - "lib/auth/oauth/codes.ts"
  - "lib/auth/oauth/errors.test.ts"
  - "lib/auth/oauth/errors.ts"
  - "lib/auth/oauth/messages.ts"
  - "lib/auth/oauth/notice.test.ts"
  - "lib/auth/oauth/notice.ts"
  - "lib/auth/oauth/start.test.ts"
  - "lib/auth/oauth/start.ts"
  - "lib/http.ts"
  - "lib/members-identity.test.ts"
  - "lib/members.ts"
  - "lib/supabase/server.test.ts"
  - "lib/supabase/server.ts"
  - "proxy.ts"
covered_digest: "v3:sha256:cc22fe2bbb883d1c55e5c7807b7e75acdbd2afcf5fb2bb80861383899c9e85ba"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "8/8 truths verified by evidence at a0104f6; 0 code gaps; device, live-provider and owner-dashboard items open"
  previous_head: a0104f6
  verified_head: ea6cda0
  gaps_closed: []
  gaps_remaining:
    - "Owner device, live-provider and dashboard checks (Human Verification Required items 1-8). Owner actions in docs/OWNER-ACTIONS-v2.2.md section 4b and docs/auth/owner-checklist.md items 1, 8, 9, 11 and 15; not code gaps."
  regressions: []
  regression_note: "git diff a0104f6..ea6cda0 over every phase-54 code path is empty; the only moved bytes are the phase archive (.planning/phases -> .planning/milestones/v2.2-phases). lib/http.ts was added to covered_files because both routes import origin() and safeNext() from it; ea6cda0 changed only sameOriginRequest(), which neither GET route calls."
human_verification:
  - test: "Old Android and old iPhone, logged in to Gmail with the Gmail app installed: tap Google with and without the 2-step Google prompt, and finish approval in the Gmail app."
    expected: "No email is sent by the site. The visitor lands signed in, or on /login with a message and a ref. The Gmail symptom is gone or reproduced."
    why_human: "Needs a real phone, a real Google account and the Gmail app. The root cause is not proven by code."
  - test: "Open the login link from inside Gmail (Android Custom Tab, iOS embedded view) and tap Google."
    expected: "The visitor reaches Google and returns signed in, or ends on /login with a message."
    why_human: "Gmail's own browser surface cannot be detected or reproduced from code."
  - test: "X logged out of x.com in the phone browser, tap X, then log in at x.com and retry from the hint. On Android with the X app installed, check whether the app captures the authorize link."
    expected: "Logged-out case shows X's 404 and the hint. Logged-in retry completes. App capture is recorded as observed or not observed."
    why_human: "X's mobile behaviour is external to this code and needs a real device and a real X account."
  - test: "Instagram (iOS) and Facebook (Android) in-app browsers on real phones."
    expected: "The notice replaces the Google and X keys. Copy link works and its confirmation appears in the status line. Open in Chrome works on Android. Email, text and wallet keys stay usable. Show the keys anyway restores the keys."
    why_human: "Real WebViews differ from the emulated user agents used in Playwright."
  - test: "An X account with no confirmed email signs in against the live project."
    expected: "The account signs in and /account shows its @handle."
    why_human: "Needs the live X provider and a real X account. GoTrue no-link behaviour is from source reading only."
  - test: "JavaScript off, or a very old browser: tap Google and X."
    expected: "The anchors reach the provider. The script parse floor is Safari 16.4 / Chrome 94 (prior record)."
    why_human: "Needs a real old device or a configured browser profile. The headless JS-off test covers the markup, not an old engine."
  - test: "Real bfcache Back from a provider page on a phone."
    expected: "The keys are not stuck busy, and the return hint shows once."
    why_human: "Headless Chromium disables bfcache, so the automated test dispatches a synthetic pageshow with persisted true."
  - test: "Owner dashboards, read only: Supabase Site URL, Redirect URLs per environment, Google and X providers enabled with Skip nonce check off, X Allow users without an email on, the project email limit; Google Cloud redirect URI and consent screen In production; X Developer Portal OAuth 2.0 Web App, callback, Request email from users, usage credits; Vercel NEXT_PUBLIC_SITE_URL equal to the production host and unset on previews."
    expected: "Each setting matches docs/auth/oauth.md. Results are recorded by the owner."
    why_human: "Hosted settings are owner actions. This record does not contact any provider or dashboard."
---

# Phase 54: Google and X Sign-in on Mobile Verification Report

## Re-verification 2026-11-18 (HEAD ea6cda0)

**Status:** human_needed. **Score:** 8/8 truths verified on this HEAD. 0 code gaps. The open items are owner device, live-provider and dashboard checks only.

**Scope of change since the prior record (`a0104f6`).** `git diff a0104f6 ea6cda0` over every phase-54 code, test, spec and doc path is empty. The phase archive moved from `.planning/phases/` to `.planning/milestones/v2.2-phases/` (PLAN and SUMMARY bytes unchanged). Between `54d1d8c` (full e2e run) and `ea6cda0` the only change in the phase's dependency set is `lib/http.ts` (`ea6cda0`): `sameOriginRequest()` now compares Origin with the arrival host. Neither `/auth/start/[provider]` nor `/auth/callback` calls it; both import only `origin()` and `safeNext()`, which are unchanged. `lib/http.ts` is now in `covered_files` for that reason.

**Evidence on this branch.**

| Evidence | Where | Result |
|---|---|---|
| Targeted Vitest, run by this verifier: `app/auth/callback/route.test.ts`, `app/auth/start/[provider]/route.test.ts`, `lib/auth/oauth/{errors,notice,start}.test.ts`, `lib/members-identity.test.ts`, `lib/supabase/server.test.ts` | `ea6cda0` | 7 files, 81/81 passed |
| Vitest `lib/http` + `app/auth` + `app/api` (orchestrator) | `ea6cda0` | 1,102/1,102 |
| Full Vitest (orchestrator) | `54d1d8c` | 4,705 passed; 6 failures only in `scripts/build.test.ts` (local Node 24.18 below engines ^24.22.1, environment) |
| `tsc`, `tsc -p convex/tsconfig.json`, eslint (orchestrator) | `54d1d8c`; `tsc` again at `ea6cda0` | exit 0 |
| Full Playwright, 16 specs / 458 tests, workers 1, keyless e2e build (orchestrator) | `54d1d8c` | `e2e/auth-oauth.spec.ts` passed in full. The 8 failures were outside this phase (auth-sweep sign-out x4, hero-clearance x3, mobile-fit /tools) and were fixed and re-run green (82/82 and 110/110) |
| No-email invariant, run by this verifier: grep for `mailto`, `signInWithOtp`, `emailRedirectTo` over `components/auth/AuthKeys.tsx`, `components/auth/oauth`, `lib/auth/oauth`, `app/auth/start`, `app/auth/callback` | `ea6cda0` | no match (exit 1) |
| Only non-test `signInWithOAuth` call site, run by this verifier | `ea6cda0` | `app/auth/start/[provider]/route.ts` |
| `docs/auth/oauth.md` headings, run by this verifier | `ea6cda0` | What the flow does, Supabase Dashboard, Google Cloud Console, X Developer Portal, Vercel, What a phone does, Reading failures, Device checks that remain |

**Criteria.**

| # | Criterion | Status on `ea6cda0` | Evidence |
|---|---|---|---|
| 1 / AOA-01 | Server-started same-tab PKCE start route, 404 for other providers, no-store, `safeNext` | ✓ VERIFIED | start route tests and `start.test.ts` in the 81/81; auth-oauth e2e in the full run |
| 2 / AOA-04 | Same-tab anchors, works with JS off, no email path | ✓ VERIFIED | grep above; JS-off and first-request-is-authorize e2e cases in the full run |
| 3 / AOA-02 | Callback error precedence, single exchange, `/login?error&ref&next`, no secret logging | ✓ VERIFIED | callback route tests and `errors.test.ts` in the 81/81 |
| 4 / AOA-03 | In-app browser notice, Copy link, override, unknown UA never blocked | ✓ VERIFIED (automated) | `notice.test.ts` in the 81/81; in-app e2e cases in the full run. Real WebViews: human item 4 |
| 5 / AOA-04 | bfcache busy reset, overlap block, return hint | ✓ VERIFIED (automated) | synthetic `pageshow` e2e case in the full run. Real bfcache: human item 7 |
| 6 / AOA-04 | Email-less X account labelled `@handle` | ✓ VERIFIED | `members-identity.test.ts` in the 81/81. Live X account: human item 5 |
| 7 / AOA-05 | Owner settings documented | ✓ VERIFIED (document) | `docs/auth/oauth.md` headings above. Hosted settings: human item 8 |
| 8 / AOA-06 | Vitest and 390x844 Playwright coverage | ✓ VERIFIED | 81/81 here; auth-oauth spec green in the 458-test run |

**Remaining owner items** (none is a code gap; none is marked passed here). Mapping to the owner documents:

| Human item | Owner action |
|---|---|
| 1. Google on a phone with the Gmail app, with and without the 2-step prompt | `docs/OWNER-ACTIONS-v2.2.md` §4b row "Google" (AOA-04) |
| 2. Login link opened inside Gmail, then Google | §4b row "Gmail in-app" (AOA-03) |
| 3. X logged out, then logged in; Android X app capture | §4b row "X" (AOA-04) |
| 4. Instagram / Facebook in-app browsers | §4b row "Instagram / Facebook in-app browser" (AOA-03) |
| 5. Email-less X account against the live project | Not a §4b row. `docs/auth/owner-checklist.md` item 15 (one-time X login with an unconfirmed email) and item 8 (X Developer Portal) |
| 6. JavaScript off or a very old browser | Not a §4b row. `docs/auth/owner-checklist.md` item 1 (the old phone) |
| 7. Real bfcache Back from a provider page | Not a §4b row. Observe during the §4b "Google" and "X" rows (press Back on the provider page) |
| 8. Owner dashboards, read only (Supabase URL config and providers, Google Cloud, X Developer Portal, Vercel `NEXT_PUBLIC_SITE_URL`) | Not in `OWNER-ACTIONS-v2.2.md`. `docs/auth/owner-checklist.md` items 8 (X Developer Portal), 9 (Google Cloud) and 11 (URL configuration); detail in `docs/auth/oauth.md` |

Items 5 to 8 are not in the six-job `OWNER-ACTIONS-v2.2.md` list; they live only in `docs/auth/owner-checklist.md`. The orchestrator owns any decision to add them to §4.

No provider, dashboard, phone or hosted system was contacted in this pass. No email or SMS was sent.

---

**Phase Goal:** Google and X sign in through a same-tab, server-started PKCE redirect that works without client JavaScript, never involves email, survives app switching with clear recovery, and explains every failure (AOA-01..AOA-06).

**Verified:** 2026-11-10T18:56:55Z at committed HEAD `a0104f6` (merge of `origin/feat/mob-closeout-2` integrating upstream `2de9701` on top of `1d4517d`).

**Status:** human_needed

**Re-verification:** Yes. The prior record (HEAD `6eaa6b3`) is superseded. Only one covered file changed since then, and the verdict was re-derived at `a0104f6`.

**What the code and runs can and cannot prove.** The Gmail symptom ("opens Gmail, we send emails") is NOT reproduced and NOT proven fixed. The code shows only that nothing on the Google or X path sends email, calls `signInWithOtp`, sets `emailRedirectTo`, or opens a mail client. X's mobile behaviour is external to this code. Whether either symptom is gone is decided on a real phone (Human Verification).

## Verification scope

- HEAD `a0104f6`. Phase-54 covered paths are byte-identical between `1d4517d` and `a0104f6` (`git diff` over the covered paths is empty), so evidence recorded at `1d4517d` applies to `a0104f6` for those paths.
- Covered-file change since the prior record (`6eaa6b3`): `e2e/auth-oauth.spec.ts` only, +4/-3, adding `must()` wrappers for indexed reads. No assertion was removed or weakened. Every other covered path is unchanged since `6eaa6b3`.
- Whole-tree evidence at `a0104f6` (supplied by the orchestrator for this run):
  - Offline preflight (`env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs`): lint, Convex typecheck, Vitest 4469 of 4469, keyless Next build (298 pages; two pre-existing `lib/blog.ts:149` tracing warnings).
  - Vitest include globs (`vitest.config.mts`) cover `lib/**/*.test.ts` and `app/**/*.test.ts`, so the phase's unit tests are inside the 4469.
  - Full Playwright suite before the merge (on the `1d4517d` tree): 397 of 397 passed. This suite includes `e2e/auth-oauth.spec.ts`. The per-spec log was not attached to this record.
- Prior targeted evidence at `6eaa6b3`, for traceability only: `npx vitest run` over the phase paths, 10 files and 164 tests green; `e2e/auth-oauth.spec.ts`, 58 passed, desktop and 390x844.
- Commands run in this pass (read-only): `git diff`, `git merge-base`, `grep` for the no-email, `signInWithOAuth`, `skipBrowserRedirect` and docs-heading invariants, and `gsd-tools query verification.fingerprint`. No build, test, lint or Playwright run was started. No provider, dashboard, phone or hosted system was contacted. No SMS or email was sent.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `GET /auth/start/google` and `/auth/start/x` start OAuth with PKCE on the server, set the verifier cookie on the 302, send `prompt=select_account` for Google only, validate `next` with `safeNext`, answer `no-store`, 404 for any other provider, 303 to `/login` with code and ref on failure, and never read the user agent | ✓ VERIFIED | `app/auth/start/[provider]/route.ts` is the only GET export and the only non-test `signInWithOAuth` call (grep at HEAD). `app/auth/start/[provider]/route.test.ts` and `lib/auth/oauth/start.test.ts` are inside the 4469 green Vitest run. Route file unchanged since `6eaa6b3`. |
| 2 | Google and X keys are same-tab anchors to the start route, work with JavaScript off, and no email path exists in the Google or X flow | ✓ VERIFIED | Grep at HEAD for `mailto`, `signInWithOtp`, `emailRedirectTo` over `components/auth/AuthKeys.tsx`, `components/auth/oauth`, `lib/auth/oauth`, `app/auth/start`, `app/auth/callback` prints nothing. JS-off case is in `e2e/auth-oauth.spec.ts`, carried from the full pre-merge run. Markup-only; old-engine behaviour is human item 6. |
| 3 | `/auth/callback` reads `error`, `error_code`, `error_description` before the code, maps them with the fixed precedence, exchanges once, continues to `next` when a duplicate delivery finds the user signed in, redirects every failure to `/login?error=<code>&ref=<id>&next=<next>`, and never logs a code, verifier, token or URL | ✓ VERIFIED | `app/auth/callback/route.ts` and `route.test.ts`, `lib/auth/oauth/errors.ts` and `errors.test.ts` are inside the 4469 green run. Redirect and log lines are unchanged since `6eaa6b3`. |
| 4 | A known in-app browser sees an "Open in your browser" notice with steps, Copy link and "Show the keys anyway" instead of the Google and X keys; email, text and wallet stay usable; an unknown or empty user agent is never blocked | ✓ VERIFIED | `lib/auth/oauth/notice.ts` and `notice.test.ts` are inside the green run. `components/auth/oauth/InAppBrowserNotice.tsx` and `AuthKeys.tsx` unchanged since `6eaa6b3`. Copy confirmation is announced through the one `role=status` region (`AuthStatus`), with no toast. The in-app notice e2e tests (Instagram on iOS, Facebook on Android, copy confirmation, count 1, no `.swc-toast`) are carried from the full pre-merge run. Real WebViews are human item 4. |
| 5 | Busy resets on a bfcache return, overlapping starts are blocked, and a return without a callback shows the X or Google hint | ✓ VERIFIED (automated) | Covered by the e2e spec (synthetic `pageshow` with `persisted: true`; hint shown on return without callback), carried from the full pre-merge run. Real bfcache Back is human item 7 because headless Chromium disables bfcache. |
| 6 | An X account without an email signs in and is labelled by its username; the wallet label is unchanged | ✓ VERIFIED | `lib/members.ts` `identityLabel` (`@handle` for an email-less X account) and `lib/members-identity.test.ts` are inside the green run. `lib/members.ts` unchanged since `6eaa6b3`. Live X account is human item 5. |
| 7 | `docs/auth/oauth.md` lists the Supabase, Google Cloud and X Developer Portal steps, the X log-in-first caveat, the Google two-step prompt note and how to read Auth logs | ✓ VERIFIED | `docs/auth/oauth.md` headings at HEAD: What the flow does (:7), Supabase Dashboard (:23), Google Cloud Console (:48), X Developer Portal (:56), Vercel (:67), What a phone does (:74, X caveat and Google two-step note), Reading failures (:102), Device checks that remain (:128). Document unchanged since `6eaa6b3`. Owner settings are checked in human item 8. |
| 8 | Vitest covers builders, mapping table, both routes and the label; Playwright at 390x844 proves the first request after tapping Google is the Google authorize request with no OTP call, and that cancel, deny, interrupted, provider-error and in-app returns end in a clear state | ✓ VERIFIED | Vitest: whole-tree 4469 of 4469 at `a0104f6`. Playwright: `e2e/auth-oauth.spec.ts` in the 397 of 397 pre-merge run, with covered bytes identical to `a0104f6`. The prior 58 of 58 at `6eaa6b3` is traceability. |

**Score:** 8 of 8 truths verified by automated evidence at `a0104f6` (the phase plan's `must_haves.truths` count). Human items open.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/oauth/start.ts` | Allow-list, `startHref`, `callbackUrl`, `oauthOptions` | ✓ VERIFIED | Unchanged since `6eaa6b3`; inside the green run. |
| `lib/auth/oauth/errors.ts` | `readCallbackParams`, `callbackFailure`, `loginRedirect` | ✓ VERIFIED | Unchanged since `6eaa6b3`; inside the green run. |
| `lib/auth/oauth/notice.ts` | `handoffUrl`, `androidChromeIntent` | ✓ VERIFIED | Null for non-https; inside the green run. |
| `lib/auth/oauth/codes.ts`, `messages.ts` | Provider allow-list, code tables, copy incl. `copied` and `copyFailed` | ✓ VERIFIED | Unchanged since `69d2a54`. |
| `lib/supabase/server.ts` | `serverSupabase(responseHeaders?)` copies `setAll` headers | ✓ VERIFIED | Unchanged since `6eaa6b3`; `server.test.ts` in the green run. |
| `proxy.ts` | No-store copied from `setAll` on refresh | ✓ VERIFIED (code) | Matcher includes `/auth/:path*`. No unit test (Info). |
| `app/auth/start/[provider]/route.ts` | Only caller of `signInWithOAuth` | ✓ VERIFIED | Grep at HEAD: only this file, non-test. |
| `app/auth/callback/route.ts` | Hardened callback, single exchange | ✓ VERIFIED | Unchanged since `6eaa6b3`. |
| `lib/members.ts` `identityLabel` | `@handle` for an email-less X account | ✓ VERIFIED | Unchanged since `6eaa6b3`. |
| `components/auth/AuthKeys.tsx`, `SignIn.tsx`, `InAppBrowserNotice.tsx`, `oauth.css` | Anchor keys, `onConfirm` wiring, notice | ✓ VERIFIED | Unchanged since `6eaa6b3`. |
| `docs/auth/oauth.md` | Owner checklist, no secret values | ✓ VERIFIED | Headings listed in Truth 7; unchanged since `6eaa6b3`. |
| `e2e/auth-oauth.spec.ts` | Desktop and 390x844 Playwright coverage | ✓ VERIFIED (carried) | Changed at `1d4517d` (type-only `must()` wrappers); in the 397 of 397 pre-merge run. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `AuthKeys` Google and X keys | `/auth/start/{provider}` | Same-tab anchor | ✓ WIRED | No JavaScript needed to start. |
| `app/auth/start/[provider]/route.ts` | Supabase `signInWithOAuth` | Server call with PKCE options from `oauthOptions` | ✓ WIRED | Only non-test call site. |
| `start.ts` (`?next=&provider=`) | `errors.ts` `readCallbackParams` | Callback URL builder | ✓ WIRED | Unchanged since `6eaa6b3`. |
| `oauth/codes.ts` + `messages.ts` | `lib/auth/core/errors.ts` | `supabaseCodes`, `callbackCodes`, `oauthMessages` | ✓ WIRED | Consumed as before. |
| Notice copy result | Auth status live region | `onConfirm` = `flow.settle` → `AuthStatus` `role="status"` | ✓ WIRED | `SignIn.tsx` → `AuthKeys.tsx` → `InAppBrowserNotice.tsx` → `use-auth-flow.ts` → `AuthStatus.tsx`. |
| Route log lines | `/login` ref | `authLog` and `failure().ref` | ✓ WIRED | Same ref in the `/login` URL and the log line. |
| `serverSupabase(sink)` | Redirects of both routes | Sink copied onto `NextResponse` | ✓ WIRED | Both routes. |
| `identityLabel` | `/account` | Import | ✓ WIRED | `app/account/page.tsx` import; file unchanged. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Start route redirect | Provider authorize URL | `signInWithOAuth` via `serverSupabase` | Yes (fake Supabase in tests; live provider human) | ✓ FLOWING |
| Callback failure redirect | `error_code` mapping | Provider and Supabase callback parameters | Yes | ✓ FLOWING |
| Notice | Handoff URL | Current page URL and user agent (advice only) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase unit suites at `a0104f6` (inside the whole tree) | Offline preflight, Vitest | 4469 of 4469 passed | ✓ PASS (recorded by orchestrator) |
| `e2e/auth-oauth.spec.ts` | Full Playwright run pre-merge, `1d4517d` tree | 397 of 397 passed; covered bytes identical to `a0104f6` | ✓ PASS (carried, not re-run) |
| No email path in the Google/X flow | `grep -rn "mailto\|signInWithOtp\|emailRedirectTo"` over the phase paths | No matches | ✓ PASS (run) |
| Single OAuth call site | `grep -rln "signInWithOAuth" app components lib` excluding tests | `app/auth/start/[provider]/route.ts` only | ✓ PASS (run) |
| No skipped browser redirect | `grep -rn "skipBrowserRedirect:\|skip_http_redirect"` excluding tests | No matches | ✓ PASS (run) |

### Probe Execution

No probes declared for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AOA-01 | aimee-54-01 | Server-started same-tab PKCE redirect | ✓ SATISFIED | Truth 1 |
| AOA-02 | aimee-54-01 | Callback maps every error parameter and exchanges once | ✓ SATISFIED | Truth 3 |
| AOA-03 | aimee-54-01 | In-app notice with Copy link and override | ✓ SATISFIED (automated); real WebViews human | Truth 4 |
| AOA-04 | aimee-54-01 | No email path; busy reset; return hints; email-less X label | ✓ SATISFIED (automated); live X and bfcache human | Truths 2, 5, 6 |
| AOA-05 | aimee-54-01 | Owner checklist in docs | ✓ SATISFIED (document); dashboards human | Truth 7 |
| AOA-06 | aimee-54-01 | Vitest and Playwright 390x844 coverage | ✓ SATISFIED (Vitest 4469 at HEAD; Playwright carried) | Truth 8 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `proxy.ts` | 16-21 | No unit test for the no-store header copy | Info | Covered by reading and the route tests. |
| `components/auth/WalletPicker.tsx` | 539 | Second `role="status"` while the wallet panel is open | Info | Scoped by design; the e2e count check runs with panels closed. |
| `lib/auth/oauth/errors.ts` | 41-56 | Wrapper deviates from core lookup order | Info | Documented in the file header; pinned by `errors.test.ts`. |

No `TODO`, `FIXME`, `XXX`, stub or placeholder markers were found in the covered files by the prior record at `6eaa6b3`; the only covered-file change since then is the type-only spec edit above.

## Human Verification Required

Each item below stays open. None is marked passed by this record.

1. **Old Android and old iPhone, Gmail app installed, Google with and without the 2-step prompt.** Expected: no email sent by the site; signed in, or `/login` with a message and ref.
2. **Login link opened inside Gmail (Android Custom Tab, iOS embedded view), then Google.** Expected: returns signed in, or ends on `/login` with a message.
3. **X logged out in the phone browser, then logged in and retried from the hint; Android with the X app installed.** Expected: logged-out case shows X's 404 and the hint; logged-in retry completes; app capture recorded as observed or not observed.
4. **Instagram (iOS) and Facebook (Android) in-app browsers on real phones.** Expected: notice replaces Google and X keys; Copy link works and its confirmation appears in the status line; Open in Chrome works on Android; email, text and wallet stay usable; Show the keys anyway restores the keys.
5. **X account with no confirmed email, against the live project.** Expected: signs in; `/account` shows its `@handle`.
6. **JavaScript off, or a very old browser, tap Google and X.** Expected: anchors reach the provider. Script parse floor is Safari 16.4 / Chrome 94 (prior record).
7. **Real bfcache Back from a provider page on a phone.** Expected: keys not stuck busy; return hint shows once.
8. **Owner dashboards, read only.** Supabase Site URL, Redirect URLs per environment, Google and X providers enabled with Skip nonce check off, X Allow users without an email on, project email limit; Google Cloud redirect URI and consent screen In production; X Developer Portal OAuth 2.0 Web App, callback, Request email from users, usage credits; Vercel `NEXT_PUBLIC_SITE_URL` equal to the production host and unset on previews. Expected: each setting matches `docs/auth/oauth.md`; the owner records results.

## Unverified Items

- `e2e/auth-oauth.spec.ts` was not re-run at `a0104f6`. Its evidence is the full pre-merge Playwright run (397 of 397) on the `1d4517d` tree, whose covered bytes match `a0104f6`. The per-spec log is not attached to this record. Re-running this one spec at `a0104f6` would convert that carried evidence into a direct run; it was not run here, per the verification method.
- The copy-failure branch of the notice (`copyFailed`) has no test at `6eaa6b3` or `a0104f6`. Low risk, not a gap.
- `tsc`, lint and the full unit suite are covered by the whole-tree preflight at `a0104f6`, not re-run here.

## Gaps Summary

No code gaps. Every AOA-01 to AOA-06 must-have is present at `a0104f6`, the unit and route suites are inside the 4469 of 4469 green run, and the only covered-file change since `6eaa6b3` is a behaviour-neutral type-narrowing edit to the Playwright spec.

Status is `human_needed` rather than `passed` because the device, live-provider and owner-dashboard items remain open, as the brief requires. Those are owner actions. None of them is a code failure.
Caveats, stated exactly:
- The Gmail symptom is not reproduced and not proven fixed. The code shows only that the Google and X path sends no email and calls no `signInWithOtp`.
- The e2e specs run against a fake Supabase, not the live project.
- Nothing in this record was checked against a live provider, a phone, or a hosted dashboard.

---

_Verified: 2026-11-10T18:56:55Z_
_Verifier: Verify54 (fresh verification at committed HEAD a0104f6; read-only greps and git diffs; no build, test or Playwright run in this pass; whole-tree evidence supplied by the orchestrator; fingerprint via gsd-tools)_

## Historical evidence from the incoming branch

The following excerpts preserve the incoming branch’s conflicting report text as historical evidence. Dates, commits, digests, findings and any approvals in these excerpts apply only to their original context; they do not verify the merged tree or close any outstanding human or security gate.

### Incoming report excerpt (original conflict at line 3)

````````text
verified: 2026-11-04T21:56:28Z
status: human_needed
score: "7/7 truths verified by code and automated runs at 6eaa6b3 (targeted vitest 164/164; orchestrator Playwright auth-oauth 58/58); 0 code gaps; device, live-provider and owner-dashboard items open"
````````

### Incoming report excerpt (original conflict at line 39)

````````text
covered_digest: "v3:sha256:4aafd2a17b27bfb6344773dd5131bc0aba02f3e144bf8106f2ca153824dc6ec3"
behavior_unverified: 6
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "3/7 code-verified with Playwright not run; 1/7 partial; 0 code gaps (basis 69d2a54)"
  previous_head: 69d2a54
  verified_head: 6eaa6b3
  gaps_closed:
    - "AOA-06 Playwright portion: e2e/auth-oauth.spec.ts run at 6eaa6b3, 58 passed (orchestrator log /tmp/e2e-6ea-auth-oauth.log). Covers truths 1, 2, 3, 4, 5 and the 390x844 and desktop redirect chains."
    - "Truth 4 notice copy confirmation: now routed through AuthStatus (the one live region) and asserted by the e2e spec; no toast."
    - "Truths 2, 4 and 5 moved from code-only to code plus automated run."
  gaps_remaining:
    - "Device and provider checks (Human Verification Required) are unchanged and open. They are owner actions, not code gaps."
    - "Full unit suite, tsc and lint were not run in this pass (method). The orchestrator gate runs them once."
  regressions: []
  regression_note: "Covered-file changes 69d2a54..6eaa6b3: components/auth/AuthKeys.tsx (new onConfirm prop, passed into the notice), components/auth/oauth/InAppBrowserNotice.tsx (copy result via onConfirm instead of a swc:toast event), components/auth/SignIn.tsx (passes flow.settle as onConfirm), lib/auth/core/use-auth-flow.ts (settle tone type widened to AuthStatusValue[\"tone\"]). SignIn.tsx and use-auth-flow.ts are shared core but were not in the prior digest; they are now in covered_files because the notice path runs through them. Targeted vitest at 6eaa6b3: 10 files, 164 tests, exit 0. Playwright auth-oauth: 58 passed. No regression found."
````````

### Incoming report excerpt (original conflict at line 87)

````````text
    why_human: "Needs the live X provider and a real X account. external_x_email_optional was read as true on 2026-10-28 (prior record); GoTrue no-link behaviour is from source reading only."
````````

### Incoming report excerpt (original conflict at line 103)

````````text
> Orchestrator note (2026-11-04). The full Playwright run at e18d0aa passed `e2e/auth-oauth.spec.ts` (58 tests, desktop and 390x844). The in-app notice test asserts one `role=status` region in the auth surface and no `.swc-toast`. The real WebView, Gmail, X-app and bfcache checks remain human.

# Phase 54: Google and X Mobile Sign-in Verification Report

**Phase Goal:** Google and X sign-in work on a phone, including an old one: a server-started, same-tab PKCE redirect that needs no client JavaScript and never touches email, a callback that explains every failure, an in-app browser notice, recovery copy for app switching and the X login caveat, and an email-less X account that signs in and is labelled by its username (plan objective, AOA-01..AOA-06).

**Verified:** 2026-11-04T21:56:28Z at committed HEAD `6eaa6b3` (detached worktree `/tmp/swc-verify-54-r2`, created from `6eaa6b3`; clean except for the dependency links and `convex/_generated` copied in).

**Status:** human_needed

**Re-verification:** Yes. The prior record (basis `69d2a54`) is stale for `6eaa6b3`. Every cited line was re-read at `6eaa6b3`. No verdict is carried forward.

**Scope of this record.** It covers committed HEAD `6eaa6b3` only. The owner's uncommitted working-tree edits (`app/globals.css`, `app/news/news.css`, `lib/motion/reveal.ts`, `lib/motion/spine.ts`) are excluded. Nothing was written to the owner repository. No provider, dashboard, phone or hosted system was contacted. No SMS or email was sent.

**What the code and runs can and cannot prove.** The Gmail symptom ("opens Gmail, we send emails") is NOT reproduced and NOT proven. The code shows only that nothing on the Google or X path sends email or opens a mail client. X's mobile behaviour is external to this code. Whether either symptom is gone is decided on a real phone (Human Verification).

## Verification scope

- HEAD `6eaa6b3`, subject `docs(auth): add maintenance evidence to the wallet dependency table`. Worktree clean before the reads (only the copied `convex/_generated` is untracked).
- Phase-54 commit range `69d2a54..6eaa6b3` (`git diff --stat`) touches these phase-54 files: `components/auth/AuthKeys.tsx`, `components/auth/oauth/InAppBrowserNotice.tsx`, `components/auth/SignIn.tsx`, `lib/auth/core/use-auth-flow.ts`, `e2e/auth-oauth.spec.ts`, `docs/auth/wallets.md` (not a phase-54 file). Commit `8c14c5d` is the notice change. `components/auth/oauth/oauth.css`, `lib/auth/oauth/*` (except the test already covered), `app/auth/*`, `lib/members.ts`, `proxy.ts`, `lib/supabase/server.ts` and `docs/auth/oauth.md` are unchanged in this range.
- Commands run in this pass:
  - Read-only: `git rev-parse`, `git status`, `git diff --stat` and `git diff` over the range, `cat -n`, `grep`, `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint`.
  - Test (once): `npx vitest run lib/auth/oauth app/auth lib/supabase/server.test.ts lib/members-identity.test.ts lib/auth/core/errors.test.ts --testTimeout=120000`, env from `/tmp/gates/env.sh`, `CONVEX_DEPLOY_KEY` unset. Exit 0. Log: `/tmp/swc-verify-out2/54/vitest-targeted.log`.
  - Orchestrator Playwright (already run, cited, not re-run): `e2e/auth-oauth.spec.ts`, 58 passed, log `/tmp/e2e-6ea-auth-oauth.log`. The log was produced in `/tmp/swc-e2e-6ea`, a worktree at `6eaa6b3`. Checked this pass: `e2e/auth-oauth.spec.ts`, `components/auth/AuthKeys.tsx`, `components/auth/oauth/InAppBrowserNotice.tsx`, `components/auth/SignIn.tsx` and `lib/auth/core/use-auth-flow.ts` are byte-identical between that worktree and this one. The only untracked path there is `convex/_generated/`, which was copied in.
- Not run, by method: lint, `tsc`, the full unit suite, `next build`, and Playwright (the orchestrator's run is cited instead). No live or paid provider was called.

## Evidence logs (cited lines)

| Log | Lines cited | What it shows |
|-----|-------------|---------------|
| `/tmp/swc-verify-out2/54/vitest-targeted.log` | `Test Files 10 passed (10)`, `Tests 164 passed (164)`, `EXIT=0` | Targeted vitest at `6eaa6b3`. |
| `/tmp/e2e-6ea-auth-oauth.log` | final line `58 passed (1.8m)`; `[47/58]`-`[58/58]` rows for the in-app browsers (Instagram on iOS, Facebook on Android) and `[50/58]`, `[51/58]`, `[56/58]`, `[57/58]` for Copy link and the clipboard fallback; `REDIRECT_CHAIN google desktop`, `x desktop`, `google mobile 390x844`, `x mobile 390x844` | Orchestrator Playwright run at `6eaa6b3`, exit 0 per the orchestrator. No `failed`, `flaky` or `error` lines. |
| `covered_digest` (this pass) | `v3:sha256:4aafd2a17b27bfb6344773dd5131bc0aba02f3e144bf8106f2ca153824dc6ec3` | Output of `gsd-tools query verification.fingerprint` over the phase directory and the 24 covered source files listed above (`SignIn.tsx` and `use-auth-flow.ts` added). |
````````

### Incoming report excerpt (original conflict at line 166)

````````text
| # | Truth | Status | Evidence at 6eaa6b3 |
|---|-------|--------|---------------------|
| 1 | `GET /auth/start/{google,x}` starts OAuth with PKCE on the server, sets the verifier cookie on the 302, sends `prompt=select_account` for Google only, validates `next`, answers no-store, 404s any other provider, and 303s to `/login` with a code and ref when Supabase is unconfigured or the call fails. The user agent is never read for a decision (AOA-01) | ✓ VERIFIED (code, unit, e2e) | `app/auth/start/[provider]/route.ts:18` non-allow-listed provider → 404 with `Cache-Control: private, no-store` before any Supabase call; `:20` `safeNext`; `:23` `userAgentClass` used for the log only (`:32`); `:25-30` `redirect()` copies the sink and sets `NO_STORE`; `:33` `refuse` → 303; `:36` `!supabaseReady` → `not_configured` refusal; `:38-39` `serverSupabase(sink)` and `signInWithOAuth`; `:40` error → refusal; `:42` 302 to `data.url`. `lib/auth/oauth/start.ts:18-24` `oauthOptions` sets `prompt: select_account` only for google. Unit: `app/auth/start/[provider]/route.test.ts:39` (Google PKCE and chooser), `:55` verifier cookie and no-store, `:61` X without prompt, `:68` unsafe next, `:75` 404 before cookies or Supabase, `:85` and `:97` 303 with code and ref, `:110` never gates on user agent. E2E: "the start route answers 404 for any other provider" (`e2e/auth-oauth.spec.ts:287`); the first-request test (`:103`) passed for google and x at desktop and 390x844, with `REDIRECT_CHAIN` lines in the log showing `302 app/auth/start/<p>` → `302 …/auth/v1/authorize` → `200 …/__idp`. |
| 2 | The Google and X keys are same-tab anchors to the start route, so they work with JavaScript off, and no email code path exists on the Google or X flow (AOA-01, AOA-04) | ✓ VERIFIED (code, e2e "without JavaScript" passed) | `components/auth/AuthKeys.tsx:149` `<a className="auth-key" href={startHref(k.id, next)} onClick={onStart(k.id)} …>`; `lib/auth/oauth/start.ts:8-10` `startHref`. Disabled branch `:153` is a `<button disabled>` for an unconfigured method. E2E: `describe("without JavaScript")` at `e2e/auth-oauth.spec.ts:152`, test "`<provider> still reaches the provider`" (`:156`), passed in the 58. Email-path greps over the Google/X surfaces (`components/auth/AuthKeys.tsx`, `components/auth/oauth/`, `lib/auth/oauth/`, `app/auth/`, `lib/supabase/`, `proxy.ts`): no `signInWithOtp`, `emailRedirectTo` or `mailto:`. The only `signInWithOtp` calls in `components/auth` are in the email and text lanes (`components/auth/EmailPanel.tsx:25`, `components/auth/phone/PhonePanel.tsx:160`), which are outside this phase's flow. `signInWithOAuth` outside tests: only `app/auth/start/[provider]/route.ts:39`. No `skipBrowserRedirect` or `skip_http_redirect` outside tests. |
| 3 | `/auth/callback` reads `error`, `error_code`, `error_description` before the code, maps them with fixed precedence, exchanges the code exactly once, continues to `next` only for a duplicate delivery that finds the user signed in, redirects every failure to `/login?error&ref&next`, and never logs a code, verifier, token or URL (AOA-02) | ✓ VERIFIED (code, unit, e2e) | `app/auth/callback/route.ts:25` `readCallbackParams`; `:41` `await callbackFailure(params)` runs before any exchange; `:42` refusal; `:44` no code → `callback_invalid`; `:46` one `serverSupabase(sink)`; `:47` one `exchangeCodeForSession(code)`; `:51` `getUser()` only when `isDuplicateDelivery` (`:11`, `:13-16`: `flow_state_not_found`, `pkce_code_verifier_not_found`); `:52` `await fromSupabaseError`; `:37` log line carries the same `ref` as the redirect (`:38`). `lib/auth/oauth/errors.ts:41-56` `callbackFailure` precedence (1 specific `error_code`, 2 `access_denied`, 3 description naming verifier or flow state, 4 other error, 5 neither); `:58-60` `loginRedirect`. Unit: `app/auth/callback/route.test.ts:60` to `:173` (no-code, exchange once, no provider, unsafe next, X without email, duplicate delivery, refused exchange even when signed in, expired email link, lost verifier, unexpected, no-store, cookie headers, provider allow-list, ref in log, never logs code or token). E2E: `returns to /auth/callback` describe (`e2e/auth-oauth.spec.ts:228-285`), including "ends on /login with a message and a reference" per return kind and "the callback never echoes the code or the provider's description" (`:258`) — passed in the 58. |
| 4 | A known in-app browser sees an "Open in your browser" notice with steps, Copy link and a "Show the keys anyway" override in place of the Google and X keys; email, text and wallet stay usable; an unknown or empty user agent is never blocked (AOA-03) | ✓ VERIFIED (code, e2e passed); real WebViews human | `AuthKeys.tsx:78-79` `useSyncExternalStore(noSubscription, () => navigator.userAgent, () => "")` and `detectEnvironment`; `:104` `noticeShown = env.inApp !== null && !keysForced && (methods.google \|\| methods.x)`; `:146` the notice replaces only the OAuth keys, passing `onConfirm`; `:158-170` the email, phone and wallet keys still render. `components/auth/oauth/InAppBrowserNotice.tsx:37-62` the `section.oauth-notice` with title, intro, steps for the OS, fallback, Copy link button (`:47-51`), Open in Chrome (Android only, `:18` `androidChromeIntent`), and the override button (`:59`). The copy path (`:20-33`) reports through `onConfirm` (`:24`, `:32`); no `swc:toast` event is dispatched from `components/auth/oauth` (grep). E2E in the 58 passed: "shows the notice instead of the Google and X keys and keeps the other methods" (Instagram iOS, Facebook Android; `e2e/auth-oauth.spec.ts:305`), Open in Chrome intent fallback (`:316`), "Show the keys anyway restores both links" (`:332`), "the server never gates on the user agent" (`:339`), "Copy link puts the login URL on the clipboard" (`:345`), the Clipboard-API-missing fallback (`:357`), and "an unrecognised browser is never blocked" (`:386`).
| 5 | Busy is reset on a bfcache return, overlapping starts are blocked, and a return without a callback shows the X or Google hint (AOA-04, D-10) | ✓ VERIFIED (code, e2e passed with synthetic pageshow); real bfcache human | `AuthKeys.tsx:83-101` mount effect and `pageshow` listener; `:86-88` a persisted return clears `starting` and the opening state; `:90-93` a saved pending record with no `error` in the URL shows the hint; `:103` `locked = busy \|\| starting !== null`; `:108-112` `onStart` refuses a second start while locked; `:114-119` `newPending` and `savePending` before navigation; `:149` `aria-disabled` and `aria-busy`; `:164` panel keys `disabled={locked \|\| !k.on}`. Hint copy `lib/auth/oauth/messages.ts:38-41` `returnHints`. E2E passed: "Back from the provider resets the keys, shows the return hint and allows a second start" (`e2e/auth-oauth.spec.ts:166`); "a busy key blocks every other key and a bfcache return releases it" (`:180`, dispatches `new PageTransitionEvent("pageshow", { persisted: true })`); "a return that skipped the callback shows the hint for that provider once" (`:212`). No component unit test exists (vitest `node` project). |
| 6 | An X account without an email signs in and is labelled by its username; the wallet label is unchanged (AOA-04) | ✓ VERIFIED (code and unit) | `lib/members.ts:45-58` `identityLabel`: `:46` email, `:47` phone, `:49-51` `preferred_username` then `user_name`, trimmed, one leading `@` stripped, `@` prefixed, capped at `HANDLE_MAX`; `:52-57` wallet branch unchanged; `:58` `"Member"`. Unit: `lib/members-identity.test.ts:16` "labels an email-less X account by its handle", `:21` user_name fallback with no doubled `@`, `:27` long handle capped, `:31` wallet still clipped, `:36` "Member". Callback test `app/auth/callback/route.test.ts:88` "signs in an X account that has no email". Live X payload not read (Human). |
| 7 | `docs/auth/oauth.md` lists the Supabase, Google Cloud and X Developer Portal steps, the X log-in-first caveat, the Google two-step prompt note and how to read Auth logs (AOA-05); Vitest and Playwright at 390x844 cover the builders, mapping, both routes, the label, and the first request after tapping Google (AOA-06) | ✓ VERIFIED (document and automated runs); owner settings open | `docs/auth/oauth.md` headings: `## What the flow does` (:7), `## Supabase Dashboard` (:23), `## Google Cloud Console` (:48), `## X Developer Portal` (:56), `## Vercel` (:67), `## What a phone does` (:74, X log-in-first caveat at :80, Google 2-step note at :85), `## Reading failures` (:102), `## Device checks that remain` (:128). The required-check grep (`Redirect URL\|Authorized redirect\|Request email\|external_x_email_optional\|log in to x.com\|Google prompt`) returns 10 lines. Secret-pattern grep (`sb_secret_\|sb_publishable_\|eyJ\|apps.googleusercontent.com`) returns nothing. AOA-06: Vitest targeted run passed (164/164); Playwright `auth-oauth.spec.ts` at 390x844 and desktop passed (58/58, orchestrator). Whether the dashboards hold these values is a human item. |

**Score:** 7 of 7 truths verified by code and automated runs at `6eaa6b3`. 0 code gaps. Human items open (device, live provider, owner dashboards).
````````

### Incoming report excerpt (original conflict at line 197)

````````text
| `lib/auth/oauth/codes.ts` | Provider allow-list, Supabase and callback code tables | ✓ VERIFIED | `:2` `OAUTH_PROVIDERS = ["google","x"]`; `:9-19` `supabaseCodes`; `:22-31` `callbackCodes`. |
| `lib/auth/oauth/messages.ts` | One message per OAuth code, `returnHints`, `noticeCopy` | ✓ VERIFIED | `:4` `oauthMessages`; `:38-41` `returnHints`; `:43-54` `noticeCopy` incl. `copied` (`:53`) and `copyFailed` (`:54`). |
| `lib/auth/oauth/start.ts` | Allow-list, `startHref`, `callbackUrl`, `oauthOptions` | ✓ VERIFIED | `:3-5`, `:8-10`, `:13-15`, `:18-24`. |
| `lib/auth/oauth/errors.ts` | `readCallbackParams`, `callbackFailure`, `loginRedirect` | ✓ VERIFIED | `:21-31`, `:41-56`, `:58-60`. |
| `lib/auth/oauth/notice.ts` | `handoffUrl`, `androidChromeIntent` | ✓ VERIFIED | `:1-3`; `:9-19`, null for non-https. |
| `lib/supabase/server.ts` | `serverSupabase(responseHeaders?)` copying `setAll` headers; refused write logged by name only | ✓ VERIFIED | `:8` signature; `:14` headers copied before the cookie write; `:17-20` catch logs `err.name` only. |
| `proxy.ts` | No-store copied from `setAll` on refresh | ✓ VERIFIED (code) | `:16-21`; matcher `:30` includes `/auth/:path*`. No unit test (noted as Info below). |
| `app/auth/start/[provider]/route.ts` | Only caller of `signInWithOAuth`, GET only | ✓ VERIFIED | `:16` only export; `:39` only `signInWithOAuth` call outside tests. |
| `app/auth/callback/route.ts` | Hardened callback, single exchange | ✓ VERIFIED | `:41-42`, `:47`, `:51-52`. |
| `lib/members.ts` `identityLabel` | `@handle` for an email-less X account | ✓ VERIFIED | `:45-58`. |
| `components/auth/AuthKeys.tsx` | Anchors, busy, pageshow, hint, notice host, `onConfirm` | ✓ VERIFIED (code) | `:57` `onConfirm` prop; `:67` typed `AuthFlow["settle"]`; `:146` passed to the notice. No component unit test; behaviour in the 58 passed e2e. |
| `components/auth/oauth/InAppBrowserNotice.tsx` + `oauth.css` | Notice and the lane's CSS | ✓ VERIFIED (code) | Notice `:13` takes `onConfirm`; copy routes to `AuthStatus` via `onConfirm` (`:24`, `:32`). `oauth.css` unchanged in the range. |
| `components/auth/SignIn.tsx` | Passes the flow's `settle` to the keys | ✓ VERIFIED | `:102` `onConfirm={flow.settle}`; `:139` renders `<AuthStatus flow={flow} …/>` in the same `.auth` root. |
| `lib/auth/core/use-auth-flow.ts` | `settle` accepts the status tone type | ✓ VERIFIED | `:23` and `:103` `tone: AuthStatusValue["tone"]`; `:105-108` clears busy, dispatches `settle`, sets the status. |
| `e2e/auth-oauth.spec.ts` | 390x844 and desktop proof against the fake Supabase | ✓ VERIFIED (run) | 58 passed at `6eaa6b3` (orchestrator log). Copy-link status and live-region assertions at `:351-353` and `:375-377`. |
| `docs/auth/oauth.md` | Owner checklist, no values | ✓ VERIFIED | Read in full; secret-pattern grep empty; 10 required-check lines. |
````````

### Incoming report excerpt (original conflict at line 233)

````````text
| Start route `redirectTo` | Callback reader | Same `next` and `provider` names | ✓ WIRED | `start.ts:14` writes `?next=&provider=`; `errors.ts:23` reads `provider`; `callback/route.ts:25` reads them via `readCallbackParams`. |
| `oauth/codes.ts` + `messages.ts` | `lib/auth/core/errors.ts` | `supabaseCodes`, `callbackCodes`, `oauthMessages` | ✓ WIRED | Not changed in this range; consumed as before. |
| `AuthKeys` | `detectEnvironment` | Client-only classification | ✓ WIRED | `AuthKeys.tsx:79`; the start route does not import it. |
| Notice copy result | Auth status live region | `onConfirm` = `flow.settle` = `setStatus` → `AuthStatus` `role="status"` | ✓ WIRED | `SignIn.tsx:102` → `AuthKeys.tsx:146` → `InAppBrowserNotice.tsx:24/32` → `use-auth-flow.ts:102-108` → `AuthStatus.tsx:102`. The e2e asserts `.auth__status` text `Link copied. Paste it into your browser.`, `.auth [role=status]` count 1 and `.swc-toast` count 0 (`e2e/auth-oauth.spec.ts:351-353`, `:375-377`); passed. |
| Route log lines | `/login` ref | `authLog` plus `failure().ref` | ✓ WIRED | `callback/route.ts:37-38` and `start/route.ts:32-33` log the ref passed to `loginRedirect`. |
| `serverSupabase(sink)` | Redirects of both routes | Sink copied onto `NextResponse` | ✓ WIRED | `start/route.ts:22,27,38`; `callback/route.ts:28,32,46`. |
| `identityLabel` | `/account` | Import | ✓ WIRED | `app/account/page.tsx:9` import; file unchanged since `69d2a54`. |

### Live region check (the in-app notice, requested focus)

- The sign-in screen has one status region: `components/auth/AuthStatus.tsx:102` `<p role="status" aria-live="polite" aria-atomic="true">`, rendered once from `SignIn.tsx:139`. The notice (`InAppBrowserNotice.tsx`) has no `role`, no `aria-live` and no toast dispatch. Its copy result goes through `flow.settle`, which sets the same status.
- `components/auth/WalletPicker` has its own `role="status"` (`WalletPicker.tsx:539`). It is rendered only while the wallet panel is open. The `AuthStatus` comment states that the wallet sheet keeps a scoped region by design. With the notice shown, the wallet key can still open that panel, which then has two status regions on the screen. The e2e count check (`.auth [role=status]` = 1) runs with the panels closed. This is pre-existing design, not a regression and not a code gap; see Info below.
- Passed: the two copy tests in the 58 (`e2e/auth-oauth.spec.ts:345` and `:357`) assert the status text, a count of 1, and no `.swc-toast`.
````````

### Incoming report excerpt (original conflict at line 262)

````````text
| Start route | `data.url` | `@supabase/ssr` PKCE client via `signInWithOAuth` | Yes (unit; route test parses the authorize URL; e2e chain to the fake authorize endpoint) | ✓ FLOWING (unit and e2e against fake Supabase) |
| `/login` status | `error`, `ref` → status | `loginRedirect` → page | Yes | ✓ FLOWING |
| `AuthKeys` hint | `loadPending()` | `savePending` in `onStart` (`:114-119`) | Yes | ✓ FLOWING (e2e "return that skipped the callback") |
| Notice copy status | `noticeCopy.copied` / `copyFailed` | `onConfirm` → `setStatus` → `AuthStatus` | Yes | ✓ FLOWING (e2e) |
| `/account` label | `user.user_metadata.preferred_username` | Supabase X identity payload | Yes in unit tests with an X-shaped user; a live payload was not read | ⚠️ UNVERIFIED on live (owner device check) |

### Behavioral Spot-Checks

| Behavior | Source | Result | Status |
|----------|--------|--------|--------|
| Targeted suites at `6eaa6b3`: `lib/auth/oauth`, `app/auth`, `lib/supabase/server.test.ts`, `lib/members-identity.test.ts`, `lib/auth/core/errors.test.ts` | `/tmp/swc-verify-out2/54/vitest-targeted.log`, run this pass | `10 files passed (10)`; `164 tests passed (164)`; `EXIT=0` | ✓ PASS (run) |
| `e2e/auth-oauth.spec.ts` at `6eaa6b3` (desktop and 390x844, Google and X, JS-off, notice, bfcache, returns) | `/tmp/e2e-6ea-auth-oauth.log`, orchestrator run | `58 passed (1.8m)` | ✓ PASS (orchestrator) |
| No email path on the Google and X surfaces | grep this pass | no output | ✓ PASS (grep) |
| One OAuth call site | grep this pass | `app/auth/start/[provider]/route.ts:39` only | ✓ PASS (grep) |
| No redirect-suppress flag | grep outside tests | no output | ✓ PASS (grep) |
| No TODO, FIXME, `as any`, `@ts-ignore` in covered implementation files | grep this pass | no output | ✓ PASS (grep) |
| Owner doc carries no secret values | grep on `docs/auth/oauth.md` | no output | ✓ PASS (grep) |
| Owner doc contains the required checks | grep count | 10 lines | ✓ PASS (grep) |
| `tsc`, lint, full unit suite, `next build` at `6eaa6b3` | not run (by method) | none | NOT RUN |

Probe execution (Step 7c): no probe scripts declared for this phase; skipped.

### Requirements Coverage

| Requirement | Description | Status | Evidence |
|-------------|-------------|--------|----------|
| AOA-01 | Server-started PKCE start route, no-store, 404 for unknown providers, same-tab keys | ✓ SATISFIED (code, unit, e2e) | Truths 1, 2 |
| AOA-02 | Callback maps provider and Supabase error parameters to `/login?error&ref` with message and next action; one exchange; no secret logging | ✓ SATISFIED (code, unit, e2e) | Truth 3 |
| AOA-03 | Known in-app browser gets the notice; other methods stay usable; unknown agent never blocked | ✓ SATISFIED (code, e2e); real WebViews human | Truth 4 |
| AOA-04 | No email path on the Google path; Back or bfcache resets busy; email-less X labelled by username | ✓ SATISFIED (code, unit, e2e); real bfcache and X live outcome human | Truths 2, 5, 6 |
| AOA-05 | Owner checklist names every Supabase, Google Cloud and X Portal setting | ✓ SATISFIED as a document | Truth 7; whether dashboards hold those values is Human Verification |
| AOA-06 | Vitest and Playwright at 390x844 prove routes, mapping, detection, and the no-OTP first request | ✓ SATISFIED (Vitest 164/164; Playwright 58/58 incl. 390x844) | Truths 1, 7 |

REQUIREMENTS.md maps AOA-01 to AOA-06 to Phase 54. No orphaned requirements.

### Regression check (prior basis 69d2a54 to 6eaa6b3)

- `components/auth/AuthKeys.tsx`: adds the `onConfirm` prop and passes it to the notice. No other behaviour change.
- `components/auth/oauth/InAppBrowserNotice.tsx`: the copy result is announced through `onConfirm` instead of a `swc:toast` event. Both branches (clipboard success, and fallback with `execCommand`) are preserved. The only `toast` helper is removed.
- `components/auth/SignIn.tsx`: passes `flow.settle` as `onConfirm`. No other change in this range.
- `lib/auth/core/use-auth-flow.ts`: `settle` tone type widened to `AuthStatusValue["tone"]` (adds nothing at runtime).
- `e2e/auth-oauth.spec.ts`: three assertions added to each copy test.
- Targeted vitest at `6eaa6b3`: 164 of 164. Orchestrator Playwright `auth-oauth`: 58 of 58.
- Compile-level checks (`tsc`) were not run in this pass; the orchestrator gate runs them.
- No regression found in the covered set.
````````

### Incoming report excerpt (original conflict at line 343)

````````text
| Covered implementation files | n/a | `TODO`, `FIXME`, `as any`, `@ts-ignore` (grep, this pass) | None | No matches. |
| `components/auth/oauth/InAppBrowserNotice.tsx` | 27-33 | The `copyFailed` branch (`execCommand` returns false) is not asserted by the e2e spec; the spec covers success via the old command | Info | Copy failure text is set by the same `onConfirm` call; not exercised by any run. |
| `components/auth/AuthKeys.tsx` | 74-130 | No component unit test; busy, pageshow and hint behaviour rest on the e2e spec | Info | Covered by the passed 58. |
| `proxy.ts` | 16-21 | No unit test for the no-store header copy | Info | Covered by reading and the route tests. |
| Sign-in screen with the wallet panel open | `WalletPicker.tsx:539` | A second `role="status"` exists while the wallet panel is open, alongside `AuthStatus` | Info | Scoped by design (per the `AuthStatus` comment). Not exercised by the e2e count check, which runs with panels closed. |
| `lib/auth/oauth/errors.ts` | 41-56 | Wrapper deviates from core's lookup order (rule 2) | Info | Documented in the file header; precedence pinned by `errors.test.ts`. |

## Unverified Items

- Device and live-provider behaviour, listed under Human Verification (six behaviour items plus the owner dashboards). These are human, not automated.
- The copy-failure branch of the notice (`copyFailed`) is not run by any test at `6eaa6b3`. Automated, low risk. The orchestrator may add an assertion if desired; this is not a gap for the owner.
- `tsc`, lint and the full unit suite at `6eaa6b3`: not run in this pass (method). The orchestrator gate runs them.

## Gaps Summary

No code gaps. Every AOA-01 to AOA-06 must-have is present at `6eaa6b3` and anchored above. The targeted vitest run is green (164/164). The orchestrator's Playwright run of `e2e/auth-oauth.spec.ts` is green (58/58) at the same HEAD, which closes the AOA-06 Playwright portion that the prior record left open. The single live region check passes: the notice copy result is announced through `AuthStatus`, with no toast.

Status is `human_needed` rather than `passed` only because the device, live-provider and owner-dashboard items remain open. Those are owner actions. None of them is a code failure.
````````

### Incoming report excerpt (original conflict at line 403)

````````text
_Verifier: Verify54 (fresh verification at committed HEAD 6eaa6b3, read-only on code; targeted vitest once; orchestrator Playwright log cited; fingerprint via gsd-tools)_
````````

