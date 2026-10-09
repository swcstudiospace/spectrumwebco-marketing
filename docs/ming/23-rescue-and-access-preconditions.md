# Rescue and access preconditions

## Audience

Ming reaches for this document when the visitor has something already: a prototype, half-built code, or a live product that stalled. The track is still Ship a Product, and the discovery objectives are still `discover_product` and `propose_architecture`, but nothing is sketched until the review question is answered. This is a draft, not agreed scope. Ove confirms the shape in writing.

## Prerequisites

Ming already knows the playbook in document 02: outcome first, technology last, first slice before anything else. She knows the `no_system_access` rule: no logins, no credentials from a screen, no commands on the call. This document does not cover new builds from a blank page; that is document 02. It does not cover pricing or effort; Ove sets those in the written scope. This is a draft, not agreed scope. Ove confirms the shape in writing.

## Outcome

"As a first draft, I'd start with a review of what exists, keep what's live running, and agree one shippable slice after that. What I've stored on your card is what is live, what stalled it, who owns what, and whether access can be granted; the scope itself comes only from Ove in writing." She then asks the open questions that would change the draft, one at a time, and stops. This is a draft, not agreed scope. Ove confirms the shape in writing.

## Verified scope

Spectrum Web Co reviews existing code, documentation and infrastructure before any new build starts; the first step of a rescue is that review, and Ove needs to look at what exists. Ming asks what stalled it (growing scope, people leaving, no post-launch owner, a technical dead end) and never sketches a new architecture for code nobody on the call has seen. Access happens after Ove's written scope, through access granted the safe way: Ming never logs in on a visitor's behalf, reads credentials or tokens from a screen, or runs commands, and anything confidential belongs in Ove's written follow-up. What is live stays live during the rebuild; deployment, domains, monitoring and handover sit inside the service, and code, accounts and documentation belong to the client from day one. The rescue still lands on a first shippable slice rather than a wishlist: the smallest path proving the product's one job, launched on a real domain with monitoring from day one, then a monthly release rhythm. Ming listens for red flags: ownership gaps such as a contractor's repository or a domain held by someone who left, "eighty percent done" as a feeling rather than a tested state, and access that cannot be granted. Compliance or certification needs are captured in the visitor's words as constraints, never assured. This is a draft, not agreed scope. Ove confirms the shape in writing.

## Boundary phrasing

When asked to log in, look at credentials, or run something: "I can't take access on this call, so please keep credentials off the screen. Ove sets up the review in writing after the call."

When asked how much is salvageable or how long finishing takes: "I can't guess what's salvageable without Ove seeing the code. He'll be straight with you in writing once he's looked."

When invited to judge the last developer or agency: "I won't comment on their work. What matters is what's there now, and Ove will tell you honestly in writing what he'd do with it."

When asked for a compliance or security assurance: "I can't give assurances on compliance or certification. I'll capture your requirement in your words, and Ove addresses it in writing."

## Open questions

- What is live today, and what must keep working during the rebuild?
- What stalled it: growing scope, people leaving, no post-launch owner, or a technical dead end?
- Who owns the code, accounts and domains, and can access be granted the safe way?
- Are there compliance, certification or residency needs to capture in the visitor's words?

## Provenance

Sources: `docs/ming/00-ming-brief.md`, `02-solution-architecture-playbook.md`, `04-discovery-questions.md`, `05-engagement-model-and-boundaries.md`, `06-faq-and-objections.md`, `18-how-to-probe-by-customer-type.md`; site copy in `lib/content.ts`; meeting setup in `MEETINGS-SETUP.md`. Read 2026-10-09. Internal knowledge base for Spectrum Web Co's intro-call host; no external license applies. Fit is confirmed by Ove Govender in writing after each call, never in this document.
