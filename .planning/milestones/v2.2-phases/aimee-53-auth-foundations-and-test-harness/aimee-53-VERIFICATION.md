---
phase: aimee-53-auth-foundations-and-test-harness
verified: 2026-11-18T10:05:00Z
status: passed
score: 10/10 must-have truths verified at HEAD ea6cda0 (2 overridden, counted as PASSED); 5/5 roadmap success criteria and AUF-01..06 verified
covered_files:
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-SUMMARY.md"
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-SUMMARY.md"
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-UAT.md"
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
  - "e2e/auth-sweep.spec.ts"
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
covered_digest: "v3:sha256:a258902369e92afc8b5291cf5bf2407e802b85d67089954515c4f853105cd9a3"
behavior_unverified: 0
overrides_applied: 2
overrides:
  - must_have: "AUF-05 / D-12: the availability model adds the relay and CAPTCHA flags read from public configuration"
    reason: "Removed in 5b4fa93, restored in 898f505, removed again on main in aabca48 (PR #257) because no component read them; components read their own public variables. REQUIREMENTS.md AUF-05 is reworded to the removal. lib/auth/core/methods.ts at ea6cda0 returns google, x, email, phone and wallet only."
    accepted_by: "owner"
    accepted_at: "2026-11-18"
  - must_have: "53-02 truth: the baseline spec was green on the unsplit SignIn.tsx and is green again, with no edit, after the split"
    reason: "Intended copy changes (COR-01, COR-02) were made to the spec expectations. The wallet clause is not carried by e2e/login.spec.ts; superseded by phase 55 D-19 (aimee-55-CONTEXT.md:83); wallet is covered by e2e/auth-wallet.spec.ts."
    accepted_by: "orchestrator (REVIEW baseline e2e finding; 53-02 SUMMARY; phase 55 D-19)"
    accepted_at: "2026-10-28"
re_verification:
  previous_status: human_needed
  previous_score: "10/10 (b8ab49f report)"
  previous_head: b8ab49f
  verified_head: ea6cda0
  previous_covered_digest: "v3:sha256:1f9f0dd1975c9e60c475080995f614f90a87eefc914e5ec9aaee6271b4c6f91c"
  gaps_closed:
    - "AUF-05 wording: owner confirmed removal of the relay and CAPTCHA flags (2026-11-18); requirement reworded"
  gaps_remaining: []
  regressions: []
deferred:
  - truth: "Real phone at 390 px and in-app browsers (Gmail, Instagram, Facebook): five keys, wallet sheet, in-app notice once (UAT 12)"
    addressed_in: "Phase 41 (DEV-01, DEV-02), phase 54 (AOA-03), phase 55 (AWL-06)"
    evidence: "docs/OWNER-ACTIONS-v2.2.md §4b rows 'Gmail in-app', 'Instagram / Facebook in-app browser', 'Wallet sheet'; §4 header: closes phase 41 DEV-01..07 and device checks of phases 54/55/56"
  - truth: "Hosted X provider on shows X enabled on /login (UAT 13)"
    addressed_in: "Phase 54 (AOA-04)"
    evidence: "docs/OWNER-ACTIONS-v2.2.md §4b row 'X' (logged out, then logged in; sign-in completes)"
---

# Phase 53 Verification: Auth foundations and test harness

## Re-verification 2026-11-18 (HEAD ea6cda0)

**Phase goal (ROADMAP):** every sign-in method shares one typed contract (flow phases, error codes, messages, environment detection, persisted flow state, redacted logging, availability), the login screen is split into per-method components, and a hermetic Playwright harness proves behaviour on phone-sized viewports.

**Mode:** re-verification. Previous status human_needed (three open items). Branch chore/v22-milestone-closeout, HEAD ea6cda0, working tree clean apart from this phase's UAT.md and VERIFICATION.md.

### Roadmap success criteria

| # | Criterion | Status | Evidence at ea6cda0 |
|---|-----------|--------|---------------------|
| 1 | One exhaustive error-code union with message and next action; normalizers for Supabase errors, callback params and wallet errors | ✓ VERIFIED | lib/auth/core/errors.ts (lane tables `Record<AuthMethod, …>`), catalog.ts, oauth/sms/wallet codes+messages; errors.test.ts in `npx vitest run lib/auth app/api/auth/event` → 35 files, 973/973 passed (run by this verifier) |
| 2 | In-app browsers detected with real UA strings; unknown agents fail open | ✓ VERIFIED | lib/auth/core/environment.ts:66 ("Pure and fail-open"); environment.test.ts passes in the same run |
| 3 | Pending flow state validated, short-lived, free of secrets, cleared when expired | ✓ VERIFIED | lib/auth/core/pending.ts RECORD_KEYS whitelist (no token/signature/nonce/address), expiresAt check; pending.test.ts passes |
| 4 | Auth events logged redacted on the server; client endpoint schema-validated | ✓ VERIFIED | app/api/auth/event/route.ts: strict zod enum/pattern schema, MAX_BODY_BYTES=1024, 429 limiter, 204; log.ts redaction; route.test.ts + log.test.ts pass |
| 5 | Login split without changing behaviour; hermetic harness covers the five methods at desktop and 390x844 against a fake Supabase; tsc, lint, vitest, keyless build pass | ✓ VERIFIED | components/auth/{AuthKeys,AuthStatus,EmailPanel,RecoveryPanel,SignIn}.tsx, phone/PhonePanel.tsx, wallet/WalletPanel.tsx; e2e/support/fake-supabase.mjs. Orchestrator: e2e/auth-sweep.spec.ts + e2e/login.spec.ts 82/82 passed at ea6cda0 (after the same-origin sign-out fix); full e2e at 54d1d8c (keyless build, fake Supabase, 458 tests) had every other spec passing incl. auth-wallet (wallet method), auth-oauth, auth-phone, auth-degraded, auth-extensions. tsc, convex tsc, eslint exit 0 at 54d1d8c; tsc 0 at ea6cda0. vitest full at 54d1d8c 4,705 passed, only failures scripts/build.test.ts ×6 from local Node 24.18 < engines ^24.22.1 (environment). 54d1d8c..ea6cda0 touches no phase-53 file (diff: lib/http.ts, globals.css, rigs, newsletter test) |

### Requirements

| Req | Status | Evidence |
|-----|--------|----------|
| AUF-01 | ✓ SATISFIED | SC1 |
| AUF-02 | ✓ SATISFIED | SC2 |
| AUF-03 | ✓ SATISFIED | SC3 |
| AUF-04 | ✓ SATISFIED | SC4 |
| AUF-05 | ✓ SATISFIED | methods.ts in lib/auth/core with injectable fetch/env and probe failure branches (methods.test.ts passes); lib/auth-methods.ts absent with no importers; relay/CAPTCHA flags removed (aabca48, PR #257), owner confirmed 2026-11-18, requirement text reworded to match |
| AUF-06 | ✓ SATISFIED | SC5 |

No orphaned requirements: ROADMAP maps AUF-01..06 to phase 53 and both plans claim them.

### Must-have truths (plan frontmatter)

All 10 truths from the 2026-11-12 table below re-checked: implementation files unchanged in effect, unit tests pass at HEAD, login/auth-sweep e2e pass at HEAD. Two remain PASSED (override); the AUF-05 override is now owner-accepted (2026-11-18). Score 10/10, behavior_unverified 0.

### Anti-patterns

`grep -rn "TBD|FIXME|XXX"` over lib/auth/core, app/api/auth/event, components/auth, e2e/login.spec.ts, e2e/support: no matches.

### Previously open items: disposition

| Item | Disposition | Owner action |
|------|-------------|--------------|
| 1. Real phone and in-app browsers (UAT 12) | Transferred: device checks belong to phase 41 (DEV-01/02), phase 54 (AOA-03), phase 55 (AWL-06). Not a phase-53 code criterion | docs/OWNER-ACTIONS-v2.2.md §4b: "Gmail in-app", "Instagram / Facebook in-app browser", "Wallet sheet" |
| 2. Hosted X availability (UAT 13) | Transferred to phase 54 (AOA-04). Off state observed on the production build (SOON badge); the settings switch is proven by login.spec "keys follow the settings" | docs/OWNER-ACTIONS-v2.2.md §4b: "X" |
| 3. AUF-05 wording | Closed: owner confirmed removal 2026-11-18 | none |

### Status

**passed.** Every roadmap success criterion and AUF-01..06 is verified on HEAD ea6cda0 with cited evidence. The two device checks are recorded under `deferred` and are owned by phases 41, 54 and 55 via OWNER-ACTIONS §4b; they do not gate this phase.

---

## History: 2026-11-12 verification (HEAD b8ab49f)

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
