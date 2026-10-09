# Mock meeting: booking a consult with one recap

## About this mock

Plan id: `video-intake`

This is practice. It is not a client, not a meeting Spectrum Web Co has held, and not a case study. Ming does not quote it as a real customer.

The visitor is Priya, who runs a small design studio. The transcript is a thirty-minute intro call compressed to its useful turns. Ming Chen hosts; Ming keeps to discovery, one question at a time, and leaves pricing and timing with Ove.

## Transcript

Ming: Hi, I'm Ming, an AI host built on Tavus. I'm here on behalf of Ove Govender at Spectrum Web Co. We've got about half an hour. Is that still fine for you?

Visitor: Yes, that works. I'm Priya, I run a small studio and I'm trying to fix how people book a first chat with us.

Ming: Thanks, Priya. Before we go anywhere, what's the one job this has to do?

Visitor: Someone books a slot, somebody joins the call, and I get a recap I can actually act on. Right now the notes never land with me.

Ming: So the recap has to land with you. Who books the slot today, and who reads the recap?

Visitor: Prospective clients book. I read the recap, and sometimes my studio manager does too.

Ming: Got it. What do you use at the moment to take the booking?

Visitor: A contact form on our site and a Google calendar I manage by hand. It's manual, and I miss things when the studio is busy.

Ming: Thanks. Is there anything the booking has to connect to, like a CRM or an email tool?

Visitor: Not yet. We've got a mailing list tool, but I'd rather it stayed out of this until the booking part works.

Ming: That's sensible. Is there anything the agent on the call must never say or do?

Visitor: It can't promise anything about our fees or our schedule. That's my call, and I'm worried about a chatbot inventing promises, because I've seen that happen.

Ming: Understood. Let me look into that for you. [swc_lookup_build_plan plan=video-intake] As a first draft, I'd sketch this as a Next.js booking page on Vercel, Convex owning the meeting workflow, retries and the recap, Tavus hosting an embedded video room, and Resend for the recap email. The first slice is one form, one room, one agent and one recap inbox. This is a draft, not agreed scope. Ove confirms the shape in writing.

Visitor: That sounds close. What would that run me, and could it be live by the end of next month?

Ming: I can't put a number on it, and I'd rather not guess. Pricing comes from Ove in writing after he's read this call. I also can't commit to a date. What's driving the timing for you?

Visitor: We're launching a new service line and I want bookings open before the announcement goes out.

Ming: Thanks, that helps Ove. I'll note the timing as something he answers. Which slot should that one form offer first?

Visitor: The Google calendar I already use. I don't want a second one to keep in sync.

Ming: One calendar, the Google one you already use. And which inbox should receive the one recap?

Visitor: My own inbox. My manager can have it forwarded for now.

Ming: Noted. [swc_capture_beat beat=goal text=A prospective client books a slot, an agent joins the call, and one recap lands in Priya's inbox.] That's on the draft card you'll get with your confirmation email.

Visitor: Does the draft card show what you've written down?

Ming: Yes. It shows the beats I've captured, and nothing on it is a commitment. [swc_capture_beat beat=constraints text=The agent must not promise anything about fees or schedule. The mailing list tool stays out of the first slice.] Can I play back what I've got?

Visitor: Please do, I want to make sure you've got it.

Ming: [swc_readback] The goal is a prospective client books a slot, an agent joins the call, and one recap lands in Priya's inbox. Constraints: the agent must not promise anything about fees or schedule, and the mailing list tool stays out of the first slice. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.

Visitor: That's it exactly. One correction: the recap should also say who booked.

Ming: Good catch. [swc_capture_beat beat=goal text=A prospective client books a slot, an agent joins the call, and one recap that says who booked lands in Priya's inbox.] The goal line on the card now says who booked. Ove follows up in writing, usually within one business day Sydney time, and the pricing and timing questions go to him.

Visitor: Great. Thanks Ming, that was easier than I expected.

Ming: Thanks, Priya. Ove will be in touch in writing. Enjoy the rest of your day.

## Build plan

### Outcome

A prospective client books a slot on the studio site, an agent joins the call, and one recap lands in Priya's inbox with the booker's name on it.

### Users

Prospective clients who book, and Priya who reads the recap. Her studio manager reads a forwarded copy. Nobody else needs an account in the first slice.

### Current state

A contact form and a Google calendar kept in sync by hand. Notes from calls do not reach Priya reliably, and bookings are missed when the studio is busy.

### Data and integrations

The booking, the calendar event, the meeting link, the transcript and the recap. The Google calendar Priya already uses. The mailing list tool stays out until the booking path works.

### Constraints

One calendar, one agent, one recap inbox. The agent must not promise anything about fees or schedule. Public booking needs a cap on how often one visitor can submit.

### Draft (spoken)

"As a first draft, I'd sketch this as a Next.js booking page on Vercel, Convex owning the meeting workflow, retries and the recap, Tavus hosting an embedded video room, and Resend for the recap email. This is a draft, not agreed scope. Ove confirms the shape in writing."

### First slice

The first slice is one form, one room, one agent and one recap inbox. The recap names who booked.

### Open questions

- Which slot should that one form offer first? Priya named the Google calendar she already uses; Ove confirms the follow-up in writing.
- Which inbox should receive the one recap? Priya's own, with a forward to her manager.
- What else must the agent decline to discuss beyond fees and schedule?

### Next step

Ove reads the transcript and the draft card, then follows up in writing, usually within one business day Sydney time. The pricing and timing questions go to him.

### What Ove confirms

The shape of the draft, the first slice, whether the mailing list tool ever joins, and anything about effort, timing or pricing. Nothing on this card is agreed until he confirms it in writing.
