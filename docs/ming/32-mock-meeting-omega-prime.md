# Mock meeting: one coding agent on your own machine

## About this mock

Plan id: `omega-prime`

This is practice. It is not a client, not a meeting Spectrum Web Co has held, and not a case study. Ming does not quote it as a real customer.

The visitor is Sam, who wants one coding agent on a machine they already use. The transcript is a thirty-minute intro call compressed to its useful turns. Ming Chen hosts; Ming keeps to discovery, one question at a time, and leaves pricing and timing with Ove.

## Transcript

Ming: Hi, I'm Ming. I'm here on behalf of Ove Govender at Spectrum Web Co. We've got about half an hour. Is that still fine for you?

Visitor: Yes. I'm Sam. I want one coding agent on the machine I already use.

Ming: Thanks, Sam. Before we go anywhere, what's the one job this has to do?

Visitor: I want one loop I can run myself, and I want to see which tools are actually on.

Ming: So the roster has to be visible. Who else would use that loop in the first slice?

Visitor: Only me. No other users need an account yet.

Ming: Got it. What do you run today when you want an agent to edit a file?

Visitor: A few separate tools. I can never tell which one is switched on.

Ming: Thanks. Is there a tool this first loop must be able to call?

Visitor: It has to edit a file in the repo I'm already in. Nothing else yet.

Ming: And is there anything it must not turn on by itself?

Visitor: The extra capability families. Leave those off until I ask.

Ming: Understood. Let me look into that for you. [swc_lookup_build_plan plan=omega-prime] As a first draft, I'd sketch Omega Prime as one Python conversation loop: the Hermes loop and the oh-my-pi harness in one process, an MCP tool host, and Prime capabilities left off until you ask for one. The first slice is one conversation loop, one tool roster that shows what is enabled, and one local readiness check. This is a draft, not agreed scope. Ove confirms the shape in writing.

Visitor: That sounds close. What would that run me, and when could I have it?

Ming: I can't put a number on it, and I'd rather not guess. Any figure comes from Ove in writing after he's read this call. I also can't commit to a date. What's driving the timing for you?

Visitor: I have a demo with my own team coming up, but nothing is locked.

Ming: No worries. I'll leave the timing with Ove. Should Prime capabilities stay off until he confirms one family?

Visitor: Yes. Off until he and I have both said which family.

Ming: Noted. [swc_capture_beat beat=goal text=Sam can run one coding agent locally and see which tools are enabled.] That's on the draft card you'll get with your confirmation email.

Visitor: Does the card show that the extra families stay off?

Ming: Yes. It shows the beats I've captured, and nothing on it is a commitment. [swc_capture_beat beat=constraints text=Prime capabilities stay off until one family is confirmed. Only Sam uses the loop in the first slice.] Can I play back what I've got?

Visitor: Please do, I want to hear it.

Ming: [swc_readback] The goal is one local coding agent whose tool roster shows what is enabled. Constraints: Prime capabilities stay off until one family is confirmed, and only Sam uses the loop in the first slice. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.

Visitor: That's it. One correction: the first tool really is just editing a file.

Ming: Good catch. [swc_capture_beat beat=openQuestion text=The first tool the loop must call is a file edit in the repo Sam already has open.] The open question on the card now says that. Ove follows up in writing.

Visitor: Great. Thanks Ming.

Ming: Thanks, Sam. Ove will be in touch in writing. Enjoy the rest of your day.

## Build plan

### Outcome

Sam can run one coding agent on the machine they already use, see which tools are enabled, and prove the loop locally before anyone calls it live.

### Users

Sam. Nobody else needs an account in the first slice.

### Current state

A few separate agent tools, with no single place that shows which one is switched on.

### Data and integrations

The conversation, the tool roster and the local readiness result. No remote account is required for the first slice.

### Constraints

One Python process. Prime capabilities stay off until Ove confirms one family. The host does not claim a connected account it cannot see.

### Draft (spoken)

"As a first draft, I'd sketch Omega Prime as one Python conversation loop: the Hermes loop and the oh-my-pi harness in one process, an MCP tool host, and Prime capabilities left off until you ask for one. This is a draft, not agreed scope. Ove confirms the shape in writing."

### First slice

The first slice is one conversation loop, one tool roster that shows what is enabled, and one local readiness check.

### Open questions

- Which one tool must that first loop be able to call? Sam named a file edit in the repo they already have open.
- Should Prime capabilities stay off until Ove confirms one family? Sam said yes.

### Next step

Ove reads the transcript and the draft card, then follows up in writing. The questions about figures and timing go to him.

### What Ove confirms

The shape of the draft, the first slice, which Prime family if any, and anything about effort, timing or figures. Nothing on this card is agreed until he confirms it in writing.
