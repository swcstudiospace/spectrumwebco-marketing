---
phase: aimee-57-auth-integration-identity-docs
status: secured_owner_checks_pending
threats_open: 0
threats_total: 15
threats_closed: 15
asvs_level: 1
block_on: high
audited: 2026-11-26
head: c476797
---

# Phase 57: Security

Secure-phase retro verification (audited 2026-11-26 at HEAD `c476797`) of the
two plan threat registers — `aimee-57-01-PLAN.md` T-57-01..08 and
`aimee-57-02-PLAN.md` T-57-09..15 — against AID-01..07. All fifteen declared
threats are closed: fourteen `mitigate` dispositions verified present in code
at HEAD, one `accept` disposition (T-57-04) documented as accepted risk in
CONTEXT D-10. `threats_open: 0` counts only open threats at or above the
`block_on: high` threshold (there are none at any severity). External,
non-code items are recorded below and never pursued by this audit: no live
providers were contacted, no dashboard was changed, no device was tested.

## Threat Verification (structured register)

| Threat ID | Category | Severity | Disposition | Evidence |
|-----------|----------|----------|-------------|----------|
| T-57-01 | Information disclosure | medium | mitigate | `components/auth/AuthStatus.tsx:27` — Support panel renders only `uaClass()` + `probeCapabilities()` allow-list; `reportAuthEvent` at `:37` carries method/code/ref only; sweep PII assertion `e2e/auth-sweep.spec.ts:131` |
| T-57-02 | Tampering | low | mitigate | `lib/members.ts:18` — `replace(/\p{Cc}/gu, " ").trim().slice(0, NAME_MAX)` with `NAME_MAX = 80` at `:6`; pinned by `lib/members.test.ts:121` cleaned-name case |
| T-57-03 | Denial of service / integrity | medium | mitigate | `lib/members.ts:74` — `upsert({ id, display_name }, { onConflict: "id", ignoreDuplicates: true }).select("id")` (INSERT … ON CONFLICT DO NOTHING); mail only when a row is returned; five-way race test `lib/members.test.ts:59` |
| T-57-04 | Spoofing | low | accept | Accepted in CONTEXT D-10 (`aimee-57-CONTEXT.md:95`): label display-only, `user_metadata` never used for authorization; rendered only on the member's own account page |
| T-57-05 | Tampering | medium | mitigate | `safeNext` unchanged as the only `next` path: `app/auth/callback/route.ts:24`, `app/auth/confirm/route.ts:15`, `app/auth/start/[provider]/route.ts:20`; hostile-`next` sweep scenario `e2e/auth-sweep.spec.ts:373` |
| T-57-06 | Denial of service | low | mitigate | `components/auth/SignIn.tsx:83` — single `visibilitychange` guard ends a lost handoff; `lib/auth/core/pending.ts:9` — `PENDING_TTL_MS = 600_000` (10-minute record expiry); strengthened since by `b94595a` (busy release on succeed) and `75764c4` (relay catch, no 90 s wedge) |
| T-57-07 | Information disclosure | low | mitigate | `app/auth/signout/route.ts` — `Cache-Control: no-store` on the 303; route test "is never cached, because it clears session cookies" (`app/auth/signout/route.test.ts:30`) |
| T-57-08 | Elevation / SSRF | low | mitigate | `scripts/auth-bundle-size.mjs:5,78` — GET only, same origin as `--base` (`url.origin !== origin` skipped); local developer tool |
| T-57-09 | Information disclosure | high | mitigate | `lib/auth/doctor.ts:2,46,165-167` — closed `DoctorReason` union only; sentinel test `lib/auth/doctor.test.ts:336` asserts no env value or response text reaches a rendered line |
| T-57-10 | Tampering | high | mitigate | `lib/auth/doctor.ts:111-116,127-133` — allow-list wrapper: host allow-set, POST only to the two hook paths + single web3 probe (`makeCtx`), anything else throws; token only to `api.supabase.com` by GET; call-recording test `lib/auth/doctor.test.ts:321` |
| T-57-11 | Information disclosure | high | mitigate | `lib/auth/doctor.ts:98,132,185` — `SUPABASE_ACCESS_TOKEN` from env only, Bearer header only to `MANAGEMENT_HOST` by GET, never printed or written; docs: local shell only, never Vercel |
| T-57-12 | Spoofing | high | mitigate | `lib/auth/doctor.ts:373-380` — unsigned hook POST expects 401; any 2xx is `FAIL accepts_unsigned`, 404 is `not_deployed` |
| T-57-13 | Information disclosure | high | mitigate | `lib/auth/docs.test.ts:63-76` — secret-shape guard over docs, README, `.env.example`; env-name completeness guard in the same file |
| T-57-14 | Denial of service | low | mitigate | `lib/auth/doctor.ts:60,144` — single pass, `TIMEOUT_MS = 8000` via `AbortSignal.timeout`, at most one web3 probe (skipped when settings or token answer) |
| T-57-15 | Tampering | medium | mitigate | `docs/auth/convex.md` documents the later custom-JWT config and the build-deploys-Convex warning (`:56-58`); no `convex/auth.config.ts`; `git diff --stat 914669a..HEAD -- convex` empty per both SUMMARies |

### Unregistered Flags

None. Neither `aimee-57-01-SUMMARY.md` nor `aimee-57-02-SUMMARY.md` contains a
`## Threat Flags` section; no new attack surface was reported by the executor
beyond the declared T-57-01..15 register.

### Adjacent fix commits (re-assessed at HEAD, no weakening)

- `b94595a` (focus clamp, busy release on succeed) — strengthens T-57-06; the
  `visibilitychange` guard at `SignIn.tsx:83` still holds.
- `3cd9959` (callback `not_configured` guard + try/catch) — `safeNext` remains
  the sole `next` path at `callback/route.ts:24`; T-57-05 unaffected.
- `75764c4` (wallet relay catch, registry/detect fixes) — no wallet-label
  authorization added; T-57-04 accept position unchanged.
- `c476797` (test-only lint capture) — no behaviour change.

## External items — recorded, not pursued

- **AID-07 sign-off (owner):** VERIFICATION records the code/CI-parity half of
  AID-07 satisfied and the owner sign-off as `NEEDS HUMAN` (R2/O5). Sign-off is
  an owner act; this audit does not claim it. Security gate unaffected
  (`threats_open: 0` at `block_on: high`).
- **Device matrix:** owner's old phone with the Gmail app, notch landscape,
  VoiceOver/TalkBack, 200% text size, real Australian handset for SMS codes,
  live wallet apps — listed as gaps in `docs/auth/owner-checklist.md`; no
  phone was available to the auditor.
- **Dashboard/provider state:** Supabase phone provider, hook secrets, rate
  limits, CAPTCHA, X/Google consoles, Reown — not read or changed; no live
  provider was contacted. The doctor's live run, `next`/`zod` advisories, and
  Vercel behaviour (`after()` timing, `x-forwarded-for` overwrite, cookie
  cache) remain `[UNVERIFIED]` as in the prior record.
- **Notifications draft-only:** no Convex deploy, no provider write, no
  production change was made during this audit.

## Residual risks and who accepts them

| Risk | Severity | Accepted by |
|---|---|---|
| Per-instance limiter; no per-address recovery cap | low | owner |
| Recovery timing visible on the no-service-key path | low | owner |
| Cookie attributes are library defaults (SEC-08) | low | owner |
| Hook cap of 32 KiB is inferred; revisit on a real 413 | low | owner |
| Test double build in the default `.next` (UF-47-02) | low | owner |
| `signOut` scope is global (D-11) | info | owner (product decision) |
| Forged wallet label is display-only (T-57-04) | low | owner (D-10) |

**threats_open:** 0 — all fifteen declared threats closed; residuals are
low/info and below the `block_on: high` blocking threshold.

---

# Prior audit record (2026-10-28, retained as deep evidence)

Sources: `/tmp/swc-auth/review-security.md` (findings and checklist items 1, 2, 3, 5, 9, 10), `review-correctness.md` (COR-07), implementer reports `hardening-a-1.1`, `hardening-a-3.3`, `fix-c1-1.1`, `wave3-auth-integration-1.1` and `-2.2`, and the code opened for that document: `app/api/auth/recovery/route.ts`, `proxy.ts`, `lib/members.ts`, `app/auth/signout/route.ts`, `lib/auth/doctor.ts`, `lib/auth/docs.test.ts`, `lib/auth/core/{body,rate-limit}.ts`, `lib/http.ts`, `app/api/auth/{sms-hook,email-hook,event}/route.ts`, `e2e/support/fake-supabase.mjs`, `package.json`, `playwright.config.ts`. Line numbers are from the working tree at the time of writing; the recovery route rows (1 to 5) were re-read after `ebcf534` and the sign-out row after `3d52053`. Nothing in this section has been re-verified line-by-line for the retro refresh above except where the structured register cites HEAD.

## Trust boundary

1. `POST /api/auth/recovery`: public, unauthenticated; mails a real password-recovery link from our domain to any address that has an account.
2. `proxy.ts`: refreshes the Supabase session on `/account`, `/guides`, `/login`, `/auth/*` and `/api/account/*` and writes cookies on the response it rebuilds.
3. `ensureMember` and the `site_profiles` row: written under the visitor's own session after every sign-in method.
4. `POST /auth/signout`: ends the session and redirects home.
5. The auth doctor (`scripts/auth-doctor.mjs`, `lib/auth/doctor.ts`): a local CLI that reads hosted configuration, may hold a Supabase Management token, and sends three kinds of POST.
6. The fake Supabase server (`e2e/support/fake-supabase.mjs`) and the mock wallet providers of the browser tests.
7. Bounded body reads: telemetry (1 KiB), the recovery request (1 KiB, since `ebcf534`) and the two Supabase hooks (32 KiB), before signature verification where there is one.
8. Documentation and `.env.example` committed to the repository (names only).

## Assets

Members' email addresses and session cookies; the service-role key, the hook secrets and the Management token; the shared Supabase project's email quota (2 per hour) and SMS spend; `site_profiles` rows; log integrity; the production site's availability.

## Threat table (prior audit)

| # | Boundary | Threat (STRIDE) | Mitigation | Evidence | Residual |
|---|---|---|---|---|---|
| 1 | Recovery | Tampering: a forged `Origin` header sets the recovery link's `redirect_to` (SEC-01) | Both `redirectTo` values are built from `origin(req)`: `NEXT_PUBLIC_SITE_URL`, else the request URL origin. The `Origin` header is never read | `recovery/route.ts:33,49,62`; `lib/http.ts:21-22`; tests "builds the service-role redirect from the canonical origin, never a forged Origin header", "builds the fallback redirect from the canonical origin too", "falls back to the request's own origin when no site url is configured, still ignoring the Origin header"; fixed `da4e80c` | When `NEXT_PUBLIC_SITE_URL` is unset the base is the request URL's origin, which on Vercel comes from the Host header; that only the project's own domains reach the function is [UNVERIFIED] |
| 2 | Recovery | Information disclosure: account enumeration by response or timing (SEC-12) | The answer is `{ ok: true }` for a bad address, an unknown address and a failed send; the service-role send runs in `after()`, so its duration is not in the response; an unknown account is not logged | `recovery/route.ts:26,73-80`; tests "answers before any mail work happens...", "answers { ok: true } for an unknown address, a bad address and a body that is not JSON, and sends nothing"; `da4e80c` | Without `SUPABASE_SERVICE_ROLE_KEY` the PKCE fallback is awaited before the response (`:79`, COR-07, `5b4fa93`), so on that path the mail round trip is observable. Which path production takes was not read. Accepted |
| 3 | Recovery | Denial of service, abuse: mail bombing a member | Limiter before anything else (5 per 10 minutes per salted-hash client key, 5000-key map, bodyless 429); malformed requests count too | `recovery/route.ts:13-19,57`; `lib/auth/core/rate-limit.ts`; test "limits one address to 5 requests per 10 minutes with a bodyless 429, without affecting another client"; `da4e80c` | Per instance only (serverless instances do not share memory). No per-address cap, so a real member can still receive up to 5 recovery mails per 10 minutes per client address per instance. Accepted; per-address limiting deferred |
| 4 | Recovery | DoS: oversize request body (was the one open threat of the first draft) | The limiter runs first (a refused request reads nothing), then the body is read through `readBoundedText(req, 1024)` (an address is at most 254 characters). An oversize declared length is refused untouched and a chunked body is cancelled past the limit. The answer is a bodyless 413 before any mail work; every well-formed request still gets `{ ok: true }`, so account existence is not leaked | `recovery/route.ts:16,57,64-66`; `lib/auth/core/body.ts`; tests in `app/api/auth/recovery/route.test.ts`, block "body size"; fixed `ebcf534` | None known |
| 5 | Recovery | Information disclosure: address, link or provider message in a log | Failures log through `authLog` with `event sign_in`, `method recovery`, `code unexpected`, a fresh `ref` and one of four fixed notes | `recovery/route.ts:21-24`; tests "logs a failed send with a fixed code and no address, link or secret, and still answers { ok: true }", "logs a provider error or a throw and never lets it reach the caller" | None known |
| 6 | Recovery, hooks, telemetry | Spoofing of the limiter key: rotating `x-forwarded-for` to evict counters | Keys are salted SHA-256 of the first `x-forwarded-for` element, else `x-real-ip`, else a shared `unknown` bucket; map capped, oldest first | `lib/auth/core/rate-limit.ts` | Off Vercel a spoofer could rotate 5000 keys; that Vercel overwrites the header is [UNVERIFIED]. Accepted |
| 7 | Proxy | Information disclosure: a session-refresh response carrying a cookie is cached (SEC-13) | `setAll(list, headers)` now sets the library's `Cache-Control: private, no-cache, no-store, ...` headers on the rebuilt response | `proxy.ts:16-22`; `lib/supabase/proxy.test.ts`; `da4e80c` | Defence in depth: that Vercel would have cached a cookie-setting response is itself [UNVERIFIED]. Cookie attributes are the library defaults: `HttpOnly=false`, no `Secure`, 400-day `maxAge` (SEC-08); documented in `architecture.md`; accepted. |
| 8 | Profile row | Elevation of privilege: writing or overwriting another member's profile | The id is `user.id` from the verified exchange; the write runs under the visitor's session; insert is `ON CONFLICT (id) DO NOTHING` (`ignoreDuplicates: true`), so it never updates an existing row and needs only the insert policy | `lib/members.ts:59-72`; migration `supabase/migrations/20251003140000_site_core.sql` policies `site_profiles_select_own`, `_insert_own` (`auth.uid() = id`) | The live RLS state was not readable to the reviewer [UNVERIFIED]; `site_profiles` has 0 rows live. Accepted |
| 9 | Profile row | Tampering: two concurrent callbacks create two rows or two welcome mails | One-read fast path, then `INSERT ... ON CONFLICT DO NOTHING` with `.select("id")`; only the call that got a row back mails | `lib/members.ts:65-80`; `lib/members.test.ts` five-callback race | None known |
| 10 | Profile row | Tampering, injection: hostile text in editable `user_metadata` (name, handle, wallet claims) | The stored name is stripped of control characters, cut to 80 characters and null when empty; labels are display only and used only on the member's own account page; React escapes on render; the welcome mail is a React Email component | `lib/members.ts:14-18,40-55`; `lib/members.test.ts` (the cleaned-name case), `lib/members-identity.test.ts` | A member can choose their own displayed label (they alone see it). Nothing authorizes on `user_metadata`. None known |
| 11 | Profile row | Information disclosure: user id or address in a log on failure | `authLog` note is `profile <pgrst code>` only; no user id | `lib/members.ts:60-63` | Free text exists only as that code. None known |
| 12 | Sign-out | Spoofing, CSRF: a third-party page forces a sign-out or a login | `POST` only; session cookies are `SameSite=Lax`, so a cross-site POST carries no session and ends nothing; the redirect target is a fixed path on the canonical origin and takes no `next` | `app/auth/signout/route.ts:7-15`; review checklist 2 | Relies on the browser honouring `SameSite`; forced sign-out is still only a nuisance. Accepted |
| 13 | Sign-out | Information disclosure: a cached redirect that clears cookies | `Cache-Control: no-store` on the 303 | `signout/route.ts:14`; test "is never cached, because it clears session cookies" | None known |
| 14 | Sign-out | Repudiation: a thrown `signOut` still redirects home | The error is swallowed; the next request's `getUser()` decides whether the session is still good | `signout/route.ts:11-13`; test "still sends the member home when signing out throws" | If `signOut` throws before cookies are cleared the member lands home still signed in. Scope is `global` (all devices), documented not changed (D-11). |
| 15 | Doctor | Tampering: the doctor changes hosted state | Allow-list wrapper: GET for every read; POST only to the email hook, the SMS hook and the single Web3 probe URL; any other host or POST throws | `lib/auth/doctor.ts:111-116,121-129`; call-recording test | The Web3 probe spends one `rate_limit_web3` slot and sends a dummy signature (it is skipped when settings or a token answer). That a dummy signature can never create a user is [INFERENCE]. The two hook POSTs are deliberately unsigned |
| 16 | Doctor | Information disclosure: the Management token or a configuration value is printed, written or sent elsewhere | Token read from `SUPABASE_ACCESS_TOKEN` only (blank is unset), sent as a Bearer header only to `api.supabase.com` and only by GET; the `apikey` header only to the Supabase host; every output line is a stable id and a closed reason code, never a value; docs say local shell only, never Vercel | `doctor.ts:93,127-128,386-391`; sentinel test | Redirects are followed; Fetch drops `Authorization` on a cross-origin redirect (reviewer). Nothing in code prevents the owner from setting the token in Vercel. |
| 17 | Doctor | Spoofing: a regression that makes a hook accept unsigned calls goes unseen | The unsigned POST to each hook route expects 401; any 2xx is `FAIL accepts_unsigned`, 404 is `not_deployed` | `doctor.ts:355-366`; hook test | A 401 is also returned when the hook secret is missing, so `sms.hook` PASS proves the route is deployed, not that the secret is set (stated in the docs). Accepted |
| 18 | Doctor | DoS: hammering the shared project | One pass, an 8 s timeout per request, at most one Web3 probe | `doctor.ts:55,134-139` | Negligible |
| 19 | Fake Supabase | Spoofing, disclosure: the test double reachable from the network | Binds `127.0.0.1` only, Node built-ins only, the dummy publishable key and the fixed code `123456` | `fake-supabase.mjs:29,326`; review checklist 9 | It echoes any `Origin` and exposes `/__control/*`, acceptable for a loopback test double. Accepted |
| 20 | Fake Supabase | Tampering: the test double or its URL reaches production | No file under `app/`, `lib/` or `components/` imports it; `build:e2e` is a separate script that inlines the fake URL, the dummy key and a dummy Reown id; production builds use `npm run build` (`scripts/build.mjs`); `vercel.json` has no build override | `package.json:7,12-13`; `playwright.config.ts:31`; grep of `app lib components` for `fake-supabase` and `e2e/support` finds nothing | Same accepted risk as phase 47 (UF-47-02): `build:e2e` writes the default `.next`, so a later `next start` in the same checkout without a rebuild would serve a build pointed at the fake. Integrity and availability only, no disclosure. |
| 21 | E2E | Information disclosure: a test reaches the live project | Every sweep test asserts no request left for the live Supabase host (`leaks()`, `fake.unhandled()`, `pageerror`); the extension spec routes all calls to the fake | `e2e/auth-sweep.spec.ts`, `e2e/auth-extensions.spec.ts`, `e2e/support/login.ts` (`guardHermetic`) | The final end-to-end run is in `aimee-57-VERIFICATION.md`; the guard's effect was not re-observed here |
| 22 | E2E | Tampering: mock wallet providers leak into a production path | Providers are injected with `addInitScript` inside the test browser only; they record calls outside the page and every test asserts the wallet saw signature requests and nothing more | `e2e/auth-extensions.spec.ts` (header comment, `recorder`) | None known |
| 23 | Bounded reads | DoS: oversize or chunked body on telemetry and the hooks; HMAC work on garbage | `readBoundedText` rejects an oversize `content-length` untouched, otherwise reads the stream and cancels past the limit, decoding once; telemetry 1 KiB, hooks 32 KiB; 413 comes before signature verification. The BOM is kept so the signature covers the bytes sent | `lib/auth/core/body.ts:7-33`; `event/route.ts:10,31`; `sms-hook/route.ts:17,41,47`; `email-hook/route.ts:13,21`; `da4e80c` | The 32 KiB figure is an [INFERENCE] (no real hook payload captured); a real payload above it would get 413. No replay cache on hooks. |
| 24 | Docs | Information disclosure: a secret pasted into a doc, README or `.env.example` | Names only by rule; `docs.test.ts` fails on eight secret shapes and on an auth env name missing from `.env.example` | `lib/auth/docs.test.ts` | Other credential shapes pass the guard; the owner checklist carries names, never values. Accepted |
| 25 | Repo | Information disclosure: untracked local files committed (SEC-15) | None in the repository: `.claude/`, `.vitest/` and `convex/_generated/` are untracked and not in the repo `.gitignore`; no secret-shaped text was found in them | `git status`; `git check-ignore -v` | Do not `git add -A`. Accepted as a workflow note |

## Security-review checklist (prior audit)

| # | Item | Result | Notes |
|---|---|---|---|
| 1 | Open redirect and parameter tampering | CLEAN | SEC-01 was a separate route and is fixed (rows 1, 12). Sign-out takes no `next` |
| 2 | CSRF and login CSRF | CLEAN | Sign-out and recovery rows 3, 12. SEC-09 (email-link login CSRF through `/auth/confirm`) is pre-existing and accepted; phase 54 |
| 3 | PKCE cookie, fixation, replay, reflection | CLEAN | SEC-08 cookie attributes accepted (row 7); the proxy half of the no-store rule is SEC-13 (fixed) |
| 5 | Telemetry endpoint and redaction | FINDING, fixed | SEC-03 (low): the hooks half is fixed here (row 23); the telemetry half is phase 53 |
| 9 | Secrets exposure | CLEAN | Doctor, fake Supabase, bundle script and `.env.example` checked by the reviewer; SEC-15 hygiene (row 25) |
| 10 | Authorization, profile row, linking | FINDING, fixed (documentation) | `ensureMember` CLEAN (rows 8 to 11); SEC-05 corrected in `da4e80c` |

The other checklist items (4 SMS pumping, 6 SIWE and wallets, 7 deep links and injection sinks, 8 client storage, 11 third-party data flows, 12 supply chain) belong to phases 54 to 56; see their SECURITY documents.

## NOT verified (prior audit, unchanged)

- The recovery 413 path against a deployment: `ebcf534` is covered by route unit tests with mocks only.
- The live RLS policies on `site_profiles`; the code relies on them.
- Real Vercel behaviour: `after()` and `waitUntil` timing; that `x-forwarded-for` is overwritten; that a cookie-setting response would not have been cached; that only project domains reach a function's Host header.
- Whether production sets `NEXT_PUBLIC_SITE_URL`, and whether it sets `SUPABASE_SERVICE_ROLE_KEY` (decides recovery path and timing, rows 1 and 2).
- The Supabase redirect allow-list patterns (the conditional part of SEC-01).
- A real hook payload size (the 32 KiB cap), and a recovery request end to end against real GoTrue; the cookie ordering fix (COR-07) is tested through mocks only.
- That a dummy Web3 signature can never create a user (row 15).
- Dependency advisories: `npm audit` could not run in the review (no network).
- No dynamic or penetration test of any route was done; findings come from source reading, unit tests and the implementers' reports.
- Device behaviour (in-app browsers, wallet apps, a real handset) was not tested by anyone; no phone was available.
