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
