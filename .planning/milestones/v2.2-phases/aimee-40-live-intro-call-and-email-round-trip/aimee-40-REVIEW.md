---
phase: aimee-40-live-intro-call-and-email-round-trip
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 10
files_reviewed_list:
  - app/api/meetings/route.ts
  - app/api/meetings/notify/route.ts
  - app/api/meetings/route.test.ts
  - lib/convex/server.ts
  - lib/tavus-tool-body.ts
  - app/api/tavus/tools/voice-followup/route.ts
  - app/api/voice/outbound/route.ts
  - lib/meetings.ts
  - convex/voice.ts
  - convex/lib/tavus.ts
  - convex/draft.ts
  - convex/lib/conversation.ts
  - convex/meetings.ts
findings:
  critical: 0
  warning: 5
  info: 3
  total: 8
status: issues_found
---

# Phase 40: Code Review Report

**Reviewed:** 2026-11-26
**Depth:** deep (per-file checks + cross-file call-chain / error-propagation tracing)
**Files Reviewed:** 13
**HEAD:** 7976e0c
**Status:** issues_found (warnings only; no BLOCKERs)
**Live verdict (unchanged):** gaps_found / human_needed — the(owner live session SC1–SC5, allocation spend, second email) remains the only path to pass and was not run

## Summary

Fresh adversarial review at HEAD 7976e0c of the code the phase-40 SUMMARYs point at. The local (mocked) claims verify against the code: the strict `convexCall` 503 path with instanceof-based hop logging exists on the `/book` leg (app/api/meetings/route.ts:103-114, tests pinned at route.test.ts:635/652); the PDF leg is claim→confirm→conditionally-release with `sent_unconfirmed` ambiguity protection (lib/meetings.ts:183-263, convex/meetings.ts:720-773); DraftConversation identity resolves across meet/voice/phone channels (convex/lib/conversation.ts:6-21); bounded dial is a durable claim + definite-refusal + settle (app/api/voice/outbound/route.ts:20-60); wake-word/no-deadlock is the SMS hold-to-next-window (convex/voice.ts schedulePlanSms/nextSmsWindow); brand lock is AGENT/BRAND throughout callContext/greeting; bounded joins come from TAVUS_REQUEST_MS (30s), VOICE_LEASE_MS (90s), participant timeouts and max_call_duration.

What does **not** verify: 402/429 classification exists only on the Twilio (outbound) side — the Tavus voice room path has no classification at all and treats a 429 rate-limit as a definitive failure. Three logging/observability inconsistencies remain on the same error-identity rule the SUMMARY says is load-bearing. The live criteria (SC1–SC5, CALL-02..07, MAIL-01..03) are still human_needed: no booking, call or email has been run, and the owner allocation decision + two-email setup (D-02) are untouched by this review.

## Critical Issues

_None. No BLOCKERs: no injection, auth bypass, data loss, or crash path found in the reviewed call chains._

## Warnings

### WR-01: No 402/429 classification on the Tavus voice-room path (brief-required realization missing)

**File:** `convex/lib/tavus.ts:284-289`, `convex/voice.ts:177-184`
**Issue:** `startConsentedVoice` throws `tavus_429` / `tavus_402` / `tavus_500` for any non-OK Tavus response. The `startVoice` catch classifies exactly two cases — lookup-phase failure and `tavus_timeout` — as ambiguous (keep lease, mark uncertain). Every other Tavus error, including 429 (rate limit: room never created, retry is safe and expected) and 402 (billing exhausted: room never created, retry is pointless), is treated as a **definitive** failure: the lease is released and the error rethrown. Consequences: (a) a 429 tells the caller "voice failed" and invites an immediate retry that hammers a rate-limited account; (b) a 402 burns no room but produces a misleading peer-facing failure instead of an owner-facing billing signal; (c) the claim surface in the brief ("402/429 classification") is real only for Twilio (`DEFINITE_REFUSAL`, app/api/voice/outbound/route.ts:22) and absent for Tavus. This does not spend allocation (429/402 create no room), so it is graded WARNING, not BLOCKER.
**Fix:** Classify Tavus create errors in `startVoice` before the definitive branch: `tavus_429` → keep the lease (like the timeout path, but do not write `voiceUncertainAt` since no room exists) and rethrow a typed `tavus_rate_limited` so `loadTool` (lib/tavus-tool-body.ts:84) surfaces "try again in a moment" rather than `voiceFailed`; `tavus_402` → release the lease but rethrow a typed `tavus_billing` and log `{hop:"voice", error:"tavus_billing"}` so the owner billing item is visible. Keep the definitive branch only for 4xx other than 429.

### WR-02: The EC-19 error-name rule is not applied on the slots and sms-optin legs

**File:** `app/api/meetings/route.ts:72` (slots catch) and `app/api/meetings/route.ts:185-189` (sms-optin catch)
**Issue:** Both catches log `err.name` ("Error"), but `ConvexUnavailable` never sets `Error.name` (lib/convex/server.ts:50-54), so a Convex-offline failure on these two legs is indistinguishable in logs from a generic Error. The SUMMARY itself calls the instanceof mapping "load-bearing" and its EC-19 evidence pins `{hop:"convex", error:"ConvexUnavailable"}` only for the book leg (route.test.ts:635); the slots leg pins the lossy shape at route.test.ts:297 (`error: "Error"`). Ops cannot tell a Convex outage from a random throw on the two legs most likely to hit it (slots is the pre-book gate).
**Fix:** Export a `convexErrorName(err)` helper from lib/convex/server.ts (`err instanceof ConvexTimeout ? "ConvexTimeout" : err instanceof ConvexUnavailable ? "ConvexUnavailable" : err instanceof Error ? err.name : "Unknown"`) and use it in all three catches (slots, book, sms-optin). Update route.test.ts:297 to expect `"ConvexUnavailable"`.

### WR-03: `bookingStatus` failure returns 503 silently (no hop log)

**File:** `app/api/meetings/route.ts:61`
**Issue:** `bookingStatus()` runs `runMutation`, which swallows failures into `null` (lib/convex/server.ts:32-44), so `!status.db` covers both "Convex unconfigured" and "Convex query failed". That 503 is returned with no diagnostic line, while the adjacent `openSlots`/`convexCall` 503s both log `{hop:"convex", ...}`. A Convex outage therefore produces exactly one log class on the book leg and silence on the status leg — the failure that blocks every booking is the least observable.
**Fix:** Log the status leg with the same shape: `console.error("meetings booking status unavailable", { hop: "convex", error: "ConvexUnavailable" })` before the 503 return, or have `bookingStatus` return the error name. Add the assertion to route.test.ts alongside the existing `:335-343` db:false case.

### WR-04: `maxSeconds` floor of 600s starts a 10-minute voice room for meetings at/after their end

**File:** `convex/voice.ts:132-135`
**Issue:** `maxSeconds` clamps to minimum 600s. For a meeting whose `endsAt` is in the past (stale card link clicked after the call, or a slow in-call consent), the room duration is still 10 minutes and `voiceStartsAt` is now — i.e. a room that outlives its meeting by up to 10 minutes of metered Tavus time. SC3's consent gate ("only an aloud agreement opens it") is enforced, but nothing enforces the meeting still being live, so a stray click on an old card URL spends allocation.
**Fix:** Return `0`/throw when `Date.now() > meeting.endsAt + grace` (e.g. 10 min) and short-circuit `startVoice` to `{ ok: false, reason: "expired" }` before claiming; clamp the floor to the remaining meeting window: `Math.min(600, ...)` for the minimum only when the meeting is still live.

### WR-05: Persistent Tavus lookup failures wedge every later voice attempt behind `voiceUncertainAt`

**File:** `convex/voice.ts:155-184` (phase flag + catch), `convex/lib/tavus.ts:222-230` (`tavus_lookup_truncated` / `tavus_lookup_${status}`)
**Issue:** Any lookup-phase failure (`tavus_lookup_401` for a rotated API key, `tavus_lookup_truncated` for >1000 active conversations, timeouts) sets `voiceUncertainAt`, which is cleared only by a successful `saveVoice` (convex/voice.ts:117-119). Every subsequent `startVoice` therefore re-enters the broken lookup path and never reaches `startConsentedVoice`, while the user is told "on its way" within each 90s lease. The deadlock is bounded in time per attempt but unbounded in count — a deterministic 401 makes the feature permanently inert with a success-shaped message. There is no backoff, no owner alert, and no fallback create after a definitive lookup failure.
**Fix:** Distinguish lookup error classes: definitive auth/shape failures (`tavus_lookup_401/403`, `tavus_lookup_no_url`) should release the claim like create failures and log `{hop:"voice-lookup", error}` loudly, so the owner learns the key is wrong; only transport/timeout/truncation should mark uncertain. Alternatively cap uncertain retries (e.g. clear `voiceUncertainAt` and fall through to create after N failed lookups).

## Info

### IN-01: `notify` `recap` branch discards the PDF result; `{ok}` cannot reflect a PDF failure

**File:** `app/api/meetings/notify/route.ts:46-51`
**Issue:** `await sendAttendeePdf(meeting)` runs but its boolean is ignored and `{ok}` reflects only the owner recap. By design (comment at :43-45) the attendee retry path is the separate `attendee-pdf` kind, and the Convex sweep does cover the PDF leg (convex/meetings.ts:872-899), so no email is lost. But a caller of `kind:"recap"` — including the Tavus webhook — gets `ok:true` while the Build Plan PDF failed, so retry attribution lives solely in Convex sweep state, not in the response.
**Fix (optional):** Return `{ ok, pdf: sent }` on the recap branch so callers can log/attribute without changing the `{ok}` contract. No test change needed beyond an assertion.

### IN-02: 402 is absent from the Twilio definite-refusal set, so a 402 wedges the claim as pending

**File:** `app/api/voice/outbound/route.ts:22`
**Issue:** `DEFINITE_REFUSAL` covers 400/401/403/404/422/429 but not 402. A 402 from the provider (billing/usage cap) is an unrecoverable "do not retry" refusal, yet it lands in the `dial_unknown` branch, leaving the outbound claim holding `dialing` until the `outboundStillOpen` window expires. Not a wedge forever (the window does expire), but the claim blocks a corrected re-dial for that window and the peer hears the wrong reason.
**Fix (optional):** Add 402 to `DEFINITE_REFUSAL` with a comment that 402 means the account cannot dial at all.

### IN-03: `meeting needs attention` log interpolates the Convex `result.error` string

**File:** `app/api/meetings/route.ts:141`
**Issue:** Console line carries `error: result.error`, a free-form string originating in Convex/Tavus detail (`tavus_500:...` style). Unlike every other `{hop, error}` log it is not reduced to an error name, and `tavus.ts` slices provider detail to 160 chars (tavus.ts:286), which could contain meeting PII in a provider-shaped string. Low risk (server logs only, id already present) but inconsistent with the PII-safe rule the SUMMARY documents.
**Fix (optional):** Reduce to the first token or a mapped code, e.g. `result.error.slice(0, 40)` after stripping the detail, or reuse the same `tavus_${status}` prefix.

---

_Reviewed: 2026-11-26 (HEAD 7976e0c)_
_Reviewer: gsd-code-reviewer_
_Depth: deep_
