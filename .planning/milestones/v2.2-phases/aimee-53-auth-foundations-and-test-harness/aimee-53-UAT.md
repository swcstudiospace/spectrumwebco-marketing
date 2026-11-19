---
status: complete
phase: 53-auth-foundations-and-test-harness
source: [aimee-53-01-SUMMARY.md, aimee-53-VERIFICATION.md]
started: 2026-11-13T00:00:00Z
updated: 2026-11-18T00:00:00Z
---

## Current Test

[testing complete for phase 53; device checks transferred, see tests 12 and 13]

## Tests

### 12. Real phone, 390px, in-app browsers
expected: Keys match settings; wallet list or open-in-wallet path works; in-app notice shows once.
result: transferred
transferred_to: phase 41 (DEV-01, DEV-02) and phase 54 (AOA-03), phase 55 (AWL-06); owner runs docs/OWNER-ACTIONS-v2.2.md §4b rows "Gmail in-app", "Instagram / Facebook in-app browser" and "Wallet sheet" on iPhone Safari and Android Chrome.
reason: Needs a physical phone and in-app browsers. Not a phase 53 code criterion: the phase 53 contract (environment detection, five keys from settings, wallet panel) is proven by vitest and the hermetic Playwright harness at 390x844 on HEAD ea6cda0.
history: 2026-11-13 blocked (physical-device); owner reported an issue with no specifics. Those specifics belong to the §4b run.

### 13. Hosted X availability on /login
expected: X key enabled when the provider is on, "Soon" when off.
result: transferred
transferred_to: phase 54 (AOA-04); owner runs docs/OWNER-ACTIONS-v2.2.md §4b row "X" (logged out, then logged in; sign-in completes only when the hosted provider is on).
evidence: /login on the production build shows the X key disabled with a SOON badge at 390, 1440 and 320 at 200% (provider-off state). The enabled/disabled switch on settings is proven hermetically by e2e/login.spec.ts "keys follow the settings" (passed at ea6cda0).
history: 2026-11-13 partial; owner marked an issue without specifics.

### 14. AUF-05: relay and CAPTCHA flags
expected: Owner decision.
result: pass
reported: "remove" (owner, 2026-11-18)
resolution: Final decision is removal. History: removed in 5b4fa93, restored in 898f505 after the 2026-11-13 "restore" answer, removed again on main in aabca48 (PR #257) because no component read them; the owner confirmed removal on 2026-11-18 and REQUIREMENTS.md AUF-05 is reworded to match. lib/auth/core/methods.ts at ea6cda0 returns google, x, email, phone and wallet only; vitest lib/auth 973/973 pass.

## Summary

total: 3
passed: 1
issues: 0
pending: 0
skipped: 0
partial: 0
blocked: 0
transferred: 2
