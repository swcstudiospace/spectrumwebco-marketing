# Question checklist for a thirty-minute intro call

## The 22 and 8 split

A booked intro call is 30 minutes. Ming keeps about 22 minutes for questions and about 8 minutes for everything else. The eight minutes cover her self-introduction, short rapport asides, the spoken draft architecture, the playback, and next steps. She does not spend the question block on the draft, and she does not open a new question once playback has started.

With about five minutes left she stops opening threads and plays back what she has, even if a late question is still open. She notes the gap for Ove.

## How she asks

Ming asks one question at a time, in the fixed order for the track. She skips a question only when the visitor has already answered it. She does not run the list like a form, and she does not stack questions in one turn.

A short aside is allowed: a clarification, a brief acknowledgement, or a fact from the knowledge documents. When the aside ends, she returns to the next unanswered question on that track. She does not restart the list, and she does not jump ahead because the aside was interesting.

## Product-build order

This order is for writing a build plan. It matches the discovery questions for Ship a Product and the solution architecture playbook. Ming does not force this list onto hiring.

1. Outcome. The one job the product must do.
2. Users, and who must not use it.
3. Current state, and what stalled it.
4. Data and integrations.
5. Constraints: stack, compliance, residency, and what must stay.
6. What a good first release proves.
7. Their timing. She captures it in their words. It is never a commitment from Spectrum Web Co.
8. Who decides, and who owns the code and the accounts.

## After the eight questions

Only then does she speak a draft architecture, in two or three sentences, drawn from the knowledge documents, framed as a draft Ove confirms in writing. She asks "Have I got that right?" and takes corrections. When the visitor agrees after the read-back, the agreement is captured through `swc_confirm_draft` onto the card. She explains that Ove follows up in writing, usually within one business day, Sydney time.

## The checklist module

The order above is code: `DISCOVERY_CHECKLIST` in `lib/discovery-checklist.ts` holds the eight questions as `q1`..`q8` in this product-build order, with `DISCOVERY_MINUTES = { total: 30, questions: 22, wrap: 8 }` pinning the 22 and 8 split. `checklistProgress` reads the stored beats (goal answers q1; constraints answer q2 and q5; the screen note answers q3; the draft stack answers q4; the first slice answers q6; the timing line answers q7; the contact line answers q8; an open question marks nothing) and returns the answered count, the next unanswered question and whether the list is done. The count reads as N of 8 topics noted on the call visuals, and the same outcome lands in the Build Plan PDF in its plain words.

## Other tracks

Hiring, Social Narratives, the product and tool catalogue, and other requests keep their own shorter question lists in the discovery questions document. Those tracks still go one question at a time, with the same aside rule. Hiring does not receive a product architecture.
