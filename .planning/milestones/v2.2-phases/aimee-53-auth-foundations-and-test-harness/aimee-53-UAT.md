---
status: partial
phase: 53-auth-foundations-and-test-harness
source: [aimee-53-01-SUMMARY.md, aimee-53-VERIFICATION.md]
started: 2026-11-13T00:00:00Z
updated: 2026-11-13T00:00:00Z
---

## Current Test

number: 12
name: Real phone, 390px, in-app browsers
expected: |
  Tap all five sign-in keys, open the wallet panel, open a Gmail link. Keys match settings, the wallet list or open-in-wallet path works, and the in-app notice shows once.
awaiting: physical device

## Tests

### 12. Real phone, 390px, in-app browsers
expected: Keys match settings; wallet list or open-in-wallet path works; in-app notice shows once.
result: blocked
blocked_by: physical-device
reason: Needs a physical phone and in-app browsers (Gmail, Instagram, Facebook). Not available in this environment. Owner reported an issue on this item with no specifics; the specifics are needed before this can be closed.

### 13. Hosted X availability on /login
expected: X key enabled when the provider is on, "Soon" when off.
result: partial
evidence: /login on the production build shows the X key disabled with a SOON badge at 390, 1440 and 320 at 200%. Matches the provider-off expectation. The enabled state needs the live provider setting and is not tested.
note: Owner marked this issue without specifics; the enabled state still needs the live provider check (blocked_by: third-party).

### 14. AUF-05: relay and CAPTCHA flags
expected: Owner decision.
result: pass
reported: "restore" (owner)
resolution: Restored in 898f505. AuthMethods reports relay (NEXT_PUBLIC_REOWN_PROJECT_ID set) and captcha (NEXT_PUBLIC_TURNSTILE_SITE_KEY set) on every path. Unit tests 951 of 951 pass.

## Summary

total: 3
passed: 1
issues: 0
pending: 0
skipped: 0
partial: 1
blocked: 1
