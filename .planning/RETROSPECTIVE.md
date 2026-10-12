# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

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

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v2.1 | not recorded | 8 | Added a milestone-level integration audit and a gap-closure phase before closing |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v2.1 | 1,039 passing (75 files) | not measured | all additions dependency-free |

### Top Lessons (Verified Across Milestones)

1. Independent review gates find different defects than the authors' own tests (v2.1: plan checker, code review, security audit, Greptile each found something the others missed).
