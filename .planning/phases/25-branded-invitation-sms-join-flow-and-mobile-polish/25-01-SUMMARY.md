---
requirements-completed: [INV-01, INV-02, INV-03]
---

# 25-01 Summary: Branded invitation, SMS join flow and mobile polish

## One-liner
Shared agenda block across invite/confirmation emails, SMS link-shape tests with zero product change, and headed over/unsupported join states in MingRoom.

## Commits
- d226720 feat(25-01): shared 30-minute agenda block plus phone line in both invitation templates
- a92d1c6 test(25-01): invite subject, link-shape, agenda and plain-text render coverage
- 9dbc47e test(25-01): SMS invite link-shape, budget and gate assertions
- 2797c69 feat(25-01): testable join-support module for capability gate and state copy
- 02431e0 test(25-01): roomAccess join-state matrix for early, open, rejoin and over
- 72f5ea7 fix(25-01): drop unused-var warnings in confirmed variant tests
- c26f215 feat(25-01): explicit over and unsupported-browser join states with mobile-sized controls

All commits end `Refs SPE-10195`. Only plan-scoped files touched; no product file
(lib/sms.ts, app/api/meetings/route.ts, convex/sms.ts, lib/mailers.tsx) changed.
Phase-24-owned files and the orchestrator's untracked files were left alone;
`npm run build` was not run (orchestrator owns it).

## What was built
- **emails/components/MeetingAgenda.tsx** (new): single-source Steps block with the
  three agenda beats (what you're building / first slice sketched live / written
  next steps) plus the phone line ("Your link works anywhere: join from your
  phone, tablet or laptop — no download, no account"). Rendered in
  MeetingInvite's "What to expect" Panel and MeetingConfirmed's "How the call
  works" Panel; all existing variants, buttons and honesty copy intact.
- **lib/meeting-invite-email.test.ts** (new): invite subject with/without startsAt,
  `/meeting/[a-f0-9]{32}` link shape, join button, agenda beats, phone line,
  draft-not-quote line, and a plainText render pass.
- **lib/meeting-confirmed-email.test.ts** (extended, not rewritten): all four
  room/mode variants (now/scheduled x roomUrl/no-roomUrl) — join button present
  with roomUrl, "link follows" without — plus agenda, phone line and the draft
  card paragraph on every variant.
- **lib/sms.test.ts / app/api/meetings/route.test.ts** (extended): invite text
  over a `/meeting/<32hex>` URL is GSM-7, one segment, STOP-worded and name-free;
  the route's sent text matches `/\/meeting\/[a-f0-9]{32}/` with STOP and never
  `/meetings/`. Existing opt-in/consent/quiet-hours/claim gate assertions kept.
- **lib/room-support.ts** (new, client-safe): `canJoinInBrowser()` — true on the
  server, else requires RTCPeerConnection + getUserMedia — plus `JOIN_COPY` with
  the exact over ("This call has finished.") and unsupported
  ("Your browser can't join the call.") titles, bodies and /book actions.
- **convex/lib/room.test.ts** (extended): join-state matrix — far-out early with
  opensAt, lead-window open, completed over, rejoin inside grace, over past
  grace, roomless over inside the minimum-left window.
- **components/draft/MingRoom.tsx**: over and unsupported states render headed
  Notices with plain `/book` anchors and the transcript below; in-call, early,
  open/rejoin and phase paths untouched; WHY map verbatim. Narrow controls
  touch-sized: join, cancel/close and call-bar (Leave/Mute/Camera) buttons all
  carry `minHeight: narrow ? 44`. Capability gate uses `useSyncExternalStore`
  with a capable server snapshot (same pattern as `useNarrow`), so SSR/desktop
  render exactly as before.

## Verification
- Targeted, in plan order: email pair 14/14, SMS pair 25/25, room-support 6/6,
  room matrix 9/9 — all green.
- Full `npm test`: 60 files, 784 tests, all pass.
- `npm run lint`: 0 errors; 4 remaining warnings are pre-existing unused
  eslint-disable directives in files outside this plan.
- Greps: MeetingAgenda referenced from both templates; `join from your phone`
  present; `/meeting/[a-f0-9]{32}` asserted in email + route tests;
  JOIN_COPY/canJoinInBrowser wired (8 refs); `minHeight: narrow ? 44` x3.
- No live email, SMS, Tavus call or deployment. Reminder texts not built
  (deferred per CONTEXT reuse contract: invite kind, quiet hours, one-segment
  budget, STOP, smsReminders claim-then-confirm, meetings:sweep hook).

## Deviations
- **Lint rule (set-state-in-effect):** the plan's "useEffect into state" capability
  check fails `npm run lint`, so the gate uses `useSyncExternalStore` with a
  capable server snapshot instead — same no-mismatch guarantee as `useNarrow`,
  no behavior change.
- **Lint rule (tiny functions):** capability subscribe/snapshot helpers inlined at
  the single call site rather than named wrappers.
- **Lint rule (inline casts):** test global `window` stubbing uses one named
  widened const instead of inline casts.
- **Apostrophe escaping:** agenda-beat assertions use unescaped phrases
  ("good outcome") because react-email HTML-escapes `'` to `&#x27;`.
- **Destructure warnings:** `roomUrl: _dropped` rest siblings replaced with
  `{ ...base, roomUrl: undefined }`.

## Post-plan build fix
Replaced the widened-`globalThis` window fakes in lib/room-support.test.ts with `vi.stubGlobal`/`vi.unstubAllGlobals` (the DOM lib types `window` as required, so `delete` and structural assignment failed tsc); assertions unchanged. `npm run build`, `npm test` (784) and `npm run lint` (0 errors) all pass.
