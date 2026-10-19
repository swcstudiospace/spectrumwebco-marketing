---
phase: aimee-45-product-example-build-plans
plan: 01
subsystem: example-build-plans
tags: [confirm-only, ming, build-plans]
requirements: [EX-01, EX-02]
gap_closure: false
status: confirmed
provides:
  - "EX-01 and EX-02 confirmed present on main; no product edit in this plan"
affects: []
key-files:
  created: []
  modified: []
---

# Plan 01 summary: confirmation only

EX-01 and EX-02 are already on main (PR #35, `6eeb67e`, contained in HEAD `8121cfa`). This plan edited no product file, ran no tests, and called no provider. EX-03 was not executed.

## EX-01 elements found

| Element | Result | Path |
| --- | --- | --- |
| omega-prime catalogue (spoken, first slice, two questions, two shapes) | pass | `lib/ming-plans.ts` |
| agent-substrate catalogue | pass | `lib/ming-plans.ts` |
| agent-swarm catalogue | pass | `lib/ming-plans.ts` |
| purple-team catalogue; first slice changes nothing on the target | pass | `lib/ming-plans.ts` |
| ming catalogue | pass | `lib/ming-plans.ts` |
| omega-prime four-step flow | pass | `lib/ming-plan-flows.ts` |
| agent-substrate four-step flow | pass | `lib/ming-plan-flows.ts` |
| agent-swarm four-step flow | pass | `lib/ming-plan-flows.ts` |
| purple-team four-step flow | pass | `lib/ming-plan-flows.ts` |
| ming four-step flow | pass | `lib/ming-plan-flows.ts` |
| omega-prime worked example (catalogue id maps to example id `omega`) | pass | `lib/example-build-plans.ts` |
| agent-substrate worked example | pass | `lib/example-build-plans.ts` |
| agent-swarm worked example | pass | `lib/example-build-plans.ts` |
| purple-team worked example | pass | `lib/example-build-plans.ts` |
| ming worked example | pass | `lib/example-build-plans.ts` |
| omega-prime scene patterns | pass | `lib/ming-build-plan-scene.ts` |
| agent-substrate scene patterns | pass | `lib/ming-build-plan-scene.ts` |
| agent-swarm scene patterns | pass | `lib/ming-build-plan-scene.ts` |
| purple-team scene patterns | pass | `lib/ming-build-plan-scene.ts` |
| ming scene patterns | pass | `lib/ming-build-plan-scene.ts` |
| omega-prime practice flow | pass | `docs/ming/10-sample-meeting-transcripts.md` |
| agent-substrate practice flow | pass | `docs/ming/10-sample-meeting-transcripts.md` |
| agent-swarm practice flow | pass | `docs/ming/10-sample-meeting-transcripts.md` |
| purple-team practice flow | pass | `docs/ming/10-sample-meeting-transcripts.md` |
| ming practice flow | pass | `docs/ming/10-sample-meeting-transcripts.md` |
| omega-prime practice mock | pass | `docs/ming/32-mock-meeting-omega-prime.md` |
| agent-substrate practice mock | pass | `docs/ming/33-mock-meeting-agent-substrate.md` |
| agent-swarm practice mock | pass | `docs/ming/34-mock-meeting-agent-swarm.md` |
| purple-team practice mock | pass | `docs/ming/35-mock-meeting-purple-team.md` |
| ming practice mock | pass | `docs/ming/36-mock-meeting-ming.md` |
| omega-prime chapter PDF | pass | `docs/ming/presentations/omega-prime.pdf` |
| agent-substrate chapter PDF | pass | `docs/ming/presentations/agent-substrate.pdf` |
| agent-swarm chapter PDF | pass | `docs/ming/presentations/agent-swarm.pdf` |
| purple-team chapter PDF | pass | `docs/ming/presentations/purple-team.pdf` |
| ming chapter PDF | pass | `docs/ming/presentations/ming.pdf` |

No required EX-01 piece was absent. Nothing was invented or added.

## EX-01 Purple Team boundary

`lib/ming-plans.ts` Purple Team first slice is one finding, one detection row, one verdict and one posture ledger, and it changes nothing on the target. The same boundary is in `lib/example-build-plans.ts` (`purple-team`), `lib/ming-plan-flows.ts`, `docs/ming/10-sample-meeting-transcripts.md` (Flow: purple-team) and `docs/ming/presentations/purple-team.pdf`.

## EX-02

- `scripts/tavus-pal.mjs:11` loads `BUILD_PLANS` from `lib/ming-plans.ts`; `:45` sets `PLAN_IDS = Object.keys(BUILD_PLANS)`; `:700` sets `CHAPTERS = ["how-we-build", ...PLAN_IDS]`; the tool enums at `:671`, `:759` and `:804` use `PLAN_IDS`.
- `lib/preflight.ts:7` sets `PROMPT_TOKEN_LIMIT = 5000`; `scripts/preflight.mjs:34` fails at or over it; `lib/tavus-pal-script.test.ts:67-84` pins both dry-run profiles under it.
- Checks, from the orchestrator's PR #37 gate run (this plan ran none): `npx tsc --noEmit` exit 0; `npx vitest run` 102 files / 1541 tests pass; lint 0 errors on the committed tree.

## EX-03

Not done. No Tavus write, recrawl, or Convex env change. See plan 02, which has no summary because it was not executed.
