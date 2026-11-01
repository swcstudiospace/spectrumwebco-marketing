---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-11-01T01:37:34Z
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
covered_digest: "v3:sha256:83890b7edcbfae60f49a221eb20ee28189e96a8ac1a0ff898dec5b38aec15f37"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 10/11
  previous_covered_digest: "v3:sha256:3a12e99ae40435880682b54a6953c50b5b1ed9d71c96ac8445d71c59ceb25a2a"
  previous_head: 3cfd21a
  head: ba45a5d
  gaps_closed:
    - "Literal tsc at the current code: /tmp/swc-orch/tsc-f53af40.log contains tsc_rc=0. Since f53af40 the only commits are 696c73f (README.md, one sentence) and ba45a5d (verification records); no TypeScript file changed"
    - "Preflight refreshed at f53af40: lint 0 errors and 1 warning; typecheck:convex ok; vitest 196 files and 4032 tests passed; keyless build ok (/tmp/swc-orch/preflight-f53af40.log)"
  gaps_remaining:
    - "Full Playwright suite at HEAD, and a clean e2e/case-study-stage.spec.ts run (SC4 existing suites)"
    - "CI parity at HEAD (last run passed at 7cf99ec)"
    - "Login-route bundle re-measured at HEAD with --forbid (T5 caveat; last measured at 7a0f71c)"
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
  - test: "Device matrix in docs/auth/owner-checklist.md (every cell blank) on the owner's old phone, one recent iPhone and one recent Android: Google, X, Email link, Text code, and the eight wallet rows (MetaMask, Coinbase Wallet, Trust Wallet, Phantom, Solflare, Backpack, OKX, Other wallets); plus landscape with a notch, 200% text, VoiceOver and TalkBack on the status line and wallet sheet, X with and without the X app, and Gmail's in-app tab"
    expected: "Each method completes on the device; focus and keyboard behave; screen readers announce the single live region"
    why_human: "Real devices, OS versions and assistive technology are outside code and the fake Supabase. owner-checklist.md:154 and :171 state that nothing here has been run"
  - test: "Real wallet app on iOS and Android (not the simulated wallet): connect, sign and deep-link return"
    expected: "Signature completes and the visitor is signed in; the catch-all deep-link runs do not stall"
    why_human: "Requires a real wallet app and a human to approve the signature"
  - test: "Real text sign-in code through the chosen provider and sender (owner-checklist items 2 to 4, 16), and Turnstile on an old browser"
    expected: "Code arrives from the configured sender; Turnstile loads and gates only the text panel"
    why_human: "Live provider and carrier behaviour; the provider is still a decision (owner-checklist.md:175) and Phone stays off until the hook secret is live"
  - test: "Dashboard and credential steps, owner checklist items 1, 5 to 15: old-phone details, email rate limit (2 per hour, project-wide), CAPTCHA (decision, off), other Supabase switches (decision), X Developer Portal, Google Cloud, Reown, URL configuration, push and pull-request decision, Reown and WalletConnect licence, privacy wording"
    expected: "scripts/auth-doctor.mjs reports the owner-owned lines as PASS once the owner has acted; remaining WARNs match the recorded decisions"
    why_human: "Owner decisions and dashboard changes on the hosted project. docs/auth/owner-checklist.md:173-175 lists the decisions that stay open. .env.local in this checkout names a non-production project, so the doctor reports FAIL settings.reachable there (owner-checklist.md:150)"
  - test: "Sign in once per method on the live site, then count site_profiles rows in the dashboard"
    expected: "One row per user per method"
    why_human: "Proven only on a fake client and the e2e fake (behavior item 1)"
  - test: "On the owner's device and account, sign in with Google and confirm no Gmail window opens"
    expected: "No Gmail; sign-in completes in the app"
    why_human: "Not reproduced in code or the fake. No mailto: or email send is on either OAuth path (asserted in e2e)"
---

# Phase 57: Auth Integration, Identity and Documentation Verification Report

**Phase Goal:** One coherent login screen across all methods with idempotent member creation, documented Convex compatibility, a read-only auth doctor, rewritten setup documentation and a cross-method regression sweep (AID-01..07).
**Verified:** 2026-11-01T01:37:34Z
**Status:** human_needed
**Re-verification:** Yes. Previous record: human_needed, 10/11, covered digest `3a12e99a...` at `3cfd21a`. HEAD is now `ba45a5d`. No gap was carried forward and no regression was found.

## Method and limits

- Not run here: vitest, Playwright, tsc, ESLint, `next build`, preflight, CI parity, `scripts/auth-bundle-size.mjs`. Read-only work only: git, file and log reads, the code citations below, and the `verification.fingerprint` query.
- **Covered digest regenerated.** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-57-auth-integration-identity-docs <the 42 implementation files>` at `ba45a5d` returned `covered_files` (46 entries: the 42 plus the four phase PLAN/SUMMARY files the command adds) and `covered_digest` `v3:sha256:83890b7e...`. The list is identical to the previous record's list. The frontmatter copies the command output verbatim. The digest changed because `README.md` and `lib/content.ts` changed.
- **Changes since the previous record** (`git diff --name-only 3cfd21a HEAD`): `lib/content.ts` (f53af40), `README.md` (696c73f), and nine `aimee-*-VERIFICATION.md` records (ba45a5d). The full range `f53af40..HEAD` is `README.md` and the verification records only. No TypeScript, test, Convex, component, route, script or e2e file changed after f53af40.
- **Covered auth code unchanged since `fe2a962`.** `git diff --name-only fe2a962 HEAD -- <the 42 files>` lists `README.md`, `docs/auth/bundle-size.md`, `lib/content.ts` and `lib/repos.ts`. `git diff --name-only 2e4e988 HEAD -- convex` is empty.
- Evidence logs, with what each one shows:
  - `/tmp/swc-orch/tsc-f53af40.log`: 9 bytes, `tsc_rc=0`. The file has no command line or commit header, so this record takes it as the literal `tsc` result at f53af40. The commits after f53af40 add no TypeScript, so the result carries to `ba45a5d` by diff, not by re-run.
  - `/tmp/swc-orch/preflight-f53af40.log`: lint `1 problem (0 errors, 1 warning)` (line 13; the warning is `lib/meetings-plan-sms.test.ts:1:64`, outside the covered set); `Running TypeScript` (line 50) and `Finished TypeScript` (line 51); `typecheck:convex` ok (line 20); `Test Files 196 passed (196)` and `Tests 4032 passed (4032)` (lines 29-30); `ok build` and `gated commit f53af40` (line 230). Line 231 reads `note: tracked files are modified` and does not name the files. At HEAD, `git diff --name-only HEAD` lists one tracked file, a sibling's `.planning` record; no code file. The preflight is taken as covering the committed f53af40 tree, with this caveat.
  - `/tmp/swc-orch/ci-parity-7cf99ec.log`: `CI PARITY OK` at `7cf99ec` (install, lint, typegen, `tsc rc=0`, test, build all rc=0). Not at HEAD.
  - `/tmp/swc-orch/e2e-hero-f53af40.log`: header `HEAD f53af40`, `overlaid: 0 files`, `3 passed`, `playwright rc=0`. Hero-clearance spec only. Not auth, not the full suite.
  - `/tmp/swc-orch/e2e-30-working.log`: header `HEAD 6fa66c2`, `overlaid: 17 files`, `115 passed`, `playwright rc=0`. Not a clean HEAD run and not auth.
  - `/tmp/swc-auth/auth-after-14px.log`: header `HEAD fe2a962`, `overlaid: 0 files`, `140 passed (6.3m)`, `playwright rc=0`. The split (login 14, auth-sweep 68, auth-oauth 58) is carried from the previous record. This run covers the auth code at HEAD because that code is unchanged since `fe2a962`.
  - `/tmp/swc-orch/auth-bundle-7a0f71c.json`: the login-route measurement at `7a0f71c` (see T5).
  - The README sentence added at 696c73f was read in full (810 characters). It contains no markdown link and no secret-shaped string, so the `docs.test.ts` checks are not affected by it.

## Stale-record check: what changed in the covered set since `3cfd21a`

- **`lib/content.ts`, one line (f53af40).** Hunk `@@ -1755,7 +1755,7 @@`, changed line 1758, is the `a:` body of the Agent Swarm FAQ "Which agent hosts does Agent Swarm run on, including Claude Code?" It sits in the `tools` export, which starts at line 1708 and runs to end of file (`grep '^export ' lib/content.ts` after 1700 returns only line 1708). It does not touch the `site` export (line 13), the `auth` export (line 1356, ends before `account` at 1413), or any phase 57 criterion. The change is wording only: it lists the runtime values the run script accepts (`auto, claude or omp`). Phase 57 does not mention Agent Swarm.
- **`README.md` (696c73f).** One sentence in the runtime verification paragraph (preflight counts). No link, no auth text.
- **`lib/repos.ts`, `docs/auth/bundle-size.md`** (earlier, already in the prior record): comment and string changes, and the 7a0f71c re-measure section at `docs/auth/bundle-size.md:100-105`.
- The covered digest changed only because the two files above changed.

## Goal Achievement

### Observable Truths

Truth table = `must_haves.truths` of PLAN 57-01 (T1–T6) and 57-02 (T7–T11), re-checked at `ba45a5d` against the code.

| # | Truth | Status | Evidence (at ba45a5d) |
|---|-------|--------|------------------------|
| T1 | One coherent login surface: key order, one live region, focus to the failed method, Support details, `?wallet=1`, degraded mode (AID-01) | ✓ VERIFIED | `KEY_ORDER = ["google","x","email","phone","wallet"]` at `components/auth/SignIn.tsx:20`; the only `role="status"` is `components/auth/AuthStatus.tsx:102`; rig labels at `app/login/page.tsx:16`, rendered via `SpinePage` at `:39`. Covered files unchanged since `fe2a962`. Login spec in the 140-pass run |
| T2 | Controls ≥44 px, 16 px inputs, reduced motion, nothing sideways at 320 px, safe-area rules (AID-01) | ✓ VERIFIED | `components/auth/auth.css` unchanged since `fe2a962`. Test "sizes: 44 px controls, 16 px inputs and nothing past the edge, in every panel" at `e2e/auth-sweep.spec.ts:323`; in the 140-pass run at fe2a962 |
| T3 | `ensureMember` creates one `site_profiles` row per user under concurrent callbacks; every method yields a labelled member (AID-02) | ✓ VERIFIED (fake client; hosted race is behavior item 1) | `lib/members.ts:70` `upsert({ id, display_name }, { onConflict: "id", ignoreDuplicates: true }).select("id")`; the comment at `:69` gives the ON CONFLICT DO NOTHING reason; the welcome mail is sent only when a row comes back (`members.ts:71-74`). `lib/members.test.ts` passed in the 4032-test preflight at f53af40 |
| T4 | `app/auth/signout/route.ts` answers 303 to the origin with `Cache-Control: no-store` (D-11) | ✓ VERIFIED | `app/auth/signout/route.ts:14`: `NextResponse.redirect(\`${origin(request)}/\`, { status: 303, headers: { "Cache-Control": "no-store" } })`. `route.test.ts` in the 4032-test preflight |
| T5 | Login-route JS measured before and after with one method and recorded; no wallet-connection library in first load (D-12, AID-01) | ⚠️ VERIFIED AS RECORDED; the `--forbid` clause is not re-checked at HEAD | Before and after recorded at `docs/auth/bundle-size.md:39-42` (267,242 B gzip before, 211,594 B gzip after) per the prior record. Re-measured at `7a0f71c`: `docs/auth/bundle-size.md:100-105` gives route `/login`, 13 scripts, 214,959 B gzip, 691,905 B raw, HTML 68,481 B gzip. Caveat: the JSON artifact carries `"forbid": []`, so no `--forbid` check ran at 7a0f71c. The covered files have not changed since then, apart from copy and docs |
| T6 | `e2e/auth-sweep.spec.ts` passes for every method and state at desktop, 390x844 and 320x640 against the fake Supabase; hermetic; one profile per user (matrix half of AID-06) | ✓ VERIFIED (140/140 at `fe2a962`) | `e2e/auth-sweep.spec.ts`, `e2e/support/fake-supabase.mjs` unchanged since `2e4e988`. `/tmp/swc-auth/auth-after-14px.log`: `140 passed`, `playwright rc=0` |
| T7 | `scripts/auth-doctor.mjs` read-only; one `PASS\|WARN\|FAIL <id> <reason>` per check, names only; exit 0/1/2; covers settings, redirects, email rate, phone, Web3, hooks, Management API (AID-04) | ✓ VERIFIED (code and unit tests; live run is an owner item) | `lib/auth/doctor.ts:2-3` ("every result a fixed PASS|WARN|FAIL line"; "Nothing read from a response or the environment is ever copied into a result"). Exit codes at `scripts/auth-doctor.mjs:21` (usage text), `:39` (`process.exit(2)`), `:45` (`process.exit(exitCode(results, { strict }))`). The bounded POSTs carry no valid credential: the Web3 token probe with a dummy `signature: "probe"` (`lib/auth/doctor.ts:294-298`) and unsigned hook calls expecting 401 (`:373-375`). `lib/auth/doctor.test.ts` in the 4032-test preflight |
| T8 | `docs/auth/convex.md` records that no Convex function reads an identity today, gives the custom-JWT configuration, and no Convex file changed by this phase (AID-03) | ✓ VERIFIED | `docs/auth/convex.md:9` ("No Convex function calls `getUserIdentity`"). `grep getUserIdentity convex` returns no match. `git diff --name-only 2e4e988 HEAD -- convex` is empty. `typecheck:convex` ok in `preflight-f53af40.log` line 20. The 2026-10-28 live JWKS read is not re-run here |
| T9 | `AUTH-SETUP.md`, `docs/auth/*`, README auth section match live reality and the code; links resolve; `.env.example` complete; docs free of secret-shaped strings (AID-05) | ✓ VERIFIED (code and tests; dashboard steps are owner items) | `lib/auth/docs.test.ts:25` every relative markdown link resolves; `:43` every name the auth code reads is declared in `.env.example`; `:75` no secret-shaped string in auth docs, README or `.env.example`. Passed in the 4032-test preflight |
| T10 | `.env.example` lists every variable the auth code reads, with no values (D-15) | ✓ VERIFIED | `lib/env-example.test.ts:67` "lists every code-read env name"; `:87` "carries values only for the documented non-secret defaults"; `:96` "never ships GOOGLE_CALENDAR_ID". Passed in the 4032-test preflight |
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression; **and** the full Playwright suite, tsc, lint, vitest, keyless build and CI parity pass (AID-06, AID-07) | ⚠️ PARTLY DEMONSTRATED | **Extension spec:** the desktop wallet-extension tests passed in the earlier run-A (`/tmp/swc-auth/e2e-fix-run.log`, per the prior record). **Literal tsc:** `tsc-f53af40.log` `tsc_rc=0`, carried to HEAD by diff (see above). **Lint, vitest, keyless build:** `preflight-f53af40.log` (0 errors; 196 files, 4032 tests; `ok build`). **CI parity:** passed at `7cf99ec` only, not at HEAD. **Full Playwright suite at HEAD:** not run. |

**Score:** 10/11 truths verified. T5 is verified as recorded, with the caveat above. T11 is partly demonstrated. Behaviour-unverified: 2 (AID-02 hosted race, COR-07 `after()`), excluded from the score.

## Success criteria (ROADMAP Phase 57)

| SC | Criterion | Verdict at ba45a5d | Basis |
|----|-----------|--------------------|-------|
| SC1 | Login screen wired, accessible and measured, with login-route bundle sizes recorded | ✓ VERIFIED (code); device and assistive-technology checks open | T1, T2, T5; `auth-after-14px.log` 140 passed at fe2a962; device rows are human items 1 and 2 |
| SC2 | ensureMember idempotent; every method yields a labelled member | ✓ VERIFIED (fake client); hosted race open | T3; `lib/members.ts:70`; behavior item 1 and human item 5 |
| SC3 | Convex compatibility documented; auth doctor reports each method's live state, names only | ✓ VERIFIED (code and unit tests); live doctor run is an owner item | T7, T8; `docs/auth/convex.md:9`; `lib/auth/doctor.ts:2-3`; human item 4 |
| SC4 | AUTH-SETUP.md and docs/auth match reality; regression matrix and existing suites pass; tsc, lint, vitest and keyless build pass; device and dashboard items listed as gaps | ⚠️ **PARTIAL** | Met: docs and env tests (T9, T10); auth matrix 140/140 at fe2a962; tsc rc=0 (f53af40, by diff to HEAD); lint 0 errors, vitest 4032 passed, keyless build ok (f53af40); device and dashboard items listed as gaps (human items 1 to 6). Not met at HEAD: the full Playwright suite (existing suites, and the three pre-existing failures named in the ROADMAP) has not been run at HEAD; CI parity was last run at 7cf99ec |

## Requirements Coverage (AID-01 to AID-07, ROADMAP Phase 57)

| Requirement | Status at ba45a5d | Evidence |
|-------------|-------------------|----------|
| AID-01 login surface, measured | ✓ SATISFIED (code); login spec at fe2a962 | T1, T2, T5; `docs/auth/bundle-size.md:39-42` and `:100-105` |
| AID-02 idempotent `ensureMember` | ✓ SATISFIED (code and fake client); hosted race is a human item | T3; `lib/members.ts:70` |
| AID-03 Convex documented, no Convex change | ✓ SATISFIED | T8 |
| AID-04 read-only doctor | ✓ SATISFIED (code and unit tests); live run is an owner item | T7 |
| AID-05 docs match reality, `.env.example` complete | ✓ SATISFIED (code and tests); dashboard steps are owner items | T9, T10 |
| AID-06 cross-method matrix and extension regression; existing suites pass | ⚠️ PARTLY EVIDENCED | Auth matrix at fe2a962: 140/140. Extension regression: run-A. The full suite at HEAD is not run; the three pre-existing failures are recorded in the ROADMAP |
| AID-07 tsc, lint, vitest, keyless build, CI parity; device and dashboard items listed as gaps | ⚠️ PARTLY EVIDENCED | tsc rc=0, lint, vitest (4032) and keyless build evidenced at f53af40. CI parity evidenced at 7cf99ec only. Device, SMS, wallet, dashboard and Gmail items listed as human gaps. The AID-07 mark is not supported until CI parity runs at HEAD |

### Required Artifacts / Key Links / Data-Flow / Probes

Not separately re-derived. Phase 57 is a documentation, doctor and test-harness phase. Its auth artifacts are unchanged since `fe2a962`. The wiring (login → `SignIn`/`AuthStatus` → `members.ts`; `/api/auth/recovery` → `after()` or PKCE, `app/api/auth/recovery/route.ts:78-79`, answering `{ ok: true }` at `:84`; doctor CLI → `lib/auth/doctor.ts`) is unaffected by the f53af40 and 696c73f changes, which touch one FAQ sentence and one README sentence.

### Anti-Patterns (covered files)

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/content.ts` (`f53af40`) | 1758 | string body changed in `tools` | ℹ️ Info | No marker; not on the auth surface |
| `lib/meetings-plan-sms.test.ts` | 1 | unused `Mock` import (lint warning) | ℹ️ Info | Outside the covered set |

No TBD, FIXME or XXX marker in covered files.

## Human Verification Required

These items stay `human_needed` by name. None is reported as passing. Each is open because it needs a device, a live provider, an owner decision or a hosted dashboard.

### 1. Device matrix (owner checklist)

**Test:** `docs/auth/owner-checklist.md:152-171`, every cell blank. Old phone, recent iPhone, recent Android. Eight wallet rows (MetaMask, Coinbase Wallet, Trust Wallet, Phantom, Solflare, Backpack, OKX, Other wallets). Plus landscape with a notch, 200% text, VoiceOver and TalkBack, X with and without the X app, and Gmail's in-app tab.
**Expected:** Each method completes on the device; focus and keyboard behave; the single live region is announced.
**Why human:** Real devices and assistive technology. The checklist records that nothing here has been run (`:154`, `:171`).

### 2. Real wallet app

**Test:** Connect, sign and deep-link return on iOS and Android with a real wallet app, not the simulated wallet.
**Expected:** Signature completes and the visitor is signed in.
**Why human:** A real wallet app and a human to approve the signature.

### 3. Real text sign-in code and Turnstile

**Test:** Send a real code through the chosen provider and sender (owner-checklist items 2 to 4 and 16). Load Turnstile on an old browser.
**Expected:** The code arrives from the configured sender. Turnstile loads and gates only the text panel.
**Why human:** Live carrier behaviour. The provider is still a decision (`owner-checklist.md:175`). Phone stays off until the hook secret is live.

### 4. Dashboard and credential steps

**Test:** Owner checklist item 1 (old-phone details) and items 5 to 15: rate limits (2 per hour, project-wide), CAPTCHA (a decision, off), other Supabase switches (decisions), X Developer Portal, Google Cloud, Reown, URL configuration, push and pull-request decision, Reown and WalletConnect licence, privacy wording, and the one-time X check.
**Expected:** `scripts/auth-doctor.mjs` reports the owner-owned lines as PASS once the owner has acted. Remaining WARNs match the recorded decisions.
**Why human:** Owner decisions and hosted dashboard changes. `docs/auth/owner-checklist.md:173-175` lists the decisions that remain open.

### 5. Hosted `site_profiles` count per method

**Test:** Sign in once per method on the live site, then count `site_profiles` rows in the dashboard.
**Expected:** One row per user per method.
**Why human:** Proven only on a fake client and the e2e fake (behavior item 1).

### 6. Gmail window on Google sign-in

**Test:** On the owner's device and account, sign in with Google and confirm no Gmail window opens.
**Expected:** No Gmail. Sign-in completes in the app.
**Why human:** Not reproduced in code or the fake. No `mailto:` or email send is on either OAuth path (asserted in e2e).

## Owed machine checks (not human items; none has failed)

These are why SC4, AID-07 and T11 are not `passed`. None is a code failure, and this verifier did not run them.

1. **Literal `tsc` at HEAD.** Logged at f53af40 (`tsc-f53af40.log`, `tsc_rc=0`). Closed by log and diff; a re-run at HEAD would make this direct.
2. **CI parity at HEAD.** Passed at `7cf99ec` (`ci-parity-7cf99ec.log`). Owed at HEAD.
3. **Full Playwright suite at HEAD**, and the clean `e2e/case-study-stage.spec.ts` run. The ROADMAP AID-06 text records three pre-existing failures. Owed.
4. **Login bundle re-measure at HEAD with `--forbid`.** Measured at `7a0f71c` (214,959 B gzip) without `--forbid`. Owed.

If item 2 or 3 fails, the status becomes `gaps_found`. Until items 2 and 3 are run at HEAD, SC4 and AID-07 cannot be `passed`.

## Accepted residuals, recorded and not hidden

- SEC-12 hardened, not closed (per-instance limiter, no per-address limit, one-hop trust assumption); SEC-04 replay window; SEC-02 CAPTCHA not wired for email and wallet (must stay off); MOB-04 WebGL2 probe not done; the doctor's three bounded POSTs; safe-area insets inert until a page opts into `viewport-fit=cover`.
- Hosted-project behaviour (`behavior_unverified` items 1 and 2) is not counted in the score.
- The preflight log's `note: tracked files are modified` line (`preflight-f53af40.log:231`) does not name the files. No tracked code file is modified at HEAD.

## Gaps Summary

**Code gaps: none.** Every code-level truth for PLAN 57-01 and 57-02 is present and wired at `ba45a5d`. The f53af40 and 696c73f deltas in the covered set are one copy string in the `tools` export and one README sentence.

**Why `human_needed` and not `passed`:** items 1 to 6 above are device, provider, owner or hosted-dashboard acts named in the ROADMAP and REQUIREMENTS text. SC4 is PARTIAL because the full Playwright suite has not run at HEAD, and CI parity has not run at HEAD. No failure was found, so the status is not `gaps_found`.

**Deferred:** none. Phase 34 is out of scope.

---

_Verified: 2026-11-01T01:37:34Z_
_Verifier: Claude (gsd-verifier)_
