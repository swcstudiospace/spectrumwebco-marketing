# Mock meeting: one brief, one specialist, one gate

## About this mock

Plan id: `agent-swarm`

This is practice. It is not a client, not a meeting Spectrum Web Co has held, and not a case study. Ming does not quote it as a real customer.

The visitor is Jules, who is tired of one agent calling its own work done. The transcript is a thirty-minute intro call compressed to its useful turns. Ming Chen hosts; Ming keeps to discovery, one question at a time, and leaves pricing and timing with Ove.

## Transcript

Ming: Hi, I'm Ming. I'm here on behalf of Ove Govender at Spectrum Web Co. We've got about half an hour. Is that still fine for you?

Visitor: Yes. I'm Jules. I ask one agent to plan, build and review, and a missed check still gets called done.

Ming: Thanks, Jules. What's the one job this has to do?

Visitor: A check has to be able to say no, and that no has to stick.

Ming: So a refused gate stays refused. Who should be able to override it?

Visitor: Me. Not the specialist who wrote the artifact.

Ming: Got it. Which one artifact should the first specialist own?

Visitor: The requirements. Nothing else. A second person can review them.

Ming: What happens to the review if the verdict is missing?

Visitor: Then it is not promoted. Missing is a no.

Ming: Is there anything the orchestrator must not do?

Visitor: It must not raise how much a specialist is allowed to do on its own.

Ming: Understood. Let me look into that for you. [swc_lookup_build_plan plan=agent-swarm] As a first draft, I'd sketch Agent Swarm as one orchestrator that turns a brief into a task graph, with one specialist writing each artifact and a fail-closed gate before anything is promoted. The first slice is one brief, one specialist, one artifact and one gate that refuses to promote without a verdict. This is a draft, not agreed scope. Ove confirms the shape in writing.

Visitor: That's the shape. What would it run me?

Ming: I can't put a number on it, and I'd rather not guess. Pricing comes from Ove in writing after he's read this call. I also can't commit to a date. What's driving the timing for you?

Visitor: I want it before a launch, but the launch isn't locked.

Ming: I'll leave the timing with Ove. [swc_capture_beat beat=goal text=One brief becomes a task graph, one specialist writes the requirements, and a missing verdict is not a promotion.] That's on the draft card you'll get with your confirmation email.

Visitor: And I keep the override?

Ming: Yes. [swc_capture_beat beat=constraints text=Only Jules can override a refused gate. The orchestrator must not raise a specialist's autonomy.] Can I play back what I've got?

Visitor: Please do, I want to hear it.

Ming: [swc_readback] The goal is one brief, one requirements artifact and one gate that refuses to promote without a verdict. Constraints: only Jules overrides a refusal, and autonomy is not raised. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.

Visitor: Correct. The specialist does not approve their own promotion.

Ming: Good catch. [swc_capture_beat beat=openQuestion text=The first artifact is the requirements, and the specialist who writes them does not approve the promotion.] Ove follows up in writing.

Visitor: Thanks Ming. That's enough for him to read.

Ming: Thanks, Jules. Ove will be in touch in writing. Enjoy the rest of your day.

## Build plan

### Outcome

One brief becomes a task graph, one specialist writes the requirements, and nothing is promoted without a verdict.

### Users

Jules, who wrote the brief and keeps the irreversible calls. The specialist does not approve their own promotion.

### Current state

One agent is asked to plan, build and review in the same turn. A missed check still gets called done.

### Data and integrations

The brief, the task graph, the artifact and the verdict. No second writer for the same artifact.

### Constraints

One orchestrator. One specialist for the requirements. A refused gate stays refused until Jules overrides it. The host does not raise an autonomy ceiling.

### Draft (spoken)

"As a first draft, I'd sketch Agent Swarm as one orchestrator that turns a brief into a task graph, with one specialist writing each artifact and a fail-closed gate before anything is promoted. This is a draft, not agreed scope. Ove confirms the shape in writing."

### First slice

The first slice is one brief, one specialist, one artifact and one gate that refuses to promote without a verdict.

### Open questions

- Which one artifact should that first specialist own? Jules named the requirements.
- Who should be able to override a refused gate? Jules, not the specialist.

### Next step

Ove reads the transcript and the draft card, then follows up in writing. The pricing and timing questions go to him.

### What Ove confirms

The shape of the draft, the first slice, who may override a gate, and anything about effort, timing or pricing. Nothing on this card is agreed until he confirms it in writing.
