# Convex and Supabase sign-in

**Nothing in Convex was changed by the auth upgrade, and nothing needs to be.** This page records why, and gives the exact configuration for the day a Convex function must know who is signed in. It is a documented option only: nothing below is in the repository.

## What is true today

Verified by search on 2026-10-28 (`/tmp/swc-auth/recon-rd.md`, section 4) and again for this page:

- No Convex function calls `getUserIdentity` (`rg "getUserIdentity" convex` has no match).
- There is no `convex/auth.config.ts`.
- Convex functions authorise by shared-secret arguments (for example `convex/draft.ts`, `convex/meetings.ts`, `convex/sms.ts`, `convex/voice.ts`), and the server reaches Convex from Next routes with `SITE_SERVER_SECRET`.
- The browser reaches Convex with capability tokens (`useQuery(publicCardRef, { token })`, `useAction(joinRoomRef)` in `components/draft/*`).
- `components/ConvexProvider.tsx` builds a plain `ConvexProvider`, with no auth.
- Supabase is the identity of record: `auth.users` and `site_profiles` ([architecture.md](./architecture.md)). Convex owns intake, SMS consent and meetings.

Every sign-in method (Google, X, email, text, wallets) ends in a standard Supabase session, so none of them blocks a later Convex integration.

## The configuration for later

Source: Convex custom-JWT docs (`docs.convex.dev/auth/advanced/custom-jwt`) and the `AuthConfig` type in the installed `convex` package (`customJwt` with `issuer`, `jwks`, `algorithm`, optional `applicationID`).

```ts
// convex/auth.config.ts (NOT in the repository)
import type { AuthConfig } from "convex/server";

export default {
  providers: [
    {
      type: "customJwt",
      applicationID: "authenticated",
      issuer: "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1",
      jwks: "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/.well-known/jwks.json",
      algorithm: "ES256",
    },
  ],
} satisfies AuthConfig;
```

Verified live on 2026-10-28: the JWKS answers `200` with one ES256 (P-256) key, and the OpenID discovery document's `issuer` equals the `iss` claim of a Supabase access token. Re-check at any time with `node --env-file=.env.local scripts/auth-doctor.mjs` (`jwt.jwks`).

Rules that matter:

- `applicationID` must equal the token's `aud` claim exactly. Supabase access tokens carry `aud: "authenticated"`. Leaving `applicationID` out is insecure.
- Convex requires an `iat` claim for client-side token refresh; Supabase access tokens carry one.
- What a function would see in `ctx.auth.getUserIdentity()`: `subject` (the user id), `issuer`, `tokenIdentifier` (`<issuer>|<sub>`) and the token's claims flattened with dots.

## The browser side, for later

`ConvexProviderWithAuth` (exported from `convex/react`) takes a `useAuth` hook returning `{ isLoading, isAuthenticated, fetchAccessToken }`. `fetchAccessToken({ forceRefreshToken })` returns `session.access_token` from the browser Supabase client (`lib/supabase/browser.ts`), calling `refreshSession()` first when the refresh is forced. The hook must subscribe to `onAuthStateChange` so `isAuthenticated` flips when a member signs in later: a single `setAuth` call that returned no token is not re-run. `components/ConvexProvider.tsx` would load `ConvexProviderWithAuth` instead of `ConvexProvider`.

## Shared-project risk

The Supabase project is shared with other apps. Every signed-in user of any app on it carries a token with the same issuer and audience that Convex would accept. A function that treats "an identity exists" as "authorised" would admit all of them. Check membership explicitly, for example against a Convex-side allow-list or a table populated through the shared-secret path, never by the presence of an identity.

## Build warning: a Vercel build deploys Convex configuration

`scripts/build.mjs` runs `npx convex deploy --cmd "next build"` whenever `CONVEX_DEPLOY_KEY` is set. That pushes functions, the schema **and `auth.config.ts`** on every Vercel build. The Production key targets the Sydney production deployment (`CONVEX-SETUP.md`); the Preview key targets a preview deployment. CI blanks the key (`CONVEX_DEPLOY_KEY: ""` in `.github/workflows/ci.yml`), so CI never deploys. A configuration push that fails can block production builds (a schema-validation failure did before, per `CONVEX-SETUP.md`). Adding the file itself cannot lock out current functions, since none read an identity, but any change under `convex/` is a production deploy and needs its own review. [INFERENCE: Convex does not fetch the JWKS at push time.]

## Sign-out and refresh propagation

- Supabase access tokens last 3600 seconds by default and refresh-token rotation is on.
- Sign-out is `signOut()` with the default global scope, which revokes the user's refresh tokens on every device. An access token already issued stays valid until it expires, so Convex cannot rely on sign-out being immediate.
- The browser client must clear its Convex token on the `SIGNED_OUT` event.

Nothing in Convex was changed by the auth upgrade.
