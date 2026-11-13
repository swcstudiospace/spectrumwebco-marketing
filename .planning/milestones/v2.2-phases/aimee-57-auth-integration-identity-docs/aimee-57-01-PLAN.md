---
phase: aimee-57-auth-integration-identity-docs
plan: aimee-57-01
type: execute
wave: 3
depends_on:
  - aimee-54-01
  - aimee-55-01
  - aimee-56-01
files_modified:
  - lib/members.ts
  - lib/members.test.ts
  - app/auth/signout/route.ts
  - app/auth/signout/route.test.ts
  - lib/content.ts
  - components/auth/AuthStatus.tsx
  - components/auth/auth.css
  - components/auth/SignIn.tsx
  - app/login/page.tsx
  - scripts/auth-bundle-size.mjs
  - docs/auth/bundle-size.md
  - e2e/support/fake-supabase.mjs
  - e2e/support/login.ts
  - e2e/auth-sweep.spec.ts
autonomous: true
requirements:
  - AID-01
  - AID-02
  - AID-07
must_haves:
  truths:
    - The login screen is one coherent surface: the key order is Google, X, Email, Phone, Wallet; exactly one live region exists outside an open dialog; a failure moves focus to the failed method's primary action; a Support details panel shows the reference id and a PII-free capability snapshot; `?wallet=1` opens the wallet panel; the screen is never left busy after a lost handoff; per D-02 to D-08.
    - Controls on the login screen are at least 44 px, inputs are 16 px, motion respects `prefers-reduced-motion`, nothing scrolls sideways at 320 px, and the safe-area rules are in place with the documented limit that insets are 0 until a page opts into `viewport-fit=cover`, per D-08 and AID-01.
    - `ensureMember` creates exactly one `site_profiles` row per user under concurrent callbacks, sends the welcome mail only from the call that created the row, never throws, and every method yields a labelled member (email, phone, X handle, wallet short address), per D-09 and D-10 and AID-02.
    - `app/auth/signout/route.ts` keeps its behaviour (sign out, 303 to the origin) and answers with `Cache-Control: no-store`, proven by a route test, per D-11.
    - The login-route JavaScript size is measured before (origin/main 914669a) and after with one method and recorded in `docs/auth/bundle-size.md`, and no wallet-connection library is in the first-load set, per D-12 and AID-01.
    - `e2e/auth-sweep.spec.ts` passes against the fake Supabase at 1440x900, 390x844 and 320x640 for every method and state, asserts hermetic traffic (no live Supabase host) and proves one profile per user per method, per D-18 and AID-06 (the matrix half; the extension regression is plan 57-02).
  artifacts:
    - lib/members.ts exports `displayName`, `identityLabel` and `ensureMember(supabase, user, mail?)` with a race-safe insert; lib/members.test.ts proves it with a fake client.
    - components/auth/AuthStatus.tsx is the only live region of the screen and renders the reference id; components/auth/auth.css holds the screen's safe-area, sizing, Support details and reduced-motion rules.
    - components/auth/SignIn.tsx and app/login/page.tsx are the final wiring of the lanes from phases 53 to 56.
    - scripts/auth-bundle-size.mjs and docs/auth/bundle-size.md are the measurement tool and its recorded result.
    - e2e/auth-sweep.spec.ts, with e2e/support/fake-supabase.mjs gaining a `site_profiles` table and a user override, is the cross-method matrix.
  key_links:
    - components/auth/SignIn.tsx consumes `useAuthFlow` and `AuthFailure` from lib/auth/core (53); a failure's `ref` is the id shown in AuthStatus, logged by authLog and carried in `/login?error=<code>&ref=<id>`.
    - app/account/page.tsx:37 and :60, app/auth/callback/route.ts and app/auth/confirm/route.ts call `ensureMember`; app/account/page.tsx shows `identityLabel(user)`.
    - The `.auth-key` class names and the key order are pinned by e2e/login.spec.ts (53-02) and by the `key-0..key-4` rig labels in app/login/page.tsx.
    - e2e/auth-sweep.spec.ts reads the fake's control endpoints (`/__control/reset`, `/__control/config`, `/__control/requests`) defined in 53-02 and extended here.
    - scripts/auth-bundle-size.mjs reads the HTML served by `next start`, not the build output, because Next 16 prints no First Load JS (node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md:989).
---

<objective>
Make the five sign-in methods one coherent, accessible, measured screen and make member creation safe under the races a phone produces (double taps, back-forward restores, two tabs, a retried callback). Purpose: close AID-01 and AID-02, the matrix half of AID-06 and the code half of AID-07. Status: planned; runs after phases 54, 55 and 56 have landed.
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
@components/auth/SignIn.tsx
@app/login/page.tsx
@lib/members.ts
@app/auth/signout/route.ts
@lib/content.ts
@e2e/mobile-fit.spec.ts
@playwright.config.ts
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Idempotent ensureMember and member labels</name>
  <files>lib/members.ts, lib/members.test.ts</files>
  <action>First read lib/members.ts as phase 54-01 left it (it adds the X `preferred_username` and `user_name` fallback to `identityLabel`); keep that fallback and extend. Rewrite per D-09 and D-10.

`ensureMember(supabase: SupabaseClient, user: User, mail: (to: string, name?: string) => Promise<boolean> = mailWelcome): Promise<boolean>`:
1. Fast path: `supabase.from("site_profiles").select("id").eq("id", user.id).maybeSingle()`; a row means return `false` with no write.
2. Otherwise `supabase.from("site_profiles").upsert({ id: user.id, display_name }, { onConflict: "id", ignoreDuplicates: true }).select("id")`. PostgREST answers only the rows it inserted, so `created = Array.isArray(data) && data.length > 0`. Never use a plain updating upsert (it would overwrite a name the member edited) and never the service role: the `site_profiles_insert_own` policy is enough (`DO NOTHING` needs no update policy).
3. On `created` and only when `user.email` is set, `await mail(user.email, name || undefined)` inside a try/catch (a mail failure never fails the sign-in; `sendEmail` already returns false on error, so the catch is for the injected function). Return `created`.
4. Any select or upsert `error`, and any thrown fetch error, returns `false` without throwing. Log it through `authLog` from `lib/auth/core/log.ts` with the event, `outcome: "error"` and the Supabase error `code`; never the user id, email, phone or address.
`display_name` is `displayName(user)` trimmed, with control characters removed, capped at 80 characters, and `null` when empty (metadata is user-editable).

`identityLabel(user)` order: `user.email`; `user.phone` as `+<digits>` (strip a leading `+` first, as today); the X handle `@<preferred_username || user_name>` when present in `user_metadata`; a wallet label `<Chain> <first 6>…<last 4>` where the address and chain come from `user_metadata.custom_claims.address` and `.chain`, else from parsing `web3:<chain>:<address>` out of `user_metadata.sub` or of any `identities[].provider_id` that starts with `web3:` (an explicit parser, never a slice of the raw `sub`, which would read `web3:e…`); `"Member"` last. Chain names: `ethereum` to `Ethereum`, `solana` to `Solana`, anything else shown capitalised. The label is display only: leave a one-line why-comment that `user_metadata` is user-editable and must never authorize anything.

Tests in lib/members.test.ts, node environment, house pattern (injected IO, no network). Build a small in-memory fake client that implements only `from("site_profiles")` with `select(...).eq(...).maybeSingle()` and `upsert(row, opts).select(...)` over a `Map`, honouring `ignoreDuplicates` by returning only inserted rows, with an `await Promise.resolve()` between the select and the upsert paths so concurrent calls interleave. A fake mailer records calls. Cases: (a) first call creates the row, returns true, sends one mail; (b) second call returns false, no second mail; (c) `Promise.all` of five calls for one user leaves exactly one row, exactly one true result and exactly one mail; (d) a user without email (wallet, phone, X) gets a row and no mail; (e) an upsert error and a select error each return false without throwing and without mail; (f) a rejecting mailer does not throw and the row still exists; (g) display name: control characters stripped, 80-character cap, empty becomes null; (h) `identityLabel` table with `it.each`: email beats everything, phone with and without `+`, X handle, Ethereum and Solana wallet from `custom_claims`, wallet from `sub` only, wallet from `identities[].provider_id` only, none of the wallet labels contain `web3:`, unknown becomes "Member". Assert behaviour and values, never UI wording.</action>
  <verify>
    <automated>npx vitest run lib/members.test.ts --testTimeout=120000</automated>
    <automated>rg -n "ensureMember\(" app lib --glob '!*.test.ts'</automated>
  </verify>
  <done>The test passes, including the five-way concurrency case. The three callers (account page, callback, confirm) compile unchanged because the third parameter is optional. A wallet, text or X member has a non-empty label that never contains `web3:`.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Sign-out route verified and cache-safe</name>
  <files>app/auth/signout/route.ts, app/auth/signout/route.test.ts</files>
  <action>Keep `POST`, `serverSupabase().auth.signOut()` and the 303 to `${origin(request)}/`, per D-11. Add `Cache-Control: no-store` to the response, and wrap `signOut()` in try/catch so a thrown error still redirects home (the session cookies are cleared by the SSR client's `setAll` when the call succeeds; on failure the next request's `getUser()` decides). Do not change the scope (auth-js defaults to `global`, GoTrueClient.js:3417); add a one-line why-comment stating that. No `Clear-Site-Data`.

Write app/auth/signout/route.test.ts in the pattern of the sibling route tests (`vi.mock("@/lib/supabase/server")` returning a fake `{ auth: { signOut } }`, `vi.stubEnv("NEXT_PUBLIC_SITE_URL", ...)`, `vi.unstubAllEnvs()` after each). Cases: calls `signOut` once; status 303; `Location` is the canonical origin root; `cache-control` contains `no-store`; a `signOut` that rejects still yields the same redirect.</action>
  <verify>
    <automated>npx vitest run app/auth/signout/route.test.ts --testTimeout=120000</automated>
  </verify>
  <done>The route test passes and the account page's sign-out form (app/account/page.tsx:168) still posts to the same path with the same visible behaviour.</done>
</task>

<task type="auto">
  <name>Task 3: The single live region, Support details and screen CSS</name>
  <files>components/auth/AuthStatus.tsx, components/auth/auth.css, lib/content.ts</files>
  <action>Read AuthStatus.tsx as phase 53-01 left it and the `auth` block of lib/content.ts as phase 55 left it (55 deleted `noWallet`). Per D-03, D-05 and D-08:

AuthStatus.tsx. It stays the only `role="status"` (polite, atomic) element of the screen; it renders `AuthMessage.text` with the tone class `auth__status--ok|error|neutral` that app/members.css already styles, plus, for a failure, the reference id as visible text. Below it render the Support details panel only when a failure exists: a native `<details className="auth__support">` whose `<summary>` is at least 44 px, containing a definition list of reference id, method, code, user-agent class (`uaClass(detectEnvironment(navigator.userAgent))`, computed in an effect so the server render is deterministic) and the capability booleans from `probeCapabilities(window)`; and a "Copy details" button that writes one plain-text block with `navigator.clipboard.writeText` and, when that is missing or rejects (old WebViews, non-secure context), selects a visible `<code>` element so the user can copy by hand. Fields are allow-listed; never render the raw user-agent, an address, email, phone, token, code or signature. Report one `reportAuthEvent` per failure shown (client helper from lib/auth/core/report.ts) with only the fields that helper's schema allows; if the shipped event enum has no member that fits, skip the beacon and note CORE-DELTA in the SUMMARY (core is not edited here).

lib/content.ts. Add the new strings to the `auth` block, in the house tone (plain, second person): `support: { summary, reference, method, code, device, capabilities, copy, copied, copyFailed }`. No other lib/content.ts change.

auth.css (new, imported by SignIn.tsx in Task 4). Rules scoped to `.auth`: `padding-left/right: max(0px, env(safe-area-inset-left|right))` and `padding-bottom: env(safe-area-inset-bottom, 0px)`; `min-height: 44px` on `.auth-key`, `.auth__trouble`, `.auth__support summary` and the Support copy button; `font-size: 16px` on `.auth .field__input` (prevents the iOS focus zoom); `.auth__support` layout with `overflow-wrap: anywhere` on values, a visible `:focus-visible` outline using existing tokens at AA contrast; and `@media (prefers-reduced-motion: reduce)` setting `transition: none` and `transform: none` on `.auth-key` and its hover state. Use existing tokens only (`--ink`, `--muted`, `--violet-*`, `--line`); do not touch app/members.css or app/globals.css (D-08).</action>
  <verify>
    <automated>npx tsc --noEmit -p . 2>&1 | rg "components/auth/AuthStatus|lib/content" || echo "no type errors in own files"</automated>
    <automated>rg -n 'role="(status|alert)"|aria-live' components/auth</automated>
  </verify>
  <done>AuthStatus renders one live region; the rg check lists that one match plus, at most, the wallet picker dialog's scoped region (D-03) and nothing else. Support details is absent before a failure and shows only allow-listed fields after one.</done>
</task>

<task type="auto">
  <name>Task 4: Final wiring of SignIn and the login page</name>
  <files>components/auth/SignIn.tsx, app/login/page.tsx</files>
  <action>Read SignIn.tsx, AuthKeys.tsx, EmailPanel.tsx, RecoveryPanel.tsx, oauth/InAppBrowserNotice.tsx, wallet/WalletPanel.tsx, phone/PhonePanel.tsx, lib/auth/core/{use-auth-flow,flow,pending,types}.ts and app/login/page.tsx exactly as phases 53 to 56 left them before editing. Run `rg "pageshow|visibilitychange|aria-live|role=\"(status|alert)\"|swc:toast" components lib/auth` first and keep a note of every hit: this is the inventory for D-03 and D-06.

SignIn.tsx (composition and the shared flow; lane internals are not edited):
1. Props: `{ next: string; methods: AuthMethods; failure?: AuthFailure; openWallet?: boolean }` (53's `parseLoginFailure` result replaces the boolean `error`). Initial flow state comes from `failure` (phase from the code, message from `describe(failure)`), so a callback failure on load shows its message, its reference and the Support details.
2. Order stays Google, X, Email, Phone, Wallet (D-02); `import "./auth.css"`.
3. One live region (D-03): render `<AuthStatus />` once; remove the `toast()` helper and both `swc:toast` dispatches in the recovery path so the status region is the only announcement; if the inventory shows a lane rendering its own `role="status"`, `role="alert"` or `aria-live` outside a dialog, record LANE-DELTA instead of editing the lane.
4. Focus on error (D-04): an effect keyed on `flow.state.failure?.ref` resolves the target in this order: `[data-auth-primary]` inside the open panel or notice of `failure.method`; the first focusable control of that panel; the method's key (`.auth-key` at the method's index). Call `focus()` and `scrollIntoView({ block: "center", behavior: reducedMotion ? "auto" : "smooth" })`. Do not focus the status element. Do not steal focus when the failure has no method.
5. Stuck-busy guard (D-06): one `visibilitychange` listener; when `document.visibilityState === "visible"` and the flow phase is `handoff` or `initiating`, call `loadPending()`; if it returns null or an expired record, end the flow with `failure("interrupted_flow", method)` for OAuth methods and `failure("connection_timeout", "wallet")` for the wallet, then `clearPending()`. Add no `pageshow` listener (AuthKeys owns the busy reset; WalletPanel owns wallet resume); if the inventory shows a duplicate busy reset, remove the duplicate from SignIn only and record any other as LANE-DELTA.
6. `openWallet` (D-07): initial open panel is `wallet`; on mount `scrollIntoView` the panel (reduced-motion aware). WalletPanel decides whether a provider exists; SignIn does not.
7. Nothing available: when `methods` has no true value (Supabase unconfigured or unreachable) show the `not_configured` message through the flow (neutral tone) instead of five bare disabled keys; the keys stay rendered and disabled.
8. Success path unchanged in behaviour: `succeed()`, `clearPending()`, `window.location.assign(next)`.

app/login/page.tsx: replace `error={Boolean(params.error)}` with `failure={parseLoginFailure(params)}` (whatever 53 named it) and add `openWallet={params.wallet === "1"}` (handle `string | string[]`: only the string `"1"` counts); keep `safeNext`, the `currentUser()` redirect, the `labels` array and order (`key-0..key-4`), the noindex metadata and every chapter. Do not add client logic to the page.

Do not run lint, the full tsc or the full vitest suite in the shared tree.</action>
  <verify>
    <automated>npx tsc --noEmit -p . 2>&1 | rg "components/auth/(SignIn|AuthStatus)|app/login/page" || echo "no type errors in own files"</automated>
    <automated>rg -n "swc:toast|toast\(" components/auth</automated>
    <automated>rg -n "lib/auth-methods" app components lib scripts e2e</automated>
    <automated>rg -n 'role="(status|alert)"|aria-live' components/auth</automated>
  </verify>
  <done>No toast dispatch, no `lib/auth-methods` importer and a single live region remain in components/auth (apart from a dialog-scoped region in the wallet picker). Failure plumbing from `/login?error=<code>&ref=<id>` reaches the Support details. The Task 6 sweep proves the behaviour in a browser.</done>
</task>

<task type="auto">
  <name>Task 5: Login-route bundle measurement</name>
  <files>scripts/auth-bundle-size.mjs, docs/auth/bundle-size.md</files>
  <action>Write scripts/auth-bundle-size.mjs in plain Node ESM (built-ins only: `node:zlib`, global `fetch`). Per D-12. Usage: `node scripts/auth-bundle-size.mjs --base http://127.0.0.1:<port> [--route /login] [--label <text>] [--out <file.json>] [--forbid reown,walletconnect]` and `node scripts/auth-bundle-size.mjs --compare before.json after.json`. Measure mode: GET the route with a mobile user-agent and `accept: text/html`; collect every `<script ... src>` URL and every `<link rel="preload|modulepreload" as="script" href>` URL from the HTML; de-duplicate; fetch each same-origin asset (refuse other origins and print them as skipped); report per file and in total the raw and `zlib.gzipSync(buf, { level: 9 })` byte counts, sorted by gzip size; write the JSON when `--out` is given. `--forbid` takes a comma list of case-insensitive substrings; if any appears in any fetched first-load chunk, print `FAIL forbidden <substring> in <file>` and exit 1 (a wallet-connection library must be lazy per D-D; `@wallet-standard/app`, about 0.9 KB gzip, is allowed). Compare mode prints the per-total delta in bytes and percent and the files added or removed. The script only issues GET requests. No unit test (D-12: a measurement tool whose recorded runs are the evidence); keep it under about 120 lines.

Measure in private snapshots (recipe in the CONTEXT specifics; ports 3590-3599; `nice -n 10`), keyless, no `.env*.local` (exclude them from the rsync so the build does not point at the live project):
- Baseline: `git -C /root/src/repos/spectrumwebco-marketing archive 914669a | tar -x -C /tmp/swc-base`, link `node_modules`, `npx next build`, `npx next start -p <port>`, measure `/login` with `--label before-914669a`.
- After: snapshot of the integrated branch, `CONVEX_DEPLOY_KEY="" npm run build`, start, measure with `--label after-<short-sha>` and `--forbid reown,walletconnect`.
Also list the lazy chunk sizes the build emits for the wallet relay and Turnstile (from `.next/static/chunks`, gzip them with the same script's helper or `gzip -9 -c | wc -c`) as a separate "loaded on demand" table.

Write docs/auth/bundle-size.md: the method (why not `next build` output: version-16.md:989), both measurements with commit hashes, date, machine note, the totals table (raw and gzip, before, after, delta), the per-file top ten of the after set, the on-demand table, the forbid result, and one paragraph attributing any growth to a cause (lane code, `@wallet-standard/app`, Support details). State plainly that a keyless build renders `/login` with inert keys and that the sign-in code is a static import, so the numbers are valid for first load. No numbers are invented: every figure comes from a recorded run.</action>
  <verify>
    <automated>node scripts/auth-bundle-size.mjs --help</automated>
    <automated>node scripts/auth-bundle-size.mjs --compare /tmp/swc-57-bundle-before.json /tmp/swc-57-bundle-after.json</automated>
  </verify>
  <done>docs/auth/bundle-size.md holds a before and an after measurement of the same route by the same method with commit hashes, the forbid check passed (no `reown` or `walletconnect` in first load), and any growth is explained. If a run could not be completed, the document says which and why instead of estimating.</done>
</task>

<task type="auto">
  <name>Task 6: Cross-method Playwright matrix against the fake Supabase</name>
  <files>e2e/support/fake-supabase.mjs, e2e/support/login.ts, e2e/auth-sweep.spec.ts</files>
  <action>Read e2e/support/fake-supabase.mjs, e2e/support/login.ts, e2e/login.spec.ts and the three lane specs (`e2e/auth-oauth.spec.ts`, `e2e/auth-wallet.spec.ts`, `e2e/auth-phone.spec.ts`) first; reuse their helpers and conventions, do not duplicate scenarios the lane specs already pin in depth (they own per-method details; this spec owns the cross-method screen).

Extend the fake (D-18), following the control-endpoint conventions of 53-02: (a) an in-memory `site_profiles` table behind `GET /rest/v1/site_profiles` and `POST /rest/v1/site_profiles` with PostgREST semantics for `on_conflict=id` and `Prefer: resolution=ignore-duplicates` (insert returns only the inserted rows; a conflict returns an empty array), `POST /__control/reset` clears it, `GET /__control/profiles` returns the rows; (b) a per-test user override on `POST /__control/config` (`{ user: { id, email?, phone?, user_metadata?, app_metadata?, identities? } }`) used by the token and `/auth/v1/user` responses so each method can sign in as a distinct user shape (email user, phone user, X user without email carrying `user_name`, wallet user with `custom_claims`); (c) a `delayNextMs` control so a test can hold a response and observe the busy state. Add the matching helpers to e2e/support/login.ts.

e2e/auth-sweep.spec.ts. Header comment names the phase and the hermetic rule. Viewports: desktop 1440x900, phone 390x844 (`isMobile`, `hasTouch`), tiny 320x640 (`isMobile`, `hasTouch`) via `test.use` per describe, the model being e2e/mobile-fit.spec.ts. Every test collects `pageerror` and the request hosts; an `afterEach` asserts no request left for any host other than `127.0.0.1` (never the live Supabase host) and no page error. Generous timeouts (the shared machine is saturated). Scenarios (assert roles, attributes, request records and computed styles; never copy):
1. Availability matrix: for each fake settings state (all on; phone off; email only via a failing settings call; everything off) assert, per key, enabled or disabled as configured, that a disabled key has a non-empty accessible description or visible reason (never a bare dead end), and that at least one method is usable except in the everything-off state, which shows the not-configured message through the status region.
2. Order and one live region: the keys appear in the order Google, X, Email, Phone, Wallet; `.auth [role=status], .auth [role=alert], .auth [aria-live]` count is exactly 1 in every state when no dialog is open.
3. Google and X: tap, then the first auth request recorded by the fake is `/auth/v1/authorize` with the right provider and `code_challenge_method` `s256`, and no `/auth/v1/otp` request appears; `page.goBack()` from the fake IdP leaves the key usable again (bfcache or reload).
4. Failure landing and recovery: for each of `cancelled`, `interrupted_flow`, `provider_error`, `callback_invalid`, `rate_limited` visit `/login?error=<code>&ref=<id>`; the status region has text with the tone class `error`, the reference id is visible and equals `<id>`, Support details exists and contains the id, focus is inside the failed method's panel or on its key (resolve by `document.activeElement`), and an unknown code maps to the generic failure. Intercept the beacon (`page.route` on `POST /api/auth/event`, same origin): every body is at most 1 KB and contains no `@`, no `0x` followed by 40 hex characters, and no part of `navigator.userAgent`; the Support details text contains none of those either.
5. Email: submit records `/auth/v1/otp` with the email; a fake 429 `over_email_send_rate_limit` shows an error with the Support details and focus on the panel's primary control; a second submit after a reset succeeds.
6. Phone (settings with phone on): E.164 posted to `/auth/v1/otp`, then `/auth/v1/verify`; a fake `phone_provider_disabled` response shows the same state as the disabled key.
7. Wallet: with no provider and `?wallet=1` the panel is open and offers deep-link anchors; with a mock EIP-1193 provider the Ethereum path posts `grant_type=web3` with `chain: "ethereum"`; with a mock Solana provider, `chain: "solana"`; the mock records every method called and none is a transaction, approval or chain switch.
8. Busy and stuck: with `delayNextMs` on the first request all keys are disabled while it is in flight and the status region is the only live region; after the held request fails, the keys are enabled again; dispatching a `visibilitychange` to visible after clearing the pending record ends a simulated handoff with a visible failure instead of a permanent busy state.
9. Sizes and overflow: at 390 and 320 every visible interactive element inside `.auth` is at least 44 by 44 px, every text input has computed font size of at least 16 px, no element inside `.auth` extends beyond the viewport (rect comparison, because html and body clip overflow), and with `page.emulateMedia({ reducedMotion: "reduce" })` the keys have no transition.
10. Identity: for each user shape (email, phone, X without email, wallet) sign in twice (reset the browser context between), then `GET /__control/profiles` has exactly one row for that user id; the account page lede shows the label (`@handle` for X, `0x…` short form with chain for the wallet, `+` number for phone, the address for email); signing out through the account form (`POST /auth/signout`) lands on `/` and `/account` then redirects to `/login`.
11. No toast: after a recovery request the page has no `.swc-toast` element and the status region carries the confirmation.
12. Hostile `next`: `/login?next=//evil.example` renders for a signed-out visitor and no anchor `href` on the page (OAuth keys, wallet deep links) contains `evil.example`; the validated fallback is used instead.

Run in a private snapshot with its own ports in 3590-3599 (edit the snapshot's `playwright.config.ts` ports and the fake's port only inside the snapshot).</action>
  <verify>
    <automated>cd /tmp/swc-57a && NEXT_TELEMETRY_DISABLED=1 nice -n 10 npx playwright test e2e/auth-sweep.spec.ts --timeout=180000</automated>
    <automated>rg -n "supabase.co" e2e/auth-sweep.spec.ts e2e/support</automated>
  </verify>
  <done>The spec passes at all three viewports, the hermetic assertion proves no request reached a host other than 127.0.0.1, and the identity scenario proves one profile per user per method with the expected labels. The `rg` check finds no live Supabase host in the specs or the fake.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Browser to Support details and `/api/auth/event` | Reference id, method, code and a capability snapshot leave the device; nothing personal may |
| Provider and Supabase user metadata to `ensureMember` and `identityLabel` | `user_metadata` is user-editable; it is written to `display_name` and shown as a label |
| Callback or confirm request to `site_profiles` | Concurrent requests for one user race to insert |
| `?next=` and `?wallet=1` query to the login page | Attacker-chosen values steer redirects and panel state |
| Measurement script to a running local server | Fetches URLs found in HTML |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-57-01 | Information disclosure | Support details and the beacon | medium | mitigate | Allow-listed fields only; raw user-agent, address, email, phone, token, code and signature are never rendered or sent; the sweep inspects the panel text and the event body for those shapes |
| T-57-02 | Tampering | `display_name` from user-editable metadata | low | mitigate | Trim, strip control characters, cap at 80; React escapes on render; the label is never used for authorization (D-10) |
| T-57-03 | Denial of service / integrity | Duplicate profile or duplicate welcome mail under concurrent callbacks | medium | mitigate | `INSERT ... ON CONFLICT DO NOTHING` through `upsert` with `ignoreDuplicates`; mail only when a row was returned; five-way concurrency test |
| T-57-04 | Spoofing | A forged wallet label (`custom_claims.address`) | low | accept | Display only on the member's own account page; authorization never reads `user_metadata`; recorded in D-10 |
| T-57-05 | Tampering | Open redirect through `next` | medium | mitigate | `safeNext` (`safeReturnPath`) is unchanged and still the only path to `redirect`/`location.assign`; scenario 12 of the sweep pins a hostile `next` |
| T-57-06 | Denial of service | Busy state stuck after a lost app handoff | low | mitigate | Single `visibilitychange` guard ends the flow with a timeout code; pending records expire in 10 minutes |
| T-57-07 | Information disclosure | Cached sign-out redirect | low | mitigate | `Cache-Control: no-store` on the 303, route test |
| T-57-08 | Elevation / SSRF | Bundle script fetching HTML-derived URLs | low | mitigate | Local developer tool; refuses any origin other than the `--base` origin; GET only |
</threat_model>

<verification>
Run once after both plans of the phase have landed, in a private snapshot for anything that builds or drives a browser:
- `npx vitest run lib/members.test.ts app/auth/signout/route.test.ts --testTimeout=120000`
- `npx next typegen && npx tsc --noEmit` (full run only at the very end, filtered to this plan's files while 54 to 56 still edit others)
- `npm run lint`
- `npm test`
- `NEXT_TELEMETRY_DISABLED=1 nice -n 10 npx playwright test e2e/auth-sweep.spec.ts --timeout=180000` (snapshot, ports 3590-3599)
- `CONVEX_DEPLOY_KEY="" NEXT_BUILD_CPUS=2 npm run build`
- `rg -n "lib/auth-methods|swc:toast" app components lib` (no match)

Device and dashboard items are not verified by this plan and must be reported as gaps: the owner's old phone with the Gmail app, notch landscape, VoiceOver and TalkBack, 200% text size, a real Australian handset for a text code, the live wallet apps.
</verification>

<success_criteria>
AID-01 (screen wired and measured), AID-02 (idempotent, labelled members), the matrix half of AID-06 and the code half of AID-07 are met: one live region, focus on errors, Support details without PII, safe-area and 44 px and 16 px and reduced-motion rules, `?wallet=1`, no permanent busy state, race-safe `ensureMember` with a concurrency test, a cache-safe sign-out route, the login-route JavaScript size recorded before and after by one method with no wallet-connection library in first load, and a cross-method Playwright matrix green against the fake Supabase with hermetic traffic. Device-only items are listed as gaps.
</success_criteria>

<output>
Create `.planning/phases/aimee-57-auth-integration-identity-docs/aimee-57-01-SUMMARY.md` when done
</output>
