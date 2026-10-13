---
phase: "37"
slug: "voice-consent-payload-and-pre-provisioning-gate"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-13"
---

# Phase 37 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-37-RESEARCH.md` `## Validation Architecture` and `aimee-37-CONTEXT.md` D-04 to D-14. Task IDs are assigned by the planner.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.0.3 (projects `convex` edge-runtime and `node`); node v24.18.0, npm 11.16.0, next 16.3.6, eslint 9.39.5, tsx (devDependency, for `tsImport`) |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts lib/tavus-drift.test.ts lib/tavus-pal-script.test.ts lib/preflight.test.ts` |
| **Full suite command** | `npm test` |
| **Phase gate** | `npm run preflight` (runs both offline dry runs with the budget check, then lint, `npm test` and build; never run from vitest) |
| **Estimated runtime** | Not measured in research; record on the first run |

---

## Sampling Rate

- **After every task commit:** the quick run command.
- **After every plan wave:** `npm test`.
- **Phase gate (before `/gsd:verify-work`):** `npm run preflight` exits 0 once, after FIX-01 to FIX-07 and OPTIN-01 to OPTIN-05 are merged into the branch; VERIFICATION.md records both budget lines and the gated commit (D-14). Delete phase-28 harness `dist/`, `results/` and `shell.html` before the gate (Pitfall 5). If the gate fails only on the known `app/api/sms/inbound/route.test.ts` "future timestamps" flake, re-run once and record both runs (Pitfall 6).
- **Max feedback latency:** quick run per task; full suite per wave (seconds not measured in research).

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | TBD | FIX-01 SC1 | Spoofing / Elevation (forged consent) | Authored `body_template` plus argument `consent: true`, rendered by the documented exact-placeholder rule, yields native `true`, which the route forwards to `voice:startVoice`; reply is `SAY.voiceReady` | unit (render-to-route) | `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts` | yes (file); no (new case) | pending |
| TBD | TBD | TBD | FIX-01 SC2 | Tampering (`"true"` accepted as consent) | Rendered `"true"`, `false`, `"yes"`, missing with the placeholder verbatim, and missing with the key dropped each return `{ ok: false, reason: "consent", say: SAY.voiceConsent }` with no `convexCall` | unit | `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts` | yes (file); no (new cases) | pending |
| TBD | TBD | TBD | FIX-01 SC2 | Tampering | Direct non-`true` bodies refused before backend work; pinned template, `type: "boolean"`, `required: ["consent"]`, no default | unit | `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts` | yes (`route.test.ts:62-137`, `:192-241`) | pending |
| TBD | TBD | TBD | FIX-01 (check) | Tampering (config drift) | `tools.<name>.types` row: matching type map is ok; live `consent` typed `string` is drift; a live property with no `type` is unknown; a tool without a typed parameter stays ok | unit | `npx vitest run lib/tavus-drift.test.ts` | yes (file); no (new cases) | pending |
| TBD | TBD | TBD | FIX-08 | Tampering (accidental provider write) | `offlineEnv` strips every `TAVUS_*`, `MOBILE_MESSAGE_*`, `HINDSIGHT_*` key plus `CONVEX_DEPLOY_KEY`, `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_GATEWAY_API_KEY`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `CONTACT_WEBHOOK_URL` and keeps unrelated keys such as `SITE_URL`; `dryRunArgs` always carries `--dry-run --skip-documents`; `promptTokens` parses the budget line and returns `null` on no match | unit | `npx vitest run lib/preflight.test.ts` | no (W0 new file) | pending |
| TBD | TBD | TBD | FIX-08 SC3 | — | N/A | subprocess | `npx vitest run lib/tavus-pal-script.test.ts` (both dry runs exit 0 with tokens strictly below 5,000, using the shared helpers) | yes (refactored) | pending |
| TBD | TBD | TBD | FIX-08 SC3 | Information disclosure (secret leakage) / Tampering | Gate prints only step names, budget lines and the commit; stops at the first failure; exit 1 on a failed step, missing budget line or prompt at or over 5,000; build runs without `CONVEX_DEPLOY_KEY` ("CONVEX_DEPLOY_KEY not set: building Next.js only") | gate | `npm run preflight` (exit 0) | no (new script) | pending |

*Status: pending · green · red · flaky*

---

## Wave 0 Requirements

- [ ] `lib/preflight.ts` and `lib/preflight.test.ts` — `PROMPT_TOKEN_LIMIT`, `offlineEnv`, `dryRunArgs`, `promptTokens` and their tests (FIX-08).
- [ ] `scripts/preflight.mjs` and the `package.json` script `"preflight": "node scripts/preflight.mjs"` (FIX-08).
- [ ] No framework install: every tool is already in `package.json` (D-03).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Corrected FIX-01 parenthetical in `.planning/REQUIREMENTS.md:19` and `.planning/ROADMAP.md:137` | FIX-01 | Owner decision (D-07, Open Question 1): the docs refute F6's premise, and an exact verifier would otherwise fail SC1 against the unchanged template (Pitfall 4) | Owner confirms the amended wording; if rejected, plan 01 switches to the auto-route alternative (D-04) and this map is re-seeded |

Out of this phase: live proof that Tavus delivers native `true` and the audio-only room opens is CALL-05 (phase 40), after PROV-02 (phase 38). The live `types` row state is unknown until PROV-05.

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency recorded and within the per-task quick-run budget
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
