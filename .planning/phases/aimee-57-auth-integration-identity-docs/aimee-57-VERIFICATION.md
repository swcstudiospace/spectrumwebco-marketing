---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-11-10T18:56:49Z
status: gaps_found
score: 10/11 truths verified at a0104f6 (T1 to T10, by code, unit tests at HEAD and carried e2e evidence); T11 not verified (full Playwright suite and verbatim CI-parity build not evidenced at HEAD)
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
covered_digest: "v3:sha256:f71b5ae828d76e3837b3dc4d5e188d87e76af565abada292191b2b3bebca37c5"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 10/11 (record at 931fbcc, 2026-11-04T22:26:03Z)
  previous_covered_digest: "v3:sha256:60d50735f899c20190eb7b5c52b0d6cb6ad622123207cb291c0743edf12eadae"
  previous_head: 931fbcc
  head: a0104f69023c494b88b23cdc3d4349f1faa12509
  working_tree: "clean for this phase's paths at a0104f6 (git status shows only other phases' VERIFICATION.md files, which this record does not touch)"
  gaps_closed:
    - "G2 (wallets.md:64 lockfile clause): still correct at a0104f6; package-lock.json and package.json are unchanged between 931fbcc and a0104f6"
    - "G3 (bundle-size.md present-tense 'reown/appkit do match the screen chunk'): rewritten at a0104f6 as a dated statement about the 8e74a2a CI-parity build"
    - "Nit (wallets.md:64 '659 to 885 at HEAD'): reworded at a0104f6 to name 301b2d3, 4e1f2e0 and HEAD separately; the 226-entry delta is unchanged"
  gaps_remaining:
    - "G1 (T11): full Playwright suite not run at a0104f6. The only full run (397 of 397) predates the merge"
    - "G2 (T11): verbatim CI-parity build line not run at a0104f6. The keyless build inside preflight is the only HEAD build evidence"
    - "G3 (T5): login-route JavaScript not re-measured at a0104f6; last measurement is 6f96b72 (214,573 B gzip, budget 280,600 B)"
    - "T5 literal forbid wording: owner acceptance still open (see owner_decisions)"
  regressions: []
  regression_note: "Phase-57 implementation files are unchanged between 931fbcc and a0104f6 (components/auth, app/login, app/auth, proxy.ts, lib/members.ts, lib/supabase, lib/auth/doctor.ts, scripts/auth-doctor.mjs; app/api/auth/recovery/route.ts). Covered files that changed at the merge are lint-only (`must()` wrappers in e2e specs, lib/auth/core/rate-limit.ts, lib/auth/docs.test.ts, lib/env-example.test.ts, app/api/auth/recovery/route.test.ts, lib/rigs/meta.ts), two doc wording edits (bundle-size.md, wallets.md), .env.example (two blank entries, AUDIT_BASE and AUDIT_CONTROL_CSS), and app/globals.css (homepage chapter and spine rules, not on /login). None changes a value the phase tests assert. The merge also changed convex/ (tavus, meetings, sms, schema, generated API); none of those files was changed by phase 57, and getUserIdentity is still absent from convex/."
owner_decisions:
  - item: "T5 forbid word list (PLAN 57-01 `--forbid reown,walletconnect` versus the narrowed library-marker list in docs/auth/bundle-size.md)"
    decision: "Open. The app identifier `walletConnectionFailure` in the first-load chunk makes the literal word `walletconnect` match app code. Owner to accept the narrowed list, rename the identifier, or require the bare word"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "T11 e2e flake auth-phone.spec.ts:109 (disabled Soon-key test; tap({ force: true }) at :114 after scrollIntoViewIfNeeded() at :113)"
    decision: "Not accepted by this record. The 2026-11-01 acceptance was against a147187 and does not carry forward. Owner must restate it against this tree or decide the test needs a fix"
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
    why_human: "Insert-on-conflict is proven on a fake client (lib/members.test.ts, passed in the 4469/4469 preflight run at a0104f6) and the e2e fake Supabase only; no run against hosted Postgres exists"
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
  - test: "Live checks in owner-checklist.md: magic link arrives and lands on /account; Google and X round trip; a wallet sign-in; a text code after enablement; `npm run auth:doctor` against the live project (read-only)"
    expected: "Each completes; doctor exits 0 or lists only WARNs the owner accepts"
    why_human: "Live provider, dashboard and project state; not run by this verifier"
  - test: "Behavior items 1 and 2 above (hosted concurrent callback; recovery on a deployed preview)"
    expected: "As stated in behavior_unverified_items"
    why_human: "Hosted and deployed behaviour"
---

# Phase 57: Auth Integration, Identity and Documentation Verification Report

**Phase Goal:** One coherent login screen across all methods with idempotent member creation, documented Convex compatibility, a read-only auth doctor, rewritten setup documentation and a cross-method regression sweep
**Verified:** 2026-11-10T18:56:49Z
**Verified against:** a0104f69023c494b88b23cdc3d4349f1faa12509 (merge of upstream into feat/mob-closeout-2; working tree clean for this phase)
**Status:** gaps_found
**Re-verification:** Yes, after the prior record at 931fbcc (gaps_found, 10/11)

## Method

- Read-only. No build, test, lint or deploy was run by this verifier, by assignment. Whole-tree results at a0104f6 are the orchestrator's preflight run: `env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs` passed lint, Convex typecheck, Vitest 4469 of 4469, and the keyless Next build (298 pages; two pre-existing `lib/blog.ts:149` tracing warnings). Those are orchestrator-supplied, not reproduced here.
- Static checks run by this verifier at a0104f6: `git diff --name-only 931fbcc a0104f6` against each covered file; line references re-read from HEAD; `rg getUserIdentity convex` (no match); `convex/auth.config.ts` (absent); `git diff --quiet` on the phase implementation paths (no change since 931fbcc); `package.json` and `package-lock.json` (no change since 931fbcc); `lib/must.ts` (unchanged).
- Digest: `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-57-auth-integration-identity-docs <50 covered files>` gives `v3:sha256:f71b5ae828d76e3837b3dc4d5e188d87e76af565abada292191b2b3bebca37c5`.
- Not evidenced at a0104f6: the full Playwright suite (the only full run, 397 of 397, was made before the merge), the verbatim CI-parity build line, and a bundle measurement of `/login`.

## Goal Achievement

### Observable Truths

| #   | Truth | Status at a0104f6 | Evidence |
| --- | ----- | ----------------- | -------- |
| T1 | One coherent login surface: key order, one live region, focus to the failed method, Support details, `?wallet=1`, degraded mode, never left busy (AID-01) | ✓ VERIFIED (code at HEAD; e2e carried from 6f96b72, re-run is G1) | Key order `components/auth/SignIn.tsx:20`. One live region `components/auth/AuthStatus.tsx:102` (`role="status" aria-live="polite" aria-atomic="true"`), rendered once at `SignIn.tsx:139`. `auth-sweep` 68 passed at 6f96b72; `auth-extensions` 20 passed at 6f96b72; the phase-57 components and login route are byte-identical since 931fbcc |
| T2 | Controls ≥44 px, 16 px inputs, reduced motion, nothing sideways at 320 px, safe-area rules (AID-01) | ✓ VERIFIED (code at HEAD; e2e carried, re-run is G1) | `components/auth/auth.css:6-8` safe-area `max(0px, env(...))`; `:15`, `:24`, `:180` 44 px minimums; `:88-90` 16 px; `:158` `prefers-reduced-motion`. `app/layout.tsx` has no `viewportFit`, so insets are 0, as documented. `e2e/auth-sweep.spec.ts:326` sizes test carried from 6f96b72. `app/globals.css` changed at the merge for homepage chapter and spine rules only; no `/login` selector changed |
| T3 | `ensureMember` creates one `site_profiles` row per user under concurrent callbacks; welcome mail only from the creating call; every method yields a labelled member (AID-02) | ✓ VERIFIED (code and unit tests at HEAD; hosted race is behavior item 1) | `lib/members.ts:69` select; `:71` existing returns `false`; `:74` `upsert({ id, display_name }, { onConflict: "id", ignoreDuplicates: true }).select("id")`; `:76` `created`; `:77-80` welcome mail only when created and `user.email`. `lib/members.test.ts` in the 4469/4469 preflight run at a0104f6. `lib/members.ts` unchanged since 931fbcc |
| T4 | `app/auth/signout/route.ts` signs out, answers 303 to the origin, `Cache-Control: no-store` (D-11) | ✓ VERIFIED (code and unit tests at HEAD) | `app/auth/signout/route.ts:9-16`: `signOut()` in try/catch; `NextResponse.redirect(\`${origin(request)}/\`, { status: 303, headers: { "Cache-Control": "no-store" } })`. `app/auth/signout/route.test.ts` in the preflight run |
| T5 | Login-route JS measured before and after with one method and recorded; no wallet-connection library in first load; within the stated budget (D-12, AID-01) | ⚠️ Within budget at the last measurement; HEAD not re-measured (G3); literal forbid wording is an owner item | Budget `docs/auth/bundle-size.md`: at most 280,600 B. Last measurement 6f96b72 (E8): 214,573 B gzip, 689,746 B raw, 13 scripts; reproduced from snapshot bytes (E11) in the prior record. Docs' AWL-07 after figure 214,420 B (`docs/auth/bundle-size.md`, first-load section, now dated to the 8e74a2a CI-parity build at 214,381 B). Library markers absent from the first load per the same record. Inputs changed at a0104f6 only by `must()` wrappers in server-side code and `lib/rigs/meta.ts` (not on `/login`); margin to budget is 66,027 B. [INFERENCE] the budget holds at HEAD; not measured |
| T6 | `e2e/auth-sweep.spec.ts` passes for every method and state at desktop, 390x844 and 320x640 against the fake Supabase; hermetic; one profile per user (AID-06 matrix) | ✓ VERIFIED (e2e carried from 6f96b72; code identical except `must()` wrappers; re-run is G1) | E2: `68 passed`, zero failed or flaky. Groups: desktop 20, mobile 390x844 21, tiny 320x640 21, identity 5, no-JS 1. Hermetic checks `:169` beacon guard, `:373` hostile `next`, `:510` no-JS markup. Identity block `:387`. `:453` one profile per user across Google, X, text and Ethereum wallet |
| T7 | `scripts/auth-doctor.mjs` read-only; one `PASS\|WARN\|FAIL <id> <reason>` per check, names only; exit 0/1/2; covers settings, redirects, email rate, phone, Web3, hooks, Management API (AID-04) | ✓ VERIFIED (code and unit tests at HEAD; live run is an owner item) | `lib/auth/doctor.ts:373-382` hook probe (unsigned; 401 is the only healthy answer). `:411-415` exit codes (2 when `config.env` fails, 1 on FAIL or strict WARN, else 0). `lib/auth/doctor.test.ts` in the preflight run. `lib/auth/doctor.ts` and `scripts/auth-doctor.mjs` unchanged since 69d2a54 |
| T8 | `docs/auth/convex.md` records no Convex function reads an identity, gives the custom-JWT configuration, and no Convex file changed by this phase (AID-03) | ✓ VERIFIED (re-scoped; see notes) | `docs/auth/convex.md:9` "No Convex function calls `getUserIdentity`". `rg getUserIdentity convex`: no match at a0104f6. `convex/auth.config.ts`: absent. The Convex files changed by the merge (`convex/meetings.ts`, `convex/sms.ts`, `convex/voice.ts`, `convex/schema.ts`, `convex/_generated/*`, `convex/lib/*`) are outside phase 57 scope; none of them is in phase 57's covered list |
| T9 | `AUTH-SETUP.md`, `docs/auth/*` and README auth section match live reality and the code; links resolve; `.env.example` complete; docs free of secret-shaped strings (AID-05) | ✓ VERIFIED for docs and code at HEAD (G2 closed; G3 closed); dashboard and live-reality claims stay owner items | `lib/auth/docs.test.ts` in the preflight run (links resolve, env names, no secret-shaped text). `docs/auth/wallets.md:64`: "226 lockfile package entries added by 4e1f2e0 and none removed". The 226 delta re-checked: `package-lock.json` unchanged since 931fbcc, so the relative count holds at HEAD. Absolute figures in that row use the earlier counting method and were not re-run. `docs/auth/bundle-size.md:74` now reads "At the 8e74a2a CI-parity build (13 first-load scripts, 214,381 B gzip, checked 2026-11-04) …" |
| T10 | `.env.example` lists every variable the auth code reads, with no values (D-15) | ✓ VERIFIED (unit tests at HEAD) | `lib/env-example.test.ts` in the preflight run. `.env.example` names: `SUPABASE_ACCESS_TOKEN` (line 22, empty), `AUTH_SMS_SENDER` (27), `NEXT_PUBLIC_REOWN_PROJECT_ID` (30), `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (32). Merge added blank `AUDIT_BASE` and `AUDIT_CONTROL_CSS` (lines 117-118); the valued-line allowlist is unaffected |
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression; and the full Playwright suite, tsc, lint, vitest, keyless build and CI parity pass (AID-06, AID-07) | ❌ NOT VERIFIED at a0104f6 (gate not evidenced) | At a0104f6, from the orchestrator's preflight: lint, Convex typecheck, Vitest 4469/4469, keyless Next build all pass. The keyless build is the only build evidence at HEAD. The full Playwright suite was run once, 397 of 397, before the merge; that run does not cover a0104f6. The verbatim CI-parity line (`CONVEX_DEPLOY_KEY="" NEXT_BUILD_CPUS=2 npm run build`) is not evidenced at HEAD. The auth e2e spot results (auth-sweep 68, auth-extensions 20, login 14, auth-oauth 58, auth-phone 15) are from 6f96b72 and 6eaa6b3 |

**Score:** 10/11 truths verified at a0104f6 (T1 to T10). T1, T2 and T6 e2e legs are carried from 6f96b72 and are re-run in G1. T11 is not verified. No criterion fails on code.

## Gaps

### G1 (T11, evidence): full Playwright suite not run at a0104f6

The only full Playwright run (397 of 397, including `e2e/booking-conflict.spec.ts:164` and `e2e/case-study-stage.spec.ts:213`) predates the merge. The merge changed 234 files, including `app/globals.css` and `lib/rigs/*`. Required: run the full suite once on a0104f6 and record the count. The phase-57 specs (auth-sweep 68, auth-extensions 20, login 14, auth-oauth 58, auth-phone 15) must be green there. Owner or orchestrator fix.

### G2 (T11, evidence): verbatim CI-parity build not run at a0104f6

The keyless build inside preflight is evidence of a keyless build, not of the CI line. Required: run `CONVEX_DEPLOY_KEY="" NEXT_BUILD_CPUS=2 npm run build` on a0104f6 and record exit 0. Owner or orchestrator fix.

### G3 (T5, evidence): login-route JavaScript not re-measured at a0104f6

The budget check uses 6f96b72 (214,573 B gzip, budget 280,600 B). The code on `/login` is not changed by the phase since then, but the merge changed shared modules. Required: re-measure `/login` from the a0104f6 build, record the figure in `docs/auth/bundle-size.md`, and confirm it stays within 280,600 B. A figure above the budget would be a FAIL. Owner or orchestrator fix.

### T5 owner item (not a code gap): forbid word list

PLAN 57-01 asked for `--forbid reown,walletconnect`. The first-load chunk contains the identifier `walletConnectionFailure`, so the bare word `walletconnect` matches app code. The library markers pass. Owner to accept the narrowed list, rename the identifier, or require the bare word.

### Closed since 931fbcc

- G2 (wallets.md:64 lockfile clause): still correct at a0104f6.
- G3 (bundle-size.md:74 present-tense claim about `reown` and `appkit`): reworded at a0104f6 as a dated statement about the 8e74a2a build.
- Nit (wallets.md:64 "659 to 885 at HEAD"): reworded at a0104f6 to name 301b2d3, 4e1f2e0 and HEAD separately.

### Open with the owner (not closed by this record)

- T11 flake `auth-phone.spec.ts:109`: the 2026-11-01 acceptance was against a147187 and does not carry forward.
- AID-07 sign-off, owner-checklist decisions, and the REQUIREMENTS.md:189 addendum pointer.

## Required Artifacts / Key Links

Phase artifacts exist and are wired at a0104f6 as in the truth table: `components/auth/SignIn.tsx` renders `AuthKeys`, `AuthStatus` and the in-app notice; `lib/members.ts` is called from the auth callback; `app/auth/signout/route.ts` answers 303 with `no-store`; `lib/auth/doctor.ts` is driven by `scripts/auth-doctor.mjs`; `lib/auth/docs.test.ts` and `lib/env-example.test.ts` guard the docs and `.env.example`.

## Anti-Patterns

No new stub, placeholder or TODO was introduced by phase 57 (no phase-57 implementation file changed since 931fbcc). The merge's `must()` wrappers are behaviour-preserving. A debt-marker rescan at a0104f6 was not run by this verifier.

## Human Verification Required

See the frontmatter `human_verification` and `behavior_unverified_items`. All remain open: device matrix, real wallet app, live provider and dashboard checks, live doctor run, and the two hosted-project behaviours. Nothing in this record marks them passed.

## Gaps Summary

**Code gaps found by reading at a0104f6:** none.

**Evidence gaps:** G1 (full Playwright suite at HEAD), G2 (verbatim CI-parity build at HEAD), G3 (`/login` re-measure at HEAD).

**Owner decisions open:** T5 forbid wording, T11 flake acceptance, AID-07 sign-off, owner checklist, REQUIREMENTS.md pointer.

**Why `gaps_found`:** the phase acceptance includes the full Playwright suite and the CI-parity build, and neither is evidenced at a0104f6. No truth fails, so the status is not a code failure. The gaps are automated and can be closed by running the gate on a0104f6. Human and owner gates are listed above and are not marked passed.

---

_Verified: 2026-11-10T18:56:49Z_
_Verifier: Claude (gsd-verifier)_
