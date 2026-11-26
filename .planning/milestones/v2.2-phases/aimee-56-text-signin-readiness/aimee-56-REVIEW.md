---
phase: aimee-56-text-signin-readiness
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 15
files_reviewed_list:
  - lib/auth/sms/phone.ts
  - lib/auth/sms/otp.ts
  - lib/auth/sms/errors.ts
  - lib/auth/sms/codes.ts
  - lib/auth/sms/messages.ts
  - lib/auth/sms/captcha.ts
  - lib/sms.ts
  - app/api/auth/sms-hook/route.ts
  - components/auth/phone/PhonePanel.tsx
  - components/auth/phone/OtpField.tsx
  - components/auth/phone/TurnstileWidget.tsx
  - components/auth/phone/phone.css
  - e2e/auth-phone.spec.ts
  - docs/auth/sms-decision.md
  - docs/auth/sms.md
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
status: issues_found
---

# Phase 56: Code Review Report

**Reviewed:** 2026-11-26
**Depth:** deep
**Files Reviewed:** 15 (SUMMARY key-files created + modified)
**Status:** issues_found (no Critical; one Warning, three Info)

## Summary

Refresh of the stale 2026-10-28 review against HEAD `c476797`. Scope: the 15
source/docs files in `aimee-56-01-SUMMARY.md` key-files (created + modified),
read whole at HEAD, plus traced callers/callees (`components/auth/SignIn.tsx`,
`lib/webhook.ts`, `lib/phone.ts`, the adjacent vitest suites, existing
`aimee-56-VERIFICATION.md` / `aimee-56-SECURITY.md`). `git diff ea6cda0..HEAD`
for the in-scope files is empty except `aimee-56-01-SUMMARY.md` itself and the
adjacent `components/auth/SignIn.tsx` (phase 53/57 territory: `b94595a` focus
clamp, phase 57 `recordMember()` call site at `PhonePanel.tsx:201`), so the
in-scope code is byte-identical to the verified commit; the remaining drift is
record-only. Pattern sweeps found no hardcoded secrets, no `eval`/dangerous
sinks, no `console.*`, no empty catches, no TODO/FIXME/XXX/HACK in scope.

The implementation is strong: one shared `normalizePhone` behind a data
allow-list, a pure injected-clock reducer with a synchronous ref mirror in the
panel, signature-before-parse hook ordering with a 32 KiB bound, redacted
single-line logs, fail-closed `verifyWebhook` (`no_secret` on missing secret),
single-use-token discipline on send, and real unit + e2e coverage. The open
items from the previous review (SEC-02/SEC-10/SEC-11 owner decisions, doc
corrections in `da4e80c`, focus/Edit-number fixes in `59e3001`) all still hold
at HEAD; VERIFICATION W3 (SUMMARY stating `/^\d{4,10}$/`) was corrected in
`aimee-56-01-SUMMARY.md:94,151`. No Critical defects. One Warning: the
with-CAPTCHA-verify gap (WR-01) that activates exactly when the owner follows
the documented CAPTCHA enablement steps.

## Critical Issues

None. All in-scope files were traced end to end (normalise → send → hook →
sendSms → verify); no injection, auth bypass, secret leak, data-loss path, or
crash-inducing null/empty/boundary case was proven.

## Warnings

### WR-01: `verifyOtp` never sends a CAPTCHA token — enabling project CAPTCHA breaks the code step

**File:** `components/auth/phone/PhonePanel.tsx:198` (vs `:154-161`)
**Issue:** The send path passes `options.captchaToken` (from the token state);
`verify()` calls `client.auth.verifyOtp({ phone, token: code, type: "sms" })`
with no `captchaToken`. `settleCaptcha()` nulls `token` after every send, so
at the verify moment there is no token to send even if one were read from
state. Supabase project CAPTCHA (owner-checklist item 16 path) requires a
token on both `/otp` and `/verify`; the verify step would be refused with
`captcha_failed` the first time the owner switches CAPTCHA on, presenting as
"the security check didn't pass" on a code that is correct. `docs/auth/sms.md`
("Only this panel sends a Turnstile token") and `sms-decision.md` frame the
risk as email/wallet breaking, but the text lane's own verify call is equally
uncovered and no doc or comment states that enabling CAPTCHA needs a verify
change. Latent today only because CAPTCHA is off by owner decision (SEC-02).
**Fix:** Pass the code-step form's fresh token on verify (the widget is
mounted in the code form for exactly this), gate the Verify submit on
`turnstileEnabled && !token` the way Send/Resend are, and reset after the
attempt. Or document in `docs/auth/sms.md` + the decision record that enabling
CAPTCHA requires this change first.

## Info

### IN-01: Turnstile widget theme hardcoded light over a dark panel

**File:** `components/auth/phone/TurnstileWidget.tsx:52` (`theme: "light"`)
**Issue:** D-01 built the phone panel dark; a light-themed widget renders at
the wrong contrast. Cosmetic only; hidden until a site key exists.
**Fix:** `theme: "dark"` (or `"auto"`).

### IN-02: Remount via `restore` drops the resend throttle and expiry clock

**File:** `components/auth/phone/PhonePanel.tsx:97-98`, `lib/auth/sms/otp.ts:77-78`
**Issue:** After closing/reopening the panel mid-flow, `restore` sets
`resendAvailableAt: 0` and `expiresAt: null`: Resend is immediately enabled
and no expiry countdown shows until a new code is sent. Server rate limits
still bound the visitor (and `smsFailure` surfaces `rate_limited`), and the
tab-discard case is a recorded CONTEXT deferred item — but the close/reopen
path is a narrower variant of it the docs do not name. No correctness issue.
**Fix:** None in scope; name it in `docs/auth/sms.md` alongside the existing
"restore resumes without a clock" behaviour, or keep the in-memory clock with
the lifted state.

### IN-03: Hook 400 message says "Missing one-time code" for a malformed code

**File:** `app/api/auth/sms-hook/route.ts:64`
**Issue:** `OTP_SHAPE` rejects present-but-malformed codes (5 digits, letters)
with message "Missing one-time code". Only surfaced to logs/direct callers
(GoTrue converts any 400 to a 500 for the visitor, documented in `sms.md`),
so this is copy hygiene, not behaviour.
**Fix:** `"One-time code must be ${SMS_OTP_LENGTH} digits"` (or keep one
indistinguishable message deliberately and say so).

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
