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
remains is dashboard config — enable each under **Authentication → Providers**
(or it renders "Soon" / the `unavailable` message by design):

- **Google / X (Twitter)**: enable each OAuth provider, add client ID/secret.
- **Email (magic link)**: on by default; brand the "Magic Link" template as in §1.
- **Phone (SMS)**: enable Phone provider + Twilio credentials; set SMS template.
- **Wallet (Solana/Ethereum)**: enable the Web3 providers; users still need a
  browser wallet installed (`noWallet` message covers the missing case).

Also confirm **Authentication → URL Configuration**: Site URL = production
origin, plus Redirect URLs covering `<origin>/auth/callback` (and preview
deployments if used).

## 4. Fully branded path (done — active wherever the service key exists)

`SUPABASE_SERVICE_ROLE_KEY` is set in Vercel production: `POST
/api/auth/recovery` mints links with `auth.admin.generateLink({ type:
"recovery", email, options: { redirectTo: "<origin>/auth/confirm" } })`, sends
`emails/auth/PasswordReset.tsx` (mirrors `MagicLink.tsx`) via the
`mailPasswordRecovery` mailer through `sendEmail()`, and the SignIn
"Trouble signing in?" panel posts to that route. Nothing further needed; §1–§2
remain the fallback story for envs without the key.
