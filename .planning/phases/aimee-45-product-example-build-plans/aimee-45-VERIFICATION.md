---
phase: aimee-45-product-example-build-plans
verified: 2026-11-04T21:58:19Z
status: human_needed
score: 11/14 truths verified at HEAD 6eaa6b3 (truths 11-12 await the orchestrator gate and are not counted here; truth 14 is human)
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
covered_digest: "v3:sha256:cb74d0a4af2ffc0a440b92c628556effc5d182e6194865971be276b397d51105"
behavior_unverified: 8
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 11/14 (record at HEAD 69d2a54, /tmp/swc-verify-out/45/aimee-45-VERIFICATION.md)
  gaps_closed: []
  gaps_remaining:
    - "F1 EX-03 live Tavus copy lags HEAD; operator re-provision with --apply, owner authorisation required (human)"
    - "F2 aimee-45-02-PLAN.md says EX-03 was not executed; aimee-45-02-SUMMARY.md says it was (documentation gap, owner)"
    - "F3 aimee-45-CONTEXT.md is stale (documentation gap, owner or orchestrator)"
    - "F4 REQUIREMENTS.md marks EX-03 complete; ROADMAP.md keeps Phase 45 open (documentation gap, owner)"
    - "F5 lint, typecheck and the full suite are not evidenced here; orchestrator gate at 6eaa6b3 (code evidence gap)"
    - "F6 no SECURITY.md in the phase directory (recorded gap, not created)"
    - "F7 upstream Swarm GitHub facts not re-checked live (carried forward as unverified)"
  regressions: []
  note: "Covered content is byte-identical to the 69d2a54 record for all 21 covered files (git blob comparison). The covered digest is identical to the 69d2a54 record (cb74d0a4) when the same 21 files are hashed. The literal 'not under .planning/' input set gives 24db054f, which omits aimee-45-CONTEXT.md; see the Covered digest section. Targeted tests and both dry-run token counts match the 69d2a54 record. No code criterion fails. Score unchanged at 11/14."
human_verification:
  - test: "Live QA: in a live Ming conversation (meet or voice, owner-run), ask for each of the five example plans (Omega Prime, Agent Substrate, Agent Swarm, Purple Team, Ming). Check the chapter slide shown, the spoken first slice and two open questions, and that Purple Team states nothing on the target changes."
    expected: "Each plan is answered from the catalogue. No price, date, effort or team size is quoted. The Purple Team boundary is stated."
    why_human: "Live provider call and spoken output. No file check can grade a call. Owner-blocked."
  - test: "Operator re-provision of the Tavus PALs and knowledge documents, so that live copy matches HEAD (EX-03). Run the script's own write path with --apply, meet and voice (`node scripts/tavus-pal.mjs --apply` and `node scripts/tavus-pal.mjs --outbound --apply`), then `--check` and `--check --outbound`."
    expected: "Live PAL prompts, objectives, knowledge documents and Sydney's TAVUS_CHAPTER_DOCUMENTS match the repository copy at the chosen HEAD, and both --check runs exit 0."
    why_human: "Provider write. Needs a fresh owner authorisation. The 2026-10-14 authorisation covered phase 38 only. The 2026-10-15 authorisation covered an earlier run that predates the post-provision changes in F1 and the --apply gate added in 43f4c69."
  - test: "Owner greeting grade for the five example plans in the live call."
    expected: "Owner accepts the greeting and the spoken plan answers."
    why_human: "Owner judgement on a live call. Not gradable from the repository."
  - test: "Owner confirms that the recorded answer '1' (2026-10-15) answered a question covering the upload of the five chapter PDFs and the recrawl of the five new knowledge documents."
    expected: "The owner confirms that scope in writing. The question text is not stored in the repository; the scope is taken from aimee-45-02-SUMMARY.md, while aimee-45-02-PLAN.md says the authorisation was not present (F2)."
    why_human: "Owner authorisation is an operator decision. Nothing in the codebase can grant or confirm it."
---

# Phase 45: Product Example Build Plans Verification Report

**Phase Goal:** Ming can sketch Spectrum Web Co's own products as worked examples, in the same shape as the five generic plans, without quoting a price, a date, effort or a team size (ROADMAP.md Phase 45). Requirements EX-01, EX-02, EX-03.
**Verified:** 2026-11-04T21:58:19Z
**Status:** human_needed
**Scope:** This record covers committed HEAD **6eaa6b3** (`docs(auth): add maintenance evidence to the wallet dependency table`), checked in a detached clean worktree at `/tmp/swc-verify-45-r2`. The owner's uncommitted working-tree edits (`app/globals.css`, `app/news/news.css`, `lib/motion/reveal.ts`, `lib/motion/spine.ts`) are excluded. No product source was changed. No provider was called. Nothing was written to the owner repo. The Playwright logs at `/tmp/e2e-6ea-*.log` were not cited: none of those specs covers a phase 45 criterion (see Behavioural coverage).

## Covered digest and what changed since 69d2a54

- **No covered file changed.** `git diff --quiet 69d2a54 6eaa6b3 -- <the 21 covered files>` is empty, and the blob hash of each covered file is identical at both commits. The seven commits between them (`fe84391`, `8c14c5d`, `da6112e`, `3f2c2c0`, `4f78039`, `65492c0`, `6eaa6b3`) touch only auth, security register and guide files.
- **Digest.** The digest printed for the 21 covered files, with `aimee-45-CONTEXT.md` passed explicitly, is `v3:sha256:cb74d0a4af2ffc0a440b92c628556effc5d182e6194865971be276b397d51105`. This equals the 69d2a54 record's digest exactly, so the digest did not change. It is the value recorded above.
- **Why the literal rule gives a different value.** Passing only the non-`.planning/` files and the phase directory gives `v3:sha256:24db054fa41bbb2c4acc425488d3e74cf400c4a66a1dc102066a8b084c6bd00c`. The fingerprint's own phase-directory scan picks up four of the five phase files and omits `aimee-45-CONTEXT.md`. The difference is that one input, not any content. Because `covered_files` lists CONTEXT.md, the digest must include it, so the recorded value is cb74.
- **The committed in-repo record (`d4c1c181…`, 2026-11-01T02:16Z) is a different and older state.** Its covered list omits `scripts/tavus-pal.mjs`. Hashing its covered list at HEAD (with CONTEXT.md and without the script) gives `7341a42d…`, which matches neither record. Five covered files changed on 2026-11-02, after that record was written: `lib/example-build-plans.ts` and `lib/ming-plans.ts` (`4602262`), `lib/ming-build-plan-scene.ts` and `lib/ming-plan-flows.ts` (`1255083`), and `scripts/tavus-pal.mjs` (`68de8f2`, `43f4c69`). [INFERENCE] The in-repo digest was computed over content from before those commits; I did not recompute it at an older commit.

## Goal achievement: observable truths

| # | Truth | Status | Evidence at 6eaa6b3 |
|---|-------|--------|---------------------|
| 1 | `omega-prime` has spoken draft, first slice, two open questions, two shapes | ✓ VERIFIED | `lib/ming-plans.ts:139-164`: spoken `:143`, firstSlice `:145`, openQuestions `:146-149` (two), shapes a/b `:151-163` |
| 2 | `agent-substrate` has the same four elements | ✓ VERIFIED | `lib/ming-plans.ts:165-189`: spoken `:169`, firstSlice `:170`, openQuestions `:171-174` (two), shapes `:176-188` |
| 3 | `agent-swarm` has the same four elements | ✓ VERIFIED | `lib/ming-plans.ts:190-215`: spoken `:194` "fail-closed gate", firstSlice `:196`, openQuestions `:197-200`, shapes `:202-214` |
| 4 | `purple-team` has the same four elements; first slice changes nothing on the target | ✓ VERIFIED | `lib/ming-plans.ts:216-240`; firstSlice `:221` "It changes nothing on the target."; openQuestions `:222-225`; shapes `:227-239` |
| 5 | `ming` has the same four elements | ✓ VERIFIED | `lib/ming-plans.ts:241-265`: spoken `:244-245`, firstSlice `:246`, openQuestions `:247-250`, shapes `:252-264` |
| 6 | Each of the five has a four-step flow | ✓ VERIFIED | `lib/ming-plan-flows.ts:40-45` (omega-prime), `:46-51` (agent-substrate), `:52-57` (agent-swarm), `:58-63` (purple-team), `:64-69` (ming). Behavioural: `lib/ming-plan-flows.test.ts` "has a four-step flow for every build plan" passes in the targeted run |
| 7 | Each of the five has a one-page chapter PDF | ✓ VERIFIED (read only) | `file`: 1 page each for `docs/ming/presentations/{omega-prime,agent-substrate,agent-swarm,purple-team,ming}.pdf`. `pdftotext` text matches the plan wording and ends "A draft, not agreed scope." No test asserts it |
| 8 | Each of the five has a short practice flow and a practice mock | ✓ VERIFIED (read only) | Flow headings `docs/ming/10-sample-meeting-transcripts.md`: `## Flow: omega-prime` `:83`, `agent-substrate` `:93`, `agent-swarm` `:103`, `purple-team` `:113`, `ming` `:123`. Mocks `docs/ming/32`-`36` present (5.0–5.4 KB each), line 7 "This is practice." in each. Quote scan for `$`, currency, durations, team sizes and "price" finds no quote. No test asserts it |
| 9 | The five generic plans are unchanged (EX-02) | ✓ VERIFIED (git) | `git diff 6eeb67e HEAD -- lib/ming-plans.ts` changes one line, `:207` (Swarm shape a: "signed" removed, `4602262`). Generic entries `lib/ming-plans.ts:17-138` untouched. `git diff 6eeb67e HEAD -- lib/ming-plan-flows.ts` only appends `flowFor` at `:71-75` (`1255083`); generic flows `:10-39` untouched |
| 10 | Purple Team is a posture ledger that changes nothing on the target (EX-02) | ✓ VERIFIED | `lib/example-build-plans.ts` purple-team block `:568-619`: outOfScope `:587` "It changes nothing on the target.", sequence `:594` "Nothing on the target changes." Test `lib/example-build-plans.test.ts` "changes nothing on the target" passes |
| 11 | Tests pass (EX-02) | ◐ PARTIAL, not counted | Targeted run at HEAD 6eaa6b3: 7 files, 45 tests passed, exit 0 (`/tmp/swc-verify-out2/45/vitest-targeted.txt`). The full suite was not run here (method). Orchestrator gate pending (F5) |
| 12 | Lint and typecheck pass (EX-02) | ◐ NOT RUN HERE, not counted | Not run here (method). Orchestrator gate pending (F5) |
| 13 | Both PAL dry-run prompts stay under 5,000 tokens (EX-02) | ✓ VERIFIED | `node scripts/tavus-pal.mjs --dry-run --skip-documents` exit 0, "about 4957 tokens"; `--outbound` exit 0, "about 4950 tokens" (`scripts/tavus-pal.mjs:939`). Both values equal the 69d2a54 record. Behavioural: `lib/tavus-pal-script.test.ts:47` asserts `promptTokens(output) < PROMPT_TOKEN_LIMIT` and passes |
| 14 | Chapters and knowledge documents are on Tavus; Sydney holds the eleven-chapter map (EX-03) | ? UNCERTAIN (human) | Code side: `scripts/tavus-pal.mjs:52` `PLAN_IDS = Object.keys(BUILD_PLANS)` (ten keys, `lib/ming-plans.ts:17,41,66,92,113,139,165,190,216,241`); `:713` `CHAPTERS = ["how-we-build", ...PLAN_IDS]` (eleven entries). Live Tavus and Sydney state was not read. Operator item, open |

**Score:** 11/14. Truths 1-10 and 13 are verified at HEAD. Truths 11 and 12 are not counted here: the targeted run passes, but the full suite, lint and typecheck belong to the orchestrator's gate. Truth 14 is human.

### Write path at HEAD (affects EX-03 operator step)

Commit `43f4c69` ("writes need --apply; a bare run only previews") changed the script. At HEAD:

- `scripts/tavus-pal.mjs:30-33`: `apply = --apply`; `dryRun = --dry-run || (!apply && !check)`. A run without `--apply` writes nothing, and `--check` cannot be combined with `--apply` (`:34-37`).
- `scripts/tavus-pal.mjs:875-940`: the dry-run branch prints the prompt, objectives, tools and manifest status and calls `process.exit(0)` at `:940` before any `api()` call. With `--skip-documents` it does not fetch the manifest (`:880`).
- `scripts/tavus-pal.mjs:102-109`: the script's own usage text gives the write commands. Create and update need `--apply`; the voice profile needs `--outbound --apply`; `--check [--outbound]` is read-only.

The 02 summary's EX-03 commands are not recorded with flags, so they cannot be checked against this gate. The owner's re-provision must use `--apply`.

### Required artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `lib/ming-plans.ts` | ✓ VERIFIED | Five catalogue entries `:139`, `:165`, `:190`, `:216`, `:241`; generic plans `:17-138` untouched |
| `lib/ming-plan-flows.ts` | ✓ VERIFIED | Four-step flows for the five `:40-69`; `flowFor` `:71-75` |
| `lib/ming-build-plan-scene.ts` | ✓ VERIFIED | Pattern lines for the five `:53-57`; `flowFor` call site `:84` |
| `lib/example-build-plans.ts` | ✓ VERIFIED | `ming` `:520-522`; `agent-swarm` `:296-298` with "fail-closed" `:310` and "two automatic rework loops" `:312`; `omega` `:411-413` with `catalogueIds: ["omega", "omega-prime"]`, so `omega-prime` resolves to example `omega`; purple-team `:568-619` |
| `docs/ming/presentations/*.pdf` (five) | ✓ VERIFIED (read only) | One page each; text matches plan copy |
| `docs/ming/32`-`36` mock meetings | ✓ VERIFIED (read only) | Present; "This is practice" statement at line 7 in each |
| `docs/ming/10-sample-meeting-transcripts.md` | ✓ VERIFIED (read only) | Five `## Flow:` sections `:83-123` |
| `scripts/tavus-pal.mjs` | ✓ VERIFIED | `PLAN_IDS` `:52`; enums `:684`, `:772`, `:817`; `CHAPTERS` `:713`; write gate `:30-37`; dry run exits `:940` |
| `aimee-45-02-SUMMARY.md` | ✓ VERIFIED as a record | States the owner's 2026-10-15 "1" and the provision result. Not re-performed. See F2 |

### Key link verification

| From | To | Via | Status |
|------|----|-----|--------|
| `ming-plans.ts` `BUILD_PLANS` | `tavus-pal.mjs` PLAN_IDS, CHAPTERS, plan enums | `Object.keys(BUILD_PLANS)` | ✓ WIRED (`:52`, `:684`, `:713`, `:772`, `:817`) |
| `ming-plan-flows.ts` `PLAN_FLOWS` | draft-notes page and scene | `Record<PlanId, ...>`, plus `flowFor` | ✓ WIRED; typed at build, pinned by `ming-plan-flows.test.ts` |
| `example-build-plans.ts` | draft UI | `EXAMPLE_BUILD_PLANS`, `exampleBuildPlan` | ✓ WIRED (`:628-630`); UI component not re-read in this pass |
| Dry-run prompt | live Tavus PAL | PAL update via `--apply` | ? UNCERTAIN, live state not read (F1) |

### Upstream Swarm claims

At HEAD, `lib/repos.ts:98-107` holds `visibility: "public"`, `license: null`, `hosts: ["Omp", "Claude Code"]` and `counts.agents: 30`. The copy at `example-build-plans.ts:300-313` draws on these. The live GitHub checks from the prior record (2026-11-01) were not repeated and are carried forward as unverified (F7).

## Test and command evidence

- `npx vitest run lib/ming-plans.test.ts lib/ming-plan-flows.test.ts lib/ming-build-plan-scene.test.ts lib/example-build-plans.test.ts lib/example-build-plan-view.test.ts lib/ming-plans-docs.test.ts lib/tavus-pal-script.test.ts`: exit 0, 7 files, 45 tests passed. Log `/tmp/swc-verify-out2/45/vitest-targeted.txt`.
- `node scripts/tavus-pal.mjs --dry-run --skip-documents`: exit 0, 4957 tokens. Log `/tmp/swc-verify-out2/45/dryrun-meet.txt`.
- `node scripts/tavus-pal.mjs --dry-run --skip-documents --outbound`: exit 0, 4950 tokens. Log `/tmp/swc-verify-out2/45/dryrun-voice.txt`.
- Both dry runs and the vitest run were made with `TAVUS_API_KEY`, `TAVUS_PAL_ID`, `TAVUS_OUTBOUND_PAL_ID` and `CONVEX_DEPLOY_KEY` unset, after `source /tmp/gates/env.sh && hash -r`.
- Digest: `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-45-product-example-build-plans .planning/phases/aimee-45-product-example-build-plans/aimee-45-CONTEXT.md <16 non-.planning covered files>`, run in the worktree. Printed digest copied verbatim. The variant without CONTEXT.md printed `24db054f…` (see the Covered digest section).
- Not run here, per method: lint, typecheck, build, the full suite, Playwright, live Tavus, Convex or any provider.

## Requirements coverage

| Requirement | Status | Evidence |
|-------------|--------|----------|
| EX-01 | ✓ SATISFIED (content, read-verified) | Truths 1-8 |
| EX-02 | ◐ PARTIAL | Truths 9, 10, 13 verified. Truths 11 and 12 (full suite, lint, typecheck) await the orchestrator gate |
| EX-03 | ? NEEDS HUMAN | Truth 14. Recorded as executed 2026-10-15 in `aimee-45-02-SUMMARY.md`; contradicted by `aimee-45-02-PLAN.md` (F2). Live state not read. Re-provision with `--apply` is the open operator item |

## Behavioural coverage

`behavior_unverified: 8`. Truths 1-5 (catalogue content), 7 (chapter PDFs), 8 (practice flows and mocks) and 9 (generic plans unchanged, by git) have no targeted test that asserts their content. Truths 6, 10 and 13 have targeted behavioural tests that pass. Truth 4's "changes nothing" firstSlice wording is not asserted by a test; the outOfScope wording is. No Playwright spec asserts the five example plans in the draft UI: the `build-plan`-like hits in `e2e/case-study-stage.spec.ts`, `e2e/mobile-fit.spec.ts` and `e2e/stage.spec.ts` are public case-study and tool pages.

## Findings for the owner and orchestrator

No code criterion fails. The findings below are gaps in evidence or documentation. None is fixed here.

**F1. Live Tavus copy lags HEAD (EX-03 operator item, re-verified).** `git log --since=2026-10-15` shows these knowledge documents changed after the 2026-10-15 provision, which recrawled only `07`, `09` and `10` (`aimee-45-02-SUMMARY.md:20`): `docs/ming/01`, `02`, `03`, `04`, `29` (`4602262`, 2026-11-02); `01`, `04`, `05`, `06`, `19`, `29` (`1cdf374`, 2026-10-30); `01`, `02`, `03`, `04`, `29` (`914669a`, 2026-10-27); `01`, `02`, `04`, `09`, `19`, `26`, `29` (`aecdb2c`, 2026-10-19); plus `README.md` in `4602262`, `dbb251a`, `554d52a`, `4e1f2e0`. The example copy in `lib/example-build-plans.ts:312` ("rework loops") and `lib/ming-plans.ts:207` ("fail-closed") also changed in `4602262`. Fix: owner authorises a fresh provision, and the operator runs `node scripts/tavus-pal.mjs --apply` and `node scripts/tavus-pal.mjs --outbound --apply`, then both `--check` runs exit 0.

**F2. The plan and the summary for EX-03 contradict each other (re-verified).** `aimee-45-02-PLAN.md:17-20`, `:28` and `:39-41` say the plan is not executed, no SUMMARY is written, and the authorisation "is not present. Stop." `aimee-45-02-SUMMARY.md:11-13` says the owner answered "1" on 2026-10-15 and the run was executed. The repository holds no artefact of the answer. Fix: the owner records the authorisation text, then the PLAN is amended to show it was executed, or the SUMMARY's execution claim is withdrawn.

**F3. `aimee-45-CONTEXT.md` is stale (re-verified).** Line 4 says "Operator step not started", and line 31 says `TAVUS_CHAPTER_DOCUMENTS` "still names the original six chapters". `aimee-45-02-SUMMARY.md:19` says Sydney was set to the eleven-pair map. Fix: the owner or orchestrator marks CONTEXT.md as a 2026-10-15 snapshot, or updates it.

**F4. Requirement and roadmap state disagree (re-verified).** `.planning/REQUIREMENTS.md:67` marks EX-03 `[x]` with "Done 2026-10-15" and `:390` "Complete". `.planning/ROADMAP.md:98` keeps Phase 45 open ("The phase stays open only because v2.2 live QA is still owner-blocked") and `:375` says "EX-03 executed 2026-10-15". Fix: the owner decides whether EX-03 is complete and aligns the three documents.

**F5. Lint, typecheck and the full suite are not evidenced here.** The orchestrator should run `npm run lint`, the typecheck and the full `npx vitest run` at 6eaa6b3. The 01 summary's gate figures (`aimee-45-01-SUMMARY.md:71`: 102 files, 1541 tests, from the orchestrator's PR #37 run) are undated in that file and are not evidence for 6eaa6b3.

**F6. No security evidence for this phase.** `ls .planning/phases/aimee-45-product-example-build-plans/` shows no `SECURITY.md`. This is a recorded gap and was not created here.

**F7. Upstream Swarm facts not re-checked live.** The live GitHub checks were not repeated at HEAD. Carry forward the prior record's 2026-11-01 result only as a dated snapshot.

## Open owner and operator items (phase 45)

1. Live QA of the five example plans in a live Ming call. Owner-run. Open. Cannot be graded from the repository.
2. Operator re-provision of Tavus PALs and knowledge (EX-03), with `--apply`, after F1. Needs a fresh owner authorisation. Open.
3. Owner greeting grade. Open. Owner judgement on a live call.
4. Owner confirmation that the 2026-10-15 answer "1" covered the chapter PDF upload and the five knowledge recrawls (see F2). Open.

None of the four is marked passed. Phase 34 remains deferred and is out of scope.

## Unverified

- Live Tavus PAL prompts, objectives, knowledge documents and Sydney's `TAVUS_CHAPTER_DOCUMENTS` were not read. No provider was called.
- `fetchManifest` (`scripts/tavus-pal.mjs:880-885`) was not exercised because the dry runs used `--skip-documents`, so the live knowledge manifest was not checked.
- The `--check` runs cited in `aimee-45-02-SUMMARY.md` were not repeated; they are live reads.
- The in-repo record's digest `d4c1c181…` was not reproduced at an earlier commit (see the Covered digest section).
- Lint, typecheck, build and the full suite were not run (method; see F5).
- Upstream Swarm claims were not re-checked (see F7).

---
_Verified: 2026-11-04T21:58:19Z_
_Verifier: Claude (gsd-verifier, re-derivation at HEAD 6eaa6b3)_
