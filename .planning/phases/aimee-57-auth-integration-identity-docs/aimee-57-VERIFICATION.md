---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-11-01T02:50:47Z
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
covered_digest: "v3:sha256:0f73474adc707ee5845da1e56f60825edf98c128eb31b257f0d0375c6d5036a3"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 10/11
  previous_covered_digest: "v3:sha256:9fe0a2cd699794bd2f404c24c38c5e521f803b8d1eefd6c35a4ff1753ce98dc6"
  previous_head: 72f0720
  head: e453dcc
  code_head: 28e19a9
  gaps_closed:
    - "Literal tsc at code HEAD 28e19a9: /tmp/swc-orch/tsc-28e19a9.log contains tsc_rc=0. The 28e19a9 code change is lib/content.ts (one line, :2057) and e453dcc is README.md only (git diff --name-only 95377c6 HEAD returns README.md and lib/content.ts). The earlier 95377c6 log is superseded by this one"
    - "Preflight at 28e19a9: lint 0 errors and 1 warning; typecheck:convex ok; vitest 196 files and 4032 tests passed; keyless build ok; gated commit 28e19a9 (/tmp/swc-orch/preflight-28e19a9.log:13, :20, :29-30, :50-51, :229-230)"
  gaps_remaining:
    - "Full Playwright suite at HEAD, and a clean e2e/case-study-stage.spec.ts run. Not run at HEAD"
    - "CI parity at HEAD. Last run passed at 7cf99ec (ci-parity-7cf99ec.log); not run at 28e19a9 or HEAD"
    - "Login-route bundle bytes at HEAD. Measured at a0e7a01. lib/content.ts, which app/login/page.tsx:8 imports, changed at 95377c6 and 28e19a9 by one prose line each; bytes not re-measured"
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
    why_human: "Real devices, OS versions and assistive technology are outside code and the fake Supabase. owner-checklist.md:152 (heading 'nothing here has been run') and :171 (further checks that need a person)"
  - test: "Real wallet app on iOS and Android (not the simulated wallet): connect, sign and deep-link return"
    expected: "Signature completes and the visitor is signed in; the catch-all deep-link runs do not stall"
    why_human: "Requires a real wallet app and a human to approve the signature"
  - test: "Real text sign-in code through the chosen provider and sender (owner-checklist items 2 to 4, 16), and Turnstile on an old browser"
    expected: "Code arrives from the configured sender; Turnstile loads and gates only the text panel"
    why_human: "Live provider and carrier behaviour; the provider and sender are still a decision (owner-checklist.md:175, item 2) and Phone stays off until the hook secret is live"
  - test: "Dashboard and credential steps, owner checklist item 1 and items 5 to 15: old-phone details, email rate limit (2 per hour, project-wide), CAPTCHA (decision, off, item 6), other Supabase switches (decision), linking (item 7), X Developer Portal, Google Cloud, Reown, URL configuration, push or pull-request decision (item 12), Reown and WalletConnect licence (item 13), privacy wording, and the one-time X check"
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
**Verified:** 2026-11-01T02:50:47Z
**Status:** human_needed
**Re-verification:** Yes. Previous record: human_needed, 10/11, covered digest `9fe0a2cd...` at `72f0720`. HEAD is now `e453dcc`; code HEAD is `28e19a9`. No gap was carried forward as a failure and no regression was found.

## Method and limits

- Not run here: vitest, Playwright, tsc, ESLint, `next build`, preflight, CI parity, `scripts/auth-bundle-size.mjs`, the audit harness. Read-only work only: git, file and log reads, the code citations below, and the `verification.fingerprint` query.
- **Covered digest regenerated at HEAD.** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-57-auth-integration-identity-docs <the 46 covered paths in the frontmatter>` returned `covered_files` (46 entries, identical list to the previous record) and `covered_digest` `v3:sha256:0f73474a...`. The frontmatter copies the output verbatim. The digest changed because `lib/content.ts` changed at `28e19a9`.
- **Changes since the previous record** (`git diff --name-only 95377c6 HEAD` returns `README.md` and `lib/content.ts`):
  - `lib/content.ts` (`28e19a9`): one line, `:2057` (Ultrathink install, now describes the three merged configuration files). It sits in the `tools` export (`export const tools` at `:1708`). The `auth` export (`:1356`) and `account` (`:1413`) are untouched.
  - `README.md` (`e453dcc`): `README.md:11` now cites the `28e19a9` preflight count. No link, no auth text.
  - `lib/deck.ts`: not changed since `95377c6`. Outside the covered set and not imported by the login route. Rig count is derived, `Object.keys(rigMeta).length` at `lib/deck.ts:31`, from `lib/rigs/meta.ts` (covered, unchanged).
  - `docs/auth/bundle-size.md` is unchanged since `f3f152e`.
- **Code HEAD.** `git log 95377c6..HEAD`: `28e19a9` (code, `lib/content.ts`), `e453dcc` (docs, `README.md`).
- **Covered auth code unchanged since `fe2a962`** apart from `lib/content.ts` (tools export), `lib/repos.ts` (comment and string changes, carried from the prior record), `README.md` and `docs/auth/bundle-size.md`. `git diff --name-only fe2a962 HEAD` over the covered auth paths returns exactly `README.md`, `docs/auth/bundle-size.md`, `lib/content.ts` and `lib/repos.ts`. Code citations below therefore hold at HEAD.
- Evidence logs, with what each one shows:
  - `/tmp/swc-orch/tsc-28e19a9.log`: 9 bytes, `tsc_rc=0`. No command or commit header. This record takes it as the literal `tsc` result at code HEAD `28e19a9`, and by diff at `e453dcc`. Corroborated by `preflight-28e19a9.log:50-51` (`Running TypeScript ...`, `Finished TypeScript in 5.2s`).
  - `/tmp/swc-orch/preflight-28e19a9.log`: lint `1 problem (0 errors, 1 warning)` (line 13; the warning is `lib/meetings-plan-sms.test.ts:1:64`, outside the covered set); `typecheck:convex` ok (line 20); `Test Files 196 passed (196)` and `Tests 4032 passed (4032)` (lines 29-30); `ok build` (line 229); `gated commit 28e19a9` (line 230). The log has no exit line; the orchestrator reports exit 0 for it.
  - `preflight-28e19a9.log:231`: `note: tracked files are modified`. Same note as `95377c6` (line 231). The log does not name the files. Tracked modifications in the tree now are sibling VERIFICATION records (`aimee-36`, `44`, `45`, `47`, `51`, `55`) and this record. None is in the covered set, so the digest is unaffected. Recorded for the owner.
  - `/tmp/swc-orch/auth-bundle-a0e7a01.json` and `auth-forbid-a0e7a01.log`: route `/login`, 13 scripts, 214,966 B gzip, 691,929 B raw, HTML 68,485 B gzip, `measuredAt` 2026-11-01T02:13:17Z. `forbid` = `w3m-modal, w3m_, wc@2, walletconnect.org, walletconnect.com, eip155:1`; `forbidden` = `[]`. These are at `a0e7a01`, not HEAD. Since then, `git diff a0e7a01 HEAD -- lib/content.ts lib/deck.ts` adds no line matching any forbidden marker (0 matches).
  - `/tmp/swc-orch/ci-parity-7cf99ec.log`: `CI PARITY OK` at `7cf99ec`. Not at HEAD.
  - `/tmp/swc-orch/e2e-hero-f53af40.log`: hero-clearance spec only (`3 passed`). Not auth, not the full suite.
  - `/tmp/swc-orch/e2e-30-working.log`: `115 passed` (case-study-stage, stage, mobile-fit), header `HEAD 6fa66c2`. Not a clean HEAD run and not auth.
  - `/tmp/swc-auth/auth-after-14px.log`: header `HEAD fe2a962`, `140 passed (6.3m)`, `playwright rc=0` (login 14, auth-sweep 68, auth-oauth 58). Does not include `auth-extensions`. Predates the `lib/content.ts` tools-export change, which is outside the auth export.
  - `/tmp/swc-auth/e2e-fix-run.log` (run-A): header `HEAD dea6f92`, `275 passed`, `2 failed`. The two failures are `e2e/auth-oauth.spec.ts:317` "Facebook on Android ... Open in Chrome", not the extension spec. All 20 `auth-extensions` lines in this log are `✓`. Carried from the prior record for the extension regression only.

## Stale-record check

Carried from the prior record unless listed under "Changes since the previous record" above. The phase's auth files were not edited after `fe2a962`; the only covered-set edits since `72f0720` are `lib/content.ts` (`:2057`, `28e19a9`) and `README.md` (`:11`, `e453dcc`).

## Goal Achievement

### Observable Truths

Truth table = `must_haves.truths` of PLAN 57-01 (T1–T6) and 57-02 (T7–T11), re-checked at `e453dcc` against the code.

| # | Truth | Status | Evidence (at e453dcc) |
|---|-------|--------|------------------------|
| T1 | One coherent login surface: key order, one live region, focus to the failed method, Support details, `?wallet=1`, degraded mode (AID-01) | ✓ VERIFIED | `KEY_ORDER = ["google","x","email","phone","wallet"]` at `components/auth/SignIn.tsx:20`; the live region `role="status"` is `components/auth/AuthStatus.tsx:102`; rig labels at `app/login/page.tsx:16`, rendered via `SpinePage` at `:39`. Covered auth files unchanged since `fe2a962`. Login spec in the 140-pass run |
| T2 | Controls ≥44 px, 16 px inputs, reduced motion, nothing sideways at 320 px, safe-area rules (AID-01) | ✓ VERIFIED | `components/auth/auth.css` unchanged since `fe2a962`. Test "sizes: 44 px controls, 16 px inputs and nothing past the edge, in every panel" at `e2e/auth-sweep.spec.ts:323`; in the 140-pass run at `fe2a962` |
| T3 | `ensureMember` creates one `site_profiles` row per user under concurrent callbacks; every method yields a labelled member (AID-02) | ✓ VERIFIED (fake client; hosted race is behavior item 1) | `lib/members.ts:70` `upsert({ id: user.id, display_name: name \|\| null }, { onConflict: "id", ignoreDuplicates: true }).select("id")`; the comment at `:69` gives the ON CONFLICT DO NOTHING reason; the welcome mail is sent only when a row comes back (`members.ts:72-73`, `created && user.email`). `lib/members.test.ts` passed in the 4032-test preflight at `28e19a9` |
| T4 | `app/auth/signout/route.ts` answers 303 to the origin with `Cache-Control: no-store` (D-11) | ✓ VERIFIED | `app/auth/signout/route.ts:14`: `NextResponse.redirect(\`${origin(request)}/\`, { status: 303, headers: { "Cache-Control": "no-store" } })`. `route.test.ts` in the 4032-test preflight at `28e19a9` |
| T5 | Login-route JS measured before and after with one method and recorded; no wallet-connection library in first load (D-12, AID-01) | ✓ VERIFIED (forbid list at a0e7a01; bytes not re-measured at HEAD) | Before and after at `docs/auth/bundle-size.md:39-42` (267,242 B gzip before, 211,594 B gzip after). Re-measured at `a0e7a01` with `--forbid`: `docs/auth/bundle-size.md:100-105`; `/tmp/swc-orch/auth-bundle-a0e7a01.json` `forbidden: []`. Since then `lib/content.ts` (imported by `app/login/page.tsx:8`) gained one prose change at `:2057` with no forbidden marker. Byte totals at HEAD are not re-measured |
| T6 | `e2e/auth-sweep.spec.ts` passes for every method and state at desktop, 390x844 and 320x640 against the fake Supabase; hermetic; one profile per user (matrix half of AID-06) | ✓ VERIFIED (140/140 at `fe2a962`) | `e2e/auth-sweep.spec.ts`, `e2e/support/fake-supabase.mjs` unchanged since `2e4e988`. `/tmp/swc-auth/auth-after-14px.log`: `140 passed`, `playwright rc=0` |
| T7 | `scripts/auth-doctor.mjs` read-only; one `PASS\|WARN\|FAIL <id> <reason>` per check, names only; exit 0/1/2; covers settings, redirects, email rate, phone, Web3, hooks, Management API (AID-04) | ✓ VERIFIED (code and unit tests; live run is an owner item) | `lib/auth/doctor.ts:2-3` ("every result a fixed PASS\|WARN\|FAIL line"; "Nothing read from a response or the environment is ever copied into a result"); level type at `:7`. Exit codes at `scripts/auth-doctor.mjs:21` (usage text), `:39` (`process.exit(2)`), `:45` (`process.exit(exitCode(results, { strict }))`). The bounded POSTs carry no valid credential: the Web3 token probe with a dummy `signature: "probe"` (`lib/auth/doctor.ts:294-298`) and unsigned hook calls expecting 401 (`:373-375`). `lib/auth/doctor.test.ts` in the 4032-test preflight |
| T8 | `docs/auth/convex.md` records that no Convex function reads an identity today, gives the custom-JWT configuration, and no Convex file changed by this phase (AID-03) | ✓ VERIFIED | `docs/auth/convex.md:9` ("No Convex function calls `getUserIdentity`"); `grep getUserIdentity convex` returns no match. `git diff --name-only 2e4e988 HEAD -- convex` is empty. `typecheck:convex` ok at `28e19a9` (`preflight-28e19a9.log:20`). The 2026-10-28 live JWKS read is not re-run here |
| T9 | `AUTH-SETUP.md`, `docs/auth/*`, README auth section match live reality and the code; links resolve; `.env.example` complete; docs free of secret-shaped strings (AID-05) | ✓ VERIFIED (code and tests; dashboard steps are owner items) | `lib/auth/docs.test.ts:25` every relative markdown link resolves; `:43` every name the auth code reads is declared in `.env.example`; `:75` no secret-shaped string in auth docs, README or `.env.example`. Passed in the 4032-test preflight at `28e19a9`. The `README.md:11` edit (`e453dcc`) is a sentence with no link and no secret-shaped string |
| T10 | `.env.example` lists every variable the auth code reads, with no values (D-15) | ✓ VERIFIED | `lib/env-example.test.ts:67` "lists every code-read env name"; `:87` "carries values only for the documented non-secret defaults"; `:96` "never ships GOOGLE_CALENDAR_ID". Passed in the 4032-test preflight at `28e19a9` |
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression; **and** the full Playwright suite, tsc, lint, vitest, keyless build and CI parity pass (AID-06, AID-07) | ⚠️ PARTLY DEMONSTRATED | **Extension spec:** all 20 `auth-extensions` lines in run-A (`/tmp/swc-auth/e2e-fix-run.log`, header `HEAD dea6f92`) are `✓`, e.g. `:38-40`. Carried. **Literal tsc:** `tsc-28e19a9.log` `tsc_rc=0`. **Lint, vitest, keyless build:** `preflight-28e19a9.log` (0 errors; 196 files, 4032 tests; `ok build`). **CI parity:** passed at `7cf99ec` only, not at HEAD. **Full Playwright suite at HEAD:** not run |

**Score:** 10/11 truths verified. T5 is verified on the forbid criterion at `a0e7a01`, with HEAD changes outside the auth export. T11 is partly demonstrated. Behaviour-unverified: 2 (AID-02 hosted race, COR-07 `after()`), excluded from the score.

## Success criteria (ROADMAP Phase 57)

| SC | Criterion | Verdict at e453dcc | Basis |
|----|-----------|--------------------|-------|
| SC1 | Login screen wired, accessible and measured, with login-route bundle sizes recorded | ✓ VERIFIED (code); device and assistive-technology checks open | T1, T2, T5; `auth-after-14px.log` 140 passed at `fe2a962`; device rows are human items 1 and 2 |
| SC2 | ensureMember idempotent; every method yields a labelled member | ✓ VERIFIED (fake client); hosted race open | T3; `lib/members.ts:70`; behavior item 1 and human item 5 |
| SC3 | Convex compatibility documented; auth doctor reports each method's live state, names only | ✓ VERIFIED (code and unit tests); live doctor run is an owner item | T7, T8; `docs/auth/convex.md:9`; `lib/auth/doctor.ts:2-3`; human item 4 |
| SC4 | AUTH-SETUP.md and docs/auth match reality; regression matrix and existing suites pass; tsc, lint, vitest and keyless build pass; device and dashboard items listed as gaps | ⚠️ **PARTIAL** | Met: docs and env tests (T9, T10); auth matrix 140/140 at `fe2a962` (auth code unchanged since, apart from the tools-export line and README sentence named above); literal tsc rc=0 (`tsc-28e19a9.log`, holds at `e453dcc` by diff); lint 0 errors, vitest 4032 passed, keyless build ok (`preflight-28e19a9.log`); device and dashboard items listed as gaps (human items 1 to 6). Not met at HEAD: the full Playwright suite (existing suites, and the three older stage and case-study-stage failures recorded in REQUIREMENTS.md:189) has not been run at HEAD, and the clean `e2e/case-study-stage.spec.ts` run is owed. CI parity was last run at `7cf99ec` |

## Requirements Coverage (AID-01 to AID-07, ROADMAP Phase 57)

| Requirement | Status at e453dcc | Evidence |
|-------------|-------------------|----------|
| AID-01 login surface, measured | ✓ SATISFIED (code); login spec at `fe2a962`; bundle forbid list at `a0e7a01` | T1, T2, T5; `docs/auth/bundle-size.md:39-42` and `:100-105` |
| AID-02 idempotent `ensureMember` | ✓ SATISFIED (code and fake client); hosted race is a human item | T3; `lib/members.ts:70` |
| AID-03 Convex documented, no Convex change | ✓ SATISFIED | T8 |
| AID-04 read-only doctor | ✓ SATISFIED (code and unit tests); live run is an owner item | T7 |
| AID-05 docs match reality, `.env.example` complete | ✓ SATISFIED (code and tests); dashboard steps are owner items | T9, T10 |
| AID-06 cross-method matrix and extension regression; existing suites pass | ⚠️ PARTLY EVIDENCED | Auth matrix at `fe2a962`: 140/140. Extension regression: run-A at `dea6f92`. The full suite at HEAD is not run. The three older failures are recorded in REQUIREMENTS.md:189 (2026-10-29 run, identical on origin/main in a control run) |
| AID-07 tsc, lint, vitest, keyless build, CI parity; device and dashboard items listed as gaps | ⚠️ PARTLY EVIDENCED | tsc rc=0 (`tsc-28e19a9.log`), lint, vitest (4032) and keyless build evidenced at `28e19a9`, which holds at `e453dcc` by diff. CI parity evidenced at `7cf99ec` only. Device, SMS, wallet, dashboard and Gmail items listed as human gaps. The AID-07 mark is not supported until CI parity runs at HEAD |

### Required Artifacts / Key Links / Data-Flow / Probes

Not separately re-derived. Phase 57 is a documentation, doctor and test-harness phase. Its auth artifacts are unchanged since `fe2a962`. The wiring (login → `SignIn`/`AuthStatus` → `members.ts`; `/api/auth/recovery` → `after()` or PKCE, `app/api/auth/recovery/route.ts:78` and `:79`, answering `{ ok: true }` at `:84`; doctor CLI → `lib/auth/doctor.ts`) is unaffected by the `28e19a9` and `e453dcc` changes, which touch one `tools` string and one README sentence.

### Anti-Patterns (covered files)

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/content.ts` (`cd2424d`, `a0e7a01`, `95377c6`, `28e19a9`) | 1758, 1824-1864, 2057-2063 | string bodies changed in `tools` | ℹ️ Info | No marker; not on the auth surface |
| `lib/meetings-plan-sms.test.ts` | 1 | unused `Mock` import (lint warning) | ℹ️ Info | Outside the covered set |

No TBD, FIXME or XXX marker in covered files.

## Human Verification Required

These items stay `human_needed` by name. None is reported as passing. Each is open because it needs a device, a live provider, an owner decision or a hosted dashboard.

### 1. Device matrix (owner checklist)

**Test:** `docs/auth/owner-checklist.md:152-171`, every cell blank. Old phone, recent iPhone, recent Android. Eight wallet rows (MetaMask, Coinbase Wallet, Trust Wallet, Phantom, Solflare, Backpack, OKX, Other wallets). Plus landscape with a notch, 200% text, VoiceOver and TalkBack, X with and without the X app, and Gmail's in-app tab.
**Expected:** Each method completes on the device; focus and keyboard behave; the single live region is announced.
**Why human:** Real devices and assistive technology. The checklist records that nothing here has been run (heading at `:152`, further checks at `:171`).

### 2. Real wallet app

**Test:** Connect, sign and deep-link return on iOS and Android with a real wallet app, not the simulated wallet.
**Expected:** Signature completes and the visitor is signed in.
**Why human:** A real wallet app and a human to approve the signature.

### 3. Real text sign-in code and Turnstile

**Test:** Send a real code through the chosen provider and sender (owner-checklist items 2 to 4 and 16). Load Turnstile on an old browser.
**Expected:** The code arrives from the configured sender. Turnstile loads and gates only the text panel.
**Why human:** Live carrier behaviour. The provider and sender are still a decision (`owner-checklist.md:175`, item 2). Phone stays off until the hook secret is live.

### 4. Dashboard and credential steps

**Test:** Owner checklist item 1 and items 5 to 15: old-phone details, email rate limit (2 per hour, project-wide), CAPTCHA (item 6, decision, off), other Supabase switches (decision), linking (item 7), X Developer Portal, Google Cloud, Reown, URL configuration, push or pull-request decision (item 12), Reown and WalletConnect licence (item 13), privacy wording, and the one-time X check.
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

1. **Literal `tsc`.** Closed by log at `28e19a9` (`tsc-28e19a9.log`, `tsc_rc=0`), corroborated by `preflight-28e19a9.log:50-51`, and carried to HEAD by diff (`e453dcc` changes `README.md` only).
2. **CI parity at HEAD.** Passed at `7cf99ec` (`ci-parity-7cf99ec.log`). Owed at HEAD.
3. **Full Playwright suite at HEAD**, and the clean `e2e/case-study-stage.spec.ts` run (the spec exists at HEAD). `REQUIREMENTS.md:189` records three older stage and case-study-stage failures from the 2026-10-29 run. Owed. Owner decision q1 keeps the case-study ping on the floor (surface 0), so the spec's result is not predicted here.
4. **Login bundle `--forbid`.** Closed by log at `a0e7a01` (`auth-bundle-a0e7a01.json`, `forbidden: []`). No forbidden marker was added to any covered or login-imported file since (0 matches in the `a0e7a01..HEAD` diff of `lib/content.ts` and `lib/deck.ts`). Byte totals at HEAD are not re-measured; a re-measure is owed for the bytes, not for the forbid list.

If item 2 or 3 fails, the status becomes `gaps_found`. Until items 2 and 3 are run at HEAD, SC4 and AID-07 cannot be `passed`.

## Accepted residuals, recorded and not hidden

- SEC-12 hardened, not closed (per-instance limiter, no per-address limit, one-hop trust assumption); SEC-04 replay window; SEC-02 CAPTCHA not wired for email and wallet (must stay off); MOB-04 WebGL2 probe not done; the doctor's three bounded POSTs; safe-area insets inert until a page opts into `viewport-fit=cover`.
- Hosted-project behaviour (`behavior_unverified` items 1 and 2) is not counted in the score.
- Untracked, outside the covered set and not in git at HEAD: `convex/_generated/aimee-57-01-PLAN.md` (a copy of the 57-01 plan inside `convex/_generated`). `git status` also shows untracked `.claude/` and `.vitest/`. None is a phase 57 artifact; it is recorded here for the owner to decide.
- Preflight `28e19a9` logged `note: tracked files are modified` (line 231). The files are not named in the log. See Method.
- Owner note: `REQUIREMENTS.md:189` (AID-06) ends with "see aimee-57-VERIFICATION.md addendum". This record has no addendum section. The owner should decide whether the addendum is wanted or the pointer should be removed. Not edited here.

## Gaps Summary

**Code gaps: none.** Every code-level truth for PLAN 57-01 and 57-02 is present and wired at `e453dcc`. The `28e19a9` and `e453dcc` deltas in the covered set are one `tools` string in `lib/content.ts` (`:2057`) and one README sentence (`:11`).

**Why `human_needed` and not `passed`:** items 1 to 6 above are device, provider, owner or hosted-dashboard acts named in the ROADMAP and REQUIREMENTS text. SC4 is PARTIAL because the full Playwright suite has not run at HEAD, the clean case-study run is owed, and CI parity has not run at HEAD. No failure was found, so the status is not `gaps_found`.

**Deferred:** none. Phase 34 is out of scope.

---

_Verified: 2026-11-01T02:50:47Z_
_Verifier: Claude (gsd-verifier)_
