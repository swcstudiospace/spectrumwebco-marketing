---
phase: 37-voice-consent-payload-and-pre-provisioning-gate
verified: 2026-10-13T00:00:00Z
status: passed
score: 10/10 must-haves verified
covered_files: [".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-01-PLAN.md", ".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-02-PLAN.md", ".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-01-SUMMARY.md", ".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-02-SUMMARY.md", ".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-CONTEXT.md", ".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-REVIEW.md", ".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-SECURITY.md", ".planning/phases/aimee-37-voice-consent-payload-and-pre-provisioning-gate/aimee-37-VALIDATION.md", "app/api/tavus/tools/voice-followup/route.ts", "app/api/tavus/tools/voice-followup/route.test.ts", "scripts/tavus-pal.mjs", "lib/tavus-drift.ts", "lib/tavus-drift.test.ts", "lib/preflight.ts", "lib/preflight.test.ts", "lib/tavus-pal-script.test.ts", "scripts/preflight.mjs", "package.json", "MEETINGS-SETUP.md", ".planning/REQUIREMENTS.md", ".planning/ROADMAP.md"]
covered_digest: "v3:sha256:40872230e4b1d45800391740a41a3eb543ad43bebb0e1e755867916d0f594201"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 10/10
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  delta_passes:
    - at: 2f3d090
      change: "dfdcfd1 review fixes, 37.1 memory prose, phase-36 doc notes; re-checked, no regressions"
      result: "passed 10/10"
    - at: 88a3573
      change: "MEETINGS-SETUP.md one SMS sentence (e96a5c6 Greptile round 3); no other phase 37 file changed"
      result: "no truth changed; passed 10/10"
human_verification: []
---

# Phase 37: Voice Consent Payload and Pre-Provisioning Gate Verification Report

**Phase Goal:** The provisioned voice tool sends consent the route accepts, and the complete v2.2 code set passes the gate that must be green before any PAL is re-provisioned (FIX-01 as reworded by D-07, FIX-08).
**Verified:** 2026-10-13T00:00:00Z
**Status:** passed
**Re-verification:** Yes — third pass at HEAD 88a3573 (second pass was at 2f3d090). Previous: passed 10/10. Changes since: dfdcfd1 review fixes (WR-01 typed-only carried names, WR-02 guarded git steps, IN-02 telemetry off — in scope, re-checked), phase 37.1 bb160e5 (one memory sentence in the PAL prompt and guardrail in `scripts/tavus-pal.mjs`, memory sections in MEETINGS-SETUP.md), phase-36 SMS/Greptile doc notes in MEETINGS-SETUP.md. No regressions; all 10 truths still VERIFIED.

## Goal Achievement

### Observable Truths (roadmap SC 1-3 + both plans' must_haves, deduplicated)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The authored voice tool template plus argument `consent: true`, rendered by the documented exact-placeholder rule, yields native `true`, which the route forwards to `voice:startVoice` with the `voiceReady` reply (SC 1, FIX-01, D-04/D-06) | ✓ VERIFIED | `scripts/tavus-pal.mjs:798` (`body: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" }`, untouched); schema `consent` `type: "boolean"`, `required: ["consent"]`, no default (`:790-795`); test-local `renderTemplate` `route.test.ts:199` (exact placeholder → native value, embedded → `String(value)` via function replacer, non-strings pass through, `{tavus_conversation_id}` from system values) + `authoredVoiceTool()` `:218` (AST-evaluates the real `midCallTool({...swc_prepare_voice_followup...})` call, no script import); accept case `:275-281` posts rendered native-`true` body, asserts `{ ok: true, say: SAY.voiceReady }` and exact `callTool` calls (`draft:meetingForVoice` then `voice:startVoice` with `consent: true`); route strict check `route.ts:10` (`args.consent !== true` refused before any Convex call) then forwards `consent: true` (`:14-17`) |
| 2 | Rendered string, missing and false consent each return `ok: false` with reason `consent` and the `voiceConsent` line, with no `convexCall` (SC 2, FIX-01, D-05/D-06) | ✓ VERIFIED | `route.test.ts:284-299` five refusal renders (`"true"`, `false`, `"yes"`, missing-verbatim, missing-dropped) each assert `{ ok: false, reason: "consent", say: SAY.voiceConsent }` with `callTool` not called; pre-existing refusal tables kept (`:62-85` absent/false/null/string/object/array/`"{consent}"`, `:87-105` unusable bodies, `:139-151` auth-before-parse 401); route, `lib/tavus-tool-body.ts` and `convex/voice.ts` unchanged in all four phase commits |
| 3 | The `types` drift row reports `ok` for a matching type map, `drift` when live `consent` is typed `string`, `unknown` when a live property has no string type, and `ok` for a tool with no typed parameter (FIX-01 check leg, D-08) | ✓ VERIFIED | `lib/tavus-drift.ts:189-240` sixth row `tools.${name}.types` after `required`, sorted `name:type` pairs for authored properties with a string type, restricted to authored names the live payload carries (`carriedNames` `:204`, so a rename drifts the parameters row exactly once); `unknown` when live properties unreadable or any live property untyped (`liveReadable` `:205`), `ok (none)/(none)` when neither side declares a type (`:236-237`); WR-01 fix in dfdcfd1 (`carriedTyped` `:206`, typed-only `wantCarried`/`liveCarried` `:207-208`, no `as string` cast); tests `lib/tavus-drift.test.ts:370-458` (re-type drift, untyped unknown with `hasDrift` false, rename-once, parameterless `ok`, untyped-authored ignored); comparison comments `:137-141` updated (declared types named, six rows) |
| 4 | REQUIREMENTS.md line 19 and ROADMAP.md line 137 carry the corrected FIX-01 parenthetical stating the exact placeholder renders as the native boolean (D-07) | ✓ VERIFIED | `grep -F 'Tavus renders as the argument'` hits both files (1 each); REQUIREMENTS.md:19 and ROADMAP.md:144 (line drifted from 137 via neighbouring edits, content byte-exact per REVIEW): "(the body template carries `consent` only as the exact `"{consent}"` placeholder, which Tavus renders as the argument's native boolean)" |
| 5 | MEETINGS-SETUP.md names declared parameter types in the per-tool check paragraph and states the documented rendering rule with the tool-delivery docs link in the voice paragraph (D-07/D-08) | ✓ VERIFIED | Check paragraph (line 105): "the parameter and required name sets, and the declared parameter types, ignoring body template text"; voice paragraph (line 296): exact-placeholder rule with `https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery` plus pointer to the render-to-route cases; live-delivery-unproven sentence kept ("human consent elicitation/native template delivery remain unproven") |
| 6 | `offlineEnv` strips every `TAVUS_`, `MOBILE_MESSAGE_` and `HINDSIGHT_` key plus the seven named credentials, keeps unrelated keys, and returns a fresh copy without mutating its input (D-11) | ✓ VERIFIED | `lib/preflight.ts:12-31` (prefix list + 7 names: `CONVEX_DEPLOY_KEY`, `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_GATEWAY_API_KEY`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `CONTACT_WEBHOOK_URL`; copies input, deletes matches); tests `lib/preflight.test.ts:5-32` (exact-match strip over all three prefixes + all seven keys with `SITE_URL`/`SITE_SERVER_SECRET` kept; fresh-copy + input-unmutated); node-only, no framework imports, no path aliases |
| 7 | `dryRunArgs` always carries the dry-run and skip-documents flags with the outbound flag only for voice, and `promptTokens` returns the token count from the budget line and `null` when it is missing (D-10/D-12) | ✓ VERIFIED | `lib/preflight.ts:35-37` (`["scripts/tavus-pal.mjs", "--dry-run", "--skip-documents", ...(["--outbound"] if voice)]`), `:39-44` (`/System prompt:\s+(\d+)\s+characters,\s+about\s+(\d+)\s+tokens/`, group 2 or null); tests `lib/preflight.test.ts:36-52` (both argument lists, parse of the 4,987-token line, no-match null, `PROMPT_TOKEN_LIMIT` pinned 5000) |
| 8 | Both dry-run tests run through the shared helpers with the budget asserted strictly below the exported limit (D-12) | ✓ VERIFIED | `lib/tavus-pal-script.test.ts:70-83` (`offlineEnv(process.env)`, `dryRunArgs(outbound)`, `promptTokens` + `toBeLessThan(PROMPT_TOKEN_LIMIT)` with missing-line throw `:81`, first test renamed "under"); second test `:89-95` still sets the retired conferencing switches on top of the stripped copy; no inline env loop, arg array or budget regex remains; `maxBuffer: 16 MiB` on both `execFileSync` calls (IN-03 fix) |
| 9 | `npm run preflight` exits 0 only when both offline dry runs pass their budget check plus lint, tests and build, prints `ok` per step with only the token counts from the dry runs, the gated commit and an informational dirty-tree note, stops at the first failure, and builds with the deploy key stripped so no Convex deploy can run (SC 3, FIX-08, D-09/D-10/D-11) | ✓ VERIFIED | `scripts/preflight.mjs`: helpers via `tsImport` (`:6`), single stripped env for every child (`:8-12`, incl. `NEXT_TELEMETRY_DISABLED` IN-02 fix), captured dry runs with strict `< 5000` + missing-line fail (`:24-36`, `run.error` checked), lint/test/build with inherited stdio and first-failure stop (`:38-43`), guarded git tail reporting `FAIL gated-commit`/`FAIL dirty-tree` (WR-02 fix, `:45-57`); `package.json:12` (`"preflight": "node scripts/preflight.mjs"`, only diff vs lockfile); D-14 evidence `/tmp/v22-preflight-evidence.log` exit 0 at `1b7e428` (meet 4,987 / voice 4,979, `ok lint`, `ok test` 82 files / 1,277 tests, `ok build` keyless, clean tree); `--check` wiring intact (`tavus-pal.mjs:1372` `diffPal`, `:1392` exit 1 on drift, voice tool in the compared set `:1366` via `meetingTools` `:726-799`) |
| 10 | MEETINGS-SETUP.md carries the gate subsection after the payload-preview block and gates the cutover step on a zero exit, and the gate evidence run is recorded with both budget lines and the gated commit (D-13/D-14) | ✓ VERIFIED | `### Pre-provisioning gate` directly after the `--dry-run` preview fence, before "Create Ming": bare-fenced `npm run preflight`, five steps in order, `ok`/`FAIL` shapes with exit 0 vs 1 semantics (missing line, at-or-over-limit), full strip list, `--skip-documents` + keyless-build guarantees, Google-Fonts note, qa-harness cleanup, non-proofs (live delivery, recrawl, live calls), zero-exit-before-provisioning rule; cutover step 1 starts "After `npm run preflight` exits 0,"; evidence recorded in `aimee-37-02-SUMMARY.md` (meet 4,987 / voice 4,979, exit 0, gated `1b7e428`, clean tree) |

**Score:** 10/10 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `app/api/tavus/tools/voice-followup/route.test.ts` | Shared `authoredVoiceTool` helper, test-local renderer, one accept + five refusal cases, pinning assertions unchanged, no new import | ✓ VERIFIED | `:198-256` renderer + fixture + `renderedVoiceBody`; `:257-273` pinning (exact template, boolean type, required, no default); `:275-299` accept + 5 refusals; truths 1-2 |
| `app/api/tavus/tools/voice-followup/route.ts` | Strict check unchanged | ✓ VERIFIED | `:10` `!== true` refusal before any Convex call; untouched by all phase commits |
| `scripts/tavus-pal.mjs` | Voice tool `body_template` and schema unchanged; voice tool in `--check` compared set | ✓ VERIFIED | `:787-799` (`consent` boolean, required, `body` exact placeholders); `meetingTools` `:726-799` fed to `--check` via `:1366`; truth 1, 9 |
| `lib/tavus-drift.ts` | Sixth `tools.<name>.types` row + updated comparison comments | ✓ VERIFIED | `:189-240` + `:137-141`; WR-01 fix (`carriedTyped`) in dfdcfd1; truth 3 |
| `lib/tavus-drift.test.ts` | Types entries in FIELDS + unknown list, drift/unknown/parameterless/rename/untyped-authored cases | ✓ VERIFIED | `:138/:144` FIELDS, `:212/:218` unknown list, `:370-458` six cases; truth 3 |
| `lib/preflight.ts` | Token limit, `offlineEnv`, `dryRunArgs`, `promptTokens`, no framework imports, no path aliases | ✓ VERIFIED | New file, 44 lines; truths 6-7 |
| `lib/preflight.test.ts` | Strip list, arg lists, parse + no-match cases | ✓ VERIFIED | New file, 5 tests; truths 6-7 |
| `scripts/preflight.mjs` | Five steps in order with stripped env, gated-commit report | ✓ VERIFIED | New file; WR-02 + IN-02 fixes in dfdcfd1; truth 9 |
| `package.json` | `preflight` script, no dependency change | ✓ VERIFIED | `:12` only; lockfile untouched; truth 9 |
| `lib/tavus-pal-script.test.ts` | Both dry-run tests through shared helpers, strict budget | ✓ VERIFIED | `:70-95`; IN-03 fix; truth 8 |
| `MEETINGS-SETUP.md` | Gate subsection + gated cutover step + voice/check paragraphs | ✓ VERIFIED | Gate after preview fence; cutover step 1 gated; `:105` types sentence; `:296` rule + docs link; truths 5, 10 |
| `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md` | Corrected FIX-01 parentheticals | ✓ VERIFIED | Truth 4 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Authored `body_template` | route strict check | test renderer → POST bodies → `POST` | WIRED | `authoredVoiceTool()` reads the real script object; `renderedVoiceBody` renders; accept reaches `voice:startVoice`, refusals never call `convexCall` |
| Authored parameter types | `--check` output | `types` row → `diffPal` → exit 1 on drift | WIRED | Voice tool in compared set (`tavus-pal.mjs:1366`); live re-type of `consent` drifts the row and fails `--check` (`:1392`) |
| Shared helpers | gate + dry-run tests | `tsImport` into `preflight.mjs`, import into both dry-run tests + unit test | WIRED | One budget rule (`PROMPT_TOKEN_LIMIT`, strict `<`) in one module; test and gate cannot drift apart |
| Stripped child env | every gate step | `offlineEnv(process.env)` passed to dry runs, lint/test/build, git | WIRED | Build runs `next build` only (`build.mjs` deploy branch needs the stripped key); dry runs keyless with `--skip-documents` |
| Gate exit 0 | phase 38 entry criterion | docs + SUMMARY evidence | WIRED | Cutover gated in MEETINGS-SETUP; D-14 run recorded with commit + budgets |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Accept case body | `consent: true` (native) | authored template rendered by the documented rule | ✓ FLOWING | Renderer output asserted through the real `POST` into `voice:startVoice` args |
| Gate token counts | `tokens` per profile | captured dry-run stdout budget lines | ✓ FLOWING | `ok dry-run meet/voice: about N tokens` printed from parsed counts; raw prompt output stays captured |
| Gated commit | `commit` | `git rev-parse --short HEAD` in the stripped env | ✓ FLOWING | Printed as `gated commit <sha>`; failure reports `FAIL gated-commit` |

### Behavioral Spot-Checks

No commands run by the verifier (read-only mandate; the orchestrator owns all gates). Cited gate evidence, already run by the orchestrator:

| Behavior | Evidence | Result | Status |
|----------|----------|--------|--------|
| Phase 37 suites | `/tmp/v37-validation-evidence.txt` at cb7a15d | 112/112 (5 files) | ✓ PASS (orchestrator run) |
| Review-fix suites | dfdcfd1 follow-up run | 50/50 (drift, preflight, pal-script, env-example) | ✓ PASS (orchestrator run) |
| Pre-provisioning gate | `/tmp/v22-preflight-evidence.log` at 1b7e428 | exit 0, meet 4,987 / voice 4,979, lint/test/build ok | ✓ PASS (orchestrator run) |
| Full gate | `/tmp/v22-fin1/` at 1b7e428 | tsc, lint, 1,277/1,277 tests, Convex type-check, build, harness at exact counts GREEN | ✓ PASS (orchestrator run) |
| Final pre-provisioning gate | `/tmp/v22-preflight-prepush.log` at acda27c (clean tree) | exit 0, meet 4,990 / voice 4,982 (both strictly under 5,000), lint/test/build ok | ✓ PASS (orchestrator run) |
| Full gate at HEAD code | `/tmp/v22-r2/` | tsc, lint, 1,333/1,333 tests, Convex type-check, build GREEN | ✓ PASS (orchestrator run) |

### Probe Execution

No phase-declared `probe-*.sh` files; the plan-declared verify chains are the vitest suites and the `npm run preflight` gate above, executed by the orchestrator. No MISSING_PROBE.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| FIX-01 | 37-01 | Provisioned tool delivers native-boolean `true` consent the route accepts; string/missing/false refused before provider work | ✓ SATISFIED | Truths 1-5 |
| FIX-08 | 37-02 | With FIX-01..07 + OPTIN-01..05 in place, tests/lint/build and both dry runs pass with prompts under 5,000 tokens before re-provisioning | ✓ SATISFIED | Truths 6-10; gate mechanism verified in code, D-14 exit-0 run recorded. Phase 34's in-flight UI-review files (`lib/room-events.ts`, `components/draft/MingRoom.tsx`, QA harness) are out of this phase's covered set; the final pre-ship gate re-runs the gate at the final HEAD per advisory A4 (pending orchestrator evidence, not a gap) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed files | — | TODO/FIXME/XXX/TBD/placeholder-stub/empty-return | — | None found |
| `scripts/preflight.mjs` | 35, 41, 50, 57 | `console.log` step/commit lines | ℹ️ Info | The gate's specified output contract (`ok`/`FAIL`/commit/dirty-note), not stubs |
| `route.test.ts` | 178 | `console.error` spy | ℹ️ Info | Test log-silencing idiom, not a stub |
| `route.test.ts` | 198 | `EXACT_PLACEHOLDER` regex match | ℹ️ Info | The documented-rule renderer under test, not a stub |

### Human Verification Required

None. Every phase-37 truth is proven in code and tests with no provider call; nothing in scope needs a live run. Out of scope (recorded, not human items): the live `--check` against the real tool payload is phase 38 (PROV-05), and live native-true delivery with the audio-only room opening is phase 40 (CALL-05). A fresh `npm run preflight` at the final HEAD is part of the pre-ship gate per security advisory A4 — pending orchestrator evidence, not a gap.

### Re-verification Notes

Delta at 88a3573: since 2f3d090 the only covered-file change is one SMS sentence in MEETINGS-SETUP.md (e96a5c6, Greptile round 3 — a YES on a later request whose sent mark failed to save is ignored until expiry). It sits in the phase-36 double-opt-in operator section and touches neither the voice consent proof nor the preflight gate; all phase-37 doc regions (gate subsection, voice paragraph with docs link, check paragraph with declared types, gated cutover step) verified intact at HEAD. Greptile round 4 reviewed all 151 files with 0 comments; full gate GREEN at `/tmp/v22-r3/` (1,334/1,334). No truth changed; no regressions.

Covered code files (`route.ts`, `route.test.ts`, `lib/tavus-drift.ts`, `lib/tavus-drift.test.ts`, `lib/preflight.ts`, `lib/preflight.test.ts`, `lib/tavus-pal-script.test.ts`, `scripts/preflight.mjs`, `package.json`) are byte-unchanged since dfdcfd1 — confirmed via empty `git log dfdcfd1..HEAD` on those paths. The two covered files that did change carry only out-of-scope prose: `scripts/tavus-pal.mjs` (bb160e5, two memory-claim lines in the prompt and the `memory_transparency` guardrail; voice tool template at `:798`, schema and `--check` wiring untouched) and MEETINGS-SETUP.md (37.1 memory sections, phase-36 SMS YES/Greptile notes, QA-script note; gate subsection, voice paragraph with docs link, check paragraph with declared types, and gated cutover step all intact at HEAD). FIX-08 budget truth re-checked against the final evidence: meet 4,990 and voice 4,982, headroom 10/18 tokens under the strict limit. No regressions.

### Gaps Summary

No gaps. All 10 must-haves verified at HEAD with file:line evidence and named tests. REVIEW closed (WR-01, WR-02 fixed in dfdcfd1, IN-01/IN-02/IN-03 addressed, confirmed in current code), SECURITY SECURED 10/10 with AR-37-01/AR-37-02 accepted and advisories A1-A4 noted, VALIDATION validated 7/7.

---
_Verified: 2026-10-13T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
