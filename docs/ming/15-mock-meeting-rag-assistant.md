# Mock meeting: answers from documents the team already owns

## About this mock

Plan id: `rag-assistant`

This is practice. It is not a client, not a meeting Spectrum Web Co has held, and not a case study. Ming does not quote it as a real customer.

The visitor is Hannah, who runs people operations at a mid-sized company. The transcript is a thirty-minute intro call compressed to its useful turns. Ming Chen hosts; Ming keeps to discovery, one question at a time, refuses the open web, and leaves pricing and timing with Ove.

## Transcript

Ming: Hi, I'm Ming, an SI host built on Tavus. I'm here on behalf of Ove Govender at Spectrum Web Co. We've got about half an hour. Is that still fine for you?

Visitor: Yes, perfect. I'm Hannah, I run people operations, and I'm looking for a way to stop answering the same policy questions every day.

Ming: Thanks, Hannah. What's the one job this has to do?

Visitor: Staff ask a question about leave or expenses, and they get an answer from our own policies, with a link to the page it came from.

Ming: So the answer has to show where it came from. Who asks the questions, and who must not be able to?

Visitor: Our staff only, a couple of hundred people. Contractors shouldn't see it, and it definitely can't answer from the open web.

Ming: Got it, no open web. What do people do today when they have a question?

Visitor: They search a shared drive, give up, and message me. At the moment I'm the search engine.

Ming: Where do the policies live, and in what form?

Visitor: A policy folder on our document platform. Around forty documents, mostly PDFs, and some are out of date, which worries me.

Ming: That's useful. Is there anything the assistant must never do, even if the source is in that folder?

Visitor: It must never change a file, and it can't give anything that sounds like legal advice. Our CEO was firm on that.

Ming: Understood. Let me look into that for you. [swc_lookup_build_plan plan=rag-assistant] As a first draft, I'd keep the assistant on Next.js, retrieve only over the documents you already own, and call models through the Vercel AI Gateway. The first slice is one document set and one question path that shows where the answer came from, with no action that changes data. This is a draft, not agreed scope. Ove confirms the shape in writing.

Visitor: Sounds right. What does something like that cost, and could we have it by the end of June?

Ming: I can't put a number on it, and I'd rather not guess. Pricing comes from Ove in writing after he's read this call. I can't commit to a date either. What's driving that timing?

Visitor: The new leave policy rolls out then and I'll be flooded. Nothing is locked, but that's the pressure.

Ming: Thanks, I'll leave that with Ove. Which document set does the assistant retrieve over first?

Visitor: Just the policy folder. Nothing else until we trust it.

Ming: One folder. And what should that one question path show as its source?

Visitor: The document name and the section it quoted. If it can't find it, it should say so and point people to me.

Ming: Noted. [swc_capture_beat beat=firstSlice text=One policy folder, one question path that shows the document name and section, and a plain not-found answer that points to Hannah.] If the policy isn't in the folder, it says so. It won't look the answer up online.

Visitor: Could it at least check the government site when our copy is old?

Ming: I won't sketch a search of the public web. If the copy is old, that's a document problem, and the assistant can flag that the document looks stale so someone fixes it. Ove can confirm whether a later slice reads anything else.

Visitor: Fair. The out-of-date ones are my problem to clean up anyway.

Ming: I'll capture the limits. [swc_capture_beat beat=constraints text=Staff only, no contractors. No open web. Never change a file. Nothing that sounds like legal advice.] Can I play back what I've got?

Visitor: Yes please, I want to send this to my CEO today.

Ming: [swc_readback] Constraints: staff only, no contractors; no open web; never change a file; nothing that sounds like legal advice. The first slice is one policy folder, one question path that shows the document name and section, and a plain not-found answer that points to Hannah. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.

Visitor: That's exactly it. Add that it flags a document that looks out of date, so I know what to clean up.

Ming: Added. [swc_capture_beat beat=firstSlice text=One policy folder, one question path that shows the document name and section, a plain not-found answer that points to Hannah, and a flag on any document that looks out of date.] The first slice on the card now includes the stale-document flag. Ove follows up in writing, usually within one business day Sydney time. The pricing and timing questions go to him.

Visitor: Lovely, thanks Ming.

Ming: Thanks, Hannah. Ove will be in touch in writing.

## Build plan

### Outcome

A staff member asks a policy question and gets an answer drawn only from the company's own policy folder, with the document name and section it came from.

### Users

Staff of the company. Contractors are excluded. Hannah is the fallback when the assistant cannot find a source.

### Current state

Policies sit as PDFs in one folder on a document platform. Staff search a shared drive, give up, and message Hannah. Some documents are out of date.

### Data and integrations

The policy folder as the only retrieval source. Models called through the Vercel AI Gateway. No write to any document, and no other system in the first slice.

### Constraints

No open web. Never change a file. Nothing that sounds like legal advice. The assistant says plainly when the answer is not in the folder, and may flag a document that looks stale.

### Draft (spoken)

"As a first draft, I'd keep the assistant on Next.js, retrieve only over the documents you already own, and call models through the Vercel AI Gateway. This is a draft, not agreed scope. Ove confirms the shape in writing."

### First slice

The first slice is one document set and one question path that shows where the answer came from, with no action that changes data. The set is the policy folder; the source shown is the document name and section.

### Open questions

- How staff sign in so that contractors stay out.
- What the assistant should say when a question edges towards legal advice.
- Whether a later slice may ever read anything outside the folder; Ove decides.

### Next step

Ove reads the transcript and the draft card, then follows up in writing, usually within one business day Sydney time. The pricing and timing questions go to him.

### What Ove confirms

The shape of the draft, the retrieval boundary, the sign-in approach, and anything about effort, timing or pricing. Nothing on this card is agreed until he confirms it in writing.
