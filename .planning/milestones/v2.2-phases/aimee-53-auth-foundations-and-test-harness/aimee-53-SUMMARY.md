---
phase: aimee-53-auth-foundations-and-test-harness
unit: 5C
issue: SPE-34657 (phase 53) + SPE-35597 Unit 5C
status: verified-local; device/dashboard blocked, not complete
---

# Phase 53 — Unit 5C Summary

Wave 5 Unit 5C hardens phase 53 against the current tree. No code edits were
needed: every Unit 5C criterion already holds in code at the verified head, and
the owning tests pin it. Gates/formatters skipped per assignment; checks below
are by code and test reading, not a new gate run. No hosting claim; the Vercel
`402 DEPLOYMENT_DISABLED` stays an owner/billing item.

## Results by criterion

| Criterion | Result | Evidence |
|---|---|---|
| One exhaustive error-code union + Supabase/callback/wallet normalizers (AUF-01, SPE-34657) | Verified in code, no edit | `lib/auth/core/catalog.ts:17` exhausts `authErrorCodes` over common/oauth/wallet/sms; `lib/auth/core/errors.ts` owns `fromSupabaseError` / `fromCallbackParams` (lane table by `method`, `validation_failed` resolved per method); `Record<AuthErrorCode, AuthMessage>` fails `tsc` on any missing code. Covered by `lib/auth/core/errors.test.ts` (already present, per `aimee-53-VERIFICATION.md` at ea6cda0). |
| In-app-browser detection, fail-open (AUF-02) | Verified in code, no edit | `lib/auth/core/environment.ts` `detectEnvironment` returns `other`/null for unknown agents, never throws (`"Pure and fail-open"`); pinned by `lib/auth/core/environment.test.ts`. |
| Validated short-lived secret-free pending state (AUF-03) | Verified in code, no edit | `lib/auth/core/pending.ts`: `PENDING_TTL_MS = 600_000`, `RECORD_KEYS` whitelist, `data` values limited to boolean / 0–1000 int / short lowercase word, `returnTo` equality check, corrupt/expired record removed from the store that held it; pinned by `lib/auth/core/pending.test.ts`. |
| Redacted server logging: malformed JSON → 400, oversized body → 413 (AUF-04; EC-09/EC-10, REG-09/REG-10) | Verified in code, no edit | `app/api/auth/event/route.ts`: strict zod schema `.strict()` so nothing unlisted (`uaClass`, `note`) is accepted; limiter before body read (429); bounded read via `lib/auth/core/body.ts` (`readBoundedText`, 1024 bytes) → 413 before JSON parse; `JSON.parse` failure → 400; `authLog` redacts every string (`lib/auth/core/log.ts` `redact()` + closed `LOG_KEYS`). `route.test.ts` pins: `answers 400 with no detail` (incl. `"not json"`, `expect(log).not.toHaveBeenCalled()` — malformed input is never logged, so nothing raw reaches the log), `answers 413 above 1 KB` and the chunked-body case, `never logs the client address`. EC-09's "authLog redacted" holds as: the only log writer is `authLog`/`redact()`; EC-10's 413 holds with no body echo. No edit: adding a log line on 400/413 would contradict the pinned `log not called` assertions. |
| Hermetic Playwright harness: 5 methods, desktop + 390×844, fake Supabase (AUF-06) | Verified in code, no edit | `e2e/support/fake-supabase.mjs` (Node built-ins only; GoTrue + PostgREST + control API); `e2e/support/login.ts`; baseline specs cover all five methods at both viewports per `aimee-53-02-SUMMARY.md` and `aimee-53-VERIFICATION.md`. No edit; `e2e/support/fake-supabase.mjs` untouched. |
| Login split without behaviour change (AUF-06, split half) | Verified in code, no edit | `components/auth/{SignIn,AuthKeys,AuthStatus,EmailPanel,RecoveryPanel}.tsx`, `phone/PhonePanel.tsx`, `wallet/WalletPanel.tsx` present; `lib/auth-methods.ts` deleted with no importer (per 53-01 SUMMARY). |

## Blocked, not complete

- **Real phone / in-app browsers (UAT 12)** — blocked (owner/device). Physical phone,
  Gmail/Instagram/Facebook in-app browsers and wallet sheet runs are transferred to
  phase 41 (DEV-01/02), phase 54 (AOA-03) and phase 55 (AWL-06) via
  `docs/OWNER-ACTIONS-v2.2.md` §4b. Not claimed as complete here.
- **Hosted X availability / dashboard (UAT 13)** — blocked (owner/dashboard).
  Transferred to phase 54 (AOA-04), `docs/OWNER-ACTIONS-v2.2.md` §4b row "X".
  Not claimed as complete here.
- **Provider/live steps** — mocked only (q3); no provider writes made or claimed.
- **Sync (Linear + Notion)** — status-change rule (edge-case §5.4): no Linear/Notion
  status changed by this unit; any future sync must name `blocked` with its resume
  command until Wave 6 / 6E gate evidence exists.

## Files

- Created: `.planning/milestones/v2.2-phases/aimee-53-auth-foundations-and-test-harness/aimee-53-SUMMARY.md` (this file).
- Edited: none. `app/api/auth/event/route.ts`, `lib/auth/core/*`, login split and
  `e2e/support/fake-supabase.mjs` required no change to satisfy Unit 5C.
