---
phase: 37-voice-consent-payload-and-pre-provisioning-gate
verified: 2026-11-02
status: gaps_found
score: 1/3 success criteria passed in full; 1/3 partial; 1/3 unverified at HEAD
head: ce2c226
previous_verification_head: a147187
re_verification:
  previous_status: passed
  previous_head: a147187
  head: ce2c226
  changed_covered_inputs:
    - "app/api/tavus/tools/voice-followup/route.test.ts: 164695c removed the 'source voice tool configuration' describe (114 lines). That block held the authored-template pin, the test-local exact-placeholder renderer and the render-to-route cases that the previous report cited (route.test.ts:199-316)."
    - "scripts/tavus-pal.mjs: 68de8f2 and 164695c changed the connector layer, the --connector-add dry-run path, the encodeURIComponent PAL ids and the tavus-pal-script test wiring. The swc_prepare_voice_followup schema and body template (lines 794-805) are unchanged in meaning."
    - "convex/voice.ts and convex/meetings.test.ts: a6feb4e bounded voice and room reconciliation. The consent gate (voice.ts:117 v.boolean(), :120 refusal) is unchanged in meaning."
    - "lib/preflight.ts, lib/preflight.test.ts, scripts/preflight.mjs, package.json: 68de8f2 added XAI_ to the strip list, CRON_SECRET to the credential list, a PATH prefix for children, and a separate 3500-token phone (voice-agent) dry-run budget."
    - "lib/tavus-pal-script.test.ts: 164695c spawns one dry-run child per test with a 60 s bound."
    - "MEETINGS-SETUP.md: one-line change in the voice section, which the report below flags."
  criteria_changed:
    - "SC1 test-level proof: the render-to-route evidence the previous report relied on no longer exists in the test suite. Status moves from passed to partial."
  gaps_closed: []
  gaps_remaining:
    - "GAP-1: no test renders the authored swc_prepare_voice_followup body template to native true. No test pins its schema or body_template either. MEETINGS-SETUP.md:343 still says the render-to-route cases in route.test.ts prove it."
    - "GAP-2: the npm run preflight gate has not been run at ce2c226. The last recorded zero-exit gate is older than 68de8f2, 164695c and a6feb4e."
    - "GAP-3: MEETINGS-SETUP.md:74 says the gate runs five steps; scripts/preflight.mjs runs seven (meet, voice, phone dry runs, lint, typecheck:convex, test, build). MEETINGS-SETUP.md:76 lists stripped prefixes without XAI_."
  regressions:
    - "GAP-1 is a test regression: the render-to-route proof was deleted rather than moved."
coincidental_reliance_items:
  - truth: "Authored template renders to native boolean true and reaches voice:startVoice"
    class: "external-documented, not observed"
    note: "The Tavus exact-placeholder rule is documented at https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery. It is not observed in any test or live call. The live render is CALL-05, phase 40."
---

# Phase 37: Voice Consent Payload and Pre-Provisioning Gate Verification Report

**Phase Goal:** The provisioned voice tool sends consent the route accepts, and the complete v2.2 code set passes the gate that must be green before any PAL is re-provisioned (FIX-01, FIX-08).
**Type (ROADMAP.md:188):** Code (executable now; the dry runs make no provider write).
**Verified:** 2026-11-02, at HEAD `ce2c226`.
**Status:** gaps_found
**Re-verification:** Yes. The previous report (a147187, status passed) is superseded. Its SC1 render-to-route evidence no longer exists in the test suite, and the gate has not been re-run at HEAD.

## Evidence basis

Read at HEAD `ce2c226` (read-only grep and file reads):

- Consent schema and body template: `scripts/tavus-pal.mjs:794-805` (`type: "boolean"` at :798, `required: ["consent"]` at :802, `body: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" }` at :805).
- Route: `app/api/tavus/tools/voice-followup/route.ts:12` refuses `args.consent !== true` before the lookup; `:19` forwards `consent: true` to `voice:startVoice`.
- Backend: `convex/voice.ts:117` `consent: v.boolean()`; `:120` refuses unless `=== true`.
- Drift row: `lib/tavus-drift.ts:189-240` (`tools.<name>.types`, set at :240). Test cases at `lib/tavus-drift.test.ts:375` and nearby.
- Gate: `lib/preflight.ts:7` (`PROMPT_TOKEN_LIMIT` 5000), `:9` (`VOICE_PROMPT_TOKEN_LIMIT` 3500), `:12` (strip prefixes incl. `XAI_`); `scripts/preflight.mjs:34-57` (dry-run loops and budget checks), `:59-63` (lint, typecheck:convex, test, build), `:65-78` (gated commit and dirty-tree note); `package.json:19` (`"preflight": "node scripts/preflight.mjs"`).
- Planning wording: `.planning/REQUIREMENTS.md:19` and `.planning/ROADMAP.md:193` carry the corrected "Tavus renders as the argument" parenthetical.

Run at HEAD, targeted only, through `/tmp/gates/heavy.sh`:

- `npx vitest run --project node --testTimeout=180000 --hookTimeout=180000 app/api/tavus/tools/voice-followup/route.test.ts lib/tavus-drift.test.ts lib/preflight.test.ts lib/tavus-pal-script.test.ts`: 4 files passed, 87 tests passed, 0 failed.
- `npx vitest run --project convex --testTimeout=180000 --hookTimeout=180000 convex/meetings.test.ts -t "consent"`: 1 file passed, 19 tests passed, 98 skipped.

Run at HEAD, offline, with a cleared environment (`env -i`), read only:

- `node scripts/tavus-pal.mjs --dry-run --skip-documents`: `System prompt: 19828 characters, about 4957 tokens`.
- `node scripts/tavus-pal.mjs --dry-run --skip-documents --outbound`: `System prompt: 19799 characters, about 4950 tokens`.
- `node scripts/voice-agent.mjs --check`: `System prompt: 7049 characters, about 1762 tokens (phone agent stays under 3500)`.

Not run, by instruction or by cost: `npm run preflight` at HEAD, the full vitest suite, `tsc`, lint, `next build`, Playwright, any `tavus-pal.mjs` mode that touches a provider (`--check`, live, `--connector-add`), and any live call. The previous report's gate log (`local://ut-mvvqwxsa-84f89805-post-review-preflight.log`) was produced at dea6f92, before the wave-2 commits, so it is not evidence for HEAD.

Owner-decision reference: the lane brief names SEC-07 as OD-9 (voice consent as a model-supplied boolean, a compliance decision not yet made by the owner). Neither `OD-9` nor `SEC-07` appears in the phase 37 documents or in `.planning/ROADMAP.md`, `STATE.md` or `REQUIREMENTS.md`. The reference comes only from the lane brief, so the owner should confirm the wording.

## Goal Achievement

### Roadmap Success Criteria (ROADMAP.md:193-195)

| # | Success criterion | Status | Evidence |
|---|-------------------|--------|----------|
| SC1 | When a visitor agrees, `swc_prepare_voice_followup` carries `consent` as native boolean `true` (exact `"{consent}"` placeholder), and the voice route opens the audio-only room | **partial** (code present; test proof removed; live leg unobserved) | Schema, template and placeholder: `scripts/tavus-pal.mjs:794-805`. Route forwards native `true`: `route.ts:12,19`; passing cases `route.test.ts` "forwards native true from the supported body" (passed in the 4-file run). Audio-only room without a phone call: `convex/meetings.test.ts:1291` (passed in the convex run). **Gap GAP-1:** no test renders the authored template. The describe block that did this (authored-template pin, test-local exact-placeholder renderer, render-to-route cases) was deleted in 164695c. Nothing pins `swc_prepare_voice_followup`'s schema or body template. The Tavus rendering rule is documented, not observed (CALL-05, phase 40). |
| SC2 | A string, missing or false `consent` is refused by the voice route before any provider work | **met** | Route refusal `route.ts:12` runs before the lookup at `:14` and the action at `:16`. Route tests: `route.test.ts` `it.each` "refuses %s consent before resolving even an existing room" (absent, false, null, `"true"`, `"false"`, `"yes"`, 1, 0, `""`, `{}`, `[true]`, `"{consent}"`), with `callTool` not called. Backend refusal `convex/voice.ts:120`, tested in `convex/meetings.test.ts:1370` (`checks the server secret before boolean consent`) and `:1391` (unresolved placeholder). All passed in the run above. |
| SC3 | With phases 34-37 in place, tests, lint and build pass, and `node scripts/tavus-pal.mjs --dry-run` and `--dry-run --outbound` succeed with both system prompts under 5,000 tokens | **unverified at HEAD** (dry runs met; gate not re-run) | Dry runs at HEAD: meet 4957 tokens, voice 4950 tokens, both under 5000. Phone dry run 1762 tokens, under its 3500 budget. Targeted tests pass (4 files, 87 tests). The full gate (`npm run preflight`: lint, typecheck:convex, full test suite, build) has not been run at HEAD. **Gap GAP-2:** the gate's code changed in 68de8f2 and 164695c after the last recorded zero-exit run. |

### Must-have truths (plans 37-01 and 37-02)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Authored template with `consent: true`, rendered by the exact-placeholder rule, yields native `true` and reaches `voice:startVoice` | **PARTIAL** | The post-render half is tested (`route.test.ts` native-true cases pass). The render half is not: the proof was removed in 164695c (GAP-1). The Tavus rule is external and unobserved. |
| 2 | Rendered string, missing or false consent refused before any backend call | **VERIFIED** | `route.ts:12`; `route.test.ts` refusal tables (passed in the run above). |
| 3 | Shared `authoredVoiceTool` helper and test-local renderer in `route.test.ts` (plan 37-01 artifact) | **FAILED (removed)** | Deleted by 164695c. `grep -n "authoredVoiceTool\|renderTemplate" app/api/tavus/tools/voice-followup/route.test.ts` returns nothing. |
| 4 | `tools.<name>.types` row flags a live re-typing of consent as drift, reports untyped properties as unknown, is ok for parameterless tools | **VERIFIED** | `lib/tavus-drift.ts:189-240`; `lib/tavus-drift.test.ts:375` and nearby (passed in the run above). Body template stays out of the comparison (CONTEXT D-08). |
| 5 | REQUIREMENTS.md:19 and ROADMAP.md:193 carry the corrected FIX-01 parenthetical | **VERIFIED** | Both files contain "Tavus renders as the argument" with the exact-placeholder wording. |
| 6 | MEETINGS-SETUP.md names declared parameter types in the check paragraph and states the rendering rule with the docs link | **PARTIAL** | The docs link is present (`MEETINGS-SETUP.md:343`). That same line says "the render-to-route cases in `route.test.ts` prove the authored template through the route". After GAP-1 that claim is false. |
| 7 | Prompt budget: meet and voice dry runs under 5000 tokens | **VERIFIED (at HEAD, read-only run)** | 4957 and 4950 tokens (see Evidence basis). |
| 8 | Phone dry run under its own 3500-token budget | **VERIFIED (at HEAD, read-only run)** | 1762 tokens. |
| 9 | `offlineEnv` strips every `TAVUS_`, `TWILIO_`, `HINDSIGHT_`, `XAI_` key and the named credentials, keeps unrelated keys, returns a fresh copy | **VERIFIED** | `lib/preflight.ts:9-30`; `lib/preflight.test.ts` (passed in the run above). |
| 10 | Cutover is gated on `npm run preflight` exit 0 (phase 38 entry) | **PARTIAL** | `package.json:19` defines the script. `MEETINGS-SETUP.md:108` gates cutover on exit 0. The gate has not been run at HEAD (GAP-2). |

### Required artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `app/api/tavus/tools/voice-followup/route.test.ts` | Render-to-route proof plus refusals | **PARTIAL** | Refusals present. The render-to-route block (shared helper, renderer, accept and five refusal cases) is removed (164695c). |
| `lib/tavus-drift.ts` / `.test.ts` | Sixth `types` row and tests | **VERIFIED** | Present and passing. |
| `lib/preflight.ts` / `.test.ts` | Helpers and strip-list tests | **VERIFIED** | Present and passing. |
| `scripts/preflight.mjs` | Five-step gate per plan; now seven steps | **VERIFIED (code)** | Steps at `:34-63`. The gate is not run at HEAD. |
| `lib/tavus-pal-script.test.ts` | Both dry-run tests through the helpers | **VERIFIED** | Passing in the run above. |
| `MEETINGS-SETUP.md` | Gate subsection and voice paragraph | **PARTIAL (stale text)** | GAP-3 (`:74` step count; `:76` prefix list lacks `XAI_`); `:343` cites removed tests (GAP-1). |

## Anti-Patterns and Doc Defects

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `app/api/tavus/tools/voice-followup/route.test.ts` | (deleted block) | Render-to-route proof removed; no replacement test | Blocker for SC1 | GAP-1. Restore or replace the proof. Product tests are out of scope for this lane, so this is an owner or A08 action. |
| `MEETINGS-SETUP.md` | 343 | Claims render-to-route cases exist in `route.test.ts` | Warning | False after GAP-1. |
| `MEETINGS-SETUP.md` | 74 | "runs five steps"; the gate runs seven | Warning | Runbook text. Gate behaviour is correct. |
| `MEETINGS-SETUP.md` | 76 | Stripped prefixes omit `XAI_*` | Warning | Runbook text. Code strips `XAI_*` (`lib/preflight.ts:12`). |
| `lib/preflight.ts` / `scripts/preflight.mjs` | 7 / 34-57 | Voice phone dry run uses a 3500 budget; the success criterion names 5000 | Info | Stricter than the criterion, so it passes. The runbook does not mention the phone budget. |

Debt-marker scan over the covered files: no new TODO, FIXME or placeholder markers found in the changed files.

## Owner-Blocked Items (reported only, not closed)

- **OD-9 / SEC-07 (consent as a model-supplied boolean):** the owner has not decided whether a model-supplied `consent: true` satisfies the compliance requirement. SC1 and SC2 are met as the code is specified, but this decision is not made. The reference is in the lane brief only, not in the phase files.
- **Live delivery of native boolean consent:** the Tavus exact-placeholder rule is documented, not observed. Moved to phase 40 CALL-05.
- **Full gate at HEAD:** `npm run preflight` exit 0 at the final commit is the phase 38 entry criterion. Owner or main agent runs it (GAP-2).
- **Restoring the render-to-route test (GAP-1):** a test change, not a product change. The owner or A08 decides whether it is restored or replaced.

## Gaps Summary

- **GAP-1 (SC1 partial, test regression):** the authored template's render-to-native-true proof was deleted in 164695c and not replaced. The post-render path (native `true` to `voice:startVoice`, refusals) still passes. The pinning assertions on the schema and body template are gone too.
- **GAP-2 (SC3 unverified):** no zero-exit `npm run preflight` at HEAD. The dry-run budgets pass at HEAD, and the four targeted suites pass; lint, typecheck, the full suite and the build are unverified at HEAD.
- **GAP-3 (docs):** `MEETINGS-SETUP.md:74` step count, `:76` prefix list, `:343` cited tests.

Status `gaps_found` follows from GAP-1 (a success criterion's code-level proof is missing) and GAP-2 (the gate that defines SC3 is unverified at HEAD). No criterion is marked passed where the evidence does not support it.

---

_Verified: 2026-11-02_
_Verifier: phase 37 re-verification at HEAD ce2c226_
