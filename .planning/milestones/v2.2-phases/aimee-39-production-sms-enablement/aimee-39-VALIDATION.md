---
phase: "39"
slug: "production-sms-enablement"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
---

# Phase 39 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-39-01-PLAN.md`, `aimee-39-02-PLAN.md`, `aimee-39-CONTEXT.md`,
> `aimee-39-STARTING-POINT.md` and `aimee-39-01-SUMMARY.md` in this directory.
> Requirement IDs are SMS-01, SMS-02, SMS-03 from
> `.planning/milestones/v2.2-REQUIREMENTS.md`. Task IDs are `39-<plan>-<task>`
> from the PLANs. Threat refs come from the PLAN `threat_model` blocks
> (T-39-01 to T-39-06).

> Phase shape: this is an operator phase. Plans 01 and 02 change no product
> code; their tasks are read-only records and owner checkpoints. The automated
> verification here is the offline vitest coverage of the SMS code legs the
> operator steps depend on (send path, signed inbound, STOP, double opt-in).
> All live hardware/provider evidence — the Twilio number, credentials,
> webhook registration, redeploy, and the real-phone double opt-in — is
> manual-only (owner) and is listed in Manual-Only Verifications. No live
> verdict is claimed anywhere in this file.

> Evidence on the current tree (2026-11-26, HEAD `7976e0c`):
> - `npx vitest run lib/sms.test.ts app/api/sms/inbound/route.test.ts lib/meetings-optin.test.ts`
>   → 3 files, 73 tests passed (run by this validator, 2.77 s).
> - `npx vitest run convex/sms.test.ts` → 1 file, 41 tests passed
>   (run by this validator, 2.01 s).
> - The 2026-11-04 refresh commit `6f96b72` touched only `docs/auth/sms.md`
>   and `docs/auth/wallets.md`; per brief, gates were green at that commit.
>   Between `6f96b72` and HEAD, 8 SMS files changed
>   (`lib/sms.ts`, `lib/sms.test.ts`, `app/api/sms/inbound/route.ts`,
>   `app/api/sms/inbound/route.test.ts`, `convex/sms.ts`, `convex/sms.test.ts`,
>   `convex/lib/sms.ts`, `lib/meetings-optin.test.ts`), so the code legs
>   above were re-verified at HEAD rather than inherited from `6f96b72`.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1 (node project) |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run lib/sms.test.ts app/api/sms/inbound/route.test.ts lib/meetings-optin.test.ts convex/sms.test.ts` |
| **Full suite command** | `npm test` (not run by this validator; orchestrator wave gate owns it) |
| **Live oracle (human-run)** | `vercel env ls production` (names only); owner-held Twilio console, Vercel dashboard and real phone (see Manual-Only) |
| **Estimated runtime** | 2.77 s for the 3-file run (73 tests) + 2.01 s for `convex/sms.test.ts` (41 tests), measured 2026-11-26 at HEAD |

---

## Sampling Rate

- **After every task commit:** the quick run command.
- **After every plan wave:** `npx vitest run lib/sms.test.ts app/api/sms/inbound/route.test.ts lib/meetings-optin.test.ts convex/sms.test.ts`.
- **Before `/gsd:verify-work`:** quick run green; the Manual-Only live legs are owner acts, not re-run by the validator.
- **Max feedback latency:** ~5 s for the four phase files.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 39-01-01 | 01 | 1 | SMS-01, SMS-02 (baseline) | T-39-01 | Read-only starting-point record names the production commit and the three `TWILIO_*` names absent or present only; no value, number or email appears | gate | `test -f aimee-39-STARTING-POINT.md && grep -cE 'TWILIO_(ACCOUNT_SID|AUTH_TOKEN|FROM)' aimee-39-STARTING-POINT.md` (count exactly 3) | ✅ `aimee-39-STARTING-POINT.md` | ✅ green |
| 39-01-02 | 01 | 1 | SMS-01 (code leg) | T-39-01, T-39-03 | `smsConfig()` needs account, token and an Australian mobile sender; consent texts end with ` Reply STOP to opt out` (invite, opt-in confirmation, plan PDF); sign-in codes omit the suffix and may leave from an alphanumeric sender, meeting texts refuse one | lib unit | `lib/sms.test.ts` > smsConfig "needs the account, token and an Australian mobile sender"; sms double opt-in copy; sms opt-out suffix; `sendSms` "posts the real builders with the STOP suffix unmodified" | ✅ | ✅ green |
| 39-01-02 | 01 | 1 | SMS-01 (live leg) | T-39-02 | Dedicated AU mobile provisioned on Twilio; `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` in Vercel Production (Secret); login codes use the same account via the Send SMS hook | operator-oracle | `vercel env ls production` (names only) | ✅ `aimee-39-STARTING-POINT.md` (records absent 2026-10-21) | ⬜ manual-only (owner) |
| 39-01-03 | 01 | 1 | SMS-02 (code leg) | T-39-03 | `POST /api/sms/inbound` verifies `X-Twilio-Signature` (base64 HMAC-SHA1 of the canonical URL plus sorted form params, keyed with `TWILIO_AUTH_TOKEN`) with `timingSafeEqual`; empty 401 when the token is unset or the signature fails; legacy `?key=` without a canonical signature is rejected; oversize bodies 413; logs carry no number or text | route unit | `app/api/sms/inbound/route.test.ts` > POST /api/sms/inbound "answers an empty 401 when the token is unset and never touches Convex", "rejects a missing, wrong, or mismatched signature", "ignores a legacy key query without a signature for the canonical URL", "never logs a phone number or message text" | ✅ | ✅ green |
| 39-01-03 | 01 | 1 | SMS-02 (live leg) | T-39-02 | Twilio number Messaging webhook is `POST https://www.spectrumweb.co/api/sms/inbound` with no key; a real reply passes signature verification against `TWILIO_AUTH_TOKEN` | operator-oracle | Twilio console registration, owner-reported `done` | ❌ `aimee-39-SMS-PROOF.md` missing (produced by plan 02) | ⬜ manual-only (owner) |
| 39-01-03 | 01 | 1 | SMS-02 (STOP leg, code) | T-39-01 | STOP via `OptOutType` or matching body records `sms:recordStop`; text that merely contains STOP is ignored; STOP wins over YES; non-Australian senders and non-STOP inbound get 200 with no write | route unit | `app/api/sms/inbound/route.test.ts` > "records STOP from OptOutType and from the body, and ignores text that merely contains STOP", "confirms a signed YES and lets STOP win", "ignores non-STOP inbound and non-Australian senders with 200" | ✅ | ✅ green |
| 39-02-01 | 02 | 2 | SMS-01, SMS-02 (redeploy) | T-39-04, T-39-06 | Owner redeploys production so env values reach the runtime; agent re-checks all three `TWILIO_*` names listed under Production, names only; execution stops if any name is missing | operator-oracle | `vercel env ls production` (names only) | ❌ no 39-02 SUMMARY | ⬜ manual-only (owner) |
| 39-02-02 | 02 | 2 | SMS-03 (code legs: opt-in send) | T-39-05 | `sendOptinText` sends exactly one link-free confirmation naming Spectrum Web Co and asking for YES with the four-digit code, once, under one claim; the meeting text is sent when a pending meeting is active, the plan-only text when every pending meeting has ended; an alphanumeric sender is refused before claiming; failures release the claim and due time; `blocked` records STOP; quiet hours hold; duplicates send nothing | lib unit | `lib/meetings-optin.test.ts` > sendOptinText "sends the meeting confirmation once without a link and marks it sent", "refuses an alphanumeric sender before claiming and releases the due time", "sends nothing twice on a duplicate claim"; `lib/sms.test.ts` > sms double opt-in copy "keeps the meeting confirmation to one link-free GSM-7 segment" | ✅ | ✅ green |
| 39-02-02 | 02 | 2 | SMS-03 (code legs: confirm + invite) | T-39-05 | `confirmOptin` within 24 h sets `confirmedAt` and the invite and plan kinds and schedules invite-sms per pending meeting; expired, stopped, already-confirmed and missing rows write nothing; a second YES schedules nothing. `sendInviteText` texts the stored phone once after YES, only when confirmed, ticked and active; quiet hours hold; STOP blocks later texts | convex + lib unit | `convex/sms.test.ts` > sms confirmOptin "confirms within 24 h, unions the kinds and schedules invite-sms for each pending meeting", "changes no consent state for expired, stopped, already-confirmed and missing rows"; `lib/meetings-optin.test.ts` > sendInviteText "texts the stored phone once after YES and confirms the claim", "sends nothing to a confirmed number that later replied STOP" | ✅ | ✅ green |
| 39-02-02 | 02 | 2 | SMS-03 (code leg: YES dispatch) | T-39-05 | A signed YES with the four-digit code calls `sms:confirmOptin`; a bare YES does not confirm; a YES without `MessageSid` is ignored; STOP wins over YES; a Convex failure or deadline answers an empty 503 so Twilio retries | route unit | `app/api/sms/inbound/route.test.ts` > "confirms a signed YES and lets STOP win", "ignores a bare YES", "ignores a YES that has no MessageSid", "answers an empty 503 when Convex fails so Twilio retries" | ✅ | ✅ green |
| 39-02-02 | 02 | 2 | SMS-03 (live leg) | T-39-04, T-39-05 | On a real phone inside 08:00–20:00 Sydney: one link-free confirmation naming Spectrum Web Co with nothing else, then after YES exactly one meeting-link text. Strategy stated with `convex/meetings.ts` `arrange` / `LEAD_MS` evidence; Start now never used; number masked in `aimee-39-SMS-PROOF.md` | operator-oracle | owner phone proof recorded in `aimee-39-SMS-PROOF.md` (strategy word count > 0) | ❌ `aimee-39-SMS-PROOF.md` missing | ⬜ manual-only (owner) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Rows: 11. Green (code legs): 7. Manual-only (owner live legs): 4. Gaps: 0
missing test files; 4 manual-only behaviors. The 2026-11-04 refresh
(`6f96b72`, docs-only) needed no new tests; the SMS suites above were re-run
at HEAD because 8 SMS files changed after it.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. The phase added no
code and no test files; the four suites above predate it and pin exactly the
contracts the operator runs rely on:

- [x] `lib/sms.test.ts` — `smsConfig` env shape (AU mobile sender), consent copy with the STOP suffix, GSM-7 one-segment budget, `sendSms` posting
- [x] `app/api/sms/inbound/route.test.ts` — signature verify, fail-closed 401, STOP/YES dispatch, 503 retry, no logging of number or text
- [x] `lib/meetings-optin.test.ts` — `sendOptinText` once-only and alphanumeric refusal, `sendInviteText` once after YES, STOP and quiet-hours holds
- [x] `convex/sms.test.ts` — `requestOptin` / `confirmOptin` / `recordStop` state machine, quiet-hours scheduling, invite claim-then-confirm
- [x] No framework install; no new dependency (`package.json` untouched by any plan)

*If none: "Existing infrastructure covers all phase requirements."* — this is
the applicable line.

---

## Manual-Only Verifications

Every live hardware/provider leg in this phase is manual-only (owner).
The validator ran no provider call, sent no text, deployed nothing, and
invented no live verdict.

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Vercel Production holds `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` (Secret); `TWILIO_FROM` is a dedicated Australian mobile; login codes use the same account via the Send SMS hook | SMS-01 | Values are owner-entered Secrets with no read-back; the agent verifies names only | Owner sets the three names and confirms the dedicated number per `aimee-39-01-PLAN.md` Task 2; agent re-runs `vercel env ls production` and records names and present only. Latest record (`aimee-39-STARTING-POINT.md`, 2026-10-21): all three absent |
| Twilio number Messaging webhook is `POST https://www.spectrumweb.co/api/sms/inbound` with no key in the URL; a real reply passes `X-Twilio-Signature` against `TWILIO_AUTH_TOKEN` | SMS-02 | Dashboard registration and a real reply are owner-held; code behavior is verified locally above | Owner registers the keyless URL per `aimee-39-01-PLAN.md` Task 3 and reports `done`. No webhook registration is recorded yet |
| Production redeployed by the owner so env values reach the runtime; all three names re-verified present | SMS-01, SMS-02 | Only the owner ships env values to production | Owner runs the Vercel dashboard Redeploy or `vercel redeploy` per `aimee-39-02-PLAN.md` Task 1 and reports the deployment id; agent re-runs `vercel env ls production` |
| Real-phone double opt-in: one link-free confirmation naming Spectrum Web Co with nothing else, then after YES exactly one meeting-link text, inside 08:00–20:00 Sydney, strategy stated with `arrange` / `LEAD_MS` evidence and never Start now; number masked | SMS-03 | Needs a dedicated number, the live webhook and a real handset; recorded in `aimee-39-SMS-PROOF.md` | Owner runs the phone proof per `aimee-39-02-PLAN.md` Task 2. `aimee-39-SMS-PROOF.md` is missing; no real-phone verdict is claimed |

STOP and quiet hours on a real phone are out of scope here (phase 42 per
`aimee-39-CONTEXT.md`); only their code legs (rows 39-01-03 STOP and
39-02-02 confirm/invite) are validated in this phase.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (every PLAN task carries an `<automated>` verify; owner checkpoints use the listed operator-oracle commands)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing; infra predates the phase)
- [x] No watch-mode flags (`vitest run`)
- [x] Feedback latency measured: 2.77 s + 2.01 s for the phase suites (114 tests)
- [ ] `nyquist_compliant: true` set in frontmatter — intentionally NOT set: all live hardware/provider legs are manual-only (owner), so the phase is validated-partial

**Approval:** validated 2026-11-26 (partial — 7 code legs green, 4 live legs manual-only with no live verdict claimed)
