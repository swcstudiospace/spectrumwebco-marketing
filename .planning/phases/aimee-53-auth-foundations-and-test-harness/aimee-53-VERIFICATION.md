---
phase: aimee-53-auth-foundations-and-test-harness
verified: 2026-11-03T09:44:00Z
status: human_needed
score: 8/11 truths verified at HEAD e958d1c (code plus cited suite totals; truths 5 and 9 carry overrides); truths 7, 8 and 9 partial, their e2e runs not in any cited log; 0 code gaps
covered_files:
  - ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-PLAN.md"
  - ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-SUMMARY.md"
  - ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-PLAN.md"
  - ".planning/phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-SUMMARY.md"
  - "app/api/auth/event/route.test.ts"
  - "app/api/auth/event/route.ts"
  - "app/login/page.tsx"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/AuthStatus.tsx"
  - "components/auth/EmailPanel.tsx"
  - "components/auth/RecoveryPanel.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/phone/PhonePanel.tsx"
  - "components/auth/wallet/WalletPanel.tsx"
  - "e2e/auth-oauth.spec.ts"
  - "e2e/login.spec.ts"
  - "e2e/support/build.mjs"
  - "e2e/support/env.mjs"
  - "e2e/support/fake-supabase.mjs"
  - "e2e/support/login.ts"
  - "lib/auth/core/body.test.ts"
  - "lib/auth/core/body.ts"
  - "lib/auth/core/environment.test.ts"
  - "lib/auth/core/environment.ts"
  - "lib/auth/core/errors.test.ts"
  - "lib/auth/core/errors.ts"
  - "lib/auth/core/flow.test.ts"
  - "lib/auth/core/flow.ts"
  - "lib/auth/core/log.test.ts"
  - "lib/auth/core/log.ts"
  - "lib/auth/core/messages.ts"
  - "lib/auth/core/methods.test.ts"
  - "lib/auth/core/methods.ts"
  - "lib/auth/core/pending.test.ts"
  - "lib/auth/core/pending.ts"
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
covered_digest: "v3:sha256:961e378f0db3e358470f3ae515035bb07d85c521024962ebca97c9388f41311d"
behavior_unverified: 3
overrides_applied: 2
overrides:
  - must_have: "AUF-05 / D-12: the availability model adds the relay and CAPTCHA flags read from public configuration"
    reason: "Added in 19bea2c and removed in 5b4fa93 as dead code. lib/auth/core/methods.ts:95 returns google, x, email, phone and wallet only. REQUIREMENTS.md:150 now states the removal."
    accepted_by: "orchestrator review wave (COR-06, commit 5b4fa93); wording check at HEAD"
    accepted_at: "2026-10-28"
  - must_have: "53-02 truth: the baseline spec was green on the unsplit SignIn.tsx and is green again, with no edit, after the split"
    reason: "Four baseline expectations differ by intended copy (COR-01, COR-02). The spec was edited to expect the corrected copy. The DOM selectors did not change (e2e/support/login.ts:114). The e2e result is not verified at e958d1c (see Unverified items)."
    accepted_by: "orchestrator (REVIEW 'Baseline e2e finding'; 53-02 SUMMARY)"
    accepted_at: "2026-10-28"
re_verification:
  previous_status: human_needed
  previous_score: 11/11 (AUF-01 to AUF-06; 2 overrides)
  previous_head: 515c622 (record basis; its e2e run logs were under /tmp/swc-auth and are not cited here)
  verified_head: e958d1c
  gaps_closed: []
  gaps_remaining:
    - "Truths 7, 8 and 9 (harness and baseline e2e at desktop and 390x844): no cited log covers any auth spec at e958d1c. The chain e2e logs cover stage, case-study-stage and motion-recovery only."
    - "Final-tree gate at e958d1c is not green: one timeout in lib/markdown-twin.test.ts (not a covered file). The rerun is not complete (see Evidence logs)."
  regressions: []
  regression_note: "No regression shown. Covered harness files changed after 515c622 (fake-supabase.mjs, login.ts, playwright.config.ts, package.json, the auth-oauth spec, and route.test.ts), so the prior e2e results no longer describe this tree. No auth e2e result exists in the cited logs either way."
---

# Phase 53: Auth Foundations and Test Harness Verification Report

**Phase Goal:** Give every later auth phase one shared contract (error codes and messages, environment detection, a pending-flow record, redacted logging and a telemetry endpoint, an injectable availability model), split the login screen into per-method components around one live region without changing the flows, and prove it with a hermetic Playwright harness (a fake Supabase server, no network to the real project) at desktop and 390x844 (AUF-01 to AUF-06).
**Verified:** 2026-11-03T09:44:00Z at HEAD `e958d1c` (detached worktree `/tmp/swc-verify5`, clean at start)
**Status:** human_needed
**Re-verification:** Yes. The previous record (2026-10-31) went stale because its covered digest changed. No covered implementation file changed in a way that moves a cited line, except the harness and test files listed in the frontmatter `re_verification` block. Code anchors below were re-read at `e958d1c`.

## Verification scope

- HEAD `e958d1c`. The worktree was clean (`git status --short` empty) before and after the reads.
- Read-only commands used: `git rev-parse`, `git status --short`, `git ls-files --error-unmatch`, `git cat-file -e`, `git show -s`, `git log`, `git diff --name-only|--stat|--name-status`, `git show <rev>:<path>`, `grep`, `sed`, `awk`, `ls`, and `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` (read-only) run from `/tmp/swc-verify5`.
- Not run: npm, npx, node test or build runs, vitest, Playwright, `next build`, tsc, eslint, installs, servers.
- Runtime identity (`git diff --name-only 488a767 e958d1c`), output verbatim:
  - `.planning/phases/aimee-48-case-study-engine-stage/aimee-48-VERIFICATION.md`
  - `.planning/phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-VERIFICATION.md`
  - `vitest.config.mts`
  The application runtime at `e958d1c` is therefore identical to `488a767`. Suite and build results logged at `488a767` apply to this phase's covered code. They do not cover `vitest.config.mts`, which changed.
- The fingerprint was run with the 43 implementation files listed in the frontmatter; the tool adds this phase's PLAN and SUMMARY, giving 47 covered entries. `e2e/support/env.mjs` and `e2e/support/build.mjs` were added this pass because they are the harness's own files, imported by the covered harness code, and changed since the prior basis. `lib/auth-methods.ts` (named in `aimee-53-01-PLAN.md` `files_modified`) is absent by design (AUF-05) and is excluded. The phase's CONTEXT, REVIEW and SECURITY documents are not in the digest; the tool adds only PLAN and SUMMARY.

## Evidence logs (cited lines)

| Log | Lines cited | What it shows at its commit |
|-----|-------------|-----------------------------|
| `/tmp/chain-preflight.log` | 13 `ok lint`; 18 `ok typecheck:convex`; 27 `Test Files 204 passed (204)`; 28 `Tests 4139 passed (4139)`; 38 `CONVEX_DEPLOY_KEY not set: building Next.js only`; 228 `ok build`; 229 `gated commit 488a767` | Gated preflight at `488a767`. Keyless build. Passing files are not listed, so only totals are cited. |
| `/tmp/chain.log` | line 5: `06:50:18 PREFLIGHT_EXIT=0 head=488a7679f563f92615d76844acde102e845804bf` | Preflight exit 0 at `488a767`. |
| `/tmp/final-preflight.log` | 6 to 8 dry runs ok; 13 `ok lint`; 18 `ok typecheck:convex`; 26 `lib/markdown-twin.test.ts (6 tests \| 1 failed)`; 33 `Error: Test timed out in 30000ms.`; 46 `Test Files 1 failed \| 203 passed (204)`; 47 `Tests 1 failed \| 4138 passed (4139)` | Gated preflight at `e958d1c`. One timeout under host load, no assertion failure. The build did not run in this run. **This is not a green final-tree gate.** |
| `/tmp/rerun-watch.log` | line 1 only: `09:41:49 watch start head=e958d1c81ed669403bf15f66a05951bd83730e28 load1=21.48 free=6G` | The rerun has started. No `PREFLIGHT_EXIT=0` line exists. `/tmp/final2-preflight.log` does not exist. **The rerun is not cited as a pass.** |
| `/tmp/chain-e2e-head.log` | line 456 `17 failed`; line 474 `24 passed (24.4m)`; specs present: `e2e/stage.spec.ts`, `e2e/case-study-stage.spec.ts`, `e2e/motion-recovery.spec.ts` only | `488a767`. Three specs, 41 tests. No auth spec appears (zero matches for `auth-`, `login.spec`, `auth-oauth`, `auth-wallet`). |
| `/tmp/chain-e2e-control.log` | line 525 `20 failed`; line 546 `20 passed (27.8m)` | `de54c2a`, same three specs. Control only. |

Not cited, by rule: `/tmp/swc-auth/*` (run-A to run-D) and `/tmp/swc-orch/*`, the sources of the prior record's e2e claims. Their contents were not re-read in this pass.

## Goal Achievement

### Observable Truths

Re-verification at `e958d1c`. "Verified" needs the code anchor and the suite result. The suite result is the cited `488a767` total, applied to identical runtime code (see Verification scope). That is a total, not a per-file record, so no single unit file is named as passing.

| # | Truth | Status | Evidence at e958d1c |
|---|-------|--------|---------------------|
| 1 | Every sign-in failure has one code from one exhaustive union with a message and next action (AUF-01) | ✓ VERIFIED | `lib/auth/core/errors.ts:15` `authErrorCodes = [...commonCodes, ...oauthCodes, ...walletCodes, ...smsCodes]`; `:18` `authMessages: Record<AuthErrorCode, AuthMessage>` (a missing message fails typecheck); `:90` `fromSupabaseError`. Suite: `chain-preflight.log:27-28`. |
| 2 | `detectEnvironment` classifies in-app browsers and fails open (AUF-02) | ✓ VERIFIED | `lib/auth/core/environment.ts:29` `MAX_UA_CHARS = 1024`; `:32` `IN_APP` table; `:74` `; wv)` gives `android_webview`; `:75` iOS WebKit without `Safari/` gives `ios_webview`. Suite as truth 1. |
| 3 | A pending flow is a schema-validated record of at most 10 minutes, free of secrets, stored with a fallback chain, and cleared when expired or corrupt (AUF-03) | ✓ VERIFIED | `lib/auth/core/pending.ts:8` `PENDING_KEY = "auth.flow.v1"`; `:9` `PENDING_TTL_MS = 600_000`; `:15` `RECORD_KEYS`; `:36` `validData`; `:57` `end - start > PENDING_TTL_MS` rejected; `:58` `returnTo` must equal `safeReturnPath(returnTo)`; `:96-101` localStorage, then sessionStorage, then memory. Suite as truth 1. |
| 4 | `authLog` writes one redacted line from a closed key set, and `POST /api/auth/event` accepts one schema-validated event of at most 1 KB, answering 204, 400, 413 or 429 (AUF-04) | ✓ VERIFIED | `lib/auth/core/log.ts:67` `LOG_KEYS` closed list; `:72` `authLog`; `:80` one `sink(JSON.stringify(line))`. `app/api/auth/event/route.ts:10` `MAX_BODY_BYTES = 1024`; `:18` `event: z.enum(AUTH_EVENTS)`; `:24` `.strict()`; `:29` 429; `:31-32` `readBoundedText` then 413; `:39` and `:42` 400; `:45` 204. `route.test.ts` changed after the prior record (fresh module per test, `vi.resetModules()`); its runtime result is in the suite total. |
| 5 | `authMethods` lives in `lib/auth/core/methods.ts` with an injectable fetch and cache window, and `lib/auth-methods.ts` is gone (AUF-05) | ✓ VERIFIED (override on relay and CAPTCHA clause) | `lib/auth-methods.ts` absent (`git ls-files` and disk both empty). `methods.ts:20` `DEFAULT_REVALIDATE_SECONDS = 300`; `:27` `revalidateSeconds`; `:43`, `:61` `AbortSignal.timeout(FETCH_TIMEOUT_MS)`; `:75` unconfigured returns all-false; `:85` non-OK settings gives email only; `:95` return `{google, x, email: ext.email !== false, phone, wallet}`. Suite as truth 1. |
| 6 | The login screen is split into AuthKeys, EmailPanel, PhonePanel, WalletPanel, RecoveryPanel and one AuthStatus live region, around a pure flow reducer (AUF-06, split half) | ✓ VERIFIED (code) | `components/auth/SignIn.tsx:12`, `:14-17` imports; `:96` `<AuthKeys>`; `:100` `<EmailPanel>`; `:110` `<WalletPanel>`; `:129` `<RecoveryPanel>`; `:133` `<AuthStatus>`. `AuthStatus.tsx:102` is the single `role="status" aria-live="polite" aria-atomic="true"` paragraph. `app/login/page.tsx:31` `parseLoginFailure`, `:36` `authMethods()`, `:58` `<SignIn>`. `lib/auth/core/flow.ts:32` `phaseForCode`, `:36` `reduceFlow`. The "same DOM as before the split" claim is e2e-dependent and sits in truth 9. |
| 7 | A fake Supabase runs as a second Playwright web server on loopback, the e2e app points at it with a dummy key, nothing in app code imports it, and no browser request names the live project (AUF-06, harness half) | ◐ PARTIAL. Code verified; the e2e claim is not verified | Code: `e2e/support/fake-supabase.mjs:333` `server.listen(PORT, "127.0.0.1", …)`; `:28` `ISSUER` on `127.0.0.1`. `playwright.config.ts:26` `webServer` array; `:29-31` fake server with `/health` readiness; `:34-39` app server with `env: e2eEnv()`; `:31`, `:38` `reuseExistingServer: false`. `e2e/support/env.mjs:16` `e2eEnv()`. A grep of `app`, `lib`, `components` and `convex` for `e2e/support` returned nothing. Not verified: that no browser request reaches the live project (needs an e2e run). |
| 8 | Settings and responses switch per test through control endpoints, and the specs cover Google, X, email, text, wallet and legacy error parameters at 1440x900 and 390x844 (D-13, D-16) | ◐ PARTIAL. Code verified; the spec results are not verified | Control API: `e2e/support/fake-supabase.mjs:268` `POST /__control/reset`, `:272` `POST /__control/config`, `:276` `GET /__control/requests`, `:277` `GET /__control/profiles`. Profiles: `e2e/support/login.ts:14` `PROFILES`; `:16` `mobile 390x844`. Spec outcomes: none cited at e958d1c. |
| 9 | After the split the baseline is green with the same DOM contract; the one divergence is intended copy (53-02) | ◐ PARTIAL (override: "no edit" not literal). Selectors verified; spec result not verified | Selectors: `e2e/support/login.ts:114` `toHaveCount(5)` on the key list; `AuthStatus.tsx:102` `p.auth__status`-class live paragraph; `AuthKeys.tsx:145` `className="auth-key"`. Intended copy: `e2e/login.spec.ts` is unchanged since `f56f7f9`. Not verified: the baseline run at e958d1c. |
| 10 | The availability model keeps the `"x" in ext \|\| ext.twitter` precedence, with a test pinning the live hosted settings shape (regression fix 46e4b51) | ✓ VERIFIED | `lib/auth/core/methods.ts:92` `"x" in ext || ext.twitter ? Boolean(ext.x || ext.twitter) : providerLive(ctx, "x")`. `methods.test.ts` is in the suite. |
| 11 | The fake is one shared stateful server, so Playwright runs one worker (AUF-06 harness) | ✓ VERIFIED (config) | `playwright.config.ts:10` `fullyParallel: false`; `:11` `workers: 1`. The run-log confirmation of "1 worker" is not cited. |

**Score:** 8 of 11 truths verified (1 to 6, 10, 11; truths 5 and 6 are verified with the recorded override or its wording check). Truths 7, 8 and 9 are partial: their code anchors hold, and the e2e results they depend on are not in any cited log. 0 code gaps.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/core/{types,errors,messages,environment,pending,log,report,methods,flow,use-auth-flow,body}.ts` | Shared contract | ✓ VERIFIED (code) | All present at HEAD. `errors.ts:5-6` imports the wallet table and messages (see AWL-07 in the 55 record; it concerns the login bundle, not this phase's contract). |
| `lib/auth/{oauth,wallet,sms}/{codes,messages}.ts` | Lane code and message tables | ✓ VERIFIED (code) | Present; imported by `errors.ts:1-9`. |
| `app/api/auth/event/route.ts` | The one client-to-log endpoint | ✓ VERIFIED (code) | POST only (`:18-45`). |
| `components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx`, `phone/PhonePanel.tsx`, `wallet/WalletPanel.tsx` | Split login screen | ✓ VERIFIED (code) | All present and composed in `SignIn.tsx:96-133`. |
| `app/login/page.tsx` | Imports the new model | ✓ VERIFIED (code) | `:6` `parseLoginFailure`, `:7` `authMethods`. |
| `lib/auth-methods.ts` | Deleted | ✓ VERIFIED | Absent from the tree and from `git ls-files`. |
| `e2e/support/{fake-supabase.mjs,login.ts,env.mjs,build.mjs}`, `e2e/login.spec.ts`, `e2e/auth-oauth.spec.ts` | Hermetic harness and specs | ◐ PARTIAL | Code present. Spec results are not verified at e958d1c. `e2e/auth-oauth.spec.ts` changed after 515c622 (commits 4602262, 554d52a), so the prior 58/58 result (not cited here) no longer describes it. |
| `playwright.config.ts`, `package.json` (`build:e2e`, `e2e:fake`) | Two web servers, ports, dummy key | ✓ VERIFIED (config) | `playwright.config.ts:26-42`. `package.json` `build:e2e` is now `node e2e/support/build.mjs`, and `e2eEnv()` replaces the inline dummy key. The shell-variable set is now resolved in `env.mjs`. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `errors.ts` `authMessages` | lane `messages.ts` tables | Record spread typed `Record<AuthErrorCode, AuthMessage>` | ✓ WIRED | `errors.ts:15-18`. |
| `methods.ts` cache window | `AUTH_SETTINGS_REVALIDATE_SECONDS` | Env read at call time | ✓ WIRED | `methods.ts:27-29`; `playwright.config.ts` env via `e2eEnv()`. |
| `report.ts` | `app/api/auth/event/route.ts` | `AUTH_EVENT_PATH` | ✓ WIRED | `route.ts:10` bound size; `report.ts` unchanged since the prior record. |
| `route.ts` | `log.ts` | `authLog`, `userAgentClass` | ✓ WIRED | Imports in `route.ts`. |
| `pending.ts` | `login-entry.safeReturnPath` | `returnTo` equality | ✓ WIRED | `pending.ts:58`. |
| `e2e/support/login.ts` selectors | component DOM | `.auth__keys .auth-key`, `p.auth__status` | ✓ WIRED (static) | `login.ts:114`; `AuthStatus.tsx:102`; `AuthKeys.tsx:145`. |
| `e2e/support/*` | `e2eEnv()` | Single environment source | ✓ WIRED (static) | `env.mjs:16`; `build.mjs:4` (imports it), `:6` (`spawnSync` with `env: e2eEnv()`). |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `/login` keys | `methods` | `authMethods()` against `/auth/v1/settings` and the probes | Yes in code; in e2e the source is the fake | ✓ FLOWING (code) |
| `AuthStatus` live region | `flow.status` | `describe(failure)` from the normalizers | Yes; copy from the catalog | ✓ FLOWING (code) |
| Telemetry | `reportAuthEvent` to `authLog` | Beacon or keepalive fetch to the route | Unit-proven only; no production log read | ✓ FLOWING (unit) |

### Behavioral Spot-Checks

| Behavior | Source | Result | Status |
|----------|--------|--------|--------|
| Full unit suite incl. `lib/auth/core` tests, at `488a767`, identical runtime | `chain-preflight.log:27-28` | `204 passed (204)`; `4139 passed (4139)` | ✓ PASS (log totals; not re-run) |
| Lint, Convex typecheck, keyless Next build, at `488a767` | `chain-preflight.log:13`, `:18`, `:38`, `:228` | ok | ✓ PASS (log; not re-run) |
| Full unit suite at `e958d1c` | `final-preflight.log:46-47` | `203 passed (204)`; `4138 passed (4139)`; the one failing file is `lib/markdown-twin.test.ts`, outside this phase | ◐ NOT GREEN. Auth files are not the failing file; no auth file is named as failing (inference from the single failing file) |
| Standalone `tsc` at `e958d1c` | none | not run | NOT VERIFIED |
| Keyless build at `e958d1c` | not run at `e958d1c`; `488a767` build log, identical runtime | ok (inference only) | ◐ INFERENCE. Not a build result at this HEAD |
| Auth e2e (`login.spec`, `auth-oauth.spec`, harness at 390x844 and desktop) | none cited | none | NOT VERIFIED |
| Hermetic harness boot and control API | none cited | none | NOT VERIFIED |

Probe execution (Step 7c): no `scripts/*/tests/probe-*.sh` exists in the repo; not applicable.

### Requirements Coverage

| Requirement | Description | Status | Evidence |
|-------------|-------------|--------|----------|
| AUF-01 | Stable code union, messages, normalizers, no raw provider text | ✓ SATISFIED | Truth 1 |
| AUF-02 | `detectEnvironment` with in-app browsers, fails open | ✓ SATISFIED | Truth 2 |
| AUF-03 | Schema-validated pending flow, short expiry, storage chain | ✓ SATISFIED | Truth 3 |
| AUF-04 | `authLog` redacted, `POST /api/auth/event` at most 1 KB | ✓ SATISFIED | Truth 4 |
| AUF-05 | Availability model replaces `lib/auth-methods.ts`, injectable, tested | ✓ SATISFIED with override | Truth 5. `REQUIREMENTS.md:150` now records the removal of the relay and CAPTCHA flags. Owner acceptance of that wording is an owner item. |
| AUF-06 | Per-method split and hermetic Playwright harness at two viewports | ◐ PARTIAL | Split: satisfied in code (truth 6). Harness: code present (truths 7, 11). Desktop and 390x844 e2e results: not verified (truths 8, 9). |

`REQUIREMENTS.md` maps AUF-01 to AUF-06 only to Phase 53. No orphaned requirements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Covered implementation files | n/a | `TODO`, `FIXME`, `XXX`, `HACK`, `as any`, `@ts-ignore`, `not implemented` (grep, this pass) | None | One textual hit: `lib/auth/core/methods.ts:22`, a comment about a timed-out call. Not a marker. |
| `e2e/support/fake-supabase.mjs` | 333 | `console.log` startup banner | Info | Dev-only server banner. |
| `lib/auth/core/log.ts` | 80 | Default sink `console.info` | Info | Intended: one redacted JSON line. |
| `lib/auth/core/use-auth-flow.ts` | n/a | No DOM-level unit test | Info | Covered through e2e only, which is not verified at e958d1c. |
| Security residuals (SECURITY rows 1, 5, 7, 12) | n/a | Fake events possible; limiter per instance; 6-digit codes not redacted; web3 probe spends `rate_limit_web3` | Info | Documented and accepted in `aimee-53-SECURITY.md`. Not re-checked in this pass. |
| `lib/auth/core/rate-limit.ts` | 15-16 | Comment-only change since 515c622 (explains the "unknown" bucket) | Info | Not a covered file; no code change in the limiter. |

## Human Verification Required

These cannot be closed from the repository. Each stays open by name. None is a code gap.

1. **Owner's phone: engine, hydration and in-app browser (device).** Source: 53-CONTEXT "Device checks that remain pending-user". The owner reports the phone make, model, OS and browser version; whether `/login` shows the five keys and "Sign in with a wallet" opens a panel; and whether a page opened from a link inside Gmail behaves differently. Nothing here was tested on a real phone, an old phone, or Safari/WebKit (the harness is Chromium only, D-18). **Open.**
2. **Hosted availability after deploy (Supabase hosted settings and dashboard provider config).** The X key staying enabled depends on the hosted `/auth/v1/settings` shape and the authorize probe on the deployed site. Confirm on the deployed `/login` that X shows enabled, and confirm the X provider state in the Supabase dashboard. **Open.**
3. **Real wallet app, real SMS provider, Gmail behaviour, Reown licence (owner and provider acts).** No real wallet app, SMS provider or Reown licence acceptance was exercised. **Open.**
4. **Owner acceptance of the AUF-05 wording (owner decision).** `REQUIREMENTS.md:150` now records the removal of the relay and CAPTCHA flags, which matches `methods.ts:95`. Whether the owner accepts that wording is an owner decision, not a verifier act. **Open.**

## Unverified Items

- All phase 53 auth e2e specs and their desktop and 390x844 results (truths 7, 8, 9; AUF-06 harness). No cited log covers them at `e958d1c` or `488a767`.
- The harness changes since 515c622 (`playwright.config.ts`, `e2e/support/{fake-supabase.mjs,login.ts,env.mjs,build.mjs}`, `package.json`, `e2e/auth-oauth.spec.ts`) were checked by static reading only.
- Final-tree gate at `e958d1c` is not green (`final-preflight.log:46-47`). The rerun (`rerun-watch.log`) has not completed, so no `PREFLIGHT_EXIT=0` line exists at `e958d1c`.
- Standalone `tsc` at `e958d1c`: not run.
- The mutation check the plan asked for was never run (prior record, unchanged).

## Gaps Summary

No code gaps. Every code-level must-have is present at HEAD and anchored above. Status is `human_needed` because of the device, provider and owner items, and because the e2e evidence for truths 7 to 9 is not in any cited log. Neither reason is a code failure.

---

_Verifier: gsd-verifier (read-only refresh at e958d1c; fingerprint via `gsd-tools query verification.fingerprint`)_
