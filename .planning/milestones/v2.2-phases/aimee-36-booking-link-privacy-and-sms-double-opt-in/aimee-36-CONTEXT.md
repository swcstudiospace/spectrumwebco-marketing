# Phase 36: Booking Link Privacy and SMS Double Opt-in - Context

**Gathered:** 2026-10-13
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss). The decisions below are made at Claude's discretion from the owner decisions of 2026-10-13 (code fixes before the live call, SMS double opt-in, fix U-2b before launch, dedicated SMS number, reminder texts deferred), the v2.1 audit (U-1, U-2b) and a read-only pass over the booking, SMS and webhook code plus the Mobile Message API documentation. File:line evidence, provider citations and the test map are in `aimee-36-RESEARCH.md`.

<domain>
## Phase Boundary

Close U-2b and U-1 in code (requirements FIX-07, OPTIN-01 to OPTIN-05):
- A repeat booking (same email and exact slot, or the same email during an active "Start now" meeting) never returns a card token or a `/meeting/<cardToken>` link in the HTTP response.
- SMS consent counts only after a verified YES reply to one link-free confirmation text. Until then nothing but that one confirmation goes to the number. STOP or a provider unsubscribe at any point wins for good.

In scope: Convex schema and functions (`convex/schema.ts`, `convex/sms.ts`, `convex/meetings.ts`, `convex/lib/sms.ts`, `convex/lib/draft.ts` SAY line), the booking route, the notify route, the inbound SMS webhook, the in-call `sms-plan` gate, `lib/sms.ts`, `lib/meetings.ts`, the booking hint copy in `lib/content.ts`, their tests, and the docs that describe SMS consent (MEETINGS-SETUP.md, docs/ming 00, 09, 26, 27, README).

Out of scope:
- Any live provider action: no Mobile Message, Tavus, Daily, Resend or Hindsight call, no env change, no deploy. Production enablement is phase 39 (SMS-01 to SMS-03); live STOP and quiet hours are phase 42.
- Reminder texts (owner-deferred), the Supabase sign-in code hook (`app/api/auth/sms-hook`, owner: no Supabase work), `intake:recentIntake` (owner-deferred), and the PAL prompt and tool schema in `scripts/tavus-pal.mjs` (phases 34 and 37 own them).
</domain>

<decisions>
## Implementation Decisions

> Amendment (2026-11-04, owner decision: option A). The Twilio path replaces the MessageMedia controls. D-06: the confirmation carries a four-digit code, `reply YES NNNN`, created with each new request and stored on the consent row as `optinCode` (`convex/sms.ts` `requestOptin`). D-08: a YES confirms only when it echoes that code (`yesCode` in `lib/sms.ts`); a bare YES is ignored; the route passes the Twilio `MessageSid`, and `confirmOptin` applies each sid at most once (`inboundSids`, the last 20 per number). The `original_custom_ref` binding and the ±300 s freshness check have no Twilio equivalent: the Twilio signature covers the URL and the POST parameters only, with no timestamp. `shorten_urls` has nothing to restore, because Twilio shortens links only for Messaging Services with link shortening, which the send does not use. The 24 h window in D-09 still bounds a replay. Implemented at eaa11d4; re-verification is recorded by the verifier.

> Twilio form of the locked decisions (2026-11-04). (1) YES binding: the four-digit code stored per request (D-06) must be echoed by the YES, and `confirmOptin` matches it (D-08); a bare YES does nothing. (2) Link shortening: already off on the Twilio path; the send body is pinned to `To`, `From` and `Body`. (3) Replay: each `MessageSid` applies once, with a memory of the last 20 per number, plus the 24 h window (D-09). This replaces the ±300 s check, which has no Twilio equivalent because the Twilio signature carries no timestamp.

### Booking link privacy (U-2b)

- **D-01 [owner] (FIX-07):** A repeat booking replies without the card.
  - `meetings:book` returns `existing: created.existing === true` alongside today's fields. It keeps returning `cardToken` to the server route, because the route still emails the link.
  - In `app/api/meetings/route.ts`, when `result.existing` is true the reply is `{ ok: true, message: booking.states.pending }`, honeypot-identical with no `cardUrl`, `status` or `when` key (amended after review WR-01, commit 2a9288d). No 32-hex token and no `/meeting/` path appears anywhere in the body.
  - The route still sends `mailMeeting` exactly as today, with the card link, to `email`. `create` only matches a row whose stored email equals the submitted, lowercased email, so this address is the booking's own. The pending copy ("We’ve got your request and will email your video room link shortly.") is therefore true, and BookingFlow already renders it when `cardUrl` is empty, so no component change is needed.
  - A fresh booking is unchanged: it still replies with `cardUrl`, so the person who just booked gets the join button.
  - Rejected:
    - Replying "already booked": it confirms that a booking exists to someone who only guessed it.
    - Not re-sending the email: the pending copy would then be false.
    - A Resend idempotency key or a once-per-meeting resend throttle: the ICS `DTSTAMP` changes on every request, so a reused key answers 409. The reachable window is also small (see RESEARCH, Finding 1), so a throttle adds state for little gain.
    - Proving ownership by IP hash: weak on shared networks, and it keeps the leak open for them.
    - Dropping `cardToken` from the action's return: the email needs it.
- **D-02 [research] (FIX-07, OPTIN-04):** A text only ever goes to the meeting's stored phone.
  - The booking route stops recording consent and stops texting from the request's `phone`. It deletes `recordSmsInviteConsent` and `sendSmsInvite`, and its `lib/sms` and `lib/phone` imports go.
  - After the mail, and only when this request's box was ticked, the route calls `sms:requestOptin { secret, meetingId: result.id }`. The call is best-effort: try/catch, a log line with no number, and the response never changes.
  - The mutation reads `meetings.phone` and `meetings.smsOptIn` from the row. A caller who repeats someone else's booking with their own number therefore cannot get that meeting's link texted to them. `create` already refuses to flip `smsOptIn` for a different phone (U-2).
  - Delete `sms:recordConsent`. It cleared a stored STOP, which is the U-1 defect.
- **D-03 [research] (FIX-07):** `sendSms` changes (`lib/sms.ts`):
  - The request body pins top-level `shorten_urls: false`, so the token-bearing links are never rewritten to `addr.au` short links by an account default. This closes the v2.1 audit's open shortening item.
  - It takes an optional fifth parameter, `customRef`, which becomes `messages[0].custom_ref`.
  - A failure returns `blocked: true` when `results[0].status === "blocked"`; otherwise `blocked` is false.
  - The sign-in hook call site is unchanged apart from the new pinned flag.

### Consent model (U-1)

- **D-04 [owner] (OPTIN-02, OPTIN-03, OPTIN-05):** Add new optional fields to `smsConsents`. They are additive and safe for existing production rows.
  - `confirmedAt: v.optional(v.number())`: set only by a verified YES.
  - `optinDueAt: v.optional(v.number())`: when the outstanding confirmation is due (now, or the next 08:00 Sydney).
  - `optinSentAt: v.optional(v.number())`: set on provider success. It starts the YES window.
  - `optinCount: v.optional(v.number())`: confirmation texts sent since the last YES.
  - `pendingMeetings: v.optional(v.array(v.string()))`: meeting ids awaiting their link after YES, newest first, at most 3.

  Consent counts only through one shared predicate in `convex/lib/sms.ts`: `smsAllowed(consent, kind)`, which is true when the row exists, `stopped` is false, `confirmedAt` is a number and `kinds` includes `kind`. `lib/sms.ts` re-exports it. Legacy rows that carry `kinds` and `consentedAt` but no `confirmedAt` read as unconfirmed, so no migration is needed and they fail closed. `consentedAt` stays required. A row created by `requestOptin` inserts `consentedAt: 0`, `kinds: []`, `stopped: false`, the same convention `recordStop` uses, and a YES sets `consentedAt` to the confirmation time. `sms:consentFor` additionally returns `confirmedAt`, `optinDueAt` and `optinSentAt`.
  - Rejected:
    - Reinterpreting `consentedAt`: legacy unverified rows would then count as confirmed.
    - A separate pending table: it needs a second lookup on every gate.
- **D-05 [research] (OPTIN-02, OPTIN-05):** `sms:requestOptin { secret, meetingId }` is a guarded mutation in `convex/sms.ts`. Its result is used only for tests and log lines, which never carry a number.
  1. Load the meeting. Return `none` when the meeting is missing, `smsOptIn !== true`, or `normalizeAuMobile(meeting.phone)` is null.
  2. If the row is stopped, return `stopped`. Nothing is written, so a later ticked booking never clears a stored STOP and sends no request.
  3. If the row is confirmed (`confirmedAt` set), schedule `meetings:notify { id, kind: "invite-sms" }` at `nextSmsWindow(now)` and return `invite`. One consent covers every booking for the number; this booking's checkbox still gates the send.
  4. Otherwise upsert the row and set `pendingMeetings = [id, ...previous without id].slice(0, 3)`. Then:
     - If a request is outstanding (`optinDueAt` set and `now < optinDueAt + OPTIN_TTL_MS`), return `pending`. No second text goes out; the one YES covers this booking too.
     - If capped (`optinCount >= OPTIN_MAX_UNANSWERED` and `optinSentAt` within `OPTIN_COUNT_WINDOW_MS`), return `capped`.
     - Otherwise set `optinDueAt = nextSmsWindow(now)`, schedule `meetings:notify { id, kind: "optin-sms" }` at that time, and return `request`. When `nextSmsWindow` returns null (no time-zone data), hold: write nothing and return `none`.
- **D-06 [research] (OPTIN-02):** The confirmation text.
  - `smsOptinText()` in `lib/sms.ts` returns exactly `Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this.{optout}`. That is 122 characters on the expanded form: one GSM-7 segment, no link, no name, no price, date or effort, and `BANNED` does not match.
  - It is sent with `customRef` `SMS_OPTIN_REF = "swc-optin"`, a constant with no personal data.
  - The `{optout}` token stays, because every consent text carries the provider opt-out. A dedicated number expands it to ` Opt out: Reply Stop`, with no link.
  - The confirmation is sent only when `auMobile(config.sender)` is a number. An alphanumeric sender (the `SpectrumWeb` default) cannot receive replies, and its `{optout}` expansion is an `mb.st` link. In that case the sender returns before claiming and logs `sms optin needs a number sender` once per process, with no number. Since no number can ever be confirmed, every other text then stays off too (fail closed).
- **D-07 [research] (OPTIN-02, OPTIN-03, OPTIN-04):** Texts are sent by Convex-scheduled notify kinds, not inline.
  - The `meetings:notify` union and `app/api/meetings/notify/route.ts` gain `optin-sms` and `invite-sms`. They call two new exports in `lib/meetings.ts`: `sendOptinText(meeting)` and `sendInviteText(meeting)`.
  - Both re-read consent and use the existing claim-then-confirm-or-release convention through `sms:recordInviteSms`, `sms:confirmInviteSms` and `sms:releaseInviteSms`.
  - `sendOptinText` re-checks: AU mobile from the stored phone, `smsOptIn === true`, not stopped, not confirmed, an outstanding request with `optinSentAt` unset or older than `optinDueAt`, not quiet hours, a number sender, config present, and the text within one segment on the expanded form. It claims the key `optin:<meetingId>:<optinDueAt>` and sends with idempotency key `smsIdempotencyKey("optin", "<meetingId>-<optinDueAt>")` and `customRef` `swc-optin`.
    - A refusal before the claim, on quiet hours (only possible through clock skew, since Convex schedules at the window), a missing config or an alphanumeric sender, calls `sms:releaseOptin { phone }` and sends nothing, so the number is not held for 24 h by a text that never went out. A stopped or already confirmed row returns without writing.
    - On success: `sms:markOptinSent { phone }` sets `optinSentAt = now` and `optinCount + 1` (reset to 1 when the previous `optinSentAt` is older than the count window).
    - On failure: release the claim, then `sms:releaseOptin { phone }` clears `optinDueAt`, so a later booking can ask again.
    - On `blocked`: also `sms:recordStop`.
  - `sendInviteText` is today's `sendSmsInvite` moved out of the route, unchanged in copy and claim key (`meetingId`). Its inputs change:
    - The stored phone, the stored `smsOptIn` and the stored `cardToken` (32-hex check) replace the request values.
    - The gate becomes `smsAllowed(consent, "invite")`.
    - The meeting must still be active (`requested`, `scheduled`, `joining`, `live`) with `endsAt > now`.
    - It holds during quiet hours and records STOP on `blocked`.
  - Quiet hours: Convex schedules at `nextSmsWindow(now)`, which is `now` between 08:00 and 20:00 Sydney and otherwise the next 08:00 Sydney. The confirmation itself therefore waits for the morning instead of being dropped.
  - Rejected:
    - Sending inline in the webhook: the provider times out at 5 s, and `sendSms` alone can take 4.5 s.
    - `after()`: it runs outside the request scope in tests, and phase 35 rejected it for the same reasons.
    - Provider `scheduled_for`: a local-only STOP word (`cancel`, `end`, `quit`, `remove`) does not cancel a provider-scheduled text.
    - Dropping the confirmation during quiet hours: a visitor who books at night could then never opt in.
- **D-08 [research] (OPTIN-03, OPTIN-05):** Inbound handling order in `app/api/sms/inbound/route.ts`. The body cap, freshness and signature checks are unchanged.
  1. `type === "unsubscribe"`, or `type === "inbound"` and `isStopMessage(message)`: call `sms:recordStop`.
  2. Else, when `type === "inbound"`, `isYesMessage(message)` holds and `event.original_custom_ref === SMS_OPTIN_REF`: call `sms:confirmOptin { secret, phone }`.
  3. Else ack and ignore.

  The sender is still the only identity, and `to` is never read. When a `recordStop` or `confirmOptin` call throws, the route answers an empty 503, so the provider retries: up to 10 attempts over about 4 hours, re-signed each time, and both mutations are idempotent. Every other outcome stays `{ ok: true }` with 200. The existing "still answers 200 when Convex fails" test is rewritten to expect 503.
  - Rejected:
    - Keeping 200 on a Convex failure: a lost YES or STOP is never redelivered.
    - Ignoring `original_custom_ref`: a YES meant for another message on the same account could count.
    - Checking `to` against the sender: the payload format of `to` is undocumented beyond "Recipient's phone number", and the custom ref already binds the reply.
- **D-09 [research] (OPTIN-03, OPTIN-05):** `sms:confirmOptin { secret, phone }`:
  - No row, `stopped`, already confirmed, `optinSentAt` unset, or `now - optinSentAt > OPTIN_TTL_MS` (24 h): return `{ ok: true, confirmed: <confirmedAt set> }` with no writes. STOP stays sticky; a YES after STOP is ignored; a repeated YES never re-sends.
  - Otherwise, in the same mutation:
    - Patch `confirmedAt = consentedAt = now`, `kinds = union(kinds, ["invite", "plan"])`, `optinCount = 0`, `pendingMeetings = []` and `updatedAt`.
    - Schedule `meetings:notify { id, kind: "invite-sms" }` at `nextSmsWindow(now)` for each pending id that `ctx.db.normalizeId("meetings", id)` accepts.
    - Return `{ ok: true, confirmed: true }`.
  - The per-meeting claim makes each link text once only, even across webhook retries.
  - Rejected: a reply text that acknowledges the YES (it spends a credit; the link text is the acknowledgement), and re-subscribing after STOP by YES or START (OPTIN-05).
- **D-10 [research] (OPTIN-02, OPTIN-05):** `isYesMessage(text)` in `lib/sms.ts`:
  - Normalise with NFKC, lowercase, replace every run of non-letters with one space, then trim.
  - It is true only for exactly `yes` or `y`. So `YES`, ` yes `, `Yes!`, `y.` and `YES` followed by an emoji all match. `yes please`, `yeah`, `ok` and `yes stop` do not.
  - The STOP check runs first.
  - Add `reply stop` to `STOP_WORDS`, so the local list covers every keyword the provider documents (stop, reply stop, unsubscribe, opt out, optout) plus today's local extras.
- **D-11 [research] (OPTIN-02, OPTIN-05):** Limits. New constants in `convex/lib/sms.ts`:
  - `OPTIN_TTL_MS = 24 h`: the YES window, and also the "outstanding" window that blocks a second request.
  - `OPTIN_MAX_UNANSWERED = 3`
  - `OPTIN_COUNT_WINDOW_MS = 30 days`
  - `OPTIN_PENDING_MAX = 3`

  So a number gets at most one confirmation text per 24 h and at most 3 unanswered in 30 days, on top of today's booking limits (3 per email and 5 per IP per day). A provider `blocked` result on any consent text records STOP.
  - Rejected: per-IP or per-email opt-in limits (the booking limits already bound them) and a lifetime cap (a returning visitor could never opt in).
- **D-12 [research] (OPTIN-04):** Every link text gates on `smsAllowed`:
  - `sendInviteText` (`invite`)
  - `sendPlanLinkText` in `lib/meetings.ts` (`plan`)
  - the sweep's plan-text leg in `convex/meetings.ts` (`plan`)
  - the in-call `sms-plan` gate in `app/api/tavus/tools/send-resource/route.ts` (`plan`)

  The per-booking `smsOptIn === true` checks stay as they are. In-call order: stopped answers `stopped` with `SAY.smsStopped`; anything else not allowed answers `consent` with `SAY.smsConsent`.
- **D-13 [research] (OPTIN-04):** `SAY.smsConsent` in `convex/lib/draft.ts` becomes exactly `I can only text a number you've confirmed by replying YES to our text. Ove confirms it in writing.` It uses a straight apostrophe, like the other SAY lines. The PAL prompt line "A text needs a stored opt-in." stays unchanged: it is still true, editing it costs prompt budget, and phases 34 and 37 own `scripts/tavus-pal.mjs`.
- **D-14 [owner] (OPTIN-01):** The booking checkbox:
  - The label stays `Text me the meeting link`.
  - `booking.states.smsOptIn.hint` in `lib/content.ts` becomes exactly: `We’ll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do. After that: your meeting link, and your Build Plan link after the call. Texts go out between 8am and 8pm Sydney time, and you can reply STOP at any time to opt out.` (curly apostrophe, matching the file).

  BookingFlow already renders the hint, so there is no component change. A test asserts `BANNED` does not match the hint, the confirmation text or the new SAY line.
- **D-15 [research] (OPTIN-02, OPTIN-03):** Shared Convex helpers move into `convex/lib/sms.ts`, which stays dependency-free:
  - `normalizeAuMobile` and `sydneyHour` move out of `convex/meetings.ts`, which imports them back.
  - New: `SMS_QUIET_START_HOUR = 20` and `SMS_QUIET_END_HOUR = 8`, re-exported by `lib/sms.ts` in place of its own constants.
  - New: `nextSmsWindow(now): number | null`. It returns `now` when the Sydney hour is in [8, 20). Otherwise it walks whole UTC hours from the next hour boundary (Sydney offsets are whole hours) to the first whose Sydney hour is 8, and returns null if none is found in 24 steps.
- **D-16 [research] (OPTIN-03):** Logging. Every new log line carries a short reason and at most a meeting id, never a phone number or message text. Idempotency keys and claim keys use meeting ids, never numbers; the existing `smsInvites.phone` column is unchanged. The inbound "never logs a phone number or message text" test is extended to a YES and to the 503 path.

### Tests and docs

- **D-17 [research] (FIX-07, OPTIN-01 to 05):** Extend the existing suites; the map is in RESEARCH, Validation Architecture.
  - New: `lib/meetings-optin.test.ts`, for `sendOptinText` and `sendInviteText` against a fetch stub, in the style of `lib/meetings-attendee.test.ts`.
  - `convex/sms.test.ts` adds `"./meetings.ts"` to its module glob and stubs `fetch`, so the scheduled `meetings:notify` resolves. It asserts notify bodies the way `convex/meetings.test.ts` does.
  - Fix the known flake in `app/api/sms/inbound/route.test.ts`: pin the clock with `vi.useFakeTimers({ toFake: ["Date"] })` and `vi.setSystemTime(...)`, sign at exactly ±300 s (accepted) and ±301 s (rejected), and restore real timers in `afterEach`.
  - Fixtures in `convex/meetings.test.ts` and the route tests that insert or mock consent rows gain `confirmedAt` wherever the case expects a send. A new case per gate proves that a row with kinds but no `confirmedAt` sends nothing.
- **D-18 [research] (OPTIN-01 to 05):** Docs describe the shipped behaviour. Every quoted hint must equal the `lib/content.ts` string exactly.
  - MEETINGS-SETUP.md: "The plan SMS consent kind" and "SMS provider setup". Step 1 becomes "the sender must be the dedicated number; an alphanumeric sender cannot receive YES", and the inbound webhook is required for both YES and STOP.
  - docs/ming/00-ming-brief.md line 34: "has not confirmed by replying YES".
  - docs/ming/09-tools-slides-and-voice.md: the "Text messages" section and the opt-in copy quote.
  - docs/ming/26-meeting-invites.md: the booking-time invite paragraph and Ming's text lines.
  - docs/ming/27-call-visuals.md line 35.
  - docs/ming/README.md line 35.

  Phase 38's recrawl carries these to Ming. QA script step 1 ("separately from the text link") gains "after replying YES to the confirmation text".

### Claude's Discretion
- The internal names of helpers and constants beyond those fixed above, test case wording, and how the docs paragraphs are phrased, provided they match the code.
- Whether `sendOptinText` and `sendInviteText` share a private claim/send/settle helper inside `lib/meetings.ts` (encouraged if it removes duplication with `sendPlanLinkText`).
</decisions>

<code_context>
## Existing Code Insights

### Reusable assets
- The claim-then-confirm-or-release trio `sms:recordInviteSms`, `sms:confirmInviteSms` and `sms:releaseInviteSms` (`convex/sms.ts:88-133`). Any existing row reads as a duplicate (at most once). The plan text already uses a non-meeting key (`<id>:plan-pdf`), which is the precedent for `optin:<id>:<due>`.
- `meetings:notify` (`convex/meetings.ts:568-587`) and the notify route kinds `plan-sms` and `attendee-pdf` (`app/api/meetings/notify/route.ts`): the pattern for Convex scheduling a site-side send.
- `expandOptOutToken`, `smsFitsBudget`, `SMS_OPTOUT_TOKEN`, `smsInviteText`, `smsQuietHours`, `smsConfig` and `sendSms` (`lib/sms.ts:53-139`). `isStopMessage` and `STOP_WORDS` are at `lib/sms.ts:101-106`.
- `BANNED` (`convex/lib/draft.ts:26-37`) for the copy tests. The SAY lines are at `convex/lib/draft.ts:110-115`.
- `normalizeAuMobile` (`convex/meetings.ts:160-165`) and `sydneyHour` (`convex/meetings.ts:171-182`) move to `convex/lib/sms.ts`. `auMobile` (`lib/phone.ts`) is the site-side twin.
- Test harnesses: `convex/meetings.test.ts` (`notifyBodies()`, `finishAllScheduledFunctions(vi.runAllTimers)`, module glob at line 11), `lib/meetings-attendee.test.ts` (fetch-level SMS stubs), `app/api/sms/inbound/route.test.ts` (`signed()`), `app/api/meetings/route.test.ts` (`installCalls`), and `app/api/tavus/tools/send-resource/route.test.ts` (`mockSms`).

### Established patterns
- Best-effort SMS: never throws, never changes the booking or email result, and logs carry no number.
- Fail closed: anything unknown, unconfigured or unconfirmed sends nothing.
- Per-booking checkbox (`meetings.smsOptIn`) plus per-number consent row. Both are required for every link text (aimee-29 D-03).
- Convex mutations schedule work atomically with their writes (phase 35 D-01 uses the same idea).

### Integration points
- `app/api/meetings/route.ts`: the `Booked` type (gains `existing?: boolean`). Delete `recordSmsInviteConsent` (about lines 45-58) and `sendSmsInvite` (about lines 66-116). The reply moves to about lines 255-262, and lines 252-253 become the `requestOptin` call.
- `convex/meetings.ts`:
  - `create` repeat branch (247-262): unchanged.
  - `book` return (557-564): add `existing`.
  - notify union (569): add the two kinds.
  - sweep plan leg (895-907): use `smsAllowed`.
- `convex/sms.ts`: delete `recordConsent` (25-51), widen `consentFor` (12-23), and add `requestOptin`, `confirmOptin`, `markOptinSent` and `releaseOptin`.
- `convex/schema.ts:25-32`: the five optional fields.
- `app/api/sms/inbound/route.ts:77-89`: the YES branch and the 503-on-Convex-failure rule.
- `app/api/tavus/tools/send-resource/route.ts:171-176`: `smsAllowed`.
- `lib/meetings.ts:259-269` (`sendPlanLinkText` consent gate): `smsAllowed`. Add `sendOptinText` and `sendInviteText`.
- `lib/content.ts:1159-1162`: the hint.

### Cross-phase file overlap (phases 34, 35 and 36 are independent but share files)
- `convex/meetings.ts`: phase 35 adds a `ref` entry and a schedule in `tavusEvent`; this phase touches `book`, `notify` and the sweep plan leg. These are separate hunks.
- `convex/schema.ts`: this phase touches `smsConsents` only.
- `convex/lib/draft.ts`: this phase changes one SAY string. Phase 34's speech guard may read `BANNED` in the same file.
- `lib/meetings.ts`: phase 35 D-12 states it does not touch this file.
</code_context>

<specifics>
## Specific Ideas

- Confirmation text (exact): `Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this.{optout}`
- Booking hint (exact): `We’ll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do. After that: your meeting link, and your Build Plan link after the call. Texts go out between 8am and 8pm Sydney time, and you can reply STOP at any time to opt out.`
- Ming line (exact): `I can only text a number you've confirmed by replying YES to our text. Ove confirms it in writing.`
- Custom reference: `swc-optin`. Notify kinds: `optin-sms` and `invite-sms`.
- Provider facts this design rests on:
  - The inbound webhook carries `to`, `message`, `sender`, `received_at`, `type` (`inbound` or `unsubscribe`), `original_message_id` and `original_custom_ref`.
  - A reply starting with stop, reply stop, unsubscribe, opt out or optout is an automatic opt-out, and the webhook still fires.
  - Replies only reach the platform from a dedicated number.
  - Webhooks time out at 5 s and are retried up to 10 times, re-signed each time.
  - The `blocked` result status means the recipient unsubscribed.
- The scheduled-booking repeat is reachable only in a race, because `openSlots` excludes the booked slot and the route answers 409 first. The practical U-2b vector is "Start now": the email alone matches any active now-meeting booked in the last day. Both vectors are covered by the `existing` flag.
- The known flake: `app/api/sms/inbound/route.test.ts` "rejects ... future timestamps" signs at now + 301 at whole-second resolution. STATE.md line 145 and aimee-33-CONTEXT.md line 190 record it.
</specifics>

<deferred>
## Deferred Ideas

- Scheduled reminder texts (owner-deferred).
- The Supabase sign-in code text (`app/api/auth/sms-hook`): exempt from opt-in as a requested one-time code, and the owner ruled out Supabase work.
- Pushing local-only STOP words (cancel, end, quit, remove) to the provider unsubscribe list with `POST /v1/unsubscribes`. Local gates already block every send.
- An operator path to clear a stored STOP when a visitor asks to be texted again. Today this is a manual Convex dashboard edit; documenting it belongs to phase 42 if wanted.
- Throttling repeat-booking emails (see D-01) and skipping `arrange` on a repeat booking (existing behaviour, guarded by the room lease from aimee-33 D-01).
- `intake:recentIntake` (owner-deferred). U-4's explicit Convex deadline in the webhook (partly addressed by the 503 retry rule).
</deferred>
