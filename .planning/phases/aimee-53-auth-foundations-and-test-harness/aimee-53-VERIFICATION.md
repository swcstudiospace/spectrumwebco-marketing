---
phase: aimee-53-auth-foundations-and-test-harness
verified: 2026-11-12T08:25:38Z
status: human_needed
score: 10/10 must-have truths verified at HEAD b8ab49f (2 overridden, counted as PASSED); device, hosted-X and owner-acceptance checks open (human_verification)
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
covered_digest: "v3:sha256:1f9f0dd1975c9e60c475080995f614f90a87eefc914e5ec9aaee6271b4c6f91c"
behavior_unverified: 0
overrides_applied: 2
overrides:
  - must_have: "AUF-05 / D-12: the availability model adds the relay and CAPTCHA flags read from public configuration"
    reason: "Added in 19bea2c and removed in 5b4fa93 as dead code (COR-06). lib/auth/core/methods.ts still returns google, x, email, phone and wallet only; relay and CAPTCHA flags are absent."
    accepted_by: "orchestrator review wave (COR-06, commit 5b4fa93); not re-accepted in this record"
    accepted_at: "2026-10-28"
  - must_have: "53-02 truth: the baseline spec was green on the unsplit SignIn.tsx and is green again, with no edit, after the split"
    reason: "Intended copy changes (COR-01, COR-02) were made to the spec expectations. The wallet clause is not carried by e2e/login.spec.ts; superseded by phase 55 D-19 (aimee-55-CONTEXT.md:83)."
    accepted_by: "orchestrator (REVIEW baseline e2e finding; 53-02 SUMMARY; phase 55 D-19)"
    accepted_at: "2026-10-28"
re_verification:
  previous_status: human_needed
  previous_score: "10/11 (a0104f6 report)"
  previous_head: a0104f6
  verified_head: b8ab49f
  previous_covered_digest: "v3:sha256:03f9fb3c1db4d3b135d6c60ac1991b45a6198274c7809d86aacd34c01cb94c73"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 53 Verification: Auth foundations and test harness

**Regenerated:** 2026-11-12. Goal-backward re-check against the working tree (clean at HEAD b8ab49f). Prior SUMMARY claims were not trusted; each truth was checked against code and tests.

## Verification Scope

Plans 53-01 (contract, environment, pending, log/endpoint, methods, split login screen) and 53-02 (fake Supabase, Playwright harness, baseline spec). Plans, summaries and source were not modified.

## Must-have truths

| # | Plan | Truth (short) | Status | Evidence |
|---|------|---------------|--------|----------|
| 1 | 53-01 | Exhaustive sign-in error codes, messages, table-tested normalizers | VERIFIED | lib/auth/core/errors.ts, errors.test.ts; vitest lib/auth passes |
| 2 | 53-01 | detectEnvironment classifies in-app browsers, fails open | VERIFIED | lib/auth/core/environment.ts:68 (+ environment.test.ts) |
| 3 | 53-01 | Pending flow schema-validated, 10-minute limit, no secrets | VERIFIED | lib/auth/core/pending.ts + pending.test.ts |
| 4 | 53-01 | authLog redacted; POST /api/auth/event returns 204/400/413 | VERIFIED | log.ts:72; app/api/auth/event/route.ts:10,32,39,42,45 (MAX_BODY_BYTES=1024) |
| 5 | 53-01 | authMethods in lib/auth/core/methods.ts; lib/auth-methods.ts removed | VERIFIED | methods.ts:72; lib/auth-methods.ts absent; no imports of it remain |
| 6 | 53-01 | Login split into AuthKeys, panels, AuthStatus live region, same DOM | VERIFIED | components/auth/{AuthKeys,EmailPanel,RecoveryPanel,AuthStatus}.tsx, phone/PhonePanel.tsx, wallet/WalletPanel.tsx; AuthStatus role=status aria-live=polite |
| 7 | 53-02 | Fake Supabase on 127.0.0.1 as second web server, no live project reached | VERIFIED | e2e/support/fake-supabase.mjs; playwright.config.ts webServer; e2e test "never to the live project" passes |
| 8 | 53-02 | Per-test settings via /__control/*; AUTH_SETTINGS_REVALIDATE_SECONDS=0 | VERIFIED | fake-supabase.mjs:268-276; e2e/support/env.mjs:36; methods.ts:29 |
| 9 | 53-02 | login.spec.ts covers Google, X, email, text, legacy errors at 1440x900 and 390x844 | VERIFIED (partial, see note) | 14/14 Playwright tests passed (both profiles). Wallet sign-in tests absent by design: superseded by phase 55 D-19 (override) |
| 10 | 53-02 | Baseline green before split and green after, no spec edit | VERIFIED | Spec passes against current split UI; copy-only expectation change accepted as override |

Score: 10/10 must-have truths verified (includes 2 PASSED overrides). Note: the prior report counted 11 truths; this regeneration counts the 10 must-have truths listed in the plan frontmatter.

## Test runs (this verification)

- `npx vitest run lib/auth app/api/auth/event`: 34 files, 970 tests passed.
- `npx playwright test e2e/login.spec.ts`: 14 passed (desktop and mobile 390x844 profiles).
- Note: `tsc --noEmit` was not re-run in this pass.

## Required Artifacts

All covered implementation files exist (checked against covered_files). Digest computed by `gsd_run query verification.fingerprint`.

## Gaps Summary

No gaps. Two must-haves are overridden (see frontmatter `overrides`); both are documented and accepted by the orchestrator.

## Human Verification Required

1. **Real phone and in-app browsers (device).** On an older phone at 390 px, tap all five keys, open the wallet panel, and open a link from Gmail or another in-app browser. Expected: five keys per settings; wallet panel lists wallets or open-in-wallet path; in-app notice appears once. Why human: Chromium-only harness; device and in-app behaviour cannot be observed here. **Open.**
2. **Hosted X availability (dashboard).** Confirm X shows enabled on /login when the hosted provider is on, and "Soon" when off. Why human: hosted settings are not read by this verifier. **Open.**
3. **AUF-05 wording (owner decision).** REQUIREMENTS.md records removal of the relay and CAPTCHA flags, matching methods.ts. Owner to accept or request the flags back. **Open.**

## Overall

Status: **human_needed**. Automated must-haves all pass; three owner/device checks remain open.
