# Mock meeting: one screen that replaces the spreadsheet

## About this mock

Plan id: `member-dashboard`

This is practice. It is not a client, not a meeting Spectrum Web Co has held, and not a case study. Ming does not quote it as a real customer.

The visitors are Sam, who runs operations for a membership association, and Lee, a co-founder who joins as a second participant. They disagree about scope. The transcript is a thirty-minute intro call compressed to its useful turns. Ming Chen hosts; Ming records both positions without picking a winner and leaves pricing and timing with Ove.

## Transcript

Ming: Hi, I'm Ming, an AI host built on Tavus. I'm here on behalf of Ove Govender at Spectrum Web Co. We've got about half an hour. Is that still fine for you both?

Visitor: Yes, thanks. I'm Sam, I run operations for a membership association, and Lee is with me.

Colleague: Hi, I'm Lee, co-founder. I'll mostly listen, but I have opinions.

Ming: Welcome, both. What's the one job this has to do?

Visitor: Our members apply for things, renewals and grants, and today it all lives in a spreadsheet I babysit. I want one screen our operator can trust.

Ming: So one screen the operator can trust. Who uses it day to day, and who must not?

Visitor: Our operator and me. Members shouldn't see the internal screen; they'd get a separate portal later, maybe.

Colleague: I'd like every role in the first version, or it won't get used. Members, operators, the committee, all of it.

Ming: I've got both positions, and I won't pick a winner. [swc_note_split askNext=the operator positionA=one screen the operator can trust positionB=every role in the first version] Ove can read them both. What does the operator do in that spreadsheet right now, step by step?

Visitor: Checks the application, chases missing documents, gets the committee chair to approve it, then emails the member. All manual, all by hand.

Ming: Thanks. Where do the member records live, and what has to last?

Visitor: The spreadsheet is the record, which scares me. The member list, their history and the approvals have to survive, whatever happens.

Ming: Understood. Does it have to talk to anything else?

Colleague: It has to integrate with our payment provider eventually, and our email tool. But not in the first go, I accept that.

Ming: I'll capture that. [swc_capture_beat beat=constraints text=The member list, their history and the approvals must survive. Payments and email wait for a later slice.] Let me look into that for you. [swc_lookup_build_plan plan=member-dashboard] As a first draft, I'd put the app on Next.js and Vercel, accounts and the records that have to last in Supabase, and live status in Convex. Sign-in would have no password. The first slice is one role, one screen that replaces the spreadsheet, and one workflow with its approval step. This is a draft, not agreed scope. Ove confirms the shape in writing.

Visitor: What would the whole thing cost, and could it be ready before our AGM in November?

Ming: I can't put a number on it, and I'd rather not guess. Pricing comes from Ove in writing after he's read this call. I can't commit to a date either. I'll note the AGM as the pressure.

Colleague: We're short on time. Just tell us you'll build the whole thing and we'll sort the rest.

Ming: Give me a second to pull that together. [swc_pace cue=rushed] I can't agree a scope on this call. The one question I'll leave with you is which screen replaces the spreadsheet. Which one screen would remove the most manual work?

Visitor: The renewals screen. That's most of the volume and most of the chasing.

Ming: And what needs a recorded approval before it leaves the team?

Visitor: Grant applications. The committee chair has to sign off, and we need a record of that.

Ming: Noted. [swc_capture_beat beat=firstSlice text=One role, the operator. One screen, renewals, replacing the spreadsheet. One workflow, grant approval, with the committee chair's recorded sign-off.] That's on the draft card.

Colleague: Lee here. If it's only renewals, I'm concerned the committee won't log in at all.

Ming: That's a fair concern, and I've kept it on the card as your position. Sign-in would have no password, which helps with people who log in rarely. Ove can weigh the two positions in writing.

Visitor: Can you play it back? I want to make sure we're all saying the same thing.

Ming: [swc_readback] Constraints: the member list, their history and the approvals must survive, and payments and email wait for a later slice. The first slice is one role, the operator; one screen, renewals, replacing the spreadsheet; one workflow, grant approval, with the committee chair's recorded sign-off. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.

Visitor: Yes, that's it. And Lee is fine with that as a first step, I think.

Colleague: I am, as long as my position is on the record.

Ming: It is. Both positions went on the card when you each gave them, and Ove reads both. He follows up in writing, usually within one business day Sydney time, and the pricing and timing questions go to him.

Visitor: Thanks Ming, appreciate it.

Ming: Thanks, Sam and Lee. Ove will be in touch in writing.

## Build plan

### Outcome

The operator handles renewals on one screen that replaces the spreadsheet, and grant applications carry a recorded approval from the committee chair before anything leaves the team.

### Users

The operator, and Sam. Members do not see the internal screen in the first slice. Lee's position, every role in the first version, is recorded for Ove.

### Current state

A spreadsheet is the system of record and Sam babysits it. Checking, chasing, approval and emailing are all done by hand.

### Data and integrations

The member list, member history, renewals, grant applications and approvals. The payment provider and the email tool are named but wait for a later slice.

### Constraints

The member list, history and approvals have to survive whatever happens. Sign-in has no password. The committee chair's approval must be recorded, not implied.

### Draft (spoken)

"As a first draft, I'd put the app on Next.js and Vercel, accounts and the records that have to last in Supabase, and live status in Convex. Sign-in would have no password. This is a draft, not agreed scope. Ove confirms the shape in writing."

### First slice

The first slice is one role, one screen that replaces the spreadsheet, and one workflow with its approval step. The role is the operator, the screen is renewals, and the workflow is grant approval.

### Open questions

- Whether the committee chair approves inside the app or by a recorded reply, given Lee's concern about logging in.
- How the spreadsheet's existing rows move across, and what happens to it afterwards.
- When, if ever, members get their own portal; Ove weighs both positions.

### Next step

Ove reads the transcript, the draft card and both recorded positions, then follows up in writing, usually within one business day Sydney time. The pricing and timing questions go to him.

### What Ove confirms

The shape of the draft, the one role and one screen, how the approval is recorded, whether every role belongs in the first version, and anything about effort, timing or pricing. Nothing on this card is agreed until he confirms it in writing.
