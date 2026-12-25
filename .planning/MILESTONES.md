# Milestones

## v2.3 Code Quality SOTA (Shipped: 2026-12-20)

**Delivered:** Raised spectrumwebco-marketing code quality and patterns to production-grade, enterprise-ready, measured against the org enterprise quality baseline, and enabled the five-bot Muse Review gate plus the security-standard supply-chain baseline.

**Phases completed:** 64-70 (7 phases; one merged PR per phase, phase 69 used two PRs)

**Closeout type:** override_closeout (26 legacy archived-v2.2 verification/UAT items newly acknowledged, 13 carried forward from prior closes; no v2.3 requirement gaps)

**Key accomplishments:**
- Restored the ESLint CI gate, cleared all 20 rslint warnings, added `npm run typecheck` and `noImplicitReturns` (PR #296).
- Established the security baseline: base-trusted audit gate, anchored gitleaks allowlist, CodeQL with fork-safe audit/secret-scan split, dependabot/CODEOWNERS/SECURITY.md/security.txt and convex/ws/viem/semver advisory fixes (PR #297, audit-gate helper PR #309).
- Added report-only istanbul coverage, hermetic kb/news-feed route tests and nightly Playwright e2e with browser caching (PR #298).
- Hardened API and web surfaces: case-study PDF render memoization (PR #299), enforced CSP/raw-HTML escaping (PR #300), structure/error boundaries/shared pad (PRs #301, #302), and non-blocking Rsbuild parity CI step with Next.js remaining the production build (PR #303).
- Enabled the five-bot Muse Review gate (PR #305 owner exception at 4/5; final reviews served by the fallback DeepSeek leg `deepseek-chat`; hardening and branch protection tracked in issue #308).

**Stats:**
- 74 files changed (+1,977 / -251) from `db3eb75` to `f08086a`
- 7 phases, 8 phase PRs (phase 69 used #301 and #302), plus planning PR #304 and audit-gate helper #309; shipped in 1 day
- Main CI run `50544716358` and Security run `50544716563` green on `f08086a`

**Git range:** `db3eb75` (v2.2 baseline) → `f08086a` (PR #297 merge); milestone PRs #296–#304, #309

**Known verification overrides:** 26 legacy archived-v2.2 verification/UAT items listed in STATE.md Deferred Items (historical files left untouched; `audit-open` still reports them); 13 earlier acknowledgment markers carried forward — none are v2.3 gaps
**Known gaps / deferred:** issue #308 (five-bot review hardening and branch protection); legacy `Vercel – spectrum-web-co` check out of scope; deliberately-left list (convex tests typecheck, vitest retirement, rspress in CI, honeypot/useNarrow/MingRoom extraction, noUncheckedIndexedAccess, lib/shared restructure)

**What's next:** Active `.planning/REQUIREMENTS.md` retains the full v2.2 requirement set and traceability (29 unchecked owner/operator/code items); plan the next milestone with `/gsd-new-milestone`.

---

## v2.2 v2.2 (Shipped: 2026-11-28)

**Phases completed:** 6 phases, 1 plans, 0 tasks

**Key accomplishments:**
- (none recorded)

---

## v2.2 v2.2 (Shipped: 2026-11-12)

**Phases completed:** 25 phases, 52 plans, 69 tasks

**Key accomplishments:**
- The screenVideo track is the only presentation start/stop signal, a document_id cue opens the uploaded chapter through a two-slot stage, and the legacy canvas tool names open and close nothing — all at code level, gates owned by the orchestrator.
- Ming's BANNED-matching sentences render as exactly `(Ove confirms that in writing.)` on all three room surfaces while visitor lines stay verbatim, audio stays untouched, and the transcript state stays raw — all at code level, gates owned by the orchestrator.
- The provisioning script hands the operator the slug-to-id map it alone knows, --check verifies it against the live chapter documents on the meet profile only, and the docs tell the operator how to set it — all at code level, gates owned by the orchestrator.
- The screenVideo track, the document_id cue map and the sentence-level speech guard are proven in headless Chrome through stub hooks with real Daily payload shapes: 9 cue scenarios and 4 speech scenarios, with the keyboard, resize and full sweeps untouched — all at harness level, gates owned by the orchestrator.
- Cleaned draft-card beats retained under the visitor tag from a scheduled Convex action, with closed-set failure logging, one transient retry, and a memory switch that keeps everything dormant — proven end to end through a fake-Hindsight round trip.
- The recall route now reads banks and config from the shared helper, logs failures with the meeting id, and fails closed when dormant or memory is off — with the visitor identity, env sync and operator docs to match.
- Entry gate re-confirmed and credential path proven with zero writes; redacted meet/voice --check baselines, linked connector, 38-document inventory and live PAL summaries recorded, plus a D-05 stop flag on the voice PAL.
- Sydney Convex now holds the six-chapter document map, both PALs check clean, and every PROV requirement has a recorded proof, most of it re-checked independently by the orchestrator after the executor's run.
- Checkpoint after task 1 (recorded 2026-10-21). Tasks 2-3 await the owner.
- The scripted scroll detent is gone: a 1,578px wheel flick that used to stop at 989 with 31 of 40 wheel events cancelled now ends at exactly 1,578 with none cancelled, on `/`, `/services` and `/about`.
- The room retains the last displayed build-plan projection after teardown while isolating later replies and new sessions.
- The room accepts only authoritative scene content and validated focus selections, with offline room probes for rejected replies, viewer edits, debounce and responsive fallbacks.
- AID-01, AID-02, AID-07 (code half). The device-only items stay gaps, listed at the end.

---

## v2.0 All-in Embedded Room (Shipped: 2026-10-13)

**Phases completed:** 19 phases (1-15, 30-33), 25 plans, 69 tasks
**Closeout type:** override_closeout (owner decision 2026-10-12: "Fix the debt, then close"; phase 33 closed the debt, and every open item is a human or live check carried into the next milestone, Live launch)
**Known verification overrides:** 9 newly acknowledged, 4 carried forward from a prior close (see STATE.md Deferred Items)
**Shipped in:** PR #28 (phases 30-32, merged as 65ad200 and live on production) and PR #29 (phase 33 debt closure plus the re-verifications, branch `gsd/v2.0-closeout`, open at close); the earlier phases shipped in the PRs referenced by their phase directories.
**Archive:** milestones/v2.0-ROADMAP.md, milestones/v2.0-REQUIREMENTS.md, milestones/v2.0-MILESTONE-AUDIT.md. Phase directories are archived in .planning/milestones/v2.0-phases/ so the deferred verifications resolve.

**Key accomplishments:**
- A Solutions Architect knowledge base written for RAG, served publicly at `/ming/kb/<slug>.md` with a JSON manifest and kept out of search (phases 1, 2).
- The provisioning script briefs Ming as a Solutions Architect with a candidate-architecture step, a `propose_architecture` objective and an `architecture_is_draft` guardrail, and the candidate architecture and first slice flow through Convex into the recap email (phases 3, 4).
- Seven key-gated mid-call tool routes backed by a Convex draft module, and a token-addressed draft card on every booking that shows only what Ming stored, labelled a draft rather than a quote (phase 6).
- Five allowlisted sample build plans with two shapes each, a chapter deck per plan and five practice call flows, with every plan-id list derived from one catalogue and no price, date, effort or team-size text (phase 7).
- A visitor who already booked or asked to keep talking can be handed a Tavus audio-only room hosted by a separate Voice Architect PAL, never on the phone network (phase 8).
- A fresh Tavus PAL can be created from the script, checked for drift with a read-only `--check`, and kept wired to the audio-only follow-up room (phase 9).
- Ming Chen replaces Aimee Kim everywhere the visitor meets her, the knowledge base gains vendor landscapes, mock meetings, probing how-tos and guardrails, and every aimee path, route and Tavus contract now says ming (phases 10, 11).
- The script authors an enterprise PAL (stronger model, perception, pronunciation dictionary, env-switched capabilities, MCP connectors, header-authenticated tools, eight new guardrails); the pipeline carries memory participant tags, perception analysis in the recap and three new tool routes; visitor copy says honestly what Ming sees, remembers and sends (phases 12-14).
- "SI (Super Intelligence)" replaces every self-descriptive "AI" across the meeting journey, blog tags, brand labels and the knowledge base (phase 30).
- The whole room moved inside Ming's video on frosted-glass surfaces: glass zones around her face, a tab row and sheets on phones, captions, a transcript panel and picture-in-picture while presenting (phase 31).
- The WebGL stage renders at min(devicePixelRatio, 2) for the whole visit, follows density changes without a reload and snaps labels to whole device pixels (phase 32).
- All 17 code-level debt items from the 2026-10-12 audit closed: one paid Tavus conversation per meeting through a shared lease, scene-keyed generated scenes, a voice recap that mails the analysis, visitor-scoped Hindsight recall, self-cleaning draft mutations, the in-video prompt with no conferencing identity and a precise `--check` (phase 33; 13/13 code-level criteria, security 18/18 closed).

### Known Gaps

The audit (milestones/v2.0-MILESTONE-AUDIT.md) found no code gap: requirements 43/113 (8 satisfied, 35 partial on metadata only, 48 human-gated including the 17 DEBT ids complete at code level, 22 orphaned, 0 unsatisfied), phases 9/19 passed and fresh, integration 74/74 plus phase 33's 18/18 new points, flows 15/15. The following need a live room, a provisioned PAL, real email or text, or devices and were deliberately deferred by the owner (no Tavus allocation spent):

- Phases 3, 4, 5, 6, 8, 9 and 10 are verified at code level and `human_needed` (owner-deferred on 2026-10-10): PAL provisioning without `--dry-run`, a real intro call in the embedded room, real confirmation, invitation, recap and Build Plan emails, the knowledge recrawl and device checks.
  - Human-gated: PAL-01, PAL-07 (phase 3); APP-01 to APP-05 (phase 4); VER-01 to VER-04 (phase 5); TOOL-01, CARD-01, CARD-02 (phase 6); VOICE-01 to VOICE-03 (phase 8); HARD-01 to HARD-07 (phase 9)
  - Orphaned because the owner-deferred report never names them: PAL-02 to PAL-06 and PAL-08 (phase 3); TOOL-02 to TOOL-07 (phase 6); DOC-01 to DOC-04, GUARD-01, SYNC-01 (phase 10)
- Phase 15 (Live provisioning and cutover) has no verification report or summary, so LIVE-01 to LIVE-04 are orphaned. The 2026-10-10 cutover created and checked the PALs, put Convex live and passed a room probe; the VER-04 human call is still open (`/gsd-verify-work 15`).
- Phase 31 (In-video generative UI overlays) is verified at code level (30/30 must-haves) and `human_needed` for OVL-01 to OVL-07: glass legibility on real Tavus video, iOS Safari and Android Chrome, the owner's transparency sign-off, and cue-versus-share interplay on a real call.
- Phase 33 (v2.0 debt closure) is verified at code level (13/13) and `human_needed` for its six live legs: re-provision the meet PAL so the conferencing layer is gone (DEBT-11), delete the stale README knowledge document in Tavus (DEBT-09), run `--check` against live tool and document payloads (DEBT-13), real Hindsight recall scoped per visitor (DEBT-07), a live booking, join, plan switch, camera error and recap round-trip (DEBT-01, 02, 04, 05, 06, 16), and a screen reader announcing "How we build, page 6" (DEBT-12).
- Other live checks from the audit: F6 (the voice tool sends consent as the string "{consent}" while the route requires a boolean), F12 (deck cues assume the Tavus tool names `canvas_show_page`/`canvas_stop`), F14 (transcript and captions render Ming's speech unfiltered), F16 (newsletter send needs the Supabase project active again), F17 (live STOP needs the Mobile Message webhook and secret), H1 (the SI and in-video wording reach Ming only after re-provisioning and a recrawl), H4 (3D sharpness on a real DPR 3 phone).

Still open, no blocker: W-E (the live Tavus tool and document field paths `--check` reads, confirmable only on a live `--check`), IN-05 (Hindsight failure logging, deferred to the Hindsight writer work), two preview-only info items (an unconsumed `roomUrl` field in `scripts/render-emails.tsx` and a no-op `Omit` in `lib/mailers.tsx`), and the owner-deferred public `intake:recentIntake` query.

Owner decisions recorded at this close: Supabase stays (the owner pays the bill; logins do not move to Convex Auth); the 0.70 glass tint stays everywhere; "Fix the debt, then close". The next milestone, Live launch, carries PAL re-provisioning and the knowledge recrawl, the v2.0 and v2.1 live verifications, SMS in production, live email and device checks, and the code-fixable F6, F12, F14 and the Hindsight writer; `intake:recentIntake` stays owner-deferred.

---

## v2.1 Immersive Call Experience (Shipped: 2026-10-12)

**Phases completed:** 8 phases (22-29), 22 plans, 25 tasks
**Closeout type:** override_closeout (the owner chose to close v2.1 only; v2.0 stays open)
**Known verification overrides:** 4 newly acknowledged, 0 carried forward (see STATE.md Deferred Items)
**Archive:** milestones/v2.1-ROADMAP.md, milestones/v2.1-REQUIREMENTS.md (the whole requirements file at the time of closing, which also carries the v2.0 ids), milestones/v2.1-MILESTONE-AUDIT.md. Phase directories are archived in .planning/milestones/v2.1-phases/ so the deferred verifications resolve.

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
