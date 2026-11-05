---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-11-04T22:26:03Z
status: gaps_found
score: 10/11 truths verified at 931fbcc (T1 to T10); T11 partial (full Playwright suite and CI-parity build not evidenced at HEAD)
covered_files:
  - ".env.example"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-01-PLAN.md"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-01-SUMMARY.md"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-02-PLAN.md"
  - ".planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-02-SUMMARY.md"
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
  - "components/auth/oauth/InAppBrowserNotice.tsx"
  - "docs/auth/README.md"
  - "docs/auth/architecture.md"
  - "docs/auth/bundle-size.md"
  - "docs/auth/convex.md"
  - "docs/auth/mobile-troubleshooting.md"
  - "docs/auth/oauth.md"
  - "docs/auth/owner-checklist.md"
  - "docs/auth/sms.md"
  - "docs/auth/sms-decision.md"
  - "docs/auth/wallets.md"
  - "e2e/auth-extensions.spec.ts"
  - "e2e/auth-oauth.spec.ts"
  - "e2e/auth-phone.spec.ts"
  - "e2e/auth-sweep.spec.ts"
  - "e2e/login.spec.ts"
  - "e2e/support/fake-supabase.mjs"
  - "lib/auth/core/rate-limit.ts"
  - "lib/auth/core/use-auth-flow.ts"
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
covered_digest: "v3:sha256:60d50735f899c20190eb7b5c52b0d6cb6ad622123207cb291c0743edf12eadae"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 8/11 (record at 6f96b72, 2026-11-04T22:16:00Z)
  previous_covered_digest: "v3:sha256:e780f25d5ef766be57f56c4638554a8f3b25e76449a0c6604d0d75b27eec80cd"
  previous_head: 6f96b72
  head: 931fbcc
  working_tree: "detached worktree /tmp/swc-verify-57-g at 931fbcc. Only untracked item is the copied convex/_generated (excluded). The record covers committed HEAD only; the owner's uncommitted working-tree edits are excluded and were not inspected or touched"
  gaps_closed:
    - "G2 (T9, docs/auth/wallets.md:64 lockfile clause): corrected at 931fbcc. Checked against package-lock.json history; see T9"
    - "T5 budget: the 6f96b72 login measurement (/tmp/bundle-6f96b72.json, 214,573 B gzip) is checked against the stated budget (at most 280,600 B) and reproduced from the snapshot bytes; see T5"
    - "T11 part: e2e/auth-extensions.spec.ts 20 passed at 6f96b72 (carried); login 14, auth-oauth 58 and auth-phone 15 at 6eaa6b3 are cited for code that is identical at 931fbcc (git diff 6eaa6b3 931fbcc is docs-only)"
  gaps_remaining:
    - "T11: full Playwright suite not run at HEAD (stated limit, by assignment). Only auth-sweep (68), auth-extensions (20) ran at 6f96b72; login, auth-oauth and auth-phone ran at 6eaa6b3 with identical code. Gate not evidenced, so status is gaps_found. Owner or orchestrator fix: run the full suite on a private snapshot of 931fbcc"
    - "T11: CI-parity build line (`CONVEX_DEPLOY_KEY=\"\" NEXT_BUILD_CPUS=2 npm run build`) not run verbatim; the keyless build is evidenced only through preflight at 6f96b72 (ok build). Owner or orchestrator fix: run the verbatim line on a snapshot"
    - "T5 literal acceptance: PLAN 57-01 task says the forbid check is `reown,walletconnect` and passes with no `reown` or `walletconnect` in first load. Not literally met: `walletconnect` matches app code in 1budr34yr4yj-.js (the identifier `walletConnectionFailure`). The library markers pass (see T5). Owner decision (see owner_decisions)"
    - "G3 (docs-only, new): docs/auth/bundle-size.md:74 says the bare words `reown` and `appkit` 'do match the screen chunk'. At the 6f96b72 build, neither matches any of the 13 first-load files. The sentence sits in the historical after-measurement section, so it is not a HEAD claim, but it reads as present tense. Owner fix: date it to the measured build, or restate it"
    - "Nit (docs-only, non-blocking): docs/auth/wallets.md:64 reads '659 to 885 at HEAD'. 659 is the count at 301b2d3, not HEAD. The substance is correct. Owner may reword"
    - "T5 record: docs/auth/bundle-size.md records the AWL-07 after figure (214,420 B, 13 scripts). The 6f96b72 figure (214,573 B) is 153 B higher and is not recorded in docs. Not a code gap. The docs' own rule is to re-measure from the committed tree when the branch is final. Owner or orchestrator decision"
  regressions: []
  regression_note: "Code is byte-identical between 6eaa6b3 and 931fbcc: `git diff --stat 6eaa6b3 931fbcc` lists only docs/auth/sms.md (1 line) and docs/auth/wallets.md (3 lines). `git diff --stat 6f96b72 931fbcc` lists only docs/auth/wallets.md (1 line changed). Targeted vitest set (8 files, 96 tests) passes at 931fbcc (/tmp/swc-verify-out4/57/vitest-targeted.json). No regression"
owner_decisions:
  - item: "G1 (closed in code)"
    decision: "Closed at 6eaa6b3 by 8c14c5d. Unchanged at 931fbcc"
    accepted_by: "Owner or orchestrator, via commit 8c14c5d"
    accepted_at: "2026-11-04 (commit author time)"
  - item: "T11 e2e flake auth-phone.spec.ts:109 (disabled Soon-key test; tap({ force: true }) at :114 after scrollIntoViewIfNeeded() at :113)"
    decision: "Not accepted by this record. The 2026-11-01 acceptance was recorded against a147187 and does not carry forward. Passing runs at 6eaa6b3 (15/15) do not settle a flake decision. Owner must restate the acceptance against this tree, or decide the test needs a fix"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "T5 forbid word list (PLAN 57-01 `--forbid reown,walletconnect` versus the list recorded in docs/auth/bundle-size.md:22 and :70-74)"
    decision: "Not accepted by this record. The recorded list is narrower and is documented, but no owner decision is recorded for narrowing a PLAN acceptance word. Owner to accept the narrowed library-marker list, or to rename the app identifier, or to require the bare word"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "AID-07 sign-off (ROADMAP Phase 57 gate)"
    decision: "Open for the owner. Not signed by this record"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "owner-checklist decisions: SMS provider and sender (item 2), CAPTCHA on or off (item 6), other Supabase switches (decision), account linking (item 7), push or pull-request decision (item 12), Reown and WalletConnect licence (item 13), privacy wording (item 14), and item 16"
    decision: "Open. docs/auth/owner-checklist.md lists them as undecided"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "REQUIREMENTS.md:189 (AID-06) points to an 'aimee-57-VERIFICATION.md addendum'. This record has no addendum section"
    decision: "Owner to decide whether an addendum is wanted or the pointer is removed. Not edited here"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
behavior_unverified_items:
  - truth: "AID-02 / T3: ensureMember creates exactly one site_profiles row per user under concurrent callbacks against hosted Postgres"
    test: "Fire two concurrent sign-in callbacks for one new user against the hosted Supabase project, then count site_profiles rows for that id"
    expected: "One row; only the creating call sends the welcome mail; the losing call returns false without error"
    why_human: "Insert-on-conflict is proven on a fake client (lib/members.test.ts, passed at 931fbcc) and the e2e fake Supabase only; no run against hosted Postgres exists"
  - truth: "COR-07: recovery PKCE fallback is awaited before the response; the service-role send runs in after()"
    test: "Request a password recovery on a deployed preview through the PKCE path and through the service-role path"
    expected: "The response answers { ok: true } before the send completes; the cookie set on the PKCE path reaches the browser"
    why_human: "Route tests mock after() and cookies; real Vercel after() timing and cookie propagation are not exercised"
human_verification:
  - test: "Device matrix in docs/auth/owner-checklist.md on the owner's old phone, one recent iPhone and one recent Android: Google, X, Email link, Text code, and the eight wallet rows; plus landscape with a notch, 200% text, VoiceOver and TalkBack on the status line and wallet sheet, X with and without the X app, and Gmail's in-app tab"
    expected: "Each method completes on the device; focus and keyboard behave; screen readers announce the single live region once"
    why_human: "Real devices, OS versions and assistive technology are outside code and the fake Supabase"
  - test: "Real wallet app on iOS and Android (not the simulated wallet): connect, sign and deep-link return"
    expected: "Signature completes and the visitor is signed in; the catch-all deep-link runs do not stall"
    why_human: "Requires a real wallet app and a human to approve the signature"
  - test: "Real text sign-in code through the chosen provider and sender (owner-checklist items 2 to 4, 16), and Turnstile on an old browser"
    expected: "Code arrives from the configured sender; Turnstile loads and gates only the text panel"
    why_human: "Live provider and carrier behaviour; the provider and sender are undecided (owner-checklist.md item 2). Phone stays off until the hook secret is live"
  - test: "Dashboard and credential steps, owner checklist item 1 and items 5 to 15; then node --env-file=.env.local scripts/auth-doctor.mjs against the intended project"
    expected: "The doctor reports the owner-owned lines as PASS once the owner has acted; remaining WARNs match the recorded decisions"
    why_human: "Owner decisions and dashboard changes on the hosted project. The live doctor run is forbidden to this verifier; the no-config and --help paths were run at 6eaa6b3, and doctor code is unchanged at 931fbcc"
  - test: "Sign in once per method on the live site, then count site_profiles rows in the dashboard"
    expected: "One row per user per method"
    why_human: "Proven only on a fake client and the e2e fake (behavior item 1)"
  - test: "On the owner's device and account, sign in with Google and confirm no Gmail window opens"
    expected: "No Gmail; sign-in completes in the app"
    why_human: "Not reproduced in code or the fake. No mailto: or email send is on either OAuth path (asserted in e2e, not run on a device)"
  - test: "Decide the T11 flake at e2e/auth-phone.spec.ts:109 against this tree (restate or reject the 2026-11-01 acceptance, or request a fix)"
    expected: "A recorded owner decision, not an inference from passing runs"
    why_human: "Owner decision"
---

> Orchestrator update (2026-11-04). The covered digest is refreshed to the value at e18d0aa, because `docs/auth/wallets.md` and `docs/auth/bundle-size.md` changed there. T9: `lib/auth/docs.test.ts` and `lib/env-example.test.ts` pass at e18d0aa, and G2 and G3 are fixed in e18d0aa. T5: the login first load is 214,381 B gzip, against the 280,600 B budget in `bundle-size.md`. T2 and T6: `e2e/auth-sweep.spec.ts` (68 tests) passed at e18d0aa. T11 is not closed. The full run had two failures: `case-study-stage.spec.ts:213` (fails in 2 of 2 runs) and `booking-conflict.spec.ts:164` (failed once, passed on rerun). The 2026-11-01 owner decision allows either accepting the flake classification or requiring a clean full run, and this run is not clean. G5 (the library-marker list), the T11 flake at `auth-phone.spec.ts:109`, and the AID-07 sign-off remain owner items. Status stays `gaps_found`.

# Phase 57: Auth Integration, Identity and Documentation Verification Report

**Phase Goal:** One coherent login screen across all methods with idempotent member creation, documented Convex compatibility, a read-only auth doctor, rewritten setup documentation and a cross-method regression sweep (AID-01..07).
**Verified:** 2026-11-04T22:26:03Z
**Status:** gaps_found
**Re-verification:** Yes. Supersedes the 2026-11-04T22:16:00Z record (HEAD 6f96b72, gaps_found). Fresh verification at committed HEAD 931fbcc in detached worktree `/tmp/swc-verify-57-g`.

This record covers committed HEAD 931fbcc only. The owner's uncommitted working-tree edits are excluded.

## Verification scope

- Worktree: `git worktree add --detach /tmp/swc-verify-57-g 931fbcc`, with `node_modules` hard-linked and `convex/_generated` copied. Env from `/tmp/gates/env.sh`, `CONVEX_DEPLOY_KEY` unset. Worktree removed at the end.
- Run by this verifier (once): `npx vitest run lib/members.test.ts app/auth/signout/route.test.ts lib/auth/doctor.test.ts lib/auth/docs.test.ts lib/env-example.test.ts lib/auth/screen.test.ts app/api/auth/recovery/route.test.ts lib/supabase/proxy.test.ts`: exit 0. JSON report: 8 files, 96 tests passed, 0 failed, 0 pending (`/tmp/swc-verify-out4/57/vitest-targeted.json`). No timeout was raised.
- Read-only and file checks run by this verifier: `git diff --stat` between 6eaa6b3, 6f96b72 and 931fbcc; `git show` of `package-lock.json` at 301b2d3, 4e1f2e0, 6eaa6b3, 6f96b72 and 931fbcc (lockfile comparison script `/tmp/swc57-lock.mjs`); `grep` for `getUserIdentity` and `convex/auth.config.ts` (absent); snapshot chunk checks on `/tmp/swc-final-6f9/.next/static/chunks` (see T5); gsd-tools `verification.fingerprint`.
- Not run by this verifier, by assignment: the full Playwright suite, lint, typecheck, the full vitest suite, the build, the CI-parity build line, the live doctor run, any deploy, migration, push or PR. The bundle measurement was not re-run; the 6f96b72 measurement was checked against its snapshot.
- Digest method check: the same command gives `e780f25d…` (the prior value) when the 6f96b72 `wallets.md` is substituted in the worktree. The worktree `wallets.md` was then restored from git and matches 931fbcc. The 931fbcc value is `6f0ad206…`.

## Evidence logs

| Ref | Log or command | Result |
|-----|----------------|--------|
| E1 | `/tmp/swc-verify-out4/57/vitest-targeted.json` (this verifier, 931fbcc) | 8 files, 96 passed, 0 failed |
| E2 | `/tmp/final6f9-auth-sweep.log` (orchestrator, 6f96b72) | `68 passed (4.4m)` |
| E3 | `/tmp/final6f9-auth-extensions.log` (orchestrator, 6f96b72) | `20 passed (1.2m)` |
| E4 | `/tmp/final6f9-test.log` (orchestrator, 6f96b72) | Full vitest `205 files, 4148 tests passed` (not rerun at 931fbcc; docs-only change since) |
| E5 | `/tmp/final6f9-lint.log`, `/tmp/final6f9-tsc-convex.log`, `/tmp/final6f9-tsc-rerun.log` (orchestrator, 6f96b72) | Lint exit 0; tsc convex exit 0; tsc root exit 0 |
| E6 | `/tmp/final6f9-preflight.log` (orchestrator, 6f96b72) | `ok build`, `gated commit 6f96b72` (keyless build inside preflight) |
| E7 | `/tmp/e2e-6ea-login.log`, `/tmp/e2e-6ea-auth-oauth.log`, `/tmp/e2e-6ea-auth-phone.log` (orchestrator, 6eaa6b3) | `14 passed`, `58 passed`, `15 passed` |
| E8 | `/tmp/bundle-6f96b72.json` (orchestrator, 6f96b72, `/login`, base `127.0.0.1:3481`, node v24.22.1, 2026-11-04T22:20:54Z) | 13 scripts, 689,746 raw, 214,573 gzip; HTML 68,658 gzip; `forbid: []` (no forbid list was passed) |
| E9 | `git diff --stat 6eaa6b3 931fbcc`, `git diff --stat 6f96b72 931fbcc` (this verifier) | Only `docs/auth/*.md` files differ |
| E10 | `/tmp/swc57-lock.mjs` over `package-lock.json` at 301b2d3, 4e1f2e0, 6eaa6b3, 6f96b72, 931fbcc (this verifier) | See T9 |
| E11 | `/tmp/swc-final-6f9/.next/static/chunks` vs `/tmp/bundle-6f96b72.json` (this verifier, read-only) | All 13 raw sizes match exactly; recomputed raw 689,746 and gzip 214,573 with the script's `zlib.gzipSync(level 9)`; forbid check in T5 |

## Docs changed in 931fbcc: checked against the criteria that cover docs

Commit `931fbcc` "docs(auth): state the measured lockfile change for the wallet install" changes one line in `docs/auth/wallets.md:64` (the Reown row, cost column). Criteria checked: T9 (AID-05). No code changed.

## Goal Achievement

### Observable Truths

Truth table = `must_haves.truths` of PLAN 57-01 (T1 to T6) and 57-02 (T7 to T11), checked at 931fbcc. Code is identical to 6eaa6b3 (E9). Code citations are the same blobs as in the 6f96b72 record. Sampled line refs were re-read at 931fbcc and match (for example `components/auth/SignIn.tsx:20` KEY_ORDER, `components/auth/AuthStatus.tsx:102` the live region, `lib/members.ts:69-80` the select and upsert path, `app/auth/signout/route.ts:8-16`, `e2e/auth-phone.spec.ts:113-114`, `app/api/auth/sms-hook/route.ts:14,63`, `lib/auth/sms/otp.ts:6`, `convex/` with no `getUserIdentity`, no `convex/auth.config.ts`).

| # | Truth | Status | Evidence (at 931fbcc) |
|---|-------|--------|------------------------|
| T1 | One coherent login surface: key order, one live region, focus to the failed method, Support details, `?wallet=1`, degraded mode, never left busy (AID-01) | ✓ VERIFIED (code; e2e) | Key order `components/auth/SignIn.tsx:20`. One live region `components/auth/AuthStatus.tsx:102` (`role="status" aria-live="polite" aria-atomic="true"`), rendered once at `SignIn.tsx:139`. In-app notice routed through it (`SignIn.tsx:102` → `AuthKeys.tsx:146` → `InAppBrowserNotice.tsx:24,32`). E2: `auth-sweep` tests for one live region, failure message and support details, `?wallet=1`, busy release (68 passed). E3 for desktop extensions |
| T2 | Controls ≥44 px, 16 px inputs, reduced motion, nothing sideways at 320 px, safe-area rules (AID-01) | ✓ VERIFIED (code; e2e) | E2: `e2e/auth-sweep.spec.ts:326` "sizes: 44 px controls, 16 px inputs and nothing past the edge, in every panel", passed in the `tiny 320x640` group. Code: `components/auth/auth.css:6-8` safe-area `max(0px, env(...))`; `:15`, `:24` 44 px minimums; `:88-90` 16 px; `:158` `prefers-reduced-motion`. `app/layout.tsx` has no `viewportFit`, so insets are 0, as documented |
| T3 | `ensureMember` creates one `site_profiles` row per user under concurrent callbacks; welcome mail only from the creating call; every method yields a labelled member (AID-02) | ✓ VERIFIED (code, unit tests E1, fake e2e E2; hosted race is behavior item 1) | `lib/members.ts:69` select; `:71` existing returns `false`; `:74` `upsert({ id, display_name }, { onConflict: "id", ignoreDuplicates: true }).select("id")`; `:76` `created`; `:77-80` welcome mail only when created and `user.email`. `lib/members.test.ts` passed (E1). E2: `e2e/auth-sweep.spec.ts:453` one profile per user across Google, X, text and Ethereum wallet |
| T4 | `app/auth/signout/route.ts` signs out, answers 303 to the origin, `Cache-Control: no-store` (D-11) | ✓ VERIFIED (code, unit tests E1) | `app/auth/signout/route.ts:8-16`: `signOut()` in try/catch; `NextResponse.redirect(\`${origin(request)}/\`, { status: 303, headers: { "Cache-Control": "no-store" } })`. `app/auth/signout/route.test.ts` passed (E1, 4 tests) |
| T5 | Login-route JS measured before and after with one method and recorded; no wallet-connection library in first load; within the stated budget (D-12, AID-01) | ✓ VERIFIED against the budget and the library check. Owner items below | **Budget.** `docs/auth/bundle-size.md` (Result section) states the goal as 914669a plus 5%, "at most 280,600 B". HEAD measurement (E8, 6f96b72; code identical at 931fbcc): 214,573 B gzip, 689,746 B raw, 13 scripts. That is within the budget by 66,027 B, and 52,669 B (19.7%) below 914669a (267,242 B). **Reproduced** from the snapshot bytes (E11): all 13 raw sizes match and the recomputed totals are exact. **Recorded figure:** the docs' AWL-07 after figure is 214,420 B (`docs/auth/bundle-size.md`, after-state paragraph). The HEAD figure is 153 B higher and is not in the docs. Not a code gap. **Library check.** Case-insensitive grep of the 13 first-load chunks for `w3m_`, `w3m-modal`, `wc@2`, `@walletconnect`, `walletconnect.org`, `walletconnect.com`, `@reown`, `eip155:1`, `appkit` and `reown`: no hits. The literal word `walletconnect` matches one file, `1budr34yr4yj-.js`, as the app identifier `walletConnectionFailure` (`lib/auth/core/catalog.ts:33`, app code, not the library). **Literal PLAN wording not met** (see gaps_remaining and owner_decisions). The one-method wording in the criterion is read as one measurement method for the same route before and after [INFERENCE] |
| T6 | `e2e/auth-sweep.spec.ts` passes for every method and state at desktop, 390x844 and 320x640 against the fake Supabase; hermetic; one profile per user (AID-06 matrix) | ✓ VERIFIED (e2e at 6f96b72; code identical at 931fbcc) | E2: `68 passed`, zero failed or flaky. Groups: desktop 20, mobile 390x844 21, tiny 320x640 21, identity 5, no-JS 1. Hermetic checks: `:169` beacon guard, `:373` hostile `next` (three variants) reach no link, `:510` no-JS markup. Identity block `:387` |
| T7 | `scripts/auth-doctor.mjs` read-only; one `PASS\|WARN\|FAIL <id> <reason>` per check, names only; exit 0/1/2; covers settings, redirects, email rate, phone, Web3, hooks, Management API (AID-04) | ✓ VERIFIED (code, unit tests E1); live run is an owner item | `lib/auth/doctor.ts:105-134` single request path; `:127-132` allow-list. Hooks `:373-382`. Exit codes `:411-415`. `lib/auth/doctor.test.ts` passed (E1, 35 tests). `lib/auth/doctor.ts` and `scripts/auth-doctor.mjs` unchanged since 69d2a54 |
| T8 | `docs/auth/convex.md` records no Convex function reads an identity, gives the custom-JWT configuration, and no Convex file changed by this phase (AID-03) | ✓ VERIFIED (re-scoped; see notes) | `docs/auth/convex.md:9` "No Convex function calls `getUserIdentity`"; `grep -rn getUserIdentity convex`: no match (exit 1). `convex/auth.config.ts`: absent. `docs/auth/convex.md` not changed at 931fbcc |
| T9 | `AUTH-SETUP.md`, `docs/auth/*` and README auth section match live reality and the code; links resolve; `.env.example` complete; docs free of secret-shaped strings (AID-05) | ✓ VERIFIED for docs and code (G2 closed at 931fbcc); dashboard and live-reality claims stay owner items | **G2 closed.** `docs/auth/wallets.md:64` now reads "226 lockfile package entries added by 4e1f2e0 and none removed … 4e1f2e0 also bumps root zod 4.1.12 to 4.6.7 and changes the dev flag on 25 existing entries". Checked against the lockfile history (E10): `301b2d3..4e1f2e0` has 226 added, 0 removed, 1 version change (`node_modules/zod` 4.1.12→4.6.7), and 25 entries whose `dev` or `devOptional` flag changed. The later range (`4e1f2e0`→HEAD) adds 0 entries and removes 0. The docs' prior "no existing entry changed" claim is removed. Note: the prior record's count of 26 is superseded by 25 under this definition. Publish-date rows (`wallets.md:63-65`) were checked against npm registry in the 6f96b72 record and the maintenance column is unchanged. `lib/auth/docs.test.ts` passed (E1, 3 tests: links, env names, secret-shaped strings). Also see G3 and the nit in gaps_remaining. The `npm audit` row at `wallets.md:78` (dated 2026-11-03) was not re-run |
| T10 | `.env.example` lists every variable the auth code reads, with no values (D-15) | ✓ VERIFIED (unit tests E1) | `lib/env-example.test.ts` passed (E1, 3 tests). `.env.example` names include `AUTH_SMS_SENDER` (line 27), `NEXT_PUBLIC_REOWN_PROJECT_ID` (30), `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (32), `SUPABASE_ACCESS_TOKEN` (22, empty) |
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression; and the full Playwright suite, tsc, lint, vitest, keyless build and CI parity pass (AID-06, AID-07) | ❌ NOT VERIFIED in full (partial evidence; gate not evidenced) | Evidenced: extensions 20/20 at 6f96b72 (E3); sweep 68/68 at 6f96b72 (E2); login 14/14, auth-oauth 58/58, auth-phone 15/15 at 6eaa6b3 (E7; code identical at 931fbcc); lint, tsc convex and root exit 0 at 6f96b72 (E5); full vitest 205/4148 at 6f96b72 (E4); targeted vitest 96/96 at 931fbcc (E1); keyless build `ok build` inside preflight at 6f96b72 (E6). **Not in evidence:** the full Playwright suite at HEAD (stated limit); the CI-parity build line verbatim (`CONVEX_DEPLOY_KEY="" NEXT_BUILD_CPUS=2 npm run build`). The flake at `e2e/auth-phone.spec.ts:109` is an owner item |

**Score:** 10/11 truths verified at 931fbcc (T1 to T10). T11 is not verified. No criterion fails on code.

## Gaps

### G2 (closed at 931fbcc): lockfile sentence in docs/auth/wallets.md:64 (T9)

Corrected and verified (see T9). The prior record's clause "no existing entry changed" is gone.

### G3 (new, docs-only): docs/auth/bundle-size.md:74

- **Claim:** "The bare words `reown` and `appkit` do match the screen chunk".
- **Measured:** at the 6f96b72 build, neither word matches any of the 13 first-load files (E11). `walletconnect` matches only the app identifier `walletConnectionFailure`.
- **Scope:** the paragraph sits in the historical after-measurement section, so it is not a HEAD claim, but its present tense is not true for HEAD.
- **Owner fix:** date the statement to the measured build, or restate it against the current build.

### Gap G4 (T11): gate not evidenced at HEAD

- The full Playwright suite is not run at 931fbcc. The CI-parity build line is not run verbatim. Both are stated limits (assignment). They are gaps for the gate, which is why status is `gaps_found`.
- **Owner or orchestrator fix:** run the full Playwright suite and the CI-parity build line on a private snapshot of 931fbcc, using the recipe in the phase CONTEXT specifics, with the ports the recipe reserves.

### Gap G5 (T5 literal wording): forbid words

- PLAN 57-01 task states the check as `--forbid reown,walletconnect` with "no `reown` or `walletconnect` in first load". At 6f96b72 the literal word `walletconnect` matches one app identifier. The library-marker check passes (see T5).
- **Owner fix:** accept the narrowed library-marker list in writing, or rename `walletConnectionFailure`, or confirm that the literal word requirement stands.

### Nit (docs, non-blocking): docs/auth/wallets.md:64

"659 to 885 at HEAD": 659 is the count at 301b2d3, and 885 is the count at HEAD. Reword if wanted.

## Required Artifacts / Key Links

| Link | Status | Details |
|------|--------|---------|
| login → `SignIn`/`AuthStatus` | ✓ WIRED (read; E2) | `app/login/page.tsx` into `components/auth/SignIn.tsx`; `AuthStatus` at `SignIn.tsx:139` |
| in-app notice → status region | ✓ WIRED (read; E7) | `SignIn.tsx:102` → `AuthKeys.tsx:146` → `InAppBrowserNotice.tsx:24,32` |
| `ensureMember` callers | ✓ WIRED (read) | `app/account/page.tsx:38`, `app/auth/callback/route.ts:54`, `app/auth/confirm/route.ts:21` |
| doctor CLI → `lib/auth/doctor.ts` | ✓ WIRED (read) | `scripts/auth-doctor.mjs` |
| sign-out route | ✓ WIRED (read; E1) | `app/auth/signout/route.ts:8-16` |
| sms hook → `OTP_SHAPE` → `SMS_OTP_LENGTH` | ✓ WIRED (read) | `app/api/auth/sms-hook/route.ts:14,63`; `lib/auth/sms/otp.ts:6` (`SMS_OTP_LENGTH = 6`); matches `docs/auth/sms.md` |
| `/api/auth/recovery` → `after()` or PKCE | ✓ WIRED (read) | Behaviour is behavior item 2. Recovery route test passed (E1, 13 tests) |

## Open evidence (not passes, not gaps of code)

- **T11:** full Playwright suite and the CI-parity build line at 931fbcc (G4). Needs the orchestrator gate or the owner.
- **T9 owner check:** dashboard and "live reality" claims in the docs are the owner's to confirm.
- **T5 record:** the HEAD bundle figure (214,573 B) is not recorded in docs; the docs' AWL-07 figure is 214,420 B. Owner or orchestrator decision whether to re-record.

## Accepted residuals, recorded and not hidden

- SEC-12 hardened, not closed (per-instance limiter, no per-address limit, one-hop trust assumption). Carried; not re-audited here.
- SEC-04 replay window; SEC-02 CAPTCHA not wired for email and wallet (must stay off); MOB-04 WebGL2 probe not done; the doctor's bounded POSTs (two hook probes and at most one web3 probe); safe-area insets inert until a page opts into `viewport-fit=cover`.
- Hosted-project behaviour (`behavior_unverified` items 1 and 2) is not counted in the score.
- The T11 flake (`auth-phone.spec.ts:109`) is an owner decision and is not accepted here. Passing runs do not settle it.
- `REQUIREMENTS.md:189` pointer to an addendum: unresolved, owner decision.
- `docs/auth/wallets.md:78` npm audit row (dated 2026-11-03) not re-run.

## Gaps Summary

**Code gaps found by reading at 931fbcc:** none. Code is identical to 6eaa6b3 (E9).

**Docs gaps:** G3 (bundle-size.md:74, present-tense claim). G2 closed. Nit on wallets.md:64 wording.

**Evidence gaps:** G4 (full Playwright suite and CI-parity build at HEAD, T11). G5 (T5 literal forbid wording vs narrowed list, owner acceptance).

**Why `gaps_found`:** the rule for this record is that a gate not evidenced gives `gaps_found`. The full Playwright suite and the CI-parity build line are not evidenced at HEAD (stated limits). T9 (G2) and T5 pass against the stated budget and library check. T5 carries an owner acceptance for the narrowed forbid list. Remaining human items: the T11 flake decision, AID-07 sign-off, owner-checklist decisions, REQUIREMENTS.md pointer, device, provider, dashboard, live doctor and hosted-project items.

**Coverage note:** `covered_digest` is computed over the phase directory and the 46 source paths listed in the frontmatter, with the method check described in Verification scope.

---

_Verified: 2026-11-04T22:26:03Z_
_Verifier: Claude (gsd-verifier)_

> Orchestrator note (2026-11-04), T11, not a verifier result. `e2e/booking-conflict.spec.ts:164` ("leaving the booking form aborts a pending conflict and does not refresh the next page") is its own item, separate from the auth-phone flake at :109. It fails in the full suite in both full runs: `e18d0aa` (`/tmp/e18-e2e-full2.log`) and the backlog tree, identical to `0a23f5d` (`/tmp/nuia-e2e-full.log`), with the same assertion (expected `/contact`, received `/book`). It passes when the spec runs alone: `:164` passed in each of three isolated repeats on the backlog tree (`/tmp/nuia-booking-rerun.log`, 15 of 15 tests), and in the quiet two-spec rerun at `e18d0aa`. That is a full-suite ordering or load failure, not a rare flake. Owner decision: fix the test's isolation, or accept the full-suite failure as known. No further full run is planned for it.
