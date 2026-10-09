---
gsd_state_version: "1.0"
milestone: v2.0
current_phase: 21
current_phase_name: Whiteboard
status: ready-for-review
stopped_at: Batch branch feat/ming-batch-closeout carries browser-room chapter follow-on (8 paths) + record-accuracy fixes 2026-10-09; phase 15 cutover waits on workspace credentials, Ming face, Google env
last_updated: "2026-10-09T05:04:31.506Z"
last_activity: 2026-10-09
last_activity_desc: Milestone closeout batch branched; Phase 15 unexecuted (autonomous:false, 2 human checkpoints outstanding)
state_head: a15c881fcb527da24c4dd102b88b26ba4c41260b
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
**Current focus:** Phase 15: authenticate the Tavus MCP or TAVUS_API_KEY in the Spectrum Web Co workspace, deploy main, run the runbook (05-USER-SETUP.md), then /gsd-verify-work for the deferred phases

## Current Position

Phase: v2.0 complete — Phases 16-21 implemented, verified, pushed (feat/ming-embed-all-in, PR #22 stacked on #21)
Plan: All v2 phases executed with gates green (397 tests); SMS consent copy + brief amendment flagged for owner sign-off before enabling non-OTP texts
Status: Ready for review — PR #22 open; live room QA + Tavus workspace creds remain human gates
Last activity: 2026-10-09 — v2.0 done; Phase 15 + deferred verifications still await live steps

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

- Closeout batch `feat/ming-batch-closeout` (browser-room chapters: 6 modified + lib/camera-deck.ts + lib/camera-deck.test.ts, plus STATE/ROADMAP accuracy): verify (npm test, lint, tsc, build, esbuild Convex check), merge to main BEFORE the Phase 15 production deploy so the live call grades it

- Ming's face r16378524035 is set as Convex TAVUS_FACE_ID and the new meet PAL p3d4964b89c3 is created and synced (`--check`: all rows ok except the connectors). Run the rest of .planning/phases/05-verification/05-USER-SETUP.md: Google credentials, `TAVUS_PAL_ID`, the voice PAL, then the live call (VER-04), including a visitor speaking in the browser room (only typed requests were tested), how the slide looks, and a phone browser
- Then /gsd-verify-work 3, 4, 5, 6 and 8 (or tell the agent "live steps done"), close the milestone (audit → complete → cleanup) and open the PR
- Decide whether to recreate the Ming face from a widened (16:9) source image before the create; then run .planning/tavus/mutation-plan.md with TAVUS_API_KEY available

### Blockers/Concerns

- Phase 15 now waits only on: Google credentials in the Sydney Convex deployment (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN; neither Convex deployment has them, so bookings get no Meet link), `npx convex env set --prod TAVUS_PAL_ID p3d4964b89c3`, the voice PAL (`--outbound`), the live call (VER-04), and retiring pf4fee2148aa (not readable with the current workspace key, so retire it where it lives)
- Ming PAL p3d4964b89c3 carries Linear (`save_issue`), Notion (`notion-search`, `notion-fetch`) and Google Calendar (`list_events`, `suggest_time`) MCP connectors that the repo does not author (the only `--check` drift row). MEETINGS-SETUP.md designs `save_issue` only. Decide before go-live whether a public-facing PAL should keep Notion and Calendar read access

### Notes

- Tavus MCP tavus_objective_list is broken (sort enum); use tavus_pal_get → objectives_id → tavus_objective_get
- tavus_patch_pal rejects /languages, /disclosure_type, /verbal_disclosure, /guardrail_ids, /guardrail_tags; send one patch per request (concurrent patches clobber each other)
- Secrets live in Convex env; never echo them
- 2026-10-09: Convex production moved to Sydney (`loyal-scorpion-703`, ap-southeast-2; Virginia `doting-goshawk-680` left untouched for rollback). The project's default production deployment is still Virginia, so `npx convex deploy --prod` without the Sydney key targets Virginia; Vercel Production's deploy key is what points production at Sydney. Vercel functions run in `syd1` from commit `06d9740` on. Preview Convex (observed: `clean-toad-847`, `preview/aimee-meeting-tools`) is `aws-us-east-1`, and preview Vercel deployments built before that commit still run in `iad1`. See CONVEX-SETUP.md "Region"
- 2026-10-09: browser room added (`room:joinRoom`, convex/lib/room.ts): the visitor meets Ming in a Tavus room on /meetings/<token> with live captions; Ming never joins both Meet and the room. Live transcript from Tavus utterance events (lib/room-events.ts, browser only, never stored), visitor name preset, and "Ask Ming" buttons on the plan examples; checked on the deployed page with a test booking. See MEETINGS-SETUP.md. Off until TAVUS_PAL_ID is set in Convex (it is unset now; a failed, detached test meeting row from the check remains in prod Convex)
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

All seven wait on the same live steps, listed in order in .planning/phases/05-verification/05-USER-SETUP.md (wait for the Ming face, create the new PAL, --check, Convex cutover, voice profile, live call). Their VERIFICATION.md reports already pass every code-level truth; the human_verification items are the live ones. Phase 15 is absent here because it is unexecuted (15-01 autonomous:false), not deferred.

## Deferred Items

None.

## Session Continuity

Last session: 2026-10-08T21:00:00.000Z
Stopped at: Phases 11-14 complete and verified 2026-10-09; phase 15 (live provisioning and cutover) waits on Spectrum Web Co Tavus workspace credentials
Resume with: 05-USER-SETUP.md once the face is ready, then /gsd-verify-work 3 (and 4, 5, 6, 8, 9, 10), then /gsd-autonomous
