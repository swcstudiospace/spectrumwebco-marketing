---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-11-03T09:50:00Z
status: human_needed
score: 6/11 truths verified at e958d1c (T3, T4, T7, T8, T9, T10: code read plus unit-test INFERENCE); T1 partial; T2, T5, T6, T11 not verified (no e2e or bundle evidence at e958d1c); owner item T11 flake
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
covered_digest: "v3:sha256:f09ef6e27c78554849b4b60786417cca35569fd18c96d22826281c42bb31b32d"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 11/11 (T11 flake accepted by owner, 2026-11-01)
  previous_covered_digest: "v3:sha256:507f5e00fff2044b3f68dd658c71aafc403e51ce6a6f84010f3d7261c78622a4"
  previous_head: a147187
  previous_code_head: 28e19a9
  head: e958d1c
  working_tree: "clean at e958d1c for every covered path (git status --short empty). The uncommitted app/globals.css edit recorded at a147187 is committed in the tree at e958d1c (+16 lines)"
  gaps_closed: []
  gaps_remaining:
    - "T2, T6, T11: the Playwright suites (auth-sweep, auth-extensions, auth-oauth, auth-phone) are not in any cited e2e log at e958d1c. The 384-test run and the 140-test run recorded in the prior record are not in this refresh's evidence set and are not cited"
    - "T5: login-route bundle bytes not re-measured at e958d1c. lib/content.ts (imported by app/login/page.tsx:8) changed by 3 lines after the prior measurement"
    - "T11 flake auth-phone.spec.ts:109 is not re-observed at e958d1c; owner decision must be restated against this tree"
  stale_line_citations_corrected:
    - "lib/members.ts upsert: prior record :70, now :74"
    - "app/auth/signout/route.ts: 303 and no-store now at :16; error logging added at :10-13 and :20"
  regressions: []
  regression_note: "No regression shown by a cited log. Covered-set drift since a147187 (14 covered files: AUTH-SETUP.md, README.md, app/auth/signout/route.ts, app/auth/signout/route.test.ts, app/globals.css, e2e/auth-extensions.spec.ts, e2e/auth-oauth.spec.ts, e2e/auth-phone.spec.ts, e2e/auth-sweep.spec.ts, e2e/support/fake-supabase.mjs, lib/auth/core/rate-limit.ts, lib/content.ts, lib/members.test.ts, lib/members.ts) was re-read. Unit files pass in the e958d1c vitest totals (INFERENCE). The only failing test in that run is lib/markdown-twin.test.ts, which is not covered."
owner_decisions:
  - item: "T11 e2e flake auth-phone.spec.ts:109 (intermittent failure of the disabled Soon-key test; tap at :114 outside viewport)"
    decision: "Recorded in the prior record (a147187, 2026-11-01): owner accepted the classification as an intermittent flake, not root-caused. NOT carried forward as an accepted decision for e958d1c. It remains an owner decision and must be restated against this tree. If the flake is shown to be a real failure, or a further run fails, the status becomes gaps_found"
    accepted_by: "Owner (prior session); re-confirmation pending"
    accepted_at: "2026-11-01 (prior record only)"
  - item: "AID-07 sign-off (ROADMAP Phase 57 gate)"
    decision: "Open for the owner"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "owner-checklist decisions: SMS provider and sender (item 2), CAPTCHA on or off (item 6), other Supabase switches (decision), account linking (item 7), push or pull-request decision (item 12), Reown and WalletConnect licence (item 13), privacy wording"
    decision: "Open. docs/auth/owner-checklist.md:173-175 lists them as undecided"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "REQUIREMENTS.md:189 (AID-06) contains a pointer to an 'aimee-57-VERIFICATION.md addendum'. This record has no addendum section"
    decision: "Owner to decide whether an addendum is wanted or the pointer is removed. Not edited here"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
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
  - test: "Device matrix in docs/auth/owner-checklist.md (every cell blank) on the owner's old phone, one recent iPhone and one recent Android: Google, X, Email link, Text code, and the eight wallet rows; plus landscape with a notch, 200% text, VoiceOver and TalkBack on the status line and wallet sheet, X with and without the X app, and Gmail's in-app tab"
    expected: "Each method completes on the device; focus and keyboard behave; screen readers announce the single live region"
    why_human: "Real devices, OS versions and assistive technology are outside code and the fake Supabase. owner-checklist.md:150 (.env.local note), :152 (heading 'nothing here has been run') and :171 (further checks that need a person)"
  - test: "Real wallet app on iOS and Android (not the simulated wallet): connect, sign and deep-link return"
    expected: "Signature completes and the visitor is signed in; the catch-all deep-link runs do not stall"
    why_human: "Requires a real wallet app and a human to approve the signature"
  - test: "Real text sign-in code through the chosen provider and sender (owner-checklist items 2 to 4, 16), and Turnstile on an old browser"
    expected: "Code arrives from the configured sender; Turnstile loads and gates only the text panel"
    why_human: "Live provider and carrier behaviour; the provider and sender are still a decision (owner-checklist.md:175, item 2) and Phone stays off until the hook secret is live"
  - test: "Dashboard and credential steps, owner checklist item 1 and items 5 to 15"
    expected: "scripts/auth-doctor.mjs reports the owner-owned lines as PASS once the owner has acted; remaining WARNs match the recorded decisions"
    why_human: "Owner decisions and dashboard changes on the hosted project. docs/auth/owner-checklist.md:173-175 lists the open decisions. The doctor was not run in this refresh (forbidden by the assignment)"
  - test: "Sign in once per method on the live site, then count site_profiles rows in the dashboard"
    expected: "One row per user per method"
    why_human: "Proven only on a fake client and the e2e fake (behavior item 1)"
  - test: "On the owner's device and account, sign in with Google and confirm no Gmail window opens"
    expected: "No Gmail; sign-in completes in the app"
    why_human: "Not reproduced in code or the fake. No mailto: or email send is on either OAuth path (asserted in e2e, not run here)"
---

# Phase 57: Auth Integration, Identity and Documentation Verification Report

**Phase Goal:** One coherent login screen across all methods with idempotent member creation, documented Convex compatibility, a read-only auth doctor, rewritten setup documentation and a cross-method regression sweep (AID-01..07).
**Verified:** 2026-11-03T09:50:00Z
**Status:** human_needed
**Re-verification:** Yes. Supersedes the 2026-11-01T08:38:27Z record (prior head a147187, code head 28e19a9, covered digest 507f5e00...). Refreshed at HEAD e958d1c in the clean worktree /tmp/swc-verify5. The prior record's Playwright, CI-parity and preflight logs under `/tmp/swc-orch` and `/tmp/swc-auth` are not in this refresh's evidence set and are not cited.

## Verification scope

- HEAD e958d1c, detached worktree `/tmp/swc-verify5`. `git status --short` is empty, so every covered path is committed and unedited.
- Commands used (read-only only): `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` (read-only), `git status`, `git diff --name-only`, `git diff --stat`, `git diff`, `git log`, `git merge-base`, `git cat-file -t`, `git show --stat`, `grep`, `sed`, `ls`, `test -f`, `date`. No npm, npx, node test or build run, vitest, playwright, install or server.
- Runtime identity (shared evidence item 3): `git diff --name-only 488a767 e958d1c` returned `.planning/phases/aimee-48-case-study-engine-stage/aimee-48-VERIFICATION.md`, `.planning/phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-VERIFICATION.md` and `vitest.config.mts`. No app runtime file differs from 488a767, so the build evidence at 488a767 (E1) covers this tree's runtime code. Confirmed by this refresh.
- Covered-set drift since the prior record (`git diff --stat a147187 e958d1c` over the covered paths): 14 covered files changed, listed in `re_verification`. This is larger than the prior record assumed, which said covered code was unchanged since 28e19a9. Each changed file that a truth rests on is re-read below, or the truth is marked not verified.
- Diff evidence beyond the covered set (not part of this phase's digest): `app/api/auth/email-hook/*`, `app/auth/confirm/*`, `app/api/auth/event/route.test.ts`, `lib/auth/wallet/links.ts` and `app/api/tavus/tools/auth.test.ts` changed since a147187. They are outside this phase's covered set and are not assessed here.
- Unchanged since a147187 (empty diff, checked): `components/auth/auth.css`, `components/auth/SignIn.tsx`, `components/auth/AuthStatus.tsx`, `components/auth/AuthKeys.tsx`, `lib/auth/doctor.ts`, `scripts/auth-doctor.mjs`, `docs/auth/owner-checklist.md`, `docs/auth/bundle-size.md`, `lib/auth/docs.test.ts`, `lib/env-example.test.ts`, `.env.example`, `app/login/page.tsx`, `app/api/auth/recovery/route.ts`.
- `git diff --name-only 2e4e988 e958d1c -- convex` lists 20 Convex files. The prior record's T8 said no Convex file changed by this phase; that statement is no longer literally true at e958d1c. T8 is re-checked by grep and by the typecheck line below, and the 20 files are not attributed to this phase.
- Not run and not cited: `/tmp/swc-orch/*`, `/tmp/swc-auth/*` (prior record's logs), `/tmp/chain-tsc*.log`, `/tmp/chain-test*.log`.

## Evidence logs

| Ref | Log | Exact line(s) cited | What it covers |
|-----|-----|---------------------|----------------|
| E1 | `/tmp/chain-preflight.log` (gated preflight at 488a767) | :13 `ok lint`; :18 `ok typecheck:convex`; :27 `Test Files  204 passed (204)`; :28 `Tests  4139 passed (4139)`; :38 `CONVEX_DEPLOY_KEY not set: building Next.js only, Convex functions are not deployed.`; :228 `ok build`; :229 `gated commit 488a767` | Lint, convex typecheck, all vitest files, keyless Next build at 488a767 |
| E2 | `/tmp/chain.log` | line 5: `06:50:18 PREFLIGHT_EXIT=0 head=488a7679f563f92615d76844acde102e845804bf` | Exit code of E1 |
| E3 | `/tmp/final-preflight.log` (gated preflight at e958d1c, per the shared context) | :13 `ok lint`; :18 `ok typecheck:convex`; :32-33 `FAIL |node| lib/markdown-twin.test.ts ...` and `Test timed out in 30000ms.`; :46 `Test Files  1 failed | 203 passed (204)`; :47 `Tests  1 failed | 4138 passed (4139)` | Vitest at e958d1c: every file except `lib/markdown-twin.test.ts` passed. No assertion failed. **No build ran in this log.** Its header names `/tmp/swc-final`, which no longer exists (`git -C /tmp/swc-final rev-parse` fails); its HEAD is cited from the shared context, not checked here |
| E4 | `/tmp/rerun-watch.log` | Only line: `09:41:49 watch start head=e958d1c81ed669403bf15f66a05951bd83730e28 load1=21.48 free=6G`; no `PREFLIGHT_EXIT` line at 09:50 UTC | Rerun on a quieter host: **not complete, not cited as passed** |
| E5 | `/tmp/final2-preflight.log` | File absent | Not run |
| E6 | `/tmp/chain-e2e-head.log`, `/tmp/chain-e2e-control.log` | head: :456 `17 failed`, :474 `24 passed (24.4m)`; control: :525 `20 failed`, :546 `20 passed (27.8m)` | Three specs only: `e2e/stage.spec.ts`, `e2e/case-study-stage.spec.ts`, `e2e/motion-recovery.spec.ts`. **None of the auth specs in this phase's covered set is in E6.** No e2e evidence for this phase at either head |

Not verified from any cited log: the auth Playwright suites at e958d1c (`auth-sweep`, `auth-extensions`, `auth-oauth`, `auth-phone`, `auth-wallet`, `login`, `auth-degraded`); the login-route bundle bytes; the `--forbid` run; CI parity at e958d1c.

## Goal Achievement

### Observable Truths

Truth table = `must_haves.truths` of PLAN 57-01 (T1–T6) and 57-02 (T7–T11), re-checked at e958d1c. "INFERENCE" marks a result that rests on the vitest totals (E1, E3) rather than a per-file log.

| # | Truth | Status | Evidence (at e958d1c) |
|---|-------|--------|------------------------|
| T1 | One coherent login surface: key order, one live region, focus to the failed method, Support details, `?wallet=1`, degraded mode (AID-01) | ⚠️ PARTIAL: code verified; behaviour not verified | `components/auth/SignIn.tsx:20` `KEY_ORDER = ["google", "x", "email", "phone", "wallet"]`; `components/auth/AuthStatus.tsx:102` `role="status" aria-live="polite" aria-atomic="true"`; `app/login/page.tsx:39` `<SpinePage rig="gate" ...>`; `:62` `openWallet={params.wallet === "1"}`. Focus, Support details and degraded mode are only exercised by `e2e/auth-degraded` and `e2e/login`, neither in E6. NOT VERIFIED for behaviour |
| T2 | Controls ≥44 px, 16 px inputs, reduced motion, nothing sideways at 320 px, safe-area rules (AID-01) | ❌ NOT VERIFIED | `components/auth/auth.css` unchanged since a147187. The test "sizes: 44 px controls, 16 px inputs and nothing past the edge, in every panel" is at `e2e/auth-sweep.spec.ts:323`, and that spec changed (+18 lines) since a147187. No cited log runs it |
| T3 | `ensureMember` creates one `site_profiles` row per user under concurrent callbacks; every method yields a labelled member (AID-02) | ✓ VERIFIED (code; unit tests INFERENCE; hosted race is behavior item 1) | `lib/members.ts:74` `supabase.from("site_profiles").upsert({ id: user.id, display_name: name \|\| null }, { onConflict: "id", ignoreDuplicates: true }).select("id")`; the comment at `:73` gives the ON CONFLICT DO NOTHING reason. `:76` `created = Array.isArray(inserted.data) && inserted.data.length > 0`; `:77` welcome mail only when `created && user.email`. New since a147187: a failed welcome mail is now logged (`:78-80`, `authLog`) instead of silently swallowed. `lib/members.test.ts` (changed +17) INFERENCE from E1/E3 |
| T4 | `app/auth/signout/route.ts` answers 303 to the origin with `Cache-Control: no-store` (D-11) | ✓ VERIFIED (code; unit tests INFERENCE) | `app/auth/signout/route.ts:16` `NextResponse.redirect(\`${origin(request)}/\`, { status: 303, headers: { "Cache-Control": "no-store" } })`. New since a147187: `:10-11` a refused global sign-out is logged (`logSignOutFailure`), `:13` the throw path is logged, `:20` helper; the redirect is unchanged. `route.test.ts` (changed +14) INFERENCE from E1/E3 |
| T5 | Login-route JS measured before and after with one method and recorded; no wallet-connection library in first load (D-12, AID-01) | ❌ NOT VERIFIED at e958d1c | Recorded figures remain in `docs/auth/bundle-size.md` (before and after figures in "Result" at `:35`; "Re-measured at a0e7a01 (2026-10-31)" at `:100`). These are recorded numbers, not a measurement at e958d1c. `lib/content.ts` is imported by `app/login/page.tsx:8` and changed by 3 lines since a147187, so the login bytes are not re-measured. The forbid-list result at a0e7a01 is not in the evidence set |
| T6 | `e2e/auth-sweep.spec.ts` passes for every method and state at desktop, 390x844 and 320x640 against the fake Supabase; hermetic; one profile per user (matrix half of AID-06) | ❌ NOT VERIFIED at e958d1c | The prior record's 140/140 result is at fe2a962 and its log is not in the evidence set. `e2e/auth-sweep.spec.ts` changed (+18 lines) and `e2e/support/fake-supabase.mjs` changed (+5/-2) since a147187. Not run at e958d1c |
| T7 | `scripts/auth-doctor.mjs` read-only; one `PASS\|WARN\|FAIL <id> <reason>` per check, names only; exit 0/1/2; covers settings, redirects, email rate, phone, Web3, hooks, Management API (AID-04) | ✓ VERIFIED (code; unit tests INFERENCE; live run is an owner item) | `lib/auth/doctor.ts:2-3` ("every result a fixed PASS\|WARN\|FAIL line"; "Nothing read from a response or the environment is ever copied into a result"). `scripts/auth-doctor.mjs:21` usage text `Exit: 0 no FAIL, 1 a FAIL (or a WARN with --strict), 2 the doctor could not run.`; `:39` `process.exit(2)`; `:45` `process.exit(exitCode(results, { strict }))`. `lib/auth/doctor.test.ts` INFERENCE from E1/E3. The doctor was not run (the assignment forbids it) |
| T8 | `docs/auth/convex.md` records that no Convex function reads an identity today, gives the custom-JWT configuration, and no Convex file changed by this phase (AID-03) | ✓ VERIFIED (re-scoped; see Verification scope) | `docs/auth/convex.md:9` "No Convex function calls `getUserIdentity`". `grep -rn getUserIdentity convex` at e958d1c returns no match (exit 1). `typecheck:convex` ok at e958d1c (E3 :18). The clause "no Convex file changed by this phase" is not re-verified: `git diff --name-only 2e4e988 e958d1c -- convex` lists 20 files, none of which is in this phase's covered set. The 2026-10-28 live JWKS read is not re-run |
| T9 | `AUTH-SETUP.md`, `docs/auth/*`, README auth section match live reality and the code; links resolve; `.env.example` complete; docs free of secret-shaped strings (AID-05) | ✓ VERIFIED (code and unit tests INFERENCE; dashboard steps are owner items) | `lib/auth/docs.test.ts:25` "every relative markdown link resolves to a file"; `:43` "every name the auth code reads is declared in .env.example"; `:75` "no auth doc, README or .env.example carries a secret-shaped string". `AUTH-SETUP.md` (+2 lines) and `README.md` (+5 lines) changed since a147187 and are covered only by INFERENCE. "Match live reality" is not verified: it needs the dashboard |
| T10 | `.env.example` lists every variable the auth code reads, with no values (D-15) | ✓ VERIFIED (unit tests INFERENCE) | `lib/env-example.test.ts:67` "lists every code-read env name"; `:87` "carries values only for the documented non-secret defaults"; `:96` "never ships GOOGLE_CALENDAR_ID". `.env.example` unchanged since a147187 |
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression; **and** the full Playwright suite, tsc, lint, vitest, keyless build and CI parity pass (AID-06, AID-07) | ❌ NOT VERIFIED at e958d1c; owner decision on the flake remains open | The full-suite result in the prior record (384 tests, 383 passed, 1 failed at a147187) is not in the evidence set and is not cited. The one failure named there was `e2e/auth-phone.spec.ts:109:9`, which at e958d1c is the test `the key is a disabled Soon key while the provider is off and opens nothing`. Its failing action was the `tap({ force: true })` at `:114`, preceded by `scrollIntoViewIfNeeded()` at `:113`. Whether that step removes the flake is not verified. Vitest, lint and the keyless build pass at e958d1c only as E1/E3 totals; `e2e/auth-extensions.spec.ts` is not run |

**Score:** 6/11 truths verified at e958d1c (T3, T4, T7, T8, T9, T10; code read, unit tests INFERENCE). T1 is partial (code present, behaviour not verified). T2, T5, T6 and T11 are not verified at this head, because the cited evidence does not run the e2e suites or measure the bundle.

### Required Artifacts / Key Links

| Link | Status | Details |
|------|--------|---------|
| login → `SignIn`/`AuthStatus` → `members.ts` | ✓ WIRED (read) | `app/login/page.tsx:8` imports `auth` from `lib/content`; `SignIn.tsx:20`; `AuthStatus.tsx:102`; `members.ts:74` |
| `/api/auth/recovery` → `after()` or PKCE | ✓ WIRED (read) | `app/api/auth/recovery/route.ts:78` `if (serviceKey) after(() => sendWithServiceRole(...))`; `:79` `else await sendWithPkce(email, base)`; `:84` `return NextResponse.json({ ok: true })`. Behaviour is behavior item 2 |
| doctor CLI → `lib/auth/doctor.ts` | ✓ WIRED (read) | `scripts/auth-doctor.mjs:45` |
| sign-out route | ✓ WIRED (read) | `app/auth/signout/route.ts:10-16` |

### Anti-Patterns (covered files)

A grep for `TBD`, `FIXME` and `XXX` over the covered auth files (`app/api/auth`, `app/auth/signout`, `components/auth`, `lib/auth`, `lib/members*.ts`, `lib/content.ts`, `e2e/auth-*.ts`, `e2e/support/fake-supabase.mjs`, `docs/auth`) returned no match at e958d1c.

## Human Verification Required

These items stay `human_needed` by name. None is reported as passing.

### 1. Device matrix (owner checklist)

**Test:** `docs/auth/owner-checklist.md:152-171`, every cell blank: old phone, recent iPhone, recent Android; eight wallet rows; landscape with a notch; 200% text; VoiceOver and TalkBack; X with and without the X app; Gmail's in-app tab.
**Expected:** Each method completes on the device; focus and keyboard behave; the single live region is announced.
**Why human:** Real devices and assistive technology. The checklist records that nothing here has been run (heading at `:152`, further checks at `:171`).

### 2. Real wallet app
**Test:** A real wallet app on iOS and Android, not the simulated wallet: connect, sign, deep-link return.
**Why human:** Requires a human to approve the signature.

### 3. Real text sign-in code and Turnstile
**Test:** Owner checklist items 2 to 4, 16.
**Why human:** Live provider and carrier behaviour; the provider and sender are open (`owner-checklist.md:175`).

### 4. Dashboard and credential steps
**Test:** Owner checklist item 1 and items 5 to 15.
**Why human:** Hosted dashboard changes. `.env.local` in this checkout names a non-production project, so the doctor reports FAIL `settings.reachable` there (`owner-checklist.md:150`). Not run here.

### 5. Sign in once per method on the live site
**Test:** Then count `site_profiles` rows in the dashboard. **Expected:** one row per user per method. **Why human:** Behavior item 1.

### 6. Gmail window on Google sign-in
**Test:** On the owner's device and account, sign in with Google and confirm no Gmail window opens. **Why human:** Not reproduced in code or the fake.

## Owner Items

- **T11 flake (`e2e/auth-phone.spec.ts:109`):** accepted by the owner in the prior record on 2026-11-01 as an intermittent flake, not root-caused. This refresh does not carry that acceptance forward. It remains an owner decision and must be restated against e958d1c. If the flake is shown to be a real failure, or a further run fails, the status becomes `gaps_found`.
- AID-07 sign-off, open for the owner.
- Owner checklist decisions (SMS provider and sender, CAPTCHA, other Supabase switches, account linking, push or pull-request, Reown and WalletConnect licence, privacy wording). `docs/auth/owner-checklist.md:173-175`.
- `REQUIREMENTS.md:189` (AID-06) contains the pointer to an "aimee-57-VERIFICATION.md addendum". This record has no addendum section. Not edited here.

## Accepted residuals, recorded and not hidden

- SEC-12 hardened, not closed (per-instance limiter, no per-address limit, one-hop trust assumption). `lib/auth/core/rate-limit.ts` gained a comment at e958d1c (+2 lines) that makes requests without a forwarding header share the "unknown" bucket on purpose.
- SEC-04 replay window; SEC-02 CAPTCHA not wired for email and wallet (must stay off); MOB-04 WebGL2 probe not done; the doctor's three bounded POSTs; safe-area insets inert until a page opts into `viewport-fit=cover`.
- Hosted-project behaviour (`behavior_unverified` items 1 and 2) is not counted in the score.
- Not present in this clean worktree: `convex/_generated/aimee-57-01-PLAN.md` (noted by the prior record as an untracked copy). `git status --short` is empty at e958d1c.
- Neither E1 nor E3 contains a `tracked files are modified` line (grep count 0). The worktree is clean at e958d1c.

## Gaps Summary

**Code gaps found by reading: none.** T3, T4, T7, T8, T9 and T10 are present and wired at e958d1c. Changes since a147187 (signout logging, welcome-mail logging, `CustomClaims` parsing in `members.ts`, the `rate-limit.ts` comment, the `lib/content.ts` string) do not break a read path.

**Why `human_needed` and not `passed`:** the device, provider, owner and hosted-dashboard items remain open by name. Four truths (T2, T5, T6, T11) need an e2e run or a bundle measurement that is not in the evidence set at e958d1c. The T11 flake is an owner decision and is not re-accepted here. The rerun that would give the final-tree gate is not complete (E4), so the final-tree gate is **not** described as green.

---

_Verified: 2026-11-03T09:50:00Z_
_Verifier: Claude (gsd-verifier)_
