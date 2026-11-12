---
phase: aimee-57-auth-integration-identity-docs
plan: aimee-57-02
type: execute
wave: 3
depends_on:
  - aimee-54-01
  - aimee-55-01
  - aimee-56-01
files_modified:
  - lib/auth/doctor.ts
  - lib/auth/doctor.test.ts
  - scripts/auth-doctor.mjs
  - lib/auth/docs.test.ts
  - .env.example
  - AUTH-SETUP.md
  - README.md
  - docs/auth/README.md
  - docs/auth/architecture.md
  - docs/auth/mobile-troubleshooting.md
  - docs/auth/convex.md
  - docs/auth/owner-checklist.md
  - e2e/auth-extensions.spec.ts
autonomous: true
requirements:
  - AID-03
  - AID-04
  - AID-05
  - AID-06
  - AID-07
must_haves:
  truths:
    - `scripts/auth-doctor.mjs` is read-only and prints one `PASS|WARN|FAIL <check.id> <reason code>` line per check with names only, never a value, exits 0, 1 or 2 as specified, and covers settings, provider redirects, email rate limit, phone, Web3, hook endpoints answering an unsigned call with 401 (404 means not deployed, any 2xx is a FAIL) and optional Management API checks when `SUPABASE_ACCESS_TOKEN` is set, per D-13 and AID-04.
    - `docs/auth/convex.md` records that no Convex function reads an identity today, gives the exact custom-JWT configuration for later with the shared-project and build-deploy warnings, and no Convex file is changed, per D-17 and AID-03.
    - `AUTH-SETUP.md`, `docs/auth/{README,architecture,mobile-troubleshooting,convex,owner-checklist}.md` and the README auth section match the live reality of 2026-10-28 and the code of phases 53 to 57, link the lane docs `oauth.md`, `wallets.md`, `sms.md` and `sms-decision.md`, and a vitest guard keeps their links resolving, `.env.example` complete and the docs free of secret-shaped strings, per D-14 to D-16 and AID-05.
    - `.env.example` lists every variable name the auth code reads, including `AUTH_SMS_SENDER`, `NEXT_PUBLIC_REOWN_PROJECT_ID` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, with no values, per D-15.
    - `e2e/auth-extensions.spec.ts` proves the desktop extension regression (zero, one and several injected providers, EIP-6963 and legacy, Wallet Standard Solana, rejection states) and the full Playwright suite plus tsc, lint, vitest, the keyless build and the CI-parity commands pass in a private snapshot, with every device, dashboard and credential item listed as an explicit gap and never reported as passing, per D-18, D-20, AID-06 and AID-07.
  artifacts:
    - lib/auth/doctor.ts (pure checks with injected fetch and env), lib/auth/doctor.test.ts and the thin scripts/auth-doctor.mjs.
    - lib/auth/docs.test.ts guarding the docs, the env names and secret hygiene.
    - AUTH-SETUP.md rewritten; docs/auth/README.md, architecture.md, mobile-troubleshooting.md, convex.md, owner-checklist.md; the README auth section; .env.example.
    - e2e/auth-extensions.spec.ts.
  key_links:
    - scripts/auth-doctor.mjs loads lib/auth/doctor.ts with `tsImport` from `tsx/esm/api` exactly as scripts/login-health-check.mjs does, because vitest only includes `lib/**` and `app/**` tests (vitest.config.mts).
    - The doctor's hook probes target `app/api/auth/email-hook/route.ts` and `app/api/auth/sms-hook/route.ts`, which answer 401 to unsigned calls through lib/webhook.ts.
    - lib/auth/docs.test.ts reads the `process.env.<NAME>` uses in lib/auth, app/auth, app/api/auth, components/auth, lib/sms.ts and lib/supabase and compares them with `.env.example`.
    - docs/auth/owner-checklist.md steps name the doctor check id that confirms each one.
    - docs/auth/convex.md matches scripts/build.mjs (Convex deploy runs whenever `CONVEX_DEPLOY_KEY` is set) and `.github/workflows/ci.yml` (the key is blanked in CI).
---

<objective>
Make the auth system operable by someone who did not build it: a read-only doctor that says which methods work right now, setup documents that match the live project, a Convex note that prevents a costly mistake later, every owner action in one ordered list, and a regression sweep that proves the desktop extension paths and the old suites still hold. Purpose: close AID-03, AID-04, AID-05, the extension half of AID-06 and the gate half of AID-07. Status: planned; runs after phases 54, 55 and 56 and, for its final task, after plan 57-01 (D-19).
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-CONTEXT.md
@/tmp/swc-auth/facts.md
@/tmp/swc-auth/phase-specs.md
@/tmp/swc-auth/recon-rd.md
@AUTH-SETUP.md
@README.md
@.env.example
@scripts/login-health-check.mjs
@scripts/build.mjs
@.github/workflows/ci.yml
@vitest.config.mts
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: The read-only auth doctor</name>
  <files>lib/auth/doctor.ts, lib/auth/doctor.test.ts, scripts/auth-doctor.mjs</files>
  <action>Per D-13. lib/auth/doctor.ts exports `runDoctor(deps: { fetch: typeof fetch; env: Record<string, string | undefined>; site?: string }): Promise<DoctorResult[]>`, `renderResults(results): string[]` and `exitCode(results, { strict }): 0 | 1`, with `DoctorResult = { level: "PASS" | "WARN" | "FAIL"; id: string; reason: string }` where `reason` is one of a fixed union of snake_case codes (never free text, never a value). Every request goes through one internal `get`/`post` wrapper that applies `AbortSignal.timeout(8000)`, never throws (a network or timeout error becomes a FAIL with reason `network` or `timeout`) and allow-lists what may be sent.

Inputs: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the publishable key is sent as `apikey`, never printed); site origin from `--site`, else `NEXT_PUBLIC_SITE_URL`, else `https://www.spectrumweb.co`; optional `SUPABASE_ACCESS_TOKEN` (Management API, read from env only). The project ref for the Management API is the first label of the Supabase URL host.

Checks (ids are stable; read each live response shape before coding a field name, and when a key is absent report `WARN field_not_reported` rather than guessing; the names `external_phone_enabled`, `hook_send_sms_enabled`, `rate_limit_email_sent`, `rate_limit_sms_sent`, `rate_limit_web3`, `external_x_email_optional`, `site_url` and `uri_allow_list` are verified in the live facts of 2026-10-28, the web3, captcha and email-hook flag names are not and must be taken from a real `Object.keys` listing):
- `settings.reachable`: GET `<supabase>/auth/v1/settings` with `apikey`; non-2xx is FAIL `http_status`.
- `google.enabled`, `x.enabled` (`external.x` or `external.twitter`), `email.enabled`, `phone.enabled` (`external.phone`; false is WARN `provider_off`, not FAIL, because the screen gates it honestly), `wallet.enabled` (any `web3*` key; when settings carry none, exactly one probe POST to `/auth/v1/token?grant_type=web3` with the fake body the old `web3Live` used, read-only in effect, and only if no Management token is available to answer it).
- `google.redirect`, `x.redirect`: GET `<supabase>/auth/v1/authorize?provider=<p>&redirect_to=<site>/auth/callback` with `redirect: "manual"`; PASS only for a 302 or 303 whose `Location` host is the provider's (`accounts.google.com`; `x.com` or `twitter.com`); otherwise FAIL `no_provider_redirect`. Hosts are compared, never printed.
- `jwt.jwks`: GET `<supabase>/auth/v1/.well-known/jwks.json`; PASS when at least one key has `alg` `ES256` (what docs/auth/convex.md relies on), else WARN `no_es256_key`.
- `site.login`: GET `<site>/login`; 2xx or 3xx PASS, else FAIL `http_status`.
- `email.hook`, `sms.hook`: POST `{}` with no signature headers to `<site>/api/auth/email-hook` and `<site>/api/auth/sms-hook`: 401 PASS; 404 FAIL `not_deployed`; any 2xx FAIL `accepts_unsigned`; any other status WARN `unexpected_status`.
- With `SUPABASE_ACCESS_TOKEN` (GET `https://api.supabase.com/v1/projects/<ref>/config/auth`, Bearer token): `config.phone_hook` (provider on with hook on PASS; provider off with hook on WARN `phone_off_hook_on`, the live state of 2026-10-28; provider on with hook off WARN `phone_on_hook_off`), `config.email_rate` (below the named constant `EMAIL_RATE_FLOOR`, 10 per hour, is WARN `below_floor`; the live value is 2), `config.sms_rate` (above the named constant `SMS_RATE_CEILING`, 30, is WARN `above_ceiling`), `config.x_email_optional` (false is WARN `x_users_without_email_fail`), `config.captcha` (on while `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is unset is FAIL `captcha_on_without_site_key`; off while the key is set is WARN `site_key_set_captcha_off`), `config.site_url` and `config.redirects` (canonical host present, else FAIL `canonical_host_missing`), `config.web3` (the two chain flags), `config.hooks` (email and sms hook flags). Without a token print one `WARN config.management skipped_no_token` line instead. A 401 or 403 from the Management API is `WARN management_denied`.
No value (URL with a key, client id, number, header, body text) may appear in any result or in the rendered lines.

Exit codes: 0 when there is no FAIL; 1 when there is at least one FAIL, or any WARN with `--strict`; 2 when the doctor cannot run (missing Supabase URL or key, unknown flag; print the reason code and the flag help only). `--help` prints usage and exits 0.

scripts/auth-doctor.mjs: parse `--site`, `--strict`, `--help`; `const { runDoctor, renderResults, exitCode } = await tsImport("../lib/auth/doctor.ts", import.meta.url)` exactly like scripts/login-health-check.mjs:4-7; pass `fetch` and `process.env`; print the lines; `process.exit(code)`. Usage line documents `node --env-file=.env.local scripts/auth-doctor.mjs` (Node 24 per ci.yml) and states that the script never writes anywhere.

lib/auth/doctor.test.ts (vitest node, injected fetch table, no network): every check's PASS, WARN and FAIL branches; unsigned hook 401, 404, 200 and 500; the 3xx redirect host check with a good and a wrong host; the web3 probe is not issued when settings carry `web3*` keys or a Management token answers; Management checks skipped without a token and `management_denied` on 403; `exitCode` for no FAIL, a FAIL, a WARN with and without `strict`, and exit 2 for missing config; read-only allow-list (record every call: methods are only GET and POST, every POST goes to one of the two hook paths or the single web3 probe path, the Management API only receives GET); secrecy (feed sentinel strings through env and through response bodies, including client-id-shaped and token-shaped text, and assert none appears in `renderResults` output); a thrown fetch and an aborted request become `network` and `timeout`, never an uncaught error.</action>
  <verify>
    <automated>npx vitest run lib/auth/doctor.test.ts --testTimeout=120000</automated>
    <automated>node scripts/auth-doctor.mjs --help</automated>
    <automated>env -u NEXT_PUBLIC_SUPABASE_URL -u NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY node scripts/auth-doctor.mjs; echo "exit=$?"</automated>
  </verify>
  <done>The test passes. `--help` exits 0 and a run without Supabase config exits 2 with a reason code only. A run against the live project (read-only, `node --env-file=.env.local scripts/auth-doctor.mjs`) prints only PASS, WARN and FAIL lines with names and reason codes, and the output is pasted into the SUMMARY.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Env names and the documentation guard</name>
  <files>.env.example, lib/auth/docs.test.ts</files>
  <action>Per D-14 and D-15.

.env.example: add, blank and in the existing house style, `AUTH_SMS_SENDER` (in the SMS section, with a comment that it is the sign-in code sender, an alphanumeric name of at most 11 characters or a number, falling back to `TWILIO_FROM`, separate from the numeric meeting-text sender), `NEXT_PUBLIC_REOWN_PROJECT_ID` (wallet catch-all; the Reown project id, public by design; inlined at build, redeploy after setting) and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (CAPTCHA widget; only if Supabase CAPTCHA is on; inlined at build), and a commented `# SUPABASE_ACCESS_TOKEN=` line under Supabase marked "auth doctor only, local shell only, never set in Vercel". Update the Twilio comment so it no longer implies that the Twilio number sends sign-in codes. Keep `NEXT_PUBLIC_SITE_URL` with its documented value. No `MOBILE_MESSAGE_*` names (D-15).

lib/auth/docs.test.ts (vitest node, reads files with `node:fs`, no network). Three behaviours, none pinned to wording:
1. Links: every relative markdown link target (`](path)` not starting with `http`, `mailto:` or `#`; strip a `#fragment`) in `docs/auth/*.md` and `AUTH-SETUP.md` resolves to an existing file relative to the document.
2. Env names: collect `\b(?:process\.)?env\.([A-Z][A-Z0-9_]{2,})` from the non-test `.ts` and `.tsx` files in lib/auth, app/auth, app/api/auth, components/auth, plus lib/sms.ts and lib/supabase, ignoring `NODE_ENV`, `NEXT_RUNTIME`, `NEXT_PHASE`, `CI` and `VERCEL*`; every collected name must be declared in `.env.example` as a line `NAME=` or `# NAME=` (multiline regex). A future auth variable that is not documented fails the build.
3. Secret hygiene: none of `docs/auth/*.md`, `AUTH-SETUP.md`, `README.md` or `.env.example` matches `sb_secret_[A-Za-z0-9_-]{8,}`, `sb_publishable_[A-Za-z0-9_-]{16,}`, `whsec_[A-Za-z0-9+/=]{16,}`, `eyJ[A-Za-z0-9_-]{20,}\.`, `AC[0-9a-f]{32}`, `re_[A-Za-z0-9]{20,}`, `-----BEGIN`, or a Google client id (`\d{9,}-[a-z0-9]+\.apps\.googleusercontent\.com`).</action>
  <verify>
    <automated>npx vitest run lib/auth/docs.test.ts --testTimeout=120000</automated>
    <automated>rg -n "AUTH_SMS_SENDER|NEXT_PUBLIC_REOWN_PROJECT_ID|NEXT_PUBLIC_TURNSTILE_SITE_KEY|SUPABASE_ACCESS_TOKEN" .env.example</automated>
  </verify>
  <done>The guard passes once Tasks 3 to 5 have written the docs (run it last; before that only the env and hygiene cases can pass). A deliberately undocumented `process.env.AUTH_X` added to a scratch auth file makes the env case fail (confirm once locally and remove the scratch file).</done>
</task>

<task type="auto">
  <name>Task 3: AUTH-SETUP.md rewritten to live reality</name>
  <files>AUTH-SETUP.md</files>
  <action>Read AUTH-SETUP.md, DASHBOARD-NOTE.md section 3 and the lane docs `docs/auth/{oauth,wallets,sms,sms-decision}.md` (phases 54 to 56) first, then rewrite per D-16. Keep what is still correct (the email hook mechanics, the action-type table, the rotation note, the fallback template table and the `render-emails` note) and fix what is not. Structure:
0. Orientation: which method is built where (file map in four lines), the one command that tells the truth (`node --env-file=.env.local scripts/auth-doctor.mjs`, what PASS, WARN and FAIL mean), and a pointer to `docs/auth/README.md` and `docs/auth/owner-checklist.md`.
1. Resend and the Send Email hook (existing content, hook URL, secret, `SEND_EMAIL_HOOK_SECRET`, the unsigned `curl` expecting 401, a 404 means not deployed).
2. Send SMS hook and the Phone provider, in order. State the corrected rule with its source: the phone provider toggle must be ON for the hook to be reached (GoTrue answers `phone_provider_disabled` otherwise; live `external_phone_enabled` was false on 2026-10-28, which is why text sign-in reported not configured). Delete the old "Leave the dashboard phone provider off" line. Order: provider credentials and `AUTH_SMS_SENDER` and `SEND_SMS_HOOK_SECRET` in Vercel, redeploy, unsigned `curl` expecting 401, create the hook secret in Supabase, then switch Phone on, OTP expiry 300 s and length 6. Warn that enabling Phone before the hook secret and sender are live produces 500s. Point to `docs/auth/sms.md` and `sms-decision.md` for provider choice and cost. State that the meeting-text sender (`TWILIO_FROM`, numeric, needs replies) and the sign-in sender (`AUTH_SMS_SENDER`) are separate.
3. Providers: Google (Web application client, only the Supabase callback as authorized redirect URI, consent screen published, no JavaScript origins needed because there is no Google Identity Services layer), X (OAuth 2.0 provider `x`, User authentication settings, request email on, `external_x_email_optional` on, a positive credit balance, the log-in-first caveat), Email, Web3 (Ethereum and Solana separately). Point to `docs/auth/oauth.md` and `docs/auth/wallets.md`.
4. URL configuration: Site URL, redirect list (`/auth/callback`, `/auth/confirm`, the `/**` pattern that covers the Web3 sign-in message URI), localhost and preview origins, leave other apps' URLs.
5. Rate limits and abuse: email 2 per hour is project-wide on a shared project (raise it; coordinate), SMS limit (lower to about 10 per hour once Phone is on), Web3 30 per 5 minutes per IP, CAPTCHA is project-wide and breaks other apps on the shared project if enabled without a token (coordinate first; Turnstile secret in Supabase, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in Vercel, redeploy because `NEXT_PUBLIC_*` is inlined at build).
6. JWT keys and Convex: ES256 with a public JWKS; nothing reads an identity in Convex today; see `docs/auth/convex.md`.
7. Reown project id for the wallet catch-all (hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set; redeploy after setting).
8. Per-environment table: Production, Preview, local. Columns: env names needed, URLs to register, hooks note (Supabase hooks are project-level and always call the production URL, so preview and local sign-ins still reach production hooks). Whether `SUPABASE_SERVICE_ROLE_KEY` is set on Preview is not verified: say so.
9. Verify: the doctor, then the manual checks (magic link arrives and lands on `/account`, Google and X round trip, a wallet sign-in, a text code after enablement). Remove the stale `external.phone` expectation, the 2026-10-08 snapshot sentence and every mention of `lib/auth-methods.ts` (now `lib/auth/core/methods.ts`).
Names only; no value of any secret, key or client id anywhere. Keep the tone of the existing document (imperative checklist items with `- [ ]`).</action>
  <verify>
    <automated>rg -n "auth-methods|Leave the dashboard phone provider off|external.phone. (are|is) .true" AUTH-SETUP.md</automated>
    <automated>rg -n "auth-doctor|AUTH_SMS_SENDER|NEXT_PUBLIC_REOWN_PROJECT_ID|NEXT_PUBLIC_TURNSTILE_SITE_KEY|phone_provider_disabled" AUTH-SETUP.md</automated>
  </verify>
  <done>The first rg prints nothing; the second finds each name. Every relative link in the file resolves (checked by lib/auth/docs.test.ts).</done>
</task>

<task type="auto">
  <name>Task 4: The docs/auth set</name>
  <files>docs/auth/README.md, docs/auth/architecture.md, docs/auth/mobile-troubleshooting.md, docs/auth/convex.md, docs/auth/owner-checklist.md</files>
  <action>Write five documents; read the lane docs and the code as phases 53 to 56 left them so every file path and name is real. If a lane doc (`oauth.md`, `wallets.md`, `sms.md`, `sms-decision.md`) is missing, record it as a blocker in the SUMMARY; do not write it here. Names only, no secret values; every claim about a library or service names its source or is marked [INFERENCE].

README.md: one-screen map (method, where it starts, what Supabase does, where the member is created), the commands (`node --env-file=.env.local scripts/auth-doctor.mjs`, the vitest and Playwright commands for auth, the bundle script), and the index linking `architecture.md`, `mobile-troubleshooting.md`, `convex.md`, `owner-checklist.md`, `oauth.md`, `wallets.md`, `sms.md`, `sms-decision.md`, `bundle-size.md` and `../../AUTH-SETUP.md`.

architecture.md: module ownership (lib/auth/core, oauth, wallet, sms; components/auth and its lane folders; the routes `app/auth/{start/[provider],callback,confirm,signout}` and `app/api/auth/{email-hook,sms-hook,recovery,event}`), the shared contract in words (flow phases, `AuthFailure`, codes, messages, pending flow record `auth.flow.v1` with its 10-minute expiry and storage chain, redacted logging and `ref`), the per-method data flow table, where state lives (Supabase cookies, the PKCE verifier cookie, the pending record, nothing else), how a `ref` ties a screen, a Vercel log line and a Supabase Auth log together, the identity model (`site_profiles.id` equals `auth.users.id`, `ensureMember` and its race-safety, labels), why there is no Edge Function and what the safe bridge would be if one were ever needed (a Next route with `admin.createUser`, `generateLink(magiclink)`, `verifyOtp(token_hash)` and a server nonce table; never mint JWTs), the Supabase-versus-Convex split, and the browser support floor with its reasoning (Next default targets, progressive enhancement of server-rendered anchors, the 3D engine needs a modern browser).

mobile-troubleshooting.md: a symptom, cause, action table covering: Google opens Gmail (the ranked hypotheses of the CONTEXT, labelled as unreproduced, with the diagnostic questions to ask the owner and the 2-step setting check); Google refuses an in-app browser (`disallowed_useragent`-style failure) and the notice; interrupted flow after switching apps (verifier cookie lost; the link was opened in a different browser than the one that started it); X "page doesn't exist" (log in at x.com in the same browser first) and X "Something went wrong" after consent (external, reported 2026-10-13); X returns no email; wallet not detected on a phone (use the open-in-wallet links; deep links must be tapped, not pasted); wallet app did not open; signature rejected, wallet locked, request already pending; text sign-in not switched on; text code not arriving (rate limits, unverified sender, provider balance); email link not arriving (2 per hour limit); the old-phone support floor. A final section "Reading a reference id": the Support details reference, how to find the same `ref` in Vercel Logs (filter on `"scope":"auth"`) and in Supabase, Logs, Auth, and what is never logged.

convex.md: exactly the content of D-17: the finding (no `getUserIdentity` match, no `convex/auth.config.ts`, capability-token browser access, plain `ConvexProvider`); the exact `convex/auth.config.ts` for later as a fenced block (`customJwt`, `applicationID: "authenticated"`, issuer `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1`, JWKS `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/.well-known/jwks.json`, `algorithm: "ES256"`, typed `satisfies AuthConfig` from `convex/server`) with the live verification (JWKS answers 200 with one ES256 P-256 key; discovery issuer equals the token `iss`; re-check with `node scripts/auth-doctor.mjs`, check `jwt.jwks`); the `applicationID` equals `aud` rule and the `iat` requirement; the browser changes needed later (`ConvexProviderWithAuth`, `fetchAccessToken` with `refreshSession` when forced, `onAuthStateChange`); the shared-project risk and the explicit-membership rule; the build warning (`scripts/build.mjs` runs `convex deploy` whenever `CONVEX_DEPLOY_KEY` is set, the production key targets the Sydney production deployment per CONVEX-SETUP.md, CI blanks the key, a failed config push can block production builds, so any change needs its own review); and sign-out and refresh propagation (3600 s access tokens, refresh rotation on, global sign-out scope, a JWT stays valid until expiry so Convex cannot rely on sign-out immediacy, the browser client must clear its token on `SIGNED_OUT`). End with "Nothing in Convex was changed by the auth upgrade."

owner-checklist.md: every owner action once, ordered, no values. Each item has Where, Do, Confirms with (the doctor check id or a manual check) and Blocks. Items: the ten of the CONTEXT specifics, plus a per-environment table (Production, Preview, local) of Vercel names, and the device matrix to fill in (old phone, a recent iPhone, a recent Android; rows Google, X, email, text, MetaMask, Coinbase, Trust, Phantom, Solflare, Backpack, OKX, Other wallets; columns result, browser, date, Support details reference on failure). Start with the ordering rule that Phone must be switched on only after the hook secret and sender env are live. State which items are blocked on a decision (SMS provider, CAPTCHA, push or pull request) and that none of them is reported as done by the code.</action>
  <verify>
    <automated>npx vitest run lib/auth/docs.test.ts --testTimeout=120000</automated>
    <automated>rg -n "lib/auth-methods" docs AUTH-SETUP.md README.md</automated>
  </verify>
  <done>The docs guard passes (links resolve, secret hygiene clean) and no document references the deleted `lib/auth-methods.ts`. Every owner action in the CONTEXT specifics appears exactly once in owner-checklist.md.</done>
</task>

<task type="auto">
  <name>Task 5: README auth section</name>
  <files>README.md</files>
  <action>Read README.md lines 110 to 130 in full (the "Sign-in (Supabase Auth)" block, item 1 to 4 and the wallet caveat; the long lines are truncated in some views, so open them raw). Replace that block with a short, accurate section: a method table (Google, X, email link, text code, wallets) saying where each is configured and which document covers it; the one-line rule that Supabase is the identity of record and Convex is not wired to it; `node --env-file=.env.local scripts/auth-doctor.mjs` as the live status command; links to `AUTH-SETUP.md` and `docs/auth/README.md`. Keep the still-true Google rule (the Supabase callback is the only authorized redirect URI of the Web application client; consent screen published) by linking to `docs/auth/oauth.md` rather than copying it. Remove the statement about `wallet: web3Known ? web3 : false` in `lib/auth-methods.ts` and every other mention of that file. Do not touch other README sections (the env table at line 22 to 23 already names `SEND_EMAIL_HOOK_SECRET`; add `AUTH_SMS_SENDER`, `NEXT_PUBLIC_REOWN_PROJECT_ID` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` rows only if that table lists comparable auth names; otherwise leave it).</action>
  <verify>
    <automated>rg -n "auth-methods|web3Known" README.md</automated>
    <automated>rg -n "auth-doctor|docs/auth/README.md|AUTH-SETUP.md" README.md</automated>
  </verify>
  <done>The first rg prints nothing; the second finds all three. The README's other sections are byte-identical (confirm with a diff of the file against HEAD limited to the replaced block).</done>
</task>

<task type="auto">
  <name>Task 6: Desktop extension regression</name>
  <files>e2e/auth-extensions.spec.ts</files>
  <action>Read e2e/support/login.ts, e2e/auth-wallet.spec.ts and the wallet code of phase 55 (`lib/auth/wallet/detect.ts`, `registry.ts`, `components/auth/wallet/*`) first and reuse their helpers; do not duplicate the lane spec's mobile scenarios. Desktop viewport (the repository default 1440x900), fake Supabase, mock providers injected with `page.addInitScript`, hermetic assertion (no request to any host other than 127.0.0.1) and no page errors in every test. Each mock provider records the ordered list of methods it receives. Scenarios:
1. Zero providers: the panel opens, offers the install and open-in-wallet routes, shows no dead end, posts nothing to the fake.
2. One EIP-6963 provider announced before and one announced after the panel opens (re-announce on `eip6963:requestProvider`): it is listed first, ahead of curated entries, by visible name; selecting it posts one `grant_type=web3` with `chain: "ethereum"`.
3. Several providers: three EIP-6963 announcements plus a legacy `window.ethereum.providers` array; all are listed once (no duplicates by `uuid` or rdns); choosing the second sends `eth_requestAccounts` and `personal_sign` to the second provider only and nothing to the others.
4. Legacy only: `window.ethereum` without EIP-6963 is detected and works.
5. Never more than a signature: across every EVM and Solana scenario the recorded methods contain none of `eth_sendTransaction`, `wallet_switchEthereumChain`, `wallet_addEthereumChain`, `wallet_requestPermissions`, `eth_signTypedData*`; connect (`eth_requestAccounts` or the Solana connect) always precedes the signing call.
6. Solana: a Wallet Standard wallet registered through the registration events (read `node_modules/@wallet-standard/app` and the Wallet Standard docs for the exact event names after 55 installs it; do not invent them) with `solana:signIn` posts `chain: "solana"`; a Phantom-style `window.phantom.solana` with `signIn`; a Solflare-style provider without `signIn` is connected first and then signs with `signMessage`.
7. Canonical origin: in the posted message the domain and URI host equal the host of `NEXT_PUBLIC_SITE_URL` as the e2e build saw it (default `www.spectrumweb.co`), never the local test host, and the statement line has no newline.
8. Rejection states: a provider that answers EIP-1193 code 4001 shows a rejected-request state with a retry that works; code 4100 or an empty account list shows a locked-wallet state; code -32002 shows a request-pending state. Each state is one status region (no second live region outside a dialog), has focus on the primary action and a Support details reference.
9. Keyboard: the picker opens from its trigger by keyboard, Tab stays inside it, Escape closes it and returns focus to the trigger.
Assertions use roles, attributes, recorded calls and request records; never UI wording.</action>
  <verify>
    <automated>cd /tmp/swc-57b && NEXT_TELEMETRY_DISABLED=1 nice -n 10 npx playwright test e2e/auth-extensions.spec.ts --timeout=180000</automated>
  </verify>
  <done>All scenarios pass in a private snapshot (ports 3590-3599, edited only inside the snapshot) and the recorded-method assertions prove no transaction, approval or chain switch is ever requested.</done>
</task>

<task type="auto">
  <name>Task 7: Regression sweep, gates and the gap list</name>
  <files>docs/auth/owner-checklist.md</files>
  <action>Run only after plan 57-01's tree is in place (D-19) and after Tasks 1 to 6. Work in a fresh private snapshot (recipe in the CONTEXT specifics), exclude `.env*.local` so builds and the fake never see live credentials, use ports 3590-3599, `nice -n 10`, `NEXT_TELEMETRY_DISABLED=1`, and never `pkill -f next`.
1. CI parity, in the order of ci.yml: `npm run lint`; `npx next typegen && npx tsc --noEmit`; `npm test` (the whole vitest suite, both projects); `CONVEX_DEPLOY_KEY="" NEXT_BUILD_CPUS=2 npm run build`. Record each command, exit code and wall time. A failure in a file this phase does not own is reported with the file and the owning phase, not patched here.
2. Playwright: the whole suite in one run (`npx playwright test --timeout=180000`), which includes the existing suites (`mobile-fit`, `stage`, `case-study-layout`, `case-study-stage`, `hero-clearance`) and the auth suites (`login`, `auth-oauth`, `auth-wallet`, `auth-phone`, `auth-sweep`, `auth-extensions`). Record the pass and fail counts and the wall time. A suite that cannot run on the saturated machine is rerun alone before it is called failing; record both runs.
3. Static checks: `rg -n "lib/auth-methods" app components lib scripts e2e docs AUTH-SETUP.md README.md` (no match); `rg -n "mailto|signInWithOtp|emailRedirectTo" app/auth/start components/auth/oauth lib/auth/oauth` (no match: no email path for Google or X); `rg -n "getUserIdentity" convex` (no match, the Convex finding still holds); `git status --short convex` (no change: Convex untouched).
4. Live doctor (read-only): `node --env-file=.env.local scripts/auth-doctor.mjs`; paste the PASS, WARN and FAIL lines. Expected today, before the owner acts: `phone.enabled` WARN `provider_off`, `config.phone_hook` WARN `phone_off_hook_on`, `config.email_rate` WARN `below_floor`, `sms.hook` PASS or FAIL depending on deployment (`not_deployed` is a finding, not a defect of this phase).
5. Write the gap list in the SUMMARY and mirror it in docs/auth/owner-checklist.md (the only repository file this task edits; everything else it produces goes into aimee-57-02-SUMMARY.md). Each gap names what is missing and who can close it: the owner's old phone (Gmail and Google prompt behaviour, notch landscape, 200% text, VoiceOver and TalkBack), X behaviour on a real phone with and without the X app, each wallet app on a real phone, a real Australian handset and the SMS provider decision and credentials, the Supabase phone provider, hook secret, rate limits and CAPTCHA decision, the Reown project id, the push and pull-request decision. None is reported as passing; the SUMMARY states "not verified" for each.</action>
  <verify>
    <automated>cd /tmp/swc-57c && npm run lint && npx next typegen && npx tsc --noEmit && npm test && CONVEX_DEPLOY_KEY="" NEXT_BUILD_CPUS=2 npm run build</automated>
    <automated>cd /tmp/swc-57c && NEXT_TELEMETRY_DISABLED=1 nice -n 10 npx playwright test --timeout=180000</automated>
    <automated>rg -n "getUserIdentity" convex</automated>
  </verify>
  <done>The SUMMARY holds the real output of every command above (or the exact reason one could not run), the live doctor lines and the gap list. tsc, lint, vitest, the keyless build and the Playwright suites pass, or each failure is listed with its owner; no device or dashboard item is reported as passing.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Doctor to Supabase, the Management API and the site | A developer-run script sends requests carrying a publishable key and, optionally, a personal access token |
| Doctor output to terminal, CI logs and chat | Anything printed can be copied into a ticket |
| Docs and `.env.example` to the repository | Committed text must carry names only |
| Unsigned hook probe to production hook routes | A deliberately unsigned request must be rejected |
| Mock wallet providers in the browser tests | Test doubles must not leak into production code paths |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-57-09 | Information disclosure | Doctor output | high | mitigate | Fixed reason codes only; no URL with a key, client id, number or body text is ever printed; a test pushes sentinel values through env and responses and asserts none appears |
| T-57-10 | Tampering | Doctor mutating hosted state | high | mitigate | Allow-list wrapper: GET everywhere; POST only to the two hook paths and the single web3 probe path; the Management API receives GET only; a test records every call and asserts it |
| T-57-11 | Information disclosure | `SUPABASE_ACCESS_TOKEN` handling | high | mitigate | Read from env only, sent as a Bearer header to `api.supabase.com` only, never printed, never written to a file; documented as local-shell-only and never set in Vercel |
| T-57-12 | Spoofing | Hook routes accept unsigned calls | high | mitigate | `email.hook` and `sms.hook` FAIL `accepts_unsigned` on any 2xx, so a regression in lib/webhook.ts is caught by the doctor against a live deployment |
| T-57-13 | Information disclosure | Secrets in docs or `.env.example` | high | mitigate | Names only by rule; `lib/auth/docs.test.ts` fails on secret-shaped strings in the docs, README and `.env.example` |
| T-57-14 | Denial of service | Doctor hammering the shared project | low | mitigate | A single pass of a few GETs per run, an 8 s timeout, at most one web3 probe (the probe burns one `rate_limit_web3` slot, hence it is skipped whenever settings or a token can answer) |
| T-57-15 | Tampering | Convex configuration shipped by accident | medium | mitigate | `docs/auth/convex.md` documents the config but nothing is added under `convex/`; the final task checks `git status --short convex` is empty; the doc states that a Vercel build deploys Convex config to production |
</threat_model>

<verification>
Run once after both plans of the phase have landed, in a private snapshot:
- `npx vitest run lib/auth/doctor.test.ts lib/auth/docs.test.ts lib/members.test.ts app/auth/signout/route.test.ts --testTimeout=120000`
- the CI-parity commands and the whole Playwright run of Task 7
- `node scripts/auth-doctor.mjs --help` and one read-only run against the live project
- `rg -n "lib/auth-methods" app components lib scripts e2e docs AUTH-SETUP.md README.md` (no match)

Not verifiable by this plan, reported as gaps: the owner's old phone and every device check, any dashboard change (Supabase phone provider, hook secrets, rate limits, CAPTCHA, X and Google consoles, Reown), the SMS provider and its credentials, a real Australian handset, the live wallet apps, and the push or pull-request decision.
</verification>

<success_criteria>
AID-03 (Convex compatibility documented, nothing changed), AID-04 (a read-only, value-free, tested doctor with exit codes), AID-05 (AUTH-SETUP.md, docs/auth and `.env.example` match reality and are guarded), the extension half of AID-06 (zero, one and several providers on desktop, signature-only wallet traffic, existing suites green) and the gate half of AID-07 (tsc, lint, vitest, keyless build and CI parity pass with real output recorded) are met. Every item that needs the owner's phone, a dashboard, a credential or a decision is an explicit gap in the SUMMARY and in docs/auth/owner-checklist.md and is never reported as passing.
</success_criteria>

<output>
Create `.planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-02-SUMMARY.md` when done
</output>
