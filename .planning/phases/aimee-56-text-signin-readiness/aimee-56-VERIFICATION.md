---
phase: aimee-56-text-signin-readiness
verified: 2026-11-03T09:50:00Z
status: human_needed
score: 4/7 truths verified at e958d1c (code and unit-test inference); truths 2, 5 and 7 partial and open on device, key or e2e run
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
covered_digest: "v3:sha256:eb9eaa4bea620429a4dfd7653d0b5e8297b785b5ef966c83487dc4daf56e92db"
behavior_unverified: 3
behavior_unverified_items:
  - truth: "Turnstile widget lifecycle with a site key set (render, token gating of Send and Resend, reset after every attempt, remove on unmount)"
    test: "Build with NEXT_PUBLIC_TURNSTILE_SITE_KEY set, open the Text panel on a 320 px and a 390 px device, send, read the reset"
    expected: "Widget renders in compact (320 px) and flexible (wide) modes; a token enables Send and Resend; the widget resets after each attempt and is removed on unmount"
    why_human: "Needs a real Cloudflare site key (owner-set build variable) and a real browser; no e2e run at e958d1c covers it and the e2e suite builds without a key"
  - truth: "Playwright auth-phone.spec.ts at 390x844 and 320x640 (happy path, refusal, resend cooldown, rate limited, provider disabled, clock cases) against the fake Supabase"
    test: "Run e2e/auth-phone.spec.ts on the e958d1c tree (owner or main agent; not run by this refresh)"
    expected: "Every auth-phone case passes; no case depends on a fixed wait"
    why_human: "Not run at e958d1c; the spec changed in 0e67f98 (see Verification scope). No log in the evidence set covers it"
  - truth: "Hosted Supabase behaviour: the hook payload carries metadata.uuid; the 429 wording keeps 'after N seconds'; phone_provider_disabled while the Phone toggle is off; the 3500 ms provider budget fits Supabase's 5 s hook allowance"
    test: "Dashboard read and one hook delivery on the hosted project after the owner enables the Phone provider"
    expected: "Payload and answers match lib/auth/sms/errors.ts and app/api/auth/sms-hook/route.ts"
    why_human: "Hosted GoTrue and hook behaviour; the fake Supabase scripts these answers and no test reaches the hosted hook"
overrides_applied: 1
re_verification:
  previous_status: human_needed
  previous_score: 6/7
  previous_covered_digest: "v3:sha256:059e423df2aef48c99aa0822ba55c79ce8403cee8c1ce582edd1b7c81f795e90"
  previous_head: e16d1e4
  head: e958d1c
  gaps_closed: []
  gaps_remaining:
    - "Truth 7 Playwright half: auth-phone.spec.ts is not in any cited e2e log at e958d1c. The prior record's run-A log is not in this refresh's evidence set and is not cited"
    - "Truth 2 and 5 device and key items unchanged; still human"
  regressions: []
  regression_note: "No regression shown. The covered-set drift since e16d1e4 (lib/sms.ts, lib/sms.test.ts, e2e/auth-phone.spec.ts, e2e/support/fake-supabase.mjs) was re-read. The unit files pass in the e958d1c vitest totals (inference). The one failing test in that run is lib/markdown-twin.test.ts, which is not a covered file."
owner_decisions:
  - item: "SMS provider and sender choice (docs/auth/sms-decision.md, 'Recommendation (the owner decides)' at :78; owner steps at :84-96)"
    decision: "Open. No provider is wired; no decision is recorded in this refresh"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
  - item: "Phone provider stays OFF in Supabase until the hook secret and sender variables are live (sms-decision.md owner step 5)"
    decision: "Not verified at e958d1c: dashboard state is outside the evidence set"
    accepted_by: "Owner"
    accepted_at: "not recorded"
  - item: "Residual T-56-02 (Australian text-bomb within the project-wide SMS limit) and T-56-13 (Supabase CAPTCHA project-wide; stays OFF until email and wallet send tokens)"
    decision: "Carried from aimee-56-SECURITY.md (grep confirms both IDs present, 5 matches). Owner items, non-blocking at block_on high"
    accepted_by: "Owner, pending"
    accepted_at: "not recorded"
behavior_unverified_items_note: "Items above are carried from the 2026-10-31 record and re-stated against e958d1c."
human_verification:
  - test: "Real text sign-in code delivered to a handset through the chosen provider and sender"
    expected: "Code arrives from the configured sender, is accepted once, and a wrong code shows otp_invalid"
    why_human: "Live carrier and provider behaviour; the provider and sender are an owner decision"
  - test: "WebOTP (feature-detected) and one-time-code autofill on iOS Safari and Android Chrome"
    expected: "Autofill fills the single numeric field; a pasted code with spaces or a dash is accepted"
    why_human: "Real browser and device behaviour; code paths are in lib/auth/sms/otp.ts and OtpField.tsx"
  - test: "Turnstile with a site key, on a 320 px and a 390 px device"
    expected: "Widget renders in the right mode, gates Send and Resend, resets after each attempt"
    why_human: "Owner-set build variable and a real browser"
---

# Phase 56: Text Sign-in Readiness Verification Report

**Phase Goal:** "Text me a code" is finished as a dark, mobile-grade, abuse-aware feature and the free-SMS and sender-name question is answered honestly in a dated record. Nothing is bought and no second provider is wired; the Phone provider stays OFF in Supabase and the key reads Soon until the owner acts.
**Verified:** 2026-11-03T09:50:00Z
**Status:** human_needed
**Re-verification:** Yes. Supersedes the 2026-10-31T13:05:12Z record (HEAD e16d1e4, covered digest 059e423d...). Refreshed at HEAD e958d1c in the clean worktree /tmp/swc-verify5. The orchestrator-reported HEAD vitest run and the run-A Playwright log that the prior record relied on are not in this refresh's evidence set and are not cited here.

## Verification scope

- HEAD e958d1c, detached worktree `/tmp/swc-verify5`. `git status --short` is empty for `app`, `components`, `docs`, `e2e`, `lib` and the phase directory, so the covered set has no uncommitted edits.
- Commands used (read-only only): `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` (fingerprint, read-only), `git status`, `git diff --name-only`, `git diff --stat`, `git diff`, `git log`, `git merge-base`, `git cat-file -t`, `git show --stat`, `grep`, `sed`, `ls`, `test -f`, `date`. No npm, npx, node test or build run, vitest, playwright, install or server.
- Runtime identity (item 3 of the shared evidence): `git diff --name-only 488a767 e958d1c` returned exactly `.planning/phases/aimee-48-case-study-engine-stage/aimee-48-VERIFICATION.md`, `.planning/phases/aimee-50-seo-aeo-news-blog-case-studies/aimee-50-VERIFICATION.md` and `vitest.config.mts`. No app runtime file differs, so the build evidence at 488a767 (`/tmp/chain-preflight.log`) covers the runtime code at e958d1c. Confirmed by this refresh.
- Drift since the prior record (`git diff --stat e16d1e4 e958d1c` over the covered set): `e2e/auth-phone.spec.ts` (commit 0e67f98), `e2e/support/fake-supabase.mjs`, `lib/sms.ts` (the export `isGsm7` removed, 4 lines; no remaining reference in any `*.ts` or `*.tsx` file) and `lib/sms.test.ts`. The prior record said these were unchanged for the e16d1e4-era checks, so they are re-read below or marked not verified. The 0e67f98 change to `auth-phone.spec.ts` replaced an exact masked-digits assertion (`"614678"`) with a country-code, last-three and absent-middle-digits check, and replaced a fixed `otpRequests()` assertion with `expect.poll`. Those relaxations are not run at e958d1c.
- Unit-test inference: the phase's unit files exist (`lib/auth/sms/{phone,otp,errors,captcha}.test.ts`, `lib/sms.test.ts`, `lib/auth/core/body.test.ts`, `app/api/auth/sms-hook/route.test.ts`). The vitest `node` project includes `lib/**/*.test.ts` and `app/**/*.test.ts` (`vitest.config.mts`), so they are among the 204 files. The logs list totals, not per-file results. Any criterion that rests on this is labelled INFERENCE below.
- Not run and not cited: `/tmp/chain-tsc*.log`, `/tmp/chain-test*.log` and the orchestrator run of HEAD `e16d1e4`.

## Evidence logs

| Ref | Log | Exact line(s) cited | What it covers |
|-----|-----|---------------------|----------------|
| E1 | `/tmp/chain-preflight.log` (gated preflight at 488a767) | :13 `ok lint`; :18 `ok typecheck:convex`; :27 `Test Files  204 passed (204)`; :28 `Tests  4139 passed (4139)`; :38 `CONVEX_DEPLOY_KEY not set: building Next.js only, Convex functions are not deployed.`; :228 `ok build`; :229 `gated commit 488a767` | Lint, convex typecheck, all vitest files, keyless Next build at 488a767 |
| E2 | `/tmp/chain.log` | line 5: `06:50:18 PREFLIGHT_EXIT=0 head=488a7679f563f92615d76844acde102e845804bf` | Exit code of E1 |
| E3 | `/tmp/final-preflight.log` (gated preflight at e958d1c, per the shared context) | :13 `ok lint`; :18 `ok typecheck:convex`; :32-33 `FAIL |node| lib/markdown-twin.test.ts ... has a twin for every published page` and `Test timed out in 30000ms.`; :46 `Test Files  1 failed | 203 passed (204)`; :47 `Tests  1 failed | 4138 passed (4139)` | Vitest at e958d1c: every file except `lib/markdown-twin.test.ts` passed. No assertion failed. Timeout under host load. **No build ran in this log.** The header names `/tmp/swc-final`, which no longer exists (`git -C /tmp/swc-final rev-parse` fails), so its HEAD is cited from the shared context and not checked here |
| E4 | `/tmp/rerun-watch.log` | Single line `09:41:49 watch start head=e958d1c81ed669403bf15f66a05951bd83730e28 load1=21.48 free=6G`; no `PREFLIGHT_EXIT` line at 09:50 UTC | Rerun on a quieter host: **not complete, not cited as passed** |
| E5 | `/tmp/final2-preflight.log` | File absent | Not run |
| E6 | `/tmp/chain-e2e-head.log` and `/tmp/chain-e2e-control.log` | head: :456 `17 failed`, :474 `24 passed (24.4m)`; control: :525 `20 failed`, :546 `20 passed (27.8m)` | Three specs only: `e2e/stage.spec.ts`, `e2e/case-study-stage.spec.ts`, `e2e/motion-recovery.spec.ts`. **Does not include `e2e/auth-phone.spec.ts`.** No e2e evidence for this phase at either head |

Not verified from any cited log: E3 covers the vitest totals only. The gated build at e958d1c has not been run in the evidence set, and the runtime-identity diff (above) is the reason E1's build evidence is treated as covering the runtime code at e958d1c.

## Goal Achievement

### Observable Truths

Truth table = PLAN 56-01 `must_haves.truths`, re-checked at e958d1c by reading code with file:line citations. "INFERENCE" marks a result that rests on the vitest totals (E1 and E3) rather than a per-file log.

| # | Truth | Status | Evidence (at e958d1c) |
|---|-------|--------|-----------------------|
| 1 | One Australian normaliser shared by the client and the hook behind a typed allow-list; a foreign or malformed number is refused before any request; the number is shown masked (D-02, D-07) | ✓ VERIFIED (code; unit tests INFERENCE from E1/E3) | `lib/auth/sms/phone.ts:12` `SMS_ALLOWED_COUNTRIES = ["AU"]`; `:24` `normalizePhone(input, allowed = SMS_ALLOWED_COUNTRIES)`; `:25` length guard. Client: `components/auth/phone/PhonePanel.tsx:145` computes `target` from `normalizePhone(phone)` before `signInWithOtp` at `:160`. Hook: `app/api/auth/sms-hook/route.ts:4` import, `:69` `normalizePhone(payload?.user?.phone ?? "", SMS_ALLOWED_COUNTRIES)`. Masking: `phone.ts:40` `maskPhone`. The e2e refusal cases in `auth-phone.spec.ts` are not verified (see Truth 7) |
| 2 | Code step accepts pasted or autofilled codes with spaces or dashes, numeric entry and one-time-code autofill, resend cooldown seeded at 60 s, expiry countdown 300 s, five-attempt UX counter, WebOTP only feature-detected (D-07, D-08) | ⚠️ PARTIAL: code and unit tests verified; device behaviour human | `lib/auth/sms/otp.ts:6` `SMS_OTP_LENGTH = 6`; `:7` `SMS_OTP_EXPIRY_SECONDS = 300`; `:8` `SMS_RESEND_SECONDS = 60`; `:10` `SMS_MAX_ATTEMPTS = 5`; `:17` NFKC and digit-only normalisation of pasted input; `:65-66` resend and expiry set from the constants; `:87` lock at `attempts >= SMS_MAX_ATTEMPTS`. `components/auth/phone/OtpField.tsx:29` `inputMode="numeric"`, `:30` `autoComplete="one-time-code"`, no `maxLength` (comment at `:6`). Unit tests INFERENCE from E1/E3. WebOTP and real autofill are device items. The e2e clock cases are not verified |
| 3 | Every Supabase phone failure maps to a distinct code and message with an action; the unconfigured key stays a disabled Soon key; a runtime provider-disabled answer ends in the `sms_unavailable` message with an other-method action; wrong-or-expired semantics (D-01, D-09) | ✓ VERIFIED (code mapping; unit tests INFERENCE) | `lib/auth/sms/codes.ts:17` `phone_provider_disabled: "sms_unavailable"`; `:20` `otp_expired`. `lib/auth/sms/errors.ts:26` maps `status === 429` or `over_sms_send_rate_limit` / `over_request_rate_limit` to `rate_limited` with the parsed wait; `:27` maps `validation_failed` to `invalid_phone` on send or `otp_invalid` on verify. Key disabled: `components/auth/AuthKeys.tsx:134` Soon span; `:149` `disabled` button for a key that is off; `:160` `disabled={locked \|\| !k.on}`. Message text (`messages.ts`) was not re-read; the `Record<SmsCode, AuthMessage>` link is not typechecked by any cited log (E1 and E3 line 18 are `typecheck:convex` only, which does not cover `lib/auth`) |
| 4 | Codes sent from `AUTH_SMS_SENDER` (alphanumeric of at most 11 chars, or a number) falling back to `TWILIO_FROM`; `smsConfig()` still refuses an alphanumeric sender; the hook verifies the signature, the code shape and the country allow-list, times the provider out at 3500 ms, bounds the body, dedupes on `metadata.uuid`, logs one redacted line (D-03, D-04) | ✓ VERIFIED (code; unit tests INFERENCE) | Sender: `lib/sms.ts:116-119` `smsConfig` takes `auMobile(env.TWILIO_FROM)`, so a non-number sender yields null; `:126-128` the alphanumeric kind exists only for auth sends; `:148-152` `authSmsConfig` uses `AUTH_SMS_SENDER` unless unset or blank, then `TWILIO_FROM`. Hook: `app/api/auth/sms-hook/route.ts:11` `PROVIDER_TIMEOUT_MS = 3500`; `:12-13` `OTP_SHAPE = /^\d{4,10}$/` (overrides applied, see frontmatter); `:40-44` body read bounded, 413 returned before the signature check; `:47` `verifyWebhook(...)`; `:69` country allow-list through `normalizePhone`; `:81-82` `metadata.uuid` dedupe key; `:84` `sendSms(..., PROVIDER_TIMEOUT_MS)`; the single `log(...)` helper (`:28-`) logs the masked number and never the code. Unit tests `route.test.ts` and `body.test.ts` INFERENCE from E1/E3. Hosted hook payload is behaviour item 3 |
| 5 | With `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set the Turnstile script loads lazily only when the phone panel opens and the token is sent as `options.captchaToken`; with no key nothing loads and nothing changes; no dependency added (D-10) | ⚠️ PARTIAL: code verified by reading; widget with a key not exercised (owner or device item) | `components/auth/phone/TurnstileWidget.tsx:7` `SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""`; `:9` `turnstileEnabled = SITE_KEY !== ""`; `:11` flexible minimum width 300 px; `:40` `size: ... "flexible" : "compact"`. Comment above the loader: mounted only while the phone panel is open. Token: `components/auth/phone/PhonePanel.tsx:153` `captchaToken = token`; `:160` `options: captchaToken ? { captchaToken } : undefined`. Script loader `lib/auth/sms/captcha.ts` tested in `captcha.test.ts` (INFERENCE). No test renders the widget with a key |
| 6 | `docs/auth/sms-decision.md` is a dated, sourced, honest record; `docs/auth/sms.md` is the operator page (D-11, D-12) | ✓ VERIFIED (read; unchanged since e16d1e4) | `git diff --stat e16d1e4 e958d1c -- docs/auth/sms.md docs/auth/sms-decision.md` is empty. `sms-decision.md:1` title; `:3` "Decision record, dated 2026-10-28"; `:7` "The question"; `:11` "The short, honest answer"; `:22` "What is wrong today (confirmed)"; `:44` sender-name facts; `:60` options matrix; `:78` "Recommendation (the owner decides)"; `:84` ordered owner steps; `:98` cost drivers; `:106` risks; `:116` free alternatives; `:124` "What was not verified". The source file `/tmp/swc-auth/recon-rc.md` named in `:3` was not checked in this refresh |
| 7 | Vitest covers normalisation, the code-entry state machine, error mapping, captcha loading, sender selection and the hook route; Playwright at 390x844 covers happy path, resend cooldown, rate limited and provider disabled against the fake Supabase (ASM-06) | ⚠️ PARTIAL: Vitest INFERENCE from E1/E3; Playwright NOT VERIFIED at e958d1c | **Vitest:** the seven unit files listed above exist in the worktree. E1 line 27-28: 204 of 204 files and 4139 of 4139 tests passed at 488a767. E3 line 46-47: 203 of 204 files and 4138 of 4139 tests passed at e958d1c; the one failure is `lib/markdown-twin.test.ts`, not a covered file. **Playwright:** `e2e/auth-phone.spec.ts` is not in E6 (the only e2e logs cover `stage`, `case-study-stage` and `motion-recovery`). The spec changed in 0e67f98 (see Verification scope). `e2e/support/fake-supabase.mjs` now takes its port from `e2e/support/env.mjs` (`FAKE_PORT`) and has no phone assertion. NOT VERIFIED |

**Score:** 4/7 truths verified (1, 3, 4, 6) at e958d1c, with unit-test support by INFERENCE from E1 and E3. Truths 2, 5 and 7 are partial: their code is present and read, and their device, key or e2e halves are open.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/sms/phone.ts`, `otp.ts`, `codes.ts`, `errors.ts`, `messages.ts`, `captcha.ts` | pure modules and loader | ✓ VERIFIED (read); tests INFERENCE | Unchanged since e16d1e4 (diff empty for `lib/auth/sms/*`) |
| `lib/auth/core/body.ts` | bounded body read | ✓ VERIFIED (read); tests INFERENCE | Unchanged between e16d1e4 and e958d1c |
| `lib/auth/core/body.test.ts` | body tests | ✓ EXISTS; INFERENCE | Per-file result not in E1 or E3 |
| `app/api/auth/sms-hook/route.ts` | hardened hook | ✓ VERIFIED (read); tests INFERENCE | `:40-44` 413 before signature, `:47` signature, `:69` country, `:81-82` dedupe |
| `app/api/auth/sms-hook/route.test.ts` | hook tests | ✓ EXISTS; INFERENCE | Per-file result not in E1 or E3 |
| `lib/sms.ts`, `lib/sms.test.ts` | sender selection and SMS templates | ✓ VERIFIED (read); tests INFERENCE | Changed since e16d1e4: `isGsm7` export removed (`lib/sms.ts`, -4 lines), test switched to `smsSegments`. No remaining reference to `isGsm7` in any `*.ts` or `*.tsx` file. The removal is not typechecked by any cited log (E1 and E3 typecheck is `convex` only) |
| `components/auth/phone/PhonePanel.tsx`, `OtpField.tsx`, `TurnstileWidget.tsx`, `phone.css` | UI | ⚠️ PARTIAL | Read; behaviour verified only through the e2e suite, which is not run at e958d1c; widget with a key is Truth 5 |
| `e2e/auth-phone.spec.ts` | 390x844 and 320x640 spec | ⚠️ NOT VERIFIED | Changed in 0e67f98. Line 109 is the disabled-Soon-key test, line 113 `scrollIntoViewIfNeeded()`, line 114 `tap({ force: true })`. Not run at e958d1c |
| `e2e/support/fake-supabase.mjs` | fake Supabase | ✓ EXISTS (read); not run | Port now from `FAKE_PORT` (`e2e/support/env.mjs`) |
| `docs/auth/sms-decision.md`, `docs/auth/sms.md` | records | ✓ VERIFIED (read) | Truth 6 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `lib/auth/sms/phone.ts` | `PhonePanel.tsx` and the hook | one shared `normalizePhone` | ✓ WIRED | `PhonePanel.tsx:22, :145`; `route.ts:4, :69` |
| `codes.ts` and `messages.ts` | `lib/auth/core/errors.ts` | `Record<SmsCode, AuthMessage>` | ⚠️ NOT TYPECHECKED IN EVIDENCE | No cited log typechecks `lib/auth` at e958d1c |
| `errors.ts` | `codes.ts` | error code mapping | ✓ WIRED | `errors.ts:26-27` use the codes listed in Truth 3 |
| `TurnstileWidget.tsx` | `PhonePanel.tsx` | token `captchaToken` | ✓ WIRED (read) | `PhonePanel.tsx:153, :160` |
| `AuthKeys.tsx` Soon key | `methods.phone` | disabled button | ✓ WIRED (read) | `AuthKeys.tsx:134, :149, :160` |

### Override applied (1)

Carried forward. The plan's must-have says the hook checks the "6-digit code shape". The orchestrator replaced this with `/^\d{4,10}$/` (`app/api/auth/sms-hook/route.ts:12-13`, re-read at e958d1c) so a later change to the dashboard OTP length cannot break sending. The client still enforces exactly six (`lib/auth/sms/otp.ts:6`, documented in `docs/auth/sms.md`). Accepted as a documented deviation, not a gap.

### Anti-Patterns (covered files)

A grep for `TBD`, `FIXME` and `XXX` over the covered implementation files (`app/api/auth/sms-hook`, `components/auth`, `lib/auth`, `lib/sms.ts`, `lib/sms.test.ts`, `e2e/auth-phone.spec.ts`, `e2e/support/fake-supabase.mjs`, `docs/auth/sms*.md`) returned no match at e958d1c.

## Human Verification Required

These items stay `human_needed` by name. None is reported as passing.

1. **Real text sign-in code on a handset** through the chosen provider and sender. Owner decision and live carrier behaviour.
2. **WebOTP and one-time-code autofill** on iOS Safari and Android Chrome, including paste with spaces or a dash, the 320 px layout and keyboard focus. Device behaviour.
3. **Turnstile with `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set**, 320 px and 390 px, gating Send and Resend and resetting after each attempt. Owner-set build variable and a real browser.
4. **Hosted Supabase configuration**: Phone provider OFF until the hook secret and sender are live; the hook payload shape (`metadata.uuid`); the 429 wording; `phone_provider_disabled` while off. Dashboard state is outside the evidence set.

## Owner Items

- SMS provider and sender choice (`docs/auth/sms-decision.md:78`, owner steps `:84-96`). Open.
- Enable the Phone provider only after the hook secret and sender variables are live (`sms-decision.md` step 5). Not verified at e958d1c.
- Residuals T-56-02 and T-56-13 from `aimee-56-SECURITY.md` (both IDs present). Owner items, non-blocking at `block_on: high`.

## Unverified at e958d1c

- Every `e2e/auth-phone.spec.ts` case (no log in the evidence set; spec changed in 0e67f98).
- Per-file vitest results for the phase's unit files (totals only; INFERENCE).
- The gated build at e958d1c (E3 has no build line; E4 rerun not complete).
- Whether `e958d1c` is the HEAD of `/tmp/swc-final`, which no longer exists (E3 header).
- Hosted Supabase behaviour and dashboard state.
- Message text in `lib/auth/sms/messages.ts` and the `Record<SmsCode, AuthMessage>` type link.
- `/tmp/swc-auth/recon-rc.md`, the source named by `sms-decision.md:3`.

## Gaps Summary

**Code gaps: none found by reading.** Truths 1, 3, 4 and 6 are present and wired at e958d1c. The drift since e16d1e4 (`lib/sms.ts` export removal, `auth-phone.spec.ts` changes, `fake-supabase.mjs` port) does not break any read path.

**Why `human_needed` and not `passed`:** the feature is deliberately dark. Device autofill, the Turnstile widget with a key, the provider and sender decision, hosted Supabase behaviour and real delivery need a person or an owner. The `auth-phone` e2e suite has no run at e958d1c. The rerun that would give the final-tree gate is not complete (E4), so the final-tree gate is **not** described as green.

---

_Verified: 2026-11-03T09:50:00Z_
_Verifier: Claude (gsd-verifier)_
