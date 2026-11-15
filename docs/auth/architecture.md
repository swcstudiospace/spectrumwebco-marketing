# Sign-in architecture

Written 2026-10-28 for the mobile sign-in upgrade (phases 53 to 57). File paths are real; where a statement rests on a library or a service it names the source or says `[INFERENCE]`.

## Module ownership

Each lane owns its directory so parallel work never edits the same file. Core is shared and small; lanes plug into it with exhaustive types, so a code without a message fails to compile.

| Area | Files | Owns |
| --- | --- | --- |
| Core | `lib/auth/core/*` | Types, error codes and mapping from Supabase errors (`errors.ts`), the message index (`messages.ts`), the flow reducer and hook (`flow.ts`, `use-auth-flow.ts`), environment and capability detection (`environment.ts`), the pending-flow record (`pending.ts`), redacted logging (`log.ts`), the client reporter (`report.ts`), which methods are available (`methods.ts`) |
| Google and X | `lib/auth/oauth/*`, `components/auth/oauth/*`, `app/auth/start/[provider]/route.ts` | The start route, callback parameter mapping, the in-app browser notice |
| Wallets | `lib/auth/wallet/*`, `components/auth/wallet/*` | Detection, the registry and deep links, the Ethereum and Solana flows, the lazy relay |
| Text | `lib/auth/sms/*`, `components/auth/phone/*`, `lib/sms.ts`, `app/api/auth/sms-hook/route.ts` | Phone normalisation, the code state machine, CAPTCHA loader, the hook |
| Screen | `components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx`, `app/login/page.tsx` | One screen that composes the lanes and owns the single status line |
| Routes | `app/auth/{start/[provider],callback,confirm,signout,member}`, `app/api/auth/{email-hook,sms-hook,recovery,event}` | Redirect handling, the two Supabase hooks, account recovery, the client event beacon, the member write for browser-finished sign-ins |
| Session | `lib/supabase/{browser,server,config}.ts`, `proxy.ts` | Cookie sessions through `@supabase/ssr`; `proxy.ts` refreshes the session on `/account/*`, `/guides/*`, `/login`, `/auth/*` and `/api/account/*` |
| Member | `lib/members.ts` | `ensureMember`, `identityLabel` |

## The shared contract, in words

- **Flow phases** (`lib/auth/core/types.ts`): `idle`, `initiating`, `handoff` (the browser is leaving for a provider or wallet), `returning`, `success`, then the ends `cancelled`, `timeout`, `offline`, `rate_limited`, `not_configured`, `unsupported_env`, `unexpected`. While initiating, handing off, returning or succeeding the screen is busy, so a second tap cannot start a second flow.
- **`AuthFailure`**: `{ code, method?, ref, retryAfterSeconds? }`. It is plain data so it can cross from the server page to a client component.
- **Codes and messages**: the closed list of codes is the union of a common set and one per lane (`lib/auth/{oauth,wallet,sms}/codes.ts`). Supabase's own error codes are mapped to ours in one place (`fromSupabaseError`); a lane's table is consulted first for its own methods. Every code has one message with a tone and a next action (`describe`).
- **Pending flow record** (`auth.flow.v1`, `lib/auth/core/pending.ts`): a sign-in that leaves the page (a wallet app, a provider) stores routing facts only: a version, a flow id, the method, the phase, start and expiry times, a validated return path and a few short enumerated data keys (`chain`, `wallet`, `step`, `provider`, `attempt`). It expires **10 minutes** after it starts. The storage chain is `localStorage`, then `sessionStorage`, then memory, each checked for really working first (Safari private mode and blocked storage throw). The schema, not a blocklist, keeps tokens, signatures, nonces, addresses and phone numbers out.
- **Redacted logging and `ref`** (`lib/auth/core/log.ts`): `authLog` writes one JSON line per event with `scope: "auth"`, an event name, a method, an outcome, an error code, a coarse user-agent class, a status, a short note and a reference id. Every string passes a redactor (JWT shapes, emails, hex addresses, long opaque runs, phone numbers). A reference is 8 characters of lowercase base32 without ambiguous digits, so it can be read out loud. The client reports events through `POST /api/auth/event` (a strict schema of enums and the reference pattern, at most 1 KB, 204, a best-effort per-instance rate limit); the user-agent class is computed on the server, never taken from the body.

## Data flow per method

| Method | Steps | State that moves |
| --- | --- | --- |
| Google, X | Key (an anchor) → `GET /auth/start/<provider>` → server `signInWithOAuth` with PKCE → `302` to the provider → Supabase callback → `GET /auth/callback?code=` → `exchangeCodeForSession` → `ensureMember` → `307` to `next` | The PKCE verifier cookie, written on the start response, read on the callback; the session cookies, written on the callback |
| Email link | `signInWithOtp({ email })` from the browser → Supabase calls the Send Email hook → Resend → link to `/auth/confirm?token_hash=&type=` (or, for a foreign origin, the Supabase verify URL then `/auth/callback`) → `verifyOtp` on the server → `ensureMember` → `next` | Session cookies |
| Text code | `signInWithOtp({ phone })` from the browser (with a CAPTCHA token when Turnstile is on) → Supabase calls the Send SMS hook → provider → the visitor types the code → `verifyOtp({ type: "sms" })` in the browser → `POST /auth/member` (`ensureMember`) → `window.location.assign(next)` | Session cookies; the code-entry state lives in the open panel |
| Wallet | Open-in-wallet link (the wallet's own browser) or an injected provider → connect → one `personal_sign` (Ethereum) or the wallet's sign-in (Solana) → `signInWithWeb3` in the browser → `POST /auth/member` (`ensureMember`) → `window.location.assign(next)` | The pending record while a wallet app is open; session cookies |
| Account recovery | `POST /api/auth/recovery` generates a link with the service role key when set, else asks Supabase; mailed through Resend | None |

Wallet sign-in sends no transaction, approval or chain switch; it is a free signature. The signed message carries the canonical origin `https://www.spectrumweb.co` (`site.url`), never a preview host ([wallets.md](./wallets.md)).

## Where state lives

1. Supabase session cookies set by `@supabase/ssr` (server and browser clients; flow type PKCE). Cookie writes on a redirect response carry `no-store` headers so a CDN never caches a session.
2. The PKCE verifier cookie (`sb-<project ref>-auth-token-code-verifier`) between the start route and the callback.
3. The pending flow record above, in the browser only, for at most 10 minutes.

Nothing else: no server session table, no token in `localStorage`, no address, number, code or signature in any log.

## Following one failure by its reference

A failure on `/login` carries a reference id. The same id is on the `/login?error=…&ref=…` URL for a callback failure, in the browser's event beacon, and in the Vercel log line the server wrote for that attempt (filter on `"scope":"auth"` and the `ref`). The Supabase side has no reference: match the Supabase Auth log by time and path (Supabase → Logs → Auth) and read its `error_code`. See "Reading a reference id" in [mobile-troubleshooting.md](./mobile-troubleshooting.md).

## Identity model

- `site_profiles.id` equals `auth.users.id` (primary key, `on delete cascade`); row-level security lets a user read, insert and update only their own row.
- `ensureMember` (`lib/members.ts`) reads first (an existing member costs one read), then inserts with `ON CONFLICT DO NOTHING` through PostgREST's upsert with `ignoreDuplicates`, and treats only a returned row as "created". Two concurrent callbacks give one profile and one welcome mail; a welcome mail goes only to a user with an email. Errors are logged without the user id and never block a sign-in. Every sign-in method ends in a row: Google, X and the email link create it on the server; a text code and a wallet sign-in finish in the browser, so they call `POST /auth/member` (same function, same guarantees) before they leave the screen. A member who signed in before that call existed gets their row on the next visit to `/account`, which also runs `ensureMember`.
- `identityLabel` is display only. Order: email, phone, X handle (`@handle`), wallet as a short address with the chain name (from `user_metadata.custom_claims`, else the `web3:<chain>:<address>` form of `sub` or of an identity's `provider_id`), then "Member". `user_metadata` is user-editable, so it never decides what a member may do.
- A wallet, text or X-without-email member has no email: the account page and the newsletter route already answer that case. It is never merged with an email member, because it has no email identity to match.
- Identity linking: Supabase links identities that share one verified email automatically, so Google and an email link for the same address are one member. `security_manual_linking_enabled` (false on 2026-10-28) controls only the manual `linkIdentity` API, which the app does not call (https://supabase.com/docs/guides/auth/auth-identity-linking, read 2026-10-28). For X, GoTrue treats only `confirmed_email` as the email and marks it verified (GoTrue `internal/api/provider/x.go`, per `/tmp/swc-auth/recon-rb.md` lines 158-162), so an unconfirmed address on an X account is not linked and the X login is a separate member; one owner check confirms this ([owner-checklist.md](./owner-checklist.md), item 15).

## Known limitations and accepted risks

From the security review of this branch (`/tmp/swc-auth/review-security.md`; ids are its own). None of them is a bypass of a sign-in check; each is either a library or platform default, a standard trade-off, or a project-wide limit the app cannot change from code.

- **Cookie attributes are the library defaults (SEC-08).** `@supabase/ssr` writes `path=/`, `SameSite=Lax`, `HttpOnly=false` (the browser client has to read the cookie), a 400-day `maxAge` and no `Secure` flag (`node_modules/@supabase/ssr/src/utils/constants.ts:3-10`); the app passes no `cookieOptions`. The app itself sets no `Strict-Transport-Security` (`next.config.ts`), but Vercel sends one on the production host: the owner's live check on 2026-10-28 saw `max-age=63072000`. The cookie matters only if another bug exists (script injection, or an `http` first hop on a host without HSTS). Accepted; adding `secure: true` in production and an app-level HSTS header are optional hardening.
- **Email-link login CSRF through `/auth/confirm` (SEC-09).** The link `/auth/confirm?token_hash=&type=` is not bound to the browser that asked for it, so an attacker can request a link to their own mailbox and send it to a victim, whose browser is then signed in as the attacker. This is the standard trade-off of Supabase's server-side email flow: a PKCE-bound link would break opening the mail on another device. Accepted while members do not enter sensitive data into an account the attacker could have prepared; revisit if that changes.
- **Abuse posture once the Phone provider is on (SEC-10).** The Australia-only check runs in the hook, after GoTrue has already created the unconfirmed phone user and spent its rate limit, so a caller using the public publishable key can create foreign-number users and burn the shared `rate_limit_sms_sent` (30 an hour live) with no text leaving. That caller can also exhaust that budget and the 2 an hour `rate_limit_email_sent` and so deny text and email sign-in to every app on the shared project. One text per minute per number to an Australian mobile is harassment capacity, bounded only by that budget (about 30 texts an hour). The Turnstile widget does not help today (see [sms.md](./sms.md), "CAPTCHA and abuse today"). Controls: the signature check and Australia-only check in the hook, the Supabase limits, the provider's geo permissions and spend alerts ([sms-decision.md](./sms-decision.md)). Owner decision: [owner-checklist.md](./owner-checklist.md), item 16.
- **Recovery endpoint (SEC-12), hardened.** `POST /api/auth/recovery` is unauthenticated and mails a real recovery link per request, so it has a per-instance limiter (5 requests per 10 minutes per caller, `createLimiter`; per instance only), reads its body through the shared bounded reader (1 KiB; a larger body is refused with 413 before any mail work), takes its redirect target from the canonical origin (`origin()` in `lib/http.ts`, never the `Origin` header) and, with the service role key, sends the mail in `after()`, so response timing no longer shows whether an address has an account (`app/api/auth/recovery/route.ts`). Without the key the PKCE fallback (`resetPasswordForEmail`) runs before the response, because its verifier cookie cannot be set after the response has gone. The limiter's counters are not shared between server instances.
- **Leftover WalletConnect storage after an abandoned flow (SEC-14).** The relay clears `wc@2*`, `@appkit*` and the WalletConnect IndexedDB after a verified sign-in, a decline or a failure (`clearRelayStorage` in `lib/auth/wallet/relay.ts`), and on `pagehide` when the page is really unloaded while a connection is still being made or waiting for the sign tap (`leave` in `lib/auth/wallet/relay-session.ts`, wired in `components/auth/wallet/WalletRelay.tsx`). It deliberately does not clear during signing or verifying, because the wallet app may have taken the visitor away mid-request, and sign-out (the form on `/account`, `components/account/SignOutForm.tsx`) clears it on submit without delaying the POST; a tab that is killed without a `pagehide` event, then never signed out from this browser, still leaves it [INFERENCE: browsers do not always fire it]. On a shared device the next visitor who taps "Other wallets" can then be offered the previous session's wallet and send it a signature request, which that wallet must still approve; no credential or token is stored there. Accepted for that case.

## Why there is no Edge Function, and what a bridge would be

Supabase verifies Ethereum (EOA, secp256k1 recovery) and Solana (ed25519) signatures itself, and the cookies and redirects need a same-origin Next route anyway, so nothing runs in an Edge Function (none is deployed: the live list was empty on 2026-10-28). Not supported, and out of scope: contract wallets (EIP-1271) and other chains.

If one were ever needed, the safe bridge is a Next route that verifies the signature and a server nonce (consumed atomically in a table), creates the user with `admin.createUser`, calls `admin.generateLink({ type: "magiclink" })` and then `verifyOtp({ token_hash })`, with an explicit merge policy for the resulting email identity. **Never mint a JWT.** Documented, not built.

## Supabase versus Convex

Supabase owns identity and the member profile. Convex owns intake, SMS consent and meetings, is reached server-side behind Next routes with a shared secret (`SITE_SERVER_SECRET`), and the browser reaches it with capability tokens. No Convex function calls `getUserIdentity`, and no file under `convex/` depends on the sign-in change; the option for later is in [convex.md](./convex.md).

## Browser support floor

The floor is Next 16's default browser targets: Chrome 111, Edge 111, Firefox 111 and Safari 16.4 (`node_modules/next/dist/docs/03-architecture/supported-browsers.md`); there is no browserslist override. Below that the site is not promised, so the sign-in screen is built to degrade rather than to be transpiled further: the Google, X and wallet-link keys are server-rendered anchors that work if hydration fails; `probeCapabilities` (`lib/auth/core/environment.ts`) records what this browser can do for the Support details block, without personal data. The 3D engine on the rest of the site needs a modern browser anyway. Whether the owner's older phone clears this floor is not known: its model, system and browser are unrecorded ([owner-checklist.md](./owner-checklist.md), item 1).
