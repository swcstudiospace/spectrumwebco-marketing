# Phase 37.1: Memory Identity Verification - Research

**Researched:** 2026-10-13
**Domain:** Per-meeting email-ownership proof (a URL-fragment key in visitor emails, checked in the Convex `room:joinRoom` claim), plus fail-closed memory gates on Tavus `participant_tags`, the Hindsight writer and recall
**Confidence:** HIGH for the code seams, all read line by line this session. HIGH for the Next 16 `history.replaceState` contract and for Vercel Analytics capturing the full `location.href`, both read from the installed docs and the live script. MEDIUM for how mailbox link wrappers treat fragments.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
Verbatim from `aimee-37.1-CONTEXT.md` `<decisions>`:

#### The key
- **D-01:** Each meeting gets a random 32-hex `emailKey` when the meeting row is created, generated the same way `cardToken` is. It is never rotated. A repeat booking reuses its meeting's key.
- **D-02:** The meeting row gains `emailKey?: string` and `emailVerifiedAt?: number`. Both are optional, so the schema needs no migration. Legacy rows have neither and stay unverified forever (fail closed). Storing a hash instead of the raw key is the planner's call. Either way, comparison is constant-time, and the key never reaches a log line, an error body or a client other than through the visitor's email.

#### Where the key travels
- **D-03:** The key travels only inside the URL fragment of the meeting link, as `/meeting/<cardToken>#k=<emailKey>`, and only in emails sent to the booking's own address: the visitor's confirmation or card email and the repeat-booking resend to the matched address. The fragment never reaches a server, an access log or a referrer.
- **D-04:** The key is NEVER in:
  - the booking JSON reply (`cardUrl` stays plain, so the booking page's Join now opens an unverified call);
  - any SMS text, including the meeting-link text sent after YES (a confirmed phone proves the phone, not the email);
  - the owner's notification or recap emails;
  - calendar invites or ICS attachments;
  - push or webhook payloads;
  - logs.
  The plans must enumerate every place a meeting URL is built and prove each one.

#### Verification on join
- **D-05:** The room page reads `k` from `location.hash` and removes the fragment with `history.replaceState` before or at the join, so it is not bookmarked, shared or kept in history. It passes the value to `joinRoom` as `emailKey`. A malformed value is dropped; reading and parsing live in a small pure helper with unit tests.
- **D-06:** On every successful `joinRoom` path (new, rejoin, adopted), a presented key that matches marks `emailVerifiedAt = now` if it is unset. This is idempotent. On the new path, the mark lands before the Tavus conversation is created, so that conversation can carry memory tags. A missing or wrong key never fails or changes the join and never logs anything about the key. The join result does not echo the key.

#### Memory gates (all fail closed)
- **D-07:** Room conversations send `participant_tags` only when memory is on (`memoryOff()` false) and the meeting is email-verified when the conversation is created. A conversation created unverified keeps no tags for its whole life. A later verified rejoin reuses the existing conversation and does not re-create it.
- **D-08:** The consented voice follow-up sends `participant_tags` only when memory is on and its originating meeting is email-verified.
- **D-09:** The Hindsight writer (`memory:notes` / `remember`) retains nothing unless the meeting is email-verified when the write runs. An impersonator's call therefore cannot plant notes under the victim's tag.
- **D-10:** `draft:visitorTag` returns null unless the meeting resolved from the conversation is email-verified. The recall route then answers its existing "no note" line. There is no new spoken copy and no log line.

#### Copy and docs
- **D-11:** No booking-page copy changes. The existing "We've emailed your video room link to {email}" stands.
  - MEETINGS-SETUP (operator) explains that memory works only for calls joined through the emailed link and how CALL-07 is graded.
  - Ming's knowledge base gets one short, guarded line she may use if a visitor asks whether she remembers them and recall finds nothing: she keeps notes between calls only when the visitor joins from the link in their email.
  - No price, date, effort or team size anywhere, and the brand says SI.
- **D-12:** Past memories are not re-keyed. The product has not launched; production holds only QA history.

### Claude's Discretion
- Whether to store a hash of the key, and the exact helper names and file split.
- How the meeting page hands the key to `MingRoom` and `joinRoom`, following the existing pattern for the card token.
- Whether the harness join fixture needs an `emailKey` pass-through. The scenario counts stay as they are (sweep 72, resize 11, keyboard 12, cue 9, speech 4).
- Test placement, following the existing suites: convex-test for D-06 to D-10, route and lib suites for D-03 and D-04, and a unit suite for the fragment helper.

### Deferred Ideas (OUT OF SCOPE)
- Email verification before a booking is accepted, or hiding `cardUrl` from the booking reply: a larger product change, not requested.
- Per-visitor Hindsight banks (LATER-04).
- A new memory tag namespace that orphans past QA memories: unnecessary before launch.

### Out of scope (from `<domain>`)
Verifying email before a booking is accepted; changing who receives `cardUrl`; per-visitor Hindsight banks (LATER-04); re-keying past memories; any provider write or live call.
</user_constraints>

## Summary

Every memory surface keys on `participantTag(meeting.email)`, and the booking email is never verified. The booking reply hands the booker a working `cardUrl` [VERIFIED: `app/api/meetings/route.ts:106,171-177`]. The fix has three parts: a second 32-hex secret per meeting row, a link carrying it in a fragment that only the booking address receives, and a verified mark set inside the serialised `room:claimRoom` mutation. Each of the four memory surfaces then reads that mark and fails closed.

Three findings change the plan's shape.

1. **Most room conversations are created by the summon, not by `joinRoom`.** `meetings:book` runs `arrange()`. For `mode: "now"` that summons Ming and creates the Tavus conversation inline, before the booking route mails anything. For scheduled bookings it creates the conversation at `startsAt - LEAD_MS` (60 s), and the cron sweep does the same every minute [VERIFIED: `convex/meetings.ts:15,498-508,749-783`; `convex/crons.ts:5-10`]. `joinRoom` creates a conversation only when the visitor opens the room between 10 minutes and 1 minute before the start (`ROOM_LEAD_MS` vs `LEAD_MS`) or when the summon failed. In every other case it returns the summon's room on its rejoin path.
   - D-07 therefore has to gate `summonMeeting`'s `startRoom` call too (`convex/meetings.ts:459`). Without that gate, the summon is the leak: it creates the victim-tagged conversation for an impersonator's "now" booking.
   - The consequence: Tavus native `participant_tags` will attach only to scheduled calls whose visitor joins through the emailed link in that window. "Now" calls never get them.
   - Hindsight write and recall, which CALL-07 grades, are unaffected. They read the mark when they run, and an emailed-link rejoin marks the meeting before the visitor enters the room.
2. **Vercel Analytics sends the full `location.href`, fragment included, on the first pageview.** The live `script.debug.js` builds the event URL from `location.href` and only replaces the pathname, so the hash survives into the `o` field [VERIFIED: va.vercel-scripts.com/v1/script.debug.js, functions `n` and `I`]. `<Analytics />` and `<SpeedInsights />` sit in the root layout [VERIFIED: `app/layout.tsx:89-90`]. `MingRoom` mounts only after Convex's dynamic import resolves in an effect [VERIFIED: `components/ConvexProvider.tsx:19-27`; `components/draft/LiveCompanionDraft.tsx:394-399`], so a fragment read there is read after the pageview. Two changes follow: read and clear the fragment in `LiveCompanionDraft`, which mounts on the first client render, and strip fragments in a `beforeSend`, or D-03 ("never reaches a server") fails.
3. **Raw storage is required; a hash cannot satisfy D-01.** Mail is built in Next.js from the `meetings:book` return, including the repeat-booking resend, which must carry the same key again [VERIFIED: `app/api/meetings/route.ts:69-142`; `convex/meetings.ts:223-239,534-541`]. With only a hash stored, the resend could not rebuild the link without rotating the key.

**Primary recommendation:**
- Store a raw `emailKey` generated by the existing `newToken()` on insert only. Return it from `book`.
- Build `cardUrl#k=<key>` only for the visitor `mailMeeting` mail. The ICS, the reply and every SMS keep the plain `cardUrl`.
- Verify inside `claimRoom` with an XOR compare on the `open` and `claimed` states, and hand a `verified` boolean to `startRoom`.
- Gate `startRoom` and `startConsentedVoice` on an explicit `verified === true` field. Pass it from `joinRoom`, `summonMeeting` and `startVoice`.
- Gate `memory:notes` and `draft:visitorTag` on `emailVerifiedAt`.
- Read and clear the fragment in `LiveCompanionDraft` through a pure `lib/meeting-link.ts` helper, and add a fragment-stripping `beforeSend` to Analytics and Speed Insights.

## Project Constraints (from CLAUDE.md)

- `CLAUDE.md` is `@AGENTS.md`: "This is NOT the Next.js you know ... Read the relevant guide in `node_modules/next/dist/docs/` ... before writing any code. Heed deprecation notices." Read for this phase:
  - `01-app/01-getting-started/04-linking-and-navigating.md:345-414` (native `history.replaceState` integrates with the router);
  - `01-app/03-api-reference/05-config/01-next-config-js/reactStrictMode.md:8` (Strict Mode is on by default in the App Router) [VERIFIED].
- Brief rules:
  - Read-only research.
  - Convex code uses `./lib/fn` plus `makeFunctionReference`, with no codegen.
  - Env reads use `process.env.NAME?.trim()`.
  - Tests prove behaviour, not source text.
  - No price, date, effort or team size (`BANNED` in `convex/lib/draft.ts`).
  - The brand says SI.
- Do not run `npx convex codegen`; do not touch `convex/_generated`. Logs carry ids and reasons only.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| MEM-01 | Each booking gets a secret email key that travels only in the meeting link of emails sent to the booking's own address, inside the URL fragment. Joining with that key marks the meeting email-verified on the new, rejoin and adopted paths; a missing or wrong key joins normally without marking it | Key handling (Q5), link inventory (Q1, carries-key rows), joinRoom (Q2), Patterns 1-3 |
| MEM-02 | A call whose meeting is not email-verified starts with no Tavus memory tags and retains no Hindsight notes, and its recall answers as when no note exists; the voice follow-up uses tags only when its meeting is verified | participant_tags (Q3, including the summon gap), writer and recall (Q4), Pattern 4 |
| MEM-03 | The key never appears in the booking reply, an SMS, an owner email, a calendar invite or a log line, and the room removes it from the address bar once read | Link inventory (Q1, never-carries rows), room page (Q6), analytics `beforeSend` (Pitfall 2), Validation map |
| MEM-04 | MEETINGS-SETUP and Ming's knowledge base say call memory works only when the visitor joins through the link in their email | Docs sites (Q8 docs), Open Question 3 |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Generate and store `emailKey` | Database (Convex `meetings:create` insert) | — | The row is the single source; `newToken()` already lives there |
| Return the key for mail | API (Convex action `meetings:book` → Next route) | — | Mail is built in Next.js from the `book` result, fresh and repeat |
| Build the keyed visitor link | API (Next `app/api/meetings/route.ts`) | `lib/meeting-link.ts` (pure) | The only place both `cardUrl` and the visitor mail exist |
| Read and clear `#k=` | Browser (`LiveCompanionDraft` effect) | `lib/meeting-link.ts` (pure parse) | Must run before analytics and before history keeps it |
| Verify and mark | Database (Convex `room:claimRoom` mutation) | Action `room:joinRoom` forwards the arg | Serialised with the lease; the mark lands before any create |
| Decide `participant_tags` | API (Convex `lib/tavus.ts` `startRoom`/`startConsentedVoice`) | Callers pass `verified` | One fail-closed gate per create |
| Writer gate | Database (Convex `memory:notes` internalQuery) | `memory:remember` action | Fresh read at write time, also on the retry |
| Recall gate | Database (Convex `draft:visitorTag`) | Next recall route (unchanged) | Null already maps to the "no note" line |
| Fragment redaction in telemetry | Browser (client wrapper around `@vercel/analytics`, `@vercel/speed-insights`) | — | Functions cannot cross from the server layout |

## Q1. Meeting links: every build or send site, classified

`cardPath` is the only path builder: `export function cardPath(token: string) { return \`/meeting/${token}\`; }` [VERIFIED: `convex/lib/draft.ts:137-139`]. The listing below is exhaustive. A repo-wide grep for `cardPath|cardUrl|/meeting/|cardToken` across `app lib convex components scripts emails` was read site by site, and Convex builds no URL of its own: grep for `siteUrl|SITE_URL|/meeting` in `convex/lib/tavus.ts` and `convex/sms.ts` found nothing.

| # | Site | Recipient / sink | Today | Class |
|---|------|------------------|-------|-------|
| 1 | `app/api/meetings/route.ts:106` builds `cardUrl`; `:109-118` passes it to `mailMeeting` visitor arg; `lib/mailers.tsx:80-88` renders it as `MeetingInvite meetingUrl` (`emails/MeetingInvite.tsx:53,55` button and visible fallback URL) | Visitor, `to: email` only, no bcc (`lib/mailers.tsx:83-88`) | plain | **carries-key (D-03)**: the confirmation/card email |
| 2 | Same call on a repeat booking (`result.existing`, `route.ts:109` runs before the `:169` early return); `create` matched on the same email (`convex/meetings.ts:219-223`) | Visitor, matched address | plain | **carries-key (D-03)**: repeat-booking resend |
| 3 | `route.ts:120-127` ICS `description` and `url` from `cardUrl` | Visitor attachment, but a calendar invite | plain | **never (D-04)** |
| 4 | `route.ts:171-177` reply `cardUrl`; rendered as Join now by `components/booking/BookingFlow.tsx:154,185` | Booker's browser | plain | **never (D-04)** |
| 5 | `route.ts:110-142` owner arg to `mailMeeting` (`MeetingNotification`, no URL field passed) | Owner | no link | **never (D-04)** |
| 6 | `app/api/meetings/notify/route.ts:74` `MeetingNotification roomUrl: meeting.roomUrl` (Tavus room URL, not the card link) | Owner | no card link | **never (D-04)** |
| 7 | `lib/meetings.ts:132-143` owner recap `recapEmail`/`voiceRecapEmail` → `MeetingRecap` (only `voiceUrl`, `emails/MeetingRecap.tsx:243`) | Owner | no card link | **never (D-04)** |
| 8 | `lib/meetings.ts:175-188` `sendAttendeePdf` → `mailBuildPlanPdf`, which **bcc's the owner** (`lib/mailers.tsx:163-174`) and embeds `cardUrl` in the PDF (`lib/build-plan-pdf.tsx:123,290,332`) | Visitor + owner bcc | plain | **never (D-04)**: an owner copy. Byte parity with the public PDF route also requires plain (`app/meeting/[token]/plan.pdf/route.ts:31-34`) |
| 9 | `app/meeting/[token]/plan.pdf/route.ts:34` PDF content | Public token download | plain | **never** |
| 10 | `app/api/tavus/tools/send-resource/route.ts:51-53,92` `cardUrlFor` → `mailResource`, `mailResourceOverview` (`:101,117`) | Visitor (no bcc) | plain | **never (recommended)**: not in D-03's list |
| 11 | `send-resource/route.ts:131-141` in-call `mailBuildPlanPdf` | Visitor + owner bcc | plain | **never (D-04)** |
| 12 | `send-resource/route.ts:150-157` `mailCardLink` → `emails/MeetingCardLink.tsx:20-24` ("Your draft notes link") | Visitor (no bcc) | plain | **decision**: see Open Question 2; recommended plain |
| 13 | `send-resource/route.ts:201-205` in-call `sms-plan` text `${cardUrl}/plan.pdf` | Visitor phone | plain | **never (D-04)** |
| 14 | `lib/meetings.ts:284-290` post-email plan SMS (`smsPlanPdfText`) | Visitor phone | plain | **never (D-04)** |
| 15 | `lib/meetings.ts:507-510` post-YES invite SMS (`smsInviteText`) | Visitor phone | plain | **never (D-04)** |
| 16 | `lib/meetings.ts:373-483` opt-in SMS (`smsOptinText`) | Visitor phone | link-free | **never** |
| 17 | `convex/meetings.ts:545-562` notify payload `{ id, kind }` (body at `:555`) | Convex → Next | no link | **never (D-04 webhook)** |
| 18 | Tavus create bodies (`convex/lib/tavus.ts:132-155,208-224`): `callback_url` carries `siteKey`, `conversational_context` has no URL | Tavus | no card link | **never (D-04 webhook)** |
| 19 | Push | — | none exist (grep for webpush, Slack or Discord webhooks found nothing) | n/a |
| 20 | Logs: `route.ts:58,90-94,107,144,159-163`; `convex/room.ts:157,198`; `convex/meetings.ts:438,474` | Logs | ids, states, error text only | **never (D-04)**: the key must not be added |
| 21 | `scripts/render-emails.tsx:201` static sample `meetingUrl` | Local preview | sample token | **never** |
| 22 | Browser telemetry: `app/layout.tsx:89-90` Analytics and Speed Insights read `location.href` | Vercel | **would carry the fragment** | **never (D-03)**: needs `beforeSend` (Pitfall 2) |

**Net change:** exactly one producer of a keyed URL, the booking route's visitor mail, used fresh and on repeat. Recommended shape: keep `cardUrl` plain for the ICS (`:125-126`) and the reply (`:174`), and pass `cardUrl: keyedCardUrl(cardUrl, result.emailKey)` into `mailMeeting`'s visitor arg only. `mailMeeting` needs no change: it forwards `props.cardUrl` to `MeetingInvite` (`lib/mailers.tsx:80,87`).

## Q2. joinRoom: paths and where the mark lands

Today, verbatim [VERIFIED: `convex/room.ts:53-58,139-151`]:
```ts
type Claim =
  | { state: "missing" }
  | { state: "blocked"; reason: "early" | "over"; opensAt?: number }
  | { state: "open"; url: string; name: string; conversationId: string }
  | { state: "pending" }
  | { state: "claimed"; meeting: Brief };
...
export const joinRoom = action({
  args: { token: v.string() },
  handler: async (ctx: ActionCtx, args): Promise<JoinResult> => {
...
    const claim = await ctx.runMutation(claimRoomRef, { token: args.token });
    if (claim.state === "missing") return { ok: false, reason: "missing" };
    if (claim.state === "blocked") return { ok: false, reason: claim.reason, ...(claim.opensAt ? { opensAt: claim.opensAt } : {}) };
    if (claim.state === "open") return { ok: true, url: claim.url, name: claim.name, conversationId: claim.conversationId, ...chapterMap };
    if (claim.state === "pending") return { ok: false, reason: "pending" };
```

| Path | Where | What happens |
|------|-------|--------------|
| Rejoin | `claimRoom` `:76-78` (`access.state === "rejoin" && meeting.roomUrl` → `open`), returned at `joinRoom:150` | No create. Usually the summon's conversation |
| Adopted | `claimRoom` returns `claimed` (lease stamped at `:87`); `joinRoom:155-171`: `roomUncertainAt` set → `findRoom(roomMarker(id))` → `saveRoomRef` → ok | No create; adopts an earlier attempt's conversation |
| New | `claimed` → `:172-175` `tavusReady` → `:183-196` `startRoom` → `:210` `saveRoomRef` → ok | The only create in `joinRoom` |
| Not successful | `missing`, `blocked` (early/over), `pending`, `not_configured` (`:172-175`), `failed`/`pending` after a start error (`:197-208`) | — |

**Where the mark must land:** in `claimRoom` (`convex/room.ts:70-107`), the serialised `internalMutation` that every path passes through first.
- Add `emailKey: v.optional(v.string())` to `claimRoom` and `joinRoom` args.
- In `claimRoom`, after `byToken` and `roomAccess`, when the outcome is `open` or `claimed`, compare the key with `meeting.emailKey`. On a match with `emailVerifiedAt` unset, patch it to `now`.
  - On the `claimed` branch, fold the mark into the existing `ctx.db.patch(meeting._id, { roomClaimedAt: now })` at `:87`.
  - Add `verified: boolean` to the internal `Brief` (`:33-51`), computed after the patch.
- `joinRoom` then calls `startRoom({ ..., verified: meeting.verified })` at `:183`.

This covers D-06 with one site.
- Rejoin and adopted get the mark before returning.
- On the new path the mark commits in the same transaction as the lease, strictly before `startRoom`.
- `JoinResult` (`convex/lib/room.ts:44-46`) is unchanged, so the result echoes nothing and every existing exact `toEqual` join assertion stays valid.

Trade-off to note in the plan: on the `claimed` branch the mark lands before the join's outcome is known. A Tavus failure (`failed`, `not_configured`, uncertain `pending`) can therefore leave the meeting verified. That is inherent to D-06's "before the Tavus conversation is created". It is harmless, because the matching key proves email ownership whatever Tavus does. Do not mark on `pending` or `blocked`: neither is a successful path, and a `pending` visitor's retry lands on `open` or `claimed` and marks then.

## Q3. participant_tags today, the voice follow-up, and where to read the flag

Both creates gate only on memory, verbatim [VERIFIED: `convex/lib/tavus.ts:5,138,214`]:
```ts
export const memoryOff = () => process.env.TAVUS_MEMORY === "off";
        ...(memoryOff() ? {} : { participant_tags: [await participantTag(visit.email)] }),
      ...(memoryOff() ? {} : { participant_tags: [await participantTag(visit.email)] }),
```
`Visit` (`:7-23`) has no verification field.

**Three call sites create conversations**, so three must pass the flag:

| Caller | Line | Where the flag comes from |
|--------|------|---------------------------|
| `room:joinRoom` new path | `convex/room.ts:183` | `claim.meeting.verified` (new Brief field, computed in `claimRoom` after the mark) |
| `meetings:summonMeeting` (book "now", scheduled `runAt`, sweep) | `convex/meetings.ts:459` | `claimSummon` returns the full fresh row `{ ...m, ... }` (`:347`), so `Boolean(meeting.emailVerifiedAt)` |
| `voice:startVoice` | `convex/voice.ts:118` | `claimVoice` (`:46-73`) reads the row; add `verified: Boolean(meeting.emailVerifiedAt)` to its `Meeting` brief (`:9-21`, `:59-71`) |

**Make the gate fail closed at runtime:** `...(memoryOff() || visit.verified !== true ? {} : { participant_tags: [...] })` with `verified?: boolean` on `Visit`. TypeScript cannot enforce a required field here: `tsconfig.json` excludes `convex`, and there is no `convex/tsconfig.json` [VERIFIED: `tsconfig.json:39-42`; `ls convex/tsconfig.json` → missing]. A forgotten caller therefore defaults to no tags.

**How the voice follow-up finds its meeting:**
- The `voice-followup` tool route resolves `draft:meetingForVoice` by the intro conversation id, then calls `voice:startVoice({ id })` [VERIFIED: `app/api/tavus/tools/voice-followup/route.ts:12-18`; `convex/draft.ts:219-226`].
- `findMeetingByConversation` checks `tavusConversationId` first, then `voiceConversationId` [VERIFIED: `convex/lib/conversation.ts:5-17`]. The voice room is stored on the same row (`saveVoice`, `convex/voice.ts:83-96`).
- So "originating meeting" is the same row, and `emailVerifiedAt` on it is the flag.

**The summon gap (key finding 1):**
- `arrange` summons inline for `mode === "now"` (`convex/meetings.ts:503-505`) inside `meetings:book`, which the route awaits before mailing (`route.ts:69,109`).
- Scheduled bookings summon at `startsAt - LEAD_MS` with `LEAD_MS = 60_000` (`:15,507`), and the sweep summons due rows (`:763-773`).
- The room opens to `joinRoom` at `startsAt - ROOM_LEAD_MS`, with `ROOM_LEAD_MS = 10 * 60_000` (`convex/lib/room.ts:7,33-35`).
- Under D-07 as written, summon-created conversations are almost always unverified, so untagged. The tests should prove this.
- The existing test "opens a captioned room inside the window and leaves the scheduled summon with nothing to do" (`convex/meetings.test.ts:1561-1590`) shows the join-first case: the visitor creates, and the summon is `skipped`.

## Q4. Writer and recall

**Writer timing:**
- `meetings:tavusEvent` schedules `memory:remember` with `runAfter(0)` on the first meet `transcription_ready` only [VERIFIED: `convex/meetings.ts:629-632`]. That is after the call ends, long after any join.
- `remember` passes only `{ id }`. The tag and the meeting are read fresh inside `memory:notes` at run time, and the 5-minute retry re-runs `notes` [VERIFIED: `convex/memory.ts:23-33,35-59`].
- The gate therefore belongs in `notes`, verbatim today:
```ts
    if (memoryOff()) return null;
    const meeting = await ctx.db.get(args.id);
    if (!meeting?.email) return null;
```
  Add `|| !meeting.emailVerifiedAt` to the second check.
- No stale-meeting risk: the action carries no meeting snapshot. The voice branch never schedules a write (`convex/meetings.ts:580-614`).

**Recall:**
- `draft:visitorTag` resolves the meeting from either the intro or the voice conversation id through `byConversation` → `findMeetingByConversation` [VERIFIED: `convex/draft.ts:23-26,228-238`]. Verbatim:
```ts
    if (memoryOff()) return null;
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting?.email) return null;
    return { tag: await participantTag(meeting.email), id: meeting._id };
```
  Add `|| !meeting.emailVerifiedAt`.
- The route already maps null to `FAIL`, the same spoken line as an empty recall: `const FAIL = "I don't have that in front of me. Ove will confirm it in writing.";` and `if (!found.ok || !found.value) return speak({ ok: false, reason: "missing", say: FAIL });` [VERIFIED: `app/api/tavus/tools/recall-hindsight/route.ts:8,18-19`]. No route change is needed and no log is added (D-10).

## Q5. Key handling

**Generator:** verbatim [VERIFIED: `convex/meetings.ts:137-141`]:
```ts
function newToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
```
- It is used in the `create` mutation for `cardToken` at insert (`:263-270`) and as a repeat backfill (`:224`).
- Convex mutations run on a seeded strong PRNG with a per-invocation seed [CITED: docs.convex.dev/functions/runtimes, "Using randomness and time in queries and mutations"]. This already secures `cardToken` in production, so the same generator suits `emailKey` (D-01).
- Add `emailKey: newToken()` to the insert only. Do **not** copy the `:224` backfill: a repeat of a legacy row must stay keyless (D-02).
- Return `emailKey: final?.emailKey ?? ""` from `book` next to `cardToken` (`:534-541`).

**Constant-time compare:**
- The default Convex runtime has Web Crypto but no Node APIs: "this module is bundled for the default Convex runtime ... which has SubtleCrypto but no Node APIs" [VERIFIED: `convex/lib/tavus.ts:25-26`]. No file uses `"use node"` (grep), so `node:crypto.timingSafeEqual` is unavailable.
- The repo's existing constant-time idiom is the XOR loop in `guard`, duplicated in `convex/meetings.ts:143-149`, `convex/voice.ts:36-42` and `convex/draft.ts:15-21`:
```ts
  if (!expected || secret.length !== expected.length) throw new Error("unauthorized");
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  if (diff !== 0) throw new Error("unauthorized");
```
- It throws, so add a boolean sibling as a pure export in `convex/lib/room.ts`:
  - `EMAIL_KEY = /^[a-f0-9]{32}$/`, the same shape as `TOKEN` in `convex/room.ts:14`;
  - `emailKeyMatches(stored, presented)`, which returns false unless both pass `EMAIL_KEY`, then runs the XOR loop.
- Pre-validating both to 32 characters removes the length side channel.
- Test it in the existing `convex/lib/room.test.ts`.

**Hash vs raw: store raw.** The repeat-booking resend (D-01, D-03) rebuilds the link from the `book` result long after the insert. A stored hash would force rotation, which D-01 forbids. The raw key then reaches the Next server, never a browser, through:
- `book`;
- `meetings:get` (secret-guarded, returns the whole doc, `convex/meetings.ts:280-287`);
- the `tavusEvent` return to the webhook (`:633`).

The public token queries are field-allowlisted and must stay so: `draft:publicCard` `PUBLIC_KEYS` (`convex/draft.ts:240-257`), `room:roomInfo` `factsOf` (`convex/room.ts:26-31,216-223`) and `meetings:buildPlanForToken` (`convex/meetings.ts:292-303`). Stripping `emailKey` from `meetings:get` and `tavusEvent` is optional hardening; no current reader logs those docs (the route logs were read).

## Q6. Room page, hand-off and safe fragment handling

**Route:**
- `app/meeting/[token]/page.tsx` re-exports `app/meetings/[token]/page.tsx` [VERIFIED: both files]. That page is a server component: it validates the token, fetches `draft:publicCard`, and renders `<LiveCompanionDraft token={token} initialCard={card} />`.
- `LiveCompanionDraft` (`"use client"`) renders `OfflineDraft` until `useConvexReady()`, then `LiveSubscriber`, which renders `<MingRoom token={token} ... />` [VERIFIED: `components/draft/LiveCompanionDraft.tsx:361-399`, room at `:385`].
- `MingRoom` keys an owner by token (`:592-597`). The owner's mount effect builds `openRoom`, which calls `joinRef.current({ token })` [VERIFIED: `components/draft/MingRoom.tsx:60,611,830,986-990,1113`]. The call is typed `makeFunctionReference<"action", { token: string }, JoinResult>("room:joinRoom")`.
- `joinRoom` is called only when the visitor opens the room, never on page load.

**Where to read and clear:** in `LiveCompanionDraft`, not `MingRoom`.
- `ConvexClientProvider` loads `convex/react` with a dynamic import inside a `useEffect` [VERIFIED: `components/ConvexProvider.tsx:19-27`]. `MingRoom` therefore mounts in a later commit than the first pageview effect of `<Analytics />` (`app/layout.tsx:89`).
- `LiveCompanionDraft` is in `{children}`, which precedes `<Analytics />` in tree order (`app/layout.tsx:84,89`), so its mount effect runs in the first passive pass [ASSUMED: React runs sibling subtrees' passive effects in tree order].
- `beforeSend` (Pitfall 2) makes this independent of ordering anyway.

**Recommended shape:**
- `const keyRef = useRef<string | null>(null)` in `LiveCompanionDraft`.
- A mount `useEffect` that calls a pure `takeEmailKey(window.location, window.history)` from `lib/meeting-link.ts`. When the hash contains a `k` parameter, valid or not, it calls `history.replaceState(null, "", pathname + search)`. It returns the key only if it matches `EMAIL_KEY`.
- Assign with `keyRef.current ??= ...`.
- Pass the ref object down (`<MingRoom ... emailKeyRef={keyRef} />` → owner). `openRoom` reads it at call time: `joinRef.current({ token, ...(key ? { emailKey: key } : {}) })`.
- A ref object keeps the `[token, lifecycle]` effect deps unchanged. This follows the existing `joinRef.current = join` pattern (`MingRoom.tsx:828-831`).
- Widen `joinRoomRef`'s arg type to `{ token: string; emailKey?: string }`.

**Safety rules:**
- *SSR:* touch `window` only inside the effect. Do not read it in render or in a `useState` initializer, which also runs on the server.
- *Strict Mode* is on by default in the App Router [VERIFIED: `reactStrictMode.md:8`]. The simulated remount re-runs the effect after the first run cleared the hash, so the `??=` guard must not overwrite the key with null.
- *Router integration:* "Next.js allows you to use the native `window.history.pushState` and `window.history.replaceState` methods ... `pushState` and `replaceState` calls integrate into the Next.js Router", and the docs' own example passes `null` as state: `window.history.replaceState(null, '', newPath)` [VERIFIED: `node_modules/next/dist/docs/01-app/01-getting-started/04-linking-and-navigating.md:345-347,414`]. Use that form, not `router.replace`, which would refetch the RSC payload.
- *No-op when absent:* skip `replaceState` when there is no `k` parameter, so the QA harness and every ordinary visit are untouched.
- *Refresh:* after clearing, a refresh has no key. The meeting stays verified if the first join marked it; otherwise the visitor clicks the email again. Fail closed, by design.
- *Existing hash readers:* `pinTop` and the layout's inline script skip scroll-to-top when `location.hash` is set (`lib/motion/index.ts:36-38`; `app/layout.tsx:66`). Cosmetic only, as the inline script runs before the clear.

## Q7. Harness

No change is required.
- `qa-harness/stubs/convex-react.ts` `useAction` returns a closure that ignores its arguments and branches on the function name and `__QA__.join` [VERIFIED: `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts:37-49`]. An extra `emailKey` changes nothing.
- The harness mounts `<LiveCompanionDraft token={QA_TOKEN} ... />` on a page whose URL carries no fragment [VERIFIED: `qa-harness/entry.tsx:84`; `qa-harness/shell.mjs:46-48`]. So the new effect finds no `k` and never calls `replaceState`, and the cell counts are unaffected.
- `tsconfig.json` includes `**/*.ts` (`:31-37`), so the stub is type-checked. Its own signature `(args: { token: string }) => Promise<unknown>` is independent of `MingRoom`'s import types, which come from the real `convex/react`, and still compiles.
- The bundle must be rebuilt (`node build.mjs`) before the sweep because `LiveCompanionDraft` changes.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| convex | 1.46.0 (installed) | Schema fields, mutation-side mark, scheduler | Existing backend [VERIFIED: `node_modules/convex/package.json`] |
| next | 16.3.6 | Native `history.replaceState` with router sync | Documented in the installed docs [VERIFIED: package.json in node_modules] |
| react | 19.2.8 | `useRef` and `useEffect` for the read-once hand-off | Existing |
| Web Crypto `getRandomValues` | runtime | Key generation via the existing `newToken()` | Same as `cardToken` |
| `@vercel/analytics`, `@vercel/speed-insights` | 2.0.1, 2.0.0 | `beforeSend` redaction hook | Already mounted; documented redaction API [CITED: vercel.com/docs/analytics/redacting-sensitive-data] |

### Supporting (tests)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| convex-test | 0.0.60 | Book, join, summon, voice, writer, recall with stubbed fetch | `convex/meetings.test.ts`, `convex/memory.test.ts`, `convex/draft.test.ts` |
| vitest | 5.0.3 | `convex` (edge-runtime) and `node` projects | All [VERIFIED: `vitest.config.mts:6-24`] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Raw `emailKey` | SHA-256 of the key | Breaks the repeat resend without rotation (D-01). Rejected |
| Raw random key | HMAC(secret, meeting id) | Not "generated the same way cardToken is" (D-01); couples to `SITE_SERVER_SECRET` rotation. Rejected |
| Mark in `claimRoom` | A separate `room:verifyEmail` mutation called on each path | Three call sites, and still marks before success on the new path. Rejected |
| Read the fragment in `MingRoom` | `LiveCompanionDraft` | `MingRoom` mounts after Convex's dynamic import, later than the analytics pageview |
| `router.replace` | `history.replaceState(null, "", path)` | `router.replace` refetches; the native call is documented and router-synced |

**Installation:** none.

## Package Legitimacy Audit

No package is installed. The gate does not apply; `package.json` and the lockfile stay unchanged.

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
POST /api/meetings (Next)
  └─ convexCall action meetings:book
       ├─ meetings:create (mutation)
       │    ├─ repeat (same email+slot / active now)  → existing row; emailKey untouched (legacy stays keyless)
       │    └─ insert { cardToken: newToken(), emailKey: newToken() }
       ├─ arrange → summonMeeting (now: inline; scheduled: runAt start-60s; sweep: each minute)
       │    └─ claimSummon (fresh row) → startRoom({ ..., verified: Boolean(row.emailVerifiedAt) })  ← usually false
       └─ returns { id, status, cardToken, emailKey, existing }
  ├─ cardUrl = origin + /meeting/<cardToken>            → reply (fresh only), ICS, BookingFlow "Join now"   [plain]
  └─ mailUrl = cardUrl + "#k=" + emailKey               → mailMeeting visitor (MeetingInvite)              [keyed]
       owner MeetingNotification: no URL

Visitor clicks emailed link  /meeting/<cardToken>#k=<key>   (fragment never sent in the HTTP request)
  └─ server page renders LiveCompanionDraft (client)
       ├─ mount effect: takeEmailKey(location, history) → replaceState(null,"",path+search); keyRef = key|null
       ├─ Analytics/SpeedInsights beforeSend: strip "#..." from event.url
       └─ (Convex ready) MingRoom → visitor clicks open → joinRoom({ token, emailKey? })
             └─ claimRoom (mutation, serialised)
                  ├─ missing / blocked / pending → no mark
                  ├─ open (rejoin): emailKeyMatches → patch emailVerifiedAt (if unset) → return room
                  └─ claimed: patch { roomClaimedAt, emailVerifiedAt? } → Brief.verified
                        ├─ adopted: findRoom → saveRoom (tags as created earlier)
                        └─ new: startRoom({ ..., verified }) → participant_tags iff !memoryOff && verified

During call: swc_recall_hindsight → draft:visitorTag(conv) → null unless emailVerifiedAt → FAIL line
Voice: swc_prepare_voice_followup → meetingForVoice → startVoice → claimVoice{verified} → startConsentedVoice
Call ends: tavusEvent transcription_ready (first) → runAfter(0) memory:remember → notes: null unless emailVerifiedAt
```

### Recommended Project Structure
```
convex/
├── schema.ts            # meetings: + emailKey?: string, emailVerifiedAt?: number (after cardToken, :89)
├── meetings.ts          # create insert emailKey; MeetingDoc fields; book returns emailKey; summon passes verified
├── room.ts              # claimRoom/joinRoom emailKey arg; mark on open/claimed; Brief.verified
├── voice.ts             # claimVoice brief verified → startConsentedVoice
├── memory.ts            # notes: require emailVerifiedAt
├── draft.ts             # visitorTag: require emailVerifiedAt
└── lib/
    ├── room.ts          # + EMAIL_KEY, emailKeyMatches (pure)
    └── tavus.ts         # Visit.verified?; gate both participant_tags spreads
lib/meeting-link.ts      # NEW pure: keyedCardUrl, takeEmailKey/readEmailKey, stripFragment
lib/meeting-link.test.ts # NEW (node project)
app/api/meetings/route.ts            # Booked.emailKey; keyed URL into mailMeeting only
components/draft/LiveCompanionDraft.tsx  # read+clear once; pass ref to MingRoom
components/draft/MingRoom.tsx        # joinRoomRef arg type; openRoom forwards emailKey
components/<Telemetry>.tsx           # NEW "use client" wrapper: Analytics + SpeedInsights with beforeSend
app/layout.tsx                       # swap the two tags for the wrapper
MEETINGS-SETUP.md, docs/ming/21-privacy-memory-and-data.md, docs/ming/09-tools-slides-and-voice.md
```

### Pattern 1: Key on insert, returned by book (MEM-01)
```ts
// convex/meetings.ts create, insert at :263
const id = await ctx.db.insert("meetings", { ...args, cardToken: newToken(), emailKey: newToken(), status: "scheduled", attempts: 0, lastError: "", createdAt: now });
// book return at :534
return { ok: true as const, id: created.id as string, status: final?.status ?? "scheduled", cardToken: final?.cardToken ?? "", emailKey: final?.emailKey ?? "", error: final?.lastError ?? "", existing: created.existing === true };
```
`emailKey` needs no `v.` validator change on `book`'s args; the schema adds `emailKey: v.optional(v.string())` and `emailVerifiedAt: v.optional(v.number())`, matching the existing optional style (`convex/schema.ts:80-89`).

### Pattern 2: Verify inside the claim (MEM-01)
```ts
// convex/room.ts claimRoom
args: { token: v.string(), emailKey: v.optional(v.string()) },
...
const proven = !meeting.emailVerifiedAt && emailKeyMatches(meeting.emailKey, args.emailKey);
if (access.state === "rejoin" && meeting.roomUrl) {
  if (proven) await ctx.db.patch(meeting._id, { emailVerifiedAt: now });
  return { state: "open", ... };
}
... (early/over/pending return before any mark)
await ctx.db.patch(meeting._id, { roomClaimedAt: now, ...(proven ? { emailVerifiedAt: now } : {}) });
return { state: "claimed", meeting: { ..., verified: proven || Boolean(meeting.emailVerifiedAt) } };
```
Never log `args.emailKey`. Keep the validator `v.optional(v.string())` and do all shape checks in the handler: a malformed value is silently "no key", never an argument-validation error echoing the value.

### Pattern 3: Keyed link only for the visitor mail (MEM-01, MEM-03)
```ts
// lib/meeting-link.ts
import { EMAIL_KEY } from "@/convex/lib/room";
export function keyedCardUrl(cardUrl: string, emailKey: string | undefined): string {
  return emailKey && EMAIL_KEY.test(emailKey) ? `${cardUrl}#k=${emailKey}` : cardUrl;
}
export function readEmailKey(hash: string): { present: boolean; key: string | null } {
  const params = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);
  if (!params.has("k")) return { present: false, key: null };
  const key = params.get("k") ?? "";
  return { present: true, key: EMAIL_KEY.test(key) ? key : null };
}
// route.ts: mailMeeting({ ..., cardUrl: cardUrl ? keyedCardUrl(cardUrl, result.emailKey) : undefined, ics: <plain cardUrl> }, owner)
```

### Pattern 4: One fail-closed tag gate (MEM-02)
```ts
// convex/lib/tavus.ts
export type Visit = { ...; meetingId?: string; verified?: boolean };
const memoryTags = async (visit: Visit) =>
  memoryOff() || visit.verified !== true ? {} : { participant_tags: [await participantTag(visit.email)] };
// startRoom:            ...(await memoryTags(visit)),
// startConsentedVoice:  ...(await memoryTags(visit)),
```

### Anti-Patterns to Avoid
- **Gating only `joinRoom`'s create:** the summon creates most conversations (`convex/meetings.ts:459`).
- **Backfilling `emailKey` on a repeat like `cardToken` (`:224`):** turns legacy rows verifiable, against D-02.
- **Reading the fragment in `MingRoom` or in render:** it is read too late (after analytics), and render also runs on the server.
- **Adding `verified` or the key to `JoinResult` or `roomInfo`:** echoes state to the client and breaks exact join assertions.
- **Putting the keyed URL in the ICS or reusing the visitor `cardUrl` for it:** the route builds both from one variable today (`route.ts:117,125-126`).
- **`v.string()` with a regex in the validator:** a validation failure error echoes the value into the error body.
- **Logging the claim args or the Brief:** it would carry the key or the verified state next to an email.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Key randomness | A new RNG or UUID scheme | `newToken()` (`convex/meetings.ts:137-141`) | D-01; proven for `cardToken` |
| Constant-time compare | A Node `timingSafeEqual` import | The repo's XOR-loop idiom as a boolean helper | No Node APIs in the default runtime |
| Fragment parsing | Manual string splitting | `URLSearchParams` on `hash.slice(1)` | Handles ordering and encoding; a bad value is just `null` |
| Clearing the URL | `router.replace` / `location.hash = ""` | `history.replaceState(null, "", pathname + search)` | Router-synced, no refetch; `location.hash = ""` leaves `#` and adds history |
| Telemetry redaction | Deferring analytics or removing it | `beforeSend` on both components | Documented hook; one pure function |
| Visitor identity | A new tag or a verified-only tag namespace | `participantTag` unchanged | D-12 and the deferred namespace idea |

**Key insight:** every gate already has a single fresh read point (claim, `claimSummon`, `claimVoice`, `notes`, `visitorTag`). The phase adds one field to each read; it needs no new flow.

## Runtime State Inventory

Not a rename or migration phase, but stored state is affected:

| Category | Items Found | Action Required |
|----------|-------------|-----------------|
| Stored data | Production `meetings` rows (QA only, per D-12) have no `emailKey` | None: they stay unverified forever (D-02). Do not backfill |
| Stored data | Existing Hindsight memories and Tavus participant memories under `swc-…` tags | None (D-12) |
| Live service config | None. The Tavus PAL prompt and guardrail say "Notes carry across calls with the same email" (`scripts/tavus-pal.mjs:274,575`), applied at provisioning (phase 38) | Open Question 3 |
| OS-registered state | None (verified: no new cron; `convex/crons.ts` unchanged) | None |
| Secrets/env vars | None new; no env read added | None |
| Build artifacts | Harness `dist/bundle.js` embeds `LiveCompanionDraft` | Rebuild with `node build.mjs` before the sweep |

## Common Pitfalls

### Pitfall 1: The summon creates the conversation (D-07 scope)
**What goes wrong:** only `joinRoom` is gated. An impersonator's "now" booking gets a conversation tagged with the victim's memory from `summonMeeting` before any join.
**How to avoid:** pass `verified: Boolean(meeting.emailVerifiedAt)` at `convex/meetings.ts:459`, and test a summon on an unverified row (no tags) and on a seeded verified row (tags).
**Warning signs:** the D-07 test passes for `joinRoom` while `tavusBody()` after `book(... mode now)` still has `participant_tags`.

### Pitfall 2: Analytics ships the fragment to Vercel
**What goes wrong:** the first pageview sends `location.href` including `#k=…`. The script builds `let t=location.href; ... n.pathname=e, n.search="", n.href` (hash kept) and posts `{o: f, ...}` [VERIFIED: va.vercel-scripts.com/v1/script.debug.js, fetched 2026-10-13]. Speed Insights uses the same URL function [VERIFIED: va.vercel-scripts.com/v1/speed-insights/script.debug.js].
**How to avoid:** a `"use client"` wrapper rendering `<Analytics beforeSend={stripFragment} />` and `<SpeedInsights beforeSend={stripFragment} />`, where `stripFragment(event)` returns `{ ...event, url: event.url.split("#")[0] }`. The layout is a server component and cannot pass a function prop directly (`app/layout.tsx:68-96`). The docs show `beforeSend(event)` receiving `event.url` [CITED: vercel.com/docs/analytics/redacting-sensitive-data]. Also read and clear the fragment in `LiveCompanionDraft`.
**Warning signs:** a debug-mode `[view] https://…/meeting/…#k=…` console line in development.

### Pitfall 3: A verified rejoin of an unverified conversation
**What goes wrong:** the owner opens the emailed link after the summon created the room. The meeting becomes verified, but the conversation has no tags (D-07, by design), so Tavus native memory is absent for that call.
**Consequence:** Hindsight still works. Recall mid-call returns the visitor's earlier notes, because `visitorTag` reads the mark now. The end-of-call write retains, because `notes` reads the mark at write time.
**How to avoid confusion:** MEETINGS-SETUP must say CALL-07 grades Hindsight recall. A test proves no second Tavus create happens on the verified rejoin (`tavusCalls()` length stays 1).

### Pitfall 4: A planted note through a mid-call verification
**What goes wrong:** an impersonator books with the victim's email and joins unverified. The victim, prompted by the confirmation email, opens the emailed link during the live window. The rejoin marks the meeting verified, so the end-of-call write retains the impersonator's beats under the victim's tag, and recall in that shared room starts returning the victim's notes.
**Why:** verification is per meeting, and D-09 and D-10 read it when they run.
**How to avoid:** accept and document as a residual. It needs the victim's own click inside the window, and the victim then sees the stranger in the shared room. A tighter rule, for example "verified before `transcription_ready` and before the first recall", is not in the decisions.

### Pitfall 5: The adopted-path race
**What goes wrong:** an uncertain create (timeout) leaves a conversation whose tags reflect the verification at that earlier create. A later key-bearing join adopts it untagged, or a keyless join adopts a tagged one.
**How to avoid:** none needed. Adoption never re-creates (D-07). The mark still lands in `claimRoom` on the adopting join. Test: book, `tavusTimeout` on the summon, then `joinRoom` with the key and `roomList` returning the marker → `emailVerifiedAt` set, one create total.

### Pitfall 6: Repeat bookings and legacy rows
**What goes wrong:** copying the `cardToken` backfill (`convex/meetings.ts:224`) gives a legacy row a key on a repeat, or a repeat generates a new key and invalidates the first email.
**How to avoid:** the key is only written at insert. A repeat returns the stored key (or `""` for legacy rows), and the route builds the keyed URL only when the key matches `EMAIL_KEY`. Tests: a repeat returns the same `emailKey`; a legacy insert (no key) plus a join with any key never sets `emailVerifiedAt`.

### Pitfall 7: Email-client link rewriting
- Resend click tracking would wrap links, but it "is disabled by default for all domains" [CITED: resend.com/docs/dashboard/domains/tracking]. The code sends no tracking flags (`lib/email.ts:19-45`). The operator should keep it off; note this in MEETINGS-SETUP.
- Redirect wrappers such as Outlook Safe Links or Gmail's `google.com/url` encode the whole URL, fragment included, into their own parameter [ASSUMED]. That exposes the key only to the mailbox provider, which already holds the email.
- A wrapper that drops the fragment makes verification silently fail, which is fail closed.
- A 3xx redirect whose `Location` has no fragment inherits the original fragment [CITED: RFC 9110 §10.2.2], so the apex → `www` redirect preserves `#k=`.
- Browsers never send fragments in `Referer` [CITED: Fetch Standard, "strip url for use as a referrer"].
- Replies quote the email to `reply_to`, which is the owner (`lib/email.ts:38`). A visitor reply therefore shows the owner the keyed link: an accepted residual.

### Pitfall 8: Strict Mode double effect
**What goes wrong:** the dev remount re-runs the read after the first run cleared the hash and stores `null` over the key.
**How to avoid:** `keyRef.current ??= readEmailKey(location.hash).key`, with `replaceState` only when the parameter is present.

### Pitfall 9: Existing tests that assume tags by default
**What goes wrong:** the existing tests that expect tags by default fail:
- `convex/meetings.test.ts:1576` `expect(body.participant_tags).toHaveLength(1)`;
- `convex/lib/tavus.test.ts:79-84,108-121` ("sends participant_tags by default", `startRoom` body);
- `convex/draft.test.ts:404-456` (`visitorTag` returns a tag);
- `convex/memory.test.ts` (the default `seedMeeting` at `:112-136` and the inserts at `:206,342`) fails because the meeting is unverified.
**How to avoid:** seed `emailVerifiedAt` in those fixtures and add explicit unverified cases (Validation map).

## Code Examples

### Read and clear once (components/draft/LiveCompanionDraft.tsx)
```tsx
// Source: node_modules/next/dist/docs/01-app/01-getting-started/04-linking-and-navigating.md:399-414
const keyRef = useRef<string | null>(null);
useEffect(() => {
  const { present, key } = readEmailKey(window.location.hash);
  if (!present) return;
  keyRef.current ??= key;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}, []);
```

### Telemetry redaction (client wrapper)
```tsx
"use client";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { stripFragment } from "@/lib/meeting-link";
export function Telemetry() {
  return (<><Analytics beforeSend={stripFragment} /><SpeedInsights beforeSend={stripFragment} /></>);
}
```
[ASSUMED: the exact exported event type names; read `node_modules/@vercel/analytics/dist/next/index.d.ts` and `@vercel/speed-insights/dist/next/index.d.ts` before typing `stripFragment`. The runtime field is `url` in both scripts' `beforeSend` call.]

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `router.replace` for URL tweaks | Native `history.replaceState` synced with the App Router | Documented in the installed Next 16 docs | No refetch [VERIFIED: docs:345-347] |
| Memory keyed on a typed email | Memory keyed on a typed email plus proof of inbox ownership | This phase | Closes the Greptile P1 |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | React runs passive mount effects of `{children}` before the later sibling `<Analytics />` in the same commit | Q6 | None if `beforeSend` ships; otherwise the key reaches Vercel on first view |
| A2 | Mailbox link wrappers (Safe Links, Gmail redirect) carry the fragment inside their own parameter, or drop it | Pitfall 7 | Drop: verification fails closed. Carry: provider already holds the mail |
| A3 | `@vercel/*` `beforeSend` event type names | Code Examples | Compile error only; read the `.d.ts` |
| A4 | Convex function logs do not record action or mutation arguments | Q2, Security | If they do, `emailKey` would appear in the Convex dashboard; mitigate by reviewing one dev log line during execution |
| A5 | `crypto.getRandomValues` inside a mutation draws from the same seeded strong PRNG as `Math.random` (the docs name only `Math.random`) | Q5 | Same exposure `cardToken` already has; no new risk |

## Open Questions

1. **Should the owner be told that Tavus native memory now rarely attaches?** (Owner awareness; the plan does not change)
   - What we know: under D-07, summon-created conversations, which include every "now" call and every scheduled call not opened 10 to 1 minutes early, carry no `participant_tags`. Hindsight, and so CALL-07, works.
   - What's unclear: whether the owner wants a later change, such as verifying on page load before the summon, or holding the scheduled summon for verified meetings. Both are outside D-06.
   - Recommendation: implement D-07 literally (with the summon gated), state the effect in MEETINGS-SETUP, and surface it in the phase summary.
2. **Does D-03's "card email" mean the invitation email or the in-call `MeetingCardLink`?**
   - What we know: `mailMeeting`'s visitor email is commented as "the /meeting/<token> card page button" (`lib/mailers.tsx:77-80`). `mailCardLink` is a separate in-call email to `meeting.email` (`send-resource/route.ts:150-157`).
   - Recommendation: key only the invitation, fresh and repeat. Adding it to `mailCardLink` would widen `draft:contactForResource` (pinned by the "seven-field contact shape" test, `convex/draft.test.ts:226-238`) for a mail sent after the conversation exists. If the planner keys it, it is still D-03-compliant: it goes to the booking address with no bcc.
3. **Existing "same email" copy.**
   - What we know:
     - `docs/ming/21-privacy-memory-and-data.md:13,17` and `docs/ming/09-tools-slides-and-voice.md:146` state that notes carry across calls "booked with the same email".
     - `lib/content.ts:1121,1126` (booking page) and `lib/meeting-confirmed-email.test.ts:24` pin the same claim.
     - `scripts/tavus-pal.mjs:274,575` holds the PAL prompt and guardrail.
   - Recommendation:
     - Add the single D-11 line to `21` (Verified scope).
     - Amend the `21:13` spoken line and the `09:146` sentence minimally, so the KB does not contradict itself.
     - Leave `lib/content.ts` (D-11: no booking-page copy changes) and the PAL prompt (provisioned in phase 38, and its prompt budget is gated) for the owner. Note both in the summary.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node / npm | tests, lint, build | yes | repo toolchain | — |
| convex, convex-test, vitest | tests | yes | 1.46.0, 0.0.60, 5.0.3 | — |
| next, react | build | yes | 16.3.6, 19.2.8 | — |
| Chrome for the phase-28 harness | harness sweep | as in phase 28 | — | — |
| Tavus, Resend, Hindsight | none (no provider calls) | — | — | Stubbed fetch |

**Missing dependencies with no fallback:** none.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 5.0.3 with convex-test 0.0.60 |
| Config file | `vitest.config.mts`: project `convex` (edge-runtime, `convex/**/*.test.ts`), project `node` (`lib/**/*.test.ts`, `app/**/*.test.ts`) |
| Quick run command | `npx vitest run <file...>` |
| Full suite command | `npm test` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| MEM-01 | `book` returns a 32-hex `emailKey` ≠ `cardToken`; a repeat returns the same key; a legacy row (seeded without a key) stays keyless on a repeat | convex-test | `npx vitest run convex/meetings.test.ts` | yes, extend |
| MEM-01 | `emailKeyMatches` true only for an identical valid pair; false for undefined stored, wrong, short, uppercase or empty | unit | `npx vitest run convex/lib/room.test.ts` | yes, extend |
| MEM-01 | `joinRoom` with the key: new path sets `emailVerifiedAt` and the single Tavus body carries `participant_tags` (the mark preceded the create); rejoin (summon-created room) sets it; adopted (uncertain plus `roomList` marker) sets it; a second verified join keeps the first timestamp | convex-test | `npx vitest run convex/meetings.test.ts` | yes, extend "browser room" (`:1557`) |
| MEM-01 | Wrong, malformed or missing key: the join result `toEqual`s the keyless result, `emailVerifiedAt` stays unset, and serialised `console.*` calls contain no key; early, over and pending never mark | convex-test | same | yes, extend |
| MEM-02 | `startRoom`/`startConsentedVoice`: `verified: true` → tags; omitted or `false` → no `participant_tags` key; memory off plus verified → none | unit | `npx vitest run convex/lib/tavus.test.ts` | yes, update `:79-128` |
| MEM-02 | Unverified new join → no tags; summon on an unverified row (`book` now mode) → no tags; summon on a row seeded with `emailVerifiedAt` → tags; verified rejoin of an unverified conversation → no second create | convex-test | `npx vitest run convex/meetings.test.ts` | yes, update `:1576`, extend |
| MEM-02 | `startVoice` on an unverified meeting → body without `participant_tags`; verified → tags | convex-test | same | yes, extend near `:1118` |
| MEM-02 | Writer: unverified meeting → zero Hindsight fetches after `transcription_ready` plus `finishAllScheduledFunctions`; verified → one POST per bank; `notes` returns null when unverified | convex-test | `npx vitest run convex/memory.test.ts` | yes, add `emailVerifiedAt` to fixtures `:112-136,206,342` |
| MEM-02 | `visitorTag` null for unverified intro and voice ids; `{ tag, id }` when verified | convex-test | `npx vitest run convex/draft.test.ts` | yes, update seed `:47-72`, cases `:404-456` |
| MEM-03 | Route: fresh booking → `mailMeeting` visitor `cardUrl === plain + "#k=" + KEY`; reply `cardUrl` plain and `JSON.stringify(reply)` has no KEY; ICS content has no KEY and no `#k=`; owner arg has no KEY; repeat → visitor mail keyed, reply is the honeypot body; `book` without or with a bad key → plain mail link; error-path logs contain no KEY | route | `npx vitest run app/api/meetings/route.test.ts` | yes, update `:30-48,136-166` |
| MEM-03 | `readEmailKey`, `keyedCardUrl`, `stripFragment`: valid, malformed, absent, extra parameters; the clear helper calls `replaceState(null, "", path+search)` only when `k` is present (fake location and history) | unit | `npx vitest run lib/meeting-link.test.ts` | no, Wave 0 |
| MEM-03 | SMS invite, plan text and in-call `sms-plan` with a meeting or contact that carries `emailKey`: the provider body excludes the key and `#` | lib/route | `npx vitest run lib/meetings-optin.test.ts lib/meetings-attendee.test.ts app/api/tavus/tools/send-resource/route.test.ts` | yes, extend (`:253`, `:205`, `:389`) |
| MEM-03 | Owner recap and attendee PDF with a meeting carrying `emailKey`: rendered HTML and `mailBuildPlanPdf` args exclude the key | lib | `npx vitest run lib/recap.test.ts lib/meetings-attendee.test.ts` | yes, extend |
| MEM-03 | Public token queries (`publicCard`, `roomInfo`, `buildPlanForToken`) never return `emailKey` or `emailVerifiedAt` | convex-test | `npx vitest run convex/draft.test.ts convex/meetings.test.ts` | yes, extend |
| MEM-04 | KB still passes the venue scan and stays `BANNED`-clean | static | `npx vitest run lib/ming-venue.test.ts` | yes |

### Sampling Rate
- **Per task commit:** `npx vitest run <the files the task touched>`
- **Per wave merge:** `npm test`
- **Phase gate:** run all of the following green before `/gsd:verify-work`:
  - `npx tsc --noEmit -p .`
  - `npm run lint`
  - `npm test`
  - `npm run build`
  - the phase-28 harness, after `node shell.mjs && node build.mjs`: `node run.mjs`, `QA_RESIZE=1`, `QA_KEYBOARD=1`, `QA_CUES=1`, `QA_SPEECH=1` (counts 72, 11, 12, 9, 4)
  - `npm run preflight`
- Never run `npx convex codegen`.

### Wave 0 Gaps
- [ ] `lib/meeting-link.test.ts`: MEM-03 parser, link builder, clear helper, `stripFragment`
- [ ] `convex/memory.test.ts` and `convex/draft.test.ts` fixtures: add `emailVerifiedAt` so existing assertions keep their meaning before the gates land

## Security Domain

### Applicable ASVS Categories (level 1)

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes (possession factor) | 128-bit random key, possession proved via the inbox; constant-time compare |
| V3 Session Management | yes (link token) | Key removed from the address bar and history on read; never in the reply, SMS, ICS, owner mail or logs |
| V4 Access Control | yes | Memory gates fail closed at every read point; legacy rows never verifiable |
| V5 Input Validation | yes | `v.optional(v.string())` plus a regex in the handler; malformed means no key, with no error echo |
| V6 Cryptography | yes | Web Crypto `getRandomValues` via `newToken()`; no new crypto |
| V7 Error Handling and Logging | yes | No key or verified state in any log or error body |
| V8 Data Protection | yes | Fragment-only transport; telemetry `beforeSend` strips it |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Book with the victim's email, join from the reply link, ask for memories | Spoofing / Information disclosure | No key in the reply → unverified → no tags (join and summon), no write, null recall |
| Impersonator's call plants notes under the victim's tag | Tampering | Writer gate at write time (D-09); residual: the victim verifying mid-call (Pitfall 4) |
| Key leakage via referrer, access logs or analytics | Information disclosure | Fragment transport; `replaceState`; `beforeSend` strip |
| Key in SMS, ICS or owner bcc | Information disclosure | Single keyed producer; tests on every never-carries sink |
| Timing attack on the key compare | Information disclosure | Fixed-length pre-validation plus XOR loop |
| Brute-forcing keys through `joinRoom` | Spoofing | 2^128 space; public `joinRoom` needs the cardToken too |
| Legacy rows made verifiable | Elevation | Insert-only key; no backfill |

## Sources

### Primary (HIGH confidence)
- Repo files read this session:
  - Convex: `convex/room.ts`, `convex/lib/room.ts`, `convex/lib/tavus.ts`, `convex/meetings.ts`, `convex/voice.ts`, `convex/memory.ts`, `convex/draft.ts`, `convex/lib/conversation.ts`, `convex/lib/keys.ts`, `convex/lib/fn.ts`, `convex/schema.ts`, `convex/crons.ts`.
  - Next routes and libraries: `app/api/meetings/route.ts`, `app/meeting/[token]/page.tsx`, `app/meetings/[token]/page.tsx`, `app/layout.tsx`, `app/api/tavus/tools/recall-hindsight/route.ts`, `lib/mailers.tsx`, `lib/email.ts`, `lib/meetings.ts`.
  - Components: `components/draft/MingRoom.tsx`, `components/draft/LiveCompanionDraft.tsx`, `components/draft/RefreshDraft.tsx`, `components/ConvexProvider.tsx`.
  - Email templates: `emails/MeetingInvite.tsx`, `emails/MeetingCardLink.tsx`, `emails/MeetingNotification.tsx`, `emails/MeetingRecap.tsx`, `emails/MeetingResource.tsx`.
  - Harness: `qa-harness/stubs/convex-react.ts`, `entry.tsx`, `shell.mjs`.
  - Tests: `app/api/meetings/route.test.ts`, `convex/meetings.test.ts` (the browser-room suite), and the globs of `convex/lib/tavus.test.ts`, `convex/draft.test.ts` and `convex/memory.test.ts`.
  - Config and docs: `vitest.config.mts`, `tsconfig.json`, `MEETINGS-SETUP.md` (`:134-138,159`), `docs/ming/21`, `docs/ming/09`.
- `node_modules/next/dist/docs/01-app/01-getting-started/04-linking-and-navigating.md` (`replaceState`); `.../05-config/01-next-config-js/reactStrictMode.md`
- https://docs.convex.dev/functions/runtimes (default runtime APIs, seeded randomness)
- https://va.vercel-scripts.com/v1/script.debug.js and `/v1/speed-insights/script.debug.js` (`location.href` capture), fetched 2026-10-13

### Secondary (MEDIUM confidence)
- https://resend.com/docs/dashboard/domains/tracking (tracking off by default)
- https://vercel.com/docs/analytics/redacting-sensitive-data (`beforeSend`, `event.url`)
- RFC 9110 §10.2.2 (fragment inheritance on redirect); Fetch Standard (referrer strips the fragment)

### Tertiary (LOW confidence)
- Mailbox link-wrapper behaviour (A2); Convex log content (A4)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH. No new dependency; installed versions read.
- Architecture: HIGH. Every create site and gate read point traced to a line.
- Pitfalls: HIGH for the summon gap and the analytics capture, both verified in code and in the live script. MEDIUM for email-client behaviour.

**Research date:** 2026-10-13
**Valid until:** 2026-11-12 (re-check the Vercel script behaviour if `@vercel/analytics` is bumped)
