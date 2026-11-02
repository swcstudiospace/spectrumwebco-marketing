---
phase: aimee-45-product-example-build-plans
verified: 2026-11-01T02:16:05Z
status: human_needed
score: 13/14 must-haves verified in the repository (EX-03 live Tavus state open, operator item)
covered_files:
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-01-PLAN.md
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-01-SUMMARY.md
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-02-PLAN.md
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-02-SUMMARY.md
  - .planning/phases/aimee-45-product-example-build-plans/aimee-45-CONTEXT.md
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
covered_digest: "v3:sha256:d4c1c18195adb0e1d9de9f223f82802cf2ba9e6ce58962ea2f15b74c0eae6c09"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 13/14
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Live QA: in a live Ming conversation (meet or voice, owner-run), ask for each of the five example plans (Omega Prime, Agent Substrate, Agent Swarm, Purple Team, Ming). Check the chapter slide shown, the spoken first slice and two open questions, and that Purple Team states nothing on the target changes."
    expected: "Each plan is answered from the catalogue. No price, date, effort or team size is quoted. The Purple Team boundary is stated."
    why_human: "Live provider call and spoken output. No file check can grade a call. Owner-blocked."
  - test: "Operator re-provision of the Tavus PALs and knowledge after the copy changes of 2026-10-31, 2026-11-01 (commits 6d5fd98 and 7cf99ec) and 2026-11-01 (commit cd2424d, lib/example-build-plans.ts:312 'automatic rework loops')."
    expected: "Live PAL prompts, objectives and knowledge documents match the repository copy, and checks exit 0."
    why_human: "Provider write. Needs a fresh owner authorisation. The 2026-10-14 authorisation covered phase 38 only, and the 2026-10-15 authorisation covered the earlier EX-03 run, which predates all three commits."
  - test: "Owner greeting grade for the five example plans in the live call."
    expected: "Owner accepts the greeting and the spoken plan answers."
    why_human: "Owner judgement on a live call. Not gradable from the repository."
  - test: "Owner confirms that the recorded answer \"1\" (2026-10-15) answered a question covering the upload of the five chapter PDFs and the recrawl of the five new knowledge documents."
    expected: "The owner confirms that scope. The question text is not stored in the repository, so the scope is taken from aimee-45-02-SUMMARY.md."
    why_human: "Owner authorisation is an operator decision. Nothing in the codebase can grant or confirm it."
---

# Phase 45: Product Example Build Plans Verification Report

**Phase Goal:** Ming can sketch Spectrum Web Co's own products as worked examples, in the same shape as the five generic plans, without quoting a price, a date, effort or a team size (ROADMAP.md Phase 45). Requirements EX-01, EX-02, EX-03.
**Verified:** 2026-11-01T02:16:05Z
**Status:** human_needed
**Re-verification:** Yes. Previous report: 2026-11-01T01:24:24Z, human_needed, 13/14. The covered digest was stale because `lib/example-build-plans.ts:312` changed in `cd2424d` ("automatic retries" became "automatic rework loops"). The new covered digest is `v3:sha256:d4c1c181…`.

Evidence basis: HEAD is `f3f152e`. Code truths are from direct reads of the working tree at HEAD (grep, sed, `git diff`, `file`, `pdftotext`). Upstream Swarm claims are checked against live GitHub, `swcstudiospace/swarm@main`, through `gh api`. Test, lint, typecheck and build claims are cited from `/tmp/swc-orch/preflight-a0e7a01.log` and `/tmp/swc-orch/tsc-a0e7a01.log`. `a0e7a01` is an ancestor of HEAD. The only later changes are `README.md` and `docs/auth/bundle-size.md`, which are outside the covered files. Two commands were run here: `gsd-tools query verification.fingerprint` to regenerate the digest, and the offline dry run `node scripts/tavus-pal.mjs --dry-run --skip-documents [--outbound]`, which makes no provider call. No test, build, lint, tsc or Playwright was run. No provider (Tavus, Convex, Daily) was called.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `omega-prime` has spoken draft, first slice, two open questions, two shapes | ✓ VERIFIED | `lib/ming-plans.ts:139-164` (spoken, firstSlice, openQuestions x2, shapes a/b) |
| 2 | `agent-substrate` has the same four elements | ✓ VERIFIED | `lib/ming-plans.ts:165-189` |
| 3 | `agent-swarm` has the same four elements | ✓ VERIFIED | `lib/ming-plans.ts:190-215`; "fail-closed gate" wording at `:207` |
| 4 | `purple-team` has the same four elements; first slice changes nothing on the target | ✓ VERIFIED | `lib/ming-plans.ts:216-240`; firstSlice `:221` "It changes nothing on the target." |
| 5 | `ming` has the same four elements | ✓ VERIFIED | `lib/ming-plans.ts:241` (spoken, firstSlice, openQuestions, shapes a/b) |
| 6 | Each of the five has a four-step flow | ✓ VERIFIED | `lib/ming-plan-flows.ts:40` (omega-prime), `:46`, `:52`, `:58` (purple-team), `:64` (ming). Each has four `step` rows |
| 7 | Each of the five has a one-page chapter PDF | ✓ VERIFIED | `docs/ming/presentations/{omega-prime,agent-substrate,agent-swarm,purple-team,ming}.pdf`, each one page per `file`; text matches the plan wording (earlier `pdftotext` check, PDFs unchanged since 3c3ffd4) |
| 8 | Each of the five has a short practice flow and a practice mock | ✓ VERIFIED | Practice flows: `docs/ming/10-sample-meeting-transcripts.md:83`, `:93`, `:103`, `:113`, `:123`. Practice mocks: `docs/ming/32-mock-meeting-omega-prime.md`, `33-...agent-substrate.md`, `34-...agent-swarm.md`, `35-...purple-team.md`, `36-...ming.md` |
| 9 | The five generic plans are unchanged (EX-02) | ✓ VERIFIED | `git diff 3c3ffd4 HEAD -- lib/ming-plans.ts lib/ming-plan-flows.ts lib/ming-build-plan-scene.ts` is empty. Generic plans are `lib/ming-plans.ts:17-138`, untouched |
| 10 | Purple Team is a posture ledger that changes nothing on the target (EX-02) | ✓ VERIFIED | `lib/example-build-plans.ts:587` "It changes nothing on the target."; `:594` "Nothing on the target changes."; `lib/example-build-plans.test.ts:80` asserts `outOfScope` contains "changes nothing on the target". `:79` asserts the Purple Team definition-of-done phrase "no public product page". The `:594` sentence is not asserted by a test |
| 11 | Tests pass (EX-02) | ✓ VERIFIED | `preflight-a0e7a01.log:29-30` Test Files 196 passed (196), Tests 4032 passed (4032); `:34` "ok test". `a0e7a01` is an ancestor of HEAD and includes `cd2424d` |
| 12 | Lint and typecheck pass (EX-02) | ✓ VERIFIED | `preflight-a0e7a01.log:15` "ok lint" (0 errors, 1 warning in `lib/meetings-plan-sms.test.ts`, lines 9-11, unrelated); `:20` "ok typecheck:convex"; `:229` "ok build". `tsc-a0e7a01.log` reads `tsc_rc=0` |
| 13 | Both PAL dry-run prompts stay under 5,000 tokens (EX-02) | ✓ VERIFIED | Dry run here: meet "about 4957 tokens", voice "about 4950 tokens" (script estimate, characters/4, `scripts/tavus-pal.mjs:926`, `:1263`). `preflight-a0e7a01.log:2-3` reports the same figures |
| 14 | Chapters and knowledge documents are on Tavus after the owner authorisation; Sydney holds the eleven-chapter map (EX-03) | ? UNCERTAIN (human) | Code side: `scripts/tavus-pal.mjs:701` `CHAPTERS = ["how-we-build", ...PLAN_IDS]` gives 11 entries (`:46` PLAN_IDS = the 10 catalogue plans). Recorded execution: `aimee-45-02-SUMMARY.md` (2026-10-15, both PALs updated, 48 documents ready, `--check` exit 0). Live Tavus and Sydney state was not re-read. Operator item, open |

**Score:** 13/14 verified in the repository. Truth 14 is open because it depends on live provider state.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/ming-plans.ts` | Five catalogue entries, generic plans untouched | ✓ VERIFIED | `:139`, `:165`, `:190`, `:216`, `:241` |
| `lib/ming-plan-flows.ts` | Four-step flows for the five | ✓ VERIFIED | `:40-69` |
| `lib/ming-build-plan-scene.ts` | Scene patterns for the five | ✓ VERIFIED | `:53-56` (ming follows) |
| `lib/example-build-plans.ts` | Client-readable product examples | ✓ VERIFIED | Wired: `components/draft/OrbitPanels.tsx:9`, `:353` renders `ExampleBuildPlans`. Swarm count from the registry `:61`, runtimes `:62`, autonomy `:311`, rework `:312`; purple-team block `:569-630` |
| `docs/ming/presentations/*.pdf` (five) | One page each | ✓ VERIFIED | 1 page each; text matches plan copy |
| `docs/ming/32`-`36` mock meetings | Practice mocks | ✓ VERIFIED | Present; no stale "signed", "retries" or count wording |
| `docs/ming/10-sample-meeting-transcripts.md` | Practice flows | ✓ VERIFIED | Five `## Flow:` sections, `:83-123` |
| `aimee-45-02-SUMMARY.md` | EX-03 record | ✓ VERIFIED (as record) | States the owner's 2026-10-15 "1" authorisation and the provision result. Not re-performed |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `ming-plans.ts` `PLAN_IDS` | `tavus-pal.mjs` CHAPTERS, skill enum, lookup tool | `Object.keys(BUILD_PLANS)` | ✓ WIRED | `scripts/tavus-pal.mjs:46`, `:243`, `:672`, `:701` |
| `ming-plan-flows.ts` `PLAN_FLOWS` | draft-notes page | `Record<PlanId, ...>` typed | ✓ WIRED | Type-checked at build (truth 12) |
| `example-build-plans.ts` | `OrbitPanels` | `ExampleBuildPlans` component | ✓ WIRED | `components/draft/OrbitPanels.tsx:9`, `:353` |
| Dry-run prompt | Tavus PAL | live PAL update | ? UNCERTAIN | Dry run verified offline. Live PAL state not read |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Produces Real Data | Status |
|----------|------|--------|--------------------|--------|
| `example-build-plans.ts` Swarm count | `SWARM_AGENTS` | `lib/repos.ts:107` `counts.agents: 30` | Yes (registry value, matches live upstream, see below) | ✓ FLOWING |
| `example-build-plans.ts` Swarm runtimes | `SWARM_RUNTIMES` | `lib/repos.ts:104` `hosts: ["Omp", "Claude Code"]` | Yes (matches live README, see below) | ✓ FLOWING |
| PAL prompt | `systemPrompt` | `BUILD_PLANS` and `example` copy at build time | Yes | ✓ FLOWING (dry run) |

### Upstream Claims (live GitHub, `swcstudiospace/swarm@main`, read 2026-11-01)

| Claim in copy | Location | Live evidence | Status |
|---------------|----------|---------------|--------|
| 30 specialised agents, A01 to A30 | `example-build-plans.ts:300` (via `SWARM_AGENTS`) | `README.md:3` "a distributed swarm of 30 specialized AI agents"; roster ends at A30 (`README.md:71`) | ✓ VERIFIED (previously unchecked) |
| "Failed work gets at most two automatic rework loops, then goes to arbitration and, if still unresolved, to a person." | `example-build-plans.ts:312` | `README.md:81` "Bounded rework (max 2 auto loops) → arbitration → human escalation"; `swarm/taskstore.py:56` `MAX_REWORK_LOOPS = 2`; `:237-242` the cap moves the task to ESCALATED; `AGENTS.md:55` "The 3rd failure (`MAX_REWORK_LOOPS=2`) moves the task to ESCALATED" | ✓ VERIFIED |
| "public on GitHub with no licence file" | `example-build-plans.ts:300` | Repository `visibility: public`, `license: null`; `contents/LICENSE` returns 404 | ✓ VERIFIED |
| "Agents run as Omp or Claude Code subagents" | `example-build-plans.ts:313` (via `SWARM_RUNTIMES`) | `README.md:94` `--runtime omp`, "`--runtime claude` also supported", README "Runnable swarm (Claude Code subagents)". `scripts/swarm_run.py:337` `RUNTIMES = ("claude", "grok", "omp")`; `:364-365` grok headless dispatch refused. The copy lists the two dispatchable runtimes and omits the refused one | ✓ VERIFIED (consistent with dispatch) |

The Swarm claims match the owner's decision on the count (30). The live default branch, `main`, agrees with the registry.

### Requirements Coverage

| Requirement | Status | Evidence |
|-------------|--------|----------|
| EX-01 | ✓ SATISFIED | Truths 1-8 |
| EX-02 | ✓ SATISFIED | Truths 9-13 |
| EX-03 | ? NEEDS HUMAN | Truth 14. Recorded as executed 2026-10-15. Live state open. Re-provision is an operator item |

No orphaned requirements: REQUIREMENTS.md maps EX-01, EX-02 and EX-03 to Phase 45, and both plans declare these IDs.

### Changes since the previous verification

- `cd2424d` (2026-11-01) changed `lib/example-build-plans.ts:312` from "at most two automatic retries" to "at most two automatic rework loops". This is the only change to a covered file since `3c3ffd4`. `git diff 3c3ffd4 HEAD` over the covered paths shows one line changed, so the digest change is explained by this line alone.
- Later commits on the path to HEAD (`f53af40`, `a0e7a01`, `05da525`, `f3f152e`) did not change a covered file for this phase. `a0e7a01..HEAD` changes `README.md` and `docs/auth/bundle-size.md` only.
- The same wording appears in `content/blog/bots-vs-agents.md:143` ("two automatic rework loops"). That file is outside the covered set and does not enter the digest.
- Dry-run token figures are unchanged: meet 4957, voice 4950 (matches `preflight-a0e7a01.log:2-3`).
- The previous "Unverified" bullets on the Swarm count and licence are closed by the live GitHub checks above.
- Earlier copy changes from `6d5fd98` and `7cf99ec` (Swarm "signed" removed, `ming-plans.ts:207`, count restored to 30) are unchanged in this pass.

### Anti-Patterns Found

None. A grep of the phase's product files for TBD, FIXME, XXX, TODO, HACK, PLACEHOLDER, "coming soon" and "not yet implemented" returned no matches. A grep of `lib/ming-plans.ts`, `lib/ming-plan-flows.ts`, `lib/ming-build-plan-scene.ts` and `lib/example-build-plans.ts` for prices, currency, durations, effort and team-size terms returned only two code comments (`lib/ming-plan-flows.ts:7`, `lib/ming-build-plan-scene.ts:35`), which say the plans are never a quote. The plan copy has none. The boundary sentences that mention commercial terms say they stay with Ove.

### Security Gate

No `SECURITY.md` exists in this phase directory. This is a recorded gap. It was not created here. The open threats T-34-SC and T-56-02 belong to phases 34 and 56. Phase 45 has no security evidence that closes them, so both stay open.

### Open owner and operator items (phase 45)

1. Live QA of the five example plans in a live Ming call. Owner-run. Open. Cannot be graded from the repository.
2. Operator re-provision of the Tavus PALs and knowledge. Needs fresh owner authorisation. Open. The repository copy changed after the 2026-10-15 provision: `6d5fd98` and `7cf99ec` (2026-10-31 and 2026-11-01), and `cd2424d` (2026-11-01, `lib/example-build-plans.ts:312`). The live copy is therefore out of date until re-provision.
3. Owner greeting grade. Open. Owner judgement on a live call.
4. Owner confirmation that the 2026-10-15 answer "1" covered the chapter PDF upload and the five knowledge recrawls. Open. Owner authorisation only; the question text is not stored in the repository.

None of these four is marked passed. Phase 34 remains deferred and is out of scope.

### Unverified

- Live Tavus PAL prompts, objectives, knowledge documents and Sydney's `TAVUS_CHAPTER_DOCUMENTS` were not read. No provider was called.
- Live copies of `docs/ming/01-what-we-build.md`, `02`, `03` and `29` were not re-read after the 2026-10-15 upload. They changed in `6d5fd98` and `7cf99ec`.
- Upstream Swarm checks are a snapshot of `main` at 2026-11-01T02:16Z. Later upstream changes are not covered.
- `/tmp/swc-orch/tsc-30.log` is empty and is not cited. The typecheck claim now cites `tsc-a0e7a01.log` (`tsc_rc=0`) and `preflight-a0e7a01.log:20`.

---
_Verified: 2026-11-01T02:16:05Z_
_Verifier: Claude (gsd-verifier)_
