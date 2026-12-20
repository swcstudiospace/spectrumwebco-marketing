---
phase: 29-milestone-audit-gap-closure
plan: 29-02
subsystem: api
tags: [sms, webhook, opt-out, nextjs-route, vitest]

# Dependency graph
requires:
  - phase: 29-milestone-audit-gap-closure
    provides: D-02 decision text and PATTERNS route skeleton (tavus-webhook and capture-beat analogs)
provides:
  - Authenticated POST /api/sms/inbound recording STOP via sms:recordStop
  - Final env name SMS_INBOUND_SECRET and inbound webhook URL shape for plan 29-07
affects: [29-07-docs-env-hygiene, sms-consent, milestone-closeout]

# Actuals (#2632)
actuals:
  tokens: 2037
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns: [key-or-header secret gate with sameKey constant-time compare, read-body byte measurement for oversize, hop-only error logging]

key-files:
  created: [app/api/sms/inbound/route.ts, app/api/sms/inbound/route.test.ts]
  modified: []

key-decisions:
  - "D-02: keyOk reads SMS_INBOUND_SECRET per request and fails closed when unset"
  - "D-02: auth runs before the 8 KiB body measurement so unauthenticated oversize is still an empty 401"

patterns-established:
  - "Inbound provider webhooks authenticate with a key query or header via sameKey, never triple-equals"
  - "Oversize protection measures Buffer.byteLength of the read body; content-length is a pre-check optimisation only"

requirements-completed: [GAP-02]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "POST /api/sms/inbound records STOP for unsubscribe events and inbound STOP words, ignores everything else, 401s on bad key, never logs the number"
    requirement: "GAP-02"
    verification:
      - kind: unit
        ref: "app/api/sms/inbound/route.test.ts (9 tests: key gate, unsubscribe, header key, STOP words, ignores, bad JSON, oversize, Convex failure, sender fallback, log silence)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Registering the webhook URL in the Mobile Message dashboard and provisioning SMS_INBOUND_SECRET are unrun operator steps"
    verification: []
    human_judgment: true
    rationale: "Provider dashboard action and production env provisioning cannot be automated from the repo"

# Metrics
duration: 12min
completed: 2026-10-12
status: complete
---

# Phase 29 Plan 02: Inbound STOP Webhook Summary

**Authenticated POST /api/sms/inbound that records STOP for provider unsubscribe events and inbound STOP words via sms:recordStop, with a fail-closed key gate and hop-only logging**

## Performance

- **Duration:** 12 min
- **Started:** 2026-10-12T05:36:00Z
- **Completed:** 2026-10-12T05:48:00Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- New `POST /api/sms/inbound` (nodejs runtime, force-dynamic) wired to `sms:recordStop` with the AU-normalised sender
- Key gate (`?key=` or `x-sms-key` via `sameKey`) fails closed: missing, wrong or unset `SMS_INBOUND_SECRET` answers empty 401 without touching Convex
- 8 KiB oversize cap measured on the read body (413 only after a valid key); bad JSON, non-STOP inbound and unparseable numbers acknowledged 200 and ignored; Convex failure still answers 200 with a fixed `{ hop: "convex" }` log
- 9-test vitest suite green; tsc zero errors; lint zero errors; full suite 72 files / 994 tests green

## Task Commits

Each task was committed atomically:

1. **Task 1: Tracer: authenticated unsubscribe event recorded end to end** - `d2c8ff1` (feat)
2. **Task 2: Expansion: STOP words, oversize, Convex failure, and log-silence cases** - `67736f7` (test)
3. **Task 3: Closing verification for the new route** - verification only, no code change (tsc, lint, full suite all green on the task-2 tree)

**Plan metadata:** docs commit for this SUMMARY (see below)

## Files Created/Modified

- `app/api/sms/inbound/route.ts` - Authenticated inbound webhook: key gate, 8 KiB cap, type gate (unsubscribe / inbound+isStopMessage), auMobile sender with `to` fallback, `sms:recordStop` via convexCall, hop-only error logging
- `app/api/sms/inbound/route.test.ts` - 9 cases: key gate (missing/wrong/unset), unsubscribe records, header-key acceptance, inbound STOP records, stop-phrase ignored, bad JSON ignored, oversize 413/401, Convex failure still 200, sender fallback, log-silence assertion

## Decisions Made

- D-02 (cited): `keyOk` reads `SMS_INBOUND_SECRET` per request and returns false when empty, so an unset secret 401s every request (sameKey already returns false for an empty expected key; the explicit early return makes the fail-closed intent obvious)
- D-02 (cited): auth runs before any body measurement, per trap T15, so an unauthenticated oversize request is still an empty 401 rather than leaking the size policy
- Followed the PATTERNS section-1 skeleton exactly, including the `ack` helper (one shared 200 shape across five return points) and existing-only imports (`isStopMessage` from `@/lib/sms`, `auMobile` from `@/lib/phone`, `sameKey` from `@/lib/tavus`, `convexCall` from `@/lib/convex/server`, `toolSecret`/`unauthorised` from `@/lib/tavus-tool-body`); never imported `lib/meetings`

## Final env names and inbound URL shape (for plan 29-07)

- New env name consumed by this plan: `SMS_INBOUND_SECRET` (fail-closed when unset; provisioning itself is an unrun operator step)
- Related existing names touched by this route: `SITE_SERVER_SECRET` (via `toolSecret()` for the `sms:recordStop` call)
- Inbound webhook URL shape for MEETINGS-SETUP.md: `https://<site>/api/sms/inbound?key=<SMS_INBOUND_SECRET>` (the `x-sms-key` header is accepted as an equivalent)
- Provider event fields consumed: `type` (`unsubscribe` records STOP; `inbound` records STOP only when `isStopMessage(message)` is true), `sender` (normalised with `auMobile`, falling back to `to`), `message`

## Cross-plan needs

None

## Sibling-owned failures

None - targeted test, tsc, lint and the full suite all passed on the final tree with no sibling-file failures.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- Expansion-test edit initially inserted the new `it` blocks before the `describe` opener (wrong anchor line), leaving a duplicate `describe` line and a paren typo in the oversize assertion; fixed with two follow-up edits and the suite passes 9/9. No plan impact.

## User Setup Required

None - no external service configuration required by this plan. (Operator follow-ups — choosing a dedicated number or opt-out link, setting `SMS_INBOUND_SECRET`, registering the webhook URL — are documented by plan 29-07.)

## Next Phase Readiness

- D-02 holds on the new files; the opt-out promise is real once 29-07 documents provisioning and the operator completes it
- No blockers; no new dependencies; no convex or script changes

---
*Phase: 29-milestone-audit-gap-closure*
*Completed: 2026-10-12*
