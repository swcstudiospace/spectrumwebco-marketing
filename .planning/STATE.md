---
gsd_state_version: "1.0"
milestone: v2.0
current_phase: 15
current_phase_name: Live Provisioning and Cutover
status: awaiting_human
stopped_at: Automated Phase 15 cutover done 2026-10-10 (meet PAL p3d4964b89c3 and voice PAL p59f24f7ac73 checked clean; Sydney Convex holds both ids; Start-now probe joined and was ended; Linear connector oauth linked). Waiting on the human 30-minute room call VER-04. Previous PAL pf4fee2148aa and face r2821874203e are already absent, so the documented rollback must not be run.
last_updated: "2026-10-10T01:30:00.000Z"
last_activity: 2026-10-10
last_activity_desc: PAL sync, voice profile, and Sydney Convex cutover verified; human VER-04 still open
state_head: 547a2d8
progress:
  total_phases: 15
  completed_phases: 7
  total_plans: 15
  completed_plans: 14
  v1_phases: "7/15"
  v2_phases: "6/6"
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-10-08)

**Core value:** Ming runs a realistic, well-guarded intro call that leaves Ove with a qualified lead and a draft architecture, without ever quoting prices, dates or binding scope.
**Current focus:** Phase 15 human gate: a 30-minute Start-now room call (VER-04). Automated PAL create, drift check, and Sydney Convex cutover are done.

## Current Position

Phase: 15 — Live Provisioning and Cutover (awaiting the human room call)
Plan: Stack on main. Meet PAL p3d4964b89c3 and voice PAL p59f24f7ac73 are drift-free. Sydney Convex loyal-scorpion-703 holds TAVUS_PAL_ID, TAVUS_OUTBOUND_PAL_ID and TAVUS_FACE_ID r16378524035.
Status: Automated cutover verified (slots live:true, meetings:status tavus+voice true, Start-now probe joined on that PAL and face, draft card 200, conversation ended, meeting completed, Linear oauth linked). User gate: live call VER-04. Do not roll back to pf4fee2148aa or r2821874203e; both are already gone.
Last activity: 2026-10-10 — PAL sync, voice profile, Convex cutover, and a closed production room probe

Progress: v1.0 47% (7 of 15; 7 deferred + Phase 15 await live steps) · v2.0 6 of 6 complete

## Performance Metrics

**Velocity:**
- Total plans completed: 7
- Average duration: —
- Total execution time: 0h

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1 | 1 | - | - |
| 2 | 1 | - | - |
| 7 | 1 | - | - |
| 11 | 1 | - | - |
| 12 | 1 | - | - |
| 13 | 1 | - | - |
| 14 | 1 | - | - |

**Recent Trend:**
- —

## Accumulated Context

### Decisions

See PROJECT.md Key Decisions. Recent:
- ~~Update PAL pf4fee2148aa in place~~ (superseded in Phase 9, see below); face r2821874203e belongs to the retired Aimee Kim persona
- Ming proposes a candidate architecture + first slice as a draft; no prices, dates or binding scope
- Knowledge docs served from /aimee/kb on the site; repo is private
- Detach memory, internet_search, magic_canvas skills
- Mid-call tools answer with a spoken say line; the draft card is a draft, never a quote
- Build-plan ids are single-sourced from lib/aimee-plans.ts BUILD_PLANS
- Voice follow-up is a Tavus audio-only room for someone who already asked; no PSTN, no cold calls
- Create a new PAL from the script rather than patch pf4fee2148aa; the cutover is the TAVUS_PAL_ID swap
- The host persona is Ming Chen (she/her); slugs, tag and usernames stay
- Knowledge base grows to 21 documents: vendor landscape, mock meetings with build plans, probing how-tos
- Face background: fixed at training; Phoenix-4.5 faces cannot use green screen and Meet has no compositing, so a non-square frame needs a face recreated from a 16:9-extended source photo (see .planning/tavus/REPORT.md)

### Pending Todos

- Closeout batch merged to main with the full stack (PR #21 + PR #25; gates green 2026-10-10) — the live call now grades it

- Human VER-04: a real 30-minute Start-now call from /book. Confirm Ming joins, answers from the knowledge base, a shared screen is noted, a requested deck email arrives, a follow-up preference lands on the card, and whether a chapter slide appears in the room. Say "live steps done" after that.
- Then /gsd-verify-work 3, 4, 5, 6 and 8 and close the milestone (audit → complete → cleanup). Do not env-set TAVUS_PAL_ID back to pf4fee2148aa or TAVUS_FACE_ID back to r2821874203e: both already 400/404, and the swc-aimee documents are already gone.
- Optional: recreate the Ming face from a widened (16:9) source image. Phoenix-4.5 faces cannot use green screen. Not required for the cutover that is already live.

### Blockers/Concerns

- Phase 15 now waits only on the human room call (VER-04). Google credentials do not gate the room. The meet PAL connector set is Linear save_issue only, and oauth_status is linked. Notion and Calendar were not left attached. The previous PAL and face are already absent, so there is no id to retire and no rollback target.

### Notes

- Tavus MCP tavus_objective_list is broken (sort enum); use tavus_pal_get → objectives_id → tavus_objective_get
- tavus_patch_pal rejects /languages, /disclosure_type, /verbal_disclosure, /guardrail_ids, /guardrail_tags; send one patch per request (concurrent patches clobber each other)
- Secrets live in Convex env; never echo them
- 2026-10-09: Convex production moved to Sydney (`loyal-scorpion-703`, ap-southeast-2; Virginia `doting-goshawk-680` left untouched for rollback). The project's default production deployment is still Virginia, so `npx convex deploy --prod` without the Sydney key targets Virginia; Vercel Production's deploy key is what points production at Sydney. Vercel functions run in `syd1` from commit `06d9740` on. Preview Convex (observed: `clean-toad-847`, `preview/aimee-meeting-tools`) is `aws-us-east-1`, and preview Vercel deployments built before that commit still run in `iad1`. See CONVEX-SETUP.md "Region"
- 2026-10-10: Sydney Convex holds TAVUS_PAL_ID p3d4964b89c3 and TAVUS_OUTBOUND_PAL_ID p59f24f7ac73. A Start-now probe reached status live on that PAL and face r16378524035; the draft card returned 200; ending the Tavus conversation completed the meeting via the webhook. The meetings table has that one completed row. See MEETINGS-SETUP.md "Production ids".
- Untracked stale Supabase artefacts in the working tree are out of scope; do not commit or delete

## Deferred Verification

| Phase | State | Resume |
|-------|-------|--------|
| 3 | verification_deferred_human | /gsd-verify-work 3 |
| 4 | verification_deferred_human | /gsd-verify-work 4 |
| 5 | verification_deferred_human | /gsd-verify-work 5 |
| 6 | verification_deferred_human | /gsd-verify-work 6 |
| 8 | verification_deferred_human | /gsd-verify-work 8 |
| 9 | verification_deferred_human | /gsd-verify-work 9 |
| 10 | verification_deferred_human | /gsd-verify-work 10 |

All seven wait on the human room call. PAL create, `--check`, the voice profile and the Sydney Convex cutover are done (see MEETINGS-SETUP.md "Production ids"). Their VERIFICATION.md reports already pass every code-level truth; the human_verification items are the live call. Phase 15 stays open until that call passes. The previous PAL and face are already absent, so retirement is not a remaining API call.

## Deferred Items

None.

## Session Continuity

Last session: 2026-10-10T01:30:00.000Z
Stopped at: Automated Phase 15 cutover verified. Waiting on the human 30-minute room call (VER-04). The previous PAL and face are already absent.
Resume with: after the live call, /gsd-verify-work 3 (and 4, 5, 6, 8, 9, 10), then close the milestone. Do not restore pf4fee2148aa or r2821874203e.
