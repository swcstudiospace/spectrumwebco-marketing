# AUTH-SETUP — sign-in providers and branded auth email

Every sign-in method on `/login` goes through Supabase Auth (project `xpfoidcvbwmpbwodjvqb`, named `ClippyOS`): Google and X via `signInWithOAuth`, email magic link via `signInWithOtp({ email })`, "Text me a code" via `signInWithOtp({ phone })` + `verifyOtp({ type: "sms" })`, and wallets via `signInWithWeb3` (Solana / Ethereum), all in `components/auth/SignIn.tsx`. Every auth email Supabase sends goes through our **Send Email hook** and leaves Resend as `Spectrum Web Co <ove@spectrumweb.co>` (or `EMAIL_FROM` if set) using the React Email templates in `emails/auth/`.

The toggles and credentials below live in the Supabase, Vercel, Resend, X and Mobile Message dashboards. Code can't change them.

## How the hook works (for reference)

- Supabase `POST`s each email to `https://www.spectrumweb.co/api/auth/email-hook` (`app/api/auth/email-hook/route.ts`).
- `lib/webhook.ts` checks the Standard Webhooks headers (`webhook-id`, `webhook-timestamp`, `webhook-signature`). It computes HMAC-SHA256 over `id.timestamp.body` with `SEND_EMAIL_HOOK_SECRET`, accepts any matching `v1,` signature in the space-separated list, allows a timestamp up to 5 minutes either side, and compares in constant time. Anything else gets `401`.
- `lib/auth-email.ts` maps `email_action_type` to a template and recipient. `mailAuth()` in `lib/mailers.tsx` then sends through `sendEmail()` (`lib/email.ts`).
- Responses: `200 {}` when sent; `400` for an unusable payload; `500 { "error": { "http_code", "message" } }` when Resend is missing or fails, so Supabase shows the error instead of pretending the email went out. Tokens and addresses are never logged.
- Links: when `redirect_to` is on the site origin (or missing), the button opens `https://www.spectrumweb.co/auth/confirm?token_hash=…&type=…&next=…`. `next` comes from `redirect_to`'s `next` param or path and defaults to `/account`. Any other origin, such as localhost, a preview deployment or another app on this shared project, gets the Supabase verify URL `…/auth/v1/verify?token=…&type=…&redirect_to=…`, as in the Supabase docs.

| `email_action_type` | Template | Sent to |
| --- | --- | --- |
| `signup` | `ConfirmSignup` | `user.email` |
| `invite` | `Invite` | `user.email` |
| `magiclink`, `email` | `MagicLink` (link + code) | `user.email` |
| `recovery` | `PasswordReset` | `user.email` |
| `email_change`, Secure email change on | `ChangeEmail` ×2 | current `user.email` with `token_hash_new`; new `user.new_email` with `token_hash` (Supabase's field names are reversed) |
| `email_change`, Secure email change off | `ChangeEmail` | `user.new_email` with `token_hash` |
| `reauthentication` | `VerificationCode` | `user.email` |
| `email_changed_notification` | `SecurityNotice` | `old_email` (the previous address, as Supabase's own mailer does) |
| `password_changed_`, `phone_changed_`, `identity_linked_`, `identity_unlinked_`, `mfa_factor_enrolled_`, `mfa_factor_unenrolled_notification` | `SecurityNotice` | `user.email` |

## Checklist

### 1. Resend
- [ ] Resend → **Domains** → `spectrumweb.co` shows **Verified** (SPF, DKIM and return-path DNS records all green).
- [ ] Vercel → Project → Settings → Environment Variables has `RESEND_API_KEY` (Production). `EMAIL_FROM` is optional; if set, keep it `Spectrum Web Co <ove@spectrumweb.co>`.

### 2. Send Email hook
- [ ] Deploy this code, then confirm the endpoint rejects unsigned calls. `curl -s -X POST https://www.spectrumweb.co/api/auth/email-hook -d '{}'` should print `{"error":{"http_code":401,"message":"Invalid webhook signature"}}`. A `404` means the route isn't deployed yet.
- [ ] Supabase Dashboard → **Authentication → Hooks** → **Add hook → Send Email hook** → type **HTTPS** → URL `https://www.spectrumweb.co/api/auth/email-hook` → **Generate secret** and copy the full `v1,whsec_…` value.
- [ ] Vercel → Environment Variables → add `SEND_EMAIL_HOOK_SECRET` = that full `v1,whsec_…` string (Production) → **redeploy**.
- [ ] Back in Supabase, enable and save the hook. If the hook is on before the secret is deployed, every auth email fails with `401`.
- [ ] Authentication → **Emails**: turn on the security notifications you want (password, email and phone changed, identity linked/unlinked, MFA method added/removed). Supabase only calls the hook for notifications that are switched on.
- [ ] Authentication → **Sign In / Providers → Email**: keep **Confirm email** and **Secure email change** on. The hook sends both email-change emails.
- [ ] Authentication → **Rate Limits**: raise "emails sent per hour" from the built-in default if sign-ups need more.
- Rotating the secret: `SEND_EMAIL_HOOK_SECRET` accepts several secrets separated by `|` (`v1,whsec_new|v1,whsec_old`) while you switch over.
- While the hook is on, Supabase does not use SMTP or the dashboard templates for auth email.

### 3. Fallback templates (only used if the hook is ever turned off)
- [ ] Authentication → Emails → **SMTP Settings**: host `smtp.resend.com`, port `465`, user `resend`, password = Resend API key, sender `ove@spectrumweb.co`, name `Spectrum Web Co`.
- [ ] Authentication → Emails → **Templates**: paste each file from `supabase/templates/` and use the subject from `emails-preview/index.html`:

| Dashboard template | File | Subject |
| --- | --- | --- |
| Confirm sign up | `confirm-signup.html` | Confirm your email for Spectrum Web Co |
| Invite user | `invite.html` | You're invited to Spectrum Web Co |
| Magic link | `magic-link.html` | Your Spectrum Web Co sign-in link |
| Change email address | `change-email.html` | Confirm your new email for Spectrum Web Co |
| Reset password | `reset-password.html` | Get back into your Spectrum Web Co account |
| Reauthentication | `reauthentication.html` | Your Spectrum Web Co verification code |
| Password changed | `password-changed.html` | Your Spectrum Web Co password was changed |
| Email address changed | `email-changed.html` | The email on your Spectrum Web Co account was changed |
| Phone number changed | `phone-changed.html` | The phone number on your Spectrum Web Co account was changed |
| Identity linked | `identity-linked.html` | A sign-in method was added to your Spectrum Web Co account |
| Identity unlinked | `identity-unlinked.html` | A sign-in method was removed from your Spectrum Web Co account |
| MFA method added | `mfa-factor-enrolled.html` | Two-step verification was added to your Spectrum Web Co account |
| MFA method removed | `mfa-factor-unenrolled.html` | Two-step verification was removed from your Spectrum Web Co account |

Regenerate the files and previews with `npx tsx scripts/render-emails.tsx` (previews land in `emails-preview/`, including an `AuthHook-*` preview of every hook email).

### 4. Providers (Authentication → Sign In / Providers)
- [ ] **Google**: already on. Keep `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback` registered on the Google **Web application** OAuth client (see `DASHBOARD-NOTE.md` §3).
- [ ] **X / Twitter (OAuth 2.0)**, not the legacy OAuth 1.0a provider. The app calls provider `x`.
  - developer.x.com → Project → App → **User authentication settings** → Type of App **Web App**, **Request email from users** ON.
  - Callback URI `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback`.
  - Website `https://www.spectrumweb.co`, Terms `https://www.spectrumweb.co/terms`, Privacy `https://www.spectrumweb.co/privacy`.
  - **Keys and tokens** → copy the OAuth 2.0 **Client ID** and **Client Secret** → paste them into Supabase → X / Twitter (OAuth 2.0) → Enable.
- [ ] **Phone** ("Text me a code"): texts go out through our **Send SMS hook** (`app/api/auth/sms-hook`) and [Mobile Message](https://mobilemessage.com.au), an Australian ACMA-certified gateway (about 3.5c a text, no monthly fee), not Twilio. Australian mobiles only; the form accepts `0412 345 678`, `+61 412 345 678` or `61412345678`.
  - Mobile Message → Settings → **API** → create an API key. Request the sender ID **SpectrumWeb** (alphanumeric sender IDs max out at 11 characters, so "Spectrum Web Co" won't fit). Since 1 July 2026 it must be on the ACMA SMS Sender ID Register (needs the ABN; Mobile Message can lodge it). Until it's approved, use a dedicated number as the sender instead.
  - Vercel (Production): `MOBILE_MESSAGE_API_USERNAME`, `MOBILE_MESSAGE_API_PASSWORD`, optional `MOBILE_MESSAGE_SENDER` (defaults to `SpectrumWeb`), and `SEND_SMS_HOOK_SECRET`. Redeploy after adding them.
  - Supabase → Authentication → **Hooks** → **Send SMS hook** → HTTPS → `https://www.spectrumweb.co/api/auth/sms-hook` → Generate secret → copy it into `SEND_SMS_HOOK_SECRET` → Create.
  - Supabase → Sign In / Providers → **Phone** → Enable, SMS OTP expiry **300** seconds (the text says 5 minutes), OTP length **6**. The SMS template and Twilio fields are ignored while the hook is on.
  - The text reads `482915 is your Spectrum Web Co sign-in code. It expires in 5 minutes. Never share it.` with a WebOTP line `@www.spectrumweb.co #482915` so Android Chrome and iOS can fill the code in automatically. Failures log as `auth sms hook failed { hop }` in Vercel.
- [ ] **Web3 Wallet**: enable **Solana** and **Ethereum** separately; the wallet panel offers both. Consider the Web3 rate limit and CAPTCHA (wallet accounts have no email or phone).
- [ ] **Email**: already on.

### 5. URL configuration (Authentication → URL Configuration)
- [ ] Site URL: `https://www.spectrumweb.co`
- [ ] Redirect URLs: `https://www.spectrumweb.co/auth/callback`, `https://www.spectrumweb.co/auth/confirm`, and `https://www.spectrumweb.co/**`. The glob covers the `/login` page URI inside the Web3 sign-in message.
- [ ] Add `http://localhost:3000/**` and any preview origin you sign in from. Leave in place the URLs other apps on this shared project already use.

### 6. Verify
```bash
curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"
```
(The publishable key is in Supabase → Project Settings → API Keys, or Vercel `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; this is the same call `lib/auth-methods.ts` makes.)
- [ ] `external.google`, `external.email` and `external.phone` are `true`. (`sms_provider` may still say `twilio`; the Send SMS hook overrides it.)
- [ ] X: `external.x` or `external.twitter` is `true`. As of 2026-10-08 the live response lists `twitter` but no `x` key and no `web3*` keys. If they're still missing after you enable X / Web3, those keys stay "Soon" on `/login` even though the providers work (`authMethods()` in `lib/auth-methods.ts`).
- [ ] Request a magic link on `/login`. It should arrive from `Spectrum Web Co <ove@spectrumweb.co>` with the branded layout, and the button should open `https://www.spectrumweb.co/auth/confirm?...` and land on `/account`.
- [ ] If it doesn't arrive: Vercel → Logs, filter `auth email hook`. `rejected { reason }` means a secret or clock problem; `failed { hop: "send" }` means Resend. Supabase → Logs → Auth shows the hook's HTTP status.
