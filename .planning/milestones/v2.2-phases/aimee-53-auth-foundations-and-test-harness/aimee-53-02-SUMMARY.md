---
phase: aimee-53-auth-foundations-and-test-harness
plan: 02
subsystem: testing
tags: [playwright, e2e, fake-supabase, hermetic, baseline]
requires:
  - plan: 53-01
    provides: availability model with injectable settings cache
provides:
  - Hermetic fake Supabase server for e2e (AUF-06, harness half)
  - Baseline login specs at 1440x900 and 390x844
affects: [phase-54, phase-55, phase-56, phase-57]
key-files:
  created:
    - e2e/support/fake-supabase.mjs
    - e2e/support/login.ts
    - e2e/login.spec.ts
  modified:
    - playwright.config.ts
    - package.json
key-decisions:
  - The fake is a Node http server started as a second Playwright web server; the app build points at it
  - The settings fetch is not cached in e2e (AUTH_SETTINGS_REVALIDATE_SECONDS=0)
completed: 2026-10-28
---

# Phase 53 Plan 02 Summary

Commit `f897b07` (5 files, 718 insertions, 8 deletions). Source: `wave1-auth-foundations-2.2.md` and the commit message.

## Built

- `e2e/support/fake-supabase.mjs`: GoTrue endpoints, a control API (`POST /__control/reset`, `POST /__control/config`, `GET /__control/requests`) and a request log. Defaults: google, x, email, web3 on, phone off; setting an `external` key to `null` deletes it so the app's authorize and web3 probes run. `GET /__idp` renders Approve and Deny links. Recorded bodies are not redacted; every value is fake.
- `e2e/support/login.ts`: helpers (205 lines).
- `e2e/login.spec.ts`: 20 baseline tests at 1440x900 and 390x844 (`isMobile`, `hasTouch`): keys by availability, Google and X authorize requests (provider, s256 challenge, `/auth/callback` redirect with `next=/account`, a `-code-verifier` cookie, and no `/auth/v1/otp` request), email OTP, text sign-in, wallet panel states with mock providers, legacy error parameters, and a hermeticity guard against the live project.
- `playwright.config.ts`: starts the fake as a second web server and points the app build at it; ports (`E2E_PORT`, `E2E_FAKE_SUPABASE_PORT`) and the server timeout (`E2E_SERVER_TIMEOUT_MS`, default 600 000) are overridable. Config states `fullyParallel: false`, `workers: 1`.
- The publishable key in the e2e build is a dummy value; the fake never checks it.

## Requirement

AUF-06 harness half: satisfied with a documented gap.

## Results as recorded

- Baseline against the committed code: 20 of 20 passed, no retries, 22.8 minutes at load 30-75, run against hand-started `next start` plus the fake with a webServer-less config copy (the cold build repeatedly exceeded the limit under the `webServer` config). The baseline therefore ran on the unsplit `SignIn.tsx` but with the new `methods.ts` (patched `lib/auth-methods.ts` in the snapshot only), not on fully pre-refactor code.
- `e2e/stage.spec.ts -g "unknown slug returns 404"` passed through the real `webServer` config (14.6 minutes, nearly all cold build): the existing spec still works under the new config.
- After the split (reported by the orchestrator, not in the reports I read): 16 of 20 identical on the refactored code, 4 differing by intended copy changes (the `confirm` mapping and OTP messages).
- A 2-worker run is recorded in the task brief as producing 19 spurious failures; see REVIEW (lesson).

## Deviations and choices

- Followed the plan's richer fake over the shorter task text.
- Dropped the Google/X assertion that the browser lands on the IdP page (an addendum); tests assert the recorded authorize request instead.
- Specs use `launchOptions: { args: ["--disable-3d-apis"] }`: with SwiftShader or empty args WebGL still starts and starves the page, and clicks timed out. The wallet spec in the main tree used `args: []` and may need the same flag.
- Two Ethereum and Solana specs beyond the plan's nine tests exist only in the saved baseline `/tmp/swc-auth/i53b-login-baseline.spec.ts`; the main-tree spec was later edited by the wave-2 lanes.

## Gaps

- The plan's task 4 mutation check (break a behaviour, see a test fail) was not run, so "the suite can fail" was not shown by mutation at that time. Later lane and sweep specs exist but I did not verify a mutation run. [INFERENCE]
- The full login suite never completed through the real `webServer` config in this plan.
- The final end-to-end record for this phase is `aimee-53-VERIFICATION.md`.

## Review wave changes

COR-01 and COR-02 edited `e2e/login.spec.ts` (line 132 now expects `authMessages.callback_invalid` for `confirm`) and `e2e/auth-sweep.spec.ts` (line 186 expects `describeFailure(...)`). The 46e4b51 fix added a hosted-settings-shape test to `e2e/auth-oauth.spec.ts`, which runs at both viewports.

## Pending

Device checks listed in 53-CONTEXT remain pending-user; no phone test is claimed.
