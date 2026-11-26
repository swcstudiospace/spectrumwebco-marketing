# Phase 53 Review Disposition

Refresh date: 2026-11-26. HEAD `928ea76`; phase-53 sources byte-identical to verified head `ea6cda0` except `package.json` (next 16.4.3→16.4.6, zod ^4.1.12→^4.6.6, `audit:mobile` script — no phase-53 source change). No source file was edited by this review. Severities are GAP (must fix before ship-worthy) or NOTE (accepted, deferred, or process). This review found **no GAP**; the two WARNINGS are recorded as NOTE rows below with the owner action named in each case (fix in phase 54+/57, or accept).

## Current findings (REVIEW.md at HEAD)

| ID / severity | Finding | Disposition | Rationale / owner action |
|---|---|---|---|
| WR-01 WARNING | `components/auth/SignIn.tsx:31` `focusTarget` index math — failure focus never lands when fewer than five keys render | **NOTE — deferred to phase 57 (final wiring) or next touch of `SignIn.tsx`** | Provable by inspection, user impact narrow: the failure is still announced once via the one live region, only keyboard focus does not move. Phase 54 already re-opens `SignIn`/screens; fix there. Not a launch blocker: no data, security, or sign-in outcome is affected. |
| WR-02 WARNING | `lib/auth/core/use-auth-flow.ts:95-100` `succeed()` never releases busy — Back/bfcache restore leaves `/login` inert until reload | **NOTE — deferred to phase 55 (wallet return path) which owns the resume contract** | Requires the specific sequence success → `/account` → Back with bfcache restore; a plain reload recovers. The `pageshow` half-recovery in `AuthKeys.tsx` makes this a known half-fixed edge, not a regression introduced by this review. Fix with WR-01's focus work or phase 55's flow ownership; ship-blocker only if bfcache Back is a supported journey (owner call). |
| IN-01 INFO | `lib/auth/core/errors.ts:75-93` wallet lane always defers to the dynamic wallet chunk even for common-table codes (comment vs behavior) | **NOTE — accepted** | Latency-only; wallet lane already holds the table via `supabaseFailure`. Fix opportunistically by checking the common table first. |
| IN-02 INFO | `lib/auth/core/errors.ts:155-186` no `.catch` on the lazy wallet-table load in `fromSupabaseError`/`fromCallbackParams` | **NOTE — deferred (harden at next touch of `errors.ts`)** | Server-side import failure is unrealistic (same bundle); client callers already fall back to generic. Add the `unexpected` fallback alongside IN-01's fix. |
| IN-03 INFO | `lib/auth/core/body.ts` + `app/api/auth/event/route.ts` — mid-read stream error escapes as framework 500 instead of 400 | **NOTE — accepted** | Endpoint still reflects nothing and logs nothing raw; a 500 on a client abort is a cosmetic deviation from the 40x contract. Fix with IN-02. |
| IN-04 INFO | `lib/auth/core/methods.ts:66-77` `web3Live` requires exactly HTTP 400 | **NOTE — accepted** | Documented assumption, honoured by GoTrue and the fake; mirrors the once-fixed X probe style. Revisit only if a 4xx variant is observed. |
| IN-05 INFO | `lib/auth/core/pending.ts:60-62` `returnTo: ""` passes validation | **NOTE — accepted** | Unreachable via `newPending`; empty target resolves same-origin. One-character fix, no urgency. |
| IN-06 INFO | `lib/auth/core/environment.ts:19-21` `IN_APP` order vs comment (Threads 4th) | **NOTE — accepted** | Notice copy branches on `os` only, so user impact is a wrong `uaClass` telemetry label. Add the FBAN-bearing Threads test when `environment.ts` is next touched. |

## Prior findings — re-verified at HEAD (all fixed, no recurrence)

| ID | Finding | Re-verification at HEAD |
|---|---|---|
| SEC-03 (low) | `POST /api/auth/event` buffered chunked bodies up to the platform limit | **Fixed — holds.** `lib/auth/core/body.ts` `readBoundedBytes` cancels past the limit on the actual stream; `route.ts:30-32` answers 413 with no body. Pinned by `body.test.ts` + `route.test.ts` cases (at limit, over, chunked, split UTF-8). |
| SEC-15 (info) | Untracked `.claude/`, `.vitest/json/output.json`, `convex/_generated/` | **Accepted workflow note (unchanged).** Still do not `git add -A`; `.claude/settings.local.json` remains covered by the global gitignore. No secret-shaped text found by the stale review; this refresh re-scanned the covered sources for secrets/dangerous calls with the same result. |
| COR-01 (major) | Hourly email quota shown as a one-minute wait | **Fixed — holds.** `errors.ts:44-47` returns `emailQuotaMessage` for `rate_limited` without retry seconds on `email`/`recovery`. Pinned by `errors.test.ts` "the email quota". |
| COR-02 (minor) | Expired/reused email links showed wrong lane copy | **Fixed — holds.** `confirm` → `callback_invalid` (`login-failure.ts:25`), `otp_expired: "callback_invalid"` in `oauth/codes.ts:22` picked by method. Pinned by `errors.test.ts`, `oauth/errors.test.ts`, `callback/route.test.ts`, `e2e/login.spec.ts:132`. |
| COR-06 (nit) | Dead surface (`relay`, `captcha`, `fromProviderError`, `numericCode`, `ErrorLike.cause`) | **Fixed — holds.** All removed; `rg` finds no importer at HEAD. `lib/auth-methods.ts` is gone and no file imports it. |
| X-availability regression (`46e4b51`) | Hosted `twitter:false` read as X-off | **Fixed — holds.** `methods.ts:93-99`: explicit `x` or true `twitter` decides; false `twitter` alone falls through to the authorize probe. Hosted-state confirmation itself remains a device/dashboard check (see below), not a code gap. |
| Bundle pass (`00fb3f9`) | `zod/mini` in `pending.ts` cost ~7 KB gzip (333→211.6 KB) | **Holds.** `pending.ts` still on hand-written `validatePending`; no Supabase/zod/Reown/WalletConnect in the login first load was re-checked by import tracing at HEAD (deps bump does not touch this graph). |

## Process gaps (accepted, carried forward)

- **No mutation check on the baseline suite** (plan 53-02 task 4 never ran). Accepted as recorded process debt; the suite has since been extended with sweep/specs in later phases. Not a source defect.
- **Tests import message text from the code under test** (`errors.test.ts` reads `authMessages` for expected values). Accepted; it pins self-consistency but cannot catch a wrong message. Copy changes must keep the explicit-string assertions (`errors.test.ts:38-44`) green.
- **Parallelism rule:** the fake is one shared stateful server — Playwright `workers: 1` and `fullyParallel: false` (`playwright.config.ts:10-11`) must stay. Do not raise workers without a fake per worker.
- `package.json` dependency drift since verification (`next` 16.4.6, `zod` ^4.6.6) is owned by the wave gates, not this phase — orchestrator runs the full suites after the batch.

## Non-findings confirmed at HEAD (checked, sound)

- `POST /api/auth/event`: limiter before body read (429, no body), 1024-byte bound on the stream, strict schema rejecting `uaClass`/`note` in the body, header-derived `uaClass`, closed-key JSON log line, every string redacted; 400/413/204 with no body. `authErrorCodes` enum in the schema means a new lane code cannot be logged before it exists in the union.
- Pending record: keys whitelist + value shape (boolean / 0–1000 int / `^[a-z][a-z0-9_-]{0,23}$`), TTL 600 000 ms, `safeReturnPath` equality (modulo IN-05), corrupt/expired record removed from the holding store; `newPending`/`savePending` never persist a token, signature, nonce, address, or phone by construction.
- `detectEnvironment`: pure, fail-open (`other`/null, never throws); `MAX_UA_CHARS` truncation; iPadOS-desktop documented as `other`.
- Hermetic harness: fake binds `127.0.0.1` only, unsigned `alg:none` tokens, dummy publishable key, loopback-only control API with a 64 KB body cap; `guardHermetic` + `fake.unhandled` + `pageErrors` assert empty after every test; `LIVE_REF` aborts-and-records any live-project request. `e2e/login.spec.ts` runs 14 tests (7 × 2 profiles); wallet sign-in is absent by design per the phase-55 D-19 supersession (verification override, accepted).
- `parseLoginFailure`: only known codes or `confirm` are accepted; `ref` pattern-checked; no URL text reaches the page unescaped (React rendering + enum codes).
- `AuthStatus` support details: allow-listed fields only (ref, method, code, `uaClass`, capability booleans) — no address/email/phone/token/UA.
- Uncommitted Wave-6 wallet files (`WalletList.tsx`, `WalletPicker.tsx`, `registry.ts`, `docs/auth/README.md`): additive only (`ExcludedWalletNotes` + `EXCLUDED_REASON_COPY`), no conflict with phase-53 contracts.
