# Plan aimee-39-01 — SUMMARY (in progress)

**Status:** Checkpoint after task 1 (recorded 2026-10-21). Tasks 2-3 await the owner.

## Task 1: Read-only starting-point record — done

- Artifact: `aimee-39-STARTING-POINT.md`. Production commit `c57ed6a` (deployment `dpl_F6DhA2kYBvLeDFy8dxzVLrFfNdsn`). TWILIO_* names **absent** in Vercel Production.
- Verified: `vercel env ls production` shows no `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` or `TWILIO_FROM`.

## Task 2: Owner credentials (SMS-01) — not started

Owner sets the three Twilio names in Vercel Production and confirms a dedicated AU mobile as `TWILIO_FROM`. Owner reports **done** plus the three names only.

## Task 3: Owner inbound webhook (SMS-02) — not started

Owner registers `POST https://www.spectrumweb.co/api/sms/inbound` on the Twilio number and reports **done**.

## Next

When tasks 2-3 are owner-done, run plan aimee-39-02 (redeploy, re-check names, real-phone double opt-in, results to `aimee-39-SMS-PROOF.md`).

## Wave 3 Unit 3A local hardening — evidence (SPE-34648 / SPE-35597, 2026-11-21)

Local legs only (mocked; no real `TWILIO_FROM` number, no real SMS, no credentials printed). All locally observable criteria already pass; no code edits made.

| Criterion | Evidence (file + test line) | Result |
|---|---|---|
|---|---|---|
| `/api/sms/inbound` verifies `X-Twilio-Signature` (base64 HMAC-SHA1 of canonical URL + sorted form params, keyed with `TWILIO_AUTH_TOKEN`); fail-closed empty 401 when token unset or signature fails | `lib/sms.ts:193-196` `twilioSignature()`; `app/api/sms/inbound/route.ts:27-28` fail-closed, `:54-58` `timingSafeEqual` check; `app/api/sms/inbound/route.test.ts:39-45` (unset token → empty 401, Convex untouched), `:46-70` (missing/wrong/mismatched/wrong-URL/forged-YES → empty 401, no Convex call), `:72-88` (legacy `?key=` without canonical signature → 401) | PASS locally (EC-34) |
| Consent text ends ` Reply STOP to opt out` | `lib/sms.ts:63` `SMS_OPTOUT_SUFFIX`, used at `:72` (invite), `:81` (opt-in confirmation), `:88` (plan PDF); `lib/sms.test.ts:130,183,218` (invite/plan end with suffix), `:240-241,255` (exact opt-in copy with suffix) | PASS locally |
| Server-side secret by name only; no phone/message logged | `lib/sms.ts:118-124` `smsConfig()` reads `TWILIO_ACCOUNT_SID`/`TWILIO_AUTH_TOKEN`/`TWILIO_FROM` by name; `app/api/sms/inbound/route.ts:85,91` logs carry no number/text; `app/api/sms/inbound/route.test.ts:257-272` (never logs number/text) | PASS locally |
| STOP honoured with valid signature (mocked) | `app/api/sms/inbound/route.ts:61-62,78-80`; `app/api/sms/inbound/route.test.ts:90-104` (STOP via `OptOutType` and body records `sms:recordStop`; "please stop now" ignored) | PASS locally (EC-39) |

Command (targeted, mocked; full gates run by orchestrator at wave end):

```
PATH="$HOME/.local/node24/bin:$PATH" npx vitest run app/api/sms/inbound/route.test.ts lib/sms.test.ts lib/meetings-optin.test.ts
→ Test Files 3 passed (3), Tests 73 passed (73), exit 0
```

Live remainder — **blocked, not complete**:

- SMS-01: dedicated AU mobile as `TWILIO_FROM` + three `TWILIO_*` names in Vercel Production — owner sets (Names only in any record).
- SMS-02: Twilio inbound webhook `POST https://www.spectrumweb.co/api/sms/inbound` (no key) — owner registers; route behaviour above is locally verified only.
- SMS-03: redeploy (owner action), `vercel env ls production` re-check, then real-phone double opt-in (one confirmation, YES, exactly one meeting-link text) recorded in `aimee-39-SMS-PROOF.md` per plan 02.
- **Resume:** `/gsd-verify-work 39`
