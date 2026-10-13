---
phase: "37"
slug: "voice-consent-payload-and-pre-provisioning-gate"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-13"
---

# Phase 37 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-37-RESEARCH.md` `## Validation Architecture` and `aimee-37-CONTEXT.md` D-04 to D-14. Task IDs are `37-<plan>-<task>` from `aimee-37-0{1,2}-PLAN.md`. Threat refs come from `aimee-37-SECURITY.md`.
>
> Evidence:
> - `/tmp/v37-validation-evidence.txt`: verbose vitest at cb7a15d, 5 files, 112/112 pass, 2.39 s.
> - After dfdcfd1 (new tavus-drift case "ignores an authored property without a declared type"; dry-run tests on a 16 MiB buffer), the tavus-drift, preflight, tavus-pal-script and env-example suites passed 50/50 (Main's run).
> - `/tmp/v22-preflight-evidence.log`: `npm run preflight` exit 0 at 1b7e428.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.0.3 (projects `convex` edge-runtime and `node`); node v24.18.0, npm 11.16.0, next 16.3.6, eslint 9.39.5, tsx (devDependency, for `tsImport`) |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts lib/tavus-drift.test.ts lib/tavus-pal-script.test.ts lib/preflight.test.ts` |
| **Full suite command** | `npm test` |
| **Phase gate** | `npm run preflight`: runs both offline dry runs with the budget check, then lint, `npm test` and build. Never run from vitest. |
| **Estimated runtime** | Measured: phase suites 2.39 s (5 files, 112 tests). Full suite inside the gate 7.70 s (82 files, 1,277 tests). |

---

## Sampling Rate

- **After every task commit:** the quick run command.
- **After every plan wave:** `npm test`.
- **Phase gate (before `/gsd:verify-work`):** `npm run preflight` exits 0 once, after FIX-01 to FIX-07 and OPTIN-01 to OPTIN-05 are merged into the branch.
  - Delete the phase-28 harness `dist/`, `results/` and `shell.html` before the gate (Pitfall 5).
  - If the gate fails only on the known `app/api/sms/inbound/route.test.ts` "future timestamps" flake, re-run once and record both runs (Pitfall 6).
  - Done: exit 0 at 1b7e428 with meet 4,987 and voice 4,979 tokens, recorded in `/tmp/v22-preflight-evidence.log` (D-14).
- **Max feedback latency:** 2.39 s for the phase suites; 7.70 s for the full suite.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 37-01-01 | 01 | 1 | FIX-01 SC1 | T-37-01-01 | The authored `body_template` plus argument `consent: true` is rendered by the documented exact-placeholder rule. It yields native `true`, which reaches `voice:startVoice`. The template, `type: "boolean"`, `required: ["consent"]` and the absent default stay pinned. | unit (render-to-route) | `route.test.ts` > source voice tool configuration (no PAL execution): "forwards native true rendered from the authored template to voice:startVoice"; "constructs a required boolean attestation with a sole typed placeholder and no default" | ✅ | ✅ green |
| 37-01-01 | 01 | 1 | FIX-01 SC2 | T-37-01-01, T-37-01-02 | Rendered `"true"`, `false`, `"yes"`, a missing argument with the placeholder left verbatim, and a missing argument with the key dropped are each refused with no backend work. | unit | `route.test.ts` > source voice tool configuration (no PAL execution): "refuses rendered string true consent before any backend work"; "refuses rendered false consent before any backend work"; "refuses rendered yes consent before any backend work"; "refuses rendered missing with the placeholder left verbatim consent before any backend work"; "refuses rendered missing with the key dropped consent before any backend work" | ✅ | ✅ green |
| 37-01-01 (existing cases kept) | 01 | 1 | FIX-01 SC2 | T-37-01-02, T-37-01-04 | The route refuses direct non-`true` bodies and nested refusals before backend work, and authenticates before parsing. | unit | `route.test.ts` > POST /api/tavus/tools/voice-followup: <br>• "refuses {absent, false, null, string true, string false, yes, one, zero, empty string, object, array, unresolved placeholder} consent before resolving even an existing room"; <br>• "honours nested refusal over top-level true: …" (5 cases); <br>• "refuses an unusable body without backend work: …" (5 cases); <br>• "refuses malformed request JSON without backend work"; <br>• "authenticates before parsing consent {true, false, "true", undefined}"; <br>• "forwards native true from the supported body …" (8 envelopes). | ✅ | ✅ green |
| 37-01-02 | 01 | 1 | FIX-01 (check) | T-37-01-03 | `tools.<name>.types` row: <br>• a matching type map is ok; <br>• live `consent` re-typed as `string` is drift; <br>• a live property without a string type is unknown, never drift; <br>• a tool with no typed parameter stays ok; <br>• a renamed parameter shows on the parameters row only; <br>• an authored property without a declared type is ignored. | unit | `lib/tavus-drift.test.ts` > diffPal: "reports every field ok when the live PAL matches"; "flags a re-typed parameter but not a reworded description"; "reports a live property without a string type unknown, never drift"; "reports a tool with no typed parameter ok on the types row"; "reports a renamed parameter on the parameters row only"; "ignores an authored property without a declared type" (dfdcfd1, in Main's 50/50 run) | ✅ | ✅ green |
| 37-02-01 | 02 | 2 | FIX-08 | T-37-02-01, T-37-02-02, T-37-02-04 | `offlineEnv`: <br>• strips the `TAVUS_*`, `MOBILE_MESSAGE_*` and `HINDSIGHT_*` prefixes; <br>• strips the seven named credentials, including `CONVEX_DEPLOY_KEY`; <br>• keeps unrelated keys and does not mutate its input. <br><br>`dryRunArgs` always carries `--dry-run --skip-documents`, with `--outbound` only for voice. <br><br>`promptTokens` parses the budget line and returns `null` when it is missing. | unit | `lib/preflight.test.ts`: <br>• offlineEnv: "strips provider and credential keys while keeping unrelated keys"; "returns a fresh copy without mutating its input"; <br>• dryRunArgs: "always carries the dry-run and skip-documents flags, with outbound only for voice"; <br>• promptTokens: "parses the token count from the budget line"; "returns null when the budget line is missing". | ✅ | ✅ green |
| 37-02-02 | 02 | 2 | FIX-08 SC3 | T-37-02-02, T-37-02-04 | Both dry runs exit 0 with tokens strictly below 5,000, using the shared helpers. | subprocess | `lib/tavus-pal-script.test.ts` > tavus-pal.mjs prompt and conferencing (source scan): "keeps both dry-run prompts under the 5,000-token budget"; "dry-runs both profiles with no conferencing layer even with the old switches set, and the overlays only on meet" | ✅ | ✅ green |
| 37-02-03 | 02 | 2 | FIX-08 SC3 | T-37-02-01, T-37-02-03, T-37-02-04 | The gate prints only step names, budget lines and the commit. It stops at the first failure. The build runs without `CONVEX_DEPLOY_KEY`. | gate | `npm run preflight` exit 0 at 1b7e428 (`/tmp/v22-preflight-evidence.log`): <br>• "ok dry-run meet: about 4987 tokens" and "ok dry-run voice: about 4979 tokens"; <br>• "ok lint"; <br>• "Tests 1277 passed (1277)" and "ok test"; <br>• "CONVEX_DEPLOY_KEY not set: building Next.js only, Convex functions are not deployed." and "ok build"; <br>• "gated commit 1b7e428". | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Rows: 7. Green: 7. Gaps: none.

---

## Wave 0 Requirements

- [x] `lib/preflight.ts` and `lib/preflight.test.ts`: `PROMPT_TOKEN_LIMIT`, `offlineEnv`, `dryRunArgs` and `promptTokens`, with five passing tests. Landed in 37-02-01.
- [x] `scripts/preflight.mjs` and the `package.json` script `"preflight": "node scripts/preflight.mjs"` (`package.json:12`). Landed in 37-02-01. The script ran green at 1b7e428 (37-02-03).
- [x] No framework install: the only `package.json` change is the `preflight` script line (T-37-01-SC, T-37-02-SC).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Corrected FIX-01 parenthetical in `.planning/REQUIREMENTS.md:19` and `.planning/ROADMAP.md:144` | FIX-01 | D-07 was an owner decision. The docs refute F6's premise, so an exact verifier would otherwise fail SC1 against the unchanged template (Pitfall 4). | Resolved. 37-01-03 landed the exact D-07 text in both files ("the body template carries `consent` only as the exact `"{consent}"` placeholder, which Tavus renders as the argument's native boolean"). It was approved as a factual correction by the orchestrator ruling recorded in `aimee-37-01-PLAN.md` Task 3. |
| `--check` against the real tool payload: the live `tools.swc_prepare_voice_followup.types` row reads `consent:boolean` and the other rows are clean | FIX-01 | Needs a live Tavus GET of `/v2/pals/{id}/tools` after re-provisioning. Whether the live payload carries `parameters.properties[*].type` is unobserved (RESEARCH A4). | Phase 38 (PROV-05): run `node scripts/tavus-pal.mjs --check --outbound` against the re-provisioned voice PAL. Expect no drift rows. A missing type reports unknown, never drift. |
| Tavus delivers native `true` at runtime and the audio-only room opens | FIX-01 | Live tool delivery is documented but not yet observed (RESEARCH A1). | Phase 40 (CALL-05): agree aloud to the voice follow-up on a live call and confirm the room opens. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (every task in plans 01 and 02 carries an `<automated>` verify)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags (`vitest run`, `npm run preflight`)
- [x] Feedback latency measured: 2.39 s phase suites, 7.70 s full suite
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-10-13
