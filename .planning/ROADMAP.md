# Roadmap: Ming Chen Solutions-Architect PAL (formerly Aimee Kim)

## Milestones

- ✅ **v2.0 All-in Embedded Room** — Phases 1-15 and 30-33 (shipped 2026-10-13 as an override closeout; its live checks carry into Live launch)
- ✅ **v2.1 Immersive Call Experience** — Phases 22-29 (shipped 2026-10-12 as an override closeout; its live checks are acknowledged deferrals)

## Phases

<details>
<summary>✅ v2.0 All-in Embedded Room (Phases 1-15, 30-33) — SHIPPED 2026-10-13, override closeout</summary>

User decision (approved 2026-10-09): drop the Google Meet fallback entirely; the embedded Tavus room is the only venue. Owner decision 2026-10-12: "Fix the debt, then close".

- [x] Phase 1: Aimee Knowledge Base (1/1 plan) — completed 2026-10-08
- [x] Phase 2: Public KB Route (1/1 plan) — completed 2026-10-08
- [x] Phase 3: PAL Provisioning (1/1 plan) — code complete, live verification deferred (human_needed)
- [x] Phase 4: App Wiring (1/1 plan) — code complete, live verification deferred (human_needed)
- [x] Phase 5: Verification (1/1 plan) — code complete, live verification deferred (human_needed)
- [x] Phase 6: Mid-call Tools and Draft Card (1/1 plan) — code complete, live verification deferred (human_needed)
- [x] Phase 7: Build Plans, Chapter Decks and Practice Transcripts (1/1 plan) — completed 2026-10-08
- [x] Phase 8: Consented Voice Follow-up (1/1 plan) — code complete, live verification deferred (human_needed)
- [x] Phase 9: New PAL Hardening (1/1 plan) — code complete, live verification deferred (human_needed)
- [x] Phase 10: Ming Chen Persona, Deployment Knowledge and Guardrails (1/1 plan) — code complete, live verification deferred (human_needed)
- [x] Phase 11: Rename aimee to ming (1/1 plan) — completed 2026-10-09
- [x] Phase 12: Enterprise PAL Configuration (1/1 plan) — completed 2026-10-09
- [x] Phase 13: Meeting Pipeline Wiring (1/1 plan) — completed 2026-10-09
- [x] Phase 14: Documentation and Privacy Copy (1/1 plan) — completed 2026-10-09
- [ ] Phase 15: Live Provisioning and Cutover (0/1 plan) — cut over 2026-10-10 (PALs checked, Convex live, room probe passed); the VER-04 human call and the verification report carry into Live launch
- [x] Phase 30: SI Wording Across Meeting and Site (1/1 plan) — completed 2026-10-12
- [x] Phase 31: In-Video Generative UI Overlays (4/4 plans) — code complete, live verification deferred (human_needed: real Tavus video legibility, iOS Safari and Android Chrome, the owner's transparency sign-off)
- [x] Phase 32: Crystal-Clear 3D Rendering (1/1 plan) — completed 2026-10-12
- [x] Phase 33: v2.0 Debt Closure (4/4 plans) — code complete, live verification deferred (human_needed: meet PAL re-provisioning, stale README document removal, `--check` against live payloads, real Hindsight recall, live booking round-trip, screen-reader frame title)

### Embedded-room batch recorded as phases 16-21 (no phase directories)

Delivered on 2026-10-09 outside GSD phase directories; part of the milestone above.

| Phase | Goal | Status |
|-------|------|--------|
| 16. Meet Removal | Room-only provision/summon/emails/docs/tests; VER-04 rewritten room-only | Complete 2026-10-09 |
| 17. screenVideo Slide Track | Ming centered + PiP + ChapterStage fallback, zero new deps | Complete 2026-10-09 |
| 18. Orbit Overlay Panels | GenUI-extend branded collapsible aria panels, no AI SDK | Complete 2026-10-09 |
| 19. Realtime Send | New email kinds via mailResource pattern; SMS consent store + STOP + quiet hours (copy sign-off pending) | Complete 2026-10-09 |
| 20. Post-call PDF Build Plan | @react-pdf/renderer + BANNED guard + draft-not-commitment line | Complete 2026-10-09 |
| 21. Whiteboard | Canvas-only decision recorded, BANNED covers canvas text | Complete 2026-10-09 |

Full phase detail, success criteria and the progress table: [milestones/v2.0-ROADMAP.md](milestones/v2.0-ROADMAP.md). Requirements: milestones/v2.0-REQUIREMENTS.md. Audit: milestones/v2.0-MILESTONE-AUDIT.md. The nine acknowledged verification overrides (phases 3, 4, 5, 6, 8, 9, 10, 31, 33) are in STATE.md Deferred Items and MILESTONES.md Known Gaps. Phase 15 has no verification report and stays in STATE.md Deferred Verification. The phase directories stay in `.planning/phases/` so `/gsd-verify-work 3`, `4`, `5`, `6`, `8`, `9`, `10`, `15`, `31` and `33` still resolve.

</details>

<details>
<summary>✅ v2.1 Immersive Call Experience (Phases 22-29) — SHIPPED 2026-10-12, override closeout</summary>

User request (2026-10-10/11): make the Ming intro call the best, most consistent 30-minute solutions-architect experience, with the interactive call visuals around Ming as the priority. Real client case studies stay out until Ove supplies approved, consented stories.

- [x] Phase 22: Meeting Link Contract and Build Plan Scene Model (2/2 plans) — verified passed
- [x] Phase 23: Reactive GenUI, Whiteboard and Branded Call Stage (1/1 plan) — code complete, human_needed: 390px and 1440px visual check and live-room behaviour
- [x] Phase 24: Build Plan PDF Diagrams and Automatic Attendee Delivery (2/2 plans) — code complete, human_needed: real email and text delivery and browser PDF check
- [x] Phase 25: Branded Invitation, SMS Join Flow and Mobile Polish (1/1 plan) — verified passed; scheduled reminder texts deferred
- [x] Phase 26: Documentation and Knowledge Base Upgrade (1/1 plan) — verified passed; publication and recrawl not run
- [x] Phase 27: Interactive Overlay Completion and Delivery Hardening (4/4 plans) — code complete, human_needed: provisioned PAL, live AI scene on Vercel OIDC, real Build Plan email with the blind copy
- [x] Phase 28: Visual QA, Documentation and Knowledge Base Upgrade (3/3 plans) — code complete, human_needed: real Tavus video and audio, iOS Safari and Android Chrome, live email and text, provisioning, publication, recrawl
- [x] Phase 29: Milestone Audit Gap Closure (8/8 plans) — verified passed 8 of 8; code review and security audit closed (29-REVIEW.md, 29-SECURITY.md)

Full phase detail, success criteria and the progress table: [milestones/v2.1-ROADMAP.md](milestones/v2.1-ROADMAP.md). Requirements: milestones/v2.1-REQUIREMENTS.md. Audit: milestones/v2.1-MILESTONE-AUDIT.md. The four acknowledged verification overrides (phases 23, 24, 27, 28) are in STATE.md Deferred Items and MILESTONES.md Known Gaps. The phase directories stay in `.planning/phases/` so `/gsd-verify-work 23`, `24`, `27` and `28` still resolve.

</details>
