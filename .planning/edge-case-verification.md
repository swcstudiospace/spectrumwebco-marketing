# Edge-Case, Quality Gate and Sync Verification — v2.2 Closeout (n5)

- **Issue:** https://linear.app/swcstudio/issue/SPE-35596/n5-design-edge-case-quality-and-sync-verification
- **Parent graph:** Ultrathink `ut-e827e3fee4-1ff0d672`, root SPE-35592 (per `.planning/STATE.md` n1 baseline, 2026-11-21).
- **Anchors (read before writing, per assignment):**
  - n2 traceability: `.planning/issue-traceability.md` — every Linear Issue/Sub-Issue maps to phase, acceptance criteria and verifying command. This file does **not** re-decide that mapping; §1 repeats it as the anchor so every edge-case row can cite `Issue → Phase → Verifying command`.
  - n2 gate evidence: `.planning/verification-matrix.md` — n1 local baseline (Node `24.22.3`, `npm test` 4870/4870, `lint`/`typecheck:convex`/`build` exit 0, `next start` smoke `/`·`/book`·`/news` 200 + unknown route 404 controlled).
  - n3 targeted approach: `.planning/local-recovery-decision.md` — targeted code-side edge-case fixes with graceful loading/empty/error/partial-failure states, **not** a broad refactor; dual Convex contract, explicit per-route status codes, PII-safe logs.
  - Clarifications (`.planning/clarifications-log.md`, q1–q4 settled): q1 configured source only, q2 website repo only, q3 mocked integrations, q4 spec criteria plus checks.
- **Scope rules (binding):** Mocked integrations only — no provider writes (no live Twilio/Tavus/Convex writes, no real SMS/email/call). Gates skipped for this file per assignment (edit only); nothing below claims a new gate pass. **Never claim hosting restoration:** the Vercel `402 DEPLOYMENT_DISABLED` stays an owner/billing item (verification matrix F3; recovery decision §4).
- **Do not edit:** `.planning/STATE.md`, `.planning/ROADMAP.md`.

## 1. Anchor — n2 traceability (Issue → Phase → Acceptance → Verifying command)

Reproduced from `.planning/issue-traceability.md` (acceptance criteria summarised from ROADMAP Success Criteria; `verified-local` = n1 local/mocked criteria only, **not** phase complete; owner-live rows stay `blocked` for their live steps).

| Issue (child of SPE-34645) | Phase | Acceptance criteria (summary) | Verifying local command(s) (`package.json`) | n2 status |
|---|---|---|---|---|
| SPE-34646 | 34 In-Room Presentation Cues and Speech Guard | `screenVideo` start opens chapter PiP, stop closes; cue by `document_id` opens that chapter, unknown id keeps current; spoken price/date/effort/team-size never in transcript/captions | `npm run lint`, `npm test`, `npm run build`, `npm run preflight` | verified-local (`gaps_found`; formal review/QA open) |
| SPE-34647 | 38 PAL Re-provisioning and Knowledge Base | Meet + voice PALs re-provisioned; no README/operator docs under `swc-ming`; `/ming/kb` manifest + chapters ready; both `--check` exit 0; criterion 5 (spoken wording on live call) owner-live | `npm run preflight`, `npm run lint`, `npm test` | blocked (live provision + phase 40 call) |
| SPE-34648 | 39 Production SMS Enablement | `TWILIO_FROM` dedicated AU mobile, SID/token server-side, consent ends `Reply STOP to opt out`; `/api/sms/inbound` verifies `X-Twilio-Signature`; real phone opt-in → exactly one meeting-link text | `npm run build`, `npm run preflight` (smoke only) | blocked (live SMS) |
| SPE-34649 | 40 Live Intro Call and Email Round Trip | `/book` sends branded invite (`/meeting/<cardToken>` + `.ics`); 30-min live call (greeting, transcription notice, KB answers, draft, price refusal); recap email + Build Plan PDF exactly-once; memory recall on call 2 | `npm run build`, `npm run preflight` (smoke only) | blocked (live call) |
| SPE-34650 | 41 Real-Device and Glass Sign-off | iPhone Safari + Android Chrome join; layout/≥44px targets; readability through 0.70 glass tint (owner sign-off); DPR-3; screen-reader chapter announcement | `npm run test:e2e`, `npm run audit:mobile` (hermetic only) | blocked (real devices) |
| SPE-34651 | 42 Opt-out, Quiet Hours, Newsletter, Verification Closeout | STOP honoured incl. post-call text; post-20:00 Sydney plan text suppressed; newsletter to confirmed subscriber after Supabase ACTIVE; nine-step QA script | `npm run build`, `npm run preflight` (smoke only) | blocked (live opt-out/newsletter) |
| SPE-34652 | 44 Just Ming: Drop Repeated SI Host Phrasing | Ming named without SI-host phrasing except disclaimers; greeting tests updated (old assertions deleted); both `--check` exit 0; live grade + D-14 owner items | `npm run lint`, `npm test`, `npm run preflight` | blocked (live grade) |
| SPE-34653 | 45 Product Example Build Plans | Five product plans (`omega-prime`, `agent-substrate`, `agent-swarm`, `purple-team`, `ming`) complete; generic plans unchanged; prompts <5,000 tokens; EX-03 executed 2026-10-15 | `npm run lint`, `npm test`, `npm run build` | verified-local |
| SPE-34654 | 47 News Stage Parity | `/news` + `/news/[slug]` distinct rigs; scene-key binding with fallback; zero text intrusion; click ping preserved | `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` | verified-local (2026-11-18; SC6 flake human-needed) |
| SPE-34655 | 51 USSR Stack Product Pages | `lib/repos.ts` sole source for URL/visibility/licence/version/count; renamed repos linked; Agent Substrate private/no-GitHub-URL; `/tools/realm` sourced + sitemap/docs | `npm run lint`, `npm test`, `npm run build` | verified-local (`gaps_found`; owner 1–5) |
| SPE-34656 | 52 Mobile Legibility and Fit | WCAG AA at 320–1920px; no overflow/sideways scroll at 320px or 200% text; ≥44px targets ≤768px; audit zero defects + overflow guard | `npm run audit:mobile`, `npm run test:e2e`, `npm run lint`, `npm test` | verified-local (human-needed decisions) |
| SPE-34657 | 53 Auth Foundations and Test Harness | One error-code union + normalizers; in-app-browser fail-open; validated secret-free pending state; redacted logging; login split; hermetic Playwright harness (fake Supabase) | `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build` | verified-local (2026-11-18; device/dashboard human-needed) |
| SPE-34658 | 54 Google and X Sign-in on Mobile | `/auth/start/google` + `/auth/start/x` PKCE same-tab; callback error→code; “Open in your browser” notice; X-without-email works; Vitest + Playwright 390×844 | `npm run lint`, `npm test`, `npm run test:e2e` | verified-local (real-phone human-needed) |
| SPE-34659 | 55 Wallet Sign-in on Mobile | Open-in-wallet registry + excluded reasons; message-only `signInWithWeb3` (Eth+Solana); picker/reload-resume/keyboard at 320px; zero wallet code in initial `/login` bundle | `npm run lint`, `npm test`, `npm run test:e2e` | verified-local (Reown/relay human-needed) |
| SPE-34660 | 56 Text Sign-in Readiness | 16px/OTP autofill/cooldown/expiry/masking; distinct Supabase phone errors + explained unconfigured state; country allow-list; no code/number logging; tests at 390×844 | `npm run lint`, `npm test`, `npm run test:e2e` | verified-local (Turnstile/provider human-needed) |
| SPE-34661 | 57 Auth Integration, Identity and Documentation | Login wired/accessible/measured; `ensureMember` idempotent per method; Convex compat documented, doctor names-only; `AUTH-SETUP.md`+`docs/auth` match reality; regression matrix + suites pass | `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build` | verified-local (AID-07/device/dashboard human-needed) |
| SPE-35592 | n1 (graph root) | n1 baseline inventory in STATE.md (gates, hosting-vs-code ruling) | n/a (record-only) | verified-local (record) |
| SPE-35593 | n2 (this wave) | Title/acceptance not stated in repo sources — TBD, not invented | TBD after plan | blocked |
| SPE-35594 | n2 (this wave) | Title/acceptance not stated in repo sources — TBD, not invented (n3 recovery decision is this node's artifact) | TBD after plan | blocked |
| SPE-35595 | n2 (this wave) | n2 decompose + issue traceability (this matrix + verification matrix; no invented IDs) | Gates skipped per assignment | blocked (awaiting main-agent gate verification) |
| **SPE-35596** | **n2 (this wave)** | **This file: edge-case table + Quality Gate + Sync + cumulative regression matrix** | **Gates skipped per assignment (edit only)** | **blocked (awaiting main-agent gate verification)** |
| SPE-35597 | n2 (this wave) | Title/acceptance not stated in repo sources — TBD, not invented | TBD after plan | blocked |

Ultrathink graph: `ut-e827e3fee4-1ff0d672`. Parent milestone: SPE-34645.

## 2. Targeted approach (n3) — how edge cases are verified

Per `.planning/local-recovery-decision.md` §5 (binding decision rule): targeted fixes for all code-side failures blocking local build/run/routing/data/auth/assets; minimal refactor only where the dominant in-repo pattern cannot meet typing/validation/authorization/tests, documented per phase. Concretely for verification:

1. **Reuse dominant patterns, never a second convention:** `convexCall<T>`/`makeFunctionReference` (`lib/convex/server.ts`); `zod` strict + `safeParse` (`app/api/auth/event/route.ts`); `readBody`/`BodyError`/`text()` bounds + `sameOriginRequest()` (`lib/http.ts` via `app/api/account/repo-access/route.ts`); `serverSupabase().auth.getUser()`; Tavus `authorised(request, …)` (`lib/tavus-tool-body.ts`).
2. **Explicit errors, no silent failure:** dual Convex contract — fire-and-forget `runMutation`/`recordIntake` log `{hop, error: err.name}` and return `null` by documented contract; strict `convexCall` throws `ConvexUnavailable`/`ConvexTimeout` (10s deadline, never retried) and routes map to `503`. Per-route codes: `403` cross-site (before auth/body) → `401` unauthenticated → `400` malformed → `413` oversized → `422` validation → `429` rate-limit (after validation) → `500` downstream → `503` unavailable. Client copy from `lib/content.ts` state strings; never raw exceptions.
3. **Graceful states (recovery decision §3):** every touched journey must show `loading` (`role="status"`/skeleton, never blank viewport) → `empty` (explicit copy, e.g. account “You're not subscribed.”) → `error` (route `error.tsx` with `role="alert"` + digest + retry, e.g. `app/login/error.tsx`) / `unavailable` (503 + safe copy) / `success` / `partial-failure` (independent legs independent; Tavus webhook attendee PDF fires even when owner mail fails, 500 preserved for owner retry).
4. **PII-safe observability:** `lib/auth/core/log.ts` `redact()` (JWT/email/hex/phone/opaque → `[redacted]`), closed `LOG_KEYS`, 48-char note cap, one JSON line per event. Every log assertion below requires: `hop` + error **name** only, and `authLog`/server output containing **no** secret, token, email, phone, OTP, wallet address, or raw request body. `lib/auth/core/messages.ts` `retryable` boolean decides retry eligibility.
5. **Hermetic only (q3):** upstream failures are simulated via `NEXT_PUBLIC_CONVEX_OFFLINE=1` / blank Convex URL, fake-Supabase control overrides (`POST /__control/config` `{status,body,headers,once,delayMs}`), and mocked Tavus/mail stubs (`npm run e2e:fake`). No provider writes; no live SMS/call.

## 3. Edge-Case Table

**Columns:** ID · Phase(s) + traced Issue(s) · Edge case (reproduction input) · Expected HTTP status / local run outcome · UI state · Log assertion (`hop` + error name, PII-safe) · Verifying command (from §1).

**Shared verifying commands (referenced as V-cmds):**
- **V-unit:** `npm test` (vitest; per-route `route.test.ts` 401/403/413 ordering, quota-after-validation)
- **V-build:** `npm run build` (`node scripts/build.mjs`, Node `~/.local/node24/bin/node` 24.22.3)
- **V-lint:** `npm run lint` — **V-types:** `npm run typecheck:convex`
- **V-smoke:** `npm run build` then `npx next start` (`npm run start`) on `:3210`, `curl -s -o /dev/null -w '%{http_code}'` per route (n1 smoke method)
- **V-fake:** `npm run e2e:fake` (hermetic `e2e/support/fake-supabase.mjs`) + `npm run test:e2e` (Playwright)
- **V-preflight:** `npm run preflight`

### 3A. Empty / missing / malformed / boundary data

| ID | Phase · Issue | Edge case (reproduction input) | Expected | UI state | Log assertion | Verifying |
|---|---|---|---|---|---|---|
| EC-01 | 34 · SPE-34646 | Cue with unknown `document_id` | Local run: ignored, current chapter unchanged; no throw | success (current chapter stays) | no error log; transcript contains no price/date/effort/team-size tokens | V-unit, V-build, V-preflight |
| EC-02 | 34 · SPE-34646 | `screenVideo` stop with no active session | Local run: no-op close | success (idle) | no error log | V-unit |
| EC-03 | 38 · SPE-34647 | `/ming/kb` manifest entry missing chapter doc | `next start` smoke: `/ming/kb` renders index without dead chapter link | empty (explicit “chapter unavailable” copy) | `{hop:"kb-manifest", error:"MissingChapter"}` only if logged; no PII | V-smoke, V-preflight |
| EC-04 | 40,45 · SPE-34649/53 | `/book` POST missing email/phone/consent fields | `422` (validation) or `400` (malformed); no Convex call made | error (inline field copy) | `{hop:"meetings-validate", error:"ValidationError"}` name-only; no email/phone in log | V-unit, V-build |
| EC-05 | 42 · SPE-34651 | Newsletter subscribe with unconfirmed/empty subscriber status (`site_newsletter_lookup` → `{status:"none"}` via fake) | Local run: unsubscribe state shown, no send attempted | empty (“You're not subscribed.”) | `{hop:"newsletter-lookup", error:"None"}`-equivalent info only; **no send log** | V-fake, V-unit |
| EC-06 | 47 · SPE-34654 | `/news/<unknown-slug>` (missing resource content) | `404` controlled via `app/not-found.tsx` | error/empty (404 page, not blank) | no server error log (expected 404) | V-smoke, V-unit |
| EC-07 | 51 · SPE-34655 | Repo entry missing URL/visibility (renamed/private repo in `lib/repos.ts`) | Local run: page renders private/no-link state; Agent Substrate shows no GitHub URL | empty/private (explicit) | no error log | V-unit, V-build |
| EC-08 | 52 · SPE-34656 | Viewport 320px + 200% text zoom; card text at boundary length | Local run: no sideways scroll, no chip overflow (audit) | success (legible) | n/a (visual audit) | `npm run audit:mobile`, V-fake |
| EC-09 | 53,57 · SPE-34657/61 | Login with malformed JSON body to `/api/auth/event` (zod strict `safeParse` fail) | `400` | error (inline, no crash) | `authLog` JSON line via `redact()`; keys only from closed set; no body/PII | V-unit |
| EC-10 | 53 · SPE-34657 | Oversized body to `/api/auth/event` (> bounded budget) | `413` | error (bounded message) | `{hop:"auth-event", error:"BodyTooLarge"}` name-only | V-unit |
| EC-11 | 54,56 · SPE-34658/60 | OAuth/phone callback with missing `code`/`error` params; OTP submit empty | Callback: error→code mapping, no session created; OTP empty: no request sent | error (explained unconfigured/denied state) | `{hop:"auth-callback", error:"MissingCode"}` name-only; no code/token logged | V-unit, V-fake |
| EC-12 | 55 · SPE-34659 | Wallet picker opened with no injected wallet (320px) | Local run: excluded-wallet reasons listed, no sign attempt | empty (registry + reasons) | no error log | V-unit, V-fake |
| EC-13 | 56 · SPE-34660 | OTP submit after expiry / during cooldown; phone not in allow-list | Local run: cooldown/expiry message; allow-list refusal before provider call | error (distinct message per case) | `{hop:"sms-otp", error:"Cooldown"|"Expired"|"NotAllowed"}` name-only; **no number/code logged** | V-unit, V-fake |
| EC-14 | 57 · SPE-34661 | `ensureMember` called twice for same method (idempotency) | Local run (fake): exactly one member row; second call returns existing | success | `{hop:"ensure-member", error:"AlreadyExists"}` info only; no PII | V-fake, V-unit |

### 3B. Invalid routes / missing resources (404 controlled, `app/not-found.tsx`)

| ID | Phase · Issue | Edge case | Expected | UI state | Log assertion | Verifying |
|---|---|---|---|---|---|---|
| EC-15 | All · SPE-34645 family | Unknown route, e.g. `GET /no-such-page-xyz` under `next start` | `404` controlled (n1 smoke: no crash/blank) | error (404 page: “This part isn’t in the engine.”) | no server error log | V-smoke |
| EC-16 | 47 · SPE-34654 | Unknown news slug (see EC-06) | `404` | error (404 page) | no server error log | V-smoke, V-unit |
| EC-17 | 45 · SPE-34653 | Unknown product-plan slug `/plans/<unknown>` | `404` controlled | error (404 page) | no server error log | V-smoke |
| EC-18 | 51 · SPE-34655 | `/tools/realm` with missing sourced-fact entry | Local run: page renders without that fact block; no 500 | partial-failure (missing block hidden, rest renders) | `{hop:"realm-facts", error:"MissingFact"}` name-only if logged | V-unit, V-smoke |

### 3C. Upstream timeouts / failures (Convex 503 via `ConvexUnavailable`/`ConvexTimeout`; Tavus 500; mail 500)

| ID | Phase · Issue | Edge case (reproduction) | Expected | UI state | Log assertion | Verifying |
|---|---|---|---|---|---|---|
| EC-19 | 40 · SPE-34649 | Convex offline (`NEXT_PUBLIC_CONVEX_OFFLINE=1`) on `POST /api/meetings` | `503` (strict `convexCall` throws `ConvexUnavailable`) | unavailable (“booking unavailable, retry” copy) | `{hop:"convex", error:"ConvexUnavailable"}`; no email/phone/body | V-unit, V-build |
| EC-20 | 40 · SPE-34649 | Convex call exceeds 10s deadline (fake delay via control override) | `503` (`ConvexTimeout`, never retried) | unavailable | `{hop:"convex", error:"ConvexTimeout"}` | V-unit |
| EC-21 | 53,57 · SPE-34657/61 | Convex function failure on auth-adjacent call (`runMutation` fire-and-forget path) | Local run: `null` returned **by contract**, user flow unaffected | success (no user-visible failure) | `{hop:"convex", mutation:<name>, error:"<ErrName>"}` — e.g. `console.error("convex mutation failed", {hop:"convex", mutation, error: err.name})` | V-unit |
| EC-22 | 38,40,44 · SPE-34647/49/52 | Tavus tool/webhook upstream 500 (mocked Tavus stub returns 500) | Route preserves explicit `500` for owner retry; attendee PDF leg still fires | partial-failure (attendee copy sent; owner leg pending) | `{hop:"tavus-webhook", error:"TavusUpstream500"}` name-only; no transcript/PII | V-unit |
| EC-23 | 40 · SPE-34649 | Mail leg fails after meeting created (`hop:"mail"` failure, cf. `app/api/meetings/route.ts` “meeting mail failed”) | Meeting persists; response does **not** claim email sent | partial-failure (success copy excludes “email sent”) | `{hop:"mail", error:"MailSendFailed"}` name-only | V-unit |
| EC-24 | 42 · SPE-34651 | Newsletter send downstream 500 (mocked) | `500`/`503` explicit; no “sent” claim | error (retry copy) | `{hop:"newsletter-send", error:"<ErrName>"}` name-only | V-unit, V-fake |
| EC-25 | 38 · SPE-34647 | Tavus `--check` KB manifest fetch timeout (mocked delay) | `preflight` fails explicitly (non-zero), never silently green | loading → error (check failure reported) | `{hop:"tavus-check", error:"Timeout"}` name-only | V-preflight |

### 3D. Auth failures (401/403 ordering in `app/api/account/repo-access/route.ts`, `serverSupabase` `getUser`, Tavus `authorised`)

Ordering contract (repo-access exemplar): `403` same-origin → `401` `getUser()` → `readBody`/`BodyError` → regex/bounds (`422`) → rate-limit after validation (`429`) → `500`/`503`. Any reordering is a regression.

| ID | Phase · Issue | Edge case (reproduction input) | Expected | UI state | Log assertion | Verifying |
|---|---|---|---|---|---|---|
| EC-26 | 53,57 · SPE-34657/61 | Cross-site `POST /api/account/repo-access` (bad Origin) | `403` **before** auth/body work | error (“Cross-site request refused.”) | no auth/body log (rejected at gate) | V-unit |
| EC-27 | 53,57 · SPE-34657/61 | Same-origin `POST /api/account/repo-access`, no session (`getUser()` → null) | `401` (“Sign in first.”) | error (sign-in prompt) | no body processed; no PII log | V-unit, V-fake |
| EC-28 | 53,57 · SPE-34657/61 | Authenticated but invalid `github` handle (regex fail) | `422` | error (inline) | `{hop:"repo-access-validate", error:"ValidationError"}` name-only | V-unit |
| EC-29 | 53,57 · SPE-34657/61 | 11th valid request in 10-min window | `429` (quota consumed only by valid requests) | error (retry-later copy) | `{hop:"repo-access-ratelimit", error:"RateLimited"}` name-only | V-unit |
| EC-30 | 53,57 · SPE-34657/61 | Valid request, owner-mail stub fails | `503` (never false “sent”); row already stored | error/partial-failure (stored-but-not-sent copy) | `{hop:"repo-access-owner-mail", error:"MailUnavailable"}` name-only | V-unit |
| EC-31 | 38,44 · SPE-34647/52 | Tavus tool call without `x-site-key` header (`authorised()` false) | `401` empty-body contract | n/a (machine caller; no UI) | `{hop:"tavus-auth", error:"Unauthorised"}` name-only; no key value logged | V-unit |
| EC-32 | 38,44 · SPE-34647/52 | Tavus query-key misuse: `tavus` key in `?key=` on tool route (vs `tavus-webhook` purpose on webhook only) | `401` (refused) | n/a (machine caller) | `{hop:"tavus-auth", error:"Unauthorised"}`; no key logged | V-unit |
| EC-33 | 54,56 · SPE-34658/60 | Supabase `getUser()` returns error/expired session mid-flow (fake override once) | Flow maps to typed error code (exhaustive union, phase 53); no session assumed | error (distinct code copy) | `authLog` via `redact()`; error code + `retryable` only; no token | V-unit, V-fake |
| EC-34 | 39,42 · SPE-34648/51 | `/api/sms/inbound` with invalid `X-Twilio-Signature` (mocked bad signature) | `403`/rejected; no opt-in/opt-out state change | n/a (machine caller) | `{hop:"sms-inbound", error:"BadSignature"}` name-only; no message body/phone logged | V-unit |

### 3E. Broken / missing static assets (no blank/hanging page)

| ID | Phase · Issue | Edge case (reproduction) | Expected | UI state | Log assertion | Verifying |
|---|---|---|---|---|---|---|
| EC-35 | All · SPE-34645 family | Missing/broken JS/CSS chunk (simulate 404 asset under `next start`) | Page still renders server HTML shell; no blank/hanging viewport (n1 smoke baseline) | loading → success/error (shell + error boundary, never blank) | `{hop:"asset", error:"AssetNotFound"}` name-only if logged; no PII | V-smoke, V-build |
| EC-36 | 47,52 · SPE-34654/56 | Missing scene/rig asset for `/news` or mobile card art | Scene-key fallback renders text-first layout | partial-failure (fallback art/copy) | `{hop:"scene-fallback", error:"MissingAsset"}` name-only if logged | V-smoke, `npm run audit:mobile` |
| EC-37 | 52 · SPE-34656 | Slow asset (delay override) on 390×844 | Skeleton/`role="status"` pending copy until asset resolves; no layout hang | loading → success | n/a (timing assertion in Playwright) | V-fake |
| EC-38 | 34,38 · SPE-34646/47 | Missing chapter video/PiP asset during in-room cue | Cue falls back to current chapter; no crash | partial-failure (current chapter kept) | `{hop:"screen-cue", error:"MissingAsset"}` name-only | V-unit, V-smoke |

### 3F. Phase-specific boundary cases (per-phase verification focus)

| ID | Phase · Issue | Edge case (reproduction input) | Expected | UI state | Log assertion | Verifying |
|---|---|---|---|---|---|---|
| EC-39 | 39 · SPE-34648 | Inbound SMS `STOP` with valid signature (mocked) | Opt-out honoured; no further meeting-link text queued | n/a (SMS) — success (suppressed) | `{hop:"sms-opt-out", error:"None"}` info; no number logged | V-unit (mocked only) |
| EC-40 | 41 · SPE-34650 | Join link opened on unsupported browser (hermetic UA override) | Explained fallback, no blank stage | error (fallback copy) | `{hop:"join-fallback", error:"UnsupportedBrowser"}` name-only | V-fake |
| EC-41 | 54 · SPE-34658 | Google callback `access_denied` / X callback with no email (fake) | Error→code mapping; X flow continues without email | error (denied copy) / success (X) | `{hop:"auth-callback", error:"AccessDenied"}` name-only; no token | V-unit, V-fake |
| EC-42 | 55 · SPE-34659 | Wallet `signInWithWeb3` rejects (user declines) | Distinct declined state; reload-resume to picker | error (declined copy) | `{hop:"wallet-signin", error:"UserDeclined"}` name-only; no address/signature logged | V-unit, V-fake |
| EC-43 | 47 · SPE-34654 | News slug at boundary: empty string `/news/` | Index renders (empty state), not 404/500 | empty (index) | no error log | V-smoke |
| EC-44 | 51 · SPE-34655 | `/tools/realm` structured-data/sitemap entry missing | Page renders; sitemap omits entry explicitly | partial-failure | `{hop:"realm-sitemap", error:"MissingEntry"}` name-only if logged | V-unit, V-build |

## 4. Quality Gate

Run per phase (recovery decision §6), on compliant Node `~/.local/node24/bin/node` v24.22.3 (`engines.node ^24.22.1`). A red gate blocks the next phase; it is never averaged away. Host Node `24.18.0` failing the runtime gate is an environment failure — resync the host, do not edit the gate.

| Gate | Command (from `package.json`) | Pass criterion |
|---|---|---|
| Lint | `npm run lint` (`eslint`) | exit 0, no issues |
| Typecheck (Convex) | `npm run typecheck:convex` (`tsc -p convex/tsconfig.json`) | exit 0 (app types via build) |
| Unit/contract tests | `npm test` (`vitest run`) | full suite green (n1 baseline 4870/4870) **plus** the new failing-edge test(s) for the touched journey (EC rows above) |
| Build | `npm run build` (`node scripts/build.mjs`) | exit 0, routes listed |
| Preflight | `npm run preflight` (`node scripts/preflight.mjs`) | exit 0 (phase 38 entry / KB checks) |
| Smoke (local server) | `npm run build` then `npm run start` (`next start`) on `:3210`; `curl` status per route | `/` 200, `/book` 200, `/news` 200; unknown route 404 controlled; touched journey in loading/empty/error/partial-failure states; **no blank/hanging page** (EC-15, EC-35) |
| Hermetic e2e | `npm run e2e:fake` (`node e2e/support/fake-supabase.mjs`) + `npm run test:e2e` (`playwright test`); `npm run build:e2e` first when rebuilding the fake build | auth journey green against fake Supabase (GoTrue + PostgREST, control overrides); **no provider writes** |
| Visual/mobile (phase 52, and any layout-touching phase) | `npm run audit:mobile` (`node scripts/audit/run-audit.mjs`), `npm run audit:visual` | zero defects; no overflow at 320–1920px / 200% text |
| Regression re-run | full `npm test` + `npm run build` + `npm run lint` + `npm run typecheck:convex` after **each** phase's changes, before the next phase | all green; §6 matrix `last-passing phase` updated only from this run |
| Hosting claim check | manual: report must state local code recovery only | **no hosting-restoration claim**; Vercel `402 DEPLOYMENT_DISABLED` remains owner/billing |

## 5. Sync (Linear + Notion)

### 5.1 Existing access mechanisms (no new integration)

- **Linear MCP** — configured source (q1): parent SPE-34645 + sub-issues SPE-34646..SPE-34661; ultrathink graph `ut-e827e3fee4-1ff0d672` (SPE-35592..SPE-35597). Writes go through the existing Linear MCP tooling already in use for this graph (e.g. `save_issue` connector `cb-957c05c70ed8` recorded in STATE.md for the voice PAL — cited as existing mechanism, not a new one). Cloud-side Linear action only after §4 is green locally (see §5.4).
- **Notion Agent Task Graph** — collection `be3418f0-d2d8-411b-8677-fa8a95ee63be` (clarifications log §4 / STATE.md line 451 configured sources). The n1 baseline records Notion task `41fbc1a0c7ae816e8e15c1f07acc3401` (Status: Implementing); that task ID and this collection ID are distinct — sync targets the **collection** `be3418f0-d2d8-411b-8677-fa8a95ee63be` unless a phase plan names the task explicitly. No new Notion integration is introduced by this file.

### 5.2 Idempotency key

Every sync write carries a deterministic idempotency key:

```
idempotency-key = <issue> + "|" + <sub-issue> + "|" + <target-status> + "|" + <phase>
```

Example: `SPE-34649|SPE-34649|blocked|40` (parent==sub-issue when syncing the sub-issue itself: `issue` = SPE-34645, `sub-issue` = the child). Before writing, look up the key in the target (Linear/Notion): if a record with the same key already exists at the same target status, **skip the write** (already synced). Never generate a random or timestamped key.

### 5.3 Retry / backoff (failed items only)

- Retry **only** the failed sync items; never re-run the whole batch (successful items are skipped via §5.2).
- Backoff: exponential, base 5s, doubling per attempt (`5s → 10s → 20s → …`), capped at 5 minutes, max 5 attempts per item per sync session. Respect `retryable` semantics from `lib/auth/core/messages.ts` where the failure is a typed local error; transport failures (Linear/Notion MCP unavailable) use the same schedule.
- After max attempts, the item is **not** marked synced; it moves to the queued-failure record (§5.4) and the phase stays at its locally-verified status.

### 5.4 Queued-failure record and status-change rule

- **Queued-failure record:** each un-synced item is appended to a local queued-failure record (proposed: `.planning/queued-failures.md`, owned by the sync step — not created by this file) with fields: `idempotency-key`, issue, sub-issue, target status, phase, last error name (name only, PII-safe per `lib/auth/core/log.ts` `redact()`), attempt count, next retry time. The record is reviewed before the next sync session; items are retried from the record, never re-derived.
- **Status-change rule (binding):** a Linear/Notion status may change **only after local verification** — i.e. after the §4 Quality Gate for that phase has passed locally on compliant Node and the evidence (command + exit code + counts, verification-matrix format) is recorded. Unverified, `blocked`, or human-needed items are never synced as complete/verified; they sync only as their true status (`blocked`/`human-needed`) with the resume command named. No status change may claim hosting restoration.

## 6. Cumulative Regression Matrix

Every fixed edge case from §3, with reproduction input, expected outcome, and last-passing phase. `Last-passing phase` is populated **only** from an actual §4 run: `n1 baseline (2026-11-21)` where the n1 evidence already pinned the behaviour (4870/4870 + smoke 200/200/200/404); otherwise `— (design only; gates skipped this wave, awaiting phase run)`. No row claims a pass that was not run.

| Regression ID | EC | Phase · Issue | Reproduction input | Expected outcome | Last-passing phase |
|---|---|---|---|---|---|
| REG-01 | EC-01 | 34 · SPE-34646 | Cue `document_id` = unknown | Current chapter kept | — (design only; awaiting phase run) |
| REG-02 | EC-02 | 34 · SPE-34646 | `screenVideo` stop, no session | No-op | — (design only) |
| REG-03 | EC-03 | 38 · SPE-34647 | `/ming/kb` chapter missing | Index without dead link | — (design only) |
| REG-04 | EC-04 | 40,45 · SPE-34649/53 | `/book` missing email/phone/consent | 422/400, no Convex call | — (design only) |
| REG-05 | EC-05 | 42 · SPE-34651 | Fake `site_newsletter_lookup` → `{status:"none"}` | “Not subscribed” empty state, no send | — (design only) |
| REG-06 | EC-06 | 47 · SPE-34654 | `/news/unknown-slug` | 404 controlled | n1 baseline (smoke 404 controlled) |
| REG-07 | EC-07 | 51 · SPE-34655 | Repo entry missing URL (private) | Private/no-link render | — (design only) |
| REG-08 | EC-08 | 52 · SPE-34656 | 320px + 200% text | No overflow | — (design only) |
| REG-09 | EC-09 | 53,57 · SPE-34657/61 | Malformed JSON to `/api/auth/event` | 400, `authLog` redacted | — (design only) |
| REG-10 | EC-10 | 53 · SPE-34657 | Oversized body to `/api/auth/event` | 413 | — (design only) |
| REG-11 | EC-11 | 54,56 · SPE-34658/60 | Callback missing `code`; empty OTP | Error→code; no session/request | — (design only) |
| REG-12 | EC-12 | 55 · SPE-34659 | Picker, no injected wallet | Excluded reasons listed | — (design only) |
| REG-13 | EC-13 | 56 · SPE-34660 | Expired/cooldown/disallowed OTP | Distinct message, no logging | — (design only) |
| REG-14 | EC-14 | 57 · SPE-34661 | `ensureMember` twice | One member row | — (design only) |
| REG-15 | EC-15 | All · SPE-34645 | `GET /no-such-page-xyz` (`next start`) | 404 controlled, no blank | n1 baseline (smoke) |
| REG-16 | EC-17 | 45 · SPE-34653 | `/plans/unknown` | 404 controlled | — (design only) |
| REG-17 | EC-18 | 51 · SPE-34655 | `/tools/realm` missing fact | Partial render | — (design only) |
| REG-18 | EC-19 | 40 · SPE-34649 | `NEXT_PUBLIC_CONVEX_OFFLINE=1`, `POST /api/meetings` | 503 `ConvexUnavailable` | — (design only) |
| REG-19 | EC-20 | 40 · SPE-34649 | Convex delay >10s | 503 `ConvexTimeout`, no retry | — (design only) |
| REG-20 | EC-21 | 53,57 · SPE-34657/61 | `runMutation` failure | `null` by contract, `{hop:"convex", error}` | — (design only) |
| REG-21 | EC-22 | 38,40,44 · SPE-34647/49/52 | Mocked Tavus 500 on webhook | 500 preserved, PDF leg fires | — (design only) |
| REG-22 | EC-23 | 40 · SPE-34649 | Mail failure after meeting created | No “email sent” claim | — (design only) |
| REG-23 | EC-24 | 42 · SPE-34651 | Mocked newsletter send 500 | 500/503, no “sent” claim | — (design only) |
| REG-24 | EC-25 | 38 · SPE-34647 | Tavus `--check` timeout | `preflight` non-zero | — (design only) |
| REG-25 | EC-26 | 53,57 · SPE-34657/61 | Cross-site repo-access POST | 403 before auth/body | — (design only) |
| REG-26 | EC-27 | 53,57 · SPE-34657/61 | No-session repo-access POST | 401 “Sign in first.” | — (design only) |
| REG-27 | EC-28 | 53,57 · SPE-34657/61 | Invalid `github` handle | 422 | — (design only) |
| REG-28 | EC-29 | 53,57 · SPE-34657/61 | 11th valid request / 10 min | 429 (valid-only quota) | — (design only) |
| REG-29 | EC-30 | 53,57 · SPE-34657/61 | Owner-mail stub fails | 503, row stored, no false “sent” | — (design only) |
| REG-30 | EC-31 | 38,44 · SPE-34647/52 | Tavus tool, no header | 401 empty-body | — (design only) |
| REG-31 | EC-32 | 38,44 · SPE-34647/52 | `tavus` key in `?key=` on tool route | 401 refused | — (design only) |
| REG-32 | EC-33 | 54,56 · SPE-34658/60 | Expired session mid-flow (fake once) | Typed error code, `retryable` only | — (design only) |
| REG-33 | EC-34 | 39,42 · SPE-34648/51 | Bad Twilio signature (mocked) | Rejected, no state change | — (design only) |
| REG-34 | EC-35 | All · SPE-34645 | Broken JS/CSS chunk (`next start`) | Shell renders, no blank/hang | n1 baseline (smoke 200s) |
| REG-35 | EC-36 | 47,52 · SPE-34654/56 | Missing scene/card asset | Text-first fallback | — (design only) |
| REG-36 | EC-37 | 52 · SPE-34656 | Slow asset, 390×844 | Loading skeleton → success | — (design only) |
| REG-37 | EC-38 | 34,38 · SPE-34646/47 | Missing PiP/chapter video | Current chapter kept | — (design only) |
| REG-38 | EC-39 | 39 · SPE-34648 | Mocked valid `STOP` | Opt-out honoured, suppressed | — (design only) |
| REG-39 | EC-40 | 41 · SPE-34650 | Unsupported browser UA (fake) | Explained fallback | — (design only) |
| REG-40 | EC-41 | 54 · SPE-34658 | `access_denied`; X without email | Error→code; X continues | — (design only) |
| REG-41 | EC-42 | 55 · SPE-34659 | Wallet sign declined | Declined state, resume picker | — (design only) |
| REG-42 | EC-43 | 47 · SPE-34654 | `/news/` (empty slug) | Index empty state | — (design only) |
| REG-43 | EC-44 | 51 · SPE-34655 | Missing sitemap entry | Omitted explicitly | — (design only) |

## 7. Completeness statement

This file is a **verification design** (SPE-35596, n5), not a gate run: gates were skipped per assignment. No edge case above is claimed fixed or passing beyond the n1 baseline rows marked `n1 baseline (2026-11-21)` (REG-06/15/34, resting on `.planning/verification-matrix.md`). Every row cites its n2 phase + verifying command (§1, §3); a row's `Last-passing phase` may be filled only by a future §4 run, and sync may change a status only after that run (§5.4). Owner-live and human-needed criteria (phases 39–42, 44, 45 live steps; 34/38/51/52/54/55/56/57 human-needed items) remain open and mocked-only here; no hosting restoration is claimed.

## 8. Repo evidence index

- `.planning/issue-traceability.md` (n2) — Issue→Phase→Acceptance→Verifying command anchor (§1).
- `.planning/local-recovery-decision.md` (n3) — targeted approach, graceful states, dual Convex contract, per-phase checks (§2, §4).
- `.planning/verification-matrix.md` (n2) — n1 gate evidence, F1–F3, Node 24.22.3 baseline.
- `.planning/clarifications-log.md` (n4) — q1–q4 settled defaults; Notion collection `be3418f0…63be`.
- `lib/convex/server.ts` — `convexOffline()`, `ConvexUnavailable`/`ConvexTimeout`, `{hop, error: err.name}` logs, 10s deadline.
- `app/api/account/repo-access/route.ts` — 403→401→400→422→429→500/503 ordering; `{hop:"repo-access-owner-mail"}` 503.
- `app/api/meetings/route.ts` — `convexCall` → 503; `{hop:"convex"}` / `{hop:"mail"}` logs.
- `app/api/tavus/webhook/route.ts`, `lib/tavus-tool-body.ts` (`authorised`), `app/api/tavus/tools/auth.test.ts` — 401 empty-body, query-key purpose separation, partial-failure contract.
- `app/api/auth/event/route.ts` — zod strict 400, bounded-body 413, rate-limit 429, PII-safe `authLog`.
- `lib/auth/core/log.ts` — `redact()`, closed `LOG_KEYS`, 48-char cap; `lib/auth/core/messages.ts` (`retryable`).
- `app/not-found.tsx`, `app/login/error.tsx` — 404 + error boundaries (no blank fallback).
- `e2e/support/fake-supabase.mjs` — hermetic GoTrue/PostgREST fake, `POST /__control/config` overrides, request recording.
- `package.json` scripts — `build`, `test`, `lint`, `typecheck:convex`, `test:e2e`, `e2e:fake`, `build:e2e`, `preflight`, `start`, `audit:mobile`, `audit:visual`.
