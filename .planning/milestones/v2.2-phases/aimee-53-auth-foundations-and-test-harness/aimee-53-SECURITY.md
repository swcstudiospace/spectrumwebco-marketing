---
phase: aimee-53-auth-foundations-and-test-harness
audited: 2026-11-26
refreshed: 2026-11-26T00:00:00Z
refreshed_head: 928ea76
asvs_level: 1
block_on: high
threats_total: 13
threats_closed: 12
threats_open: 0
verdict: OPEN_THREATS
---

## OPEN_THREATS

**Phase:** aimee-53 — Auth Foundations and Test Harness (AUF-01..06)
**Closed:** 12/13 | **Open (non-blocking):** 1/13 (T-53-13, low, below `block_on: high`) | **Open (blocking):** 0/13
**ASVS Level:** 1

Secure-phase retro verification at HEAD `928ea76` against the two plan threat registers (`aimee-53-01-PLAN.md` `<threat_model>` T-53-01..08, `aimee-53-02-PLAN.md` `<threat_model>` T-53-09..13), plus the prior review record (`aimee-53-SECURITY.md` 2026-10-28). Mitigations were verified in implementation code, not in summaries. Threat severities: critical > high > medium > low; `threats_open` counts only OPEN threats at or above `block_on: high`, so the single low open threat below does not count.

### Closed

| Threat ID | Category | Severity | Disposition | Evidence |
|-----------|----------|----------|-------------|----------|
| T-53-01 | Information disclosure | high | mitigate | `lib/auth/core/log.ts:42-49` `redact()` (JWT/email/hex-address/hex-run/opaque/phone); `log.ts:67,71-77` closed `LOG_KEYS`, every string redacted; `lib/auth/core/rate-limit.ts:24` salted `createHash` for the limiter key, address never logged |
| T-53-02 | Denial of service | medium | mitigate | `app/api/auth/event/route.ts:10` `MAX_BODY_BYTES = 1024`, `:24` `.strict()`, `:29` limiter before body read (429), `:31-32` `readBoundedText` → 413, `:39,42` empty 400, `:45` 204; `lib/auth/core/body.ts:39` bounded streaming read |
| T-53-03 | Tampering, spoofing | medium | mitigate | `lib/auth/core/login-failure.ts:3,26` `REF_PATTERN` gate; `lib/auth/core/errors.ts:13` `unexpected` fallback code; hostile-input test `lib/auth/core/errors.test.ts:232-235` (`<script>`/`ref` `<img>` rejected, `ref` matches `REF_PATTERN`) |
| T-53-04 | Information disclosure | medium | mitigate | `lib/auth/core/pending.ts:9` `PENDING_TTL_MS = 600_000`; `:15,50` `RECORD_KEYS` whitelist; `:58` `returnTo` must equal its own `safeReturnPath`; `:161,172` corrupt/expired record removed from the holding store |
| T-53-05 | Spoofing | low | mitigate | `app/api/auth/event/route.ts:24` `.strict()` rejects body `uaClass`; `:44` `uaClass` derived from the request header via `userAgentClass(request.headers)` |
| T-53-06 | Repudiation | low | mitigate | `lib/auth/core/report.ts:8` `ReportableEvent` carries optional `ref`; `report.ts` best-effort beacon/fetch send capped at 1024 chars, never throws; `lib/auth/core/login-failure.ts:26` failure carries validated `ref`; logged server-side via `authLog` at `route.ts:44` |
| T-53-07 | Elevation of privilege | low | accept | Accepted risk documented in `aimee-53-01-PLAN.md` D-12 row and prior `aimee-53-SECURITY.md` row 13; probe failures degrade to email only (`lib/auth/core/methods.ts:89,102`); Supabase enforces providers server-side |
| T-53-08 | Denial of service | low | accept | Accepted risk documented in `aimee-53-01-PLAN.md` D-12 + T-53-08 row; fallback-only probe (`lib/auth/core/methods.ts:56-58` comment + `methods.ts:97`), unchanged from before |
| T-53-09 | Tampering | high | mitigate | Fake URL only via `build:e2e`/`build.mjs` and Playwright env (`package.json:18`, `playwright.config.ts:25-39`, `e2e/support/env.mjs`); prod `build`/`start`/`dev` and `vercel.json`/`.env.example` name no fake host (rg clean); fake binds `127.0.0.1` (`e2e/support/fake-supabase.mjs:333`) |
| T-53-10 | Information disclosure | medium | mitigate | `e2e/support/login.ts:95-107` `guardHermetic()` allow-list `127.0.0.1` app+fake and aborts any URL naming the live ref; `e2e/login.spec.ts:27,32-34` leak + unhandled-request assertions after every test; `e2e/support/login.ts:64-66` fake `__control/requests` proves the server's target |
| T-53-11 | Information disclosure | low | mitigate | `e2e/support/fake-supabase.mjs:63` `alg: "none"` tokens generated at run time, rejected by any real GoTrue; `e2e/support/env.mjs:12,29` dummy `sb_publishable_e2e_dummy_key`; wallet/IdP values are fake (`fake-auth-code`, `fake-state`) |
| T-53-12 | Denial of service | low | accept | Accepted risk documented in `aimee-53-02-PLAN.md` T-53-12 row; loopback only (`fake-supabase.mjs:333`), 64 KB body cap (`fake-supabase.mjs:30,104`), lives only for the Playwright run (`playwright.config.ts:26`) |

### Open (non-blocking — severity below block_on threshold)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched |
|-----------|----------|----------|---------------------|----------------|
| T-53-13 | Repudiation | low | Task-4 mutation check (break a behaviour, see a test fail). The second half of the mitigation IS present — per-test leak/unhandled assertions at `e2e/login.spec.ts:32-34` — but no mutation run exists: `aimee-53-02-SUMMARY.md:59` records the mutation check was not run and no later mutation evidence was found. Suite-green alone does not prove the suite can fail. | `e2e/login.spec.ts`, `e2e/support/login.ts`, `aimee-53-02-SUMMARY.md` |

*Only blocking-open threats count toward `threats_open` in SECURITY.md frontmatter (`threats_open: 0`). T-53-13 (low) is tracked here and does not block ship.*

Next: run the Task-4 mutation check (break one `lib/auth` behaviour, see an e2e/unit test fail, restore) or document as an accepted risk, then re-run secure-phase.

### Accepted risks (owner-recorded)

- T-53-07/T-53-08 (plan 53-01, D-12) and T-53-12 (plan 53-02): probe budget, disabled-keys degrade, and loopback-only fake control endpoints — residuals carried from the 2026-10-28 review rows 1, 5, 7, 12, accepted by the project owner of record. `x-forwarded-for` handling on Vercel remains unverified (noted 2026-10-28, still unverified at this refresh; mitigation is per-instance best-effort).

### Unregistered Flags

None. Neither `aimee-53-01-SUMMARY.md` nor `aimee-53-02-SUMMARY.md` contains a `## Threat Flags` section, and no new attack surface beyond the two plan threat registers was observed in the verified files.

### Not verified (external / human)

- Real-device and in-app-browser runs (UAT 12) and hosted X availability (UAT 13) — human checks recorded in `aimee-53-VERIFICATION.md` (status `passed`, `human_needed` items listed); live providers were not pursued per assignment constraints.
- Production log inspection; live availability-probe behaviour against the real Supabase project; adversarial/fuzz corpus for `redact()` — unchanged from the 2026-10-28 record.

Record-only retro verification: no code, dependency, or configuration change was made here.

---

## Verification refresh log

| Date | Head | Threats total | Closed | Open (blocking) | Open (non-blocking) | Verdict | ASVS / block_on | Auditor |
|------|------|---------------|--------|-----------------|---------------------|---------|-----------------|---------|
| 2026-10-28 | (review) | 13 | 12 | 0 | 1 (historical rows; SEC-03 fixed `da4e80c`) | no critical/high finding | n/a | security review (`review-security.md` checklist 5/8) |
| 2026-11-26 | 928ea76 | 13 | 12 | 0 | 1 (T-53-13 low mutation) | OPEN_THREATS (`threats_open: 0`) | 1 / high | gsd-security-auditor (secure-phase retro, HEAD code grep) |
