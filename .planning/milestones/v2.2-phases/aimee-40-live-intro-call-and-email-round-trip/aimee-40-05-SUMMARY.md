# Phase 40 Plan 05: Booking-leg error-name consistency (WR-02, WR-03) and Twilio 402 refusal (IN-02)

**Status:** complete
**Refs:** SPE-38514 n3
**Tests:** `npx vitest run lib/convex/server.test.ts app/api/meetings/route.test.ts app/api/voice/outbound/route.test.ts` — 3 files, 136 tests, all passing. `npx tsc --noEmit` reports only pre-existing errors in untouched files (`app/api/sms/inbound/route.ts`, `convex/voice.ts`, `lib/sms.test.ts`); none in the six files of this plan.

## What changed

- **WR-02 — `convexErrorName` on all three booking legs.** Exported `convexErrorName(err)` from `lib/convex/server.ts` (instanceof `ConvexTimeout` → `"ConvexTimeout"`, instanceof `ConvexUnavailable` → `"ConvexUnavailable"` — instanceof is authoritative because `ConvexUnavailable` never sets `Error.name`, plain `Error` → `err.name`, non-`Error` → `"Unknown"`). The slots catch, book-leg catch, and sms-optin catch in `app/api/meetings/route.ts` now all use it, keeping the 503/500 mapping, hop/id fields, and name-only no-PII rule unchanged. Unit tests through the real module (`lib/convex/server.test.ts`: timeout, unavailable, plain Error, non-Error). The route test mock exports the same helper built from the mocked classes, so tests pin the real mapping. The slots-failure test now rejects with `ConvexUnavailable` and expects the unavailable name; the sms-optin failure test now rejects with `ConvexUnavailable` and asserts the helper-produced name in the log; the plain-`Error` book-leg 500 test still expects the generic name.
- **WR-03 — hop log on the `bookingStatus` db:false 503.** The previously silent 503 now logs `console.error("meetings booking status unavailable", { hop: "convex", error: "ConvexUnavailable" })` before returning, matching the adjacent 503s' shape. The existing db:false test now spies on `console.error` and asserts that line, plus that the serialized log carries no request email/phone value. Status, body, and zero side effects unchanged.
- **IN-02 — Twilio 402 in `DEFINITE_REFUSAL`.** Added 402 with a comment naming it a billing/usage-cap do-not-retry refusal that must release the claim. The parameterized refusal test (`it.each`) now includes 402 and asserts settle-as-`definitely_failed` with reason `dial`; the undocumented-status pending test is unchanged.

## Files

- `lib/convex/server.ts`, `lib/convex/server.test.ts`
- `app/api/meetings/route.ts`, `app/api/meetings/route.test.ts`
- `app/api/voice/outbound/route.ts`, `app/api/voice/outbound/route.test.ts`

## Deviations

None — plan executed exactly as written. Response contracts, status mapping, mail/opt-in effects, and claim/settle behavior are unchanged; zero allocation spent.
