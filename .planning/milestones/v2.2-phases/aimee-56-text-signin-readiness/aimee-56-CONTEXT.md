# Phase 56: Text Sign-in Readiness - Context

**Gathered:** 2026-10-28
**Status:** Ready for planning (plan aimee-56-01); depends on phase 53 (core contract, fake Supabase harness)
**Mode:** Curated by the orchestrator from the owner's request, a read-only live probe of the hosted Supabase and Vercel configuration, and the research report RC (`/tmp/swc-auth/recon-rc.md`). Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that ships or from an orchestrator decision.

<domain>
## Phase Boundary

Owner request (2026-10-28): text sign-in "isn't configured"; the owner wants a free way to text with Spectrum Web Co as the sender, and every sign-in method working on a mobile phone, including a fairly old one, with logins still saved in Supabase.

Deliver the "Text me a code" method as a finished, safe, honest, DARK feature: a mobile-grade phone and code flow, a sign-in-code sender configured apart from the meeting-text number, an abuse-aware Send SMS hook, a CAPTCHA hook-up that stays off until a site key exists, and a dated decision record that answers the free-SMS and sender-name question. Close ASM-01 through ASM-06.

In scope:
- the phone panel and its parts (`components/auth/phone/*`, `phone.css`), the lane modules `lib/auth/sms/*` and their tests;
- `lib/sms.ts` (a new `authSmsConfig()`, a sender-aware `From`, an optional provider timeout) and the Send SMS hook route with its tests;
- `docs/auth/sms-decision.md` and `docs/auth/sms.md`;
- `e2e/auth-phone.spec.ts` against the fake Supabase of phase 53.

Out of scope (and why):
- Wiring a provider, buying a number, registering a sender ID, enabling the Phone provider or any other hosted write (Supabase, Vercel, Convex, GitHub): the phase type is Code, nothing is spent, real delivery stays a recorded gap until the owner chooses a provider and supplies credentials (D-05).
- A second provider adapter (Mobile Message): D-E of the orchestrator bundle; the sender code exists in git history (commit ff9a4a0) and is revived only if the owner picks it.
- International numbers: Australia only by default (D-02); the allow-list is data, widening it is an owner decision with fraud controls (see the decision record).
- Per-number and per-IP hook caps backed by a store (Convex table or Supabase table): they need a new store and a design the owner has not asked for; documented as a recommended control and deferred.
- `.env.example`, `AUTH-SETUP.md`, `README.md`, `docs/auth` index, `lib/members.ts`, `lib/auth/core/*`, `components/auth/{SignIn,AuthKeys,AuthStatus}.tsx`, `app/members.css`, `app/globals.css`, `lib/content.ts`, `package.json`: other phases own them; this phase records needs under CORE-DELTA (D-13).
- `app/api/sms/inbound`, `convex/lib/sms.ts`, meeting-text senders: unchanged (D-06).

</domain>

<decisions>
## Implementation Decisions

### Evidence base (read before the decisions)

Live facts (read-only, Management API and Vercel, 2026-10-28; no hosted write was made):
- Supabase project `xpfoidcvbwmpbwodjvqb` ("ClippyOS") is SHARED with other apps. Phone auth: `external_phone_enabled` is FALSE while `hook_send_sms_enabled` is TRUE (hook URI `https://www.spectrumweb.co/api/auth/sms-hook`). GoTrue answers `phone_provider_disabled` ("Unsupported phone provider") to `signInWithOtp({ phone })` whenever the provider toggle is off, hook or not (GoTrue `internal/api/otp.go` on master, fetched 2026-10-28). With the toggle on and the hook enabled, GoTrue calls the hook and ignores `sms_provider`. This is the confirmed root cause of "isn't configured". Hosted Supabase may lag master [INFERENCE]; the toggle requirement also matches AUTH-SETUP.md section 4.
- `rate_limit_sms_sent` is 30 per hour, project-wide, not per user (Supabase rate-limits doc). Per user, 60 s between OTPs; `/otp` and `/verify` each 30 per 5 minutes per IP. `rate_limit_email_sent` is 2 per hour (project-wide; cripples email fallbacks, owned by phase 57 documentation). Captcha is OFF, provider selected hCaptcha. The captcha toggle is project-wide on the shared project and would break every other app that calls `/otp`, `/signup` or password login without a token.
- Vercel production env names only: `SEND_EMAIL_HOOK_SECRET`, `RESEND_*`, `EMAIL_FROM`, `GOOGLE_CLIENT_ID/SECRET`, `SUPABASE_*`, `CONVEX_*`. There is NO `TWILIO_*` and NO `SEND_SMS_HOOK_SECRET`: the hook cannot send or even verify a signature today.
- The Send SMS hook (docs plus GoTrue master): success is 200, 202 or 204 (for 200/202 Auth needs `Content-Type: application/json`, which `Response.json({})` sets). The hook runner turns a 400 or 401 from our route into a 500 "Invalid payload sent to hook", so a message we return on a refusal is NEVER shown to the user; every user-visible refusal must be decided client-side. Retries only on 429/503 with a non-empty `retry-after`. The whole invocation has a 5 s budget; if the hook fails no OTP is stored. `webhook-id` is a fresh UUID per attempt, so it is not a stable idempotency key; `metadata.uuid` is set once per invocation (master `v0hooks.go`; hosted availability [INFERENCE]).

Repo facts (read from the working tree on this branch, which is cut from origin/main 914669a):
- The phone flow lives inside `components/auth/SignIn.tsx` (385 lines): `sendCode` calls `signInWithOtp({ phone })` and `verifyCode` calls `verifyOtp({ phone, token, type: "sms" })`; the code field is `maxLength={10}` with no paste handling, no resend, no expiry, no attempt count, no masked number; every Supabase error collapses into `auth.states.failed` or `auth.states.unavailable` through a message regex (`unavailable()`); there are zero tests. Phase 53 moves this behaviour unchanged into `components/auth/phone/PhonePanel.tsx`, which this phase owns afterwards.
- `lib/phone.ts` is `auMobile(input)`: accepts `04xx`, `+614xx`, `614xx` and `0061`-less forms and returns digits WITHOUT a plus (`61412345678`) or null.
- `lib/sms.ts`: `smsConfig(env)` requires `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and a `TWILIO_FROM` that `auMobile` accepts, so an alphanumeric `TWILIO_FROM` returns null (pinned by `lib/sms.test.ts`: "needs the account, token and an Australian mobile sender"); `lib/meetings.ts:399` repeats the refusal in `sendOptinText` because a double opt-in needs YES/STOP replies. `sendSms()` builds `From` as `+<sender>` unless it already starts with `+`, which would corrupt an alphanumeric sender (`+SpectrumWeb`); it aborts the provider call at 4500 ms and sends `webhook-id` as an `idempotency-key` header that Twilio does not document for the Messages API (inert). `smsText(otp)` already reads `<otp> is your Spectrum Web Co sign-in code. It expires in 5 minutes. Never share it.` plus the WebOTP last line `@www.spectrumweb.co #<otp>`; `SMS_CODE_MINUTES = 5`.
- `app/api/auth/sms-hook/route.ts` (43 lines): verifies the Standard Webhooks signature, requires `/^\d{4,10}$/`, requires `auMobile`, calls `smsConfig()`, logs with `console.error` objects that carry no number and no code. `route.test.ts` stubs `TWILIO_*` and asserts the `idempotency-key` header equals `webhook-id` and the "Australian mobile" message.
- `lib/auth-methods.ts` (replaced by `lib/auth/core/methods.ts` in phase 53) reports `phone` from Supabase settings; `.auth*` styling lives in `app/members.css`; `.field__input` is already 16 px with a 50 px minimum height in `app/globals.css`; `components/seo/*` shows the precedent for a component-local CSS import (`import "./seo.css"`); there is no Content-Security-Policy anywhere in `next.config.*`, `proxy.ts` or `app/layout.tsx` (searched 2026-10-28), so a third-party script needs no allow-list change today.
- `supabase-js` auth-js 2.117.2: `signInWithOtp({ phone, options: { captchaToken, channel } })` and `verifyOtp({ phone, token, type: "sms", options: { captchaToken } })` exist; `AuthApiError` carries only `message`, `status` and `code` (no response headers: no `Retry-After`). Codes relevant here (from `error-codes.d.ts`): `phone_provider_disabled`, `sms_send_failed`, `over_sms_send_rate_limit`, `over_request_rate_limit`, `otp_expired`, `otp_disabled`, `captcha_failed`, `validation_failed`, `phone_exists`, `phone_not_confirmed`, `signup_disabled`.
- Next.js 16.3.6 (`node_modules/next/dist/docs/01-app/02-guides/environment-variables.md`): `NEXT_PUBLIC_*` values are inlined at build time only where the literal `process.env.NEXT_PUBLIC_NAME` appears; a dynamic lookup is not inlined and a later change needs a rebuild.
- `lib/env-example.test.ts` fails when a name read as `process.env.NAME` or `env.NAME` under `lib app components` is missing from `.env.example`, and `.env.example` may carry values only for three documented non-secret names. `.env.example` belongs to phase 57 (D-13), so this phase hands the names over rather than editing it.

Research conclusions (RC report, checked 2026-10-28; ACMA text is second-hand because acma.gov.au timed out from the research host):
- No production SMS channel is genuinely free. The cheapest honest option is Mobile Message at about 1.6 c (first pack of at least 500 credits within 30 days of signup, list price) then 3 to 4 c per text; Twilio is about US$0.0515 per AU segment plus US$8.25 per month for a number; the Twilio trial (100 SMS, 30 days, up to 5 verified recipients, Twilio-supplied templates only) cannot send real sign-in codes. The only zero-per-message paths are non-SMS: Google, X, wallets, Telegram OIDC, passkeys (beta) and TOTP (MFA only).
- The ACMA SMS Sender ID Register has been in force since 1 July 2026 for alphanumeric sender IDs to AU mobiles: unregistered IDs show as "Unverified" in a shared thread (labelled, not blocked); numeric senders are outside the scheme. Format: 2 to 11 printable ASCII characters, not all digits, no leading or trailing space or underscore, not the word "unverified"; the ID must match the company name, registered business name, trademark or domain, and Mobile Message narrows the domain route to an AU (.au) domain (spectrumweb.co is a `.co` domain, so do not rely on it); trading names are not registered business names (AWS, MessageMedia). An ABN holder registers through a participating provider and confirms in ACMA Assist with myID at Standard strength or higher. Lead time quoted: about 2 weeks (Twilio, AWS), 2 to 3 business days (Sinch), up to about 14 business days (Textmagic). "Spectrum Web Co" is 15 characters and cannot be a sender ID; `SpectrumWeb` is exactly 11 and fits; the body text keeps the full name. The repo does not state the entity type or ABN: an owner prerequisite.
- Spend and abuse: the hook refuses non-AU numbers (removes international pumping); the remaining risk is AU text-bombing that burns the budget and the project-wide 30 per hour limit (worst case about 720 texts a day, about A$29 a day at 4 c; lowering the limit to about 10 per hour tightens it). Twilio has no hard spend cap (a usage trigger that suspends the account is the control); Mobile Message is prepaid, so the balance is the cap. Supabase CAPTCHA (hCaptcha or Cloudflare Turnstile) is applied by GoTrue to `/otp` for phone and email; `/verify` is not captcha-gated.

### Scope and ownership

- **D-01 [orchestrator]:** Build the text method DARK, per the orchestrator bundle D-E. The key stays disabled with the visible "Soon" chip while `methods.phone` is false (phase 53 behaviour, owned by `AuthKeys.tsx`; this phase does not touch it and adds no tappable-but-off key or placeholder panel). The user-visible explanation is therefore two things, and no third: the "Soon" chip, and the `sms_unavailable` message in the status region when Supabase says phone is on but sending fails at runtime (`phone_provider_disabled`, `sms_send_failed`, `otp_disabled`). Neither state is a dead end because the status message always carries an `other_method` action. Rejected: an `aria-disabled` tappable key that opens an explanation panel (orchestrator decision 2026-10-28: AuthKeys keeps unavailable methods as disabled keys). Residual gap against the ASM-02 word "explanation": the Soon chip has no accessible description of its reason; recorded in the deferred list as a phase 57 polish item, not built here.

- **D-02 [orchestrator]:** Country handling is an explicit typed allow-list in `lib/auth/sms/phone.ts`: `SMS_COUNTRIES` (data: iso, dial code, a national-number matcher, an example) and `SMS_ALLOWED_COUNTRIES = ["AU"]`. `normalizePhone(input, allowed)` returns `{ ok: true, e164, digits, country }` or `{ ok: false, code: "invalid_phone" | "country_unsupported" }`. It REUSES `auMobile` from `lib/phone.ts` for the Australian branch (one matcher, no copy); `lib/phone.ts` is not modified. An input with an explicit `+` or `00` prefix that is E.164-shaped (8 to 15 digits) but not an allowed country is `country_unsupported`; everything else that does not match is `invalid_phone`. Rationale: fraud control (international premium-range pumping) and cost; the client and the hook share one function so they cannot disagree. Rejected: a libphonenumber dependency (large, and the allow-list is one country); keeping a regex in the hook only (the 400 never reaches the user, see the evidence).

- **D-03 [orchestrator]:** A separate sign-in-code sender. `authSmsConfig(env)` in `lib/sms.ts` reads `AUTH_SMS_SENDER` and falls back to `TWILIO_FROM`, and returns `{ accountSid, authToken, sender, kind }` with `kind` `"numeric"` (E.164 digits, an Australian local form is normalised through `auMobile`) or `"alphanumeric"` (2 to 11 printable ASCII characters, not all digits, no leading or trailing space or underscore, not "unverified" in any case), or null. `smsConfig()` is unchanged, so meeting texts keep refusing an alphanumeric sender (D-06). `sendSms` gains two backward-compatible behaviours: the `From` value is passed as is when the sender is not numeric (no `+` prefix), and an optional trailing timeout argument (default 4500 ms, unchanged for every existing caller). Rationale: a double opt-in needs replies, a sign-in code does not, and an alphanumeric ID such as `SpectrumWeb` is the only way to show a Spectrum Web Co-style sender (it fits 11 characters; the body keeps the full name). Rejected: changing `smsConfig()` to accept alphanumerics (would let consent texts go out from a sender that cannot receive YES/STOP; the existing test and `lib/meetings.ts:399` guard against exactly that); a second provider adapter now (D-05).

- **D-04 [orchestrator]:** The hook is hardened in place. Order: verify the signature (401) then parse then validate the code shape (exactly `SMS_OTP_LENGTH` = 6 digits, the length the documented dashboard step pins) then `normalizePhone` against `SMS_ALLOWED_COUNTRIES` (400 on refusal) then `authSmsConfig()` (500 on missing) then send with a 3500 ms provider timeout (the Supabase hook budget is 5 s; the previous 4500 ms abort left no room for a cold start to answer with our own error) and the idempotency key from `metadata.uuid` when it is a short string (not `webhook-id`, which changes per retry). Every outcome is logged through `authLog` as a single redacted line with a masked number in the `note` field (the format `+61 4** *** 678`: country code, first national digit, last three digits) and NEVER the code, the full number or the user id; the route stops calling `console.error` directly. The 400 messages stay for direct callers and tests but are not user-facing (D-01 evidence). Rejected: per-number and per-IP caps in the hook now (needs a store; deferred, see below); returning 4xx for a provider outage (the runner maps it to 500 anyway, a 502 keeps the log honest).

- **D-05 [orchestrator]:** No provider is wired and nothing is spent (phase Type). The decision record (D-11) recommends Mobile Message for sign-in codes with sender `SpectrumWeb` and keeps Twilio's number for meeting texts, with a numeric fallback; the owner picks. Until a provider and credentials exist the Phone provider stays OFF in Supabase and the key reads "Soon". Real delivery to a phone is a recorded gap (pending-owner).

- **D-06 [orchestrator]:** Meeting texts, `smsConfig()`, `app/api/sms/inbound`, `convex/lib/sms.ts` and `lib/meetings.ts` are untouched. Convex stays server-side and unchanged (bundle D-B).

### Phone and code experience

- **D-07 [assumption]:** Mobile ergonomics bar, one reducer, no framework: a pure state machine in `lib/auth/sms/otp.ts` (injected clock; states `entry`, `sending`, `code`, `verifying`, `done`) with constants `SMS_OTP_LENGTH` 6, `SMS_OTP_EXPIRY_SECONDS` 300, `SMS_RESEND_SECONDS` 60 and `SMS_MAX_ATTEMPTS` 5. The 300 and the 60 are the live config (OTP expiry 300 s, per-user 60 s between OTPs) and the repo's server copy ("expires in 5 minutes"); a test asserts `SMS_OTP_EXPIRY_SECONDS === SMS_CODE_MINUTES * 60` so the two cannot drift (the client module does not import `lib/sms.ts`, which pulls `node:crypto`). The attempts counter is UX only (the server limit is Supabase's per-IP `/verify` limit): after five wrong codes the field locks and the user is offered a new code (`otp_attempts_exceeded`, a local code). Paste and autofill strip every non-digit and cut to six (`normalizeCode`), and the Verify button stays the only submit (no auto-submit on the sixth digit: the phase 53 baseline e2e fills the code then taps Verify, and an auto-submit would race that tap; rejected for that reason and to avoid an accidental double verify). The tel input is 16 px with `autocomplete="tel"`, `inputmode="tel"`; the code input has `inputmode="numeric"` and `autocomplete="one-time-code"`; the number is shown masked on the code step with an "edit number" action that also cancels any WebOTP request. WebOTP (`navigator.credentials.get({ otp: { transport: ["sms"] } })`, fed by the `@www.spectrumweb.co #code` last line `smsText` already carries) is a feature-detected extra, aborted on unmount, edit and expiry; it is never required. A consent notice sits under the phone field (message and data rates, code only, link to the privacy page).

- **D-08 [assumption]:** Resend cooldown from the server. auth-js does not expose `Retry-After`, so the cooldown is parsed from the rate-limit error message (GoTrue words it "For security purposes, you can only request this after N seconds" [INFERENCE: wording recalled from GoTrue source, not re-fetched; the parser is a best-effort pattern with a clamp of 1 to 3600 s, and the fallback is the 60 s default that equals the per-user Supabase limit]). The test fixes the parser's behaviour on that shape and on a message without a number. Orchestrator decision 2026-10-28: parsing with a 60 s default is accepted. Rejected: a server proxy route to read the header (adds a hop and an IP-visible attack surface for no gain, the 60 s default is correct for the live config).

- **D-09 [orchestrator]:** Error mapping (ASM-02). `lib/auth/sms/errors.ts` owns the `supabaseCodes` map used by `lib/auth/core/errors.ts`: `phone_provider_disabled`, `sms_send_failed`, `otp_disabled` -> `sms_unavailable`; `over_sms_send_rate_limit`, `over_request_rate_limit` (and HTTP 429) -> common `rate_limited` with `retryAfterSeconds`; `otp_expired` -> `otp_expired`; `captcha_failed` -> `captcha_failed`; `validation_failed` -> `invalid_phone` on send and `otp_invalid` on verify; a 403 or 400 on verify without a better code -> `otp_invalid`; network and timeout reuse the common codes through core `fromSupabaseError`. The initial lane codes (`invalid_phone`, `country_unsupported`, `otp_expired`, `otp_invalid`, `otp_attempts_exceeded`, `sms_unavailable`, `captcha_failed`) were created by phase 53; this phase owns and may amend them. Messages are Spectrum Web Co copy in the tone of `lib/content.ts` `auth` (short, plain, an action each), never a message-regex like the old `unavailable()`.

- **D-10 [orchestrator]:** CAPTCHA is wired but dark. When `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set, `TurnstileWidget.tsx` lazily loads `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` only when the phone panel opens, renders explicitly (documented `turnstile.render`, `callback`, `error-callback`, `expired-callback`, `reset`, `remove`; Cloudflare "Embed the widget", last updated 2026-06-17), and passes the token as `options.captchaToken` to `signInWithOtp`; it resets after every send attempt (a token is single use). No npm dependency (Supabase's guide suggests `@marsidev/react-turnstile`; rejected: a dependency for one script tag, and this phase may not edit `package.json`). The key must be referenced as the literal `process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY` in client code or Next will not inline it (Next environment-variables guide); `methods.captcha` from phase 53 is the server-side hint for rendering the widget and the literal read is the source of the key. The Supabase side (CAPTCHA toggle, secret) is NOT turned on by this phase and must not be turned on before the other apps on the shared project are checked (project-wide toggle). CAPTCHA token on `verifyOtp` is not sent (`/verify` is not captcha-gated).

### Decision record and owner steps

- **D-11 [orchestrator]:** `docs/auth/sms-decision.md` is a dated record (2026-10-28) written from RC: the question as asked, the honest answer (no free production path), the options matrix with list prices and their sources and the unknowns stated as unknown (Telnyx and Vonage official AU rates not published in the research, Plivo's custom-sender plan claim unverified, ACMA text second-hand, Mobile Message free credits untested through the API), the ACMA register facts above, the recommendation (D-05), the ordered owner steps, cost drivers, risks and the cost-free non-SMS alternatives as decision inputs only. No invented price; AUD conversions not made. `docs/auth/sms.md` is the operator page: how the hook, `authSmsConfig`, the env names and the client flow fit together and what to check.

- **D-12 [orchestrator]:** Owner and user actions this phase needs (exact dashboard steps; values are never written down). Order matters: the Phone provider must be enabled only AFTER the hook secret and sender env are live, otherwise every request returns a 500 to the visitor.
  1. Confirm the prerequisites for an alphanumeric sender: an ABN, the ABR authorised contact, a myID at Standard strength, and a registered business name or company name "Spectrum Web Co" (not only a trading name). Without them use a numeric sender.
  2. Choose the provider (recommended: Mobile Message; alternative: keep Twilio and upgrade the account). Mobile Message: sign up, buy the first pack within 30 days of signup, request sender ID `SpectrumWeb` under Settings -> Sender IDs (the provider lodges it with ACMA; confirm the emailed request in ACMA Assist), add a dedicated number as the fallback sender, create an API key under Settings -> API. Choosing Mobile Message needs a follow-up code phase (the adapter is not built here, D-05).
  3. Vercel (Production) env names: `AUTH_SMS_SENDER` (`SpectrumWeb` or a number), `SEND_SMS_HOOK_SECRET`, and the provider credentials (today `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, with `TWILIO_FROM` kept for meeting texts; Mobile Message would add `MOBILE_MESSAGE_API_USERNAME` and `MOBILE_MESSAGE_API_PASSWORD`). Redeploy.
  4. Supabase Dashboard -> Authentication -> Hooks -> Send SMS hook: HTTPS, `https://www.spectrumweb.co/api/auth/sms-hook`, generate the secret, store it as `SEND_SMS_HOOK_SECRET`.
  5. Authentication -> Sign In / Providers -> Phone: Enable (this sets `external_phone_enabled`), SMS OTP expiry 300 seconds, OTP length 6 (the hook and the client assume 6 and 300).
  6. Authentication -> Rate Limits: lower the SMS limit to about 10 per hour (the live value is 30, project-wide), raise the email limit well above 2 per hour.
  7. Twilio, if Twilio sends the codes: keep Geo Permissions on Australia only, create a usage trigger with a webhook that suspends the account (Twilio has no hard spend cap), review the paid SMS pumping protection option before enabling it.
  8. Optional CAPTCHA: create a Turnstile widget in Cloudflare, set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in Vercel and rebuild (it is inlined at build time), then enable CAPTCHA protection in Supabase (Authentication -> Protection) ONLY after agreeing it with the other apps that share the project.
  9. Test from a real Australian phone (pending-user, below).

### Pending-user device checks (not claimed by this phase)

- Receive a real code on an Australian handset from the chosen sender and see the sender name rendered (alphanumeric shows "Unverified" until the register entry is confirmed).
- One-time-code autofill from the keyboard suggestion on iOS Safari and Android Chrome, and WebOTP on Android Chrome, on the owner's fairly old phone (model, OS and browser unknown).
- Numeric keypad, 16 px no-zoom focus, paste of a code containing spaces or a dash, resend cooldown, and the layout at 320 px on a real device.

### Root-cause note (confirmed versus hypothesis)

- CONFIRMED (source and live config): "isn't configured" is `external_phone_enabled = false` (GoTrue refuses before the hook runs) plus a missing `SEND_SMS_HOOK_SECRET` and missing `TWILIO_*` in Vercel production (the hook cannot verify a signature or send). Fixing it is owner configuration, not code.
- CONFIRMED (source): the hook's user-facing 400 message is never shown (hook runner maps it to 500), so the Australian-only refusal must live in the client; `sendSms` would corrupt an alphanumeric sender (`+SpectrumWeb`); `webhook-id` is not a stable idempotency key.
- HYPOTHESIS, not reproduced (no phone and no real send): that the 3500 ms timeout is enough for a cold start inside the 5 s budget (RC recommendation; unmeasured); that hosted GoTrue exposes `metadata.uuid` and shares master's behaviour; that the GoTrue rate-limit message keeps the "after N seconds" shape (D-08); that Mobile Message's 50 free credits work through the API; that Turnstile works on the owner's old phone's browser (its minimum browser support was not researched [INFERENCE]; the widget failing falls back to a clear error and the method stays optional).

### Claude's Discretion

Exact copy of the messages, the masked-number rendering details, the inline styling of the panel inside the existing `.auth__panel`, the ordering of reducer events, and the fake-Supabase control calls used by the Playwright spec.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/phone.ts` `auMobile`: the Australian matcher the new normalizer wraps.
- `lib/sms.ts`: `smsText`, `SMS_CODE_MINUTES`, `sendSms`, `smsConfig` (kept) and the `SmsResult` type.
- `lib/webhook.ts` `verifyWebhook`: Standard Webhooks verification the hook already uses.
- `lib/auth/core/*` (phase 53): `AuthFailure`, `failure()`, `describe()`, `fromSupabaseError`, `authLog` (with `note`), `reportAuthEvent`, `use-auth-flow`, `pending`, `environment`.
- `lib/auth/sms/{codes,messages}.ts` (phase 53 created, this phase owns): the initial seven codes and their messages.
- `components/auth/phone/PhonePanel.tsx` (phase 53 moved the behaviour here unchanged), `components/auth/AuthStatus.tsx` (the one live region).
- `.field`, `.field__input` (16 px, 50 px), `.btn`, `.btn--primary`, `.btn--secondary`, `.auth__panel`, `.auth__code`, `.auth__hint` in `app/globals.css` and `app/members.css`.
- `e2e/support/fake-supabase.mjs`, `e2e/support/login.ts`, the second Playwright web server and `e2e/login.spec.ts` (phase 53), and `e2e/mobile-fit.spec.ts` as the viewport-spec model.
- `components/seo/Breadcrumbs.tsx` as the precedent for a component-local CSS import.

### Integration Points
- `SignIn.tsx` mounts `PhonePanel` when the Text key is open and passes the shared flow; the exact props are whatever phase 53 landed (read them, keep them; any needed change goes under CORE-DELTA).
- `lib/auth/core/errors.ts` composes `authMessages` and the Supabase code table from `lib/auth/sms/messages.ts` and `lib/auth/sms/codes.ts` (`supabaseCodes`); this phase amends those two files only.
- The Supabase Send SMS hook calls `app/api/auth/sms-hook`; `proxy.ts` does not touch it (its matcher lists `/login`, `/auth/:path*`, `/account`, `/guides` and `/api/account` only).
- `lib/env-example.test.ts` reads `AUTH_SMS_SENDER` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` once this phase lands: see D-13.

### CORE-DELTA (needs from files this phase does not own)
- **D-13 [orchestrator]:** `.env.example` (phase 57) must gain blank lines for `AUTH_SMS_SENDER` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (the second may already come from phase 53 `methods.ts`); until then `lib/env-example.test.ts` fails and the orchestrator adds the lines before the full-suite run. `AUTH-SETUP.md` section 4 and the `docs/auth` index (phase 57) must point at `docs/auth/sms.md` and `docs/auth/sms-decision.md`. `lib/auth/core/log.ts` must accept the `note` field (decided 2026-10-28); the masked number goes there.

</code_context>

<specifics>
## Specific Ideas

- Masked display and log form: `+61 4** *** 678`.
- Constants: code length 6, expiry 300 s, resend 60 s, five wrong-code attempts (UX), provider timeout 3500 ms in the hook, 4500 ms default elsewhere.
- Sender rules: alphanumeric 2 to 11 printable ASCII, not all digits, no leading or trailing space or underscore, not "unverified"; `SpectrumWeb` fits and "Spectrum Web Co" (15) does not.
- Playwright viewport 390x844 touch, against the fake Supabase on port 3481 of phase 53; private snapshot runs use their own port in 3590 to 3599.

</specifics>

<deferred>
## Deferred Ideas

- A second provider adapter (Mobile Message) in `lib/sms.ts` or a new module, once the owner chooses it; `Idempotency-Key` from `metadata.uuid`, `status:"blocked"` handling and the `ignore_unsubscribes` legal question are owner decisions.
- Per-number (for example 3 per hour and 6 per day by a hash of the number) and per-IP caps in the hook with a Convex or Supabase service-role store; `metadata.ip_address` availability on hosted is unconfirmed.
- International numbers (a wider `SMS_ALLOWED_COUNTRIES`) with a geo allow-list and the fraud controls in the decision record.
- An accessible description of the reason on a disabled "Soon" key (phase 57 polish; D-01).
- Cost-free alternatives, as decision inputs only: Telegram OIDC (custom OIDC provider with the `phone` scope, UX untested), passkeys (beta, a returning-user path), raising the email limit so magic links work.
- Restoring the code step after a mobile browser discards the tab while the visitor reads the text (needs the number kept in sessionStorage; `auth.flow.v1` in `lib/auth/core/pending.ts` forbids addresses and the owner has not decided on keeping a phone number client-side; today the visitor re-enters the number and the 60 s resend limit applies).
- Supporting a different OTP length or expiry through configuration rather than constants.

</deferred>

---

*Phase: 56-text-signin-readiness*
*Context gathered: 2026-10-28*
