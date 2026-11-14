# Sign-in: map and index

Spectrum Web Co signs members in through Supabase Auth only. Supabase is the identity of record (`auth.users`); the site's member row (`site_profiles`, one per user, `id` equal to `auth.users.id`) is created on the first sign-in. Convex is not wired to the identity: no Convex function reads one today ([convex.md](./convex.md)). The Supabase project is shared with other apps, so project-wide switches (Phone toggle, rate limits, CAPTCHA, redirect list) are never changed casually.

## The map

| Method | Where it starts | What Supabase does | Where the member is created | Document |
| --- | --- | --- | --- | --- |
| Google, X | A plain link to `/auth/start/google` or `/auth/start/x` (`app/auth/start/[provider]/route.ts`), same tab, works without JavaScript | OAuth with PKCE; returns a one-time code to `/auth/callback` | `app/auth/callback/route.ts` (`ensureMember`) | [oauth.md](./oauth.md) |
| Email link | `components/auth/EmailPanel.tsx` | Sends the link through our Send Email hook and Resend | `app/auth/confirm/route.ts` (or `/auth/callback` for a foreign origin) | [AUTH-SETUP.md](../../AUTH-SETUP.md) §1 |
| Text code | `components/auth/phone/PhonePanel.tsx` | Calls our Send SMS hook (`/api/auth/sms-hook`), then verifies the code | `POST /auth/member` (`ensureMember`) before the redirect; `app/account/page.tsx` also runs it on arrival | [sms.md](./sms.md), [sms-decision.md](./sms-decision.md) |
| Wallets (Ethereum, Solana) | `components/auth/wallet/*`: open-in-wallet links, injected providers, a lazy "Other wallets" catch-all | Verifies the signed message at `grant_type=web3` | `POST /auth/member` (`ensureMember`) before the redirect; `app/account/page.tsx` also runs it on arrival | [wallets.md](./wallets.md) |

Which keys are lit is decided by `authMethods()` in `lib/auth/core/methods.ts` from Supabase's public settings. The components read `NEXT_PUBLIC_REOWN_PROJECT_ID` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` themselves.

## Commands

```bash
# What works right now: read-only, one PASS/WARN/FAIL line per check, never a value.
node --env-file=.env.local scripts/auth-doctor.mjs
node --env-file=.env.local scripts/auth-doctor.mjs --strict      # a WARN also exits 1
SUPABASE_ACCESS_TOKEN=... node --env-file=.env.local scripts/auth-doctor.mjs   # adds the config.* checks; local shell only

# Unit tests for the auth code, the doctor and the docs guard
npx vitest run lib/auth app/auth app/api/auth lib/members.test.ts

# Browser tests run against a fake Supabase (e2e/support/fake-supabase.mjs), never the live project
npm run build:e2e && npx playwright test e2e/login.spec.ts e2e/auth-oauth.spec.ts e2e/auth-wallet.spec.ts e2e/auth-phone.spec.ts
```

The bundle-size script and its notes are `scripts/auth-bundle-size.mjs` and `docs/auth/bundle-size.md`, measured in plan 57-01 (not linked here until that file lands).

## Index

- [architecture.md](./architecture.md): modules, the shared contract, data flow per method, where state lives, the identity model, why there is no Edge Function.
- [mobile-troubleshooting.md](./mobile-troubleshooting.md): symptom, cause, action; how to read a reference id.
- [convex.md](./convex.md): why Convex is untouched and the exact configuration for later.
- [owner-checklist.md](./owner-checklist.md): every dashboard, device and decision item, once, in order.
- [oauth.md](./oauth.md): Google and X settings, failure codes, logs.
- [wallets.md](./wallets.md): wallet matrix, deep links, relay, owner steps.
- [sms.md](./sms.md) and [sms-decision.md](./sms-decision.md): text sign-in as built, and the provider and sender decision record.
- [AUTH-SETUP.md](../../AUTH-SETUP.md): the dashboard setup, in the order to do it.
