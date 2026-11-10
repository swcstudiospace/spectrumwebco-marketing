---
phase: aimee-54-google-x-mobile-signin
verified: 2026-11-10T18:56:55Z
status: human_needed
score: "8/8 truths verified by evidence at a0104f6 (whole-tree Vitest 4469/4469; auth-oauth Playwright carried from the full pre-merge run and byte-identical covered files); 0 code gaps; device, live-provider and owner-dashboard items open"
covered_files:
  - ".planning/phases/aimee-54-google-x-mobile-signin/aimee-54-01-PLAN.md"
  - ".planning/phases/aimee-54-google-x-mobile-signin/aimee-54-01-SUMMARY.md"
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
  - "lib/members-identity.test.ts"
  - "lib/members.ts"
  - "lib/supabase/server.test.ts"
  - "lib/supabase/server.ts"
  - "proxy.ts"
covered_digest: "v3:sha256:e350d409975df838ec084577559ac66020d32ee7ef77825439ffb9327d7f47b0"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "7/7 truths verified at 6eaa6b3 (targeted vitest 164/164; orchestrator Playwright auth-oauth 58/58)"
  previous_head: 6eaa6b3
  verified_head: a0104f6
  gaps_closed: []
  gaps_remaining:
    - "Device, live-provider and owner-dashboard checks (Human Verification Required) remain open. They are owner actions, not code gaps."
  regressions: []
  regression_note: "Covered-file changes since 6eaa6b3: only e2e/auth-oauth.spec.ts (+4/-3). The change wraps three indexed reads in must() from lib/must for noUncheckedIndexedAccess; assertions are unchanged. The change landed on the pre-merge branch tip 1d4517d. Between 1d4517d and a0104f6 (the merge with upstream 2de9701) no covered path changed (git diff empty for every covered path). The digest moved from v3:sha256:4aafd2a1... (6eaa6b3) to the value above solely because of that spec change. No behavioural regression found by reading the diff."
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
