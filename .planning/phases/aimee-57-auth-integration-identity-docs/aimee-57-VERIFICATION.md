---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-11-01T01:25:03Z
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
covered_digest: "v3:sha256:3a12e99ae40435880682b54a6953c50b5b1ed9d71c96ac8445d71c59ceb25a2a"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 10/11
  previous_covered_digest: "v3:sha256:dabf41b34ac5228052861ca989d6935d5ef861a98532456d985d9afcb783287d"
  previous_head: 7b06010
  head: 3cfd21a
  gaps_closed:
    - "Login-route bundle re-measured at 7a0f71c: 13 scripts, 214,959 B gzip (docs/auth/bundle-size.md:100-105; /tmp/swc-orch/auth-bundle-7a0f71c.json). Closes the open 'not re-measured' note on T5, with the caveats listed under T5"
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
**Verified:** 2026-11-01T01:25:03Z
**Status:** human_needed
**Re-verification:** Yes. Previous record: human_needed, 10/11, covered digest `dabf41b3...` at `7b06010`. HEAD is now `3cfd21a`. No gap was carried forward and no regression was found.

## Method and limits

- Not run here, per the assignment: vitest, Playwright, tsc, ESLint, `next build`, preflight, the CI-parity script and `scripts/auth-bundle-size.mjs`. Read-only work only: git, file and log reads, and the `verification.fingerprint` query.
- **Covered digest regenerated.** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-57-auth-integration-identity-docs --files=<the 42 implementation files>` at `3cfd21a` returned 46 covered files (the 42 plus the four phase PLAN/SUMMARY files the command adds) and `v3:sha256:3a12e99a...`. The covered list is identical to the previous record's list. The frontmatter copies the command output verbatim.
- Commits since the previous record (`git diff --name-only 7b06010 HEAD`, covered set only): `README.md`, `docs/auth/bundle-size.md`, `lib/content.ts`, `lib/repos.ts`. No auth component, route, library, script, e2e spec, Convex file or `.env.example` changed. `git diff 2e4e988 HEAD -- convex` is empty.
- Evidence logs, with what each one actually shows:
  - `/tmp/swc-orch/preflight-3c3ffd4.log`: lint 0 errors and 1 warning (`lib/meetings-plan-sms.test.ts:1`, outside the covered set); `typecheck:convex` ok; vitest **196 files, 4032 tests passed**; keyless `scripts/build.mjs` ok, with Next's `Running TypeScript` / `Finished TypeScript` (lines 50-51) and `gated commit 3c3ffd4`. Since `3c3ffd4` the only changes are `README.md`, `366ffeb`, and `.planning` verification records, so this run covers the code at `3cfd21a`.
  - `/tmp/swc-orch/tsc-30.log`: **0 bytes**. The brief's "exit 0" is not in the file and is not relied on.
  - `/tmp/swc-orch/ci-parity-7cf99ec.log`: CI parity OK at `7cf99ec`: install, lint, typegen, `tsc rc=0`, test, build (lines 1-8). Since then the changes are copy strings in `lib/content.ts` and `README.md` only.
  - `/tmp/swc-auth/auth-after-14px.log`: HEAD `fe2a962`, `overlaid: 0 files`. **140 passed, 0 failed**: `login.spec.ts` 14, `auth-sweep.spec.ts` 68, `auth-oauth.spec.ts` 58 (`playwright rc=0`, lines 177-178). The covered auth code is identical from `fe2a962` to `7b06010` (`git diff --name-only 7b06010 fe2a962 -- <covered>` lists only `lib/content.ts`, string-only), and the later delta is copy and docs.
  - `/tmp/swc-auth/e2e-fix-run.log` (run-A, per `local://ut-mvvqwxsa-84f89805-e2e-auth-fix-evidence.json`): 275 passed, 2 failed. The 2 failures were the Open-in-Chrome intent test, fixed in run-B (2 passed) and run-C (`auth-oauth`, 58 passed). Run-A includes `auth-extensions.spec.ts` (passing, lines 38-62) and `auth-phone.spec.ts`. Run-A ran on the 13px CSS on an overlaid tree, so it is supporting evidence only.
  - `/tmp/swc-auth/mobile-after-14px.log`: **98 passed** (`mobile-fit`, `hero-clearance`, `case-study-layout`). Its header reads `HEAD e16d1e4` with `overlaid: 2 files`, so it is not a clean run at `3cfd21a`. Cited only as supporting evidence for the existing suites.
  - `/tmp/swc-orch/e2e-30-working.log`: header `HEAD 6fa66c2`, `overlaid: 17 files`. **115 passed**: `case-study-stage.spec.ts` (5 tests shown), `mobile-fit.spec.ts` and `stage.spec.ts`. Not a clean HEAD run and not auth.
  - `/tmp/swc-orch/auth-bundle-7a0f71c.json`: the login-route measurement at `7a0f71c` (see T5).
  - `/tmp/swc-orch/vitest-after-swarm15.log`: 196 files, **4031** tests passed. Superseded by the 4032 run above.

## Stale-record check: what changed in the covered set since `7b06010`

- **`lib/content.ts`**: hunks in `products` (lines 732-782) and `tools` (lines 1738-2085), plus the `3c3ffd4` change at line 1758 (Agent Swarm runtime wording in `tools`). The `site` export (line 13) and the `auth` export (line 1356) are untouched. Every auth component reads `auth` or `site`. The changes are string bodies only.
- **`lib/repos.ts`**: comment and `verifiedAt`/`sources` strings in the Agent Swarm entry (lines 106-110). No code or type change.
- **`README.md`** and **`docs/auth/bundle-size.md`**: documentation. The `bundle-size.md` change is the 7a0f71c re-measure section (lines 100-105).
- The covered digest changed only because these four files changed.

## Goal Achievement

### Observable Truths

Truth table = `must_haves.truths` of PLAN 57-01 (T1–T6) and 57-02 (T7–T11), re-checked at `3cfd21a`.

| # | Truth | Status | Evidence (at 3cfd21a) |
|---|-------|--------|------------------------|
| T1 | One coherent login surface: key order, one live region, focus to the failed method, Support details, `?wallet=1`, degraded mode (AID-01) | ✓ VERIFIED | `KEY_ORDER = ["google","x","email","phone","wallet"]` at `components/auth/SignIn.tsx:20`; rig labels `app/login/page.tsx:16`, rendered via `SpinePage` at `:39`; the only `role="status"` is `components/auth/AuthStatus.tsx:102`. None changed since `fe2a962`. Login run: `login.spec.ts` 14/14 (`auth-after-14px.log` lines 162-175) |
| T2 | Controls ≥44 px, 16 px inputs, reduced motion, nothing sideways at 320 px, safe-area rules (AID-01) | ✓ VERIFIED | `components/auth/auth.css` unchanged since `7b06010`. Test "sizes: 44 px controls, 16 px inputs and nothing past the edge, in every panel" at `e2e/auth-sweep.spec.ts:323`, passed at mobile 390x844 and tiny 320x640 (`auth-after-14px.log` lines 128, 149) |
| T3 | `ensureMember` creates one `site_profiles` row per user under concurrent callbacks; every method yields a labelled member (AID-02) | ✓ VERIFIED (fake client; hosted race is behavior item 1) | `lib/members.ts:70` `upsert(..., { onConflict: "id", ignoreDuplicates: true }).select("id")`; the welcome mail is sent only when a row comes back (`members.ts:71-75`). Comment at `:69` states the ON CONFLICT DO NOTHING rationale. Identity sweep for Google, X, text and Ethereum: "one profile however often the member signs in" passed (`auth-after-14px.log` lines 154-157). `lib/members.test.ts` in the 4032-test run |
| T4 | `app/auth/signout/route.ts` answers 303 to the origin with `Cache-Control: no-store` (D-11) | ✓ VERIFIED | `app/auth/signout/route.ts:14`: `NextResponse.redirect(\`${origin(request)}/\`, { status: 303, headers: { "Cache-Control": "no-store" } })`. `route.test.ts` in the 4032-test run |
| T5 | Login-route JS measured before and after with one method and recorded; no wallet-connection library in first load (D-12, AID-01) | ⚠️ VERIFIED AS RECORDED; the `--forbid` clause is not re-checked at `7a0f71c` | Before/after recorded at `docs/auth/bundle-size.md:39-42`: 267,242 B gzip before, 211,594 B gzip after (-20.8%). Re-measured at `7a0f71c` (`bundle-size.md:100-105`): route `/login`, **13 scripts, 214,959 B gzip, 691,905 B raw, HTML 68,481 B gzip**. The JSON artifact agrees: `totals.files` 13, `totals.gzip` 214959, `document.gzip` 68481, Node v24.22.2. Against the earlier figure that is +3,365 B gzip and +1 script; against `914669a` it is -52,283 B (-19.6%). Caveats: (a) the JSON carries `"forbid": []`, so the 7a0f71c run had no `--forbid` markers. The no-wallet-library claim rests on the earlier run that did pass `--forbid` (`bundle-size.md:72`). (b) `3c3ffd4` changed one string in `lib/content.ts` after the 7a0f71c build, so the figure is for `7a0f71c`, not `3cfd21a`. (c) The `7a0f71c` heading says 2026-10-31, while the JSON `measuredAt` is 2026-11-01T01:13Z. |
| T6 | `e2e/auth-sweep.spec.ts` passes for every method and state at desktop, 390x844 and 320x640 against the fake Supabase; hermetic; one profile per user (matrix half of AID-06) | ✓ VERIFIED (68/68 at `fe2a962`) | `e2e/auth-sweep.spec.ts`, `e2e/support/fake-supabase.mjs` unchanged since `2e4e988`. `auth-after-14px.log` lines 92-159: 68 sweep tests passed, 0 failed |
| T7 | `scripts/auth-doctor.mjs` read-only; one `PASS\|WARN\|FAIL <id> <reason>` per check, names only; exit 0/1/2; covers settings, redirects, email rate, phone, Web3, hooks, Management API (AID-04) | ✓ VERIFIED (code and unit tests; live run is an owner item) | `lib/auth/doctor.ts:2-3` (fixed PASS/WARN/FAIL line from a closed reason union; "Nothing read from a response or the environment is ever copied into a result"). Exit codes `scripts/auth-doctor.mjs:21` ("0 no FAIL, 1 a FAIL (or a WARN with --strict), 2 the doctor could not run") and `:39`. The three POSTs are bounded probes that carry no valid credential: Web3 token probe with a dummy signature (`lib/auth/doctor.ts:295-296`) and unsigned hook calls expecting 401 (`:375`). `lib/auth/doctor.test.ts` in the 4032-test run |
| T8 | `docs/auth/convex.md` records that no Convex function reads an identity today, gives the custom-JWT configuration, and no Convex file changed by this phase (AID-03) | ✓ VERIFIED | `docs/auth/convex.md:9` ("No Convex function calls `getUserIdentity`"). `rg getUserIdentity convex` returns no match (checked). `git diff 2e4e988 HEAD -- convex` is 0 lines. `typecheck:convex` ok in `preflight-3c3ffd4.log` lines 17-20. The 2026-10-28 live JWKS read is not re-run here |
| T9 | `AUTH-SETUP.md`, `docs/auth/*`, README auth section match live reality and the code; links resolve; `.env.example` complete; docs free of secret-shaped strings (AID-05) | ✓ VERIFIED (code and tests; dashboard steps are owner items) | `lib/auth/docs.test.ts:25` every relative markdown link resolves; `:43` every name the auth code reads is declared in `.env.example`; `:75` no secret-shaped string in auth docs, README or `.env.example`. Passed in the 4032-test run |
| T10 | `.env.example` lists every variable the auth code reads, with no values (D-15) | ✓ VERIFIED | `lib/env-example.test.ts:67` "lists every code-read env name"; `:87` "carries values only for the documented non-secret defaults"; `:96` "never ships GOOGLE_CALENDAR_ID". `.env.example` is 114 lines and unchanged. Passed in the 4032-test run |
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression; **and** the full Playwright suite, tsc, lint, vitest, keyless build and CI parity pass (AID-06, AID-07) | ⚠️ PARTLY DEMONSTRATED | **Extension spec:** run-A shows the desktop wallet-extension tests passing (`e2e-fix-run.log` lines 38-62, 20 passing lines). Not in the 140-test run at `fe2a962`. **Lint and vitest:** `preflight-3c3ffd4.log` (0 errors; 196 files, 4032 tests). **Keyless build:** same preflight, including the Next TypeScript pass. **Literal `npx tsc --noEmit` at HEAD:** not run. `tsc-30.log` is empty. **CI parity:** passed at `7cf99ec` (`ci-parity-7cf99ec.log` lines 1-8, `tsc rc=0`), not at `3cfd21a`. **Full Playwright suite at HEAD:** not run. The 2026-10-29 full run (ROADMAP AID-06) recorded 3 failures that also fail on `origin/main`. The "addendum" the ROADMAP cites is not in this record. |

**Score:** 10/11 truths verified. T5 is verified as recorded, with the caveats above. T11 is partly demonstrated. Behaviour-unverified: 2 (AID-02 hosted race, COR-07 `after()`), excluded from the score.

## Requirements Coverage (AID-01 to AID-07, ROADMAP Phase 57)

| Requirement | Status at 3cfd21a | Evidence |
|-------------|-------------------|----------|
| AID-01 login surface, measured | ✓ SATISFIED (code); login e2e 14/14 at `fe2a962` | T1, T2, T5. Sizes recorded before and after (`docs/auth/bundle-size.md:39-42`) and re-measured at `7a0f71c` (`:100-105`). The criterion asks only that sizes be recorded |
| AID-02 idempotent `ensureMember` | ✓ SATISFIED (code and fake client); hosted race is a human item | T3; `lib/members.ts:70`. Hosted concurrency is `behavior_unverified` item 1 |
| AID-03 Convex documented, no Convex change | ✓ SATISFIED | T8; no `convex/` diff since `2e4e988` |
| AID-04 read-only doctor | ✓ SATISFIED (code and unit tests) | T7. Live run against the hosted project is an owner item. `.env.local` points at a non-production project, so a local run reports FAIL `settings.reachable` (`owner-checklist.md:150`) |
| AID-05 docs match reality, `.env.example` complete | ✓ SATISFIED (code and tests) | T9, T10. The dashboard steps they name remain owner items |
| AID-06 cross-method matrix and extension regression; existing suites pass | ⚠️ PARTLY EVIDENCED | Auth matrix at `fe2a962`: 140/140 (login, auth-sweep, auth-oauth). Extension regression: run-A. Mobile suites: 98 passed (not a clean HEAD). "Existing suites still pass": the ROADMAP records 3 failures, which fail identically on `origin/main`. No full-suite run at HEAD is in evidence, and no run of `case-study-stage.spec.ts` at HEAD is clean |
| AID-07 tsc, lint, vitest, keyless build, CI parity; device and dashboard items listed as gaps | ⚠️ PARTLY EVIDENCED at `3cfd21a` | Lint, vitest (4032) and keyless build with the TypeScript pass are evidenced at `3c3ffd4`, whose code equals `3cfd21a`. CI parity is evidenced at `7cf99ec`. Not evidenced at `3cfd21a`: literal `npx tsc --noEmit`, and the CI-parity run. Device, SMS, wallet, dashboard and Gmail items are listed as human gaps. `REQUIREMENTS.md:190` shows AID-07 as `[x]`; this record does not support that mark |

### Required Artifacts / Key Links / Data-Flow / Probes

Not separately re-derived. Phase 57 is a documentation, doctor and test-harness phase. Its auth artifacts are unchanged since `fe2a962`. The wiring (login → `SignIn`/`AuthStatus` → `members.ts`; `/api/auth/recovery` → `after()` or PKCE, `app/api/auth/recovery/route.ts:78-79`, answering `{ ok: true }` at `:84`; doctor CLI → `lib/auth/doctor.ts`) is unaffected by the `3cfd21a` delta, which touches copy only.

### Anti-Patterns (covered files)

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/content.ts` (`3c3ffd4`) | 1758 | string body changed in `tools` | ℹ️ Info | No marker; not on the auth surface |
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

These are why AID-07 and T11 are not `passed`. None is a code failure, and this verifier did not run them.

1. **Literal `npx tsc --noEmit` at `3cfd21a`.** Not run. `tsc-30.log` is empty. The `ci-parity-7cf99ec.log` run had `tsc rc=0`, and the keyless build's TypeScript pass is at `3c3ffd4`.
2. **CI parity on a clean archive of `3cfd21a`** (`/tmp/swc-auth/ci-parity.sh`). Passed at `7cf99ec`. The `/tmp/swc-auth/ci-parity/` logs from 01:05 are incomplete (`tsc.log` 0 bytes).
3. **Full Playwright suite at HEAD**, and the clean `e2e/case-study-stage.spec.ts` run. The ROADMAP AID-06 text records 3 pre-existing failures. The referenced addendum is not in this record.
4. **Login bundle re-measure at HEAD.** Done at `7a0f71c` (214,959 B gzip). Re-running at `3cfd21a` with `--forbid` would close the T5 caveats. That needs a build, which this verifier was not permitted to run.

If item 1 or 2 fails, the status becomes `gaps_found`. Until both are run at `3cfd21a`, AID-07 cannot be `passed`.

## Accepted residuals, recorded and not hidden

- SEC-12 hardened, not closed (per-instance limiter, no per-address limit, one-hop trust assumption); SEC-04 replay window; SEC-02 CAPTCHA not wired for email and wallet (must stay off); MOB-04 WebGL2 probe not done; the doctor's three bounded POSTs; safe-area insets inert until a page opts into `viewport-fit=cover`.
- Hosted-project behaviour (`behavior_unverified` items 1 and 2) is not counted in the score.

## Gaps Summary

**Code gaps: none.** Every code-level truth for PLAN 57-01 and 57-02 is present and wired at `3cfd21a`. The `7b06010`-to-`3cfd21a` delta in the covered set is copy strings and documentation.

**Why `human_needed` and not `passed`:** items 1 to 6 above are device, provider, owner or hosted-dashboard acts named in the ROADMAP and REQUIREMENTS text. The `passed` rule also needs the owed machine checks (literal tsc and CI parity at HEAD) to be evidenced, and they are not. No failure was found, so the status is not `gaps_found`.

**Deferred:** none. Phase 34 is out of scope.

---

_Verified: 2026-11-01T01:25:03Z_
_Verifier: Claude (gsd-verifier)_
