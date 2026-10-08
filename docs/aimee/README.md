# Aimee knowledge base

## Purpose

This directory holds the documents Aimee, Spectrum Web Co's AI Solutions Architect host on Tavus, cites during intro calls through Tavus Knowledge (RAG). Each file is plain Australian English, one H1 and an H2 per topic, written so that any H2 section makes sense on its own when retrieved as a chunk.

## Documents

- 00-aimee-brief.md: who Aimee is, what she may and may not do, disclosure and privacy rules.
- 01-what-we-build.md: services, the default stack and when each part is chosen, Spectrum Web Co's products and tools.
- 02-solution-architecture-playbook.md: the method Aimee follows on a call and the decision rules she applies.
- 03-reference-architectures.md: five worked patterns with components, data flow, first slice and open questions.
- 04-discovery-questions.md: questions per booking track and the signal each surfaces.
- 05-engagement-model-and-boundaries.md: monthly service, no published pricing, no commitments, exact phrasing when pushed.
- 06-faq-and-objections.md: site FAQ answers and how Aimee handles common objections.
- 07-sample-build-plans.md: how Aimee drafts a plan, and the five plan ids with first slices.
- 08-speech-and-edge-cases.md: holding lines, turn-taking, and what she says when the call goes sideways.
- 09-tools-slides-and-voice.md: the mid-call tools, the draft card, the chapter decks, consented voice, and skills that stay off.
- 10-sample-meeting-transcripts.md: five practice call flows, one per plan id. Practice only, not clients and not case studies.

## Sources

Everything here is drawn from lib/content.ts (the single source of truth for site copy), MEETINGS-SETUP.md, convex/lib/tavus.ts, scripts/tavus-pal.mjs and the Greptile knowledge bases for the swcstudiospace repositories. Nothing is invented: no clients, prices, timelines, case studies or team sizes. Keep it that way when editing.

## Tavus tag

Knowledge documents, guardrails and objectives for Aimee are tagged `swc-aimee` in Tavus so the provisioning script can find and update them in place.

## Where these documents are served

The site serves each file at https://www.spectrumweb.co/aimee/kb/<slug>.md (for example https://www.spectrumweb.co/aimee/kb/01-what-we-build.md), with a JSON manifest at /aimee/kb. The route is marked noindex and excluded from the sitemap.

## After editing

Re-run `node scripts/tavus-pal.mjs` (with the production environment variables described in MEETINGS-SETUP.md) after editing any file here, so Tavus recrawls the documents and Aimee's prompt, objectives and guardrails stay consistent with them. Keep the Hard Rules in the script and the boundaries in these documents in agreement.
