---
phase: "38"
slug: "pal-re-provisioning-and-knowledge-base"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
---

# Phase 38 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-38-01-PLAN.md`, `aimee-38-02-PLAN.md`, `aimee-38-03-PLAN.md` and their
> SUMMARY files in this directory. Task IDs are `38-<plan>-<task>` from those PLANs.
> Threat refs come from the PLAN `threat_model` blocks (T-38-01 to T-38-09).
>
> Phase shape: this is an operator phase. No product code changed. The automated
> verification is (a) the offline vitest suites that pin the payload the operator
> runs compare against, and (b) the live provider oracle
> `node scripts/tavus-pal.mjs --check` / `--check --outbound`, which is GET-only
> but needs Sydney Convex secrets and is therefore a human-run command, not a
> hermetic test. The one behavior no automated command can reach — Ming speaking
> the SI wording on a real call — is Manual-Only below and keeps
> `nyquist_compliant: false`.
>
> Evidence on the current tree (2026-11-26, branch main):
> - `npx vitest run lib/tavus-drift.test.ts lib/ming-kb.test.ts lib/tavus-pal-script.test.ts`
>   → 3 files, 71 tests passed (run by this validator, 11.31 s).
> - `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.status "<phase_dir>"`
>   → `stale`: covered files `.planning/milestones/v2.2-REQUIREMENTS.md` and
>   `aimee-38-03-SUMMARY.md` changed after the 2026-11-19 verification digest
>   (`0aec1775…`). The live `--check` proof below is the recorded 2026-11-19
>   re-verification (meet 0 drift / 102 ok / 1 unknown, voice 0 drift / 101 ok /
>   1 unknown); it was not re-run by this validator, which made no provider call.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1 (node project); node v24.22.3 |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run lib/tavus-drift.test.ts lib/ming-kb.test.ts lib/tavus-pal-script.test.ts` |
| **Full suite command** | `npm test` (not run by this validator; orchestrator wave gate owns it) |
| **Phase gate** | `npm run preflight` (offline dry runs + lint + tests + build) — owned by the phase entry gate, not re-run here |
| **Live oracle (human-run)** | `node scripts/tavus-pal.mjs --check` and `node scripts/tavus-pal.mjs --check --outbound` with Sydney-sourced env (see Manual-Only) |
| **Estimated runtime** | 11.31 s measured for the 3-file quick run (71 tests) |

---

## Sampling Rate

- **After every task commit:** the quick run command.
- **After every plan wave:** `npx vitest run lib/tavus-drift.test.ts lib/ming-kb.test.ts lib/tavus-pal-script.test.ts`.
- **Before `/gsd:verify-work`:** quick run green; the live `--check` pair exit 0 is the operator proof for PROV-05/PROV-07.
- **Max feedback latency:** ~11 s for the phase suites.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 38-01-01 | 01 | 1 | PROV-05, PROV-06, PROV-07 (baseline) | T-38-02, T-38-03 | Tree equals origin/main outside `.planning/`; production deployment READY; no provider write of any kind | gate | `git diff --stat origin/main` (empty outside `.planning/`) | ✅ `aimee-38-01-SUMMARY.md` | ✅ green |
| 38-01-02 | 01 | 1 | PROV-05, PROV-07 (baseline) | T-38-01, T-38-02 | Secrets captured Sydney-only into child env, never printed; both `--check` baselines redacted; connector `cb-957c05c70ed8` reads `linked` | operator-oracle | `node scripts/tavus-pal.mjs --check` and `--check --outbound` (secret-scoped shell) | ✅ `aimee-38-01-SUMMARY.md` | ✅ green |
| 38-02-01 | 02 | 2 | PROV-01 | T-38-05, T-38-06 | Meet PAL `p3d4964b89c3` updated in place, no `layers.conferencing`, Linear connector only with `save_issue` | operator-oracle + unit | `node scripts/tavus-pal.mjs --check` (exit 0, 0 drift) against live PAL; offline payload pinned by `lib/tavus-pal-script.test.ts` > dry-run contracts and `lib/tavus-drift.test.ts` > diffPal | ✅ `aimee-38-02-SUMMARY.md` | ✅ green |
| 38-02-02 | 02 | 2 | PROV-03, PROV-04 (corpus leg) | T-38-04, T-38-06 | Stale `README` (`d9-34c16767644f`) deleted only after re-read; every manifest slug + chapter deck `ready`, no extra `swc-ming` document | operator-oracle + unit | Live readiness poll `GET /v2/documents?tags=swc-ming` (38/38 ready 2026-10-14; 48/48 ready 2026-11-19); offline manifest pinned by `lib/ming-kb.test.ts` > `documentSlug`/`listDocuments` ("never lists the operator README in any casing") | ✅ `aimee-38-02-SUMMARY.md` | ✅ green (corpus leg; speech leg is Manual-Only) |
| 38-02-03 | 02 | 2 | PROV-02, PROV-05, PROV-07 | T-38-04, T-38-05 | Voice PAL `p59f24f7ac73` carries `swc_prepare_voice_followup` with native-boolean `consent`, no `presentation`/`magic_canvas` skill, same Linear connector | operator-oracle + unit | `node scripts/tavus-pal.mjs --check --outbound` (exit 0, 0 drift); `lib/tavus-drift.test.ts` > diffPal tool/skill rows | ✅ `aimee-38-02-SUMMARY.md` | ✅ green |
| 38-03-01 | 03 | 3 | PROV-06 | T-38-07, T-38-08 | `TAVUS_CHAPTER_DOCUMENTS` set on Sydney `loyal-scorpion-703` only and read back byte-identical; PAL/face ids match; secrets by name only | operator-oracle | `env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 TAVUS_CHAPTER_DOCUMENTS` (matches meet-run map) | ✅ `aimee-38-03-SUMMARY.md` | ✅ green |
| 38-03-02 | 03 | 3 | PROV-01 to PROV-07 (evidence) | T-38-08, T-38-09 | `MEETINGS-SETUP.md` Production ids carries names and ids only; secret-pattern grep over every changed file empty; each PROV id names its proof | gate | `grep -rE` for `sk-`/`tvs-` prefixes, long hex/base64 tokens and the `x-site-key` value over `MEETINGS-SETUP.md` and the three SUMMARY files returns no match (exit 1) | ✅ `aimee-38-03-SUMMARY.md` | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Rows: 7. Green: 7 (task level). Requirements fully automated: 6/7
(PROV-01, PROV-02, PROV-03, PROV-05, PROV-06, PROV-07). PROV-04 is
partially automated (corpus leg green; speech leg Manual-Only), so
`nyquist_compliant: false`. Gaps: 0 missing test files; 1 manual-only
behavior. Live `--check` proof is the recorded 2026-11-19 re-verification;
the verification digest is stale on the current tree (docs-only drift) and
a fresh live run is an operator act, not re-run here.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. The phase added no
code and no test files; the three suites above predate it and pin exactly
the contracts the operator runs rely on:

- [x] `lib/tavus-drift.test.ts` — `diffPal` rows `--check` prints (set comparison, missing-field-unknown-never-drift, tool and skill rows)
- [x] `lib/ming-kb.test.ts` — manifest excludes the operator README in any casing; shipped corpus serves exactly the indexed documents
- [x] `lib/tavus-pal-script.test.ts` — dry-run contracts for both profiles (conferencing absent, overlays meet-only, voice skill gating)
- [x] No framework install; no new dependency (`package.json` touched by no plan)

*If none: "Existing infrastructure covers all phase requirements."* — this is
the applicable line.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Both live PALs carry the final v2.2 tool schema, prompts and knowledge base; `--check` proves no drift | PROV-01, PROV-02, PROV-05, PROV-07 | Live Tavus reads need Sydney secrets; a provider call the CI/test harness cannot and must not make | From the secret-scoped shell per `aimee-38-01-PLAN.md` Task 2: capture `TAVUS_API_KEY` with `env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 TAVUS_API_KEY` (never echo it), then `TAVUS_PAL_ID=p3d4964b89c3 TAVUS_FACE_ID=r16378524035 TAVUS_CONNECTORS='[{"id":"cb-957c05c70ed8","tools":["save_issue"]}]' node scripts/tavus-pal.mjs --check` and the same with `TAVUS_OUTBOUND_PAL_ID=p59f24f7ac73 … --check --outbound`. Expect exit 0, 0 drift on both. Recorded 2026-11-19: meet 0/102/1, voice 0/101/1 (the 1 unknown is `layers.knowledge_base`, which the Tavus API does not report). |
| Sydney Convex `loyal-scorpion-703` holds the provisioned PAL ids, face id and chapter map, with secrets set | PROV-06 | Convex env state is operator-held; values must never be recorded | `env -u CONVEX_DEPLOY_KEY npx --no-install convex env get --deployment loyal-scorpion-703 <NAME>` for `TAVUS_PAL_ID` (= `p3d4964b89c3`), `TAVUS_OUTBOUND_PAL_ID` (= `p59f24f7ac73`), `TAVUS_FACE_ID` (= `r16378524035`), `TAVUS_CHAPTER_DOCUMENTS` (11-chapter map, byte-equal to the meet-run map). Recorded read-back 2026-11-19. |
| Ming speaks the SI wording and the in-video positions from the recrawled knowledge base on the first live call | PROV-04 (speech leg) | Only observable on a real Tavus call; graded with phase 40 | Run the phase 40 live call per `docs/OWNER-ACTIONS-v2.2.md` section 3. Expected: SI host disclosure before the greeting, "I'm Ming", "transcribed", never "AI", no prices/dates (refusal from the knowledge documents), overlays and positions matching the documents. Tracked in `aimee-38-UAT.md` test 1 (pending). This is the gap that keeps `nyquist_compliant: false`. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (every task in plans 01–03 carries an `<automated>` verify)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing; infra predates the phase)
- [x] No watch-mode flags (`vitest run`, `npm test`, `npm run preflight`)
- [x] Feedback latency measured: 11.31 s for the 3-file phase suites (71 tests)
- [ ] `nyquist_compliant: true` set in frontmatter — intentionally NOT set: the PROV-04 speech leg is manual-only (phase 40 live call), so the phase is validated-partial

**Approval:** validated 2026-11-26 (partial — 6/7 requirements fully automated, PROV-04 speech leg manual-only)
