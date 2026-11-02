# AUTH-SETUP — sign-in providers and branded auth email

Every sign-in method on `/login` goes through Supabase Auth (project `xpfoidcvbwmpbwodjvqb`, named `ClippyOS`). **The project is shared with other apps**, so anything marked project-wide below (the Phone toggle, rate limits, CAPTCHA, the redirect list) changes them too: coordinate before you touch it. Every auth email Supabase sends goes through our **Send Email hook** and leaves Resend as `Spectrum Web Co <ove@spectrumweb.co>` (or `EMAIL_FROM` if set) using the React Email templates in `emails/auth/`.

The toggles and credentials below live in the Supabase, Vercel, Resend, X, Google, Cloudflare, Reown and Twilio dashboards. Code can't change them. Names of variables only, never values, in this file.

## 0. Orientation

| Method | Starts at | Supabase call | Configured in |
| --- | --- | --- | --- |
| Google, X | `app/auth/start/[provider]/route.ts` (a same-tab link, no JavaScript needed) | `signInWithOAuth`, server side, PKCE | §3, [`docs/auth/oauth.md`](docs/auth/oauth.md) |
| Email link | `components/auth/EmailPanel.tsx` | `signInWithOtp({ email })`, then `app/auth/confirm` | §1 and §2 |
| Text code | `components/auth/phone/PhonePanel.tsx` | `signInWithOtp({ phone })`, `verifyOtp({ type: "sms" })` | §2, [`docs/auth/sms.md`](docs/auth/sms.md) |
| Wallets | `components/auth/wallet/*` | `signInWithWeb3` (Ethereum, Solana) | §3, §7, [`docs/auth/wallets.md`](docs/auth/wallets.md) |

Which keys are lit on `/login` is decided by `authMethods()` in `lib/auth/core/methods.ts`, from Supabase's public settings. Code lives in `lib/auth/{core,oauth,wallet,sms}`; the map, the data flow and the ownership rules are in [`docs/auth/architecture.md`](docs/auth/architecture.md).

**The one command that tells the truth:**

```bash
node --env-file=.env.local scripts/auth-doctor.mjs
```

It is read-only (it never writes a file or a hosted setting) and prints one line per check, `PASS`, `WARN` or `FAIL`, a check id and a fixed reason code, never a value. `FAIL` means something is broken (exit code 1). `WARN` means a method is off or a setting is risky but the screen stays honest about it (exit code 0, or 1 with `--strict`). Exit code 2 means the doctor could not run (Supabase URL or key missing). `SUPABASE_ACCESS_TOKEN` in your shell adds the project-settings checks (`config.*`); without it one `WARN config.management skipped_no_token` line stands in for them. `--site <origin>` probes another origin. Check that `.env.local` points at the Supabase project you mean to test: this repository's local file may name a different project from production.

Next: [`docs/auth/README.md`](docs/auth/README.md) (index), [`docs/auth/owner-checklist.md`](docs/auth/owner-checklist.md) (every owner action once, in order), [`docs/auth/mobile-troubleshooting.md`](docs/auth/mobile-troubleshooting.md).

## 1. Resend and the Send Email hook

### How the hook works (for reference)

- Supabase `POST`s each email to `https://www.spectrumweb.co/api/auth/email-hook` (`app/api/auth/email-hook/route.ts`).
- `lib/webhook.ts` checks the Standard Webhooks headers (`webhook-id`, `webhook-timestamp`, `webhook-signature`). It computes HMAC-SHA256 over `id.timestamp.body` with `SEND_EMAIL_HOOK_SECRET`, accepts any matching `v1,` signature in the space-separated list, allows a timestamp up to 5 minutes either side, and compares in constant time. Anything else gets `401`.
- `lib/auth-email.ts` maps `email_action_type` to a template and recipient. `mailAuth()` in `lib/mailers.tsx` then sends through `sendEmail()` (`lib/email.ts`).
- Responses: `200 {}` when sent; `400` for an unusable payload; `500 { "error": { "http_code", "message" } }` when Resend is missing or fails, so Supabase shows the error instead of pretending the email went out. Tokens and addresses are never logged.
- Links: every action link is `https://www.spectrumweb.co/auth/confirm?token_hash=…&type=…&next=…`, whatever `redirect_to` says. Only a `redirect_to` on this site's own origin contributes a `next` path; `next` comes from its `next` param or path and defaults to `/account`. A `redirect_to` on any other origin (localhost, a preview deployment or another app on this shared project) is dropped, and the sign-in lands on `/account` of this site. Supabase hooks are project-level: they always call the production URL, so a preview or local sign-in still reaches the production hook.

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

### Checklist

- [ ] Resend → **Domains** → `spectrumweb.co` shows **Verified** (SPF, DKIM and return-path DNS records all green).
- [ ] Vercel → Project → Settings → Environment Variables has `RESEND_API_KEY` (Production). `EMAIL_FROM` is optional; if set, keep it `Spectrum Web Co <ove@spectrumweb.co>`.
- [ ] Deploy this code, then confirm the endpoint rejects unsigned calls: `curl -s -X POST https://www.spectrumweb.co/api/auth/email-hook -d '{}'` should print `{"error":{"http_code":401,"message":"Invalid webhook signature"}}`. A `404` means the route isn't deployed yet. The doctor runs the same probe (`email.hook`): `PASS` is a 401, `FAIL not_deployed` a 404, `FAIL accepts_unsigned` a 2xx.
- [ ] Supabase Dashboard → **Authentication → Hooks** → **Add hook → Send Email hook** → type **HTTPS** → URL `https://www.spectrumweb.co/api/auth/email-hook` → **Generate secret** and copy the full `v1,whsec_…` value.
- [ ] Vercel → Environment Variables → add `SEND_EMAIL_HOOK_SECRET` = that full `v1,whsec_…` string (Production) → **redeploy**.
- [ ] Back in Supabase, enable and save the hook. If the hook is on before the secret is deployed, every auth email fails with `401`.
- [ ] Authentication → **Emails**: turn on the security notifications you want (password, email and phone changed, identity linked/unlinked, MFA method added/removed). Supabase only calls the hook for notifications that are switched on.
- [ ] Authentication → **Sign In / Providers → Email**: keep **Confirm email** and **Secure email change** on. The hook sends both email-change emails.
- [ ] Authentication → **Rate Limits**: raise "emails sent per hour" (see §5; the live value was 2).
- Rotating the secret: `SEND_EMAIL_HOOK_SECRET` accepts several secrets separated by `|` (`v1,whsec_new|v1,whsec_old`) while you switch over.
- While the hook is on, Supabase does not use SMTP or the dashboard templates for auth email.

### Fallback templates (only used if the hook is ever turned off)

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

## 2. Send SMS hook and the Phone provider ("Text me a code")

**The Phone provider toggle must be ON for the hook to be reached.** Supabase's auth server answers `phone_provider_disabled` whenever the toggle is off, whether or not a hook exists (supabase/auth `internal/api/otp.go`, read on master on 2026-10-28; the hosted service may lag master, which is an [INFERENCE]). On 2026-10-28 the live project had `external_phone_enabled` false and `hook_send_sms_enabled` true, which is why text sign-in reported "not configured". With the toggle on and the hook on, Supabase calls the hook and ignores its own `sms_provider`.

The opposite mistake is worse: **switching Phone on before the hook secret and the sender are live makes every text request fail with a 500.** Do these in order:

- [ ] Choose a provider and a sender: [`docs/auth/sms-decision.md`](docs/auth/sms-decision.md) (there is no free production SMS; the record lists prices, the sender-name rules and the owner prerequisites). Provider and spend are the owner's decision.
- [ ] Vercel (Production): `AUTH_SMS_SENDER` (an alphanumeric name of at most 11 characters, for example `SpectrumWeb`, or a number; falls back to `TWILIO_FROM`) and the provider credentials (today `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`; `TWILIO_FROM` stays the **numeric** sender for meeting texts, which need replies that an alphanumeric sender cannot receive).
- [ ] Supabase → Authentication → **Hooks** → **Send SMS hook** → HTTPS → `https://www.spectrumweb.co/api/auth/sms-hook` → **Generate secret** (copy it when it is shown; if you no longer have the existing one, generate a new one and replace it everywhere it is used) → copy it into Vercel as `SEND_SMS_HOOK_SECRET` → **redeploy** → save the hook. The hook and a built-in provider (Twilio, Twilio Verify, MessageBird, Vonage) cannot run together; keep the hook and do not also enable a dashboard provider.
- [ ] Confirm the route is deployed and rejects unsigned calls: `curl -s -X POST https://www.spectrumweb.co/api/auth/sms-hook -d '{}'` should print a `401`. A `404` means it is not deployed. The doctor runs the same probe (`sms.hook`). A 401 does not prove the secret is set: the route also answers 401 while `SEND_SMS_HOOK_SECRET` is missing.
- [ ] Only now: Supabase → Authentication → **Sign In / Providers → Phone** → **Enable**, SMS OTP expiry **300** seconds (the text says 5 minutes), OTP length **6**. The SMS template is ignored while the hook is on. The doctor confirms the pair (`config.phone_hook` `PASS`).
- [ ] Rate limits (§5), then a real code on an Australian handset: the code arrives, the sender shows, the code is accepted.

The text reads `482915 is your Spectrum Web Co sign-in code. It expires in 5 minutes. Never share it.` with a WebOTP line `@www.spectrumweb.co #482915` so Android Chrome and iOS can fill the code in. Australian mobiles only. Failures log as one JSON line with `"method":"phone"` in Vercel; see [`docs/auth/sms.md`](docs/auth/sms.md) for the codes, the constants that must stay in step with the dashboard (length 6, expiry 300 s) and the hook log notes.

## 3. Providers (Authentication → Sign In / Providers)

- [ ] **Google**: on. Credentials live in Supabase only (the `GOOGLE_CLIENT_*` Vercel variables belong to Gmail inbound, not to sign-in). In Google Cloud, the **Web application** OAuth client's only authorized redirect URI is `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback`; the consent screen is **In production**, not Testing; no JavaScript origins are needed because there is no Google Identity Services layer. **Skip nonce check** stays off. See [`docs/auth/oauth.md`](docs/auth/oauth.md) and `DASHBOARD-NOTE.md` §3.
- [ ] **X / Twitter (OAuth 2.0)**, not the legacy OAuth 1.0a provider. The app calls provider `x`.
  - developer.x.com → Project → App → **User authentication settings** → Type of App **Web App**, **Request email from users** ON.
  - Callback URI `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback`.
  - Website `https://www.spectrumweb.co`, Terms `https://www.spectrumweb.co/terms`, Privacy `https://www.spectrumweb.co/privacy`.
  - **Keys and tokens** → copy the OAuth 2.0 **Client ID** and **Client Secret** → paste them into Supabase → X / Twitter (OAuth 2.0) → Enable.
  - Supabase → X provider → **Allow users without an email** ON (the API calls it `external_x_email_optional`). Off, an X account without a confirmed email cannot sign in at all. The doctor checks it (`config.x_email_optional`).
  - The X developer account needs a positive API credit balance; X bills the profile call Supabase makes on every sign-in.
  - X's authorize page shows "page doesn't exist" to a phone browser that is not logged in to x.com first: an X behaviour, see [`docs/auth/mobile-troubleshooting.md`](docs/auth/mobile-troubleshooting.md).
- [ ] **Email**: on.
- [ ] **Web3 Wallet**: enable **Solana** and **Ethereum** separately; the wallet panel offers both. Wallet accounts have no email or phone. The Web3 rate limit (§5) is the control that applies; do **not** turn on CAPTCHA for them yet (the wallet grants send no token, §5). Contract wallets (EIP-1271) are not supported. See [`docs/auth/wallets.md`](docs/auth/wallets.md).
- [ ] **Phone**: §2.

Hosted `/auth/v1/settings` lists the legacy `twitter` flag, not the OAuth 2.0 `x` provider, and no `web3*` keys; the doctor says so (`x.enabled`) and answers Web3 from the Management API or one probe. The authoritative per-provider state is the Management API (`external_x_enabled`, `external_web3_ethereum_enabled`, `external_web3_solana_enabled`, `external_phone_enabled`).

## 4. URL configuration (Authentication → URL Configuration)

- [ ] Site URL: `https://www.spectrumweb.co`
- [ ] Redirect URLs: `https://www.spectrumweb.co/auth/callback`, `https://www.spectrumweb.co/auth/confirm`, and `https://www.spectrumweb.co/**`. The start route adds `?next=` and `provider=` to the callback URL, so a glob is needed; the same glob covers the `/login` page URI inside the Web3 sign-in message.
- [ ] Add `http://localhost:3000/**` and any preview origin you sign in from (a preview needs the host pattern with `/**`). Leave in place the URLs other apps on this shared project already use.
- The doctor checks that the Site URL is on the canonical host (`config.site_url`) and that the real return URLs, the callback with its `?next=…&provider=…` query and `/auth/confirm`, are accepted the way Supabase accepts them (`config.redirects`: the Site URL is always accepted; any other URL needs an entry whose glob matches the whole URL, query included, so a bare `/auth/callback` entry does not cover the callback; `/auth/callback*` and `/**` do).

## 5. Rate limits and abuse (Authentication → Rate Limits and Attack Protection)

- **Email sent per hour**: the live value on 2026-10-28 was **2**, project-wide, shared with every other app on the project. It throttles email sign-in and recovery for everyone. Raise it before email is a real method (the doctor warns below 10: `config.email_rate`).
- **SMS sent per hour**: 30 live, project-wide. Lower it to about 10 once Phone is on (a text-bombing run is real money; the doctor warns above 30: `config.sms_rate`).
- **Web3**: 30 per 5 minutes per IP. Mobile carriers share IPs.
- **CAPTCHA** (Attack Protection) is project-wide and **must stay off for now** (the doctor fails `config.captcha` with `captcha_on_email_wallet_no_token` whenever it is on, site key or not). Only the text panel sends a Turnstile token (`components/auth/phone/PhonePanel.tsx`); the email panel (`components/auth/EmailPanel.tsx`) and both wallet grants (`lib/auth/wallet/evm.ts`, `lib/auth/wallet/solana.ts`) send none, so once Supabase demands a token on those calls, email and wallet sign-in stop working, and so does every other app on the shared project that does not send one. Turn it on only after (1) email and wallet sign-in send tokens (a tracked follow-up, not built here) and (2) the other apps on the project are checked. Until then the real controls are the Australia-only check in the hook, the Supabase rate limits above, and provider-side geo permissions and spend alerts ([`docs/auth/sms-decision.md`](docs/auth/sms-decision.md)). When the time comes: create a Cloudflare Turnstile widget, put its **secret** in Supabase, put the **site key** in Vercel as `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, and **redeploy** (`NEXT_PUBLIC_*` is inlined at build). The doctor's `config.captcha` rule stays strict until email and wallet send tokens; relax it in `lib/auth/doctor.ts` in the same change.

## 6. JWT keys and Convex

Supabase signs access tokens with ES256 and publishes the key at `/auth/v1/.well-known/jwks.json` (the doctor checks `jwt.jwks`). **No Convex function reads an identity today** and nothing under `convex/` changes with the auth upgrade; Supabase is the identity of record. If that ever changes, see [`docs/auth/convex.md`](docs/auth/convex.md) first: a Vercel build deploys Convex configuration to production.

## 7. Reown project id (wallet catch-all)

The "Other wallets" entry stays hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set. Create a free project at dashboard.reown.com, allow-list the production and preview origins if the dashboard offers it, set the id in Vercel for Production and Preview, and **redeploy** (inlined at build). Licence, attribution and telemetry notes: [`docs/auth/wallets.md`](docs/auth/wallets.md) and [`docs/auth/owner-checklist.md`](docs/auth/owner-checklist.md).

## 8. Per environment

| | Production | Preview | Local |
| --- | --- | --- | --- |
| Always | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL` (the host visitors use) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; leave `NEXT_PUBLIC_SITE_URL` **unset** so the PKCE cookie host and the callback host agree | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` |
| Email | `SEND_EMAIL_HOOK_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM` | not needed: hooks always call production | not needed |
| Text | `AUTH_SMS_SENDER`, `SEND_SMS_HOOK_SECRET`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | not needed | not needed |
| Wallet catch-all | `NEXT_PUBLIC_REOWN_PROJECT_ID` | same, if you test it there | same, if you test it there |
| CAPTCHA | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (only once Supabase CAPTCHA is on, which is not yet advised: §5) | same | same |
| Recovery email | `SUPABASE_SERVICE_ROLE_KEY` (the recovery route uses it when set) | not verified on Preview | not needed |
| Doctor | never set `SUPABASE_ACCESS_TOKEN` in Vercel | never | local shell only |
| URLs to register | §4 | the host pattern with `/**` | `http://localhost:3000/**` |

Supabase hooks are project-level and always call the production URL, so preview and local sign-ins still reach production hooks. Whether `SUPABASE_SERVICE_ROLE_KEY` is set on Preview is not verified. Wallet sign-in is verified on the canonical host only: the signed message carries `https://www.spectrumweb.co`, and a wallet may warn on a preview host.

## 9. Verify

```bash
node --env-file=.env.local scripts/auth-doctor.mjs
```

- [ ] No `FAIL`. Read each `WARN` against [`docs/auth/owner-checklist.md`](docs/auth/owner-checklist.md): it names the doctor check that confirms each owner action.
- [ ] Request a magic link on `/login`. It should arrive from `Spectrum Web Co <ove@spectrumweb.co>` with the branded layout, and the button should open `https://www.spectrumweb.co/auth/confirm?...` and land on `/account`.
- [ ] Google and X: tap the key on a phone and finish; you land on `/account` (nothing falls back to email).
- [ ] A wallet sign-in (an injected wallet on desktop, an open-in-wallet link on a phone).
- [ ] A text code, after §2.
- [ ] If an email doesn't arrive: Vercel → Logs, filter `auth email hook`. `rejected { reason }` means a secret or clock problem; `failed { hop: "send" }` means Resend. Supabase → Logs → Auth shows the hook's HTTP status. For any other failure take the reference id shown on `/login` (see "Reading a reference id" in [`docs/auth/mobile-troubleshooting.md`](docs/auth/mobile-troubleshooting.md)).
