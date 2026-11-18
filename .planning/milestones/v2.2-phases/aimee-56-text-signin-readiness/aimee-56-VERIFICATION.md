---
phase: aimee-56-text-signin-readiness
verified: 2026-11-18T10:05:00Z
status: human_needed
score: 5/7 truths VERIFIED at ea6cda0 (truths 1, 3, 4, 6, 7); truths 2 and 5 are PRESENT_BEHAVIOR_UNVERIFIED (real-device behaviour, and Turnstile with a site key, which the owner keeps off)
covered_files:
  - .planning/milestones/v2.2-phases/aimee-56-text-signin-readiness/aimee-56-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-56-text-signin-readiness/aimee-56-01-SUMMARY.md
  - app/api/auth/sms-hook/route.test.ts
  - app/api/auth/sms-hook/route.ts
  - components/auth/AuthKeys.tsx
  - components/auth/SignIn.tsx
  - components/auth/phone/OtpField.tsx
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
covered_digest: "v3:sha256:fada6c085ef52ec9e7ea24ec47403a95b9d499dcecf8b62c94d7c97e38475d76"
verified_commit: ea6cda0
behavior_unverified: 2
behavior_unverified_items:
  - truth: "Autofill and WebOTP on iOS Safari and Android Chrome, paste with spaces or a dash, numeric keypad, no-zoom focus, 320 px layout on the owner's older phone"
    test: "OWNER-ACTIONS-v2.2.md §4b row 'Text me a code' on each phone, once texting is switched on (§1 plus owner-checklist items 2, 3, 4 and 16)"
    expected: "A 6-digit code arrives from the chosen sender; numeric keyboard offers to fill it; no zoom; a pasted '482 915' is accepted; a wrong code says it did not match"
    why_human: "Real browser and device behaviour. The simulated half passed in the full e2e run at 54d1d8c (auth-phone: pasted '482 915' verifies, inputmode numeric, no sideways overflow at 320 px); the hardware half is not observable here"
  - truth: "Turnstile widget lifecycle with NEXT_PUBLIC_TURNSTILE_SITE_KEY set (render, token gating of Send and Resend, reset after each attempt, remove on unmount)"
    test: "Only when the owner lifts the CAPTCHA-off decision (docs/auth/owner-checklist.md §6): build with the site key, open the Text panel at 320 px and 390 px, send, read the reset"
    expected: "Widget renders; a token enables Send and Resend; reset after each attempt; removed on unmount"
    why_human: "Needs a real Cloudflare key in a real browser. The owner keeps CAPTCHA off (owner-checklist §6, SEC-02), so the with-key path is not a shipped path in v2.2. The no-key path is e2e-verified (auth-phone: no Turnstile request without a site key) and the lazy loader is unit-tested (captcha.test.ts, 5 cases)"
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "3/7 truths VERIFIED at b8ab49f (truths 1, 4, 6); truths 2 and 5 PRESENT_BEHAVIOR_UNVERIFIED; truths 3 and 7 UNCERTAIN"
  previous_covered_digest: "v3:sha256:381dcbac4011a4e3ad4edd7a2eb64b880873d3cb8cc4aced955d119dfe767a37"
  previous_head: b8ab49f
  head: ea6cda0
  changes_since_previous:
    - "Phase archived to .planning/milestones/v2.2-phases/; covered PLAN and SUMMARY paths updated."
    - "components/auth/phone/PhonePanel.tsx +2 lines (78b8d07, phase 57): `void recordMember()` before `flow.succeed()` on a verified code. No other covered source, test, e2e or docs file changed between b8ab49f and ea6cda0."
    - "No covered file changed between 54d1d8c (full e2e run) and ea6cda0, so that run applies to this HEAD."
    - "ASM-02 reworded by owner decision 2026-11-18 to match CONTEXT D-01 (provider disabled, codes disabled and send failed share one 'text sign-in unavailable' message)."
  gaps_closed:
    - "W1: ASM-02 wording now matches D-01 and lib/auth/sms/codes.ts; truth 3 VERIFIED."
    - "W2: e2e/auth-phone.spec.ts (390x844 and 320 projects) passed in the orchestrator's full Playwright run at 54d1d8c (450/458 passed; the 8 failures were auth-sweep, hero-clearance and mobile-fit, all since fixed and re-run green); truth 7 VERIFIED."
  gaps_remaining:
    - "W3 (record residue, outside this verifier's edit scope): aimee-56-01-SUMMARY.md line 84 (ASM-04 row) and line 94 (deviation bullet) still state the hook code-shape check is /^\\d{4,10}$/. app/api/auth/sms-hook/route.ts:14 builds OTP_SHAPE from SMS_OTP_LENGTH = 6 (exactly six digits). Not a code defect; the SUMMARY record needs correcting."
  regressions: []
human_verification:
  - test: "H-1 Hosted Supabase and hook delivery: OWNER-ACTIONS-v2.2.md §4b prerequisite (owner-checklist items 2, 3, 4 and 16: AUTH_SMS_SENDER, SEND_SMS_HOOK_SECRET, then the Phone switch), plus owner-checklist §5 (lower 'SMS sent per hour' to about 10 after Phone is on)"
    expected: "Phone provider stays OFF until the hook secret and sender are live; the Text key reads Soon until then; after it is on, one hook delivery carries metadata.uuid and fits the 5 s hook budget"
    why_human: "Dashboard state and hosted GoTrue and hook behaviour. Supabase project read ACTIVE_HEALTHY on 2026-11-18; the Phone toggle and hook configuration were not read or changed by this verifier"
  - test: "H-2 Device: OWNER-ACTIONS-v2.2.md §4b row 'Text me a code' on iPhone Safari and Android Chrome (includes the owner's older phone at 320 px)"
    expected: "Autofill fills the single numeric field; spaced or dashed paste accepted; no zoom on focus; panel fits at 320 px"
    why_human: "Real browser and device behaviour"
  - test: "H-4 Handset delivery through the chosen provider and sender: OWNER-ACTIONS-v2.2.md §1 (Twilio number, TWILIO_* in Vercel, redeploy) then §4b row 'Text me a code'"
    expected: "Code arrives from the configured sender, is accepted once, and a wrong code shows otp_invalid"
    why_human: "Live carrier and provider behaviour. Nothing was sent, called or paid for in this verification"
  - test: "H-3 Turnstile with a site key: deferred by the owner's CAPTCHA-off decision (docs/auth/owner-checklist.md §6); not an OWNER-ACTIONS-v2.2 step"
    expected: "Widget renders; a token enables Send and Resend; reset after each attempt; removed on unmount"
    why_human: "Real Cloudflare key in a real browser; only relevant once CAPTCHA is enabled"
---

# Phase 56: Text Sign-in Readiness Verification Report

## Re-verification 2026-11-18 (HEAD ea6cda0)

**Phase Goal:** Text me a code is built, safe against abuse and honest about cost: disabled with an explanation until configured, with a sign-in code sender apart from the meeting-text number and a dated decision record for free and branded SMS
**Verified:** 2026-11-18T10:05:00Z, commit ea6cda0 (branch chore/v22-milestone-closeout, PR #263)
**Status:** human_needed. Every code-side criterion is verified on this HEAD; what remains is live and device behaviour that only the owner can run.
**Re-verification:** Yes, after the 2026-11-12 report at b8ab49f (3/7, W1 to W3 open).

**Evidence used (this pass):**
- Vitest, run by this verifier at ea6cda0: `npx vitest run app/api/auth/sms-hook lib/auth/sms lib/sms.test.ts lib/auth/core`: 16 files, 517 tests passed, exit 0.
- Orchestrator runs on this branch (cited, not re-run): tsc, `tsc -p convex/tsconfig.json` and eslint exit 0 at 54d1d8c, tsc exit 0 at ea6cda0; full vitest at 54d1d8c 4,705 passed (only failures: 6 in `scripts/build.test.ts`, local Node 24.18 below engines ^24.22.1); full Playwright at 54d1d8c (16 specs, 458 tests, workers 1, keyless e2e build, fake Supabase): 450 passed, and `e2e/auth-phone.spec.ts` was not among the 8 failures (auth-sweep x4, hero-clearance x3, mobile-fit x1, all fixed and re-run green at a8e1739, 069ba60, 3ea93c1 and ea6cda0).
- `git diff --stat 54d1d8c ea6cda0` over every covered file: empty. `git diff b8ab49f ea6cda0` over covered files: only `components/auth/phone/PhonePanel.tsx` +2 (`recordMember`, phase 57).
- Owner decision 2026-11-18: ASM-02 reworded to CONTEXT D-01 (`.planning/REQUIREMENTS.md:184`).
- Source read at ea6cda0 for the line references below. No builds, no sends, no hosted or provider calls.

### Success criteria (ROADMAP)

| # | Criterion | Status | Evidence at ea6cda0 |
| --- | --- | --- | --- |
| SC1 | Mobile ergonomics (16 px, one-time-code autofill, cooldown, expiry, masking) | ✓ VERIFIED (code and simulated device); real phones H-2 | `lib/auth/sms/otp.ts:6,17` (`SMS_OTP_LENGTH = 6`, `normalizeCode`); `otp.test.ts` passes; auth-phone e2e at 390x844 and 320: masked number, `inputmode="numeric"`, pasted `482 915` verifies as `482915` (spec lines 120-154), resend and expiry clocks (line 182), no sideways overflow (line 99) |
| SC2 | Supabase phone errors map to distinct messages; unconfigured state explained | ✓ VERIFIED (against reworded ASM-02) | `lib/auth/sms/codes.ts`: `phone_provider_disabled`, `otp_disabled`, `sms_send_failed` → one `sms_unavailable`; `otp_expired`, `captcha_failed`, `validation_failed` → their own codes; `errors.ts:14,27` rate limit → `rate_limited` with the server's retry-after; `messages.ts` gives each its own text and action, `sms_unavailable` and `country_unsupported` carry `other_method`. e2e: rate-limit cases (line 211), "a provider that refuses ends in a message, never a dead end" (line 233, asserts the `sms_unavailable` text) |
| SC3 | Hook uses a separate sender, enforces the allow-list, never logs a code or full number | ✓ VERIFIED (code); live delivery H-4 | `route.ts:14` `OTP_SHAPE` six digits; `lib/sms.ts` `authSmsConfig` (`AUTH_SMS_SENDER`, then `TWILIO_FROM`); `route.test.ts` and `lib/sms.test.ts` pass (sender selection, masked log, refusals). e2e: non-Australian numbers refused before any request (line 246) |
| SC4 | Decision record dated, sourced and honest; tests cover the flow at 390x844 | ✓ VERIFIED | `docs/auth/sms-decision.md` (unchanged since b8ab49f, content checked in the prior pass); auth-phone spec defines the 390x844 project (line 68) and its 10 tests passed in the full run at 54d1d8c, with no covered change since |

### Observable truths (PLAN must-haves)

| # | Truth | Status | Change since b8ab49f |
| --- | --- | --- | --- |
| 1 | AU normaliser shared by client and hook; masked number | ✓ VERIFIED | unchanged; tests pass |
| 2 | Code step: paste, numeric and one-time-code, 60 s cooldown, 300 s expiry, 5 attempts, WebOTP | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | simulated half now e2e-evidenced (paste, numeric, cooldown, five-wrong lockout at line 255); real-phone autofill and WebOTP still H-2 |
| 3 | Failures map to codes and messages with an action; disabled Soon key; runtime refusal ends in `sms_unavailable` | ✓ VERIFIED | was UNCERTAIN (W1); the owner reworded ASM-02 to D-01, which the code implements |
| 4 | Separate sender, numeric-only meeting texts, signed hook, six-digit shape, allow-list, 3500 ms, one redacted log line | ✓ VERIFIED | unchanged; tests pass |
| 5 | Turnstile lazy, token as `options.captchaToken`, nothing loads without a key, no dependency | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | no-key path e2e-verified (line 91); `PhonePanel.tsx:161` passes the token; no Turnstile package in `package.json`; with-key lifecycle untested, and deferred by the owner's CAPTCHA-off decision (owner-checklist §6) |
| 6 | Dated, sourced decision record; operator page matches code | ✓ VERIFIED | unchanged |
| 7 | Vitest and Playwright 390x844 coverage | ✓ VERIFIED | was UNCERTAIN (W2); Playwright passed in the full run |

**Score:** 5/7 verified; 2 present, behaviour unverified. No truth FAILED.

### Requirements

| Requirement | Status | Evidence |
| --- | --- | --- |
| ASM-01 | ✓ SATISFIED (code and simulated device); real phones H-2 | SC1 |
| ASM-02 | ✓ SATISFIED (reworded 2026-11-18) | SC2 |
| ASM-03 | ✓ SATISFIED (code); handset H-4 | SC3 |
| ASM-04 | ✓ SATISFIED (code; Turnstile with a key deferred by owner decision) | SC3, truth 5; rate limits and CAPTCHA are documented owner steps (owner-checklist §5, §6) |
| ASM-05 | ✓ SATISFIED | SC4 |
| ASM-06 | ✓ SATISFIED | Vitest 517/517 at ea6cda0; Playwright auth-phone passed at 54d1d8c (no covered change since) |

### Anti-patterns

| File | Line | Pattern | Severity | Impact |
| --- | --- | --- | --- | --- |
| `aimee-56-01-SUMMARY.md` | 84, 94 | Stale `/^\d{4,10}$/` code-shape statement (W3) | ⚠️ Warning | Record only; `route.ts:14` is exactly six digits. Outside this verifier's edit scope |

No `TBD`, `FIXME` or `XXX` markers in covered files. No stubs.

### Remaining owner items (mapped to docs/OWNER-ACTIONS-v2.2.md)

1. **§1 Turn on production texting (Twilio)**: number, `TWILIO_*` in Vercel, redeploy. Prerequisite for H-4.
2. **§4b row "Text me a code"**: after owner-checklist items 2, 3, 4 and 16 (`AUTH_SMS_SENDER`, `SEND_SMS_HOOK_SECRET`, Phone switch, in that order), on iPhone Safari and Android Chrome. Closes H-1, H-2 and H-4 (ASM-01, ASM-03). Until texting is on, record "Soon" and skip.
3. **owner-checklist §5**: lower "SMS sent per hour" to about 10 once Phone is on.
4. **Not a v2.2 step:** Turnstile with a site key (H-3), deferred while the owner keeps CAPTCHA off (owner-checklist §6). If accepted as out of scope, add an override for truth 5's with-key half.

### Gaps summary

No blocking gaps. W1 and W2 are closed. W3 is a SUMMARY record fix outside this verifier's scope. Status is `human_needed` because the live and device items above are owner-run.

---

## Prior report (2026-11-12, b8ab49f)

**Phase Goal:** Text me a code is built, safe against abuse and honest about cost: disabled with an explanation until configured, with a sign-in code sender apart from the meeting-text number and a dated decision record for free and branded SMS
**Verified:** 2026-11-12T08:21:38Z
**Verified commit:** b8ab49f
**Status:** human_needed
**Re-verification:** Yes. Prior report at a0104f6 (covered digest ba20b756...) is stale; regenerated against the current covered tree.

**Evidence used (this pass):** Vitest `npx vitest run app/api/auth/sms-hook lib/auth/sms lib/sms.test.ts lib/auth/core`: 15 files, 514 tests passed, exit 0. Source read at b8ab49f (grep and line references). Playwright not run. No builds, no sends, no hosted or provider calls.

## Goal Achievement

### Observable Truths

| #   | Truth   | Status     | Evidence       |
| --- | ------- | ---------- | -------------- |
| 1 | Australian number normalised through one function shared by client and hook; AU-only allow-list; masked on code step | ✓ VERIFIED | `lib/auth/sms/phone.ts`: `SMS_ALLOWED_COUNTRIES = ["AU"]`, `normalizePhone`, `maskPhone`. Imported by `PhonePanel.tsx` and `app/api/auth/sms-hook/route.ts`. `phone.test.ts` passes |
| 2 | Code step: spaced/dashed paste, numeric and one-time-code entry, 60 s cooldown, 300 s expiry, 5-attempt counter, WebOTP feature-detected | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | `otp.ts`: `normalizeCode`, `SMS_RESEND_SECONDS = 60`, `SMS_OTP_EXPIRY_SECONDS = 300`, `SMS_MAX_ATTEMPTS = 5`, reducer. `OtpField.tsx` numeric, `autoComplete="one-time-code"`, no `maxLength`. `otp.test.ts` passes. Device behaviour H-2 |
| 3 | Each Supabase phone failure maps to a distinct code and message with an action; unconfigured key is a disabled Soon key; runtime provider-disabled ends in `sms_unavailable` | ? UNCERTAIN (W1) | `codes.ts` maps `phone_provider_disabled`, `otp_disabled`, `sms_send_failed` to one `sms_unavailable` (per D-01). The must-have's "distinct" wording conflicts with that |
| 4 | Sender from `AUTH_SMS_SENDER` falling back to `TWILIO_FROM`; `smsConfig()` numeric-only; hook checks signature, six-digit code shape, allow-list, 3500 ms timeout, one redacted log line | ✓ VERIFIED | `lib/sms.ts` `authSmsConfig` (AUTH_SMS_SENDER, then TWILIO_FROM); `sendSms` default timeout 3500. `route.ts`: `PROVIDER_TIMEOUT_MS = 3500`, `OTP_SHAPE = ^\d{SMS_OTP_LENGTH}$` (6), `verifyWebhook` before parse, country check, `log()` with masked number. `route.test.ts` and `lib/sms.test.ts` pass. Live delivery H-4 |
| 5 | Turnstile loads lazily only when panel opens; token passed as `options.captchaToken`; no key → nothing loads; no dependency added | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | `PhonePanel.tsx` passes `options: captchaToken ? { captchaToken } : undefined`; `TurnstileWidget.tsx` reads literal `process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY`; `captcha.ts` cached lazy loader. Widget lifecycle with a key H-3 |
| 6 | `docs/auth/sms-decision.md` dated, sourced, honest; `docs/auth/sms.md` operator page matches code | ✓ VERIFIED | `sms-decision.md` has question, short answer, ACMA sender facts, options, recommendation, owner steps, cost drivers, risks, unverified items. `sms.md` present |
| 7 | Vitest covers normalisation, state machine, error mapping, captcha, sender selection, hook; Playwright at 390x844 covers happy path, cooldown, rate limit, provider disabled | ? UNCERTAIN (W2) | Vitest: 15 files / 514 tests pass in this pass. `e2e/auth-phone.spec.ts` defines a 390x844 project and the cases, but was not executed here |

**Score:** 3/7 truths verified (truths 1, 4, 6). Truths 2 and 5 are PRESENT_BEHAVIOR_UNVERIFIED and route to human verification. Truths 3 and 7 are UNCERTAIN (W1, W2). No truth is FAILED.

### Deferred Items

None.

### Advisory (New Scope, Unevidenced)

None.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/auth/sms/phone.ts` | normaliser, allow-list, mask | ✓ VERIFIED | Exports present |
| `lib/auth/sms/otp.ts` | constants, normalizeCode, parseRetryAfter, reducer | ✓ VERIFIED | Exports present; values 6 / 300 / 60 / 5 |
| `lib/auth/sms/errors.ts`, `codes.ts`, `messages.ts` | smsFailure, code table, copy | ✓ VERIFIED | Present, unit-tested |
| `lib/auth/sms/captcha.ts` | lazy loader | ✓ VERIFIED | `captcha.test.ts` passes |
| `lib/sms.ts` | `authSmsConfig`; `smsConfig` unchanged | ✓ VERIFIED | `lib/sms.test.ts` passes |
| `app/api/auth/sms-hook/route.ts` | signed, six-digit, allow-listed, 3500 ms, redacted log | ✓ VERIFIED | `route.test.ts` passes |
| `components/auth/phone/PhonePanel.tsx`, `OtpField.tsx`, `TurnstileWidget.tsx`, `phone.css` | UI | ✓ VERIFIED | Present and wired from `SignIn`/`AuthKeys` (phase 53) |
| `docs/auth/sms-decision.md`, `docs/auth/sms.md` | records | ✓ VERIFIED | See truth 6 |
| Tests and `e2e/auth-phone.spec.ts` | ASM-06 | ✓ VERIFIED (Vitest) / ? (Playwright, W2) | |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `PhonePanel.tsx` | `lib/auth/sms/phone.ts` | `normalizePhone`, `maskPhone` | ✓ WIRED | |
| `app/api/auth/sms-hook/route.ts` | `lib/auth/sms/phone.ts` | same normaliser and allow-list | ✓ WIRED | Client and hook cannot disagree |
| `PhonePanel.tsx` | Supabase `signInWithOtp` | `options.captchaToken` | ✓ WIRED | |
| `route.ts` | `lib/sms.ts` | `authSmsConfig` then `sendSms` at 3500 ms | ✓ WIRED | |
| `SMS_OTP_EXPIRY_SECONDS` | `SMS_CODE_MINUTES * 60` | asserted in `otp.test.ts` | ✓ WIRED | Test passes |
| `TurnstileWidget.tsx` | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | literal `process.env` read | ✓ WIRED | |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `PhonePanel.tsx` | phone / code state | user input → reducer → Supabase client | Yes | ✓ FLOWING |
| `route.ts` | payload phone / OTP | Send SMS hook payload → `sendSms` | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Phone, OTP, errors, captcha, sender, hook, core unit tests | `npx vitest run app/api/auth/sms-hook lib/auth/sms lib/sms.test.ts lib/auth/core` | 15 files, 514 tests passed | ✓ PASS |
| Playwright 390x844 spec | not run (needs dev server) | — | ? SKIP → H-5 |

### Probe Execution

No probes declared or discovered for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| ASM-01 | aimee-56-01 | AU phone normalisation; 16 px input; code step ergonomics | ✓ SATISFIED (code) | phone.ts, otp.ts, OtpField.tsx; device half H-2 |
| ASM-02 | aimee-56-01 | Distinct messages for Supabase phone errors; disabled explanation | ? NEEDS HUMAN (wording) | codes.ts / messages.ts; W1 |
| ASM-03 | aimee-56-01 | Separate sign-in sender; meeting texts numeric-only | ✓ SATISFIED (code) | `authSmsConfig`; provider delivery H-4 |
| ASM-04 | aimee-56-01 | Hook allow-list, shape; lazy CAPTCHA hook-up | ✓ SATISFIED (code) | route.ts, captcha.ts, PhonePanel.tsx; live items H-1, H-3 |
| ASM-05 | aimee-56-01 | Dated, sourced decision record | ✓ SATISFIED | `docs/auth/sms-decision.md` |
| ASM-06 | aimee-56-01 | Vitest and Playwright coverage | ✓ SATISFIED (Vitest); Playwright not run this pass | W2 |

All six IDs declared in `aimee-56-01-PLAN.md` are mapped to Phase 56 in `REQUIREMENTS.md`. No orphaned requirements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `aimee-56-01-SUMMARY.md` | ASM-04 row, deviation bullet | Stale 4–10-digit code-shape statement (W3) | ⚠️ Warning | Record only; code is six digits |
| `lib/auth/sms/codes.ts` | 17-19 | Three failures share one code | ℹ️ Info | Matches D-01; must-have wording is the issue (W1) |

No `TBD`, `FIXME` or `XXX` markers in phase files. No stubs found in covered source.

### Human Verification Required

1. **H-1 Hosted Supabase**: Phone toggle, hook configuration and rate limits, one hook delivery after the owner enables Phone.
2. **H-2 Device**: autofill and WebOTP on iOS Safari and Android Chrome, owner's older phone, paste `482 915` and `G-482915`, 320 px layout.
3. **H-3 Turnstile**: build with the site key; widget renders, token gates Send and Resend, reset and unmount behave.
4. **H-4 Handset**: real code to an Australian handset through the chosen provider and sender; accepted once; wrong code shows `otp_invalid`.
5. **H-5 Playwright**: run `e2e/auth-phone.spec.ts` at 390x844 (W2).

### Gaps Summary

No blocking gaps. No must-have is FAILED, no artifact is missing or stubbed, no key link is broken.

Open items, none a code defect:
- **W1 (owner):** truth 3's "distinct code and message" conflicts with D-01's shared `sms_unavailable`. Reword the must-have or split the codes.
- **W2:** Playwright spec not run in this pass; re-run before shipping.
- **W3 (owner):** SUMMARY lines still state the 4–10-digit check; code is six digits.

Status is `human_needed` because H-1 to H-5 are outstanding. Not `gaps_found`, because no must-have is FAILED.

---

_Verified: 2026-11-12T08:21:38Z_
_Verifier: Claude (gsd-verifier)_

## Historical evidence from the incoming branch

The following excerpts preserve the incoming branch’s conflicting report text as historical evidence. Dates, commits, digests, findings and any approvals in these excerpts apply only to their original context; they do not verify the merged tree or close any outstanding human or security gate.

### Incoming report excerpt (original conflict at line 3)

````````text
verified: 2026-11-04T22:13:04Z
status: human_needed
score: 7/7 truths code-verified at 6f96b72; human items remain on truths 2, 4 and 5 and on hosted and provider checks; G2 is a noted owner reconciliation of truth 3 wording (not a code gap)
````````

### Incoming report excerpt (original conflict at line 42)

````````text
covered_digest: "v3:sha256:74a9c193982376767f9aab542f19412a9b8058cf37ad4abf2ebd2a02ccd46677"
behavior_unverified: 4
behavior_unverified_items:
  - truth: "Autofill and WebOTP on iOS Safari and Android Chrome, paste with spaces or a dash, numeric keypad, no-zoom focus, 320 px layout on the owner's older phone"
    test: "Real device, owner's phone: request a code, use keyboard autofill and WebOTP where offered, paste '482 915' and 'G-482915'"
    expected: "Single numeric field fills; spaced or dashed paste accepted; no zoom on focus; panel fits at 320 px"
    why_human: "Real browser and device behaviour. Code paths verified (otp.ts:16-17, OtpField.tsx:29-30, no maxLength on the code input); the device half is not"
  - truth: "Turnstile widget lifecycle with NEXT_PUBLIC_TURNSTILE_SITE_KEY set (render, token gating of Send and Resend, reset after each attempt, remove on unmount)"
    test: "Build with the site key set (owner-set build variable), open the Text panel at 320 px and 390 px, send, read the reset"
    expected: "Widget renders; a token enables Send and Resend; reset after each attempt; removed on unmount"
    why_human: "Needs a real Cloudflare site key and a real browser. The e2e build deliberately has no key, and no unit test mounts TurnstileWidget.tsx"
  - truth: "Hosted Supabase: Phone toggle state; hook payload carries metadata.uuid; 429 wording keeps 'after N seconds'; phone_provider_disabled while the toggle is off; the 3500 ms provider budget fits the 5 s hook allowance"
    test: "Dashboard read and one hook delivery on the hosted project, after the owner enables Phone"
    expected: "Payload and answers match lib/auth/sms/errors.ts and app/api/auth/sms-hook/route.ts"
    why_human: "Hosted GoTrue and hook behaviour and the dashboard are outside the evidence set. The fake Supabase scripts these answers"
  - truth: "Real text delivered to an Australian handset through the chosen provider (Twilio or Mobile Message) and sender"
    test: "Owner-run, after provider, sender and hook secret are live. Nothing was sent, called or paid for in this verification"
    expected: "Code arrives from the configured sender, is accepted once, and a wrong code shows otp_invalid"
    why_human: "Live carrier and provider behaviour. Provider choice is an owner decision (sms-decision.md, recommendation section)"
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "6/7 truths code-verified at 6eaa6b3 (truth 6 gap G3)"
  previous_covered_digest: "v3:sha256:fff879b7be1cf172edff3b1118c2d02dbddde12b627282108f6e48a62ef87622"
  previous_head: 6eaa6b3
  head: 6f96b72
  gaps_closed:
    - "G3 (documentation, the operator page): docs/auth/sms.md:44 now states the exact six-digit rule built from SMS_OTP_LENGTH, matching route.ts:14 (`^\\d{6}$`). Changed in commit 6f96b72, which touches only docs/auth/sms.md and docs/auth/wallets.md."
  gaps_remaining:
    - "G2 (record reconciliation, noted owner item, not a code gap): must-have truth 3 says 'a distinct code and message' per Supabase phone failure; CONTEXT D-01 (aimee-56-CONTEXT.md:58) and codes.ts:17-19 map phone_provider_disabled, sms_send_failed and otp_disabled to one sms_unavailable message. Owner to reconcile the must-have to D-01 (recommended) or split the codes. No code change made here."
    - "Record residue (owner, documentation, not the operator page): the phase's own SUMMARY still records the superseded rule as current. aimee-56-01-SUMMARY.md:84 (ASM-04 row) reads `The code-shape check is /^\\d{4,10}$/`, and :92 reads `Hook code-shape check stays /^\\d{4,10}$/`. Both are false at 6f96b72 (route.ts:14 is six digits). Owner to correct both to the six-digit rule and note the reversal in commit fe84391. Grep of the whole tree finds no other 4-to-10 digit wording outside historical CONTEXT, REVIEW and VERIFICATION files."
    - "Human items unchanged: device autofill and WebOTP, Turnstile with a key, hosted Supabase and hook delivery, real handset delivery through the chosen provider."
  regressions: []
  regression_note: "No code changed between 6eaa6b3 and 6f96b72 (git diff --stat: docs/auth/sms.md and docs/auth/wallets.md only). The seven targeted vitest files pass at 6f96b72 (181 tests, exit 0, this run). The auth-phone e2e result (15 passed) is the orchestrator's run at 6eaa6b3 on identical code, cited, not re-run here. The covered digest changed only because docs/auth/sms.md changed: restoring the 6eaa6b3 copy of that one file in the worktree reproduces the previous digest fff879b7... exactly."
human_verification:
  - test: "Real text sign-in code to an Australian handset through the chosen provider and sender (Twilio or Mobile Message)"
    expected: "Code arrives from the configured sender, is accepted once, and a wrong code shows otp_invalid. Nothing was sent in this verification"
    why_human: "Live carrier and provider behaviour; provider and sender are an owner decision. Twilio and provider checks are human-only"
  - test: "WebOTP (feature-detected) and one-time-code autofill on iOS Safari and Android Chrome, on the owner's older phone, including paste with spaces or a dash, numeric keypad, no-zoom focus and the 320 px layout"
    expected: "Autofill fills the single numeric field; spaced or dashed paste accepted; no zoom on focus; panel fits at 320 px"
    why_human: "Real browser and device behaviour"
  - test: "Turnstile with NEXT_PUBLIC_TURNSTILE_SITE_KEY set, at 320 px and 390 px"
    expected: "Widget renders in the right mode, gates Send and Resend, resets after each attempt, removed on unmount"
    why_human: "Owner-set build variable and a real browser"
  - test: "Hosted Supabase configuration read and one hook delivery after the owner enables Phone"
    expected: "Phone provider OFF until the hook secret and sender are live; payload carries metadata.uuid; 429 wording keeps 'after N seconds'; phone_provider_disabled while off"
    why_human: "Dashboard state and hosted GoTrue and hook behaviour are outside the evidence set"
````````

### Incoming report excerpt (original conflict at line 144)

````````text
**Phase Goal:** "Text me a code" is a finished, dark, mobile-grade, abuse-aware feature, and the free-SMS and sender-name question is answered in a dated record. Nothing is bought and no second provider is wired. The Phone provider stays OFF in Supabase and the key reads Soon until the owner acts.

**Verified:** 2026-11-04T22:13:04Z
**Status:** human_needed
**Re-verification:** Yes. Supersedes the record at HEAD 6eaa6b3 (covered digest fff879b7...).

This record covers committed HEAD **6f96b72** (`6f96b728598384af43fc2fc81d1ab93d142aca01`) in the clean detached worktree `/tmp/swc-verify-56-f`. The owner's uncommitted working-tree edits (app/globals.css, app/news/news.css, lib/motion/reveal.ts, lib/motion/spine.ts) are excluded. Only committed content was read. Nothing was written into the owner repo.

## Verification scope

- **Digest:** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-56-text-signin-readiness <27 covered files>` run in the worktree at 6f96b72. Exit 0. Digest `v3:sha256:74a9c193982376767f9aab542f19412a9b8058cf37ad4abf2ebd2a02ccd46677`, copied verbatim.
- **Unit tests (run once by this verifier):** `npx vitest run lib/auth/sms lib/sms.test.ts app/api/auth/sms-hook lib/auth/core/body.test.ts --testTimeout=120000`, env from `/tmp/gates/env.sh`, `CONVEX_DEPLOY_KEY` unset. Exit 0. `Test Files 7 passed (7)`, `Tests 181 passed (181)`. Log: `/tmp/swc-verify-out3/56/vitest.log`.
- **Playwright (orchestrator run at 6eaa6b3, cited, not re-run):** `e2e/auth-phone.spec.ts`, `15 passed (1.1m)`, exit 0. Log: `/tmp/e2e-6ea-auth-phone.log`. Code identical at 6f96b72 (see regression note).
- **Read-only inspection at HEAD:** the files and line references below, and `git diff --stat 6eaa6b3 6f96b72`.
- **Digest sensitivity check:** in the worktree, `docs/auth/sms.md` was restored to its 6eaa6b3 blob and the fingerprint re-run; it returned `fff879b7...`, the previous digest. The file was then restored (`git checkout`).
- Not run, per the method: lint, typecheck, the full suite, the build, preflight, Playwright. Nothing was sent. No SMS, provider, Supabase, Vercel, Convex, Twilio or Turnstile endpoint was called. No hosted write was made.

## Evidence index
````````

### Incoming report excerpt (original conflict at line 182)

````````text
### Observable truths

Re-derived at 6f96b72 from the files and lines below.

| # | Truth | Status | Evidence at 6f96b72 |
|---|---|---|---|
| 1 | One Australian normaliser shared by client and hook, typed allow-list, refuses foreign or malformed before any request, number shown masked (D-02, D-07) | ✓ VERIFIED | `lib/auth/sms/phone.ts:1` imports `auMobile`; `:6` AU matcher; `:24` `normalizePhone(input, allowed = SMS_ALLOWED_COUNTRIES)`; `:40` `maskPhone`. Client: `components/auth/phone/PhonePanel.tsx:22` import, `:145` normalises before any request (`target`). Hook: `app/api/auth/sms-hook/route.ts:5` import, `:70` `normalizePhone(..., SMS_ALLOWED_COUNTRIES)`, `:71-74` 400 with no send. Unit: `phone.test.ts` in E-VT. E2E: refusal cases in E-E2E (cases 12 and 13 "refuses +44 7700 900123", "refuses 02 9123 4567 before any request" pass) |
| 2 | Code step accepts pasted or autofilled code with spaces or dashes; numeric entry and one-time-code autofill; resend cooldown 60 s; expiry 300 s; five-attempt counter; WebOTP feature-detected only (D-07, D-08) | ✓ CODE VERIFIED; device items human | `lib/auth/sms/otp.ts:6` `SMS_OTP_LENGTH = 6`; `:7` expiry 300; `:8` resend 60; `:10` `SMS_MAX_ATTEMPTS = 5`; `:17` `normalizeCode` (NFKC, digits only, cut to 6); `:116` `canVerify` uses `SMS_OTP_LENGTH`. `components/auth/phone/OtpField.tsx:29` `inputMode="numeric"`, `:30` `autoComplete="one-time-code"`; no `maxLength` attribute on the code input. Unit: `otp.test.ts` in E-VT. E2E: "sends an E.164 number, shows it masked and verifies a pasted code" in E-E2E. Device half human (H-2) |
| 3 | Every Supabase phone failure maps to a code and message with an action; unconfigured key stays a disabled Soon key; runtime provider-disabled ends in `sms_unavailable` with an other-method action (D-01, D-09) | ✓ VERIFIED against D-01; wording conflict is G2 (noted owner item) | `lib/auth/sms/codes.ts:17-19` `phone_provider_disabled`, `otp_disabled`, `sms_send_failed` → `sms_unavailable`; `:20` `otp_expired`; `:21` `captcha_failed`; `:22` `validation_failed` → `invalid_phone`. `lib/auth/sms/errors.ts` maps rate limits to `rate_limited` with a parsed wait or 60 s, and verify-step `validation_failed` and bare 400, 401 or 403 to `otp_invalid` (errors.ts:27-32). E2E: case 9 "provider disabled" (scripted `phone_provider_disabled`) in E-E2E. The distinct-message wording is G2 |
| 4 | Codes sent from `AUTH_SMS_SENDER` (fallback `TWILIO_FROM`); `smsConfig()` refuses alphanumeric; hook verifies signature, **exactly six-digit** code shape and country allow-list; provider timeout 3500 ms; body bounded; `metadata.uuid` idempotency; one redacted line with masked number, never the code (D-03, D-04) | ✓ VERIFIED (code). Live-send half human | **Six-digit shape:** `app/api/auth/sms-hook/route.ts:14` `OTP_SHAPE = new RegExp(\`^\\d{${SMS_OTP_LENGTH}}$\`)`; check at `:62-66` refuses with 400 before any send. `route.test.ts:108-113` refuses `""`, `"123"`, `"12345678901"`, `"48291a"`, `"482 915"` without fetch; `:115-124` refuses `1234`, `48291`, `4829150`, `48291503`, `482915034`, `4829150345` with 400 and no fetch, and accepts `482915` (200, one fetch). **Sender:** `lib/sms.ts:148` `authSmsConfig`; `route.test.ts:80-85` selects `AUTH_SMS_SENDER` over `TWILIO_FROM`. `sendSms` at `lib/sms.ts:158`, `:160` only numeric senders take `+`; `:175` `AbortSignal.timeout(timeoutMs)`. `route.ts:12` `PROVIDER_TIMEOUT_MS = 3500`; `:85` passes it. **Idempotency:** `route.ts:83-84` uses `metadata.uuid`, not `webhook-id`; `route.test.ts:67` asserts the header, `:75-77` asserts absence. **Logging:** `route.ts:28-38` one `authLog` line per outcome, `note` holds step and masked number only; `console` spies in `route.test.ts:47`. Live delivery is human (H-4) |
| 5 | With `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set, Turnstile loads lazily only when the phone panel opens; token goes as `options.captchaToken`; no key → nothing loads; no dependency added (D-10) | ✓ CODE VERIFIED; widget with a key is human | `components/auth/phone/TurnstileWidget.tsx:7` `SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""` (literal read, inlined at build); `:30` `loadTurnstile` only from the effect, so only when mounted (panel open). `lib/auth/sms/captcha.ts:2` `TURNSTILE_SCRIPT_URL` is the exact Cloudflare URL. `PhonePanel.tsx:153-160` passes `options: captchaToken ? { captchaToken } : undefined` to `signInWithOtp`. Widget lifecycle with a key is human (H-3) |
| 6 | `docs/auth/sms-decision.md` is a dated, sourced, honest record; `docs/auth/sms.md` is the operator page and matches the code that shipped (D-11, D-12; plan Task 9) | ✓ VERIFIED (closes G3) | `docs/auth/sms-decision.md:3` dated 2026-10-28, names its source and "Nothing was bought, signed up for or switched on". **Operator page, the G3 item:** `docs/auth/sms.md:44` now reads "The hook accepts only codes of exactly this length and refuses any other", built from `SMS_OTP_LENGTH` (otp.ts:6), matching `route.ts:14` (`^\d{6}$`) and D-04. Provider budget row at `sms.md:48` (3500 ms) matches `route.ts:12`. Whole-tree grep finds no 4-to-10 digit wording in any operator page. Residue in the phase SUMMARY is recorded under G3-R below |
| 7 | Vitest covers normalisation, code-entry state machine, error mapping, captcha loading, sender selection and the hook route; Playwright at 390x844 covers happy path, resend cooldown, rate limited, provider disabled against the fake Supabase (ASM-06) | ✓ VERIFIED | Vitest: E-VT, 7 files, 181 passed, exit 0 (`phone.test.ts`, `otp.test.ts`, `errors.test.ts`, `captcha.test.ts`, `lib/sms.test.ts`, `route.test.ts`, `body.test.ts`). Playwright: E-E2E, 15 passed, exit 0 (cited at 6eaa6b3; code identical). Viewports `e2e/auth-phone.spec.ts:67` 390x844 and `:68` 320x640 |

**Score:** 7 of 7 truths code-verified at 6f96b72. Truths 2, 4 and 5 carry device, live or key items for humans. Truth 3 carries the noted G2 wording item.
````````

### Incoming report excerpt (original conflict at line 222)

````````text
| Artifact | Status | Details |
|---|---|---|
| `lib/auth/sms/phone.ts` | ✓ VERIFIED | `:1`, `:6`, `:24`, `:40`; E-VT |
| `lib/auth/sms/otp.ts` | ✓ VERIFIED | `:6-10`, `:17`, `:116`; E-VT |
| `lib/auth/sms/errors.ts`, `codes.ts`, `messages.ts` | ✓ VERIFIED | `codes.ts:16-22`; `errors.ts:27-32`; E-VT |
| `lib/auth/sms/captcha.ts` | ✓ VERIFIED | `:2`; E-VT |
| `lib/sms.ts` | ✓ VERIFIED | `:148` `authSmsConfig`; `:158-160` `sendSms` From; `:116` `smsConfig` unchanged; E-VT |
| `app/api/auth/sms-hook/route.ts` | ✓ VERIFIED | `:12`, `:14`, `:28-38`, `:62-66`, `:70`, `:83-85`; E-VT |
| `components/auth/phone/PhonePanel.tsx`, `OtpField.tsx`, `TurnstileWidget.tsx`, `phone.css` | ✓ PRESENT (code read); device and key behaviour human | No component unit test; panel path covered by E-E2E |
| `e2e/auth-phone.spec.ts` | ✓ RUN at 6eaa6b3 on identical code | E-E2E, 15 passed |
| `docs/auth/sms-decision.md` | ✓ VERIFIED (read) | Truth 6 |
| `docs/auth/sms.md` | ✓ VERIFIED (G3 closed) | `:44` now the exact six-digit rule |
````````

### Incoming report excerpt (original conflict at line 252)

````````text
| From | To | Via | Status |
|---|---|---|---|
| PhonePanel and sms-hook route | one normaliser | `PhonePanel.tsx:22`, `route.ts:5` import `lib/auth/sms/phone.ts` | ✓ WIRED |
| Hook code shape | `SMS_OTP_LENGTH` (6) | `route.ts:14` built from the constant | ✓ WIRED |
| `SMS_OTP_EXPIRY_SECONDS` | `SMS_CODE_MINUTES * 60` | `otp.test.ts` in E-VT | ✓ WIRED |
| `codes.ts` and `messages.ts` | core error composition | `messages.ts` `Record<SmsCode, AuthMessage>` | ✓ PRESENT (typecheck not run here) |
| `authLog` `note` field | masked number | `route.ts:36` | ✓ WIRED |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` literal | build-time inline | `TurnstileWidget.tsx:7` | ✓ WIRED (inline not built here) |
| Hook code-shape documentation | `sms.md:44` | six digits, exactly `SMS_OTP_LENGTH` | ✓ WIRED (G3 closed) |
````````

### Incoming report excerpt (original conflict at line 291)

````````text
### G3 (documentation): CLOSED at 6f96b72 for the operator page

`docs/auth/sms.md:44` said the hook checks 4 to 10 digits. Commit `6f96b72` replaces it with the exact-length rule, which matches `route.ts:14` and `route.test.ts:108-124`.
````````

### Incoming report excerpt (original conflict at line 312)

````````text
Both are false at 6f96b72. Owner fix: correct both to the six-digit rule and note the reversal in `fe84391`. I have classed this as a record item rather than a truth 6 gap, because truth 6 names the operator page and that page now matches. The owner may elevate it if they want the SUMMARY held to the same standard.
````````

### Incoming report excerpt (original conflict at line 325)

````````text
- The must-have says every Supabase phone failure maps to a **distinct** code and message. CONTEXT D-01 (`aimee-56-CONTEXT.md:58`) directs `phone_provider_disabled`, `sms_send_failed` and `otp_disabled` to one shared `sms_unavailable` message. `codes.ts:17-19` follows D-01.
- Per the owner, this stays a noted item. No code was changed for it.
- Owner or orchestrator to reconcile the must-have to D-01 (recommended, since the visitor sees one message with an action) or to split the codes and messages.

## Owner and human items (open, not claimed)
````````

### Incoming report excerpt (original conflict at line 350)

````````text
## Unverified at 6f96b72

- Device behaviour (H-2), Turnstile with a site key (H-3), hosted Supabase and hook delivery (H-1), and real provider delivery (H-4).
- Lint, typecheck, the full suite and the build (excluded by the method).
- Playwright was not re-run at 6f96b72; the 15-pass result is the orchestrator's run at 6eaa6b3 on identical code.
- Prices and ACMA facts in `sms-decision.md` are quoted, not re-verified.
- The secret-pattern `rg` check from plan Task 9 was not re-run here.

## Gaps summary

**Closed:** G3 for the operator page (`docs/auth/sms.md:44` now matches the six-digit code). **Code-verified and passing:** truths 1 to 7 at 6f96b72.
**Record residue (owner):** G3-R, the phase SUMMARY lines 84 and 92 still state the 4-to-10 rule.
**Noted owner item:** G2, must-have truth 3 wording versus D-01. Not a code gap, no code change made.
**Open human items:** device behaviour, Turnstile with a key, hosted Supabase and hook delivery, real handset delivery through the chosen provider. None are marked passed.

---

_Verified: 2026-11-04T22:13:04Z_
_Verifier: R3-56 (gsd-verifier worker, read-only re-derivation at committed HEAD 6f96b72)_

> Orchestrator re-derivation (2026-11-04, not a verifier result). The gsd-verifier model returned 403 (client_attestation_denied), so the verifier could not run. At HEAD d2935ea, in a clean worktree: covered-file fingerprint `v3:sha256:9a1bdeeed51c632da6c442f64354a4d5bed25e123c9a2bb90c16a9f9db7c0b0e`. The covered_digest above (`74a9c193...`) predates changes since 6f96b72 to lib/sms.ts, lib/sms.test.ts, app/api/auth/sms-hook/route.test.ts, lib/auth/sms/captcha.test.ts and e2e/auth-phone.spec.ts. docs/auth/sms.md is unchanged since 6f96b72. The seven targeted test files: 7 files, 181 of 181 passed, exit 0. Line 44 of docs/auth/sms.md still reads 'The hook accepts only codes of exactly this length and refuses any other' (grep at d2935ea), and app/api/auth/sms-hook/route.ts:14 builds OTP_SHAPE from SMS_OTP_LENGTH. The owner's six-digit decision of 2026-11-04 is locked. The stale wording at aimee-56-01-SUMMARY.md lines 84 and 92 is unchanged, as recorded above. No status is changed by this note.
````````

