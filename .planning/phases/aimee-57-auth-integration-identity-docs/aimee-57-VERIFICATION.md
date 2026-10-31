---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-10-31T13:48:40Z
status: human_needed
score: 10/11 must-haves verified
covered_files:
  - ".env.example"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-01-PLAN.md"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-01-SUMMARY.md"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-02-PLAN.md"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-02-SUMMARY.md"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-CONTEXT.md"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-REVIEW.md"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-SECURITY.md"
  - "AUTH-SETUP.md"
  - "README.md"
  - "app/api/auth/recovery/route.test.ts"
  - "app/api/auth/recovery/route.ts"
  - "app/auth/signout/route.test.ts"
  - "app/auth/signout/route.ts"
  - "app/globals.css"
  - "app/login/page.tsx"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/AuthStatus.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/auth.css"
  - "docs/auth/README.md"
  - "docs/auth/architecture.md"
  - "docs/auth/bundle-size.md"
  - "docs/auth/convex.md"
  - "docs/auth/mobile-troubleshooting.md"
  - "docs/auth/owner-checklist.md"
  - "e2e/auth-extensions.spec.ts"
  - "e2e/auth-oauth.spec.ts"
  - "e2e/auth-phone.spec.ts"
  - "e2e/auth-sweep.spec.ts"
  - "e2e/support/fake-supabase.mjs"
  - "lib/auth/core/rate-limit.ts"
  - "lib/auth/docs.test.ts"
  - "lib/auth/doctor.test.ts"
  - "lib/auth/doctor.ts"
  - "lib/auth/screen.ts"
  - "lib/content.ts"
  - "lib/env-example.test.ts"
  - "lib/members.test.ts"
  - "lib/members.ts"
  - "lib/repos.ts"
  - "lib/rigs/meta.ts"
  - "lib/supabase/proxy.test.ts"
  - "proxy.ts"
  - "scripts/auth-bundle-size.mjs"
  - "scripts/auth-doctor.mjs"
covered_digest: "v3:sha256:dabf41b34ac5228052861ca989d6935d5ef861a98532456d985d9afcb783287d"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 10/11
  previous_covered_digest: "v3:sha256:8a2f20ab720ba0669a22f05f8ce051408c34fd47994776192ff960f181270452"
  previous_head: fe2a962
  head: 7b06010
  gaps_closed: []
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "AID-02 / T3: ensureMember creates exactly one site_profiles row per user under concurrent callbacks"
    test: "Fire two concurrent sign-in callbacks for one new user against the hosted Supabase project, then count site_profiles rows for that id"
    expected: "One row; only the creating call sends the welcome mail; the losing call returns false without error"
    why_human: "Insert-on-conflict is proven on a fake client and the e2e fake Supabase only; no run against hosted Postgres exists"
  - truth: "COR-07: recovery PKCE fallback is awaited before the response; the service-role send runs in after()"
    test: "Request a password recovery on a deployed preview through the PKCE path and through the service-role path"
    expected: "The response answers { ok: true } before the send completes; the cookie set on the PKCE path reaches the browser"
    why_human: "Route tests mock after() and cookies; real Vercel after() timing and cookie propagation are not exercised"
human_verification:
  - test: "Device matrix in docs/auth/owner-checklist.md on the owner's old phone and one current iOS and one current Android device: hydration below the Safari 16.4 / Chrome 94 floor, Google and X same-tab flows, keyboard after a panel opens (iOS), HUD over a field (Android), VoiceOver and TalkBack"
    expected: "Each sign-in method completes; focus and keyboard behave as intended; screen readers announce the single live region"
    why_human: "Real devices, OS versions and assistive technology are outside code and the fake Supabase; the checklist records that nothing here has been run"
  - test: "Real wallet app: connect, sign and deep-link return on iOS and Android using a real wallet (not the simulated wallet used by the wallet agent)"
    expected: "Signature completes and the visitor is signed in; the catch-all deep-link runs do not stall"
    why_human: "Requires a real wallet app and a human to approve the signature"
  - test: "Real SMS delivery through the chosen provider, Twilio sender behaviour, and Turnstile on an old browser"
    expected: "Code arrives from the configured sender; Turnstile loads and gates only the text panel"
    why_human: "Live provider and carrier behaviour; never exercised"
  - test: "Dashboard and credential steps, owner checklist items 2-6, 8-11, 13-16: SMS provider and sender; enable Phone only after the hook secret is live; email rate limit (2 per hour is project-wide); CAPTCHA stays off; X and Google consoles; Reown licence decision before NEXT_PUBLIC_REOWN_PROJECT_ID; privacy wording; push and pull-request decision"
    expected: "scripts/auth-doctor.mjs reports the owner-owned lines as PASS once the owner has acted; remaining WARNs match the owner's recorded decisions"
    why_human: "Owner decisions and dashboard changes on the hosted project"
  - test: "Sign in once per method on the live site, then count site_profiles rows in the dashboard"
    expected: "One row per user per method"
    why_human: "Proven only on a fake client and the e2e fake"
  - test: "On the owner's device and account, sign in with Google and confirm no Gmail window opens"
    expected: "No Gmail; sign-in completes in the app"
    why_human: "Not reproduced in code or the fake. No mailto: or email send is on either OAuth path (asserted in e2e)"
---

# Phase 57: Auth Integration, Identity and Documentation Verification Report

**Phase Goal:** One coherent login screen across all methods with idempotent member creation, documented Convex compatibility, a read-only auth doctor, rewritten setup documentation and a cross-method regression sweep (AID-01..07).
**Verified:** 2026-10-31T13:48:40Z
**Status:** human_needed
**Re-verification:** Yes. Previous record: human_needed, 10/11, covered digest `8a2f20ab...` at `fe2a962`. HEAD is now `7b06010`. No gaps were carried forward, so this run re-checked each AID criterion against the code and the cited logs at `7b06010`.

## Method and limits

- Not run here, per the assignment: vitest, Playwright, tsc, ESLint, `next build`, `npm install`, preflight, and `scripts/auth-bundle-size.mjs`. Only read-only git, file and log reads, `git diff`, the `verification.fingerprint` query and the `verification.status` read-back were used.
- Evidence cited, not re-derived:
  - `/tmp/swc-orch/preflight-final-7b06010.log`: the final preflight on `7b06010`. Dry-run budgets meet 4984 (meet), 4977 (voice) and 1762 (phone) tokens. `npm run lint` ok (0 errors, 1 warning in `lib/meetings-plan-sms.test.ts`, outside the auth surface). `typecheck:convex` ok. Vitest started 13:45:31, after the 13:44:54 commit: 196 files and 4032 tests passed. Keyless `node scripts/build.mjs` ok, including Next's `Running TypeScript` / `Finished TypeScript`. Gated commit `7b06010`.
  - `/tmp/swc-auth/auth-after-14px.log`: `login`, `auth-sweep` and `auth-oauth` on the 14px CSS. **140 passed** (login 14, auth-sweep 68, auth-oauth 58), 0 failed, 0 skipped, `playwright rc=0`, 6.3 min. Its header reads `HEAD fe2a962` and `overlaid: 0 files`, so it ran on the committed tree at `fe2a962`. The `7b06010` delta touches no auth-owned path (see below), so the run is cited for `7b06010` on that basis.
  - `/tmp/swc-auth/mobile-after-14px.log`: 98 passed on the 14px CSS (`mobile-fit`, `hero-clearance`, `case-study-layout`), as recorded in `local://ut-mvvqwxsa-84f89805-final-head-evidence.json`.
  - `local://ut-mvvqwxsa-84f89805-e2e-auth-fix-evidence.json`: run-A (275 passed; the 2 failures were the Open-in-Chrome intent test, fixed in run-B), run-B (2 passed), run-C (`auth-oauth`, 58 passed), run-D (98 passed). Runs A to C are on the 13px CSS. The 14px rules select nothing under `.auth` (see stale-record check), so they carry over.
  - `local://ut-mvvqwxsa-84f89805-final-head-evidence.json`: `tsc --noEmit` rc=0 at 13:17 (`/tmp/swc-orch/tsc-final1.log`, "tsc rc=0"), before the `fe2a962` and `7b06010` string-only edits.
- Commits since the previous record (`git diff --name-only fe2a962 7b06010`): `lib/content.ts` and `content/blog/introducing-spectrum-web-co.md` only. Commit `7b06010` changes only the Realm refusal wording in `lib/content.ts` and the blog.
- `git diff 2e4e988 7b06010 -- convex` is empty (0 lines). No Convex file has changed since `2e4e988`.
- Step 7b behavioural spot-checks: not run here (assignment forbids test runs). Step 7c: no probe declared; not applicable.

## Stale-record check: what changed in the covered set since `fe2a962`

**`lib/content.ts` (`7b06010`):** two hunks, at lines 1896 and 1941. Both lie inside `export const tools` (line 1708). The `site` export (line 13) and the `auth` export (line 1356) are untouched. Every auth component reads `auth` or `site`, not `tools`. Both hunks change string literal bodies only (`a:` and `body:` values); no import, key or type changes. The added text contains no TODO, FIXME, XXX, TBD, HACK or PLACEHOLDER markers.

**Covered-set digest:** the digest changed only because `lib/content.ts` content changed. The file list is unchanged from the previous record (46 entries, verified against the fingerprint output). Digest produced by `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-57-auth-integration-identity-docs --files=<the covered list>` and copied verbatim.

**Other covered files since `fe2a962`:** none. `docs/auth/*`, `AUTH-SETUP.md`, `.env.example`, `README.md`, `app/login`, `app/auth`, `app/api/auth`, `components/auth`, `lib/auth`, `lib/members.ts`, `e2e/auth-*`, `e2e/support`, `proxy.ts` and `convex/` are all unchanged since `fe2a962`.

## Goal Achievement

### Observable Truths

Truth table = `must_haves.truths` of PLAN 57-01 (T1–T6) and 57-02 (T7–T11), re-checked at `7b06010`.

| # | Truth | Status | Evidence (at 7b06010) |
|---|-------|--------|------------------------|
| T1 | One coherent login surface: key order, one live region, focus to the failed method, Support details, `?wallet=1`, degraded mode (AID-01) | ✓ VERIFIED | `KEY_ORDER` at `components/auth/SignIn.tsx:20`, rig labels `app/login/page.tsx:18-22`, sole `role="status"` at `components/auth/AuthStatus.tsx:102`; none changed since `fe2a962`. 14px run: `login` 14 passed, 0 failed |
| T2 | Controls ≥44 px, 16 px inputs, reduced motion, nothing sideways at 320 px, safe-area rules (AID-01) | ✓ VERIFIED | `components/auth/auth.css` unchanged. Sizes and 320 px asserted at `e2e/auth-sweep.spec.ts:323` (test "sizes: 44 px controls, 16 px inputs and nothing past the edge", mobile 390x844), passed in the 14px run |
| T3 | `ensureMember` creates one `site_profiles` row per user under concurrent callbacks; every method yields a labelled member (AID-02) | ✓ VERIFIED (fake client; hosted race is behaviour item 1) | `lib/members.ts:70` upsert with `onConflict: "id", ignoreDuplicates: true`, unchanged since `e16d1e4`. `lib/members.test.ts` in the 4032-test preflight run at `7b06010` |
| T4 | `app/auth/signout/route.ts` answers 303 to the origin with `Cache-Control: no-store` (D-11) | ✓ VERIFIED | `app/auth/signout/route.ts:14`, unchanged; `route.test.ts` in the 4032-test run |
| T5 | Login-route JS measured before and after with one method and recorded; no wallet-connection library in first load (D-12, AID-01) | ⚠️ VERIFIED AS RECORDED; `7b06010` figure NOT re-measured | `docs/auth/bundle-size.md:38-42` records 267,242 B gzip before and 211,594 B gzip after (-20.8%). `--forbid` markers absent. The login chain reaches `lib/content.ts`, `lib/rigs/meta.ts` and `lib/repos.ts`; these changed after the recorded figure, but only in string literals. `docs/auth/bundle-size.md:32` still says "Re-measure from the committed tree when the branch is final" |
| T6 | `e2e/auth-sweep.spec.ts` passes at 1440x900, 390x844, 320x640 for every method and state against the fake Supabase; hermetic; one profile per user (matrix half of AID-06) | ✓ VERIFIED (14px run: 68 passed; 13px run-A also passed) | `e2e/auth-sweep.spec.ts` and `e2e/support/fake-supabase.mjs` unchanged since `2e4e988`. 14px log: 68 sweep tests ✓, 0 ✘ |
| T7 | `scripts/auth-doctor.mjs` read-only; one `PASS\|WARN\|FAIL <id> <reason>` per check, names only; exit 0/1/2; covers settings, redirects, email rate, phone, Web3, hooks, Management API (AID-04) | ✓ VERIFIED | `lib/auth/doctor.ts` and `scripts/auth-doctor.mjs` unchanged. `lib/auth/doctor.test.ts` in the 4032-test run. Live run was observed against production earlier, not repeated here |
| T8 | `docs/auth/convex.md` records that no Convex function reads an identity today, gives the custom-JWT configuration, and no Convex file changed by this phase (AID-03) | ✓ VERIFIED | `docs/auth/convex.md` unchanged. `git diff 2e4e988 7b06010 -- convex` is empty. `typecheck:convex` ok in the `7b06010` preflight |
| T9 | `AUTH-SETUP.md`, `docs/auth/*`, README auth section match live reality and the code; links resolve; `.env.example` complete; docs free of secret-shaped strings (AID-05) | ✓ VERIFIED | `AUTH-SETUP.md`, `docs/auth/*` and the README auth section unchanged since `fe2a962`. `lib/auth/docs.test.ts` in the 4032-test run |
| T10 | `.env.example` lists every variable the auth code reads, with no values (D-15) | ✓ VERIFIED | `.env.example` unchanged. `lib/env-example.test.ts` in the 4032-test run |
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression; **and** the full Playwright suite, tsc, lint, vitest, keyless build and CI parity pass (AID-06, AID-07) | ⚠️ PARTLY DEMONSTRATED | **Extension spec ✓:** unchanged; passed in run-A (13px; the 14px rules select nothing under `.auth`). **Lint ✓ at 7b06010** (preflight, 0 errors). **Vitest ✓ at 7b06010:** 196 files, 4032 tests. **Keyless build ✓ at 7b06010**, including Next's TypeScript pass. **typecheck:convex ✓ at 7b06010.** **Literal `npx tsc --noEmit`:** last rc=0 at 13:17 before the string-only edits; not re-run at `7b06010`. **CI parity (clean archive of HEAD):** not run at `7b06010`; `/tmp/swc-auth/ci-parity/tsc.log` is 0 bytes and the other logs predate `fe2a962`. **Full Playwright suite at HEAD:** not run; see AID-06 |

**Score:** 10/11 truths verified (T5 verified as recorded, not re-measured at HEAD; T11 partly demonstrated). Behaviour-unverified: 2 (AID-02 hosted race, COR-07 `after()`), excluded from the score.

## Requirements Coverage (AID-01 to AID-07, ROADMAP Phase 57)

| Requirement | Status at 7b06010 | Evidence |
|-------------|-------------------|----------|
| AID-01 login surface, measured | ✓ SATISFIED (code); login e2e 14px passed | T1, T2, T5. 14px run: login 14 + auth-sweep 68 + auth-oauth 58 = 140 passed, 0 failed. Bundle sizes before and after recorded (`docs/auth/bundle-size.md:38-42`). The `7b06010` re-measure is an owed hygiene item, not part of the criterion, which asks only that sizes be recorded |
| AID-02 idempotent `ensureMember` | ✓ SATISFIED (code and fake client); hosted race is a human item | T3; `lib/members.test.ts` passes in the 4032-test run. Hosted concurrency is `behavior_unverified` item 1 |
| AID-03 Convex documented, no Convex change | ✓ SATISFIED | T8; no `convex/` diff since `2e4e988` |
| AID-04 read-only doctor | ✓ SATISFIED (code and unit tests) | T7. Live run against the hosted project is a human/owner item |
| AID-05 docs match reality, `.env.example` complete | ✓ SATISFIED | T9, T10; `lib/auth/docs.test.ts` and `lib/env-example.test.ts` pass in the `7b06010` run. The dashboard steps they name remain owner items |
| AID-06 cross-method matrix and extension regression; existing suites pass | ✓ SATISFIED for the auth matrix and extension regression, with the ROADMAP control-run caveat for the existing suites. Owed: `e2e/case-study-stage.spec.ts` once at HEAD | Auth matrix: 14px `login`/`auth-sweep`/`auth-oauth` 140 passed; 13px run-A/run-C also passed. Extension: run-A passed. Mobile: 98 passed on 14px. ROADMAP AID-06 records that 3 older stage and case-study tests fail identically on `origin/main`, a control run. No `case-study-stage` run exists at HEAD |
| AID-07 tsc, lint, vitest, keyless build, CI-parity; device and dashboard items listed as gaps | ⚠️ PARTLY EVIDENCED at 7b06010 | Evidenced at `7b06010`: lint, typecheck:convex, vitest (4032), keyless build with Next TypeScript pass. Not evidenced at `7b06010`: literal `npx tsc --noEmit` (rc=0 pre-edit only) and the clean-archive CI-parity run. Device, SMS, wallet, dashboard and Gmail items are listed as human, per the ROADMAP text |

### Required Artifacts / Key Links / Data-Flow / Probes

Not separately re-derived. Phase 57 is a documentation, doctor and test-harness phase whose artifacts are unchanged since `fe2a962`. The wiring (login → `SignIn`/`AuthStatus` → `members.ts`; doctor CLI → `lib/auth/doctor.ts`) was checked at `fe2a962` and is unaffected by the `7b06010` string-only delta.

### Anti-Patterns (covered files)

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/content.ts` (`7b06010`) | 1896, 1941 | string bodies changed in `tools` | ℹ️ Info | No marker; not on the auth surface |
| `lib/meetings-plan-sms.test.ts` | 1 | unused `Mock` import (lint warning) | ℹ️ Info | Outside the auth surface; not in covered set |

No TBD, FIXME or XXX marker in covered files. No debt-marker gate fires.

## Human Verification Required

These items stay `human_needed` by name. None is reported as passing.

### 1. Device matrix (owner checklist)

**Test:** `docs/auth/owner-checklist.md` device matrix on the owner's old phone and one current iOS and one current Android device: hydration below the Safari 16.4 / Chrome 94 floor, Google and X same-tab flows, keyboard after a panel opens (iOS), HUD over a field (Android), VoiceOver and TalkBack.
**Expected:** Each sign-in method completes; focus and keyboard behave as intended; screen readers announce the single live region.
**Why human:** Real devices, OS versions and assistive technology are outside code and the fake Supabase.

### 2. Real wallet app

**Test:** Connect, sign and deep-link return on iOS and Android with a real wallet app, not the simulated wallet.
**Expected:** Signature completes and the visitor is signed in; the catch-all deep-link runs do not stall.
**Why human:** Requires a real wallet app and a human to approve the signature.

### 3. Real SMS delivery and Turnstile

**Test:** Send a real text sign-in code through the chosen provider; check Twilio sender behaviour; load Turnstile on an old browser.
**Expected:** Code arrives from the configured sender; Turnstile loads and gates only the text panel.
**Why human:** Live provider and carrier behaviour; never exercised.

### 4. Dashboard and credential steps

**Test:** Owner checklist items 2-6, 8-11, 13-16: SMS provider and sender; enable Phone only after the hook secret is live; email rate limit (2 per hour is project-wide); CAPTCHA stays off; X and Google consoles; Reown licence decision before `NEXT_PUBLIC_REOWN_PROJECT_ID`; privacy wording; push and pull-request decision.
**Expected:** `scripts/auth-doctor.mjs` reports the owner-owned lines as PASS once the owner has acted; remaining WARNs match the owner's recorded decisions.
**Why human:** Owner decisions and dashboard changes on the hosted project.

### 5. Hosted `site_profiles` count per method

**Test:** Sign in once per method on the live site, then count `site_profiles` rows in the dashboard.
**Expected:** One row per user per method.
**Why human:** Proven only on a fake client and the e2e fake.

### 6. Gmail window on Google sign-in

**Test:** On the owner's device and account, sign in with Google and confirm no Gmail window opens.
**Expected:** No Gmail; sign-in completes in the app.
**Why human:** Not reproduced in code or the fake. No `mailto:` or email send is on either OAuth path (asserted in e2e).

## Owed machine checks (not human items; none has failed)

These are the reason AID-07 and T11 are not `passed`. None is a code failure. This verifier was not permitted to run them.

1. **Literal `npx tsc --noEmit` at 7b06010.** Last rc=0 at 13:17 (`/tmp/swc-orch/tsc-final1.log`), before the `fe2a962` and `7b06010` string-only edits. The `7b06010` build's Next TypeScript pass covers the same tree.
2. **CI parity on a clean archive of HEAD** (`/tmp/swc-auth/ci-parity.sh`: install, lint, typegen, tsc, tests, production build). Not run at `7b06010`. `/tmp/swc-auth/ci-parity/tsc.log` is 0 bytes; the other logs predate `fe2a962`.
3. **`e2e/case-study-stage.spec.ts`**, once, serial, at HEAD. No run exists. The ROADMAP AID-06 text already records that the older stage and case-study tests fail identically on `origin/main`.
4. **`node scripts/auth-bundle-size.mjs`** against a keyless `next start` at HEAD, then update `docs/auth/bundle-size.md:32` and the table. Expected at or below 267,242 B gzip. Not required by AID-01, which requires only that sizes be recorded.

If item 1 or 2 fails, the status becomes `gaps_found`. Until both are run at `7b06010`, AID-07 cannot be `passed`.

## Accepted residuals, recorded and not hidden

- SEC-12 hardened, not closed (per-instance limiter, no per-address limit, one-hop trust assumption); SEC-04 replay window; SEC-02 CAPTCHA not wired for email and wallet (must stay off); MOB-04 WebGL2 probe not done; the doctor's three bounded POSTs; safe-area insets inert until a page opts into `viewport-fit=cover`.
- Hosted-project behaviour (`behavior_unverified` items 1 and 2) is not counted in the score.

## Gaps Summary

**Code gaps: none.** Every code-level truth for PLAN 57-01 and 57-02 is present and wired at `7b06010`. The only change since `fe2a962` in the covered set is string text in the `tools` export of `lib/content.ts`, which sits outside the auth surface.

**Why `human_needed` and not `passed`:** items 1–6 above are human, device, provider or owner acts named in the ROADMAP and REQUIREMENTS text. The `passed` rule also requires that the owed machine checks (literal tsc and CI parity at HEAD) be evidenced, and they are not yet. No failure was found, so the status is not `gaps_found`.

**Deferred:** none.

---

_Verified: 2026-10-31T13:48:40Z_
_Verifier: Claude (gsd-verifier)_
