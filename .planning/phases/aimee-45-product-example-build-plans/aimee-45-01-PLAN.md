---
phase: aimee-45-product-example-build-plans
plan: 01
type: execute
wave: 1
depends_on: []
files_modified: []
autonomous: true
gap_closure: false
requirements: [EX-01, EX-02]
user_setup: []

must_haves:
  truths:
    - "Confirm-only. No product source edit. EX-01 and EX-02 already shipped in PR #35 (6eeb67e), contained in HEAD 8121cfa."
    - "lib/ming-plans.ts BUILD_PLANS includes omega-prime, agent-substrate, agent-swarm, purple-team and ming, each with a spoken draft, a first slice, two open questions and two shapes."
    - "lib/ming-plan-flows.ts PLAN_FLOWS has a four-step flow for each of those five ids."
    - "lib/example-build-plans.ts holds worked-example copy for those products; catalogueIds maps omega-prime to example id omega."
    - "lib/ming-build-plan-scene.ts pattern lines name each product's first-slice beats."
    - "docs/ming/10-sample-meeting-transcripts.md has a practice flow per id; docs/ming/32-mock-meeting-omega-prime.md through 36-mock-meeting-ming.md are the practice mocks; docs/ming/presentations holds a one-page chapter PDF per id."
    - "Purple Team first slice changes nothing on the target (EX-01)."
    - "scripts/tavus-pal.mjs derives PLAN_IDS, CHAPTERS and the build-plan tool enum from BUILD_PLANS; both dry-run prompts stay under PROMPT_TOKEN_LIMIT (5000); tests, lint and typecheck pass (EX-02)."
    - "EX-03 is out of scope for this plan."
  artifacts:
    - path: lib/ming-plans.ts
      provides: "Catalogue spoken drafts, first slices, open questions and shapes"
    - path: lib/ming-plan-flows.ts
      provides: "Four-step flows"
    - path: lib/example-build-plans.ts
      provides: "Worked-example copy; omega-prime -> omega"
    - path: lib/ming-build-plan-scene.ts
      provides: "Scene pattern lines"
  key_links:
    - "lib/example-build-plans.ts catalogueIds.omega-prime = omega"
    - "lib/ming-build-plan-scene.ts buildPlanScene reads BUILD_PLANS and PLAN_FLOWS only"

---

# Plan 01: Confirm shipped example build plans

Confirm-only against files already on main. Do not edit product source. Do not call a provider. Do not run tests. Do not commit.

## Tasks

### Task 1: Catalogue (EX-01)

Read `lib/ming-plans.ts` and confirm `BUILD_PLANS` includes `omega-prime`, `agent-substrate`, `agent-swarm`, `purple-team` and `ming`. Each entry has a spoken draft, a first slice, two open questions and two shapes. Confirm Purple Team's first slice changes nothing on the target.

### Task 2: Flows, examples, scene (EX-01)

Read `lib/ming-plan-flows.ts` and confirm a four-step `PLAN_FLOWS` entry for each of the five ids.

Read `lib/example-build-plans.ts` and confirm worked-example copy exists, and `catalogueIds` maps `omega-prime` to example id `omega` (other ids match the catalogue).

Read `lib/ming-build-plan-scene.ts` and confirm pattern lines for the five ids.

### Task 3: Practice and chapter PDFs (EX-01)

Read `docs/ming/10-sample-meeting-transcripts.md` and confirm a practice flow headed for each id.

Confirm these practice mocks exist: `docs/ming/32-mock-meeting-omega-prime.md`, `docs/ming/33-mock-meeting-agent-substrate.md`, `docs/ming/34-mock-meeting-agent-swarm.md`, `docs/ming/35-mock-meeting-purple-team.md`, `docs/ming/36-mock-meeting-ming.md`.

Confirm one-page chapter PDFs exist: `docs/ming/presentations/omega-prime.pdf`, `agent-substrate.pdf`, `agent-swarm.pdf`, `purple-team.pdf`, `ming.pdf`.

If a required piece is absent, record the absence in the summary. Do not invent it and do not add it.

### Task 4: Write the confirmation summary

Write `.planning/phases/aimee-45-product-example-build-plans/aimee-45-01-SUMMARY.md` citing the real paths checked. No product edits.
