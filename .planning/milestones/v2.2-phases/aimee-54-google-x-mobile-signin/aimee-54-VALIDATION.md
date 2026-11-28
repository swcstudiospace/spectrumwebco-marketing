---
phase: aimee-54-google-x-mobile-signin
slug: google-x-mobile-signin
status: gaps_found
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
refresh_status: current_tree_reassessed_partial
refresh_task: Validate54 Nyquist creation
refresh_correlation: validate54-2026-11-26
---

# Phase 54 — Nyquist validation

Coverage audit of plan `aimee-54-01` `must_haves` (AOA-01..AOA-06,
`.planning/milestones/v2.2-REQUIREMENTS.md` lines 170–177; all six marked `[x]` shipped)
against behavior tests on the **current tree** (HEAD `928ea76`). There was no prior
`aimee-54-VALIDATION.md`; this is the first. `verification.status` is `stale` (covered
file `aimee-54-01-SUMMARY.md` moved since the verifier last ran; no other covered file
moved) and `nyquist_compliant` stays `false`: the vitest behavioural cores are freshly
green at HEAD and the Playwright inventory is enumerated at HEAD, but the e2e execution,
a real phone, the live providers and the owner dashboards were not run here. Historical
signal (`aimee-54-VERIFICATION.md` re-verification 2026-11-18 at `ea6cda0`: 7 files,
81/81 targeted vitest; `auth-oauth` green inside the full 458-test Playwright run at
`54d1d8c`; `human_needed` with 8 owner device/live/dashboard items open) is adopted as
cited evidence, **not** inherited as a re-verified result. `git diff ea6cda0 HEAD` over
every phase-54 code path (`app/auth/start`, `app/auth/callback`, `components/auth/*`,
`lib/auth/oauth`, `lib/members.ts`, `lib/supabase/server.ts`, `proxy.ts`, `lib/http.ts`)
is empty, so the cited evidence still describes HEAD byte-for-byte; only the phase archive
move (`.planning/phases/` → `.planning/milestones/v2.2-phases/`) separates the two tips.
The Gmail symptom ("opens Gmail, we send emails") is **not reproduced and not proven
fixed**: the code shows only that nothing on the Google or X path sends email or opens a
mail client. Whether the symptom is gone is decided on a real phone (HUMAN-1). X's mobile
behaviour (logged-out 404, "Something went wrong", app capture, pay-per-usage balance)
is external to this code and is recorded as human items, never as passing.

Fresh current-tree evidence (this file):

- `npx vitest run app/auth/callback/route.test.ts "app/auth/start/[provider]/route.test.ts" lib/auth/oauth/start.test.ts lib/auth/oauth/errors.test.ts lib/auth/oauth/notice.test.ts lib/supabase/server.test.ts lib/members-identity.test.ts` → **7 files, 81/81 passed** (0.82 s test time, 1.87 s wall, vitest 5.1.1) — reproduces the verifier's 81/81 at HEAD `928ea76`.
- `grep -rn "mailto\|signInWithOtp\|emailRedirectTo" components/auth/AuthKeys.tsx components/auth/oauth lib/auth/oauth "app/auth/start" "app/auth/callback"` → **no match (exit 1)**.
- `grep -rn "signInWithOAuth" app components lib --include="*.ts" --include="*.tsx"` excluding `.test.` → exactly one hit: `app/auth/start/[provider]/route.ts:39`.
- `grep -rn "skipBrowserRedirect\|skip_http_redirect" app lib components --include="*.ts" --include="*.tsx"` excluding `.test.` → **no match (exit 1)**.
- `npx playwright test e2e/auth-oauth.spec.ts --list` → **58 tests enumerated** (both profiles, 390x844 mobile and desktop). Enumerated only; not executed — execution needs a built server and a browser gate out of scope for this file.
- `docs/auth/oauth.md` headings at HEAD: What the flow does (:7), Supabase Dashboard (:23), Google Cloud Console (:48), X Developer Portal (:56), Vercel (:67), What a phone does (:74), Reading failures (:102), Device checks that remain (:128). Secrets grep (`sb_secret_` / `sb_publishable_` / `eyJ…` / `apps.googleusercontent.com` / `xpfoidcvbwmpbwodjvqb`) → **no match (exit 1)**.
- Not re-run here: full `npx vitest run`, `npx tsc --noEmit`, `npm run lint`, keyless build, e2e execution. The swarm wave gates own those.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1 (node project, `lib/**/*.test.ts`, `app/**/*.test.ts`); @playwright/test on bundled Chromium (`testDir: "e2e"`) |
| **Config file** | `vitest.config.mts`, `playwright.config.ts` |
| **Quick run command** | `npx vitest run app/auth/callback/route.test.ts "app/auth/start/[provider]/route.test.ts" lib/auth/oauth/start.test.ts lib/auth/oauth/errors.test.ts lib/auth/oauth/notice.test.ts lib/supabase/server.test.ts lib/members-identity.test.ts` |
| **Full phase command** | Quick run command above && `npm run test:e2e -- e2e/auth-oauth.spec.ts` (e2e enumerated 58 here, not executed) |
| **Estimated runtime** | vitest about 2 s wall for the 7 files; e2e is a multi-minute browser gate |

## Requirement Verification Map

| Req | Behaviour | Automated test | Status |
|-----|-----------|----------------|--------|
| AOA-01 | `GET /auth/start/{google\|x}` starts OAuth on the server with PKCE (verifier cookie on the 302, `prompt=select_account` for Google only, `next` validated via `safeNext`, no-store headers), 404 for unknown providers, keys are same-tab anchors to it so they work without client JavaScript. | Re-run green here: `app/auth/start/[provider]/route.test.ts` (real `serverSupabase` + `@supabase/ssr`: 302 to authorize, `s256`, `code_challenge`, `-code-verifier` cookie, no-store, unsafe `next` fallback, 404 before cookies, 303 on not-configured/throw, no user-agent gating, log carries `ref` and no PKCE material), `lib/auth/oauth/start.test.ts` (allow-list, `next` round-trip, Google-only prompt, never `skipBrowserRedirect`), `lib/supabase/server.test.ts` (headers copied, not appended). Greps above pin the single `signInWithOAuth` call site and zero `skipBrowserRedirect` outside tests. | ✅ green (unit leg re-run); ⚠️ e2e leg enumerated, not executed |
| AOA-02 | `/auth/callback` reads provider and Supabase error parameters first (`access_denied`, verifier missing/flow expired, `email_needs_verification`, `signup_disabled`, unexpected), redirects to `/login?error=<code>&ref=<id>` with message and next action, exchanges the code exactly once, never logs code/verifier/token. | Re-run green here: `lib/auth/oauth/errors.test.ts` (22-row precedence table incl. `access_denied`+`unexpected_failure` → `cancelled`, description-only verifier/flow-state → `interrupted_flow`, never carries raw description), `app/auth/callback/route.test.ts` (7-row provider-error table, single exchange, duplicate delivery only for the lost-verifier shape, email-less X succeeds, no-store on every outcome, never logs code/description). | ✅ green |
| AOA-03 | A known in-app browser gets an "Open in your browser" notice with Copy link and steps instead of an OAuth redirect Google would block; email, wallet and text stay usable; an unknown user agent is never blocked. | Re-run green here: `lib/auth/oauth/notice.test.ts` (encoding, Chrome `intent://` with https fallback, null for non-https, semicolon escaping). E2E notice cases (Instagram iOS, Facebook Android: notice replaces keys, "Show the keys anyway", Copy link + no-Clipboard fallback, Android intent over https only, server never gates, unrecognised browser never blocked) enumerated at HEAD within the 58 — not browser-executed here. | ⚠️ unit leg green; e2e leg present-enumerated; real WebViews human (HUMAN-4) |
| AOA-04 | The Google path contains no email code path (search + first request in e2e), a Back/bfcache return resets busy, an X account without an email signs in and is labelled by its username. | Re-run green here: no-email grep exit 1 above; `lib/members-identity.test.ts` (email/phone beat the handle, `@handle` not a clipped id, `user_name` fallback, no doubled `@`, 40-char cap, wallet unchanged, `Member` fallback). E2E first-request-is-authorize with zero `POST /auth/v1/otp`, JS-off anchors, busy lock + synthetic `pageshow persisted` reset and return-hint cases are present-enumerated (58), not executed. | ⚠️ unit+grep leg green; bfcache and live-X legs human (HUMAN-5, HUMAN-7) |
| AOA-05 | The owner checklist lists the exact Supabase, Google Cloud and X Developer Portal settings per environment, including `external_x_email_optional`, the X "log in to x.com first" caveat and the Google two-step "Google prompt" note. | Re-verified here: `docs/auth/oauth.md` headings (:7/:23/:48/:56/:67/:74/:102/:128) present at HEAD; secrets grep exit 1. Hosted settings themselves are owner actions — no provider or dashboard was contacted. | ⚠️ document leg green; dashboards human (HUMAN-8) |
| AOA-06 | Vitest covers the start route, the callback mapping and the in-app detection use; Playwright at 390x844 proves the first request after tapping Google is the authorize request with no OTP call, and that cancel/deny/interrupted/in-app returns end in a clear state. | Vitest leg re-run green here (7 files, 81/81). Playwright leg enumerated 58 at HEAD (`auth-oauth.spec.ts:104` first-request-is-authorize, `:157` JS-off, `:240` six callback returns, `:306` in-app suites). Execution not run here — the "first request is authorize with no OTP" behaviour is proven only by the cited 458-test run at `54d1d8c`, whose phase bytes match HEAD. | ⚠️ vitest green; e2e enumerated, execution historical-cited |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 54-01-01 | 01 | 2 | AOA-01, AOA-02, AOA-03, AOA-04 | T-54-01, T-54-02 | Pure builders only; `next` is encoded into `redirect_to`/`/login` URLs, never executed; allow-list rejects unknown providers | unit | `npx vitest run lib/auth/oauth` | ✅ | ✅ green (re-run within 81/81) |
| 54-01-02 | 01 | 2 | AOA-01 | T-54-04 | `set` (not `append`) on the caller's sink; cookie-write failure still copies headers, still swallows the Server-Component error | unit | `npx vitest run lib/supabase/server.test.ts` | ✅ | ✅ green (re-run within 81/81) |
| 54-01-03 | 01 | 2 | AOA-01 | T-54-01, T-54-02, T-54-03, T-54-04 | Unknown provider 404s before cookies/Supabase; provider message never enters the `/login` URL; user agent is log-only | unit | `npx vitest run "app/auth/start"` | ✅ | ✅ green (re-run within 81/81) |
| 54-01-04 | 01 | 2 | AOA-02 | T-54-03, T-54-06 | `callbackFailure` runs before any exchange; a failure never exchanges even with a code; duplicate-delivery fallback only for the two verifier shapes | unit | `npx vitest run "app/auth/callback"` | ✅ | ✅ green (re-run within 81/81) |
| 54-01-05 | 01 | 2 | AOA-04 | T-54-10 | Label only: `@handle` never authorises anything; profile keyed on `user.id`; no `linkIdentity` | unit | `npx vitest run lib/members-identity.test.ts` | ✅ | ✅ green (re-run within 81/81) |
| 54-01-06 | 01 | 2 | AOA-01, AOA-03, AOA-04 | T-54-07, T-54-08, T-54-09 | Plain anchors (no `next/link` prefetch); user agent is client-side advice with an override and never gates; intent/clipboard built only from own https origin with every part encoded | unit-typecheck + grep | `npx tsc --noEmit` (not re-run) + `rg -n "signInWithOAuth" app components lib --glob "!*.test.ts"` (re-run: only the start route); `rg -n "skipBrowserRedirect"` (re-run: exit 1) | ✅ | ⚠️ source-verified; tsc not re-run |
| 54-01-07 | 01 | 2 | AOA-04, AOA-06 | — | Fake-Supabase harness only; no live provider in the suite | e2e | `npm run test:e2e -- e2e/auth-oauth.spec.ts` | ✅ | ⚠️ present, enumerated 58, not executed |
| 54-01-08 | 01 | 2 | AOA-05 | — | Names only in the checklist; no secret value is written or committed | grep | `rg -n "sb_secret_\|sb_publishable_\|eyJ[A-Za-z0-9_-]{10,}\|apps\.googleusercontent\.com\|xpfoidcvbwmpbwodjvqb" docs/auth/oauth.md` (re-run: exit 1) | ✅ | ✅ green (re-run) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky / human_needed / gaps_found*

Row accounting (8 rows): 6 re-run green (vitest tasks 1–5 via the 81/81, docs task 8 via grep), 2 present-but-not-executed
(e2e browser gate, tsc leg). No failing test, no missing artifact, no broken key link was found on the current
tree. Key links re-verified: (1) `start.ts` `callbackUrl` (`?next=&provider=`) agrees with `errors.ts`
`readCallbackParams` parameter names; (2) `oauth/codes.ts` + `messages.ts` are composed by
`lib/auth/core/errors.ts` (a code missing a message fails typecheck); (3) `AuthKeys` classifies with
`detectEnvironment` while the start route does not gate on the user agent; (4) the `/login` `ref` equals the
`authLog` `ref`; (5) `serverSupabase(sink)` feeds no-store headers into both routes' redirects.

## Wave 0 Requirements

No Wave 0 gaps. All phase requirements are covered by the existing vitest node project
(`lib/auth/oauth`, `app/auth/*`, `lib/supabase/server.test.ts`, `lib/members-identity.test.ts`) and by
`e2e/auth-oauth.spec.ts` against the phase-53 fake-Supabase harness (`e2e/support/fake-supabase.mjs`,
`e2e/support/login.ts`). No new dependency, no new config, no new runner was needed.

## Manual-Only Verifications

| Behaviour | Requirement | Why Manual | Test Instructions |
|-----------|-------------|------------|-------------------|
| Old Android and old iPhone, Gmail app installed: tap Google with and without the 2-step Google prompt, finish approval in the Gmail app | AOA-04 | Needs a real phone, a real Google account and the Gmail app; the Gmail root cause is unproven by code | Record device, OS, browser, prompt on/off, result. Expected: no email sent by the site; signed in, or `/login` with a message and a ref. |
| Open the login link from inside Gmail (Android Custom Tab, iOS embedded view), tap Google | AOA-03, AOA-04 | Gmail's own tab presents as a normal Chrome/Safari and cannot be detected or reproduced from code | Record surface and result. Expected: reaches Google and returns signed in, or ends on `/login` with a message. |
| X logged out of x.com in the phone browser, tap X, then log in at x.com and retry from the hint; Android with the X app installed | AOA-04, AOA-05 | X's mobile behaviour is external to this code; needs a real device and a real X account | Expected: logged-out case shows X's 404 and the hint; logged-in retry completes; app capture recorded as observed or not observed. |
| Instagram (iOS) and Facebook (Android) in-app browsers on real phones | AOA-03 | Real WebViews differ from the emulated user agents used in Playwright; `intent:` honoring is untested | Expected: notice replaces Google/X keys, Copy link works with status confirmation, Open in Chrome works on Android, email/text/wallet stay usable, "Show the keys anyway" restores the keys. |
| An X account with no confirmed email signs in against the live project | AOA-04 | Needs the live X provider and a real X account; GoTrue no-link behaviour is a source reading only | Expected: signs in; `/account` shows its `@handle`. Includes owner-checklist item 15 (unconfirmed X email creates a separate member). |
| JavaScript off, or a very old browser: tap Google and X | AOA-01, AOA-04 | The headless JS-off test covers the markup, not an old engine (parse floor Safari 16.4 / Chrome 94) | Expected: anchors reach the provider. Needs a real old device or a configured browser profile. |
| Real bfcache Back from a provider page on a phone | AOA-04 | Headless Chromium disables bfcache; the automated test dispatches a synthetic `pageshow persisted` | Expected: keys not stuck busy; return hint shows once. |
| Owner dashboards, read only: Supabase Site URL + Redirect URLs per env, Google/X providers (Skip nonce check off), X `external_x_email_optional` on, email rate limit; Google Cloud redirect URI + consent screen In production; X Developer Portal OAuth 2.0 Web App + callback + Request email + usage credits; Vercel `NEXT_PUBLIC_SITE_URL` = production host, unset on previews | AOA-05 | Hosted settings are owner actions; nothing here contacted a provider or dashboard | Each setting must match `docs/auth/oauth.md`; the owner records results (`docs/auth/owner-checklist.md` items 1, 8, 9, 11, 15). |

## Warnings

- **W-1 (stale verification, not a code gap):** `verification.status` is `stale` only because the
  covered file `aimee-54-01-SUMMARY.md` moved (phase archive). This file does not re-bind the verifier
  digest and makes no `passed` claim; a verifier re-run at HEAD would clear the staleness without
  changing any verdict, since `git diff ea6cda0 HEAD` over the phase code is empty.
- **W-2 (e2e evidence is historical-cited, not re-executed):** `e2e/auth-oauth.spec.ts` is enumerated
  at HEAD (58) but was not browser-executed in this file; its green verdict rests on the full 458-test
  run at `54d1d8c`. The count has drifted since the SUMMARY (56 described, 58 enumerated now — the
  `46e4b51` X-precedence case and one further case), which is inventory drift, not a behaviour change.
- **W-3 (Gmail root cause unproven):** the owner's "opens Gmail" symptom has no proven cause in code —
  no path in the Google/X flow can send email, call `signInWithOtp`, set `emailRedirectTo`, or open a
  mail client (greps above). The likely causes (2-step "Google prompt" approval in the Gmail/Google app,
  a Gmail Custom Tab/embedded view, a mis-tap on the Email key with the 2/hour project-wide email limit)
  are hypotheses; HUMAN-1/HUMAN-2 decide them. No claim of a fix is made.
- **W-4 (full gates not re-run):** `tsc`, lint, the full vitest suite and the keyless build were not
  executed here; only the 7-file targeted set was. If any full gate is red at HEAD it belongs to the
  orchestrator's wave gates, not to this file's verdict.

## Security hold (unchanged, not re-audited)

`aimee-54-SECURITY.md` records `NO_OPEN_CODE_THREATS_OWNER_CHECKS_PENDING` (T-54-01..T-54-11: 8 closed,
2 accepted at low severity, 1 mitigated-in-code with the hosted half unverified) and
`aimee-54-REVIEW.md` is `resolved_with_open_owner_items` (COR-02/COR-04/SEC-13 fixed, COR-03/SEC-05
documented with owner checks open, SEC-08/SEC-09 accepted residual risks). This file is a Nyquist
re-derivation and re-verifies neither; the neutrals it relies on are re-pinned only where the greps and
the 81/81 above exercise them (no-email invariant, single `signInWithOAuth` site, no `skipBrowserRedirect`,
closed-ref/no-secret logging via the route tests, no-store via `server.test.ts` and the route tests).

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (none outstanding)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags
- [x] Feedback latency about 2 s wall for the targeted vitest set (7 files / 81 tests)
- [ ] `nyquist_compliant: true` — **not set**: the automated behavioural cores are real (81/81 re-run at
  HEAD; no-email/single-callsite/no-skip greps green; 58 e2e tests enumerated), but the e2e execution,
  every real-device and live-provider leg, the owner dashboards and `verification.status` staleness remain
  open. `nyquist_compliant: false` records an honest partial, not a failure — every AOA requirement's
  automatable core is tested.

**Approval:** partial 2026-11-26 (created over HEAD `928ea76`; targeted vitest 7 files / 81 tests passed;
e2e enumerated 58 not executed; tsc/lint/full-vitest/build not re-run; human items HUMAN-1..HUMAN-8 and
warnings W-1..W-4 carried as recorded gaps)

## Refresh Audit 2026-11-26 (first VALIDATION for this phase)

| Metric | Count |
|--------|-------|
| Requirements re-derived (AOA-01..06) | 6 |
| Automated core re-run green at HEAD | 3 (AOA-01, AOA-02 unit legs; AOA-05 document leg) |
| Partially green (unit leg green, browser/human leg cited-or-enumerated) | 3 (AOA-03, AOA-04, AOA-06) |
| Escalated as implementation bugs | 0 |
| Implementation files modified | 0 (this file only) |
