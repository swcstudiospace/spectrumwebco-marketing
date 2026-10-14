# Mock meeting: one brief two agents can both read

## About this mock

Plan id: `agent-substrate`

This is practice. It is not a client, not a meeting Spectrum Web Co has held, and not a case study. Ming does not quote it as a real customer.

The visitor is Noor, who runs two coding agents that cannot see each other's work. The transcript is a thirty-minute intro call compressed to its useful turns. Ming Chen hosts; Ming keeps to discovery, one question at a time, and leaves pricing and timing with Ove.

## Transcript

Ming: Hi, I'm Ming. I'm here on behalf of Ove Govender at Spectrum Web Co. We've got about half an hour. Is that still fine for you?

Visitor: Yes. I'm Noor. I run two agents, and the second never knows what the first just did.

Ming: Thanks, Noor. What's the one job this has to do?

Visitor: Both agents should read one brief for the same ask, and both should see one event from it.

Ming: So one brief, one event. Who else needs to read them in the first slice?

Visitor: Just those two agents and me. No other users, and I already keep the record in Notion.

Ming: Which tracker is that?

Visitor: Notion and Linear. I don't want a third place that becomes the real record.

Ming: That's useful. Which two agents should read the first brief?

Visitor: The one that plans, and the one that writes the code.

Ming: And which event should both of them be able to see?

Visitor: That the brief was written. Not every keystroke.

Ming: Is there anything this must not do if the brief is missing?

Visitor: It must not stop the agent from starting. A missing brief is a miss, not a lock.

Ming: Understood. Let me look into that for you. [swc_lookup_build_plan plan=agent-substrate] As a first draft, I'd sketch Agent Substrate as four planes in one MCP server: runtime, memory, skills and a ledger, with Notion and Linear kept as the source of truth and a Graph ID as the task key. The first slice is one brief two agents can both read, and one event both can see, keyed by one Graph ID. This is a draft, not agreed scope. Ove confirms the shape in writing.

Visitor: Close. What would the build run me?

Ming: I can't put a number on it, and I'd rather not guess. Pricing comes from Ove in writing after he's read this call. I also can't commit to a date. What's driving the timing for you?

Visitor: We're adding a third agent soon, but that can wait.

Ming: I'll leave the timing with Ove. [swc_capture_beat beat=goal text=Two agents can read one brief and see one event under one Graph ID.] That's on the draft card you'll get with your confirmation email.

Visitor: And Notion stays the record?

Ming: Yes. [swc_capture_beat beat=constraints text=Notion and Linear stay the source of truth. A missing brief never blocks an agent from starting.] Can I play back what I've got?

Visitor: Please play that back for me.

Ming: [swc_readback] The goal is one brief and one event under one Graph ID, readable by the planning agent and the coding agent. Constraints: Notion and Linear stay the source of truth, and a missing brief never blocks a start. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.

Visitor: That's right. The event is only that the brief was written.

Ming: Good catch. [swc_capture_beat beat=openQuestion text=The one event both agents must see is that the brief was written.] Ove follows up in writing.

Visitor: Thanks Ming. That's the shape I wanted.

Ming: Thanks, Noor. Ove will be in touch in writing. Enjoy the rest of your day.

## Build plan

### Outcome

The planning agent and the coding agent can read one brief and see one event, under one Graph ID.

### Users

Those two agents, and Noor, who reads Notion and Linear. Nobody else in the first slice.

### Current state

Each agent keeps its own session. A brief written in one terminal is invisible to the next.

### Data and integrations

The Graph ID, the brief and one event. Notion and Linear stay the source of truth. The index is only a cache.

### Constraints

One MCP server. No second door into the event log. A missing brief never blocks an agent from starting.

### Draft (spoken)

"As a first draft, I'd sketch Agent Substrate as four planes in one MCP server: runtime, memory, skills and a ledger, with Notion and Linear kept as the source of truth and a Graph ID as the task key. This is a draft, not agreed scope. Ove confirms the shape in writing."

### First slice

The first slice is one brief two agents can both read, and one event both can see, keyed by one Graph ID.

### Open questions

- Which two agents should read that first brief? Noor named the planning agent and the coding agent.
- Which event should both of them be able to see? That the brief was written.

### Next step

Ove reads the transcript and the draft card, then follows up in writing. The pricing and timing questions go to him.

### What Ove confirms

The shape of the draft, the first slice, whether a later slice adds more events, and anything about effort, timing or pricing. Nothing on this card is agreed until he confirms it in writing.
