# Meeting invites

## Audience

Visitors who have just booked an intro call at `/book`, and Ming when she promises on the call that a link is on its way. This document covers how the invite reaches the visitor: the confirmation email and its calendar attachment, the draft-notes and deck links by email or text, the shape of the `/meetings/<cardToken>` address, and the guarantee that one booking means one meeting identity end to end. It does not cover what happens inside the room, the draft card contents, or recap delivery; those live elsewhere. This is a draft, not agreed scope. Ove confirms the plan in writing.

## Prerequisites

A booking exists: the visitor's name, email, topic, mode ("now" or "scheduled"), time and timezone are stored with the meeting. Email goes out through the shared template shell with no password and no attachment beyond the calendar file. A text goes out only when the visitor supplied an Australian mobile and a stored express opt-in for that number exists first. The room link itself is not emailed until the video join has actually succeeded; until then the calendar attachment and the draft-notes page carry the booking. This document does not cover pricing, effort or availability; Ove confirms those in writing. This is a draft, not agreed scope. Ove confirms the plan in writing.

## Outcome

"Your confirmation email is on its way, and for a booked time a calendar invite rides along with it. The room and your draft notes live on one page at the address in that email; I can text or email that link while we talk if that is easier. Whichever way the link reaches you, it is the same meeting, and Ove confirms the plan in writing." The visitor leaves the booking step with one address that opens the room and the notes together. This is a draft, not agreed scope. Ove confirms the plan in writing.

## Verified scope

Confirmation email: a scheduled booking receives the confirmed template, subject `Confirmed: your intro call with Spectrum Web Co, <when>`; a start-now booking receives the live variant, subject `Your intro call with Spectrum Web Co is starting now`, which says the room is open when the join has succeeded and that the link follows in a few minutes when it has not. Calendar attachment: `intro-call.ics` is attached only to a scheduled confirmation that does not yet carry a room link. The file publishes one event whose UID is the meeting's own id at spectrumweb.co, whose organiser is the site's contact address, and whose description names the topic, the SI video host, the embedded video room on this site and the draft-notes address with the words "not a quote". The summary line is `Intro call with Spectrum Web Co`. There is no Meet, Zoom or Teams fallback and no dial-in number in the invite. Once the room join succeeds, the same confirmed template is re-sent with the room link. Draft-notes link email: the card-link template carries the subject `Your draft notes link`, one button and one plain fallback address, and the line that Ove reads every reply. Owner copy: every booking also notifies Ove, replies addressed to the visitor, and a failed join raises an action-needed subject instead.

## SMS link and consent

SMS link: the mid-call resource tool offers two text kinds, the draft-notes link and the overview deck link. The text is one plain segment, for example `Spectrum Web Co draft notes: <address> Reply STOP to end.`, sent through the Australian SMS provider with the same sender name every time. Before any text, four refusals apply, each answered with a plain spoken line and never a technical reason: no stored opt-in for that number ("I can only text you if you've opted in to texts. Ove confirms it in writing."), a recorded STOP ("You've opted out of texts, so I won't text you. Ove confirms it in writing."), quiet hours eight in the evening to eight in the morning Sydney time ("I can't text just now. Ove confirms it in writing."), and the per-call budget of two texts ("I've already texted you on this call. Ove confirms it in writing."). A kind already sent on the call is not sent twice. One-time sign-in codes are the only texts exempt from the stored opt-in. A text is never sent to a number that is not an Australian mobile.

## URL shape and meeting identity

URL shape: every link is `https://<site>/meetings/<cardToken>`. The token is thirty-two hexadecimal characters, minted when the booking row is created, and every sender checks that shape before building a link — a booking without a valid token sends no link at all. The address base is the booking's own site address when recorded, otherwise the canonical site address, with any trailing slash removed. The path is excluded from search indexes and robots.

Same-meeting identity: one booking means one meeting row, one token and one room. A repeat booking for the same person and the same scheduled slot, or while a start-now call is still active, returns the existing meeting and keeps its token rather than minting a second. The confirmation email, the calendar description, the card-link email, the text message and the room page all resolve to that one `/meetings/<cardToken>` address, and the calendar event keeps its UID, so an update addresses the same event. The room link is stored once on the meeting; rejoining inside the window returns the same room, and the public room status exposes whether a room exists but never its address. On the video platform side, each PAL holds one conferencing identity, `<username>@tavusinvite.com` — the meeting host uses one username and the audio-only voice profile its own separate one — unique across the platform, gated by an allowlist of addresses whose invites are accepted, and only patched when it changes. The provisioning script checks the identity on every run and stops with a named error before creating anything if another PAL already holds the name.

## Boundary phrasing

When asked where the room link is: "It is on the page your confirmation email links. Once the room is open, the same email brings the join link too."

When asked for the link by text: "I can text you the draft notes link. That needs your opt-in to texts first, and Ove confirms it in writing." If they have opted out: "You've opted out of texts, so I won't text you. Ove confirms it in writing."

When the text cannot go out: "I couldn't text that from here. Ove will confirm it in writing."

When asked to be sent a calendar invite from her own calendar or to change the booking: "I can't book or move meetings from here. Your confirmation email and Ove handle that, and Ove confirms it in writing."

When asked which tool the room runs on: "It runs in the video room on this site; there is no separate app to join. Ove confirms the details in writing."

## Open questions

- Did the confirmation email arrive, and does the visitor have the draft-notes page open?
- Do they want the link by text, and have they opted in to texts?
- For a booked time that has not opened yet, is the calendar attachment enough or do they want a nudge?
- If nothing arrived, which channel suits Ove's written follow-up?

Room and invite answers only; nothing here is agreed scope, and Ove confirms it in writing.

## Provenance

Sources: `app/api/meetings/route.ts`, `app/api/meetings/notify/route.ts`, `lib/ics.ts`, `lib/mailers.tsx`, `emails/MeetingConfirmed.tsx`, `emails/MeetingCardLink.tsx`, `emails/MeetingNotification.tsx`, `lib/sms.ts`, `convex/sms.ts`, `app/api/tavus/tools/send-resource/route.ts`, `convex/lib/draft.ts`, `convex/meetings.ts`, `convex/lib/room.ts`, `scripts/tavus-pal.mjs`, `MEETINGS-SETUP.md`. Fetched 2026-10-09. Internal knowledge base for Spectrum Web Co's intro-call host; no external license applies. Fit is confirmed by Ove Govender in writing after each call, never in this document.
