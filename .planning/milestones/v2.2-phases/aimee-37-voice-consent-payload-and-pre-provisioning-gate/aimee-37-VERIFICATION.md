---
phase: 37-voice-consent-payload-and-pre-provisioning-gate
verified: 2026-11-02
status: human_needed
score: 2/3 success criteria met in code; SC3 full gate unverified at HEAD
head: 3168136
previous_verification_head: a147187
re_verification:
  previous_status: passed
  previous_head: a147187
  head: 3168136
  changed_covered_inputs:
    - "app/api/tavus/tools/voice-followup/route.test.ts: 164695c deleted the authored-voice-tool describe block (render-to-route proof). 3168136 restores it as a behavior test: the authored swc_prepare_voice_followup tool is read from the dry run's printed '--- meeting tools' contract, rendered by the documented exact-placeholder rule, and fed to the route."
    - "Earlier wave-2 commits (68de8f2, 164695c, a6feb4e, ce2c226) changed scripts/tavus-pal.mjs, lib/preflight.ts, scripts/preflight.mjs, package.json, lib/tavus-pal-script.test.ts, convex/voice.ts and convex/meetings.test.ts. Their consent logic and gate steps were re-read at HEAD; see Evidence basis."
  criteria_changed:
    - "SC1: partial (ce2c226) -> met in code (3168136). Live delivery is still phase 40 CALL-05."
  gaps_closed:
    - "GAP-1: render-to-route proof restored by 3168136; route.test.ts 49/49 pass at HEAD."
  gaps_remaining:
    - "GAP-2: npm run preflight has not been run at HEAD. SC3 stays unverified."
    - "GAP-3 (docs): MEETINGS-SETUP.md:74 says five steps (the gate runs seven); :76 omits XAI_."
  regressions: []
coincidental_reliance_items:
  - truth: "Authored template renders to native boolean true (Tavus exact-placeholder rule)"
    class: "external-documented, render modelled in test"
    note: "3168136 renders the authored body_template with a test-local renderer that follows the documented Tavus rule (https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery). Tavus's own renderer is not observed here. The live render is CALL-05, phase 40."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 37: Voice Consent Payload and Pre-Provisioning Gate Verification Report

**Phase Goal:** The provisioned voice tool sends consent the route accepts, and the complete v2.2 code set passes the gate that must be green before any PAL is re-provisioned (FIX-01, FIX-08).
**Type (ROADMAP.md:188):** Code (executable now; the dry runs make no provider write).
**Verified:** 2026-11-02, at HEAD `3168136`.
**Status:** human_needed. All code criteria have test or code evidence at HEAD. What remains is the full gate run (SC3) and owner decisions (OD-9, live delivery).
**Re-verification:** Yes. The a147187 report is superseded. Its SC1 proof was removed in 164695c and is restored by 3168136.

## Evidence basis

Read at HEAD `3168136` (read-only grep and file reads):

- Consent schema and body template: `scripts/tavus-pal.mjs:794-805` (`type: "boolean"` at :798, `required: ["consent"]` at :802, `body: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" }` at :805).
- Restored proof: `app/api/tavus/tools/voice-followup/route.test.ts:208-315`, describe "authored voice tool configuration (no PAL execution)". It reads the tool from the dry run's own printed contract (:236-262), renders `body_template` with the exact-placeholder rule (:215-232, :263-269), pins the schema and template (:270-287), forwards native true to `voice:startVoice` (:288-298), and refuses rendered `"true"`, `false`, `"yes"` and missing consent with no backend call (:299-315).
- Route: `app/api/tavus/tools/voice-followup/route.ts:12` refuses `args.consent !== true` before the lookup; `:19` forwards `consent: true`.
- Backend: `convex/voice.ts:117` `consent: v.boolean()`; `:120` refuses unless `=== true`.
- Drift row: `lib/tavus-drift.ts:189-240` (`tools.<name>.types`). Tests at `lib/tavus-drift.test.ts:375` and nearby.
- Gate: `lib/preflight.ts:7` (`PROMPT_TOKEN_LIMIT` 5000), `:9` (`VOICE_PROMPT_TOKEN_LIMIT` 3500), `:12` (strip prefixes including `XAI_`); `scripts/preflight.mjs:34-57` (meet, voice and phone dry-run loops with budget checks), `:59-63` (lint, typecheck:convex, test, build), `:65-78` (gated commit and dirty-tree note); `package.json:19`.
- Planning wording: `.planning/REQUIREMENTS.md:19` and `.planning/ROADMAP.md:193` carry the corrected "Tavus renders as the argument" parenthetical.

Run at HEAD:

- `npx vitest run --project node --testTimeout=180000 --hookTimeout=180000 app/api/tavus/tools/voice-followup/route.test.ts` (through `/tmp/gates/heavy.sh`): 1 file passed, 49 of 49 tests passed.
- Earlier at ce2c226, before 3168136: `route.test.ts`, `lib/tavus-drift.test.ts`, `lib/preflight.test.ts` and `lib/tavus-pal-script.test.ts` passed together (4 files, 87 tests). 3168136 changed only `route.test.ts`, so the other three files are unchanged since that run.
- `npx vitest run --project convex --testTimeout=180000 --hookTimeout=180000 convex/meetings.test.ts -t "consent"` (at ce2c226): 19 passed, 98 skipped. Covers the audio-only consented room (`:1291`), the server-secret and boolean-consent check (`:1370`) and the unresolved-placeholder refusal (`:1391`).
- Offline dry runs at ce2c226 (`env -i`, read only): `tavus-pal.mjs --dry-run --skip-documents` gave about 4957 tokens; `--outbound` gave about 4950 tokens; `voice-agent.mjs --check` gave about 1762 tokens against its 3500 budget. All under budget.

Not run: `npm run preflight` at HEAD, the full vitest suite, `tsc`, lint, `next build`, Playwright, any `tavus-pal.mjs` mode that touches a provider (`--check`, live, `--connector-add`), and any live call. The previous gate log (`local://ut-mvvqwxsa-84f89805-post-review-preflight.log`) was produced at dea6f92, before the wave-2 commits, so it is not evidence for HEAD.

Owner-decision reference: the lane brief names SEC-07 as OD-9 (voice consent as a model-supplied boolean; a compliance decision the owner has not made). Neither `OD-9` nor `SEC-07` appears in the phase 37 documents or in `.planning/ROADMAP.md`, `STATE.md` or `REQUIREMENTS.md`. The reference comes only from the lane brief, so the owner should confirm the wording.

## Goal Achievement

### Roadmap Success Criteria (ROADMAP.md:193-195)

| # | Success criterion | Status | Evidence |
|---|-------------------|--------|----------|
| SC1 | When a visitor agrees, `swc_prepare_voice_followup` carries `consent` as native boolean `true` (exact `"{consent}"` placeholder), and the voice route opens the audio-only room | **met (code)**; live leg moved to phase 40 CALL-05 | Schema and template: `scripts/tavus-pal.mjs:794-805`. The authored tool is rendered and forwarded in `route.test.ts:288-298` (native `true` reaches `voice:startVoice`), read from the dry run's own contract. Route: `route.ts:12,19`. Audio-only room without a phone call: `convex/meetings.test.ts:1291` (passed at ce2c226). Tavus's own rendering is documented, not observed (CALL-05). |
| SC2 | A string, missing or false `consent` is refused by the voice route before any provider work | **met** | Route refusal `route.ts:12` runs before the lookup `:14` and the action `:16`. Route tests: `route.test.ts:81-105` `it.each` (absent, false, null, `"true"`, `"false"`, `"yes"`, 1, 0, `""`, `{}`, `[true]`, `"{consent}"`), plus `:299-315` for rendered values. `callTool` is not called. Backend refusal `convex/voice.ts:120`; tested at `convex/meetings.test.ts:1370` and `:1391`. |
| SC3 | With phases 34-37 in place, tests, lint and build pass, and `node scripts/tavus-pal.mjs --dry-run` and `--dry-run --outbound` succeed with both system prompts under 5,000 tokens | **unverified at HEAD** | Dry runs at ce2c226: meet about 4957 tokens, voice about 4950 tokens, both under 5000. Phone about 1762 under 3500. Targeted tests pass (route file 49/49 at 3168136). The full gate (`npm run preflight`: lint, typecheck:convex, full test, build) is not run at HEAD (GAP-2). |

### Must-have truths (plans 37-01 and 37-02)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Authored template with `consent: true`, rendered by the exact-placeholder rule, yields native `true`, forwarded to `voice:startVoice` | **VERIFIED (code)** | `route.test.ts:288-298` (49/49 pass at 3168136). Tavus rendering is documented, not observed (CALL-05). |
| 2 | Rendered string, missing or false consent refused before any backend call | **VERIFIED** | `route.ts:12`; `route.test.ts:81-105` and `:299-315` (pass at 3168136). |
| 3 | Shared `authoredVoiceTool` helper and test-local renderer in `route.test.ts` (plan 37-01 artifact) | **VERIFIED** | Restored by 3168136 as `authoredVoiceTool` and `renderTemplate` (`route.test.ts:215-269`). Pinning assertions at `:270-287`. |
| 4 | `tools.<name>.types` row flags a live re-typing of consent as drift, reports untyped properties as unknown, is ok for parameterless tools | **VERIFIED** | `lib/tavus-drift.ts:189-240`; `lib/tavus-drift.test.ts:375` and nearby (passed at ce2c226). Body template stays out of the comparison (CONTEXT D-08). |
| 5 | REQUIREMENTS.md:19 and ROADMAP.md:193 carry the corrected FIX-01 parenthetical | **VERIFIED** | Both contain "Tavus renders as the argument" with the exact-placeholder wording. |
| 6 | MEETINGS-SETUP.md names declared parameter types in the check paragraph and states the rendering rule with the docs link | **VERIFIED (link and rule); types sentence not re-checked here** | `MEETINGS-SETUP.md:343` carries the docs link. Its statement that the render-to-route cases prove the template is true again at 3168136. |
| 7 | Prompt budget: meet and voice dry runs under 5000 tokens | **VERIFIED (read-only run at ce2c226)** | About 4957 and 4950 tokens. |
| 8 | Phone dry run under its own 3500-token budget | **VERIFIED (read-only run at ce2c226)** | About 1762 tokens. |
| 9 | `offlineEnv` strips every `TAVUS_`, `TWILIO_`, `HINDSIGHT_`, `XAI_` key and the named credentials, keeps unrelated keys, returns a fresh copy | **VERIFIED** | `lib/preflight.ts:9-30`; `lib/preflight.test.ts` (passed at ce2c226). |
| 10 | Cutover is gated on `npm run preflight` exit 0 (phase 38 entry) | **PARTIAL** | `package.json:19` defines the script. `MEETINGS-SETUP.md:108` gates cutover on exit 0. The gate has not been run at HEAD (GAP-2). |

### Required artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `app/api/tavus/tools/voice-followup/route.test.ts` | Render-to-route proof plus refusals | **VERIFIED** | Restored by 3168136; 49/49 pass. |
| `lib/tavus-drift.ts` / `.test.ts` | Sixth `types` row and tests | **VERIFIED** | Present and passing. |
| `lib/preflight.ts` / `.test.ts` | Helpers and strip-list tests | **VERIFIED** | Present and passing. |
| `scripts/preflight.mjs` | Gate; now seven steps | **VERIFIED (code)** | Steps at `:34-63`. Not run at HEAD. |
| `lib/tavus-pal-script.test.ts` | Both dry-run tests through the helpers | **VERIFIED** | Passing at ce2c226. |
| `MEETINGS-SETUP.md` | Gate subsection and voice paragraph | **PARTIAL (stale text)** | GAP-3 at `:74` (step count) and `:76` (prefix list lacks `XAI_`). |

## Anti-Patterns and Doc Defects

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `MEETINGS-SETUP.md` | 74 | "runs five steps"; the gate runs seven | Warning | Runbook text. Gate behaviour is correct. |
| `MEETINGS-SETUP.md` | 76 | Stripped prefixes omit `XAI_*` | Warning | Runbook text. Code strips `XAI_*` (`lib/preflight.ts:12`). |
| `lib/preflight.ts` / `scripts/preflight.mjs` | 7 / 34-57 | Phone dry run uses a 3500 budget; the success criterion names 5000 | Info | Stricter than the criterion, so it passes. The runbook does not mention the phone budget. |

Debt-marker scan (TODO, FIXME, XXX, PLACEHOLDER) over the changed covered files at ce2c226: no matches.

## Owner-Blocked Items (reported only, not closed)

- **OD-9 / SEC-07 (consent as a model-supplied boolean):** the owner has not decided whether a model-supplied `consent: true` satisfies the compliance requirement. SC1 and SC2 are met as the code is specified, but this decision is open. The reference is in the lane brief only.
- **Live delivery of native boolean consent:** the Tavus exact-placeholder rule is documented, not observed. Moved to phase 40 CALL-05.
- **Full gate at HEAD:** `npm run preflight` exit 0 at the final commit is the phase 38 entry criterion. The owner or main agent runs it (GAP-2).

## Gaps Summary

- **GAP-1 (closed at 3168136):** the render-to-route proof is restored as a behaviour test and passes 49/49.
- **GAP-2 (open, SC3):** no zero-exit `npm run preflight` at HEAD. The dry-run budgets pass at HEAD, and the targeted suites pass; lint, typecheck, the full suite and the build are unverified at HEAD.
- **GAP-3 (docs):** `MEETINGS-SETUP.md:74` step count and `:76` prefix list.

Status `human_needed`: no code criterion fails, and SC1 and SC2 have evidence at HEAD. SC3 needs the full gate run, and OD-9 and live delivery need the owner. No criterion is marked passed beyond what the evidence supports.

---

_Verified: 2026-11-02_
_Verifier: phase 37 re-verification at HEAD 3168136_
