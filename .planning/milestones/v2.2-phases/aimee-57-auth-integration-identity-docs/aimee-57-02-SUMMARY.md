---
phase: aimee-57-auth-integration-identity-docs
plan: 02
subsystem: auth
tags: [auth, doctor, documentation, env, owner-checklist, e2e, ci-parity, vitest, playwright]
requires:
  - phase: "53"
    provides: auth core, fake Supabase harness, `.env.example` guard
  - phase: "54"
    provides: Google and X lane docs (`docs/auth/oauth.md`)
  - phase: "55"
    provides: wallet lane docs and picker (`docs/auth/wallets.md`)
  - phase: "56"
    provides: text sign-in docs (`docs/auth/sms.md`, `sms-decision.md`)
provides:
  - Read-only auth doctor with value-free PASS/WARN/FAIL output and request guards (AID-04)
  - Env-name and documentation guard (`lib/auth/docs.test.ts`) (AID-05)
  - AUTH-SETUP.md rewritten to the live configuration (AID-05)
  - `docs/auth/` index, architecture, mobile troubleshooting, Convex note, owner checklist (AID-03, AID-05)
  - Desktop wallet-extension regression (AID-06, extension half)
  - CI-parity run and the explicit gap list (AID-07)
affects: [phase-57]
key-files:
  created:
    - lib/auth/doctor.ts
    - lib/auth/doctor.test.ts
    - lib/auth/docs.test.ts
    - scripts/auth-doctor.mjs
    - docs/auth/{README,architecture,mobile-troubleshooting,convex,owner-checklist}.md
    - e2e/auth-extensions.spec.ts
  modified:
    - AUTH-SETUP.md
    - README.md
    - .env.example
key-decisions:
  - D-13 the doctor is a thin CLI over a tested library with injected `fetch` and `env`
  - D-17 Convex is documented, not changed
  - Floor stays at Next's defaults (Safari 16.4, Chrome 94 measured); no browserslist
  - No Edge Function (D-A)
completed: 2026-10-28
---

# Phase 57 Plan 02 Summary

Branch `feat/auth-mobile-login`. Commits: `2f6cd82` (tasks 1 to 5: doctor, docs guard, AUTH-SETUP.md, `docs/auth`, README), `2f32076` (task 6: `e2e/auth-extensions.spec.ts`). Task 7 is the gate run on commit `59e3001` below. Sources: implementer reports `wave3-auth-integration-2.2.md` (tasks 1 to 5) and `wave3-auth-integration-3.3.md` (X regression), `hardening-a-3.3.md`, `fix-c1-1.1.md`, `fix-d-1.1.md`, `uifix-1.1.md`, the CI-parity logs in `/tmp/swc-auth/ci-parity/`, and the files named below, which I opened. Plan 57-01 has its own summary (`aimee-57-01-SUMMARY.md`).

## Built

### Task 1: the read-only auth doctor (AID-04)

- `lib/auth/doctor.ts` (397 lines): checks as pure functions over an injected `fetch` and `env`; every result is `{ level, id, reason }` with `reason` from a closed union, so nothing read from a response or the environment can reach the output. `renderResults` prints `PASS|WARN|FAIL  <check id>  <reason>` and a `summary pass= warn= fail=` line. `exitCode`: 0 with no FAIL, 1 with a FAIL (or a WARN under `--strict`), 2 when a `config.env` result exists (cannot run).
- `scripts/auth-doctor.mjs` (45 lines): `tsImport` of the library, like `scripts/login-health-check.mjs`. `--help` makes no request.
- Request guards (`assertAllowed`, `lib/auth/doctor.ts:121-129`): host allow-list (Supabase host, site host, `api.supabase.com`); POST only to three exact URLs (the two hook routes and the one Web3 probe path); an `authorization` header only to the Management API host and only by GET; an `apikey` header only to the Supabase host. A violation throws, because it would be a bug in the file, not a runtime condition. Each request has an 8 s timeout.
- Checks: reachability and provider flags from public `/auth/v1/settings`; Google and X authorize redirects (302 or 303 to the provider's own host); JWKS has an ES256 key; `/login` answers; both hook routes answer an unsigned POST with 401 (404 is "not deployed", any 2xx is `accepts_unsigned` FAIL); Web3 from the Management API or from one probe when neither settings nor a token can answer; with `SUPABASE_ACCESS_TOKEN`, the Management config checks (phone and hook combinations, email and SMS rate thresholds `EMAIL_RATE_FLOOR` 10 and `SMS_RATE_CEILING` 30, X email optional, CAPTCHA against the site key, canonical host in the site URL and redirect list, chains, email hook).
- Live read-only run against production (2026-10-28, Supabase URL and publishable key taken from the local `.env.vercel-prod`):

| Run | Result |
|---|---|
| No token | 10 PASS, 3 WARN, 0 FAIL, exit 0. WARN: `x.enabled settings_report_off`, `phone.enabled provider_off`, `config.management skipped_no_token` |
| With the implementer's own token in the shell | 18 PASS, 4 WARN. WARN: `x.enabled settings_report_off`, `phone.enabled provider_off`, `config.phone_hook phone_off_hook_on`, `config.email_rate below_floor` |

  Both match the live state read the same day (phone provider off with the SMS hook on; email limit 2 per hour). The WARNs are findings about the project, not doctor faults. `sms.hook` PASS proves the route is deployed, not that its secret is set: the route also answers 401 when `SEND_SMS_HOOK_SECRET` is missing.

### Task 2: env names and documentation guard (AID-05)

- `lib/auth/docs.test.ts` (83 lines, 3 tests): every relative markdown link in `docs/auth/*.md` and `AUTH-SETUP.md` resolves; every `env.NAME` read under `lib/auth`, `app/auth`, `app/api/auth`, `components/auth`, `lib/sms.ts` and `lib/supabase` (platform names excepted) is declared in `.env.example`; no secret-shaped string (Supabase secret or publishable key, webhook secret, JWT, Twilio SID, Resend key, private-key block, Google client id) in the docs, README or `.env.example`.
- The implementer proved the second test by adding an undocumented `process.env.AUTH_UNDOCUMENTED_X` in a scratch file: the guard failed naming it; the file was removed.
- `.env.example`: comments only plus the doctor's `SUPABASE_ACCESS_TOKEN`. `AUTH_SMS_SENDER`, `NEXT_PUBLIC_REOWN_PROJECT_ID` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` were already added by other lanes. The Twilio comment now says the sign-in sender is separate.

### Task 3: AUTH-SETUP.md (AID-05)

Rewritten to the live configuration: sections 0 Orientation, 1 Resend and the Send Email hook (with fallback templates), 2 Send SMS hook and the Phone provider (the old "leave the phone provider off" line was wrong: the toggle must be on for the hook to be reached), 3 Providers, 4 URL configuration, 5 Rate limits and abuse, 6 JWT keys and Convex, 7 Reown project id, 8 per environment, 9 Verify (`node scripts/auth-doctor.mjs`, replacing the stale `external.*` expectations). The hook-secret order differs from the plan: Supabase generates the secret, so the order is sender and provider credentials, secret into Vercel, redeploy, the 401 check, then Phone on.

### Tasks 4 and 5: `docs/auth` set and README (AID-03, AID-05)

- `docs/auth/README.md` (map, commands, index), `architecture.md`, `mobile-troubleshooting.md`, `convex.md`, `owner-checklist.md`, linked to the lane docs `oauth.md`, `wallets.md`, `sms.md`, `sms-decision.md` and to `bundle-size.md` (written by 57-01; the implementer first wrote it as plain text because the file did not exist yet, and the link guard would have failed).
- `convex.md`: no Convex function reads an identity; no `convex/auth.config.ts`; the exact custom-JWT config for later (ES256, JWKS verified live: one ES256 P-256 key); the shared-project risk. `git diff --stat 914669a..HEAD -- convex` is empty.
- `owner-checklist.md`: 12 ordered items at commit `2f6cd82` (13 to 16 were added by the review wave: Reown licence, privacy wording, the X unconfirmed-email check, Phone abuse posture; 16 today), a per-environment table, a device matrix with every row blank, and two supply-chain follow-ups: `next` 16.3.6 (critical per `npm audit` that day, fix is a later release, own PR) and `zod` 4.1.12 (GHSA-mrhx-c7xc-m3w5).
- `README.md`: the sign-in block now lists the methods, where each lives, and the doctor command; two rows added to the env table (per the implementer's report).
- The plan's stale-text greps (`rg` over `AUTH-SETUP.md`, `README.md`; `lib/auth-methods`) print nothing.

### Task 6: desktop extension regression (AID-06, extension half)

- `e2e/auth-extensions.spec.ts` (commit `2f32076`, 666 lines at that commit; 20 tests). Desktop 1440x900 with `--disable-3d-apis` (sign-in does not depend on the stage and software WebGL saturates the host). Mock providers are injected before load: EIP-6963 announcements early and late, the legacy `window.ethereum` and its `providers` array, a multiplexer that lists its wallets, Wallet Standard registration, Phantom-style and Solflare-style globals. Every provider records the ordered methods it receives outside the page; every test ends by asserting that the wallet was asked for a signature and nothing more (no transaction, approval, chain switch or permission request).
- Scenarios: zero, one and several providers listed once each; a late announcement signs in alone; multiplexer routes to the chosen wallet and never shows the wrapper; `window.ethereum` alone; the signed Ethereum and Solana messages name the canonical host and one statement line, never the local host; a wallet that would accept transactions or switches is never asked for any; each failure reaches one status with a support reference, focus stays in the dialog, and retry works; a declined request (4001) returns to the list without an error; keyboard behaviour (Enter opens, Tab and Shift+Tab stay inside, Escape closes, focus returns to the key).
- One expected-fail tripwire (`test.fail`) was written with the spec: "after a failure focus is on an action of the wallet list, not on the dismiss control". At `2f32076` the picker's focus repair (`useSheet` in `components/auth/wallet/WalletPicker.tsx`, a phase 55 file) landed on the header Close button after a failed attempt, so the assertion failed and the tripwire documented it. It was fixed in `3d52053`: focus now lands on the first wallet in the list, else the step's first other action, never on Close; that commit removed the `test.fail` line, so the test is a real assertion and the spec has no expected-fail test left. Whether it passes is recorded in `aimee-57-VERIFICATION.md`, not here.
- Run results are not quoted here. The final end-to-end run is recorded in `aimee-57-VERIFICATION.md` by the verifier.

### Task 7: gates and the gap list (AID-07)

CI-parity run (`/tmp/swc-auth/ci-parity.sh`, mirrors `.github/workflows/ci.yml`) on a clean copy of committed commit `59e3001` (`git archive`, Node 24 host, `NEXT_BUILD_CPUS=2`):

| Step | Result |
|---|---|
| `npm ci` | passed |
| `npm run lint` | passed (no output) |
| `npx next typegen` | passed |
| `npx tsc --noEmit` | passed (no output) |
| `npm test`, default timeouts | **FAILED**: 18 files failed, 45 tests failed, plus one failed suite (a 60 s `beforeAll` hook timeout in `lib/rigs/news-rigs.test.ts`); 2890 passed, 17 skipped (2952 tests), 430 s. The machine was at load 50 or more |
| `npm test -- --testTimeout=120000 --hookTimeout=120000` | passed: 177 files, 2952 tests, 383 s |
| `CONVEX_DEPLOY_KEY="" npm run build` | passed ("Compiled successfully in 8.9min") |

How to read the test row, honestly: the log shows the failed tests carry the message `Test timed out in 5000ms` (the choreography block of 24 shares one message in the log) and the one hook timeout, in unrelated heavy tests (3D rig choreography, PDF rendering, `llms.txt`, sitemap, RSS, meetings, tavus script scans). No `lib/auth`, `app/auth`, `app/api/auth` or `components/auth` test failed. **The default-timeout `npm test` did not pass on this host.** The clean pass is with the 120 s limits, on a loaded machine. It is not a pass of the run as CI executes it; whether CI's default timeout holds on an unloaded runner was not measured here. The build step ran after the timeout-raised test run, in the same copy.

The gap list is the "Owner and device items still pending" section below and `docs/auth/owner-checklist.md`.

## Requirements

| Id | Status | Evidence |
|---|---|---|
| AID-03 | Satisfied in code | `docs/auth/convex.md`; `git diff --stat 914669a..HEAD -- convex` empty; no `convex/auth.config.ts` |
| AID-04 | Satisfied in code | `doctor.ts`, `doctor.test.ts` (29 tests including "sends only GET, plus POST to the two hook paths and the single Web3 probe, and the token only to the Management API by GET" and "never puts an environment value or response text into a rendered line"); live read-only run above |
| AID-05 | Satisfied with a documented gap | docs set, AUTH-SETUP.md, `.env.example`, `docs.test.ts` green. Gap: the doctor's documented command `node --env-file=.env.local scripts/auth-doctor.mjs` fails in this checkout (`FAIL settings.reachable network`) because `.env.local` names a different Supabase project (ref starting `ljea`) that did not resolve from this host; production values were in `.env.vercel-prod`. Recorded in the owner checklist and AUTH-SETUP |
| AID-06 (extension half) | Written; pass status recorded in `aimee-57-VERIFICATION.md` | `e2e/auth-extensions.spec.ts` (20 tests); the former `test.fail` tripwire became a real assertion in `3d52053` after the picker fix; totals in `aimee-57-VERIFICATION.md` |
| AID-07 (gate half) | Satisfied with a documented gap | Install, lint, typegen, tsc and build passed on `59e3001`; `npm test` passes only with `--testTimeout=120000` on a loaded host; every device and dashboard item is listed as a gap |

AID-01, AID-02 and the sweep half of AID-06 belong to plan 57-01.

## Decisions and deviations

- **Management API field names.** The implementer read a real key listing by GET and printed no values. Names used: `external_web3_ethereum_enabled`, `external_web3_solana_enabled`, `hook_send_email_enabled`, `hook_send_sms_enabled`, `security_captcha_enabled`, `external_x_enabled`, `external_x_email_optional`, `external_twitter_enabled`; `site_url` is a string, `uri_allow_list` a comma-separated string. The doctor uses only names it saw, and an absent name is `field_not_reported` (it never guesses).
- **Public `/auth/v1/settings` is not authoritative for X or Web3**: it reports `twitter:false`, no `x` key and no `web3*` keys while both are on. The doctor reads X from `x` or the legacy `twitter` key and flags a settings view that says off (`settings_report_off`); Web3 comes from the Management API or one probe.
- **`SUPABASE_ACCESS_TOKEN` is an uncommented blank line in `.env.example`** (the plan said commented): `lib/env-example.test.ts` scans `lib/` and `scripts/` and needs an uncommented name. The doctor treats blank as unset. Docs say local shell only, never Vercel.
- **Exit code 2** exists (cannot run without config); the plan listed 0 and 1.
- **Floor stays at Next's defaults.** Next 16.3.6 lists Chrome 111, Edge 111, Firefox 111 and Safari 16.4 as default targets; the mobile review measured the real parse floor as Safari 16.4 and Chromium 94 (a class static block in Next's own first-load chunk; MOB-01), so the support text says 94. No `browserslist` was added (D-I; MOB-01 option (b) not taken, so MOB-06 stays n/a). `docs/auth/mobile-troubleshooting.md` states the floor, what a below-floor phone sees, and how to check a phone's version (`13e9397`).
- **No Edge Function** (D-A): `architecture.md` explains why and what a bridge would be. **Convex untouched** (D-B).

## Tests added

| Test file | Tests | Covers |
|---|---|---|
| `lib/auth/doctor.test.ts` | 29 | public checks, Web3 probe (exactly one, or none), Management checks, thresholds, exit codes, config, read-only guard, secrecy |
| `lib/auth/docs.test.ts` | 3 | links, env names, secret shapes |
| `lib/env-example.test.ts` | 3 (existing) | `.env.example` against `lib/` and `scripts/` |
| `e2e/auth-extensions.spec.ts` | 20 | listed under Task 6 |

At implementer time `npx vitest run lib/auth/doctor.test.ts lib/auth/docs.test.ts lib/env-example.test.ts` gave 35 of 35 passing (29 + 3 + 3). After the docs corrections `docs.test.ts` passed again (3 tests, `--testTimeout=120000`). The counts for the vitest files are `it(` declarations I counted in the files and match the implementer's 35.

## What the review wave changed in this phase's files

- **X availability regression (`46e4b51`).** The doctor run exposed that `authMethods()` treated `"x" in ext || "twitter" in ext` as authoritative, so the live shape (`twitter:false`, no `x`) read X as off and the key showed "Soon" in production although the provider is on. Precedence restored in `lib/auth/core/methods.ts` (a false legacy `twitter` no longer decides; the authorize probe does); pinned by the "X precedence" block and the literal-live-payload test in `methods.test.ts`, and by an e2e test in `auth-oauth.spec.ts`. The owner-checklist note on this was rewritten as informational in `59e3001`.
- **Doc corrections (`da4e80c`, `hardening-a-3.3`):** AUTH-SETUP, `DASHBOARD-NOTE.md`, `GMAIL-SETUP.md`, `architecture`, `oauth`, `sms`, `sms-decision`, `owner-checklist` (SEC-02 CAPTCHA wording, SEC-05 linking statement, "Known limitations and accepted risks", checklist items 13 to 16, stale `lib/auth-methods.ts` references).
- **`5b4fa93`:** COR-08 doc fixes (callback is a 307, proxy matcher list, `wallets.md` hand-off section deleted), `.env.example` comment for `NEXT_PUBLIC_SITE_URL` (COR-03).
- **`13e9397`:** `mobile-troubleshooting.md` floor and below-floor behaviour (MOB-01).
- **`59e3001`:** `docs/auth/README.md` line on `NEXT_PUBLIC_*` reads; owner-checklist X note.
- **`7975fa0`:** `docs/auth/wallets.md` ("Build gate") and owner-checklist items 10 and 13: the Reown and WalletConnect code is built only when `NEXT_PUBLIC_REOWN_PROJECT_ID` is set, so the licence decision comes before setting the variable and redeploying, not before the first deploy (phase 55 code; see `aimee-55-REVIEW.md` SEC-06).
- **`3d52053`:** `docs/auth/architecture.md`, `wallets.md` (sign-out now clears leftover WalletConnect storage, SEC-14) and `bundle-size.md` (the `--forbid` list uses the library's own markers, because the licence text is now first-load copy); the picker focus fix and the real assertion in the extension spec (Task 6).
- **`ebcf534`:** not a docs change, but it closes the one open threat recorded in `aimee-57-SECURITY.md`: `POST /api/auth/recovery` reads its body through `readBoundedText(request, 1024)` and answers 413 before any mail work.
- Details and finding ids: `aimee-57-REVIEW.md`.

## Deferred

- MOB-04: a WebGL2 probe before the stage loads three.js. Not done; outside the sign-in surface; recommended to the owner.
- A per-address recovery limit, per-number and per-IP hook-level SMS caps, and running Playwright in CI (no browser binaries on the runner pool). `clearRelayStorage()` on sign-out, listed here before, was done in `3d52053`; the residual is a killed tab never signed out from that browser (SEC-14).
- Supply-chain follow-ups in the owner checklist (`next`, `zod`): own PR.
- Convex identity wiring, identity linking, EIP-1271 and other chains (D-A), a second SMS adapter (D-E): deferred by the phase context.

## Owner and device items still pending

Never reported as passing; all in `docs/auth/owner-checklist.md`.

- Dashboard: Phone provider on only after the hook secret and sender env are live; rate limits (email 2 per hour project-wide today); CAPTCHA decision (leave off until email and wallet send tokens); X Developer Portal and Google Cloud settings; the Reown licence decision (before setting `NEXT_PUBLIC_REOWN_PROJECT_ID`) and then the Reown project id; URL configuration; SMS provider decision; the privacy wording; push and pull-request decision.
- Devices: the owner's old phone with the Gmail app (the Gmail symptom stays an unreproduced hypothesis), a phone with the X app and one logged out of x.com, MetaMask, Coinbase, Trust, Phantom, Solflare, Backpack and OKX mobile deep links, a real Australian handset for a code, notch landscape, VoiceOver and TalkBack, 200% text size, clipboard behaviour in a real old WebView. No phone was available to any agent: every device-matrix row is blank.
- Not verified by the doctor: whether `SEND_SMS_HOOK_SECRET` is set (401 is also returned when it is missing), and any Vercel Preview or local environment.

## Verification

- Commands to re-run: `npx vitest run lib/auth/doctor.test.ts lib/auth/docs.test.ts lib/env-example.test.ts --testTimeout=120000`, then the CI-parity commands in `.github/workflows/ci.yml`. The final end-to-end results and the verifier's judgement are in `aimee-57-VERIFICATION.md`.

## Unit 6D hardening record (SPE-35597, 2026-11-21)

Issue: SPE-34661 (phase 57) + SPE-35597 Unit 6D. Scope: login wiring + `AUTH-SETUP.md` + `docs/auth` + `ensureMember` files named in the plan (disjoint from 6A–6C). Gates/formatters skipped per assignment (edit only); no builds, tests, linters or smoke runs were executed by this unit — the orchestrator verifies once at wave end. Method: static inspection of the owned files plus the acceptance greps below, at HEAD `c9628b8` (verification record `aimee-57-VERIFICATION.md` at `bb70a9a`, `human_needed`, 11/12 truths, T12 present/behaviour-unverified; `git diff --stat bb70a9a..HEAD` over the phase-57 owned files shows only `docs/auth/owner-checklist.md` 1 line — items 13/14 decided 2026-11-15 — so the `bb70a9a` code evidence carries to this HEAD). One doc edit was made where a local check failed (stale bundle-size pointer in `docs/auth/README.md`); no code edit.

| Unit 6D acceptance point | Code evidence (file:line) | Test evidence (file:line, existing) |
|---|---|---|
| Login wired/accessible | `components/auth/SignIn.tsx:20` (key order Google, X, Email, Phone, Wallet), `:38-46` (hydration gate, wallet links until hydration), `:57-66` (failure focus), `:68-86` (stuck hand-off guard), plus `lib/auth/screen.ts` (`isLeftoverOAuthRecord`, `openingStatus`, `scriptsPendingNotice`, `stuckHandoffFailure`); `app/login/page.tsx` passes `methods`/`failure`/`openWallet`/`walletLinks` through | `e2e/login.spec.ts`, `e2e/auth-sweep.spec.ts` (82/82 at `ea6cda0` per verification), `lib/auth/screen.test.ts` — cited from the verification record, not re-run |
| One live region, 44px/16px/safe-area/reduced-motion | `components/auth/AuthStatus.tsx:102` is the sole `role="status"` in the sign-in tree (`grep role="status" SignIn.tsx AuthKeys.tsx` prints nothing outside `AuthStatus.tsx:102`; wallet sheet keeps its scoped region while its dialog is open per `aimee-57-01-SUMMARY.md`); `components/auth/auth.css:6-8` safe-area padding, `:15` `min-height: 44px`, `:88-90` 16px inputs, reduced-motion block | `lib/auth/screen.test.ts`; sweep at 1440×900 / 390×844 / 320×640 green at `ea6cda0` (verification T2) — not re-run |
| Bundle sizes | `docs/auth/bundle-size.md:43` re-measured at `ea6cda0` (2026-11-18): 13 scripts, 232,534 B gzip, within the 280,600 B budget by 48,066 B, `forbidden: []` with the narrowed library-marker `--forbid` list (`bundle-size.md:21-22`); `scripts/auth-bundle-size.mjs` is the measuring script. Framework bumps after `ea6cda0` (Next 16.4.6, dependency upgrades) are unmeasured; no new figure is claimed here | `docs/auth/bundle-size.md:45` + `aimee-57-VERIFICATION.md` T5 — cited, not re-measured (no build per assignment) |
| `ensureMember` idempotent, double call → one row (EC-14/REG-14) | `lib/members.ts:63-86`: select fast path, then `upsert(..., { onConflict: "id", ignoreDuplicates: true }).select("id")` (`INSERT … ON CONFLICT DO NOTHING`); `true` (and welcome mail) only when a row came back; never throws; logs via `authLog` without the user id | `lib/members.test.ts:47-57` (sequential double call: first `true`, second `false`, one row, one mail) and `:59-67` (five concurrent callbacks: one winner, one row, one mail); `:69-76` (email-less member, no mail); `:78-113` (database failure / throwing client / rejecting mailer never fail the sign-in); fake-client `upsert` asserts `{ onConflict: "id", ignoreDuplicates: true }` (`:30-39`) |
| Labelled member per method | `lib/members.ts:45-59` `identityLabel`: email → phone (`+<digits>`) → X handle (`@<preferred_username\|user_name>`, before the wallet branch so a numeric `sub` never labels an X account) → wallet (chain name + 6…4 address from `custom_claims`, then `web3:<chain>:<address>` in `sub`/`identities[]`, never the `web3:…` slice) → `Member` | `lib/members-identity.test.ts:10-14` (email, then phone), `:16-25` (X handle, `user_name` fallback, no doubled `@`), `:27-29` (handle capped), `:31-34` (wallet clipped), `:36-39` (`Member` fallback); `lib/members.test.ts:115-134` (display-name cleaning) |
| Convex compatibility documented | `docs/auth/convex.md:9-15` (no `getUserIdentity`, no `convex/auth.config.ts`, no `ctx.auth`/`ConvexProviderWithAuth`; functions authorise by shared-secret args; browser uses capability tokens; Supabase is identity of record), `:24-38` exact later config (ES256, issuer/JWKS, `applicationID: "authenticated"`), `:52-58` shared-project + build-deploys-Config risk | `git diff --stat bb70a9a..HEAD -- convex/` is empty (this unit); `tsc -p convex/tsconfig.json` exit 0 at `bb70a9a` (verification T8) — cited, not re-run |
| Auth doctor names-only | `lib/auth/doctor.ts:9-44` `DoctorReason` closed union, `:46` `DoctorResult { level, id, reason }`, `:125-134` thrown `assertAllowed` (unknown requests are a bug), `:404-415` `renderResults` prints `PASS\|WARN\|FAIL  <id>  <reason>` + `summary`, `exitCode` 0/1/2; `scripts/auth-doctor.mjs:9-16` usage text ("never a value") | `lib/auth/doctor.test.ts:321` ("sends only GET, plus POST to the two hook paths and the single Web3 probe, and the token only to the Management API by GET"), `:336` ("never puts an environment value or response text into a rendered line") — 29 tests per `aimee-57-02-SUMMARY.md` Task 7 — cited, not re-run |
| `AUTH-SETUP.md` + `docs/auth` match reality | `AUTH-SETUP.md:9-16` stage table names live files (`lib/auth/core/methods.ts` exists; `rg "lib/auth-methods" docs/auth AUTH-SETUP.md README.md` prints nothing — the deleted module is no longer cited); §2 phone-toggle order (secret/sender live before Phone on), §5 CAPTCHA stays off, §8 per-environment names, §9 doctor `PASS/WARN/FAIL <id> <reason>`; `docs/auth/README.md` map + index, `architecture.md`, `convex.md`, `mobile-troubleshooting.md`, `owner-checklist.md` all present; `docs/auth/wallets.md:64` lockfile row names `7556383`/`3f3e5ff` (verification G4) | `lib/auth/docs.test.ts` (links resolve, env names declared in `.env.example`, no secret-shaped strings) and `lib/env-example.test.ts` — in the 994/994 + 4,750/4,750 runs at `ea6cda0`/`bb70a9a` (verification) — cited, not re-run |
| AID-07 / device / dashboard gaps stay `human-needed`/`blocked` | `aimee-57-VERIFICATION.md`: status `human_needed`, 11/12 truths (T12 present, behaviour unverified), `behavior_unverified: 3` (hosted concurrent-callback race, recovery PKCE/service-role timing, `POST /auth/member` keepalive), `human_verification` 10 items (device matrix, real wallets, live OAuth/magic-link round trips, dashboard+doctor run, backfill, flake decision, AID-07 sign-off); `docs/auth/owner-checklist.md:172-189` device matrix every row blank, `:193-195` open decisions (2, 6, 7, 12, 16; items 13/14 decided 2026-11-15) | None — by design; gates/formatters skipped per assignment, orchestrator verifies at wave end |

Doc edit (only change): `docs/auth/README.md:31` said the bundle-size notes were "not linked here until that file lands" and the Index (lines 35–42) omitted `bundle-size.md`, although `docs/auth/bundle-size.md` (15.0 KB) has landed — the line now links `./bundle-size.md` and the Index lists it with a one-line description. `lib/auth/docs.test.ts` guards that relative links resolve, so the new link is pinned by the same guard (cited; the guard was not re-run by this unit).

Status: phase 57 code-side criteria hold at this HEAD (verification `human_needed` stands); AID-07 sign-off, the device matrix, dashboard/credential steps, live round trips, the member backfill and the T12 keepalive stay `blocked`/`human-needed` per `.planning/edge-case-verification.md` EC-14/REG-14 and the gap list above — not complete and not claimed as such. No provider writes; no hosting-restoration claim (Vercel `402 DEPLOYMENT_DISABLED` stays owner/billing).
