# Phase 57: Auth Integration, Identity and Documentation - Context

**Gathered:** 2026-10-28
**Status:** Ready for planning (plans 57-01 and 57-02); runs after phases 53, 54, 55 and 56 have landed on branch `feat/auth-mobile-login`
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss) and curated by the orchestrator from the owner's request, the research reports of 2026-10-28 and a read of the current repository. Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that already ships or from decisions D-A..D-I of the auth upgrade.

<domain>
## Phase Boundary

Owner request (2026-10-28): the Supabase sign-in module (Google, X, email, text, Ethereum and Solana wallets) must work on mobile phones including a fairly old one, with every login still saved in Supabase. Supabase functions are allowed "if possible" but Convex must be kept in mind. Phases 53 to 56 build the contract and the per-method lanes. This phase makes the lanes one coherent screen, hardens identity creation, documents the system, adds a read-only doctor and proves the whole with a cross-method regression sweep. It closes AID-01 through AID-07.

In scope:
- Final wiring of `components/auth/SignIn.tsx`, `components/auth/AuthStatus.tsx` and `app/login/page.tsx`: method order, one live region, focus on errors, a Support details panel, safe-area rules, page recovery, wallet `?wallet=1` auto-open.
- `lib/members.ts`: race-safe, idempotent `ensureMember`; a welcome mail only when this call created the row; labels for wallet, text and X members. `app/auth/signout/route.ts` verified.
- A bundle measurement script and its notes (login route JavaScript before and after).
- `AUTH-SETUP.md` rewritten to live reality, `docs/auth/{README,architecture,mobile-troubleshooting,convex,owner-checklist}.md` linked to the lane docs from 54 to 56, `.env.example` names, the README auth section, `scripts/auth-doctor.mjs`.
- The cross-method Playwright matrix (`e2e/auth-sweep.spec.ts`), the desktop extension regression (`e2e/auth-extensions.spec.ts`), the final tsc, lint, vitest, keyless build and CI-parity run, and an explicit gap list.

Out of scope (decided, not forgotten):
- Any Convex change (D-B). No Convex function reads an identity today; the custom-JWT configuration is documented for later only.
- Any Supabase Edge Function (D-A), custom session minting, contract-wallet (EIP-1271) support, other chains.
- Any hosted write: no Supabase, Vercel, Convex or GitHub write by code or by this phase's agents; no deploy; no push or pull request without the owner's confirmation. Dashboard changes are listed for the owner in `docs/auth/owner-checklist.md`.
- A second SMS provider adapter (D-E), Telegram OIDC, passkeys, linking identities (`security_manual_linking_enabled` is false live), a global `viewport-fit=cover` change, browserslist changes (D-I), the 3D rig or its labels.
- Editing another lane's files (`lib/auth/oauth|wallet|sms/*`, their components) except where a task below says to read them. Defects found there are recorded under CORE-DELTA or LANE-DELTA in the SUMMARY for the orchestrator.

## Evidence

### Root-cause note (confirmed versus hypothesis; never overstated)

| Symptom reported | Status | Basis |
|------------------|--------|-------|
| Wallet sign-in says the mobile browser is "not logged into any wallets" | **Confirmed from code** | `components/auth/SignIn.tsx:203-208` and `:313` show `auth.states.noWallet` whenever `window.ethereum` or `window.solana` is absent; every mobile browser lacks both. The copy is at `lib/content.ts:1237`. Fixed by phase 55 (deep links, in-wallet providers, relay). |
| Text sign-in "isn't configured" | **Confirmed from live config plus library source** | Live `external_phone_enabled` is false while `hook_send_sms_enabled` is true (Management API, 2026-10-28). GoTrue `internal/api/otp.go:107-108` answers `phone_provider_disabled` when the toggle is off, whatever the hook says (read in master; hosted may lag, so the hosted behaviour is [INFERENCE]). Vercel production has no `TWILIO_*` and no `SEND_SMS_HOOK_SECRET`, so the hook could not send either. |
| Magic links are unreliable | **Confirmed live** | `rate_limit_email_sent` is 2 per hour, project-wide on a shared project (live, 2026-10-28). |
| Google "opens Gmail, we send emails and then it logs in" | **Hypothesis, not reproduced (no phone available)** | Ranked likely causes: the owner's Google account uses 2-step "Google prompt" delivered to the Gmail app; the page was opened from a link inside Gmail (Custom Tab or embedded view); a failed Google step led the user to the email-link fallback. Ruled out: an Apple Universal Link or Android App Link on `accounts.google.com` (the AASA and `assetlinks.json` files do not claim it). Phone 54 removes the email path for Google and X and adds the in-app notice; whether that cures the owner's case is a device check (pending-user). |
| X sign-in unverified | **External problem, mitigated by copy only** | X staff report `/i/oauth2/authorize` shows a 404 for users not logged in to x.com on mobile browsers (devcommunity.x.com, 2026-04) and "Something went wrong" after consent on mobile (2026-10-13). Our server and settings are verified live (X on, email optional true). The behaviour on the owner's phone is not verified. |
| A latent defect found in this phase's reading | **[INFERENCE]** | `identityLabel` falls back to `user_metadata.sub` for wallets. GoTrue writes `sub` as `web3:<chain>:<address>` (recon-rd, from `external.go` and `provider.go`), so the 6...4 slice of that string would read `web3:e…`. The primary branch (`custom_claims.address`) is seeded in the same metadata. There are 0 web3 identities live to confirm either way. |

### Live facts (read-only, 2026-10-28)

- Supabase project `xpfoidcvbwmpbwodjvqb` is shared with other apps. Auth: Google on, X on (OAuth 2.0, PKCE, `external_x_email_optional` true), email on, phone provider off, Send SMS hook on (URI `https://www.spectrumweb.co/api/auth/sms-hook`), web3 Ethereum and Solana on, `rate_limit_email_sent` 2, `rate_limit_sms_sent` 30, `rate_limit_web3` 30, captcha off, `security_manual_linking_enabled` false, refresh-token rotation on, ES256 JWT signing with the public JWKS at `/auth/v1/.well-known/jwks.json`, `site_url` `https://www.spectrumweb.co`, redirect allow-list `www.spectrumweb.co` (+ `/**`) plus Vercel preview patterns.
- Identities live: email 5, google 1, x 1, 7 users, 0 web3 (recon-rd). `site_profiles` has 0 rows (recon-rd), so no production profile can be affected by the `ensureMember` change.
- Vercel production env names: `SEND_EMAIL_HOOK_SECRET`, `RESEND_*`, `EMAIL_FROM`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SUPABASE_*`, `CONVEX_*`. No `TWILIO_*`, no `SEND_SMS_HOOK_SECRET`.
- No Edge Functions deployed. Convex: no function calls `getUserIdentity`; there is no `convex/auth.config.ts`; the browser reaches Convex with capability tokens and `components/ConvexProvider.tsx` builds a plain `ConvexProvider` (recon-rd section 4).
- Next 16.3.6 default browser targets are Chrome 111, Edge 111, Firefox 111 and Safari 16.4 (`node_modules/next/dist/docs/03-architecture/supported-browsers.md`). Next 16 removed the `size` and `First Load JS` columns from `next build` output (`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md:989`), which is why D-12 measures downloaded script bytes instead.
- Live probes: the Google and X authorize pages answer 200 for old Android Chrome 80 and iOS 12 Safari user agents.

### Current repository state (read 2026-10-28, branch `feat/auth-mobile-login` at 914669a plus local planning edits)

Phases 53 to 56 have not landed yet: `lib/auth/` does not exist and `components/auth/SignIn.tsx` is still the 385-line single component. Every task below therefore begins with "read the file as the lane left it"; the lines cited here describe the baseline.

- `components/auth/SignIn.tsx`: one `role="status" aria-live="polite"` paragraph at `:369-371`; a `toast()` helper at `:93-95` used by recovery at `:159` and `:163` (a second announcement beside the status line); a single global `busy` boolean (`:100`); `fail()` at `:119` discards the Supabase message; keys grid `:246-262` in the order Google, X, Email, Phone, Wallet; `auth.states.noWallet` at `:206` and `:313`.
- `app/login/page.tsx`: `labels` array `:14-24` with `key-0..key-4` bound to the five keys in that order; `currentUser()` redirect `:29-30`; `authMethods()` `:31`; `error={Boolean(params.error)}` `:48`.
- `lib/members.ts`: `displayName` `:4-7` (full_name, name, user_name, preferred_username), `identityLabel` `:9-15` (email, phone, wallet 6...4, "Member"), `ensureMember` `:17-27` (select, then insert, silent on error, welcome mail when `user.email`). Callers: `app/account/page.tsx:37` and `:60`, `app/auth/callback/route.ts:15`, `app/auth/confirm/route.ts:17`.
- `site_profiles` (`supabase/migrations/20251003140000_site_core.sql:87-94`): `id uuid primary key references auth.users on delete cascade`, `display_name`, `github_username`, `newsletter`, `created_at`, `updated_at`. RLS on; policies `site_profiles_select_own`, `_insert_own`, `_update_own` (`:117-128`) for `authenticated` with `auth.uid() = id`.
- `app/auth/signout/route.ts`: POST, `serverSupabase().auth.signOut()`, 303 to `${origin}/` (`:5-9`). The only form posting to it is `app/account/page.tsx:168`. auth-js `signOut` defaults to scope `global` (`node_modules/@supabase/auth-js/dist/main/GoTrueClient.js:3417`), so it revokes every session of the user, not just this device. This is existing behaviour and is left as is (D-11).
- `components/Toast.tsx:50-52`: a `div aria-live="polite"` with `role="status"` items, rendered only while toasts exist; fed by the `swc:toast` event.
- `app/layout.tsx:60-63`: `viewport` has `themeColor` and `colorScheme` but no `viewportFit`, so `env(safe-area-inset-*)` resolves to 0 in browsers today. `app/globals.css` already uses `env(safe-area-inset-bottom)` at `:1011`, `:1887`, `:2690`.
- `vitest.config.mts`: the `node` project includes only `lib/**/*.test.ts` and `app/**/*.test.ts`, so a test under `scripts/` would not run. `scripts/login-health-check.mjs:4-7` shows the repo's pattern for a CLI over TypeScript (`tsImport` from `tsx/esm/api`; `tsx` is a devDependency). `docs/login-entry/RUNBOOK.md` covers a different tool (route redundancy); the doctor does not replace it.
- `.github/workflows/ci.yml`: `npm ci`, `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm test`, `npm run build` with `CONVEX_DEPLOY_KEY=""`, Node 24. Playwright is not run in CI (the pool has no browser binaries).
- `AUTH-SETUP.md` is stale: `:76-77` tells the owner both to "Leave the dashboard phone provider off" and to enable Phone; `:92-93` expect `external.phone` true and cite `lib/auth-methods.ts` (deleted by 53) and a 2026-10-08 settings snapshot. `README.md:120-127` repeats the pre-upgrade provider story and cites `lib/auth-methods.ts` at `:125`.
- `.env.example` already lists `NEXT_PUBLIC_SITE_URL` (with its value), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SEND_EMAIL_HOOK_SECRET`, `SEND_SMS_HOOK_SECRET` and the `TWILIO_*` trio. Missing: `AUTH_SMS_SENDER`, `NEXT_PUBLIC_REOWN_PROJECT_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.

### Research sources

`/tmp/swc-auth/facts.md` and `/tmp/swc-auth/phase-specs.md` (decisions D-A..D-I, the shared contract), `recon-rd.md` (Edge Functions, Web3 verification, Convex, database), `recon-se.md` (repo map and quality problems), `recon-rb.md` (Google and X), `recon-rc.md` (SMS), `recon-ra.md` (wallets), `recon-sf.md` (library internals). Primary sources named in them: Supabase auth hooks and rate-limit docs, supabase/auth `internal/api/{otp,web3,external}.go`, Convex custom-JWT docs (`docs.convex.dev/auth/advanced/custom-jwt`), X developer community threads, ACMA Sender ID Register pages (second-hand via provider pages; acma.gov.au timed out from the research host).

</domain>

<decisions>
## Implementation Decisions

### Screen wiring (plan 57-01)

- **D-01 [orchestrator]:** Clean cutover and boundaries. Convex is unchanged (D-B), no Edge Function exists (D-A), Supabase stays the identity of record, and no hosted system is written. This phase edits only the files listed in its plans; where a lane left a defect it records it for the orchestrator instead of editing the lane.

- **D-02 [orchestrator]:** Method order stays Google, X, Email, Phone, Wallet. Rationale: the 3D gate rig labels `key-0..key-4` in `app/login/page.tsx:14-24` are bound to that order, the e2e baseline from 53-02 pins it, and the owner's main complaints (Google, X, wallets) are already the first and last keys. Rejected: reordering per environment (wallet first on a phone), because no evidence says it helps and it would desync the rig labels; hiding Email, because it is the working fallback once the email limit is raised. What changes is availability: in-app browsers replace the OAuth keys with the notice (54), a disabled key explains itself (never a bare "Soon" without a reason), and nothing is a dead end.

- **D-03 [orchestrator]:** One live region. `AuthStatus` renders the single `role="status"` polite region (atomic) and the visible reference id. No lane panel, notice or picker renders its own `role="status"`, `role="alert"` or `aria-live` outside an open dialog; the wallet picker dialog (55) may keep one scoped region inside the dialog while it is open, because content outside an `aria-modal` dialog is not announced. Auth outcomes stop dispatching `swc:toast` (the recovery toasts at `SignIn.tsx:159` and `:163` duplicated the status line for screen readers). Rejected: switching one region between polite and assertive (attribute changes on an existing live region are unreliable across screen readers); keeping the toasts (double announcement).

- **D-04 [orchestrator]:** On a failure, focus moves to the primary action of the failed method (the retry control: the OAuth anchor, the open panel's submit button, the wallet "Open again" or "Sign in again" control). The target is resolved in this order: an element with `data-auth-primary` inside the open panel or notice of `failure.method`; else the first focusable control of that panel; else the method's key (`.auth-key`, whose class names the e2e baseline pins). A lane control that lacks the attribute is recorded as LANE-DELTA rather than edited here. The status text is not focused (no extra tab stop, no double reading). The element is scrolled into view with `behavior: "auto"` when `prefers-reduced-motion: reduce` is set. Rejected: focusing the status element; always focusing the first input.

- **D-05 [orchestrator]:** A "Support details" panel (native `<details>`) appears only after a failure. It shows the reference id (`failure.ref`), the method, the code, the user-agent class from `uaClass(env)` and the boolean capability snapshot from `probeCapabilities(window)`. Never the address, email, phone, token, code, signature or the raw user-agent string (D-G). A copy button writes one text block; `navigator.clipboard` first, a selected `<code>` element as the fallback for old WebViews. The panel reports one `reportAuthEvent` per failure shown. If 53-01's event enum has no member for it, skip the beacon and record CORE-DELTA; core is not edited here. The reference also arrives from the server in `/login?error=<code>&ref=<id>`, so a callback failure and its Vercel log line share the id. New strings live in the `auth` block of `lib/content.ts` (house copy tone).

- **D-06 [orchestrator]:** Page recovery has one owner per concern. The pageshow busy reset (back-forward cache after returning from Google or X) stays in `AuthKeys` (54); wallet resume stays in `WalletPanel` through `pending.ts` (55); `SignIn` adds a single `visibilitychange` stuck-busy guard: when the page becomes visible while the flow phase is `handoff` or `initiating` and `loadPending()` returns nothing or an expired record, the flow ends with the lane's timeout code (`interrupted_flow` for OAuth, `connection_timeout` for wallets) so the screen is never left busy. Inventory first (`rg "pageshow|visibilitychange" components lib/auth`) and remove any duplicate busy reset found; do not add a second pageshow handler.

- **D-07 [orchestrator]:** `?wallet=1` (the deep-link return from a wallet browser, D-D) opens the wallet panel regardless of detection and scrolls it into view; `WalletPanel` (55) starts "Continue with <wallet>" only when a provider exists. Without a provider the panel explains rather than showing a blank state. `next` stays validated by `safeNext`.

- **D-08 [orchestrator]:** Safe-area, sizing and motion rules for the login screen go in a new `components/auth/auth.css` imported by `SignIn.tsx` (D-F: no lane CSS in `app/members.css` or `app/globals.css`). It adds `env(safe-area-inset-left|right|bottom)` padding on `.auth`, a 44 px floor on every control reached from the screen, 16 px inputs (avoids the iOS focus zoom), the Support details styling and a reduced-motion block. Honest limit: because `app/layout.tsx` sets no `viewportFit`, the insets resolve to 0 today; the rules are correct if a page ever opts in. Rejected: setting `viewport-fit=cover` globally (changes every page under a notch for a login fix). Notch behaviour in landscape is a device check (pending-user).

### Identity (plan 57-01)

- **D-09 [orchestrator]:** `ensureMember(supabase, user, mail = mailWelcome)` keeps the select fast path (an existing member costs one read, no write), then inserts with `upsert({ id, display_name }, { onConflict: "id", ignoreDuplicates: true }).select("id")`, which PostgREST executes as `INSERT ... ON CONFLICT DO NOTHING` and answers with only the rows it inserted. The call returns `true` (and sends the welcome mail, only when `user.email` exists) iff a row came back, so two concurrent callbacks yield one profile and one mail. The insert policy `site_profiles_insert_own` is the only privilege needed (`DO NOTHING` does not need the update policy). Errors never throw and never block sign-in: they log through `authLog` without the user id and return `false`. `display_name` comes from user-editable metadata, so it is trimmed, stripped of control characters and capped at 80 characters. The mailer is an injected parameter (house pattern: injected IO) so the vitest uses a fake client and a fake mailer. Rejected: a plain `upsert` that updates (would overwrite a name the member edited), a database function (new migration on a shared project), and the service role (the user's own RLS is enough).

- **D-10 [orchestrator]:** `identityLabel` order: email; phone as `+<digits>`; X handle as `@<preferred_username|user_name>` (54 adds the X fallback; keep it and keep its tests green); wallet as a short address with the chain name, read from `user_metadata.custom_claims.address` and `.chain`, then from the `web3:<chain>:<address>` form of `sub` or of `identities[].provider_id` parsed explicitly; "Member" last. The label is display only: `user_metadata` is user-editable (recon-rd) and is never used for authorization. Wallet addresses are shown as written by the provider (auth-js lower-cases EVM addresses, so the form is stable).

- **D-11 [orchestrator]:** `app/auth/signout/route.ts` keeps its behaviour (POST, `signOut()`, 303 to the origin) and gains `Cache-Control: no-store` on the response so a cookie-clearing redirect is never cached. A route test covers: signs out, 303 to the canonical origin, no-store, and a thrown `signOut` still redirects (the user is sent home either way). Scope `global` is documented, not changed: changing which devices are signed out is a product decision. Rejected: `Clear-Site-Data` (would wipe unrelated storage such as the wallet relay's), clearing `auth.flow.v1` from the server (a server cannot reach localStorage; the pending record expires within 10 minutes by contract and the client clears it on success; `/login` redirects a signed-in visitor before `SignIn` renders).

- **D-12 [orchestrator]:** Bundle measurement. Next 16 prints no First Load JS, so `scripts/auth-bundle-size.mjs` fetches the served HTML of a route from a running `next start`, collects every `<script src>` and `<link rel="preload|modulepreload" as="script">` URL, fetches each same-origin asset and reports raw and gzip -9 bytes per file and in total (the "downloaded resource sizes" Next's own docs recommend). Baseline: a keyless build of origin/main 914669a; after: a keyless build of the integrated branch; same machine, same method, both recorded with commit hashes in `docs/auth/bundle-size.md`. Lazy chunks (the wallet relay, Turnstile) are not first load by design and are listed separately from the build output. A keyless build renders `/login` with every key inert, which is sufficient because the sign-in code is a static import. The script is a measurement tool whose output is the evidence, so it has no unit test (same reasoning as the external audit harness of phase 52, D-08); it is verified by its recorded runs.

### Doctor and documentation (plan 57-02)

- **D-13 [orchestrator]:** `scripts/auth-doctor.mjs` is a thin CLI over `lib/auth/doctor.ts` (checks as pure functions with injected `fetch` and `env`, tested in `lib/auth/doctor.test.ts` under the existing vitest include globs; the `.mjs` loads it with `tsImport` like `login-health-check.mjs`). Read-only by construction: GET requests to Supabase and the Management API; unsigned POST only to the site's `/api/auth/email-hook` and `/api/auth/sms-hook` (expect 401; 404 means not deployed; any 2xx is a FAIL because it means unsigned calls are accepted); one web3 token probe only when neither the public settings nor a Management token reveal the web3 flags (the existing `web3Live` semantics, one request, never repeated). Output is `PASS|WARN|FAIL  <check.id>  <fixed reason code>` per line, names only: no URL with a key, no client id, no number, no value from env or from a response; a test feeds sentinel values through env and responses and asserts none appears in the output. Exit codes: 0 no FAIL, 1 at least one FAIL (WARN also with `--strict`), 2 cannot run (missing `NEXT_PUBLIC_SUPABASE_URL` or key, bad flag). `SUPABASE_ACCESS_TOKEN` (local shell only, never in Vercel) unlocks the Management API checks: phone provider on, phone hook flags consistent (phone on needs the hook on or a built-in provider configured), email rate limit above the working floor, X email optional, captcha state against `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, Site URL and redirect allow-list contain the canonical host, hook flags. Field names not in the live facts (web3 and captcha flags) are read from a real response key list before they are coded; an absent key yields `WARN field_not_reported`. Rejected: putting the logic in the `.mjs` (untestable under the vitest globs), changing `vitest.config.mts` (a shared file for one script), and a Supabase Edge Function (D-A).

- **D-14 [orchestrator]:** Docs set: `docs/auth/README.md` (index and the one-screen map), `architecture.md` (lanes, contract, data flow per method, where each state lives, why no Edge Function), `mobile-troubleshooting.md` (symptom to cause to action, including the Gmail hypothesis, X log-in-first, in-app browsers, wallet deep links, text not configured, rate limits, how to read Supabase Auth logs and the Support details reference), `convex.md` (D-17), `owner-checklist.md` (every owner action once, ordered, no values), linked to `oauth.md`, `wallets.md`, `sms.md` and `sms-decision.md` written by 54 to 56. A vitest guard (`lib/auth/docs.test.ts`) fails when a relative link in `docs/auth/*.md` or `AUTH-SETUP.md` does not resolve, when `.env.example` lacks a variable name that auth code reads, or when a secret-shaped string appears in those docs. Rejected: a link-check script outside vitest (never runs in CI).

- **D-15 [assumption]:** `.env.example` gets `AUTH_SMS_SENDER`, `NEXT_PUBLIC_REOWN_PROJECT_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and a commented `SUPABASE_ACCESS_TOKEN` (doctor only, local shell, never Vercel), all blank, grouped with their sections; the Twilio comment is updated to say the sign-in sender is separate. No `MOBILE_MESSAGE_*` names: no adapter exists (D-E), the decision record names them for the day the owner picks it. Docs say plainly that `NEXT_PUBLIC_*` values are inlined at build time, so the owner must redeploy after setting `NEXT_PUBLIC_REOWN_PROJECT_ID` or `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.

- **D-16 [orchestrator]:** `AUTH-SETUP.md` is rewritten to the live reality: the phone provider toggle must be ON for the hook to be reached (the old "leave it off" line is wrong), ordered so the owner enables Phone only after the hook secret and sender env are live; hook secrets; rate limits (email 2 per hour is project-wide on a shared project); X email optional; captcha is project-wide and breaks other apps on the shared project if enabled without coordination; URL configuration; JWT keys and the Convex pointer; the Reown project id; a per-environment table (Production, Preview, local) of env names; and the verify section uses `node scripts/auth-doctor.mjs` instead of the stale `external.*` expectations. The email-hook material that is still correct (hook mechanics, action-type table, fallback templates) is kept.

- **D-17 [orchestrator]:** `docs/auth/convex.md` states: no Convex function reads an identity (`getUserIdentity` has no match); no `convex/auth.config.ts`; the browser uses capability tokens; the exact config for later (`customJwt`, `applicationID: "authenticated"`, issuer `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1`, JWKS `.../auth/v1/.well-known/jwks.json`, `algorithm: "ES256"`, verified live: JWKS 200 with one ES256 P-256 key, discovery issuer equals the `iss` claim); `applicationID` must equal `aud`; `iat` is required; the browser side needs `ConvexProviderWithAuth` with `fetchAccessToken` and `onAuthStateChange`; the shared-project risk (every signed-in user of any app on this Supabase project carries a token Convex would accept, so a function must check membership, never "identity is non-null"); `scripts/build.mjs` runs `convex deploy` whenever `CONVEX_DEPLOY_KEY` is set, so adding the config ships to production on the next Vercel build and needs its own review (CI blanks the key); propagation: access tokens last 3600 s and rotate with the refresh token (rotation on), a JWT is stateless so a global sign-out does not revoke an issued token before expiry, which means Convex must not rely on sign-out immediacy. Nothing is added to Convex (dead config would be misleading).

### Verification and process

- **D-18 [orchestrator]:** Tests assert behaviour, never wording. Browser tests run against the fake Supabase of 53-02 (`e2e/support/fake-supabase.mjs`, port 3481 in the repository config) with mock wallet providers via `addInitScript`; every spec records request hosts and asserts nothing leaves for the live Supabase host. 57-01 extends the fake with an in-memory `site_profiles` table (PostgREST `on_conflict` and `ignore-duplicates` semantics) and a per-test user override on the control endpoint, so the sweep can prove one profile per user per method. Heavy runs happen in a private snapshot with their own ports in 3590-3599 (recipe in the specifics), never in the shared tree.

- **D-19 [assumption]:** Order inside wave 3: 57-01 first, then 57-02. The file sets are disjoint, but 57-02's regression run and the doctor's documentation describe the final wiring. They may be started together; the final regression task of 57-02 runs only after 57-01's tree is in place.

- **D-20 [orchestrator]:** Gap policy (AID-07). Anything that needs the owner's phone, a dashboard, a credential, a provider choice or a deploy is listed as an explicit gap in the plan SUMMARY and in `docs/auth/owner-checklist.md` and is never reported as passing. Code gates (tsc, lint, vitest, keyless build, CI parity, Playwright against the fake) are reported with their actual output.

### Claude's Discretion

Exact copy of the Support details strings (house tone), the CSS values inside the 44 px, 16 px and AA constraints, the check ids and reason-code names of the doctor, the floor value for the email-rate-limit warning (state it as a named constant), and the file layout inside `docs/auth/` beyond the five files named.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/auth/core/*` (53): `AuthFailure`, `describe(failure)`, `useAuthFlow`, `detectEnvironment`, `probeCapabilities`, `uaClass`, `pending.ts`, `authLog`, `reportAuthEvent`, `authMethods(deps)`, `parseLoginFailure`.
- `components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx`, `components/auth/oauth/InAppBrowserNotice.tsx` (54), `components/auth/wallet/*` (55), `components/auth/phone/*` (56).
- `e2e/support/fake-supabase.mjs`, `e2e/support/login.ts`, `e2e/login.spec.ts` (53-02) and the lane specs `e2e/auth-{oauth,wallet,phone}.spec.ts`; `e2e/mobile-fit.spec.ts` is the viewport-and-touch model (`test.use({ viewport, isMobile, hasTouch })`, rect checks because html and body clip horizontal overflow).
- `lib/webhook.ts` and the two hook route tests (signed Standard Webhooks) show how to sign a request in a test; the doctor sends the opposite (unsigned).
- `lib/login-entry.ts` `safeReturnPath` (via `lib/http.ts` `safeNext`) validates `next`.
- `scripts/login-health-check.mjs`: the `tsImport` pattern for a CLI over TypeScript.
- Design system: `.btn`, `.btn--primary`, `.field`, `.field__input`, `.auth*` in `app/members.css`, the `swc:toast` event (no longer used by auth after this phase).

### Integration Points
- `app/account/page.tsx:37` calls `ensureMember` on every render of the member page and `:60` shows `identityLabel(user)`; `app/api/account/newsletter/route.ts` already answers `needsEmail` (422) for email-less members, so wallet, text and X members do not break the account page.
- `app/auth/callback/route.ts` and `app/auth/confirm/route.ts` call `ensureMember` after the code exchange or token verification; `proxy.ts` refreshes the session on `/login`, `/auth/*`, `/account/*`.
- Supabase hooks are project-level: email and text hooks always call the production URL, even for a preview or local sign-in (the email hook then falls back to the Supabase verify URL for foreign origins, per `AUTH-SETUP.md`).
- `scripts/build.mjs` (Convex deploy when `CONVEX_DEPLOY_KEY` is set) and `ci.yml` (key blanked) decide what a build does.

</code_context>

<specifics>
## Specific Ideas

- **Owner actions this phase needs** (all consolidated, ordered and value-free in `docs/auth/owner-checklist.md`; each names where, what to switch, and how the doctor confirms it):
  1. Old phone details: model, OS version, browser, whether the Google prompt arrives in Gmail, and the Support details reference shown after a failure.
  2. Supabase, Authentication, Hooks: Send SMS hook secret generated, copied into Vercel as `SEND_SMS_HOOK_SECRET`; sender env `AUTH_SMS_SENDER` and provider credentials set; redeploy; only then Authentication, Sign In / Providers, Phone: switch the provider on, OTP expiry 300 s, length 6.
  3. Supabase, Authentication, Rate Limits: raise "emails sent per hour" (project-wide, shared project: coordinate), lower "SMS sent per hour" to about 10 after Phone is on.
  4. CAPTCHA (Authentication, Attack Protection): project-wide, breaks other apps on the shared project if switched on without coordination; if chosen, Turnstile secret in Supabase and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in Vercel plus a redeploy.
  5. X developer console: app User authentication settings (Web App, request email on, the Supabase callback), positive credit balance, the log-in-to-x.com-first caveat; Supabase `external_x_email_optional` stays on.
  6. Google Cloud: the Supabase callback is the only authorized redirect URI; consent screen published (not Testing); a diagnostic pass with the 2-step method set to something other than Google prompt.
  7. Reown: create a project, copy its Project ID into `NEXT_PUBLIC_REOWN_PROJECT_ID` (Production and Preview), allow the site domains in the Reown dashboard if it offers an allow-list [INFERENCE: not verified in the research], redeploy, review the community-license attribution and the 500 monthly authenticated EOA trigger.
  8. SMS provider decision per `docs/auth/sms-decision.md` (including the ACMA sender registration prerequisites).
  9. URL configuration in Supabase: Site URL and the redirect list including `/auth/callback`, `/auth/confirm` and the `/**` pattern that covers the Web3 sign-in message URI.
  10. Push and pull-request decision for branch `feat/auth-mobile-login` (local only until confirmed).
- **Device checks that remain pending-user** (never reported as passing): the owner's old phone with the Gmail app installed (Google), a phone with the X app installed and one logged out of x.com (X), MetaMask, Coinbase, Trust, Phantom, Solflare, Backpack and OKX mobile deep links and in-wallet sign-in, a real Australian handset receiving a code (only after provider decision), iOS and Android landscape with a notch, a screen reader pass (VoiceOver, TalkBack) of the one live region and the picker dialog, 200% text size on the login screen.
- Private snapshot recipe for any build or Playwright run: `rm -rf /tmp/swc-<id> && mkdir /tmp/swc-<id> && rsync -a --exclude .next --exclude node_modules --exclude .git --exclude test-results /root/src/repos/spectrumwebco-marketing/ /tmp/swc-<id>/ && cp -al /root/src/repos/spectrumwebco-marketing/node_modules /tmp/swc-<id>/node_modules`, then `NEXT_TELEMETRY_DISABLED=1 nice -n 10`, ports 3590-3599 set inside the snapshot's `playwright.config.ts` and fake server only, never ports 3468 or 3470-3480, never `pkill -f next`. The machine is saturated: generous Playwright timeouts, small targeted runs.
- CI-parity commands (from `ci.yml`): `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm test`, `CONVEX_DEPLOY_KEY="" NEXT_BUILD_CPUS=2 npm run build`.

</specifics>

<deferred>
## Deferred Ideas

- A second SMS provider adapter (Mobile Message; sender code exists in git history, commit ff9a4a0) once the owner chooses it.
- Wiring Supabase identity into Convex (`convex/auth.config.ts` plus `ConvexProviderWithAuth`) when a function must know the signed-in member; needs its own review because a Vercel build deploys Convex config to production.
- Identity linking (`linkIdentity`) so an email-less X or wallet member can merge with an email member; needs `security_manual_linking_enabled` on and a product decision.
- A server nonce table and a Next route bridge for contract wallets (EIP-1271) and other chains (D-A: documented, not built).
- Global `viewport-fit=cover` and notch-aware layouts site-wide.
- Per-number and per-IP hook-level SMS caps (recon-rc section 3) if text-bombing shows up.
- Running the Playwright suites in CI (needs browser binaries on the runner pool).

</deferred>

---

*Phase: 57-auth-integration-identity-docs*
*Context gathered: 2026-10-28*
