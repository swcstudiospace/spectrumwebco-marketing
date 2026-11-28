---
phase: aimee-56-text-signin-readiness
slug: text-signin-readiness
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
---

# Phase 56 — Nyquist validation

Fresh validation reconstructed from `aimee-56-01-PLAN.md`, `aimee-56-01-SUMMARY.md`,
`aimee-56-VERIFICATION.md`, `aimee-56-CONTEXT.md` and a re-run of the phase test
commands against the **current tree** (HEAD `c476797`). No product code was changed by
this validation. `node /root/.agents/gsd-core/bin/gsd-tools.cjs query
verification.status "<phase_dir>"` reports `stale` only because two covered files were
touched after `ea6cda0` (`aimee-56-01-SUMMARY.md` record correction and
`components/auth/SignIn.tsx` focus-clamp/busy-release fix `b94595a`); `git diff
ea6cda0 HEAD` over the SMS lane (`lib/auth/sms`, `components/auth/phone`,
`app/api/auth/sms-hook`, `lib/sms.ts`, `e2e/auth-phone.spec.ts`) is empty, so the
behavioral evidence below applies to HEAD unchanged.

Phase goal: Text me a code is built, safe against abuse and honest about cost —
disabled with an explanation until configured, with a sign-in code sender apart from
the meeting-text number and a dated decision record for free and branded SMS.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (node project, `lib/**/ *.test.ts`, `app/**/*.test.ts`); @playwright/test e2e on bundled Chromium with fake Supabase |
| **Config file** | `vitest.config.mts` (projects: `convex` edge-runtime, `node`); `playwright.config.ts` |
| **Quick run command** | `npx vitest run lib/auth/sms lib/sms.test.ts app/api/auth/sms-hook lib/auth/core/body.test.ts --testTimeout=120000` |
| **E2E command** | private snapshot: `NEXT_TELEMETRY_DISABLED=1 nice -n 10 npx playwright test e2e/auth-phone.spec.ts --timeout=120000` (port 3590–3599) |
| **Last run** | 2026-11-26 at HEAD `c476797`: 7 files, 182 passed, 1.79 s (this validation) |

## Sampling Rate

- **After every task commit:** `npx vitest run lib/auth/sms lib/sms.test.ts app/api/auth/sms-hook --testTimeout=120000`
- **After every plan wave:** quick run plus `npx tsc --noEmit -p .` filtered to `files_modified`
- **Before `/gsd:verify-work`:** quick run green; E2E in a private snapshot
- **Max feedback latency:** ~2 s for the quick run

## Per-Task Verification Map

Task ids are `<plan>-<task>` from `aimee-56-01-PLAN.md`. Test titles quoted as `file > describe > it`.

| Task ID | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-1 | 2 | ASM-01 | T-56-02 | AU normalizer shared by client and hook; allow-list is data (`SMS_ALLOWED_COUNTRIES = ["AU"]`); masked number | unit | `lib/auth/sms/phone.test.ts` — written forms, landline/letters/empty refused, foreign numbers `country_unsupported`, empty allow-list honored, `maskPhone` | ✅ | ✅ green |
| 01-2 | 2 | ASM-01 | T-56-08 | Paste/autofill (`482 915`, `482-915`) → `482915`; cooldown 60 s, expiry 300 s pinned to `SMS_CODE_MINUTES * 60`, 5-attempt lock, empty/expiry/locked `canVerify` false | unit | `lib/auth/sms/otp.test.ts` — state machine, `normalizeCode`, `parseRetryAfter` clamp 1–3600 | ✅ | ✅ green |
| 01-3 | 2 | ASM-02 | T-56-12 | Supabase errors map to distinct codes/actions with non-empty `ref`; `sms_unavailable` always offers `other_method`, never retryable | unit | `lib/auth/sms/errors.test.ts` — error-shape table, every `SMS_CODES` entry has message + action | ✅ | ✅ green |
| 01-4 | 2 | ASM-04 | T-56-09 | Turnstile script loads once per window, exact Cloudflare URL, bounded wait, retry after failure | unit | `lib/auth/sms/captcha.test.ts` — single append, load/error/timeout/retry | ✅ | ✅ green |
| 01-5 | 2 | ASM-03 | T-56-06, T-56-07 | `AUTH_SMS_SENDER` wins over `TWILIO_FROM`; alphanumeric sent as-is (no `+` prefix); malformed sender → null (no fallback); `smsConfig()` still refuses alphanumeric | unit | `lib/sms.test.ts` — sender selection, number-vs-name, meeting texts unchanged, timeout budget | ✅ | ✅ green |
| 01-6 | 2 | ASM-03, ASM-04 | T-56-01, T-56-02, T-56-03 | Hook: signature 401 before parse; 32 KiB body bound (413, SEC-03); exactly-6-digit code (`OTP_SHAPE` from `SMS_OTP_LENGTH`); AU allow-list 400; 3500 ms timeout; one redacted log line, never code/full number/uuid | unit | `app/api/auth/sms-hook/route.test.ts` — send cases, forged signature, non-AU/landline, 4/7-digit refusals, masked logs | ✅ | ✅ green |
| 01-7 | 2 | ASM-01, ASM-02, ASM-04 | T-56-04, T-56-09 | Panel: 16 px tel input, consent line, single numeric `one-time-code` field (no `maxLength`), masked number, cooldown/expiry lines, WebOTP feature-detected, Turnstile dark behind `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | e2e | `e2e/auth-phone.spec.ts` (390×844 + 320×640) — happy path, masked number, pasted code, cooldown, rate-limit, provider-disabled, five-wrong lockout, refusal before any request | ✅ | ✅ green (cited run at `6eaa6b3`/`54d1d8c`; lane unchanged since, not re-run here) |
| 01-8 | 2 | ASM-06 | — | Full vitest + Playwright coverage against fake Supabase at 390×844 | integration | quick run above (182 passed at HEAD) + E-E2E cited | ✅ | ✅ green |
| 01-9 | 2 | ASM-05 | T-56-11 | `docs/auth/sms-decision.md` dated 2026-10-28, sourced, unknowns stated; `docs/auth/sms.md` operator page matches code (six-digit rule at `sms.md:44`) | docs | grep checks: date, `AUTH_SMS_SENDER`, no 4–10-digit wording in operator pages | ✅ | ✅ green |

**Rows:** 9. **Green:** 9 (code-side). **Gaps:** see below — all are external/manual, none are code gaps. `nyquist_compliant: false` because the human-verified behaviors below are not automated.

### Requirement trace

| Req | Status at HEAD | Evidence |
|-----|---------------|----------|
| ASM-01 | Satisfied in code | 16 px tel, AU allow-list, `maskPhone`, `normalizeCode`, 60 s/300 s/5-attempt constants — unit + cited E2E |
| ASM-02 | Satisfied in code (D-01 wording) | `phone_provider_disabled`/`otp_disabled`/`sms_send_failed` → one `sms_unavailable` with `other_method`; disabled "Soon" key (`AuthKeys.tsx:138`) until `methods.phone` is true |
| ASM-03 | Satisfied in code | `authSmsConfig()` separate from `smsConfig()`; masked log, never the code |
| ASM-04 | Satisfied in code, owner steps documented | Hook allow-list/E.164/six-digit shape, Turnstile dark (no key ⇒ nothing loads), CAPTCHA deliberately off (SEC-02) |
| ASM-05 | Satisfied | `docs/auth/sms-decision.md` + `docs/auth/sms.md`; quotes with stated unknowns |
| ASM-06 | Satisfied | 182 vitest at HEAD; `e2e/auth-phone.spec.ts` cited green on identical code |

## External / Manual Gaps (honest, not waived)

These are owner/device/provider items recorded by the phase itself. None is claimed as passing.

| # | Item | Owner | Gate |
|---|------|-------|------|
| G1 | Six digits per D-04 — hook is exactly six (`OTP_SHAPE` from `SMS_OTP_LENGTH = 6`, `route.ts:14`); the Supabase dashboard OTP length must stay 6 or the constant changes with it; record residue fixed (SUMMARY now states the six-digit rule) | Owner | `docs/auth/owner-checklist.md` item 4 (after hook secret + sender are live) |
| G2 | Twilio handset delivery — code arrives on a real Australian phone; no provider wired, nothing bought; `external_phone_enabled` stays false and the key reads "Soon" | Owner | `OWNER-ACTIONS-v2.2.md` §1 + §4b; checklist items 2–5, 16 |
| G3 | Device autofill/WebOTP/320 px — iOS Safari + Android Chrome on the owner's older phone: numeric keypad, one-time-code autofill, WebOTP, spaced/dashed paste, no-zoom focus, resend countdown, 320 px fit | Owner/device | `OWNER-ACTIONS-v2.2.md` §4b row "Text me a code" |
| G4 | Turnstile site key — widget lifecycle (render, token gating, reset, remove) only when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set; owner keeps CAPTCHA off (SEC-02), so the with-key path is not shipped | Owner | checklist §6 decision; deferred |
| G5 | Hosted Supabase toggle — Phone provider must be enabled only after `SEND_SMS_HOOK_SECRET` + sender env are live in Vercel; lower SMS rate limit to ~10/hr; Twilio geo permissions + spend alerts | Owner | checklist items 3–5, 16 |
| G6 | D-01 wording reconciliation — plan must-have says "distinct code per failure"; CONTEXT D-01 (and the reworded ASM-02) direct `phone_provider_disabled`/`sms_send_failed`/`otp_disabled` to one shared `sms_unavailable` message. Code follows D-01. Recorded as a noted reconciliation item, not a code defect. | Owner/orchestrator | reconcile must-have text to D-01 or split codes |

### Additional unmeasured hypotheses (carried, not closed)

- 3500 ms provider timeout fits a cold start inside Supabase's 5 s hook budget (RC recommendation, unmeasured).
- Hosted GoTrue exposes `metadata.uuid` and keeps the "after N seconds" rate-limit message shape that `parseRetryAfter` parses (D-08, accepted 2026-10-28).
- Per-number/per-IP caps in the hook with a store remain deferred; a captured signed hook request is accepted for 5 minutes (accepted in security review).

## Wave 0

Wave 0 complete: the lane started from phase 53's core (`AuthFailure`, `authLog`,
fake Supabase harness) and phase 57's `.env.example` names (`AUTH_SMS_SENDER`,
`NEXT_PUBLIC_TURNSTILE_SITE_KEY` — both present at ` .env.example:27,32` at HEAD).
No Wave 0 gap remains.
