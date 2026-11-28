---
phase: aimee-56-text-signin-readiness
plan: 01
subsystem: auth
tags: [sms, otp, phone, supabase-hook, turnstile, mobile, vitest, playwright]
requires:
  - phase: "53"
    provides: core contract (AuthFailure, authLog, use-auth-flow), PhonePanel moved out of SignIn, fake Supabase harness
provides:
  - Australian phone normalisation behind a typed country allow-list, shared by the panel and the Send SMS hook (ASM-01)
  - Code-entry state machine, error mapping and a dark "Text me a code" panel (ASM-01, ASM-02)
  - A sign-in-code sender (`AUTH_SMS_SENDER`) apart from the meeting-text number (ASM-03)
  - A hardened Send SMS hook and a lazy Turnstile hook-up that is off until a site key exists (ASM-04)
  - A dated decision record and an operator page (ASM-05)
  - Vitest and Playwright coverage (ASM-06)
affects: [phase-57]
actuals:
  tokens: 0
  tasks: 9
  commits: 1
tech-stack:
  added: []
  patterns: [pure reducer with injected clock, typed allow-list as data, one redacted log line per outcome, lazy third-party script loader with a cached promise]
key-files:
  created:
    - lib/auth/sms/phone.ts
    - lib/auth/sms/otp.ts
    - lib/auth/sms/errors.ts
    - lib/auth/sms/captcha.ts
    - components/auth/phone/OtpField.tsx
    - components/auth/phone/TurnstileWidget.tsx
    - components/auth/phone/phone.css
    - e2e/auth-phone.spec.ts
    - docs/auth/sms-decision.md
    - docs/auth/sms.md
  modified:
    - lib/auth/sms/codes.ts
    - lib/auth/sms/messages.ts
    - lib/sms.ts
    - app/api/auth/sms-hook/route.ts
    - components/auth/phone/PhonePanel.tsx
    - e2e/login.spec.ts
key-decisions:
  - D-01 built dark; the key stays a disabled "Soon" key while Supabase reports the Phone provider off
  - D-02 Australia only, as data (`SMS_ALLOWED_COUNTRIES = ["AU"]`)
  - D-03 `authSmsConfig()` is the sign-in sender; `smsConfig()` (meeting texts) is unchanged
  - D-05 no provider wired, nothing bought; delivery to a handset stays a recorded gap
  - D-10 Turnstile wired but dark, no new dependency
duration: 1 day
completed: 2026-10-28
---

# Phase 56 Plan 01 Summary

Branch `feat/auth-mobile-login`, base `914669a`. Landed in commit `aa69240` (`Auth: text sign-in readiness, built dark (56-01)`); the later review wave changed this phase's code in `da4e80c`, `00fb3f9` and `59e3001` (see "What the review wave changed").

## The honest answer

- **There is no free production SMS with a custom sender name.** Every SMS route is per-text and carrier-connected; the Twilio trial (100 texts, 30 days, up to 5 verified recipients, Twilio-supplied templates only) cannot send real sign-in codes. The sender name costs effort (ABN, registered business name, ABR authorised contact, myID, confirmation in ACMA Assist), not money. The cheapest honest option the research found is Mobile Message (about 1.6 cents on a first pack, then 3 to 4 cents). Source: `docs/auth/sms-decision.md`, from `/tmp/swc-auth/recon-rc.md`; the ACMA text is second-hand and prices are quotes.
- **The Phone provider stays OFF in Supabase and the key reads "Soon"** until the owner completes `docs/auth/owner-checklist.md` items 2 to 5 (provider and sender, Vercel names, hook secret then switch Phone on, rate limits). Last live read (2026-10-28, read-only): `external_phone_enabled` false, `hook_send_sms_enabled` true, no `TWILIO_*` and no `SEND_SMS_HOOK_SECRET` in Vercel Production.
- **Nothing was bought, signed up for or wired to a second provider.** No hosted write was made (Supabase, Vercel, Convex, GitHub). The Mobile Message adapter is not built (it can be revived from commit `ff9a4a0`).
- **Delivery to a real handset is unverified.** No provider and no phone were available. Autofill, WebOTP, the numeric keypad and the 320 px layout on a real device are untested.
- Root cause of "isn't configured" (confirmed from source and live config, not from a phone): `external_phone_enabled` is false, so GoTrue answers `phone_provider_disabled` before any hook runs, plus the missing secret and Twilio names. It is owner configuration, not code.

## Built

- **Phone normalisation** (`lib/auth/sms/phone.ts`): `SMS_COUNTRIES` (data), `SMS_ALLOWED_COUNTRIES = ["AU"]`, `normalizePhone(input, allowed)` returning `{ ok, e164, digits, country }` or `invalid_phone` / `country_unsupported`, and `maskPhone` (`+61 4** *** 678`). It reuses `auMobile` from `lib/phone.ts` (imported nowhere else in the auth code), NFKC, strips direction marks, caps input at 40 characters. A `+61` landline is `invalid_phone`, an E.164-shaped foreign number is `country_unsupported`.
- **Code-entry state machine** (`lib/auth/sms/otp.ts`): pure reducer with an injected `now`; constants `SMS_OTP_LENGTH` 6, `SMS_OTP_EXPIRY_SECONDS` 300, `SMS_RESEND_SECONDS` 60, `SMS_MAX_ATTEMPTS` 5; `normalizeCode` (paste or autofill with spaces or a dash), `parseRetryAfter` (reads "after N seconds" from the GoTrue message, clamp 1 to 3600, null otherwise). A test pins the expiry to `SMS_CODE_MINUTES * 60` in `lib/sms.ts`.
- **Error mapping** (`lib/auth/sms/{errors,codes,messages}.ts`): `smsFailure(error, step, options)` maps `phone_provider_disabled`, `sms_send_failed`, `otp_disabled` to `sms_unavailable` (with an `other_method` action); `over_sms_send_rate_limit`, `over_request_rate_limit` and HTTP 429 to `rate_limited` with a parsed wait or 60 s; `captcha_failed`; `validation_failed` to `invalid_phone` on send and `otp_invalid` on verify; `otp_expired` per the wrong-or-expired rule below; offline.
- **Sender** (`lib/sms.ts`): `authSmsConfig(env)` reads `AUTH_SMS_SENDER`, falling back to `TWILIO_FROM` only when it is unset or blank; returns `{ accountSid, authToken, sender, kind }` with `kind` `numeric` or `alphanumeric` (2 to 11 printable ASCII characters, not all digits, no leading or trailing space or underscore, not "unverified"). `sendSms` passes a non-numeric `From` unchanged (adds `+` only to an all-digit sender) and takes an optional trailing timeout (default 4500 ms). `smsConfig()` still refuses an alphanumeric sender, so meeting texts are unchanged.
- **Send SMS hook** (`app/api/auth/sms-hook/route.ts`), order: signature, parse, code shape, `normalizePhone` against `SMS_ALLOWED_COUNTRIES`, `authSmsConfig()`, send with a 3500 ms provider timeout inside Supabase's 5 s budget, idempotency key from `metadata.uuid`. One `authLog` line per outcome with the step and masked number in `note`; never the code, the full number or the user id.
- **Turnstile** (`lib/auth/sms/captcha.ts`, `components/auth/phone/TurnstileWidget.tsx`): loads `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` only when the panel is open and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set (read as the literal `process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY`, inlined at build time), one load per window, 10 s timeout, a failure clears the cache so a retry works; token passed as `options.captchaToken`, reset after every send. No npm dependency. With no key nothing loads.
- **Panel** (`components/auth/phone/PhonePanel.tsx`, `OtpField.tsx`, `phone.css`): 16 px `type="tel"` field with `inputMode="tel"`, `autoComplete="tel"`, `enterKeyHint="send"`; consent line ("The text carries your code only. Message and data rates may apply." with a Privacy Policy link); one code input with `inputMode="numeric"`, `autoComplete="one-time-code"`, `pattern="[0-9]*"` and no `maxLength` so a spaced paste survives; masked "Code sent to +61 4** *** 678"; expiry and attempts lines; a resend cooldown; WebOTP when the browser has it; countdowns freeze while the page is hidden and are re-read on return; the panel can restore the code step when `SignIn` remounts it.
- **Docs**: `docs/auth/sms-decision.md` (dated record: the question, the honest answer, live facts, ACMA sender-ID facts, options matrix with sources and unknowns, recommendation, ordered owner steps, cost drivers, risks, free non-SMS alternatives, what was not verified) and `docs/auth/sms.md` (operator page: request path, files, env names, constants that must stay in step, log lines, what to check).
- **E2E** (`e2e/auth-phone.spec.ts`): 390x844 touch viewport against the phase 53 fake Supabase, plus a 320x640 fit test. `e2e/login.spec.ts` changed by two lines.

## Requirements

| Id | Status | Basis |
|---|---|---|
| ASM-01 | Satisfied in code, one documented gap | 16 px tel input, AU E.164 behind the allow-list, consent notice, numeric one-time-code field with autofill and paste, expiry text, masked number, resend cooldown. **Gap:** the cooldown is parsed from GoTrue's message wording with a 60 s default, because auth-js `AuthApiError` carries no `Retry-After` header (D-08, accepted by the orchestrator); the wording is an inference. |
| ASM-02 | Satisfied in code | Distinct code and message for provider disabled, send failed, rate limited, expired or invalid, CAPTCHA failed. The unconfigured option is a disabled key with the "Soon" chip (owned by `AuthKeys.tsx`, phase 53); the explanation is that chip plus `sms_unavailable` in the status region, and every message offers a next action. An accessible description of the reason on the disabled key is deferred (D-01). |
| ASM-03 | Satisfied in code | `AUTH_SMS_SENDER` with `TWILIO_FROM` fallback in `authSmsConfig`; `smsConfig()` still numeric-only; masked log, no code. Not exercised against a real provider. |
| ASM-04 | Satisfied in code, owner steps documented | Hook enforces allow-list, E.164 shape and code shape; Turnstile hook-up is lazy and dark. The code-shape check is exactly six digits (`OTP_SHAPE` built from `SMS_OTP_LENGTH = 6` in `app/api/auth/sms-hook/route.ts`; see the 2026-11-04 correction below). Rate limits, CAPTCHA, Twilio geo permissions and spend alerts are owner steps in `sms-decision.md` and `owner-checklist.md`. CAPTCHA enablement is deliberately not recommended yet (SEC-02). |
| ASM-05 | Satisfied | `docs/auth/sms-decision.md`. Figures are quotes with their sources; Telnyx and Vonage official rates, Plivo's custom-sender claim, ACMA's own text and Mobile Message free credits through the API are stated as unknown or unverified. |
| ASM-06 | Satisfied | See Tests. Playwright covers the happy path, the resend cooldown, a rate limit and a refusing provider against the fake Supabase. |

None of the six is "satisfied" in the sense of a text reaching a phone: that is a pending-owner and pending-device item.

## Decisions and deviations

**Later decision (2026-11-04):** The historical 4–10-digit deviation below was superseded by D-04. The current SMS hook uses `SMS_OTP_LENGTH` from `lib/auth/sms/otp.ts`, which is six, and rejects codes of other lengths. The Supabase dashboard setting and real-device delivery remain operator checks; this correction does not close those gates.

- **Hook code-shape check (historical, superseded):** at landing this was `/^\d{4,10}$/` (orchestrator override of plan task 6 (3), which had exactly 6). Since D-04 (2026-11-04) it is exactly six: `OTP_SHAPE` in `app/api/auth/sms-hook/route.ts` is built from `SMS_OTP_LENGTH = 6`, and `route.test.ts` pins that six digits are accepted and every other length is refused. `docs/auth/sms.md` says the dashboard length must stay 6 or the constant changes with it.
- **GoTrue answers a wrong and an expired code with the same `otp_expired`.** The panel maps to `otp_expired` only when its own clock says the 300 s ran out; otherwise `otp_invalid`, whose text covers both ("That code didn’t match, or it has expired. Check the digits, or ask for a new code."). Either counts as an attempt and the code step stays open with editable digits. A network failure (`verify_failed` kind `other`) costs no attempt.
- **Message changes:** `otp_attempts_exceeded` retryable with "Send a new code"; `sms_unavailable` no longer says "try again shortly" while non-retryable; `invalid_phone` text unchanged because `e2e/login.spec.ts` pins `auth.states.phoneFormat`.
- **Table precedence:** `phone_provider_disabled: "sms_unavailable"` is in the sms table so it wins over the common `not_configured`; `validation_failed: "invalid_phone"` stays in the table (the core lookup would otherwise fall to the wallet lane) and `smsFailure` overrides it for verify.
- **`authSmsConfig` strictness:** does not trim an alphanumeric sender (a leading space or trailing newline is refused); a set-but-malformed `AUTH_SMS_SENDER` returns null and does not fall back to `TWILIO_FROM`.
- **State machine additions beyond the plan:** `OtpState.returnTo`, a `restore` event (code step restored on remount, no expiry clock, resend available at once).
- **Entry step after a 429** stays on the number form; submit is disabled with a `data-auth="cooldown"` line; the `data-auth="resend"` button exists only on the code step.
- **Idempotency key** switched from `webhook-id` (fresh per attempt) to `metadata.uuid` (none when absent). Twilio is not known to honour any such header (SEC-11).
- **The hook's 400 messages are never shown to a visitor** (the hook runner turns a 400 or 401 into a 500), so every user-visible refusal is decided in the browser with the same `normalizePhone`.
- **Provider timeout 3500 ms** in the hook; whether that fits a cold start inside the 5 s budget is a hypothesis, unmeasured.
- **CORE-DELTA:** `lib/auth/core/log.ts` accepts `note` (decided 2026-10-28); `.env.example` names `AUTH_SMS_SENDER` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` were added by the orchestrator; the docs index links were added in 57-02.

## Tests

Counts are from the lane report; this scribe did not re-run them.

- At landing: `npx vitest run lib/auth/sms lib/sms.test.ts app/api/auth/sms-hook lib/env-example.test.ts lib/auth/core`: 14 files, 456 tests, all passed (the set includes phase 53 core tests). eslint clean on all files; `tsc` clean in the lane's files.
- Test blocks in the phase's files (`it` / `it.each`; parameterised blocks expand to more cases): `lib/auth/sms/phone.test.ts` 10, `otp.test.ts` 22, `errors.test.ts` 8, `captcha.test.ts` 5, `app/api/auth/sms-hook/route.test.ts` 13 (11 at landing), and 7 new blocks in `lib/sms.test.ts` (sender selection, number-versus-name, malformed sender does not fall back, account and token required, meeting texts still refuse a name, a name sent as is and a number with a plus, the timeout budget).
- Plan greps, run by the lane: `auMobile` imported only by `lib/auth/sms/phone.ts`; no `smsConfig(` in `app/api/auth` or `components/auth`; no `console.*` in the hook route; `maxLength` only on the tel input; the docs contain no secret-looking values.
- Playwright, private snapshot on ports 3520/3521: `e2e/auth-phone.spec.ts` 14 of 14 at landing (13 at 390x844 and the fit test at 320x640). `e2e/login.spec.ts` on the same server: 12 passed, 2 failed (the legacy error-parameter test, caused by another lane's copy, not this lane's; pinned lines were later corrected in `5b4fa93`).
- Later e2e observations (not attributed): in the performance pass `auth-phone.spec.ts` passed 13 of 14, the one failure a tap on the text key blocked by the stage's `.veil` overlay inside `openPhone`, before any Supabase call (`review-lenses-1.1.md`); in an interrupted integration run 4 tap tests reported "element is outside of the viewport" (`wave3-auth-integration-1.1.md`; the run was killed before finishing). The remaining `.veil` hold on `/login` is in `lib/motion` and was not touched (MOB-03, `uifix-1.1.md`).
- The e2e assertions added in `59e3001` (COR-05 and the focus checks) were written against the existing specs and not run by their implementer (`fix-d-1.1.md`). I found no recorded Playwright run of the amended spec.
- The final end-to-end record for this phase is `aimee-56-VERIFICATION.md`; the Playwright figures above are the implementers' at the time, not final totals.

## What the review wave changed in this phase's code

| Finding | Commit | Change |
|---|---|---|
| SEC-03 (hooks read the whole body) | `da4e80c` | `app/api/auth/sms-hook/route.ts` reads the body through `readBoundedText` (32 KiB, 413 before signature verification, logged as step `payload`). Pinned by two new blocks in `route.test.ts`: exactly 32 KiB accepted and 32 KiB + 1 refused with 413 even when unsigned; a chunked oversize body with no length. The 32 KiB figure rests on an inference about the hook payload size (not a captured payload). |
| SEC-02 (CAPTCHA wording) | `da4e80c` | Docs only: `owner-checklist.md` item 6, `AUTH-SETUP.md`, `sms.md` ("CAPTCHA and abuse today") and `sms-decision.md` (owner step 8, cost drivers, risks) now say CAPTCHA stays off until email and wallet sign-in send tokens. No code change. |
| SEC-10 (abuse posture) | `da4e80c` | Docs only: `architecture.md` "Known limitations and accepted risks", owner-checklist item 16 (a decision before switching Phone on), `sms-decision.md` cost drivers. No code control added. |
| SEC-11 (Twilio idempotency header) | `0c870d0` (git blame) | Comment in `lib/sms.ts` saying Twilio documents no such request header and the key must not be relied on. Header and tests left unchanged. |
| COR-02 (`otp_expired` shared by two lanes) | `5b4fa93` | `otp_expired` is now in the oauth table (`callback_invalid`) and the sms table (`otp_expired`), so it is `unexpected` when no method is given. The core test that used `otp_expired` with method `wallet` (`lib/auth/core/errors.test.ts`) now uses `sms_send_failed`, and a new test covers the ambiguous no-method case. |
| COR-05 (Edit number kept `codeSent`) | `59e3001` | `PhonePanel` takes a required `onEditNumber`; `SignIn` passes `() => setCodeSent(false)`. New e2e test: send a code, Edit number, close and reopen the key, expect the number field, no `#auth-code`, still one `/auth/v1/otp` request. |
| MOB-10 (no focus move) | `59e3001` | One `useLayoutEffect` in `PhonePanel` keyed on the code step focuses `#auth-code` in the code step and `#auth-phone` otherwise (inside the tap's task so iOS can raise the keyboard). `toBeFocused()` assertions in the phone test. Whether iOS raises the keyboard is not verified. |
| First-load size | `00fb3f9` | `PhonePanel` loads the Supabase client on demand (`loadBrowserSupabase`) and preloads it when the panel opens. |
| MOB-13 / MOB-02 | `13e9397` | "Soon" chip contrast 2.16 to 5.98 (only the key's frame, emblem and label fade); a server-rendered line under the keys says what works before scripts run. |

## Deferred

- A second provider adapter (Mobile Message), `Idempotency-Key` handling, `status: "blocked"` handling and the `ignore_unsubscribes` legal question: owner decisions.
- Per-number and per-IP caps in the hook with a store (Convex or Supabase service role); `metadata.ip_address` on hosted Supabase is unconfirmed.
- Sending `captchaToken` from the email panel and both wallet grants (prerequisite for ever enabling Supabase CAPTCHA).
- International numbers (a wider `SMS_ALLOWED_COUNTRIES`) with geo and fraud controls.
- An accessible description of the reason on the disabled "Soon" key.
- Restoring the code step after a mobile browser discards the tab (needs the number kept client-side, which `auth.flow.v1` forbids and the owner has not decided).
- A replay cache for the hook signature (a captured signed request is accepted for 5 minutes; accepted in the security review).
- The three `toHaveText(authMessages.X.text)` assertions in `e2e/auth-phone.spec.ts` (correctness review, weak-test list) were not changed: they test routing, not wording.

## Owner and device items still pending

- **Owner** (`docs/auth/owner-checklist.md`): item 2 choose provider and sender (prerequisites for an alphanumeric sender: ABN, registered business name, ABR authorised contact, myID); item 3 Vercel names `AUTH_SMS_SENDER`, provider credentials; item 4 Send SMS hook secret as `SEND_SMS_HOOK_SECRET`, redeploy, then enable Phone (OTP expiry 300 s, length 6) **only after** the secret and sender are live; item 5 lower the SMS rate limit to about 10 an hour and raise the 2 an hour email limit; item 6 leave CAPTCHA off; item 16 decide the abuse posture before switching Phone on.
- **Device** (not claimed): a real code on an Australian handset with the sender name shown ("Unverified" until the register entry is confirmed); one-time-code autofill on iOS Safari and Android Chrome and WebOTP on the owner's fairly old phone (model, OS and browser unknown); numeric keypad, no-zoom focus, paste with spaces or a dash, the resend countdown and the 320 px layout on a real phone; Turnstile in that phone's browser if CAPTCHA is ever turned on (its minimum browser support was not researched).
- **Unmeasured hypotheses:** 3500 ms fits a cold start inside the 5 s hook budget; hosted GoTrue exposes `metadata.uuid` and keeps the "after N seconds" rate-limit wording.

## Unit 6C audit results (SPE-34660 phase 56, SPE-35597 6C; 2026-11-21)

Static audit only (gates skipped per the wave instruction; orchestrator verifies at wave end). No code change was needed: every Unit 6C criterion already holds in the tree. The one failure found was this record stating the hook code-shape check as `/^\d{4,10}$/` (VERIFICATION W3); corrected above to the shipped exactly-six check (`route.ts` `OTP_SHAPE` from `SMS_OTP_LENGTH = 6`, pinned in `route.test.ts`).

| Unit 6C criterion | Result | In-tree evidence |
|---|---|---|
| Mobile ergonomics: 16 px | Pass | `.field__input` is 16 px (`app/globals.css`), used by both the tel input (`PhonePanel.tsx`) and the code input (`OtpField.tsx`); `e2e/auth-phone.spec.ts` asserts computed size ≥ 16 px for both. |
| OTP autofill | Pass | Code input: `inputMode="numeric"`, `autoComplete="one-time-code"`, no `maxLength`, `normalizeCode` strips spaces/dashes; WebOTP is feature-detected only (`"OTPCredential" in window`, aborts on edit/unmount). |
| Cooldown | Pass | `SMS_RESEND_SECONDS = 60`; seeded from the Supabase rate-limit message via `parseRetryAfter`, 60 s default (`errors.ts`); resend button disabled with countdown; entry-step cooldown line. |
| Expiry | Pass | `SMS_OTP_EXPIRY_SECONDS = 300`, displayed as a countdown and `"This code has expired."` when past; `canVerify` false once expired. |
| Masking | Pass | `maskPhone` shows `+61 4** *** 678`; the number is shown only as `data-auth="masked-phone"` on the code step. |
| Distinct Supabase phone-error messages + explained unconfigured state | Pass | Seven `SmsCode`s each with its own message/action (`sms/messages.ts`); `smsFailure` maps each Supabase code/step to its code (`errors.ts`); unconfigured = disabled "Soon" key (phase 53) and runtime refusal = `sms_unavailable` with an `other_method` action ("Pick another method"), never a dead end. |
| Empty OTP → no request | Pass | `canVerify` is false for `""` (pinned in `otp.test.ts`); Verify is disabled until exactly six digits; `verify` returns before any `/auth/v1/verify` call. |
| Expired / cooldown / disallowed → distinct message | Pass | Expired → `otp_expired` text when the client clock agrees; cooldown → `rate_limited` with wait + countdown line; disallowed number → `invalid_phone` / `country_unsupported` refused in `send()` before any `/otp` request (e2e asserts zero requests). |
| No number/code logging (EC-11/EC-13) | Pass | Hook logs one redacted line per outcome with `maskPhone` in `note`, never the code, full number or user id; `route.test.ts` asserts no console output contains the code, any full number, the user id or the uuid. Client holds the number in memory only. |
| Dated sourced decision record | Pass | `docs/auth/sms-decision.md`, dated 2026-10-28, sourced (ACMA via provider pages, stated second-hand; prices quoted with unknowns); operator page `docs/auth/sms.md`. |

**Blocked, not complete:** Turnstile with a site key and live provider delivery stay `blocked` (owner steps: `owner-checklist.md` items 2–5 and 16; device checks on iPhone/Android). Nothing was bought, sent or switched on. No hosting-restoration claim is made (Vercel `402 DEPLOYMENT_DISABLED` is an owner/billing item).
