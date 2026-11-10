---
phase: aimee-45-product-example-build-plans
verified: 2026-11-10T18:55:21Z
verified_at_commit: a0104f6
status: human_needed
score: 12/14 truths verified at HEAD a0104f6 (truths 13-14 are human and open)
covered_files:
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-CONTEXT.md
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-01-PLAN.md
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-01-SUMMARY.md
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-02-PLAN.md
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-02-SUMMARY.md
  - docs/ming/10-sample-meeting-transcripts.md
  - docs/ming/32-mock-meeting-omega-prime.md
  - docs/ming/33-mock-meeting-agent-substrate.md
  - docs/ming/34-mock-meeting-agent-swarm.md
  - docs/ming/35-mock-meeting-purple-team.md
  - docs/ming/36-mock-meeting-ming.md
  - docs/ming/presentations/agent-substrate.pdf
  - docs/ming/presentations/agent-swarm.pdf
  - docs/ming/presentations/ming.pdf
  - docs/ming/presentations/omega-prime.pdf
  - docs/ming/presentations/purple-team.pdf
  - lib/example-build-plans.ts
  - lib/ming-build-plan-scene.ts
  - lib/ming-plan-flows.ts
  - lib/ming-plans.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:3c3b106f3faf1c9700eda2808992a6f13c48bd0fd28d552cab3caa8a4f35447a"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 11/14 (record at HEAD 6eaa6b3, digest cb74d0a4)
  gaps_closed:
    - "Former F5: lint, Convex typecheck, the Vitest suite and the keyless build are now evidenced at a0104f6 by the whole-tree offline preflight supplied with this run (4469 of 4469 Vitest tests passed). This run did not re-execute them."
  gaps_remaining:
    - "EX-03 live Tavus state was not read here. Operator re-provision and read-back, with fresh owner authorisation, remain open (human)."
    - "Documentation conflict on EX-03: aimee-45-02-PLAN.md says it was not executed and must not be; aimee-45-02-SUMMARY.md, ROADMAP.md and REQUIREMENTS.md say it was executed 2026-10-15 (owner)."
    - "aimee-45-CONTEXT.md still says EX-03 is not done (documentation, owner or orchestrator)."
    - "No SECURITY.md in the phase directory (recorded gap, not created)."
    - "Upstream Swarm GitHub facts were not re-checked live at HEAD (carried forward as unverified)."
  regressions: []
  changes_since_6eaa6b3:
    - "lib/ming-build-plan-scene.ts: edge source wrapped in must(nodes[index], 'scene node'). Index is always in range because the loop runs over nodes.slice(1). No catalogue or flow content changed."
    - "scripts/tavus-pal.mjs: API_TIMEOUT_MS moved above the early --connector-add dispatch, which calls api() at module load. Declaration precedes all uses. Prompt text and PLAN_IDS are unchanged."
    - "Catalogue, flow, example, mock, transcript and PDF content: git diff 6eaa6b3..a0104f6 is empty for every covered file except the two code files above."
human_verification:
  - test: "Live QA: in a live Ming conversation (meet or voice, owner-run), ask for each of the five example plans (Omega Prime, Agent Substrate, Agent Swarm, Purple Team, Ming). Check the chapter slide shown, the spoken first slice and two open questions, and that Purple Team states nothing on the target changes."
    expected: "Each plan is answered from the catalogue. No price, date, effort or team size is quoted. The Purple Team boundary is stated."
    why_human: "Live provider call and spoken output. No file check can grade a call. Owner-run. OPEN."
  - test: "EX-03 live state: read the live meet PAL p3d4964b89c3 and voice PAL p59f24f7ac73 knowledge, objectives and prompt, and Sydney's TAVUS_CHAPTER_DOCUMENTS, then run `node scripts/tavus-pal.mjs --check` and `node scripts/tavus-pal.mjs --check --outbound`. If live copy lags HEAD, re-provision only with `--apply` (`--outbound --apply` for voice) after a fresh owner authorisation."
    expected: "Live PAL prompts, objectives, the five chapter PDFs and five knowledge documents match the repository at HEAD. Sydney's map has eleven chapters. Both --check runs exit 0."
    why_human: "Provider reads and writes, and an owner authorisation decision. The 2026-10-14 authorisation covered phase 38 only. The 2026-10-15 answer \"1\" is recorded in aimee-45-02-SUMMARY.md but aimee-45-02-PLAN.md says the step was not executed. OPEN."
  - test: "Owner greeting grade for the five example plans in the live call."
    expected: "Owner accepts the greeting and the spoken plan answers."
    why_human: "Owner judgement on a live call. OPEN."
  - test: "Owner confirms whether the 2026-10-15 answer \"1\" covered the upload of the five chapter PDFs and the recrawl of the five new knowledge documents."
    expected: "Owner states the scope of that answer in writing, and the three documents (02-PLAN, 02-SUMMARY, ROADMAP/REQUIREMENTS) are aligned."
    why_human: "Owner decision. OPEN."
---

# Phase 45: Product Example Build Plans Verification Report

**Phase Goal:** Ming can sketch Spectrum Web Co's own products as worked examples, in the same shape as the five generic plans, without quoting a price, a date, effort or a team size
**Verified:** 2026-11-10T18:55:21Z
**Verified at commit:** a0104f6 (merge of upstream 2de9701 on 1d4517d, branch feat/mob-closeout-2)
**Status:** human_needed
**Re-verification:** Yes. Prior record at 6eaa6b3 (human_needed, 11/14). Covered content is unchanged except the two code edits listed in the frontmatter.

## Goal Achievement

### Observable Truths

| #  | Truth | Status | Evidence |
| -- | ----- | ------ | -------- |
| 1  | `BUILD_PLANS` holds `omega-prime`, `agent-substrate`, `agent-swarm`, `purple-team`, `ming`, each with spoken draft, first slice, two open questions and two shapes (EX-01) | ✓ VERIFIED | `lib/ming-plans.ts:139`, `:165`, `:190`, `:216`, `:241`; each entry carries `spoken`, `firstSlice`, `openQuestions` and `shapes` |
| 2  | `PLAN_FLOWS` has a four-step flow for each of the five ids (EX-01) | ✓ VERIFIED | `lib/ming-plan-flows.ts:40`, `:46`, `:52`, `:58`, `:64`; each array lists steps 1 to 4 |
| 3  | Worked-example copy exists; `catalogueIds` maps `omega-prime` to example `omega` (EX-01) | ✓ VERIFIED | `lib/example-build-plans.ts:298` (`agent-swarm`), `:357` (`agent-substrate`), `:413` (`["omega", "omega-prime"]`), `:522` (`ming`), `:571` (`purple-team`); lookup `:625` |
| 4  | Scene pattern lines name the five products' beats (EX-01) | ✓ VERIFIED | `lib/ming-build-plan-scene.ts:53-57` |
| 5  | `docs/ming/10-sample-meeting-transcripts.md` has a practice flow per id (EX-01) | ✓ VERIFIED | `## Flow:` headings at `:83` (omega-prime), `:93`, `:103`, `:113` (purple-team), `:123` (ming) |
| 6  | Practice mocks `docs/ming/32` to `36` exist and are marked practice (EX-01) | ✓ VERIFIED | All five present; line 7 of each begins "This is practice. It is not a client…" |
| 7  | One-page chapter PDF per id (EX-01) | ✓ VERIFIED (page count; text read for purple-team) | Five files in `docs/ming/presentations/`, each with `/Count 1`. `purple-team.pdf` text matches the catalogue. The other four PDFs were checked for page count only |
| 8  | Purple Team first slice changes nothing on the target and assumes written permission (EX-01) | ✓ VERIFIED | `lib/ming-plans.ts:221` ("It changes nothing on the target."); `lib/example-build-plans.ts:573-613` (written permission, "changes nothing on the target"); `lib/ming-plan-flows.ts` step 1 "Permission" and step 4 |
| 9  | No price, date, effort or team size is quoted in the new content (EX-01) | ✓ VERIFIED | Pattern scan (currency, number-with-unit, month-day, effort, team-size terms) over the five catalogue entries, example copy, flows, transcripts and mocks 32-36 found no quoted figure. Hits in mocks 35 and 36 are Ming declining to quote ("Pricing comes from Ove in writing") |
| 10 | The five generic plans are unchanged (SC2) | ✓ VERIFIED | `git diff 6eaa6b3 a0104f6 -- lib/ming-plans.ts lib/ming-plan-flows.ts lib/example-build-plans.ts` is empty; generic entries `lib/ming-plans.ts:17-138` present |
| 11 | `scripts/tavus-pal.mjs` derives `PLAN_IDS`, `CHAPTERS` and the build-plan enum from `BUILD_PLANS` (EX-02) | ✓ VERIFIED | `scripts/tavus-pal.mjs:52` (`Object.keys(BUILD_PLANS)`), `:688`, `:717` (`CHAPTERS = ["how-we-build", ...PLAN_IDS]`), `:776`, `:821` |
| 12 | Both dry-run prompts stay under `PROMPT_TOKEN_LIMIT` (5000), and tests, lint and typecheck pass (EX-02) | ✓ VERIFIED (orchestrator whole-tree evidence at a0104f6; not re-executed here) | `lib/preflight.ts:7` (5000). `lib/tavus-pal-script.test.ts` asserts both profiles under budget. Offline preflight at a0104f6, supplied with this run: lint passed, `typecheck:convex` passed, Vitest 4469 of 4469 passed, keyless Next build passed (298 pages). `scripts/preflight.mjs:59` runs these steps. The app-level typecheck is not a separate preflight step; the build covers it |
| 13 | EX-03: live Tavus PALs, knowledge documents and Sydney's `TAVUS_CHAPTER_DOCUMENTS` match HEAD | ? HUMAN, OPEN | Live state not read. Not verifiable from the repository. See human item 2 |
| 14 | Live call answers the five plans correctly and grades the greeting | ? HUMAN, OPEN | Live provider call and owner judgement. See human items 1 and 3 |

**Score:** 12/14 truths verified. Truths 13 and 14 are human and remain open. None is marked passed.

### Behavioural classification

No truth in this phase asserts a state transition or a cancellation, cleanup or ordering invariant, so none is ⚠️ PRESENT_BEHAVIOR_UNVERIFIED. Truths 1 to 9 are content truths verified by reading the files at HEAD. Targeted content tests exist (`lib/ming-plans.test.ts`, `lib/ming-plan-flows.test.ts`, `lib/ming-build-plan-scene.test.ts`, `lib/example-build-plans.test.ts`, `lib/example-build-plan-view.test.ts`, `lib/ming-plans-docs.test.ts`). They were not re-run here. Truths 1 to 9 are read-verified.

### Code changes since 6eaa6b3

Both changes were read in full at HEAD.

- `lib/ming-build-plan-scene.ts`: `from: must(nodes[index], "scene node").id`, plus the `must` import. `lib/must.ts` throws on `undefined`. The index is in range because the map runs over `nodes.slice(1)`. Behaviour for valid input is unchanged.
- `scripts/tavus-pal.mjs`: `API_TIMEOUT_MS` moved from below the `--connector-add` dispatch to above it. The early dispatch calls `api()` at module load, so the constant must be declared first. It is declared at `:119`, before its first use at `:957`. The change is ordering only.

Neither change touches catalogue content, flows, prompts or token counts.

## Requirements Coverage

| Requirement | Status | Evidence |
| ----------- | ------ | -------- |
| EX-01 | ✓ SATISFIED (content, read-verified at HEAD) | Truths 1-10 |
| EX-02 | ✓ SATISFIED (code verified here; test and gate evidence from the whole-tree preflight at a0104f6) | Truths 11-12 |
| EX-03 | ? NEEDS HUMAN, OPEN | Truth 13. Not marked complete. The repository records conflicting claims (see Documentation Conflicts) |

## Verification Commands and Evidence

Run by this verifier (read-only):

- `git rev-parse --short HEAD` → `a0104f6`; branch `feat/mob-closeout-2`; working tree clean.
- `git diff --stat 6eaa6b3 HEAD` over covered paths. Only `lib/ming-build-plan-scene.ts` and `scripts/tavus-pal.mjs` changed, as described above. The phase VERIFICATION.md changed (prior record, excluded from covered files).
- File reads and greps at HEAD for truths 1-9, 11, 13 and 14.
- `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-45-product-example-build-plans <21 covered files>` → `v3:sha256:3c3b106f3faf1c9700eda2808992a6f13c48bd0fd28d552cab3caa8a4f35447a`.

Supplied with this run, not re-executed by this verifier:

- Offline preflight at a0104f6 (`env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs`): lint, Convex typecheck, Vitest 4469 of 4469, keyless Next build (298 pages; two pre-existing `lib/blog.ts:149` tracing warnings).
- Earlier full Playwright run before the merge: 397 of 397. Includes `e2e/booking-conflict.spec.ts:164` and `e2e/case-study-stage.spec.ts:213`. Not on this phase's covered set.

Not run, by method: builds, tests, dry runs, Tavus or any provider, Convex, Playwright.

## Documentation Conflicts (not blocking; owner decides)

1. **EX-03 execution.** `aimee-45-02-PLAN.md` says the plan is an operator checkpoint, "NOT executed", and "Do not write aimee-45-02-SUMMARY.md". `aimee-45-02-SUMMARY.md` exists and records execution on 2026-10-15 under the owner's answer "1". `ROADMAP.md` (`:98`, `:339`, `:375`) and `REQUIREMENTS.md` (`:66`, `:398`) record EX-03 as done. The summary's `--check` results are live reads that were not repeated here.
2. **Summary commands.** `aimee-45-02-SUMMARY.md` does not record the write flags used. Writes need `--apply` (`scripts/tavus-pal.mjs:30-37`, `:103-105`) and voice writes need `--outbound --apply`. Whether the 2026-10-15 run used them cannot be determined from the record.
3. **Stale CONTEXT.** `aimee-45-CONTEXT.md` still says EX-03 is not done.
4. **Phase state.** `ROADMAP.md:98` says the phase stays open only because live QA is owner-blocked. This verifier keeps the phase open for both live QA and EX-03.

## Open Human and Owner Items

1. Live QA of the five example plans in a live Ming call (owner-run). Open.
2. EX-03 live-state read and, if needed, re-provision with `--apply` after a fresh owner authorisation. Open.
3. Owner greeting grade on a live call. Open.
4. Owner confirmation of the scope of the 2026-10-15 answer "1" (see Documentation Conflicts 1). Open.

None of the four is marked passed.

## Unverified

- Live Tavus PAL prompts, objectives, knowledge documents and Sydney's `TAVUS_CHAPTER_DOCUMENTS` were not read. No provider was called.
- `fetchManifest` (`scripts/tavus-pal.mjs`) was not exercised.
- The `--check` runs cited in `aimee-45-02-SUMMARY.md` were not repeated.
- The five chapter PDFs other than `purple-team.pdf` were checked for page count only; their text was not read.
- Lint, typecheck, build and the test suite were not re-executed by this verifier. Their results are the orchestrator-supplied evidence at a0104f6 cited in truth 12.
- Upstream Swarm claims (`lib/repos.ts`, `example-build-plans.ts` agent-swarm copy) were not re-checked live. Carried as unverified.
- No `SECURITY.md` exists in the phase directory (recorded gap, not created).

---
_Verified: 2026-11-10T18:55:21Z_
_Verifier: Claude (gsd-verifier, re-derivation at HEAD a0104f6)_
