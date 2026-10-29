# Gmail inbound — human setup steps

Poll route `GET /api/gmail/inbound` (every 15 min via `vercel.json` cron) reads
unseen mail in the `ove@spectrumweb.co` inbox and stores each message through
the Convex `inbound:recordInbound` mutation. Everything below is human-only:
OAuth consent clicks, API enablement, and secret entry.

## 0. What Vercel already has (names only, checked 2026-10-03 via `vercel env ls`)

- Connected: Supabase integration (`SUPABASE_*`, `NEXT_PUBLIC_SUPABASE_*`,
  `POSTGRES_*`), `CONVEX_DEPLOY_KEY` (Preview + Production),
  `SITE_SERVER_SECRET`, `EMAIL_FROM`, `CONTACT_TO_EMAIL`.
- NOT connected: Resend (`RESEND_API_KEY` absent in every environment),
  Google OAuth (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` /
  `GOOGLE_REFRESH_TOKEN` absent), `CRON_SECRET`, Agent Email (no related vars),
  public Convex URL (`NEXT_PUBLIC_CONVEX_URL` absent).

## 1. Google Cloud: enable Gmail API + consent

1. In the same Google Cloud project that owns the existing Calendar OAuth
   client, open **APIs & Services → Library** and enable **Gmail API**.
2. Under **OAuth consent screen**, confirm `ove@spectrumweb.co` is a test user
   (while the app is in Testing mode) or publish the app.
3. Add the Gmail readonly scope alongside the existing calendar scopes:
   `https://www.googleapis.com/auth/gmail.readonly`
   (add `.../auth/gmail.modify` now too if we later want to mark mail read).

## 2. Mint a refresh token with the Gmail scope

1. In `scripts/google-token.mjs`, confirm `https://www.googleapis.com/auth/gmail.readonly`
   is already present in the `scopes` array — no re-edit needed; only add
   further scopes (e.g. `.../auth/gmail.modify`) if step 1.3 calls for them.
2. Mint with the PRODUCTION OAuth client — if no Google OAuth client exists yet,
   create one in the same Cloud project first (Credentials → Create Credentials
   → OAuth client ID) and keep its id + secret; they land in Vercel via the §3
   table. The runtime never does an OAuth redirect (`lib/google.ts` and
   `lib/gmail.ts` use the `refresh_token` grant server-side), and a refresh token
   is bound to client + user + scopes, not to a redirect URI or environment, so a
   token minted this way is production-valid. Do NOT use the app's
   `/auth/callback` (Supabase Auth) as the Google redirect — nothing captures
   the `?code=` there.
3. Pull the prod credentials into a private temp file outside the repo (`PROD_ENV=$(mktemp /tmp/swc-prod.XXXXXX) && chmod 600 "$PROD_ENV" && vercel env pull "$PROD_ENV" --environment=production --yes` — exposes them without dashboard copy-paste and keeps them out of Next.js autoloading; `mktemp` + `chmod 600` so the path is unpredictable and readable only by you even on a shared machine; the `&&` chain stops if temp-file creation fails so secrets never fall back to a repo `.env.local`; `--yes` authorizes overwriting the just-created temp file non-interactively), then for a Web client temporarily
   add `http://localhost:5178` to Authorized redirect URIs in Google Cloud →
   Credentials → that same prod client; for a Desktop client nothing to register
   (loopback redirect works as-is).
4. Load the temp file (`set -a; source "$PROD_ENV"; set +a`, or export
   `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` by hand — plain node does not read
   the file), then run `node scripts/google-token.mjs` locally, sign in as `ove@spectrumweb.co`,
   and copy the printed `GOOGLE_REFRESH_TOKEN` (re-consent is required even though
   a calendar token already exists — the old token lacks the Gmail scope). Remove
   `http://localhost:5178` from the client's redirect URIs after, and delete the temp file (`rm -f "$PROD_ENV"` — it holds every Production secret and must not linger on disk or be committed).
5. Testing-mode expiry: if the OAuth consent screen stays in Testing mode the
   refresh token expires after 7 days, so re-mint weekly and each time update
   `GOOGLE_REFRESH_TOKEN` in Vercel (Production, and Preview if enabled) then
   redeploy — otherwise production keeps serving the expired token and Calendar
   + Gmail fail. If `spectrumweb.co` is a Google Workspace domain, switch the
   consent screen to Internal instead (no expiry, no verification); otherwise
   publish the app and complete verification for a durable token.
6. No refresh token: if the minter prints `No refresh token returned`, inspect the
   printed token response in the terminal — if it carries an `error` field, fix that
   first (client id/secret, redirect URI); if it succeeded but has no `refresh_token`,
   re-run `node scripts/google-token.mjs` once for a clean consent (minter forces
   `prompt=consent` + `access_type=offline`). Only as a last resort revoke the old grant
   (Google account → Third-party access); revocation immediately breaks the live Calendar/Gmail integration until the new token is stored and redeployed.

## 3. Vercel env vars (Dashboard → project → Settings → Environment Variables)

Set for **Production** (and Preview if the cron should run there):

| Var | Value |
| --- | --- |
| `GOOGLE_CLIENT_ID` | existing OAuth client id |
| `GOOGLE_CLIENT_SECRET` | existing OAuth client secret |
| `GOOGLE_REFRESH_TOKEN` | token minted in step 2 |
| `CRON_SECRET` | fresh random string (`openssl rand -hex 32`); Vercel cron sends it as the `Authorization: Bearer` header automatically |
| `RESEND_API_KEY` | see §4 |
| `NEXT_PUBLIC_CONVEX_URL` | Convex deployment URL (sibling Convex slice owns the schema; without it the route returns `{ok:false, error:"store_not_configured"}`) |

## 4. Resend vs Agent Email — decision: Resend

Use **Resend**. Outbound mail (`lib/email.ts`, `lib/mailers.tsx`,
`lib/gmail.ts` `sendReply`) is already coded against the Resend transport
(`POST https://api.resend.com/emails`, `EMAIL_FROM` sender). No Agent Email
integration is connected to the project, and adopting it would mean rewriting
that transport. Human steps:

1. Vercel Dashboard → project → **Integrations** → add **Resend** (or paste a
   key from resend.com/api-keys as `RESEND_API_KEY`).
2. In Resend, verify the `spectrumweb.co` domain and keep
   `EMAIL_FROM` as `Spectrum Web Co <ove@spectrumweb.co>`.

## 5. Verify (human)

1. `vercel env ls` shows the §3 names on Production.
2. Trigger the route manually with the bearer token; expect `{ok:true, stored:n}`.
3. Vercel Dashboard → **Crons** shows `/api/gmail/inbound` on a 15-minute schedule.
4. First real unseen mail in the inbox appears in the Convex `inboundEmails` table.

## 6. Google sign-in fails ("Access blocked...") or button greyed out ("Soon") — troubleshooting (user sign-in, NOT this integration)

This section is about the site's Google **sign-in** button. It is unrelated
to the Calendar/Gmail service OAuth in §1–§3 above — merged PRs #8/#9 covered
only that service OAuth.

User facts (2026-10-04): Supabase settings shows `external.google: true`, yet
login still fails with the Google-side error `Access blocked: This app's
request is invalid`, and no callback was ever registered on the Google Cloud
OAuth client. That combination is the missing Google-side redirect
registration — not a Supabase flag, not code.

1. **MANDATORY step 1 — register the Supabase callback on the Google OAuth
   client.** In Google Cloud Console → **APIs & Services → Credentials** →
   open the SAME OAuth client whose ID/secret is pasted in Supabase (step 2)
   → **Authorized redirect URIs** → add
   `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback` (Supabase performs the
   provider exchange there) and save. This MUST be a **Web application**
   OAuth client: Supabase sign-in requires registering the callback as an
   Authorized redirect URI, and Desktop clients have no redirect-URI field so
   they can never satisfy this step (a Desktop client is fine for the
   Calendar/Gmail minter in §2, not for sign-in) — if only a Desktop client
   exists, create a separate Web-application client for sign-in and use its
   ID/secret in Supabase. Until this exact URI is registered,
   Google rejects the request with `Access blocked: This app's request is
   invalid` even while `external.google` is `true`. This step cannot be
   skipped or done Supabase-side — there is no other place to fix that error.
   Registering the callback alone is not enough while the consent screen is
   still in Testing mode: publish the app (see the §1 Testing-mode note), or
   add every intended sign-in user as a tester — `ove@spectrumweb.co` alone
   only covers the owner, and any other visitor stays blocked with an access
   error.
2. **Supabase provider flag (the greyed-out "Soon" cause).** `authMethods()`
   in `lib/auth/core/methods.ts` reads
   `GET https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings` and maps `external.google` to
   `methods.google`; the `keys` array in `components/auth/AuthKeys.tsx` renders any method with
   `on: false` as `disabled` + "Soon". So `methods.google === false` (provider
   off) is the expected greyed-out state — but `authMethods()` also yields
   `false` when Supabase env vars are missing (it returns every method as
   unavailable, every key greyed out, not just Google) or when the settings fetch fails
   (a non-OK response or an error falls back to email-only, so Google stays grey even
   with the provider on). Rule out those two before touching the dashboard:
   (a) verify `NEXT_PUBLIC_SUPABASE_URL` (+ publishable key) are present in the
   deployed env; (b) `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"` (find the publishable key in Supabase Dashboard → Project Settings → API or Vercel env; same call `authMethods()` makes) and inspect `external.google`.
   Click-path when the flag really is off: Supabase Dashboard → select the
   project → **Authentication → Providers → Google → Enable**, paste the Google
   Cloud OAuth client ID/secret, save. Sign-in starts at
   `app/auth/start/[provider]/route.ts`, which calls
   `signInWithOAuth({ provider: "google", ... })` on the server with the callback
   `<origin>/auth/callback` — the app routes `app/auth/callback/route.ts`,
   `app/auth/confirm/route.ts`, and `app/auth/signout/route.ts` all exist.
3. **Supabase redirect allowlist: register every sign-in origin.** In Supabase Dashboard →
   **Authentication → URL Configuration**, keep Site URL
   `https://www.spectrumweb.co` and register Redirect URLs
   `https://www.spectrumweb.co/auth/callback` and
   `https://www.spectrumweb.co/auth/confirm` — plus `<preview-origin>/auth/callback`
   (and `/auth/confirm`) for EVERY origin sign-in runs from, including any
   preview deployments, because `callback()` in `SignIn` builds
   `` `${origin}/auth/callback` `` from the browser's actual origin and an
   unlisted origin is rejected. The provider callback is Supabase-owned
   (`https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback`); it only gets
   registered at Google (step 1), never edited in Supabase.
   Never register `spectrumweb.co/api/auth/google/callback` — grep over the repo
   confirms no `/api/auth/google/callback` route exists anywhere.
4. **X / SMS / Web3 need no custom provider code either.** All three already
   flow through Supabase Auth: the X key goes through `/auth/start/x`
   (`signInWithOAuth({ provider: "x", ... })` on the server), the phone panel
   (`components/auth/phone/PhonePanel.tsx`) calls
   `signInWithOtp({ phone })` / `verifyOtp({ ..., type: "sms" })`, and the
   wallet flows (`lib/auth/wallet/`) call `signInWithWeb3` with `chain: "solana"` / `chain:
   "ethereum"` (per the installed `@supabase/supabase-js` `2.117.2`). What
   remains is dashboard config only — Supabase Dashboard →
   **Authentication → Providers → X** (OAuth 2.0 client ID/secret), →
   **Hooks → Send SMS hook** and **Providers → Phone** (the order is in
   `AUTH-SETUP.md` §2), → **Providers → Web3** (Solana AND Ethereum toggles — enable
   each chain offered, since the wallet panel offers both and a user picking
   the disabled chain hits a sign-in failure) — when settings list `web3*` keys,
   `authMethods()` in `lib/auth/core/methods.ts` lights the wallet key if any is
   true; when they list none it asks one probe of the web3 token endpoint, so
   confirm a Web3 provider toggle is actually on in the dashboard rather than trusting
   a lit key. Verify each with `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"` and inspect the `external` flags (`x`/`twitter`, `phone`, `web3*`).
5. **`GOOGLE_REFRESH_TOKEN` (§2) is unrelated to user sign-in.** It is the
   service OAuth grant for server-side Calendar/Gmail access (`lib/google.ts`,
   `lib/gmail.ts` use the `refresh_token` grant; GMAIL-SETUP §2 mints it via
   `scripts/google-token.mjs`). It does not enable, disable, or fix the Google
   sign-in button.
6. **Verify.** `curl -s -H "apikey: <publishable-key>" "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/settings"` (find the publishable key in Supabase Dashboard → Project Settings → API or Vercel env; same call `authMethods()` makes); `external.google: true` means the
   dashboard provider is on and the sign-in key lights up, `false` means it is
   still off — unless every key is grey (missing Supabase env, `!supabaseReady`
   → `NONE`) or only email is lit (settings fetch failing, email-only
   fallback). No redeploy needed for a dashboard flag flip — the result is
   revalidated every 300 s (`authMethods()` passes `revalidate: 300`).
