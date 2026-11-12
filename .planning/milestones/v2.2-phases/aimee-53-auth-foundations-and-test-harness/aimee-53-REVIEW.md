---
phase: aimee-53-auth-foundations-and-test-harness
reviewed: 2026-10-28
depth: branch review (security, correctness, mobile lenses) plus implementer self-review
files_reviewed: lib/auth/core/*, app/api/auth/event/route.ts, components/auth/*, e2e/login.spec.ts, e2e/support/*
status: findings fixed, one regression caught and fixed, process lessons recorded
---

# Phase 53: Code Review Report

Sources: `/tmp/swc-auth/review-security.md`, `review-correctness.md`, `review-mobile.md`; reports `fix-c1-1.1.md`, `hardening-a-1.1.md`, `fix-d-1.1.md`, `wave3-auth-integration-3.3.md`, `review-lenses-1.1.md`; commits `da4e80c`, `5b4fa93`, `00fb3f9`, `46e4b51`. The mobile review has no finding that touches this phase's code that I found. [INFERENCE: I did not read it end to end]

## Findings

| Id | Severity | Finding | Disposition |
|---|---|---|---|
| SEC-03 | low | `POST /api/auth/event` read `content-length ?? 0`, so a chunked body was buffered up to the platform limit before the size check | Fixed in `da4e80c`: `lib/auth/core/body.ts` `readBoundedText` reads the stream, cancels past the limit, decodes once. Event route answers 413 with no body above 1024 bytes. Pinned by `lib/auth/core/body.test.ts` (at limit, one over, chunked without content-length, empty, no body, split UTF-8, bytes vs characters) and `route.test.ts` "answers 413 above 1 KB, by header or by body" and "answers 413 for a chunked body with no content-length, and accepts one exactly at the limit". The two Supabase hooks got the same bound (32 KiB) in the same commit |
| SEC-15 | info | Untracked `.claude/`, `.vitest/json/output.json`, `convex/_generated/` not covered by `.gitignore`; no secret-shaped text | Accepted as a workflow note: do not `git add -A`. `.claude/settings.local.json` is ignored by the user's global git ignore, not the repo. No repo change recorded in the reports. [INFERENCE] |
| COR-01 | major | The project-wide hourly email limit (live: 2/hour) was shown as a one-minute wait | Fixed in `5b4fa93`: `describe()` returns `emailQuotaMessage` ("Too many sign-in emails right now. Use another method, or try again later.", action `other_method`) when code is `rate_limited`, no retry seconds, method `email` or `recovery`. Pinned by `core/errors.test.ts` "the email quota" (no-number case and the "after 52 seconds" case for both methods; other methods keep the generic wait). `e2e/auth-sweep.spec.ts:186` now expects the new copy |
| COR-02 | minor | Expired or reused email links showed the SMS "That code has expired" or the OAuth "same browser" copy (legacy `confirm` mapped to `interrupted_flow`; `otp_expired` had no email mapping) | Fixed in `5b4fa93`: `confirm` maps to `callback_invalid`; `callbackFailure` looks codes up with method `params.provider ?? "email"` while the failure keeps only the real provider; `otp_expired: "callback_invalid"` added to `oauth/codes.ts`. Pinned by `core/errors.test.ts`, `oauth/errors.test.ts` (two rows), `callback/route.test.ts` "expired email link, no provider", `e2e/login.spec.ts:132`. Side effect: `otp_expired` is owned by two lanes, so it is `unexpected` with no method (test added); an old test using it with method `wallet` now uses `sms_send_failed` |
| COR-06 | nit | `AuthMethods.relay` and `.captcha` computed and tested but read by nobody; `fromProviderError`/`providerErrorCodes` thought dead | Fixed in `5b4fa93` (and `fix-d`): deleted `relay`, `captcha`, `MethodsEnv.reownProjectId` and `turnstileSiteKey`, `fromProviderError`, `numericCode`, `ErrorLike.cause` and their tests. The review was wrong about `providerErrorCodes`: `wallet/errors.ts:77` `normalizeWalletError` uses it and has tests, so it stays |
| Checklist 5 | low | Telemetry endpoint and redaction: FINDING (SEC-03) | See SEC-03; remaining observations in aimee-53-SECURITY.md |
| Checklist 8 | none | Client storage: CLEAN; SEC-14 (WalletConnect data after an abandoned flow, phase 55 code) was closed by `0c870d0` and `3d52053` (sign-out form clears it), residual: a killed tab never signed out from that browser | Pending-flow record verdict CLEAN; SEC-14 belongs to phase 55 (`aimee-55-REVIEW.md`) |

Also found by the correctness review in this phase's tests: `e2e/login.spec.ts:132-139` and `errors.test.ts:200-202` pinned the wrong `confirm -> interrupted_flow` mapping, and specs that assert `toHaveText(authMessages.X.text)` import the text the UI renders from, so wrong copy (COR-01, COR-02) could not fail them. The assertions were changed to compare against the intended message for the failure; the general weakness (tests import the message source) is not removed everywhere. [INFERENCE for "not removed everywhere"]

## Regression caught: X availability (`46e4b51`)

- What: in `lib/auth/core/methods.ts` line 98 the new model treated a present-but-false legacy `twitter` key as decisive. Hosted Supabase settings carry `twitter: false` and no `x` key while X OAuth2 is on, so after deploy the X key would have shown "Soon".
- How it slipped past: the plan did not list the live settings shape; the 53-01 implementer wrote a unit test that encoded the wrong precedence; and the 53-02 baseline used the fake's default settings (`x` on), which never exercise the `twitter: false`, no-`x` case. The old `lib/auth-methods.ts` precedence was `"x" in ext || ext.twitter ? Boolean(ext.x || ext.twitter) : providerLive("x")`.
- How it was caught: an agent compared the old and new availability code against the LIVE hosted settings payload, not against the fake or the tests (`wave3-auth-integration-3.3.md`, "Old vs new comparison under the live payload").
- Fix: old precedence restored; the wrong test replaced by an "X precedence" table of nine cases (explicit `x:true`/`x:false` without a probe, `x:false` beats legacy `twitter:false`, `twitter:true` on, `twitter:false` alone defers to the probe for redirect, error redirect, 400 and network failure, neither key defers) plus one test that feeds the literal live payload and expects x and wallet true. `e2e/auth-oauth.spec.ts` gained a test at both viewports using that shape. Results at the time: `vitest run lib/auth/core` 7 files, 300 tests; Playwright not run by the fixer.
- Deliberate stricter behaviour kept: the X and web3 probes now count a 3xx as live only with an absolute `Location` without an `error` parameter.
- Lesson: pin a test to the real settings payload, not only the fake's defaults.

## Baseline e2e finding

Re-running the baseline on the refactored code (brief figures): 16 of 20 tests identical, 4 differing by intended copy changes (legacy `?error=confirm` at two viewports, and OTP message changes). The wave-2 54 lane's run of the saved baseline against a mid-wave tree showed 9 of 20 passing, with 10 wallet and phone failures from panels that had changed and 2 `confirm` failures, which that lane judged not caused by it. The two figures are different points in time and are both recorded. Mutation check from plan task 4 was never run (see 53-02 summary).

## e2e parallelism lesson

The fake Supabase is one shared stateful server (settings, request log and control state are global). Playwright workers must stay at 1 (`playwright.config.ts`: `fullyParallel: false`, `workers: 1`). A run with 2 workers produced 19 spurious failures (brief figure; not in the reports I read). Do not raise workers without a fake per worker.

## Performance pass (`00fb3f9`)

`pending.ts` dropped `zod/mini` for a hand-written `validatePending` with the same strictness (fresh copy returned, invalid record still removed by `loadPending`); 12 new reject cases, an edge-values case and a stores-a-snapshot case in `pending.test.ts`. The login first-load bundle went from 333 KB to 211.6 KB gzip with no Supabase, zod, Reown or WalletConnect code in it (`review-lenses-1.1.md`, `docs/auth/bundle-size.md`).

## Implementer self-review notes

- 53-01: could not run the e2e baseline; "DOM and copy unchanged" was checked by reading only. Behaviour list followed the plan addenda; open choices were `zod/mini` for pending, the 429-before-body order, and `describe()` adding a wait action.
- 53-02: mutation check not done; full login suite never completed through the real `webServer` config; spec uses `--disable-3d-apis`; baseline file differs from the main-tree spec.
- The final end-to-end record for this phase is `aimee-53-VERIFICATION.md`; nothing here claims an e2e total.

## Verdict

All findings that touch this phase are fixed except SEC-15 (accepted workflow note). One regression (X availability) was introduced and fixed before merge. Open process gaps: no mutation check on the baseline, and tests that import message text from the code under test.
