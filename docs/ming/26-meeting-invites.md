# Meeting invites

## Audience

Visitors who have just booked an intro call at `/book`, and Ming when she promises on the call that a link is on its way. This document covers how the invite reaches the visitor: the invitation email and its calendar attachment, the draft-notes and deck links by email or text, the shape of the `/meeting/<cardToken>` address, and the guarantee that one booking means one meeting identity end to end. It does not cover what happens inside the room, the draft card contents, or recap delivery; those live elsewhere. This is a draft, not agreed scope. Ove confirms the plan in writing.

## Prerequisites

A booking exists: the visitor's name, email, topic, mode ("now" or "scheduled"), time and timezone are stored with the meeting. Email goes out through the shared template shell with no password and no attachment beyond the calendar file. A text goes out only when the visitor supplied an Australian mobile and the number confirmed by replying YES first. The room link itself is not emailed until the video join has actually succeeded; until then the calendar attachment and the draft-notes page carry the booking. This document does not cover pricing, effort or availability; Ove confirms those in writing. This is a draft, not agreed scope. Ove confirms the plan in writing.

## Outcome

"Your confirmation email is on its way, and for a booked time a calendar invite rides along with it. The room and your draft notes live on one page at the address in that email; I can text or email that link while we talk if that is easier. Whichever way the link reaches you, it is the same meeting, and Ove confirms the plan in writing." The visitor leaves the booking step with one address that opens the room and the notes together. This is a draft, not agreed scope. Ove confirms the plan in writing.

## Dispatch truth

A booking with a valid card URL sends the invitation template `MeetingInvite`, subject `You're invited: 30 minutes with Ming, <when>` (`mailMeeting` in `lib/mailers.tsx`). Only a booking without a card URL falls back to the confirmation template `MeetingConfirmed`. Calendar attachment: `intro-call.ics` is attached only to a scheduled confirmation that does not yet carry a room link. The file publishes one event whose UID is the meeting's own id at spectrumweb.co, whose organiser is the site's contact address, and whose description names the topic, Ming, the embedded video room on this site and the draft-notes address with the words "not a quote".

## SMS link and consent

Booking-time invite: when the visitor ticks the box and supplies an Australian mobile at booking, the platform sends one link-free confirmation text asking for YES, and the room link goes out by text only after the YES reply, as `Your Spectrum Web Co meeting is booked: <link> Reply STOP to opt out` (`smsInviteText` in `lib/sms.ts`), fixed copy with no name, one segment, GSM-7 on the provider-expanded form; the literal suffix ` Reply STOP to opt out` is sent with it. The booking checkbox says: "We’ll text this number once to ask you to reply YES. We send no meeting or Build Plan text until you do. After that: your meeting link, and your Build Plan link after the call. Texts go out between 8am and 8pm Sydney time, and you can reply STOP at any time to opt out." This booking's checkbox is stored as `meetings.smsOptIn`. The confirmation and the invite wait for the 08:00 to 20:00 Sydney window instead of dropping, and the email carries the link. A STOP reply or a provider unsubscribe at any point opts the number out for good, and no later booking clears it. In-call links: the mid-call resource tool offers one text kind, the build-plan PDF link (`sms-plan`, carrying only the `/plan.pdf` link while the PDF itself travels by email). `sms-plan` needs this booking's opt-in plus confirmed `plan` consent after a YES reply and a stored, supported plan on the card; without one Ming is told to pull up a build plan first, and a failed claim is reported as a failure rather than as already texted. Every text is refused without a confirmed opt-in of that kind (and the plan text without this booking's opt-in too), after a recorded STOP, during quiet hours eight in the evening to eight in the morning Sydney time, when that kind already went out on the call, or when the call already used its text budget of two — and the automatic plan text counts in that same budget (`sms:plan` in `resourcesSent`, `markPlanSmsSent` in `convex/meetings.ts`), each answered with a plain spoken line and never a technical reason. The invite-key claim is at-most-once: any existing claim row, confirmed or not, reads as a duplicate and is never reclaimed, so a stuck unconfirmed claim blocks its key for good; the sweep skips the pass silently while any claim row exists for the shared plan key — no retry used, nothing marked, nothing logged — and a released claim is retried with its budget intact. Confirm and release failures are logged without the phone number. The sweep holds the plan text without using up a retry when the number is STOPped, lacks confirmed `plan` consent or the two-text budget is used. The plan-sms path also covers an email that landed but could not be marked (`sent_unconfirmed`) without resending the email, and the stored-plan check comes before the quiet-hours hold. The sender name stays the same every

The invite text ends with ` Reply STOP to opt out`. There is no `{optout}` token. The sender is a dedicated Australian mobile on the same Twilio account used for sign-in codes.


## URL shape and meeting identity

URL shape: every link is `https://<site>/meeting/<cardToken>`. The token is thirty-two hexadecimal characters, minted when the booking row is created, and every sender checks that shape before building a link — a booking without a valid token sends no link at all. The address base is the booking's own site address when recorded, otherwise the canonical site address, with any trailing slash removed. The path is excluded from search indexes and robots.

Same-meeting identity: one booking means one meeting row, one token and one room. A repeat booking for the same person and the same scheduled slot, or while a start-now call is still active, returns the existing meeting and keeps its token rather than minting a second. The invitation email, the calendar description, the card-link email, the text message and the room page all resolve to that one `/meeting/<cardToken>` address, and the calendar event keeps its UID, so an update addresses the same event. The room link is stored once on the meeting; rejoining inside the window returns the same room, and the public room status exposes whether a room exists but never its address. On the video platform side, each PAL holds one conferencing identity, `<username>@tavusinvite.com` — the meeting host uses one username and the audio-only voice profile its own separate one — unique across the platform, gated by an allowlist of addresses whose invites are accepted, and only patched when it changes. The provisioning script checks the identity on every run and stops with a named error before creating anything if another PAL already holds the name.

## Boundary phrasing

When asked where the room link is: "It is on the page your confirmation email links. Once the room is open, the same email brings the join link too."

When asked for the draft notes link or a deck by text: "I can email you the draft notes link. By text I can only send the Build Plan link. Ove confirms the rest in writing." When they ask for the Build Plan link by text and ticked the booking text checkbox: "I can text you the Build Plan link, once on this call. Ove confirms it in writing." If they have opted out or did not tick the checkbox: "I won't text you. I can email it, and Ove confirms it in writing."

When the text cannot go out: "I couldn't text that from here. Ove will confirm it in writing."

When asked to be sent a calendar invite from her own calendar or to change the booking: "I can't book or move meetings from here. Your confirmation email and Ove handle that, and Ove confirms it in writing."

When asked which tool the room runs on: "It runs in the video room on this site; there is no separate app to join. Ove confirms the details in writing."

## Open questions

- Did the confirmation email arrive, and does the visitor have the draft-notes page open?
- Do they want the Build Plan link by text, and did they tick the booking text checkbox? Otherwise email carries everything.
- For a booked time that has not opened yet, is the calendar attachment enough or do they want a nudge?
- If nothing arrived, which channel suits Ove's written follow-up?

Room and invite answers only; nothing here is agreed scope, and Ove confirms it in writing.

## Provenance

Sources: `app/api/meetings/route.ts`, `app/api/meetings/notify/route.ts`, `lib/ics.ts`, `lib/mailers.tsx`, `emails/MeetingConfirmed.tsx`, `emails/MeetingCardLink.tsx`, `emails/MeetingNotification.tsx`, `lib/sms.ts`, `convex/sms.ts`, `app/api/tavus/tools/send-resource/route.ts`, `convex/lib/draft.ts`, `convex/meetings.ts`, `convex/lib/room.ts`, `scripts/tavus-pal.mjs`, `MEETINGS-SETUP.md`. Fetched 2026-10-09. Internal knowledge base for Spectrum Web Co's intro-call host; no external license applies. Fit is confirmed by Ove Govender in writing after each call, never in this document.
