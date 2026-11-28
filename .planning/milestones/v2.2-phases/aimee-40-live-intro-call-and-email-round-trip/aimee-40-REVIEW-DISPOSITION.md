# Phase 40: Review Disposition

**Review:** `.planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-REVIEW.md` (HEAD 7976e0c, depth deep)
**Overall:** **issues_found — WARNINGs only, 0 BLOCKERs.** Local code evidence for the SUMMARY claims verified at source; see rows below.

## Disposition rows

| ID | Severity | Finding (short) | Disposition | Rationale / next step |
|---|---|---|---|---|
| WR-01 | WARNING | No 402/429 classification on the Tavus voice path (only Twilio-side) | **fix (planner-owned)** | Real gap vs the brief's "402/429 classification" claim. Behavior is safe (no room = no spend) but the message is wrong on 429/402. Create a gap task: typed create-error classification in `startVoice` (`tavus_429` keep-lease + typed rethrow; `tavus_402` release + loud billing log). Not a blocker to shippability of the rest of phase 40. |
| WR-02 | WARNING | Slots + sms-optin legs log `"Error"` instead of `ConvexUnavailable` (EC-19 name rule not applied) | **fix (planner-owned)** | The SUMMARY's load-bearing instanceof rule holds on the book leg only (route.test.ts:635) and is pinned lossy on the slots leg (route.test.ts:297). Export `convexErrorName` from lib/convex/server.ts, use in all three catches, update the one test. One-file, low-risk. |
| WR-03 | WARNING | `bookingStatus` db:false 503 returns silently (no hop log) | **fix (planner-owned)** | The most blocking 503 has no diagnostic line. Add the same `{hop:"convex"}` log and pin it in the existing db:false test (route.test.ts:335-343). |
| WR-04 | WARNING | `maxSeconds` 600s floor opens a 10-minute room for ended meetings (allocation spend) | **fix (planner-owned, pre-live)** | Stray consent on a stale card spends Tavus minutes. Gate `startVoice` on meeting liveness (`expired` short-circuit before claim). Must be fixed **before** the live run burns allocation; not a blocker for the code-only criteria. |
| WR-05 | WARNING | Persistent lookup failures wedge voice behind `voiceUncertainAt` with success-shaped messaging | **fix (planner-owned)** | Deterministic 401 makes the feature inert and unreported. Split lookup error classes (definitive → release + loud log; transport/truncation → uncertain) or cap uncertain retries. Same gap-task family as WR-01 (the error-classification work covers both). |
| IN-01 | INFO | `notify` recap branch ignores PDF result in `{ok}` | **accept** | Designed behavior; sweep retry covers the PDF leg (convex/meetings.ts:872-899). Optional `{ok, pdf}` attribution only. No task. |
| IN-02 | INFO | 402 absent from Twilio `DEFINITE_REFUSAL` | **fix (fold into WR-01 task)** | One-line set addition; include in the same classification gap task. |
| IN-03 | INFO | `meeting needs attention` logs free-form `result.error` | **accept** | Server-log only, 160-char-sliced upstream; PII-safe rule inconsistency only. Optional trim when touching route.ts for WR-02/WR-03. |

## SUMMARY-claim verification (code-true criteria)

| Claim | Verdict | Evidence |
|---|---|---|
| Strict `convexCall` 503 path + hop logging (book leg) | **verified** | `route.ts:103-114` instanceof mapping, `{hop:"convex", error}`, 503 for unavailable/timeout, 500 otherwise; `ConvexTimeout` never retried (`server.ts:96-104`); tests at `route.test.ts:635,652`. |
| Validation before any Convex call (EC-04) | **verified** | `route.ts:53-59` precedes `bookingStatus`/`openSlots`/`convexCall`; `route.test.ts:576-625`. Missing phone valid, malformed phone 422. |
| `emailed` flag (EC-23) | **verified** | `route.ts:156-163` + client gate; tests at `route.test.ts:683,698`. |
| PDF leg (claim → send → confirm; sent_unconfirmed never resends) | **verified** | `lib/meetings.ts:183-263`; `convex/meetings.ts:720-773` (D-07 duplicate guard). |
| DraftConversation identity | **verified** | `convex/lib/conversation.ts:6-21` (meet → voice → phone), used by `meetingForVoice` (`convex/draft.ts:239-246`). |
| Bounded dial + wake-word/no-deadlock | **verified** | Claim-before-dial + `DEFINITE_REFUSAL` + settle (outbound route); SMS hold via `nextSmsWindow`/`schedulePlanSms` with delivery-time recheck. |
| Brand lock; bounded-join windows | **verified** | `AGENT`/`BRAND` in `callContext`/`greeting`; TAVUS_REQUEST_MS 30s, VOICE_LEASE_MS 90s, participant timeouts, `max_call_duration`. |
| 402/429 classification (voice) | **NOT verified** | Exists only for Twilio. See WR-01/IN-02. |
| Live SC1–SC5 (CALL-02..07, MAIL-01..03) | **human_needed** | No booking/call/email run. VERIFICATION.md (gaps_found, 0/5) is stale on the code legs but live-true: D-02 entry prerequisites, owner allocation decision, two email addresses, and the in-call observations are all owner-side. Resume: `/gsd-verify-work 40`. |

## Status reconciliation

- `aimee-40-SUMMARY.md` local-leg criteria: PASS locally (claims hold at HEAD), modulo the 5 WARNINGs above — none voids a claimed local criterion.
- `aimee-40-VERIFICATION.md` (2026-10-31, gaps_found 0/5): partially stale on code legs, **still accurate** on live legs. This review does not change the phase status: **remains gaps_found with human_needed live remainder** (allocation spend, second email A/B setup, one live session). The WR-04 fix must land before that session so stale-card rooms cannot burn the reserved allocation.
