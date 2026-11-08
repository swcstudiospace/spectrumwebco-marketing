---
phase: aimee-53-auth-foundations-and-test-harness
verified: 2026-11-04T21:56:00Z
status: human_needed
score: 10/11 truths verified at HEAD 6eaa6b3; the G1 wallet clause is superseded by phase 55 D-19 (orchestrator note, 2026-11-04); G2 closed
covered_files:
  - ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-PLAN.md"
  - ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-SUMMARY.md"
  - ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-PLAN.md"
  - ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-SUMMARY.md"
  - "app/api/auth/event/route.test.ts"
  - "app/api/auth/event/route.ts"
  - "app/login/page.tsx"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/AuthStatus.tsx"
  - "components/auth/EmailPanel.tsx"
  - "components/auth/RecoveryPanel.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/oauth/InAppBrowserNotice.tsx"
  - "components/auth/phone/PhonePanel.tsx"
  - "components/auth/wallet/WalletPanel.tsx"
  - "e2e/login.spec.ts"
  - "e2e/support/build.mjs"
  - "e2e/support/env.mjs"
  - "e2e/support/fake-supabase.mjs"
  - "e2e/support/login.ts"
  - "lib/auth/core/body.test.ts"
  - "lib/auth/core/body.ts"
  - "lib/auth/core/catalog.ts"
  - "lib/auth/core/environment.test.ts"
  - "lib/auth/core/environment.ts"
  - "lib/auth/core/errors.test.ts"
  - "lib/auth/core/errors.ts"
  - "lib/auth/core/flow.test.ts"
  - "lib/auth/core/flow.ts"
  - "lib/auth/core/log.test.ts"
  - "lib/auth/core/log.ts"
  - "lib/auth/core/login-failure.ts"
  - "lib/auth/core/messages.ts"
  - "lib/auth/core/methods.test.ts"
  - "lib/auth/core/methods.ts"
  - "lib/auth/core/pending.test.ts"
  - "lib/auth/core/pending.ts"
  - "lib/auth/core/rate-limit.test.ts"
  - "lib/auth/core/rate-limit.ts"
  - "lib/auth/core/report.test.ts"
  - "lib/auth/core/report.ts"
  - "lib/auth/core/types.ts"
  - "lib/auth/core/use-auth-flow.ts"
  - "lib/auth/oauth/codes.ts"
  - "lib/auth/oauth/messages.ts"
  - "lib/auth/sms/codes.ts"
  - "lib/auth/sms/messages.ts"
  - "lib/auth/wallet/codes.ts"
  - "lib/auth/wallet/messages.ts"
  - "package.json"
  - "playwright.config.ts"
covered_digest: "v3:sha256:11da6e6d09ec65ffd71fcc138bffc85b135780a80ec47e3c911d3fa94a86ae56"
behavior_unverified: 3
overrides_applied: 2
overrides:
  - must_have: "AUF-05 / D-12: the availability model adds the relay and CAPTCHA flags read from public configuration"
    reason: "Added in 19bea2c and removed in 5b4fa93 as dead code (COR-06). lib/auth/core/methods.ts:95 returns google, x, email, phone and wallet only. Re-checked at 6eaa6b3: methods.ts is unchanged since 69d2a54 and still returns those five keys."
    accepted_by: "orchestrator review wave (COR-06, commit 5b4fa93); not re-accepted in this record"
    accepted_at: "2026-10-28"
  - must_have: "53-02 truth: the baseline spec was green on the unsplit SignIn.tsx and is green again, with no edit, after the split"
    reason: "Intended copy changes (COR-01, COR-02) were made to the spec's expectations. Re-checked at 6eaa6b3: the DOM selectors hold (e2e/support/login.ts:113-114, AuthKeys.tsx:149, AuthStatus.tsx:102) and e2e/login.spec.ts ran green: 14 passed, exit 0 (orchestrator log /tmp/e2e-6ea-login.log). The override does not cover the wallet tests removed from the spec (G1), which stay open."
    accepted_by: "orchestrator (REVIEW 'Baseline e2e finding'; 53-02 SUMMARY)"
    accepted_at: "2026-10-28"
re_verification:
  previous_status: gaps_found
  previous_score: 8/11 (69d2a54)
  previous_head: 69d2a54
  verified_head: 6eaa6b3
  gaps_closed:
    - "G2: the OTP and legacy-parameter copy assertions in e2e/login.spec.ts compared against authMessages from lib/auth/core/catalog.ts. Commit da6112e replaces them with literal strings (login.spec.ts:120, :131 and :135). Each literal matches its source character for character: lib/auth/sms/messages.ts:26, lib/content.ts:1377 (auth.states.failed, the callback mapping) and lib/auth/oauth/messages.ts:30 (callback_invalid, the confirm mapping)."
    - "E2E run now evidenced: login.spec.ts 14 passed at 6eaa6b3 (orchestrator log). Truths 7 and 9 are verified by run; truth 8 is verified by run except the wallet clause."
  gaps_remaining:
    - "G1 (owner item, open): e2e/login.spec.ts still has no wallet sign-in test (grep: only the key-state checks at :39 and :43). The wallet tests were moved out in f2cb0ef (57-01) and now live in e2e/auth-wallet.spec.ts (phase 55 spec, not a 53 deliverable; not run here). 53-02 truth 3 and truth 8 require them at both viewports. Owner decision: restore the wallet-panel tests in e2e/login.spec.ts, or accept the move in writing in 53-02. Status stays gaps_found until one of these is recorded."
  regressions: []
  regression_note: "No regression. 10 targeted vitest files pass (369 tests, 0 failures; the 9 prior files give 359, rate-limit.test.ts adds 10 with its it.each). login.spec.ts 14 of 14 pass at 6eaa6b3. The changes since 69d2a54 that touch phase 53 are deliberate and commit-backed: 8c14c5d (the in-app notice copy result goes through flow.settle, so the notice no longer raises a second role=status toast; wording unchanged), da6112e (G2 literals). AuthKeys.tsx gained an onConfirm prop and SignIn.tsx passes flow.settle; no DOM class or selector changed. The 14-test count reconciles with the 53-02 SUMMARY's 20: f897b07 had 9 test declarations in login.spec.ts and HEAD has 6, the three removed being the wallet tests moved in f2cb0ef (the 53-02 SUMMARY count predates that move)."
human_verification:
  - test: "On the owner's older phone (make, model, OS and browser version recorded), open the deployed /login at a 390 px width and tap each of the five keys; open the wallet panel; open a link from Gmail or another in-app browser and compare."
    expected: "Five keys shown with the availability the settings report; wallet panel opens; the status line announces each failure with its message and a reference; in-app browser opens show the in-app notice, and its copy result is announced in the auth status line."
    why_human: "Real device, real OS and in-app browsers are not in the Chromium-only harness (D-18). Nothing here ran on a phone."
  - test: "On the deployed site, confirm X shows as enabled on /login. In the Supabase dashboard, confirm the X provider state matches the hosted /auth/v1/settings shape."
    expected: "X key enabled when the dashboard has X on; a dashboard-off X provider shows the key as Soon."
    why_human: "Depends on the hosted settings and the dashboard, which this verifier does not read or write (no live provider calls)."
  - test: "Owner acceptance of the AUF-05 wording in REQUIREMENTS.md (relay and CAPTCHA flags removed from the availability model)."
    expected: "Owner accepts or asks for the flags back."
    why_human: "Owner decision, not a verifier act."
---

> Orchestrator correction (2026-11-04). G1 is closed as superseded, not left to the owner. `aimee-55-CONTEXT.md:83` (D-19) says phase 55 deliberately replaces the two wallet behaviours that phase 53-02 pinned in `e2e/login.spec.ts`: the no-wallet hint without an injected provider, and the single Ethereum button posting the web3 grant. Phase 55 deletes exactly those two test blocks and moves the coverage to `e2e/auth-wallet.spec.ts`. `aimee-55-01-PLAN.md:73` says the same. With G1 closed, the open items are the device and provider checks, so the status is `human_needed`. The verdicts in the body are as recorded at 6eaa6b3.

# Phase 53: Auth Foundations and Test Harness Verification Report

**Phase Goal:** Give every later auth phase one shared contract (error codes and messages, environment detection, a pending-flow record, redacted logging and a telemetry endpoint, an injectable availability model), split the login screen into per-method components around one live region without changing the flows, and prove it with a hermetic Playwright harness (a fake Supabase server, no network to the real project) at desktop and 390x844 (AUF-01 to AUF-06).

**Verified:** 2026-11-04T21:56:00Z at committed HEAD `6eaa6b3` (detached worktree `/tmp/swc-verify-53-r2`, clean)
**Status:** gaps_found
**Re-verification:** Yes. The prior record (HEAD `69d2a54`, gaps_found) is superseded. Verdicts were re-derived at HEAD; they are not copied.

## Verification scope

- HEAD `6eaa6b3`. The owner's uncommitted working-tree edits (app/globals.css, app/news/news.css, lib/motion/reveal.ts, lib/motion/spine.ts) are excluded. The record reads only committed files in the clean worktree. Nothing was written inside the owner repo.
- Diff since `69d2a54` for phase 53 files (`git diff 69d2a54 6eaa6b3`): `components/auth/AuthKeys.tsx` (+5/-1, onConfirm prop), `components/auth/SignIn.tsx` (+1/-1, passes `flow.settle`), `components/auth/oauth/InAppBrowserNotice.tsx` (settle instead of swc:toast), `lib/auth/core/use-auth-flow.ts` (settle tone type widened to `AuthStatusValue["tone"]`), `e2e/login.spec.ts` (G2 literals). No change to `methods.ts`, `errors.ts`, `catalog.ts`, `environment.ts`, `pending.ts`, `log.ts`, `route.ts`, `playwright.config.ts`, `e2e/support/*`, or any `.planning/` file of phase 53.
- Commands run: `git worktree add`, `git diff`, `git log`, `git show`, `grep`, `sed` reads; `npx vitest run` once on the ten targeted files (below); `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` (digest copied verbatim).
- E2E evidence at 6eaa6b3 (orchestrator run, not repeated here): `e2e/login.spec.ts` 14 passed, exit 0, log `/tmp/e2e-6ea-login.log`; 14 of 14 test lines listed in the log (keys, Google, X, email, text, legacy parameters, hermetic guard; desktop 1440x900 and mobile 390x844). Also in the orchestrator run: `e2e/auth-oauth.spec.ts` 58 passed (`/tmp/e2e-6ea-auth-oauth.log`) and `e2e/auth-phone.spec.ts` 15 passed (`/tmp/e2e-6ea-auth-phone.log`). These are not 53 specs; they are cited only for the in-app notice path (8c14c5d) and the phone copy.
- Not run by this verifier, by assignment: Playwright, lint, typecheck, full suite, build, live or paid providers. No provider was called; no SMS or email was sent.
- Targeted vitest at 6eaa6b3: `Test Files 10 passed (10)`, `Tests 369 passed (369)`. Files: `lib/auth/core/{body,environment,errors,flow,log,methods,pending,report,rate-limit}.test.ts`, `app/api/auth/event/route.test.ts`. Per-test evidence is the test names cited below.
- `lib/auth-methods.ts`: absent on disk (grep of `.ts`, `.tsx`, `.mjs`, `.json` outside `.planning` is clean).
- `covered_digest` covers the 47 implementation files and the four phase PLAN and SUMMARY files listed in frontmatter. The list adds two files to the prior list: `components/auth/oauth/InAppBrowserNotice.tsx` (changed by 8c14c5d and imported by AuthKeys) and `lib/auth/core/rate-limit.test.ts` (run here).

## Drift since the prior basis (not gaps; each is commit-backed)

1. **AWL-07 (`b84a355`).** `fromSupabaseError` and `fromCallbackParams` (`lib/auth/core/errors.ts:155`, `:180`) return `Settled<AuthFailure>`. The union `authErrorCodes`, `authMessages` and `walletLibraryFailure` live in `lib/auth/core/catalog.ts` (`:17`, `:24`, `:28`). Exhaustiveness holds: `authMessages: Record<AuthErrorCode, AuthMessage>` at catalog.ts:24.
2. **`parseLoginFailure`** is in `lib/auth/core/login-failure.ts:20`. The page imports and calls it (`app/login/page.tsx:6`, `:31`). `confirm` maps to `callback_invalid` (`login-failure.ts:23`); the plan's line about `interrupted_flow` is stale (COR-02). Owner should update the plan text.
3. **Wallet tests left `login.spec.ts`** in `f2cb0ef` (see G1).
4. **Second live region while the wallet sheet is open.** `components/auth/wallet/WalletPicker.tsx:129` is `role="dialog" aria-modal="true"`; `:539` adds `role="status"` inside it. The screen's own region is `AuthStatus.tsx:102`, the only `role="status"` in `components/auth`, `lib/auth`, `app/login` outside the modal. Phase 55 code; not a 53 gap, but the plan's phrase "one AuthStatus live region" is literally true only while the sheet is closed.
5. **Support details in AuthStatus (phase 57).** The single `role="status"` paragraph is unchanged.
6. **In-app notice copy (8c14c5d).** The notice's copy result now goes through `flow.settle` (`AuthKeys.tsx:149` passes `onConfirm`; `SignIn.tsx:102`). The `swc:toast` event that made a second live region is gone (grep clean under components/auth and lib/auth). Wording unchanged.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence at 6eaa6b3 |
|---|-------|--------|---------------------|
| 1 | One exhaustive error-code union; each code has a message and a next action; table-tested normalizers for Supabase, callback and wallet provider errors, with no raw provider text (AUF-01) | ✓ VERIFIED (drift 1) | `lib/auth/core/errors.ts:13-15` `commonCodes`, `AuthErrorCode` union; `catalog.ts:17` `authErrorCodes`; `catalog.ts:24` `authMessages: Record<AuthErrorCode, AuthMessage>`; `errors.ts:155` `fromSupabaseError`; `errors.ts:180` `fromCallbackParams`; `wallet/codes.ts` tables. `errors.test.ts` passes (in the 369). |
| 2 | `detectEnvironment` classifies the AUF-02 in-app browsers plus OS and browser class from real user agents; fails open (AUF-02) | ✓ VERIFIED | `lib/auth/core/environment.ts:29` `MAX_UA_CHARS = 1024`; `:32-45` `IN_APP` table; `:74` `; wv)` gives `android_webview`; `:75` iOS WebKit without `Safari/` gives `ios_webview`; `:68-69` null-safe. `environment.test.ts` passes. |
| 3 | Pending flow: schema-validated, at most 10 minutes, no secret shapes, localStorage then sessionStorage then memory, cleared when expired or corrupt (AUF-03) | ✓ VERIFIED | `lib/auth/core/pending.ts:8` `PENDING_KEY`; `:9` `PENDING_TTL_MS = 600_000`; `:30-33` value shape; `:57` window check; `:58` `returnTo` safe path; `:98-108` `defaultStorage` chain; `:153-167` expired or corrupt record removed. `pending.test.ts` passes. |
| 4 | `authLog` writes one redacted line from a closed key set; `POST /api/auth/event` accepts one schema-validated event of at most 1 KB, answers 204, 400, 413 or 429, never reflects input (AUF-04) | ✓ VERIFIED | `lib/auth/core/log.ts:42-50` `redact`; `:67` `LOG_KEYS` closed; `:72-81` `authLog`. `app/api/auth/event/route.ts:10` `MAX_BODY_BYTES = 1024`; `:18` `z.enum(AUTH_EVENTS)`; `:24` `.strict()`; `:29` 429; `:32` 413; `:39`, `:42` 400; `:45` 204; `:46` no body echoed. `route.test.ts` and `log.test.ts` pass. |
| 5 | `authMethods` in `lib/auth/core/methods.ts`, injectable fetch and cache window; `lib/auth-methods.ts` gone (AUF-05) | ✓ VERIFIED (override on relay/CAPTCHA) | `methods.ts:20` `DEFAULT_REVALIDATE_SECONDS = 300`; `:23` `FETCH_TIMEOUT_MS = 3000`; `:27-31` `revalidateSeconds` (env `AUTH_SETTINGS_REVALIDATE_SECONDS`); `:75` unconfigured gives all-off; `:85` non-OK gives email only; `:95` returns `{google, x, email, phone, wallet}`. `lib/auth-methods.ts` absent. `methods.test.ts` passes. |
| 6 | Login screen split into AuthKeys, EmailPanel, PhonePanel, WalletPanel, RecoveryPanel and one AuthStatus live region around a pure flow reducer (AUF-06, split half) | ✓ VERIFIED (code; drift 4 and 6) | `components/auth/SignIn.tsx:12` AuthKeys, `:14` EmailPanel, `:15` PhonePanel, `:16` RecoveryPanel, `:17` WalletPanel, `:139` AuthStatus; composition at `:102`, `:106`, `:111`, `:116`, `:135`, `:139`; 153 lines. `AuthStatus.tsx:102` is the screen's one `role="status" aria-live="polite"` paragraph. `lib/auth/core/flow.ts:36-55` `reduceFlow` (pure); `flow.test.ts` passes. Run evidence: truth 9. |
| 7 | Fake Supabase as a second Playwright web server on loopback; app points at it with a dummy key; no app code imports it; no browser request names the live project (AUF-06 harness) | ✓ VERIFIED (code and run) | Code: `e2e/support/fake-supabase.mjs:28` `ISSUER` on `127.0.0.1`; `:333` `server.listen(PORT, "127.0.0.1", …)`; `playwright.config.ts:26-41` two `webServer` entries, fake first with `/health` readiness, app second with `env: e2eEnv()`, `reuseExistingServer: false`; `e2e/support/env.mjs:12` dummy key, `:28` `NEXT_PUBLIC_SUPABASE_URL` to the fake, `:36` `AUTH_SETTINGS_REVALIDATE_SECONDS: "0"`. No `e2e/support` file changed since 69d2a54. Run: `login.spec.ts` "the server page and the browser both talk to the fake and never to the live project" (`:139`) passed on desktop and mobile (log lines 7 and 14). |
| 8 | Settings and responses switch per test through control endpoints; specs cover Google, X, email, text, wallet and legacy errors at 1440x900 and 390x844 (D-13, D-16) | ✗ GAP G1 (wallet clause). Other clauses verified by run | Control API: `fake-supabase.mjs:268` `POST /__control/reset`, `:272` `POST /__control/config`, `:276` `GET /__control/requests`, `:277` `GET /__control/profiles`. Profiles `login.ts:14-16` (desktop 1440x900; mobile 390x844 with `isMobile`, `hasTouch`). `login.spec.ts` has 6 test declarations, 7 tests per profile, 14 total, all passed: keys (`:37`), Google and X (`:55`, two tests per profile), email (`:71`), text (`:96`), legacy parameters (`:130`), hermetic guard (`:139`). **No wallet sign-in test is in this file**: `grep -in wallet e2e/login.spec.ts` finds only the key-state checks at `:39` and `:43` (G1). |
| 9 | After the split, the baseline is green with the same DOM contract; the one divergence is intended copy (53-02) | ✓ VERIFIED by run (14 passed) | Run: `login.spec.ts` 14 passed, exit 0 (orchestrator log). Selectors: `e2e/support/login.ts:113-114` `.auth__keys .auth-key` `toHaveCount(5)`; `AuthStatus.tsx:102` `p.auth__status`; `AuthKeys.tsx:149` `className="auth-key"`, `:166` `aria-controls`. Intended copy changes (COR-01 email quota; COR-02 `confirm`, OTP) are in the spec as literals (G2 fixed). The spec at HEAD has 14 tests; the 53-02 SUMMARY reports 20 before the wallet move (see re_verification.regression_note). |
| 10 | Availability keeps the `"x" in ext \|\| ext.twitter` precedence, pinned by a test on the live hosted settings shape (regression fix 46e4b51) | ✓ VERIFIED | `methods.ts:92` `"x" in ext \|\| ext.twitter ? Boolean(ext.x \|\| ext.twitter) : providerLive(ctx, "x")`; `methods.test.ts` "reads the hosted Supabase settings shape (legacy twitter:false, no x key) as X on when the probe redirects to x.com" and the "X precedence" block. Pass. |
| 11 | One shared stateful fake, so Playwright runs one worker (AUF-06 harness) | ✓ VERIFIED (config and run) | `playwright.config.ts:10` `fullyParallel: false`; `:11` `workers: 1`. The 14-test run completed against the one fake. |

**Score:** 10 of 11 truths verified (1 to 7, 9, 10, 11). Truth 8 is a gap: G1 (wallet clause). G2 is closed.

### Gaps

- **G1 (owner item, code criterion open).** `e2e/login.spec.ts` does not cover wallet sign-in. 53-02 truth 3 and truth 8 require it at both viewports. The wallet tests existed in `f897b07` (9 test declarations), were moved out in `f2cb0ef` (57-01, 6 declarations remain), and now sit in `e2e/auth-wallet.spec.ts` (a phase 55 spec, not run here). **Owner decision:** (a) restore the wallet-panel tests in `e2e/login.spec.ts` at both viewports, then the e2e run must be repeated; or (b) accept the move in writing in 53-02, which changes the criterion. Until one is recorded, the criterion is not met and the status stays `gaps_found`. The verifier does not choose between (a) and (b).
- **G2 (closed in `da6112e`).** `e2e/login.spec.ts:120`, `:131` and `:135` now compare against literals that match their sources exactly (see re_verification). Option one of the owner's fix (literal strings) is the one taken.

No product-code gap was found. Every code-level must-have of plans 53-01 and 53-02 is present at HEAD.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/core/{types,errors,messages,catalog,environment,pending,log,report,methods,flow,use-auth-flow,body,login-failure,rate-limit}.ts` | Shared contract | ✓ VERIFIED | All present at HEAD. `use-auth-flow.ts:23` `settle` tone widened (8c14c5d). |
| `lib/auth/{oauth,wallet,sms}/{codes,messages}.ts` | Lane code and message tables | ✓ VERIFIED | Present; imported by `errors.ts:1-9` and `catalog.ts:5-10`. |
| `app/api/auth/event/route.ts` | The one client-to-log endpoint | ✓ VERIFIED | POST only (`route.ts:28`); no other export. |
| `components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx`, `phone/PhonePanel.tsx`, `wallet/WalletPanel.tsx`, `oauth/InAppBrowserNotice.tsx` | Split login screen | ✓ VERIFIED | All present and composed in `SignIn.tsx:102-139`. |
| `app/login/page.tsx` | Imports the new model | ✓ VERIFIED | `:6` `parseLoginFailure`, `:7` `authMethods`, `:58-69` `<SignIn>` with `failure`. |
| `lib/auth-methods.ts` | Deleted | ✓ VERIFIED | Absent; no importer. |
| `e2e/support/{fake-supabase.mjs,login.ts,env.mjs,build.mjs}` | Hermetic harness | ✓ VERIFIED (run) | Code anchored (truth 7); the spec ran against it: 14 passed. |
| `e2e/login.spec.ts` | Baseline spec | ✗ GAP G1 | 14 tests pass; literal copy (G2 closed); no wallet sign-in test (G1, owner). |
| `playwright.config.ts`, `package.json` | Two web servers, build:e2e | ✓ VERIFIED | `playwright.config.ts:26-41`; `package.json:16`. Config exercised by the run. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `errors.ts` | messages of every lane | `catalog.ts:24` `Record<AuthErrorCode, AuthMessage>` | ✓ WIRED | A missing code fails typecheck (typecheck not run here). |
| `log.ts` | route and report | `AUTH_EVENTS`, `AUTH_OUTCOMES`, `REF_PATTERN` imported by `route.ts:4` and `report.ts:2` | ✓ WIRED | |
| `methods.ts` | `AUTH_SETTINGS_REVALIDATE_SECONDS` | `methods.ts:29`; `env.mjs:36` sets `0` | ✓ WIRED | |
| `login/page.tsx` | `SignIn` failure prop | `page.tsx:31`, `:61` | ✓ WIRED | |
| `/auth/callback`, `/auth/confirm` | legacy `error=` values | `login-failure.ts:23` `confirm` and default `unexpected` | ✓ WIRED | Matches `login.spec.ts:131-135` literals. |
| `AuthKeys` and panels | `login.spec.ts` selectors | `.auth__keys .auth-key`, `p.auth__status`, `#auth-email`, `#auth-phone` | ✓ WIRED | Exercised by the 14-test run. |
| `InAppBrowserNotice` | `AuthStatus` live region | `AuthKeys.tsx:149` `onConfirm`, `SignIn.tsx:102` `flow.settle` | ✓ WIRED | Copy result announced on the status line; in-app device behaviour is human item 1. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Shared contract, event route, rate limit unit behaviour | `npx vitest run` on the ten targeted files | 10 files, 369 tests, all passed, exit 0 | ✓ PASS |
| Login screen baseline in a browser | Playwright `e2e/login.spec.ts` (orchestrator, `/tmp/e2e-6ea-login.log`) | 14 passed, exit 0 | ✓ PASS (orchestrator evidence) |
| Wallet sign-in in the login spec | `grep -in wallet e2e/login.spec.ts` | Key-state checks only | ✗ G1 |

## Unverified Items

- Phone and in-app browser behaviour (human item 1). Chromium only (D-18).
- Hosted X state and dashboard (human item 2).
- Lint, typecheck, the full suite and the keyless build at 6eaa6b3: not run (assignment; orchestrator gate).
- The mutation check that 53-02 asked for was never run (prior record, unchanged).
- The 53-02 SUMMARY's count of 20 baseline tests predates the wallet move; the exact per-test mapping of the three removed declarations is [INFERENCE] from the declaration counts (9 at f897b07, 6 at HEAD).

## Human Verification Required

1. **Real phone and in-app browsers (device).** Open the deployed `/login` on the owner's older phone at 390 px. Check the five keys, the wallet panel, and a link opened from Gmail or another in-app browser. Expect the keys to follow the settings and the in-app notice to appear, with its copy result announced in the status line. Harness is Chromium only (D-18); nothing here ran on a phone. **Open.**
2. **Hosted X availability (dashboard).** On the deployed site, confirm X shows enabled on `/login`. In the Supabase dashboard, confirm the X provider state matches `/auth/v1/settings`. Not read or written by this verifier. **Open.**
3. **AUF-05 wording (owner decision).** `REQUIREMENTS.md` records the removal of the relay and CAPTCHA flags, which matches `methods.ts:95`. Owner acceptance is an owner decision. **Open.**

Owner item (not a verifier human test): **G1**, the wallet sign-in tests in `e2e/login.spec.ts`. Decide restore or written acceptance of the move (see Gaps).

## Gaps Summary

One code criterion is open: truth 8's wallet clause, because `e2e/login.spec.ts` no longer tests wallet sign-in (G1, owner decision). G2 is closed by `da6112e`. The e2e baseline now runs green at 6eaa6b3 (14 passed), which closes the run evidence that the prior record lacked. The status is `gaps_found` because G1 is a criterion as written that is not met. If the owner accepts the move in 53-02, the criterion changes and the status can move to `human_needed` (device, dashboard and AUF-05 items remain). If the owner restores the wallet tests, the spec must be rerun before the record is updated.

---

_Verifier: gsd-verifier (read-only verification at HEAD 6eaa6b3; fingerprint via `gsd-tools query verification.fingerprint`)_
