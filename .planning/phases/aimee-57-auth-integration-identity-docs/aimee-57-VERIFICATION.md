---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-11-01T08:38:27Z
status: human_needed
score: 11/11 must-haves verified; T11 flake accepted by owner; live device, dashboard and provider items open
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
covered_digest: "v3:sha256:507f5e00fff2044b3f68dd658c71aafc403e51ce6a6f84010f3d7261c78622a4"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 10/11
  previous_covered_digest: "v3:sha256:0f73474adc707ee5845da1e56f60825edf98c128eb31b257f0d0375c6d5036a3"
  previous_head: e453dcc
  head: a147187
  code_head: 28e19a9
  working_tree:
    - "app/globals.css: +14 lines, uncommitted, covered; changes the digest"
    - "components/seo/seo.css: +1 line, uncommitted, outside the covered set"
  gaps_closed:
    - "Full Playwright suite run on the final tree: 384 tests, 383 passed, 1 failed (e2e/auth-phone.spec.ts:109, intermittent). Log /tmp/swc-orch/e2e-a147187-final.log, last written 08:34:53Z, after the last covered edit at 07:45:55Z. case-study-stage 5 of 5 passed in that run"
    - "CI parity at HEAD a147187: CI PARITY OK (tsc rc=0, test rc=0, build rc=0). /tmp/swc-orch/ci-parity-a147187.log"
    - "Preflight on the final tree: lint 0 errors and 1 warning; typecheck:convex ok; vitest 196 files and 4032 tests passed; ok build (/tmp/swc-orch/preflight-a147187-phase52.log:17, :19, :24, :1484-1485, :1684)"
  gaps_remaining:
    - "Login-route bundle bytes at HEAD. Measured at a0e7a01. lib/content.ts, which app/login/page.tsx:8 imports, changed at 95377c6 and 28e19a9 by one prose line each; bytes not re-measured"
  regressions: []
owner_decisions:
  - item: "T11 e2e flake auth-phone.spec.ts:109"
    decision: "Owner accepted the classification as an intermittent flake. Final full run 383 of 384 at a147187; the single failure is outside covered code; targeted rerun 2 of 2 passed. Not root-caused."
    accepted_by: "Owner, via ask in this session"
    accepted_at: "2026-11-01"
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
**Verified:** 2026-11-01T08:38:27Z
**Status:** human_needed
**Re-verification:** Yes. Previous record: human_needed, 10/11, covered digest `0f73474a...` at `e453dcc`. HEAD is now `a147187` (docs only); code HEAD is `28e19a9`. The covered-set change is the uncommitted `app/globals.css` edit. The final full Playwright run is recorded under T11 with one named intermittent flake. No regression was confirmed.

## Method and limits

- Not run here: vitest, Playwright, tsc, ESLint, `next build`, preflight, CI parity, `scripts/auth-bundle-size.mjs`, the audit harness. Only read-only work: git, file and log reads, the code citations below, and the `verification.fingerprint` query.
- **Covered digest regenerated on the final tree.** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-57-auth-integration-identity-docs <the 46 covered paths in the frontmatter>` returned the same 46 `covered_files` and `covered_digest` `v3:sha256:507f5e00...`. Output: `/tmp/swc-orch/fp-aimee57-a147187.json`. The digest changed because `app/globals.css` (covered) has uncommitted edits: `:1204-1212` (reduced-motion dark surface for `.chapter--step` and `.chapter--dark`, `min-width: 900px`) and `:2667-2671` (`.news-figure__caption a` padding, inside the `max-width: 899px` block at `:2419`).
- **Tree.** HEAD is `a147187`, docs only: `git diff --name-only e453dcc HEAD` lists the VERIFICATION records of phases 36, 44, 45, 47, 51, 55 and 57. Code HEAD is still `28e19a9`. Uncommitted: `app/globals.css` (covered); `components/seo/seo.css` (`:45`, `max-width: 100%` on `.chapter--hero .breadcrumbs`, inside `min-width: 900px` at `:35`; not covered); `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, and the aimee-51 record. No `.ts`, `.tsx` or `.mjs` file differs from HEAD.
- **Changes since the previous record in covered code:** none. The previous record's changes stand: `lib/content.ts` `:2057` (`28e19a9`, tools export) and `README.md:11` (`e453dcc`).
- **Covered auth code unchanged since `fe2a962`** apart from `lib/content.ts` (tools export), `lib/repos.ts`, `README.md` and `docs/auth/bundle-size.md`, as carried. The uncommitted `app/globals.css` rules match no auth markup: they target `.chapter--step`, `.chapter--dark` and `.news-figure__caption a` only.
- **Evidence logs, with what each one shows:**
  - `/tmp/swc-orch/e2e-a147187-final.log` (last written 08:34:53Z, after the last covered edit at 07:45:55Z): header `Running 384 tests using 1 worker`; footer `1 failed` and `383 passed (37.5m)`. The only `✘` is `e2e/auth-phone.spec.ts:109:9` (log `:104`). Its error is `locator.tap: Element is outside of the viewport` at `auth-phone.spec.ts:114` (`tap({ force: true })`), the locator resolving to a disabled `.auth-key` button. Per file, every other line is `✓`: auth-extensions 20, auth-oauth 58, auth-phone 14 of 15, auth-sweep 68, auth-wallet 61, login 14, auth-degraded 5, stage 33, case-study-stage 5, mobile-fit 77, case-study-layout 18, hero-clearance 3, booking-conflict 5, motion-recovery 2.
  - `/tmp/swc-orch/e2e-auth-phone-soonkey-rerun.log` (08:35:40Z): `Running 2 tests`, `2 passed (21.5s)`, both `e2e/auth-phone.spec.ts:109:9`: two runs of the same test after the failure.
  - `/tmp/swc-auth/*.log` (earlier heads): no `✘` for `auth-phone`; 15 `✓` lines across them. Earlier logs do not establish a clean full-suite run of this test on the final tree.
  - `/tmp/swc-orch/ci-parity-a147187.log` (03:06Z, at the commit, before the CSS edits): `HEAD a147187`; install, lint, typegen, `tsc rc=0`, test and build, each rc=0; `CI PARITY OK`.
  - `/tmp/swc-orch/preflight-a147187-phase52.log` (07:57:05Z, after the last covered edit): lint `1 problem (0 errors, 1 warning)` at `:17` (the warning is in `lib/meetings-plan-sms.test.ts`, outside the covered set); `ok lint` (`:19`); `ok typecheck:convex` (`:24`); `Test Files 196 passed (196)` and `Tests 4032 passed (4032)` (`:1484-1485`); `Finished TypeScript` inside `next build` (`:1506`); `ok build` (`:1684`); `gated commit a147187` (`:1685`); `note: tracked files are modified` (`:1686`). The log has no exit line; the orchestrator reports exit 0.
  - Carried from earlier heads: `/tmp/swc-orch/tsc-28e19a9.log` (`tsc_rc=0`); `/tmp/swc-orch/preflight-28e19a9.log` (`:13`, `:20`, `:29-30`, `:50-51`, `:229-231`); `/tmp/swc-orch/ci-parity-7cf99ec.log` (`CI PARITY OK`, `7cf99ec`); `/tmp/swc-orch/auth-bundle-a0e7a01.json` and `auth-forbid-a0e7a01.log` (`forbidden: []`); `/tmp/swc-auth/auth-after-14px.log` (`fe2a962`, `140 passed`, `rc=0`); `/tmp/swc-auth/e2e-fix-run.log` (run-A, `dea6f92`, `275 passed`, `2 failed` at `auth-oauth.spec.ts:317`, all 20 `auth-extensions` lines `✓`); `/tmp/swc-orch/e2e-hero-f53af40.log` and `/tmp/swc-orch/e2e-30-working.log` (not auth).

## Stale-record check

Carried from the prior record unless listed above. Covered auth files were not edited after `fe2a962`. Covered-set edits since `72f0720` are `lib/content.ts` (`:2057`, `28e19a9`), `README.md` (`:11`, `e453dcc`) and `app/globals.css` (uncommitted). The prior record's "full suite not run at HEAD" and "CI parity not run at HEAD" statements were true at `e453dcc` and are superseded by the `a147187` evidence above.

## Goal Achievement

### Observable Truths

Truth table = `must_haves.truths` of PLAN 57-01 (T1–T6) and 57-02 (T7–T11), re-checked at `a147187` against the code. No covered code changed since `28e19a9`; the uncommitted CSS edit is checked under Method.

| # | Truth | Status | Evidence (at a147187) |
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
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression; **and** the full Playwright suite, tsc, lint, vitest, keyless build and CI parity pass (AID-06, AID-07) | ✓ VERIFIED, with the one named intermittent flake accepted by the owner (owner_decisions, 2026-11-01) | **Full Playwright, final tree:** `/tmp/swc-orch/e2e-a147187-final.log`, `Running 384 tests`, `383 passed (37.5m)`, `1 failed`. All 20 `auth-extensions`, 58 `auth-oauth`, 68 `auth-sweep`, 61 `auth-wallet`, 14 `login`, 33 `stage` and 5 `case-study-stage` lines are `✓`. **Named flake:** the one `✘` is `e2e/auth-phone.spec.ts:109:9` (log `:104`), a tap at `:114` that failed with `Element is outside of the viewport` on a disabled `.auth-key` button. Two runs of the same test after the failure both passed (`/tmp/swc-orch/e2e-auth-phone-soonkey-rerun.log`, 2 of 2). No `✘` for `auth-phone` in the earlier `/tmp/swc-auth/*.log` logs. Root cause not diagnosed; accepted by the owner as an intermittent flake (owner_decisions, 2026-11-01). **Tsc:** `ci-parity-a147187.log` `tsc rc=0`. **Lint:** 0 errors, 1 warning (`preflight-a147187-phase52.log:17`). **Vitest:** 196 files, 4032 tests (`:1484-1485`). **Keyless build:** `ok build` (`:1684`). **CI parity:** `CI PARITY OK` at `a147187` (`ci-parity-a147187.log`, 03:06Z, before the CSS edits). **Extension spec, carried:** run-A at `dea6f92` |

**Score:** 11/11 truths verified with the T11 flake accepted by the owner (owner_decisions, 2026-11-01). T5 is verified on the forbid criterion at `a0e7a01`, with HEAD changes outside the auth export. Behaviour-unverified: 2 (AID-02 hosted race, COR-07 `after()`), excluded from the score.

## Success criteria (ROADMAP Phase 57)

| SC | Criterion | Verdict at a147187 | Basis |
|----|-----------|--------------------|-------|
| SC1 | Login screen wired, accessible and measured, with login-route bundle sizes recorded | ✓ VERIFIED (code); device and assistive-technology checks open | T1, T2, T5; `auth-after-14px.log` 140 passed at `fe2a962`; device rows are human items 1 and 2 |
| SC2 | ensureMember idempotent; every method yields a labelled member | ✓ VERIFIED (fake client); hosted race open | T3; `lib/members.ts:70`; behavior item 1 and human item 5 |
| SC3 | Convex compatibility documented; auth doctor reports each method's live state, names only | ✓ VERIFIED (code and unit tests); live doctor run is an owner item | T7, T8; `docs/auth/convex.md:9`; `lib/auth/doctor.ts:2-3`; human item 4 |
| SC4 | AUTH-SETUP.md and docs/auth match reality; regression matrix and existing suites pass; tsc, lint, vitest and keyless build pass; device and dashboard items listed as gaps | ⚠️ **PARTIAL** (login-route byte re-measure owed, T5) | Met: docs and env tests (T9, T10); full Playwright on the final tree 383 of 384 (one intermittent flake, `auth-phone.spec.ts:109`, 2 of 2 on targeted rerun, accepted by the owner, T11); `case-study-stage.spec.ts` 5 of 5 in that run; tsc rc=0, lint 0 errors, vitest 4032 passed, keyless build ok and CI parity OK at `a147187`; device and dashboard items listed as gaps (human items 1 to 6). Open: login-route bytes at HEAD are not re-measured (T5). |

## Requirements Coverage (AID-01 to AID-07, ROADMAP Phase 57)

| Requirement | Status at a147187 | Evidence |
|-------------|-------------------|----------|
| AID-01 login surface, measured | ✓ SATISFIED (code); login spec at `fe2a962`; bundle forbid list at `a0e7a01` | T1, T2, T5; `docs/auth/bundle-size.md:39-42` and `:100-105` |
| AID-02 idempotent `ensureMember` | ✓ SATISFIED (code and fake client); hosted race is a human item | T3; `lib/members.ts:70` |
| AID-03 Convex documented, no Convex change | ✓ SATISFIED | T8 |
| AID-04 read-only doctor | ✓ SATISFIED (code and unit tests); live run is an owner item | T7 |
| AID-05 docs match reality, `.env.example` complete | ✓ SATISFIED (code and tests); dashboard steps are owner items | T9, T10 |
| AID-06 cross-method matrix and extension regression; existing suites pass | ✓ EVIDENCED; one named flake accepted by owner | Final-tree full run 383 of 384 (`e2e-a147187-final.log`). The one failure, `auth-phone.spec.ts:109`, passed 2 of 2 on targeted rerun and is accepted by the owner as an intermittent flake (owner_decisions, 2026-11-01). Extension regression in the final run: 20 of 20. The auth matrix at `fe2a962` is 140/140. The three older failures in REQUIREMENTS.md:189 (2026-10-29) do not recur in the final run (stage 33 of 33, case-study-stage 5 of 5). |
| AID-07 tsc, lint, vitest, keyless build, CI parity; device and dashboard items listed as gaps | ⚠️ MACHINE CHECKS EVIDENCED AT `a147187`; OPEN FOR OWNER | `ci-parity-a147187.log`: lint, tsc rc=0, test, build, `CI PARITY OK`. Final-tree preflight: lint 0 errors, vitest 196 files and 4032 tests, `ok build` (`preflight-a147187-phase52.log`). Device, SMS, wallet, dashboard and Gmail items are human gaps (items 1 to 6). AID-07 stays open for the owner's sign-off |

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

These are why SC4 and T11 are not `passed`, and why AID-07 stays open for the owner. None is a code failure, and this verifier did not run them.

1. **Literal `tsc`.** Evidenced at HEAD `a147187` by `ci-parity-a147187.log` (`tsc rc=0`); earlier at `28e19a9` by `tsc-28e19a9.log`. The uncommitted diff has no TypeScript or module file, so the result holds for the working tree [INFERENCE from the diff].
2. **CI parity at HEAD.** `CI PARITY OK` at `a147187` (`ci-parity-a147187.log`), run at 03:06Z, before the uncommitted CSS edits (07:45Z). No CI-parity log exists for the final working tree; the 07:57Z preflight covers lint, vitest and build on it.
3. **Full Playwright on the final tree.** Run: 383 of 384 (`e2e-a147187-final.log`). The owner accepted the `auth-phone.spec.ts:109` classification as an intermittent flake (owner_decisions, 2026-11-01). Still owed: its root cause. `e2e/case-study-stage.spec.ts` ran inside that run, 5 of 5 passed.
4. **Login bundle `--forbid`.** Closed by log at `a0e7a01` (`auth-bundle-a0e7a01.json`, `forbidden: []`). No forbidden marker was added to any covered or login-imported file since (0 matches in the `a0e7a01..HEAD` diff of `lib/content.ts` and `lib/deck.ts`). Byte totals at HEAD are not re-measured; a re-measure is owed for the bytes, not for the forbid list.

Owner accepted item 3 on 2026-11-01. If the flake is shown to be a real failure, or a further run fails, the status becomes `gaps_found`.

## Accepted residuals, recorded and not hidden

- SEC-12 hardened, not closed (per-instance limiter, no per-address limit, one-hop trust assumption); SEC-04 replay window; SEC-02 CAPTCHA not wired for email and wallet (must stay off); MOB-04 WebGL2 probe not done; the doctor's three bounded POSTs; safe-area insets inert until a page opts into `viewport-fit=cover`.
- Hosted-project behaviour (`behavior_unverified` items 1 and 2) is not counted in the score.
- Untracked, outside the covered set and not in git at HEAD: `convex/_generated/aimee-57-01-PLAN.md` (a copy of the 57-01 plan inside `convex/_generated`). `git status` also shows untracked `.claude/` and `.vitest/`. None is a phase 57 artifact; it is recorded here for the owner to decide.
- Preflight `a147187` logged `note: tracked files are modified` (line 1686). The uncommitted files are listed under Method. Preflight `28e19a9` logged the same note (line 231).
- Owner note: `REQUIREMENTS.md:189` (AID-06) ends with "see aimee-57-VERIFICATION.md addendum". This record has no addendum section. The owner should decide whether the addendum is wanted or the pointer should be removed. Not edited here.

## Gaps Summary

**Code gaps: none.** Every code-level truth for PLAN 57-01 and 57-02 is present and wired at `a147187`. Code is unchanged since `28e19a9` (one `tools` string, `lib/content.ts:2057`). `e453dcc` changed one README sentence, and `a147187` changed only phase records. The uncommitted `app/globals.css` edit is CSS only and matches no auth markup.

**Why `human_needed` and not `passed`:** items 1 to 6 above are device, provider, owner or hosted-dashboard acts. AID-07 stays open for the owner. The `auth-phone.spec.ts:109` flake is accepted by the owner (owner_decisions, 2026-11-01); its root cause is not diagnosed. The login-route bytes at HEAD are not re-measured. No failure is confirmed as a regression, so the status is not `gaps_found`.

**Deferred:** none. Phase 34 is out of scope.

---

_Verified: 2026-11-01T08:38:27Z_
_Verifier: Claude (gsd-verifier)_
