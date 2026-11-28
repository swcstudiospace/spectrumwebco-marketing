---
phase: aimee-39-production-sms-enablement
slug: aimee-39-production-sms-enablement
status: open_threats
verdict: OPEN_THREATS
asvs_level: 1
block_on: high
threats_total: 9
threats_closed: 7
threats_open: 1
audited: 2026-11-26
---

## OPEN_THREATS

**Phase:** aimee-39 — Production SMS Enablement (SMS-01..03)
**Closed:** 7/9 | **Open (blocking):** 1/9 (T-39-04, high) | **Open (non-blocking):** 1/9 (T-39-06, medium)
**ASVS Level:** 1 | **block_on:** high

Secure-phase retro audit at HEAD for phase 39. Inputs: the two plan threat registers (`aimee-39-01-PLAN.md` `<threat_model>` T-39-01..T-39-03, `aimee-39-02-PLAN.md` `<threat_model>` T-39-04..T-39-06), the executed record (`aimee-39-STARTING-POINT.md`, `aimee-39-01-SUMMARY.md`), CONTEXT (D-01..D-10) and REQUIREMENTS (SMS-01..03, all `[operator]`). Plus three retro code-level threats constructed for this audit because no plan row covers the shipped SMS code paths: R-1 (opt-out mirror), R-2 (idempotency + dedupe, incl. `timeout_block_on_failure`), R-3 (RLS isolation of per-phone state). Implementation files were read-only; no code was changed by this audit.

Severity ordering: critical > high > medium > low. `threats_open` counts only OPEN threats at or above `block_on: high`, so T-39-06 (medium) is tracked below and does not count. Arithmetic: 7 closed rows + 2 open rows = 9 = `threats_total`; `threats_open: 1`.

Auditor stance: every mitigation treated as absent until file:line evidence at HEAD showed it. `aimee-39-VERIFICATION.md` (status `gaps_found`, 2026-10-31) is stale reading pre-gap-closure state and was **not** inherited: all code-side controls below were verified directly at HEAD. Live Twilio legs (owner Enter, webhook registration, redeploy, real-phone proof) are recorded under "Not verified (external / human)" and do not count toward `threats_open`.

### Closed

| Threat ID | Category | Severity | Disposition | Evidence |
|-----------|----------|----------|-------------|----------|
| T-39-01 | Information disclosure (secret in record/chat, plan 01) | high | mitigate | `aimee-39-STARTING-POINT.md` records only the three names `TWILIO_ACCOUNT_SID`/`TWILIO_AUTH_TOKEN`/`TWILIO_FROM` with absent/present; grep over the phase directory returns no value, token, phone number or email (names only). Server-side: `lib/sms.ts:118-124` `smsConfig()` reads `process.env` by name; `app/api/sms/inbound/route.ts:85,91` logs carry no number or text. |
| T-39-02 | Elevation of privilege (action outside owner scope, plan 01) | high | mitigate | Executed record is read-only: `aimee-39-01-SUMMARY.md` shows task 1 done as a record and tasks 2-3 (credential entry, webhook registration) not started by the agent; the starting-point artifact is names-only. No send, no Tavus conversation, no credential write by the executor anywhere in the phase record. |
| T-39-03 | Tampering (wrong-target write, plan 01) | medium | mitigate | The executed record pins the three exact env names and the Production scope with the names absent, so no wrong-scope write could land: `aimee-39-STARTING-POINT.md` table (all three names absent, 2026-10-21). Fail-closed holds at HEAD: `app/api/sms/inbound/route.ts:27-28` returns an empty 401 and never touches Convex when the token is unset. |
| T-39-05 | Elevation of privilege (action outside owner scope, plan 02) | high | mitigate | No plan-02 action was executed by the agent: no `aimee-39-SMS-PROOF.md`, no redeploy record, no sent text. The structural mitigation is present in `aimee-39-02-PLAN.md` (checkpoint scope; "Start now is explicitly forbidden"); the live redeploy/proof leg is owner/external (see below). |
| R-1 | Compliance (opt-out mirror: STOP sticky across every send path) | high | mitigate | Constant `SMS_OPTOUT_SUFFIX = " Reply STOP to opt out"` (`lib/sms.ts:63`) used on invite, opt-in confirmation and plan texts (`lib/sms.ts:72,81,88`). `convex/sms.ts:239-263` `recordStop` sets `stopped: true` (insert-if-absent for unknown numbers) and drops `optinCode`; `convex/lib/sms.ts:90` every consent check refuses when `stopped`; `requestOptin`/`markOptinSent` check `stopped` before any write (`convex/sms.ts:98,214`); senders gate on `sms:consentFor` (`lib/meetings.ts:303,429,581`). Inbound STOP only applies after signature verification (`app/api/sms/inbound/route.ts:54-62`). |
| R-2 | Tampering / spam (idempotency + dedupe, `timeout_block_on_failure`) | medium | mitigate | YES dedupe by Twilio `MessageSid` capped at `OPTIN_SID_MEMORY = 20` (`convex/sms.ts:164`, replay returns immediately); YES without a Sid is ignored (`app/api/sms/inbound/route.ts:66-67`). Booking invite claim-then-confirm: insert-if-absent row before the provider call, `sentAt` only on success, claim released on failure, any existing row reads duplicate (`convex/sms.ts:265-290`, `convex/schema.ts` `smsInvites`). `sendSms` timeout: `PROVIDER_TIMEOUT_MS = 4500` with `AbortSignal.timeout` (`lib/sms.ts:160,177`); timeout returns `{ok:false, blocked:false}` and releases the claim instead of marking sent (`blocked: true` only on provider code 21610, `lib/sms.ts:186`). Inbound: Convex deadline 8000 ms answers 503 so Twilio retries; both mutations are idempotent so a replay is harmless (`app/api/sms/inbound/route.ts:70-95`). The `idempotency-key` header is sent but explicitly not relied on for Twilio (`lib/sms.ts:171-174`). |
| R-3 | Information disclosure (RLS isolation of per-phone state) | high | mitigate | All 10 exports of `convex/sms.ts` call `guard(args.secret)`; `convex/lib/guard.ts` is a constant-time compare that fails closed when the server secret is unset. Per-phone rows are isolated by the `by_phone` index (`convex/schema.ts:53`, `convex/sms.ts` queries by `args.phone`); `consentFor` deliberately omits the opt-in code, readable only via `optinCodeFor` by the confirmation sender (`convex/sms.ts:36-42`). Route boundary: HMAC-SHA1 signature verified with `timingSafeEqual` before any Convex call (`app/api/sms/inbound/route.ts:54-58`), empty 401 when the token is unset (`:27-28`), body capped at 8 KiB (`:9,30-48`). Secrets by name only, never logged (see T-39-01). |

### Open (blocking — severity ≥ block_on threshold)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched |
|-----------|----------|----------|---------------------|----------------|
| T-39-04 | Information disclosure (redeploy record and results file, plan 02) | high | The masking controls `aimee-39-02-PLAN.md` declares for task 2 — masked number, no email, only Convex booleans/counts in `aimee-39-SMS-PROOF.md` — cannot be observed because `aimee-39-SMS-PROOF.md` does not exist and plan `aimee-39-02` was never executed. No disclosure has occurred (fail-closed), but the mitigation itself is unproven. | `aimee-39-02-PLAN.md:94`; phase directory (no `aimee-39-SMS-PROOF.md`, no `aimee-39-02-SUMMARY.md`) |

*Only blocking-open threats count toward `threats_open` in frontmatter (`threats_open: 1`). Next: execute plan `aimee-39-02` and produce the masked `aimee-39-SMS-PROOF.md`, or document T-39-04 as an accepted risk, then re-run secure-phase.*

### Open (non-blocking — severity below block_on threshold)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched |
|-----------|----------|----------|---------------------|----------------|
| T-39-06 | Tampering (wrong-target write, plan 02) | medium | Plan-02 pinning of the Production scope and merged commit for the redeploy, and of the live book path plus exact keyless webhook URL for the proof — unexercised because no redeploy or proof ran. Below the `block_on: high` threshold; does not block ship. | `aimee-39-02-PLAN.md:96`; `aimee-39-STARTING-POINT.md` (commit `c57ed6a`, names absent) |

### Not verified (external / human — live Twilio legs, do not count toward threats_open)

- SMS-01: dedicated AU mobile as `TWILIO_FROM` plus `TWILIO_ACCOUNT_SID`/`TWILIO_AUTH_TOKEN` in Vercel Production (Secret) — owner-entered; names-only verification via `vercel env ls production` per CONTEXT D-03. Latest record (`aimee-39-STARTING-POINT.md`, 2026-10-21) shows all three absent; tasks 2-3 of plan 01 not started.
- SMS-02: Twilio number Messaging webhook `POST https://www.spectrumweb.co/api/sms/inbound` (no key) — owner-registered; route behaviour verified locally only (T-39-01/R-3 evidence).
- SMS-03: owner redeploy, names re-check, then real-phone double opt-in recorded masked in `aimee-39-SMS-PROOF.md` — all of plan `aimee-39-02` unexecuted.
- Code-side controls were verified at HEAD in this audit; no live provider call, Tavus request or Convex call was made. The `aimee-39-VERIFICATION.md` gap list was used only to locate live legs, never as code evidence.

### Unregistered Flags

None. Neither `aimee-39-01-SUMMARY.md` nor any other phase SUMMARY contains a `## Threat Flags` section, and no new attack surface beyond the two plan registers plus R-1..R-3 was observed in the verified files.

**threats_open:** 1
