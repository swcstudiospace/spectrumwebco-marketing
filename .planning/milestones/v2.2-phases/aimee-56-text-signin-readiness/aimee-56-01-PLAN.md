---
phase: aimee-56-text-signin-readiness
plan: aimee-56-01
type: execute
wave: 2
depends_on:
  - aimee-53-01
  - aimee-53-02
files_modified:
  - lib/auth/sms/codes.ts
  - lib/auth/sms/messages.ts
  - lib/auth/sms/phone.ts
  - lib/auth/sms/phone.test.ts
  - lib/auth/sms/otp.ts
  - lib/auth/sms/otp.test.ts
  - lib/auth/sms/errors.ts
  - lib/auth/sms/errors.test.ts
  - lib/auth/sms/captcha.ts
  - lib/auth/sms/captcha.test.ts
  - lib/sms.ts
  - lib/sms.test.ts
  - app/api/auth/sms-hook/route.ts
  - app/api/auth/sms-hook/route.test.ts
  - components/auth/phone/PhonePanel.tsx
  - components/auth/phone/OtpField.tsx
  - components/auth/phone/TurnstileWidget.tsx
  - components/auth/phone/phone.css
  - e2e/auth-phone.spec.ts
  - docs/auth/sms-decision.md
  - docs/auth/sms.md
autonomous: true
requirements:
  - ASM-01
  - ASM-02
  - ASM-03
  - ASM-04
  - ASM-05
  - ASM-06
must_haves:
  truths:
    - The phone step takes an Australian number in any common written form, normalises it through one function shared by the client and the Send SMS hook behind a typed allow-list that is Australia only by default, refuses a foreign or malformed number before any request, and shows the number masked on the code step, per D-02 and D-07.
    - The code step accepts a pasted or autofilled code with spaces or dashes, offers numeric entry and one-time-code autofill, shows a resend cooldown seeded from the Supabase rate-limit message (60 s default), an expiry countdown equal to the configured 300 s, and a five-attempt UX counter, with WebOTP only as a feature-detected extra, per D-07 and D-08.
    - Every Supabase phone failure (provider disabled, send failed, rate limited, code expired, code invalid, CAPTCHA failed, network) maps to a distinct code and message with an action; the unconfigured key stays a disabled Soon key and a runtime provider-disabled answer ends in the sms_unavailable message with an other-method action, never a dead end, per D-01 and D-09.
    - Sign-in codes are sent from AUTH_SMS_SENDER (an alphanumeric sender of at most 11 characters or a number) falling back to TWILIO_FROM, while smsConfig() and meeting texts still refuse an alphanumeric sender; the hook verifies the signature, the 6-digit code shape and the country allow-list, times the provider out at 3500 ms, and logs one redacted line with a masked number and never the code, per D-03 and D-04.
    - When NEXT_PUBLIC_TURNSTILE_SITE_KEY is set the Turnstile script loads lazily only when the phone panel opens and the token is passed as options.captchaToken; with no key nothing loads and nothing changes; no dependency is added, per D-10.
    - docs/auth/sms-decision.md is a dated, sourced, honest record (no free production path, 11-character and registration limits, priced options with unknowns stated, a recommendation, exact ordered owner steps, cost drivers, risks) and docs/auth/sms.md is the operator page, per D-11 and D-12.
    - Vitest covers phone normalization, the code-entry state machine, error mapping, captcha loading, sender selection and the hook route, and Playwright at 390x844 covers the happy path, resend cooldown, rate limited and provider disabled against the fake Supabase, per ASM-06.
  artifacts:
    - lib/auth/sms/phone.ts exports SMS_COUNTRIES, SMS_ALLOWED_COUNTRIES, normalizePhone and maskPhone.
    - lib/auth/sms/otp.ts exports SMS_OTP_LENGTH, SMS_OTP_EXPIRY_SECONDS, SMS_RESEND_SECONDS, SMS_MAX_ATTEMPTS, normalizeCode, parseRetryAfter, the reducer and its selectors.
    - lib/auth/sms/errors.ts exports smsFailure; lib/auth/sms/codes.ts and messages.ts hold the lane code union, the Supabase code table and the messages.
    - lib/auth/sms/captcha.ts exports the lazy Turnstile loader.
    - lib/sms.ts exports authSmsConfig and AuthSmsConfig; sendSms handles an alphanumeric From and an optional timeout; smsConfig is unchanged.
    - components/auth/phone/PhonePanel.tsx, OtpField.tsx, TurnstileWidget.tsx and phone.css are the UI.
    - e2e/auth-phone.spec.ts is the 390x844 spec; docs/auth/sms-decision.md and docs/auth/sms.md are the records.
  key_links:
    - lib/auth/sms/phone.ts wraps auMobile from lib/phone.ts and is imported by PhonePanel.tsx and app/api/auth/sms-hook/route.ts, so the client and the hook cannot disagree.
    - SMS_OTP_EXPIRY_SECONDS in lib/auth/sms/otp.ts must equal SMS_CODE_MINUTES * 60 in lib/sms.ts (asserted in lib/auth/sms/otp.test.ts) and the dashboard OTP expiry of 300 s and length of 6.
    - lib/auth/sms/codes.ts supabaseCodes and lib/auth/sms/messages.ts are composed by lib/auth/core/errors.ts (phase 53); a missing message fails typecheck.
    - authLog in lib/auth/core/log.ts accepts a note field (decided with the orchestrator); the hook passes the masked number there.
    - NEXT_PUBLIC_TURNSTILE_SITE_KEY must appear as the literal process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY in client code to be inlined, and AUTH_SMS_SENDER plus NEXT_PUBLIC_TURNSTILE_SITE_KEY must be listed in .env.example by phase 57 before lib/env-example.test.ts can pass (CORE-DELTA, D-13).
    - e2e/auth-phone.spec.ts runs under npm run test:e2e against e2e/support/fake-supabase.mjs (phase 53); e2e/login.spec.ts from phase 53 keeps passing, so the existing ids, input names and visible labels of the phone flow stay.
---

<objective>
Finish "Text me a code" as a dark, mobile-grade, abuse-aware feature: a phone and code flow that works on a small touch screen, one phone normalizer shared with the Send SMS hook behind a country allow-list, distinct errors for every Supabase phone failure, a sign-in-code sender separate from the meeting-text number, a CAPTCHA hook-up that costs nothing until a site key exists, and a dated decision record that answers the free-SMS and sender-name question honestly. Purpose: close ASM-01 through ASM-06 without wiring a provider or spending anything; real delivery stays a recorded gap until the owner chooses a provider and supplies credentials (D-05).
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-56-text-signin-readiness/aimee-56-CONTEXT.md
@components/auth/phone/PhonePanel.tsx
@components/auth/SignIn.tsx
@components/auth/AuthStatus.tsx
@lib/auth/core/types.ts
@lib/auth/core/errors.ts
@lib/auth/core/log.ts
@lib/auth/core/use-auth-flow.ts
@lib/auth/core/methods.ts
@lib/auth/sms/codes.ts
@lib/auth/sms/messages.ts
@lib/phone.ts
@lib/sms.ts
@lib/sms.test.ts
@lib/webhook.ts
@app/api/auth/sms-hook/route.ts
@app/api/auth/sms-hook/route.test.ts
@e2e/support/fake-supabase.mjs
@e2e/support/login.ts
@e2e/login.spec.ts
@e2e/mobile-fit.spec.ts
@playwright.config.ts
@/tmp/swc-auth/recon-rc.md

Note for the implementer: phase 53 must have landed. Several paths above (`lib/auth/core/*`, `components/auth/phone/PhonePanel.tsx`, `lib/auth/sms/{codes,messages}.ts`, the e2e support files) do not exist on this branch until it does; read them as landed and keep their exported names and the props `SignIn.tsx` passes to `PhonePanel`. Anything this plan states about their shape beyond the shared contract is marked [INFERENCE] and must be checked against the landed code; a needed core change is recorded under CORE-DELTA in the plan SUMMARY and never edited in place (lanes never edit `lib/auth/core/*`, `SignIn.tsx`, `AuthKeys.tsx`, `AuthStatus.tsx`, `app/members.css`, `app/globals.css`, `lib/content.ts`, `.env.example`, `AUTH-SETUP.md`, `README.md`, `package.json`).
</context>

<tasks>

<task type="auto">
  <name>Task 1: Phone normalizer with the country allow-list</name>
  <files>lib/auth/sms/phone.ts, lib/auth/sms/phone.test.ts</files>
  <action>Create `lib/auth/sms/phone.ts`, pure and importable from both the client bundle and the hook (no `node:` imports). Export `SMS_COUNTRIES` (typed constant, `as const`: for each country its dial code, an example for the placeholder and a matcher built on `auMobile` from `lib/phone.ts` for AU; one entry, AU), `type SmsCountryCode = keyof typeof SMS_COUNTRIES`, `SMS_ALLOWED_COUNTRIES: readonly SmsCountryCode[] = ["AU"]`, `normalizePhone(input: string, allowed = SMS_ALLOWED_COUNTRIES)` returning `{ ok: true; e164: "+61412345678"; digits: "61412345678"; country: SmsCountryCode } | { ok: false; code: "invalid_phone" | "country_unsupported" }`, and `maskPhone(e164: string): string` returning the form `+61 4** *** 678` (dial code, first national digit, last three digits; any input that is not E.164-shaped returns a fixed `***` placeholder so a bad value can never leak through the mask).

Cleaning, in this order, before matching: reject inputs longer than 40 characters; `normalize("NFKC")` (full-width digits from some phone keyboards); drop Unicode direction marks and embeds (U+200E, U+200F, U+202A-U+202E, U+2066-U+2069) and non-breaking spaces that contact-card copies add; drop spaces, dashes, dots and parentheses (so `+61 (0)412 345 678` becomes `6104...`, which `auMobile` already accepts); turn a leading `00` into `+` (`0061 412 345 678`). Then: Australian mobile per `auMobile` -> country AU; if AU is not in `allowed` the result is `country_unsupported`. A value with an explicit `+` that matches `^\+[1-9]\d{7,14}$` and is not an allowed country -> `country_unsupported`. Everything else (landline `02...`, `13...`, short, letters, empty, no `+` and not an AU form such as `14155550123`) -> `invalid_phone`. `digits` carries no plus (the form Supabase sends to the hook and the form `sendSms` expects); `e164` carries it (the form `signInWithOtp({ phone })` takes).

Tests (`lib/auth/sms/phone.test.ts`, vitest node): the written forms `0412 345 678`, `0412-345-678`, `(04) 1234 5678` (as the cleaner defines it), `+61 412 345 678`, `61412345678`, `+61 (0)412 345 678`, `0061412345678`, a full-width-digit input, an input wrapped in direction marks and with a non-breaking space, all yield the same `+61412345678`; a landline, a 13-number, an 8-digit input, letters and the empty string are `invalid_phone`; `+1 415 555 0123` and `+44 7700 900123` are `country_unsupported`; `14155550123` without a plus is `invalid_phone`; with `allowed = []` an Australian number is `country_unsupported` (the allow-list is data and is honoured); `maskPhone("+61412345678")` is `+61 4** *** 678`, a malformed value yields the placeholder and never contains more than the first national digit and the last three. Assert behaviour and shapes, not copy.</action>
  <verify>
    <automated>npx vitest run lib/auth/sms/phone.test.ts --testTimeout=120000</automated>
  </verify>
  <done>One normalizer decides every number; Australia is the only allowed country; the mask never reveals more than a country code, one digit and three digits.</done>
</task>

<task type="auto">
  <name>Task 2: Code-entry state machine, constants and retry-after parsing</name>
  <files>lib/auth/sms/otp.ts, lib/auth/sms/otp.test.ts</files>
  <action>Create `lib/auth/sms/otp.ts`, pure and client-safe, no timers inside (every function takes `now: number` in milliseconds so fake timers or a plain number drive it). Export constants `SMS_OTP_LENGTH = 6`, `SMS_OTP_EXPIRY_SECONDS = 300`, `SMS_RESEND_SECONDS = 60`, `SMS_MAX_ATTEMPTS = 5`, with a why-comment that they mirror the dashboard step (OTP length 6, expiry 300) and the per-user 60 s Supabase limit. Export `normalizeCode(input: string): string`: NFKC, keep digits only, cut to `SMS_OTP_LENGTH` (a pasted `482 915`, `482-915` and `G-482915` all become `482915`; the input element must therefore NOT carry `maxLength` or the browser would truncate a spaced paste before this runs). Export `parseRetryAfter(message: string | undefined): number | null`: a best-effort pattern for the GoTrue "after N seconds" wording [INFERENCE, D-08], integer seconds clamped to 1..3600, null when absent. auth-js 2.117.2 exposes no `Retry-After` header on `AuthApiError`, which is why the number comes from the message.

State: `OtpState = { step: "entry" | "sending" | "code" | "verifying"; phone: string | null (E.164, memory only, never persisted); sentAt: number | null; resendAvailableAt: number; expiresAt: number | null; attempts: number; locked: boolean }`. Pure `reduceOtp(state, event, now)` with events `send_started(phone)`, `send_succeeded`, `send_failed({ retryAfterSeconds? })`, `verify_started`, `verify_failed({ kind: "invalid" | "expired" })`, `edit_number`. Rules: `send_succeeded` moves to `code`, sets `sentAt`, `resendAvailableAt = now + SMS_RESEND_SECONDS * 1000`, `expiresAt = now + SMS_OTP_EXPIRY_SECONDS * 1000`, attempts 0, unlocked; `send_failed` returns to `entry` (or stays in `code` when a code was already sent) and, when `retryAfterSeconds` is given, sets `resendAvailableAt = now + retryAfterSeconds * 1000` so a rate-limited visitor sees the real wait; `verify_failed` `invalid` increments attempts and sets `locked` at `SMS_MAX_ATTEMPTS` (the lock is released only by a successful new send); `expired` marks `expiresAt = now`; `edit_number` returns to `entry`, clears the code context and keeps no number. Selectors: `resendInSeconds(state, now)` (ceil, never negative), `expiresInSeconds(state, now)` (null before a send), `isExpired`, `attemptsLeft`, `canVerify(state, code, now)` (step `code`, not locked, not expired, code length equals `SMS_OTP_LENGTH`), `canResend(state, now)` (cooldown elapsed and step is `code` or `entry` with a number, not `sending`/`verifying`).

Tests (`lib/auth/sms/otp.test.ts`): the cooldown (not resendable at t+59 s, resendable at t+60 s, seeded from `retryAfterSeconds` of 42 and 9999 clamped by the parser only), expiry at t+300 s, `canVerify` false for a 5-digit code and for an expired or locked state, five wrong codes lock and a new `send_succeeded` unlocks, `edit_number` forgets the number, a state is never mutated (the reducer returns a new object; assert the input is unchanged), `normalizeCode` for the paste forms above and for a 9-digit string and for letters only (`""`), `parseRetryAfter` for a message with `42 seconds`, with no number, with `0` and with `99999`. Add one test that imports `SMS_CODE_MINUTES` from `lib/sms.ts` and asserts `SMS_OTP_EXPIRY_SECONDS === SMS_CODE_MINUTES * 60` (the vitest node project may import the server module; the client module may not).</action>
  <verify>
    <automated>npx vitest run lib/auth/sms/otp.test.ts --testTimeout=120000</automated>
  </verify>
  <done>The cooldown, expiry, attempts and paste rules are one tested pure module and the client constants are pinned to the server text and the dashboard values.</done>
</task>

<task type="auto">
  <name>Task 3: Lane codes, messages and Supabase error mapping</name>
  <files>lib/auth/sms/codes.ts, lib/auth/sms/messages.ts, lib/auth/sms/errors.ts, lib/auth/sms/errors.test.ts</files>
  <action>Amend the phase 53 files (this lane owns them): keep the `SmsCode` union `invalid_phone | country_unsupported | otp_expired | otp_invalid | otp_attempts_exceeded | sms_unavailable | captcha_failed` and its `supabaseCodes: Partial<Record<string, SmsCode>>` export, filled with the codes that map one to one regardless of step: `phone_provider_disabled`, `sms_send_failed` and `otp_disabled` -> `sms_unavailable`; `otp_expired` -> `otp_expired`; `captcha_failed` -> `captcha_failed`. Add a `SMS_CODES` readonly array so tests can iterate every code. `messages.ts` exports `smsMessages: Record<SmsCode, AuthMessage>` in the Spectrum Web Co tone of `auth` in `lib/content.ts` (short, plain, no jargon, no blame): every message has `tone: "error"`, a `retryable` flag and an `action` (`invalid_phone`: retry "Edit number"; `country_unsupported`: other_method, says only Australian mobiles can be texted for now; `otp_expired`: retry "Send a new code"; `otp_invalid`: retry "Try again" and retryable; `otp_attempts_exceeded`: retry "Send a new code"; `sms_unavailable`: other_method, says text sign-in is not switched on yet and to pick another method, not retryable; `captcha_failed`: retry "Try again" and retryable).

Create `lib/auth/sms/errors.ts` exporting `smsFailure(error: { message?: string; status?: number; code?: string }, step: "send" | "verify"): AuthFailure`. Order: (1) `error.code` or status 429 in `over_sms_send_rate_limit`, `over_request_rate_limit` -> the common `rate_limited` failure with `retryAfterSeconds = parseRetryAfter(message) ?? SMS_RESEND_SECONDS`; (2) a code present in `supabaseCodes` -> that lane code; (3) `validation_failed` -> `invalid_phone` on send and `otp_invalid` on verify; (4) status 400, 401 or 403 on verify without a code -> `otp_invalid` (GoTrue answers a wrong token with an `otp_expired`-family or 403; both mean "enter or request a code again"); (5) anything else (network failure, timeout, 5xx, unknown) -> core `fromSupabaseError(error, { method: "phone" })` so the common `network`, `offline`, `timeout` and `unexpected` codes stay owned by core [INFERENCE on the exact context argument; read `lib/auth/core/errors.ts` as landed]. Every result is built with core `failure(code, "phone")` so it carries a fresh reference id. Never branch on message text except `parseRetryAfter`; the old regex `unavailable()` in SignIn.tsx is not carried over.

Tests (`errors.test.ts`): a table of Supabase error shapes (`phone_provider_disabled` 400, `sms_send_failed` 500, `otp_disabled`, `over_sms_send_rate_limit` 429 with and without a seconds number, `over_request_rate_limit`, `otp_expired`, `captcha_failed`, `validation_failed` on each step, a bare 403 on verify, a bare 500, `{ message: "Failed to fetch" }` without status) -> the expected code and `retryAfterSeconds`; every `SMS_CODES` entry has a message whose action is present unless the message is retryable, and `sms_unavailable` is never retryable and always offers `other_method`; every produced failure has a non-empty `ref` and two calls produce different refs.</action>
  <verify>
    <automated>npx vitest run lib/auth/sms/errors.test.ts --testTimeout=120000</automated>
  </verify>
  <done>Each Supabase phone failure ends in a distinct code with an action; an unavailable provider can never be a dead end; no wording is pinned.</done>
</task>

<task type="auto">
  <name>Task 4: Lazy Turnstile loader</name>
  <files>lib/auth/sms/captcha.ts, lib/auth/sms/captcha.test.ts</files>
  <action>Create `lib/auth/sms/captcha.ts` with injected IO (house pattern): `TURNSTILE_SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"` (the URL must stay exact; Cloudflare says the script must be fetched from that origin and not copied), the minimal `TurnstileApi` type (`render(container, { sitekey, callback, "error-callback", "expired-callback", theme?, size? }): string`, `reset(id)`, `remove(id)`, `getResponse(id)`), and `loadTurnstile(deps: { document: Pick<Document, "createElement" | "head">; window: { turnstile?: TurnstileApi }; timeoutMs?: number })` returning a Promise of the API. It appends the script once per window (a second call while loading or after success reuses the same promise), rejects on the script `error` event or after `timeoutMs` (default 10000), and clears the cached promise on rejection so a later call retries with a fresh script element (an ad blocker or a flaky mobile connection must not poison the session). No `import` of React or `next`. Document that the site key itself is read in `TurnstileWidget.tsx` as the literal `process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY` because Next inlines only that literal form at build time and a later change needs a rebuild.

Tests (`captcha.test.ts`, fake document and window objects, fake timers): the script URL and a single append for two concurrent calls; resolution when the fake script's `load` fires after the fake `window.turnstile` is set; rejection on `error`; rejection on timeout with fake timers; a retry after a rejection appends a second script; a resolved call after success does not append again.</action>
  <verify>
    <automated>npx vitest run lib/auth/sms/captcha.test.ts --testTimeout=120000</automated>
  </verify>
  <done>The Turnstile script loads only when asked, once, with a bounded wait, and a failure is retryable; no dependency is added.</done>
</task>

<task type="auto">
  <name>Task 5: Sign-in-code sender configuration in lib/sms.ts</name>
  <files>lib/sms.ts, lib/sms.test.ts</files>
  <action>Add `authSmsConfig(env = process.env): AuthSmsConfig | null` and `type AuthSmsConfig = SmsConfig & { kind: "numeric" | "alphanumeric" }` to `lib/sms.ts`. It reads `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` as `smsConfig` does, and the sender from `env.AUTH_SMS_SENDER?.trim()` falling back to `env.TWILIO_FROM` (read as `env.NAME` so `lib/env-example.test.ts` sees it; the name must be added to `.env.example` by phase 57, D-13). A value made only of digits, spaces, dashes, dots, parentheses and an optional leading plus is a number: an Australian local form is normalised through `auMobile` (digits only, as `smsConfig` stores it), any other E.164 form of 8 to 15 digits is kept as its digits, anything else -> null; `kind: "numeric"`. Any other value is an alphanumeric sender and must be 2 to 11 printable ASCII characters (0x20 to 0x7E), not all digits, no leading or trailing space or underscore, and not `unverified` in any letter case; `kind: "alphanumeric"`, `sender` kept as typed (case preserved). Missing account, token or a rejected sender -> null. Leave `smsConfig()` byte-for-byte unchanged: it still returns null for an alphanumeric `TWILIO_FROM`, which `lib/meetings.ts` `sendOptinText` and the existing test rely on.

Change `sendSms(to, message, config, key?, timeoutMs = 4500)`: add the optional trailing `timeoutMs` (default keeps every existing caller at 4500 ms) and build `From` as the sender with a `+` prefix only when it is numeric; an alphanumeric sender is sent as is (today `+SpectrumWeb` would be produced). Extend `SendSmsHookPayload` with `metadata?: { uuid?: string }`. Do not touch `smsText`, `SMS_CODE_MINUTES`, the quiet-hour or consent helpers.

Tests (extend `lib/sms.test.ts`, keep the existing ones passing): `authSmsConfig` selects `AUTH_SMS_SENDER` over `TWILIO_FROM`, falls back to `TWILIO_FROM` when the first is empty or absent, returns kind `alphanumeric` for `SpectrumWeb` and `numeric` for `0412000000` (sender `61412000000`) and for `+14155550123`, returns null for `Spectrum Web Co` (15 characters), `12345` (digits only but not a plausible number), ` Spectrum` (leading space), `_x` (underscore edge), `Unverified` and `UNVERIFIED`, a single character, a non-ASCII name and a missing credential; `smsConfig({ ..., TWILIO_FROM: "SpectrumWeb" })` is still null while `authSmsConfig` for the same env is not (this pins D-03); `sendSms` with an alphanumeric config posts `From=SpectrumWeb` and with a numeric one `From=+61412000000`; `sendSms` aborts according to a custom `timeoutMs` (a fetch stub that observes `init.signal` and a 1 ms timeout returns `{ ok: false, status: 0 }`).</action>
  <verify>
    <automated>npx vitest run lib/sms.test.ts --testTimeout=120000</automated>
  </verify>
  <done>The code sender is configured apart from the meeting-text number, an alphanumeric sender is sent correctly, and meeting texts still refuse an alphanumeric sender.</done>
</task>

<task type="auto">
  <name>Task 6: Harden the Send SMS hook</name>
  <files>app/api/auth/sms-hook/route.ts, app/api/auth/sms-hook/route.test.ts</files>
  <action>Rewrite the route body in place (same exports: `runtime = "nodejs"`, `POST`). Order of checks, each with one `authLog` line (`event: "sms_hook"`, `method: "phone"`; use the codes `unexpected` for a bad signature or an unparsable payload, `country_unsupported`, `not_configured`, `sms_unavailable` for a provider failure, with `outcome` rejected, failed or sent, and a `status` where there is one; read `lib/auth/core/log.ts` as landed for the exact event typing [INFERENCE] and extend nothing in core): (1) `verifyWebhook` -> 401 on anything but ok; (2) JSON parse -> 400; (3) the code must match exactly `SMS_OTP_LENGTH` digits (`^\d{6}$` built from the constant) -> 400; (4) `normalizePhone(payload.user.phone, SMS_ALLOWED_COUNTRIES)` -> 400 on refusal (the runner turns every 400 into a 500 for the visitor, so the client pre-checks with the same function; the message is for logs and direct callers); (5) `authSmsConfig()` -> 500 when null; (6) `sendSms(result.digits, smsText(otp), config, idempotencyKey, 3500)` where `idempotencyKey` is `payload.metadata.uuid` when it is a string of 1 to 64 characters and omitted otherwise (do not use `webhook-id`: it is a fresh UUID per attempt), and the 3500 ms constant is named with a why-comment about the 5 s hook budget; failure -> 502; success -> `Response.json({})` (the `content-type: application/json` header is required for a 200). Every log line carries `note` = `maskPhone(e164)` once the number is known (and `hop=<signature|payload|code|country|config|send>` before it is known); it NEVER carries the code, the full number or the user id, and the route stops calling `console.error` for these paths. Keep the 400/500/502 JSON error shape `{ error: { http_code, message } }`.

Rewrite `route.test.ts` (keep the signing helper): stub `AUTH_SMS_SENDER`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`, `SEND_SMS_HOOK_SECRET`; spy on `console.log`, `console.info`, `console.warn` and `console.error`. Cases: an Australian mobile is texted (200) with `To=+61412345678`, the body containing the code and the `idempotency-key` header equal to `metadata.uuid` and absent when the payload has none; `From` is the alphanumeric `AUTH_SMS_SENDER` when set, else the `TWILIO_FROM` number (selection test; the second shows the fallback); a bad signature is 401 and no fetch happens; a non-AU number (`14155550123` and `+447700900123`) and a landline are 400 and no fetch happens; a 4-digit and a 7-digit code are 400; a missing sender or credential is 500; a provider error is 502; the provider call receives an abort signal and a custom 3500 ms budget (assert through a fetch stub that the signal is an `AbortSignal` and that `sendSms` was called with the timeout, by spying the module or observing a stub that never resolves with fake timers advancing 3500 ms); and a logging test: across a successful send and each failure, the concatenated console output contains neither the 6-digit code, nor the digits of the phone number (`61412345678`, `0412345678`), nor the user id, and the masked number appears on the success line.</action>
  <verify>
    <automated>npx vitest run app/api/auth/sms-hook/route.test.ts --testTimeout=120000</automated>
  </verify>
  <done>The hook uses the separate sender, enforces the country allow-list and the code shape, times out inside the Supabase budget, and logs only redacted lines with a masked number.</done>
</task>

<task type="auto">
  <name>Task 7: Phone panel, code field and Turnstile widget</name>
  <files>components/auth/phone/PhonePanel.tsx, components/auth/phone/OtpField.tsx, components/auth/phone/TurnstileWidget.tsx, components/auth/phone/phone.css</files>
  <action>Rebuild `PhonePanel.tsx` (phase 53 moved the old behaviour here; keep the props `SignIn.tsx` passes and the shared flow from `lib/auth/core/use-auth-flow.ts`, `begin("phone")`, `fail(failure)`, `succeed()`; the single live region stays `AuthStatus`, so the panel adds NO `aria-live` of its own). Import `./phone.css` from the component (precedent: `components/seo/Breadcrumbs.tsx`). Keep what `e2e/login.spec.ts` from phase 53 pins: the input ids `auth-phone` and `auth-code`, the input names `phone` and `code`, the labels `auth.fields.phone` and `auth.fields.code`, the submit labels `auth.methods.phone` and `auth.states.verify` (the baseline fills the code and taps Verify, so there is NO auto-submit on the sixth digit, D-07).

Entry step: `type="tel"`, `inputMode="tel"`, `autoComplete="tel"`, `name="phone"`, 16 px through the existing `.field__input`, `enterKeyHint="send"`, placeholder from `SMS_COUNTRIES.AU.example`, `maxLength` 40 (paste of a spaced number must survive); on submit `normalizePhone`: `invalid_phone` or `country_unsupported` -> `fail(smsFailure-shaped failure)` with NO request; a consent notice under the field (a short `.auth__hint`: the text carries the code only, message and data rates may apply, link to `/privacy`); otherwise `signInWithOtp({ phone: e164, options: captchaToken ? { captchaToken } : undefined })` from `browserSupabase()` and `reduceOtp` events. Errors go through `smsFailure(error, "send")`; a `rate_limited` failure feeds `retryAfterSeconds` into `send_failed`. Never put the number into the URL, the flow's pending record or any log; `reportAuthEvent` may carry `{ event, method: "phone", outcome, code }` only.

Code step: render `OtpField` (a single input, not six boxes, so one-time-code autofill and paste work: `inputMode="numeric"`, `autoComplete="one-time-code"`, `pattern="[0-9]*"`, `enterKeyHint="done"`, `autoCapitalize="off"`, `spellCheck={false}`, NO `maxLength`; `onChange` stores `normalizeCode(value)`; the existing `.auth__code` look; `aria-invalid` and `aria-describedby` for the hint). Above it the number shown masked with `maskPhone` (`data-auth="masked-phone"`) and a text-button "Edit number" (44 px target) that dispatches `edit_number` and aborts WebOTP; under it the expiry line and the attempts line (plain text, updated from a 1 s tick that is paused while `document.visibilityState` is hidden and recomputed from the clock on `visibilitychange` and `pageshow`, because phones freeze timers while the visitor reads the text in another app; these lines are NOT live regions) and the resend button (`data-auth="resend"`, disabled with a visible "Resend in Ns" label until `canResend`; a successful resend repeats the send path). Verify: `verifyOtp({ phone, token, type: "sms" })` where `phone` is the in-memory e164 (no captcha token: `/verify` is not captcha-gated); success -> `succeed()` then `window.location.assign(next)` exactly as the old code; failure -> `smsFailure(error, "verify")` into `verify_failed`; at `SMS_MAX_ATTEMPTS` or expiry the field is locked and the message offers a new code. The Verify button is disabled unless `canVerify`. WebOTP: when `"OTPCredential" in window`, call `navigator.credentials.get({ otp: { transport: ["sms"] }, signal })` after a send, fill the field with `normalizeCode(code)` on resolve and ignore a rejection; abort on unmount, edit and expiry. It is an extra, never required.

Unavailable provider at runtime: a `sms_unavailable` failure shows its message through the status region and leaves the other keys usable (the message carries an `other_method` action; the panel does not render a second explanation). When `methods.phone` is false the key stays a disabled Soon key owned by `AuthKeys.tsx` and this panel is never mounted (D-01); do not add a placeholder state for it.

`TurnstileWidget.tsx`: renders only when `process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY` (literal read) is non-empty AND the panel is open; on mount `loadTurnstile({ document, window })`, then `turnstile.render(container, { sitekey, callback: onToken, "error-callback": onError, "expired-callback": onExpire, theme: "light", size: "flexible" if supported else "normal" })` [INFERENCE: confirm the option names on developers.cloudflare.com/turnstile before use]; `remove(widgetId)` on unmount; exposes the token through a ref callback; the panel resets the widget after every send attempt, success or failure (a token is single use), clears the token, and keeps the send button disabled with a neutral hint until a token exists; a loader or widget error maps to `captcha_failed` with the retry action and never blocks the other methods. With no key, nothing loads and the widget renders nothing.

`phone.css`: only `.auth-phone*` rules scoped to this panel (the lane never edits `app/members.css` or `app/globals.css`): 44 px minimum targets for the text-buttons and the resend button, the masked-number line and the countdown lines at 13 to 15 px with the existing `--muted` and `--violet-*` tokens (AA contrast: `--muted` is `#675c88` after phase 52; use `--ink` or `--violet-800` for anything that carries an instruction), wrapping flex rows, `min-width: 0` on children, no fixed width above 100%, safe on a 320 px screen, a `prefers-reduced-motion: reduce` block that removes any transition.</action>
  <verify>
    <automated>npx tsc --noEmit -p . 2>&1 | rg "components/auth/phone|lib/auth/sms|lib/sms|app/api/auth/sms-hook" || echo "no type errors in the phone lane files"</automated>
    <automated>rg -n "maxLength|aria-live|auMobile|: any\b|as any" components/auth/phone/PhonePanel.tsx components/auth/phone/OtpField.tsx components/auth/phone/TurnstileWidget.tsx</automated>
  </verify>
  <done>The panel meets the mobile ergonomics bar, routes every outcome through the shared flow and the one live region, and the CAPTCHA path is lazy and dark; the second command shows no `aria-live`, no `any` and no `maxLength` on the code field (a `maxLength` on the tel input is the single allowed hit).</done>
</task>

<task type="auto">
  <name>Task 8: Playwright spec at 390x844 against the fake Supabase</name>
  <files>e2e/auth-phone.spec.ts</files>
  <action>Create `e2e/auth-phone.spec.ts` with `test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })` (model: `e2e/mobile-fit.spec.ts`; setup, reset and request-reading helpers: `e2e/support/login.ts` and the control endpoints of `e2e/support/fake-supabase.mjs` as landed in phase 53; if a needed control is missing, for example a scripted 429 body with a message, a scripted 400 `phone_provider_disabled` or a scripted wrong-code verify response, record it under CORE-DELTA and add the smallest helper inside this spec file only, never edit the fake). Every test starts with the control reset and sets phone enabled in the fake settings unless it is the disabled case. Selectors use ids, roles and the `data-auth` attributes, never copy.

Cases: (1) phone off in the fake settings: the Text key is disabled and shows its Soon chip, tapping it records no `/auth/v1/otp` request and opens no panel (the baseline of D-01). (2) Happy path: open the Text key, the tel input is at least 16 px (`getComputedStyle(...).fontSize`), has `autocomplete="tel"` and the consent notice is visible; submit `0412 345 678`; the recorded `/auth/v1/otp` body has phone `+61412345678`; the code step shows `data-auth="masked-phone"` containing neither `412 345 678` nor `61412345678`; the code field has `inputmode="numeric"`, `autocomplete="one-time-code"` and a computed font size of at least 16 px; `fill("482 915")` leaves the value `482915`; Verify posts `/auth/v1/verify` with `type` sms, the same phone and token `482915`. (3) Resend cooldown with `page.clock.install()` before load: the resend button is disabled right after the send; `page.clock.fastForward(59_000)` keeps it disabled, one more second enables it; tapping it records a second `/auth/v1/otp`; the expiry line is no longer counting after `fastForward(300_000)` and the Verify button is disabled. (4) Rate limited: the fake answers the send with 429 and code `over_sms_send_rate_limit` and a message containing `after 42 seconds`; the panel stays usable, the status region (`role="status"`) is non-empty, and resend becomes available after 42 s of fake clock and not before (assert at 41 s disabled, at 42 s enabled); a second case with a 429 message without a number falls back to 60 s. (5) Provider disabled: the fake answers 400 `phone_provider_disabled`; the status region is non-empty, the Google, X, Email and Wallet keys are still enabled (no dead end), and a second tap on the Text key does not issue a second request while busy flags are cleared. (6) Invalid and foreign numbers: `12345` and `+1 415 555 0123` record NO `/auth/v1/otp` request and the status region reports an error. (7) Wrong code five times locks the field, Verify is disabled and a new code can be requested. (8) CAPTCHA off: with no `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in the e2e build the browser requests nothing from `challenges.cloudflare.com` (collect requests with `page.on("request")`). (9) Fit at 320x640 (a second `test.describe` with that viewport): no element of the open phone panel has a bounding rect right edge beyond `window.innerWidth` (compare rects; html and body clip overflow, as `mobile-fit.spec.ts` explains). (10) Hermetic: across all cases no request leaves for the live Supabase host or any non-local host except the asserted absence in case 8.

Generous timeouts (the shared machine is saturated): per-test 120 s and `expect` 20 s where the neighbouring specs use them. Run in a private snapshot with a unique port in 3590 to 3599, `NEXT_TELEMETRY_DISABLED=1`, `nice -n 10`, as in the snapshot recipe of `/tmp/swc-auth/facts.md` section 5; never in the shared tree and never on ports 3468 or 3470 to 3481 (the fake Supabase port 3481 belongs to the config). The Turnstile site key is deliberately not set in the e2e build, so the widget path is covered by the Task 4 vitest and by the device check below.</action>
  <verify>
    <automated>NEXT_TELEMETRY_DISABLED=1 nice -n 10 npx playwright test e2e/auth-phone.spec.ts --timeout=120000 (in the private snapshot; record the run command and timings in the SUMMARY)</automated>
  </verify>
  <done>The spec passes at 390x844 and 320x640 against the fake Supabase for the happy path, resend cooldown, rate limited, provider disabled, bad numbers, lock after five wrong codes and a hermetic run, and e2e/login.spec.ts from phase 53 still passes for the phone baseline.</done>
</task>

<task type="auto">
  <name>Task 9: Decision record and operator page</name>
  <files>docs/auth/sms-decision.md, docs/auth/sms.md</files>
  <action>Create `docs/auth/` files (the directory does not exist yet; phase 53 or 55 may create it first, so create it only if absent and do not touch `docs/auth/wallets.md` or the phase 57 index). `docs/auth/sms-decision.md`, dated 2026-10-28, written from `/tmp/swc-auth/recon-rc.md` and the CONTEXT evidence, in this order: the question as the owner asked it (a free way to text with Spectrum Web Co as the sender, working on mobile); the short honest answer (no free production SMS path; the only zero-per-message routes are non-SMS; the sender name costs effort, not money); what is wrong today (provider toggle off, `SEND_SMS_HOOK_SECRET` and `TWILIO_*` absent, with the confirmed root cause and its source); the ACMA SMS Sender ID Register facts with the second-hand caveat (in force 1 July 2026; alphanumeric only; unregistered shows Unverified, labelled not blocked; the format rules; 11-character limit so `SpectrumWeb` fits and `Spectrum Web Co` does not; the .co domain does not satisfy the AU-domain route; trading name is not a registered business name; ABN, ABR authorised contact and myID prerequisites; registration is per provider; lead times as quoted by each provider); the options matrix from RC with list prices, free tiers and restrictions, every figure cited to its source with the "unknown" cells left unknown (Telnyx and Vonage official AU rates, Plivo's custom sender plan, AWS and Vonage official pages, Mobile Message API use of the free credits, Turnstile on old browsers), no AUD conversion; the recommendation (Mobile Message for sign-in codes with sender `SpectrumWeb`, Twilio's number kept for meeting texts, numeric fallback from the provider's dedicated number or the existing Twilio number) and why meeting texts and sign-in codes use separate senders (replies); the ordered owner steps exactly as in CONTEXT D-12 with variable names only and the bold warning not to enable the Phone provider before the hook secret and sender env are live; Supabase rate-limit and CAPTCHA settings including the shared-project warning; Twilio geo permissions, usage trigger and pumping protection; cost drivers (price per text, number rental, abuse volume at 30 per hour project-wide: worst case 720 texts a day), risks (text-bombing, the project-wide limit locking out real users, an Unverified label, a provider outage, CAPTCHA breaking the other apps on the shared project, the Phone provider toggle order, an old phone that cannot run Turnstile) and the cost-free alternatives as decision inputs only (Google, X, wallets, email once the 2 per hour limit is raised, Telegram OIDC, passkeys, TOTP as MFA only; nothing implemented). Names of variables only, no values, no secrets.

`docs/auth/sms.md`: the operator page for what is built: the request path (browser `signInWithOtp` -> Supabase -> Send SMS hook -> sender), the files and their roles, the env names and what each does (`AUTH_SMS_SENDER`, `TWILIO_*`, `SEND_SMS_HOOK_SECRET`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` inlined at build time), the constants and where they must stay in step (6 digits, 300 s, 60 s, five attempts), the country allow-list and how widening it is a decision, how the client cooldown is derived (message parse, 60 s default) and why, the log line shape and what it never contains, how to read `auth sms hook` lines in Vercel, a "what to check when it does not work" list keyed by the distinct codes (`sms_unavailable`, `rate_limited`, `otp_expired`, `otp_invalid`, `captcha_failed`), and the pending-user device checklist from CONTEXT. Link to the decision record; do not restate prices there.</action>
  <verify>
    <automated>rg -n "TWILIO_AUTH_TOKEN=|AUTH_SMS_SENDER=|SEND_SMS_HOOK_SECRET=|whsec_|sk_live|ACtest|eyJ" docs/auth/sms-decision.md docs/auth/sms.md || echo "no secret-looking values"</automated>
    <automated>rg -n "2026-10-28|SpectrumWeb|Spectrum Web Co|AUTH_SMS_SENDER|external_phone_enabled|ACMA" docs/auth/sms-decision.md</automated>
  </verify>
  <done>The decision record is dated, sourced and honest with unknowns stated, the owner steps are ordered with names only, and the operator page matches the code that shipped.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Visitor input -> phone panel | Untrusted phone numbers and codes (paste, autofill, unicode lookalikes) |
| Browser -> Supabase Auth | Anonymous `signInWithOtp` / `verifyOtp`; Supabase rate limits and optional CAPTCHA apply |
| Supabase Auth -> Send SMS hook | Signed Standard Webhooks request carrying the user's phone and the one-time code |
| Hook -> SMS provider | Server-side credentials; spends money per message |
| Logs -> operators | Vercel logs must not become a store of numbers or codes |
| Third-party script -> page | Cloudflare Turnstile loaded lazily from its own origin |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-56-01 | Spoofing | Send SMS hook | high | mitigate | `verifyWebhook` with `SEND_SMS_HOOK_SECRET` runs first; a missing or wrong secret is 401 and nothing is sent; test covers a forged signature |
| T-56-02 | Denial of service / cost | SMS pumping, text-bombing | high | mitigate | Country allow-list (Australia only) in the hook and the client; code and number shape checks; Supabase limits (lower the project-wide SMS limit to about 10 per hour, owner step); optional Turnstile; provider-side spend controls documented; per-number and per-IP caps deferred with the reason |
| T-56-03 | Information disclosure | Hook logs | high | mitigate | One `authLog` line per outcome, masked number in `note`, never the code, the full number or the user id; a test scans all console output |
| T-56-04 | Information disclosure | Phone number in the client | medium | mitigate | Number held in memory only, never in the URL, `auth.flow.v1`, telemetry events or logs; masked on screen |
| T-56-05 | Spoofing | Brand sender "Unverified" | medium | accept | An unregistered alphanumeric sender is labelled by carriers; documented in the decision record, numeric fallback sender offered |
| T-56-06 | Tampering | Alphanumeric sender sent as `+Name` | medium | mitigate | `sendSms` sends a non-numeric From unchanged; test pins it |
| T-56-07 | Elevation of privilege | Meeting-text consent path using an alphanumeric sender | medium | mitigate | `smsConfig()` unchanged; the sign-in sender lives in `authSmsConfig()` only; the existing refusal test and `lib/meetings.ts` guard stay green |
| T-56-08 | Denial of service | Brute-forcing the 6-digit code | medium | mitigate | Supabase per-IP `/verify` limit (30 per 5 minutes) is the server control; the client attempts counter and lock is UX only and documented as such |
| T-56-09 | Tampering | Third-party Turnstile script | low | mitigate | Exact Cloudflare URL, loaded only when a site key exists and the panel is open, no copy of the script, bounded wait; there is no CSP to relax today |
| T-56-10 | Denial of service | Hook timeout inside the 5 s budget | low | mitigate | Provider call aborted at 3500 ms; a failure returns 502 and no OTP is stored (user retries); cold-start fit is a stated hypothesis |
| T-56-11 | Information disclosure | Secrets in docs | medium | mitigate | Names only; the Task 9 `rg` check for secret-looking strings |
| T-56-12 | Repudiation | Hook outcomes without a reference | low | mitigate | `authLog` carries `ref` and status per outcome; the client failure carries the same reference id shown in Support details (phase 57) |
</threat_model>

<verification>
Run once after the tasks land and after phase 53 (the first two commands may run any time in the shared tree for these files only):
- `npx vitest run lib/auth/sms lib/sms.test.ts app/api/auth/sms-hook/route.test.ts --testTimeout=120000`
- `npx tsc --noEmit -p .` filtered to the files in `files_modified` (other agents edit other files concurrently; ignore errors elsewhere)
- `rg -n "auMobile" components/auth lib/auth app/api/auth/sms-hook` shows only `lib/auth/sms/phone.ts` importing it (the client and hook share `normalizePhone`)
- `rg -n "smsConfig\(" app/api/auth components/auth` returns nothing (the hook uses `authSmsConfig`); `rg -n "smsConfig\(" lib/meetings.ts` is unchanged (meeting texts keep `smsConfig`)
- `rg -n "console\.(log|info|warn|error)" app/api/auth/sms-hook/route.ts` returns nothing
- A private-snapshot Playwright run of `e2e/auth-phone.spec.ts` and `e2e/login.spec.ts` (run command and timings recorded in the SUMMARY)

Not run in this plan and recorded as gaps in the SUMMARY: the full vitest suite, lint and the build (owned by the orchestrator after phase 57); `lib/env-example.test.ts` fails until phase 57 (or the orchestrator) adds `AUTH_SMS_SENDER` and, if phase 53 did not, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` to `.env.example`.

Pending-owner (not claimable by code): choosing the provider, the sender registration, the Vercel env and hook secret, enabling the Phone provider, the rate-limit and CAPTCHA settings and Twilio controls (CONTEXT D-12); a real code delivered to an Australian handset.
Pending-user device checks: autofill and WebOTP on the owner's fairly old phone, numeric keypad and no-zoom focus, paste with spaces, resend cooldown, 320 px layout (CONTEXT).

The SUMMARY records: the files built, the commands run with results, decisions the plan left open (exact copy, mask and option details), CORE-DELTA items (`note` field in `authLog`, `.env.example` names, docs index links, any missing fake-Supabase control), and anything not done and why.
</verification>

<success_criteria>
ASM-01 through ASM-06 are met in code and documentation. The phone and code flow meets the mobile ergonomics bar with one shared normalizer behind a typed Australia-only allow-list; every Supabase phone failure maps to a distinct code with an action and an unconfigured text option is a disabled Soon key that never leads to a dead end; sign-in codes use `AUTH_SMS_SENDER` (falling back to `TWILIO_FROM`) apart from the meeting-text number, and the hook enforces the allow-list, the number and code shape and logs a masked number and never the code; CAPTCHA is wired and dark behind `NEXT_PUBLIC_TURNSTILE_SITE_KEY` with no new dependency; the dated decision record answers the free-SMS and sender-name question honestly; vitest covers normalization, the state machine, error mapping, captcha loading, sender selection and the hook, and Playwright at 390x844 covers the happy path, resend cooldown, rate limited and provider disabled. No provider is wired, nothing is spent, and real delivery plus device checks are listed as pending.
</success_criteria>

<output>
Create `.planning/phases/aimee-56-text-signin-readiness/aimee-56-01-SUMMARY.md` when done
</output>
