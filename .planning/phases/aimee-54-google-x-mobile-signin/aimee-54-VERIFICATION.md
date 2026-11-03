---
phase: aimee-54-google-x-mobile-signin
verified: 2026-11-03T09:44:00Z
status: human_needed
score: 7/7 truths evidenced at HEAD e958d1c in code and suite totals; AOA-06 Playwright and SC5 e2e part not verified (no cited log); 0 code gaps
covered_files:
  - ".planning/phases/aimee-54-google-x-mobile-signin/aimee-54-01-PLAN.md"
  - ".planning/phases/aimee-54-google-x-mobile-signin/aimee-54-01-SUMMARY.md"
  - "app/auth/callback/route.test.ts"
  - "app/auth/callback/route.ts"
  - "app/auth/start/[provider]/route.test.ts"
  - "app/auth/start/[provider]/route.ts"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/oauth/InAppBrowserNotice.tsx"
  - "components/auth/oauth/oauth.css"
  - "docs/auth/oauth.md"
  - "e2e/auth-oauth.spec.ts"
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
covered_digest: "v3:sha256:8d42347d6897de458acc74887742e6ce72585de4166077a87c2f354e95bc83f6"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 7/7 (AOA-01 to AOA-06)
  previous_head: ebcf534 (record basis; e2e run logs under /tmp/swc-auth are not cited here)
  verified_head: e958d1c
  gaps_closed: []
  gaps_remaining:
    - "AOA-06 Playwright at 390x844 and the SC5 e2e part: no cited log covers auth-oauth.spec.ts at e958d1c. The spec changed after the prior basis (commits 554d52a and 4602262, after 515c622)."
    - "Final-tree gate at e958d1c is not green (one timeout in lib/markdown-twin.test.ts, not a covered file). The rerun is not complete."
    - "Owner dashboard and device items (Human Verification Required) are unchanged."
  regressions: []
  regression_note: "No regression shown. Covered production changes since the prior basis are lib/members.ts (identityLabel reads the first non-empty handle, same branch order), lib/supabase/server.ts (logs the error name only on a refused cookie write) and lib/supabase/server.test.ts (one new test pinning that log)."
---

# Phase 54: Google and X Mobile Sign-in Verification Report

**Phase Goal:** Google and X sign-in work on a phone, including an old one: a server-started, same-tab PKCE redirect that needs no client JavaScript and never touches email, a callback that explains every failure, an in-app browser notice, recovery copy for app switching and the X login caveat, and an email-less X account that signs in and is labelled by its username (plan objective, AOA-01..AOA-06).
**Verified:** 2026-11-03T09:44:00Z at HEAD `e958d1c` (detached worktree `/tmp/swc-verify5`, clean at start)
**Status:** human_needed
**Re-verification:** Yes. The prior record (2026-10-31) went stale because covered files changed after its basis: `lib/members.ts`, `lib/supabase/server.ts`, `lib/supabase/server.test.ts` and `e2e/auth-oauth.spec.ts`. Every cited line below was re-read at `e958d1c`, not carried forward.

**Scope of what the code proves.** The Gmail symptom ("opens Gmail, we send emails") is NOT reproduced and NOT proven. The code can only show that nothing on the Google or X path sends email or opens a mail client. X's mobile behaviour is external to this code. Whether either symptom is gone is decided on a real phone (Human Verification).

## Verification scope

- HEAD `e958d1c`. The worktree was clean (`git status --short` empty) before and after the reads.
- Read-only commands used: `git rev-parse`, `git status --short`, `git ls-files --error-unmatch`, `git diff --name-only|--stat|--name-status`, `git show <rev>:<path>`, `git log`, `grep`, `sed`, `awk`, and `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` (read-only) run from `/tmp/swc-verify5`.
- Not run: npm, npx, node test or build runs, vitest, Playwright, `next build`, tsc, eslint, installs, servers.
- Runtime identity (`git diff --name-only 488a767 e958d1c`), output verbatim: `.planning/phases/aimee-48-case-study-engine-stage/aimee-48-VERIFICATION.md`, `.planning/phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-VERIFICATION.md`, `vitest.config.mts`. The application runtime at `e958d1c` is identical to `488a767`, so the `488a767` suite and build totals apply to this phase's covered code. They do not cover `vitest.config.mts`, which changed.
- Covered-file changes since the prior basis (`git diff --name-only 4e1f2e0 e958d1c` restricted to the covered set): `e2e/auth-oauth.spec.ts`, `lib/members.ts`, `lib/supabase/server.ts`, `lib/supabase/server.test.ts`. The digest covers 22 implementation files plus the phase's PLAN and SUMMARY (24 entries).
- Shared modules imported by covered files that changed since 4e1f2e0, outside the covered set and therefore outside this digest: `lib/supabase/config.ts` (values are now `.trim()`ed; used by `app/auth/start/[provider]/route.ts:8` and `lib/auth/core/methods.ts:1`). Not a gap; noted so the digest is read correctly.

## Evidence logs (cited lines)

| Log | Lines cited | What it shows |
|-----|-------------|---------------|
| `/tmp/chain-preflight.log` | 27 `Test Files 204 passed (204)`; 28 `Tests 4139 passed (4139)`; 228 `ok build`; 229 `gated commit 488a767` | Gated preflight at `488a767`. Runtime identical to `e958d1c`. Totals only; passing files not listed. |
| `/tmp/chain.log` | line 5 `PREFLIGHT_EXIT=0 head=488a767…` | Preflight exit 0 at `488a767`. |
| `/tmp/final-preflight.log` | 46 `Test Files 1 failed \| 203 passed (204)`; 47 `Tests 1 failed \| 4138 passed (4139)`; 26 and 33 the `lib/markdown-twin.test.ts` timeout | Gated preflight at `e958d1c`. One host-load timeout, no assertion failure. The build did not run. **Not a green final-tree gate.** |
| `/tmp/rerun-watch.log` | line 1 only: `09:41:49 watch start head=e958d1c…` | Rerun started; no `PREFLIGHT_EXIT=0` line; `/tmp/final2-preflight.log` absent. **Not cited as a pass.** |
| `/tmp/chain-e2e-head.log`, `/tmp/chain-e2e-control.log` | line 474 `24 passed`, line 456 `17 failed` (HEAD); line 546 `20 passed`, line 525 `20 failed` (control) | Three specs only: stage, case-study-stage, motion-recovery. **No `auth-oauth` spec appears (zero matches).** |

Not cited, by rule: `/tmp/swc-auth/oauth-full.log` (run-C, 58 passed) and the orchestrator-observed runs of the prior record.

## Goal Achievement

### Observable Truths

Each row cites HEAD lines re-read in this pass. "Suite" means the `488a767` totals applied to identical runtime code.

| # | Truth | Status | Evidence at e958d1c |
|---|-------|--------|---------------------|
| 1 | `GET /auth/start/{google,x}` starts OAuth with PKCE on the server, sets the verifier cookie on the 302, sends `prompt=select_account` for Google only, validates `next`, answers no-store, 404s any other provider, and 303s to `/login` with a code and ref when Supabase is unconfigured or the call fails. The user agent is never read (AOA-01) | ✓ VERIFIED (code; suite) | `app/auth/start/[provider]/route.ts:18` unknown provider → 404 with `Cache-Control: private, no-store` before any Supabase call (`NO_STORE` at `:11`); `:20` `safeNext(...)`; `:25-30` redirect helper; `:28` `Cache-Control` set to no-store; `:36` `!supabaseReady` → `refuse(failure("not_configured", provider))`; `:38` `serverSupabase(sink)`; `:39` the single `signInWithOAuth` call (`oauthOptions` builds `prompt`). Route tests: 9 `it(` blocks in `route.test.ts`. |
| 2 | The Google and X keys are same-tab anchors to the start route, so they work with JavaScript off, and no email path exists on the Google or X flow (AOA-01, AOA-04) | ✓ VERIFIED (code; grep this pass) | `components/auth/AuthKeys.tsx:145` `<a className="auth-key" href={startHref(k.id, next)} onClick={onStart(k.id)} …>`; `lib/auth/oauth/start.ts:8-10` `startHref`. No `next/link` in `AuthKeys.tsx` or `components/auth/oauth/*` (grep empty). Grep this pass over `components/auth/AuthKeys.tsx`, `lib/auth/oauth`, `app/auth/start`, `app/auth/callback` for `mailto`, `signInWithOtp`, `emailRedirectTo`: no output. `signInWithOtp` appears only at `components/auth/EmailPanel.tsx:25` (the Email key). Disabled-method branch at `AuthKeys.tsx:148-152`. |
| 3 | `/auth/callback` reads `error`, `error_code`, `error_description` before the code, maps them with fixed precedence, exchanges the code exactly once, continues to `next` only for a duplicate delivery that finds the user signed in, redirects every failure to `/login?error&ref&next`, and never logs a code, verifier, token or URL (AOA-02) | ✓ VERIFIED (code; suite) | `app/auth/callback/route.ts:23` `safeNext`; `:28` `sink`; `:36` `refuse`; `:41-42` `callbackFailure(params)` runs first and refuses before any exchange; `:46-47` one `serverSupabase(sink)` and one `exchangeCodeForSession(code)`. `:37` `authLog` receives event, method, outcome, code, uaClass and ref only. `lib/auth/oauth/errors.ts:14` `MAX_PARAM_CHARS = 512`; `:21-31` `readCallbackParams`; `:40` comment on the documented precedence deviation from core. Route tests: 16 `it(` blocks in `app/auth/callback/route.test.ts`. |
| 4 | A known in-app browser sees an "Open in your browser" notice with steps, Copy link and a "Show the keys anyway" override in place of the Google and X keys; email, text and wallet stay usable; an unknown or empty user agent is never blocked (AOA-03) | ✓ VERIFIED (code; suite) | `AuthKeys.tsx:74-75` `useSyncExternalStore(noSubscription, () => navigator.userAgent, () => "")` and `detectEnvironment`; `:100` `noticeShown = env.inApp !== null && !keysForced && (methods.google \|\| methods.x)`; `:141-142` the notice replaces only the OAuth keys; `:154-166` panel keys still render. `components/auth/oauth/InAppBrowserNotice.tsx:39` `<section className="oauth-notice">`, `:64` close. Copy: `lib/auth/oauth/messages.ts:38-41` `returnHints`, `:43-58` `noticeCopy`. Notice URL rules: `lib/auth/oauth/notice.ts` (https only, semicolons escaped). |
| 5 | Busy is reset on a bfcache return, overlapping starts are blocked, and a return without a callback shows the X or Google hint (AOA-04, D-10) | ✓ VERIFIED (code; suite for the helpers; e2e and bfcache not verified) | `AuthKeys.tsx:79-97` `useEffect` with `pageshow`; `:81` `if (restored)` releases the busy shell; `:86` `loadPending()`; `:89` hint shown unless the URL has `error`. `:105-109` `onStart` returns early while locked and ignores modified or non-primary clicks; `:114-115` `newPending` and `savePending` before navigation. `:145` `aria-busy` and `aria-disabled`; `:160` `disabled={locked \|\| !k.on}`. Hint copy `messages.ts:38-41`. |
| 6 | An X account without an email signs in and is labelled by its username; the wallet label is unchanged (AOA-04) | ✓ VERIFIED (code; suite) | `lib/members.ts:45` `identityLabel`: `:46` email, `:47` phone, `:50` `preferred_username` then `user_name`, trimmed, one leading `@` stripped, capped at `HANDLE_MAX`, returned as `@handle`; `:51` the handle branch; `:53` wallet branch; `:58` `"Member"`. The change since the prior basis (`displayName` now picks the first non-empty string; `lib/members.ts:10-14`) keeps the same order. Callback test "signs in an X account that has no email" is in `route.test.ts`. Label tests: `lib/members-identity.test.ts`, 6 `it(` blocks. |
| 7 | `docs/auth/oauth.md` lists the Supabase, Google Cloud and X Developer Portal steps, the X log-in-first caveat, the Google two-step prompt note and how to read Auth logs (AOA-05); Vitest and Playwright at 390x844 cover the builders, mapping, both routes, the label, and the first request after tapping Google (AOA-06) | ◐ PARTIAL. Doc present and unchanged since 4e1f2e0; Vitest portion passed (suite); Playwright portion not verified | `docs/auth/oauth.md` is unchanged since 4e1f2e0 (`git diff --name-only 4e1f2e0 e958d1c` does not list it), so the prior record's section cites carry forward (not re-read here). Vitest: suite totals at `488a767`. Playwright at 390x844 and the first-request assertion: `e2e/auth-oauth.spec.ts` changed after the prior basis (commits 554d52a, 4602262); no cited log covers it at e958d1c. |

**Score:** 7 truths evidenced in code and suite totals at `e958d1c`. Truth 7 is partial: its Playwright portion is not verified. 0 code gaps.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/oauth/codes.ts` | Provider allow-list, supabase and callback code tables | ✓ VERIFIED (code) | Consumed by `lib/auth/core/errors.ts:1-2`. |
| `lib/auth/oauth/messages.ts` | One message per OAuth code, `returnHints`, `noticeCopy` | ✓ VERIFIED (code) | `:4` `Record<OAuthCode, AuthMessage>`; `:35` close; `:38-41` `returnHints`; `:43-58` `noticeCopy`. |
| `lib/auth/oauth/start.ts` | Allow-list guard, `startHref`, `callbackUrl`, `oauthOptions` | ✓ VERIFIED (code) | `:8-10` `startHref`; `:14` `callbackUrl` writes `?next=&provider=`. |
| `lib/auth/oauth/errors.ts` | `readCallbackParams`, `callbackFailure`, `loginRedirect` | ✓ VERIFIED (code) | `:14`, `:21-31`, `:40`. |
| `lib/auth/oauth/notice.ts` | `handoffUrl`, `androidChromeIntent` | ✓ VERIFIED (code; suite) | Wired into `InAppBrowserNotice.tsx`. |
| `lib/supabase/server.ts` | `serverSupabase(responseHeaders?)` copying `setAll` headers; refused cookie write logged by name only | ✓ VERIFIED (code; suite) | `:13-14` copies every header onto the sink before the cookie write; `:16` `list.forEach(store.set)`; `:19` `console.warn("supabase cookie write refused", { hop, error: err.name })`. The value is never logged. The new test in `lib/supabase/server.test.ts` (5 `it(` blocks) pins this. |
| `proxy.ts` | No-store copied from `setAll` on refresh | ✓ VERIFIED (code) | `:16` `setAll(list, headers)`; `:22`; `:30` matcher includes `/auth/:path*`. No unit test for `proxy.ts` itself. |
| `app/auth/start/[provider]/route.ts` | Only caller of `signInWithOAuth`, `GET` only | ✓ VERIFIED (code; grep) | Only `signInWithOAuth` call in `app`, `components`, `lib` outside tests: `route.ts:39`. |
| `app/auth/callback/route.ts` | Hardened callback, single exchange | ✓ VERIFIED (code; suite) | `:41-42`, `:46-47`. |
| `lib/members.ts` `identityLabel` | `@handle` for an email-less X account | ✓ VERIFIED (code; suite) | `:45-58`. |
| `components/auth/AuthKeys.tsx` | Anchors, busy, pageshow, hint, notice host | ✓ VERIFIED (code) | `:74-166`. No component unit test; covered by e2e only. |
| `components/auth/oauth/InAppBrowserNotice.tsx` + `oauth.css` | Notice and the lane's CSS | ✓ VERIFIED (code) | `AuthKeys.tsx:12` imports the CSS. |
| `e2e/auth-oauth.spec.ts` | 390x844 and desktop proof against the fake | ◐ NOT VERIFIED at e958d1c | Changed after the prior basis (554d52a, 4602262). No cited log. |
| `docs/auth/oauth.md` | Owner checklist, no values | ✓ VERIFIED (unchanged since 4e1f2e0; content carried forward) | Not re-read in this pass. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Start route `redirectTo` | Callback reader | Same `next` and `provider` names | ✓ WIRED | `start.ts:14` writes `?next=&provider=`; `errors.ts:21-31` reads `provider`; `route.ts:23` reads `next`. |
| `oauth/codes.ts` + `messages.ts` | `lib/auth/core/errors.ts` | `oauthCodes`, `oauthMessages`, `callbackCodes`, `supabaseCodes` | ✓ WIRED (static) | `errors.ts:1-2` imports. |
| `AuthKeys` | `detectEnvironment` | Client-only classification | ✓ WIRED | `AuthKeys.tsx:75`; the start route does not import it. |
| Route log lines | `/login` ref | `authLog` + `failure().ref` | ✓ WIRED (code) | `callback/route.ts:37` logs the same `ref` passed to `loginRedirect`. |
| `serverSupabase(sink)` | Redirects of both routes | Sink copied onto `NextResponse.redirect` | ✓ WIRED | `start/route.ts:22,38`; `callback/route.ts:28,46`. |
| `identityLabel` | `/account` | Import | ✓ WIRED | `app/account/page.tsx:9,61` (unchanged since the prior record). |
| `e2e/auth-oauth.spec.ts` | Fake Supabase harness | Helpers | ◐ NOT VERIFIED | Spec result not in any cited log. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Start route | `data.url` | `@supabase/ssr` PKCE client; route tests parse the authorize URL | Yes (unit) | ✓ FLOWING (unit) |
| `/login` status | `error`, `ref` → `AuthStatus` | `loginRedirect` → page → `oauthMessages` | Yes in code | ✓ FLOWING (code) |
| `AuthKeys` hint | `loadPending()` | `savePending` in `onStart` (`:114-115`) | Yes in code | ✓ FLOWING (code) |
| `/account` label | `user.user_metadata.preferred_username` | Supabase X identity payload | Yes in unit tests with an X-shaped user; a live payload was not read | ⚠️ UNVERIFIED on live (owner device check) |

### Behavioral Spot-Checks

| Behavior | Source | Result | Status |
|----------|--------|--------|--------|
| Full unit suite at `488a767` (identical runtime) | `chain-preflight.log:27-28` | `204 passed (204)`; `4139 passed (4139)` | ✓ PASS (totals; not re-run) |
| Full unit suite at `e958d1c` | `final-preflight.log:46-47` | `203 passed (204)`; `4138 passed (4139)`; failing file `lib/markdown-twin.test.ts` only | ◐ NOT GREEN. No auth file is named as failing (inference from the single failing file) |
| No email path in the lane | `rg`-equivalent grep, this pass | no output | ✓ PASS (grep) |
| One OAuth call site | grep, this pass | `app/auth/start/[provider]/route.ts:39` only | ✓ PASS (grep) |
| No redirect-suppress flag | grep `skipBrowserRedirect\|skip_http_redirect`, this pass | no output | ✓ PASS (grep) |
| Auth e2e incl. `auth-oauth.spec.ts`, desktop and 390x844 | none cited | none | NOT VERIFIED |
| Keyless build at `e958d1c` | none run at `e958d1c` | — | NOT VERIFIED at this HEAD (`488a767` build log `chain-preflight.log:228`, identical runtime, is inference only) |

Probe execution (Step 7c): no probe scripts declared for this phase; skipped.

### Requirements Coverage

| Requirement | Description | Status | Evidence |
|-------------|-------------|--------|----------|
| AOA-01 | Server-started PKCE start route, no-store, 404 for unknown providers, same-tab keys | ✓ SATISFIED in code | Truths 1, 2 |
| AOA-02 | Callback maps provider and Supabase errors to `/login?error&ref` with message and next action; one exchange; no secret logging | ✓ SATISFIED in code | Truth 3 |
| AOA-03 | Known in-app browser gets the notice; other methods stay usable; unknown agent never blocked | ✓ SATISFIED in code | Truth 4 |
| AOA-04 | No email path on the Google path; Back or bfcache resets busy; email-less X labelled by username | ✓ SATISFIED in code; bfcache and on-device outcome not verified | Truths 2, 5, 6 |
| AOA-05 | Owner checklist names every Supabase, Google Cloud and X Portal setting | ✓ SATISFIED as a document (carried forward) | Truth 7; whether the dashboards hold those values is Human Verification |
| AOA-06 | Vitest and Playwright at 390x844 prove routes, mapping, detection, and the no-OTP first request | ◐ PARTIAL | Vitest portion: suite totals. Playwright portion: not verified at e958d1c. |

REQUIREMENTS.md maps AOA-01 to AOA-06 to Phase 54. No orphaned requirements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Covered implementation files | n/a | `TODO`, `FIXME`, `XXX`, `HACK`, `as any`, `@ts-ignore`, `@ts-expect` (grep, this pass) | None | No matches in the covered implementation set. |
| `e2e/auth-oauth.spec.ts` | n/a | `console.log` of the redirect chain (prior record) | Info | Test diagnostic only; not re-read in this pass. |
| `lib/auth/oauth/start.ts` | 13-14 | `callbackUrl` exported for tests and used inside `start.ts` | Info | Not dead; pinned by the round-trip test. |
| `proxy.ts` | 16-22 | No unit test for the no-store header copy | Info | Verified by reading plus `serverSupabase` and route tests. |
| `components/auth/AuthKeys.tsx` | n/a | No component unit test | Info | Busy, pageshow, hint and notice are covered only by e2e, which is not verified at e958d1c. |
| `lib/auth/oauth/errors.ts` | 40 | Wrapper deviates from core's lookup order | Info | Documented; precedence pinned by `errors.test.ts`. |

## Human Verification Required

Every automated check above passes or is listed as not verified. These cannot be settled from code:

1. **The Gmail symptom (device).** On an old Android and an old iPhone signed in to Gmail with the Gmail app installed, tap Google with and without a 2-step prompt, and finish approval in the Gmail app. Confirm no email is sent and the visitor lands signed in. Also open the login link from inside Gmail and tap Google. The root cause is **not proven**. **Open.**
2. **X on a phone (device and external).** X logged out of x.com in the phone browser (x.com answers a 404 on the authorize page, which is X's behaviour and cannot be observed here), then log in at x.com and retry from the hint. On Android with the X app installed, check whether the app takes over the authorize link ([INFERENCE], untested). **Open.**
3. **Instagram and Facebook in-app browsers on a real phone.** The notice shows; Copy link and Open in Chrome behave; email, text and wallet stay usable. **Open.**
4. **An X account with no confirmed email** signs in against the live project and `/account` shows its `@handle`. The live `external_x_email_optional` was read as true on 2026-10-28 (prior record); GoTrue's no-link behaviour is from source reading only. **Open.**
5. **JavaScript off or a very old browser:** the anchors reach the provider. The script parse floor is Safari 16.4 / Chrome 94 (prior record). **Open.**
6. **A real bfcache Back** from a provider page: headless Chromium disables bfcache, so only a synthetic `pageshow` was exercised by the prior run. **Open.**
7. **Owner dashboard state** (nothing was written to a hosted system): Supabase Site URL, Redirect URLs per environment, Google and X providers enabled with "Skip nonce check" off, `external_x_email_optional` on, the project email limit; Google Cloud redirect URI and consent screen *In production*; X Developer Portal OAuth 2.0 Web App, callback, "Request email from users", usage credits; Vercel `NEXT_PUBLIC_SITE_URL` equals the production host. `docs/auth/oauth.md` is the checklist. **Open.**

## Unverified Items

- `e2e/auth-oauth.spec.ts` at `e958d1c` (AOA-06 Playwright portion; SC5 e2e part; truths 2 and 5 behaviour beyond the code anchors). No cited log.
- The prior record's run-C result (58 passed) is not admissible here, and the spec has changed since.
- `docs/auth/oauth.md` content was not re-read; carried forward on the basis that it is unchanged since 4e1f2e0.
- Final-tree gate at `e958d1c` is not green (`final-preflight.log:46-47`). The rerun has not completed.
- Standalone `tsc` at `e958d1c`: not run.

## Gaps Summary

No code gaps. Every AOA-01 to AOA-05 must-have is present at HEAD and anchored above. AOA-06's Playwright portion is not verified, and the status is `human_needed` because of that, the device items, and the owner's dashboard checks. None of these is a code failure.

Caveats, stated exactly:
- The Gmail symptom is not reproduced and not proven fixed. The code shows only that the Google and X path sends no email and calls no `signInWithOtp`.
- The e2e specs run against a fake Supabase, not the live project.

---

_Verifier: gsd-verifier (read-only refresh at e958d1c; fingerprint via `gsd-tools query verification.fingerprint`)_
