---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-11-18T12:52:22Z
status: human_needed
score: "11/12 truths verified at bb70a9a (T1-T11; T11 by a local CI-parity run on Node 24.22.3); T12 present and wired, behaviour unverified (live keepalive, owner). No truth fails on code"
covered_files:
  - ".env.example"
  - ".planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs/aimee-57-01-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs/aimee-57-01-SUMMARY.md"
  - ".planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs/aimee-57-02-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs/aimee-57-02-SUMMARY.md"
  - "AUTH-SETUP.md"
  - "README.md"
  - "app/api/auth/recovery/route.test.ts"
  - "app/api/auth/recovery/route.ts"
  - "app/auth/member/route.test.ts"
  - "app/auth/member/route.ts"
  - "app/auth/signout/route.test.ts"
  - "app/auth/signout/route.ts"
  - "app/globals.css"
  - "app/login/page.tsx"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/AuthStatus.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/auth.css"
  - "components/auth/oauth/InAppBrowserNotice.tsx"
  - "components/auth/phone/PhonePanel.tsx"
  - "components/auth/wallet/WalletPicker.tsx"
  - "docs/auth/README.md"
  - "docs/auth/architecture.md"
  - "docs/auth/bundle-size.md"
  - "docs/auth/convex.md"
  - "docs/auth/mobile-troubleshooting.md"
  - "docs/auth/oauth.md"
  - "docs/auth/owner-checklist.md"
  - "docs/auth/sms-decision.md"
  - "docs/auth/sms.md"
  - "docs/auth/wallets.md"
  - "e2e/auth-extensions.spec.ts"
  - "e2e/auth-oauth.spec.ts"
  - "e2e/auth-phone.spec.ts"
  - "e2e/auth-sweep.spec.ts"
  - "e2e/login.spec.ts"
  - "e2e/support/fake-supabase.mjs"
  - "lib/auth/core/rate-limit.ts"
  - "lib/auth/core/record-member.test.ts"
  - "lib/auth/core/record-member.ts"
  - "lib/auth/core/use-auth-flow.ts"
  - "lib/auth/docs.test.ts"
  - "lib/auth/doctor.test.ts"
  - "lib/auth/doctor.ts"
  - "lib/auth/screen.ts"
  - "lib/content.ts"
  - "lib/env-example.test.ts"
  - "lib/http.test.ts"
  - "lib/http.ts"
  - "lib/members.test.ts"
  - "lib/members.ts"
  - "lib/repos.ts"
  - "lib/rigs/meta.ts"
  - "lib/supabase/proxy.test.ts"
  - "proxy.ts"
  - "scripts/auth-bundle-size.mjs"
  - "scripts/auth-doctor.mjs"
  - "scripts/backfill-members.mjs"
covered_digest: "v3:sha256:2f14484621537ba8d70283144cb5353bc69ee4c2eb6d922fdd886ec3334ea92e"
behavior_unverified: 3
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 8/12 at 8356f06 (2026-11-15T00:32:24Z)
  previous_covered_digest: "v3:sha256:51aa9cfcd7a156bee76c824590c1566f33a3a23d7eb4a1e606d6aad15ee2b47c"
  previous_head: 8356f06
  first_pass_head: ea6cda0
  first_pass_covered_digest: "v3:sha256:67bab650d9f5ad0a9c31266b564c87ca85d466bdb22dae35f9b2e68a8e1df250"
  head: bb70a9a
  gaps_closed:
    - "G1 (T1, T2, T6, AID-06): full Playwright run at 54d1d8c (458 tests, workers 1, keyless e2e build, fake Supabase): 450 passed, 8 failed; all 8 fixed and their specs re-run green (auth-sweep + login 82/82 at ea6cda0; hero-clearance + mobile-fit 110/110 after a8e1739, 069ba60, 3ea93c1). auth-phone, auth-oauth, auth-extensions, auth-wallet and auth-degraded passed in the full run"
    - "G3 (T5, AID-01): /login re-measured at ea6cda0 with the docs/auth/bundle-size.md recipe: 13 scripts, 232,534 B gzip, within 280,600 B by 48,066 B; forbidden markers absent (/tmp/swc-57-ea6cda0.json); dated row added to docs/auth/bundle-size.md"
    - "G4 (T9): the docs/auth/wallets.md lockfile row names 7556383 and 3f3e5ff, not HEAD (da77b72)"
    - "G5 (AID-05): docs/auth/owner-checklist.md item 17 and its ordering rules name the member backfill (da77b72)"
    - "AID-06 pointer: .planning/milestones/v2.2-REQUIREMENTS.md:206 'see aimee-57-VERIFICATION.md addendum' now resolves to the 'AID-06 addendum' subsection of the 2026-11-18 re-verification"
    - "G2 (T11, AID-07), closed at bb70a9a: local CI-parity run on Node 24.22.3 (engines ^24.22.1; node scripts/build.mjs --check-runtime accepts it, bundled Undici >=7.30.1): full vitest 232 files / 4,750 tests passed, 0 failed (scripts/build.test.ts included); CONVEX_DEPLOY_KEY=\"\" node scripts/build.mjs exit 0; tsc, tsc -p convex/tsconfig.json, eslint exit 0. GitHub Actions run 44280895097 itself still did not start (billing); that is no longer needed for T11"
  gaps_remaining: []
  regressions: []
owner_decisions:
  - item: "Member backfill for members who signed in by text or wallet before POST /auth/member (78b8d07)"
    decision: "Decided: backfill. Run by the owner from scripts/backfill-members.mjs with BACKFILL_SUPABASE_URL and BACKFILL_SUPABASE_SERVICE_ROLE_KEY: a dry run first (default, reads only), then --apply. NOT run by this verifier or any agent. No run result exists"
    accepted_by: "Owner, pending run"
    accepted_at: "not recorded"
  - item: "T5 forbid word list (PLAN 57-01 `--forbid reown,walletconnect` versus the narrowed library-marker list in docs/auth/bundle-size.md)"
    decision: "Open. The app identifier `walletConnectionFailure` in the first-load chunk makes the literal word `walletconnect` match app code. Owner to accept the narrowed list, rename the identifier, or require the bare word. Still the case on 2026-11-18: the bare word matches only `walletConnectionFailure` in a first-load chunk; the ea6cda0 recipe run used the narrowed list"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "T11 e2e flake auth-phone.spec.ts (test at :110; scrollIntoViewIfNeeded() at :114; tap({ force: true }) at :115)"
    decision: "Not accepted by this record. The 2026-11-01 acceptance was against a147187 and does not carry forward. Owner must restate it against ea6cda0 or decide the test needs a fix. Every auth-phone test passed in the 2026-11-18 full run at 54d1d8c (workers 1); that is evidence, not an acceptance"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "AID-07 sign-off (ROADMAP Phase 57 gate)"
    decision: "Open for the owner. Not signed by this record"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: ".planning/milestones/v2.2-REQUIREMENTS.md:206 (AID-06) says 'see aimee-57-VERIFICATION.md addendum'"
    decision: "Resolved in this record: the 2026-11-18 re-verification has an 'AID-06 addendum' subsection. The 2026-10-29 figures on that REQUIREMENTS line are superseded there; the orchestrator owns that line"
    accepted_by: "Verifier (record pointer only)"
    accepted_at: "2026-11-18"
  - item: "owner-checklist decisions: SMS provider and sender (item 2), CAPTCHA on or off (item 6), other Supabase switches (decision), account linking (item 7), push or pull-request decision (item 12), Reown and WalletConnect licence (item 13), privacy wording (item 14), and item 16"
    decision: "Open. docs/auth/owner-checklist.md lists them as undecided"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
coincidental_reliance_items:
  - truth: "T11: tsc, lint, vitest, keyless build and CI-parity run pass (AID-07)"
    reason: undeclared-precondition
    harden: "The local Node 24.22.3 run does not show npm ci --no-audit --no-fund or npx next typegen; declare that node_modules was installed from package-lock.json, or take a green GitHub Actions run of job 'lint, typecheck, test, build' once billing is restored"
human_verification:
  - test: "Device matrix in docs/auth/owner-checklist.md on the owner's old phone, one recent iPhone and one recent Android: Google, X, Email link, Text code, and the eight wallet rows; plus landscape with a notch, 200% text, VoiceOver and TalkBack on the status line and wallet sheet, X with and without the X app, and Gmail's in-app tab"
    expected: "Each method completes on the device; focus and keyboard behave; screen readers announce the single live region once"
    why_human: "Real devices, OS versions and assistive technology are outside code and the fake Supabase"
  - test: "Real wallet app on iOS and Android (not the simulated wallet): connect, sign and deep-link return"
    expected: "Signature completes and the visitor is signed in; the catch-all deep-link runs do not stall"
    why_human: "Requires a real wallet app and a human to approve the signature"
  - test: "Live OAuth and magic-link round trips on the hosted project: a Google sign-in, an X sign-in, an email magic link that lands on /account, a wallet sign-in, and a text code after enablement"
    expected: "Each completes and lands on /account; a row appears in site_profiles once per user"
    why_human: "Live provider, dashboard and project state; not run by this verifier"
  - test: "Dashboard and credential steps, owner checklist item 1 and items 5 to 15; then node --env-file=.env.local scripts/auth-doctor.mjs against the intended project (read-only)"
    expected: "The doctor reports the owner-owned lines as PASS once the owner has acted; remaining WARNs match the recorded decisions"
    why_human: "Owner decisions and dashboard changes on the hosted project. The live doctor run is not run by this verifier"
  - test: "Sign in once per method on the live site, then count site_profiles rows in the dashboard"
    expected: "One row per user per method"
    why_human: "Proven only on a fake client and the e2e fake (behavior item 1)"
  - test: "On the owner's device and account, sign in with Google and confirm no Gmail window opens"
    expected: "No Gmail; sign-in completes in the app"
    why_human: "Not reproduced in code or the fake. No mailto: or email send is on either OAuth path (asserted in e2e, not run on a device)"
  - test: "Run the member backfill: dry run (no flags), review the counts, then --apply; confirm the owner's count of inserted rows"
    expected: "Dry run lists missing member rows by user id and method only; --apply inserts them; a second dry run reports nothing to backfill"
    why_human: "Decided to be run by the owner against the production project with the service-role key. Not run here"
  - test: "Decide the T11 flake at e2e/auth-phone.spec.ts:110 against ea6cda0 (restate or reject the 2026-11-01 acceptance, or request a fix)"
    expected: "A recorded owner decision, not an inference from passing runs"
    why_human: "Owner decision"
  - test: "AID-07 / ROADMAP Phase 57 sign-off by the owner after the items above"
    expected: "A recorded owner sign-off"
    why_human: "Owner gate"
behavior_unverified_items:
  - truth: "AID-02 / T3: ensureMember creates exactly one site_profiles row per user under concurrent callbacks against hosted Postgres"
    test: "Fire two concurrent sign-in callbacks for one new user against the hosted Supabase project, then count site_profiles rows for that id"
    expected: "One row; only the creating call sends the welcome mail; the losing call returns false without error"
    why_human: "Insert-on-conflict is proven on a fake client (lib/members.test.ts:59, the five-callback race) and the e2e fake Supabase only; no run against hosted Postgres exists"
  - truth: "COR-07: recovery PKCE fallback is awaited before the response; the service-role send runs in after()"
    test: "Request a password recovery on a deployed preview through the PKCE path and through the service-role path"
    expected: "The response answers { ok: true } before the send completes; the cookie set on the PKCE path reaches the browser"
    why_human: "Route tests mock after() and cookies; real Vercel after() timing and cookie propagation are not exercised"
  - truth: "T12: POST /auth/member finishes before the browser leaves the sign-in screen, with the session cookies set by verifyOtp or signInWithWeb3"
    test: "Sign in by text code, then by one injected wallet, on a deployed preview with the network log open; note whether the POST /auth/member request is sent before the navigation to the next path and whether it returns 204"
    expected: "POST /auth/member sent before navigation; 204; one site_profiles row for the user after the sign-in"
    why_human: "No test asserts that a keepalive request survives navigation, or that cookies are present at the moment of the call; the unit tests mock fetch"
---

## Re-verification 2026-11-18 (HEAD bb70a9a)

> Supersedes the 8356f06 record (2026-11-15, gaps_found, 8/12) for status and score. That record, and the a0104f6 record under it, are kept below unchanged as history. This section has two passes on 2026-11-18: the first at ea6cda0 (its tables are labelled "at ea6cda0" and kept as written), and the update at bb70a9a directly below, which supersedes them where they differ.

**Verified against:** bb70a9a (`docs(roadmap): phases 47 and 53 verified passed`), branch `chore/v22-milestone-closeout`, PR #263 (not merged). First pass: ea6cda0.
**Status:** human_needed. **Score:** 11/12 truths verified (T1 to T11); T12 present and wired, behaviour unverified (live keepalive, owner). No truth fails on code, and no code gap is open.

### Update 2026-11-18 (HEAD bb70a9a)

**What changed on covered paths since ea6cda0** (`git diff --stat ea6cda0 bb70a9a` over `covered_files`): `app/globals.css` (+15 -1, eb8e9a7: dark-chapter badge surface and glyph halo; not an auth rule, `components/auth/auth.css` unchanged), `docs/auth/bundle-size.md` (+2 -1, cd5f625: the dated ea6cda0 row written in the first pass), `lib/content.ts` and `lib/repos.ts` (e5c5e9c: registry facts). No sign-in code path, route, member write or auth doc other than that row changed, so the ea6cda0 e2e, unit and bundle evidence carries to bb70a9a.

**New evidence (run by the orchestrator on this branch at bb70a9a):**

| Gate (`.github/workflows/ci.yml` step) | Result |
| --- | --- |
| Node and Undici before install (`node scripts/build.mjs --check-runtime`) | Node 24.22.3 accepted (engines `^24.22.1`, bundled Undici `>=7.30.1`); CI parity with `setup-node` reading `package.json` engines |
| Lint (`npm run lint`), Typecheck (`tsc --noEmit`), Typecheck Convex (`tsc -p convex/tsconfig.json`) | exit 0 |
| Unit tests (`npm test` = `vitest run`) | 232 files, 4,750 tests passed, 0 failed. The 6 `scripts/build.test.ts` failures of the first pass (Node 24.18.0 rejected by the runtime gate) are gone |
| Production build, no Convex deploy (`CONVEX_DEPLOY_KEY="" node scripts/build.mjs`) | exit 0. It stops once on the Next 16.4.3 `SecurityFatalError` notice (handled by PR #262, Next 16.4.6), then completes |
| `/login` first load (first pass, ea6cda0) | 232,534 B gzip within 280,600 B; forbidden markers absent. No covered sign-in file changed since |
| `e2e/mobile-fit.spec.ts` after eb8e9a7 (phase 52) | 107/107 |

This verifier checked `.github/workflows/ci.yml` step by step against the list above. Two CI steps are not named in the evidence: `npm ci --no-audit --no-fund` (installing exactly the lockfile) and `npx next typegen` before `tsc`. The CI-parity truth relies on the installed `node_modules` matching `package-lock.json`, which the record does not show (`coincidental_reliance`: undeclared-precondition, advisory only). GitHub Actions run 44280895097 still did not start (billing). T11 no longer depends on it, but a green hosted run after billing is restored would remove both caveats.

**Truths and requirements at bb70a9a (supersede the ea6cda0 tables where they differ):**

| # | Truth / requirement | Status at bb70a9a | Evidence |
| --- | --- | --- | --- |
| T1-T10 | As at ea6cda0 | ✓ VERIFIED | Unchanged sign-in code; first-pass evidence above; full vitest 4,750/4,750 at bb70a9a covers `lib/auth`, `lib/members`, `lib/http`, `app/auth/*`, `app/api/auth/*`, `lib/env-example`, `lib/auth/docs` |
| T11 | tsc, lint, vitest, keyless build and CI-parity run pass (AID-07) | ✓ VERIFIED (coincidental-reliance, advisory) | Every `ci.yml` gate on Node 24.22.3 above, including `scripts/build.test.ts` and `--check-runtime` |
| T12 | `POST /auth/member` writes the member row before the browser leaves the sign-in screen | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Route and `record-member` unit tests in the 4,750 run; sweep identity block green at ea6cda0. Keepalive survival across real navigation on a deployed site is untested (behavior item 3), owner |
| AID-01 to AID-06 | As at ea6cda0 | ✓ SATISFIED (AID-02 and AID-04 keep their live halves with the owner) | T1-T10 |
| AID-07 | CI-parity gate and owner sign-off | ✓ gate SATISFIED; sign-off ? NEEDS HUMAN | T11 above; the owner sign-off (R2) stays open |

**Remaining items at bb70a9a, mapped to `docs/OWNER-ACTIONS-v2.2.md`.** R1 (CI-parity) is closed. The rest stay with the owner; none is reported as passed:

| # | Item | OWNER-ACTIONS section |
| --- | --- | --- |
| R2 | AID-07 / ROADMAP Phase 57 sign-off after the items below | Not in OWNER-ACTIONS |
| R3 | Member backfill (owner-checklist item 17): dry run, then `--apply` | §5 "Other wallets" (Reown), first step ("if anyone has already signed up on the site, run the member backfill") |
| R4, R5 | Real-device sign-in matrix, no Gmail window, wallet sheet with VoiceOver/TalkBack, real wallet apps and deep-link return | §4b rows Google, Gmail in-app, Instagram/Facebook, X, Wallet sheet, Wallet apps, Open-in-wallet links, Old browser, Back from Google or X; "Other wallets" in §5 |
| R6 | One `site_profiles` row per user per method on the live project (behavior item 1) and the T12 keepalive (behavior item 3) | §4b "One account per person" (same `/account` name on repeat sign-ins, sign-out to home). The dashboard row count and the network-log check of `POST /auth/member` (sent before navigation, 204) are not written in §4b; they are in this record's `behavior_unverified_items` |
| R7 | Recovery PKCE and service-role paths on a deployed site (behavior item 2) | §4b "Password reset" (only if email sign-in with a password is on) |
| R8 | Dashboard steps and a read-only `node scripts/auth-doctor.mjs` | §4b "Dashboards (read-only, any time)" (checklist items 8, 9, 11; doctor summary; AOA-05, AID-04); the Twilio and text-sender parts in §1 and §4b "Text me a code" (checklist items 2, 3, 4, 16) |
| R9 | Open decisions: the T5 forbid wording (bare `walletconnect` matches the app identifier `walletConnectionFailure`), the `e2e/auth-phone.spec.ts:110` flake decision against this HEAD (every auth-phone test passed in the 2026-11-18 full run; that is evidence, not an acceptance), owner-checklist decisions in items 2, 7, 12, 16 | Not in OWNER-ACTIONS; `owner_decisions` in this record and `docs/auth/owner-checklist.md` "What waits on a decision" |

Documentation drift (info, not a gap of this phase): `docs/OWNER-ACTIONS-v2.2.md` §5 says checklist items 13 and 14 (Reown licence, privacy wording) were decided on 2026-11-15, while `docs/auth/owner-checklist.md` "What waits on a decision" still lists them as open. The orchestrator owns both files.

**Why `human_needed` at bb70a9a:** every success criterion and requirement is verified on code and on test runs at this HEAD, including the CI-parity gate. T12's live keepalive, the hosted-project behaviour items, the device matrix, the dashboards and doctor run, the backfill, the open decisions and the AID-07 sign-off stay with the owner.

**Fingerprint (bb70a9a):** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/milestones/v2.2-phases/aimee-57-auth-integration-identity-docs <the 59 covered_files>` → `covered_digest: "v3:sha256:2f14484621537ba8d70283144cb5353bc69ee4c2eb6d922fdd886ec3334ea92e"` (first pass at ea6cda0: `v3:sha256:67bab650…a1df250`; the change is `app/globals.css`, `docs/auth/bundle-size.md`, `lib/content.ts`, `lib/repos.ts`).

### First pass at ea6cda0 (2026-11-18, kept as written)

### What changed on covered paths since 8356f06

`git diff --stat 8356f06 ea6cda0` over the covered paths: `app/api/auth/recovery/route.ts` (+test), `app/auth/signout/route.ts` (+test), `app/auth/confirm/route.ts` (+test), `components/auth/wallet/WalletPicker.tsx` (8 lines), `docs/auth/{bundle-size,owner-checklist,wallets}.md` (all in da77b72), `lib/http.ts` (ea6cda0: `sameOriginRequest` now compares the `Origin` host with `X-Forwarded-Host`/`Host`, not with `request.url`), `.env.example`, `README.md`, `app/globals.css`, `lib/content.ts`, `lib/repos.ts`, `lib/rigs/meta.ts`, `lib/auth/core/methods.ts` (+test). `lib/http.ts` is now in `covered_files` because `POST /auth/member` (T12) and `/auth/signout` (T4) call `sameOriginRequest`.

### Evidence used (run by the orchestrator on this branch unless marked "this verifier")

| Gate | Result | Commit |
| --- | --- | --- |
| `npx tsc --noEmit`, `tsc -p convex/tsconfig.json`, `npm run lint` | exit 0 | 54d1d8c; tsc exit 0 again at ea6cda0 |
| vitest, full suite | 4,705 passed; 6 failed, all in `scripts/build.test.ts` | 54d1d8c |
| vitest, `lib/rigs` + `lib/motion` | 613/613 | 069ba60 |
| vitest, `lib/http` + `app/auth` + `app/api` | 1,102/1,102 | ea6cda0 |
| vitest, `lib/auth`, `lib/members.test.ts`, `lib/env-example.test.ts`, `lib/supabase/proxy.test.ts`, `app/auth/member`, `app/auth/signout` (this verifier) | 39 files, 994/994 passed | ea6cda0 |
| vitest, `lib/auth/docs.test.ts` after the `bundle-size.md` row was added (this verifier) | 3/3 | ea6cda0 + that doc edit |
| `scripts/build.test.ts` cause (this verifier) | `node scripts/build.mjs --check-runtime` prints `Runtime rejected: Node 24.18.0, bundled Undici 7.28.0; require Node ^24.22.1 and bundled Undici >=7.30.1` and exits 1; the failing test reports `ENOENT ... /invocations` because the gate exits before the stubbed build runs. This is the host's Node version, not code | ea6cda0 |
| Playwright, full suite (16 specs, 458 tests, workers 1, keyless e2e build, fake Supabase) | 450 passed, 8 failed | 54d1d8c |
| The 8 failures, fixed and re-run | auth-sweep identity ×4 (sign-out refused by the same-origin guard) fixed in ea6cda0: `e2e/auth-sweep.spec.ts` + `e2e/login.spec.ts` 82/82. hero-clearance ×3 (a8e1739, 069ba60) and mobile-fit `/tools` 320x640 (3ea93c1): `e2e/hero-clearance.spec.ts` + `e2e/mobile-fit.spec.ts` 110/110 | ea6cda0 / 069ba60 |
| Every other spec in the full run | passed, including auth-oauth, auth-phone, auth-wallet (keyboard and focus return), auth-degraded, auth-extensions, stage, case-study-stage, case-study-layout, listing, hero-cue, motion-recovery, booking-conflict | 54d1d8c |
| `/login` first load, `docs/auth/bundle-size.md` recipe on a fresh keyless build (`next start -p 3560`, `scripts/auth-bundle-size.mjs --label after-ea6cda0 --forbid "w3m-modal,w3m_,wc@2,walletconnect.org,walletconnect.com,eip155:1"`, `/tmp/swc-57-ea6cda0.json`) | 13 scripts, 232,534 B gzip (227.1 KiB), 753,896 B raw, HTML 70,803 B gzip; `forbidden: []`; within 280,600 B by 48,066 B | ea6cda0 |
| Vercel preview check on PR #263 | pass (deployment completed) | ea6cda0 |
| GitHub Actions `lint, typecheck, test, build` (run 44280895097) | failure in 2 s with no steps: "The job was not started because recent account payments have failed or your spending limit needs to be increased" (this verifier, `gh api .../check-runs/134720983442/annotations`) | ea6cda0 |

**Why the e2e evidence from 54d1d8c carries to ea6cda0.** Between 54d1d8c and ea6cda0 the only change a sign-in path executes is `sameOriginRequest` in `lib/http.ts`; the others are hero and card CSS and rig tests. That guard is exactly what the text and wallet member write (`POST /auth/member`) and sign-out pass through, and `e2e/auth-sweep.spec.ts` (every method and state, the one-profile-per-user identity block) and `e2e/login.spec.ts` were re-run green at ea6cda0 after it changed. `auth-phone`, `auth-oauth` and `auth-extensions` were not re-run at ea6cda0; nothing they exercise changed except that guard, which the sweep covers.

**A cross-check of the bundle figure (this verifier).** The working `.next` artifact in the checkout (built 09:52, between 069ba60 and ea6cda0, tree state not proven) gives, from `build-manifest.json` (polyfill and root main files) plus the `/login/page` client-reference manifest (layout, page and `login/error` chunks), 12 scripts and 229,192 B gzip, within budget, with none of the narrowed markers and none of `reown`, `appkit`, `@reown`, `@walletconnect`; the bare word `walletconnect` matches only `walletConnectionFailure` in one first-load chunk, and the `POST /auth/member` call is in a first-load chunk. The recipe figure above is the one of record; this only confirms the order of magnitude and the marker result.

### Observable truths at ea6cda0

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| T1 | One coherent login surface (AID-01) | ✓ VERIFIED | Code unchanged in `SignIn.tsx`, `AuthStatus.tsx`, `AuthKeys.tsx` since 8356f06; `e2e/login.spec.ts` and `e2e/auth-sweep.spec.ts` 82/82 at ea6cda0; auth-degraded passed in the full run |
| T2 | 44 px controls, 16 px inputs, reduced motion, nothing sideways at 320 px, safe-area (AID-01) | ✓ VERIFIED | `components/auth/auth.css` unchanged; sweep at 320x640 and 390x844 green at ea6cda0; `app/globals.css` changes are badge and hero rules, mobile-fit 110/110 with hero-clearance |
| T3 | `ensureMember` one row per user, welcome mail once (AID-02) | ✓ VERIFIED (hosted race stays behavior item 1) | `lib/members.test.ts` within the 994/994 run; sweep identity block (one profile per user) green at ea6cda0 |
| T4 | Sign-out 303 to the origin with `no-store` | ✓ VERIFIED | `app/auth/signout/route.ts` now refuses cross-site posts (da77b72); `app/auth/signout/route.test.ts` in the 994/994 run; the 4 sweep identity failures were this guard refusing a same-origin sign-out under `next start`, fixed in ea6cda0 and green |
| T5 | Login JS measured before and after, no wallet library in first load, within budget (AID-01) | ✓ VERIFIED | 232,534 B gzip at ea6cda0 against 280,600 B; `forbidden: []`; dated row added to `docs/auth/bundle-size.md` results table |
| T6 | Sweep passes every method and state at desktop, 390x844, 320x640; one profile per user (AID-06) | ✓ VERIFIED | auth-sweep in the 82/82 run at ea6cda0 |
| T7 | Auth doctor read-only, names only, exit codes (AID-04) | ✓ VERIFIED | `lib/auth/doctor.ts`, `scripts/auth-doctor.mjs` unchanged; `lib/auth/doctor.test.ts` in the 994/994 run. Live run stays with the owner |
| T8 | Convex compatibility documented, no Convex change (AID-03) | ✓ VERIFIED | `docs/auth/convex.md` unchanged since 8356f06; `tsc -p convex/tsconfig.json` exit 0 |
| T9 | Docs match reality; `wallets.md` names its measurement commit (AID-05) | ✓ VERIFIED | `docs/auth/wallets.md` lockfile row now cites 7556383 and 3f3e5ff with a count date (da77b72); `lib/auth/docs.test.ts` 3/3 |
| T10 | `.env.example` lists every new name; owner checklist names each dashboard step, including the backfill (AID-05) | ✓ VERIFIED | `lib/env-example.test.ts` in the 994/994 run; `docs/auth/owner-checklist.md` item 17 plus the ordering rule (backfill before item 4 Phone switch-on and item 10 Reown id), da77b72 |
| T11 | tsc, lint, vitest, keyless build and CI-parity run pass (AID-07) | ? UNCERTAIN | tsc, convex tsc, lint exit 0; vitest green except the 6 runtime-gated `scripts/build.test.ts` tests; keyless builds at 54d1d8c (e2e) and ea6cda0 (bundle measure) and the Vercel build at ea6cda0 succeeded. The CI-parity job itself did not run (GitHub billing) and cannot run here (Node 24.18.0 < ^24.22.1). Environment, not code; routed to the owner |
| T12 | `POST /auth/member` writes the member row before the browser leaves the sign-in screen | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Route and `record-member` unit tests in the 994/994 run; the sweep's one-profile-per-user block passes through the new guard. Keepalive survival across real navigation on a deployed preview is still untested (behavior item 3) |

### Requirements at ea6cda0

| Requirement | Status | Evidence |
| --- | --- | --- |
| AID-01 | ✓ SATISFIED | T1, T2, T5; before and after recorded in `docs/auth/bundle-size.md`, with the 2026-11-18 ea6cda0 row |
| AID-02 | ✓ SATISFIED (hosted race and live keepalive are human items) | T3, T12 |
| AID-03 | ✓ SATISFIED | T8 |
| AID-04 | ✓ SATISFIED (live doctor run is the owner's) | T7 |
| AID-05 | ✓ SATISFIED | T9, T10 |
| AID-06 | ✓ SATISFIED | T6 and the AID-06 addendum below |
| AID-07 | ? NEEDS HUMAN | T11: the CI-parity run on Node ^24.22.1 and the owner sign-off. Every owner, phone, dashboard and credential item is listed below and in `human_verification`, none reported as passing |

### AID-06 addendum

This is the addendum `.planning/milestones/v2.2-REQUIREMENTS.md:206` points to ("see aimee-57-VERIFICATION.md addendum"). The 2026-10-29 figures quoted on that line (351 of 364 passed, 10 flaky, 3 failed) are superseded by this run. On 2026-11-18, the full Playwright suite (16 specs, 458 tests, workers 1, keyless e2e build against the fake Supabase) at 54d1d8c had 450 passed and 8 failed. All 8 were fixed and their specs re-run green: auth-sweep identity ×4 in ea6cda0 (auth-sweep + login 82/82), hero-clearance ×3 in a8e1739 and 069ba60, and mobile-fit `/tools` at 320x640 in 3ea93c1 (hero-clearance + mobile-fit 110/110). The cross-method matrix (`e2e/auth-sweep.spec.ts`, all five methods, desktop and 390x844, every state) and the desktop extension regression (`e2e/auth-extensions.spec.ts`: zero, one and several providers) passed, and so did every other existing spec. As a control, main at 3f3e5ff in the same full run had 5 failures: case-study-stage once under host load (9/9 when re-run on this branch) plus the four hero and mobile-fit failures. The existing suites are therefore no worse on this branch, and the phase 57 specs pass. Only this record was changed for the pointer. The REQUIREMENTS line is the orchestrator's to edit.

### Remaining items (none is a code gap)

| # | Item | Who | Where it is written down |
| --- | --- | --- | --- |
| R1 | CI-parity run on Node ^24.22.1: restore GitHub Actions billing and re-run job `lint, typecheck, test, build` (run 44280895097), or run `.github/workflows/ci.yml` steps locally after upgrading Node; expect `scripts/build.test.ts` 6/6 | Owner (billing) or orchestrator (Node upgrade) | Not in `docs/OWNER-ACTIONS-v2.2.md` |
| R2 | AID-07 and ROADMAP Phase 57 sign-off | Owner | Not in `docs/OWNER-ACTIONS-v2.2.md` |
| R3 | Member backfill: dry run, then `--apply`, before Phone switch-on and before the Reown id | Owner | `docs/auth/owner-checklist.md` item 17 and "Ordering rules". `docs/OWNER-ACTIONS-v2.2.md` reaches it only indirectly: §4b "Text me a code" sends the owner to checklist item 4, which says "after items 3 and 17"; §5 (Reown) names checklist items 13 and 14 but not item 17 |
| R4 | Real-device sign-in matrix (Google with the Gmail app, Gmail in-app, Instagram/Facebook in-app, X, email link, text code, wallet sheet with VoiceOver and TalkBack, wallet in-app browsers), and "no Gmail window opens" | Owner | `docs/OWNER-ACTIONS-v2.2.md` §4b; text code needs §1 (Twilio) and checklist items 2, 3, 4, 16 |
| R5 | Real wallet app sign and deep-link return; "Other wallets" | Owner | §4b (wallet rows) and §5 (Reown) |
| R6 | Live OAuth, magic-link, wallet and text round trips landing on `/account`, then one `site_profiles` row per user per method (hosted race, behavior item 1), and the `POST /auth/member` keepalive on a deployed preview (behavior item 3) | Owner | §4b for the sign-ins; the row count and the network-log check are not in `docs/OWNER-ACTIONS-v2.2.md` (this record's `behavior_unverified_items`) |
| R7 | Recovery PKCE and service-role paths on a deployed preview (behavior item 2) | Owner | Not in `docs/OWNER-ACTIONS-v2.2.md` |
| R8 | Dashboard steps (owner checklist item 1 and items 5 to 15), then a read-only `node --env-file=.env.local scripts/auth-doctor.mjs` | Owner | `docs/auth/owner-checklist.md`; Twilio parts in OWNER-ACTIONS §1 |
| R9 | Open decisions: the T5 forbid wording (bare `walletconnect` matches `walletConnectionFailure`), the auth-phone `:110` flake decision against ea6cda0 (it passed in the full run), and owner-checklist decisions in items 2, 7, 12, 13, 14, 16 (item 6 CAPTCHA now reads "leave it off for now", which matches the 2026-11-18 decision that the AUF-05 relay and CAPTCHA flags stay removed) | Owner | `owner_decisions` in this record; `docs/auth/owner-checklist.md` |

**Why `human_needed`:** every success criterion is verified on code and on test runs at this HEAD, except the CI-parity run (T11), which the host and GitHub billing prevent, and T12's live keepalive. The owner items above stay open and none is reported as passed.


> Re-verification at HEAD 8356f06 (2026-11-15). Supersedes the a0104f6 record (2026-11-10). The a0104f6 record is kept below, verbatim, under the historical heading.

# Phase 57: Auth Integration, Identity and Documentation Verification Report

**Phase Goal:** One coherent login screen across all methods with idempotent member creation for every method, documented Convex compatibility, a read-only auth doctor, rewritten setup documentation and a cross-method regression sweep (AID-01..07)
**Verified:** 2026-11-15T00:32:24Z
**Verified against:** 8356f06 (`chore: owner decisions for the v2.2 blockers (#255)`; working tree clean for this phase's paths)
**Status:** gaps_found
**Re-verification:** Yes. Supersedes the a0104f6 record (gaps_found, 10/11). The member route (`POST /auth/member`, commits 04bd946, ef3fab4, merged as 78b8d07 #254) lands after that pin and is verified here as T12.

## Method

- Read-only, by assignment. No build, test, lint, typecheck, deploy, or live-project call was run by this verifier. Evidence is `grep`, `sed`, `git` plumbing, and the record's own digest tool (`gsd_run query verification.fingerprint`).
- Pin history: 142 commits sit between a0104f6 and 8356f06. The covered paths that changed since the pin are `.env.example`, `app/api/auth/recovery/route.ts` and its test, `app/globals.css`, `lib/content.ts`, `lib/rigs/meta.ts`, `docs/auth/{README,architecture,bundle-size,convex}.md`. `components/auth/phone/PhonePanel.tsx` and `components/auth/wallet/WalletPicker.tsx` are new to the covered list (78b8d07), as are `app/auth/member/route.ts`, its test, `lib/auth/core/record-member.ts` and its test, and `scripts/backfill-members.mjs`.
- Dependency change since the pin: `package.json` gained `happy-dom` (devDependency, commit 7556383, outside this phase), and `package-lock.json` gained 73 lines. The a0104f6 record said the lockfile was unchanged since 931fbcc; that is true to a0104f6 only.
- Every `file:line` below was read at 8356f06 in this run. Line numbers for the code the record already cites are unchanged since the pin, except where the diff says otherwise.
- Digest: `covered_digest` is the output of `gsd_run query verification.fingerprint` over the 57 covered paths listed in the frontmatter. It was not hand-written.

## Goal Achievement

### Observable Truths

| #   | Truth | Status at 8356f06 | Evidence |
| --- | ----- | ----------------- | -------- |
| T1 | One coherent login surface: key order, one live region, focus to the failed method, Support details, `?wallet=1`, degraded mode, never left busy (AID-01) | ✓ VERIFIED (code at HEAD; e2e legs carried from 6f96b72, re-run is G1) | Key order `components/auth/SignIn.tsx:20` (`KEY_ORDER = ["google","x","email","phone","wallet"]`). One live region `components/auth/AuthStatus.tsx:102` (`role="status" aria-live="polite" aria-atomic="true"`), rendered once at `SignIn.tsx:139`. Neither file changed since a0104f6. The PhonePanel edit (`PhonePanel.tsx:203`) adds one call and no markup or focus change |
| T2 | Controls ≥44 px, 16 px inputs, reduced motion, nothing sideways at 320 px, safe-area rules (AID-01) | ✓ VERIFIED (code at HEAD; e2e carried, re-run is G1) | `components/auth/auth.css:6-8` safe-area `max(0px, env(...))`; `:15`, `:24`, `:180` 44 px minimums; `:88-90` 16 px; `:158` `prefers-reduced-motion`. `app/layout.tsx` has no `viewportFit`, so insets are 0 as documented. `app/globals.css` changed after the pin for homepage chapter rules only; no `/login` selector is in that diff. `e2e/auth-sweep.spec.ts` is unchanged since a0104f6 (the sizes group comes from `SWEEP_PROFILES` in `e2e/support/login.ts`; not re-read here) |
| T3 | `ensureMember` creates one `site_profiles` row per user under concurrent callbacks; welcome mail only from the creating call; every method yields a labelled member (AID-02) | ✓ VERIFIED (code and unit tests present at HEAD; tests not re-run; hosted race is behavior item 1) | `lib/members.ts:63` (signature), `:69` select, `:71` existing returns `false`, `:74` `upsert({ id, display_name }, { onConflict: "id", ignoreDuplicates: true }).select("id")`, `:76` `created`, `:77-80` welcome mail only when created and `user.email`. `lib/members.test.ts:46` `describe("ensureMember")`; the five-callback race is at `:59`. `lib/members.ts` unchanged since a0104f6. Callers: `app/account/page.tsx:38`, `app/auth/callback/route.ts:54`, `app/auth/confirm/route.ts:21`, `app/auth/member/route.ts:19` |
| T4 | `app/auth/signout/route.ts` signs out, answers 303 to the origin, `Cache-Control: no-store` (D-11) | ✓ VERIFIED (code at HEAD; tests not re-run) | `app/auth/signout/route.ts:8-16`: `signOut()` in try/catch (errors logged, never the token); `NextResponse.redirect(\`${origin(request)}/\`, { status: 303, headers: { "Cache-Control": "no-store" } })` at `:16`. Unchanged since a0104f6. `app/auth/signout/route.test.ts` has 4 tests |
| T5 | Login-route JS measured before and after with one method and recorded; no wallet-connection library in first load; within the stated budget (D-12, AID-01) | ? UNCERTAIN (within budget at 6f96b72; HEAD not re-measured, G3) | Budget 280,600 B gzip in `docs/auth/bundle-size.md`. Last measurement 6f96b72 (per the a0104f6 record): 214,573 B gzip. Since then `components/auth/phone/PhonePanel.tsx:6` and `:203` add `recordMember`. `SignIn.tsx:15` imports `PhonePanel` statically, so this code is in the login first load. `WalletPicker` is lazy (`components/auth/wallet/WalletPanel.tsx:18`, `import("./WalletPicker")`), so it is not. The increase is a small module [INFERENCE: a few hundred bytes gzip; not measured]. The literal forbid-word wording is an owner item (O2) |
| T6 | `e2e/auth-sweep.spec.ts` passes for every method and state at desktop, 390x844 and 320x640 against the fake Supabase; hermetic; one profile per user (AID-06 matrix) | ? UNCERTAIN at HEAD (68 passed at 6f96b72, before 78b8d07; re-run is G1) | The identity block `e2e/auth-sweep.spec.ts:387-478` asserts one profile per user (`:462`, `:478`). 78b8d07 changed the text and wallet success paths (`PhonePanel.tsx:203`, `WalletPicker.tsx:199`, `:395`) after that run, so the 68-pass figure is not evidence for 8356f06. The sweep's request checks filter the fake by path (`fake.requests({ path })`); `/auth/member` is a Next route and does not reach the fake, so the filters are not expected to break [INFERENCE: not run] |
| T7 | `scripts/auth-doctor.mjs` read-only; one `PASS\|WARN\|FAIL <id> <reason>` per check, names only; exit 0/1/2; covers settings, redirects, email rate, phone, Web3, hooks (AID-04) | ✓ VERIFIED (code at HEAD; tests not re-run) | `lib/auth/doctor.ts`, `scripts/auth-doctor.mjs` and `lib/auth/doctor.test.ts` (35 tests) are unchanged since a0104f6, so the a0104f6 code reading holds. Live run stays with the owner (human items) |
| T8 | `docs/auth/convex.md` records that no Convex function reads an identity, gives the exact configuration for later, and makes no Convex change (AID-03) | ✓ VERIFIED (re-checked at HEAD by search) | At 8356f06, by `grep`: no `getUserIdentity` under `convex/`; `convex/auth.config.ts` absent; no `ctx.auth` under `convex/`; `ConvexProviderWithAuth` absent from `app/`, `components/` and `lib/`. `components/ConvexProvider.tsx` builds a plain provider with no auth. The shared-secret claim holds: `convex/draft.ts:60-62` takes `secret: v.string()` and calls `guard(args.secret)`. No commit in 04bd946, ef3fab4 or 78b8d07 touches `convex/` |
| T9 | `AUTH-SETUP.md`, `docs/auth/*` and README auth section match live reality and the code; links resolve; `.env.example` complete; docs free of secret-shaped strings (AID-05) | ✓ VERIFIED for the phase's code and docs at HEAD, with WARNING G4 | The route table in `docs/auth/architecture.md` names `app/auth/member`, which exists. `docs/auth/README.md` names `ensureMember` in `app/account/page.tsx` and the member route; both match. `lib/auth/docs.test.ts` (5 tests) not re-run. `docs/auth/wallets.md:64`: the "226 lockfile entries added by 4e1f2e0" figure describes the 4e1f2e0 commit itself, so later commits do not change it (not re-counted here), and the absolute "885 at 4e1f2e0 and HEAD" reference no longer describes HEAD (see G4) |
| T10 | `.env.example` lists every variable the auth code reads, with no values (D-15) | ✓ VERIFIED (names and blanks at HEAD; tests not re-run) | `.env.example:22` `SUPABASE_ACCESS_TOKEN=`, `:27` `AUTH_SMS_SENDER=`, `:30` `NEXT_PUBLIC_REOWN_PROJECT_ID=`, `:32` `NEXT_PUBLIC_TURNSTILE_SITE_KEY=`, all blank. Added since the pin, all blank: `:36` `OUTBOUND_OP_KEY=` (outside this phase), `:122-123` `BACKFILL_SUPABASE_URL=` and `BACKFILL_SUPABASE_SERVICE_ROLE_KEY=` (operator-only). `AUDIT_BASE` and `AUDIT_CONTROL_CSS` now sit at `:118-119`. The member route and `record-member.ts` read no new variable |
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression; and the full Playwright suite, tsc, lint, vitest, keyless build and CI parity pass (AID-06, AID-07) | ❌ NOT VERIFIED at 8356f06 (gates not evidenced; G1, G2) | No gate was run at 8356f06 by this verifier. The only full Playwright run (397 of 397) predates the merge. The CI-parity steps are not evidenced at HEAD. The prior record's auth e2e figures (auth-sweep 68, auth-extensions 20, login 14, auth-oauth 58, auth-phone 15) are from 6f96b72 and 6eaa6b3, before 78b8d07 |
| T12 | `POST /auth/member` creates the member row for text and wallet sign-ins before the browser leaves the sign-in screen, idempotently, without ever holding the sign-in on a failed write, and returns no member data (AID-02, phase 57 follow-up 78b8d07) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED (code and unit tests present and wired at HEAD; keepalive survival across navigation and cookie timing not exercised by any test; behavior item 3) | Route `app/auth/member/route.ts:13-24`: `sameOriginRequest` at `:14` returns 403 on a cross-site request; `supabase.auth.getUser()` at `:16-17` returns 401 with no session; `ensureMember(supabase, data.user)` at `:19` is wrapped in try/catch (`:18-23`, logs `member route` only, never the user id); 204 with no body and `Cache-Control: private, no-store` at `:24`. Client `lib/auth/core/record-member.ts:6-16`: `fetch("/auth/member", { method: "POST", credentials: "same-origin", cache: "no-store", keepalive: true, signal })` with a 3000 ms abort, and it never throws. Call sites, each before `flow.succeed()` and `window.location.assign(next)`: `PhonePanel.tsx:203` (after a successful `verifyOtp`), `WalletPicker.tsx:199` (relay `verified`) and `:395` (direct `signInSolana`/Ethereum `verified`). These are the only three success sites (`PhonePanel.tsx:204`, `WalletPicker.tsx:200` and `:396`). Proxy matcher `proxy.ts:30` includes `/auth/:path*`, so the session refreshes on this route. Unit tests: `app/auth/member/route.test.ts` (7 tests: 204 and body, 401, cross-site 403 `:40`, foreign-origin 403 `:47`, no-origin 204 `:54`, throw-to-204 with log `:60`, no-store `:74`) and `lib/auth/core/record-member.test.ts` (3 tests, including the 3000 ms abort). None of these ran at 8356f06 |

**Score:** 8/12 truths verified at 8356f06 (T1, T2, T3, T4, T7, T8, T9, T10). T5 and T6 are uncertain until HEAD is re-measured and re-run. T11 is not verified. T12 is present but its behaviour is not exercised. No criterion fails on code.

### The member route and the sameOriginRequest question

`lib/http.ts:50-54` (`sameOriginRequest`) rejects only a request whose `Sec-Fetch-Site` is `cross-site`, or whose `Origin` is present and differs from the request's own origin. A request with no `Origin` and no cross-site fetch-metadata passes (`sent === null`). The route test at `app/auth/member/route.test.ts:54` pins 204 for exactly that case, so the pin matches the code.

Assessment (T12): the route's only effect for an absent-`Origin` request is an idempotent `ensureMember` for the caller's own session user, with the welcome mail on the creating call only. It returns no member data. A cross-site form or fetch from a victim's browser carries `Origin` and `Sec-Fetch-Site: cross-site` and is refused (`:40`, `:47`). Browsers send `Origin` on cross-origin POST [INFERENCE: Fetch specification; not re-verified in a browser here]. A request with no `Origin` must come from a non-browser client or a browser that strips the header, and such a client needs the victim's session cookie to have any effect, which it cannot take from a cross-site page. Residual risk: low, accepted by the route's design. No code change is recommended on this basis.

### Requirements Coverage (AID-01..AID-07, `.planning/milestones/v2.2-REQUIREMENTS.md:201-207`)

| Requirement | Status at 8356f06 | Evidence and what is open |
| ----------- | ----------------- | ------------------------- |
| AID-01 coherent login screen, measured JS before and after | ✓ code VERIFIED; ? JS size at HEAD UNCERTAIN | T1, T2, T5. Open: G1 (e2e), G3 (re-measure) |
| AID-02 idempotent `ensureMember` for every method; labels for members without email | ✓ code VERIFIED; hosted race behavior-unverified | T3, T12. Unit tests present (`lib/members.test.ts`, `record-member.test.ts`, `route.test.ts`). Open: behavior items 1 and 3 |
| AID-03 Convex compatibility documented; no Convex change | ✓ VERIFIED | T8. The ES256 key and discovery checks were verified live on 2026-10-28 and not re-run; owner/doctor item |
| AID-04 read-only auth doctor | ✓ code VERIFIED | T7. Live run is an owner item |
| AID-05 AUTH-SETUP and docs match reality; `.env.example` lists names; owner checklist per environment | ✓ VERIFIED with WARNINGS | T9, T10. Open: G4 (wallets.md:64 HEAD wording), G5 (no backfill step in the owner checklist) |
| AID-06 cross-method Playwright matrix and extension regression pass; existing e2e still passes | ? UNCERTAIN at HEAD | T6. Open: G1. The matrix passed at 6f96b72 only |
| AID-07 tsc, lint, vitest, keyless build, CI-parity run pass; owner-owned items listed, never passed | ❌ NOT VERIFIED at HEAD; sign-off open | T11. Open: G1, G2 and owner sign-off (O5) |

## Gaps

### G1 (T1, T2, T6, T11, AID-06): auth e2e and full Playwright suite at 8356f06

The 68-test sweep and the other auth e2e figures are from 6f96b72. 78b8d07 changed the text and wallet success path after that run (`PhonePanel.tsx:203`, `WalletPicker.tsx:199`, `:395`). The only full suite run (397 of 397) predates the merge. The 2026-11-04 note in this record also reports one failure in both of its runs (`e2e/case-study-stage.spec.ts:213`) and one flaky failure (`e2e/booking-conflict.spec.ts:164`), both outside phase 57, which the full suite must account for.

Run at 8356f06 (on a private snapshot, per the phase rules, not the live checkout):
`npx playwright test e2e/auth-sweep.spec.ts e2e/auth-extensions.spec.ts e2e/login.spec.ts e2e/auth-phone.spec.ts e2e/auth-oauth.spec.ts`, then the full `npm run test:e2e`.

### G2 (T11, AID-07): CI-parity gate at 8356f06

Not run by this verifier. Run in CI order (`.github/workflows/ci.yml:54-77`): `node scripts/build.mjs --check-runtime`, `npm ci --no-audit --no-fund`, `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm run typecheck:convex`, `npm test`, `npm run build`. The verbatim keyless build is `CONVEX_DEPLOY_KEY="" NEXT_BUILD_CPUS=2 npm run build`. Targeted unit tests for the phase's changed paths: `npx vitest run app/auth/member/route.test.ts lib/auth/core/record-member.test.ts lib/members.test.ts app/auth/signout/route.test.ts lib/auth/doctor.test.ts lib/auth/docs.test.ts lib/env-example.test.ts`.

### G3 (T5): login-route JavaScript at 8356f06

Last measured at 6f96b72 (214,573 B gzip, budget 280,600 B). The member edit adds `recordMember` to a statically imported component on the login route (`SignIn.tsx:15`, `PhonePanel.tsx:6`). Re-measure with the documented pattern in `docs/auth/bundle-size.md:17-24`: start a production server from a private snapshot, then run `node scripts/auth-bundle-size.mjs --base http://127.0.0.1:<port> --route /login --label 8356f06 --out /tmp/swc-57-bundle-8356f06.json`, and record the figure in `docs/auth/bundle-size.md`. Confirm it stays within 280,600 B.

### G4 (T9, AID-05; WARNING, non-blocking): `docs/auth/wallets.md:64`

The Reown row says "885 at 4e1f2e0 and HEAD, measured 2026-11-04". HEAD is 8356f06, and its lockfile differs: `package.json` gained `happy-dom` (7556383, out of phase) and `package-lock.json` gained 73 lines. By the simple count `grep -c '^    "node_modules/'`, 4e1f2e0 and a0104f6 each have 884 entries and 8356f06 has 890. The doc's own count method gave 885, so the two methods are not interchangeable and this record does not re-derive the doc's absolute figures. The fix is to name the commit the figure was measured at, not "HEAD". The 226-entry delta attributed to 4e1f2e0 is unaffected.

### G5 (AID-05; WARNING, non-blocking): member backfill is not in the owner checklist

The decision is to backfill members who signed in by text or wallet before `POST /auth/member` existed. The procedure is documented only in `.env.example:121-123` and the script's own `--help` (`scripts/backfill-members.mjs:11-18`). `docs/auth/owner-checklist.md` has no backfill step (`grep -i backfill docs/auth` finds nothing). Add an owner-checklist item: dry run first, then `--apply`, with the two `BACKFILL_*` variables set in the local shell for one run; the operator reads counts only.

## Owner Items (human-needed; not passed by this record)

- **O1 Backfill run (decided: backfill).** Owner runs `scripts/backfill-members.mjs` against the production project: dry run first (it reads only), then `--apply`. The script is dry-run by default, writes nothing without `--apply`, and inserts with `ignore-duplicates`. This verifier did not run it. No result exists.
- **O2 T5 forbid word list.** Owner accepts the narrowed list, renames `walletConnectionFailure`, or requires the bare word `walletconnect`.
- **O3 T11 flake `auth-phone.spec.ts`.** The disabled-Soon-key test (title `:110`; `scrollIntoViewIfNeeded()` `:114`; `tap({ force: true })` `:115`). The 2026-11-01 acceptance was against a147187 and does not carry forward. Owner restates it against 8356f06 or requests a fix.
- **O4 Live OAuth and magic-link round trips.** Google and X on the hosted project; an email magic link landing on `/account`; a wallet sign-in; a text code after enablement. Not run by this verifier.
- **O5 AID-07 sign-off and the AID-06 pointer.** Owner signs the ROADMAP Phase 57 gate. `.planning/milestones/v2.2-REQUIREMENTS.md:206` still says "see aimee-57-VERIFICATION.md addendum", and no addendum exists in this record.
- **O6 Owner-checklist decisions** (SMS provider and sender; CAPTCHA; other Supabase switches; account linking; push or pull-request decision; Reown and WalletConnect licence; privacy wording; item 16). Listed as undecided in `docs/auth/owner-checklist.md`.

## Required Artifacts / Key Links

Phase artifacts exist and are wired at 8356f06: `components/auth/SignIn.tsx` renders `AuthKeys`, `AuthStatus` and `PhonePanel`; `WalletPanel` lazy-loads `WalletPicker`; `lib/members.ts` is called by the account page, the callback, the confirm route and `app/auth/member/route.ts`; `PhonePanel`, `WalletPicker` and `record-member.ts` are wired to `POST /auth/member` at three success sites; `app/auth/signout/route.ts` answers 303 with `no-store`; `lib/auth/doctor.ts` is driven by `scripts/auth-doctor.mjs`; `lib/auth/docs.test.ts` and `lib/env-example.test.ts` guard the docs and `.env.example`.

## Anti-Patterns

No new stub, placeholder or TODO was found in the phase-57 files read at 8356f06 (`app/auth/member/route.ts`, `lib/auth/core/record-member.ts`, `scripts/backfill-members.mjs`, `PhonePanel.tsx`, `WalletPicker.tsx`). `scripts/backfill-members.mjs` is a self-contained operator script: it reads two environment variables, refuses non-HTTPS targets except loopback, prints counts and user ids only, and applies only with `--apply`. A debt-marker rescan was not run by this verifier.

## Gaps Summary

**Code gaps found by reading at 8356f06:** none that fail a truth. T12 is present and wired, but its keepalive timing is untested (behavior item 3).

**Evidence gaps (block `passed`):** G1 (e2e at HEAD), G2 (CI-parity gate at HEAD), G3 (login-route JS at HEAD).

**Documentation WARNINGs (fixable, do not block the status):** G4 (`wallets.md:64` HEAD wording), G5 (owner checklist has no backfill step).

**Owner decisions open:** O1 backfill run, O2 T5 forbid wording, O3 T11 flake, O4 live round trips, O5 AID-07 sign-off and AID-06 pointer, O6 owner-checklist decisions.

**Why `gaps_found`:** the phase acceptance includes the full Playwright suite and the CI-parity build, neither is evidenced at 8356f06, and the e2e evidence that does exist predates the member write. No truth fails on code, so none of this is a code failure. The gaps close by running the gates at 8356f06 and making the two doc edits. Human and owner gates are listed above and are not marked passed.

**Commands for the orchestrator** (this verifier ran none of them): `npm run lint`; `npx next typegen && npx tsc --noEmit`; `npm run typecheck:convex`; `npm test`; `CONVEX_DEPLOY_KEY="" NEXT_BUILD_CPUS=2 npm run build`; the auth e2e set and then `npm run test:e2e`; the `/login` bundle measurement (G3). After any edit to a covered file, recompute the digest with `gsd_run query verification.fingerprint` over the same paths.

---

_Verified: 2026-11-15T00:32:24Z_
_Verifier: Claude (gsd-verifier, re-verification at 8356f06)_

---

## Historical record (pre-8356f06, retained verbatim)

The sections below are the previous records as they stood, kept for the evidence trail. They are superseded by the sections above and refer to a0104f6 and earlier.

> Orchestrator update (2026-11-04). The covered digest is refreshed to the value at e18d0aa, because `docs/auth/wallets.md` and `docs/auth/bundle-size.md` changed there. T9: `lib/auth/docs.test.ts` and `lib/env-example.test.ts` pass at e18d0aa, and G2 and G3 are fixed in e18d0aa. T5: the login first load is 214,381 B gzip, against the 280,600 B budget in `bundle-size.md`. T2 and T6: `e2e/auth-sweep.spec.ts` (68 tests) passed at e18d0aa. T11 is not closed. The full run had two failures: `case-study-stage.spec.ts:213` (fails in 2 of 2 runs) and `booking-conflict.spec.ts:164` (failed once, passed on rerun). The 2026-11-01 owner decision allows either accepting the flake classification or requiring a clean full run, and this run is not clean. G5 (the library-marker list), the T11 flake at `auth-phone.spec.ts:109`, and the AID-07 sign-off remain owner items. Status stays `gaps_found`.

## Historical evidence from the incoming branch

The following excerpts preserve the incoming branch’s conflicting report text as historical evidence. Dates, commits, digests, findings and any approvals in these excerpts apply only to their original context; they do not verify the merged tree or close any outstanding human or security gate.

### Incoming report excerpt (original conflict at line 3)

````````text
verified: 2026-11-04T22:26:03Z
status: gaps_found
score: 10/11 truths verified at 931fbcc (T1 to T10); T11 partial (full Playwright suite and CI-parity build not evidenced at HEAD)
````````

### Incoming report excerpt (original conflict at line 63)

````````text
covered_digest: "v3:sha256:60d50735f899c20190eb7b5c52b0d6cb6ad622123207cb291c0743edf12eadae"
````````

### Incoming report excerpt (original conflict at line 72)

````````text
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
````````

### Incoming report excerpt (original conflict at line 145)

````````text
    why_human: "Insert-on-conflict is proven on a fake client (lib/members.test.ts, passed at 931fbcc) and the e2e fake Supabase only; no run against hosted Postgres exists"
````````

### Incoming report excerpt (original conflict at line 161)

````````text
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
````````

### Incoming report excerpt (original conflict at line 191)

````````text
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
````````

### Incoming report excerpt (original conflict at line 245)

````````text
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
````````

### Incoming report excerpt (original conflict at line 343)

````````text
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
````````

