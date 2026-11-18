# Owner checklist: every dashboard, device and decision item

Every action here is something only the owner can do: a dashboard, a credential, a phone or a decision. **None of them is done by the code and none is reported as done.** Names of variables only; no value belongs in this file. Each item says where to do it, what to do, which doctor check (`node --env-file=.env.local scripts/auth-doctor.mjs`) or manual check confirms it, and what it blocks.

**The Supabase project `xpfoidcvbwmpbwodjvqb` ("ClippyOS") is shared with other apps.** Project-wide switches (the Phone provider, rate limits, CAPTCHA, the redirect list, manual linking) change what every app on it can do. Each item below names that risk where it applies; coordinate before changing one.

## Ordering rules

**Switch the Phone provider on in Supabase only after `SEND_SMS_HOOK_SECRET` and the sender variables are live in Vercel and the site is redeployed.** Switching it on first makes every text request fail with a 500 for the visitor.

**Run the member backfill (item 17: `node scripts/backfill-members.mjs` as a dry run, then with `--apply`) before switching Phone on (item 4) or setting the Reown id that opens "Other wallets" (item 10).** Text and wallet sign-ins create the member row from the browser (`POST /auth/member`), so a text or wallet user whose call never happened has none; backfilling first means those methods open to more people with no earlier user still missing a row.

Everything else below is independent unless an item says "after".

## Last read from the live project (2026-10-28, read-only)

| Setting | Value | Doctor check |
| --- | --- | --- |
| Google, X (OAuth 2.0), email, Ethereum and Solana wallets | on | `google.enabled`, `x.redirect`, `email.enabled`, `config.web3` |
| Phone provider (`external_phone_enabled`) | **off** | `phone.enabled` WARN `provider_off` |
| Send SMS hook (`hook_send_sms_enabled`) | on, pointing at the production site | `config.phone_hook` WARN `phone_off_hook_on` |
| Send Email hook | on | `config.hooks` |
| `rate_limit_email_sent` | **2 per hour**, project-wide | `config.email_rate` WARN `below_floor` |
| `rate_limit_sms_sent` | 30 per hour, project-wide | `config.sms_rate` |
| `external_x_email_optional` | on | `config.x_email_optional` |
| CAPTCHA (`security_captcha_enabled`) | off | `config.captcha` |
| Manual linking (`security_manual_linking_enabled`) | off | not checked |
| OTP: SMS 6 digits, 300 s; email 8 digits, 3600 s | as listed | not checked |

Vercel Production was last seen **without** `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` and `SEND_SMS_HOOK_SECRET` (names only). Re-read the live state before acting: it moves.

## Items, in order

### 1. The old phone: details and an on-device test

- **Where**: the owner's phone.
- **Do**: tell us the model, the system version and the browser (and version); how the login page was opened (a typed address, or a link inside Gmail); whether the Google account's 2-step verification is a "Google prompt" in the Gmail app. Then try each method once and, on any failure, note the reference id from the **Support details** block.
- **Confirms with**: manual only; fill in the device matrix at the end of this page.
- **Blocks**: whether the Gmail-takeover report is understood and fixed. It is **not reproduced** and not verified: the causes in [mobile-troubleshooting.md](./mobile-troubleshooting.md) are ranked hypotheses.

### 2. Choose the text sign-in provider and sender (a decision)

- **Where**: [sms-decision.md](./sms-decision.md) (a decision record with prices, the sender-name rules and the owner prerequisites).
- **Do**: decide provider and sender name. There is no free production SMS. A named sender needs registration (ABN, registered business name, authorised contact, myID) and `SpectrumWeb` is the only form of the name that fits 11 characters; a numeric sender needs none. If the provider is not Twilio, a further code change is needed: only a Twilio adapter is built.
- **Confirms with**: manual. **Blocks**: items 3 and 4, and any real text sign-in. Until then the Phone key honestly reads "Soon".

### 3. Vercel sender and provider names for text sign-in (after item 2)

- **Where**: Vercel → Project → Settings → Environment Variables (Production).
- **Do**: set `AUTH_SMS_SENDER` and the provider credentials: today `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN`, with `TWILIO_FROM` staying the numeric meeting-text sender. (`SEND_SMS_HOOK_SECRET` follows in item 4: Supabase generates it.)
- **Confirms with**: manual (the names exist after a redeploy). **Blocks**: item 4.

### 4. Send SMS hook secret, then switch Phone on (after items 3 and 17)

- **Where**: Supabase → Authentication → Hooks → Send SMS hook; Vercel; then Authentication → Sign In / Providers → Phone.
- **Do**: first run the member backfill in item 17 (the dry run, then `--apply`). Then confirm the hook URL is the production `/api/auth/sms-hook`; use the secret shown when the hook is created (if the existing one is no longer to hand, generate a new one), put it into Vercel as `SEND_SMS_HOOK_SECRET`, redeploy, save the hook; only then enable Phone, OTP expiry 300 s, length 6. **Shared project**: the toggle is project-wide; other apps that never offered phone sign-in are unaffected unless they call it.
- **Confirms with**: `sms.hook` PASS (the route answers 401 to an unsigned call; it also answers 401 while the secret is missing, so this proves deployment, not the secret), then `config.phone_hook` PASS, `phone.enabled` PASS, and a real code on an Australian handset (manual; no handset was available).
- **Blocks**: text sign-in.

### 5. Rate limits

- **Where**: Supabase → Authentication → Rate Limits.
- **Do**: raise "emails sent per hour" well above **2** (it is project-wide: it throttles email sign-in for every app, so email cannot be a real method until it is raised; coordinate the new number). After Phone is on, lower "SMS sent per hour" to about 10 (it is 30 now, project-wide; each text costs money).
- **Confirms with**: `config.email_rate` PASS (10 or more), `config.sms_rate` PASS. **Blocks**: reliable email links.

### 6. CAPTCHA (a decision: leave it off for now)

- **Where**: Cloudflare (Turnstile widget), Supabase → Authentication → Attack Protection, Vercel.
- **Do**: **do not enable it yet.** It is project-wide, and only the text panel sends a Turnstile token (`components/auth/phone/PhonePanel.tsx`); the email panel (`components/auth/EmailPanel.tsx`) and both wallet grants (`lib/auth/wallet/evm.ts`, `lib/auth/wallet/solana.ts`) send none. With CAPTCHA on, Supabase demands a token on `/otp` and the web3 grant, so email and wallet sign-in would fail for everyone, and so would every other app on the shared project that signs in by email, phone or password without a token (security review SEC-02). Enable it only after (1) email and wallet sign-in send tokens (a tracked follow-up, not built in this change) and (2) the other apps on the project are checked. Then: create the widget, put the secret in Supabase, set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in Vercel, **redeploy** (`NEXT_PUBLIC_*` is inlined at build) and turn it on in Supabase last. Today the real controls are the Australia-only check in the hook, the Supabase rate limits (item 5) and the provider's geo permissions and spend alerts (item 16).
- **Confirms with**: `config.captcha` (FAIL `captcha_on_email_wallet_no_token` whenever Supabase has CAPTCHA on, with or without a site key, because email and wallet sign-in send no token; WARN `site_key_set_captcha_off` when a site key is set and Supabase CAPTCHA is off). **Blocks**: nothing today; it is a later hardening step, and it must wait for the token follow-up.

### 7. Other Supabase switches to consider (decisions)

- **Manual linking** (`security_manual_linking_enabled`, off): controls only the `linkIdentity` API. It is not what stops one person's Google and email sign-ins becoming one member: Supabase links identities that share a verified email automatically ([architecture.md](./architecture.md), "Identity model"). Turning it on would be needed before a wallet, text or email-less X member could be merged with an email member, and that needs product work (`linkIdentity`) that is not built.
- **`external_x_email_optional`** (on): leave on, so an X account without an email can sign in. Turning it off locks those people out.
- **Confirms with**: `config.x_email_optional`. **Blocks**: nothing.

### 8. X Developer Portal

- **Where**: developer.x.com → the app → User authentication settings, and the billing page.
- **Do**: type **Web App**, **Request email from users** ON, the Supabase callback as the callback URI, website, privacy and terms URLs set, and a positive API credit balance (X bills the profile call on every sign-in).
- **Confirms with**: `x.redirect` PASS (the provider is reachable); the real round trip on a phone is manual. X's own phone-browser behaviour (404 when logged out of x.com, "Something went wrong" after consent) is external.
- **Blocks**: X sign-in for everyone if the credit balance is empty.

### 9. Google Cloud

- **Where**: Google Cloud Console → APIs and Services.
- **Do**: the Web application OAuth client's only authorized redirect URI is the Supabase callback; the consent screen's publishing status is **In production**, not Testing; run one diagnostic sign-in with the 2-step method set to something other than Google prompt (item 1).
- **Confirms with**: `google.redirect` PASS; the real round trip is manual. **Blocks**: Google sign-in for anyone not listed as a test user, if left in Testing.

### 10. Reown (the "Other wallets" catch-all, after item 17)

- **Where**: dashboard.reown.com, Vercel.
- **Do**: first run the member backfill in item 17 (the dry run, then `--apply`) and settle the licence decision in item 13 (and the privacy wording in item 14); then create a free project; allow-list the production and preview origins if the dashboard offers it [INFERENCE: not verified]; set `NEXT_PUBLIC_REOWN_PROJECT_ID` in Vercel (Production and Preview); **redeploy**. The id is read at build time and is the switch for the Reown code itself: while it is unset, the build contains no Reown or WalletConnect library code at all (see [wallets.md](./wallets.md), "Build gate"), so setting it and redeploying is the moment the library starts to be distributed.
- **Confirms with**: the "Other wallets" entry appears (manual). **Blocks**: wallets that have no deep link or injected provider. Until the id is set the entry stays hidden and the library is not part of the build.

### 11. URL configuration

- **Where**: Supabase → Authentication → URL Configuration.
- **Do**: Site URL `https://www.spectrumweb.co`; redirect list with `/auth/callback`, `/auth/confirm` and the `/**` pattern (it covers the Web3 sign-in message URI); add `http://localhost:3000/**` and the preview host pattern if you sign in there. Leave other apps' entries alone.
- **Confirms with**: `config.site_url` (FAIL `canonical_host_missing`) and `config.redirects`, which matches the real return URLs `https://www.spectrumweb.co/auth/callback?next=%2Faccount&provider=google` and `https://www.spectrumweb.co/auth/confirm` the way Supabase does (the Site URL is always accepted; any other URL needs an entry whose glob matches the whole URL including the query, so `/auth/callback` alone does not cover the callback but `/auth/callback*` or `/**` does): FAIL `callback_url_not_allowed` or `return_urls_not_allowed`, WARN `confirm_url_not_allowed`. **Blocks**: wallet sign-in and previews.

### 12. Push and pull-request decision

- **Where**: the branch `feat/auth-mobile-login`, local only until you confirm.
- **Do**: decide whether to push and open a pull request. Nothing was pushed, deployed, or written to Supabase, Vercel, Convex or GitHub.
- **Blocks**: every item above that needs a deployed build (3, 4, 10). Item 13 must be settled before `NEXT_PUBLIC_REOWN_PROJECT_ID` is set, not before the first deploy.

### 13. Reown and WalletConnect licence, attribution and thresholds (decide before setting `NEXT_PUBLIC_REOWN_PROJECT_ID` and redeploying)

- **Where**: the site's legal or about page (`lib/legal.ts`), `public/licenses/`, and [wallets.md](./wallets.md) ("Licence").
- **Do**: the sign-in screen shows a legal notice and a licence copy beside "Other wallets", and the licences are kept in `public/licenses/`. The Reown licence says the notice goes in the product's notices, readme or about section, so **the owner decides the final placement**. Also accept the arbitration clause and the thresholds: a commercial licence is needed beyond 500 monthly authenticated users or 2.5 million RPC calls (`node_modules/@walletconnect/core/LICENSE.md`; the thresholds may change). **This has to be settled before you set `NEXT_PUBLIC_REOWN_PROJECT_ID` and redeploy** (security review SEC-06): while the variable is unset the build contains no `@reown/*` or `@walletconnect/*` code (`next.config.ts` defines it blank and `lib/auth/wallet/relay.ts` imports the library only behind it; measured in [wallets.md](./wallets.md), "Build gate"), so the code is not distributed until then. The alternative is to hold the `@reown/*` and `@walletconnect/*` dependencies back.
- **Confirms with**: manual (read the rendered notice on `/login` and the legal page). **Blocks**: setting `NEXT_PUBLIC_REOWN_PROJECT_ID` in Vercel; nothing else, since the default build carries no Reown code.

### 14. Privacy policy wording for the new third parties

- **Where**: `lib/legal.ts` (the privacy page's list of processors).
- **Do**: the list names Vercel, Supabase, Resend, Tavus, Google, X, an SMS delivery provider, GitHub and "your chosen wallet". It now also needs **WalletConnect (Reown)** (`api.web3modal.org`, `verify.walletconnect.org`, `pulse.walletconnect.org`, `relay.walletconnect.org`; IP address, user agent and connect events, sent even with analytics switched off, [wallets.md](./wallets.md)) and **Cloudflare Turnstile** (`challenges.cloudflare.com`, loaded when the text panel opens with a site key set). The owner reviews the wording; the code does not decide it.
- **Confirms with**: manual. **Blocks**: nothing in the code; it is a disclosure decision (security review SEC-07).

### 15. One-time check: an X login with an unconfirmed email

- **Where**: a test X account, the production or a preview deployment, Supabase → Authentication → Users.
- **Do**: put an email address that you do **not** confirm with X on a test X account, where that address already belongs to an email or Google member; sign in with X; confirm in the Users list that a separate member was created and the existing member gained no X identity. This tests that GoTrue's X provider uses only `confirmed_email` and marks it verified (`internal/api/provider/x.go`, per `/tmp/swc-auth/recon-rb.md` lines 158-162: read from source, not run), with `external_x_email_optional` on. Do it before relying on X in production (SEC-05).
- **Confirms with**: manual. **Blocks**: nothing in the code; it settles whether an attacker can pre-link into a victim's member through X.

### 16. Phone provider abuse posture (a decision, before switching Phone on)

- **Where**: Supabase Authentication → Rate Limits; the SMS provider's console; [sms-decision.md](./sms-decision.md).
- **Do**: decide whether to accept what stays open once Phone is on. The Australia-only check runs in the hook, **after** GoTrue has created the unconfirmed phone user and spent the shared SMS budget (`rate_limit_sms_sent`, 30 per hour live), so a direct caller using the public key can burn that budget with foreign numbers while no text leaves. The same caller can exhaust it, and the 2 per hour email limit, for every app on the project. One text per minute per number to an Australian mobile is harassment capacity, bounded only by that budget (about 30 texts an hour, SEC-10). Controls available: lower the SMS limit (item 5), the provider's geo permissions on Australia and a usage trigger or spend alert (step 7 of the owner steps in sms-decision.md), and CAPTCHA once it is wired (item 6). Not built: per-number and per-IP caps in the hook.
- **Confirms with**: `config.sms_rate`; the rest is manual. **Blocks**: item 4's switch-on, if the owner does not accept the residual risk.

### 17. Member rows for earlier text and wallet sign-ins (backfill)

- **Where**: your own shell, in a checkout of this repo, using the production Supabase project's URL and service role key (the project's API settings in the Supabase dashboard). Nothing is set in Vercel.
- **Do**: run the dry run first, then apply. The script reads only these two variables from the command's environment (it never loads a `.env` file):

  ```bash
  BACKFILL_SUPABASE_URL=<production Supabase project URL> BACKFILL_SUPABASE_SERVICE_ROLE_KEY=<service role key> node scripts/backfill-members.mjs
  BACKFILL_SUPABASE_URL=<production Supabase project URL> BACKFILL_SUPABASE_SERVICE_ROLE_KEY=<service role key> node scripts/backfill-members.mjs --apply
  ```

  The first command is the dry run (the default): it reads only and prints counts and user ids. Check the `missing a member row` count, then run the second command. `--apply` inserts `public.site_profiles` rows only, one per text or wallet user who has none, with `id` and `display_name`; it does not change `auth.users`. It has not been run yet, and this change writes nothing to Supabase.
- **Shared project**: the script lists every auth user on the project, not only this site's, and inserts a row for every text or wallet user without one. Before `--apply`, check whether other apps on the project use `site_profiles` or sign users in by text or wallet (not checked here). If they do, agree the scope with their owners first.
- **Confirms with**: the dry run's counts; after `--apply`, the line `apply: inserted N of M row(s)`, then a second dry run that reports `dry run: nothing to backfill.` unless a text or wallet sign-in happened in between (manual, from the script's own output).
- **Blocks**: item 4's switch-on and item 10's Reown id (see "Ordering rules"). Text and wallet users without a `site_profiles` row keep none until this runs.

## Per environment

| | Production | Preview | Local |
| --- | --- | --- | --- |
| Always | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL` | the two Supabase names; `NEXT_PUBLIC_SITE_URL` unset | the two Supabase names in `.env.local` (this checkout's file may point at a different project from production: check) |
| Email | `SEND_EMAIL_HOOK_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM` | hooks call production | hooks call production |
| Text | `AUTH_SMS_SENDER`, `SEND_SMS_HOOK_SECRET`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | not needed | not needed |
| Wallet catch-all | `NEXT_PUBLIC_REOWN_PROJECT_ID` | same, to test | same, to test |
| CAPTCHA | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (only once item 6 allows CAPTCHA) | same | same |
| Doctor only | never | never | `SUPABASE_ACCESS_TOKEN`, local shell |
| Backfill script only (item 17) | never | never | `BACKFILL_SUPABASE_URL`, `BACKFILL_SUPABASE_SERVICE_ROLE_KEY`, local shell for that run |

## Supply-chain follow-ups found during this work (outside this change)

These are not part of the auth upgrade and were not acted on. Re-check each with `npm audit --omit=dev` before acting.

- **`next` 16.3.6** is flagged critical by the npm advisory database on 2026-10-28; the advisory ranges run up to 16.4.0 (the aggregate range is `16.0.0 - 16.4.0`), so a fix is 16.4.1 or later. The advisories include an image-optimisation remote-code-execution issue and a `use cache` remote-code-execution issue. **Verify whether they apply to this site** (which routes and features it uses) before acting, and upgrade in a dedicated pull request, not in this change.
- **`zod` 4.1.12** (a direct dependency, `^4.1.12`) is flagged high for advisory GHSA-mrhx-c7xc-m3w5, fixed from 4.6.6. The caret range allows the fix. Another agent may bump it within the range in this change; if `npm audit` still lists it, run `npm update zod` and re-test.

## Code follow-ups found during this work

- **Doctor `x.enabled` WARN `settings_report_off` is informational.** Hosted `/auth/v1/settings` carries only the legacy `twitter` flag (false) and no `x` key, so the public settings misreport X as off. `authMethods()` (`lib/auth/core/methods.ts`) keeps the precedence `"x" in ext || ext.twitter`: with no `x` key and a false `twitter` it falls back to the authorize probe, which reaches x.com, so X shows as on. The Management API agrees (`external_x_enabled` true). No change is needed; the precedence was restored in commit 46e4b51 and `methods.test.ts` pins the hosted shape.
- **`.env.local` in this checkout** names a Supabase project that is not the production one and was unreachable from here, so `node --env-file=.env.local scripts/auth-doctor.mjs` reports `FAIL settings.reachable network` until it points at the intended project.

## Device matrix (fill in; nothing here has been run)

Devices: the old phone, a recent iPhone, a recent Android. For each row record the result, the browser and version, the date, and on a failure the reference id from Support details.

| Method | Old phone | Recent iPhone | Recent Android |
| --- | --- | --- | --- |
| Google | | | |
| X | | | |
| Email link | | | |
| Text code | | | |
| MetaMask | | | |
| Coinbase Wallet | | | |
| Trust Wallet | | | |
| Phantom | | | |
| Solflare | | | |
| Backpack | | | |
| OKX | | | |
| Other wallets | | | |

Further checks that need a person: landscape on a phone with a notch, 200% text size on the login screen, VoiceOver and TalkBack passes of the single status line and the wallet sheet, X with and without the X app installed, and Gmail's own in-app tab. Detail per lane: [oauth.md](./oauth.md), [wallets.md](./wallets.md), [sms.md](./sms.md).

## What waits on a decision

Item 2 (SMS provider and sender), item 6 (CAPTCHA, shared project, off for now; confirmed 2026-11-18), item 7 (linking), item 12 (push or pull request) and item 16 (Phone abuse posture) are decisions, not tasks; item 15 is a one-time check. Items 13 (Reown licence and attribution) and 14 (privacy wording) were decided on 2026-11-15: keep the build gate and the current licence and privacy copy (phase 55 security record T-55-10, T-55-11). Until the open ones are made, text sign-in stays "Soon" and CAPTCHA stays off.
