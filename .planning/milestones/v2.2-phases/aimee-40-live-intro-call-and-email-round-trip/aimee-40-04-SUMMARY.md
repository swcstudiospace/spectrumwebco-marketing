---
phase: aimee-40-live-intro-call-and-email-round-trip
plan: aimee-40-04
status: complete
gap_fix_ids: [WR-01, WR-04, WR-05]
requirements: [CALL-05]
---

# Phase aimee-40 Plan 04: Voice create/lookup classification and expiry gate (WR-01, WR-04, WR-05)

Gap-closure for the three voice-path review WARNINGs: stale-card consent can no longer
spend Tavus allocation, create 429/402 are typed and peer-safe, and deterministic
lookup failures release loudly instead of wedging behind `voiceUncertainAt`.

## Changes

- **WR-04 (Task 1):** `convex/voice.ts` exports `VOICE_EXPIRED_GRACE_MS` (10 min) and
  the `Claim` type gains an `expired` state. `claimVoice` returns `expired` after the
  `missing`/`open` checks and before the pending/claim writes when
  `endsAt + grace < now`, never writing `voiceClaimedAt`. `startVoice` returns
  `{ ok: false, reason: "expired" }` before computing seconds or touching Tavus.
  The 600s `maxSeconds` floor is unchanged for live/in-grace meetings.
  `SAY.voiceExpired` (audio-only, meeting ended, no phone/time promise) is mapped in
  `app/api/tavus/tools/voice-followup/route.ts` ahead of the generic `missing` branch;
  the `missing` branch itself is retained.
- **WR-01 (Task 2):** `startVoice` classifies create errors by status token before the
  optional provider-detail colon. Create 429 keeps the lease, leaves
  `voiceUncertainAt` unset, and rethrows typed `tavus_rate_limited`. Create 402
  releases the claim (compare-and-clear) with a loud billing log carrying only the
  typed code, and rethrows typed `tavus_billing`. Timeout-create uncertain and other
  4xx definitive release are unchanged. `loadTool` forwards only the two allowlisted
  typed codes (exact token, `timedOut` and name-only log behavior unchanged).
  `SAY.voiceRateLimited` (brief busy retry, audio-only, no time promise) is spoken for
  rate-limited attempts; billing keeps the generic `SAY.voiceFailed`.
- **WR-05 (Task 3):** Lookup-phase split only. `tavus_lookup_401`, `tavus_lookup_403`
  and `tavus_lookup_no_url` are definitive: compare-and-clear release, loud lookup log
  carrying only the lookup code, original error rethrown. Timeout, truncated, 429,
  5xx and transport lookup failures stay uncertain exactly as before (existing 500
  test still passes).

## Single-source note

The two typed code strings are exported as `TAVUS_RATE_LIMITED` / `TAVUS_BILLING`
from `convex/lib/draft.ts` (already jointly imported by the Convex action side and the
Next tool routes), avoiding a second definition and avoiding a heavy
`convex/voice.ts` import in `lib/tavus-tool-body.ts`. `convex/voice.ts` imports them
from `./lib/draft`; `loadTool` and the route import them from `@/convex/lib/draft`.
It never carries provider detail, meeting fields, or PII.

## Verification (actual outcomes)

- `npx vitest run convex/voice.test.ts app/api/tavus/tools/voice-followup/route.test.ts
  lib/tavus-tool-body.test.ts` — **117/117 passed** (3 files).
  New pins: expired seed asserts zero POST creates and no claim/uncertain write;
  429 asserts claim kept + uncertain unset; 402 asserts claim cleared + typed code;
  definitive lookup 401/403/no-url assert claim cleared, uncertain unset, no create
  in that attempt, and next attempt not `pending`; 500 lookup stays uncertain.
  `loadTool` allowlist pins pass-through of both typed codes and provider-detail
  absence in return and log. Route pins expired/rate-limited/billing say mapping.
- `npx tsc --noEmit` — clean on all 7 plan files. One unrelated pre-existing error in
  `lib/sms.test.ts` (not a plan file; untouched) remains.

No live call, no Tavus request, no booking, no email; zero allocation spent.
Owner-gated residuals (allocation spend decision, two-email A/B, one live session,
inbox checks) remain per D-01/D-02/D-04 and resume with `/gsd-verify-work 40`.
