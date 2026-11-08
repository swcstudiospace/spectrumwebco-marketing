# Ming Chen knowledge base

## Purpose

This directory holds the documents Ming, Spectrum Web Co's Solutions Architect on Tavus, cites during intro calls through Tavus Knowledge (RAG). Each file is plain Australian English, one H1 and an H2 per topic, written so that any H2 section makes sense on its own when retrieved as a chunk.

## Documents (37)

- 00-ming-brief.md: who Ming is, what she may and may not do, disclosure and privacy rules.
- 01-what-we-build.md: services, the default stack and when each part is chosen, Spectrum Web Co's products and tools.
- 02-solution-architecture-playbook.md: the method Ming follows on a call and the decision rules she applies.
- 03-reference-architectures.md: five worked patterns with components, data flow, first slice and open questions.
- 04-discovery-questions.md: questions per booking track and the signal each surfaces.
- 05-engagement-model-and-boundaries.md: monthly service, no published pricing, no commitments, exact phrasing when pushed.
- 06-faq-and-objections.md: site FAQ answers and how Ming handles common objections.
- 07-sample-build-plans.md: how Ming drafts a plan, and the ten plan ids with first slices.
- 08-speech-and-edge-cases.md: holding lines, turn-taking, and what she says when the call goes sideways, including shared screens, disagreements, connector writes, corrected memories and tool failures.
- 09-tools-slides-and-voice.md: the thirteen fixed tools (eleven meeting tools, the build-plan lookup and the post-call recap, including the in-call deck email, the follow-up preference, the screen note and the draft confirmation), the draft card, the chapter decks, consented voice, capabilities, perception and connectors.
- 10-sample-meeting-transcripts.md: ten practice call flows, one per plan id. Practice only, not clients and not case studies.
- 11-vendor-landscape-cloud-and-ai.md: cloud platforms and AI providers a visitor already runs (AWS, Azure, Google Cloud, OpenAI, Anthropic, Gemini, Azure OpenAI, Bedrock): what each offers and how a build sits beside it. Offerings only, never prices or comparisons.
- 12-vendor-landscape-business-saas.md: business SaaS a visitor already runs (Stripe, Shopify, Salesforce, HubSpot, Atlassian, Xero, Auth0 and Okta, Twilio): what each offers and the follow-up questions. Offerings only, never prices or comparisons.
- 13-mock-meeting-video-intake.md: practice transcript paired with its build plan (video intake).
- 14-mock-meeting-convex-and-supabase.md: practice transcript paired with its build plan (Convex and Supabase).
- 15-mock-meeting-rag-assistant.md: practice transcript paired with its build plan (RAG assistant).
- 16-mock-meeting-consented-voice.md: practice transcript paired with its build plan (consented voice).
- 17-mock-meeting-member-dashboard.md: practice transcript paired with its build plan (member dashboard).
- 18-how-to-probe-by-customer-type.md: how Ming probes customer types 1-5 (founder with an idea, rescue, operator wanting automation, mandated stack, compliance-heavy buyer): how they talk, what to ask, what to listen for.
- 19-how-to-probe-by-customer-type-part-2.md: customer types 6-10 (agency, Web3 or Solana, hiring manager, creator or brand, product or tool user), same shape as document 18.
- 20-followup-and-recap-contract.md: recap contents, draft-card versus written scope, follow-up channel and windows, rebooking.
- 21-privacy-memory-and-data.md: what is recorded, remembered and seen; transcript kept, video not recorded, and Ming's rule: she does not collect or repeat secrets, though words spoken before she stops a visitor can stay in the transcript.
- 22-room-only-meeting-guide.md: room mechanics, on-demand slides, voice-only path, join and tool-failure fallbacks.
- 23-rescue-and-access-preconditions.md: rescue intake shape, review-before-build and safe-access preconditions, red flags.
- 24-hiring-intake-depth.md: hiring-track intake questions and scorecard boundaries, without time-to-hire or availability promises.
- 25-rag-and-model-choice-scoping.md: retrieval scoping for assistant builds, own-documents-only, cite-the-source, no data-changing first slices.
- 26-meeting-invites.md: how an invite reaches the visitor: invitation email and calendar attachment, SMS links only after a YES reply, the /meeting/&lt;cardToken&gt; address and one identity per meeting.
- 27-call-visuals.md: the branded frame, the call deck, and the resource board. Every line comes from the plan catalogue, the discovery prompts, or a stored beat. Case studies render only from a consented catalogue, which ships empty.
- 28-question-checklist.md: the ordered product-build checklist, the 22-minute question block and the 8-minute remainder, and how a short aside returns to the next unanswered question.
- 29-products-services-tools.md: each service, product and tool with what it is, who it is for, the site path and the live address, drawn from the site catalogue.
- 30-case-studies.md: the case-study catalogue ships empty. Practice transcripts are not case studies. Ming never invents a client. A later consented row may be spoken as client, title, outcome and shape only.
- 31-build-plan-and-checklist.md: what the Build Plan contains, where each part comes from, the draft line on every page, automatic attendee delivery and the empty case-study rule.
- 32-mock-meeting-omega-prime.md: practice transcript paired with its build plan (Omega Prime).
- 33-mock-meeting-agent-substrate.md: practice transcript paired with its build plan (Agent Substrate).
- 34-mock-meeting-agent-swarm.md: practice transcript paired with its build plan (Agent Swarm).
- 35-mock-meeting-purple-team.md: practice transcript paired with its build plan (Purple Team).
- 36-mock-meeting-ming.md: practice transcript paired with its build plan (Ming).
Thirty-two documents in all (00-31). Mock meetings are practice only: not clients and not case studies.

## Sources

Everything here is drawn from lib/content.ts (the single source of truth for site copy), MEETINGS-SETUP.md, convex/lib/tavus.ts, scripts/tavus-pal.mjs and the Greptile knowledge bases for the swcstudiospace repositories. Nothing is invented: no clients, prices, timelines, case studies or team sizes. Keep it that way when editing.

## Tavus tag

Knowledge documents, guardrails and objectives for Ming are tagged `swc-ming` in Tavus so the provisioning script can find and update them in place.

## Where these documents are served

The site serves each file at https://www.spectrumweb.co/ming/kb/<slug>.md (for example https://www.spectrumweb.co/ming/kb/01-what-we-build.md), with a JSON manifest at /ming/kb. The route is marked noindex and excluded from the sitemap.

## After editing

Re-run `node scripts/tavus-pal.mjs --apply` (with the production environment variables described in MEETINGS-SETUP.md) after editing any file here, so Tavus recrawls the documents and Ming's prompt, objectives and guardrails stay consistent with them. Keep the Hard Rules in the script and the boundaries in these documents in agreement.
