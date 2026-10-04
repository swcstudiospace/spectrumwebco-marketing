# DASHBOARD-NOTE — Auth recovery (passwordless app)

## Why this file exists

`SUPABASE_SERVICE_ROLE_KEY` lives in the Vercel **production** env only (never
local, never committed). The app now implements both paths: `POST
/api/auth/recovery` mints a `recovery` link via `auth.admin.generateLink` and
sends the branded `emails/auth/PasswordReset.tsx` template through Resend
(`mailPasswordRecovery`) when the service key is configured, and falls back to
`resetPasswordForEmail` (Supabase sends its own template) when it is absent.
Either way the route replies `{ ok: true }` (no account enumeration).

So the dashboard steps below (§1–§2) are the **fallback story**: they brand the
Supabase-native email used wherever the service key is absent (local/dev). No
secrets were added to the repo.

Flow check, verified against repo: `/auth/callback` exchanges the `?code=` from
the recovery link via `exchangeCodeForSession` (correct for this call), and
`/auth/confirm` already passes any `type=` (including `recovery`) straight to
`verifyOtp`, so no route changes were needed.

## 1. Brand the recovery email (Supabase dashboard)

1. Open Project → **Authentication → Email Templates → "Reset password"**
   (labelled "Reset Password" / `recovery` in some versions).
2. Set **Subject** to: `Get back into your Spectrum Web Co account`
3. Replace the body with brand copy, keeping the `{{ .ConfirmationURL }}` token:
   - Heading: `Trouble signing in?`
   - Lede: `Tap the button below to get back into your Spectrum Web Co account. No password needed.`
   - Button → `{{ .ConfirmationURL }}`, label `Recover my account`
   - Small print: `This link expires shortly and can only be used once. If you didn't ask for it, ignore this email — your account stays as it is.`
4. Set the **Sender name** to `Spectrum Web Co` (same step as §2 if SMTP is on).
5. Send yourself a test via the SignIn "Trouble signing in?" panel.

## 2. Route Supabase mail through Resend (custom SMTP, optional but recommended)

Without this, recovery mail leaves via Supabase's shared sender (worse
deliverability, off-brand `from`). With it, the dashboard template above is
delivered by Resend:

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
(`2.117.2`): provider `"x"` is valid, `verifyOtp({ type: "sms" })` is correct,
magic-link / OAuth / Web3 call shapes match. No code fixes were needed. What
remains is dashboard config. Evidence: `authMethods()` in `lib/auth-methods.ts` reads
`GET https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings` and maps `external.*` flags to methods;
the `keys` array in `SignIn` renders any method with `on: false` as
`disabled` + "Soon", and OAuth posts `redirectTo: callback()` where `callback()`
is `` `${origin}/auth/callback` `` (`oauth()` / `callback()` in `SignIn`); the
app routes `app/auth/callback/route.ts`, `app/auth/confirm/route.ts`, and
`app/auth/signout/route.ts` all exist, while grep confirms there is NO
`/api/auth/google/callback` route anywhere — never register one. Note two
non-dashboard causes of a grey key: missing Supabase env vars (`!supabaseReady`
→ `NONE`, every key grey) and a failing settings fetch (catch / non-OK →
email-only, Google stays grey with the provider on). Rule them out by verifying
the Supabase env is present and running `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"` (find the publishable key in Supabase Dashboard → Project Settings → API or Vercel env; same call `authMethods()` makes), inspecting
`external.google`.

- **Google (greyed-out "Soon" = provider off here, not a code/PR issue).**
  Merged PRs #8/#9 covered only the Calendar/Gmail service OAuth, not user
  sign-in. Click-path: Supabase Dashboard → select the project →
  **Authentication → Providers → Google → Enable**, paste the Google Cloud
  OAuth client ID/secret, save. A greyed-out Google key means
  `methods.google === false`, i.e. the dashboard flag is off.
- **X (Twitter)**: same path under **Authentication → Providers → X/Twitter**
  (OAuth 2.0 app client ID/secret); `methods.x` is `external.x || external.twitter`
  (the `x` mapping in `authMethods()`).
- **Email (magic link)**: on by default; brand the "Magic Link" template as in §1.
- **Phone (SMS)**: enable Phone provider + Twilio credentials; set SMS template.
- **Wallet (Solana/Ethereum)**: enable the Web3 providers; users still need a
  browser wallet installed (`noWallet` message covers the missing case).

Also confirm **Authentication → URL Configuration**: Site URL = production
origin (`https://www.spectrumweb.co`), plus Redirect URLs covering
`<origin>/auth/callback` (and `/auth/confirm`, plus preview deployments if
used). On the Google/X OAuth clients register the Supabase project callback
`https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback` as an Authorized redirect URI —
never `spectrumweb.co/api/auth/google/callback` (does not exist).

`GOOGLE_REFRESH_TOKEN` (service OAuth for Calendar/Gmail, GMAIL-SETUP §2) is
unrelated to user sign-in — it never enables or fixes the Google key. Verify
any provider flag with `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"` (find the publishable key in Supabase Dashboard → Project Settings → API or Vercel env; same call `authMethods()` makes): `external.google: true/false` is the source of truth.

## 4. Fully branded path (done — active wherever the service key exists)

`SUPABASE_SERVICE_ROLE_KEY` is set in Vercel production: `POST
/api/auth/recovery` mints links with `auth.admin.generateLink({ type:
"recovery", email, options: { redirectTo: "<origin>/auth/confirm" } })`, sends
`emails/auth/PasswordReset.tsx` (mirrors `MagicLink.tsx`) via the
`mailPasswordRecovery` mailer through `sendEmail()`, and the SignIn
"Trouble signing in?" panel posts to that route. Nothing further needed; §1–§2
remain the fallback story for envs without the key.
