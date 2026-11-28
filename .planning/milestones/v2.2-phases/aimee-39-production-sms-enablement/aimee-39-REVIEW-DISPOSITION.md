---
phase: aimee-39-production-sms-enablement
reviewed: 2026-11-26
source: aimee-39-REVIEW.md
findings:
  critical: 0
  warning: 3
  info: 3
  total: 6
status: issues_found
---

# Phase 39: Review Disposition

Disposition for the fresh HEAD review in `aimee-39-REVIEW.md`
(HEAD `7976e0c`, 2026-11-26). Every finding defaults to **open**; nothing
here is fixed, accepted, or closed by this artifact. All dispositions are
code findings unless the row says otherwise. Nothing in this artifact marks
SMS-01, SMS-02, or SMS-03 satisfied; the owner-live legs below remain
`human_needed` / `gaps_found` exactly as recorded, and no code evidence in
the review converts them into passes.

**Stub-patch statement:** none of the owner-live legs is discharged by a
stub patch. No stub exists in the reviewed surface and none is claimed; each
leg is recorded below as an open live gap only.

## Code findings

| ID | Severity | Title | Disposition | Owner / next step |
|----|----------|-------|-------------|-------------------|
| WR-01 | warning | Signature bound to the configured canonical URL, not the request URL | open | Owner: `app/api/sms/inbound/route.ts` maintainer — validate against the request URL, or add a boot-time `smsInboundUrl()` vs dashboard-URL check plus a distinct wrong-URL log |
| WR-02 | warning | Quiet-hours edge duplicated as magic numbers in the Convex sweep | open | Owner: `convex/meetings.ts` maintainer — import `SMS_QUIET_START_HOUR` / `SMS_QUIET_END_HOUR` at line 945 |
| WR-03 | warning | Per-call text budget does not count the invite it claims to cover | open | Owner: define where the invite consumes the `SMS_MAX_PER_CALL` budget, or correct the `convex/lib/sms.ts` comment to state the invite exclusion and its real bound |
| IN-01 | info | Unreachable condition in the Convex dispatch | open | Optional tidy: `app/api/sms/inbound/route.ts:78` — drop the dead `code === null` arm |
| IN-02 | info | No dedicated signature validator — "validator" is a naming overclaim | open | Optional: rename claims to signer + inline validation, or extract a pure `validateTwilioSignature` helper |
| IN-03 | info | `OptOutType` accepted in exactly one value | open | Owner verification: confirm the live Twilio `OptOutType` value set; widen if others exist (see gap table) |

## Owner-live gaps (review gaps — not code defects, never waived)

These legs need a real Twilio number, a real phone, or provider-side
confirmation. No live check was attempted by this review, and no leg is
closed by anything in it.

| # | Leg | Evidence at HEAD | Status | What closes it |
|---|-----|------------------|--------|----------------|
| L1 | Dedicated Australian mobile as `TWILIO_FROM` + `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` in Vercel Production | `aimee-39-STARTING-POINT.md` (2026-10-21): all three names absent. No newer production record exists in the phase dir. Code reads them (`lib/sms.ts:118-124`, `app/api/auth/sms-hook/route.ts:76`). | gaps_found | Owner sets the three names as Secret and reports names only; agent re-checks `vercel env ls production` |
| L2 | `GROUP_SUBSCRIPTION` | No code or planning referent at HEAD (grep over `lib/`, `app/`, `convex/`, `.planning/` finds zero hits). Cannot be evidenced; not inferred. | human_needed | Owner confirms what `GROUP_SUBSCRIPTION` denotes (provider feature vs requirement id) before any verification can be recorded |
| L3 | Live delivery — real-phone double opt-in (SMS-03), proof in `aimee-39-SMS-PROOF.md` | `aimee-39-SMS-PROOF.md` does not exist; `aimee-39-02-SUMMARY.md` was never produced; `VERIFICATION.md` (2026-10-31) records 0/3 truths and is itself stale | gaps_found | Owner redeploys, agent re-checks names, owner runs the real-phone double opt-in and reports masked arrivals (plan `aimee-39-02`) |
| L4 | Inbound webhook registration (`POST https://www.spectrumweb.co/api/sms/inbound`, no key) + a real signed reply | Route is code-correct (REVIEW §Summary) but no Twilio-side registration is recorded anywhere in the phase dir | human_needed | Owner registers the webhook on the Twilio number and replies from a real phone; the signed-round-trip is then observable |
| L5 | Noise-verification at `6f96b72` | Commit `6f96b72` (2026-11-04) is `docs(auth): correct the hook code length…` — a docs-only commit. "Noise-verification" has no referent in phase-39 code or planning docs. | human_needed | Owner states what "noise-verification" denotes and which observable it guards; no verdict can be recorded until then |
| L6 | `OptOutType` value set (behind IN-03) | Code accepts exactly `"STOP"` (`app/api/sms/inbound/route.ts:62`); the live Twilio value set was not verified in this review | human_needed | Owner confirms actual `OptOutType` values from the provider dashboard |

## Payload-term mapping (what was traced, what has no referent)

| Payload term | Referent used | Result |
|--------------|---------------|--------|
| Inbound signature path (X-Twilio-Signature via dedicated validator) | `twilioSignature` + inline check | Traced; correct. No separate validator module exists (IN-02). |
| Stop-word + reply matching | `isStopMessage` + `yesCode` + STOP-wins | Traced; correct. |
| Quiet-hours boundary | `SMS_QUIET_*` + `smsQuietHours` + `nextSmsWindow` | Traced; correct at 08:00/20:00. One divergence (WR-02). |
| RS-10 | — | No referent at HEAD. Not evidenced, not invented. |
| Queue-limiter | `SMS_MAX_PER_CALL` + `OPTIN_*` limiters | Traced; budget-vs-claim gap (WR-03). |
| Voice-classifier | `findMeetingByConversation` channel router | Traced; no phase-39 defect found. |

## Evidence caveats

- `aimee-39-VERIFICATION.md` does not describe HEAD (it predates `7976e0c`
  and `6f96b72`); it was used only to confirm the live remainder was already
  recorded as gaps, never as proof of current behavior.
- Tests were read, not run. The SUMMARY's `73 passed` claim is neither
  confirmed nor refuted by this review; the orchestrator's wave gates own
  execution.
- "Two SUMMARYs" in the brief: only `aimee-39-01-SUMMARY.md` exists, so the
  review's SUMMARY-evidence check covers that file; the missing second
  SUMMARY is itself an evidence gap for whoever closes SMS-03 (plan 02
  produces `aimee-39-02-SUMMARY.md`, which has never run).
