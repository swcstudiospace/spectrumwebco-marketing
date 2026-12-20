---
phase: aimee-56-text-signin-readiness
verified: 2026-11-26T17:19:11Z
status: human_needed
score: 5/7 truths VERIFIED at cc57b5b (truths 1, 3, 4, 6, 7); truths 2 and 5 are PRESENT_BEHAVIOR_UNVERIFIED (real-device behaviour, and Turnstile with a site key, which the owner keeps off)
covered_files:
  - .planning/milestones/v2.2-phases/aimee-56-text-signin-readiness/aimee-56-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-56-text-signin-readiness/aimee-56-01-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-56-text-signin-readiness/aimee-56-CONTEXT.md
  - app/api/auth/sms-hook/route.test.ts
  - app/api/auth/sms-hook/route.ts
  - components/auth/AuthKeys.tsx
  - components/auth/SignIn.tsx
  - components/auth/auth.css
  - components/auth/phone/OtpField.tsx
  - components/auth/phone/PhonePanel.dom.test.tsx
  - components/auth/phone/PhonePanel.tsx
  - components/auth/phone/TurnstileWidget.tsx
  - components/auth/phone/phone.css
  - docs/auth/sms-decision.md
  - docs/auth/sms.md
  - e2e/auth-phone.spec.ts
  - e2e/support/fake-supabase.mjs
  - lib/auth/core/body.test.ts
  - lib/auth/core/body.ts
  - lib/auth/core/log.ts
  - lib/auth/sms/captcha.test.ts
  - lib/auth/sms/captcha.ts
  - lib/auth/sms/codes.ts
  - lib/auth/sms/errors.test.ts
  - lib/auth/sms/errors.ts
  - lib/auth/sms/messages.ts
  - lib/auth/sms/otp.test.ts
  - lib/auth/sms/otp.ts
  - lib/auth/sms/phone.test.ts
  - lib/auth/sms/phone.ts
  - lib/sms.test.ts
  - lib/sms.ts
covered_digest: "v3:sha256:8781c04d7309256e5d726c9a76866141255fc68b9f6ca807b243426c034f5f75"
verified_commit: cc57b5b
behavior_unverified: 2
behavior_unverified_items:
  - truth: "Autofill and WebOTP on iOS Safari and Android Chrome, paste with spaces or a dash, numeric keypad, no-zoom focus, 320 px layout on the owner's older phone"
    test: "Request a code on each device once texting is switched on (owner-checklist items 2, 3, 4 and 16; OWNER-ACTIONS-v2.2.md §4b row 'Text me a code')"
    expected: "A 6-digit code arrives from the chosen sender; numeric keyboard offers to fill it (one-time-code autofill, WebOTP where supported); no zoom on focus (16 px input); a pasted '482 915' is accepted; a wrong code says it did not match; the panel fits at 320 px"
    why_human: "Real browser and device behaviour. The simulated half (e2e/auth-phone.spec.ts at 390x844 and 320x640 against the fake Supabase, including a pasted '482 915', inputmode numeric and no sideways overflow at 320 px) is not run here; the hardware half is not observable from source inspection. Code paths verified: OtpField.tsx:29-30 (inputmode numeric, autoComplete one-time-code, no maxLength so spaced paste survives), otp.ts:18-21 (normalizeCode strips spaces/dashes), PhonePanel.tsx:131 (WebOTP feature-detected only), auth.css:88-90 (16 px stops iOS zoom)."
  - truth: "Turnstile widget lifecycle with NEXT_PUBLIC_TURNSTILE_SITE_KEY set (render, token gating of Send, Resend and Verify, reset after each attempt, remove on unmount)"
    test: "Only when the owner lifts the CAPTCHA-off decision (docs/auth/owner-checklist.md §6): build with the site key, open the Text panel at 320 px and 390 px, send, verify, read the reset"
    expected: "Widget renders; a token enables Send, Resend and Verify; reset after each attempt; removed on unmount"
    why_human: "Needs a real Cloudflare key in a real browser. The owner keeps CAPTCHA off by decision (decision doc step 8, SEC-02), so the with-key path is not a shipped path in v2.2. The no-key path is fully wired and tested (PhonePanel.tsx:151 gates Send/Resend on the token only when turnstileEnabled; captcha.test.ts 5 cases pass). The loader is unit-tested (captcha.test.ts:38-91). The WR-01 fix (cc57b5b) strengthens the panel side: verify now passes the code-step token as options.captchaToken (PhonePanel.tsx:206), Verify is gated on a token when turnstileEnabled (:196, :249), settle nulls the token and bumps the widget reset after each attempt (:199-202, :210, :214), and the DOM test PhonePanel.dom.test.tsx (3 cases, mocked widget) passes. But the widget mount/reset/remove lifecycle in TurnstileWidget.tsx:30,49,56 is still exercised only through the mocked widget, never with a real key."
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "5/7 truths VERIFIED at c476797 (truths 1, 3, 4, 6, 7); truths 2 and 5 PRESENT_BEHAVIOR_UNVERIFIED"
  previous_covered_digest: "v3:sha256:af42667ec7369327b443baf20f8346c9bc3f310b9cb25508217dfc3ead850afd"
  previous_head: c476797
  head: cc57b5b
  changes_since_previous:
    - "cc57b5b fix(56): WR-01 pass captcha token on verifyOtp and gate Verify on it. Diff over the covered set is exactly two files: components/auth/phone/PhonePanel.tsx (+13/-2) and new components/auth/phone/PhonePanel.dom.test.tsx (+185). All other covered files are byte-identical since c476797 (git diff over the covered set excluding these two is empty)."
    - "PhonePanel changes: verify() early-returns when turnstileEnabled and no token (PhonePanel.tsx:196); verifyOtp now passes options.captchaToken when a token exists (:206); settleCaptcha nulls the token and bumps the widget reset after the attempt on both resolve (:199-202, :210) and throw (:214); the Verify submit is disabled while turnstileEnabled && !token (:249); a 'Complete the security check to continue.' hint renders in that state (:263)."
    - "New DOM test PhonePanel.dom.test.tsx: 3 cases with a mocked TurnstileWidget (forced enabled): send passes send-token and settles to a tokenless, gated code step; verify passes verify-token as options.captchaToken and settles after the attempt; verify without a code-step token never reaches Supabase."
    - "Targeted test run at HEAD (this verification): npx vitest run over the six SMS files + the new DOM test — 7 files passed, 168 tests passed (165 prior + 3 new) in ~4 s."
    - "Assessment: the fix strengthens truth 5's wiring proof (previously verifyOtp carried no captcha token at all) and adds component-level behavioural evidence for token gating/settling. It does not exercise the real Turnstile widget or a real site key, so truth 5 stays PRESENT_BEHAVIOR_UNVERIFIED and all four human items are unchanged; score stays 5/7, status stays human_needed."
gaps: []
human_verification:
  - test: "Autofill/WebOTP on the owner's older phone and a second phone (iOS Safari, Android Chrome), once texting is switched on"
    expected: "Code arrives from the chosen sender; autofill offers the 6-digit code; no zoom; spaced/dashed paste accepted; 320 px layout fits"
    why_human: "Real device and browser behaviour; see behavior_unverified_items[0]"
  - test: "Turnstile lifecycle with a real site key (only after the owner lifts the CAPTCHA-off decision)"
    expected: "Widget renders, gates Send/Resend/Verify, resets, removes on unmount"
    why_human: "Needs a real Cloudflare key in a real browser; see behavior_unverified_items[1]"
  - test: "Twilio handset delivery end-to-end (owner steps in docs/auth/sms-decision.md steps 1-9)"
    expected: "A real code is delivered to an Australian handset from AUTH_SMS_SENDER; provider disabled/send failed at runtime ends in the 'can't send texts' message with a pick-another-method action, never a dead end"
    why_human: "Requires owner provider configuration (sender registration, Vercel env, hook secret, hosted Supabase Phone toggle) and a real handset; outside the evidence set"
  - test: "Hosted Supabase toggle state (external_phone_enabled, hook_send_sms_enabled, sms_otp_length 6, sms_otp_exp 300)"
    expected: "Matches the values the client and hook assume (SMS_OTP_LENGTH 6, SMS_OTP_EXPIRY_SECONDS 300, 60 s resend)"
    why_human: "Dashboard state is outside the repository; read-only live values are recorded in the decision record (2026-10-28) and re-checkable by the owner"
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 56: Text Sign-in Readiness Verification Report

**Phase Goal:** Text me a code is built, safe against abuse and honest about cost: disabled with an explanation until configured, with a sign-in code sender apart from the meeting-text number and a dated decision record for free and branded SMS.
**Verified:** 2026-11-26T17:19:11Z at `cc57b5b`
**Status:** `human_needed`
**Re-verification:** Yes — prior verification at `c476797` (`human_needed`, 5/7); HEAD adds the WR-01 fix (`cc57b5b`, PhonePanel + new DOM test only); targeted tests re-run (168 passed).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Australian number in any common written form, one shared normalizer behind an AU-only allow-list; foreign/malformed refused before any request; masked number shown on the code step | ✓ VERIFIED | `lib/auth/sms/phone.ts` (normalizer + `maskPhone`); panel imports both (`PhonePanel.tsx:23`), recovers the number through `normalizePhone` (`:95`), enforces it in `send()` before any request (`:146`), renders the masked number only as `data-auth="masked-phone"` on the code step (`:242`). Unchanged since `c476797`. |
| 2 | Code step accepts pasted/autofilled codes with spaces or dashes, numeric entry + one-time-code autofill, resend cooldown seeded from the Supabase rate-limit message (60 s default), 300 s expiry countdown, five-attempt UX counter, WebOTP only as a feature-detected extra | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Wiring verified: `OtpField.tsx` (numeric inputmode, `one-time-code` autocomplete, no maxLength), `otp.ts` normalize/cooldown/expiry/attempts, WebOTP feature-detected (`PhonePanel.tsx:131`). Real-device behaviour (autofill, no-zoom, 320 px on the owner's phone) is not observable from source — see Human Verification. |
| 3 | Every Supabase phone failure maps to a distinct code/message with a parent action (D-01 reconciliation: provider-disabled, codes-disabled and send-failed share `sms_unavailable`); unconfigured = disabled "Soon" key with an explanation, runtime refusal ends in `sms_unavailable` with an other-method action, never a dead end | ✓ VERIFIED | `codes.ts:17-19` map all three D-01 states to `sms_unavailable`; `messages.ts` carries the `other_method` action; `AuthKeys.tsx` keeps the disabled "Soon" key in the unconfigured state. Unchanged since `c476797`. |
| 4 | Sign-in codes sent from `AUTH_SMS_SENDER` (≤11-char alphanumeric or a number) falling back to `TWILIO_FROM`; `smsConfig()` / meeting texts refuse alphanumeric; hook verifies signature, 6-digit shape and allow-list, 3500 ms timeout, one redacted masked log line, never the code | ✓ VERIFIED | `lib/sms.ts:150` `authSmsConfig`; hook imports it (`route.ts:6`) and uses it (`route.ts:76`); `lib/sms.ts:162` plus-handling; hook order/timeout/redaction confirmed. Unchanged since `c476797`. |
| 5 | Turnstile: lazy load only when the phone panel opens when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set; token passed as `options.captchaToken` on **both** send and verify; no key → nothing loads; no new dependency | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Strengthened at `cc57b5b`: `verifyOtp` now passes `options.captchaToken` (`PhonePanel.tsx:206`), Verify early-returns and is disabled while `turnstileEnabled && !token` (`:196`, `:249`) with a guidance hint (`:263`), settle nulls the token + bumps the widget reset on resolve and throw (`:199-202`, `:210`, `:214`) mirroring send (`:151`, `:161`); `PhonePanel.dom.test.tsx` (3 cases, mocked widget) passes. Still behaviour-unverified: widget lifecycle is exercised only through the mock, never with a real key; the owner keeps CAPTCHA off by decision. |
| 6 | Dated, sourced, honest decision record + operator page | ✓ VERIFIED | `docs/auth/sms-decision.md` (126 lines, dated 2026-10-28): no free production path, 11-character/registration limits, priced options matrix, recommendation, exact ordered owner steps 1-9, cost drivers, risks, "what was not verified". `docs/auth/sms.md` (86 lines) documents the request path, files and env names. Unchanged. |
| 7 | Vitest coverage (normalization, state machine, errors, captcha, sender, hook) + Playwright at 390x844/320x640 (happy path, cooldown, rate limited, provider disabled) | ✓ VERIFIED | **Re-run at HEAD by this verification (2026-11-26T17:18Z):** `npx vitest run` over `phone/otp/errors/captcha/lib/sms/route` + the new `PhonePanel.dom.test.tsx` → 7 files passed, 168 tests passed (165 prior + 3 new DOM cases). Playwright `e2e/auth-phone.spec.ts:68-69` declares the 390x844 and 320x640 projects; e2e itself not re-run (simulated/owner-run evidence, listed under Human Verification). |

**Score:** 5/7 truths verified (2 present, behavior-unverified).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/sms/phone.ts` | AU-only allow-list, normalize, mask | ✓ VERIFIED | Substantive, wired into panel + hook; unchanged |
| `lib/auth/sms/otp.ts` | Constants, reducer, selectors | ✓ VERIFIED | Substantive, tested; unchanged |
| `lib/auth/sms/errors.ts` + `codes.ts` + `messages.ts` | Failure mapping + messages | ✓ VERIFIED | Each code carries a distinct action; unchanged |
| `lib/auth/sms/captcha.ts` | Lazy Turnstile loader | ✓ VERIFIED | Single-flight, tested; unchanged |
| `lib/sms.ts` | `authSmsConfig` apart from `smsConfig` | ✓ VERIFIED | Alphanumeric allowed only for sign-in; unchanged |
| `app/api/auth/sms-hook/route.ts` | Hardened hook | ✓ VERIFIED | Order, timeout, redacted log confirmed; unchanged |
| `components/auth/phone/PhonePanel.tsx` | Panel with masked number, cooldown, Turnstile | ✓ VERIFIED | 310 lines; WR-01 fix verified at `:196`, `:199-202`, `:206`, `:210`, `:214`, `:249`, `:263` |
| `components/auth/phone/PhonePanel.dom.test.tsx` | DOM-level captcha-token tests (WR-01) | ✓ VERIFIED | New at `cc57b5b`; 185 lines, 3 cases, all pass; widget mocked |
| `components/auth/phone/OtpField.tsx` | Code input (numeric, autofill, no maxLength) | ✓ VERIFIED | Unchanged |
| `components/auth/phone/TurnstileWidget.tsx` | Widget lifecycle | ✓ PRESENT (behavior unverified) | Load/reset/remove present; exercised only via mock |
| `components/auth/AuthKeys.tsx` | Disabled "Soon" key | ✓ VERIFIED | Unchanged |
| `docs/auth/sms-decision.md`, `docs/auth/sms.md` | Decision record + operator page | ✓ VERIFIED | Unchanged |
| `e2e/auth-phone.spec.ts` | Playwright coverage | ✓ VERIFIED | Present; not re-run in this verification |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| PhonePanel | `lib/auth/sms/phone.ts` | `normalizePhone`/`maskPhone` import at `:23`, used at `:95,146,242` | WIRED | Same function the hook uses |
| PhonePanel | `lib/auth/sms/otp.ts` | reducer + `normalizeCode` | WIRED | `OtpField.tsx` imports `normalizeCode` |
| PhonePanel | Supabase send | `signInWithOtp` with `captchaToken` at `:161` | WIRED | |
| PhonePanel | Supabase verify | `verifyOtp` with `options.captchaToken` at `:206` (WR-01 fix) | WIRED | Gated at `:196`, disabled at `:249`, settled at `:199-202`/`:214` |
| PhonePanel | TurnstileWidget | `turnstileEnabled` gates at `:151,196,249,264`; reset via `settleCaptcha` | WIRED | DOM test proves the panel side with a mocked widget |
| Hook route | `lib/sms.ts` | `authSmsConfig` + `sendSms` (`route.ts:6,76`) | WIRED | Sign-in sender apart from meeting number |
| Hook route | `lib/auth/sms/phone.ts` | `normalizePhone` with allow-list | WIRED | Panel pre-checks with the same function |
| errors.ts | messages.ts / codes.ts | `failure(code, "phone", wait?)` | WIRED | Distinct message/action per code |

### Data-Flow Trace

| Artifact | Data | Source | Real Data | Status |
|----------|------|--------|-----------|--------|
| PhonePanel code step | masked number | `otp.phone` (E.164 from `normalizePhone`) → `maskPhone` (`:242`) | ✓ | FLOWING |
| PhonePanel resend | cooldown wait | `parseRetryAfter(message) ?? SMS_RESEND_SECONDS` (`errors.ts`) → reducer `resendAvailableAt` | ✓ | FLOWING |
| Hook log | masked number | `phone.e164` → `maskPhone` in redacted note (`route.ts`) | ✓ | FLOWING |
| Hook send | sender | `authSmsConfig()` (`route.ts:76`) → `sendSms` From (`lib/sms.ts`) | ✓ | FLOWING |
| Code field | digits | `normalizeCode` | ✓ | FLOWING |
| Verify captcha | fresh code-step token | TurnstileWidget `onToken` → `token` state → `verifyOtp` `options.captchaToken` (`:206`), nulled by `settleCaptcha` (`:199-202`) | ✓ | FLOWING (panel side, mocked-widget tested) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| SMS vitest files + new DOM test | `npx vitest run lib/auth/sms/{phone,otp,errors,captcha}.test.ts lib/sms.test.ts app/api/auth/sms-hook/route.test.ts components/auth/phone/PhonePanel.dom.test.tsx` | 7 files passed, 168 tests passed | ✓ PASS |

### Probe Execution

No phase-declared `scripts/*/tests/probe-*.sh` probes. Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| ASM-01 | aimee-56-01-PLAN | Shared AU-only normalizer, masked number, refuse foreign/malformed before any request | ✓ SATISFIED | `phone.ts`; `PhonePanel.tsx:23,95,146,242` |
| ASM-02 | aimee-56-01-PLAN | Pasted/autofilled code, cooldown from Supabase message, expiry, attempts, WebOTP optional | ✓ SATISFIED (code) | `otp.ts`, `OtpField.tsx`, `PhonePanel.tsx:131`; device behavior → human |
| ASM-03 | aimee-56-01-PLAN | `AUTH_SMS_SENDER` apart from meeting-text number; meeting texts refuse alphanumeric; masked logs, never the code | ✓ SATISFIED | `lib/sms.ts:150-176`; `route.ts:6,76`; `lib/sms.test.ts` |
| ASM-04 | aimee-56-01-PLAN | Hook enforces allow-list/E.164/code shape; CAPTCHA token when site key set (send **and** verify, WR-01); owner steps documented | ✓ SATISFIED (code) | `route.ts`; `PhonePanel.tsx:151,161,196,206,249`; decision doc steps 6-8; widget-with-key behavior → human |
| ASM-05 | aimee-56-01-PLAN | Dated decision record: no free path, 11-char + registration limits, priced options, recommendation, owner steps, cost drivers, risks | ✓ SATISFIED | `sms-decision.md` (126 lines); `sms.md` |
| ASM-06 | aimee-56-01-PLAN | Vitest + Playwright coverage | ✓ SATISFIED | 168 targeted tests re-run green at HEAD; e2e spec present (not re-run) |

### Anti-Patterns Found

| File | Pattern | Severity | Impact |
|------|---------|----------|--------|
| — | None. `grep -rn TODO/FIXME/XXX/TBD` over `components/auth/phone/`, `lib/auth/sms/`, `app/api/auth/sms-hook/`, `lib/sms.ts` returned nothing. No stubs, no hardcoded-empty render props. `placeholder=` in PhonePanel is a legitimate input attribute. | — | — |

### Human Verification Required

4 items listed in frontmatter under `human_verification` (device autofill/WebOTP/320 px, Turnstile with a real key, Twilio handset delivery, hosted Supabase toggle). Two of them (truths 2 and 5) are PRESENT_BEHAVIOR_UNVERIFIED: the code is present and wired, but the asserted runtime behavior has not been exercised on real devices/a real key. All four are unchanged from the prior verification.

### Gaps Summary

No code gaps. The implementation at HEAD (`cc57b5b`) satisfies ASM-01 through ASM-06 in code and documentation. The only change since the prior `human_needed` verification at `c476797` is the WR-01 fix: `verifyOtp` now carries the code-step Turnstile token, Verify is gated on a token while Turnstile is enabled, and the single-use token is settled (nulled + widget reset) after each attempt — covered by three new DOM tests that pass. This strengthens truth 5's evidence but does not change its status, because the real widget with a real site key remains unexercised (owner keeps CAPTCHA off by decision). Truth 2 likewise remains behaviour-unverified (real-device autofill/WebOTP/320 px). The phase is `human_needed` solely because live delivery, real-device behavior, and the with-key Turnstile path require owner/provider/device steps that cannot be proven from the repository.

---

_Verified: 2026-11-26T17:19:11Z_
_Verifier: Claude (gsd-verifier)_
