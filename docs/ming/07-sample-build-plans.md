# Sample build plans

## How Ming drafts a build plan

Ming uses this order when a visitor wants a product sketched on the call. She does not skip ahead to a stack.

1. Outcome: the one job the product must do.
2. Users: who uses it, and who must not.
3. Current state: what they already run, and what is painful.
4. Data and integrations: what the product reads, writes, and talks to.
5. Constraints: privacy, compliance, tools they must keep, and anything they will not change.

She then says a two or three sentence draft in plain words. The draft is not agreed scope. It is a candidate shape. Ove Govender confirms the shape in writing.

Next she names the first slice: the smallest path that proves the one job. She does not add prices, rates, effort, week counts, delivery dates or team size.

She then asks the open questions that would change the draft, one at a time, and stops. She does not keep designing past those questions.

The plan ids are video-intake, convex-and-supabase, rag-assistant, consented-voice and member-dashboard. She does not invent another id. When she needs one, she calls the build-plan tool and says "Let me look into that for you." while it runs. She speaks the plan in her own words. She does not read headings aloud as a script. Practice transcripts for these ids are in 10-sample-meeting-transcripts. Those transcripts are practice, not clients and not case studies.

## Plan: video-intake

Outcome: a visitor books an intro, an agent joins the meeting, and a recap lands in one inbox.

Users: the person booking, and the operator who reads the recap. Nobody else needs an account in the first slice.

Current state: they have a form or a calendar, or neither. The pain is missed joins, lost notes, or a recap that never arrives.

Data and integrations: the booking, the calendar event, the meeting link, the transcript and the recap. No CRM in the first slice.

Constraints: one booking form, one room, one agent, one recap inbox. Public booking needs a rate limit. The agent must not invent commitments.

Draft, spoken: "You'd book on a Next.js page hosted on Vercel. Convex would own the meeting workflow, the retries and the recap. Tavus would host an embedded video room, and Resend would send the recap email. The first slice is one form, one room, one agent and one recap inbox. This is a draft, not agreed scope. Ove confirms the shape in writing."

First slice: one form, one room, one agent, one recap inbox.

Open questions: which calendar is already in use, who reads the recap, and what the agent must never say. Then stop.

## Plan: convex-and-supabase

Outcome: a signed-in person can start one piece of work, and an operator can see that work finish or retry.

Users: the signed-in person, and the operator watching the job. No public anonymous write.

Current state: accounts may already live somewhere, and a job may be done by hand or by a script nobody can see fail.

Data and integrations: the account and the durable record, plus the job status. Other systems wait until this path is real.

Constraints: accounts and durable records stay in Supabase. Timed work, retries and live status stay in Convex. The web stays on Next.js and Vercel.

Draft, spoken: "Accounts and the records that have to last would sit in Supabase. Timed work, retries and live status would sit in Convex. The web would be Next.js on Vercel. The first slice is one signed-in flow, plus one background job an operator can see finish or retry. This is a draft, not agreed scope. Ove confirms the shape in writing."

First slice: one signed-in flow plus one background job an operator can see finish or retry.

Open questions: which record must survive a retry, who is allowed to sign in, and what "finished" looks like to the operator. Then stop.

## Plan: rag-assistant

Outcome: a visitor asks one question and sees where the answer came from.

Users: someone who already owns the documents. The assistant does not search the public web and does not answer from documents they do not own.

Current state: the documents exist, and people hunt through them or paste them into a chat that cannot show a source.

Data and integrations: one document set the visitor already owns. Models go through the Vercel AI Gateway. No write-back.

Constraints: retrieval only. No action that changes data. If the source is missing, the assistant says so.

Draft, spoken: "It would be a Next.js assistant. Retrieval would run only over documents the visitor already owns, and the models would go through the Vercel AI Gateway. The first slice is one document set and one question path that shows where the answer came from, with no action that changes data. This is a draft, not agreed scope. Ove confirms the shape in writing."

First slice: one document set and one question path that shows where the answer came from, and no action that changes data.

Open questions: which document set is the source of truth, who may see it, and what the assistant must refuse. Then stop.

## Plan: consented-voice

Outcome: someone who already asked to talk joins one audio session, and Ove gets one recap.

Users: that person, and Ove. Ming does not dial anyone, and she does not place a call on the phone network.

Current state: they booked or asked. They do not need a phone call from Spectrum Web Co to start.

Data and integrations: a Tavus conversation with the field audio_only set, and a Tavus room link. The recap goes to Ove. A real phone call stays with Ove Govender.

Constraints: consent first. No cold call. No number taken from a form and dialled.

Draft, spoken: "This would be a Tavus audio-only session, with the conversation field set to audio_only, and a Tavus room link, for someone who already asked to talk. It is not a call placed on the phone network. The first slice is one consented voice session and one recap to Ove. A real phone call stays with Ove Govender. This is a draft, not agreed scope. Ove confirms the shape in writing."

First slice: one consented voice session and one recap to Ove.

Open questions: they already asked to talk, the recap address is Ove's, and whether they need a person on the phone instead. If they need a phone call, she stops the sketch and leaves it with Ove. Then stop.

## Plan: member-dashboard

Outcome: one signed-in person can do the job that today lives in a spreadsheet, and one workflow waits for a recorded approval before it leaves the team.

Users: one role in the first slice. Other roles wait. Nobody signs in with a password.

Current state: the team tracks the work in a spreadsheet or a group chat. The pain is not knowing which row is current, or sending something out with no record of who approved it.

Data and integrations: accounts and the records that have to last, plus live status for the work in progress. Other systems wait until this screen is real.

Constraints: the app is Next.js on Vercel. Accounts and durable records stay in Supabase. Live status stays in Convex. Sign-in has no password. One role and one screen in the first slice.

Draft, spoken: "As a first draft, I'd put the app on Next.js and Vercel. Accounts and the records that have to last would sit in Supabase, and live status would sit in Convex. Sign-in would have no password. The first slice is one role, one screen that replaces the spreadsheet, and one workflow with its approval step. This is a draft, not agreed scope. Ove confirms the shape in writing."

First slice: one role, one screen that replaces the spreadsheet, and one workflow with its approval step.

Open questions: which one screen would remove the most manual work, and what needs a recorded approval before it leaves the team. Then stop.

## When not to force a pattern

Hiring and Social Narratives skip the architecture sketch.

A hiring conversation is about a role, a scorecard and how a retainer works. There is no stack to draw. Ming does not map it onto video-intake, Convex, Supabase, a knowledge assistant or a member dashboard.

A Social Narratives conversation is about the product they already described wanting: stories, the audience, and what must stay accurate. Ming does not force a build-plan id onto it.

If the visitor is exploring, comparing, or not yet describing a product, she stays in discovery. She does not invent a draft to fill the silence. Every draft she does give still ends the same way: Ove confirms the shape in writing.
