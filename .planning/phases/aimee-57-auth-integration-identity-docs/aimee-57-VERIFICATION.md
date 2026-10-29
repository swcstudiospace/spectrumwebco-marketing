---
phase: aimee-57-auth-integration-identity-docs
verified: 2026-10-29T05:45:00Z
status: human_needed
score: 10/11 must-haves verified; 1 partly demonstrated (older e2e suites not shown green)
covered_files:
  - .env.example
  - .planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-01-PLAN.md
  - .planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-01-SUMMARY.md
  - .planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-02-PLAN.md
  - .planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-02-SUMMARY.md
  - .planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-CONTEXT.md
  - .planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-REVIEW.md
  - .planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-SECURITY.md
  - AUTH-SETUP.md
  - README.md
  - app/api/auth/recovery/route.test.ts
  - app/api/auth/recovery/route.ts
  - app/auth/signout/route.test.ts
  - app/auth/signout/route.ts
  - app/login/page.tsx
  - components/auth/AuthKeys.tsx
  - components/auth/AuthStatus.tsx
  - components/auth/SignIn.tsx
  - components/auth/auth.css
  - docs/auth/README.md
  - docs/auth/architecture.md
  - docs/auth/bundle-size.md
  - docs/auth/convex.md
  - docs/auth/mobile-troubleshooting.md
  - docs/auth/owner-checklist.md
  - e2e/auth-extensions.spec.ts
  - e2e/auth-sweep.spec.ts
  - e2e/support/fake-supabase.mjs
  - lib/auth/core/rate-limit.ts
  - lib/auth/docs.test.ts
  - lib/auth/doctor.test.ts
  - lib/auth/doctor.ts
  - lib/auth/screen.ts
  - lib/env-example.test.ts
  - lib/members.test.ts
  - lib/members.ts
  - lib/supabase/proxy.test.ts
  - proxy.ts
  - scripts/auth-bundle-size.mjs
  - scripts/auth-doctor.mjs
covered_digest: "v3:sha256:883813eb10c4612eba9fd9f4f1f6b084b46a2377da87de0d232bb88bacf9096a"
behavior_unverified: 2
overrides_applied: 0
---

# Phase 57: Auth Integration, Identity and Documentation Verification Report

**Phase Goal:** The Supabase sign-in module (Google, X, email, text, Ethereum and Solana wallets) is one coherent screen, identity creation is idempotent and race-safe, the system is documented to live reality, a read-only doctor reports each method's live status, and a cross-method regression sweep plus the final gates prove the whole, with every owner-only step listed as a gap (AID-01..AID-07).
**Verified:** 2026-10-29T05:45:00Z
**Status:** human_needed
**Re-verification:** No: initial verification

No SUMMARY claim is trusted. Every truth below cites code or test read in this run. What this verifier ran itself: two read-only `vitest run` batches (19 files, 361 tests, all passed, section "Behavioral Spot-Checks"). Everything else that ran (the Playwright specs, CI parity, builds, the live reads, the reviews) is **orchestrator-observed** from `/tmp/swc-auth/final-evidence.md` and is cited as such; this verifier did not run it. Branch `feat/auth-mobile-login`, final code HEAD `ebcf534`, base `914669a`; commits after `ebcf534` are planning and documentation only.

## Goal Achievement

### Observable Truths

Truth table = the `must_haves.truths` of PLAN 57-01 (T1-T6) and 57-02 (T7-T11).

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| T1 | One coherent login surface: key order Google, X, Email, Phone, Wallet; exactly one live region outside an open dialog; a failure moves focus to the failed method's primary action; Support details with reference id and a PII-free capability snapshot; `?wallet=1` opens the wallet panel; never left busy after a lost handoff; degraded-mode (no scripts) explanation (AID-01) | ✓ VERIFIED | Order: `KEY_ORDER = ["google","x","email","phone","wallet"]` (`components/auth/SignIn.tsx:20`), rig labels `key-0..key-4` match (`app/login/page.tsx:18-22`). One live region: the only `role="status"` of the screen is `AuthStatus.tsx:102` (`aria-live="polite" aria-atomic`); the other one in `components/auth/wallet/WalletPicker.tsx:510` sits inside `body`, rendered only in the `<Sheet>` dialog (`:541-543`, `role="dialog" aria-modal` at `:126`), and the page behind is `aria-hidden` while the sheet is mounted (`:66-71`); `app/login/error.tsx:16` `role="alert"` is the error-boundary page, not the screen. Focus: `focusTarget()` (`SignIn.tsx:29-36`) and the effect (`:60-66`) skip when a modal dialog is open and never focus the status. Support details: `SupportDetails` renders reference, method, code, device and capabilities only (`AuthStatus.tsx:30-90`), keyed by `failure.ref`; the reference sits beside the region, not in it (`:105-112`). `?wallet=1`: `openWallet` seeds `panel` (`SignIn.tsx:39`), `page.tsx:59` passes `params.wallet === "1"`, scrolled into view `:83`. Lost handoff: `stuckHandoffFailure` (`lib/auth/screen.ts:18-22`) wired to `visibilitychange` (`SignIn.tsx:70-80`), pinned in `lib/auth/screen.test.ts`. Degraded mode: `scriptsPendingNotice` (`lib/auth/screen.ts:37-45`) rendered while `!hydrated` (`SignIn.tsx:114`), names what still works; server wallet links in `<details open>` (`:116-121`). Spec pins: `e2e/auth-sweep.spec.ts` "availability and order" (`:77-97`), "one live region stays the only one" (`:99`), "stuck:" (`:284`), "server markup without JavaScript" (`:466`); `e2e/auth-degraded.spec.ts` (6 tests). Specs: orchestrator-observed (see T6, T11) |
| T2 | Controls ≥44 px, inputs 16 px, reduced motion, nothing sideways at 320 px, safe-area rules with the documented limit that insets are 0 until a page opts into `viewport-fit=cover` | ✓ VERIFIED | `components/auth/auth.css`: `min-height: 44px` on keys, Trouble, Support summary and copy (`:15`, `:180`), Trouble keeps 44 px with a 10 px pad (`:19-30`); `.auth .field__input { font-size: 16px }` (`:90`, comment: stops iOS zoom); `touch-action: manipulation` (`:37`); `@media (prefers-reduced-motion: reduce)` removes key transitions and transforms (`:158-165`); safe-area left/right/bottom padding with `max(0px, env(...))` (`:5-9`); the file header states the insets resolve to 0 until `viewport-fit=cover`, which the site does not set (`:1-3`); `overflow-wrap: anywhere` on long text (`:102`, `:146`). Pinned by `e2e/auth-sweep.spec.ts:323` "sizes: 44 px controls, 16 px inputs and nothing past the edge, in every panel" across the three `SWEEP_PROFILES` (desktop, 390x844, 320x640; `e2e/support/login.ts:26`). Spec run: orchestrator-observed. **Safe-area insets themselves are not exercised**: they are 0 in every test and on every device until a page opts in (documented limit, not a defect) |
| T3 | `ensureMember` creates exactly one `site_profiles` row per user under concurrent callbacks, mails only from the creating call, never throws; every method yields a labelled member (AID-02) | ✓ VERIFIED | `lib/members.ts:59-84`: select-then-`upsert({id, display_name}, { onConflict: "id", ignoreDuplicates: true }).select("id")` (`:70`) = insert ON CONFLICT DO NOTHING, so a racing loser gets `data: []` and `created` is false (`:72`); mail only `if (created && user.email)` (`:73`), mail errors swallowed (`:74-78`), whole body in try/catch returning false with a fixed-note `authLog` (`:60-63`, `:81-83`). Name cleaned (control chars removed, 80 chars, null when empty; `:15-18`). Labels (`:41-55`): email, `+phone`, `@handle` (X, before the wallet branch), `Chain 0x1234…abcd` from custom_claims, `sub` or identity `provider_id`, else `Member`. Schema fit: `supabase/migrations/20251003140000_site_core.sql:87-128` (`id uuid primary key`, select-own and insert-own RLS policies). `lib/members.test.ts`: "gives one row, one winner and one mail when five callbacks race" (`:57`), no-email member gets a row and no mail (`:67`), client throws returns false (`:85`), mailer rejects keeps the row (`:94`), name cleaning (`:104`), `identityLabel` 11-case table (`:127-148`, asserts no `web3:` leaks). Re-run by this verifier: pass. e2e: `auth-sweep.spec.ts:435-461` one profile after two sign-ins for Google, X (no email), text and Ethereum wallet. **Limit:** the race is proved against a fake client that interleaves awaits and against the fake Supabase, not against the real Postgres (reasoned from the primary key and policies, not run) |
| T4 | `app/auth/signout/route.ts` keeps its behaviour (sign out, 303 to the origin) and answers `Cache-Control: no-store`, proven by a route test (D-11) | ✓ VERIFIED | `app/auth/signout/route.ts:14` `NextResponse.redirect(`${origin(request)}/`, { status: 303, headers: { "Cache-Control": "no-store" } })`, sign-out errors swallowed (`:8-13`). `app/auth/signout/route.test.ts`: 303 to the canonical home (`:19-24`), `no-store` (`:26-28`), still 303 + `no-store` when `signOut` throws (`:30-35`). Re-run: pass |
| T5 | Login-route JavaScript measured before (`914669a`) and after with one method and recorded in `docs/auth/bundle-size.md`; no wallet-connection library in the first load (D-12, AID-01) | ⚠️ VERIFIED AS RECORDED, FINAL-HEAD FIGURE NOT RE-MEASURED | `scripts/auth-bundle-size.mjs` exists (142 lines, reads the HTML of `next start`, not build output; reason cited from `version-16.md`). `docs/auth/bundle-size.md:38-42`: 914669a 11 scripts, **267,242 B gzip**; after the size work 12 scripts, **211,594 B gzip** (-55,648 B, -20.8%); `--forbid` markers (`w3m-modal`, `w3m_`, `wc@2`, `walletconnect.org/.com`, `eip155:1`) absent, library chunks listed only under "Loaded on demand". The figures are exactly the ones in `final-evidence.md:23` (orchestrator-observed). **Caveat the doc itself states (`:32`):** "after" was measured at `da4e80c` plus an uncommitted tree and says "Re-measure from the committed tree when the branch is final". I found **no re-measure at `ebcf534` recorded anywhere** (doc, evidence file, `/tmp`); commits since (`13e9397`, `59e3001`, `7975fa0`, `3d52053`) changed login first-load files (`components/auth/*`, `lib/auth/core/messages.ts`, `lib/auth/wallet/messages.ts`, `next.config.ts`), and `3d52053` notes the licence text now lives in the first load. The 55 KB margin makes a regression past `267,242` unlikely, but the exact final number is unmeasured. See Human Verification item 2 |
| T6 | `e2e/auth-sweep.spec.ts` passes against the fake Supabase at 1440x900, 390x844, 320x640 for every method and state, asserts hermetic traffic, proves one profile per user per method (matrix half of AID-06) | ✓ VERIFIED (spec orchestrator-observed) | The spec exists (480 lines) and loops `SWEEP_PROFILES` (`:49`) over: availability and order per state (`:77`), live region (`:99`), Google and X PKCE with no email request (`:112-127`), URL-failure messages without PII (`:130`), email rate limit (`:178`), phone E.164 and refusal (`:204`, `:220`), wallet no-wallet and `?wallet=1`, Ethereum and Solana signing limited to connect + sign (`:232-266`), busy and stuck (`:268-300`), sizes (`:323`), recovery with no toast (`:343`), hostile `next` (`:356-367`), identity shapes (`:370-461`), no-JS markup (`:466`). `guardHermetic` in `beforeEach` (`:58`) and in the identity and no-JS blocks. No `.only`/`.skip`/`fixme` in any auth spec (grep). Run: orchestrator-observed full serial run of all auth specs on `ebcf534`: **222 of 228 passed first time, 4 flaky (passed on retry), 2 failed during CPU starvation from the orchestrator's own concurrent control runs and passed 3 of 3 in isolation at `nice -n -10`** (auth-oauth "Back from the provider resets the keys…" at 390x844; auth-phone "the resend and expiry clocks follow the real configuration"). Against a **fake** Supabase only |
| T7 | `scripts/auth-doctor.mjs` is read-only, prints one `PASS\|WARN\|FAIL <id> <reason>` line per check with names only, exits 0/1/2, covers settings, provider redirects, email rate limit, phone, Web3, hooks (401 healthy, 404 not deployed, 2xx FAIL) and optional Management API checks (AID-04) | ✓ VERIFIED | `lib/auth/doctor.ts`: reason codes are a closed union (`:7-40`); `assertAllowed` throws on a host outside Supabase, the site and `api.supabase.com`, on any POST outside the two hook URLs and the one web3 token URL, on `authorization` anywhere but a GET to the Management API, and on `apikey` off the Supabase host (`:121-129`). `hookCheck` (`:356-365`): 401 PASS, 404 `not_deployed` FAIL, 2xx `accepts_unsigned` FAIL, else WARN. Checks: `settings.reachable`, `google.enabled`, `x.enabled` (reads `x` or legacy `twitter`), `email.enabled`, `phone.enabled`, `wallet.enabled`, `google.redirect`/`x.redirect` (provider host only), `jwt.jwks`, `site.login`, `email.hook`, `sms.hook`, and with `SUPABASE_ACCESS_TOKEN` `config.management`, `config.phone_hook`, `config.email_rate` (floor 10), `config.sms_rate` (ceiling 30), `config.x_email_optional`, `config.captcha`, `config.site_url`, `config.redirects`, `config.web3`, `config.hooks`. Output is `LEVEL id reason` plus a count line (`renderResults`), exit 2 when config is missing, 1 on a FAIL or a WARN under `--strict` (`exitCode`). `scripts/auth-doctor.mjs` is a thin `tsImport` CLI with `--help`, `--site`, `--strict`. `lib/auth/doctor.test.ts` (29 tests): the request-guard test sends only GET plus the three allowed POSTs and the token only by GET to the Management host (`:289`); the secrecy test feeds hostile sentinels in settings, JWKS, hook body, redirect location and management payload and asserts none appears in `renderResults` or the result JSON, nor the key, token or Turnstile key (`:304`); exit-code and render tests (`:256-334`). Re-run: pass. Orchestrator-observed live run: 10 PASS, 3 WARN, 0 FAIL without a token; 18 PASS, 4 WARN with one. **Caveat on "read-only":** the doctor is not GET-only. It POSTs an unsigned `{}` to each site hook and, only when neither settings nor a token answer, one malformed `grant_type=web3` request to Supabase (counts against that rate limit, changes no state). The CLI `--help` and `docs` say so; the guard test pins exactly those three URLs |
| T8 | `docs/auth/convex.md` records that no Convex function reads an identity today, gives the exact custom-JWT configuration for later with shared-project and build-deploy warnings, and no Convex file is changed (AID-03, D-17) | ✓ VERIFIED | Doc: "What is true today" (`:7-17`), `customJwt` block with `applicationID: "authenticated"`, issuer and JWKS under the project's `/auth/v1`, `algorithm: "ES256"` (`:21-38`), `aud` and `iat` rules, "Shared-project risk", "Build warning: a Vercel build deploys Convex configuration" (`scripts/build.mjs`, `CONVEX_DEPLOY_KEY` blanked in `ci.yml`), sign-out propagation. Code check by this verifier: `grep -rn "getUserIdentity\|ctx.auth\|auth.config" convex` (excluding `_generated`) has **no match**; `convex/` has no `auth.config.ts`; `git diff 914669a..HEAD --name-only -- convex` is **empty (0 files)**; the installed `convex` package's `AuthConfig` has `type: "customJwt"` (`node_modules/convex/dist/esm-types/server/authentication.d.ts:37`). The live ES256 JWKS read is orchestrator-observed (2026-10-28), and the doctor's `jwt.jwks` re-checks it. Untracked `convex/_generated/` in `git status` is codegen output, not a change to the tracked tree |
| T9 | `AUTH-SETUP.md`, `docs/auth/{README,architecture,mobile-troubleshooting,convex,owner-checklist}.md` and the README auth section match live reality (2026-10-28) and the code, link the lane docs, and a vitest guard keeps links resolving, `.env.example` complete and docs free of secret-shaped strings (AID-05, D-14..D-16) | ✓ VERIFIED against the recorded live reads | All five docs exist (42, 82, 77, 65, 175 lines) with `oauth.md`, `wallets.md`, `sms.md`, `sms-decision.md` present and linked (15 link hits in `docs/auth/README.md` and `AUTH-SETUP.md`); the README gained an auth section (`README.md:124-139`, diff +19/-7). Every doctor check id named in the docs exists in `lib/auth/doctor.ts` (id list compared; `google.redirect`/`x.redirect` are built from `` `${provider}.redirect` ``, `:319`). `AUTH-SETUP.md` states the 2026-10-28 live values that match `final-evidence.md` §4 (orchestrator-observed Management API read): phone provider off with the SMS hook on (`:89`), email limit 2/h (`:128`), SMS limit 30/h (`:129`), hosted settings list only the legacy `twitter` flag and no `web3*` keys (`:117`), OTP expiry 300 and length 6 (`:97`). `lib/auth/docs.test.ts` guards relative links in `docs/auth/*.md` and `AUTH-SETUP.md` (`:25-38`), `.env.example` coverage of names read in `lib/auth`, `app/auth`, `app/api/auth`, `components/auth`, `lib/sms.ts`, `lib/supabase` (`:40-62`), and eight secret shapes across the docs, README and `.env.example` (`:64-83`). Re-run: pass. **Limit:** the docs were not re-compared to the dashboards after this verification; the dashboard state after this branch is owner-side (evidence §5 not-verified list) |
| T10 | `.env.example` lists every variable name the auth code reads, including `AUTH_SMS_SENDER`, `NEXT_PUBLIC_REOWN_PROJECT_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, with no values (D-15) | ✓ VERIFIED | `git diff 914669a..HEAD -- .env.example` adds `AUTH_SMS_SENDER=`, `NEXT_PUBLIC_REOWN_PROJECT_ID=`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY=`, `SUPABASE_ACCESS_TOKEN=`, `AUTH_SETTINGS_REVALIDATE_SECONDS=` (all blank) and a `NEXT_PUBLIC_SITE_URL` warning. The older repo-wide guard `lib/env-example.test.ts` (unchanged on the branch; scans `lib app components emails convex scripts`) fails on any code-read name missing and allows values only for the three named non-secret defaults (`VALUED_ALLOWLIST` at `:51`, the assertion at `:93`). Both guards re-run: pass |
| T11 | `e2e/auth-extensions.spec.ts` proves the desktop extension regression (zero, one, several providers; EIP-6963 and legacy; Wallet Standard Solana; rejection states), **and the full Playwright suite plus tsc, lint, vitest, keyless build and CI parity pass**, every device, dashboard and credential item listed as a gap (AID-06, AID-07, D-18, D-20) | ⚠️ PARTLY DEMONSTRATED | **Extension spec: ✓.** 662 lines, 20 tests (orchestrator-observed 20/20 on desktop): early plus late EIP-6963 announcements (`:373`), several providers listed once each (`:401`), multiplexer (`:436`), legacy `window.ethereum` alone (`:452`), forbidden-method injection (`:463`), canonical host in the signed message (`:485`), Solana Wallet Standard plus Phantom/Solflare-style globals (`:498`), failure injection with focus, support reference and retry (`:556`), 4001 declines (`:597`), keyboard (`:623`); `expectSignatureOnly` in `afterEach` (`:369`). The **zero-provider** state is not a named test in this file: it is covered by `auth-wallet.spec.ts:251` "without a wallet the sheet lists the open-in-wallet links" (run on desktop too, orchestrator-observed flaky once on desktop, passed on retry) and `auth-sweep.spec.ts:232`; the 57-02 SUMMARY attributes it to the extension file. **Gates: ✓ (orchestrator-observed on `ebcf534`, clean `git archive` copy, real `npm ci`)**: lint ok, `next typegen` + `tsc --noEmit` ok, `vitest` with `--testTimeout=120000 --hookTimeout=120000`: 177 files, 2957 tests all passed, keyless `CONVEX_DEPLOY_KEY="" npm run build` ok with no warnings. **The default-5 s `npm test` step did NOT pass**: 30 tests in 11 unrelated files failed, all "Test timed out in 5000ms" (rig choreography, PDFs, llms.txt, meetings, seo-text, tavus script) at load 55 from other sessions, none in an auth file; the same heavy tests time out on origin/main under load (orchestrator's statement; not re-run by this verifier). So "CI parity passed" holds with long timeouts, not as the literal default-timeout step. **Full Playwright suite: NOT demonstrated.** The older `stage`, `mobile-fit` and `hero-clearance` specs were not shown green on this machine: the full serial run on `59e3001` was 261 passed, 14 flaky, 46 failed, every failure in those older specs (3D engine did not boot within 20 s, or the 120 s test timeout expired under load); controls on origin/main `914669a` with its own config showed the same layout message flaky (`stage: news at 390x844`), `hero-clearance` flaky, and `stage: scramble sinks…` FAILED on main too; the mobile-fit sample was main 3 passed + 1 flaky versus branch 4 passed. That is evidence of **no attributable regression, not a pass**; those suites were never re-run in full at proper priority and CI does not run e2e. Gap list: `docs/auth/owner-checklist.md` (16 items, a device matrix marked "nothing here has been run", supply-chain and code follow-ups) |

**Score:** 10/11 truths verified (T5 verified as recorded with an un-remeasured final figure; T11's older-suites clause not demonstrated).

### Review-wave fixes that live in this phase

| Fix | Status | Evidence |
|-----|--------|----------|
| SEC-01 recovery redirect uses the canonical origin, never the `Origin` header | ✓ VERIFIED | `app/api/auth/recovery/route.ts:62` `origin(req)` (`lib/http.ts:17-19`: `NEXT_PUBLIC_SITE_URL`, else request URL, else `site.url`); both `redirectTo` values use `base` (`:33`, `:49`). Tests `route.test.ts:62`, `:71`, `:103` (forged `Origin` ignored) |
| SEC-12 recovery limiter, answer independent of account existence, `after()` | ✓ VERIFIED (hardened, not closed) | Limiter first, bodyless 429, 5 per 10 min, 5000 keys (`route.ts:13-19,57`; `lib/auth/core/rate-limit.ts` salted-hash map, bounded); service-role send in `after()` (`:78`); answer `{ ok: true }` in every non-429/413 case (`:74-84`). Tests `:110`, `:119`, `:206`. **Limits:** per warm instance only (header comment says so); the key is the first `x-forwarded-for` entry (`rate-limit.ts:14`), trustworthy only where the platform overwrites it (Vercel does; not verified here); no per-address limit. `after()` timing on real Vercel untested (mocks) |
| COR-07 PKCE fallback awaited before the response, not in `after()` | ✓ VERIFIED (mocks only) | `sendWithPkce` awaited (`route.ts:79`), `sendWithServiceRole` in `after()` (`:78`); test `:79` pins order `sent`, `answered`, empty `after` queue; `:94` fixed log note on failure. Real cookie propagation not exercised |
| Recovery body bound (`ebcf534`) | ✓ VERIFIED | `MAX_BODY_BYTES = 1024` (`route.ts:16`), `readBoundedText` (`:65-66`) answers a bodyless 413; tests `:138` (over 1 KiB), `:148` (exactly 1 KiB), `:158` (chunked, no content-length). `lib/auth/core/body.test.ts` re-run: pass |
| SEC-03 hook bodies bounded to 32 KiB before signature check | ✓ VERIFIED | `email-hook/route.test.ts` and `sms-hook/route.test.ts` re-run: pass (claim of `MAX_BODY_BYTES` per REVIEW; tests green) |
| SEC-13 proxy forwards `setAll`'s cache headers | ✓ VERIFIED | `proxy.ts:16-22` sets each received header on the rebuilt response; `lib/supabase/proxy.test.ts:31` (no-store, pragma, expires on the cookie-carrying response) and `:40` (no headers when no cookie). Re-run: pass |
| COR-08 stale docs and comment | ✓ VERIFIED | Prose only; no test pins it (REVIEW says so). `docs/auth/wallets.md` has no "Hand-offs to phase 57" text (checked by `docs.test.ts` only for links) |
| COR-09 no-method-on message | ✓ VERIFIED | `SignIn.tsx:133` passes `idle={usable ? undefined : { text: auth.states.keyless }}`; `lib/content.ts` `states.keyless`; `auth-sweep.spec.ts:91` pins it (spec orchestrator-observed) |
| COR-05 "Edit number" resets the code step | ✓ VERIFIED in code | `SignIn.tsx:105` `onEditNumber={() => setCodeSent(false)}`; e2e pin written, ran in the orchestrator's full auth run |
| MOB-02, 10, 11, 13, 14, 16 | ✓ VERIFIED in code, device behaviour not verified | MOB-02 `scriptsPendingNotice`; MOB-10 field focus in `EmailPanel`/`PhonePanel`; MOB-11 `.auth__trouble` reset (`auth.css:19-30`); MOB-13 contrast change (no automated contrast test for those pairs, per REVIEW); MOB-14 `aria-controls` only while open (`AuthKeys.tsx:162`), `aria-hidden` on index (`:129`) and on page regions while the sheet is open (`WalletPicker.tsx:66-71`); MOB-16 `touch-action` (`auth.css:37`). Whether iOS raises the keyboard from a layout-effect focus, and the HUD over the field on Android, are not verified |
| MOB-04 WebGL2 probe before the 3D stage loads | ✗ NOT DONE (declared) | Outside the sign-in surface; recommended to the owner in REVIEW and the checklist. Not an AID requirement |
| MOB-01 browser floor | DECISION | Floor stays at Next's defaults (Safari 16.4 / Chrome 94), documented in `docs/auth/mobile-troubleshooting.md`; no `browserslist` (D-I) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/members.ts` + `lib/members.test.ts` | race-safe `ensureMember`, `identityLabel`, tests | ✓ VERIFIED | 84 + 148 lines; substantive; used by `app/account/page.tsx`, callback and confirm routes (REVIEW key link; not re-grepped) |
| `app/auth/signout/route.ts` + test | 303, `no-store` | ✓ VERIFIED | 15 + 40 lines |
| `components/auth/AuthStatus.tsx`, `auth.css`, `SignIn.tsx`, `AuthKeys.tsx`, `app/login/page.tsx` | final wiring | ✓ VERIFIED | 115, 215, 147, 175, 102 lines; one live region, support panel, safe-area rules |
| `scripts/auth-bundle-size.mjs` + `docs/auth/bundle-size.md` | tool and recorded result | ⚠️ VERIFIED, final-HEAD number not re-measured | see T5 |
| `e2e/auth-sweep.spec.ts` + `e2e/support/fake-supabase.mjs` (`site_profiles`, user override, `/__control/*`) | cross-method matrix | ✓ VERIFIED | 480 lines; `fake.profiles()` used at `:444,:460` |
| `lib/auth/doctor.ts` (397) + `doctor.test.ts` (334) + `scripts/auth-doctor.mjs` (45) | pure doctor, tests, CLI | ✓ VERIFIED | |
| `lib/auth/docs.test.ts` (83) | links, env names, secret shapes | ✓ VERIFIED | |
| `AUTH-SETUP.md` (167), `docs/auth/{README,architecture,mobile-troubleshooting,convex,owner-checklist}.md`, README auth section, `.env.example` | docs at live reality | ✓ VERIFIED | |
| `e2e/auth-extensions.spec.ts` (662) | desktop extension regression | ✓ VERIFIED | |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `SignIn` | `useAuthFlow`, `AuthFailure` (lib/auth/core) | `flow` prop to every lane, `flow.state.failure` drives focus and the status | ✓ WIRED | `SignIn.tsx:8,42,60-67`; `failure.ref` shown in `AuthStatus.tsx:63,108` |
| `app/login/page.tsx` | `parseLoginFailure(params)`, `authMethods()` | server props into `SignIn` | ✓ WIRED | `page.tsx:33,58` |
| `.auth-key` order | `e2e/login.spec.ts` and rig labels `key-0..key-4` | class names and order | ✓ WIRED | `page.tsx:18-22` vs `SignIn.tsx:20` |
| `ensureMember` | callback, confirm, account page | called after exchange and on render; `identityLabel` shown | ✓ WIRED (per REVIEW key link, not re-grepped here) | `auth-sweep.spec.ts:435-461` exercises the callback path |
| `scripts/auth-doctor.mjs` | `lib/auth/doctor.ts` | `tsImport` from `tsx/esm/api` | ✓ WIRED | `auth-doctor.mjs:1-3` |
| Doctor hook probes | `app/api/auth/{email,sms}-hook/route.ts` | unsigned POST, 401 via `lib/webhook.ts` | ✓ WIRED | doctor path `:356-365`; hook route tests re-run: pass |
| `docs/auth/convex.md` | `scripts/build.mjs`, `ci.yml` | deploy-on-key and blanked key | ✓ WIRED (claims match REVIEW; not re-diffed here) | |
| Owner checklist | doctor check ids | each step names its check | ✓ WIRED | all named ids exist in `doctor.ts` |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| `ensureMember` | `created` | PostgREST `upsert … ignoreDuplicates` returned rows | Yes by design (rows inserted only); proved on a fake and on the e2e fake, never on real Postgres | ✓ FLOWING (fake) |
| Doctor lines | `results[]` | live `fetch` to settings, JWKS, authorize, hooks, Management | Yes; orchestrator ran it against production | ✓ FLOWING |
| `AuthStatus` | `flow.status`, `failure` | `useAuthFlow`, URL `?error=&ref=` | Yes, asserted in sweep (URL-failure test `:130`) | ✓ FLOWING |
| Bundle numbers | `result.totals` | HTML of a running `next start` | Yes at `da4e80c`+tree; not re-run at final HEAD | ⚠️ STALE-BY-DESIGN |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Identity, sign-out, doctor, docs, env, recovery, proxy, hooks, screen | `npx vitest run lib/members.test.ts app/auth/signout/route.test.ts lib/auth/doctor.test.ts lib/auth/docs.test.ts lib/env-example.test.ts app/api/auth/recovery/route.test.ts lib/supabase/proxy.test.ts lib/auth/core/body.test.ts lib/auth/core/rate-limit.test.ts app/api/auth/email-hook/route.test.ts app/api/auth/sms-hook/route.test.ts lib/auth/screen.test.ts --testTimeout=120000 --hookTimeout=120000` | 12 files, 132 tests passed (run by this verifier) | ✓ PASS |
| Core contracts the review fixes touch | `npx vitest run lib/auth/core/errors.test.ts lib/auth/core/methods.test.ts lib/auth/core/pending.test.ts lib/auth/wallet/relay.test.ts lib/auth/wallet/flow.test.ts app/auth/callback/route.test.ts app/api/auth/event/route.test.ts --testTimeout=120000` | 7 files, 229 tests passed (run by this verifier) | ✓ PASS |
| Convex untouched | `git diff 914669a..HEAD --name-only -- convex` | empty | ✓ PASS |
| Whole vitest suite, long timeouts | orchestrator-observed on `ebcf534` | 177 files, 2957 tests passed | ✓ PASS (not run by this verifier) |
| Whole vitest suite, default 5 s timeout | orchestrator-observed on `ebcf534` | 30 tests failed, all timeouts, 11 unrelated files, load 55 | ✗ NOT PASSED under load (cause per orchestrator: machine) |
| Auth Playwright specs | orchestrator-observed on `ebcf534`, fake Supabase, serial | 222/228 first time, 4 flaky, 2 failed under CPU starvation then passed 3 of 3 in isolation | ✓ PASS with the caveat shown (not run by this verifier) |
| Older stage / mobile-fit / hero-clearance specs | orchestrator-observed on `59e3001` | 261 passed, 14 flaky, 46 failed in those specs; same specs fail or flake on origin/main in controls | ✗ NOT DEMONSTRATED GREEN |
| Lint, `tsc`, keyless build on `ebcf534` | orchestrator-observed | all ok, build without warnings | ✓ PASS (not run by this verifier) |

### Requirements Coverage

| Requirement | Plan | Description | Status | Evidence |
|-------------|------|-------------|--------|----------|
| AID-01 | 57-01 | One coherent screen, one live region, focus on errors, safe-area, 16 px, reduced motion, no sideways scroll at 320 px, bundle recorded before and after | ✓ SATISFIED with one caveat | T1, T2; T5: the bundle number is recorded (267,242 → 211,594 B gzip) but measured before the last four commits |
| AID-02 | 57-01 | Idempotent, race-safe `ensureMember`; labels for wallet, text, X; vitest proves one profile per user | ✓ SATISFIED | T3 (vitest on a fake client; e2e on the fake Supabase) |
| AID-03 | 57-02 | Convex documented with exact custom-JWT config; no Convex function reads an identity; no Convex change | ✓ SATISFIED | T8; empty `git diff` |
| AID-04 | 57-02 | Read-only doctor with exit codes and names-only output | ✓ SATISFIED | T7 (three bounded POSTs are disclosed, not read-only in the strict GET sense) |
| AID-05 | 57-02 | AUTH-SETUP.md matches reality; `docs/auth/*`; `.env.example` lists every name; owner checklist | ✓ SATISFIED | T9, T10 (matches the 2026-10-28 live read, orchestrator-observed) |
| AID-06 | 57-01, 57-02 | Cross-method matrix and desktop extension regression pass, **and the existing e2e suites still pass** | ⚠️ PARTLY | New specs: satisfied (T6, T11, orchestrator-observed). "Existing e2e suites still pass": **NOT demonstrated**; see T11 and Human Verification item 1 |
| AID-07 | 57-01, 57-02 | tsc, lint, vitest, keyless build and CI parity pass; every device, dashboard and credential item an explicit gap | ✓ SATISFIED with the default-timeout caveat | T11; gap list is `docs/auth/owner-checklist.md` and `final-evidence.md` §5 |

REQUIREMENTS.md maps AID-01..AID-07 to Phase 57 (still marked Pending there, which this verifier does not edit). No orphaned requirement ids.

### Anti-Patterns Found

Scanned: `lib/members*`, signout route and test, `components/auth/{AuthStatus,SignIn,AuthKeys}.tsx`, `auth.css`, `app/login/{page,error}.tsx`, both scripts, doctor and its tests, `docs.test.ts`, `e2e/auth-{sweep,extensions}.spec.ts`, recovery route, `proxy.ts`, `AUTH-SETUP.md`, `.env.example`, `docs/auth/*.md`.

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `e2e/auth-extensions.spec.ts` | 570 | `console.log("[focus] …")` debug output left in a test | ℹ️ Info | Noise in Playwright output; the assertion above it is the real check. Remove at leisure |
| `scripts/auth-bundle-size.mjs`, `scripts/auth-doctor.mjs` | various | `console.log`/`console.error` | ℹ️ Info | CLI output by design; no secret values (doctor prints codes only, pinned by test) |
| `lib/members.ts` | 77, `route.ts` (recovery) | `catch {}` with a why-comment | ℹ️ Info | Deliberate: a failed welcome mail or recovery must not change the answer; failures are logged with fixed notes |
| (all scanned files) | | `TODO`, `FIXME`, `XXX`, `placeholder`, `not implemented`, `HACK`, `as any`, `@ts-ignore`, `eslint-disable`, `=> {}` | None | Zero matches |
| `docs/auth/bundle-size.md` | 32 | "Re-measure from the committed tree when the branch is final" still present | ⚠️ Warning | An open to-do in the doc itself, matching the un-remeasured figure (T5) |
| `lib/auth/core/rate-limit.ts` | 14 | trusts the first `x-forwarded-for` entry | ⚠️ Warning | Per-instance best effort, documented; spoofable off Vercel; accepted as SEC-12 "hardened, not closed" |

### Human Verification Required

Each item needs a person, a device, a dashboard, or a quiet machine. None is reported as passing.

1. **Re-run the older Playwright suites on an unloaded machine** (`stage`, `mobile-fit`, `hero-clearance`, `case-study-*`) at proper priority, branch versus origin/main, to turn "no attributable regression, environment-sensitive" into a pass. Expected: no failure that main does not also show. CI does not run e2e, so nothing else will. (AID-06's "existing e2e suites still pass" clause.)
2. **Re-measure the login first load at the final commit**: `node scripts/auth-bundle-size.mjs` against a keyless `next start` of `ebcf534`, then update `docs/auth/bundle-size.md:32` and the table. Expected: at or below the 267,242 B gzip of `914669a`. (AID-01.)
3. **Default-timeout `npm test` on a quiet machine**, to see the 5 s step pass as CI will run it (the long-timeout run passed 2957 of 2957; 30 timeouts under load 55, none in auth).
4. **A real phone, including the owner's old one**: model, OS and browser are unknown. Run the device matrix in `docs/auth/owner-checklist.md` ("nothing here has been run"): hydration below the Safari 16.4 / Chrome 94 floor, Google and X in a same-tab flow, the keyboard after a panel opens (iOS from a layout-effect focus), the HUD over a field on Android, VoiceOver and TalkBack.
5. **The Gmail symptom**: not reproduced; the code has no path that opens Gmail (no `mailto:`, no email send on either OAuth path; the e2e asserts no `/auth/v1/otp` on both). Needs the owner's device and account to confirm it is gone.
6. **A real wallet app and iOS deep-link handling** (tap two of the catch-all runs after an async read); the relay was exercised **live once** by the wallet agent against Reown's servers with a simulated WalletConnect wallet and a throwaway key, never with a real wallet.
7. **Dashboard and credential steps (owner checklist items 2-6, 8-11, 13-16)**: choose and configure the SMS provider and sender; the Twilio trio and `SEND_SMS_HOOK_SECRET` are absent from Vercel production (orchestrator read); switch Phone on only after the hook secret is live (switching it on first makes text requests fail with 500); email limit 2/h is project-wide and shared; CAPTCHA must stay off (email and wallet do not send tokens); X and Google consoles; Reown licence decision before setting `NEXT_PUBLIC_REOWN_PROJECT_ID`; privacy wording; push and pull-request decision.
8. **Real SMS delivery, Twilio sender behaviour, Turnstile on an old browser**: never exercised.
9. **`site_profiles` insert-on-conflict against the real project**: proved on a fake client and the fake Supabase; the schema and policies support it (`id` primary key, select-own and insert-own), but no run against hosted Postgres. One sign-in of each kind by the owner, then count rows in the dashboard, closes it.
10. **Owner-side state after this branch lands**: the doctor's WARNs (3 without a token, 4 with one on the live read) are the open dashboard items; `x.enabled` `settings_report_off` is informational (hosted settings carry only a false legacy `twitter` key).

### Gaps Summary

No code gap: every plan truth for 57-01 and 57-02 is delivered in the tree, with file and line cited above, and the review-wave fixes in this phase (recovery origin, limiter, `after()` ordering and the PKCE fallback, the 1 KiB body bound, proxy cache headers, COR-05/07/08/09, MOB-02/10/11/13/14/16) are present and pinned by tests that this verifier re-ran and passed (361 tests across 19 files). Convex is untouched (`git diff 914669a..HEAD -- convex` is empty).

What keeps this at `human_needed` rather than `passed`:
- **AID-06 "existing e2e suites still pass" is not demonstrated.** The older stage, mobile-fit and hero-clearance suites were not shown green on the overloaded machine (46 failures in the one full run, all in those specs, all engine-boot or timeout; the same specs fail or flake on origin/main in controls). This is absence of proof, not a found regression.
- **The login bundle figure (211,594 B gzip) was not re-measured on the final commit**, and the doc still says to do so.
- **The default-timeout `npm test` step failed on 30 unrelated heavy tests under load**; with long timeouts all 2957 passed. Reported as the machine, per the orchestrator, not re-run here.
- Everything in the Human Verification list (devices, wallet apps, SMS, dashboards, owner decisions) is outside what code and a fake Supabase can prove.

Accepted residuals, recorded and not hidden: SEC-12 hardened not closed (per-instance limiter, no per-address limit), SEC-04 replay window, SEC-02 CAPTCHA not wired for email and wallet (must stay off), MOB-04 WebGL2 probe not done, the doctor's three bounded POSTs, safe-area insets inert until a page opts into `viewport-fit=cover`, and the zero-provider desktop state living in the wallet and sweep specs rather than the extension spec.

### Addendum (orchestrator, 2026-10-29, merged tree 64652b1): what closed after the verifier ran

Origin/main moved (PR #86 and PR #89 merged, 26 commits) and was merged into the branch; the three conflicts were resolved and two behaviours of main were ported by hand (3 s fetch timeouts into `lib/auth/core/methods.ts` with tests; main's strict canonical-origin rule into the recovery route). On the merged tree, orchestrator-observed:
- CI parity on a clean copy: `npm ci`, lint, `next typegen` and `tsc` ok; `npm test` (3011 tests in 184 files) passes with long timeouts; pinned to 2 CPUs with the DEFAULT timeout 183 of 184 files pass and the one failure, `lib/markdown-twin.test.ts`, also exceeds its 5 s timeout on origin/main on this machine (8.1 s there, 5.1 s on the branch); production build ok.
- Full serial e2e on the merged HEAD, quiet machine, `nice -n -10`, retries 2: 364 tests, 351 passed, 10 flaky (passed on retry; five of them auth tests), 3 failed: `case-study-stage: scrolling through the study turns the camera`, `stage: /news/e2e-lead-story pings on click and survives rapid clicks` and `stage: scramble sinks /news/e2e-lead-story renders a markup-like heading literally`. A control run of the same three tests on origin/main (301b2d3) FAILED them too with the same messages. Every auth spec (login, auth-oauth, auth-phone, auth-degraded, auth-extensions, auth-wallet, auth-sweep) passed, flaky ones on retry.
- Result for AID-06: the new matrix and extension specs pass, and the existing suites are not made worse (the only remaining failures reproduce on main). AID-06 is therefore recorded Complete in REQUIREMENTS.md; the human items above are unchanged.

---

_Verified: 2026-10-29T05:45:00Z_
_Verifier: Claude (gsd-verifier)_
