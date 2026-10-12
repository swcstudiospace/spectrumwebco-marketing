# Milestones

## v2.1 Immersive Call Experience (Shipped: 2026-10-12)

**Phases completed:** 8 phases (22-29), 22 plans, 25 tasks
**Closeout type:** override_closeout (the owner chose to close v2.1 only; v2.0 stays open)
**Known verification overrides:** 4 newly acknowledged, 0 carried forward (see STATE.md Deferred Items)
**Archive:** milestones/v2.1-ROADMAP.md, milestones/v2.1-REQUIREMENTS.md (the whole requirements file at the time of closing, which also carries the v2.0 ids), milestones/v2.1-MILESTONE-AUDIT.md. Phase directories stay in .planning/phases/ so the deferred verifications can still run.

**Key accomplishments:**
- Every attendee link is `/meeting/<cardToken>`, and one Build Plan scene model feeds the room, the PDF, the emails and the owner recap (phases 22, 29).
- A reactive GenUI whiteboard and floating deck, a branded call stage, a call agenda strip and an AI scene selection that runs on Vercel OIDC with a catalogue fallback; the model names slides and never writes text (phases 23, 27).
- A Build Plan PDF with diagrams, sent to the attendee automatically with a blind copy to Ove, plus a plan link text sent only to someone who ticked this booking's checkbox (phases 24, 27, 29).
- A branded invitation email and SMS join flow, a visitor-confirmation capture tool and mobile polish proven in a real-browser harness on phone, tablet and desktop (phases 25, 27, 28).
- Documentation and knowledge base upgrades that match the shipped code, with vitest guards for venue claims, chapter decks and environment names (phases 26, 28, 29).
- Audit gap closure: STOP is now recorded through a signed provider webhook, consent texts carry the provider's opt-out token, a plan switch can no longer show another plan's confirmation, and the knowledge base no longer describes Google Meet (phase 29; code review and security audit closed, 35 threats with 0 open).

### Known Gaps

All code-level truths are verified. The following need a live room, real email or text, devices or a provisioned PAL and were deliberately deferred by the owner (no Tavus allocation spent):

- Phase 23 (Reactive GenUI, whiteboard and branded call stage) is verified at code level and `human_needed`:
  - UI-01: Vercel AI SDK structured output chooses only among allowlisted scene elements; no model text reaches the screen and any failure falls back to the catalogue scene
  - UI-02: An interactive architecture whiteboard lets the visitor tap a node for its role, pin it and ask Ming about it, with no freehand drawing or stored visitor text
  - UI-03: A token-branded frame and floating deck transform as the call and plan progress; the case-study slide appears only for a consented catalogue row
  - UI-04: At 390px and 1440px nothing overlaps the video, call bar or transcript; touch targets are at least 44px; focus order and labels are valid
  - UI-05: Tests, lint and build pass and no Tavus call is made
- Phase 24 (Build Plan PDF diagrams and automatic attendee delivery) is verified at code level and `human_needed`:
  - PDF-01: A scene-driven Build Plan PDF carries the diagram, patterns, alternatives with the confirmed one marked, confirmations and checklist outcome, and refuses to render...
  - PDF-02: After the call the attendee receives the PDF once by email, claimed then confirmed, and the owner recap stays isolated from attendee failures
  - PDF-03: A token-addressed PDF route serves the same document for the plan text link
  - DLV-01: The in-call `plan-pdf` kind uses the same renderer as the automatic send
  - DLV-02: A plan text with the PDF link goes only to a stored `plan` consent, outside quiet hours, within the per-call budget, in one GSM-7 segment, and STOP is honoured
- Phase 27 (Interactive overlay completion and delivery hardening) is verified at code level and `human_needed`:
  - OVL-01: A `swc_confirm_draft` tool stores the visitor's confirmation on the card; it shows as "You confirmed" and fills the PDF
  - OVL-02: AI scene selection runs on a key or the Vercel runtime, only for a real meeting and at most once per token every few seconds
  - OVL-03: The attendee Build Plan email blind-copies Ove
  - OVL-04: The room shows a compact call agenda: questions covered, phase and time left
  - OVL-05: Ming's prompt knows the overlays and fits the 5,000-token guidance
- Phase 28 (Visual QA, documentation and knowledge base upgrade) is verified at code level and `human_needed`:
  - QA-01: The room is proven in a real browser harness on a production-faithful page across phone, tablet and desktop, with defects fixed
  - QA-02: The Build Plan PDFs for every plan render in at most two pages with no clipped text and are inspected
  - DOC-13: docs/ming and MEETINGS-SETUP.md match the merged code (tool count, AI gating, blind copy, pinned stage, breakout, deck, HUD, harness)
  - DOC-14: Environment names and the human QA script for what automation cannot check are documented

Not part of any requirement but still operator-run: enabling texts in production (provider credentials, a sender, the Webhook Signing Secret as MOBILE_MESSAGE_WEBHOOK_SECRET, the inbound webhook URL registered in the provider dashboard), provisioning the PAL with `node scripts/tavus-pal.mjs`, recrawling the knowledge documents.

Decision for the owner recorded in the audit: SMS consent is not verified by double opt-in (pre-existing).

---
