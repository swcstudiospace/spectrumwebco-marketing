---
phase: 25-branded-invitation-sms-join-flow-and-mobile-polish
verified: 2026-10-12T04:30:00Z
status: passed
score: 4/4 must-haves verified
covered_files:
  - .planning/phases/25-branded-invitation-sms-join-flow-and-mobile-polish/25-01-PLAN.md
  - .planning/phases/25-branded-invitation-sms-join-flow-and-mobile-polish/25-01-SUMMARY.md
  - app/api/meetings/route.test.ts
  - app/api/meetings/route.ts
  - components/draft/MingRoom.tsx
  - convex/lib/room.test.ts
  - convex/sms.ts
  - emails/MeetingConfirmed.tsx
  - emails/MeetingInvite.tsx
  - emails/components/MeetingAgenda.tsx
  - lib/content.ts
  - lib/meeting-confirmed-email.test.ts
  - lib/meeting-invite-email.test.ts
  - lib/room-support.test.ts
  - lib/room-support.ts
  - lib/sms.test.ts
  - lib/sms.ts
covered_digest: "v3:sha256:ec740e21e64c6a26f2743d5cecf89ea48fb0ee302dec87a60550f1fa175d8fe1"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 4/4
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 25: Branded Invitation, SMS Join Flow and Mobile Polish Verification Report

**Phase Goal:** Booking produces a matching branded invitation email and a consented text with the `/meeting/<token>` link, and the join page works cleanly from a phone: clear join states, no dead ends, matching brand.
**Verified:** 2026-10-12
**Status:** passed
**Re-verification:** Yes — after phases 22-28 plus four Greptile rounds (stale-cover refresh at 6ac56ff, byte-identical to 989dff5)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | ------ | -------- |
| 1 | MeetingInvite and all four MeetingConfirmed variants share one branded agenda, a join button, a join-from-your-phone line and the draft-not-quote line; render tests cover subject, /meeting/<token> link shape and plain text | ✓ VERIFIED | `emails/components/MeetingAgenda.tsx` exports the shared three-beat Steps block + phone line ("Your link works anywhere: join from your phone, tablet or laptop — no download, no account"); imported and rendered in `MeetingInvite.tsx:3,50` ("What to expect" Panel) and `MeetingConfirmed.tsx:3,78` ("How the call works" Panel). Join buttons intact (Invite "Join the meeting" :53; Confirmed "Join the video room" with roomUrl, "link follows" paras without). Draft-not-quote copy intact in both (Invite :57, Confirmed cardUrl para). Targeted run `npx vitest run lib/meeting-invite-email.test.ts lib/meeting-confirmed-email.test.ts` — 14/14 pass (subject with/without startsAt, four Confirmed room/mode variants, /meeting/ link shape, agenda beats, phone line, plainText render). |
| 2 | The SMS invitation text carries the /meeting/<token> link in one GSM-7 segment with STOP wording; stored invite consent kind, quiet hours, one-segment budget and claim-then-confirm semantics are asserted unchanged by tests | ✓ VERIFIED | `lib/sms.ts:69-70` `smsInviteText(meetingUrl)` name-free, STOP-worded; `lib/sms.test.ts:86-93` asserts GSM-7, 1 segment, `smsFitsBudget(text,1)`, STOP over a `/meeting/<32hex>` URL. Gate in `app/api/meetings/route.ts:77-81` unchanged in intent and hardened: stored `invite` kind + not-stopped (:78), `smsQuietHours()` (:79), `smsFitsBudget(text,1)` (:81), claim-then-confirm via `sms:recordInviteSms` → confirm on provider success / release on failure with logged confirm/release failures (`console.error "sms invite confirm failed" / "sms invite release failed"`, :95-108). Convex side `convex/sms.ts:88-126` now documents and enforces the at-most-once trade-off (any existing row reads duplicate, never reclaimed; unconfirmed claim blocks its key, sweep skips). Booking consent hint in `lib/content.ts:1160` now reads "Two texts at most: your meeting link, and your Build Plan link after the call. Reply STOP to end texts." (later-phase wording supersession of the one-text hint, intent unchanged). Targeted run `npx vitest run lib/sms.test.ts app/api/meetings/route.test.ts` — 25/25 pass, including unchecked-box / invalid-mobile / failed-consent / later-unchecked no-send gates. No reminder code in phase scope (`grep smsReminder|recordReminderSms` in lib/sms.ts, convex/sms.ts, route.ts — empty): amended SC2 reminder deferral holds, recorded not a gap. |
| 3 | The join page shows early, open, joining, over and unsupported-browser states with readable copy and no dead ends, controls are at least 44px on narrow viewports, and matrix tests cover each state | ✓ VERIFIED | `lib/room-support.ts:9-28` exports SSR-safe `canJoinInBrowser()` + `JOIN_COPY` over ("This call has finished.") / unsupported ("Your browser can't join the call.") with /book actions. `MingRoom.tsx` wires both (`:19,377,963-994`): over renders headed Notice + transcript below; incapable browsers render unsupported Notice + transcript; early (`:1002-1010`) keeps headed Notice with opensAt; open/rejoin join panel (`:1029`) and opening/joining/joined/closing/error phase copy untouched. Touch sizing intact: `minHeight: narrow ? 44` x3 plus `minHeight: 44` on both Notice /book anchors (`:969,990`) and call-bar buttons. Targeted run `npx vitest run lib/room-support.test.ts convex/lib/room.test.ts` — 15/15 pass (capability predicate, copy, roomAccess early/open/rejoin/over/grace matrix). |
| 4 | npm test, npm run lint and npm run build pass; no email, SMS, Tavus call or deployment is made | ✓ VERIFIED | Targeted suites 54/54 pass at HEAD (14 email + 25 SMS/route + 15 room). Orchestrator-owned integrated gate on this exact tree (6ac56ff): `npx tsc --noEmit` exit 0, `npm run build` passes, `npm test` 68 files / 907 tests pass, `npm run lint` 0 errors (4 pre-existing warnings in convex/_generated), esbuild browser-bundle check of convex files clean. Not re-run here per instructions. No live send by construction: verification ran read-only commands plus single-file vitest runs only; no Tavus conversation, preview, Daily join, booking submission, live email/SMS, provisioning, or deployment. |

**Score:** 4/4 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | --------- | ------ | ------- |
| `emails/components/MeetingAgenda.tsx` | Single-source 30-minute agenda block | ✓ VERIFIED | Three-beat Steps + phone-line PanelText; rendered by both templates |
| `lib/meeting-invite-email.test.ts` | Invite subject, link-shape, agenda, phone-line, plain-text coverage | ✓ VERIFIED | Part of the 14/14 email run |
| `lib/room-support.ts` | Capability predicate + join-state copy | ✓ VERIFIED | `canJoinInBrowser` + `JOIN_COPY`; 8 refs from MingRoom |
| `lib/room-support.test.ts` | Predicate + copy tests | ✓ VERIFIED | Part of the 15/15 room run |
| `convex/lib/room.test.ts` | roomAccess early/open/rejoin/over/grace matrix | ✓ VERIFIED | Pure-helper import only, no Convex runtime |
| `convex/sms.ts` | Invite claim-then-confirm with at-most-once semantics | ✓ VERIFIED | Later-phase hardening present and documented; phase-25 gates asserted unchanged by route tests |
| `lib/content.ts` | Booking consent hint | ✓ VERIFIED | "Two texts at most…" wording (later-phase supersession, intent unchanged) |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| emails/MeetingInvite.tsx | emails/MeetingConfirmed.tsx | Both render MeetingAgenda with join-button, phone-line and draft-not-quote copy | ✓ WIRED | `grep MeetingAgenda` hits both files (import + render each); honesty/draft paragraphs intact |
| lib/meeting-invite-email.test.ts | lib/mailers.tsx | Invite-vs-confirmation split through mocked ./email sendEmail | ✓ WIRED | 14/14 pass |
| components/draft/MingRoom.tsx | lib/room-support.ts | Unsupported-browser gate + over/unsupported copy imported from one tested module | ✓ WIRED | Import :19, gate :377, Notices :963-994; copy rendered verbatim |
| app/api/meetings/route.test.ts | convex/lib/draft.ts | Expected invite link asserts /meeting/<32hex> shape, never hardcoded | ✓ WIRED | Regex `/\/meeting\/[a-f0-9]{32}/` asserted; no new `/meetings/` URL |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| MeetingInvite / MeetingConfirmed | meetingUrl / roomUrl, cardUrl | mailMeeting caller via cardPath-built /meeting/<token> | ✓ FLOWING | Tests assert the 32-hex link shape end to end through mocked sendEmail |
| MingRoom over/unsupported Notices | JOIN_COPY | lib/room-support.ts constants | ✓ FLOWING | Rendered verbatim; no stub copy, no dead ends (plain /book anchors, transcript below) |
| SMS invite text | smsInviteText(url) | lib/sms.ts (intent unchanged) | ✓ FLOWING | Shape/budget/STOP asserted against the real function, not a mock |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Email render suite | `npx vitest run lib/meeting-invite-email.test.ts lib/meeting-confirmed-email.test.ts` | 14/14 pass | ✓ PASS |
| SMS + route suite | `npx vitest run lib/sms.test.ts app/api/meetings/route.test.ts` | 25/25 pass | ✓ PASS |
| Room support + matrix suite | `npx vitest run lib/room-support.test.ts convex/lib/room.test.ts` | 15/15 pass | ✓ PASS |

### Probe Execution

No phase-declared or conventional probes apply (not a migration/tooling phase). Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| INV-01 | 25-01 | Matching branded invitation email (shared agenda, join button, phone line, draft-not-quote) | ✓ SATISFIED | Truth 1 |
| INV-02 | 25-01 | Consented invitation text with /meeting/<token> link, one GSM-7 segment, STOP (reminders deferred per amended SC2) | ✓ SATISFIED | Truth 2 |
| INV-03 | 25-01 | Join page early/open/joining/over/unsupported-browser states with mobile-sized controls | ✓ SATISFIED | Truth 3 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | None | — | No TODO/FIXME/XXX/PLACEHOLDER/stub patterns in phase files; grep clean |

### Human Verification Required

None. No success criterion depends on a live Tavus call, real email/SMS delivery, a real device, or a provisioned PAL: the email/SMS criteria are satisfied by render and unit tests (SC1, SC2-invite), the join states by the roomAccess matrix plus room-support tests (SC3), SC4 is the no-live-send gate, and the amended SC2 reminder half is deferred out of scope (recorded 2026-10-11), not pending verification.

### Gaps Summary

No gaps and no regressions. The shared MeetingAgenda block, SMS invite gates (now with at-most-once claims and logged confirm/release failures), the two-texts consent hint, and the headed over/unsupported join states with 44px narrow controls all survive the phases 22-28 + Greptile work intact; all 54 targeted tests pass at HEAD. Superseded wording noted, not gapped: the booking consent hint grew from one text to two (Build Plan link phase) and convex/sms.ts gained at-most-once documentation plus confirm/release failure logging — both later-phase evolutions of phase-25 intent.

---
_Verified: 2026-10-12_
_Verifier: Claude (gsd-verifier)_
