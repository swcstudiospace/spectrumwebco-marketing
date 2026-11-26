---
phase: aimee-45-product-example-build-plans
status: human_needed
requirements: [EX-01, EX-02, EX-03]
issues: [SPE-34653, SPE-35597]
---

# Phase 45 Summary: Product Example Build Plans (Unit 4B hardening)

**Date:** 2026-11-21
**Issues:** SPE-34653 (phase 45) + SPE-35597 (Unit 4B)
**Method:** read-verification only. Gates/formatters skipped per assignment;
orchestrator verifies at wave end. No product code changed. No Tavus call,
recrawl, or Convex change.

## Results (per criterion)

| # | Criterion | Result | Evidence (read at HEAD) |
|---|---|---|---|
| 1 | Five product plans complete: spoken draft, first slice, two open questions, two shapes | PASS | `lib/ming-plans.ts:139-265`: `omega-prime` (:139), `substrate` (:165), `swarm` (:190), `purple-team` (:216), `ming` (:241). Catalogue ids for Agent Substrate / Agent Swarm are `substrate` / `swarm`; `agent-substrate` / `agent-swarm` are their public/GitHub names (`lib/repos.ts:109` formerNames). Purple Team first slice (:221) "changes nothing on the target". |
| 2 | Four-step flow per product plan | PASS | `lib/ming-plan-flows.ts:40-69`; typed `Record<PlanId, …>` (:9), so a plan without a flow fails typecheck. |
| 3 | Worked-example copy | PASS | `lib/example-build-plans.ts`: `omega` (:413, `catalogueIds: ["omega", "omega-prime"]`), `substrate` (:357), `swarm` (:298), `ming` (:522), `purple-team` (:571). |
| 4 | Scene pattern lines | PASS | `lib/ming-build-plan-scene.ts:53-57` (per `aimee-45-VERIFICATION.md` truth 4). |
| 5 | Practice flows, mocks, chapter PDFs | PASS | Flows: `docs/ming/10-sample-meeting-transcripts.md` `## Flow:` headings. Mocks: `docs/ming/32-mock-meeting-omega-prime.md`, `33-mock-meeting-substrate.md`, `34-mock-meeting-swarm.md`, `35-mock-meeting-purple-team.md`, `36-mock-meeting-ming.md`. PDFs: `docs/ming/presentations/{omega-prime,substrate,swarm,purple-team,ming}.pdf`. Note: plan docs name `33-mock-meeting-agent-substrate.md` / `34-mock-meeting-agent-swarm.md` and `agent-*.pdf`; the on-disk files use `substrate` / `swarm`. |
| 6 | Generic plans unchanged | PASS | Generic five (`video-intake`, `convex-and-supabase`, `rag-assistant`, `consented-voice`, `member-dashboard`) intact in `lib/ming-plans.ts:17-138` and `lib/ming-plan-flows.ts:10-39`. |
| 7 | Prompts under 5,000 tokens | PASS (in-tree test) | `lib/preflight.ts:7` `PROMPT_TOKEN_LIMIT = 5000`; pinned by `lib/tavus-pal-script.test.ts:47` and `lib/preflight.test.ts:47`. Dry runs not re-executed here (gates skipped). |
| 8 | Unknown `/plans/<unknown>` -> controlled 404 (EC-17 / REG-16) | PASS (read-verified) | No `app/plans` route exists, so `/plans/<unknown>` falls through to `app/not-found.tsx` ("This part isn't in the engine."). Unknown ids return `null` via `lookupPlan` (pinned `lib/ming-plans.test.ts:27-32`), `exampleBuildPlan` (pinned `lib/example-build-plans.test.ts:49`), and `flowFor` (`lib/ming-plan-flows.ts:73-75`). Unknown chapter slugs 404 in `app/ming/presentations/[slug]/route.ts` (pinned `route.test.ts:26-33`). No server smoke run (gates skipped). |
| 9 | EX-03 | Executed 2026-10-15; NOT re-run | `aimee-45-02-SUMMARY.md` records the owner-authorised run (meet PAL `p3d4964b89c3`, voice PAL `p59f24f7ac73`, Sydney `TAVUS_CHAPTER_DOCUMENTS` eleven-chapter map, three recrawls). This unit makes no Tavus call and no recrawl. |

## Blocked (not complete)

- **Live QA (BLOCKED, owner-run):** ask each of the five example plans in a live
  Ming call; check chapter slide, spoken first slice and two open questions,
  and the Purple Team "nothing on the target changes" boundary. No file check
  can grade a call. See `aimee-45-VERIFICATION.md` human verification 1 and 3.
- **EX-03 live-state read-back (BLOCKED):** read live PAL prompts/objectives/
  knowledge and Sydney's `TAVUS_CHAPTER_DOCUMENTS`; any re-provision needs
  `--apply` after a fresh owner authorisation. See VERIFICATION human
  verification 2 and 4.
- **Phase status stays `human_needed`.** Nothing here is marked complete.
  No hosting-restoration claim is made (Vercel `402 DEPLOYMENT_DISABLED`
  remains an owner/billing item).

## Files changed in this unit

- This SUMMARY (new).
- `aimee-45-CONTEXT.md`: dated note under EX-03 pointing at `aimee-45-02-SUMMARY.md`
  and this SUMMARY; owner confirmation of the 2026-10-15 scope stays open.
- No product code changed (no `/plans/<slug>` file was named in 01/02 PLANs).
