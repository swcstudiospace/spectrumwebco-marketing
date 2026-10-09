# Mock meeting: a signed-in job an operator can watch

## About this mock

Plan id: `convex-and-supabase`

This is practice. It is not a client, not a meeting Spectrum Web Co has held, and not a case study. Ming does not quote it as a real customer.

The visitor is Daniel, who looks after operations at a small firm that produces reports for its customers. The transcript is a thirty-minute intro call compressed to its useful turns. Ming Chen hosts; Ming keeps to discovery, one question at a time, and leaves pricing and timing with Ove.

## Transcript

Ming: Hi, I'm Ming, an SI host built on Tavus. I'm here on behalf of Ove Govender at Spectrum Web Co. We've got about half an hour together. Does that still suit you?

Visitor: It does. I'm Daniel, I look after operations for a small firm, and we need a better way to run reports for our customers.

Ming: Thanks, Daniel. What's the one job this has to do?

Visitor: A customer signs in, asks for a report, and it gets generated. Right now I only find out it failed when they email me to complain.

Ming: So you need to see the job finish, or see it retry. Who is allowed to start that job?

Visitor: Only people with an account. Never the public. And my two operators need to see the status of everything that's running.

Ming: Got it. Where do the accounts live today?

Visitor: We've got an existing Postgres database with the accounts and the report history. That has to stay; it's the system of record.

Ming: Understood, the accounts and the history have to last. And how does the report get generated at the moment?

Visitor: A cron script on a server our old contractor set up. Nobody on the team can see it run, and it's a legacy mess, honestly.

Ming: Thanks. Is there anything the report job has to talk to, other than that database?

Visitor: It pulls from our accounting system through an API, and the output goes to cloud storage. I'd like to keep both as they are.

Ming: Let me look into that for you. [swc_lookup_build_plan plan=convex-and-supabase] As a first draft, I'd put accounts and durable records in Supabase, and the timed work, retries and live status in Convex, with the web app on Next.js and Vercel. The first slice is one signed-in flow plus one background job an operator can see finish or retry. This is a draft, not agreed scope. Ove confirms the shape in writing.

Visitor: We've got budget approved for this quarter, so I need a rough number and a timeline before I take it to the board.

Ming: I can't put a number on it, and I'd rather not guess. Pricing comes from Ove in writing after he's read this call. I can't commit to a timeline either. Can I ask what the board needs to see first?

Visitor: They want to know the failures stop, basically. Our biggest customer has threatened to leave over it.

Ming: That's a clear outcome. Which signed-in flow should that first slice cover?

Visitor: The customer requesting a report. If that one path works end to end, everything else can wait.

Ming: And which background job should an operator be able to see finish or retry?

Visitor: The report generation. That's the one that fails silently.

Ming: Noted. [swc_capture_beat beat=goal text=A signed-in customer requests a report and an operator can see the generation job finish or retry.] There are two shapes I can describe, if that's useful. [swc_compare_shapes plan=convex-and-supabase] One keeps accounts in Supabase and the live job in Convex from the start. The other is the signed-in screen only, and Ove confirms later where the accounts and the job sit. Which is closer?

Visitor: The first one. I already know the accounts have to last, and I don't want to rebuild the Postgres side twice.

Ming: I'll note that as a draft, not a decision. [swc_compare_shapes plan=convex-and-supabase choice=a] One thing I should say plainly: whether your existing database moves into Supabase or sits beside it is something Ove works through with you.

Visitor: Fair enough. The security side matters too. Our customers' data can't end up somewhere we haven't vetted.

Ming: I'll capture that. [swc_capture_beat beat=constraints text=Customer data stays in a vetted store. The existing Postgres accounts and report history must survive. The accounting API and cloud storage stay as they are.] Can I play back what I've got?

Visitor: Go ahead, I want to check it before I write anything up.

Ming: [swc_readback] The goal is a signed-in customer requests a report and an operator can see the generation job finish or retry. Constraints: customer data stays in a vetted store, the existing Postgres accounts and report history must survive, and the accounting API and cloud storage stay as they are. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.

Visitor: Yes, that's it. Add that the operators need to be able to retry it themselves, not call me.

Ming: Added. [swc_capture_beat beat=goal text=A signed-in customer requests a report and an operator can see the generation job finish or retry it themselves.] The goal line on the card now says the operators retry it themselves. Ove follows up in writing, usually within one business day Sydney time, and the number and the timeline go to him.

Visitor: Thanks Ming. I'll look out for his email.

Ming: Thanks, Daniel. Ove will be in touch in writing.

## Build plan

### Outcome

A signed-in customer requests a report, and an operator can see the generation job finish or retry it themselves. Silent failures stop.

### Users

Customers with an account, who request reports. Daniel and his operators, who watch and retry jobs. No public, anonymous write.

### Current state

An existing Postgres database holds accounts and report history and is the system of record. A cron script on a contractor's server generates reports, and nobody can see it fail.

### Data and integrations

The account, the report request, the report history and the job status. The accounting system's API as a read source, and cloud storage for the output. Both stay as they are.

### Constraints

Accounts and durable records in Supabase, timed work, retries and live status in Convex, the web app on Next.js and Vercel. Customer data stays in a store the firm has vetted. The existing records must survive any move.

### Draft (spoken)

"As a first draft, I'd put accounts and durable records in Supabase, and the timed work, retries and live status in Convex, with the web app on Next.js and Vercel. This is a draft, not agreed scope. Ove confirms the shape in writing."

### First slice

The first slice is one signed-in flow plus one background job an operator can see finish or retry. The flow is a customer requesting a report; the job is report generation.

### Open questions

- Whether the existing Postgres database moves into Supabase or sits beside it.
- What "finished" looks like to the operator, and what a retry is allowed to redo.
- Whether the accounting API needs anything beyond read access in the first slice.

### Next step

Ove reads the transcript and the draft card, then follows up in writing, usually within one business day Sydney time. The number and the timeline Daniel asked for go to him.

### What Ove confirms

The shape of the draft, the split between Supabase and Convex, how the existing database is treated, and anything about effort, timing or pricing. Nothing on this card is agreed until he confirms it in writing.
