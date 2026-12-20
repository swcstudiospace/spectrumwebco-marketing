# Phase 25: Branded Invitation, SMS Join Flow and Mobile Polish - Context

**Gathered:** 2026-10-11
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

Booking produces a matching branded invitation email and a consented text with the `/meeting/<token>` link, and the join page works cleanly from a phone: clear join states, no dead ends, matching brand. Phase 25 runs after Phase 24 (roadmap order; shares lib/mailers.tsx) and assumes Phase 22's `/meeting/<token>` links are in place (cardPath is Phase 22-owned). No changes to convex/schema.ts, convex/sms.ts, lib/sms.ts, app/api/meetings/route.ts, lib/mailers.tsx, components/booking/BookingFlow.tsx or app/meetings/[token]/page.tsx — all already carry the needed behaviour and are read-only context here. No Tavus conversation, booking submission, live email/SMS, provider write or deployment anywhere. Reminders are explicitly deferred (see below), so this phase ships the invitation and join states only.

</domain>

<decisions>
## Implementation Decisions

### User decisions (from ROADMAP Phase 25 success criteria 1-4)

- SC1: emails/MeetingInvite.tsx and the confirmation variants share one branded header, a join button, a "join from your phone" line, the 30-minute agenda and the draft-not-quote line; rendered-email tests cover subject, link shape and plain text.
- SC2 (invite half): the SMS invitation and card-link texts use the `/meeting/<token>` link in one GSM-7 segment with STOP wording; claim-then-confirm semantics are unchanged.
- SC2 (reminder half, DEFERRED): scheduled-booking reminder texts are out of scope for 25-01. They need a sweep-safe sent marker plus scheduler wiring that touches Phase 24-owned files (convex/sms.ts, lib/sms.ts) and the meetings sweep; planning that against unlanded Phase 24 work would break single-writer ownership. The reuse contract is fixed now so a follow-up plan can land it after Phase 24: same `invite` consent kind (no new kind), `smsQuietHours()` gate, `smsFitsBudget(text, 1)` one-segment budget, STOP wording, and a new `smsReminders` table mirroring the `smsInvites` claim-then-confirm trio (`recordReminderSms` / `confirmReminderSms` / `releaseReminderSms`), hooked into the `meetings:sweep` cron in convex/crons.ts, scheduled-mode meetings only.
- SC3: the join page shows early, open, joining, over and unsupported-browser states with mobile-sized controls and readable copy; tests cover each state.
- SC4: npm test, lint and build pass; no live send.

### Fixed contracts shared with Phases 22 and 24 (do not change)

- Links: every `/meeting/<token>` URL is built through `cardPath(token)` (convex/lib/draft.ts, Phase 22-owned, assumed to return `/meeting/<token>` by the time this executes). Never hardcode `/meeting/` or `/meetings/` in emails, texts or tests — build the expected shape as `` `https://www.spectrumweb.co${cardPath(token)}` `` or assert the regex `\/meeting\/[a-f0-9]{32}`.
- mailMeeting (lib/mailers.tsx, Phase 24-shared, NOT edited here): visitor gets MeetingInvite when `cardUrl` exists, else MeetingConfirmed; ICS attaches only for scheduled mode without roomUrl. Tests drive it through the mocked `./email` sendEmail.
- SMS invite gate (app/api/meetings/route.ts `sendSmsInvite`, NOT edited here): this booking's checkbox opt-in AND stored `invite` kind AND not stopped AND `auMobile()` normalises AND `smsQuietHours()` false AND `smsFitsBudget(text, 1)` AND config present; claim via `sms:recordInviteSms`, confirm on provider success, release on failure. Tests assert the gate; they do not loosen it.
- Room access (convex/lib/room.ts `roomAccess`, NOT edited here): `open` | `rejoin` | `early { opensAt }` | `over`, from ROOM_LEAD_MS (10 min), ROOM_GRACE_MS (5 min), ROOM_MIN_LEFT_MS (2 min), ROOM_LEASE_MS. `JoinFailure` = missing | early | over | pending | not_configured | failed; the WHY map in MingRoom.tsx already covers every non-early reason.
- Vitest projects (vitest.config.ts): `convex/**` runs in edge-runtime, `lib/**` + `app/**` in node. `emails/**` and `components/**` are NOT included — email render tests live in `lib/*.test.ts` (pattern: lib/meeting-confirmed-email.test.ts) and import the email components from `../emails/*`.

### Claude's Discretion

- Agenda item wording (keep the three-beat shape: what you are building / candidate architecture draft and first slice / Ove confirms next steps in writing), the exact unsupported-browser copy, and whether the shared agenda block is a new `emails/components/MeetingAgenda.tsx` or inline Steps in both templates (new file preferred: one source, no widening of `emails/components/ui.tsx`).
- Test structure: mirror lib/meeting-confirmed-email.test.ts (`render` from @react-email/components + `createElement`, including a `plainText: true` render pass) and app/api/meetings/route.test.ts (`installCalls` + `request` helpers).

</decisions>

<code_context>
## Existing Code Insights

- emails/MeetingInvite.tsx (props `name, meetingUrl, startsAt?`): Shell + Title + Lede + Details + "What to expect" Panel + PrimaryButton "Join the meeting" + FallbackUrl + draft-not-quote Paragraph + reschedule Paragraph. Gap vs SC1: no 30-minute agenda list, no explicit "join from your phone" line (has "Join from any device: phone, tablet or laptop" inside PanelText).
- emails/MeetingConfirmed.tsx (props `name, when, timezone, roomUrl?, mode, topic, cardUrl?`): four variants (now/scheduled x roomUrl/no-roomUrl) sharing the "How the call works" Panel with the five honesty facts. Same SC1 gaps as Invite.
- emails/components/ui.tsx exports Steps/Step, Panel/PanelText, Actions, PrimaryButton, FallbackUrl, Details, TextLink — everything the agenda block needs; Shell in emails/components/Shell.tsx already supplies the shared brand header (logo, lilac tokens, mobile CSS).
- lib/meeting-confirmed-email.test.ts already asserts honesty facts, `mailMeeting` invite-vs-confirmation subject split, and a `/meeting/<32hex>` card URL round-trip — extend it, do not duplicate it.
- lib/sms.ts: `smsInviteText(meetingUrl)` is name-free by design (keeps GSM-7 + one segment); `smsCardLinkText` / `smsDeckText` carry STOP; `smsSegments`, `isGsm7`, `smsFitsBudget(text, 1)`, `smsQuietHours()` (Australia/Sydney, 20:00-08:00) are the gates. lib/sms.test.ts "non-OTP templates" block is the pattern to extend.
- components/draft/MingRoom.tsx: `WHY` map, `NARROW_QUERY` "(max-width: 640px)" via `useNarrow()`, narrow already stacks panels below video and sizes call-bar buttons to minHeight 44; `renderRoom()` handles in-call, `!info/!ready` (transcript only), `over` (transcript only — no Notice, a dead end for SC3), `early` (Notice + opensAt via local `when()`), open/rejoin (join panel), plus phase opening/joining/joined/closing/error with `problem` alert. Gap vs SC3: `over` has no headed state, and no unsupported-browser state exists anywhere (room-session.ts loads @daily-co/daily-js dynamically with no capability check).
- app/meetings/[token]/page.tsx server shell ("not active" / "not available just now" + RefreshDraft) and app/meeting/[token]/page.tsx alias re-export need no changes; components/booking/BookingFlow.tsx smsOptIn checkbox copy ("Text me the meeting link / One text with your meeting link. Reply STOP to end texts.") needs no changes.

</code_context>

<specifics>
## Specific Ideas

- Unsupported-browser predicate must be SSR-safe: default to capable on the server (typeof window guard), correct on mount via useEffect, so there is no hydration mismatch and no SSR crash on `navigator`.
- Every new user-facing string stays free of price, date, effort and team-size phrasing and names no client; the over/unsupported Notices point at /book so no state is a dead end.

</specifics>

<deferred>
## Deferred Ideas

- Scheduled-booking reminder texts (ROADMAP SC2 second half): deferred to a follow-up plan after Phase 24 lands, under the reuse contract in Decisions above (invite kind, quiet hours, one-segment budget, STOP, `smsReminders` claim-then-confirm marker, `meetings:sweep` hook, scheduled-only). 25-01 says so explicitly in its objective and success criteria.

</deferred>
