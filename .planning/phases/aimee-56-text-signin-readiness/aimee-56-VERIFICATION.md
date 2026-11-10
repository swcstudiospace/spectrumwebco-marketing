---
phase: aimee-56-text-signin-readiness
verified: 2026-11-10T18:56:15Z
status: human_needed
score: 3/7 truths VERIFIED at a0104f6 (truths 1, 4, 6); truths 2 and 5 are PRESENT_BEHAVIOR_UNVERIFIED (device and live-key behaviour); truths 3 and 7 are UNCERTAIN (WARNING: must-have wording, and Playwright not run at a0104f6)
covered_files:
  - .planning/phases/aimee-56-text-signin-readiness/aimee-56-01-PLAN.md
  - .planning/phases/aimee-56-text-signin-readiness/aimee-56-01-SUMMARY.md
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
covered_digest: "v3:sha256:ba20b756dd1f77e0cf93f35ef8db5a6ecd4c007b9929b838e57cd8d132dc4e92"
verified_commit: a0104f6
behavior_unverified: 2
behavior_unverified_items:
  - truth: "Autofill and WebOTP on iOS Safari and Android Chrome, paste with spaces or a dash, numeric keypad, no-zoom focus, 320 px layout on the owner's older phone"
    test: "Real device: request a code, use keyboard autofill and WebOTP where offered, paste '482 915' and 'G-482915'"
    expected: "Single numeric field fills; spaced or dashed paste accepted; no zoom on focus; panel fits at 320 px"
    why_human: "Real browser and device behaviour. Code paths are present (otp.ts:16-17 normalizeCode, OtpField.tsx:29-32 numeric, one-time-code, no maxLength; PhonePanel.tsx:129-141 WebOTP feature-detected); the hardware half is not observable here"
  - truth: "Turnstile widget lifecycle with NEXT_PUBLIC_TURNSTILE_SITE_KEY set (render, token gating of Send and Resend, reset after each attempt, remove on unmount)"
    test: "Build with the site key set (owner-set build variable), open the Text panel at 320 px and 390 px, send, read the reset"
    expected: "Widget renders; a token enables Send and Resend; reset after each attempt; removed on unmount"
    why_human: "Needs a real Cloudflare site key and a real browser. The e2e build has no key, and no unit test mounts TurnstileWidget.tsx. With no key the no-op path is code-verified (TurnstileWidget.tsx:28, :59)"
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "7/7 truths code-verified at 6f96b72 (human items open on truths 2, 4, 5)"
  previous_covered_digest: "v3:sha256:74a9c193982376767f9aab542f19412a9b8058cf37ad4abf2ebd2a02ccd46677"
  previous_head: 6f96b72
  head: a0104f6
  reason: "Stale: covered files lib/sms.ts and lib/sms.test.ts changed (and route.test.ts, captcha.test.ts, e2e/auth-phone.spec.ts, lib/auth/core/rate-limit.ts and redirect-glob.ts outside scope) after 6f96b72. Re-derived at a0104f6."
  changes_since_previous:
    - "lib/sms.ts: the double opt-in text and YES parser (smsOptinText, yesCode) changed for phase 36. smsConfig(), authSmsConfig(), sendSms() and smsText() are unchanged, so the phase 56 sender and hook behaviour is the same."
    - "app/api/auth/sms-hook/route.test.ts, lib/auth/sms/captcha.test.ts, e2e/auth-phone.spec.ts: `must()` narrowing only, for noUncheckedIndexedAccess. No assertion meaning changed."
    - "docs/auth/sms.md and docs/auth/sms-decision.md: unchanged since 6f96b72."
  gaps_closed: []
  gaps_remaining:
    - "W1 (must-have wording, owner): truth 3 says every Supabase phone failure maps to 'a distinct code and message'. codes.ts:17-19 maps phone_provider_disabled, otp_disabled and sms_send_failed to one sms_unavailable code, as CONTEXT D-01 and truth 3's own clause ('a runtime provider-disabled answer ends in the sms_unavailable message') require. Not a code defect. Owner to reword the must-have to match D-01, or to split the codes. No code change made here."
    - "W2 (evidence, not a code gap): the e2e suite e2e/auth-phone.spec.ts was not run at a0104f6. Its last recorded run is 15 passed at 6eaa6b3 (identical code for this spec), and the pre-merge full Playwright run was 397 of 397. Main agent to re-run this one spec at a0104f6 before the phase is shipped."
    - "W3 (record residue, owner): aimee-56-01-SUMMARY.md:84 (ASM-04 row) and :92 still state the code-shape check is `/^\\d{4,10}$/`. route.ts:14 is exactly six digits (`^\\d{6}$`, from SMS_OTP_LENGTH), and docs/auth/sms.md:44 agrees with the code. Owner to correct both lines. This verifier does not edit the SUMMARY."
  regressions: []
human_verification:
  - test: "H-1 Hosted Supabase: read the Phone toggle, the Send SMS hook configuration and rate limits, then one hook delivery after the owner enables Phone"
    expected: "Phone provider OFF until the hook secret and sender are live. Payload carries metadata.uuid. Rate-limit wording keeps 'after N seconds'. phone_provider_disabled while off. The 3500 ms provider budget fits the 5 s hook allowance"
    why_human: "Dashboard state and hosted GoTrue and hook behaviour are outside the evidence set. The fake Supabase scripts these answers. Nothing was read or written on the hosted project for this verification"
  - test: "H-2 Device: one-time-code autofill and WebOTP on iOS Safari and Android Chrome, on the owner's older phone, with paste of '482 915' and 'G-482915', numeric keypad, no-zoom focus and the 320 px layout"
    expected: "Autofill fills the single numeric field; spaced or dashed paste accepted; no zoom on focus; panel fits at 320 px"
    why_human: "Real browser and device behaviour"
  - test: "H-3 Turnstile: build with NEXT_PUBLIC_TURNSTILE_SITE_KEY set, then open the Text panel at 320 px and 390 px, send and read the reset"
    expected: "Widget renders; a token enables Send and Resend; reset after each attempt; removed on unmount"
    why_human: "Owner-set build variable and a real Cloudflare key in a real browser"
  - test: "H-4 Handset: a real sign-in code to an Australian handset through the chosen provider and sender (Twilio or Mobile Message)"
    expected: "Code arrives from the configured sender, is accepted once, and a wrong code shows otp_invalid. Nothing was sent, called or paid for in this verification"
    why_human: "Live carrier and provider behaviour. Provider and sender are an owner decision (sms-decision.md, recommendation section)"

---

# Phase 56: Text Sign-in Readiness Verification Report

**Phase Goal:** Text me a code is built, safe against abuse and honest about cost: disabled with an explanation until configured, with a sign-in code sender apart from the meeting-text number and a dated decision record for free and branded SMS
**Verified:** 2026-11-10T18:56:15Z
**Verified commit:** a0104f6 (branch feat/mob-closeout-2; merge of origin/feat/mob-closeout-2 over 1d4517d; working tree clean)
**Status:** human_needed
**Re-verification:** Yes. Prior report at 6f96b72 (covered digest 74a9c193...) is stale because covered files changed after it.

**Evidence used.** Whole-tree results at a0104f6 supplied with this assignment (not re-run by this verifier): offline preflight with lint, Convex typecheck, 4469 of 4469 Vitest tests, and a keyless Next build of 298 pages. The Playwright run of 397 of 397 predates the merge. This verifier read the phase 56 source at a0104f6 and ran no builds or tests.

## Goal Achievement

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Phone step: Australian number in any common form, one normaliser shared by the client and the hook, Australia-only allow-list, refuses foreign or malformed numbers before any request, masked on the code step (D-02, D-07) | ✓ VERIFIED | `lib/auth/sms/phone.ts:12` `SMS_ALLOWED_COUNTRIES = ["AU"]`; `normalizePhone` :24-35 (NFKC, strips separators, `00`→`+`, `country_unsupported` vs `invalid_phone`); `maskPhone` :40-47. Panel guard `PhonePanel.tsx:145-149` returns before `signInWithOtp` (line 160). Masked display `PhonePanel.tsx:230`. Hook uses the same function `route.ts:5,70`. Refusal before any request is tested at `e2e/auth-phone.spec.ts:246-253` and `phone.test.ts` |
| 2 | Code step: pasted or autofilled code with spaces or dashes accepted; numeric entry and one-time-code autofill; resend cooldown seeded from the rate-limit message (60 s default); 300 s expiry countdown; five-attempt UX counter; WebOTP feature-detected only (D-07, D-08) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Code: `otp.ts:16-17` `normalizeCode`, `:23` `parseRetryAfter`, `:6-10` constants (60, 300, 5), reducer :55-94, `canVerify` :115. `OtpField.tsx:24-41` (`inputMode="numeric"`, `autoComplete="one-time-code"`, no `maxLength`). WebOTP gated on `"OTPCredential" in window` `PhonePanel.tsx:130`. Countdown and attempts rendered `PhonePanel.tsx:243-247`. State machine unit-tested in `otp.test.ts` and countdown and lockout in the e2e spec (`:182`, `:255`). Device half is H-2 |
| 3 | Every Supabase phone failure (provider disabled, send failed, rate limited, code expired, code invalid, CAPTCHA failed, network) maps to a distinct code and message with an action; unconfigured key stays a disabled Soon key; runtime provider-disabled ends in the sms_unavailable message with an other-method action (D-01, D-09) | ? UNCERTAIN (WARNING W1) | Mapping: `codes.ts:16-23`; `errors.ts:20-33`; messages with actions `messages.ts:5-49` (`sms_unavailable` → `other_method`, `:37-42`). Wording conflict: `phone_provider_disabled`, `otp_disabled` and `sms_send_failed` all map to the single `sms_unavailable` (`codes.ts:17-19`). This follows D-01 and the truth's own provider-disabled clause, so it is not a code defect; the word "distinct" in the must-have is the only conflict. Disabled Soon key path is tested at `e2e/auth-phone.spec.ts:110` |
| 4 | Sign-in codes from `AUTH_SMS_SENDER` (fallback `TWILIO_FROM`); `smsConfig()` and meeting texts still refuse alphanumeric; hook verifies signature, 6-digit shape and country allow-list, times out provider at 3500 ms, logs one redacted line with masked number and never the code (D-03, D-04) | ✓ VERIFIED | `lib/sms.ts:118-126` `smsConfig` still uses `auMobile(TWILIO_FROM)` (numeric only). `authSmsConfig` :150-158 uses `AUTH_SMS_SENDER`, falls back to `TWILIO_FROM` only when unset or blank; `authSender` :137-146 enforces the ACMA 2-11 character rule. `route.ts:48` `verifyWebhook` before parse; `:13-14` six-digit `OTP_SHAPE`; `:70-73` country allow-list; `:12` `PROVIDER_TIMEOUT_MS = 3500` passed to `sendSms` `:85`; `:28-37` one redacted line via `maskPhone`, no code logged. Unit coverage: `route.test.ts` and `lib/sms.test.ts`, both in the Vitest run. Provider delivery is H-4 |
| 5 | Turnstile loads lazily only when the phone panel opens; token passed as `options.captchaToken`; with no key nothing loads and nothing changes; no dependency added (D-10) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | No-key path: `TurnstileWidget.tsx:9,28,59` renders null and loads nothing. Lazy path: `captcha.ts:34-61` cached loader, only mounted inside the panel (`PhonePanel.tsx:250,282`). Token forwarded `PhonePanel.tsx:153,160`. Dependency: `aa69240` (phase 56) changed no `package.json`. The keyed widget lifecycle (render, reset, remove) is H-3 |
| 6 | `docs/auth/sms-decision.md` is a dated, sourced, honest record; `docs/auth/sms.md` is the operator page matching shipped code (D-11, D-12) | ✓ VERIFIED | `sms-decision.md:1-3` titled, dated 2026-10-28, names its source and says nothing was bought or switched on; sections for options, owner steps, cost drivers, risks and what was not verified (`:44-124`). `sms.md:44` states the six-digit rule built from `SMS_OTP_LENGTH`, matching `route.ts:14`. `sms.md:68` states the CAPTCHA and abuse position. Residue in the phase SUMMARY is W3 |
| 7 | Vitest covers normalisation, code-entry state machine, error mapping, captcha loading, sender selection and the hook route; Playwright at 390x844 covers happy path, resend cooldown, rate limited, provider disabled against the fake Supabase (ASM-06) | ? UNCERTAIN (WARNING W2) | Vitest: `phone.test.ts`, `otp.test.ts`, `errors.test.ts`, `captcha.test.ts`, `lib/sms.test.ts`, `route.test.ts` and `body.test.ts` all exist. They are inside the whole-tree 4469 of 4469 pass at a0104f6. Playwright: viewports `e2e/auth-phone.spec.ts:68` (390x844) and `:69` (320x640); scenarios for happy path, resend, rate limit and provider disabled are at `:120`, `:182`, `:211`, `:233`. Last recorded run of this spec is 15 passed at 6eaa6b3 (same spec code); not re-run at a0104f6 |

**Score:** 3 of 7 truths VERIFIED (1, 4, 6). Truths 2 and 5 are PRESENT_BEHAVIOR_UNVERIFIED for device and live-key behaviour, and route to human verification. Truths 3 and 7 are UNCERTAIN with WARNINGs W1 and W2. No truth is FAILED.

### Deferred Items

None.

### Advisory (New Scope, Unevidenced)

None. This re-verification found no new-scope finding without evidence.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/auth/sms/phone.ts` | normaliser, allow-list, mask | ✓ VERIFIED | Exports `SMS_COUNTRIES`, `SMS_ALLOWED_COUNTRIES`, `normalizePhone`, `maskPhone` |
| `lib/auth/sms/otp.ts` | constants, normalizeCode, parseRetryAfter, reducer, selectors | ✓ VERIFIED | Exports all named in the plan |
| `lib/auth/sms/errors.ts` | `smsFailure` | ✓ VERIFIED | `:20-33` |
| `lib/auth/sms/codes.ts`, `messages.ts` | code table and copy with actions | ✓ VERIFIED | Table `codes.ts:16-23`; copy `messages.ts:5-49` |
| `lib/auth/sms/captcha.ts` | lazy loader, cached, failure clears cache | ✓ VERIFIED | `:34-61` |
| `lib/sms.ts` | `authSmsConfig`; `smsConfig` unchanged | ✓ VERIFIED | `:118-158` |
| `app/api/auth/sms-hook/route.ts` | signed, shaped, allow-listed, 3500 ms, redacted log | ✓ VERIFIED | `:12-92` |
| `components/auth/phone/PhonePanel.tsx`, `OtpField.tsx`, `TurnstileWidget.tsx`, `phone.css` | panel, code field, lazy widget, styles | ✓ VERIFIED | Present and wired from `SignIn`/`AuthKeys` (inherited from phase 53) |
| `docs/auth/sms-decision.md`, `docs/auth/sms.md` | decision record, operator page | ✓ VERIFIED | See truth 6 |
| Tests (`*.test.ts`, `e2e/auth-phone.spec.ts`) | ASM-06 coverage | ✓ VERIFIED (Vitest) / ? (Playwright at HEAD, W2) | See truth 7 |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `PhonePanel.tsx` | `lib/auth/sms/phone.ts` | `normalizePhone` before send and `maskPhone` on the code step | ✓ WIRED | `PhonePanel.tsx:22,145,230` |
| `route.ts` | `lib/auth/sms/phone.ts` | same allow-list and normaliser as the panel | ✓ WIRED | `route.ts:5,70` |
| `PhonePanel.tsx` | `supabase.auth.signInWithOtp` | `options.captchaToken` when Turnstile is on | ✓ WIRED | `PhonePanel.tsx:153,160` |
| `PhonePanel.tsx` | `lib/auth/sms/errors.ts` | `smsFailure` for send and verify failures | ✓ WIRED | `:163,175,182` |
| `route.ts` | `lib/sms.ts` | `authSmsConfig` then `sendSms` with 3500 ms | ✓ WIRED | `route.ts:6,79,85` |
| `TurnstileWidget.tsx` | `lib/auth/sms/captcha.ts` | `loadTurnstile` only when the key is set and the widget mounts | ✓ WIRED | `TurnstileWidget.tsx:4,28,30` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| Code step masked number | `otp.phone` | `normalizePhone` on the typed number or restored state | Yes | ✓ FLOWING |
| Resend and expiry clocks | `resendAvailableAt`, `expiresAt` | `send_succeeded` at `now` plus constants, or GoTrue retry wait | Yes | ✓ FLOWING |
| Hook SMS body | `otp` | `payload.sms.otp`, six-digit shape checked | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

Not run. The assignment forbids builds and tests here. The behavioural evidence is the whole-tree run cited above (Vitest) and the recorded Playwright run (W2).

### Probe Execution

No probes declared for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| ASM-01 | aimee-56-01 | Phone entry, normalisation, masking | ✓ SATISFIED | Truth 1 |
| ASM-02 | aimee-56-01 | Code entry, cooldown, expiry, attempts | ✓ SATISFIED (code); device part H-2 | Truth 2 |
| ASM-03 | aimee-56-01 | Sign-in sender apart from meeting-text number | ✓ SATISFIED | Truth 4 |
| ASM-04 | aimee-56-01 | Hook hardening and lazy Turnstile, dark | ✓ SATISFIED (code); live items H-1, H-3 | Truths 4 and 5 |
| ASM-05 | aimee-56-01 | Decision record and operator page | ✓ SATISFIED | Truth 6 |
| ASM-06 | aimee-56-01 | Vitest and Playwright coverage | ✓ SATISFIED (Vitest); Playwright at HEAD outstanding (W2) | Truth 7 |

No orphaned requirements found for this phase in the plan's `requirements` field.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `.planning/phases/aimee-56-text-signin-readiness/aimee-56-01-SUMMARY.md` | 84, 92 | Stale record: code-shape check stated as `/^\d{4,10}$/` | ⚠️ Warning (documentation) | The code and operator page say six digits. Owner to correct (W3) |
| `lib/auth/sms/codes.ts` | 17-19 | Three failures share one code | ℹ️ Info | Matches D-01; the must-have wording is the issue (W1) |

No `TODO`, `FIXME`, `XXX`, placeholder or stub markers in the phase 56 files listed in `covered_files`, based on the reads above.

### Human Verification Required

The four items below are open. None is marked passed.

1. **H-1 Hosted Supabase.** Read the Phone toggle, the Send SMS hook and rate limits, then run one hook delivery after the owner enables Phone. Expected: Phone off until the hook secret and sender are live; payload carries `metadata.uuid`; "after N seconds" wording kept; `phone_provider_disabled` while off; the 3500 ms budget fits the 5 s allowance.
2. **H-2 Device.** One-time-code autofill and WebOTP on iOS Safari and Android Chrome on the owner's older phone; paste `482 915` and `G-482915`; numeric keypad; no zoom on focus; 320 px layout.
3. **H-3 Turnstile.** Build with `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set. At 320 px and 390 px: widget renders, a token enables Send and Resend, reset after each attempt, removed on unmount.
4. **H-4 Handset.** A real code to an Australian handset through the chosen provider and sender. Expected: arrives from the configured sender, accepted once, a wrong code shows `otp_invalid`. Not sent, called or paid for here.

### Gaps Summary

**No FAILED truths and no blocking gaps at a0104f6.** Status is `human_needed` because H-1 to H-4 are open and must stay open. The phase is not `passed`.

- **W1 (owner, wording):** truth 3's "distinct code" versus the shared `sms_unavailable`. Owner to reword to D-01 or split the codes. No code change made.
- **W2 (main agent, evidence):** re-run `e2e/auth-phone.spec.ts` at a0104f6. This verifier did not run it.
- **W3 (owner, record):** correct `aimee-56-01-SUMMARY.md:84` and `:92` to the six-digit rule and note the reversal. This verifier does not edit the SUMMARY.

**Owner decisions carried from the phase's security and mobile reviews (unchanged, not gaps):** SEC-02 (Supabase CAPTCHA must stay off until email and wallet send tokens); SEC-10 (abuse posture, owner checklist item 16); T-56-05 ("Unverified" label on an unregistered sender); T-56-09 (third-party script without SRI, dark until a key is set).

## Unverified at a0104f6

- Device behaviour (H-2), Turnstile with a site key (H-3), hosted Supabase and hook delivery (H-1), real provider delivery (H-4).
- Playwright for this spec at a0104f6 (W2). Lint, typecheck, Vitest and build are the whole-tree preflight at a0104f6 as supplied, not re-run here.
- Prices and ACMA facts in `sms-decision.md` are quoted, not re-verified.
- The per-number and per-IP caps in the hook (deferred, owner decision) are not in place.

---

_Verified: 2026-11-10T18:56:15Z_
_Verifier: Claude (gsd-verifier, read-only re-derivation at a0104f6; no builds or tests run)_
