# Autonomous v2.2 Decomposition — n2 Node (SPE-38513)

- **Issue:** [SPE-38513 — n2 decompose phases and wave dependencies](https://linear.app/swcstudio/issue/SPE-38513/n2-decompose-phases-and-wave-dependencies) (subs [SPE-38523](https://linear.app/swcstudio/issue/SPE-38523), [SPE-38525](https://linear.app/swcstudio/issue/SPE-38525), [SPE-38524](https://linear.app/swcstudio/issue/SPE-38524), [SPE-38527](https://linear.app/swcstudio/issue/SPE-38527), [SPE-38526](https://linear.app/swcstudio/issue/SPE-38526), [SPE-38528](https://linear.app/swcstudio/issue/SPE-38528), [SPE-38529](https://linear.app/swcstudio/issue/SPE-38529)). Reference only — this file creates/updates no Linear or Notion row.
- **Graph:** ultrathink `ut-0296380a3c` (n2 node). **Milestone:** v2.2 Live Launch (phases 34–63).
- **Sources:** `.planning/ROADMAP.md` (phases 34–63 + Progress table), `.planning/STATE.md` (Deferred Verification + "Autonomous Run 2026-11-26 n1" map), `gsd-tools query init.manager` and `query roadmap.get-phase {34,36,39,47,51,59}`. Prior artifacts read, not overwritten: `.planning/wave-execution-plan.md`, `.planning/issue-traceability.md`, `.planning/verification-matrix.md`, `.planning/milestone-audit.md`.
- **Hard constraints:** READ-ONLY analysis plus this one output file. No builds/lint/tests/formatters run here (orchestrator gates afterward). `.planning/STATE.md` / `.planning/ROADMAP.md` are owned only by the coordinator (§5). No phase numbers, issue IDs, file paths, or facts invented. No hosting-restoration claim (Vercel 402 = billing). Mocked integrations only. Host Node 24.18.0 fails the engines gate — env failure; use `~/.local/node24/bin/node` (24.22.3); never edit the gate.
- **Assumption (working tree):** uncommitted prior-wave changes (meetings/webhook/wallet/news TS files, rsbuild/rstest toolchain, `.planning` docs) exist and are NOT reconciled here; decomposition assumes they are present input, not owned output. If they overlap a unit's owned files, that unit's execute step re-bases first.

## 1. Reconciled routing (init.manager → unit kind)

| Class (assignment) | Phases | Route | init.manager `verification_status` |
|---|---|---|---|
| Verification-refresh (stale) | 34, 35, 38, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57 | `execute-phase --no-transition` | `stale` → `execute-phase` (all 18) |
| Missing VERIFICATION (complete code) | 59, 60, 61, 62, 63 | `execute-phase` exactly (resumes at verification; no discuss/plan redo) | `missing` → `execute-phase`, `has_plans=false` (dirs hold SUMMARYs only) |
| Gap closure (code-only) | 36, 37.1, 39, 40, 41, 42 | `plan-phase --gaps` → `execute-phase` | `gaps_found` → `plan-phase` (all 6) |
| Human-deferred | 37 (+ legacy 3–15/31/33) | `verify-work` only, owner session | `human_needed` → `verify-work` |
| Passed | 58 | none | `passed` |

ROADMAP checkbox state governs over `init.manager` for 59–63 (complete code; missing VERIFICATION.md only). Where STATE Deferred Verification and `init.manager` disagree (e.g. 48, 51, 55), the `init.manager` route governs this run per the n1 map.

**Verifier HTTP 400 risk (STATE 2026-11-08):** `gsd-verifier` failed three "Fix and retry" attempts on phase 34 with HTTP 400 "JSON schema exceeds the maximum nesting depth of 10 levels (param=parameters)" — the depth sits in the verifier's tool definitions, outside this repo. Implemented as **phase-34 test-first**: Wave 0 is phase 34 alone; if the verifier still returns HTTP 400 after bounded retries, record blocker `needs_human` (resume `/gsd:autonomous --from 34`) and surface it — never fabricate a pass. No later wave starts on a red Wave 0 (phase 35 is HOLD until 34 is green).

## 2. Unit decomposition (discuss / plan / execute / validate / summarize)

Discuss is pre-satisfied where CONTEXT.md exists (all phases 34–57; phase 63 only in 59–63). Minimal CONTEXT is written only if a plan must be written and none exists. Plan is pre-satisfied where PLANs exist (all 34–57; none for 59–63 — none is written, execute resumes at verification gates). Validate = the routed re-verification below. Summarize = SUMMARY + coordinator tracker update.

| Phase | Discuss | Plan | Execute | Validate | Owned files (unit-exclusive) |
|---|---|---|---|---|---|
| 34 | pre-satisfied (`aimee-34-CONTEXT.md`) | pre-satisfied (01–04) | `execute-phase 34 --no-transition` (verification-only resume; no implementation replay) | verifier re-run → regenerated VERIFICATION.md + digest; HTTP 400 test-first (§1) | `.planning/milestones/v2.2-phases/aimee-34-in-room-presentation-cues-and-speech-guard/` (CONTEXT/PLAN/SUMMARY/VERIFICATION) |
| 35 | pre-satisfied | pre-satisfied (01–02) | `execute-phase 35 --no-transition` (HOLD until 34 green) | verifier re-run | `.planning/milestones/v2.2-phases/aimee-35-*/` |
| 38 | pre-satisfied | pre-satisfied (01–03) | `execute-phase 38 --no-transition` | verifier re-run; criterion 5 stays BLOCKED (§4) | `.planning/milestones/v2.2-phases/aimee-38-*/` |
| 43 | pre-satisfied | pre-satisfied (01) | `execute-phase 43 --no-transition` | verifier re-run | `.planning/milestones/v2.2-phases/aimee-43-*/` |
| 44 | pre-satisfied | pre-satisfied (01–06) | `execute-phase 44 --no-transition` | verifier re-run; live grade stays BLOCKED | `.planning/milestones/v2.2-phases/aimee-44-*/` |
| 45 | pre-satisfied | pre-satisfied (01–02) | `execute-phase 45 --no-transition` | verifier re-run; live QA stays BLOCKED | `.planning/milestones/v2.2-phases/aimee-45-*/` |
| 46 | pre-satisfied | pre-satisfied (01–02) | `execute-phase 46 --no-transition` | verifier re-run | `.planning/milestones/v2.2-phases/aimee-46-*/` |
| 47 | pre-satisfied | pre-satisfied (01) | `execute-phase 47 --no-transition` | verifier re-run; SC6 flake classification stays owner item | `.planning/milestones/v2.2-phases/aimee-47-*/` |
| 48 | pre-satisfied | pre-satisfied (01) | `execute-phase 48 --no-transition` | verifier re-run | `.planning/milestones/v2.2-phases/aimee-48-*/` |
| 49 | pre-satisfied | pre-satisfied (01) | `execute-phase 49 --no-transition` | verifier re-run | `.planning/milestones/v2.2-phases/aimee-49-*/` |
| 50 | pre-satisfied | pre-satisfied (01) | `execute-phase 50 --no-transition` | verifier re-run | `.planning/milestones/v2.2-phases/aimee-50-*/` |
| 51 | pre-satisfied | pre-satisfied (01) | `execute-phase 51 --no-transition` | verifier re-run; owner items 1–5 stay BLOCKED | `.planning/milestones/v2.2-phases/aimee-51-*/` |
| 52 | pre-satisfied | pre-satisfied (01) | `execute-phase 52 --no-transition` | verifier re-run; owner decisions P5/2/3/4/P6 stay BLOCKED | `.planning/milestones/v2.2-phases/aimee-52-*/` |
| 53 | pre-satisfied | pre-satisfied (01–02) | `execute-phase 53 --no-transition` | verifier re-run; device/dashboard checks stay BLOCKED | `.planning/milestones/v2.2-phases/aimee-53-*/` |
| 54 | pre-satisfied | pre-satisfied (01) | `execute-phase 54 --no-transition` | verifier re-run; real-phone check BLOCKED | `.planning/milestones/v2.2-phases/aimee-54-*/` |
| 55 | pre-satisfied | pre-satisfied (01) | `execute-phase 55 --no-transition` | verifier re-run; Reown project BLOCKED | `.planning/milestones/v2.2-phases/aimee-55-*/` |
| 56 | pre-satisfied | pre-satisfied (01) | `execute-phase 56 --no-transition` | verifier re-run; provider/Turnstile BLOCKED | `.planning/milestones/v2.2-phases/aimee-56-*/` |
| 57 | pre-satisfied | pre-satisfied (01–02) | `execute-phase 57 --no-transition` | verifier re-run; AID-07/device BLOCKED | `.planning/milestones/v2.2-phases/aimee-57-*/` |
| 59–63 | skipped (63 has CONTEXT only; no new CONTEXT/PLAN — execute resumes at verification) | skipped (no PLAN; none written) | `execute-phase N` (59→60→61→62→63, ROADMAP Depends-on chain) | first VERIFICATION.md generated | `.planning/phases/aimee-59-*/` … `.planning/phases/aimee-63-*/` (SUMMARY + new VERIFICATION) |
| 36 | pre-satisfied (existing CONTEXT) | `plan-phase 36 --gaps` (gap PLAN only) | `execute-phase 36` (owner option A: six-digit code + MessageSid dedupe, `eaa11d4`; re-verify at HEAD; SECURITY.md `threats_open` stays 2 until verifier records it) | verifier re-run | `.planning/milestones/v2.2-phases/aimee-36-*/` (+ its gap PLAN/SUMMARY) |
| 37.1 | pre-satisfied | `plan-phase 37.1 --gaps` | `execute-phase 37.1` (depends on 36 first) | verifier re-run | `.planning/milestones/v2.2-phases/aimee-37.1-*/` (+ gap PLAN/SUMMARY) |
| 39 | pre-satisfied | `plan-phase 39 --gaps` (code-only plan) | `execute-phase 39` mocked-only (signature/consent legs) | mocked verification; live phone BLOCKED | `.planning/milestones/v2.2-phases/aimee-39-*/` |
| 40 | pre-satisfied | `plan-phase 40 --gaps` (code-only) | `execute-phase 40` mocked-only (`/book` validation, Convex strict-503 legs) | mocked verification; live call BLOCKED | `.planning/milestones/v2.2-phases/aimee-40-*/` |
| 41 | pre-satisfied | `plan-phase 41 --gaps` (code-only) | `execute-phase 41` hermetic-only (`e2e/` specs) | mocked verification; devices BLOCKED | `.planning/milestones/v2.2-phases/aimee-41-*/` |
| 42 | pre-satisfied | `plan-phase 42 --gaps` (code-only) | `execute-phase 42` mocked-only (opt-out/quiet-hours/newsletter legs) | mocked verification; live opt-out/newsletter BLOCKED | `.planning/milestones/v2.2-phases/aimee-42-*/` |

Every unit's **summarize** step writes/refreshes that phase's SUMMARY.md inside its owned directory and hands evidence to the coordinator (§5). No unit edits source files outside its owned phase directory in this decomposition — verification-refresh and mocked gap work are confined to phase records.

## 3. Ordered execution waves + file-disjointness proof

| Wave | Units (phases) | Order / mode | Gate to next wave |
|---|---|---|---|
| 0 | 34 | serial alone (verifier HTTP 400 test-first; 35 HOLD) | 34 VERIFICATION regenerated or HTTP 400 blocker recorded `needs_human` |
| 1 | 35, 38, 43 | parallel | all three green; 38 criterion 5 recorded BLOCKED |
| 2 | 44, 45, 46, 47 | parallel | all four green; live grades recorded BLOCKED |
| 3 | 48, 49, 50, 51 | parallel | all four green; 51 owner items recorded BLOCKED |
| 4 | 52, 53, 54, 55 | parallel | all four green; owner/provider items recorded BLOCKED |
| 5 | 56, 57 | parallel | both green; provider/device items recorded BLOCKED |
| 6 | 36 → 37.1 (`plan-phase --gaps` then `execute-phase` each, serial: 37.1 depends on 36) | serial within wave | gap PLANs + code re-verification green |
| 7 | 39 → 40 → 41 → 42 (`plan-phase --gaps` code-only, mocked; serial ROADMAP order) | serial within wave | code-only gaps closed mocked; live criteria recorded BLOCKED |
| 8 | 59 → 60 → 61 → 62 → 63 (`execute-phase` each, serial Depends-on chain: 58→59→60→61→62→63) | serial within wave | first VERIFICATION.md per phase, all five |

**File-disjointness proof.** Each unit's owned files lie under one unit-exclusive directory: phases 34–57 under `.planning/milestones/v2.2-phases/aimee-<N>-*/` (one directory per phase number, distinct `<N>` per unit), phases 59–63 under `.planning/phases/aimee-<N>-*/`. Parallel units in a wave therefore own non-overlapping path sets: no file belongs to two parallel units. Serial-within-wave units (waves 6–8) need no disjointness argument — they run one at a time and each still owns only its own directory, so no overlap exists either way. The only files shared across units are `.planning/STATE.md` and `.planning/ROADMAP.md`, which no unit owns: both are the **coordinator's sole ownership** (§5), updated once per wave after the gate, never during a wave.

## 4. BLOCKED rows (owner-live / human-needed / closeout — never marked complete)

| Phase / item | Blocker | Resume command |
|---|---|---|
| 34 formal gates (review/security/Nyquist/UI, T-34-SC supply-chain, native QA approval) | owner supply-chain decision + native QA approval; verifier HTTP 400 risk (§1) | `/gsd:autonomous --from 34` after blocker resolution |
| 37 live voice consent | owner live call (phase 40 session) | `/gsd-verify-work 37` |
| 38 criterion 5 (spoken wording) | phase 40 live call | `/gsd-verify-work 38` after the phase 40 call |
| 39 live SMS enablement | owner credentials (`TWILIO_ACCOUNT_SID`/`TWILIO_AUTH_TOKEN`/`TWILIO_FROM`), inbound webhook, real phone | `/gsd-verify-work 39` (owner: credentials and a real phone) |
| 40 live call + email round trip | reserved Tavus allocation (owner spends) | `/gsd-verify-work 40` |
| 41 real devices + glass sign-off | real iPhone/Android/laptop + screen reader | `/gsd-verify-work 41` |
| 42 opt-out/quiet hours/newsletter closeout | real phone; Supabase project ACTIVE | `/gsd-verify-work 42` |
| 44/45 live grades (+ operator WORD-03/EX-03 `--apply`) | owner live-call grade, D-14 decision; fresh authorization for operator `--apply` | `/gsd-verify-work 44`, `/gsd-verify-work 45` |
| 47 NST-04/NST-05/SC6; 51 owner items 1–5; 52 owner decisions; 53 device/dashboard; 54 real phone; 55 Reown project; 56 provider/Turnstile; 57 AID-07/device | owner/operator/device/dashboard decisions and checks (per STATE Deferred Verification) | per-phase `/gsd-verify-work N` / `/gsd-plan-phase N --gaps` (STATE Deferred Verification table governs) |
| Legacy deferred v2.0/v2.1 (3, 4, 5, 6, 8, 9, 10, 15, 31, 33) | reserved Tavus allocation / live session | `/gsd-verify-work N` in the owner's live session |
| **Closeout: audit → complete → cleanup** | **BLOCKED per owner decision 2026-10-14** — does not run before the owner's live session (phases 39–42). The 2026-11-21 audit verdict `gaps_found` also stands. | `/gsd:audit-milestone` after the live session |
| Milestone completion | requires audit pass (not met) + live session | n/a while BLOCKED |

## 5. Gates and coordinator ownership

**Gate-after-wave (binding):** a wave's gate passes only when (a) every unit in the wave is green on its routed verify chain (execute-phase regenerate / plan-phase --gaps + execute / mocked verification), or any failure is fixed in-owned-files only and re-run; (b) each unit's SUMMARY.md is complete with per-criterion results; and (c) the coordinator has applied the tracker updates. A red wave blocks the next wave; failures are never averaged away. Existing checks run at this gate by the orchestrator (build/test/lint/typecheck/smoke/preflight per `.planning/wave-execution-plan.md` verify order, on Node 24.22.3) — this decomposition runs none.

**Coordinator (sole owner of `.planning/STATE.md` and `.planning/ROADMAP.md`):** after each wave gate, the coordinator alone updates STATE (Current Position / Deferred Verification) and ROADMAP (Progress table/checkboxes) from SUMMARY evidence, and performs Linear/Notion status sync only on verification evidence (SPE-38511..16 trackers and SPE-34645..SPE-34661 + 59–63 refs SPE-32674/32672/32671/32673/33572/33570/33569, per the n1 map). Sync idempotency key: `<issue>|<sub-issue>|<target-status>|<phase>` — look up before writing; same key + same status → skip.

## 6. Resume / idempotency rules

1. **Check before re-running:** before starting any unit, read its owned SUMMARY/verification status (`init.manager` `verification_status` + the phase dir). If VERIFICATION.md is fresh/passed, skip the unit entirely.
2. **Skip completed units:** a unit with a complete SUMMARY and passing verification is never re-executed; `execute-phase --no-transition` on 34–57 and `execute-phase` on 59–63 resume at verification gates without replaying summarized plans.
3. **Idempotent sync:** tracker writes use the idempotency key in §5; retry only failed sync items; never a random/timestamped key.
4. **HTTP 400 re-entry:** if Wave 0 records the verifier-400 blocker, re-entry resumes at phase 34 with `/gsd:autonomous --from 34` — not from scratch; all completed units stay skipped per rule 2.
5. **Owner-live rows** are resumed only by their `/gsd-verify-work N` commands in the owner's live session; autonomous re-entry skips them.

## 7. Completeness statement

This file assigns every executable remainder phase (34, 35, 38, 43–50, 51–57 stale-refresh; 59–63 missing-verification; 36, 37.1, 39–42 code-only gaps) to exactly one unit per wave above, each with owned files, and no parallel-unit file overlap (§3). Owner-live/human-needed criteria and the 2026-10-14-blocked closeout are listed as BLOCKED with resume commands and are never marked complete. No hosting-restoration claim is made; no phase number, issue ID, or file path was invented.
