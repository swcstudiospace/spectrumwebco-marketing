# DASHBOARD-NOTE — Auth recovery (passwordless app)

## Why this file exists

`SUPABASE_SERVICE_ROLE_KEY` lives in the Vercel **production** env only (never
local, never committed). The app now implements both paths: `POST
/api/auth/recovery` mints a `recovery` link via `auth.admin.generateLink` and
sends the branded `emails/auth/PasswordReset.tsx` template through Resend
(`mailPasswordRecovery`) when the service key is configured, and falls back to
`resetPasswordForEmail` when it is absent. With the Supabase **Send Email hook**
on (`AUTH-SETUP.md` §1), that fallback email also goes through
`/api/auth/email-hook` and uses the same branded `PasswordReset` template, as
does every other Supabase auth email. Either way the route replies
`{ ok: true }` (no account enumeration).

So the dashboard steps below (§1–§2) only matter if the Send Email hook is
turned off: they brand the Supabase-native email in that case. No secrets were
added to the repo.

Flow check, verified against repo: `/auth/callback` exchanges the `?code=` from
the recovery link via `exchangeCodeForSession` (correct for this call), and
`/auth/confirm` already passes any `type=` (including `recovery`) straight to
`verifyOtp`, so no route changes were needed.

## 1. Brand the recovery email (Supabase dashboard, hook-off fallback)

1. Open Project → **Authentication → Emails → Templates → "Reset password"**.
2. Set **Subject** to: `Get back into your Spectrum Web Co account`
3. Paste `supabase/templates/reset-password.html` (generated from
   `emails/auth/PasswordReset.tsx` by `npx tsx scripts/render-emails.tsx`; it
   keeps the `{{ .ConfirmationURL }}` token). The other 12 templates are listed
   in `AUTH-SETUP.md` §1 (Fallback templates).
4. Set the **Sender name** to `Spectrum Web Co` (same step as §2 if SMTP is on).
5. Send yourself a test via the SignIn "Trouble signing in?" panel.

## 2. Route Supabase mail through Resend (custom SMTP, hook-off fallback)

While the Send Email hook is on, Supabase ignores SMTP for auth email. If the
hook is ever off, mail without SMTP leaves via Supabase's shared sender
(worse deliverability, off-brand `from`). With SMTP set, the dashboard
templates are delivered by Resend:

1. In **Resend**: verify the sending domain, create an API key (Email scope).
2. In Supabase: Project → **Project Settings → Auth → SMTP Settings** (or
   **Authentication → Emails → SMTP Settings**), enable **Custom SMTP**:
   - Host: `smtp.resend.com`, Port: `465`, Username: `resend`
   - Password: `<RESEND_API_KEY>`
   - Sender email: the verified address (matches `EMAIL_FROM` in Vercel)
   - Sender name: `Spectrum Web Co`
3. Re-send the test from §1 and confirm headers show Resend.

## 3. Login-method audit — dashboard-only gaps (NOT code bugs, do not fix in code)

All five methods were checked against the installed `@supabase/supabase-js`
(`2.117.2`): the Google and X keys are links to `/auth/start/<provider>`, which
calls `signInWithOAuth({ provider })` on the server, the phone panel calls
`signInWithOtp({ phone })` / `verifyOtp({ ..., type: "sms" })`, the wallet
flows call `signInWithWeb3` with `chain: "solana"` / `chain: "ethereum"`, and
the magic-link / OAuth call shapes match. No code fixes were needed. What
remains is dashboard config.
Evidence: `authMethods()` in `lib/auth/core/methods.ts` reads
`GET https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings` and maps `external.*` flags to methods
(Google, email and phone from their own `external.*` key; X from `external.x` or a
true `external.twitter`, else an authorize-redirect probe; wallet from the `web3*`
keys, else one web3 probe); the `keys` array in `components/auth/AuthKeys.tsx`
renders any method with `on: false` as `disabled` + "Soon". Google and X start at
`app/auth/start/[provider]/route.ts` and return to `app/auth/callback/route.ts`;
`app/auth/confirm/route.ts` and `app/auth/signout/route.ts` also exist, while grep
confirms there is NO `/api/auth/google/callback` route anywhere — never register
one. Note two non-dashboard causes of a grey key: missing Supabase env vars
(`authMethods()` returns every method as unavailable, every key grey) and a
failing settings fetch (a non-OK answer or an error → email only, Google stays
grey with the provider on). Rule them out by verifying the Supabase env is
present and running `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"` (find the publishable key in Supabase Dashboard → Project Settings → API or Vercel env; same call `authMethods()` makes), inspecting
`external.google`.

User facts (2026-10-04): Supabase settings already shows `external.google:
true`, yet Google login still fails with `Access blocked: This app's request
is invalid`, and no callback was ever registered on the Google Cloud OAuth
client. That combination is the missing Google-side redirect registration —
mandatory step 1 below, not a flag or code issue.

- **Google — MANDATORY step 1: register the Supabase callback at Google.**
  Google Cloud Console → **APIs & Services → Credentials** → open the SAME
  OAuth client whose ID/secret is pasted in Supabase → **Authorized redirect
  URIs** → add `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback` (Supabase
  performs the provider exchange there) and save. This MUST be a **Web
  application** OAuth client: Supabase sign-in requires registering the
  callback as an Authorized redirect URI, and Desktop clients have no
  redirect-URI field so they can never satisfy this step (a Desktop client is
  fine for the Calendar/Gmail minter per GMAIL-SETUP §2, not for sign-in) —
  if only a Desktop client exists, create a separate Web-application client
  for sign-in and use its ID/secret in Supabase. Until this exact URI is
  registered, Google rejects the request with `Access blocked: This app's
  request is invalid` even while `external.google` is `true`. Merged PRs #8/#9
  covered only the Calendar/Gmail service OAuth, not user sign-in.
  Registering the callback alone is not enough while the consent screen is
  still in Testing mode: publish the app (see the GMAIL-SETUP §1 Testing-mode
  note), or add every intended sign-in user as a tester — `ove@spectrumweb.co`
  alone only covers the owner, and any other visitor stays blocked.
  Click-path for the provider flag itself: Supabase Dashboard → select the
  project → **Authentication → Providers → Google → Enable**, paste the Google
  Cloud OAuth client ID/secret, save. A greyed-out Google key means
  `methods.google === false`, i.e. the dashboard flag is off.
- **X (Twitter)**: no custom provider code needed — the X key goes through
  `/auth/start/x`, which calls `signInWithOAuth` on the server. Click-path:
  Supabase Dashboard
  → **Authentication → Providers → X/Twitter** (OAuth 2.0 app client
  ID/secret); register `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback` as an
  Authorized redirect URI on the X app too. Verify with `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"`: `methods.x` is true when `external.x` or `external.twitter` is true; hosted settings list only the legacy `twitter` flag (false while X OAuth 2.0 is on), so with neither true `authMethods()` falls back to an authorize probe (`docs/auth/oauth.md`).
- **Email (magic link)**: on by default; branded by the Send Email hook
  (`AUTH-SETUP.md` §1), with `supabase/templates/magic-link.html` as the
  hook-off fallback.
- **Phone (SMS)**: no custom provider code needed — the phone panel
  (`components/auth/phone/PhonePanel.tsx`) calls
  `signInWithOtp({ phone })` / `verifyOtp({ ..., type: "sms" })`.
  Click-path: Supabase Dashboard → **Authentication → Hooks → Send SMS hook**,
  then **Authentication → Providers → Phone** (enable), in the order in
  `AUTH-SETUP.md` §2: with the hook on, Supabase ignores its own SMS provider
  and template. Verify with `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"`: `methods.phone` is `external.phone`.
- **Wallet (Solana/Ethereum)**: no custom provider code needed — the wallet
  flows call `signInWithWeb3` with `chain: "solana"` / `chain: "ethereum"`
  (per the installed `@supabase/supabase-js` `2.117.2`) from `lib/auth/wallet/`.
  Click-path: Supabase Dashboard → **Authentication → Providers → Web3**
  (enable the Solana AND Ethereum toggles individually — the panel offers both
  chains, so a user picking the disabled one hits a sign-in failure even with
  the key lit); users still need a wallet: an installed one, a wallet app opened
  through a deep link, or the "Other wallets" catch-all when
  `NEXT_PUBLIC_REOWN_PROJECT_ID` is set. Verify with `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"`: `methods.wallet` is true when any `web3*` key in `external` is true.
  Note: hosted settings may list no `web3*` keys at all; then `authMethods()`
  (`lib/auth/core/methods.ts`) decides with one probe of the web3 token endpoint.
  Confirm in the dashboard that a Web3 provider toggle is actually on rather
  than trusting a lit key.

Also confirm **Authentication → URL Configuration**: Site URL = production
origin (`https://www.spectrumweb.co`), plus Redirect URLs registering
`<origin>/auth/callback` and `<origin>/auth/confirm` (plus
`https://www.spectrumweb.co/**`, which the Web3 sign-in message's `/login` URI
needs) for EVERY origin sign-in runs from — production plus any preview deployments — because the
start route builds the callback URL from `NEXT_PUBLIC_SITE_URL`, or the request's
origin when it is unset (`origin()` in `lib/http.ts`), and an unlisted origin is
rejected; add each preview origin when it is
used. The provider callback is Supabase-owned
(`https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback`); it only gets
registered on the Google/X OAuth clients as an Authorized redirect URI —
never `spectrumweb.co/api/auth/google/callback` (does not exist).

`GOOGLE_REFRESH_TOKEN` (service OAuth for Calendar/Gmail, GMAIL-SETUP §2) is
unrelated to user sign-in — it never enables or fixes the Google key. Verify
any provider flag with `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"` (find the publishable key in Supabase Dashboard → Project Settings → API or Vercel env; same call `authMethods()` makes): `external.google: true/false` is the source of truth.

## 4. Fully branded path (done — active wherever the service key exists)

`SUPABASE_SERVICE_ROLE_KEY` is set in Vercel production: `POST
/api/auth/recovery` mints links with `auth.admin.generateLink({ type:
"recovery", email })`, mails `<origin>/auth/confirm?token_hash=<hashed_token>&type=recovery&next=/account`
(the form `/auth/confirm` verifies), sends
`emails/auth/PasswordReset.tsx` (mirrors `MagicLink.tsx`) via the
`mailPasswordRecovery` mailer through `sendEmail()`, and the SignIn
"Trouble signing in?" panel posts to that route. Nothing further needed; §1–§2
only matter if the Send Email hook is turned off.
