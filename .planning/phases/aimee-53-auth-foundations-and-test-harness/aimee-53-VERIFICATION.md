---
phase: aimee-53-auth-foundations-and-test-harness
verified: 2026-10-31T12:56:43Z
status: human_needed
score: 11/11 must-haves verified
covered_files: [".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-PLAN.md", ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-SUMMARY.md", ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-PLAN.md", ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-SUMMARY.md", ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-CONTEXT.md", ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-REVIEW.md", ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-SECURITY.md", "app/api/auth/event/route.test.ts", "app/api/auth/event/route.ts", "app/login/page.tsx", "components/auth/AuthKeys.tsx", "components/auth/AuthStatus.tsx", "components/auth/EmailPanel.tsx", "components/auth/RecoveryPanel.tsx", "components/auth/SignIn.tsx", "components/auth/phone/PhonePanel.tsx", "components/auth/wallet/WalletPanel.tsx", "e2e/auth-oauth.spec.ts", "e2e/login.spec.ts", "e2e/support/fake-supabase.mjs", "e2e/support/login.ts", "lib/auth/core/body.test.ts", "lib/auth/core/body.ts", "lib/auth/core/environment.test.ts", "lib/auth/core/environment.ts", "lib/auth/core/errors.test.ts", "lib/auth/core/errors.ts", "lib/auth/core/flow.test.ts", "lib/auth/core/flow.ts", "lib/auth/core/log.test.ts", "lib/auth/core/log.ts", "lib/auth/core/methods.test.ts", "lib/auth/core/methods.ts", "lib/auth/core/pending.test.ts", "lib/auth/core/pending.ts", "lib/auth/core/report.test.ts", "lib/auth/core/report.ts", "lib/auth/core/types.ts", "lib/auth/core/use-auth-flow.ts", "package.json", "playwright.config.ts"]
covered_digest: "v3:sha256:e8135b312ff3d6d239c3909e0a11fba359ed96924e08ddfd39a4ca830e404d7b"
behavior_unverified: 0
overrides_applied: 2
overrides:
  - must_have: "AUF-05 / D-12: the availability model adds the relay and CAPTCHA flags read from public configuration"
    reason: "The relay and captcha fields were added in 19bea2c and deliberately removed in 5b4fa93 as dead code (COR-06: nothing read them). lib/auth/core/methods.ts now returns exactly google, x, email, phone and wallet. The REQUIREMENTS.md clause is superseded by the code; the rest of AUF-05 (injectable fetch, settings parse, X and Web3 probes, failure branches) holds."
    accepted_by: "orchestrator review wave (COR-06, commit 5b4fa93)"
    accepted_at: "2026-10-28"
  - must_have: "53-02 truth: the baseline spec was green on the unsplit SignIn.tsx and is green again, with no edit, after the split"
    reason: "After the split 16 of 20 baseline tests were identical and 4 differed only by intended copy changes (legacy ?error=confirm at two viewports, OTP messages). The spec was edited to expect the corrected copy (COR-01, COR-02: e2e/login.spec.ts:132). 'No edit' was therefore not literally true; the DOM contract (selectors) did not change."
    accepted_by: "orchestrator (REVIEW 'Baseline e2e finding'; 53-02 SUMMARY)"
    accepted_at: "2026-10-28"
re_verification:
  previous_status: human_needed
  previous_score: 11/11
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  refresh_reason: "covered_digest changed (5d0df75f... to e8135b31...). Only covered-file commit after the credential-free preflight (f56f7f9) is 515c622: e2e/auth-oauth.spec.ts and e2e/support/fake-supabase.mjs. Both re-evidenced by the e2e runs below."
---

# Phase 53: Auth Foundations and Test Harness Verification Report

**Phase Goal:** Give every later auth phase one shared contract (error codes and messages, environment detection, a pending-flow record, redacted logging and a telemetry endpoint, an injectable availability model), split the login screen into per-method components around one live region without changing the flows, and prove it with a hermetic Playwright harness (a fake Supabase server, no network to the real project) at desktop and 390x844 (AUF-01 to AUF-06).
**Verified:** 2026-10-31T12:56:43Z
**Status:** human_needed
**Re-verification:** Yes, refresh after the covered digest went stale (no prior gaps; no gap closure needed)

No SUMMARY, REVIEW or SECURITY claim is trusted. Code claims below cite file:line read in this run. Nothing was re-run by this verifier (vitest, Playwright, next build, tsc, eslint and npm were not run, per the brief). Test and build results are cited from the on-disk logs named in each row.

## Evidence Basis

| Source | What it shows | Verified here |
|--------|---------------|---------------|
| `local://ut-mvvqwxsa-84f89805-post-review-preflight.log` (gated at dea6f92; ancestor f56f7f9 is the cited preflight commit) | `SWC_PREFLIGHT_PASS`; `SWC_FRONTEND_TSC_PASS`; lint 0 errors (2 warnings in non-auth files); `typecheck:convex` ok; vitest `Test Files 196 passed (196)`, `Tests 4032 passed (4032)`; `ok build` | Read. Log says 4032 tests; the brief's 4,027 is not what the log records, so this report uses 4032. Auth unit files appear in the run, including `lib/auth/core/body.test.ts` (17), `methods.test.ts` (29), `pending.test.ts` (42), `flow.test.ts` (121), `errors.test.ts` (57), `log.test.ts` (22), `report.test.ts` (5), `app/api/auth/event/route.test.ts` (20). |
| `/tmp/swc-auth/e2e-fix-run.log` (run-A) | 9 specs, retries 2, overlay of 14 working-tree files on dea6f92: 275 passed, 2 failed (both the Open-in-Chrome intent test) | Read. Failures are `Route is already handled!` teardown, the reason run-B and run-C exist. |
| `/tmp/swc-auth/intent-overlay2.log` (run-B) | `auth-oauth.spec.ts` grep "offers Open in Chrome": 2 passed (desktop and 390x844) | Read. |
| `/tmp/swc-auth/oauth-full.log` (run-C) | `auth-oauth.spec.ts`, full file: 58 passed, rc 0, 0 failed, 0 flaky | Read. 58 `✓` lines, 0 `✘`. |
| `/tmp/swc-auth/mobile-after-css.log` (run-D) | mobile-fit, hero-clearance, case-study-layout: 98 passed, rc 0 | Read. Run after 826fb39 (outside this phase's covered set). |
| `local://ut-mvvqwxsa-84f89805-e2e-auth-fix-evidence.json` | Run index and scope; states it proves no real phone, wallet, SMS provider, Gmail or Reown licence | Read. |

Post-preflight change check (`git diff --name-only f56f7f9 HEAD`, 41 files): the only files in this phase's covered set changed after f56f7f9 are `e2e/auth-oauth.spec.ts` and `e2e/support/fake-supabase.mjs` (both 515c622). Commits 3dcb439, 826fb39, 2dfb953 and af3b0b0 touch no covered file. Every other covered implementation file last changed in a commit that is an ancestor of f56f7f9 and is therefore inside the preflight run.

Content check of the two changed e2e files at HEAD: the intent test's `try/finally` with `page.unrouteAll({ behavior: "ignoreErrors" })` matches the fix run-B describes; `fake-supabase.mjs` has `POST /rest/v1/rpc/site_newsletter_lookup` returning `{ status: "none" }`, as run-A's "sweep newsletter RPC" needs. Run logs say HEAD dea6f92 plus overlay; the overlay was taken before 515c622 was committed. The evidence file calls the overlay content-equivalent. The two spot-checks above support that; they do not prove every byte.

## Goal Achievement

### Observable Truths

Plan 53-01 (truths 1 to 6), plan 53-02 (truths 7 to 9), cross-cutting (10, 11).

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Every sign-in failure has one code from one exhaustive union, with a message and next action; normalizers map Supabase errors, callback parameters and wallet errors to codes without raw provider text (AUF-01) | ✓ VERIFIED | Union `authErrorCodes = [...commonCodes, ...oauthCodes, ...walletCodes, ...smsCodes]` at `lib/auth/core/errors.ts:15`; `authMessages: Record<AuthErrorCode, AuthMessage>` at `errors.ts:18` makes a missing message a compile error. `fromSupabaseError` at `errors.ts:90`. Table tests in `errors.test.ts` (57 tests, preflight). |
| 2 | `detectEnvironment` classifies the in-app browsers and OS/browser class and fails open for unknown or empty agents (AUF-02) | ✓ VERIFIED | `IN_APP` table at `lib/auth/core/environment.ts:32`; `; wv)` gives `android_webview` at `:74`; iOS WebKit without `Safari/` gives `ios_webview` at `:75`; UA capped at `MAX_UA_CHARS = 1024` at `:29`. Real-UA tests in `environment.test.ts` (preflight-run). |
| 3 | A pending flow is a schema-validated record of at most 10 minutes, holds no secret by shape, lives in localStorage then sessionStorage then memory, and is cleared when expired or corrupt (AUF-03) | ✓ VERIFIED | Key `auth.flow.v1` and `PENDING_TTL_MS = 600_000` at `lib/auth/core/pending.ts:8-9`; record and data keys closed at `:15` and `validData` at `:36`; `end - start > PENDING_TTL_MS` and `returnTo` equal to its `safeReturnPath` at `:57-58`; storage chain at `:96-101`. Expiry and corrupt-clear behaviour is exercised by `pending.test.ts` (42 tests, preflight). This is a state-transition truth; the expiry test is the behavioural proof. |
| 4 | `authLog` writes one redacted line per event from a closed key set, and `POST /api/auth/event` accepts one schema-validated event of at most 1 KB, answers 204, 400, 413 or 429 and never reflects input (AUF-04) | ✓ VERIFIED | `LOG_KEYS` closed list at `lib/auth/core/log.ts:67`; every string through `redact` and `note` cut to `NOTE_MAX` at `:72-80`. Route: strict zod schema with `REF_PATTERN` at `app/api/auth/event/route.ts:18-22`; limiter answers 429 at `:29`; `readBoundedText(request, 1024)` answers 413 at `:31-32`; 204 at `:45`. The chunked-body 413 is tested in `route.test.ts:90-111` and `body.test.ts:38-42`. `body.ts` was refactored in e39da7d (before the preflight): `readBoundedBytes` is the bounded reader and `readBoundedText` decodes it once; both are covered by the preflight run. |
| 5 | `authMethods` lives in `lib/auth/core/methods.ts` with an injectable fetch and cache window, and tests cover the settings parse, the X and Web3 probes and every failure branch; `lib/auth-methods.ts` is gone (AUF-05) | ✓ VERIFIED (relay and CAPTCHA clause: OVERRIDE, see frontmatter) | `lib/auth-methods.ts` absent (checked). `MethodsDeps` injection and the revalidate window: `methods.ts:27-29` (`AUTH_SETTINGS_REVALIDATE_SECONDS`, else `DEFAULT_REVALIDATE_SECONDS = 300` at `:20`). Unconfigured returns all-false at `:75`; non-OK settings give email only at `:85`; the return at `:95` is `google`, `x`, `email: ext.email !== false`, `phone`, `wallet`. Each fetch carries `AbortSignal.timeout(FETCH_TIMEOUT_MS)` (`:43`, `:61`, `:84`). `methods.test.ts` was extended after the preflight-era content and is included in the preflight count (29 tests). |
| 6 | The login screen is split into AuthKeys, EmailPanel, PhonePanel, WalletPanel, RecoveryPanel and one AuthStatus live region around a pure flow reducer, with the same DOM, class names and copy (AUF-06 split half) | ✓ VERIFIED | `SignIn` imports and composes all six (`components/auth/SignIn.tsx:12-17`, panels at `:96-133`, `AuthStatus` at `:133`). `AuthStatus` is the single `role="status" aria-live="polite" aria-atomic="true"` paragraph at `AuthStatus.tsx:102`. `app/login/page.tsx:31` derives `failure` with `parseLoginFailure`; `:36` calls `authMethods()`; `:58` renders `SignIn`. `reduceFlow` switch at `lib/auth/core/flow.ts:36`, `phaseForCode` at `:32`. The `page.tsx` change (a refused sign-in is shown even to a signed-in visitor) is inside the e2e-covered login flow. |
| 7 | A fake Supabase runs as a second Playwright web server on loopback, the e2e app points at it with a dummy key, nothing in app code imports it, and no browser request names the live project (AUF-06 harness half) | ✓ VERIFIED | `server.listen(PORT, "127.0.0.1")` at `e2e/support/fake-supabase.mjs:332`; issuer `ISSUER` on `127.0.0.1` at `:27`; Node built-ins only. `playwright.config.ts:29-42`: second `webServer` for the fake with `/health` readiness; app server started with `NEXT_PUBLIC_SUPABASE_URL=${FAKE_URL}` and `sb_publishable_e2e_dummy_key` (`:10`, `:39`); `reuseExistingServer: false` (`:34`, `:42`). No file under `app`, `lib`, `components` or `convex` imports `e2e/support` (grep empty). |
| 8 | Settings and responses switch per test through control endpoints, and the specs cover Google, X, email, text and wallet plus legacy error parameters at 1440x900 and 390x844 touch (D-13, D-16) | ✓ VERIFIED | Control API `POST /__control/reset`, `POST /__control/config`, `GET /__control/requests`, `GET /__control/profiles` (`fake-supabase.mjs:267-276`); `{ delayMs }` alone holds the real answer back (`:21`). `RPC site_newsletter_lookup` added in 515c622 (`fake-supabase.mjs` near `:238`). Profiles 1440x900 and 390x844 touch at `e2e/support/login.ts:14`. `auth-oauth.spec.ts` 58 of 58 passed in run-C; the earlier run-A set (auth, login, phone, sweep, degraded, extensions, wallet) passed 275, with the two intent failures fixed in run-B. |
| 9 | After the split the baseline is green with the same DOM contract; the one divergence is intended copy (53-02) | ✓ VERIFIED (override: "no edit" was not literal, see frontmatter) | DOM contract selectors still used by `openLogin`: `.auth__keys .auth-key` (`e2e/support/login.ts:114`, `:149`); `p.auth__status` (`AuthStatus.tsx:102`). Intended copy: `e2e/login.spec.ts:132` maps legacy `callback` to `authMessages.unexpected` and `confirm` to `authMessages.callback_invalid` (COR-02). `login.spec.ts` is unchanged since f56f7f9 and is in run-A (passed). |
| 10 | The availability model keeps the `"x" in ext \|\| ext.twitter` precedence, with a test pinning the live hosted settings shape (regression fix 46e4b51) | ✓ VERIFIED | Precedence verbatim at `lib/auth/core/methods.ts:92`: `"x" in ext \|\| ext.twitter ? Boolean(ext.x \|\| ext.twitter) : providerLive(ctx, "x")`. X-precedence and live-shape tests in `methods.test.ts` (preflight-run). |
| 11 | The fake is one shared stateful server, so Playwright runs one worker (AUF-06 harness) | ✓ VERIFIED | `playwright.config.ts:14-15`: `fullyParallel: false`, `workers: 1`. Run logs show `Running N tests using 1 worker` (intent-overlay2.log). |

**Score:** 11/11 truths verified (2 with a recorded override: truth 5's relay and CAPTCHA clause, truth 9's "no edit"). behavior_unverified: 0.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/core/{types,errors,messages,environment,pending,log,report,methods,flow,use-auth-flow,body}.ts` | Shared contract, one import point | ✓ VERIFIED | All exist. `body.ts` exports `readBoundedBytes` (used by non-auth routes) and `readBoundedText` (used by the auth routes). |
| `lib/auth/{oauth,wallet,sms}/{codes,messages}.ts` | Lane code arrays and messages | ✓ VERIFIED | Consumed by `errors.ts:1-9`. |
| `app/api/auth/event/route.ts` | The one client-to-log endpoint | ✓ VERIFIED | POST only; wired from `report.ts`. |
| `components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx`, `phone/PhonePanel.tsx`, `wallet/WalletPanel.tsx` | Split login screen | ✓ VERIFIED | All exist and are composed in `SignIn.tsx`. |
| `app/login/page.tsx` | Imports the new model | ✓ VERIFIED | `:7` imports `authMethods` from `lib/auth/core/methods`. |
| `lib/auth-methods.ts` | Deleted | ✓ VERIFIED | File absent. |
| `e2e/support/fake-supabase.mjs`, `e2e/support/login.ts`, `e2e/login.spec.ts`, `e2e/auth-oauth.spec.ts` | Hermetic harness and specs | ✓ VERIFIED | Fake listens on loopback; `auth-oauth.spec.ts` 58/58 in run-C; `login.spec.ts` in run-A. |
| `playwright.config.ts`, `package.json` (`build:e2e`, `e2e:fake`) | Two web servers, ports, dummy key | ✓ VERIFIED | `playwright.config.ts:29-42`; `package.json` `build:e2e` carries `127.0.0.1` and the same dummy key. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `errors.ts` `authMessages` | `messages.ts` + lane `messages.ts` | Record spread typed `Record<AuthErrorCode, AuthMessage>` | ✓ WIRED | `errors.ts:17-18`. |
| `methods.ts` cache window | `AUTH_SETTINGS_REVALIDATE_SECONDS` in the e2e start command | env read at call time | ✓ WIRED | `methods.ts:27-29`; `playwright.config.ts:39`. |
| e2e start and `build:e2e` | same fake URL and dummy key | shell env inlined at build | ✓ WIRED | `package.json` `build:e2e`; `playwright.config.ts:39`. |
| `report.ts` | `app/api/auth/event/route.ts` | `AUTH_EVENT_PATH`, both bound to 1024 | ✓ WIRED | `report.ts`; `route.ts:10`. |
| `route.ts` | `log.ts` `authLog` / `userAgentClass` | direct import | ✓ WIRED | `route.ts:4`, `:44`. |
| `pending.ts` | `login-entry.safeReturnPath` | `returnTo` equality check | ✓ WIRED | `pending.ts:1`, `:58`. |
| `e2e/support/login.ts` selectors | components DOM | class names `.auth__keys .auth-key`, `p.auth__status` | ✓ WIRED | `login.ts:114`; `AuthStatus.tsx:102`. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `/login` page keys | `methods` | `authMethods()` against `/auth/v1/settings` and the two probes | Yes; in e2e the source is the fake, in production the hosted project | ✓ FLOWING |
| `AuthStatus` live region | `flow.status` | `describe(failure)` from the normalizers | Yes; copy from the catalog, never provider text | ✓ FLOWING |
| Telemetry | `reportAuthEvent` to `authLog` | beacon or keepalive fetch to the route | Yes (unit-proven); no production log was inspected | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Phase unit suite (incl. all covered `lib/auth/core` tests) | preflight log, vitest on f56f7f9 | 196 files, 4032 tests passed | ✓ PASS (log; not re-run) |
| Frontend typecheck, lint, Convex typecheck, keyless build | preflight log | `SWC_FRONTEND_TSC_PASS`; lint 0 errors; `typecheck:convex` ok; `ok build` | ✓ PASS (log; not re-run) |
| Auth-oauth hermetic e2e, full file | `/tmp/swc-auth/oauth-full.log` (run-C) | 58 passed, rc 0, retries 2 | ✓ PASS (log; not re-run) |
| Intent teardown fix | `/tmp/swc-auth/intent-overlay2.log` (run-B) | 2 passed, desktop and 390x844 | ✓ PASS (log; not re-run) |
| Other auth specs incl. login, wallet, phone, sweep, degraded, extensions, stage, hero | `/tmp/swc-auth/e2e-fix-run.log` (run-A) | 275 passed, 2 failed (intent, fixed in run-B) | ✓ PASS after run-B (log; not re-run) |
| Mobile-fit, hero-clearance, case-study-layout (post-826fb39) | `/tmp/swc-auth/mobile-after-css.log` (run-D) | 98 passed, rc 0 | ✓ PASS (log; not re-run) |
| Full-suite before fixes | run-0 (bg_917, not on disk) | 379 passed, 5 failed, all five auth specs since fixed | Recorded only |

Probe execution (Step 7c): no `scripts/*/tests/probe-*.sh` exists in the repo; not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AUF-01 | 53-01 | Stable code union, messages, table-tested normalizers, no raw provider text | ✓ SATISFIED | Truth 1 |
| AUF-02 | 53-01 | `detectEnvironment` with in-app browsers, fails open, real UA strings | ✓ SATISFIED | Truth 2 |
| AUF-03 | 53-01 | Schema-validated pending flow, short expiry, storage chain, corrupt cleared | ✓ SATISFIED | Truth 3 |
| AUF-04 | 53-01 | `authLog` redacted line and `POST /api/auth/event` at most 1 KB | ✓ SATISFIED | Truth 4 |
| AUF-05 | 53-01 | Availability model replaces `lib/auth-methods.ts`, injectable, tested | ✓ SATISFIED with override | Truth 5; the relay/CAPTCHA clause was removed on purpose (5b4fa93). REQUIREMENTS.md still lists it: owner decision below. |
| AUF-06 | 53-01, 53-02 | Per-method split plus hermetic Playwright harness at two viewports | ✓ SATISFIED in code and in e2e logs | Truths 6 to 9 and 11. Gates: preflight (tsc, lint, vitest, keyless build) and run-A to run-D. Device and hosted items below stay open. |

REQUIREMENTS.md maps AUF-01..06 only to Phase 53; no orphaned requirements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| all covered implementation files | n/a | `TBD`, `FIXME`, `XXX`, `TODO`, `HACK`, `PLACEHOLDER`, `not implemented`, `@ts-ignore`, `as any` | None | Zero debt markers. One textual hit, a test title "ends a timed-out settings read as any other network failure" (`methods.test.ts:160`), is not `as any`. |
| `components/auth/phone/PhonePanel.tsx` | n/a | `placeholder=` | Info | Input hint text, not a stub. |
| `e2e/support/fake-supabase.mjs` | 332 | `console.log` | Info | Startup banner of a dev-only server. |
| `lib/auth/core/log.ts` | 72 | default sink `console.info(line)` | Info | Intended output of `authLog`: one redacted JSON line. |
| `lib/auth/core/use-auth-flow.ts` | n/a | No DOM-level test | Info | Reducer, `describe` and the reporter are unit-tested; the hook is covered through e2e. |
| Security residuals (SECURITY rows 1, 5, 7, 12) | n/a | Fake events possible; limiter per instance; 6-digit codes not redacted; web3 probe spends `rate_limit_web3` | Info | Documented and accepted in `aimee-53-SECURITY.md`. |

## Human Verification Required

These cannot be closed from the repository. Each stays open by name. None is a code gap.

1. **Owner's phone: engine, hydration and in-app browser (device).** Source: 53-CONTEXT "Device checks that remain pending-user". After the branch is on a preview deployment, the owner reports (a) the phone's make, model, OS version and browser version; (b) whether `/login` shows the five keys and whether "Sign in with a wallet" opens a panel; (c) whether a page opened from a link inside Gmail behaves differently from one typed in the address bar. Nothing here was tested on a real phone, an old phone, or Safari/WebKit (the harness is Chromium only, D-18). The owner's reported device problem is not claimed fixed.
2. **Hosted availability after deploy (Supabase hosted settings and dashboard provider config).** The X key staying enabled depends on the hosted `/auth/v1/settings` shape and the authorize probe on the deployed site. It was read live once by the orchestrator on 2026-10-28 and pinned in tests. Confirm on the deployed `/login` that X shows enabled, and confirm the X provider state in the Supabase dashboard. This is a dashboard and deployed-site look, not a repo check.
3. **Real wallet app, real SMS provider, Gmail behaviour, Reown licence (owner and provider acts).** The e2e evidence file states these are not evidenced. No real wallet app, SMS provider or Reown licence acceptance was exercised. These stay human_needed by name.
4. **Owner decision: REQUIREMENTS.md AUF-05 wording (owner).** The file still lists the relay and CAPTCHA flags that 5b4fa93 removed. The owner decides whether to reword it to match the code. Not a code gap; the override records the deviation.

## Gaps Summary

No gaps. Every code-level must-have is delivered in code and evidenced by the preflight run or the e2e runs above. The only changed covered files since the last verification are the two e2e files, and run-A, run-B and run-C cover them (run-C: 58/58 clean).

Limits that remain, as the records say them:
- The plan's mutation check ("break a behaviour, see a test fail") was never run, so the suite's ability to fail rests on assertions read, not a mutation. Several specs compare displayed text with the same message constants the UI renders from, so wrong copy can pass them. COR-01 and COR-02 were caught by review, not by those specs.
- The run-A totals (275 passed) include a state of `auth-oauth.spec.ts` that was fixed afterwards; the authoritative count for that file is run-C.
- The e2e evidence was taken on an overlay of working-tree files on dea6f92, not on the exact commit 515c622; the evidence file calls it content-equivalent (spot-checks above agree).
- The preflight log records 4032 tests (the brief said 4,027). This report uses the log's number.
- Nothing here was re-run by this verifier. Unit and build results are the preflight log; e2e results are the on-disk run logs.
- Docs follow-up: a text search finds no source or markdown outside `.planning` naming `lib/auth-methods.ts`, so the references look cleaned (grep, not a read of each doc).

---

_Verified: 2026-10-31T12:56:43Z_
_Verifier: Claude (gsd-verifier)_
