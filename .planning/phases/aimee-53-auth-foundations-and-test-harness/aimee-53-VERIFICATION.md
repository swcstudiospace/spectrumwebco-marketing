---
phase: aimee-53-auth-foundations-and-test-harness
verified: 2026-11-10T18:56:16Z
status: human_needed
score: 11/11 truths verified at HEAD a0104f6; device, hosted-X and owner-acceptance checks open (human_verification)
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
covered_digest: "v3:sha256:03f9fb3c1db4d3b135d6c60ac1991b45a6198274c7809d86aacd34c01cb94c73"
behavior_unverified: 0
overrides_applied: 2
overrides:
  - must_have: "AUF-05 / D-12: the availability model adds the relay and CAPTCHA flags read from public configuration"
    reason: "Added in 19bea2c and removed in 5b4fa93 as dead code (COR-06). lib/auth/core/methods.ts:95 at HEAD a0104f6 still returns google, x, email, phone and wallet only; the relay and CAPTCHA flags are absent."
    accepted_by: "orchestrator review wave (COR-06, commit 5b4fa93); not re-accepted in this record"
    accepted_at: "2026-10-28"
  - must_have: "53-02 truth: the baseline spec was green on the unsplit SignIn.tsx and is green again, with no edit, after the split"
    reason: "Intended copy changes (COR-01, COR-02) were made to the spec's expectations. The DOM selectors hold (e2e/support/login.ts:113-114, AuthKeys.tsx:149, AuthStatus.tsx:102). The wallet clause of this truth is no longer carried by e2e/login.spec.ts; it is superseded by phase 55 D-19 (see truth 8)."
    accepted_by: "orchestrator (REVIEW 'Baseline e2e finding'; 53-02 SUMMARY; phase 55 D-19)"
    accepted_at: "2026-10-28"
re_verification:
  previous_status: human_needed
  previous_score: 10/11 (6eaa6b3, gaps_found body; G1 closed as superseded by orchestrator note)
  previous_head: 6eaa6b3
  verified_head: a0104f6
  previous_covered_digest: "v3:sha256:11da6e6d09ec65ffd71fcc138bffc85b135780a80ec47e3c911d3fa94a86ae56"
  gaps_closed:
    - "G1 (wallet sign-in tests absent from e2e/login.spec.ts): superseded by phase 55 D-19 (.planning/phases/aimee-55-wallet-signin-mobile/aimee-55-CONTEXT.md:83). Phase 55 deletes the two pinned wallet blocks and moves wallet coverage to e2e/auth-wallet.spec.ts, which runs the wallet sign-in at 320x640, 390x844 and desktop (PROFILES at e2e/auth-wallet.spec.ts:22-25). Verified present at HEAD. Orchestrator correction recorded in the prior report."
  gaps_remaining: []
  regressions: []
  regression_note: "Phase 53 covered files changed between 6eaa6b3 and a0104f6 only by behaviour-neutral hygiene: `import { must } from \"@/lib/must\"` wrappers around array and index access in test files (lib/auth/core/{flow,log,methods,report}.test.ts, e2e/login.spec.ts) and in lib/auth/core/rate-limit.ts (forwarded hop, `must(forwarded[i])`, which is in bounds on every loop iteration). No product logic, DOM, class name, selector, copy or route changed. e2e/support/* and app/api/auth/event/route.ts are unchanged since 6eaa6b3. The working tree is clean, so the digest above is the HEAD content. Digest changed only because of these edits; no verdict changed."
human_verification:
  - test: "On the owner's older phone (record make, model, OS and browser version), open the deployed /login at 390 px width. Tap each of the five keys (Google, X, email, text, wallet), open the wallet panel, and open a link from Gmail or another in-app browser."
    expected: "Five keys show the availability the settings report; the wallet panel lists wallets or the open-in-wallet path; the in-app notice appears and its copy result is announced once on the status line."
    why_human: "Harness is Chromium only (D-18). Real phone, OS and in-app browser behaviour cannot be observed from this repository. Nothing in this record ran on a phone. OPEN."
  - test: "On the deployed site, confirm X shows as enabled on /login. In the Supabase dashboard, confirm the X provider state matches the hosted /auth/v1/settings shape."
    expected: "X key enabled when the dashboard has X on; a dashboard-off X provider shows the key as Soon."
    why_human: "Depends on hosted settings and the dashboard, which this verifier does not read or write (no live provider calls, no hosted writes). OPEN."
  - test: "Owner acceptance of the AUF-05 wording in REQUIREMENTS.md (relay and CAPTCHA flags removed from the availability model)."
    expected: "Owner accepts the wording or asks for the flags back."
    why_human: "Owner decision, not a verifier act. OPEN."
---

# Phase 53: Auth Foundations and Test Harness Verification Report

**Phase Goal:** Give every later auth phase one shared contract (error codes and messages, environment detection, a pending-flow record, redacted logging and a telemetry endpoint, an injectable availability model), split the login screen into per-method components around one live region without changing the flows, and prove it with a hermetic Playwright harness (a fake Supabase server, no network to the real project) at desktop and 390x844 (AUF-01 to AUF-06).
**Verified:** 2026-11-10T18:56:16Z at committed HEAD `a0104f6` (merge of `origin/feat/mob-closeout-2`, parents `1d4517d` and `2de9701`; clean working tree)
**Status:** human_needed
**Re-verification:** Yes. The prior record (HEAD `6eaa6b3`) is superseded. Verdicts were re-derived against HEAD `a0104f6`. `6eaa6b3` is an ancestor of HEAD.

## Verification Scope

- HEAD `a0104f6`. All code reads use `git grep` / `git show` on HEAD, and the working tree is clean, so file content equals HEAD.
- Phase 53 code delta since `6eaa6b3` (`git diff 6eaa6b3 HEAD`): test-hygiene `must()` wrappers in `lib/auth/core/{flow,log,methods,report}.test.ts`, `e2e/login.spec.ts` (one import plus literal-form hygiene), and `lib/auth/core/rate-limit.ts` (one `must()` wrapper, behaviour-neutral). No change to `methods.ts`, `errors.ts`, `catalog.ts`, `environment.ts`, `pending.ts`, `log.ts`, `flow.ts`, `route.ts`, `AuthKeys.tsx`, `SignIn.tsx`, `AuthStatus.tsx`, `e2e/support/*`, `playwright.config.ts` or `package.json`.
- Nothing was built, linted or tested by this verifier, per the assignment. Run evidence below is the orchestrator's, cited as such.
- Nothing was written outside this phase's own `VERIFICATION.md`. No product code, STATE.md or ROADMAP.md was edited.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence at a0104f6 |
|---|-------|--------|---------------------|
| 1 | One exhaustive error-code union; each code has a message and a next action; table-tested normalizers for Supabase, callback and wallet provider errors, with no raw provider text (AUF-01) | ✓ VERIFIED | `lib/auth/core/errors.ts:15` `AuthErrorCode = CommonCode \| OAuthCode \| WalletCode \| SmsCode`; `catalog.ts:17` `authErrorCodes`; `catalog.ts:24` `authMessages: Record<AuthErrorCode, AuthMessage>` (exhaustive at compile time); `errors.ts:155` `fromSupabaseError`; `errors.ts:180` `fromCallbackParams`; per-lane tables `lib/auth/{oauth,wallet,sms}/codes.ts`. `errors.test.ts` in the vitest suite (HEAD preflight below). |
| 2 | `detectEnvironment` classifies the AUF-02 in-app browsers plus OS and browser class from real user agents; fails open (AUF-02) | ✓ VERIFIED | `lib/auth/core/environment.ts:29` `MAX_UA_CHARS = 1024`; `:68` `detectEnvironment(userAgent: string \| null \| undefined)`, null-safe; in-app table and WebView rules in the same file. `environment.test.ts` in the vitest suite. |
| 3 | Pending flow: schema-validated, at most 10 minutes, no secret shapes, localStorage then sessionStorage then memory, cleared when expired or corrupt (AUF-03) | ✓ VERIFIED | `lib/auth/core/pending.ts:9` `PENDING_TTL_MS = 600_000`; `loadPending` (`pending.ts:152-166`) returns the first valid unexpired record in chain order and removes a corrupt or expired one from the store that held it. Behaviour tests named in `pending.test.ts`: expiry boundary (`:40-44`, `now == expiresAt` is expired) and corrupt or over-long or negative-TTL records (`:49-54`). Behaviour-dependent truth, exercised by the vitest run below. |
| 4 | `authLog` writes one redacted line from a closed key set; `POST /api/auth/event` accepts one schema-validated event of at most 1 KB, answers 204, 400, 413 or 429, never reflects input (AUF-04) | ✓ VERIFIED | `app/api/auth/event/route.ts:10` `MAX_BODY_BYTES = 1024`; `:18` `event: z.enum(AUTH_EVENTS)`; `:24` `.strict()` (closed body); `log.ts` `redact` and closed `LOG_KEYS`; route answers 204/400/413/429 and echoes no body. `route.test.ts` and `log.test.ts` in the vitest suite. Route file unchanged since `6eaa6b3`. |
| 5 | `authMethods` in `lib/auth/core/methods.ts`, injectable fetch and cache window; `lib/auth-methods.ts` gone (AUF-05) | ✓ VERIFIED (override on relay and CAPTCHA) | `methods.ts:20` `DEFAULT_REVALIDATE_SECONDS = 300`; `:23` `FETCH_TIMEOUT_MS = 3000`; `:95` returns `{ google, x, email, phone, wallet }`. `lib/auth-methods.ts` absent at HEAD (`git cat-file -e` fails); no `lib/auth-methods` reference in any `*.ts`, `*.tsx` or `*.mjs` at HEAD. Relay and CAPTCHA flags absent by the override above. `methods.test.ts` in the vitest suite. |
| 6 | Login screen split into AuthKeys, EmailPanel, PhonePanel, WalletPanel, RecoveryPanel and one AuthStatus live region around a pure flow reducer (AUF-06, split half) | ✓ VERIFIED | `components/auth/SignIn.tsx` composes `AuthKeys`, `EmailPanel`, `PhonePanel`, `RecoveryPanel`, `WalletPanel` and `AuthStatus`; `components/auth/AuthStatus.tsx:102` is the screen's single `role="status" aria-live="polite"` paragraph (`WalletPicker.tsx:539` is a separate wallet-internal live region, not the page's status line); `lib/auth/core/flow.ts:36` `reduceFlow` is pure; `flow.test.ts` in the vitest suite. |
| 7 | Fake Supabase as a second Playwright web server on loopback; app points at it with a dummy key; no app code imports it; no browser request names the live project (AUF-06 harness) | ✓ VERIFIED | `e2e/support/fake-supabase.mjs` (unchanged since `69d2a54`; `ISSUER` on `127.0.0.1`); `e2e/support/env.mjs` sets the fake URL, a dummy key and `AUTH_SETTINGS_REVALIDATE_SECONDS: "0"`; `playwright.config.ts` has two `webServer` entries; the live ref `xpfoidcvbwmpbwodjvqb` appears only as the guard constant `e2e/support/login.ts:8` and as the HTML assertion `e2e/login.spec.ts:143` (`not.toContain`). Guard test in `login.spec.ts` (`:139` block). |
| 8 | Settings and responses switch per test through control endpoints; specs cover Google, X, email, text, wallet and legacy errors at 1440x900 and 390x844 (D-13, D-16) | ✓ VERIFIED (wallet clause superseded by phase 55 D-19) | Control API and profiles in `e2e/support/fake-supabase.mjs` and `e2e/support/login.ts` (unchanged since `6eaa6b3`). `e2e/login.spec.ts` at HEAD covers keys, Google, X, email, text, legacy parameters and the hermetic guard at 1440x900 and 390x844; it has no wallet sign-in test by design. Wallet sign-in at both viewports is carried by `e2e/auth-wallet.spec.ts` (phase 55), `PROFILES` at `:22-25` covering 320x640, 390x844 and desktop, loop at `:231`. Deliberate replacement recorded in `.planning/phases/aimee-55-wallet-signin-mobile/aimee-55-CONTEXT.md:83` (D-19): phase 55 deletes the two pinned wallet blocks and supersedes them. Accepted as superseded per the orchestrator correction; the literal wording of 53-02 truth 3 is not met inside `login.spec.ts` itself. |
| 9 | After the split, the baseline is green with the same DOM contract; the one divergence is intended copy (53-02) | ✓ VERIFIED (run evidence carried) | Selectors hold at HEAD: `e2e/support/login.ts:113-114` `.auth__keys .auth-key`; `AuthKeys.tsx:149` `className="auth-key"`; `:166` `aria-controls`; `AuthStatus.tsx:102` `p.auth__status`. Intended copy changes (COR-01, COR-02) are literals in the spec (G2 closed by `da6112e`, lines `:120`, `:131`, `:135`). Run: `login.spec.ts` 14 passed, exit 0, at `6eaa6b3` (prior record, orchestrator log `/tmp/e2e-6ea-login.log`). At HEAD the spec differs only by the `must()` hygiene above; not re-run by this verifier. |
| 10 | Availability keeps the `"x" in ext \|\| ext.twitter` precedence, pinned by a test on the live hosted settings shape (regression fix 46e4b51) | ✓ VERIFIED | `lib/auth/core/methods.ts:92` `"x" in ext \|\| ext.twitter ? Boolean(ext.x \|\| ext.twitter) : providerLive(ctx, "x")`. `methods.test.ts` "reads the hosted Supabase settings shape (legacy twitter:false, no x key) as X on when the probe redirects to x.com" and the X-precedence block; vitest suite at HEAD. |
| 11 | One shared stateful fake, so Playwright runs one worker (AUF-06 harness) | ✓ VERIFIED | `playwright.config.ts:10` `fullyParallel: false`; `:11` `workers: 1`. |

**Score:** 11 of 11 truths verified at HEAD `a0104f6`. Truth 8's wallet clause is met by phase 55's spec under D-19, not by `login.spec.ts`. Status is `human_needed` because the three human items below remain open.

### Behavior-dependent truths

Truths 3 (pending expiry and corrupt-record cleanup) and 6 (`reduceFlow` transitions, `flow.test.ts`) are state-transition behaviours. Each has named behaviour tests in the vitest suite, and that suite passed at HEAD (see Behavioral Spot-Checks). Neither is left as presence-only, so no truth is `PRESENT_BEHAVIOR_UNVERIFIED`. `behavior_unverified: 0`.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/core/{types,errors,messages,catalog,environment,pending,log,report,methods,flow,use-auth-flow,body,login-failure,rate-limit}.ts` | Shared contract | ✓ VERIFIED | All present at HEAD; `use-auth-flow.ts` `settle` tone widened (`8c14c5d`). |
| `lib/auth/{oauth,wallet,sms}/{codes,messages}.ts` | Lane code and message tables | ✓ VERIFIED | Present; imported by `errors.ts` and `catalog.ts`. |
| `app/api/auth/event/route.ts` | The one client-to-log endpoint | ✓ VERIFIED | POST handler; schema, size cap and status codes as truth 4. |
| `components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx`, `phone/PhonePanel.tsx`, `wallet/WalletPanel.tsx`, `oauth/InAppBrowserNotice.tsx` | Split login screen | ✓ VERIFIED | All present and composed in `SignIn.tsx`. |
| `app/login/page.tsx` | Imports the new model | ✓ VERIFIED | Calls `parseLoginFailure` and passes `failure` to `<SignIn>`. |
| `lib/auth-methods.ts` | Deleted | ✓ VERIFIED | Absent at HEAD; no importer. |
| `e2e/support/{fake-supabase.mjs,login.ts,env.mjs,build.mjs}` | Hermetic harness | ✓ VERIFIED | Unchanged since `6eaa6b3`; anchored by truth 7. |
| `e2e/login.spec.ts` | Baseline spec | ✓ VERIFIED | 6 test declarations, 14 tests across two profiles; wallet coverage moved by D-19. |
| `playwright.config.ts`, `package.json` | Two web servers, `build:e2e` | ✓ VERIFIED | `playwright.config.ts:10-11, :26-41`. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `errors.ts` | messages of every lane | `catalog.ts:24` `Record<AuthErrorCode, AuthMessage>` | ✓ WIRED | Missing code fails typecheck. |
| `log.ts` | route and report | `AUTH_EVENTS`, `AUTH_OUTCOMES`, `REF_PATTERN` imported by `route.ts` and `report.ts` | ✓ WIRED | |
| `methods.ts` | `AUTH_SETTINGS_REVALIDATE_SECONDS` | `methods.ts` reads env; `e2e/support/env.mjs` sets `"0"` | ✓ WIRED | |
| `login/page.tsx` | `SignIn` failure prop | `parseLoginFailure` to `<SignIn failure>` | ✓ WIRED | |
| `/auth/callback`, `/auth/confirm` | legacy `error=` values | `login-failure.ts` `confirm` and default `unexpected` | ✓ WIRED | Matches `login.spec.ts` literals. |
| `AuthKeys` and panels | `login.spec.ts` selectors | `.auth__keys .auth-key`, `p.auth__status`, `#auth-email`, `#auth-phone` | ✓ WIRED | Exercised by the 14-test run at `6eaa6b3`. |
| `InAppBrowserNotice` | `AuthStatus` live region | `AuthKeys.tsx` `onConfirm`, `SignIn.tsx` `flow.settle` | ✓ WIRED | Copy result announced on the status line; in-app device behaviour is human item 1. |

### Behavioral Spot-Checks

| Behavior | Command or source | Result | Status |
|----------|-------------------|--------|--------|
| Full unit suite (includes all phase 53 `lib/auth/core` and route tests) at HEAD | Orchestrator offline preflight at `a0104f6`: `env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs` | 4469 of 4469 Vitest tests passed | ✓ PASS (orchestrator evidence) |
| Lint and Convex typecheck at HEAD | Same preflight | Passed | ✓ PASS (orchestrator evidence) |
| Keyless production build at HEAD | Same preflight | Passed, 298 pages; two pre-existing `lib/blog.ts:149` tracing warnings, unrelated to phase 53 | ✓ PASS (orchestrator evidence) |
| Login baseline e2e | Prior record at `6eaa6b3`: `e2e/login.spec.ts` | 14 passed, exit 0 | ✓ PASS at `6eaa6b3`; not re-run at HEAD |
| Full Playwright suite before the merge | Orchestrator, pre-merge | 397 of 397 passed (includes `e2e/booking-conflict.spec.ts:164`, `e2e/case-study-stage.spec.ts:213`) | ✓ PASS (orchestrator evidence, pre-merge) |
| Lib-auth-methods removal | `git grep lib/auth-methods` on HEAD `*.ts`, `*.tsx`, `*.mjs` | No match | ✓ PASS |
| Debt markers in covered files at HEAD | `git grep` for TBD, FIXME, XXX, TODO, HACK, PLACEHOLDER | No match | ✓ PASS |

Not run by this verifier (per assignment): `tsc`, lint, vitest, Playwright and build. The orchestrator's HEAD preflight and the pre-merge Playwright run are cited as evidence, not re-executed.

## Unverified Items

- Phone and in-app browser behaviour (human item 1). Chromium only (D-18). Nothing in this record ran on a phone.
- Hosted X state and dashboard (human item 2). Not read or written by this verifier.
- Login spec run at HEAD `a0104f6` specifically. The most recent full Playwright run was before the merge; the phase 53 spec changed at HEAD only by `must()` hygiene.
- The mutation check asked for in 53-02 task 4 was never run (prior record, unchanged).

## Human Verification Required

1. **Real phone and in-app browsers (device).** On the owner's older phone (record make, model, OS and browser version), open the deployed `/login` at 390 px. Tap each of the five keys, open the wallet panel, and open a link from Gmail or another in-app browser. **Expected:** five keys with the availability the settings report; wallet panel lists wallets or the open-in-wallet path; the in-app notice appears once, its copy result on the status line. **Why human:** Chromium-only harness (D-18); phone, OS and in-app browser behaviour cannot be observed here. **Open.**
2. **Hosted X availability (dashboard).** On the deployed site, confirm X shows enabled on `/login`. In the Supabase dashboard, confirm the X provider state matches the hosted `/auth/v1/settings` shape. **Expected:** X enabled when the dashboard has X on; shows "Soon" when off. **Why human:** hosted settings and dashboard are not read or written by this verifier. **Open.**
3. **AUF-05 wording (owner decision).** `REQUIREMENTS.md` records the removal of the relay and CAPTCHA flags, which matches `methods.ts:95`. **Expected:** owner accepts the wording or asks for the flags back. **Why human:** owner decision. **Open.**

## Gaps Summary

No open gaps.

- **G1 (wallet tests absent from `e2e/login.spec.ts`)** is closed as superseded by phase 55 D-19. Wallet sign-in coverage is at `e2e/auth-wallet.spec.ts` at 320x640, 390x844 and desktop. The literal 53-02 wording is not met inside `login.spec.ts`, and this is recorded in truth 8 and in override 2 rather than hidden.
- **G2 (literal copy in `login.spec.ts`)** is closed by `da6112e`.
- **Status** is `human_needed`, not `passed`: the three human items above are open, and the assignment forbids marking device, live-provider, owner-decision or dashboard gates as passed.

---

_Verifier: gsd-verifier (read-only at HEAD `a0104f6`; fingerprint via `gsd-tools query verification.fingerprint`)_
