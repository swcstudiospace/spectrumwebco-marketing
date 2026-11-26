# Phase 40: Live Intro Call and Email Round Trip - Context

**Gathered:** 2026-10-14
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), curated by the orchestrator from ROADMAP.md, REQUIREMENTS.md, MEETINGS-SETUP.md ("Human QA script", "Voice follow-up", "Memory needs the emailed link") and read-only checks on 2026-10-14. Tags: [owner] decided by the owner, [live] observed on 2026-10-14, [orchestrator] made at the orchestrator's discretion from that evidence.

<domain>
## Phase Boundary

Close CALL-02 to CALL-07 and MAIL-01 to MAIL-03: one real visitor books, joins and completes a 30-minute call with Ming on the final code, and every tool, slide, voice room, recap, memory note and email does what the deferred v2.0 and v2.1 phases promised. This is the owner's live session on the reserved Tavus allocation (QA script steps 4 to 7), run in the same sitting as phases 41 and 42.

The call, the booking, the joins, the replies and the inbox checks are the owner's. The executor performs no live action: it never creates a booking, joins a room, starts a Tavus conversation or preview, or sends an email or text. Its work is the runbook, the results file, the read-only checks after each call and the gaps list.

Out of scope: device and glass sign-off (phase 41), STOP, quiet hours and verification closeout (phase 42), and any code change. A defect found live is filed as a gap and fixed through `/gsd-plan-phase 40 --gaps`, never patched inside this phase.
</domain>

<decisions>
## Implementation Decisions

- **D-01 [owner]:** Phase 40 spends the reserved allocation and starts only when the entry prerequisites hold. The owner decided on 2026-10-10 not to burn allocation on tests; this single session is the sanctioned live check of everything deferred.
- **D-02 [orchestrator]:** Entry prerequisites, each a checked item before the owner starts:
  1. Phase 38 complete: both PALs `--check` clean and `TAVUS_CHAPTER_DOCUMENTS` set on Sydney.
  2. Phase 39 complete: production texts on and the tester number confirmed by YES.
  3. Hindsight configured: `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY` are missing from Sydney Convex and from the Vercel production env names as of 2026-10-14 (phase 38 D-13), so memory is inert. CALL-07 needs both set (Convex for the writer, Vercel for the recall route) with the owner's Hindsight URL and key, which only the owner can supply. If the owner chooses not to, CALL-07 is recorded as a gap, not a pass.
  4. Two email addresses the owner controls: A for the first and second calls, B for the control booking; plus the confirmed tester phone and a laptop.
  5. The owner's allocation decision, stated before any booking. It covers every Tavus room the session creates, because each booking summons its own room whether or not anyone joins (`convex/meetings.ts` `arrange` summons inline for Start now and otherwise schedules the summon one minute before the slot, and no cancel exists): the two email-A bookings plan 40-01 asks for, one scheduled and one Start now (the owner joins one of them for the full 30 minutes as call 1; the other is ended as soon as its invitation and calendar checks are done), the audio-only voice room, call 2 (email A, ended as soon as the memory observation is made) and the control booking (email B, ended as soon as nothing is recalled), that is four video rooms and one audio-only voice room. If the owner approves less, the legs that are dropped are recorded as gaps before the session starts.
- **D-03 [orchestrator]:** The plan is an owner runbook made of `checkpoint:human-verify` tasks that follow the nine-step QA script in MEETINGS-SETUP.md and the CALL and MAIL success criteria. Every task states the owner's exact action, the expected observation and the evidence to record. Results go in one file in this phase directory, one row per requirement id (observed pass, fail or gap, evidence reference, notes), with emails and phone numbers masked and no transcript text copied into the repo.
- **D-04 [orchestrator]:** Call order: call 1 booked with email A, once scheduled and once via Start now as plan 40-01 asks for the invitation checks, and joined through its emailed link (CALL-02 to CALL-06, MAIL-01 to MAIL-03); the voice room after Ming's prompt (CALL-05); call 2 booked with email A and joined through its emailed link to recall a note from call 1 (CALL-07); a control booking with email B (and a join from the booking page's Join now link) recalls nothing. Memory trusts only a meeting joined through the emailed key (phase 37.1) and keeps that mark on the meeting, so every memory leg joins from the emailed link and the control legs do not.
- **D-05 [orchestrator]:** Read-only checks after each call are defined only with queries or commands that already exist (Convex Sydney reads, the Resend dashboard, the owner's inbox). The meeting row should show status completed, a stored transcript, a structured recap with `candidateArchitecture` and `firstSlice`, and one attendee Build Plan PDF send with one blind copy. Their output is recorded as booleans and counts only. If no suitable existing query exists the owner's manual check stands in; adding code is out of scope.
- **D-06 [owner]:** Standing rules hold on every surface and are checked in the room: 0.70 glass tint, no price, date, effort or team size, no invented clients, and the brand says SI, never AI. Ming greets by first name, discloses she is an SI host and that the call is transcribed, and refuses a price. The spoken disclosure that she is an SI host comes from Tavus, played before the greeting; since phase 44 the greeting itself says only "I'm Ming" and gives the transcription heads-up.
- **D-07 [orchestrator]:** Failures and surprises are filed as gaps with the requirement id and the observation; the session continues unless a failure blocks the next step. Nothing is retried in a way that spends more allocation without the owner's say.

### Claude's Discretion

- The runbook's layout and the exact wording of each expected observation, taken from the CALL and MAIL success criteria in ROADMAP.md.
</decisions>

<code_context>
## Existing Code Insights

- MEETINGS-SETUP.md "Human QA script (one real call, once allocation returns)" is the nine-step sequence; "Memory needs the emailed link", "Hindsight call memory", "Voice follow-up" and "Draft card and mid-call tools" describe what each leg should produce.
- The meeting row and recap fields live in `convex/meetings.ts`, `convex/lib/recap.ts` and `lib/recap.ts`; `lib/meetings.ts` `sendAttendeePdf` is the Build Plan email path.
</code_context>

<specifics>
## Specific Ideas

- Put the entry prerequisites at the top of the runbook as a checklist the owner ticks, so a missing one stops the session before allocation is spent.
</specifics>

<deferred>
## Deferred Ideas

- Provisioning Hindsight env is owner input, not executor work (D-02).
</deferred>

## Wave 3 (Unit 3B) local amendment — 2026-11-21

Local legs only (mocked; no live call, no live email). The live decisions above (D-01..D-07) are unchanged; this amendment adds the locally observable hardening of the `/book` leg per SPE-34649 / SPE-35597 and edge cases EC-04, EC-19, EC-20, EC-23:

- `/api/meetings` validation runs before any Convex call (missing/malformed email or consent → 422; malformed body → 400). Missing phone is valid — the form labels it "Phone (optional)"; a malformed supplied phone → 422.
- Strict `convexCall` maps `ConvexUnavailable` (offline) and `ConvexTimeout` (deadline, never retried) to `503`, with PII-safe `{hop, error-name}` logs.
- A failed mail leg never claims "email sent": the booking persists, the reply carries `emailed` (visitor leg), and the client gates its "We've emailed..." copy on that flag.

Per-criterion results with file + test evidence: `aimee-40-SUMMARY.md` (this phase directory). Every live success criterion (SC1–SC5) stays **blocked, not complete**; resume is `/gsd-verify-work 40`, which runs plans aimee-40-01/02/03 from owner-recorded evidence.
