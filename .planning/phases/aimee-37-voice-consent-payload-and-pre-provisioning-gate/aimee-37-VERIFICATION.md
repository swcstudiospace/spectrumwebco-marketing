---
phase: 37-voice-consent-payload-and-pre-provisioning-gate
verified: 2026-10-31
status: passed
score: 10/10 must-haves verified
covered_files: [".planning/ROADMAP.md", ".planning/REQUIREMENTS.md", ".planning/STATE.md", ".planning/PROJECT.md", ".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-CONTEXT.md", ".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-02-PLAN.md", "app/api/tavus/tools/voice-followup/route.ts", "app/api/tavus/tools/voice-followup/route.test.ts", "lib/tavus-tool-body.ts", "convex/voice.ts", "convex/meetings.test.ts", "scripts/tavus-pal.mjs", "scripts/preflight.mjs", "lib/preflight.ts", "lib/preflight.test.ts", "lib/tavus-drift.ts", "lib/tavus-drift.test.ts", "lib/tavus-pal-script.test.ts", "package.json", "MEETINGS-SETUP.md", "docs/auth/sms-decision.md", ".env.example"]
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 9/10
  gaps_closed:
    - "Truth 6 (D-11 env-strip wording): the documented Twilio move supersedes the MOBILE_MESSAGE_* names. STATE.md:36 records that the saved starting point 'predates the Twilio move and lists the old MOBILE_MESSAGE_* names'. Current code strips TWILIO_* (lib/preflight.ts:12). Counted as satisfied by the documented decision."
    - "Live consent delivery (CALL-05) moved out of phase 37 to phase 40 as a note. It is not a phase 37 criterion."
  gaps_remaining: []
  regressions: []
coincidental_reliance_items:
  - truth: "1 (Authored template renders native boolean true and reaches voice:startVoice)"
    class: "fixture-only"
    note: "The Tavus exact-placeholder render is modelled by a test-local renderer (route.test.ts:209-233, :292-300). It is documented by Tavus, not observed here. Advisory only: status unchanged. The observation is carried to phase 40 CALL-05."
---

# Phase 37: Voice Consent Payload and Pre-Provisioning Gate Verification Report

**Phase Goal:** The provisioned voice tool sends consent the route accepts, and the complete v2.2 code set passes the gate that must be green before any PAL is re-provisioned (FIX-01, FIX-08).
**Type (ROADMAP.md:188):** Code (executable now; the dry runs make no provider write).
**Verified:** 2026-10-31
**Status:** passed
**Re-verification:** Yes. The previous report (human_needed, 9/10) is superseded by this pass. Its truth 6 was an owner question about the D-11 wording. The record now settles it (see Truth 6).

## Evidence basis

- **Cited gate log, not re-run:** `local://ut-mvvqwxsa-84f89805-post-review-preflight.log`. Key lines: 10-12 `ok dry-run meet: about 4984 tokens`, `ok dry-run voice: about 4977 tokens`, `ok dry-run phone: about 1762 tokens`; 24 `2 problems (0 errors, 2 warnings)`; 26 `ok lint`; 31 `ok typecheck:convex`; 1182 route test file, 49 tests pass; 1372 drift test file, 35 pass; 1448 preflight test file, 5 pass; 1455-1456 `Test Files 196 passed`, `Tests 4032 passed`; 1460 `ok test`; 1656 `ok build`; 1657 `gated commit dea6f92`; 1658 `SWC_PREFLIGHT_PASS`.
- **Gate self-report at HEAD:** `git rev-parse --short HEAD` is `dea6f92`, the commit the gate printed at line 1657.
- **Static source reads at HEAD (dea6f92):** every file:line below was read in this pass.
- **Not run, by instruction:** vitest, playwright, next build, tsc, eslint, npm install, preflight, visual QA. Read-only git only.
- **External, documented, not observed:** Tavus exact-placeholder typing rule, https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery (cited at MEETINGS-SETUP.md:343). The live render is CALL-05, phase 40.

## Goal Achievement

### Roadmap Success Criteria

| # | Success criterion (ROADMAP.md:191-195) | Status | Evidence |
|---|----------------------------------------|--------|----------|
| SC1 | `swc_prepare_voice_followup` carries `consent` as native boolean `true` (exact `"{consent}"` placeholder), and the voice route opens the audio-only room | ✓ PASS (code). Live leg moved to phase 40 CALL-05 | Tool schema `scripts/tavus-pal.mjs:798-803` (`type: "boolean"`, `required: ["consent"]`, no default); body template `scripts/tavus-pal.mjs:806` `body: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" }`. Route accepts only `args.consent === true` (`app/api/tavus/tools/voice-followup/route.ts:12`) and forwards `consent: true` to `voice:startVoice` (`route.ts:16-21`). Backend `convex/voice.ts:109` (`consent: v.boolean()`), `:112` (refuse unless `=== true`). Audio-only room without phone: `convex/meetings.test.ts:1251` "starts a consented audio-only room on its own clock and does not place a phone call". Native-true path: `route.test.ts:274-300` (schema and body template; render-to-route forwards `consent: true`). |
| SC2 | A string, missing or false `consent` is refused by the voice route before any provider work | ✓ PASS | Refusal `route.ts:12` runs before the lookup `route.ts:14` and the action `route.ts:16`. Tests: `route.test.ts:81-105` `it.each` (absent, false, null, `"true"`, `"false"`, and others; each asserts `{ ok: false, reason: "consent" }` and no backend call); `:139-157` and `:301-316` rendered-string and missing-key refusals. Backend refusal: `convex/voice.ts:112`, tested at `convex/meetings.test.ts:1330` (`checks the server secret before boolean consent`). Log 1182: 49 route tests pass. |
| SC3 | With phases 34-37 in place, tests, lint and build pass; `node scripts/tavus-pal.mjs --dry-run` and `--dry-run --outbound` succeed with both system prompts under 5,000 tokens | ✓ PASS (cited log) | Gate dry-run args `lib/preflight.ts:3-5` (`scripts/tavus-pal.mjs --dry-run --skip-documents [--outbound]`); gate loop `scripts/preflight.mjs:30-43` requires exit 0 and a budget line below `PROMPT_TOKEN_LIMIT` (`lib/preflight.ts:7` = 5000). Log 10-11: 4984 (meet) and 4977 (voice) tokens. Lint 0 errors (log 24, 26). Typecheck (log 31). Tests 196 files / 4032 pass (log 1455-1456). Build (log 1656). Gate verdict `SWC_PREFLIGHT_PASS` (log 1658). |

### Must-have truths (10 total, plans 37-01 and 37-02)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Authored template with `consent: true`, rendered by the exact-placeholder rule, yields native `true`, forwarded to `voice:startVoice` (SC1) | ✓ VERIFIED (code) | See SC1. Behavior-dependent (ordering and forwarding): exercised by a passing test, `route.test.ts:292-300` (log 1182). Tavus rendering is documented, not observed; see coincidental-reliance advisory and phase 40 note. |
| 2 | Rendered string, missing or false consent refused before any backend call (SC2) | ✓ VERIFIED | `route.ts:12` before `route.ts:14`. `route.test.ts:81-105`, `:301-316` assert `callTool` not called. Passing per log 1182. |
| 3 | `types` drift row: ok / drift / unknown / parameterless ok (FIX-01 check leg) | ✓ VERIFIED | `lib/tavus-drift.ts:234-240` (`tools.${name}.types` row: both-empty compare ok, unreadable live schema → unknown, else set compare). `lib/tavus-drift.test.ts:375-376` expects `status: "drift"` for the recap types row; further cases in the same file. Log 1372: 35 pass. |
| 4 | REQUIREMENTS.md and ROADMAP.md carry the corrected FIX-01 parenthetical (D-07) | ✓ VERIFIED | `.planning/REQUIREMENTS.md:19` and `.planning/ROADMAP.md:193` both contain "which Tavus renders as the argument's native boolean". |
| 5 | MEETINGS-SETUP.md states declared parameter types and the exact-placeholder rule with docs link (D-07/D-08) | ✓ VERIFIED | `MEETINGS-SETUP.md:105` (authored schema declares `consent` boolean, no default); `:343` exact-placeholder rule with the `llm-tool-delivery` docs link. |
| 6 | `offlineEnv` strips provider and credential keys (D-11) | ✓ VERIFIED (documented decision) | See "Truth 6 resolution" below. Code: `lib/preflight.ts:12` strips `TAVUS_`, `TWILIO_`, `HINDSIGHT_`, `XAI_`; `:13-20` strips the seven named credentials including `CONVEX_DEPLOY_KEY`. Test `lib/preflight.test.ts:4-25` (TWILIO_AUTH_TOKEN, XAI_API_KEY, CONVEX_DEPLOY_KEY stripped; unrelated keys kept) and `:27-33` (fresh copy, input unmutated). Log 1448: 5 pass. |
| 7 | `dryRunArgs` carries dry-run and skip-documents flags with `--outbound` only for voice; `promptTokens` returns null without a budget line (D-10/D-12) | ✓ VERIFIED | `lib/preflight.ts:3-5` (`dryRunArgs`), `:7-10` (`voiceDryRunArgs`), `:12-17` (`promptTokens` with BUDGET_LINE, null on no match). `lib/preflight.test.ts:36-55`. |
| 8 | Both dry-run prompts stay under 5,000 tokens through shared helpers (FIX-08) | ✓ VERIFIED (cited log) | `lib/tavus-pal-script.test.ts:6` ("keeps both dry-run prompts under the 5,000-token budget") and `:25` (conferencing layer omitted for both profiles). Log 216 (2 tests pass), 10-11 (4984 / 4977). |
| 9 | Gate runs dry runs, then lint, typecheck, test and build, and stops at the first failure (FIX-08) | ✓ VERIFIED (cited log) | `scripts/preflight.mjs:30-43` (meet and voice dry runs, budget checked), `:45-53` (phone check), `:55-59` (lint, typecheck:convex, test, build; `fail()` exits 1 at `:25-28`), `:61-67` (gated commit report). Log 9-31 and 1656-1658. |
| 10 | Cutover is gated on `npm run preflight` exit 0 (phase 38 entry) | ✓ VERIFIED | `package.json:19` `"preflight": "node scripts/preflight.mjs"`. `MEETINGS-SETUP.md:66-78` (gate subsection), `:108` "After `npm run preflight` exits 0, create the new PAL". |

**Score:** 10/10 truths verified. `behavior_unverified: 0`. Human verification items: none.

### Truth 6 resolution (D-11 wording vs Twilio move)

D-11 (`aimee-37-CONTEXT.md:84`, `aimee-37-02-PLAN.md:20`) names `MOBILE_MESSAGE_*`. HEAD strips `TWILIO_*` and `XAI_*` (`lib/preflight.ts:12`). The record settles this as a documented supersession:

1. **`STATE.md:36`** (Current Position, dated 2026-10-31 at `STATE.md:38`): the phase 39 starting point "predates the Twilio move and lists the old MOBILE_MESSAGE_* names, so production's commit and the three TWILIO_* names must be re-recorded first." This documents the MOBILE_MESSAGE_* names as superseded by the Twilio move.
2. **Current production names are TWILIO_:** `PROJECT.md:70`, `REQUIREMENTS.md:194` (SMS-01: `TWILIO_FROM`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`), `ROADMAP.md:240` (phase 39 SC1), `STATE.md:357` (outbound voice uses `XAI_OAUTH_REFRESH_TOKEN`, `XAI_API_KEY`, `XAI_SIP_WEBHOOK_SECRET`).
3. **The code change is the documented move:** commit `aecdb2c` (2026-10-19, "Send login codes and meeting texts through Twilio") replaced `MOBILE_MESSAGE_` with `TWILIO_` in `PROVIDER_ENV_PREFIXES` and `MOBILE_MESSAGE_API_KEY` with `TWILIO_AUTH_TOKEN` in the test fixture, and added `XAI_` for the voice path.
4. **No `MOBILE_MESSAGE_` name remains in source.** `grep -rn MOBILE_MESSAGE` outside `.planning/`, `.next/`, `.git/` and `node_modules/` matches only `docs/auth/sms-decision.md:90`, which describes Mobile Message as a not-yet-built follow-up ("Nothing was written for it", `:82`). The same file (`:66`, `:81`, `:90`) records Twilio as the provider in the repo today.

The security intent holds. Provider credentials and deploy keys are stripped from every gate child, and the strip list is pinned by a test. The strip list is therefore counted as satisfied by the documented decision. Truth 6 is VERIFIED.

**Documentation follow-up (no verdict effect):** the phase 37 planning text still spells `MOBILE_MESSAGE_*` at `aimee-37-CONTEXT.md:84`, `aimee-37-02-PLAN.md:20`, `aimee-37-02-PLAN.md:69` and `aimee-37-02-SUMMARY.md:71`. It should be amended to `TWILIO_*` and `XAI_*` in a later docs pass. This pass did not edit those files.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `app/api/tavus/tools/voice-followup/route.ts` | Consent gate before backend work | ✓ VERIFIED | `:9-12` body read and strict consent; `:14` lookup after consent; `:16-21` forward with `consent: true`; `:24-30` replies. |
| `app/api/tavus/tools/voice-followup/route.test.ts` | Render-to-route and refusal cases | ✓ VERIFIED | 49 tests (log 1182). Cases `:81-105`, `:139-157`, `:209-300`, `:301-316`. |
| `lib/tavus-tool-body.ts` | Bounded body read, `loadTool` options | ✓ VERIFIED | `:5-26` `readToolBody` keeps JSON booleans; `:28-40` `readToolRequest` (32 KB cap; malformed JSON keeps the empty envelope). |
| `convex/voice.ts` | `voice:startVoice` consent refusal | ✓ VERIFIED | `:109` `consent: v.boolean()`; `:112` refusal unless `=== true`. |
| `scripts/tavus-pal.mjs` | Voice tool schema and body template | ✓ VERIFIED | `:798-806`. Lint warning `:126` (unused `toolCode`, info). |
| `lib/tavus-drift.ts` / `.test.ts` | `types` row | ✓ VERIFIED | `lib/tavus-drift.ts:234-240`; tests `:375-412`; log 1372. |
| `lib/preflight.ts` / `.test.ts` | Shared helpers | ✓ VERIFIED | `:3-17`, `:12` prefixes, `:13-20` credentials; tests `:4-33`, `:36-55`; log 1448. |
| `scripts/preflight.mjs` | Ordered gate | ✓ VERIFIED | `:30-67`. |
| `package.json` | `preflight`, `typecheck:convex` scripts | ✓ VERIFIED | `:14`, `:19`. |
| `MEETINGS-SETUP.md` | Gate, cutover, voice paragraphs | ✓ VERIFIED with warnings | `:66-78`, `:105`, `:108`, `:343`. See W1 and W2. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Authored `body_template` | route consent gate | Tavus render → POST body → `readToolRequest` → `args.consent !== true` | WIRED (code); live render in phase 40 CALL-05 | `scripts/tavus-pal.mjs:806` → `route.ts:9-12`. Test-modelled at `route.test.ts:292-300`. |
| Route forward | voice backend | `loadTool("action","voice:startVoice",{consent:true})` | WIRED | `route.ts:16-21` → `convex/voice.ts:109-112`; `convex/meetings.test.ts:1251`. |
| Authored parameter types | `--check` drift | `tools.${name}.types` row | WIRED | `lib/tavus-drift.ts:234-240`. |
| Shared helpers | gate and dry-run test | `tsImport` of `lib/preflight.ts` | WIRED | `scripts/preflight.mjs:17`; `lib/tavus-pal-script.test.ts`; `lib/preflight.test.ts:2`. |
| Stripped env | every gate child | `offlineEnv(process.env)` | WIRED | `scripts/preflight.mjs:19` and `:32`, `:47`, `:56`. |

### Requirements Coverage

| Requirement | Source | Description | Status | Evidence |
|-------------|--------|-------------|--------|----------|
| FIX-01 `[code]` (REQUIREMENTS.md:19) | 37-01 | Native boolean consent at route; refusals before provider work | ✓ SATISFIED (code) | Truths 1-4; SC1, SC2. Live confirmation is CALL-05 in phase 40 (REQUIREMENTS.md:218; ROADMAP.md:252). |
| FIX-08 `[code]` (REQUIREMENTS.md:26) | 37-02 | Tests, lint, build and both dry runs pass before re-provisioning | ✓ SATISFIED (cited log) | SC3; truths 7-9; log 9-31, 1455-1456, 1656-1658. |

### Notes carried to other phases

- **Phase 40 (CALL-05, owner-live):** after a visitor agrees aloud in a Tavus meeting, confirm the `swc_prepare_voice_followup` request carries `"consent": true` as JSON boolean (not the string, not the unresolved `"{consent}"`), and that the audio-only room opens with a `voiceReady` reply and the draft card gains the room link. This is a phase 40 owner check and is not a phase 37 criterion. REQUIREMENTS.md:218 says it "confirms FIX-01 live"; ROADMAP.md:252 lists CALL-05 under phase 40.
- **Phase 38 (PROV-02):** re-provisioning the voice PAL with `node scripts/tavus-pal.mjs --outbound` is the operator step that makes the authored tool live. It is not verified here.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `MEETINGS-SETUP.md` | 74 | Says the gate "runs five steps"; `scripts/preflight.mjs` runs seven (meet, voice, phone dry runs, lint, typecheck:convex, test, build). | ⚠️ WARNING (W1) | Runbook text only. Gate behavior is correct. Fix: correct the count and step list. |
| `MEETINGS-SETUP.md` | 76 | Lists stripped prefixes as `TAVUS_*`, `TWILIO_*`, `HINDSIGHT_*`. Code also strips `XAI_*` (`lib/preflight.ts:12`). | ⚠️ WARNING (W2) | Runbook text only. Fix: add `XAI_*`. |
| `scripts/tavus-pal.mjs` | 126 | `toolCode` assigned but unused (lint warning). | ℹ️ INFO (W3) | Lint exits 0. |
| `package.json` | 2-27 | Later commits added dependencies and an `engines` field. | ℹ️ INFO (W4) | Not from this phase. The `preflight` script line is this phase's. |
| `aimee-37-CONTEXT.md` / `aimee-37-02-PLAN.md` | 84 / 20 | D-11 names `MOBILE_MESSAGE_*`. | ℹ️ INFO | Superseded by the Twilio move (Truth 6). Documentation follow-up only. |

Debt-marker scan (TBD, FIXME, XXX, TODO, PLACEHOLDER) over the covered code and docs files: no matches. No blocker anti-patterns. Warnings W1-W4 are not in the Step 9 blocker set.

### Human Verification Required

None. The previous D-11 owner item is settled by the record (Truth 6). The previous live-delivery item is moved to phase 40 CALL-05 (see Notes carried to other phases).

### Gaps Summary

No code-level criterion or must-have fails. SC1, SC2 and SC3 pass at HEAD dea6f92 by cited source, tests and gate log. All ten truths are VERIFIED. Status `passed` follows Step 9 rule 3: no FAILED truth, no artifact MISSING or STUB, no key link NOT_WIRED, no blocker, and an empty human section.

The previous `human_needed` came from two causes, both now resolved: the D-11 prefix wording (settled by `STATE.md:36` and the Twilio move, commit `aecdb2c`), and the live consent delivery (moved to phase 40 CALL-05).

Previous-report claims that no longer hold at HEAD: the previous report's delta chain (`2f3d090`, `88a3573`, `084577d`) is not used. This pass evaluates HEAD `dea6f92` directly.

Threats T-34-SC and T-56-02 are not part of this phase's security evidence (`aimee-37-SECURITY.md` covers T-37-*). They are unchanged by this verification.

---

_Verified: 2026-10-31_
_Verifier: gsd-verifier (corrective refresh)_
