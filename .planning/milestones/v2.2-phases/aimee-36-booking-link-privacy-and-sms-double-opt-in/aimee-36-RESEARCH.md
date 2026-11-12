# Phase 36: Booking Link Privacy and SMS Double Opt-in - Research

**Researched:** 2026-10-13
**Domain:** Booking route privacy (Next.js 16 route handler plus Convex), SMS consent state machine (Convex), Mobile Message inbound webhooks
**Confidence:** HIGH for the code findings (every one read this session) and the provider behaviour (official API docs and help centre); MEDIUM for two provider details that only a live reply can prove (see the Assumptions Log)

<user_constraints>
## User Constraints (from CONTEXT.md and the owner decisions of 2026-10-13)

### Locked Decisions
- Code fixes land before the live call.
- SMS double opt-in.
- Fix U-2b before launch.
- A dedicated SMS number.
- Reminder texts are deferred.
- `intake:recentIntake` is owner-deferred.
- No Supabase or Convex-auth work.
- No price, date, effort or team size on any surface. No invented clients. The brand says SI. Nothing unguarded reaches the screen or speech. Glass tint 0.70.
- The phase decisions D-01 to D-18 in `aimee-36-CONTEXT.md` are locked for planning. The planner MUST follow them; this file holds their evidence.

### Claude's Discretion
- The internal helper and constant names beyond the ones CONTEXT fixes, the test wording, the docs phrasing, and whether the new senders share a private claim/send/settle helper.

### Deferred Ideas (OUT OF SCOPE)
- Reminder texts.
- The Supabase sign-in code hook.
- Pushing local-only STOP words to the provider unsubscribe list.
- An operator STOP-reset path.
- Throttling repeat-booking emails, and skipping `arrange` on a repeat booking.
- `intake:recentIntake`.
- An explicit Convex deadline in the webhook (U-4).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FIX-07 | A repeat booking's response carries no card token or `/meeting/<cardToken>`; the link reaches only the booking's email and, after double opt-in, its confirmed number | Finding 1 (both repeat vectors), Finding 2 (the SMS variant through the request phone), Pattern 1, D-01 to D-03 |
| OPTIN-01 | The checkbox copy names the one confirmation text and says no meeting or plan text goes out before the reply | Finding 6 (current hint), D-14 exact copy, BANNED test |
| OPTIN-02 | A ticked booking with an AU mobile sends exactly one link-free confirmation naming Spectrum Web Co and asking for YES, and stores the number as pending, not consented | Findings 3 and 4, provider facts P1 to P4, Pattern 2, D-04 to D-07, D-11 |
| OPTIN-03 | A verified YES records `invite` and `plan` consent, then sends the meeting link text once | Provider facts P1, P5 and P6, Pattern 3, D-08 to D-10 |
| OPTIN-04 | An unconfirmed number gets nothing but the one confirmation; Ming says a text needs a confirmed number | Finding 5 (four gates), D-12, D-13 |
| OPTIN-05 | STOP or a provider unsubscribe at any time records the opt-out; a later ticked booking neither clears it nor sends a request | Finding 3 (`recordConsent` clears STOP today), P2, P7, D-05 step 2, D-09, D-11 |
</phase_requirements>

## Summary

The repeat-booking leak (U-2b) sits in one branch. `meetings:create` returns the existing meeting's id when the submitted email matches an active booking. For a scheduled booking it must also match the exact slot; for "Start now" it matches any active now-meeting with that email booked in the last day. `meetings:book` then returns that meeting's `cardToken`, and the booking route replies with `cardUrl` (`app/api/meetings/route.ts:255-262`). [VERIFIED: convex/meetings.ts:243-261, 557-564]

The scheduled vector is reachable only in a race, because the route first checks `openSlots()`, which excludes the slot the existing booking holds, and answers 409. The "Start now" vector needs only the email, so it is the practical one. A second, unaudited variant exists: the route records consent and texts the card link to the request's own `phone`. A caller who repeats someone else's booking with their own number and the box ticked would, once that number is consented, receive the victim's link by text. [VERIFIED: app/api/meetings/route.ts:45-116, 252-253]

SMS consent today is one row per number (`smsConsents`). The booking checkbox writes it straight away through `sms:recordConsent`, which also clears a stored STOP. Four send paths read it: the booking invite, the post-call plan text, the sweep's plan retry and the in-call `sms-plan` tool. [VERIFIED: convex/sms.ts:25-51]

The inbound webhook already verifies the provider's HMAC signature and records STOP from `sender` only. Mobile Message documents everything a double opt-in needs:
- inbound `type: "inbound"` events with `original_custom_ref`;
- replies reaching the platform only from a dedicated number;
- STOP-prefixed replies arriving as `type: "unsubscribe"`;
- a `blocked` send status;
- 5-second webhook timeouts with up to 10 signed retries.

[CITED: mobilemessage.com.au/api-documentation; help.mobilemessage.com.au]

**Primary recommendation:** Strip `cardUrl` from the reply whenever `book` reports `existing`. Move every text to the meeting's stored phone, sent by Convex-scheduled notify kinds (`optin-sms`, `invite-sms`). Add `confirmedAt` and pending fields to `smsConsents`, and gate every link text on one predicate `smsAllowed(consent, kind)` that requires `confirmedAt`. Confirm only on a signed inbound YES whose `original_custom_ref` is `swc-optin`, within 24 hours of the confirmation text.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Repeat-booking detection | Database (Convex `create`) | API (booking route) | The atomic match on email and slot lives in the mutation; the route only shapes the reply |
| Withholding the card link | API (booking route) | Browser (BookingFlow shows the pending state) | The HTTP response is the leak surface; BookingFlow already renders the no-card state |
| Consent state machine (pending, confirmed, stopped) | Database (Convex `sms.ts`) | none | Serialisable mutations stop two bookings or a retried webhook from double-requesting or double-confirming |
| Quiet-hours timing | Database (Convex scheduler, `nextSmsWindow`) | API (senders re-check `smsQuietHours`) | Scheduling is durable and atomic with the state write |
| Sending texts | API (notify route, `lib/meetings.ts`) | External (Mobile Message) | Credentials live in the Vercel env; Convex cannot import `lib/sms.ts` |
| Receiving YES and STOP | API (`/api/sms/inbound`) | Database (`confirmOptin`, `recordStop`) | The signature check needs the raw bytes at the edge of the app |
| Checkbox copy | Browser (BookingFlow renders `lib/content.ts`) | none | Copy-only change |

## Key Findings (code, read this session)

### Finding 1: the U-2b branch and how reachable it is
`convex/meetings.ts:243-261` [VERIFIED]:
```ts
    const same =
      args.mode === "scheduled"
        ? near.find((m) => m.email === args.email && m.mode === "scheduled" && m.startsAt === args.startsAt && isActive(m.status))
        : mine.find((m) => m.mode === "now" && isActive(m.status) && m.endsAt > now);
    if (same) {
      if (!same.cardToken) await ctx.db.patch(same._id, { cardToken: newToken() });
```
and `return { ok: true as const, id: same._id, existing: true };`. `mine` is the by-email index over the last `DAY_MS` (`convex/meetings.ts:232-235`). `book` returns `cardToken: final?.cardToken ?? ""` and drops `existing` (`convex/meetings.ts:557-564`). The route builds `cardUrl` from it and replies `cardUrl` (`app/api/meetings/route.ts`, the final `reply({ ok: true, status: result.status, cardUrl, when, message })`). [VERIFIED]

Reachability:
- **Scheduled.** The route rejects any `starts_at` not in `openSlots()` (`route.ts`, "open.some(...)" then 409). `openSlots` filters `meetings:busy`, which lists every active meeting (`convex/meetings.ts:188-200`, `lib/meetings.ts:103-114`). So the exact-slot repeat reaches `create` only when two requests race.
- **Start now.** There is no slot check, so the email alone suffices while the victim's now-meeting is active. [VERIFIED]
- **Email identity.** The route lowercases the email (`route.ts`: `text(body.email, 200).toLowerCase()`) and `create` compares by exact equality, so the repeat email is the booking's own email. Re-sending the invitation email to the submitted address therefore reaches only the booking's address. [VERIFIED]

### Finding 2: the SMS variant of U-2b
`recordSmsInviteConsent(phone, smsOptIn)` and `sendSmsInvite(result.id, name, phone, cardUrl, smsOptIn)` both use the request's `phone` (`app/api/meetings/route.ts:252-253`). The claim key is the meeting id, so a repeat request with a different, consented phone can claim an unclaimed invite key and text the existing meeting's link to that phone. The stored-checkbox rule in `create` (U-2) protects only `smsOptIn`, not the send. [VERIFIED: route.ts:45-116, convex/meetings.ts:249-260]

### Finding 3: consent storage, and the STOP-clearing defect
`convex/schema.ts:25-32` [VERIFIED]:
```ts
  smsConsents: defineTable({
    phone: v.string(),
    consentedAt: v.number(),
    kinds: v.array(v.string()),
    stopped: v.boolean(),
    stoppedAt: v.optional(v.number()),
    updatedAt: v.number(),
  }).index("by_phone", ["phone"]),
```
`sms:recordConsent` patches `stopped: false` on an existing row (`convex/sms.ts:43-47`, `kinds: [...new Set([...found.kinds, ...args.kinds])], stopped: false`). That is the U-1 "clears a stored STOP" defect, and OPTIN-05 forbids it. `sms:recordStop` inserts `consentedAt: 0, kinds: [], stopped: true` for an unknown number (`convex/sms.ts:62-70`). [VERIFIED]

Production may hold rows written by past ticked bookings: `recordConsent` runs whether or not SMS is configured, and no `MOBILE_MESSAGE_*` names are set in production, so no text was ever sent. [VERIFIED: route.ts:45-58; PROJECT.md:70] Their count is unknown; no live read was made. These rows carry `kinds` without proof of ownership, so the new gate must not trust `consentedAt` or `kinds` alone (D-04).

### Finding 4: send paths and the claim convention
`sms:recordInviteSms`, `confirmInviteSms` and `releaseInviteSms` (`convex/sms.ts:88-133`) implement claim-then-confirm-or-release on `smsInvites.by_meeting`. Any existing row reads as a duplicate. The plan text reuses the table with the key `${id}:plan-pdf` (`lib/meetings.ts`, `const key = \`${m._id}:plan-pdf\``). `meetings:notify` POSTs `{ id, kind }` to `/api/meetings/notify` with `x-site-key` (`convex/meetings.ts:568-587`), and the route dispatches the kinds `failed`, `recap`, `voice-recap`, `attendee-pdf` and `plan-sms` (`app/api/meetings/notify/route.ts`). [VERIFIED]

### Finding 5: the four consent gates that must change (OPTIN-04)
1. Booking invite: `if (!consent || consent.stopped || !consent.kinds.includes("invite")) return;` (`app/api/meetings/route.ts:79`).
2. Automatic plan text: `if (!consent || consent.stopped || !consent.kinds.includes("plan")) return;` (`lib/meetings.ts`, `sendPlanLinkText`).
3. Sweep: `if (!consent || consent.stopped || !consent.kinds.includes("plan")) continue;` (`convex/meetings.ts:904`).
4. In-call: `if (!consent.value || consent.value.stopped || !consent.value.kinds.includes(SMS_KINDS[kind].smsKind))` (`app/api/tavus/tools/send-resource/route.ts:173`).

[VERIFIED] All four also require `smsOptIn === true` on the meeting, and that check stays.

### Finding 6: current copy
- Hint: `"Two texts at most: your meeting link when you book and your Build Plan link after the call, sent between 8am and 8pm Sydney time. You can opt out at any time."`
- Label: `"Text me the meeting link"`

[VERIFIED: lib/content.ts:1159-1162] BookingFlow renders both (`components/booking/BookingFlow.tsx:221-228`) and shows `booking.states.pending` as the title whenever `cardUrl` is empty (`BookingFlow.tsx:176`). [VERIFIED]

Ming's refusal: `smsConsent: "I can only text you if you've opted in to texts. Ove confirms it in writing."` [VERIFIED: convex/lib/draft.ts:111] Only the tool route reads this line; the PAL prompt says "A text needs a stored opt-in." (`scripts/tavus-pal.mjs:257`). [VERIFIED]

### Finding 7: the inbound webhook today
- Order: fail closed without `MOBILE_MESSAGE_WEBHOOK_SECRET`, an 8 KiB bounded read, `X-MM-Timestamp` within 300 s, then HMAC-SHA256 over `<timestamp>.<raw bytes>` compared with `timingSafeEqual`.
- It then parses the body, and records `sms:recordStop` when `type === "unsubscribe" || (type === "inbound" && isStopMessage(message))`, using `auMobile(event.sender)` only.
- It answers `{ ok: true }` even when Convex throws.

[VERIFIED: app/api/sms/inbound/route.ts:15-92]

`STOP_WORDS = ["stop", "stopall", "unsubscribe", "cancel", "end", "quit", "opt out", "optout", "remove"]`; `isStopMessage` matches an exact word or the word followed by a space. [VERIFIED: lib/sms.ts:101-106]

### Finding 8: the flaky test
In `app/api/sms/inbound/route.test.ts`, "rejects missing, non-numeric, stale and future timestamps" computes `now = nowSeconds()` and signs `future` at `now + 301`. The route compares against its own `Math.floor(Date.now() / 1000)`. If a second ticks between the two reads, the difference is exactly 300, which passes `> 300`, and the request is accepted. This is recorded at STATE.md:145 and aimee-33-CONTEXT.md:190. [VERIFIED]

## Provider facts (Mobile Message)

| # | Fact | Source |
|---|------|--------|
| P1 | Inbound webhook payload fields: `to` ("Recipient's phone number"), `message`, `sender` ("The sender's ID or phone number"), `received_at`, `type` ("Either `inbound` or `unsubscribe`"), `original_message_id`, `original_custom_ref` ("Your custom reference for the original message. Empty if none was provided.") | [CITED: mobilemessage.com.au/api-documentation, Webhook Payload Structure] |
| P2 | Built-in opt-out: "A reply starting with stop, reply stop, unsubscribe, opt out or optout opts the sender out whatever rules you have"; "Webhook and 3CX actions still run, so your systems hear about the opt-out". Test inbound: "`type` is `unsubscribe` when the message was treated as an opt-out". Free text such as "please remove me" is a normal inbound message | [CITED: help.mobilemessage.com.au/sending-receiving-sms/inbound-automations; /how-unsubscribes-work; api-documentation, Simulating Inbound Messages] |
| P3 | Replies are supported from a Mobile Message dedicated number; with a custom sender ID "replies are not supported at all"; replies to your own mobile go to your phone | [CITED: help.mobilemessage.com.au/sending-receiving-sms/two-way-sms-basics-how-replies-work] |
| P4 | `{optout}` expands to exactly 20 characters: ` Opt out: Reply Stop` for dedicated or shared numbers, ` OptOut mb.st/XXXXXX` for alphanumeric or own-number senders. A dedicated number is an Australian mobile (`POST /v1/dedicated-numbers` error `invalid_number`: "`number` is not a valid Australian mobile number") | [CITED: api-documentation, {optout} token; Dedicated Numbers] |
| P5 | "A reply is matched on the two phone numbers involved. We link it to the most recent message sent to that mobile number from the number they replied to." `custom_ref` set at send "is returned on the reply as `original_custom_ref`" | [CITED: api-documentation, Matching a reply] |
| P6 | Webhooks use a 5 s connection and a 5 s response timeout. Any non-2xx or a timeout retries, up to 10 attempts with exponential back-off over about 4 hours. Signature headers are regenerated per attempt. Order is not guaranteed. "Make your handler idempotent" | [CITED: api-documentation, Webhook delivery, timeouts and retries] |
| P7 | Send result `status`: `"success"`, `"error"`, or `"blocked"` ("the recipient has unsubscribed and was not sent to"). An unsubscribed number is blocked for standard sends; "Any scheduled or pending messages to that number are automatically cancelled" | [CITED: api-documentation, Response fields; how-unsubscribes-work] |
| P8 | `shorten_urls` (Boolean or "auto"): "If omitted, your account default applies"; short links are `https://addr.au/XXXXXX` and are tracked per recipient | [CITED: api-documentation, Top-level parameters; Link shortening] |
| P9 | `custom_ref` (optional String) is a message object field | [CITED: api-documentation, Message object fields] |
| P10 | API concurrency: more than 5 simultaneous requests answer HTTP 429; there is no per-second cap | [CITED: api-documentation, Overview] |

## Standard Stack

No new library. Everything uses what the repo already runs. [VERIFIED: package.json]

| Library | Version | Purpose |
|---------|---------|---------|
| next | 16.3.6 | Route handlers (`app/api/**/route.ts`); no new route, and `after()` is not used |
| convex | ^1.46.0 | Schema, mutations, `ctx.scheduler.runAt` |
| convex-test | ^0.0.60 | Convex unit tests, including `finishAllScheduledFunctions` |
| vitest | ^5.0.3 | All suites (`npm test` = `vitest run`) |
| node:crypto | Node 24.18.0 | The existing HMAC check |

**Installation:** none.

## Package Legitimacy Audit

No external package is installed by this phase.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| none | | | | | | |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
Visitor form (/book)
   |  POST /api/meetings {email, phone, smsOptIn, mode, starts_at}
   v
Booking route --(scheduled)--> openSlots() --taken--> 409
   |
   v
meetings:book -> create (match email [+ slot] -> existing) -> arrange
   |  {id, status, cardToken, existing}
   v
Booking route
   |-- mailMeeting(cardUrl) --> booking's own email   (fresh or repeat)
   |-- reply: fresh -> {cardUrl}; existing -> {no cardUrl, pending copy}
   '-- box ticked? -> sms:requestOptin {meetingId}
                         |  reads meetings.phone + meetings.smsOptIn
                         v
             consent row by phone
             stopped ---------> nothing (STOP sticky)
             confirmed -------> schedule notify invite-sms @ nextSmsWindow
             pending ---------> add meeting to pendingMeetings, nothing sent
             capped ----------> nothing
             else ------------> optinDueAt, schedule notify optin-sms @ nextSmsWindow
                                          |
Convex scheduler --> meetings:notify --> /api/meetings/notify
                                          |-- optin-sms  -> sendOptinText  -> Mobile Message (custom_ref swc-optin, no link)
                                          '-- invite-sms -> sendInviteText -> Mobile Message (meeting link)

Handset reply --> Mobile Message --> POST /api/sms/inbound (HMAC, 5 min)
   |-- unsubscribe or STOP word --> sms:recordStop
   |-- inbound YES + original_custom_ref swc-optin --> sms:confirmOptin
   |        within 24 h of optinSentAt: confirmedAt, kinds invite+plan,
   |        schedule invite-sms for each pending meeting
   '-- anything else --> 200 ignore      (Convex error on a record -> 503 -> provider retries)

Post-call plan text / sweep / in-call sms-plan --> smsAllowed(consent, "plan") requires confirmedAt
```

### Recommended file touch list
```
convex/schema.ts                 # smsConsents: 5 optional fields
convex/lib/sms.ts                # constants, smsAllowed, normalizeAuMobile, sydneyHour, nextSmsWindow
convex/sms.ts                    # consentFor widened; recordConsent deleted; requestOptin, confirmOptin, markOptinSent, releaseOptin
convex/meetings.ts               # book returns existing; notify kinds; sweep gate; helpers imported
convex/lib/draft.ts              # SAY.smsConsent
app/api/meetings/route.ts        # repeat reply; requestOptin call; SMS code removed
app/api/meetings/notify/route.ts # optin-sms, invite-sms
app/api/sms/inbound/route.ts     # YES branch; 503 on Convex failure
app/api/tavus/tools/send-resource/route.ts  # smsAllowed gate
lib/sms.ts                       # smsOptinText, SMS_OPTIN_REF, isYesMessage, reply stop, sendSms(customRef, shorten_urls false, blocked)
lib/meetings.ts                  # sendOptinText, sendInviteText; sendPlanLinkText gate
lib/content.ts                   # hint
docs: MEETINGS-SETUP.md, docs/ming/00, 09, 26, 27, README.md
```

### Pattern 1: the repeat reply (FIX-07)
```ts
// app/api/meetings/route.ts (sketch; names per CONTEXT D-01)
type Booked =
  | { ok: false; reason: "slot_taken" | "rate_limited" | "busy" }
  | { ok: true; id: string; status: string; cardToken?: string; existing?: boolean; error: string };
// ...mailMeeting(...) unchanged, still with cardUrl, to the submitted (== stored) email
if (smsOptIn) await requestSmsOptin(result.id); // best-effort, no number logged
if (result.existing) return reply({ ok: true, status: result.status, when, message: booking.states.pending });
return reply({ ok: true, status: result.status, cardUrl, when, message: /* unchanged */ });
```
Source: `app/api/meetings/route.ts` [VERIFIED]. `booking.states.pending` is `"We’ve got your request and will email your video room link shortly."` [VERIFIED: lib/content.ts:1158].

### Pattern 2: requestOptin state machine (OPTIN-02, OPTIN-05)
```ts
// convex/sms.ts (sketch)
export const requestOptin = mutation({
  args: { secret: v.string(), meetingId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const id = ctx.db.normalizeId("meetings", args.meetingId);
    const meeting = id ? await ctx.db.get(id) : null;
    const phone = meeting?.smsOptIn === true && meeting.phone ? normalizeAuMobile(meeting.phone) : null;
    if (!meeting || !phone) return { action: "none" as const };
    const now = Date.now();
    const row = await ctx.db.query("smsConsents").withIndex("by_phone", (q) => q.eq("phone", phone)).first();
    if (row?.stopped) return { action: "stopped" as const };
    const due = nextSmsWindow(now);
    if (due === null) return { action: "none" as const };
    if (row?.confirmedAt !== undefined) {
      await ctx.scheduler.runAt(due, notifyRef, { id: meeting._id, kind: "invite-sms" });
      return { action: "invite" as const };
    }
    // upsert row with pendingMeetings = [id, ...rest].slice(0, OPTIN_PENDING_MAX)
    // outstanding: row.optinDueAt !== undefined && now < row.optinDueAt + OPTIN_TTL_MS -> "pending"
    // capped: (row.optinCount ?? 0) >= OPTIN_MAX_UNANSWERED && now - (row.optinSentAt ?? 0) < OPTIN_COUNT_WINDOW_MS -> "capped"
    // else patch optinDueAt = due; schedule notify optin-sms at due -> "request"
  },
});
```
`notifyRef = makeFunctionReference<"action", { id: GenericId<"meetings">; kind: string }, null>("meetings:notify")`, in the existing `ref` style (`convex/meetings.ts:31-47`). [VERIFIED pattern]

### Pattern 3: the inbound YES branch (OPTIN-03)
```ts
// app/api/sms/inbound/route.ts (after signature and parse, sketch)
const ref = typeof event.original_custom_ref === "string" ? event.original_custom_ref : "";
const stop = type === "unsubscribe" || (type === "inbound" && isStopMessage(message));
const yes = !stop && type === "inbound" && isYesMessage(message) && ref === SMS_OPTIN_REF;
if (!stop && !yes) return ack();
const phone = typeof event.sender === "string" ? auMobile(event.sender) : null;
if (!phone) return ack();
try {
  await convexCall("mutation", stop ? "sms:recordStop" : "sms:confirmOptin", { secret: toolSecret(), phone });
} catch {
  console.error("sms inbound failed", { hop: "convex" });
  return new Response(null, { status: 503 }); // provider retries, re-signed (P6)
}
return ack();
```

### Pattern 4: nextSmsWindow (quiet hours, D-15)
```ts
// convex/lib/sms.ts (dependency-free)
export function nextSmsWindow(now: number): number | null {
  const hour = sydneyHour(now);
  if (hour !== null && hour >= SMS_QUIET_END_HOUR && hour < SMS_QUIET_START_HOUR) return now;
  const HOUR = 3_600_000;
  let t = Math.ceil(now / HOUR) * HOUR; // Sydney offsets (+10/+11) are whole hours [ASSUMED A3]
  for (let i = 0; i < 24; i++, t += HOUR) if (sydneyHour(t) === SMS_QUIET_END_HOUR) return t;
  return null;
}
```

### Anti-Patterns to Avoid
- **Texting the request's phone.** Always read `meetings.phone` from the row (Finding 2).
- **Trusting `consentedAt` or `kinds`.** Legacy rows have both without proof. Gate only on `smsAllowed` (`confirmedAt`).
- **Any write that sets `stopped: false`.** No code path may clear STOP after this phase. Grep `stopped: false` in `convex/` and expect only inserts of new rows.
- **Sending from the webhook.** Schedule through Convex; the webhook must answer within 5 s (P6).
- **Logging the number or the message.** Use meeting ids or nothing (existing test style).
- **Counting the raw `{optout}` token.** Budget the expanded form (`expandOptOutToken`); braces cost two septets (aimee-29 D-01).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| At-most-once sends | New claim tables or flags | `sms:recordInviteSms` / `confirmInviteSms` / `releaseInviteSms` with a new key shape | Already race-safe and tested; the `:plan-pdf` key is the precedent |
| Delayed or quiet-hours sends | `setTimeout`, cron legs, provider `scheduled_for` | `ctx.scheduler.runAt` from the deciding mutation | Durable and atomic with the state write; a local STOP still blocks at send time |
| Opt-out wording | Hard-coded "Reply STOP" | the `{optout}` token | The provider picks the right text per sender (P4); aimee-29 D-01 removed hard-coded tails |
| Matching a reply to the request | Message-id storage | `custom_ref` `swc-optin`, read back as `original_custom_ref` | Documented by the provider (P5, P9) |
| Webhook authenticity | Anything new | The existing HMAC and freshness check | Already matches the provider spec |
| Australian mobile parsing | New regexes | `auMobile` (site) and `normalizeAuMobile` (Convex) | Two existing twins with identical rules |

**Key insight:** every hard part (claims, scheduling, signature, opt-out text) already has a tested primitive. The phase is a state machine and a set of gate swaps, not new infrastructure.

## Runtime State Inventory

This phase changes how stored consent is read, so the stored state matters.

| Category | Items Found | Action Required |
|----------|-------------|-----------------|
| Stored data | Production `smsConsents` rows may exist from past ticked bookings (written by `recordConsent` regardless of SMS config) with `kinds: ["invite","plan"]` and no proof; STOP rows (`consentedAt: 0`) may exist if any webhook ever fired (unlikely: no secret is set). Count unknown, not read live | Code edit only: the new gate requires `confirmedAt`, so legacy rows fail closed. No data migration. STOP rows keep blocking |
| Live service config | Mobile Message account: no sender, credentials or inbound webhook configured in production (PROJECT.md:70) | None in this phase. Phase 39 must set `MOBILE_MESSAGE_SENDER` to the dedicated number and register the inbound webhook; record this in MEETINGS-SETUP |
| OS-registered state | None: the phase adds no cron, scheduled job or OS task (it uses per-request Convex scheduler entries); the existing sweep changes only its plan-text consent gate | None |
| Secrets and env vars | `MOBILE_MESSAGE_API_USERNAME`, `MOBILE_MESSAGE_API_PASSWORD`, `MOBILE_MESSAGE_SENDER`, `MOBILE_MESSAGE_WEBHOOK_SECRET`, `SITE_SERVER_SECRET`: names unchanged | None. No new env name |
| Build artifacts | `convex/_generated/` is not touched (contract) | Convex deploy regenerates it in phase 38's entry step |

**Deploy order note:** deploy Convex (schema, `requestOptin`) before or together with the Vercel route. In between, the old route's `sms:recordConsent` call or the new route's `sms:requestOptin` call fails inside its try/catch and only logs. No text can go out either way, because production has no SMS credentials.

## Common Pitfalls

### Pitfall 1: the scheduled notify cannot resolve in convex-test
**What goes wrong:** `convex/sms.test.ts` loads only `./sms.ts` and `./lib/*.ts`, so a mutation that schedules `meetings:notify` fails when the scheduled functions run.
**How to avoid:** Add `"./meetings.ts"` (and whatever it imports at module level, as `convex/meetings.test.ts:11` does) to the glob, stub `fetch`, and assert notify bodies. Or put the scheduling tests in `convex/meetings.test.ts`.
**Warning signs:** "Could not find module" or an unresolved function errors after `finishAllScheduledFunctions`.

### Pitfall 2: quiet-hours time in tests
**What goes wrong:** Tests that run real `Date.now()` pass or fail with the wall clock.
**How to avoid:** Use `vi.useFakeTimers()` with `vi.setSystemTime` at known Sydney instants:
- `2026-07-01T02:00:00Z` (12:00 AEST): send now.
- `2026-07-01T12:00:00Z` (22:00 AEST): due `2026-07-01T22:00:00Z`.
- `2026-12-01T10:00:00Z` (21:00 AEDT): due `2026-12-01T21:00:00Z`.

### Pitfall 3: YES confirmed, but no link because the meeting is over
**What goes wrong:** A "Start now" visitor replies YES after the call ends; `sendInviteText` skips because `endsAt <= now`.
**How to avoid:** This is intended. The plan text still flows through the sweep within two days of the call (`PLAN_SMS_MAX_AGE_MS`), now that consent is confirmed. Test both.

### Pitfall 4: the YES arrives when attribution fails
**What goes wrong:** `original_custom_ref` is empty if the provider links the reply to a different message from the same number. That would be a later sign-in code text, which is the only other text a pending number could receive.
**How to avoid:** Fail closed (ignore). The next booking re-requests. Phase 39 (SMS-03) proves the live path.

### Pitfall 5: re-sending invites on webhook retries
**What goes wrong:** A webhook retry after a slow first delivery re-confirms and re-schedules.
**How to avoid:** `confirmOptin` writes nothing when `confirmedAt` is already set, and the per-meeting invite claim blocks a second text anyway.

### Pitfall 6: the alphanumeric default sender
**What goes wrong:** `smsConfig()` falls back to `SpectrumWeb` when `MOBILE_MESSAGE_SENDER` is unset (`lib/sms.ts:115`). A confirmation from it cannot be answered, and its `{optout}` becomes an `mb.st` link (P4), breaking "carries no link".
**How to avoid:** `sendOptinText` requires `auMobile(config.sender)` (D-06).

### Pitfall 7: hint and docs drift
**What goes wrong:** The hint is quoted in docs/ming/09 and MEETINGS-SETUP. aimee-29-07 required them to equal `lib/content.ts` exactly.
**How to avoid:** Paste the D-14 string; grep for the old "Two texts at most" and expect zero hits outside `.planning`.

### Pitfall 8: shared files with phases 34 and 35
**What goes wrong:** Merge conflicts in `convex/meetings.ts`, `convex/schema.ts` and `convex/lib/draft.ts`.
**How to avoid:** Keep hunks local (the `book` return, the notify union, the sweep plan leg, `smsConsents`, the single SAY string). CONTEXT code_context lists the overlap.

## Code Examples

### Confirmation text and YES matcher (lib/sms.ts)
```ts
export const SMS_OPTIN_REF = "swc-optin";
export function smsOptinText() {
  return `Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this.${SMS_OPTOUT_TOKEN}`;
}
export function isYesMessage(text: string) {
  const normalised = text.normalize("NFKC").toLowerCase().replace(/[^a-z]+/g, " ").trim();
  return normalised === "yes" || normalised === "y";
}
```
The expanded form is 122 characters (counted this session with `wc -c` over the 20-character stand-in): one GSM-7 segment.

### sendSms additions
```ts
export async function sendSms(to: string, message: string, config: SmsConfig, key?: string, customRef?: string): Promise<SmsResult> {
  // body: { shorten_urls: false, messages: [{ to, message, sender: config.sender, ...(customRef ? { custom_ref: customRef } : {}) }] }
  // failure: { ok: false, status, reason, blocked: result?.status === "blocked" }
}
```
`SmsResult` gains `blocked: boolean` on the failure arm. Callers in `app/api/auth/sms-hook/route.ts:37` are unaffected at runtime.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Checkbox equals consent; re-ticking clears STOP | Checkbox requests one confirmation; consent on a verified YES; STOP sticky | This phase | Closes U-1 |
| Booking route texts inline at booking time and drops texts in quiet hours | Convex schedules at the next window; the notify route sends | This phase | Confirmation and link still reach night bookers at 08:00 |
| Webhook acks 200 even when Convex fails | 503 on a record failure, so the provider retries (P6) | This phase | No silently lost STOP or YES |

**Deprecated/outdated:** `sms:recordConsent`, `recordSmsInviteConsent` and `sendSmsInvite` (route), and the "Two texts at most" hint.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The inbound webhook for a reply to the confirmation text carries `original_custom_ref: "swc-optin"` (documented, not yet observed live) | D-08, Pitfall 4 | YES never confirms; caught by SMS-03 in phase 39. The fix would be to drop the ref check (CONTEXT records the alternative) |
| A2 | A STOP reply's webhook arrives with `type: "unsubscribe"` (documented for test inbound as "identical to a real inbound message") | Finding 7, D-08 | Low: `isStopMessage` also catches inbound STOP text |
| A3 | Sydney's UTC offset is always a whole number of hours (+10 AEST, +11 AEDT), so stepping whole UTC hours finds 08:00 | Pattern 4 | A wrong hour; unit tests at both offsets catch it |
| A4 | The confirmation text is permissible under the Spam Act 2003 because the booker asked for texts by ticking the box and the message carries the opt-out | D-06 | Legal; the owner already chose double opt-in. Not verified against ACMA guidance (the ACMA page timed out this session) |
| A5 | `convex-test` runs a scheduled `meetings:notify` from a `convex/sms.ts` mutation when `./meetings.ts` is in the module glob | Pitfall 1 | Test harness only; the fallback is to put the tests in `convex/meetings.test.ts` |
| A6 | Production holds few or no legacy `smsConsents` rows | Runtime State | None: the gate fails closed either way |

## Open Questions (RESOLVED)

1. **Is the Mobile Message account dedicated to this site?**
   - What we know: the owner chose a dedicated number. The `custom_ref` check binds a YES to our confirmation text even on a shared account.
   - What's unclear: whether other systems send from the same number, which would only shift reply attribution.
   - Recommendation: no code action. Phase 39 confirms during SMS-03.
   - Disposition (RESOLVED): no code action; phase 39 confirms with a real reply (SMS-03).
2. **Should the operator be able to clear a stored STOP when a visitor asks to be texted again?**
   - What we know: OPTIN-05 forbids a booking from clearing it. Today only a manual Convex edit can.
   - Recommendation: deferred. Owner call if wanted (phase 42 docs).
   - Disposition (RESOLVED): deferred, matching the CONTEXT `<deferred>` list (operator STOP-reset path).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | vitest, tsc | yes | v24.18.0 | none needed |
| vitest | all suites | yes | ^5.0.3 (node_modules/.bin/vitest present) | none |
| TypeScript | `npx tsc --noEmit` | yes | node_modules/.bin/tsc present | none |
| Mobile Message account, dedicated number, webhook | live proof only | not configured in production | none | Out of scope: phase 39 |

**Missing dependencies with no fallback:** none for this phase (code only).

## Validation Architecture

`workflow.nyquist_validation` is true in `.planning/config.json`.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest ^5.0.3 with convex-test ^0.0.60 |
| Config file | `vitest.config.mts` |
| Quick run command | `npm test -- <file> [<file>...]` |
| Full suite command | `npm test` (then `npx tsc --noEmit`, `npm run lint`, `npm run build`, owned by phase 37 FIX-08) |

### Phase Requirements to Test Map
| Req ID | Behaviour | Test Type | Automated Command | File Exists? |
|--------|-----------|-----------|-------------------|-------------|
| FIX-07 | `book` returns `existing: true` with the same id for a scheduled repeat and a "now" repeat; a different email never matches | convex unit | `npm test -- convex/meetings.test.ts` | yes, extend |
| FIX-07 | A repeat reply has no `cardUrl`, no 32-hex token, no `/meeting/`, and message `booking.states.pending`; mail still goes to the submitted email with the card link; a fresh reply keeps `cardUrl` | route unit | `npm test -- app/api/meetings/route.test.ts` | yes, extend |
| FIX-07 | A repeat request with a different, ticked phone never texts it: `requestOptin` reads the stored phone (convex) and the route passes only `meetingId` | convex plus route unit | `npm test -- convex/sms.test.ts app/api/meetings/route.test.ts` | yes, extend |
| FIX-07 | `sendSms` posts `shorten_urls: false` and `custom_ref` when given, and reports `blocked` | lib unit | `npm test -- lib/sms.test.ts` | yes, extend |
| OPTIN-01 | The hint equals the D-14 string; `BANNED` matches neither it, `smsOptinText()` nor `SAY.smsConsent` | lib unit | `npm test -- lib/sms.test.ts` | yes, extend |
| OPTIN-02 | `requestOptin` cases: none, stopped (no write), confirmed (invite-sms), pending (no second schedule, meeting appended, max 3), capped, request (optin-sms at the window); a night booking is due at 08:00 Sydney in AEST and AEDT | convex unit | `npm test -- convex/sms.test.ts` | yes, extend (glob plus fetch stub) |
| OPTIN-02 | `sendOptinText` sends exactly once with the exact text, `custom_ref` `swc-optin` and no `http`; it refuses an alphanumeric sender before claiming; failure releases (claim and `optinDueAt`); `blocked` records STOP; legacy-only rows are treated as unconfirmed | lib unit | `npm test -- lib/meetings-optin.test.ts` | no: Wave 0 |
| OPTIN-02 | `smsOptinText()` is GSM-7, one segment on the expanded form, contains "Spectrum Web Co" and "YES", has no digit, `$` or `/` before the token, and ends with `{optout}` | lib unit | `npm test -- lib/sms.test.ts` | yes, extend |
| OPTIN-03 | `isYesMessage` truth table (YES, yes, " Yes! ", y, Y., "yes please", yeah, ok, "yes stop") | lib unit | `npm test -- lib/sms.test.ts` | yes, extend |
| OPTIN-03 | Signed inbound YES with the ref calls `sms:confirmOptin`; a YES without or with another ref, or an unsigned YES, does not; STOP wins over YES; a Convex failure answers 503; nothing logs a number or text | route unit | `npm test -- app/api/sms/inbound/route.test.ts` | yes, extend |
| OPTIN-03 | `confirmOptin` within 24 h sets `confirmedAt`, kinds invite and plan, and schedules invite-sms for each pending meeting; expired, stopped or already-confirmed rows write nothing; a second YES schedules nothing | convex unit | `npm test -- convex/sms.test.ts` | yes, extend |
| OPTIN-03 | `sendInviteText` texts the stored phone once (claim), only when confirmed, ticked and active, and holds in quiet hours; the notify route dispatches both new kinds and rejects unknown kinds | lib plus route unit | `npm test -- lib/meetings-optin.test.ts app/api/meetings/notify/route.test.ts` | partly: Wave 0 for the lib file |
| OPTIN-04 | Rows with kinds but no `confirmedAt` send no plan text (automatic and sweep) and no in-call `sms-plan`; in-call answers `consent` with the new `SAY.smsConsent`, and `stopped` with `SAY.smsStopped` | lib, convex and route unit | `npm test -- lib/meetings-attendee.test.ts convex/meetings.test.ts app/api/tavus/tools/send-resource/route.test.ts` | yes, extend (fixtures gain `confirmedAt`) |
| OPTIN-05 | `recordStop` then `requestOptin` writes nothing and schedules nothing; `recordStop` then YES stays stopped; `sms:recordConsent` no longer exists; a STOP or unsubscribe before and after confirmation both block every sender | convex plus lib unit | `npm test -- convex/sms.test.ts lib/meetings-optin.test.ts` | yes, extend plus Wave 0 |
| Flake | Timestamp window boundary is deterministic: ±300 accepted, ±301 rejected under a pinned clock | route unit | `npm test -- app/api/sms/inbound/route.test.ts` | yes, rewrite one case |

### Sampling Rate
- **Per task commit:** the quick command for the files that task touched.
- **Per wave merge:** `npm test -- convex/sms.test.ts convex/meetings.test.ts app/api/meetings app/api/sms lib/sms.test.ts lib/meetings-attendee.test.ts lib/meetings-optin.test.ts app/api/tavus/tools/send-resource`.
- **Phase gate:** `npm test` green, plus `npx tsc --noEmit` and `npm run lint` with 0 errors, before `/gsd-verify-work`.

### Wave 0 Gaps
- [ ] `lib/meetings-optin.test.ts`: covers OPTIN-02, OPTIN-03 and OPTIN-05 for `sendOptinText` and `sendInviteText`, mocking `@/lib/convex/server` and stubbing `fetch`, as in `lib/meetings-attendee.test.ts:1-40`.
- [ ] `convex/sms.test.ts` module glob: add `"./meetings.ts"` and its module-level imports, plus a fetch stub that records `/api/meetings/notify` bodies.

## Security Domain

`security_enforcement` is true, ASVS level 1, block on high.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | none (no sign-in surface touched) |
| V3 Session Management | no | none |
| V4 Access Control | yes | The card token is a bearer capability; the repeat reply must not disclose it (FIX-07). Texts go only to the meeting's stored, confirmed number |
| V5 Input Validation | yes | Webhook: 8 KiB cap, JSON object check, string-typed fields, `auMobile` on the sender, exact YES matcher, constant custom ref |
| V6 Cryptography | yes | Existing HMAC-SHA256 plus `timingSafeEqual`; no new crypto |
| V7 Error Handling and Logging | yes | No phone number or message text in logs; 503 without detail |
| V8 Data Protection | yes | Phone numbers stay in Convex; the idempotency and claim keys added here use meeting ids |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Repeat booking discloses another visitor's card token (U-2b) | Information disclosure | `existing` reply without `cardUrl`; email only to the matched (identical) address |
| Caller adds their own number to someone else's booking | Information disclosure | `requestOptin` reads the stored phone; `create` never changes phone or opt-in for a different phone |
| Booker enters someone else's number | Spoofing, abuse | Double opt-in: one link-free confirmation, nothing more without YES; one request per 24 h; 3 unanswered per 30 days; booking limits 3 per email and 5 per IP per day |
| Forged or replayed YES or STOP webhook | Spoofing, tampering | Existing HMAC over raw bytes plus a 5-minute freshness window; idempotent mutations |
| YES meant for another message on the account | Spoofing | `original_custom_ref === "swc-optin"` plus the 24 h window from `optinSentAt` |
| STOP bypass by re-booking | Elevation | STOP sticky; no code path sets `stopped: false` on an existing row |
| Token links routed through a link shortener | Information disclosure | `shorten_urls: false` |
| Lost opt-out on a Convex outage | Repudiation | 503 lets the provider retry up to 10 times (P6) |
| Enumerating bookings through repeat replies | Information disclosure (low) | Repeat and fresh replies differ only by the card; the pending copy does not say "already booked"; the scheduled vector is race-only |

## Sources

### Primary (HIGH confidence)
- Repository files read this session: `app/api/meetings/route.ts`, `app/api/meetings/route.test.ts`, `app/api/meetings/notify/route.ts`, `app/api/sms/inbound/route.ts` and its test, `app/api/tavus/tools/send-resource/route.ts`, `convex/sms.ts`, `convex/schema.ts`, `convex/meetings.ts` (create, book, notify, sweep, helpers), `convex/lib/sms.ts`, `convex/lib/draft.ts`, `convex/lib/fn.ts`, `lib/sms.ts`, `lib/phone.ts`, `lib/meetings.ts`, `lib/mailers.tsx`, `lib/email.ts`, `lib/ics.ts`, `lib/content.ts`, `components/booking/BookingFlow.tsx`, MEETINGS-SETUP.md, `.planning/milestones/v2.1-MILESTONE-AUDIT.md`, REQUIREMENTS.md, ROADMAP.md, PROJECT.md, STATE.md, aimee-33-CONTEXT.md and aimee-35-CONTEXT.md.
- `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/after.md`: considered for the webhook and rejected (D-07).
- https://mobilemessage.com.au/api-documentation: send parameters, `{optout}`, link shortening, response statuses, inbound webhook payload, reply matching, retries, signing, test inbound, dedicated numbers.

### Secondary (MEDIUM confidence)
- https://help.mobilemessage.com.au/sending-receiving-sms/how-unsubscribes-work: STOP handling, blocking, cancellation of scheduled sends.
- https://help.mobilemessage.com.au/sending-receiving-sms/inbound-automations: the built-in opt-out keyword list; the webhook still fires on opt-out.
- https://help.mobilemessage.com.au/sending-receiving-sms/two-way-sms-basics-how-replies-work: replies by sender type.

### Tertiary (LOW confidence)
- Spam Act applicability of the confirmation text (A4): not verified.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH. No new dependency; versions read from package.json.
- Architecture: HIGH. Every integration point was read; the patterns reuse tested primitives.
- Pitfalls: HIGH for the code pitfalls; MEDIUM for live attribution (A1), which phase 39 proves.

**Research date:** 2026-10-13
**Valid until:** 2026-11-12 (provider docs change often; re-check P1, P2 and P6 before phase 39)
