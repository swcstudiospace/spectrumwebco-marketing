# Phase 42: Opt-out, Quiet Hours, Newsletter and Verification Closeout - Context

**Gathered:** 2026-10-14
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), curated by the orchestrator from ROADMAP.md, REQUIREMENTS.md, STATE.md (Deferred Verification) and MEETINGS-SETUP.md. Tags: [owner] decided by the owner, [orchestrator] made at the orchestrator's discretion from that evidence.

<domain>
## Phase Boundary

Close SMS-04, SMS-05, MAIL-04 and CALL-01: replying STOP on a real phone holds, quiet hours hold, the newsletter sends once Supabase is ACTIVE, and every deferred v2.0 and v2.1 verification has a recorded result. This is the last step of the owner's single live session (QA script steps 8 and 9) plus the `/gsd-verify-work` grading that follows it.

Real-phone replies, the newsletter send from the owner's signed-in account and each verification verdict are the owner's. The executor performs no live action, never sends a text or email, and never marks a phase verified without the owner's recorded result.

Out of scope: any code change; the Supabase bill and project state (the owner keeps Supabase and pays it, 2026-10-12).
</domain>

<decisions>
## Implementation Decisions

- **D-01 [owner]:** Phase 42 depends on phases 40 and 41 (one live session). MAIL-04 waits only on the owner reporting the Supabase project ACTIVE with `site_newsletter_recipients` present in the dashboard, and it does not hold up the other criteria: if Supabase is still inactive at closeout, MAIL-04 is recorded as pending with that reason and the rest closes.
- **D-02 [orchestrator]:** SMS-04: the owner replies STOP from the confirmed tester phone and confirms no further text arrives, including the plan text after the call. SMS-05: a plan text due after 8pm Sydney is not sent, observed live on a call that ends after 8pm or recorded as covered by the unit-tested path and not observed live; the owner chooses which and the record says which.
- **D-03 [orchestrator]:** MAIL-04: once Supabase is ACTIVE the owner, signed in at the owner address, sends one newsletter issue and a confirmed test subscriber receives it once with a working unsubscribe link. The agent may read the Supabase project status read-only to tell the owner whether the precondition holds; it changes nothing in Supabase.
- **D-04 [owner]:** CALL-01 closeout: the nine-step QA script ran in order on a single real 30-minute call, and `/gsd-verify-work` records a result (passed, or gaps filed) for each of v2.0 phases 3, 4, 5, 6, 8, 9, 10, 15, 31 and 33 and v2.1 phases 23, 24, 27 and 28, with STATE.md Deferred Verification updated to match. Each verdict rests on the owner's recorded evidence from phases 38 to 41 and this phase; nothing is marked `passed` on code-level evidence alone.
- **D-05 [orchestrator]:** The plan is an owner runbook plus a grading sequence: the owner's STOP and quiet-hours checkpoints first, the newsletter checkpoint when Supabase is ACTIVE, then one `/gsd-verify-work N` pass per deferred phase driven by the results files of phases 38 to 41. The grading tasks are `checkpoint:human-verify` because the verdict belongs to the owner. A phase that fails or has no evidence keeps `verification_deferred_human` or gets gaps filed, and the plan says which.
- **D-06 [orchestrator]:** After the grading, the closeout updates STATE.md Deferred Verification and Deferred Items to match each recorded result, then hands the milestone to the audit, complete and cleanup steps. Cleanup is archive-only (owner decision 2026-10-14): phase directories with a deferred or gaps verdict stay in `.planning/phases/`.

### Claude's Discretion

- The order of the grading pass and the layout of the closeout record.
</decisions>

<code_context>
## Existing Code Insights

- STATE.md "Deferred Verification" lists the rows to grade; each `/gsd-verify-work N` resolves a phase directory under `.planning/phases/`.
- `convex/sms.ts` `recordStop` and the quiet-hours window in `lib/sms.ts` are the code behind SMS-04 and SMS-05; the newsletter path is the existing send route documented as needing `site_newsletter_recipients`.
</code_context>

<specifics>
## Specific Ideas

- Grade the phases in the order the evidence arrived: 38-dependent provisioning phases first (3, 5, 8, 9, 10, 15, 33), then the room and device phases (4, 6, 31, 23, 28), then the delivery phases (24, 27).
</specifics>

<deferred>
## Deferred Ideas

- `intake:recentIntake` stays owner-deferred (STATE.md Deferred Items).
</deferred>

## Unit 3D Addendum (2026-11-21, SPE-34651 / graph SPE-35597)

Local legs hardened and verified with mocked integrations only (Wave 3 Unit 3D);
live remainder stays owner/live, `blocked`, never marked complete. See
`aimee-42-SUMMARY.md` for the local-leg record.

- STOP honoured incl. post-call plan text: `convex/sms.ts recordStop` writes
  `stopped:true` (patch also drops `optinCode`), `convex/lib/sms.ts smsAllowed`
  fails closed on `stopped`/missing/confirmedAt-missing, and
  `convex/meetings.ts` checks `smsAllowed(consent,"plan")` before the plan text.
- Post-20:00 Sydney suppression: `SMS_QUIET_START_HOUR=20` /
  `SMS_QUIET_END_HOUR=8`, `sydneyHour`/`nextSmsWindow` (null → hold),
  `lib/sms.ts smsQuietHours` re-exporting the single source of truth.
- EC-05: fake `site_newsletter_lookup -> {status:"none"}` renders
  `account.newsletter.none` ("You're not subscribed.") on `/account`; no send
  attempted. EC-24: mocked newsletter send 500 → `ok:false` with
  `sent`/`failed` counts, never claims overall sent.
- Live (owner): nine-step QA script steps 8-9 on the confirmed tester phone
  (STOP then silence incl. plan text; after-20:00 silence or the named
  unit-tested-path variant), Supabase-ACTIVE-gated newsletter send, and the
  fourteen `/gsd-verify-work` verdicts stay `blocked` behind phases 39-41.
