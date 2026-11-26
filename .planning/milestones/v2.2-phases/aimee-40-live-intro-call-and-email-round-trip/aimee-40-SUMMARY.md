# Plan aimee-40-01 — SUMMARY (in progress)

**Status:** Live runbook tasks not started (2026-11-21). Plans aimee-40-01/02/03 are owner-runbook plans; no booking, join, call or email has been run. Local Unit 3B hardening below covers only the locally observable legs (mocked; no live call, no live email).

## Live runbook (plans 01–03) — blocked, not started

All nine owner observations (CALL-02..CALL-07, MAIL-01..MAIL-03) plus the D-02 entry prerequisites remain owner-live. They run through `/gsd-verify-work 40`, which executes plans aimee-40-01/02/03 from owner-recorded evidence. See `aimee-40-VERIFICATION.md` (status `gaps_found`, 0/5 truths) for the live gaps:
- Entry prerequisites D-02 (phase 38 clean, phase 39 texts on, `HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY` names, owner addresses A/B + phone/laptop, allocation decision) — owner states before any booking.
- Live 30-minute call, in-call tools, chapter/voice legs, recap/PDF emails, memory matrix — owner session only; executor performs no live action, per CONTEXT D-01.

## Wave 3 Unit 3B local hardening — evidence (SPE-34649 / SPE-35597, 2026-11-21)

Local legs only (mocked contracts; no live call, no live email, no provider writes). `app/api/meetings/route.ts` + `/book` leg hardened per edge cases EC-04, EC-19, EC-20, EC-23. No hosting-restoration claim: Vercel `402 DEPLOYMENT_DISABLED` stays an owner/billing item.

| Criterion | Evidence (file + test) | Result |
|---|---|---|
| EC-04/REG-04: `/book` validation — missing/malformed email or missing consent → `422`, malformed body → `400`, before any Convex call | `app/api/meetings/route.ts:53-59` (validation precedes `bookingStatus`/`openSlots`/`convexCall`; `readBody` `400`/`413` at `:35-39`); `app/api/meetings/route.test.ts:576-625` (missing/malformed email, malformed phone, missing consent covered at `:501`, each `422` + `call`/`mail`/`status`/`slots` untouched); name-only validation log `{hop:"meetings-validate", error:"ValidationError"}` pinned in test | PASS locally |
| EC-04 phone leg: missing phone is valid, malformed phone → `422` | `app/api/meetings/route.ts:56` `(phone && !PHONE.test(phone))`; product contract: form labels it "Phone (optional)" (`lib/content.ts` `booking.fields.phone`; `components/booking/BookingFlow.tsx` phone input has no `required`); `app/api/meetings/route.test.ts:611-618` (no phone → `200`, `phone` absent from book args); malformed phone → `422` at `:603-609` | PASS locally (product contract preserved; see note) |
| EC-19/REG-18: Convex offline → `503` via strict `convexCall` (`ConvexUnavailable`); never `200` | `app/api/meetings/route.ts:103-114` (`instanceof`-based mapping; log `{hop:"convex", error:"ConvexUnavailable"}`); `app/api/meetings/route.test.ts:627-645` (`503`, `ok:false`, no mail, PII-free log). Offline env (`NEXT_PUBLIC_CONVEX_OFFLINE=1`) yields the same throw from `lib/convex/server.ts` `convexClient() → null`; `bookingStatus` `db:false` → `503` already pinned at `:335-343` | PASS locally |
| EC-20/REG-19: Convex deadline exceeded → `503` via `ConvexTimeout`, never retried | `app/api/meetings/route.ts:103-114`; `app/api/meetings/route.test.ts:647-660` (`503`, log `{hop:"convex", error:"ConvexTimeout"}`). Deadline is `BOOK_DEADLINE_MS` (`2 × TAVUS_REQUEST_MS + 10s`) per the Start-now lookup+create contract; the timeout error identity is unchanged | PASS locally |
| EC-19/20 log safety: PII-safe `{hop, error-name}` only; no message leak | Name-only logs in `app/api/meetings/route.ts` (validation, slots, book, mail, sms-optin); tests assert logs contain neither email nor phone and (500 path) not the provider message (`app/api/meetings/route.test.ts:620-623,638-639,672-673,687-688`) | PASS locally |
| EC-23/REG-22: mail-leg failure never claims "email sent"; meeting persists | Route: `emailed: Boolean(mailed[1])` (visitor leg) on the `200` reply (`app/api/meetings/route.ts:164-170,197-204`); log `{hop:"mail", error:"MailSendFailed"}` name-only; server `message` carries no email-sent wording, test-pinned (`app/api/meetings/route.test.ts:662-700`). Client: `components/booking/BookingFlow.tsx` gates the "We've emailed..." copy on `result.emailed` (absent flag defaults to sent, backward compatible); failure shows "Your booking is confirmed. We couldn't email your invitation — use the link below to join." with the join link retained | PASS locally |
| `emailed` wire flag present on success | `app/api/meetings/route.ts:202`; `app/api/meetings/route.test.ts:683` (`emailed:false`) and `:698` (`emailed:true`); client parser at `components/booking/BookingFlow.tsx:26-28` | PASS locally |

Command (targeted, mocked; full gates run by orchestrator at wave end):

```
PATH="$HOME/.local/node24/bin:$PATH" npx vitest run app/api/meetings/route.test.ts components/booking/BookingFlow.dom.test.tsx
→ Test Files 2 passed (2), Tests 58 passed (58), exit 0
```

Notes:
- The `instanceof`-based error-name mapping (`app/api/meetings/route.ts:108-112`) is load-bearing: the `ConvexUnavailable` class does not set `Error.name`, so `err.name` alone would log `"Error"` for the offline path. Pinned indirectly by the EC-19 log assertion.
- The slots-failure log (`app/api/meetings/route.ts:72`) and the sms-optin log (`:185-189`) were hardened from `err.message` to the error name in the same pass (same PII-safe rule); the pre-existing slots test expectation was updated to match. EC-19's expected `{hop:"convex", error:"ConvexUnavailable"}` shape is preserved.
- Main authorized the one-line `BookingFlow` copy gate as part of the `/book` leg (file otherwise outside the Unit 3B target list); it is disjoint from Unit 3A (SMS) and Unit 3D (newsletter) files. No other `BookingFlow` behavior changed.

Live remainder — **blocked, not complete**:

- SC1 (booking + invitation + greeting + draft + price refusal + camera-error): owner live session, `/book` scheduled + Start now with email A; entry D-02 gate first (plans 01).
- SC2 (mid-call `swc_*` tools, draft card, "You confirmed"): owner live session (plan 02).
- SC3 (chapter stage + PiP, consented voice room, no dialled phone): owner live session (plan 02).
- SC4 (transcript + recap fields; recap/BSPDF/blind-copy emails exactly once): owner + read-only row checks (plan 03).
- SC5 (same-email recall / different-email silence): Hindsight env names (`HINDSIGHT_API_URL`, `HINDSIGHT_API_KEY`) owner-supplied first, else CALL-07 recorded as gap; owner call 2 + control (plan 03).
- **Resume:** `/gsd-verify-work 40`
