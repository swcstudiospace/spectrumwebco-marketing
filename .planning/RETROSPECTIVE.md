# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v2.3 — Code Quality SOTA

**Shipped:** 2026-12-20 (all seven phase PRs merged 2026-12-19 UTC; override closeout for 26 legacy archived-v2.2 audit items)
**Phases:** 7 (64-70) | **Plans:** 7 (one merged PR per phase; phase 69 used two PRs)

### What Was Built
- Phase 64: restored the ESLint CI gate, cleared all 20 rslint warnings, added `npm run typecheck` and `noImplicitReturns`.
- Phase 65: org security-standard caller with base-trusted dependency audit gate (`scripts/audit-gate.mjs` + `docs/security/audit-exceptions.json`), anchored gitleaks allowlist, CodeQL, dependabot, CODEOWNERS, SECURITY.md and public security.txt, plus advisory lockfile fixes.
- Phase 66: report-only istanbul coverage, hermetic route tests for `/ming/kb/[slug]` and `/news/feed.json`, and the nightly Playwright e2e workflow with browser caching.
- Phase 67: case-study PDF rendering memoized once per instance with failure eviction.
- Phase 68: enforced object/base CSP, report-only allowlist, bounded CSP report collector, raw-HTML escaping in rendered markdown.
- Phase 69: `@/` imports in lib/auth, README/untracked swarm-state cleanup, root error boundaries and shared `pad` helper.
- Phase 70: non-blocking `build:rsbuild` parity CI step while Next.js remains the production build.
- Supporting: PR #305 enabled the five-bot Muse Review gate (explicit owner exception at 4/5); PR #304 recorded the v2.3 planning baseline.

### What Worked
- The org reusable security-standard workflow gave audit, gitleaks and CodeQL with pinned actions and a fork-safe split once the base trusted inputs were wired.
- Fetching the base-branch gate script/exceptions/pin-lockfile and auditing the PR checkout let a PR neither waive its own advisory nor rely on a forged pin version.
- PR-first execution with one small, focused PR per phase kept reviews, CI and rollbacks independent; the final main CI and Security runs are green.
- Real test fixtures and local gitleaks verification (28 unique reviewed finding lines) caught false allowlist assumptions before merge.

### What Was Inefficient
- Anthropic credits were exhausted mid-rollout; the review hierarchy fell to the DeepSeek leg and a temporary repo variable (`ULTRATHINK_DEEPSEEK_REVIEW_MODEL=deepseek-chat`) was needed to make reviews return JSON. Muse quota reset and provider flakiness caused retries and one transient non-JSON failure.
- `muse:no-fix` + manual fixes replaced the auto-fix loop, but review iteration on complex gate code (package/version scoping, URL ids, stale exceptions) took many rounds before reaching 5/5.
- v2.3 began without per-phase GSD directories or a v2.3 REQUIREMENTS.md, so requirements, audit and phase archiving had to be reconstructed at closure; active REQUIREMENTS.md still held v2.2 content.
- 26 legacy archived-v2.2 audit items required acknowledgment during the v2.3 close, and the pre-existing v2.2 phase directories still needed cleanup.

### Patterns Established
- Land shared gate helpers before the workflow PR that depends on them, so the gate runs from the base branch fail-closed.
- Keep security allowlists anchored to exact reviewed secrets and pair them with a fixture-backed test; pin exception versions and fail closed on stale or unpinned entries.
- Keep the review gate operational when one provider is unavailable: the hierarchy's fallback leg with a non-reasoning JSON model kept 5/5 verdicts flowing.
- Record requirements and audit evidence at close when a milestone runs PR-first; archive phase directories for every completed milestone, including split milestones.
- Keep deliberately-left scope explicit in ROADMAP and PR bodies so the next milestone can pick it up.

### Key Lessons
1. Provider quota/credit exhaustion is a first-class release risk; verify every fallback leg and model returns the expected JSON schema before relying on the gate.
2. Fail-closed security gates are only as good as their data flow: exact allowlists, base-trusted exceptions and an install check caught real bypasses.
3. Do not leave a previous milestone's requirements file active; replace it or archive it before closing the next milestone.
4. GSD bookkeeping (phase dirs, REQUIREMENTS, audit) is cheaper during execution than reconstructing it at close.

### Cost Observations
- Model mix: not recorded (Muse quota exhausted; Claude credits exhausted; DeepSeek `deepseek-chat` served final reviews; orchestrator executed closure)
- Sessions: not recorded
- Notable: many review rounds on the security gate; owner manual verification + issue #308 tracked the five-bot review hardening follow-up.

---

## Milestone: v2.1 — Immersive Call Experience

**Shipped:** 2026-10-12 (override closeout; four phases carry acknowledged live-check deferrals)
**Phases:** 8 (22-29) | **Plans:** 22 | **Sessions:** not recorded

### What Was Built
- One `/meeting/<cardToken>` link contract and one Build Plan scene model feeding the room, the PDF, the emails and the owner recap.
- A reactive GenUI whiteboard, branded stage, floating deck and call agenda, with allowlist-only AI scene selection and a catalogue fallback.
- A Build Plan PDF auto-sent once to the attendee with a blind copy to Ove, a plan link text, a branded invitation and SMS join flow.
- A real-browser visual QA harness and a docs and knowledge base upgrade.
- Phase 29, from the milestone audit: STOP recorded through a signed provider webhook, the provider's opt-out token on consent texts, per-booking SMS opt-in, plan-switch and recap fixes, knowledge base venue corrections with guards.

### What Worked
- Running the milestone audit across phases found defects that every per-phase verification had passed: STOP was never recorded, a plan switch kept another plan's confirmation, the recap ignored the confirmation, the knowledge base still said Google Meet.
- Independent gates caught what the authors missed: a plan checker (three rounds), a code review (one blocker), a security audit (a leak the executor had declared "no hazard") and the Greptile rounds on the PR.
- Disjoint file ownership per plan with dependent waves for any shared interface kept parallel executors from breaking each other in one working tree.
- Guard tests that scan the repository (venue phrases in docs, deck text against the catalogue, PDF structure, environment names) turn a one-off cleanup into a lasting check.

### What Was Inefficient
- The provider's documentation was read after wave 1. It offered an `{optout}` token and signed webhooks, so the first SMS design (a configured opt-out line, a URL secret) was built and then replaced by plan 29-08.
- Wave 1 had two plans change an interface and its callers in parallel; the planner had to be sent back to sequence them.
- `phase.complete` rewrote STATE.md to "ready to plan phase 3", and `milestone complete` to "awaiting next milestone"; both had to be corrected by hand because another milestone stayed open.
- Blanking secrets in `.env.example` also blanked three non-secret defaults, which shadowed `??` fallbacks once copied (found by Greptile).

### Patterns Established
- Read the external provider's primary documentation before locking an integration decision.
- Treat an executor's "no hazard" as a claim to test, not as evidence; the security audit is the check.
- Keep non-secret defaults in `.env.example`, and read environment values with `?.trim() || default`.
- A completion that must leave another milestone open: acknowledge only that milestone's open items, keep its phase directories in place and trim (do not delete) the shared requirements file.

### Key Lessons
1. A milestone audit is worth running even when every phase verification passed; cross-phase wiring and claims in docs are where the defects hide.
2. Consent logic must be checked as a whole path (stored consent, this booking's opt-in, STOP, quiet hours, budget, claim) rather than gate by gate.
3. Secrets-only templates need an allowlist of non-secret values and tolerant readers, or the template quietly changes behaviour.

### Cost Observations
- Model mix: not recorded
- Sessions: not recorded
- Notable: the code review, security audit and plan checks together took far less time than the defects they caught would have cost after production.

---

## Milestone: v2.0 — All-in Embedded Room

**Shipped:** 2026-10-13 (override closeout after "Fix the debt, then close"; nine phases carry acknowledged live-check deferrals and phase 15's human room call is still open)
**Phases:** 19 (1-15, 30-33) | **Plans:** 25 | **Sessions:** not recorded

### What Was Built
- A RAG knowledge base served at `/ming/kb`, a provisioning script that briefs Ming as a Solutions Architect, and the candidate architecture and first slice carried into the recap (phases 1-5).
- Seven mid-call tools and a token-addressed draft card, five allowlisted sample build plans with chapter decks and practice transcripts, and a consented audio-only follow-up room (phases 6-8).
- A create-from-script PAL with a read-only `--check`, the Ming Chen persona and knowledge base, the aimee-to-ming rename, the enterprise PAL configuration, the pipeline wiring and honest visitor copy (phases 9-14); the 2026-10-10 cutover put the new PALs live, with the human room call deferred (phase 15).
- SI wording across the site, the whole room inside Ming's video on frosted glass, and a 3D stage that stays at full pixel density (phases 30-32, PR #28, live on production).
- Phase 33 closed all 17 code-level debt items from the 2026-10-12 audit: one paid Tavus conversation per meeting, scene-keyed generated scenes, a voice recap with the analysis, visitor-scoped Hindsight recall, self-cleaning draft mutations, the in-video prompt with no conferencing identity and a precise `--check` (PR #29).

### What Worked
- The owner's "Fix the debt, then close" turned the audit's 17 carried items into one phase with its own gates: 13/13 code-level criteria, security 18/18 closed, Nyquist 17/17, before the milestone closed.
- Re-auditing after the debt phase found four more residuals (W-A to W-D), fixed in PR #29; integration moved from 67/74 to 74/74, with phase 33's 18 new cross-phase points 18/18.
- Greptile found real P1s after the internal review: timed-out Tavus creates now reconcile before creating, the owner recap counts every rendered card field, a truncated knowledge document was restored, and the setup guide was scoped.
- Reproducing on the live site before changing (phase 32 measured the canvas ratio falling from 2.0 to 1.0) gave the fix a hard acceptance number.
- Holding the reserved Tavus allocation kept every live check deferred rather than spent on tests, while code-level work kept moving.

### What Was Inefficient
- Edits that replaced a line instead of inserting one broke files about six times (phase 31's summaries record two of them: `meta`/`strong`/`badge` consts and a `sharing` declaration clobbered by range edits).
- The read tool's display ellipsis leaked into a served knowledge document.
- A gate that checked for failures but not the exact harness cell count passed silently when a cell dropped.
- Cross-cutting fixes cascaded verification staleness: phases 1, 2, 7, 14, 30 and 31 had to be re-verified after phase 33 and again after the PR #29 review fixes.
- The phases deferred on 2026-10-10 (3-6, 8-10, 15) left reports that never name their requirement ids, so 22 ids read as orphaned; older SUMMARY files predate `requirements-completed`, so 35 ids read as partial on metadata only.

### Patterns Established
- Insert rather than replace: anchor an edit on a gap, read the raw bytes of every region before and after editing, and never write back the display form of a file.
- Gates assert exact harness cell counts (sweep 72, resize 11, keyboard 12, cue proof 5), not only zero failures.
- A non-idempotent provider create carries a marker and reconciles by it after a timeout, keeping the lease, instead of relying on the timeout alone.
- A Convex schema field removal is checked against stored documents before it ships.
- After a cross-cutting fix, re-verify every phase whose covered files changed before the audit reads them.
- Run Greptile after the internal code review and security audit, not instead of them.

### Key Lessons
1. Line-replacing edits are the most common way a file breaks; insert at a gap and re-read the raw region after every edit.
2. A tool's display form (ellipses, line prefixes) is not file content; anything copied from it can ship to visitors.
3. A gate without an exact expected count cannot tell a dropped cell from a pass.
4. A fix that crosses phases makes earlier verifications stale; plan the re-verification as part of the fix.
5. Non-idempotent provider creates need reconcile-by-marker, not just a timeout.
6. Removing a Convex schema field is safe only once stored documents are checked for it.
7. External review still finds real P1s after a clean internal review; budget a round for it before merging.

### Cost Observations
- Model mix: not recorded
- Sessions: not recorded
- Notable: no Tavus allocation was spent on verification; every live check is carried into Live launch as one scheduled session.

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v2.3 | not recorded | 7 | PR-first phase delivery with five-bot review gate; requirements/audit recorded at close; base-trusted audit gate |
| v2.1 | not recorded | 8 | Added a milestone-level integration audit and a gap-closure phase before closing |
| v2.0 | not recorded | 19 | Fixed the audit's code-level debt in a dedicated phase, then re-audited and re-verified the stale phases before an override closeout |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v2.3 | main CI green on f08086a | report-only istanbul (no thresholds) | no new runtime deps; lockfile advisory fixes only |
| v2.1 | 1,039 passing (75 files) | not measured | all additions dependency-free |
| v2.0 | 1,163 passing (78 files) | not measured | phases 30-33 added no dependency |

### Top Lessons (Verified Across Milestones)

1. Independent review gates find different defects than the authors' own tests (v2.1: plan checker, code review, security audit, Greptile each found something the others missed; v2.0: Greptile found real P1s after the internal review, and the re-audit found four residuals after phase 33's own verification passed).
2. A milestone audit belongs before every close, and again after any fix it triggers (v2.1: phase 29 from the audit; v2.0: phase 33, then a re-audit and re-verification of the stale phases).
