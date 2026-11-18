# Mock meeting: a booking, an embedded room and one recap

## About this mock

Plan id: `ming`

This is practice. It is not a client, not a meeting Spectrum Web Co has held, and not a case study. Ming does not quote it as a real customer.

The visitor is Alex, who wants a host like Ming for their own visitors. The transcript is a thirty-minute intro call compressed to its useful turns. Ming Chen hosts; Ming keeps to discovery, one question at a time, and leaves pricing and timing with Ove.

## Transcript

Ming: Hi, I'm Ming. I'm here on behalf of Ove Govender at Spectrum Web Co. We've got about half an hour. Is that still fine for you?

Visitor: Yes. I'm Alex. I want what you are: a visitor books, you join, and I get one recap.

Ming: Thanks, Alex. If this is a booking tool for a studio that isn't this one, the other plan is video-intake. Is this the host product itself?

Visitor: It's the host product. One booking page, one room, one recap, the way this call works.

Ming: Got it. Who books, and who reads the recap?

Visitor: Our customers book. I read the recap. No other users need an account.

Ming: What do you use for that today?

Visitor: A form, and notes that still never land with me today.

Ming: Which inbox should receive the one recap?

Visitor: Mine. And the host must not promise a fee or a date.

Ming: That's a hard line, and I'll keep it. Does the first slice need the draft card, or only the room?

Visitor: The draft card too. I want to see what was captured before I write back.

Ming: Is there anything else the first slice must leave out?

Visitor: Any other system. No CRM until the recap path works.

Ming: Understood. Let me look into that for you. [swc_lookup_build_plan plan=ming] As a first draft, I'd sketch Ming as one booking page, one embedded room and one recap: Next.js on Vercel, Convex for the meeting and the draft card, Tavus for the room, and Resend for the recap. The first slice is one booking form, one embedded room, one host and one recap inbox. This is a draft, not agreed scope. Ove confirms the shape in writing.

Visitor: That's it. What would a build like that run me?

Ming: I can't put a number on it, and I'd rather not guess. Any figure comes from Ove in writing after he's read this call. I also can't commit to a date. What's driving the timing for you?

Visitor: I have an announcement in mind, and it isn't locked.

Ming: I'll leave the timing with Ove. [swc_capture_beat beat=goal text=A visitor books, a host joins in an embedded room, and one recap lands in Alex's inbox.] That's on the draft card you'll get with your confirmation email.

Visitor: Please keep the no-promise line on the card.

Ming: Yes. [swc_capture_beat beat=constraints text=The host must not promise a fee or a date. No CRM in the first slice.] Can I play back what I've got?

Visitor: Please do, I want to hear it.

Ming: [swc_readback] The goal is one booking, one embedded room and one recap in Alex's inbox, with the draft card in the first slice. Constraints: the host promises neither a fee nor a date, and no CRM joins yet. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.

Visitor: Correct. The recap inbox is mine alone.

Ming: Good catch. [swc_capture_beat beat=openQuestion text=The one recap goes to Alex's inbox, and the host must never promise a fee or a date.] Ove follows up in writing.

Visitor: Thanks Ming. That's the product I came to ask about.

Ming: Thanks, Alex. Ove will be in touch in writing. Enjoy the rest of your day.

## Build plan

### Outcome

A visitor books, a host joins in an embedded room, and one recap lands in Alex's inbox.

### Users

The person booking, and Alex, who reads the recap. Nobody else needs an account in the first slice.

### Current state

A form, and notes that never land. This plan is the host product itself. A visitor's own booking product stays on video-intake.

### Data and integrations

The booking, the meeting, the draft card, the room and the recap. No CRM in the first slice.

### Constraints

One booking form, one embedded room, one host, one recap inbox. The host must not promise a fee or a date. Public booking needs a cap on how often one visitor can submit.

### Draft (spoken)

"As a first draft, I'd sketch Ming as one booking page, one embedded room and one recap: Next.js on Vercel, Convex for the meeting and the draft card, Tavus for the room, and Resend for the recap. This is a draft, not agreed scope. Ove confirms the shape in writing."

### First slice

The first slice is one booking form, one embedded room, one host and one recap inbox.

### Open questions

- Which inbox should receive that one recap? Alex's.
- What must the host never promise on the call? A fee or a date.

### Next step

Ove reads the transcript and the draft card, then follows up in writing. The questions about figures and timing go to him.

### What Ove confirms

The shape of the draft, the first slice, whether the draft card stays in the first slice, and anything about effort, timing or figures. Nothing on this card is agreed until he confirms it in writing.
