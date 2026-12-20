---
phase: 10-ming-chen-persona-deployment-knowledge-and-guardrails
plan: 01
subsystem: knowledge-base
tags: [tavus, persona, knowledge-base, guardrails, mock-meetings]
provides:
  - Ming Chen persona (AGENT, AGENT_SURNAME) across the PAL script, prompt, emails, site copy, draft card, intro-call guide, MEETINGS-SETUP.md and docs/aimee
  - Vendor landscape documents for cloud/AI providers and business SaaS with official sources
  - Five mock meetings paired with their build plans and lib/aimee-mock-meetings.test.ts proving the association
  - Two how-to-probe documents covering ten customer types
  - Five deployment guardrails and nine edge cases, matching may-nots in the brief
  - README, prompt knowledge sentence, MEETINGS-SETUP.md and 05-USER-SETUP.md updated for 21 documents and the new face placeholder
affects: [phase 3 live run, phase 5 human gate, phase 9 cutover]
actuals:
  tokens: 60000
  tasks: 6
  commits: 3
tech-stack:
  added: []
  patterns:
    - "Persona name sourced from convex/lib/site.ts (AGENT, AGENT_SURNAME); internal slugs never carry the persona"
    - "Mock meetings in a fixed parseable format so a test can tie each transcript to its catalogue plan"
key-files:
  created:
    - docs/aimee/11-vendor-landscape-cloud-and-ai.md
    - docs/aimee/12-vendor-landscape-business-saas.md
    - docs/aimee/13-mock-meeting-video-intake.md
    - docs/aimee/14-mock-meeting-convex-and-supabase.md
    - docs/aimee/15-mock-meeting-rag-assistant.md
    - docs/aimee/16-mock-meeting-consented-voice.md
    - docs/aimee/17-mock-meeting-member-dashboard.md
    - docs/aimee/18-how-to-probe-by-customer-type.md
    - docs/aimee/19-how-to-probe-by-customer-type-part-2.md
    - lib/aimee-mock-meetings.test.ts
  modified:
    - convex/lib/site.ts
    - scripts/tavus-pal.mjs
    - docs/aimee/00-aimee-brief.md
    - docs/aimee/08-speech-and-edge-cases.md
    - docs/aimee/README.md
    - MEETINGS-SETUP.md
    - content/guides/ai-hosted-intro-call.md
    - emails/MeetingRecap.tsx
    - app/meetings/[token]/page.tsx
    - .planning/phases/05-verification/05-USER-SETUP.md
key-decisions:
  - "Persona is Ming Chen (she/her); /aimee routes, docs/aimee, the swc-aimee tag, the conferencing usernames and the historical blog post stay as they are"
  - "Vendor documents name offerings and coexistence only; prices, limits, roadmaps, comparisons and criticism are excluded by rule and by guardrail"
  - "Mock meetings quote the catalogue draft and first slice verbatim so the association is machine-checked"
  - "Visitor lines in mock meetings may mention money or dates; Ming's lines and the build plan are checked against BANNED"
duration: 25min
completed: 2026-10-08
status: complete
---

# Phase 10: Ming Chen Persona, Deployment Knowledge and Guardrails Summary

**Ming Chen replaces Aimee Kim everywhere the visitor meets her, and the knowledge base is ready to sync with vendor landscape, mock meetings, probing how-tos and deployment guardrails.**

## Performance
- **Duration:** about 25 minutes wall clock (six units in wave 1, two in wave 2)
- **Tasks:** 6
- **Files modified:** 37 (10 created)

## Accomplishments
- `convex/lib/site.ts` exports `AGENT = "Ming"` and `AGENT_SURNAME = "Chen"`; the PAL script builds the identity line and `pal_name` ("Ming Chen - Spectrum Web Co Solutions Architect" / "Voice Architect") from them; emails, the draft card, the intro-call guide, README, MEETINGS-SETUP.md and all twelve existing knowledge documents say Ming (she/her). Face id references became `<Ming's face id>` with the previous face recorded as history.
- `docs/aimee/11` (AWS, Azure, Google Cloud, OpenAI, Anthropic, Gemini/Vertex AI, Azure OpenAI, Amazon Bedrock) and `12` (Stripe, Shopify, Salesforce, HubSpot, Atlassian, Xero, Auth0/Okta, Twilio) describe offerings in plain words, how the default stack coexists, what Ming asks and does not say, with one official source per vendor.
- `docs/aimee/13-17`: one mock meeting per plan id (29-32 turns each) with greeting, discovery, holding line, the catalogue draft spoken verbatim, a declined pricing push, draft-card beats, a playback and next steps, followed by the build plan. `lib/aimee-mock-meetings.test.ts` (26 tests) asserts the plan id set, verbatim draft and first slice, no BANNED hits in Ming's lines or the plan, a detected playback (`hostSummary`) and at least three excerpt groups (`keyExcerpts`).
- `docs/aimee/18-19`: ten customer types, each with how they talk, first three probes, signals, traps, where it lands and when to stop.
- Five guardrails (`english_only_call`, `no_vendor_claims`, `no_system_access`, `visitor_pitch_or_job_seeker`, `compliance_assurance_deferred`) make 15; doc 08 adds nine edge cases (24 sections); doc 00 lists the matching may-nots; the prompt names every document group and sits at ~4,670 tokens (meet) / ~4,732 (voice).
- README lists 21 documents; MEETINGS-SETUP.md and 05-USER-SETUP.md carry the 21/27/15 counts, Ming's name and the face placeholder.

## Task Commits
1. **Persona rename, vendor landscape, mock meetings, how-tos** - `78af16a`
2. **Guardrails, edge cases, bookkeeping** - `53f2650`
3. **Planning bookkeeping** - `3cd0c44`

## Files Created/Modified
- `convex/lib/site.ts` - AGENT, AGENT_SURNAME
- `scripts/tavus-pal.mjs` - persona from constants, five guardrails, hard-rule bullet, knowledge sentence
- `docs/aimee/00-10` - renamed to Ming; 00 may-nots; 08 nine edge cases
- `docs/aimee/11-19` - new documents listed above
- `lib/aimee-mock-meetings.test.ts` - association test
- `emails/MeetingRecap.tsx`, `app/meetings/[token]/page.tsx`, `scripts/render-emails.tsx`, `app/sitemap.ts`, `README.md`, `content/guides/ai-hosted-intro-call.md`, `MEETINGS-SETUP.md`, `lib/tavus-drift.test.ts`, `convex/meetings.test.ts` - rename
- `.planning/phases/05-verification/05-USER-SETUP.md` - Ming, face placeholder, counts

## Decisions & Deviations
- The how-to unit avoided the product name "Agent Substrate" because of a substring check in its brief; the orchestrator restored the name (BANNED is word-bounded, so "Substrate" is safe).
- Documents 11 (1,725 words with headings and URLs; ~1,480 prose), 12 (1,568), 18 (1,545) and 19 (1,540) sit slightly above the ~1,500 guideline, in line with docs 02 and 03; each H2 still stands alone as a chunk.
- Test fixtures in `app/aimee/kb/route.test.ts` keep the string "Aimee knowledge base" as fixture data; the historical blog post is untouched by decision.

## Verification
- `npm run lint` clean; `npm test` 27 files, 255 tests passed; `npx tsc --noEmit` clean; `npm run build` compiled.
- Dry runs exit 0 for both profiles with `pal_name` "Ming Chen - ..." and 15 guardrails; token estimates 4,670 and 4,732.
- Not verifiable here: the live sync (`node scripts/tavus-pal.mjs` with the new face id, then `--check`) and Ming's behaviour on a real call; both are human steps in 05-USER-SETUP.md.

## Next Phase Readiness
Once Tavus reports the Ming face as `finetune_status: completed`, the runbook's create sequence syncs the persona, the 21 documents, the decks, the tools and the 15 guardrails in one run.
