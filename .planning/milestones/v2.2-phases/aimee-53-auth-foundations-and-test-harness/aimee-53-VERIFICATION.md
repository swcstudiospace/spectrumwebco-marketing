---
phase: aimee-53-auth-foundations-and-test-harness
verified: 2026-11-26T17:30:00Z
status: human_needed
score: 10/10 must-have truths verified at HEAD 7976e0c (2 overridden, counted as PASSED); 5/5 roadmap success criteria and AUF-01..06 verified
covered_files:
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-01-SUMMARY.md"
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-02-SUMMARY.md"
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-SUMMARY.md"
  - ".planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-UAT.md"
  - "app/api/auth/event/route.test.ts"
  - "app/api/auth/event/route.ts"
  - "app/login/page.tsx"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/AuthStatus.tsx"
  - "components/auth/EmailPanel.tsx"
  - "components/auth/RecoveryPanel.tsx"
  - "components/auth/SignIn.dom.test.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/oauth/InAppBrowserNotice.tsx"
  - "components/auth/phone/PhonePanel.tsx"
  - "components/auth/wallet/WalletPanel.tsx"
  - "e2e/auth-sweep.spec.ts"
  - "e2e/login.spec.ts"
  - "e2e/support/build.mjs"
  - "e2e/support/env.mjs"
  - "e2e/support/fake-supabase.mjs"
  - "e2e/support/login.ts"
  - "lib/auth/core/body.test.ts"
  - "lib/auth/core/body.ts"
  - "lib/auth/core/catalog.ts"
  - "lib/auth/core/environment.test.ts"
  - "lib/auth/core/environment.ts"
  - "lib/auth/core/errors.test.ts"
  - "lib/auth/core/errors.ts"
  - "lib/auth/core/flow.test.ts"
  - "lib/auth/core/flow.ts"
  - "lib/auth/core/log.test.ts"
  - "lib/auth/core/log.ts"
  - "lib/auth/core/login-failure.ts"
  - "lib/auth/core/messages.ts"
  - "lib/auth/core/methods.test.ts"
  - "lib/auth/core/methods.ts"
  - "lib/auth/core/pending.test.ts"
  - "lib/auth/core/pending.ts"
  - "lib/auth/core/rate-limit.test.ts"
  - "lib/auth/core/rate-limit.ts"
  - "lib/auth/core/report.test.ts"
  - "lib/auth/core/report.ts"
  - "lib/auth/core/types.ts"
  - "lib/auth/core/use-auth-flow.test.ts"
  - "lib/auth/core/use-auth-flow.ts"
  - "lib/auth/oauth/codes.ts"
  - "lib/auth/oauth/messages.ts"
  - "lib/auth/sms/codes.ts"
  - "lib/auth/sms/messages.ts"
  - "lib/auth/wallet/codes.ts"
  - "lib/auth/wallet/messages.ts"
  - "package.json"
  - "playwright.config.ts"
covered_digest: "v3:sha256:57d0297fb23b7158049bc05e5cd12fa3cb22cc863667a89b55caee6b3d1dd0d4"
behavior_unverified: 0
overrides_applied: 2
overrides:
  - must_have: "AUF-05 / D-12: the availability model adds the relay and CAPTCHA flags read from public configuration"
    reason: "Removed in 5b4fa93, restored in 898f505, removed again on main in aabca48 (PR #257) because no component read them; components read their own public variables. REQUIREMENTS.md AUF-05 is reworded to the removal and UAT 14 records owner confirmation of removal on 2026-11-18. lib/auth/core/methods.ts at HEAD returns google, x, email, phone and wallet only (AuthMethods type methods.ts:1-7); no relay/captcha/turnstile/reown string in methods.ts."
    accepted_by: "owner"
    accepted_at: "2026-11-18"
  - must_have: "53-02 truth: the baseline spec was green on the unsplit SignIn.tsx and is green again, with no edit, after the split"
    reason: "Intended copy changes (COR-01, COR-02) were made to the spec expectations. The wallet clause is not carried by e2e/login.spec.ts; wallet sign-in is covered by e2e/auth-wallet.spec.ts per phase 55 D-19, superseding the G1 wallet clause. Accepted by orchestrator."
    accepted_by: "owner"
    accepted_at: "2026-11-18"
re_verification:
  previous_status: human_needed
  previous_score: 10/10
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Real phone and in-app browsers (UAT 12): older phone at 390px, tap all five keys, open wallet panel, open a link from Gmail/in-app browser"
    expected: "Five keys per settings; wallet panel lists wallets or open-in-wallet path; in-app notice appears once"
    why_human: "Chromium-only harness; device and in-app behaviour cannot be observed here. Transferred, still open (aimee-53-UAT.md:15)."
  - test: "Hosted X availability (UAT 13): X enabled on /login when hosted provider is on, Soon when off"
    expected: "Enabled/disabled follows hosted settings"
    why_human: "Hosted settings are not read by this verifier. Transferred to phase 54, still open (aimee-53-UAT.md:22)."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase aimee-53: Auth Foundations and Test Harness Verification Report

**Phase Goal:** Every sign-in method shares one typed contract (flow phases, error codes, messages, environment detection, persisted flow state, redacted logging, availability), the login screen is split into per-method components, and the hermetic harness proves the flows without provider writes.
**Verified:** 2026-11-26T17:30:00Z
**Status:** human_needed
**Re-verification:** Yes — at HEAD 7976e0c (fix(57) WR-01..WR-05), after prior verdict 10/10 human_needed at c476797

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | One exhaustive error-code union with message and next action per code; table-tested normalizers for Supabase errors, callback parameters and wallet errors, no raw provider text | ✓ VERIFIED | `lib/auth/core/catalog.ts:17` `authErrorCodes` exhausts common/oauth/wallet/sms; `catalog.ts:24` `Record<AuthErrorCode, AuthMessage>`; `lib/auth/core/errors.ts:26` `failure()` factory, sync copy, `supabaseFailure`/`fromSupabaseError`/`fromCallbackParams`; lane tables `lib/auth/oauth/codes.ts`, `lib/auth/wallet/codes.ts`, `lib/auth/sms/codes.ts`. Targeted vitest `lib/auth/core app/api/auth/event`: 12 files, 374/374 passed (this run). `errors.test.ts` included in the 68/68 hook+DOM+errors run below. |
| 2 | `detectEnvironment` classifies in-app browsers + OS/browser class from real UAs and fails open for unknown/empty agents | ✓ VERIFIED | `lib/auth/core/environment.ts:68` `detectEnvironment`; in-app list `environment.ts:4-15`; `environment.test.ts` real Facebook/Instagram/Android UA strings. Covered by the 374/374 targeted run. |
| 3 | Pending flow is schema-validated, 10-minute expiry, secret-free by shape, localStorage then sessionStorage then memory, cleared when expired/corrupt | ✓ VERIFIED | `lib/auth/core/pending.ts:9` `PENDING_TTL_MS = 600_000`; `pending.ts:15` `RECORD_KEYS` whitelist; validators reject token/0x-address/phone/signature/`__proto__` (`pending.test.ts`). Covered by 374/374. |
| 4 | `authLog` writes one redacted line from a closed field set; `POST /api/auth/event` accepts one schema-validated event of at most 1 KB, answers 204/400/413, never reflects input | ✓ VERIFIED | `lib/auth/core/log.ts:72` `authLog`, closed `LOG_KEYS`, every string redacted; `app/api/auth/event/route.ts:24` strict zod (`.strict()`), `:31` `readBoundedText` via `lib/auth/core/body.ts`, 400 malformed JSON, 413 over 1024, 429 limiter; `route.test.ts` pins 204/400/413/429 and no client-address logging. Covered by 374/374. |
| 5 | `authMethods` in `lib/auth/core/methods.ts` with injectable fetch and cache window, X/Web3 probes and every failure branch tested; no relay/CAPTCHA flags; `lib/auth-methods.ts` gone with no importer | ✓ VERIFIED (override: relay/CAPTCHA) | `lib/auth/core/methods.ts:1-7` returns google/x/email/phone/wallet only; `:76` `authMethods` with injectable `fetch` and `AUTH_SETTINGS_REVALIDATE_SECONDS` (`:29`); `methods.test.ts` parses settings, hosted shape, X probe, Web3 probe, timeouts, cache window. Override 1 covers the flag removal. Covered by 374/374. |
| 6 | Login screen split into AuthKeys, EmailPanel, PhonePanel, WalletPanel, RecoveryPanel and one AuthStatus live region around a pure flow reducer; same DOM/copy; wallet chain collapsed to one call | ✓ VERIFIED (7976e0c strengthens fail coverage; does not void) | Split unchanged: `components/auth/AuthKeys.tsx`, `AuthStatus.tsx:96,102` (single `role=status aria-live=polite`, re-confirmed by grep count 1), `EmailPanel.tsx`, `RecoveryPanel.tsx`, `phone/PhonePanel.tsx`, `wallet/WalletPanel.tsx`, `SignIn.tsx:41` `useAuthFlow(initialFailure)`; `lib/auth/core/flow.ts:36` `reduceFlow`, `use-auth-flow.ts` `useAuthFlow`; `app/login/page.tsx:36` `authMethods()`, `:58` `<SignIn>`. **7976e0c delta inspected file-by-file:** `SignIn.tsx:6` imports `failure` from `@/lib/auth/core/errors`; prop renamed `failure`→`initialFailure` (line 41) so the import no longer shadows the prop; stuck-handoff effect (lines 72–95) now `void stuckHandoffFailure(...).then(stuck => { if (live && stuck) fail(stuck); }).catch(() => { if (live) fail(failure("interrupted_flow", method)); })` (lines 80–86). Route-guard assessment: (a) `stuckHandoffFailure` (`lib/auth/screen.ts:18`) can itself reject — its wallet branch dynamic-imports `./core/catalog` (line 23–25) — so the pre-fix `.then`-only chain produced an unhandled rejection and left the flow busy with no status; the `.catch` closes exactly that hole. (b) The fallback `failure("interrupted_flow", method)` (`lib/auth/core/errors.ts:26`) is well-formed: `interrupted_flow` is a valid `AuthErrorCode` (used at `errors.ts:175`), `method` is the same `AuthMethod` closure passed to `stuckHandoffFailure`, and the `live` guard prevents `fail()` after unmount/phase change, mirroring the existing `.then` guard. (c) No DOM, copy, selector, or panel-wiring line changed — `focusTarget` (lines 32–39, clamped fallback from b94595a), the failure-focus effect, and all panel mounts are byte-identical. (d) `SignIn.dom.test.tsx` + `use-auth-flow.test.ts` + `errors.test.ts` all pass against the new code (68/68, this run); `tsc --noEmit` exit 0. **No truth voided; fail coverage strictly increased** (every promise rejection in the handoff check now ends the flow with a recoverable failure instead of hanging busy). |
| 7 | Fake Supabase runs as a second Playwright webServer; e2e build and server point at it via `NEXT_PUBLIC_SUPABASE_URL` + dummy key; no request names or reaches the live project | ✓ VERIFIED | `playwright.config.ts` two webServers (fake health + `build:e2e`); `e2e/support/env.mjs:28-29` fake URL + dummy key, `:36` `AUTH_SETTINGS_REVALIDATE_SECONDS=0`; `e2e/support/fake-supabase.mjs` Node-only GoTrue/PostgREST/control; `e2e/support/login.ts` hermetic guard aborts non-local hosts; `login.spec.ts` asserts server talks to fake and HTML contains no live ref. No e2e file in 7976e0c (1-file SignIn diff for the 53-covered scope; fingerprint recomputed over all 57 covered files regardless). |
| 8 | Live reload of availability: production revalidate 300s, test/e2e overrides via `AUTH_SETTINGS_REVALIDATE_SECONDS` (unset = production) | ✓ VERIFIED | `lib/auth/core/methods.ts:29` reads `AUTH_SETTINGS_REVALIDATE_SECONDS`; `:76` `revalidate` honored. `e2e/support/env.mjs:36` sets 0; `login.spec.ts` changes settings mid-test and observes key changes. Untouched by 7976e0c. |
| 9 | `e2e/login.spec.ts` covers Google, X, email, text and legacy errors at 1440x900 and 390x844; selectors find elements; text compared to `lib/content.ts` constants | ✓ VERIFIED | `e2e/support/login.ts:15-16` `PROFILES` desktop `1440x900` + mobile `390x844`; `login.spec.ts` keys, Google/X PKCE, email, text, legacy errors, hermetic. Wallet sign-in absent by design (phase 55 D-19) — override 2. 7976e0c changes no selector or copy the spec asserts. |
| 10 | Spec green on the unsplit screen and green again after the split (copy-only expectation change accepted) | ✓ VERIFIED | Spec selectors (`.auth__keys .auth-key`, `#auth-email`, `#auth-phone`, `#auth-code`, `p.auth__status`) are all still produced by the split components; 7976e0c alters none of them. Prior orchestrator evidence: `e2e/login.spec.ts` 14/14 (7 tests × 2 profiles). Not re-run here (build required, forbidden) — stated. Override 2 accepted. |

**Score:** 10/10 truths verified (2 via owner/orchestrator override, counted as PASSED); 0 present-but-behavior-unverified.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/core/*` (types, errors, messages, environment, pending, log, report, methods, flow, use-auth-flow) | Shared contract, only import source for lane types | ✓ VERIFIED | All modules present, substantive, and imported by lanes/panels. |
| `lib/auth/{oauth,wallet,sms}/{codes,messages}.ts` | Lane code arrays + message Records | ✓ VERIFIED | Present; composed by `catalog.ts:17,24`. |
| `app/api/auth/event/route.ts` | One client-to-log endpoint | ✓ VERIFIED | Strict zod, bounded body, 204/400/413/429; tested. |
| `components/auth/*` split | Per-method panels + one AuthStatus | ✓ VERIFIED | All seven components present and wired via `SignIn.tsx` (lines 101–140 mounts). |
| `e2e/support/fake-supabase.mjs`, `login.ts`, `playwright.config.ts`, `package.json` | Hermetic harness | ✓ VERIFIED | Present, wired, unchanged by 7976e0c. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `lib/auth/core/errors.ts` | `catalog.ts` / lane codes | `authErrorCodes`, `authMessages` composition | WIRED | `catalog.ts:17,24`; normalizers return codes only. |
| `route.ts` | `catalog.ts` / `log.ts` | `authErrorCodes`, `authLog`, `userAgentClass` | WIRED | `uaClass` derived from header, never accepted from body (`.strict()` at `route.ts:24`). |
| `SignIn.tsx` | panels + `AuthStatus` | props `flow`, `methods`, `next` | WIRED | `flow = useAuthFlow(initialFailure)` (line 41); panels receive `flow`; `focusTarget` (line 32) resolves the failed method's control or clamped key fallback. New import `failure` from `errors.ts` (line 6) is the factory used by the handoff `.catch` — wired, not orphaned. |
| `use-auth-flow.ts` | `flow.ts` reducer + `report.ts` | `begin`/`succeed`/`fail` callbacks | WIRED | `succeed` releases `busyRef`, dispatches `succeed`, reports the event — consistent with every other completion path. |
| `app/login/page.tsx` | `SignIn.tsx` | `authMethods()` + `parseLoginFailure` | WIRED | `page.tsx:36,58`. |
| `playwright.config.ts` | fake + app servers | `e2eEnv()` for both webServers | WIRED | Same `NEXT_PUBLIC_SUPABASE_URL` + dummy key baked into build and server. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Real Data | Status |
|----------|---------------|--------|-----------|--------|
| `authMethods` | `google/x/email/phone/wallet` booleans | `GET /auth/v1/settings` (+ X/Web3 probes when decisive) | Yes | ✓ FLOWING |
| `SignIn` keys/panels | `methods` prop | server `authMethods()` | Yes | ✓ FLOWING |
| `AuthStatus` | `flow.status` | `useAuthFlow` + `reduceFlow` + failure copy | Yes | ✓ FLOWING |
| `POST /api/auth/event` | logged line | `authLog(parsed, uaClass(header))` | Yes | ✓ FLOWING |
| `focusTarget` | focused element | rendered `.auth__keys .auth-key` set, index clamped to `keys.length` | Yes | ✓ FLOWING (WR-01: no negative-index focus) |
| handoff `.catch` | `interrupted_flow` failure | `failure("interrupted_flow", method)` factory (`errors.ts:26`) | Yes | ✓ FLOWING — rejection of `stuckHandoffFailure` (e.g. failed catalog dynamic import, `screen.ts:23`) now terminates the flow instead of an unhandled rejection with the flow stuck busy |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Hook + DOM pins + error normalizers green against the new SignIn | `npx vitest run lib/auth/core/use-auth-flow.test.ts components/auth/SignIn.dom.test.tsx lib/auth/core/errors.test.ts` | 3 files, 68/68 passed (3.93s) | ✓ PASS |
| Core contract + event endpoint green | `npx vitest run lib/auth/core app/api/auth/event` | 12 files, 374/374 passed | ✓ PASS |
| Types clean with the shadowing rename + new import | `npx tsc --noEmit` | exit 0 | ✓ PASS |
| Spec green on split UI | `npx playwright test e2e/login.spec.ts` | not run (build required; orchestrator wave gate owns it) — prior 14/14 evidence stands, DOM contract unaltered by 7976e0c | ? SKIP (stated) |

### Probe Execution

No phase-declared `scripts/*/tests/probe-*.sh` probes. Not applicable.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AUF-01 | 53-01 | One exhaustive error-code union + normalizers | ✓ SATISFIED | Truth 1 |
| AUF-02 | 53-01 | In-app-browser environment detection, fail-open | ✓ SATISFIED | Truth 2 |
| AUF-03 | 53-01 | Persisted pending flow state, secret-free, short-lived | ✓ SATISFIED | Truth 3 |
| AUF-04 | 53-01 | Redacted logging + schema-validated event endpoint | ✓ SATISFIED | Truth 4 |
| AUF-05 | 53-01 | Availability model replaces `lib/auth-methods.ts` | ✓ SATISFIED | Truth 5 + override 1 (owner confirmed flag removal 2026-11-18; REQUIREMENTS.md AUF-05 already reworded) |
| AUF-06 | 53-01/53-02 | Split + hermetic harness at desktop and 390x844 | ✓ SATISFIED | Truths 6–10 + override 2 (wallet per phase 55 D-19) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `components/auth/SignIn.tsx` (7976e0c delta) | 6, 41, 80–86 | No markers (grep `TODO\|FIXME\|XXX\|TBD\|PLACEHOLDER` no match) | — | None. The delta removes an unhandled-rejection hole; it adds no placeholder, empty return, or console-only path. `fail(failure("interrupted_flow", method))` is a real terminal state, not a stub. |
| `lib/auth/core/*`, `app/api/auth/event/route.ts`, `e2e/support/*` | — | No markers; `return null` hits are argument validators, not stubs | — | None. |

### Note on concurrent covered-file movement (honest scope)

`components/auth/phone/PhonePanel.tsx` also moved between c476797 (prior stamp) and HEAD 7976e0c, via cc57b5b (phase 56: pass CAPTCHA token on `verifyOtp`, gate Verify on token). It is included in the fresh fingerprint. Assessment: the added guard (`if (turnstileEnabled && !token) return;` before `flow.begin("phone")`, plus the Verify-button `disabled` clause) activates only when `turnstileEnabled` is on — a phase-56 feature absent from the 53 harness (`AUTH_SETTINGS_REVALIDATE_SECONDS=0` e2e config, Turnstile off) — so 53's verified truths 6/9/10 (split wiring, spec coverage, DOM contract) are not voided by it. It is recorded here rather than silently absorbed; the 53 verdict neither endorses nor re-litigates the phase-56 change.

### Human Verification Required

1. **Real phone and in-app browsers (UAT 12).** On an older phone at 390 px, tap all five keys, open the wallet panel, and open a link from Gmail or another in-app browser.
   **Expected:** Five keys per settings; wallet panel lists wallets or the open-in-wallet path; in-app notice appears once.
   **Why human:** Chromium-only harness; device and in-app behaviour cannot be observed here. Transferred, still open (`aimee-53-UAT.md:15`). Unaffected by 7976e0c (handoff-rejection guard only).
2. **Hosted X availability (UAT 13).** Confirm X shows enabled on /login when the hosted provider is on, and Soon when off.
   **Expected:** Enabled/disabled follows hosted settings.
   **Why human:** Hosted settings are not read by this verifier. Transferred to phase 54, still open (`aimee-53-UAT.md:22`). Unaffected by 7976e0c.

### Gaps Summary

No code gaps and no regressions at HEAD 7976e0c. The 7976e0c SignIn rewrite is a strict fail-coverage improvement: it closes the one unhandled-rejection path in the stuck-handoff check (wallet catalog dynamic import via `screen.ts:23`) by routing any rejection through `failure("interrupted_flow", method)` behind the existing `live` guard, and the `failure`→`initialFailure` prop rename is the required un-shadowing for that import. No DOM, copy, selector, panel wiring, or DOM-contract line changed, so truths 6–10 stand; the full truth set (1–5, 8) is byte-identical to the prior verdict. All 10 must-have truths and AUF-01..06 are verified with fresh targeted runs (374/374 core+event, 68/68 hook+DOM+errors) and clean `tsc --noEmit`. Status is **human_needed** solely because UAT 12 and UAT 13 remain open and are explicitly kept (never waived, never narrowed, no `passed` fabrication). The G1 wallet clause remains superseded by phase 55 D-19.

---

_Verified: 2026-11-26_
_Verifier: gsd-verifier (Verify53Retry3)_
