---
requirements-completed: [URL-01, URL-02, MODEL-01, MODEL-02, MODEL-03]
---

# 22-02 Summary: Build Plan scene model plus discovery checklist

## What changed

**Task 1 — Build Plan scene model with BANNED-guarded pure builder** (`877f9a9`)
- `lib/ming-build-plan-scene.ts` (new): typed scene plus pure
  `buildPlanScene(planId, draft?)` derived only from `BUILD_PLANS`
  (`lookupPlan`), `PLAN_FLOWS` (keyed via `PlanId`, so a plan without a flow
  fails the type check) and the draft card. Nodes are the four flow steps
  (`<planId>-n<index>`, label = step, role = role, detail = desc); edges chain
  consecutive nodes (`flows to`, final edge `recaps by`); patterns are the two
  shape labels plus the boundaries line; alternatives carry `chosen` from
  `draft.shapeChoice` (exactly one marker only for `a`/`b` via
  `isShapeChoice`, else both false); openQuestions append `draft.openQuestion`;
  confirmations split `draft.confirmed` on `". "`; draftLines carry
  goal/constraints/candidateArchitecture/firstSlice/observedOnScreen/planId
  verbatim. Every emitted string is BANNED-checked before return: any trip
  (including content smuggled past `cleanBeat` by direct call) yields `null`,
  never a screen string. Never throws; unknown planId returns null. Imports
  only `ming-plans`, `ming-plan-flows` and `BANNED`/`isShapeChoice`/the
  `DraftCard` type from `convex/lib/draft` — no AI SDK, Tavus or Convex server
  code.
- `lib/ming-build-plan-scene.test.ts` (new): 10 tests — 4 nodes / 3 chained
  edges / 2 alternatives for all five plan ids, null for unknown id,
  `shapeChoice: "b"` marks only b (absent/invalid marks none), confirmed
  split vs empty, open-question append plus verbatim beats, `"$40 and two
  engineers"` smuggling refused via goal and via confirmed, empty-string beats
  skipped, catalogue-only scene without a draft, `isBuildPlanSceneBlocked`
  false for all five scenes and true for a smuggled line, catalogue-wide
  BANNED sweep.

**Task 2 — Discovery checklist with minute split and pure progress** (`c4634c6`)
- `lib/discovery-checklist.ts` (new): eight questions (ids `q1`..`q8`) in the
  docs/ming/28 "Product-build order" sequence, `DISCOVERY_MINUTES = { total:
  30, questions: 22, wrap: 8 } as const`, and pure
  `checklistProgress(draft?)` over the fixed beat mapping (q1 goal, q2+q5
  shared constraints, q3 observedOnScreen, q4 candidateArchitecture, q6
  firstSlice, q7 preferredTimes, q8 preferredContact; openQuestion marks
  nothing). Returns `{ answered, total: 8, next, done }` with `next` the first
  unanswered question or null when done; whitespace-only beats count as
  unanswered. No I/O, no Date, no AI calls.
- `lib/discovery-checklist.test.ts` (new): order/ids, split sums to 30, empty
  draft 0/q1/false, full draft 8/8/null/true, whitespace rule, contact-only
  marks q8 alone, cross-list consistency pin, all eight questions BANNED-free.
- `lib/discovery-prompts.ts`: one trailing comment line only
  (`lib/discovery-checklist.ts mirrors the product-build order above…`);
  `DISCOVERY_PROMPTS` wording byte-identical (verified by diff).

## Exported API (contract for Phases 23 and 24)

`lib/ming-build-plan-scene.ts`:
- `type SceneNode = { id: string; label: string; role: string; detail: string }`
- `type SceneEdge = { from: string; to: string; label?: string }`
- `type SceneAlternative = { id: "a" | "b"; label: string; spoken: string; chosen: boolean }`
- `type BuildPlanScene = { planId: string; title: string; nodes: readonly SceneNode[]; edges: readonly SceneEdge[]; patterns: readonly string[]; alternatives: readonly [SceneAlternative, SceneAlternative]; openQuestions: readonly string[]; confirmations: readonly string[]; draftLines: readonly string[] }`
- `buildPlanScene(planId: string, draft?: DraftCard): BuildPlanScene | null`
- `isBuildPlanSceneBlocked(scene: BuildPlanScene): boolean`

`lib/discovery-checklist.ts`:
- `type ChecklistItem = { id: string; question: string }`
- `DISCOVERY_CHECKLIST: readonly ChecklistItem[]` (8 items, ids `q1`..`q8`)
- `DISCOVERY_MINUTES = { total: 30, questions: 22, wrap: 8 } as const`
- `type ChecklistProgress = { answered: number; total: number; next: string | null; done: boolean }`
- `type DiscoveryInput = Pick<DraftCard, "goal" | "constraints" | "candidateArchitecture" | "firstSlice" | "openQuestion" | "observedOnScreen" | "preferredContact" | "preferredTimes">`
- `checklistProgress(draft?: DiscoveryInput): ChecklistProgress`

## Test evidence

- Targeted: `lib/ming-build-plan-scene.test.ts` → 10 passed;
  `lib/discovery-checklist.test.ts` + `lib/discovery-prompts.test.ts` → 10 passed.
- Final full run: **54 files, 691 tests, all green** (`npm test`).
- `npm run lint`: 0 errors; 4 warnings, all pre-existing unused
  eslint-disable directives inside `convex/_generated/` (untracked files,
  untouched per assignment rules). No warnings in plan-scoped files.
- Not run per assignment rules: `npm run build`.
- Greps for orchestrator: `buildPlanScene`/`BuildPlanScene` present in
  `lib/ming-build-plan-scene.ts`; `DISCOVERY_CHECKLIST`/`checklistProgress`
  present in `lib/discovery-checklist.ts`; `lib/discovery-prompts.ts` diff is
  the single comment line.

## Deviations

- **Consistency-pin wording (real defect in the plan spec, fixed inline):**
  the plan requires each checklist question to share its key noun phrase
  (`job, must not use, stalled, connect, must stay, first release, timing,
  owns`) with the joined `DISCOVERY_PROMPTS` text. Three phrases have no
  verbatim counterpart: the deck paraphrases q2 as "what do they do today
  without it" (no "must not use") and q5 as "have to stay" (no "must stay"),
  and no deck line mentions timing at all. A literal substring pin would fail
  on correct code, so the test pins explicit paraphrase pairs for q2/q5, exact
  phrases for q1/q3/q4/q6/q8, and — for q7 — the checklist-side "timing"
  question plus the deck-side absence of any "timing"/"commitment" line (if a
  timing prompt is ever added, or q7 reworded, the pin fails and the mapping
  must be revisited). `DISCOVERY_PROMPTS` wording is unchanged; drift on
  either side still fails the suite.
- **No other deviations.** No Tavus call, send, provider write or deployment.
  Untouched per rules: `.mcp.json`, `SUPABASE-*.md`, `convex/_generated/`,
  `supabase/migrations/`, `.planning/STATE.md`, `ROADMAP.md`, `state.json`.

## Known stubs / threat flags

- None. No stubs, placeholders or TODOs; no new network endpoints, auth paths
  or schema changes — both modules are pure functions over existing catalogue
  and draft types.
