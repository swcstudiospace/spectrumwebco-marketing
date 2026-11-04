# Text sign-in ("Text me a code"): operator page

What is built, what it needs, and what to check when it does not work. Whether and how to switch it on (provider, sender name, spend) is in [sms-decision.md](./sms-decision.md); prices are only there.

The feature is dark: the key shows "Soon" while Supabase reports the Phone provider off, and the hook cannot send until its secret and sender variables exist.

## Request path

1. The visitor enters a number. `normalizePhone` (`lib/auth/sms/phone.ts`) accepts an Australian mobile in any common written form and refuses anything else before any request.
2. The browser calls `signInWithOtp({ phone })` on Supabase (with `options.captchaToken` when Turnstile is on).
3. Supabase, with the Phone provider on and the Send SMS hook enabled, calls `POST /api/auth/sms-hook` with a signed Standard Webhooks request.
4. The hook verifies the signature, checks the shape of the code, runs `normalizePhone` again, picks the sender with `authSmsConfig()` and sends through Twilio.
5. The visitor enters the code; the browser calls `verifyOtp({ phone, token, type: "sms" })` and navigates on success.

The hook runner turns any 400 or 401 from our route into a 500 for the visitor, so a message the hook returns on a refusal is never shown. Every refusal the visitor should see is decided in the browser with the same `normalizePhone`.

## Files

| File | Role |
|---|---|
| `lib/auth/sms/phone.ts` | Country allow-list (`SMS_ALLOWED_COUNTRIES`, Australia only), `normalizePhone`, `maskPhone`. Shared by the panel and the hook. |
| `lib/auth/sms/otp.ts` | Constants, `normalizeCode`, `parseRetryAfter`, the pure code-entry state machine. |
| `lib/auth/sms/errors.ts`, `codes.ts`, `messages.ts` | One code and one message for each Supabase phone failure. |
| `lib/auth/sms/captcha.ts` | Lazy Turnstile script loader. |
| `lib/sms.ts` | `authSmsConfig` (sign-in sender), `smsConfig` (meeting texts, unchanged), `sendSms`. |
| `app/api/auth/sms-hook/route.ts` | The Send SMS hook. |
| `components/auth/phone/*` | The panel, the code field, the Turnstile widget, `phone.css`. |
| `e2e/auth-phone.spec.ts` | Playwright at 390x844 and 320x640 against the fake Supabase. |

## Environment variables (names only)

| Name | Where | Purpose |
|---|---|---|
| `AUTH_SMS_SENDER` | Vercel, server | Sender of sign-in codes: an alphanumeric name (2 to 11 printable ASCII characters, not all digits, no leading or trailing space or underscore, not "unverified"; for example `SpectrumWeb`) or a number. Falls back to `TWILIO_FROM` only when unset or blank. A malformed value is refused (the hook answers 500), and surrounding spaces count as malformed: check for a stray newline. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Vercel, server | Provider credentials. |
| `TWILIO_FROM` | Vercel, server | The numeric sender for meeting texts. It must stay a number: `smsConfig()` refuses a name there because a double opt-in needs replies. |
| `SEND_SMS_HOOK_SECRET` | Vercel, server | The secret Supabase generates for the Send SMS hook. Without it the hook answers 401. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Vercel, client | Turns the Turnstile check on. Next inlines it at build time, so a change needs a rebuild. With no key nothing loads from Cloudflare. |

## Constants that must stay in step

| Value | Where | Must match |
|---|---|---|
| Code length 6 (`SMS_OTP_LENGTH`) | `lib/auth/sms/otp.ts` | Supabase dashboard, Authentication, Phone, OTP length (live value 6). If the dashboard length changes, change the constant in the same release. The hook accepts only codes of exactly this length and refuses any other, so a changed dashboard length breaks sending until the constant matches. |
| Expiry 300 seconds (`SMS_OTP_EXPIRY_SECONDS`) | `lib/auth/sms/otp.ts` | Dashboard OTP expiry (live 300) and `SMS_CODE_MINUTES * 60` in `lib/sms.ts`, which is the "expires in 5 minutes" in the text. A test pins the pair. |
| Resend wait 60 seconds (`SMS_RESEND_SECONDS`) | `lib/auth/sms/otp.ts` | The Supabase per-user limit of one code per 60 seconds (the live `sms_max_frequency` is 5, so the panel is the more cautious one). |
| 5 attempts (`SMS_MAX_ATTEMPTS`) | `lib/auth/sms/otp.ts` | Nothing on the server: it only stops blind guessing in the panel. The real limit is Supabase's per-IP `/verify` limit (30 per 5 minutes). |
| Provider budget 3500 ms | `app/api/auth/sms-hook/route.ts` | Supabase gives a hook 5 seconds in total. |

## Country allow-list

`SMS_ALLOWED_COUNTRIES` is `["AU"]`. International numbers are where SMS pumping fraud happens, and the sender rules and prices assume Australia. Widening it is a decision, not a tweak: add the country to `SMS_COUNTRIES` with its matcher, add it to the allow-list, and put the fraud controls from the decision record in place first.

## How the resend wait is chosen

auth-js exposes no `Retry-After` header on its errors. When Supabase answers 429, the panel reads the number out of GoTrue's wording ("...you can only request this after 42 seconds") with `parseRetryAfter`, clamped to 1 to 3600 seconds, and falls back to 60 when there is no number. The wording is an inference and not guaranteed: a different message only costs the more cautious 60 seconds.

A wrong code and an expired code both come back from GoTrue as `otp_expired`. The panel tells them apart with its own clock: it reports an expired code only after the code's 300 seconds have run out. Before that it says the code did not match or has expired, and counts an attempt. After a restart of the panel (closing and reopening it) the send time is unknown, so no countdown shows and the code can still be tried.

## Log lines

The hook writes one JSON line per outcome through `authLog`, with `scope: "auth"`, `event: "sign_in"` and `method: "phone"`. Fields: `outcome` (`success` or `failure`), `code` on failures (`unexpected` for a bad signature or payload, `invalid_phone` or `country_unsupported` for a refused number, `not_configured`, `sms_unavailable` for a provider failure), `status` where there is one, a `ref`, and a `note`: the step (`signature`, `payload`, `code`, `country`, `config`, `send`, `sent`) followed by the masked number such as `+61 4** *** 678` once the number is known.

The lines never contain the code, the full number, the user id or any credential: the note is masked by the caller and passes through the same redactor as every other field. To read them in Vercel, filter production logs for `"method":"phone"` on the `/api/auth/sms-hook` route.

## CAPTCHA and abuse today

Supabase CAPTCHA is project-wide and stays **off**. Only this panel sends a Turnstile token (`options.captchaToken`, when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set); the email panel and both wallet grants send none, so turning it on would break email and wallet sign-in and any other app on the shared project that sends no token. It must not be enabled until email and wallet sign-in send tokens (a tracked follow-up, not built here) and the other apps are checked. Until then the Turnstile widget is a UI check only: a caller who posts to Supabase's `/otp` with the public key never meets it. The real controls are the Australia-only check in the hook, the Supabase rate limits (`rate_limit_sms_sent`) and provider-side geo permissions and spend alerts. See "Known limitations and accepted risks" in [architecture.md](./architecture.md) for what the hook cannot stop.

## What to check when it does not work

| Visitor sees | Code | Check |
|---|---|---|
| The key reads "Soon" | none | The Phone provider is off in Supabase (`external_phone_enabled`). Follow the owner steps in the decision record, in order. |
| "We can't send texts right now" | `sms_unavailable` | Supabase answered `phone_provider_disabled`, `sms_send_failed` or `otp_disabled`. Check that the Phone provider is on, the hook is enabled and pointed at the site, `SEND_SMS_HOOK_SECRET` matches, the provider variables exist, and the hook log lines (a `signature` failure is a wrong secret; `config` is a missing or malformed sender or credential; `send` with a status is the provider refusing). |
| "Too many attempts" with a wait | `rate_limited` | The project-wide `rate_limit_sms_sent` (30 an hour live, shared with other apps), the per-user wait, or the per-IP limits. Check whether the hourly limit is spent. |
| "That code has expired" | `otp_expired` | The panel's own 300 second clock ran out. If it happens at once on a fresh code, the dashboard expiry and `SMS_OTP_EXPIRY_SECONDS` have drifted apart. |
| "That code didn't match, or it has expired" | `otp_invalid` | GoTrue answers a wrong and an expired code alike (403 `otp_expired`), so the panel says both. A wrong code, an expired one the panel's clock did not know about, or a code sent to another number. Each one counts as an attempt; after five the field locks until a new code is sent. |
| "The security check didn't pass" | `captcha_failed` | Turnstile failed to load or the token was rejected. Check `NEXT_PUBLIC_TURNSTILE_SITE_KEY` was set at build time, the Cloudflare widget's allowed hostnames, and that Supabase CAPTCHA protection uses the same Turnstile secret. |

## Pending device checks (a real phone is needed)

- A real code arrives on an Australian handset from the chosen sender, and the sender name shows (an alphanumeric sender shows "Unverified" until the register entry is confirmed).
- The keyboard offers the code for one-time-code autofill on iOS Safari and Android Chrome, and WebOTP fills it on Android Chrome, on the owner's fairly old phone (model, system and browser unknown).
- The numeric keypad appears, focusing a field does not zoom the page, a pasted code with spaces or a dash is accepted, the resend wait counts down, and the layout holds at 320 px.
- Turnstile runs in that phone's browser, if CAPTCHA is turned on.
