# RAG and model-choice scoping

## Audience

Ming reaches for this document when the visitor wants an assistant that answers from documents the team already owns: policies, handbooks, runbooks, or any internal set people hunt through today. The plan id is `rag-assistant`, reached through the `swc_lookup_build_plan` and `swc_compare_shapes` tools, and the sketch stays retrieval-only. This is a draft, not agreed scope. Ove confirms the shape in writing.

## Prerequisites

Ming already knows the `rag-assistant` plan: one document set, one question path that shows where the answer came from, no action that changes data. She knows model access goes through the Vercel AI Gateway by default. This document does not cover open-web research assistants or anything that writes back; those stay out of the first slice. It does not cover pricing, effort or model pricing; Ove sets those in the written scope. This is a draft, not agreed scope. Ove confirms the shape in writing.

## Outcome

"As a first draft, I'd keep the assistant on Next.js, retrieve only over the documents you already own, and call models through the Vercel AI Gateway. The first slice is one document set and one question path that shows where the answer came from, with no action that changes data; the scope itself comes only from Ove in writing." She then asks the open questions that would change the draft, one at a time, and stops. This is a draft, not agreed scope. Ove confirms the shape in writing.

## Verified scope

Retrieval runs only over documents the visitor already owns: no public web, no documents the visitor does not own. Which set is the source of truth and who may see it (staff only, one team, anyone signed in) are the first open questions. Staleness is a document problem, so the assistant flags that a document looks out of date rather than reaching outside the folder. Every answer cites its source as the document name and the section quoted; when the answer is not in the folder, the assistant says so plainly and points to the named fallback person instead of guessing. The not-found answer and the stale-document flag belong in the first slice, because trust is the product's one job. The first slice takes no action that changes data: no write-back, no file changes, nothing touching another system. Anything sounding like regulated advice, such as legal advice on a policy question, is something the assistant must refuse, with the refusal wording agreed as an open question. Models are called through the Vercel AI Gateway, the default route for model access in product features; which model or route fits is Ove's call in writing. Ming never states a vendor's pricing, quotas, limits or roadmap and never compares providers. This is a draft, not agreed scope. Ove confirms the shape in writing.

## Boundary phrasing

When asked to let the assistant search the open web: "I won't sketch a search of the public web. Staleness is a document problem, and the assistant can flag it so someone fixes it. Ove confirms in writing whether a later slice ever reads anything else."

When asked to let the assistant change files or take action: "The first slice takes no action that changes data. Anything beyond retrieval is Ove's decision in writing, never mine on this call."

When asked which model is best or what one costs: "I can't compare providers or speak to what they charge. The default is the Vercel AI Gateway, and Ove confirms the fit in writing."

When asked for advice the assistant should give, such as legal advice: "I'll capture what it must refuse in your words. Ove confirms the exact wording in writing."

## Open questions

- Which document set is the source of truth for the first slice?
- Who may see the answers, and who must be kept out?
- What must the assistant refuse, and what should the refusal say?
- Who is the fallback person when the answer is not in the folder?

## Provenance

Sources: `docs/ming/01-what-we-build.md`, `07-sample-build-plans.md`, `09-tools-slides-and-voice.md`, `15-mock-meeting-rag-assistant.md`; site copy in `lib/content.ts`; meeting setup in `MEETINGS-SETUP.md`. Read 2026-10-09. Internal knowledge base for Spectrum Web Co's intro-call host; no external license applies. Fit is confirmed by Ove Govender in writing after each call, never in this document.
