---
phase: aimee-37.1-memory-identity-verification
plan: 2
subsystem: memory-identity-verification
tags: [nextjs, email-key-handoff, telemetry, booking-route, fragment, vitest, vercel-analytics]
requires: [aimee-37.1-01]
provides:
  - keyed visitor invitation link built from plan-01 emailCardPath with plain reply, ICS and owner mail
  - pure fragment helpers (readEmailKey, takeEmailKey, stripFragment) with a node unit suite
  - Strict-Mode-safe read-and-clear hand-off from LiveCompanionDraft through MingRoom into joinRoom
  - fragment-stripping Telemetry wrapper mounted by the root layout
affects: [aimee-37.1-03 emailed-link docs and CALL-07 grading]
actuals:
  tokens: 48000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [separate keyed/plain URL values at the producer, ref-plus-getter cross-effect hand-off, beforeSend URL redaction in a client wrapper, absence-proof fixtures carrying the secret]
key-files:
  created: [lib/meeting-link.ts, lib/meeting-link.test.ts, components/Telemetry.tsx]
  modified: [app/api/meetings/route.ts, app/api/meetings/route.test.ts, lib/meetings.ts, lib/meetings-optin.test.ts, lib/meetings-attendee.test.ts, app/api/tavus/tools/send-resource/route.test.ts, components/draft/LiveCompanionDraft.tsx, components/draft/MingRoom.tsx, app/layout.tsx]
key-decisions:
  - "visitorUrl is a second value beside cardUrl; the ICS, reply and owner mail keep the plain one and mailMeeting is untouched"
  - "Fragment helpers stay pure with no window import; the DOM side effect lives in the component mount effect"
  - "The key crosses effects as a stable getter mirrored into a ref, so the room effect still depends on token and lifecycle only"
  - "beforeSend is set through arrow wrappers so each installed event type flows into the generic stripFragment"
  - "The in-call card email stays plain per amended D-03; send-resource route and contactForResource untouched"
requirements-completed: [MEM-01, MEM-03]
coverage:
  - id: T1
    description: "Pure fragment helpers with parser, clear-helper and strip coverage"
    requirement: "MEM-01, MEM-03"
    verification:
      - kind: unit
        ref: "npx vitest run lib/meeting-link.test.ts (valid key with strip; empty/bare-hash no strip; malformed strip without return; other params untouched; missing hash mark identical; duplicated k first-value; replaceState args and no-k no-call; strip plain unchanged and keyed cut)"
        status: not-run (executor contract: orchestrator runs gates)
    human_judgment: false
  - id: T2
    description: "Single keyed visitor producer with absence proofs on every sink"
    requirement: "MEM-01, MEM-03"
    verification:
      - kind: unit
        ref: "npx vitest run app/api/meetings/route.test.ts lib/meetings-optin.test.ts lib/meetings-attendee.test.ts app/api/tavus/tools/send-resource/route.test.ts (keyed fresh/repeat visitor mail; plain reply/ICS/owner; legacy and malformed fallbacks; clean error logs; keyed fixtures with plain SMS/PDF/text assertions; in-call mails and SMS payload fragment-free)"
        status: not-run (executor contract: orchestrator runs gates)
    human_judgment: false
  - id: T3
    description: "Room hand-off and telemetry redaction with type safety"
    requirement: "MEM-01, MEM-03"
    verification:
      - kind: typecheck
        ref: "npx tsc --noEmit -p . (getter prop chain, widened joinRoomRef, Telemetry wrapper in the server layout)"
        status: not-run (executor contract: orchestrator runs gates)
    human_judgment: false
duration: 75min
completed: 2026-10-13
status: complete
---

**The emailed link is the only path to verification: one keyed visitor mail, a once-read fragment forwarded on every join, telemetry without the hash, and all 22 inventory rows proven.**

## Task 1: Fragment helpers and their node suite

- `lib/meeting-link.ts` (new): imports only `EMAIL_KEY` from `@/convex/lib/room` — no window, document or Convex server import, so the node project covers it. `readEmailKey` parses the hash minus its leading mark with `URLSearchParams`; `present` is true whenever `k` exists, `key` is the first value only when it matches the shape. `takeEmailKey` takes a minimal location/history pair, calls `replaceState(null, "", pathname + search)` only when `k` is present, and otherwise touches nothing. `stripFragment` is generic over `{ url: string }` and cuts everything from the first hash.
- `lib/meeting-link.test.ts` (new): valid key, empty/bare-hash, malformed table, other-params, missing-mark, duplicated-k, fake location/history proving the exact `replaceState` args and the no-k no-call case, plus strip proofs.

## Task 2: Keyed visitor mail with absence proofs on every sink

- `app/api/meetings/route.ts`: `Booked` ok arm gains `emailKey?`; `emailCardPath` joins the `cardPath` import; `visitorUrl` (origin + keyed path, only when `cardUrl` exists) goes to the `mailMeeting` visitor `cardUrl` alone. ICS description/url, HTTP reply and owner object stay on the plain `cardUrl`; `mailMeeting` unchanged. `send-resource` route and `contactForResource` untouched per amended D-03.
- `lib/meetings.ts`: `Meeting` gains `emailKey?: string` only, no builder change.
- `app/api/meetings/route.test.ts`: `EMAIL_KEY` fixture default in the book mock (`null` models legacy); repeat visitor mail now expects `#k=`; new proofs for keyed fresh mail with plain reply/owner, plain ICS on scheduled, plain fallbacks for legacy and malformed keys, and key-free error-path logs.
- `lib/meetings-optin.test.ts` / `lib/meetings-attendee.test.ts`: fixtures carry `"c"×32`; invite text, plan-SMS body and `mailPdf` cardUrl prove key-free.
- `app/api/tavus/tools/send-resource/route.test.ts`: contact carries the key the route ignores; card mail, a new all-four-mailers plain-link proof, and the sms-plan body prove fragment-free.

## Task 3: Room hand-off and telemetry redaction

- `components/draft/LiveCompanionDraft.tsx`: `emailKeyRef` plus a mount effect before the Convex-ready early return calls `takeEmailKey(window.location, window.history)` and assigns only a non-null key (`??=` survives the Strict Mode remount); a stable `useCallback` getter flows through `LiveSubscriber` into `MingRoom`. No setState in the effect, no ref read during render.
- `components/draft/MingRoom.tsx`: `MingRoomProps.emailKey` getter, widened `joinRoomRef` args, getter mirrored into `emailKeyRef` inside the existing sync effect (dep added), `openRoom` sends `{ token, ...(key ? { emailKey: key } : {}) }` — keyless calls stay exactly `{ token }`, and the room effect deps stay `[token, lifecycle]`.
- `components/Telemetry.tsx` (new, `"use client"`): `Analytics` 2.0.1 and `SpeedInsights` 2.0.0, both verified in `node_modules` to expose `beforeSend` over events carrying `url`, each set through an arrow into `stripFragment` so the installed event types instantiate the generic. `app/layout.tsx` mounts `<Telemetry />` instead of the two tags and drops their imports. Harness stub untouched (ignores join args, no fragment on its URLs).

## 22-row inventory map (RESEARCH Q1 → proving suite)

- Carries-key: row 1 visitor confirmation mail and row 2 repeat resend → `app/api/meetings/route.test.ts` (keyed-mail cases).
- Never: row 3 ICS → route.test (plain-ICS case); row 4 reply → route.test (plain reply + honeypot parity); row 5 owner notification → route.test (owner arg key-free); row 6 notify `roomUrl` → `app/api/meetings/notify/route.test.ts` (existing, unchanged); row 7 owner recap voiceUrl-only → `lib/recap.test.ts` (existing); row 8 attendee PDF with owner BCC → `lib/meetings-attendee.test.ts` (exact plain `cardUrl` + no `#k=`); row 9 public plan.pdf byte parity → its route tests (existing); row 10 resource/overview mails → send-resource.test (all-mailers proof); row 11 in-call build-plan PDF → send-resource.test; row 12 `mailCardLink` → send-resource.test (plain card case + proof); row 13 in-call sms-plan → send-resource.test (no key); row 14 post-email plan SMS → attendee.test (no key); row 15 post-YES invite SMS → optin.test (no key); row 16 opt-in text → optin.test (link-free, existing).
- Row 17 Convex notify id-kind payload and row 18 Tavus callback bodies → plan-01 convex suites (explicit payload and `callback_url` assertions, cited unchanged).
- Row 19 push/webhook payloads → none exist; orchestrator runs the push-absence grep before merge.
- Row 20 logs → route.test error-path case plus plan-01 failure-log pins.
- Row 21 render-emails sample → email render tests (existing, sample token).
- Row 22 telemetry → `lib/meeting-link.test.ts` strip proofs plus the `Telemetry` wrapper (new).

## Deviations

- **Swallowed lines repaired twice:** the `joinRoomRef` widening overwrote the new `emailKey` prop line, and the `card` destructure was dropped by a range replace; both caught by raw re-read and restored with the file parsing again. The layout import swap also dropped the `SiteHeader` import; restored, leftover `SpeedInsights` import removed.
- **`beforeSend` via arrows, not bare references:** passing generic `stripFragment` directly would not satisfy the installed `BeforeSend` return types (`BeforeSendEvent | null`), so each component gets `(event) => stripFragment(event)`, which instantiates the generic per event type. Same runtime behaviour the plan specified.
- **Strict guard phrasing:** the effect uses `if (key !== null) emailKeyRef.current ??= key` — belt and braces so a remount never clears the captured key.
- **No Convex, harness, mailer or builder edits; no new dependency; no new env name; no key in any SMS, ICS, owner mail, reply, log or telemetry event.**

## Verify commands for the orchestrator

- `npx vitest run lib/meeting-link.test.ts`
- `npx vitest run app/api/meetings/route.test.ts lib/meetings-optin.test.ts lib/meetings-attendee.test.ts app/api/tavus/tools/send-resource/route.test.ts`
- `npx tsc --noEmit -p .`
- Gates owned by the orchestrator: lint, full suite, build, harness rebuild + sweep with pinned counts, push-absence grep.
