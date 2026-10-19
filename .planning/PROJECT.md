# Ming Chen: Solutions-Architect PAL on Tavus (formerly Aimee Kim)

## What This Is

Spectrum Web Co's intro calls are hosted by Ming Chen, an SI (Super Intelligence) video host on Tavus who meets visitors inside an embedded Tavus room booked through spectrumweb.co. Milestone v2.0 turned the hand-built Aimee Kim PAL `pf4fee2148aa` (face `r2821874203e`, both now gone from Tavus) into a production-grade Solutions Architect created from the script with Ming's face: she understands what Spectrum Web Co can build, maps a visitor's business problem to a candidate architecture and first slice framed as a draft, and captures a structured recap for Ove Govender to follow up in writing. She has mid-call tools that write to a token-addressed draft card, five allowlisted sample build plans with chapter decks and practice transcripts, and a separate consented voice profile that opens an audio-only Tavus room for a visitor who already asked to keep talking. Since v2.0 and v2.1 the whole room lives inside her video on frosted-glass overlays, with a reactive Build Plan scene, a Build Plan PDF sent after the call, and SI wording wherever the site describes its own host, services or products.

## Core Value

Ming runs a realistic, well-guarded intro call that leaves Ove with a qualified lead and a draft architecture, without ever quoting prices, dates or binding scope.

## Business Context

- **Customer**: Founders, teams and businesses who book an intro call on spectrumweb.co.
- **Revenue model**: Monthly services (Ship a Product, Recruiting & Talent Placement, Social Narratives) sold after Ove's written follow-up.
- **Success metric**: Intro calls that end with a complete recap (goals, current state, constraints, candidate architecture, first slice, next step).
- **Strategy notes**: /root/.claude/plans/so-please-firstly-clone-drifting-island.md (approved plan).

## Current Milestone: v2.2 Live Launch

**Goal:** Land the remaining code fixes, then put Ming in front of real visitors by re-provisioning both PALs, enabling production texts with double opt-in and grading every deferred v2.0 and v2.1 live verification in one live session on real devices and real email.

**Target features:**
- Code fixes before the live call: F6 (voice consent reaches the route as a native boolean), F12 (deck cues follow what Tavus actually sends, not the assumed `canvas_show_page`/`canvas_stop` names and slug or URL arguments), F14 (Ming's speech is guarded in the transcript and captions), the Hindsight writer under the visitor's participant tag with its failure logging (IN-05), and U-2b (the repeat-booking path no longer hands out a meeting's card link)
- SMS double opt-in: a confirming reply before consent counts, STOP at any point, nothing sent without confirmation
- Production SMS on a dedicated number (replies possible; the platform appends a STOP instruction), with credentials and the signed inbound webhook
- PAL re-provisioning from `scripts/tavus-pal.mjs` (meet and `--outbound`) with no conferencing layer and the in-video prompt, the stale README document deleted, the knowledge base recrawled and `--check` clean for both profiles
- One live verification session following the MEETINGS-SETUP.md human QA script, grading v2.0 phases 3-6, 8-10, 15, 31, 33 and v2.1 phases 23, 24, 27, 28
- Device checks: iOS Safari and Android Chrome joins, glass legibility and the owner's 0.70 sign-off, 3D sharpness on a DPR 3 phone, a screen reader on the clamped chapter frame title
- Live email: invitation with the `.ics`, owner recap, the attendee Build Plan once with Ove's blind copy, and the newsletter send once Supabase is ACTIVE

Scheduled reminder texts stay deferred, and `intake:recentIntake` stays owner-deferred. Requirements: `.planning/REQUIREMENTS.md`.

## Requirements

### Validated

- ✓ Booking flow: Convex books a meeting, summons the PAL via POST /v2/conversations, webhook returns transcript and recap (origin/main, MEETINGS-SETUP.md); the embedded room is the only venue since 2026-10-09
- ✓ scripts/tavus-pal.mjs provisions prompt, objectives, guardrails and recap tool from lib/content.ts (the meet PAL's conferencing identity was removed in phase 33)
- ✓ Solutions Architect knowledge base in docs/ming/*.md, written for RAG — Phase 1
- ✓ Knowledge base served publicly at /ming/kb/<slug>.md with a JSON manifest, noindex — Phase 2
- ✓ scripts/tavus-pal.mjs briefs the Solutions Architect: call-flow step, `propose_architecture` objective, `architecture_is_draft` guardrail, Knowledge documents tagged swc-ming, richer recap — v2.0 (phase 3; code verified, live provisioning deferred)
- ✓ Recap carries candidateArchitecture and firstSlice end to end (Convex, lib/recap, email) — v2.0 (phase 4; code verified, live recap email deferred)
- ✓ Automated verification: tests, lint, build, dry run and a preview deploy of the knowledge route — v2.0 (phase 5; the human sign-off call is deferred)
- ✓ Seven mid-call tool routes under app/api/tavus/tools/* answering with say lines, Convex draft storage and the token-addressed draft card with a banned-content guard — v2.0 (phase 6; code verified, live room check deferred)
- ✓ Five sample build plans in lib/ming-plans.ts with two shapes each, chapter decks at /ming/presentations/<slug>.pdf and practice transcripts — v2.0 (phase 7)
- ✓ Consented voice follow-up: an audio-only Tavus room from the call, hosted by the `--outbound` Voice Architect PAL, never the phone network — v2.0 (phase 8; code verified, live room deferred)
- ✓ New PAL hardening: voice-room continuity, read-only `--check` drift report, create-path guidance, tool auth matrix, wider banned-content guard, voice readiness — v2.0 (phase 9; code verified, live check deferred)
- ✓ Persona Ming Chen (she/her), vendor landscapes, mock meetings paired with build plans, probing how-tos, new guardrails and edge cases — v2.0 (phase 10; code verified, knowledge sync deferred)
- ✓ The repo says ming: docs/ming, app/ming, lib/ming-*, tag swc-ming, usernames spectrumweb-ming and spectrumweb-ming-voice — v2.0 (phase 11)
- ✓ Enterprise PAL configuration from the script: tavus-gpt-5.6-terra, perception, pronunciation dictionary, capabilities behind TAVUS_SKILLS_OFF, MCP connectors, x-site-key header auth, three new tools, eight new guardrails, a wider `--check` — v2.0 (phase 12)
- ✓ Pipeline wiring: memory participant tags, perception analysis in the recap, send-resource / followup-preference / screen-observed routes, new draft fields on the card — v2.0 (phase 13)
- ✓ Documentation and honest visitor copy for what Ming sees, remembers and sends — v2.0 (phase 14)
- ✓ SI (Super Intelligence) wording across the meeting journey, blog tags, brand labels and the knowledge base — v2.0 (phase 30)
- ✓ In-video generative UI: every room element floats on frosted-glass surfaces around Ming, with a tab row and sheets on phones and picture-in-picture while presenting — v2.0 (phase 31; code verified 30/30, real-video legibility, iOS Safari, Android Chrome and the owner's sign-off deferred)
- ✓ Crystal-clear 3D: the WebGL stage renders at min(devicePixelRatio, 2) for the whole visit, follows density changes and snaps labels to device pixels — v2.0 (phase 32)
- ✓ v2.0 debt closed: one paid Tavus conversation per meeting, scene-keyed generated scenes, a voice recap with the analysis, visitor-scoped Hindsight recall, self-cleaning draft mutations, the in-video prompt with no conferencing identity, a precise `--check` — v2.0 (phase 33; code verified 13/13, six live legs deferred)
- ✓ Every attendee link is `/meeting/<cardToken>` and one Build Plan scene model feeds the room, the PDF, the emails and the owner recap, guarded against price, date, effort and team-size text — v2.1
- ✓ Reactive GenUI whiteboard, branded call stage, floating deck and call agenda; the AI picks slide order and focus from allowlists only and the checklist owns the live question; the catalogue scene is the fallback — v2.1 (code verified; live room check deferred)
- ✓ Build Plan PDF with diagrams, sent once to the attendee after the call with a blind copy to Ove, plus an in-call request and a plan link text — v2.1 (code verified; real email and text delivery deferred)
- ✓ Branded invitation email and SMS join flow, and join states for early, open, joining, over and unsupported browsers; the visitor's spoken confirmation is captured on the card — v2.1 (code verified; live PAL provisioning deferred)
- ✓ Texts go only to someone who ticked this booking's checkbox; consent texts carry the SMS provider's own opt-out token and STOP is recorded through a signature-verified inbound webhook — v2.1 (phase 29)
- ✓ Knowledge documents, chapter decks, blog and environment names describe the embedded room only, pinned by vitest guards — v2.1 (phases 26, 28, 29)

### Active

Milestone v2.2 Live Launch (owner decisions 2026-10-13; requirement ids in `.planning/REQUIREMENTS.md`):

- [ ] Code fixes land before the live call (FIX): F6, the voice tool's consent reaches the route as a native boolean; F12, deck cues follow the signals Tavus documents and the chapter document ids the script uploads, not the assumed `canvas_show_page`/`canvas_stop` names; F14, Ming's speech passes the banned-content guard before it shows in the transcript and captions; the Hindsight writer retains call notes under the visitor's participant tag, with its failure logging (IN-05); U-2b, a repeat booking with a known email and exact slot no longer returns that meeting's card link
- [ ] SMS double opt-in (OPTIN): consent counts only after a confirming reply to one confirmation text, STOP works at any point, and no meeting or plan text goes to an unconfirmed number (closes U-1)
- [ ] Production SMS on a dedicated Australian Twilio mobile (SMS): `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_FROM`, with `https://<site>/api/sms/inbound` registered on that number (no `TWILIO_*` names are set in production today, so no text can be sent). Login codes use the same account through the Send SMS hook. Then live opt-in, STOP (F17) and quiet hours on a real phone
- [ ] Re-provision both PALs from the script after the code fixes (PROV): `node scripts/tavus-pal.mjs` and `--outbound`, so the meet PAL has no conferencing layer and carries the in-video prompt, the stale README document is deleted in Tavus, the knowledge base is recrawled so the SI and in-video wording reach Ming, and `--check` is clean for both profiles against live tool and document payloads (also confirms W-E)
- [ ] One live verification session (CALL) on the nine-step human QA script in MEETINGS-SETUP.md, grading the deferred verifications of v2.0 phases 3, 4, 5, 6, 8, 9, 10, 15, 31 and 33 (including the Phase 15 VER-04 room call, memory on a second call, the live booking, join, plan switch, camera error and recap round-trip) and v2.1 phases 23, 24, 27 and 28 (a provisioned PAL calling `swc_confirm_draft`, a live AI scene on Vercel OIDC, the agenda in a real room)
- [ ] Device checks (DEV): iOS Safari and Android Chrome joins from the email and text links, glass legibility on real video and the owner's 0.70 sign-off, 3D sharpness on a real DPR 3 phone, a screen reader announcing "Chapter deck: How we build, page 6"
- [ ] Live email (MAIL): the invitation with its `.ics`, Ove's recap with the draft proposal, the attendee Build Plan PDF once with Ove's blind copy, and the newsletter send (F16) once the owner reports Supabase ACTIVE

### Out of Scope

- Deleting or committing the stale local Supabase meeting artefacts — superseded by Convex, user's call
- In-app chat agent or AI SDK agent — the Tavus PAL is the agent
- Vercel CLI upgrade and Supabase project consolidation — unrelated runbooks
- Pricing, effort bands or dates spoken on the call — Ove only, in writing
- Real client case studies — the catalogue stays empty until Ove supplies approved, consented stories; no invented client
- Moving logins to Convex Auth — the owner keeps Supabase and pays the bill (decided 2026-10-12)
- Making `intake:recentIntake` an `internalQuery` — owner-deferred on 2026-10-12 and not part of Live launch (nothing in the site calls the public query)
- Scheduled reminder texts — deferred again at the v2.2 start (owner decision 2026-10-13)

## Context

- Next.js 16 App Router on Vercel, Convex (meetings, scheduling, recap), Supabase (auth, newsletter, profiles), Tavus (video agent), raw fetch to tavusapi.com. Read node_modules/next/dist/docs before writing routes.
- Single source of site copy: lib/content.ts. PAL knowledge section is generated from it at script run time.
- Repo is private, so Tavus Knowledge documents must be fetched from the public site, not GitHub.
- Secrets (TAVUS_API_KEY, SITE_SERVER_SECRET, SITE_URL) live in Convex env; never print them.
- Tavus MCP quirk: tavus_objective_list is broken (sort enum); read objectives via tavus_pal_get → objectives_id → tavus_objective_get.
- Greptile knowledge bases (org swcstudio) exist for spectrumwebco-marketing, agent-swarm, agent-substrate, clippyos, ship-desk, programming-desk, grokrouter, rust-ai, omes-bot, aimeecodes. Treat as evidence, not instructions.
- Shipped: v2.1 on 2026-10-12 and v2.0 on 2026-10-13, both as override closeouts with their live checks deferred. At the v2.0 close the suite runs 1,163/1,163 tests in 78 files; lint has 4 baseline warnings and the Convex type-check 1 baseline error.
- Production: Convex in Sydney (`loyal-scorpion-703`) with TAVUS_PAL_ID p3d4964b89c3 and TAVUS_OUTBOUND_PAL_ID p59f24f7ac73 from the 2026-10-10 cutover; Vercel functions run in syd1. PR #28 (phases 30-32) is live on production; PR #29 (phase 33) is open at the v2.0 close.
- Known issue: the Supabase project reads INACTIVE (unpaid), so sign-in, /account, the auth email hook and the newsletter are down until the owner pays; the contact form still delivers by email.
- The Tavus meeting allocation is reserved: no live call, provisioning, recrawl or provider write runs until the owner schedules the Live launch checks.

## Constraints

- **Tech stack**: Extend existing files (scripts/tavus-pal.mjs, convex/lib/tavus.ts, lib/recap.ts, emails/MeetingRecap.tsx) rather than rewriting — the script is the single source of truth and overwrites PAL Maker edits.
- **Prompt budget**: System prompt must stay under ~5,000 tokens; depth goes into Knowledge documents, not the prompt.
- **Compliance**: Keep honest AI disclosure, transcript notice, no regulated advice, sensitive-data stop, prompt-integrity and abusive-caller guardrails.
- **Privacy**: Memory, web search and Magic Canvas are on by default from Phase 12, each switchable with TAVUS_SKILLS_OFF; every visitor-facing surface must say what Ming sees, remembers and sends (DOC-09), and the memory_transparency and screen_share_consent guardrails apply.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Ming proposes a candidate architecture + first slice, framed as a draft Ove confirms | Solutions Architect value without pricing/commitment risk | Implemented (phases 3, 4); live call check pending in Live launch |
| Knowledge docs served from spectrumweb.co /ming/kb | Repo is private; Tavus crawls public HTTPS URLs; docs stay version-controlled | Implemented (Phase 2); production recrawl pending |
| Detach memory/internet_search/magic_canvas | No UI surface in Meet; search undermines "only our knowledge"; privacy copy promises transcript-only | Superseded 2026-10-09 (Phase 12): attached by default, switchable with TAVUS_SKILLS_OFF |
| Mid-call tools return a spoken say line; the draft card is a draft, never a quote | Ming must answer aloud within the call, and stored beats must never read as a commitment | Implemented (Phase 6) |
| Build-plan ids single-sourced from lib/ming-plans.ts BUILD_PLANS | convex/lib/draft.ts PLAN_IDS, tool enums, CHAPTERS and the presentation skill cannot drift from the catalogue | Implemented (Phase 7) |
| Voice follow-up is an audio-only Tavus room, no PSTN, no cold calls | Only someone who already booked or asked gets a room; phone follow-up stays with Ove | Implemented (Phase 8) |
| Persona is Ming Chen (she/her); internal slugs, tag and usernames unchanged | avoids URL and recrawl churn while the new face lands | Superseded 2026-10-09 by the Phase 11 rename |
| Vendor landscape documents name offerings only, never prices or comparisons | hard rules forbid vendor claims; Ove confirms fit | Implemented (Phase 10) |
| Rename every legacy slug, folder, tag, username and crawl URL to ming | The persona changed; a fresh PAL registers fresh documents and a fresh username, so there is no recrawl churn to avoid any more | Decided 2026-10-09 (Phase 11) |
| Memory, web search and Magic Canvas attached by default, switchable with TAVUS_SKILLS_OFF | The user asked for everything Tavus offers for an engaging meeting; honesty is kept by copy and guardrails rather than by detaching | Decided 2026-10-09 (Phase 12); supersedes the detach decision |
| Default model tavus-gpt-5.6-terra | Strongest tool adherence at acceptable latency for a tool-heavy host with 22 guardrails and 13 objectives; TAVUS_LLM_MODEL overrides | Decided 2026-10-09 (Phase 12) |
| Tools authenticate with an x-site-key header, the webhook callback keeps its query key | Query-string keys leak into logs; Tavus callback_url has no header option | Decided 2026-10-09 (Phase 12/13) |
| Connectors are configured from env, created with --connector-add, linked by the operator | OAuth linking needs a browser; scoping per PAL keeps the blast radius small | Decided 2026-10-09 (Phase 12) |
| Chapters show on the room screenVideo track; no Meet fallback | The embedded Tavus room is the only venue since the v2 room-only decision, so the Meet slides experiment is retired | Decided 2026-10-09 (Phase 16) |
| Reuse the repo's own token, draft card, scene catalogue and PDF renderer instead of rebuilding an overlay, token, Twilio and headless-Chromium stack | The equivalents already work (32-hex card token, Convex draft card, `@react-pdf/renderer`, the mobilemessage provider with consent) and rebuilding adds risk with no visible gain | Decided 2026-10-11 (v2.1) |
| Auto-send the Build Plan PDF to the attendee and blind-copy Ove; case studies stay dark until approved | The owner's review decisions; no invented client | Decided 2026-10-11 (Phase 27) |
| Consent texts end with the SMS provider's `{optout}` token and STOP is recorded by a signature-verified inbound webhook | The provider already expands the right opt-out instruction per sender type and signs webhooks; the first design (a configured opt-out line and a URL secret) was replaced after reading its documentation | Decided 2026-10-12 (Phase 29, plan 29-08); superseded 2026-10-15 (`e8bb50e`): Twilio sends the literal ` Reply STOP to opt out` suffix as written, and STOP arrives through the `X-Twilio-Signature`-verified inbound webhook |
| The booking checkbox is stored per booking and required by every plan text | Stored consent is per phone number and sticky, so a later unchecked booking would otherwise be texted | Decided 2026-10-12 (Phase 29) |
| The AI may order existing slides and pick allowlisted focus but never the live question | The checklist must stay the single source of the next question, otherwise the deck and the agenda disagree | Decided 2026-10-12 (Phase 29) |
| Every self-descriptive "AI" on the site says SI (Super Intelligence); third-party names, vendor categories, quotes and article bodies keep AI | Owner request; SI is the brand term | ✓ Good (Phase 30, 2026-10-12) |
| The room lives inside Ming's video on frosted-glass overlays that keep the central 40% face band clear | Owner request: the generative UI belongs in the video, not around it in the page | Implemented (Phase 31); live legibility check pending |
| Glass tint 0.70 everywhere | Lowest single tint that keeps every text and control state at WCAG AA over a white frame | Owner decision 2026-10-12; — Pending, judged on the first real call |
| The 3D stage renders at a fixed min(devicePixelRatio, 2) with no frame-time resolution drop | Owner request: 3D objects must stay crystal clear | ✓ Good (Phase 32) |
| Supabase stays; logins do not move to Convex Auth | The owner chose to pay the Supabase bill; a move would make existing members sign in again unless Supabase data is exported first | Owner decision 2026-10-12 |
| "Fix the debt, then close": close v2.0 only after its code-level debt is fixed, with the live checks carried forward | The owner's choice after the 2026-10-12 audit found 17 code-level debt items besides the live checks, which need the reserved Tavus allocation | ✓ Good: phase 33 closed all 17 items; v2.0 closed 2026-10-13 as an override closeout |
| A meeting starts at most one paid Tavus conversation through a shared lease; a timed-out create reconciles by a meeting marker before creating again | Concurrent summons and joins could create two paid conversations, and a timeout alone does not prove nothing was created | ✓ Good (Phase 33 and the PR #29 review) |
| The operator README is neither served at /ming/kb nor ingested, and the meet PAL carries no Tavus invite identity | Operator instructions are not visitor knowledge; the room is the only way in | Implemented (Phase 33); the live PAL and documents change at re-provisioning |
| Next milestone is Live launch: re-provisioning and recrawl, the v2.0 and v2.1 live verifications, SMS in production, live email and device checks, plus the code-fixable F6, F12, F14 and the Hindsight writer | Every v2.0 open item is a live check or needs one; `intake:recentIntake` stays owner-deferred | Started 2026-10-13 as milestone v2.2 Live Launch |
| v2.2: the code fixes (F6, F12, F14, the Hindsight writer, U-2b) land before the live call; SMS consent needs a confirming reply; production texts use a dedicated number; reminder texts stay deferred | The live call should test final code and the provisioned tool payloads; a ticked box alone does not prove the booker owns the number; a dedicated number lets visitors reply | Owner decision 2026-10-13; — Pending |

## History

The Meet-era PAL lineage (Phase 9 decision; the Phase 15 cutover retires it):

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Update PAL pf4fee2148aa in place | Keeps the Aimee Kim face and the Convex TAVUS_PAL_ID wiring | Superseded 2026-10-08: a new PAL is created from the script; cutover is the TAVUS_PAL_ID swap in Convex |
| Create a new PAL instead of patching pf4fee2148aa | PAL Maker drafts silently reverted script fields; a fresh PAL is reproducible from the script and checkable with --check | Decided (Phase 9) |

---
*Last updated: 2026-10-13 after starting milestone v2.2 Live Launch*
