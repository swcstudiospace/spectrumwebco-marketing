---
phase: aimee-53-auth-foundations-and-test-harness
slug: auth-foundations-and-test-harness
status: gaps_found
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
refresh_status: current_tree_reassessed_partial
refresh_task: Validate53 Nyquist refresh
refresh_correlation: validate53-2026-11-26
---

# Phase 53 — Nyquist validation (fresh over the current tree)

Fresh VALIDATION.md reconstructed over the **current tree** at HEAD
`928ea76` from `.planning/milestones/v2.2-REQUIREMENTS.md` AUF-01..AUF-06
(lines 159–168), `aimee-53-01-PLAN.md`, `aimee-53-02-PLAN.md`,
`aimee-53-01-SUMMARY.md`, `aimee-53-02-SUMMARY.md`, `aimee-53-SUMMARY.md`
(Unit 5C), `aimee-53-UAT.md`, `aimee-53-REVIEW.md`, `aimee-53-SECURITY.md`
and `aimee-53-VERIFICATION.md` (`passed` at `ea6cda0`, 2 overrides).
There was no prior `aimee-53-VALIDATION.md` in this phase dir before this
file; the prior `aimee-53-VERIFICATION.md` report is stale at HEAD (see
below). Nothing outside this file was created or modified.

`gsd-tools query verification.status` for this dir reports **stale**
(moved file: `package.json`) — the `ea6cda0` verification does not bind
this tree. This refresh does not re-bind it; it re-derives the Nyquist map
from the current sources and two fresh targeted runs (vitest + tsc +
Playwright `--list` enumeration).

Verdict: **PARTIAL (`nyquist_compliant: false`, `status: gaps_found`)**.
Every AUF requirement has an automated behavioural core that was re-run
green at HEAD (AUF-01, AUF-02, AUF-03, AUF-04, AUF-05, and the split +
harness halves of AUF-06 via the vitest suites), but three standing
items are recorded below and **not** waived: (GAP-1) the real-phone /
in-app-browser device leg (UAT 12, transferred to phases 41/54/55 via
`docs/OWNER-ACTIONS-v2.2.md` §4b); (GAP-2) the hosted X availability leg
(UAT 13, transferred to phase 54 AOA-04); (GAP-3) the browser-executed
e2e leg (enumerated here, not run — needs a keyless/`build:e2e` build +
server and is the wave gate's). A `true` claim would fabricate coverage
for legs this refresh did not observe.

Scope note (G1 wallet clause): the 53-02 must-have "login.spec.ts
covers … wallet sign-in" is **superseded by phase 55 D-19**
(`aimee-55-CONTEXT.md:83`). At HEAD `e2e/login.spec.ts` holds **no
wallet sign-in block** — only key-presence mentions of the wallet key
(`:40`, `:44`). Wallet behaviour is covered by
`e2e/auth-wallet.spec.ts` and the wallet tests in `e2e/auth-sweep.spec.ts`
(Ethereum/Solana web3 grant, no-wallet `?wallet=1` sheet). This is the
same supersession already recorded as an override in
`aimee-53-VERIFICATION.md` frontmatter; it is scoped here as a
documented reallocation, not counted as a coverage hole.

## Gate evidence (this auditor, at HEAD 928ea76)

- `npx vitest run lib/auth/core/errors.test.ts lib/auth/core/environment.test.ts lib/auth/core/pending.test.ts lib/auth/core/log.test.ts lib/auth/core/report.test.ts app/api/auth/event/route.test.ts lib/auth/core/methods.test.ts lib/auth/core/flow.test.ts` → **8 files, 342 tests, all passed** (2.90 s test time, 6.18 s wall).
- `npx tsc --noEmit` → **exit 0, no diagnostics**.
- `npx playwright test e2e/login.spec.ts --list` → **14 tests enumerated**
  (7 per profile × 2 profiles: keys/settings, Google, X, email, text,
  legacy errors, hermetic — no wallet sign-in block, per D-19).
  Enumerated only; **not executed** — execution needs a built server and
  the fake Supabase and is a browser gate out of scope for this refresh.
- `npx playwright test e2e/auth-sweep.spec.ts --list` → **68 tests
  enumerated** (including wallet Ethereum/Solana, busy-lock, stuck
  handoff, 44px/16px sizes, hostile `next`, identity, no-JS anchors).
  Enumerated only; not executed.
- Read-only source greps at HEAD: `lib/auth-methods.ts` absent with no
  importers; `components/auth/` split present (`SignIn.tsx`, `AuthKeys.tsx`,
  `AuthStatus.tsx`, `EmailPanel.tsx`, `RecoveryPanel.tsx`,
  `phone/PhonePanel.tsx`, `wallet/WalletPanel.tsx`); `e2e/support/fake-supabase.mjs`
  present (Node built-ins only). No `TBD|FIXME|XXX` over the phase-53
  trees (per VERIFICATION re-verification; re-grep not repeated — the
  vitest suites above pin the behaviour).
- Not run: full `npx vitest run`, `npm run lint`, keyless `npm run build`,
  e2e execution — left to the orchestrator's wave gates. No live Supabase /
  provider read was performed, so hosted availability is carried from
  `aimee-53-VERIFICATION.md` (2026-11-18) and flagged as GAP-2, not
  asserted as HEAD proof.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1 (`lib/**/*.test.ts`, `app/**/*.test.ts`); @playwright/test on bundled Chromium (`testDir: "e2e"`) |
| **Config file** | `vitest.config.mts`, `playwright.config.ts` |
| **Quick run command** | `npx vitest run lib/auth/core/errors.test.ts lib/auth/core/environment.test.ts lib/auth/core/pending.test.ts lib/auth/core/log.test.ts lib/auth/core/report.test.ts app/api/auth/event/route.test.ts lib/auth/core/methods.test.ts lib/auth/core/flow.test.ts` |
| **Full suite command** | `npx vitest run` && `npm run test:e2e -- e2e/login.spec.ts` (orchestrator wave gates; e2e enumerated, not executed, in this refresh) |
| **Estimated runtime** | Targeted vitest 8 files / 342 tests about 2.9 s at HEAD |
| **Live / provider harness** | None in the repo. Real-phone and hosted-provider legs have no runnable test file (GAP-1/GAP-2) |

## Requirement Verification Map

| Req | Behaviour at HEAD | Automated test (re-run green unless noted) | Status |
|-----|-------------------|---------------------------------------------|--------|
| AUF-01 | One exhaustive error-code union (`lib/auth/core/catalog.ts:17` exhausts `authErrorCodes` over common/oauth/wallet/sms; `lib/auth/core/errors.ts` owns `fromSupabaseError` / `fromCallbackParams` / `fromProviderError` via `mapSupabaseError`/`mapCallbackParams` lane tables by method; `Record<AuthErrorCode, AuthMessage>` fails `tsc` on any missing code — deferred wallet copy via `async describeLazy`). No raw provider text reaches the UI: normalizers read only `name`/`status`/`code` and the legacy provider-off regex, never copies the message. | `lib/auth/core/errors.test.ts` (messages exhaustive, no `supabase`/`gotrue` text, `validation_failed` collision resolved per method, 429/504/network/offline branches). Re-run: 342-file vitest — errors.test.ts included, green. | ✅ green |
| AUF-02 | `detectEnvironment(ua)` (`lib/auth/core/environment.ts:68`, "Pure and fail-open") classifies all 14 `InAppBrowser` values + `android_webview` + `ios_webview`, OS (`ios`/`android`/`other`) and browser class, caps input at 1024 chars before matching, returns `other`/null for unknown/empty/oversized input and never throws. `uaClass` is `${os}-${inApp ?? browser}` lowercase, no versions. Wallet browsers on {metamask} only (documented-UA tokens only; Trust/Coinbase/Phantom/OKX/Rainbow left out by plan). | `lib/auth/core/environment.test.ts` (real UA strings: iOS Safari/Chrome/Firefox/Edge, Android Chrome/Samsung/Firefox, Facebook/Messenger/Instagram/Threads/TikTok/Snapchat/LinkedIn/X/Line/WeChat/Kakao/Pinterest, both generic WebViews, MetaMask Mobile, desktop, fail-open inputs). Re-run in 342-file vitest, green. | ✅ green |
| AUF-03 | Pending flow (`lib/auth/core/pending.ts`): `PENDING_TTL_MS = 600_000`, `PENDING_KEY = "auth.flow.v1"`, strict hand-written schema (exact keys; `flowId /^[a-z0-9]{16,32}$/`; phase `initiating`/`handoff`/`returning`; `returnTo` through `safeReturnPath`), `data` values limited to boolean / 0–1000 int / `^[a-z][a-z0-9_-]{0,23}$`, so tokens/signatures/nonces/addresses/phone numbers fail by shape, not blocklist. Storage chain local→session→memory with throw fall-through; expired/corrupt record removed from the store that held it; nothing touched at import time. Reload-during-handoff resume is also covered by `components/auth/wallet/WalletPanel.tsx` + `lib/auth/screen.ts` (phase 55, out of 53 scope). | `lib/auth/core/pending.test.ts` (round-trip, boundary expiry clears, corrupt/extra-key/TTL-over-10m/bad-`returnTo` rejected+cleared, address/JWT/phone/hex-shape rejection, store fall-through, `clearPending`). Re-run in 342-file vitest, green. | ✅ green |
| AUF-04 | `authLog` (`lib/auth/core/log.ts:72`) writes one `JSON.stringify` line, closed `LOG_KEYS` (unknown keys dropped), every string redacted (JWT, email, `0x` hex, 64+ hex, 32+ opaque, phone shapes), `note` capped at 48 chars; `refId()` is 8-char lowercase base32. `POST /api/auth/event` (`app/api/auth/event/route.ts`): strict zod schema (`.strict()` — `uaClass`/`note`/unknown keys rejected), bounded read via `lib/auth/core/body.ts` (`readBoundedText`, 1024 bytes) → 413 before JSON parse, `JSON.parse` failure → 400, `Content-Length` false-claim → 413, per-instance hashed-address limiter (30/60s → 429, bounded 5000 keys, never logged), `uaClass` derived from the request header server-side, answers 204 with empty body. | `lib/auth/core/log.test.ts` + `lib/auth/core/report.test.ts` + `app/api/auth/event/route.test.ts` (204 empty + single log line, client address absent, 400 no-detail incl. `"not json"` with no log call, 413 both paths, 429 on the 31st, redact table + benign passes). Re-run in 342-file vitest, green. | ✅ green |
| AUF-05 | `lib/auth/core/methods.ts` `authMethods(deps)` with injectable fetch/env and `revalidate` (reads `AUTH_SETTINGS_REVALIDATE_SECONDS`, default 300; e2e sets 0). Returns `{ google, x, email, phone, wallet }` only — relay/CAPTCHA flags **removed** (removed 5b4fa93, restored 898f505, removed again aabca48 PR #257; owner confirmed 2026-11-18; REQUIREMENTS.md AUF-05 reworded to match; components read their own public variables — `AuthMethods` type at HEAD has exactly the five keys). Settings-unavailable → email-only; `external.email !== false`; X via `ext.x \|\| ext.twitter` or `providerLive("x")` probe; wallet via any `web3*` true or `web3Live()` fallback; probe failures degrade to false, never throw; 3 s fetch timeout. `lib/auth-methods.ts` deleted, no importers. | `lib/auth/core/methods.test.ts` (injected fetch/env: not-ready/settings-throw/500/bad-JSON/null/empty-external, per-key true/false, X/twitter/absent × probe outcomes incl. redirect-with-`error=`/400/200/throw, wallet true/keys-present-false/probe 400-generic/disabled/not-enabled/500/non-JSON/throw, probe-not-called when keys present, revalidate passed through). Re-run in 342-file vitest, green. | ✅ green (as reworded; relay/CAPTCHA flags no longer expected) |
| AUF-06 | Login split: `components/auth/SignIn.tsx` is composition (flow + `panel`/`phone`/`codeSent` state; `redirectTo`; OAuth guarded by `if (!flow.begin(provider)) return`) over `AuthKeys.tsx` (5 `button.auth-key` + `EMBLEMS`), `AuthStatus.tsx` (the one live region, `role=status aria-live=polite`; support `<details>` with allow-listed fields only), `EmailPanel.tsx`, `phone/PhonePanel.tsx`, `wallet/WalletPanel.tsx`, `RecoveryPanel.tsx`, around the pure `reduceFlow` reducer and `useAuthFlow` hook (synchronous busy ref so a pre-render second tap is ignored). Same DOM/class names/ids (`auth-email`, `auth-phone`, `auth-code`, `auth-recovery-email`) as the baseline, per plan. Hermetic harness: `e2e/support/fake-supabase.mjs` (Node built-ins only, 127.0.0.1, `E2E_FAKE_SUPABASE_PORT` default 3481) + `e2e/support/login.ts` + `playwright.config.ts` two web servers + `build:e2e`. Baseline spec enumerates 14 tests (7 × 2 profiles) covering keys/settings, Google/X PKCE, email, text, legacy errors, hermetic — **wallet sign-in absent by D-19** (see scope note above). | Split: vitest `lib/auth/core/flow.test.ts` (transition table over every event × phase, `begin` ignored while busy, `phaseForCode`, immutability) + `tsc` exit 0 + e2e enumeration (14 login + 68 auth-sweep). Flow.test re-run green in 342-file vitest. Harness: enumerated, not browser-executed here (GAP-3). | ⚠️ code core green; browser execution not run here (GAP-3); wallet clause per D-19 is in `e2e/auth-wallet.spec.ts` (enumerated via auth-sweep, not executed) |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 53-01-01 | 01 | 1 | AUF-01 | T-53-01, T-53-03 | Exhaustive `Record<AuthErrorCode, AuthMessage>`; normalizers never echo provider text; `/login` params accept only known codes + `^[a-z0-9]{6,16}$` refs | unit | `npx vitest run lib/auth/core/errors.test.ts` | ✅ | ✅ green (in 342-file run) |
| 53-01-02 | 01 | 1 | AUF-02, AUF-03 | T-53-04 | Shape-based secret exclusion; fail-open UA; nothing at import time | unit | `npx vitest run lib/auth/core/environment.test.ts lib/auth/core/pending.test.ts` | ✅ | ✅ green (in 342-file run) |
| 53-01-03 | 01 | 1 | AUF-04 | T-53-01, T-53-02, T-53-05 | Closed log fields, redaction, strict schema, 1024-byte cap, hashed-address limiter | unit | `npx vitest run lib/auth/core/log.test.ts lib/auth/core/report.test.ts app/api/auth/event/route.test.ts` | ✅ | ✅ green (in 342-file run) |
| 53-01-04 | 01 | 1 | AUF-05 | T-53-07, T-53-08 | Availability decides only which keys are enabled; probe failures disable keys | unit | `npx vitest run lib/auth/core/methods.test.ts` | ✅ | ✅ green (in 342-file run) |
| 53-01-05 | 01 | 1 | AUF-01, AUF-06 (split) | T-53-06 | One status live region; every client failure carries a ref and reports best-effort | unit | `npx vitest run lib/auth/core/flow.test.ts` | ✅ | ✅ green (in 342-file run) |
| 53-01-06 | 01 | 1 | AUF-06 (split) | T-53-03, T-53-06 | Same DOM/classes/copy; failure shown via `parseLoginFailure`, never reflected raw | unit-typecheck (hook logic in reducer tests; DOM legs in e2e below) | `npx tsc --noEmit` | ✅ | ✅ green (tsc exit 0); DOM legs enumerated, not executed (GAP-3) |
| 53-02-01 | 02 | 1 | AUF-06 (harness) | T-53-09, T-53-12 | Fake binds 127.0.0.1; unsigned runtime tokens; 64 KB body cap | smoke (node --check + curl in plan; source re-read here) | `node --check e2e/support/fake-supabase.mjs` | ✅ | ⚠️ source-verified at HEAD; smoke not re-run here (GAP-3) |
| 53-02-02 | 02 | 1 | AUF-06 (harness) | T-53-09 | Fake URL + dummy key only in `build:e2e` / Playwright env | unit-typecheck | `npx tsc --noEmit` (config) | ✅ | ✅ green (tsc exit 0) |
| 53-02-03 | 02 | 1 | AUF-06 (harness) | T-53-10, T-53-11 | No live-project request, HTML ref check, leak + unhandled-request assertions | e2e | `npm run test:e2e -- e2e/login.spec.ts` | ✅ | ⚠️ present, enumerated 14, not executed (GAP-3) |
| 53-02-04 | 02 | 1 | AUF-06 (harness) | T-53-13 | Baseline green before split, green after, mutation check fails when broken | e2e | `npm run test:e2e -- e2e/login.spec.ts` (private snapshot, unique ports) | ✅ | ⚠️ historical evidence only (02-SUMMARY); not re-run here (GAP-3) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky / gap*

Row accounting (10 rows): 6 re-run green (53-01-01..06 — vitest + tsc cores),
4 present-but-not-executed (53-02-01..04 — browser gates). No failing test,
no missing artifact, and no broken key link was found on the current tree.
Key links re-verified: (1) `catalog.ts` exhaustiveness — `Record<AuthErrorCode, AuthMessage>`
via `authMessages` fails `tsc` on a missing code; (2) `AUTH_METHOD_IDS` in
`types.ts` is the single source for the event-route zod enum and the
pending-flow schema; (3) `methods.ts` reads `AUTH_SETTINGS_REVALIDATE_SECONDS`
(plan 53-02 sets 0 for the e2e server); (4) `app/login/page.tsx` passes
`parseLoginFailure(searchParams)` to `SignIn` as `failure`; (5) `AuthStatus`
is the one live region (wallet sheet keeps a scoped one while its dialog is
open, phase 55 — not a second page region); (6) `login.spec.ts` selectors
(`.auth__keys .auth-key`, `form.auth__panel`, `p.auth__status`,
`.auth__hint`, `#auth-email`, `#auth-phone`, `#auth-code`) are the DOM
contract plan 53-01 task 6 kept.

## Manual-Only Verifications

| Behaviour | Requirement | Why Manual | Test Instructions |
|-----------|-------------|------------|-------------------|
| Real phone at 390px and in-app browsers (Gmail, Instagram, Facebook): five keys per settings, wallet sheet, in-app notice once (UAT 12) | AUF-02, AUF-06 | Chromium-only harness cannot observe device or in-app behaviour | Owner/device check on a real phone: tap all five keys, open the wallet panel, open a link from Gmail/Instagram/Facebook. Expected: five keys per settings; wallet panel lists wallets or open-in-wallet each; in-app notice once. OPEN → `docs/OWNER-ACTIONS-v2.2.md` §4b ("Gmail in-app", "Instagram / Facebook in-app browser", "Wallet sheet"); owned by phases 41 (DEV-01/02), 54 (AOA-03), 55 (AWL-06) per VERIFICATION `deferred` |
| Hosted X provider: X shows enabled on /login when the hosted provider is on (UAT 13) | AUF-05 | Hosted settings are not read by this verifier | Owner/dashboard check: log out, toggle X in the hosted provider settings, reload /login. Expected: enabled when on, "Soon" when off. OPEN → `docs/OWNER-ACTIONS-v2.2.md` §4b row "X"; owned by phase 54 (AOA-04) |
| Browser-executed harness at HEAD | AUF-06 | Needs a keyless/`build:e2e` build + server; multi-minute browser gate owned by the wave gates | Private snapshot with unique ports: `E2E_PORT=<p1> E2E_FAKE_SUPABASE_PORT=<p2> NEXT_TELEMETRY_DISABLED=1 npx playwright test e2e/login.spec.ts --timeout=120000` (14 tests) + `e2e/auth-sweep.spec.ts` (68 tests) and `e2e/auth-wallet.spec.ts` for the D-19 wallet clause; expect no request to a host other than the two loopback ones, no page errors, no unhandled fake requests |

## Warnings

- **W-1 (verification staleness):** `verification.status` is `stale` (moved file `package.json`). The `ea6cda0` `passed` verdict does not bind HEAD `928ea76`. Restoring a fresh digest requires the verifier re-run (`/gsd-execute-phase`), not this Nyquist refresh. This file re-reads the moved/HEAD sources rather than trusting the old digest.
- **W-2 (D-19 wallet supersession, documentary):** plan 53-02 truth 3 and the 53-01/53-02 PLAN text still say `login.spec.ts` covers wallet sign-in. At HEAD it does not (only key-presence mentions at `:40`, `:44`). Phase 55 D-19 deliberately deleted those two blocks and `e2e/auth-wallet.spec.ts` supersedes them. Behaviour coverage is intact; the plan text is superseded, matching the override already recorded in `aimee-53-VERIFICATION.md`.
- **W-3 (plan text vs HEAD code, documentary):** plan 53-01 still lists `relay`/`captcha` in the `AuthMethods` shape and `parseLoginFailure` legacy `callback` mapping. At HEAD both are gone: `methods.ts` returns five booleans (aabca48, PR #257, owner-confirmed) and `login-failure.ts:23` maps unknown values (incl. legacy `callback`) to `unexpected`, keeping only `confirm` → `callback_invalid`. This matches the reworded AUF-05 in REQUIREMENTS.md; plan text that quotes the flags/literal legacies does drift.
- **W-4 (test execution scope):** the 342-test run covers the 8 phase-53 unit test files only. `lib/auth/core/body.test.ts`, `rate-limit.test.ts`, `record-member.test.ts`, the lane tests under `lib/auth/{oauth,sms,wallet}/`, `lib/auth/wallet/registry.test.ts` (Wave-6 uncommitted pins) and the wallet-panel unit test are mapped from in-tree presence, not re-run here; lint, keyless build and e2e execution were not re-run (orchestrator wave gates own them). Every green above means "re-run at HEAD in the 342-file vitest or tsc unless noted".
- **W-5 (post-verification drift):** `components/auth/wallet/WalletList.tsx`, `WalletPicker.tsx` and `lib/auth/wallet/registry.ts` are Wave-6 uncommitted pins (per the batch constraints, part of the claimed phase-55 code). They do not change any AUF-01..06 behaviour read here — `errors.ts`/`catalog.ts` wallet-lane mechanics and `AuthKeys`/`AuthStatus` composition were re-read at HEAD above — but a byte-level change to those files re-opens the AWL-07 wallet-chunk leg (which `errors.ts` header now protects via dynamic wallet-catalog imports) in fact until the wave gates run.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags
- [x] Feedback latency < 10s for vitest (2.9 s test time for 8 files)
- [ ] `nyquist_compliant: true` — **not set**: the automated behavioural cores are real (342/342 re-run at HEAD, tsc exit 0, e2e enumerated 14 + 68), but GAP-1/GAP-2 (device/dashboard, transferred to phases 41/54/55) and GAP-3 (browser-executed harness at HEAD) were not re-executed here, and `verification.status` is `stale`.

**Approval:** gaps_found 2026-11-26 (fresh over HEAD `928ea76`; targeted vitest 8 files / 342 tests passed; tsc exit 0; e2e enumerated 14 + 68, not executed; GAP-1/GAP-2 carried as transferred device/dashboard gaps; GAP-3 carried as the pending browser gate at HEAD; G1 wallet clause scoped per phase 55 D-19 — covered by `e2e/auth-wallet.spec.ts` + `e2e/auth-sweep.spec.ts`, not `e2e/login.spec.ts`).
No prior VALIDATION.md sign-off to supersede; `aimee-53-VERIFICATION.md` (`passed` at `ea6cda0`, 2 overrides, `deferred` device/dashboard items) is untouched by this refresh.

## Validation Audit 2026-11-26

| Metric | Count |
|--------|-------|
| Requirements re-derived (AUF-01..AUF-06) | 6 |
| Automated core re-run green at HEAD | 5 (AUF-01, AUF-02, AUF-03, AUF-04, AUF-05) + AUF-06 code/split core |
| Partial (code core green, device/dashboard/browser leg open) | 1 (AUF-06: GAP-3 browser gate; GAP-1/GAP-2 transferred) |
| Escalated as implementation bugs | 0 |
| Implementation files modified | 0 (this file only) |
