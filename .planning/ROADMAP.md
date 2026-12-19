# Roadmap: Ming Chen Solutions-Architect PAL (formerly Aimee Kim)

## Milestones

- ✅ **v2.0 All-in Embedded Room** — Phases 1-15 and 30-33 (shipped 2026-10-13 as an override closeout; its live checks carry into Live launch)
- ✅ **v2.1 Immersive Call Experience** — Phases 22-29 (shipped 2026-10-12 as an override closeout; its live checks are acknowledged deferrals)
- ✅ **v2.2 Live Launch** — Phases 34-57 (completed and archived 2026-11-28)
- 🚧 **v2.3 Code Quality SOTA** — Phases 64-70 (started 2026-12-19; Linear SPE-52315)

### 🚧 v2.3 Code Quality SOTA

**Milestone Goal:** Raise spectrumwebco-marketing code quality and patterns to production-grade, enterprise-ready, measured against `swcstudiospace/.github` docs/enterprise-quality-baseline.md. Baseline at origin/main db3eb75: rslint 20 warnings, `tsc` and Convex `tsc` clean, 0 `any`, 0 ts-suppressions, 0 non-null assertions in production code. Each phase is one PR; merge only at a genuine Muse Review 5/5 with all CI green, no gate weakened.

- [ ] **Phase 64: Lint and typecheck gate integrity** (SPE-52316, PR #296) - ESLint gate restored in CI, zero rslint warnings, `npm run typecheck`, `noImplicitReturns`. Success criterion for warnings: `npx rslint` reports 0 warnings on `main` after #296 merges (baseline: 20 at db3eb75). The 3 warnings from the integration-worktree run (Resume step 2) were measured on db3eb75 with #296-#304 all merged, so they are a post-Phase-64 count on the combined tree, not a baseline; they are not yet attributed to a PR, and Phase 64 is not complete while any remain.
- [ ] **Phase 65: Repo health and supply-chain baseline** (SPE-52317, PR #297) - security-standard caller (audit gate, gitleaks, CodeQL), dependabot, CODEOWNERS, SECURITY.md; convex 1.52.0 / ws 8.23.1 / viem / semver lockfile fixes.
- [ ] **Phase 66: Test infrastructure** (SPE-52318, PR #298) - report-only coverage, kb and news-feed route tests, nightly e2e.
- [ ] **Phase 67: API boundary hardening** (SPE-52319, PR #299) - case-study PDF render memo. Narrowed after reading the code: the auth hooks and `SITE_SERVER_SECRET` accessors need no change.
- [ ] **Phase 68: Web security headers and content sanitisation** (SPE-52320, PR #300) - enforced object/base CSP, report-only allow-list, raw-HTML escaping in rendered markdown.
- [ ] **Phase 69: Structure and React patterns** (SPE-52321, PRs #301 and #302) - `@/` imports in lib/auth, README, untracked swarm state, root error boundaries, shared `pad`.
- [ ] **Phase 70: Rsbuild parity build wired** (SPE-52461, PR #303) - `build:rsbuild` script and CI step; Next stays the production build (owner decision 2026-12-19).
- [ ] **Remediation: PR #305 gate deviation** (follow-up PR not yet opened; record its number here when it is) - resolve Claude's five-bot design findings left open on PR #305 (merge e948d32) and merge only at Muse Review 5/5 on the PR's current head with every required check green. This item closes the gate deviation below; v2.3 is not complete while it is open.

**Measured and deliberately left (evidence in the PR bodies):** typechecking `convex/**/*.test.ts` (type errors in `convex/outbound.test.ts`); retiring the `vitest` package (shim types fail `tsc`); `rspress build` as a CI step (did not exit within 150 s); honeypot, `useNarrow` and `MingRoom.tsx` extraction (live meeting room, needs a browser check); `noUncheckedIndexedAccess` (error count unmeasured); `lib/` folder restructure and `convex/lib` to `shared/` extraction (about 72 importers).

**Blocker (2026-12-19):** Muse Review returns 429 "Subscription quota exhausted", window resets 2026-12-21T00:00:00Z; the Qwen and OpenRouter fallback legs fail too. Every check except the legacy `Vercel – spectrum-web-co` check is green; that check fails because the Vercel account is blocked and counts as required (see HITL below), so CI is not fully green. PRs wait for the Muse verdict and for that Vercel check to be resolved.

**HITL (2026-12-19, owner):** Hold the PRs with CI green except the failing legacy Vercel check; re-run Muse Review after 2026-12-21T00:00:00Z and merge each only at a genuine 5/5 on the PR's current head with every required check green. The legacy Vercel check (`Vercel – spectrum-web-co`) fails because the account is blocked; this document does not exclude it. Whether it is a required check has not been verified (branch protection was not read for these notes), so it counts as required until the `main` branch protection settings show otherwise: the PRs wait until that is confirmed, the owner restores the account, or the owner changes branch protection in the repository settings. Planning text records decisions; it is not merge authority and grants no gate exception.

**Gate deviation (2026-12-19, open):** PR #305 (five-bot review hierarchy: REVIEWER_REF d88edb35; Muse > Claude > DeepSeek > Qwen > OpenRouter; MUSE_SECURITY_AI_HIERARCHY=on; CI green) was merged by explicit owner override at 4/5 with Claude's five-bot design findings open. That merge broke this milestone's "no gate weakened" rule and is not counted as completed work. No written gate exception is recorded for it: it is a deviation, not an approved exception, and it stays open until the "Remediation: PR #305 gate deviation" item above merges. It grants no exception to PRs #296-#304, which are re-pushed with main merged in so their reviews run the five-bot hierarchy; each merges only at genuine 5/5 with every required check green, and no required check may be skipped or overridden.

**Resume after the quota reset:**
1. For each PR in phase order — #296 (64), #297 (65), #298 (66), #299 (67), #300 (68), #301 and #302 (69), #303 (70), #304 (planning) — run Muse Review (`gh workflow run muse-review.yml -f pr_number=<n>`) and wait for the `Ultrathink Muse Review` check to report a 5/5 verdict on the PR's current head with every required check green; the gate arms auto-merge only then. #304 (this planning PR) passes the same gate as the others; it merges last and independently, so the code PRs #296-#303 neither wait for it nor depend on it. While Muse Review is unavailable or failing (429, fallback legs failing, any score below 5/5, or a verdict for an older head), the PR stays open: a missing, failed or stale review is never a pass, and no one merges around it.
2. #296 and #298 both insert into the `package.json` scripts block: after #296 merges, resolve the one-hunk conflict on #298's branch (merge main in, keep both `typecheck` and `test:coverage`), push, and let Muse Review re-run before merging #298. The rest merge cleanly in that order (verified in an integration worktree: `npm ci` exit 0, rslint exit 0 with 3 warnings (post-Phase-64 count, not yet attributed; see Phase 64), `npm run typecheck` exit 0 on Node 24.22.1, targeted rstest 60/60). README in #301 refers to `npm run typecheck` from #296, so #296 goes first.
3. Merge with merge commits (matching the repo's history); no direct pushes to `main`, no gate weakened.

**Tracking (2026-12-19):** Linear sub-issues SPE-52536–SPE-52560 (25) under the phase issues SPE-52316–SPE-52321 and SPE-52461; Notion Agent Task Graph milestone row `43bbc1a0-c7ae-814c-b394-d3bb5fc03b86` (phases 64-70), seven phase rows (Level=Issue) and 25 sub-issue rows (Level=Sub-Issue); the 16 v2.2 phase issues SPE-34646–SPE-34661 are mirrored into Notion under row `41cbc1a0-c7ae-81b8-9fa2-d7b6369d7be1`.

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

### ✅ v2.2 Live Launch (completed and archived 2026-11-28)

Historical record: this section is the archived v2.2 plan. The current milestone is v2.3 (above); open owner-live rows below are carried deferrals, not current work.

**Milestone Goal:** Land the remaining code fixes, then put Ming in front of real visitors by re-provisioning both PALs, enabling production texts with double opt-in and grading every deferred v2.0 and v2.1 live verification in one live session on real devices and real email.

Owner ordering decision (2026-10-13): every code phase (34-37) lands and passes the phase 37 gate before any live step, so re-provisioning sends the final tool schema and the live call tests final code. Then the live phases: PAL re-provisioning and the knowledge base (38) and production SMS enablement (39), then one live QA session graded as phases 40-42. Code phases 34, 35 and 36 are independent of each other and can run in any order or in parallel; phase 37 closes the code set.

Owner request (2026-10-14): phase 43 removes the desktop scroll snapping from the site's pages. It is a code phase with no dependency on phases 34-42, so it lands and deploys before the live QA session (phases 40-42) and the owner grades the final site.

Owner request (2026-10-14, later the same day): phase 44 removes the repeated "SI host" phrasing from the site, the emails, Ming's per-call greeting, the PAL prompt and the knowledge base, and leaves every disclaimer untouched. The code lands first; the PAL and knowledge-base parts reach live calls after an owner-authorised re-provisioning, so phase 44 completes before the live QA session and the owner grades the final wording.

Owner request (2026-10-15): phase 46 adds a floating generative build-plan board on the meeting video, to the left of Ming, the right of Ming, or both. It is independent code. It does not re-provision Tavus, and it does not close the owner-blocked live phases 38-42, the phase 44 spoken grade, or phase 45's EX-03.

- **Code** phases are executable now: repo changes with tests and no live provider write.
- **Live** phases need the reserved Tavus allocation, provider credentials or real devices. They are run by the operator or the owner, and each one closes deferred v2.0 and v2.1 verifications with `/gsd-verify-work N`.

- [ ] **Phase 34: In-Room Presentation Cues and Speech Guard** - Code summarized 2026-10-13 (4/4 plans); current f56 application proof recorded, **verification gaps_found / formal gates pending**, not a current phase pass. Phase35 evidence refresh HOLD.
- [x] **Phase 35: Hindsight Call Memory Writer** - Code: call notes are retained under the visitor's participant tag, and memory failures are logged without blocking the recap (FIX-05, IN-05) (completed 2026-10-13)
- [x] **Phase 36: Booking Link Privacy and SMS Double Opt-in** - Code: a repeat booking never returns a card link, and texts go only to a number that replied YES and never said STOP (U-2b, U-1) (completed 2026-10-13)
- [x] **Phase 37: Voice Consent Payload and Pre-Provisioning Gate** - Code: the voice tool sends a native boolean consent, and the whole code set passes the gate before any re-provisioning (F6, FIX-08) (completed 2026-10-13)
- [x] **Phase 37.1: Memory Identity Verification** (INSERTED) - Code: call memory trusts a meeting only after the visitor joins through the key in their emailed link, which closes the Greptile P1 on PR #30 (MEM-01..04) (completed 2026-10-13)
- [ ] **Phase 38: PAL Re-provisioning and Knowledge Base** - Live (operator): both PALs re-provisioned from the script, stale README removed, knowledge recrawled, `--check` clean, Convex env pointed at the new PALs
- [ ] **Phase 39: Production SMS Enablement** - Live (operator): a dedicated sender, credentials and the signed inbound webhook, proven by a real phone completing the double opt-in
- [ ] **Phase 40: Live Intro Call and Email Round Trip** - Live (owner): a real 30-minute call on the final code, from booking and invitation through tools, slides, voice room, recap, memory and the post-call emails
- [ ] **Phase 41: Real-Device and Glass Sign-off** - Live (owner): iOS Safari, Android Chrome and laptop joins, glass legibility over real video, the 0.70 sign-off, DPR 3 sharpness and the screen-reader frame title
- [ ] **Phase 42: Opt-out, Quiet Hours, Newsletter and Verification Closeout** - Live (operator and owner): STOP and quiet hours on a real phone, the newsletter send once Supabase is ACTIVE, and a recorded result for every deferred v2.0 and v2.1 verification
- [x] **Phase 43: Remove Desktop Scroll Snapping** - Code: wheel and trackpad scrolling on a desktop is fully native on every page, because the scripted detent that catches a flick on each text block is deleted (SCR-01..03) (completed 2026-10-14; live on production and confirmed by the owner)
- [ ] **Phase 44: Just Ming: Drop the Repeated SI Host Phrasing** - Code, then operator: Ming is just "Ming" except in the disclaimers. WORD-01..03 are done (code merged as PR #33, both PALs re-provisioned, checks exit 0). The phase stays open for the owner's live-call grade and the D-14 keep decision
- [ ] **Phase 45: Product Example Build Plans** - Code, then operator: five worked examples (Omega Prime, Agent Substrate, Agent Swarm, Purple Team, Ming) sit beside the five generic plans. EX-01, EX-02 and EX-03 are done. The phase stays open only because v2.2 live QA is still owner-blocked
- [x] **Phase 46: Floating generative build-plan board** - Code: while a call discusses a catalogue build plan, a floating board on the video shows that plan to the left of Ming, the right of Ming, or both, grounded in the existing transcript and draft card (BOARD-01..04) (completed 2026-10-15; a live Tavus call was not run)
- [x] **Phase 47: News Stage Parity** - Code: /news and /news/[slug] match the Blog stages. The article gets its own rig (now the Rotary Press), both news rigs use the landing motion and size family, the cubes stay off the chapter and hero text, the click ping draws on the visible surface, and the cards are product cards (NST-01..08) (completed 2026-10-18; verified passed 2026-11-18 at ea6cda0)
- [x] **Phase 48: Case Study Engine Stage** - Code: the case study stage is a Case Study Engine in the landing engine's family, its cubes change formation on every beat along arcs with a different choreography per study, one scene contract feeds the page, and the cubes stay off the chapter text (CSE-01..05) (completed 2026-10-26)
- [x] **Phase 49: Case Study Reading Layout** - Code: case study sections become shorter cards with breather windows between them, spaced like the blog, so the 3D object shows between paragraphs on desktop and mobile (CSL-01..05) (completed 2026-10-26)
- [x] **Phase 50: SEO/AEO for News, Blog and Case Studies** - Code: derived titles and descriptions, visible breadcrumbs, one article node builder, entity mentions and related links, llms.txt with the news answers plus llms-full.txt, a case study feed and image, all tested over every published page (SEO-01..07) (completed 2026-10-26)
- [ ] **Phase 51: USSR Stack Product Pages** - Code: lib/repos.ts is the single source of repository facts, the Ultrathink, Agent Substrate and Agent Swarm pages carry correct URLs and verified claims, and Realm gets its own page, rig and Toolbench station (PRD-01..05) (completed 2026-10-26)
- [ ] **Phase 52: Mobile Legibility and Fit** - Code: card text meets WCAG AA, no chip or bubble leaves its card, and no page scrolls sideways from 320px to 1920px or at 200% text, proven by an audit harness and e2e gates (MOB-01..04) (completed 2026-10-26)
- [x] **Phase 53: Auth Foundations and Test Harness** - Code: one typed contract for every sign-in method (error codes, messages, in-app browser and capability detection, persisted flow state, PII-safe logging, availability model), the login screen split into per-method components, and a hermetic Playwright harness with a fake Supabase (AUF-01..06) (completed 2026-10-29; verified passed 2026-11-18 at ea6cda0; device items moved to phases 41 and 54)
- [ ] **Phase 54: Google and X Sign-in on Mobile** - Code: a server-started same-tab PKCE redirect with no email path, callback error handling, an in-app browser notice, and X without an email, proven at 390x844 (AOA-01..06) (completed 2026-10-29; the Gmail symptom is not reproduced and needs the owner's phone)
- [ ] **Phase 55: Wallet Sign-in on Mobile** - Code: Ethereum and Solana sign-in on phones through open-in-wallet links, injected and in-wallet providers and a lazy WalletConnect catch-all, a curated accessible picker, signature-only sign-in saved in Supabase (AWL-01..08) (completed 2026-10-29; licence decided 2026-11-15; the catch-all needs the owner's Reown project id)
- [ ] **Phase 56: Text Sign-in Readiness** - Code: the phone and code flow, abuse controls, an OTP sender separate from the meeting-text number, honest gating while unconfigured, and a dated decision record for free and branded SMS (ASM-01..06) (completed 2026-10-29; the Phone provider stays off until the owner completes the checklist)
- [ ] **Phase 57: Auth Integration, Identity and Documentation** - Code: one coherent login screen, idempotent member creation for every method, Convex compatibility documented, a read-only auth doctor script, AUTH-SETUP and docs/auth rewritten, and a cross-method regression sweep (AID-01..07) (completed 2026-10-29; the three older stage and case-study e2e tests that still fail also fail on origin/main)
- [x] **Phase 58: Content Engine Reading Rhythm and Listing Windows** - Code: blog, guides, news and case studies read card, stage gap, card like Tools on every viewport, every card turns the stage, content rigs render landing-sized, and listings show 3x3 windows (one card per window on a phone) with infinite scroll appending windows (CRR-01..06) (completed 2026-11-16)
- [x] **Phase 59: USSR Stack Rename: Substrate and Swarm** - Code: Agent Swarm and Agent Substrate are Swarm and Substrate in every page, link, URL and metadata, with 308 redirects from /tools/agent-* (SPE-32674) (completed 2026-11-16)
- [x] **Phase 60: Content Card Redesign for 3x3 Windows** - Code: compact content cards with aligned rows, clamped text and one link per card in blog, news, guides and case-study listings (SPE-32672) (completed 2026-11-16)
- [x] **Phase 61: Cinematic Content Engine Stages** - Code: the six content rigs rebuilt taller with landing-or-better cube travel (SPE-32671) (completed 2026-11-16; owner sign-off pending, superseded by phase 63)
- [x] **Phase 62: Full-Site Visual Audit and Fixes** - Code: reproducible Playwright visual audit across 15 viewports in Chromium and WebKit, production baseline, and root-cause fixes (desktop card boxes, hero clash, title clipping, touch targets, frozen intros, invisible parts, stage frame gate) (SPE-32673, SPE-33572) (completed 2026-11-18)
- [x] **Phase 63: Content Rig Redesign** - Code: six content rigs redesigned (typewriter, ground station, archive jukebox, pop-up book, rotary press, assembly gantry), shared ContentCard, one-page news feed with search and tag filters, and a measured cube choreography pass (SPE-33569, SPE-33570) (completed 2026-11-18; owner visual sign-off pending)

## Phase Details

### Phase 34: In-Room Presentation Cues and Speech Guard

**Goal**: A slide Ming presents shows in the room from the signals Tavus actually sends, and nothing she says reaches the page as a price, date, effort or team-size phrase
**Type**: Code (executable now; no Tavus call)
**Depends on**: Nothing (first v2.2 phase)
**Requirements**: FIX-02, FIX-03, FIX-04
**Success Criteria** (what must be TRUE):

  1. When Ming's presentation `screenVideo` track starts, the chapter frame opens in the room with her face in picture-in-picture, and when the track stops the frame closes; no room behaviour depends on the undocumented `canvas_show_page` or `canvas_stop` tool names
  2. A presentation cue that names a Tavus `document_id` opens the chapter whose PDF `scripts/tavus-pal.mjs` uploaded under that id
  3. A cue whose id maps to no chapter keeps the chapter already open (or the plan loaded on the notes), and no cue ever opens a page outside that chapter's PDF
  4. A line Ming speaks that contains a price, date, effort or team-size phrase never shows in the room transcript or captions, using the same guard as the draft card, while her audio is unchanged

**Plans**: 4/4 summarized; verification-only resume (`/gsd-execute-phase 34 --no-transition`), no implementation replay.
**Current evidence refresh**: Final claim3 under `Tphase34-evidence` / `ut-mvvqwxsa-84f89805` records Main's actual f56 application proof and all36 original truth/19 validation-row classifications. Phase34 remains **gaps_found**, VALIDATION partial/Nyquistfalse, SECURITY draft/open1; authorized current A09 review is running/result pending. Current source binding is unbound pending the authorized final verifier after actual blocking-hook disposition. No plan replay, phase pass/completion or phase35 refresh. CALL04/DEV/live/owner acceptance stays open; historical checkboxes describe implementation history, not current verification.
**Authorized cross-phase closeout**: Existing phase-34 CONTEXT/plan-04/REVIEW addenda and REQUIREMENTS distinguish the nine current audit repair identities from original FIX-02/03/04. EH-1 MotionRuntime/recovery spec, EH-3 BookingFlow/conflict spec and E5 env/README have exact ready provenance; F2 limiter and lens3/T1 notify are isolated implementations awaiting union verification. A03 revision-1 boundary contract now maps F3/F7/F6 and EH-2 to exact C00..C11 paths/acceptance: helper first, C09 KB handback reported integrated, C10/C11 one owner/no intermediate deployment, design/security co-review not waived. The parent's reconciled 89-row audit is disposition-only (4 shipped, 9 concrete, 26 duplicate/refuted, 49 optional deferred, 1 provider-blocked), not 89 fixes or a new milestone.
**Software proof now received**: Main's f56 full196files4027PASS, targeted33/1243PASS, application/Convex types/preflight/normal keyless build0, lint0errors/2unchangedwarnings and localHTTP68PASS supersede earlier pending-union annotations. Fresh post-repair room9/4/12/11/72allPASS/errors0 and Main's actual144-image inspection are separate from historical46c/preFE72, FE7 and frozen-stage proof. See VERIFICATION for exact artifacts and limits; no hosted/provider/device/native-gate approval is implied.
**Separate metadata acceptance**: Parent task `Tmeta31-og` authorizes only new `app/docs/opengraph-image.tsx` for a Documentation-specific card via the existing helper/copy. Existing CONTEXT/plan-04/REVIEW and REQUIREMENTS record acceptance before source dispatch. This phase-50-related consistency gap is outside the 89-row/nine-repair counts; root fallback exists, home/article title contracts remain untouched and Main's built-image proof is pending.
**Superseding F3 scope correction**: Parent rejects representative pace-only narrowing. Original F3 covers all twelve Tavus tool readers and explicit GenUI/Tavus webhook ingress; revision-1 C00..C11 is incomplete. Only unchanged C00 byte/http four and C10 backend four contracts are separately ready. Full-reader cohorts/statuses/appropriate long-transcript budgets remain held for A03 revision 2; no F3 or phase closure.
**Revision-2 mapping now recorded**: Full `boundary-contract-v2.json` canonical C00..C19 exact paths/dependencies/acceptance are in existing CONTEXT/plan-04; all twelve tool readers, GenUI 256 KiB and webhook 1 MiB are explicit. Pending mapping hold is superseded for ordered assignments, not F3 closure: all 23 affected readers and preserved six existing-cap exclusions require Main's final union proof. No helper/pace-only/subset or phase completion is claimed.
**C11 clean-cutover scope correction**: Four assigned paths now include `convex/voice.ts` alongside outbound route/test and `MEETINGS-SETUP.md`, permitting final obsolete export removal. C10→C11 overlap is deliberate serial/same-owner, not parallel/disjoint; no intermediate deploy or final shim. Existing CONTEXT/plan/REVIEW/REQUIREMENTS carry the parent amendment.
**Authoritative C11 amendment**: `boundary-contract-v2-addendum-1.json` is now bound with revision 2; only the strict serial same-owner `convex/voice.ts` exception is allowed, limited to obsolete export removal after explicit C10 completion/handback. All other cohorts remain disjoint; scope readiness is not code/phase approval.
**Security-required callback provenance**: New actual `Tcb31-design` DONE→`Tcb31-provenance` interim dependency records design-v2 addendum 2 `EH2-CALLBACK-CORRELATION@1.0.0`. Latest CONTEXT/plan-04 map CB10 five→CB11 five→C11 four exact paths and acceptance, same reserved source owner/ONE stable fresh `6fd88a6` post-C05 tree after exclusive handback, deliberate serial overlaps/no intermediate deployment. This supersedes old direct C10→C11 callback-preservation scope only; two A10 MAJOR findings remain open until actual remediation proof. Legacy/SMS, ambiguity fail-closed, monotonicity, C05 raw bytes and unverified live header forwarding are explicit. No new phase/milestone/pass; old final-evidence task remains blocked and phase 35 held.
**Evidence/interpretation boundary**: Reevaluate original phase 43/46/48 freshness from actual final manager/digests; separate pre-FE 72 room cells from seven post-FE scenarios. Parent reports `/docs` OG actual `8b89207` PNG 1200×630/metadata proof, not a deployment claim. Title-length advice creates no new global 60-character gate or bulk rewrite; preserve authored title/brand/actual requirements. Node runtime-vs-userland limitation/runtime-plan inspection remain open.
**Runtime/stage interim provenance**: New `Tpolicy31-provenance` consumes actual A11/A06 reports before source edits, following parent-reported DONE callback provenance while old final evidence stays BLOCKED. Existing CONTEXT/plan-04 map exact Node five existing manifest/lock/build/preflight/CI paths (`^24.22.1`, actual bundle>=7.30.1, pre-install/build-deploy/preflight guard) and stage two existing e2e specs (native intent/retained scroll/valid orbit, all old assertions/deadlines/reduced motion retained). Preserve cached24.22.1/pinned major24/Omega read-only policy; upstream24.22.2 cache and deployed Vercel patches are unproven. No production ping/global-fetch/host change or new milestone/phase pass.
**Current boundary**: Runtime/stage/HTTP/FE source behaviors have parent software proof; deployed Vercel build/function patches and login/provider/SMS/device acceptance remain unproven. Actualregistered `Treviewf56-review`/A09 is reachable/read-only/IN_PROGRESS on93A/Mc25→f56paths plus README_R2 overlay, NOT a completed review. Formal QA/runtime isolation and separate structured Sec/VEX authority remain barriers. Keep CAPTCHAoff, wallets/Reown, authoredSEO/brand, owner-deferredintake, phase35 and external holds.

#### Final Claim 3 — Current Route, Not a New Milestone

Earlier ready/held/interim annotations above remain chronological provenance and exact pre-dispatch scope, not current “all work still unimplemented” claims. Nine authorized audit repair source behaviors now have parent proof, but **89 dispositions are not89fixes**:4shipped/9concrete/26duplicate-refuted/49optional-deferred/1external provider-blocked query-key migration. No invented requirement IDs or new global hard60/title policy.

The actual A01 existing-artifact UI selection is **VIEW → viewed_existing_closed**; historical2026-10-13/cb7a15d/21of24 UI-REVIEW and UI-SPEC are untouched, no `--auto`/fakehuman/newA04score. Main144 currentimages are application evidence, not live/device/brand acceptance. Currentcode review is PENDING, not old582fallback/61reviewedfiles/empty-scopepass; the authorized A09 read-only capability does not require a PR.

Actual A10R1 covers all12threats/configASVS1/blockHIGH: seven mitigation controls source-supported, four historical low risks not renewed, T-34-SC **OPENhigh/count1** for unresolvedwhole-tree VEX/operator accounting. Current15records11high4low/callback formalOPEN status is not nativeSecPASS, an ordinarynewunfixedcodefinding or waiver. Runtime planning completed but isolatedlaunch refusedbeforechild; exacthuman-only session isolation/worktree-base action and QA E-CONTRACT are in STATE/VERIFICATION, distinct from Sec/VEX authority.

The immutable25-phase map's observed metadata count2complete is not a new scan or all25done; historical execution percentages/tables are not current verification progress. **Phase34 is the first blocking refresh; phase35 HOLD**, ownerliveposition39 unchanged. Keep CALL04/DEV01..07, phase54/56 human checks, phase55licence/build gating and reservedfourvideo/oneaudio allocation; no provider action, state transition, human approval, archive or manually generated fingerprint.

**UI hint**: yes

### Phase 35: Hindsight Call Memory Writer

**Goal**: A returning visitor's recall finds their own notes from earlier calls and never another visitor's, and a memory failure never holds up the recap or the emails
**Type**: Code (executable now; no Tavus call)
**Depends on**: Nothing
**Requirements**: FIX-05, FIX-06
**Success Criteria** (what must be TRUE):

  1. After an intro call ends, that call's notes, passed through the banned-content guard and with no email address, are retained in the Hindsight bank that recall reads, tagged only with the visitor's participant tag
  2. A recall for the same participant tag returns those notes, and a recall for another visitor's tag returns none of them
  3. With `TAVUS_MEMORY=off`, nothing is retained after a call
  4. A failed retain or recall is logged with the meeting id and the failure reason only (never the visitor's email, tag or note text), and the owner recap and attendee emails still go out without delay

**Plans**: TBD

### Phase 36: Booking Link Privacy and SMS Double Opt-in

**Goal**: The meeting link reaches only the booker's email and a number that confirmed by reply, and no text goes to a number that has not replied YES or has said STOP
**Type**: Code (executable now; no live text sent)
**Depends on**: Nothing
**Requirements**: FIX-07, OPTIN-01, OPTIN-02, OPTIN-03, OPTIN-04, OPTIN-05
**Success Criteria** (what must be TRUE):

  1. Submitting an existing booking's email and exact slot returns a response with no card token and no `/meeting/<cardToken>` link; the meeting link reaches only the booking's email and, after double opt-in, its confirmed number
  2. The booking checkbox tells the visitor they will get one text asking them to reply to confirm and that no meeting or plan text is sent until they do; a ticked booking with a valid Australian mobile sends exactly one confirmation text that names Spectrum Web Co, asks for YES, carries no link, and stores the number as pending, not consented
  3. A YES reply from that number, verified through the signed inbound webhook, records consent for the `invite` and `plan` kinds and sends the meeting link text once
  4. A number that has not replied YES receives no meeting link text, plan link text or mid-call `sms-plan` text, and Ming's mid-call text request answers that a text needs a confirmed number
  5. A STOP reply or a provider unsubscribe, before or after confirmation, records the opt-out and no further text goes to that number; a later ticked booking neither clears the stored STOP nor sends it a confirmation request

**Plans**: TBD
**UI hint**: yes

### Phase 37: Voice Consent Payload and Pre-Provisioning Gate

**Goal**: The provisioned voice tool sends consent the route accepts, and the complete v2.2 code set passes the gate that must be green before any PAL is re-provisioned
**Type**: Code (executable now; the dry runs make no provider write). Last code phase: its gate is the entry criterion of phase 38
**Depends on**: Phase 34, Phase 35, Phase 36
**Requirements**: FIX-01, FIX-08
**Success Criteria** (what must be TRUE):

  1. When a visitor agrees aloud to keep talking, the `swc_prepare_voice_followup` request the provisioned tool delivers carries `consent` as a native boolean `true` (the body template carries `consent` only as the exact `"{consent}"` placeholder, which Tavus renders as the argument's native boolean), and the voice route opens the audio-only room for it
  2. A string, missing or false `consent` is refused by the voice route before any provider work
  3. With phases 34-37 in place, tests, lint and build pass, and `node scripts/tavus-pal.mjs --dry-run` and `node scripts/tavus-pal.mjs --dry-run --outbound` succeed with both system prompts under 5,000 tokens

**Plans**: TBD

### Phase 37.1: Memory Identity Verification (INSERTED)

**Goal**: Call memory recognises a visitor only after they prove they own the booking email by joining through the emailed link. Anyone who books with someone else's email hears none of that person's notes.
**Type**: Code (executable now; no provider write). Prompted by the Greptile P1 on PR #30. The owner chose verification through the emailed link (2026-10-13)
**Depends on:** Phase 35, Phase 36, Phase 37
**Requirements**: MEM-01, MEM-02, MEM-03, MEM-04
**Success Criteria** (what must be TRUE):

  1. A booking's confirmation email carries a secret key in the meeting link's fragment, and joining with it marks the meeting email-verified. The booking reply, SMS texts, owner emails and calendar invites never carry the key.
  2. A call joined without a valid key starts with no Tavus memory tags and retains no Hindsight notes, and its recall answers as it does when no note exists. The consented voice follow-up follows its meeting.
  3. A visitor who books with someone else's email and joins from the booking page hears none of that person's notes. The email's owner, joining through the emailed link, gets recall.
  4. With phases 34 to 37.1 in place, tests, lint, build, the phase-28 harness and `npm run preflight` all pass.

**Plans**: 3/3 complete (aimee-37.1-01 Convex gates, aimee-37.1-02 key hand-off and telemetry, aimee-37.1-03 copy and docs)

### Phase 38: PAL Re-provisioning and Knowledge Base

**Goal**: Both live PALs carry the final v2.2 tool schema, prompts and knowledge base, Convex production points at them, and `--check` proves there is no drift
**Type**: Live, operator (Tavus and Convex env provider writes; no Tavus conversation). Entry criterion: `npm run preflight` is green on the merged v2.2 code (phases 34 to 37.1), and that code is deployed to production
**Closes deferred**: the provisioning and knowledge legs of v2.0 phases 3 (live provisioning), 5 (VER-03), 8 (voice PAL provisioning), 9 (live `--check`), 10 (knowledge sync), 15 (LIVE-01, LIVE-02, LIVE-03) and 33 (P33-1, P33-2, P33-3, W-E), and of v2.1 phases 27 and 28 (provisioned PAL, recrawl); audit item H1. Each is graded with `/gsd-verify-work N` once phases 40-42 have run
**Depends on**: Phase 37, Phase 37.1
**Requirements**: PROV-01, PROV-02, PROV-03, PROV-04, PROV-05, PROV-06, PROV-07
**Success Criteria** (what must be TRUE):

  1. The meet PAL re-provisioned with `node scripts/tavus-pal.mjs` has no conferencing layer or invite identity and carries the in-video system prompt; the voice PAL re-provisioned with `--outbound` carries the FIX-01 voice tool and no presentation or Magic Canvas skill
  2. Tavus holds no `docs/ming/README.md` document and no `swc-ming` document with operator instructions, and after the recrawl every document in the `/ming/kb` manifest and every chapter deck is ready under `swc-ming`
  3. `node scripts/tavus-pal.mjs --check` and `--check --outbound` both exit 0 against the live tool and document payloads, reporting every `TAVUS_CONNECTORS` connector with only its listed tools, or no MCP layer when the variable is empty
  4. The Sydney Convex production deployment `loyal-scorpion-703` has `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID` and `TAVUS_FACE_ID` pointing at the provisioned PALs and Ming's face, with `TAVUS_API_KEY` and `SITE_SERVER_SECRET` set (names only in any record)
  5. On the first live call (phase 40), Ming speaks the SI wording and the in-video positions from the recrawled knowledge base

**Plans**: 3/3 executed (aimee-38-01 zero-write baseline, aimee-38-02 in-place provisioning of both PALs, README removal and recrawl, aimee-38-03 Sydney chapter map, operator doc and evidence map); verification `human_needed`: criteria 1 to 4 are proven (security SECURED 9/9) and criterion 5, Ming's spoken wording, is observed on the phase 40 call (UAT pending)

### Phase 39: Production SMS Enablement

**Goal**: Production sends texts from a dedicated number and verifies replies, and a real phone completes the double opt-in end to end
**Type**: Live, operator (Twilio credentials, the provider dashboard, Vercel env and a real phone; no Tavus allocation). Can run alongside phase 38
**Closes deferred**: the webhook leg of F17 and the live leg of U-1; it provides the confirmed tester number that the text legs of v2.1 phases 24 and 28 need in phases 40-42
**Depends on**: Phase 37 (the double opt-in code must be live before production texts are enabled)
**Requirements**: SMS-01, SMS-02, SMS-03
**Success Criteria** (what must be TRUE):

  1. Production sends from a dedicated Australian Twilio mobile set as `TWILIO_FROM`, with `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` set server-side (names only in any doc). Login codes and meeting texts use that same account through the Send SMS hook. Consent texts end with ` Reply STOP to opt out`
  2. `https://<site>/api/sms/inbound` is the number's inbound SMS webhook with no key in the URL, and a real reply from a phone passes `X-Twilio-Signature` verification
  3. On a real phone, a booking with the box ticked receives the confirmation text and nothing else; after the YES reply the meeting link text arrives exactly once

**Plans**: TBD

### Phase 40: Live Intro Call and Email Round Trip

**Goal**: A real visitor books, joins and completes a 30-minute call with Ming on the final code, and every tool, slide, voice room, recap, memory note and email does what the deferred phases promised
**Type**: Live, owner (spends the reserved Tavus allocation; QA script steps 4 to 7 in MEETINGS-SETUP.md, in the same session as phases 41 and 42)
**Closes deferred**: v2.0 phases 3, 4, 5 (VER-04), 6, 8, 9 (voice continuity), 10, 15 (VER-04 room call), 31 (OVL-05, audit item H2) and 33 (P33-4, P33-5, voice recap); v2.1 phases 23, 24, 27 and 28 (live email); confirms FIX-01, FIX-02, FIX-03 and FIX-05 live
**Depends on**: Phase 38, Phase 39
**Requirements**: CALL-02, CALL-03, CALL-04, CALL-05, CALL-06, CALL-07, MAIL-01, MAIL-02, MAIL-03
**Success Criteria** (what must be TRUE):

  1. A booking on `/book` (scheduled and "Start now") delivers the branded invitation with the `/meeting/<cardToken>` link and an `.ics` that adds the call at the booked slot; the link opens the room, Ming joins, greets the visitor by first name with just "I'm Ming" after the Tavus spoken disclosure that she is an SI host, says that the call is transcribed, answers from the knowledge base, proposes a candidate architecture and first slice as a draft Ove confirms in writing, and refuses a price; a denied camera shows the camera-error state
  2. During the call the `swc_*` tools run: a looked-up plan loads on the page, beats land on the draft card, a plan switch keeps the right plan marker, a pinned whiteboard node can be asked about, a requested email and text each arrive once, the agenda shows in the room, the AI scene runs on Vercel OIDC, and confirming the draft aloud shows the "You confirmed" row
  3. When Ming presents a chapter, the matching chapter opens on the stage with her face in picture-in-picture and a stage chip or Ask-Ming request does not fight her cue; after the visitor agrees aloud, the voice link appears on the draft card and the audio-only room opens hosted by the voice PAL with no phone dialled
  4. After the call, the meeting row stores the transcript and the structured recap including `candidateArchitecture` and `firstSlice`; Ove receives one recap email with the discovery fields, the "Draft proposal" section with the confirm-in-writing note, the confirmation and chosen shape and no price, date, effort or team size, plus the voice recap with its analysis; the attendee receives the Build Plan PDF email exactly once and Ove exactly one blind copy
  5. A second call booked with the same email recalls a note from the first call, and a call booked with a different email recalls none of it

**Plans**: TBD

### Phase 41: Real-Device and Glass Sign-off

**Goal**: The room works and reads well on real phones and a laptop over real Tavus video, and the owner rules on the 0.70 glass tint
**Type**: Live, owner (real iPhone, Android phone, laptop and screen reader; QA script steps 1 to 3, in the same session as phase 40)
**Closes deferred**: v2.0 phases 31 (OVL-01 to OVL-07, audit item H3) and 33 (P33-6, DEBT-12); v2.1 phases 23 and 28; audit item H4 (GFX-01 to GFX-03 on a real device)
**Depends on**: Phase 39 (text-link joins need a confirmed number), Phase 40 (same session)
**Requirements**: DEV-01, DEV-02, DEV-03, DEV-04, DEV-05, DEV-06, DEV-07
**Success Criteria** (what must be TRUE):

  1. On a real iPhone in iOS Safari and a real Android phone in Android Chrome, the visitor joins from the emailed link and separately from the text link; the stage stays pinned under the header, the call bar stays reachable, nothing scrolls sideways, touch targets are at least 44px and the Agenda sheet reads over the lower video
  2. On a laptop the left and right columns sit on the video clear of the middle face band, with the caption in the bottom strip
  3. Every overlay and caption stays readable through the 0.70 glass tint over real Tavus video, including busy frames and `backdrop-filter` on both phone browsers, and the owner records a sign-off on 0.70 or a change request after the first real call
  4. The 3D stage stays sharp on a real devicePixelRatio 3 phone through real zoom and screen moves
  5. VoiceOver or TalkBack announces "Chapter deck: How we build, page 6" when a cue asks for a page past the end of the overview deck

**Plans**: TBD

### Phase 42: Opt-out, Quiet Hours, Newsletter and Verification Closeout

**Goal**: Opt-out and quiet hours hold on a real phone, the newsletter sends once Supabase is ACTIVE, and every deferred v2.0 and v2.1 verification has a recorded result
**Type**: Live, operator and owner (real phone, QA script steps 8 and 9, the Supabase-gated newsletter send and the `/gsd-verify-work` grading). MAIL-04 waits only on the owner reporting Supabase ACTIVE and does not hold up the other criteria
**Closes deferred**: records results for v2.0 phases 3, 4, 5, 6, 8, 9, 10, 15, 31 and 33 and v2.1 phases 23, 24, 27 and 28 with `/gsd-verify-work N`; audit items F16 and F17; v2.1 DLV-02 and INV-02
**Depends on**: Phase 40, Phase 41
**Requirements**: SMS-04, SMS-05, MAIL-04, CALL-01
**Success Criteria** (what must be TRUE):

  1. Replying STOP on a real phone records the opt-out, and no further text arrives on it, including a plan text after the call
  2. A plan text due after 8pm Sydney is not sent: observed live on a call that ends after 8pm, or recorded as covered by the unit-tested path and not observed live
  3. Once the owner reports the Supabase project ACTIVE and `site_newsletter_recipients` exists in the dashboard, the owner, signed in at the owner address, sends one issue and a confirmed test subscriber receives it once with a working unsubscribe link
  4. The nine-step QA script ran in order on a single real 30-minute call, and `/gsd-verify-work` recorded a result (passed, or gaps filed) for each of v2.0 phases 3, 4, 5, 6, 8, 9, 10, 15, 31 and 33 and v2.1 phases 23, 24, 27 and 28, with STATE.md Deferred Verification updated to match

**Plans**: TBD

### Phase 43: Remove Desktop Scroll Snapping

**Goal**: Scrolling a page with the mouse wheel or a trackpad on a desktop is fully native: no script cancels a wheel event or moves the page onto a text block, so the page stops exactly where the visitor's scroll ends
**Type**: Code (executable now; no provider write). Added at the owner's request on 2026-10-14: "When scrolling down the page on the desktop there's a snapping kinda logic which doesn't work really well. It snaps onto the text as you scroll. I would like for that to be removed." Independent of phases 34-42; it lands and deploys before the live QA session so the owner grades the final site
**Depends on**: Nothing
**Requirements**: SCR-01, SCR-02, SCR-03
**Success Criteria** (what must be TRUE):

  1. On a desktop (fine pointer, reduced motion off), a fast mouse-wheel or trackpad flick of any length on every page that mounts the spine ends where native scrolling would put it: no page script cancels a wheel event, no text block catches or holds the page, and nothing glides or springs the page after the input ends. Before the change, a 40-event flick totalling 1,578px on `/`, `/services` and `/about` at 1440 by 900 ended at 989 with 31 of the 40 wheel events cancelled; after it, the same flick ends at 1,578px with none cancelled
  2. The scroll-snapping engine is gone: `lib/motion/sticky.ts`, `lib/motion/detent.ts` and `lib/motion/detent.test.ts` are deleted, `lib/motion/index.ts` no longer imports or starts `setupSticky`, and nothing else in the repo references them; the unrelated device-pixel helper `lib/motion/snap.ts` and its test stay
  3. Every other scroll behaviour is unchanged: keyboard, scrollbar and touch scrolling, reduced motion, anchor and hash links under the fixed header, the load-time top pin, the FAQ pin, the spine's scroll-scrubbed timeline and reveals, and the room's scroll-into-view; tests, lint, build and `npm run preflight` pass

**Plans**: 1/1 complete (aimee-43-01 delete the scroll detent engine and unwire it from `initPage`, verified in a real browser before and after); verified: UAT passed, the owner confirmed scrolling is free on production

### Phase 44: Just Ming: Drop the Repeated SI Host Phrasing

**Goal**: Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exactly as it is
**Type**: Code, then one operator step. Added at the owner's request on 2026-10-14: "Can you remove some of the phrasing our saying Ming is an SI Host? It's already in the disclaimers, it doesn't really need to be stated further than that if i am being honest, it's just Ming". The code lands and deploys first; the PAL prompt and the knowledge base reach live calls only after both PALs are re-provisioned and the documents recrawled (WORD-03, authorised by the owner on 2026-10-14 under the phase 38 scope)
**Depends on**: Nothing for the code; WORD-03 needs the code merged and deployed
**Requirements**: WORD-01, WORD-02, WORD-03
**Success Criteria** (what must be TRUE):

  1. Visitor-facing copy says "Ming": the booking hint, stage and rig labels, the plan-flow step, the intro-call and booking copy in `lib/content.ts`, the confirmation, invitation and owner-notification emails, the calendar invite description, the guide's body, the introducing blog post and the README no longer call her "our SI host", "an SI video host" or "an SI Solutions Architect host"; share previews and metadata (the `/book` meta description and the guide's title, description and SEO title) are kept and flagged for the owner
  2. Every disclaimer is unchanged word for word: Tavus's spoken and on-screen disclosure (`disclosure_type` always, `verbal_disclosure`, `visual_disclosure`), the room's pre-join notice, the booking consent line, the terms and privacy pages, the `llms.txt` line, the room name tag "Ming · SI Solutions Architect", and her answer when asked whether she is a person
  3. What Ming says: the per-call greeting opens "I'm Ming" with no title, the per-call context tells her to introduce herself as just Ming and say what she is only when asked, the PAL system prompt's identity paragraph stops calling her an SI Solutions Architect host, and the knowledge base's greeting examples, FAQ and invite description say Ming; the instructions that answer "are you a person?" are untouched; both PAL prompts stay under the 5,000-token budget
  4. Tests, lint, build and `npm run preflight` pass; the two assertions that pinned the old greeting and role wording are deleted, not re-pinned; a scan of the production build finds no restated host phrasing outside the disclaimers
  5. After the owner-authorised re-provisioning and recrawl, both `--check` commands exit 0 and every `swc-ming` document is ready (WORD-03)

**Plans**: 6/6 done. aimee-44-01 through 05 executed 2026-10-14 and merged as PR #33 (`5bdc8fb`), production deployment `dpl_HGG3DaSSLzk3QmKoxvPRtRTQyrfF` READY. aimee-44-06 re-provisioned both PALs in place and recrawled the changed knowledge documents on 2026-10-14: meet check 0 drift / 102 ok / 1 unknown, voice check 0 drift / 101 ok / 1 unknown, 38 `swc-ming` documents ready. Review clean, security audit SECURED, verification `human_needed`: the owner still grades the live greeting and the D-14 keep decision

### Phase 45: Product Example Build Plans

**Goal**: Ming can sketch Spectrum Web Co's own products as worked examples, in the same shape as the five generic plans, without quoting a price, a date, effort or a team size
**Type**: Code, then one operator step. Added at the owner's request on 2026-10-14: build the example Build Plans out properly, using the products (the Notion "Agent Substrate — Build Plan" is the model), including Omega Prime, Agent Substrate, Agent Swarm, Purple Team and Ming
**Depends on**: Nothing for the code. The operator step needs a fresh owner authorisation; the 2026-10-14 phase 38 authorisation was for that re-provision only
**Requirements**: EX-01, EX-02, EX-03
**Success Criteria** (what must be TRUE):

  1. `omega-prime`, `agent-substrate`, `agent-swarm`, `purple-team` and `ming` are catalogue plans, each with a spoken draft, a first slice, two open questions and two shapes, a four-step flow, a one-page chapter PDF, a short practice flow and a practice mock
  2. The five generic plans are unchanged. Purple Team's plan is a posture ledger for an engagement that already has written permission, and it changes nothing on the target
  3. Tests, lint and the typecheck pass, and both PAL dry-run prompts stay under 5,000 tokens
  4. The new chapters and knowledge documents are on Tavus after the 2026-10-15 owner authorisation, and Sydney holds the eleven-chapter map

**Plans**: 2/2. Code was already on main. EX-03 executed 2026-10-15 after the owner answered "1": both PALs updated in place, 48 documents ready, both checks exit 0. See `aimee-45-02-SUMMARY.md`

### Phase 46: Floating generative build-plan board

**Goal**: While a visitor and Ming discuss a catalogue build plan, the joined video stage shows that plan as a floating board on Ming's right by default, or on her left, or on both sides, and the video, captions and call controls stay usable
**Type**: Code. Added 2026-10-15 from the owner's request for a floating generative whiteboard on the meeting video. No live provider write
**Depends on**: Nothing in this milestone (builds on the shipped scene model, whiteboard and in-video columns)
**Requirements**: BOARD-01, BOARD-02, BOARD-03, BOARD-04
**Success Criteria** (what must be TRUE):
  1. On join the board is visible on the right of Ming in a quiet listening state until a catalogue plan or a stored beat exists, and a control can hide it without changing mute, camera or leave
  2. The same control places that one plan on the left, the right, or both sides. Both sides show structure on the left and decisions, questions and emphasis on the right
  3. Every visible string comes from the catalogue scene or a draft-card beat that already passed the banned-content guard. The model may name allowlisted ids only. Pins and dismissals survive the next emphasis update
  4. A narrow stage, a shared slide or a missing Ming tile docks or collapses the board and says so in text. The board is DOM over the stage, not part of the visitor camera
  5. Tests cover unknown ids, pin and dismiss preservation, layout fallback, and a cross-plan scene being ignored. No new dependency and no PAL prompt edit

**Plans**: 2/2 done. Pure board model and layout solver, then the joined-stage board. Browser harness on 2026-10-15: right, left, both, hide (mute and leave stay), narrow dock, shared-stage dock. No live Tavus call.

## Progress

**Execution Order:**
Code phases 34, 35 and 36 (any order) → 37 (gate) → 38 and 39 (live provisioning and SMS) → 40, 41 and 42 (one live QA session). Phase 43 (scroll snapping removal) is independent code: it can run at any point and lands and deploys before the live QA session. Phase 44 (wording) is independent code plus one re-provisioning run: it lands, is deployed and is re-provisioned before the live QA session so the owner grades the final wording. Phase 46 (floating build-plan board) is independent code and can land before the live QA session

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 34. In-Room Presentation Cues and Speech Guard | v2.2 | 4/4 summarized | Current gaps_found; software proof recorded, formal review/security/QA pending | Historical code 2026-10-13; no new phase completion |
| 35. Hindsight Call Memory Writer | v2.2 | 2/2 | Complete    | 2026-10-13 |
| 36. Booking Link Privacy and SMS Double Opt-in | v2.2 | 3/3 | Complete    | 2026-10-13 |
| 37. Voice Consent Payload and Pre-Provisioning Gate | v2.2 | 2/2 | Complete    | 2026-10-13 |
| 37.1. Memory Identity Verification (INSERTED) | v2.2 | 3/3 | Complete    | 2026-10-13 |
| 38. PAL Re-provisioning and Knowledge Base | v2.2 | 3/3 | Human-needed: criterion 5 spoken wording on phase 40 call | - |
| 39. Production SMS Enablement | v2.2 | plans present (CONTEXT/PLAN/SUMMARY in dir) | Owner-live: credentials + real phone | - |
| 40. Live Intro Call and Email Round Trip | v2.2 | plans present (CONTEXT/PLAN/SUMMARY in dir) | Owner-live: reserved Tavus allocation | - |
| 41. Real-Device and Glass Sign-off | v2.2 | plans present (CONTEXT/PLAN/SUMMARY in dir) | Owner-live: real devices, glass sign-off | - |
| 42. Opt-out, Quiet Hours, Newsletter and Verification Closeout | v2.2 | plans present (CONTEXT/PLAN/SUMMARY in dir) | Owner-live: real phone, Supabase ACTIVE | - |
| 43. Remove Desktop Scroll Snapping | v2.2 | 1/1 | Complete | 2026-10-14 |
| 44. Just Ming: Drop the Repeated SI Host Phrasing | v2.2 | 6/6 | Operator done (human_needed: live call, D-14) | - |
| 45. Product Example Build Plans | v2.2 | 2/2 | Operator EX-03 done 2026-10-15; live QA + greeting grade human-needed | - |
| 46. Floating generative build-plan board | v2.2 | 2/2 | Complete (code; no live Tavus call) | 2026-10-15 |
| 47. News Stage Parity | v2.2 | 1/1 | Human-needed: NST-04, NST-05, SC6 flake classification | - |
| 48. Case Study Engine Stage | v2.2 | 1/1 | Complete | 2026-10-26 |
| 49. Case Study Reading Layout | v2.2 | 1/1 | Complete | 2026-10-26 |
| 50. SEO/AEO for News, Blog and Case Studies | v2.2 | 1/1 | Complete | 2026-10-26 |
| 51. USSR Stack Product Pages | v2.2 | 1/1 | gaps_found: owner items 1-5 | - |
| 52. Mobile Legibility and Fit | v2.2 | 1/1 | Human-needed: owner decisions P5, 2, 3, 4, P6 | - |
| 53. Auth Foundations and Test Harness | v2.2 | 2/2 | Human-needed: device, dashboard and provider checks | - |
| 54. Google and X Sign-in on Mobile | v2.2 | 1/1 | Human-needed: Gmail and X on a real phone | - |
| 55. Wallet Sign-in on Mobile | v2.2 | 1/1 | Human-needed: Reown project and wallet relay checks | - |
| 56. Text Sign-in Readiness | v2.2 | 1/1 | Human-needed: Turnstile and provider checks | - |
| 57. Auth Integration, Identity and Documentation | v2.2 | 2/2 | Human-needed: AID-07, device and dashboard checks | - |
| 58. Content Engine Reading Rhythm and Listing Windows | v2.2 | 1/1 | Complete | 2026-11-16 |

### Phase 47: News Stage Parity

**Goal**: /news and /news/[slug] match the Blog stages in rig identity, content binding, motion and size, text clearance, click ping and cards
**Type**: Code. Added 2026-10-18 from the owner's complaint about the news stages. No Tavus, PAL, Convex or env write
**Depends on**: Nothing (independent of 38-46)
**Requirements**: NST-01, NST-02, NST-03, NST-04, NST-05, NST-06, NST-07, NST-08
**Success Criteria** (what must be TRUE):
  1. /news/[slug] shows its own rig (the Edition Stack, redesigned as the Rotary Press in phase 63), distinct from every other rig, and /news keeps its wire rig (the Newswire Tower, now the Newswire Ground Station)
  2. Both news pages bind content through scene keys and labels like the blog: lead desk lit, per-desk counts, section labels up to 16, and a fallback to the plain scene for unknown values
  3. The geometry test shows zero text intrusion for every non-hero news chapter at 1280x800, 1366x768, 1440x900 and 1920x1080, and the hero and 1024x768 at or under the blog reference
  4. Every news formation uses the landing pair (LANDING_ORBIT {4, 1} for the hero orbit, LANDING_BODY {16, 0.96} for the body; BODY_SCALE removed, owner decision 2026-11-07), centred, with no frac wrap and at most 45 degrees per keyframe, and book and library keep their values
  5. A click on either news stage shows the ping on the plinth deck or the stack base, and other rigs ping exactly as before; the case-study rig pings on the floor (owner decisions q1 and q6, 2026-11-01)
  6. News cards carry the product-card classes, only post and end are dark on the article, and tsc, lint, vitest, the Playwright e2e suite and the keyless build pass

**Plans**: 1/1 plans complete
- [x] aimee-47-01: News stages, cards and guards

### Phase 48: Case Study Engine Stage

**Goal**: The case study stage is a Case Study Engine in the landing engine's family, and its cubes move on every beat instead of sitting in one formation
**Type**: Code. Added 2026-10-26 from the owner's request: "our Case Study pages 3D objects need to be more like a Case Study engine like our Landing Page and our cubes need more dynamic movements". No Tavus, PAL, Convex or env write
**Depends on**: Nothing (independent of 38-47)
**Requirements**: CSE-01, CSE-02, CSE-03, CSE-04, CSE-05
**Success Criteria** (what must be TRUE):
  1. The case study stage builds a core column, counter-rotating rotors, rising pylons, a crown and label bays from the shared landing part builders, larger on screen than the old plinth and in each study's accent
  2. The 27 cubes change formation on every beat along arcs, each study's motif selects its own choreography, they keep drifting while the page is idle, and a reduced-motion visitor sees a complete still frame
  3. `lib/case-study-stage.ts` is the one scene contract, and every key it can emit resolves to a defined state that is not the hero state
  4. The geometry test shows zero text intrusion for every non-hero beat at 1280x800, 1366x768, 1440x900 and 1920x1080, the hero is never worse than the blog reference, and at 390x844 the object lies inside the stage band
  5. Click ping, WebGL fallback, DPR cap, off-screen pause and dispose behave exactly as before, and tsc, lint, vitest, the Playwright stage spec and the keyless build pass

**Plans**: 0/1 plans complete
- [x] aimee-48-01: Case study engine rig, choreography, scene contract and guards

### Phase 49: Case Study Reading Layout

**Goal**: Case study pages are spaced out like the blog, so the 3D object is visible between paragraphs on desktop and on a phone
**Type**: Code. Added 2026-10-26 from the owner's request: "Our Case Study pages need to be more spaced out like our blog pages so we can see the 3D object here and there between paragraphs"
**Depends on**: Phase 48 (the scene contract and engine). The splitter in `lib/case-study-reading.ts` is independent
**Requirements**: CSL-01, CSL-02, CSL-03, CSL-04, CSL-05
**Success Criteria** (what must be TRUE):
  1. Each section is split at block boundaries into shorter cards without ever splitting a list, table, code block or quote, with a breather window between cards
  2. The page rhythm matches the blog's measure, card padding and gaps, and the page is longer than before at the same viewport
  3. In every breather the 3D object is unobstructed at 1440x900 and 390x844, breather heights are reserved so layout shift stays at or under 0.1, and cards never cover the object on desktop
  4. Table-of-contents anchors, the single h1, heading order, FAQ, sources, related studies and the PDF link keep working, ids stay unique and every card reveals its text
  5. Vitest covers the splitter and planner, a Playwright gate covers the layout at 5 widths, and tsc, lint, vitest and the keyless build pass

**Plans**: 0/1 plans complete
- [x] aimee-49-01: Reading beats, breathers, page layout and guards

### Phase 50: SEO/AEO for News, Blog and Case Studies

**Goal**: Every News story, Blog article and Case Study is optimised for search and for answer engines through shared template and helper code, so new content inherits it
**Type**: Code. Added 2026-10-26 from the owner's request to optimise those pages for SEO/AEO. Driven by a measured baseline audit of 55 URLs (Lighthouse SEO and accessibility were already 100)
**Depends on**: Nothing (the case study page wiring lands with phase 49)
**Requirements**: SEO-01, SEO-02, SEO-03, SEO-04, SEO-05, SEO-06, SEO-07
**Success Criteria** (what must be TRUE):
  1. All 39 news stories have a title of at most 60 characters and a description of 120 to 160 characters, derived or validated, and the visible headline is unchanged
  2. News, blog and case study pages show a visible breadcrumb that equals their BreadcrumbList data
  3. News, blog and case study JSON-LD come from one article node builder with wordCount, timeRequired, articleSection, speakable, citation where sources exist, and derived mentions of the site's tools
  4. /llms.txt is a concise index and /llms-full.txt carries every FAQ answer including each news story's, the case study feed and its image exist, and sitemap and feed hygiene gaps are closed
  5. Acceptance tests iterate every published page, and a before and after crawl plus Lighthouse run is recorded in the phase summary

**Plans**: 0/1 plans complete
- [x] aimee-50-01: Article SEO core, answer-engine endpoints and acceptance tests

### Phase 51: USSR Stack Product Pages

**Goal**: Ultrathink, Agent Substrate, Agent Swarm and Realm (the USSR stack) each have an accurate page with correct GitHub URLs read from one source
**Type**: Code. Added 2026-10-26 from the owner's request for additional and updated pages with correct GitHub URLs. No repository visibility change and no Tavus re-provision
**Depends on**: Nothing
**Requirements**: PRD-01, PRD-02, PRD-03, PRD-04, PRD-05
**Success Criteria** (what must be TRUE):
  1. `lib/repos.ts` is the only place a repository URL, visibility, licence, version or agent count is written, and a private repository can never produce a link
  2. The Ultrathink, Agent Swarm and Omega Prime pages link the renamed repositories and state only verified claims, including Agent Swarm's 30 agents
  3. The Agent Substrate page links no GitHub URL, says the repository is private with access by request, and drops the unverified sandbox claims
  4. /tools/realm exists with sourced facts and its honest pre-release caveats, its own rig, a Toolbench station, structured data, a sitemap entry and a docs entry
  5. Build plans, the deck, Ming's knowledge docs and the blog carry the corrected URLs and counts, and tsc, lint, vitest and the keyless build pass

**Plans**: 0/1 plans complete
- [x] aimee-51-01: Repo registry, tool pages, Realm, copy sweep

### Phase 52: Mobile Legibility and Fit

**Goal**: Card text is readable on white, bubbles stay inside their cards, and every page fits every screen size
**Type**: Code. Added 2026-10-26 from the owner's request: "Some of the writing in the cards are too light against white. Also on mobile some of the longer bubbles stretch outside of the cards"
**Depends on**: Phases 48, 49 and 51 for the final audit. The token and component fixes are independent
**Requirements**: MOB-01, MOB-02, MOB-03, MOB-04
**Success Criteria** (what must be TRUE):
  1. Every audited text on cards meets WCAG AA (4.5:1, or 3:1 for large text) at 320 to 1920px
  2. No chip, tag, badge or bubble extends outside its card and no page scrolls sideways at any width from 320px to 1920px or at 200% text size
  3. Interactive targets are at least 44px at 768px and below
  4. The audit harness reports zero defects on the final build and a Playwright spec guards overflow, and tsc, lint, vitest and the keyless build pass

**Plans**: 0/1 plans complete
- [x] aimee-52-01: Contrast and overflow fixes, audit harness and e2e guard

### Phase 53: Auth Foundations and Test Harness

**Goal**: Every sign-in method shares one typed contract (flow phases, error codes, messages, environment detection, persisted flow state, redacted logging, availability), the login screen is split into per-method components, and a hermetic Playwright harness proves behaviour on phone-sized viewports
**Type**: Code. Added 2026-10-28 from the owner's request that Google, X, wallet and text sign-in work on a fairly old mobile phone. Local only: no hosted Supabase, Vercel or Convex write
**Depends on**: Nothing (the merge of the 3D work into main is done: origin/main 914669a)
**Requirements**: AUF-01, AUF-02, AUF-03, AUF-04, AUF-05, AUF-06
**Success Criteria** (what must be TRUE):
  1. One exhaustive error-code union carries a message and next action per code, and normalizers map Supabase errors, callback parameters and wallet provider errors to it
  2. In-app browsers are detected with real user-agent strings and unknown agents fail open
  3. Pending flow state is validated, short-lived, free of secrets and cleared when expired
  4. Auth events are logged redacted on the server and accepted from the client through a schema-validated endpoint
  5. The login screen is split without changing behaviour, and a hermetic Playwright harness covers the five methods at desktop and 390x844 against a fake Supabase; tsc, lint, vitest and the keyless build pass

**Plans**: 2/2 plans complete
- [x] aimee-53-01: Core contracts, availability model and login screen split
- [x] aimee-53-02: Hermetic e2e harness with a fake Supabase and baseline login specs

### Phase 54: Google and X Sign-in on Mobile

**Goal**: Google and X sign in through a same-tab, server-started PKCE redirect that works without client JavaScript, never involves email, survives app switching with clear recovery and explains every failure
**Type**: Code. Root causes are hypotheses until the owner's phone is tested (see the CONTEXT); no hosted dashboard change is made by the code
**Depends on**: Phase 53
**Requirements**: AOA-01, AOA-02, AOA-03, AOA-04, AOA-05, AOA-06
**Success Criteria** (what must be TRUE):
  1. /auth/start/google and /auth/start/x start OAuth on the server with PKCE and the keys are same-tab links to them
  2. The callback maps every provider and Supabase error parameter to a code with a message and next action
  3. In-app browsers see an Open in your browser notice instead of a blocked redirect
  4. The Google path has no email code path, and an X account without an email signs in
  5. Vitest and Playwright at 390x844 prove the first request is the Google authorize request and that cancel, deny, interrupted and in-app returns end clearly

**Plans**: 1/1 plans complete
- [x] aimee-54-01: Server-started OAuth, callback hardening, in-app notice and X handling

### Phase 55: Wallet Sign-in on Mobile

**Goal**: Ethereum and Solana sign-in works on phones through open-in-wallet links, injected and in-wallet providers and a lazy WalletConnect catch-all, with a curated accessible picker and the login saved in Supabase
**Type**: Code. The relay needs a Reown project id the owner creates; until set the catch-all is hidden
**Depends on**: Phase 53
**Requirements**: AWL-01, AWL-02, AWL-03, AWL-04, AWL-05, AWL-06, AWL-07, AWL-08
**Success Criteria** (what must be TRUE):
  1. The curated registry builds open-in-wallet links from the canonical origin and lists excluded wallets with reasons
  2. Injected, in-wallet and relay paths sign a message only, through Supabase signInWithWeb3, for both chains
  3. The picker shows distinct states and errors, resumes after a reload and is operable by keyboard and screen reader at 320 px
  4. No wallet code is in the initial /login bundle, and every dependency is justified and audited

**Plans**: 1/1 plans complete
- [x] aimee-55-01: Wallet registry, detection, picker, lazy relay and tests

### Phase 56: Text Sign-in Readiness

**Goal**: Text me a code is built, safe against abuse and honest about cost: disabled with an explanation until configured, with a sign-in code sender apart from the meeting-text number and a dated decision record for free and branded SMS
**Type**: Code. No provider is wired and nothing is spent; real delivery stays a recorded gap until the owner chooses a provider and supplies credentials
**Depends on**: Phase 53
**Requirements**: ASM-01, ASM-02, ASM-03, ASM-04, ASM-05, ASM-06
**Success Criteria** (what must be TRUE):
  1. The phone and code flow meets the mobile ergonomics bar (16 px, one-time-code autofill, cooldown, expiry, masking)
  2. Supabase phone errors map to distinct messages and the unconfigured state is explained
  3. The hook uses a separate sender setting, enforces the country allow-list and never logs a code or full number
  4. The decision record is dated, sourced and honest, and tests cover the flow at 390x844

**Plans**: 1/1 plans complete
- [x] aimee-56-01: Phone and code flow, sender separation, abuse controls and decision record

### Phase 57: Auth Integration, Identity and Documentation

**Goal**: One coherent login screen across all methods with idempotent member creation, documented Convex compatibility, a read-only auth doctor, rewritten setup documentation and a cross-method regression sweep
**Type**: Code. Convex stays server-side and unchanged; Supabase stays the identity of record
**Depends on**: Phases 54, 55 and 56
**Requirements**: AID-01, AID-02, AID-03, AID-04, AID-05, AID-06, AID-07
**Success Criteria** (what must be TRUE):
  1. The login screen is wired, accessible and measured, with login-route bundle sizes recorded
  2. ensureMember is idempotent and every method yields a labelled member
  3. Convex compatibility is documented and the auth doctor reports each method's live state with names only
  4. AUTH-SETUP.md and docs/auth match reality, and the regression matrix and existing suites pass; tsc, lint, vitest and the keyless build pass with device and dashboard items listed as gaps

**Plans**: 2/2 plans complete
- [x] aimee-57-01: Login wiring, identity hardening and bundle measurement
- [x] aimee-57-02: Documentation, auth doctor and cross-method regression sweep

### Phase 58: Content Engine Reading Rhythm and Listing Windows

**Goal**: Blog, Guides, News and Case Studies, listings and articles, read like Tools, Services and Products (card, stage-only gap, card, with the reveal.ts fade), every card moves the stage like the landing page, the content objects and cubes are landing-sized, and listings show 3x3 windows on desktop and one card per window on a phone with infinite scroll
**Type**: Code. Added 2026-11-16 from the owner's request (ultrathink graph ut-7e4829efb4-5fbd06f0, SPE-32307..SPE-32313). No Tavus, PAL, Convex or env write
**Requirements**: CRR-01, CRR-02, CRR-03, CRR-04, CRR-05, CRR-06
**Depends on:** Nothing (independent of 34-57)
**Success Criteria** (what must be TRUE):
  1. Every blog, news and guides article chapter after the hero has a scene different from its predecessor, and each resolves to a defined rig state
  2. On a 390x844 phone every spine page uses the Tools rhythm: no reading-window mask, cards at the foot of 110vh steps, stage visible between cards
  3. Content rigs draw cubes at scale 1 and measure at least the landing engine's footprint at 1440x900 without text intrusion (case-study article excepted at 0.85, intrusion gate wins)
  4. Listings render 9-card windows separated by breathers with a scene per card, one fade (reveal.ts), and infinite scroll appends windows the stage follows
  5. Tools, Services, Products and the landing page are unchanged; tsc, lint, vitest and the targeted Playwright specs pass
**Plans:** 1/1 plans complete

Plans:
- [x] aimee-58-01: Reading beats, listing windows, spine relayout and landing-size stages

### Phase 59: USSR Stack Rename: Substrate and Swarm

**Goal:** Swarm and Substrate are the product names across the whole site, links and URLs included, with permanent redirects from the old slugs
**Requirements**: SPE-32674
**Depends on:** Phase 58
**Plans:** 1/1 plans complete

Plans:
- [x] aimee-59-01: USSR Stack rename (Substrate and Swarm)

### Phase 60: Content Card Redesign for 3x3 Windows

**Goal:** Listing cards fit 3x3 windows: aligned rows, clamped title and excerpt, single link, focus ring, equal heights from 900px to 1920px
**Requirements**: SPE-32672
**Depends on:** Phase 59
**Plans:** 1/1 plans complete

Plans:
- [x] aimee-60-01: Content card redesign for 3x3 windows

### Phase 61: Cinematic Content Engine Stages

**Goal:** The six content rigs (library, wire, catalogue, book, paper, casestudy) are as tall as the landing engine and move their cubes at least as much
**Requirements**: SPE-32671
**Depends on:** Phase 60
**Plans:** 1/1 plans complete

Plans:
- [x] aimee-61-01: Cinematic content engine stages

### Phase 62: Full-Site Visual Audit and Fixes

**Goal:** Every route is audited at phone, tablet, laptop and large-desktop sizes in Chromium and WebKit, scrolled end to end, and every blocker and major defect is fixed at its root component
**Requirements**: SPE-32673, SPE-33572
**Depends on:** Phase 61
**Plans:** 1/1 plans complete

Plans:
- [x] aimee-62-01: Visual audit harness, baseline, fixes and re-verification

### Phase 63: Content Rig Redesign

**Goal:** The six content rigs are redesigned from scratch to the owner's standard set by the landing, Tools, Services and Products stages
**Requirements**: SPE-33570, SPE-33569
**Depends on:** Phase 62 merge
**Plans:** 1/1 plans complete

Plans:
- [x] aimee-63-01: Content rig redesign

## v2.2 Planning Decomposition (2026-11-10 internal pass)

Current first decomposition of phases 34-57 per GoT: discovered via gsd-tools roadmap analyze (34 first roadmap_complete=false), read skills/workflows, discussed with enterprise quality best practices (error handling, modularity, testing, docs, security, maintainability) embedded in CONTEXT/PLAN/SUMMARY generation. Updated STATE/ROADMAP after. gsd-tools queries only for discovery. No src edits. Human deferred phases (34 refresh, 38-42 live etc) not marked. Full list in .planning/v2.2-decomposition-actions.md . Sequence repeats for archived after current complete. End-of-pass ls/head validation performed.

**Status note:** No change to checkboxes or completion (per q3 and lessons). Planning artifacts verified for quality elevation. 

**Thorough completion (agent pass, 2026-11-10):** gsd-tools roadmap analyze --raw confirmed 16 incomplete phases [34,38,39,40,41,42,44,45,47,51,52,53,54,55,56,57] (34 first); state reconciled w/ current 39. Skills read: gsd-discuss/plan/execute-phase + workflows. Discuss-plan-execute cycle planned w/ enterprise best practices (EH: typed/retry; mod: contracts; test: gates/cov; doc: artifacts; sec: ASVS/consent; maint: patterns) embedded. CONTEXT/PLAN/SUMMARY generation/verify per phase (internal planning). Post each: STATE/ROADMAP/decomp-actions updated (this note). Current first then archived audit (human deferred stay unpassed per lessons/q3). gsd queries only. No src edits (internal .planning/ refactoring only). Notion: https://app.notion.com/p/414bc1a0c7ae819d8143dd3b5f860510?pvs=204 . End: ls .planning/ ; head -20 ROADMAP/STATE run + validation. Status/checkboxes unchanged.

**Verified autonomous action list (exact, ready for coding agent exec):** 
1. Discover from ROADMAP (gsd + read) → current-first seq.
2. For each (34 first): discuss (skills+best-practices), gen CONTEXT/PLAN/SUMMARY, exec (query), update STATE/ROADMAP.
3. Repeat for archived incompletes w/o marking.
4. Audit milestone.
5. Run required ls/head; yield list.

Planning decomp pass complete. Quality elevation via planning artifacts. [thorough 2026-11-10]
