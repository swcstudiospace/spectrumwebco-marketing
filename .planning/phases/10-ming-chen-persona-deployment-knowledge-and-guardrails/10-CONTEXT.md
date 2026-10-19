# Phase 10: Ming Chen Persona, Deployment Knowledge and Guardrails - Context

**Gathered:** 2026-10-08
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

The new PAL ships as Ming Chen (she/her) with a knowledge base that also covers the biggest vendors a visitor already runs, five mock meetings each paired with the build plan they lead to, probing how-tos per customer type, and guardrails and edge cases for the situations a live deployment meets; everything is on the branch so one script run syncs it once the face is ready.
</domain>

<decisions>
## Implementation Decisions

### User decisions (2026-10-08)

- The new PAL's persona is Ming Chen, pronouns she/her. Rename the spoken persona, PAL name, site copy, emails, draft card, intro-call guide and the docs/aimee text; keep the internal URLs (/aimee/kb, /aimee/presentations), the docs/aimee folder, the swc-aimee document tag, the spectrumweb-aimee conferencing username and the historical blog post as they are.
- Vendor landscape covers hyperscalers (AWS, Azure, Google Cloud), AI providers (OpenAI, Anthropic, Google Gemini/Vertex AI, Azure OpenAI, Amazon Bedrock) and common business SaaS (Stripe, Shopify, Salesforce, HubSpot, Atlassian, Xero, Auth0/Okta, Twilio), in two documents.
- The face is still generating: TAVUS_FACE_ID for the new PAL is a placeholder in docs until Tavus prints it; nothing is synced live in this phase.

### Claude's Discretion

Document numbering (11-19), the mock-meeting file format, the association test, the exact guardrail prompts and edge-case wording follow the ROADMAP success criteria and the conventions in docs/aimee/08-10.
</decisions>

<code_context>
## Existing Code Insights

- convex/lib/site.ts AGENT drives lib/content.ts copy, emails/MeetingRecap.tsx, convex/lib/tavus.ts greeting and the PAL script; "Kim" is only literal in scripts/tavus-pal.mjs (identity line and pal_name), docs/aimee and the planning docs.
- lib/aimee-kb.ts serves only top-level docs/aimee/*.md with slug ^[A-Za-z0-9][A-Za-z0-9._-]*$; the manifest drives the Tavus document upsert.
- docs/aimee/10 already defines the practice-flow format (Visitor:/host turns, bracketed tool calls, "practice, not clients").
- Ten guardrails exist in scripts/tavus-pal.mjs; lib/tavus-drift.ts derives expected guardrail names from the script, so new guardrails need no drift-check change.
- lib/recap.ts hostSummary and keyExcerpts are the recap fallback; convex/lib/draft.ts BANNED is the banned-content guard.
</code_context>

<specifics>
## Specific Ideas

- Mock meetings must let Ming speak each catalogue draft verbatim once so the association test can match lib/aimee-plans.ts BUILD_PLANS.
- Vendor facts are web-grounded with official source links; the documents never state a price, a limit or a comparison.
</specifics>

<deferred>
## Deferred Ideas

None.
</deferred>
