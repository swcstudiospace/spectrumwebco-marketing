---
phase: aimee-53-auth-foundations-and-test-harness
plan: 01
subsystem: auth
tags: [auth, error-codes, telemetry, availability, login-split, vitest]
requires: []
provides:
  - One exhaustive auth error union, messages and next actions, with table-tested normalizers (AUF-01)
  - detectEnvironment for in-app browsers (AUF-02)
  - Schema-validated pending-flow record with expiry (AUF-03)
  - authLog with redaction and POST /api/auth/event (AUF-04)
  - Injectable availability model replacing lib/auth-methods.ts (AUF-05)
  - Per-method login components around one status live region (AUF-06, split half)
affects: [phase-54, phase-55, phase-56, phase-57]
key-files:
  created:
    - lib/auth/core/{types,errors,messages,environment,pending,log,report,methods,flow,use-auth-flow}.ts
    - lib/auth/{oauth,wallet,sms}/{codes,messages}.ts
    - app/api/auth/event/route.ts
    - components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx
    - components/auth/phone/PhonePanel.tsx
    - components/auth/wallet/WalletPanel.tsx
  modified:
    - app/login/page.tsx
  deleted:
    - lib/auth-methods.ts
key-decisions:
  - D-03 core owns the normalizers so AUF-01 is provable in this phase; lane codes.ts files export the tables
  - D-06 AuthStatus exposes the reference id as data-ref, not visible text
  - D-07 phone and codeSent state stay in SignIn and reach PhonePanel as props
completed: 2026-10-28
---

# Phase 53 Plan 01 Summary

Branch `feat/auth-mobile-login`. Commit `19bea2c` ("core and screen split", 35 files, 2653 insertions, 400 deletions). Source: implementer report `wave1-auth-foundations-1.1.md` and the commit diff stat.

## Built

- **Error model** (`lib/auth/core/{types,errors,messages}.ts`, lane `codes.ts` and `messages.ts` under `oauth/`, `wallet/`, `sms/`), AUF-01. One closed code union; every code has a message and an action. Core implements `fromSupabaseError` (lane table chosen from `ctx.method`, so `validation_failed` is `signature_invalid` for wallet, `invalid_phone` for phone, `unexpected` with no method), `fromCallbackParams` and `fromProviderError`; `parseLoginFailure` returns null with no `error` param. Rate-limit, offline and timeout failures show their own message. `unexpected`, `network` and `not_configured` reuse the existing `auth.states.*` strings by reference. `describe()` adds a "wait" action with seconds when a rate-limit error carries a delay.
- **Environment** (`lib/auth/core/environment.ts`), AUF-02: `detectEnvironment(ua)`, tested by `environment.test.ts` (204 lines).
- **Pending flow** (`lib/auth/core/pending.ts`), AUF-03: a record of routing facts only, key `auth.flow.v1`, TTL 600 000 ms, `data` limited to `chain wallet step provider attempt` with boolean, integer 0-1000 or short lowercase word values. Storage chain localStorage, sessionStorage, memory. A corrupt or expired record is removed from the store that held it, so a valid record in a later store survives.
- **Logging and telemetry** (`lib/auth/core/{log,report}.ts`, `app/api/auth/event/route.ts`), AUF-04: `authLog` writes one JSON line from a closed key list, every string redacted; `note` is redacted then cut to 48 characters and is not in the client event schema. The route is POST only, strict schema, limiter before body read (429, no body), then 413 above 1024 bytes, 400 on bad JSON or schema, 204 on success; the user-agent class comes from the header, never the body.
- **Availability** (`lib/auth/core/methods.ts`), AUF-05: injectable `fetch` and env; cache window from `deps.revalidate`, else `AUTH_SETTINGS_REVALIDATE_SECONDS` (integer >= 0, otherwise 300).
- **Screen split** (`components/auth/*`, `app/login/page.tsx`), AUF-06: `SignIn` composes `AuthKeys`, `AuthStatus`, `EmailPanel`, `RecoveryPanel`, `PhonePanel`, `WalletPanel`. `useAuthFlow` has `begin()` (boolean), `settle()`, `handoff()`, `cancel()`, `reset()` and reports start, failure, success and cancel through `report.ts`. `reduceFlow` and `describe` are unit-tested; `use-auth-flow` has no DOM test.
- `lib/auth-methods.ts` deleted; `rg "lib/auth-methods" app components lib scripts` found nothing at implementer time.

## Requirements

| Id | Status | Evidence |
|---|---|---|
| AUF-01 | Satisfied in code | `errors.test.ts`, lane `errors` tests; the wallet-provider normalizer later landed in phase 55 (`wallet/errors.ts` `normalizeWalletError`, uses `providerErrorCodes`) |
| AUF-02 | Satisfied in code | `environment.test.ts` (real user-agent strings per the plan) |
| AUF-03 | Satisfied in code | `pending.test.ts`, 12 reject cases added in `00fb3f9` |
| AUF-04 | Satisfied in code | `log.test.ts`, `report.test.ts`, `app/api/auth/event/route.test.ts` |
| AUF-05 | Satisfied in code | `methods.test.ts` (X precedence block, live-payload case) |
| AUF-06 | Satisfied with a documented gap | Split done; see plan 53-02 for the harness and its limits. Only the 53-01 implementer's checks are recorded here (below) |

AUF-05 wording in `REQUIREMENTS.md` still says the model "adds the relay and CAPTCHA flags read from public configuration". Those flags were added and then removed in `5b4fa93` as dead code (COR-06: nothing read them), so that clause no longer describes the code; the orchestrator edits `REQUIREMENTS.md`, this document does not.

## Decisions and deviations

- `pending.ts` first used `zod/mini`; replaced by hand validation in `00fb3f9` (see below).
- Event route rate-limits before reading the body. The limiter is per instance and says so in a comment.
- Wallet handler is one `signInWithWeb3` call with one `as Web3Credentials` cast and a why-comment.
- `redact` runs the opaque-token rule before the phone rule so a long token ending in digits is replaced once.
- Deviation from the implementer's task text, following the plan: legacy `confirm` maps to `interrupted_flow` and `callback` to `unexpected`. The task text said both go to `unexpected`. The `confirm` mapping was itself wrong (COR-02, fixed below).
- A wrong text-message code now shows the OTP messages instead of the generic one (intended copy change).

## Tests

At implementer time: `npx vitest run lib/auth app/api/auth/event --testTimeout=120000` green, 9 files, 343 tests. Test files: one per core module except `use-auth-flow`, plus `app/api/auth/event/route.test.ts`. tsc clean in the phase files, eslint clean on `components/auth lib/auth app/api/auth/event app/login`. The plan's `as any`/`as never` check was clean. Later runs by other implementers (not this phase's files only): 379 tests in 15 files over `app/api/auth lib/auth/core lib/supabase` (`hardening-a-1.1.md`); 913 tests in 38 files over `lib/auth app/auth app/api/auth lib/env-example.test.ts` (`fix-c1-1.1.md`).

## What the review wave changed in this phase's code

- `46e4b51`: X availability regression in `methods.ts` (see REVIEW).
- `da4e80c`: SEC-03, new `lib/auth/core/body.ts` (`readBoundedText`) and `rate-limit.ts` shared limiter factory; event route now 413 with no body above 1024 bytes, including chunked bodies.
- `5b4fa93`: COR-01 (email quota message), COR-02 (`confirm` to `callback_invalid`, `otp_expired` mapping), COR-06 (`relay`, `captcha`, `fromProviderError`, `numericCode`, `ErrorLike.cause` removed).
- `00fb3f9`: `zod/mini` replaced in `pending.ts` by `validatePending`; same strictness; the pending.ts-only esbuild estimate fell from 8,477 B to 1,467 B (an esbuild estimate, not a Next build number; the report puts the lever at about 7.0 KB gzip). Login first load 333 KB to 211.6 KB gzip (`docs/auth/bundle-size.md`).

## Deferred and pending

- Rendering `AuthMessage.action` as buttons and a visible support panel with the reference id: phase 57.
- `use-auth-flow` has no DOM-level test (no harness for it).
- Documents that still named `lib/auth-methods.ts` (README.md, AUTH-SETUP.md, GMAIL-SETUP.md, DASHBOARD-NOTE.md) were listed as CORE-DELTA for the orchestrator; whether each was updated is not verified here.
- No device or phone test is recorded for this plan.
