# Phase 26: Ming Documentation and Knowledge Base Upgrade - Context

**Gathered:** 2026-10-11
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

Operator and public documentation plus Ming's knowledge documents describe exactly what shipped in phases 22-25, with stale Meet and delivery wording removed, ready for a later authorised publish and provider recrawl. No changes to product code, routes, Convex functions, emails, SMS logic, the PAL script or the PDF renderer (phases 22-25 own those); documentation and the six static chapter PDFs only. No Tavus conversation, booking submission, live email/SMS, provider write, `scripts/tavus-pal.mjs` invocation in any mode, or deployment in any task.
</domain>

<decisions>
## Implementation Decisions

### Fixed contracts (do not change names; verify against merged code)

- Link shape: `cardPath()` in convex/lib/draft.ts returns `/meeting/<token>` after Phase 22 (currently `/meetings/<token>`); `app/meeting/[token]/page.tsx` re-exports `app/meetings/[token]/page.tsx`, so both paths render the same page. Every doc writes `/meeting/<token>`.
- Dispatch truth (lib/mailers.tsx `mailMeeting`): a booking with a valid `cardUrl` sends `MeetingInvite` (subject `You're invited: 30 minutes with Ming, <when>`); only a booking without one falls back to `MeetingConfirmed`. Docs must describe MeetingInvite as primary, not MeetingConfirmed.
- Tool count: docs/ming/09-tools-slides-and-voice.md head already says twelve tools (including `swc_recall_hindsight`); docs/ming/README.md line 18 still says eleven. Twelve is correct pending executor verification of the merged `scripts/tavus-pal.mjs` tool list.
- Chapter PDFs: six static files under docs/ming/presentations/, served verbatim by app/ming/presentations/[slug]/route.ts reading that directory. There is no chapter-deck generator script; lib/deck.ts is the unrelated Daytona pitch deck and lib/build-plan-pdf.tsx renders only the post-call Build Plan PDF. The stale line is inside docs/ming/presentations/video-intake.pdf ("Tavus on Meet"); how-we-build.pdf already reads room-safe.
- SMS truth: lib/sms.ts holds `smsInviteText` (already `/meeting/` shape, one GSM-7 segment, STOP line); consent kinds live in convex/sms.ts. Phase 24 adds the `plan` kind for the PDF link. MEETINGS-SETUP.md must document it only as Phase 24 merged it.
- Case studies: lib/case-studies.ts `CASE_STUDIES` ships empty; docs/ming/30-case-studies.md and 27-call-visuals.md already say so. Never invent a client row.

### Claude's Discretion

- The new document number (31 is the next free slot after 00-30 plus README; executor confirms with `ls docs/ming`), its exact title, and section order within each rewritten doc, provided every success-criterion fact lands verbatim.
- How the single-page video-intake.pdf bytes are regenerated (matching generator if found, else `@react-pdf/renderer` already in dependencies preserving the existing text layout), provided no other PDF's bytes change needlessly.
- Wording of the MEETINGS-SETUP.md publication/recrawl note, provided it names web publication and `scripts/tavus-pal.mjs` recrawl as separate, unrun steps and no task runs the script.
</decisions>

<code_context>
## Existing Code Insights

- Knowledge docs: docs/ming/00-30 plus README.md (32 Markdown documents); served at /ming/kb/<slug>.md via lib/ming-kb.ts (allowlist, traversal guard) with noindex headers.
- Banned-content guard: `BANNED` regex plus `cleanBeat` in convex/lib/draft.ts; exercised by lib/ming-plans.test.ts, lib/ming-mock-meetings.test.ts, lib/discovery-prompts.test.ts, lib/call-scene.test.ts, lib/camera-deck.test.ts, lib/build-plan-pdf.test.ts. No word-count test exists; the ~1,500-word budget is checked with `wc -w`.
- Presentation route test: app/ming/presentations/[slug]/route.test.ts serves every BUILD_PLANS id plus how-we-build and 404s traversal/unknown slugs.
- Main README.md carries no tool count (verified 2026-10-11); only docs/ming/README.md needs the eleven-to-twelve fix.
- AGENTS.md: this Next.js has breaking changes; the executor must read node_modules/next/dist/docs before any route/page work (none is expected in this docs-only phase).
</code_context>

<specifics>
## Specific Ideas

- Every rewritten section keeps the standing footer lines ("This is a draft, not agreed scope. Ove confirms the plan in writing." / "Ove confirms scope in writing") and the no-price/no-date/no-effort/no-team-size rule; each new or edited line must pass BANNED.
- Anything describing Phase 22-25 behaviour the executor cannot find in merged code is marked uncertain in the doc (e.g. "as merged in Phase N") rather than asserted.
</specifics>

<deferred>
## Deferred Ideas

- Web publication of the updated docs and the Tavus recrawl (`node scripts/tavus-pal.mjs`): separate, unrun steps owned by a human after this phase, noted in MEETINGS-SETUP.md but never executed here.
- Real consented case-study rows: out until Ove supplies approved, consented stories; only the plumbing and honest empty state ship.
</deferred>
