---
phase: 29-milestone-audit-gap-closure
fixed: 11
declined: 3
status: complete
---

# Phase 29: Code Review Fix Report

**Source review:** `.planning/phases/29-milestone-audit-gap-closure/29-REVIEW.md`
**Fixed:** 11 · **Declined:** 3 · **Status:** complete

One row per finding id with disposition, commit and proving test.

| id | disposition | commit | proof |
|----|-------------|--------|-------|
| CR-01 | fixed | `39393b6` | `app/api/sms/inbound/route.test.ts`: BOM + non-ASCII body signed over raw bytes accepted and records STOP; uppercase hex accepted; signature over decoded-and-re-encoded invalid-UTF-8 body rejected |
| WR-01 | fixed (same commit as CR-01, one body read) | `39393b6` | same file: multi-chunk `ReadableStream` body over the cap with no content-length → 413, Convex untouched, stream cancelled |
| WR-02 | fixed | `68f834e` | `lib/sms.test.ts`: `STOP!`, `Stop.`, `END!!` etc. true; `please stop now`, `don't stop`, `stopwatch` false |
| IN-01 | fixed | `4cbd452` | four files assert `not.toMatch(/reply stop/i)`; 92 tests pass |
| IN-02 | fixed | `277749b` | echo `toContain("{optout}")` removed from `app/api/meetings/route.test.ts`; new `lib/sms.test.ts` test posts both real builders through stubbed fetch and asserts the literal token arrives unmodified; attendee + send-resource provider-body tests assert `endsWith(SMS_OPTOUT_TOKEN)` |
| IN-03 | fixed | `41d17bc` | `convex/draft.test.ts` ledger fixture uses `sms:plan`; 17 tests pass |
| IN-04 | fixed | `4171dfc` | `sceneChecklistLine` counts from `checklist.total` (total 8 output unchanged); new non-8 total test; 19 tests pass |
| IN-06 | fixed | `bb11c37` | `lib/ming-venue.test.ts` scans `content/blog/introducing-spectrum-web-co.md` with the same table (35 tests); no historical mention exists so no scoping was needed |
| IN-07 | fixed | `308374d` | `sendPlanLinkText` logs `meeting plan sms consent lookup failed` with `{hop:"plan-sms", id}` on transport failure, stays fail-closed; new test asserts the log carries no phone digits |
| T-29-18 | fixed | `b3da1fc` | shared `withPlan` helper in `convex/draft.ts` used by `setPlan` and `chooseShape`; `convex/draft.test.ts`: cross-plan `chooseShape` drops `confirmed` and keeps beats, same-plan keeps `confirmed`; `lib/ming-build-plan-scene.test.ts`: post-switch draft yields no confirmations. Correction to 29-05-SUMMARY.md is recorded here, not edited there: any claim that `chooseShape` was already safe is superseded by this fix |
| U-2 | fixed | `c9af55e` | repeat-booking `smsOptIn` patch requires request phone normalising equal to the stored phone (local `normalizeAuMobile` in `convex/meetings.ts` — the helper lives there, not in `convex/lib/sms.ts` as the assignment suggested; same AU-mobile logic); matching phone flips both ways incl. format variants, different/missing phone leaves the stored value |
| IN-05 | declined | — | speculative: only `sent_unconfirmed` is ever written today; pinning the attendee leg now guards a future that may never come |
| U-1 | declined | — | product decision, not a code fix: no double opt-in and a rebooking can re-enable a stopped number, mitigated by booking rate limits and the provider's own unsubscribe blocking; escalated to the owner in the milestone audit |
| U-4 | declined | — | no deadline needed: the webhook's Convex call is idempotent and the provider retries |

## Verification

Targeted vitest runs after each fix (all green; counts in the commit history above).
Final full verification, all run after the last fix commit:

- `npx tsc --noEmit --incremental false`: exit 0, zero errors
- `npm run lint`: 0 errors, 4 warnings (all pre-existing unused eslint-disable directives in untracked `convex/_generated/` files, untouched)
- full `npm test`: 74 files, 1021 tests, all passed
- `npx esbuild --bundle --platform=browser` on changed convex files: `convex/draft.ts` and `convex/meetings.ts` bundle clean with zero `Could not resolve` errors; `convex/draft.test.ts` and `convex/meetings.test.ts` report only the pre-existing `node:async_hooks` harness note from the `convex-test` package (identical on untouched `convex/sms.test.ts`), no `Could not resolve` failures
- `npm run build`: exit 0

_Fixer: Phase29Fixer_
