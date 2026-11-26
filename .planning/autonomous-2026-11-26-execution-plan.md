# Ordered Execution Plan — Autonomous Run 2026-11-26 (SPE-38516)

Graph `ut-0296380a3c-548eeed2`. Synthesizes n1 map (STATE.md lines 466-482) + n2 decomposition (`.planning/autonomous-2026-11-26-n2-decomposition.md`) + n3 quality rules (`.planning/autonomous-2026-11-26-n3-patterns.md`) + n4 defaults (`.planning/autonomous-2026-11-26-n4-clarifications.md`) + n5 gates (STATE.md lines 484-492). Coordinator is sole owner of `.planning/STATE.md` / `.planning/ROADMAP.md`; every unit owns exactly one phase dir `.planning/milestones/v2.2-phases/aimee-<N>-*/` (34-57) or `.planning/phases/aimee-<N>-*/` (59-63) — file-disjoint parallel units. ROADMAP checkbox governs 59-63; init.manager routes govern stale vs gaps; 51/55 refresh via stale route.

## Per-phase units (identical shape, ROADMAP order)

1. **verify:post hooks** (parallel, disjoint outputs): validate-phase → `<phase>-VALIDATION.md` (gsd-nyquist-auditor); secure-phase → `<phase>-SECURITY.md` check or produce if missing (gsd-security-auditor); ui-review → SKIPPED everywhere, no `*-UI-SPEC.md` exists in v2.2 dirs (honor-consumes, recorded).
2. **execute:post code review** → `<phase>-REVIEW.md` + disposition (gsd-code-reviewer; advisory).
3. **Verifier** → `<phase>-VERIFICATION.md` + fingerprint (gsd-verifier; if the dispatch 400s after bounded retries → generic task held to the same must-haves/output contract, recorded degraded).
4. Coordinator routes on `verification.status <phase_dir>` (stderr kept): `passed` → STATE/ROADMAP update; `human_needed`/`gaps_found` → record deferred row, continue next phase (precedent 2026-10-31: 34 deferred, queue continues); stale-after-refresj → stop and surface `next_action`.
5. Tracker sync only on fresh `passed` evidence (SPE-34646..61 rows; SPE-38511..16 rows for this run; 59-63 refs).

Regression coverage: the wave gate (full `npm test` + build + lint + typecheck:convex on Node 24.22.3 after each batch) subsumes the per-phase regression gate (recorded deviation, stronger not weaker).

## Ordered waves

- **Wave 0 (SERIAL alone): phase 34.** First blocking refresh; 35 HOLDs until 34's verifier resolves. Decides the verifier path (gsd-verifier vs fallback) and runs the first wave gate.
- **Waves 1-5 (parallel batches, ≤3 phases):** 35,38,43,44,45 / 46,47,48,49,50 / 51,52,53,54,55 / 56,57 + sweeps. Each unit = the 5-step sequence above for exactly one phase.
- **Wave 6 (serial):** 36 → 37.1 gap closure: plan-phase --gaps (gsd-planner) then execute (gsd-executor) then verifier.
- **Wave 7 (serial):** 39 → 40 → 41 → 42 gap closure, code gaps only; live SMS/call/device/supabase items stay deferred/blocked with resume commands.
- **Wave 8 (serial):** 59 → 60 → 61 → 62 → 63 verification (no disclose redo; execute-phase path resumes at verification per #2868; secure-phase produces SECURITY.md; VALIDATION/REVIEW generated; owner visual sign-off on 61/63 recorded as human_needed if the verifier says so).
- **Final verification:** re-read init.manager + STATE + ROADMAP; full Node 24.22.3 gates; confirm every TODO closed or explicitly blocked with reason; clear sync debt.

## Quality rules (n3, binding for any code touched)

Dominant local pattern first; fallback only where no pattern exists (documented search in SUMMARY); forbidden: new deps/frameworks/abstractions, swallowed errors, unchecked casts, weakened checks, renames in untouched code. If discovered, report; never edit the gate.

## Closeout (n5)

audit → complete → cleanup do NOT run (owner 2026-10-14 decision + audit `gaps_found`). Recorded as blocked with resume `/gsd:audit-milestone` after the owner's live session.

## Tracker mapping (n4 defaults, exact-match only)

Linear: SPE-34645 family (34→34646 … 57→34661), SPE-32674/32672/32671/32673/33572/33570/33569 (59-63), GoT SPE-38511..16. Notion: run task 424bc1a0…, go-task rows Exist. No new rows; ultrathink-sync / ship own row finalization and PR linkage.

| Phase | Unit focus | Verifier expectation |
|---|---|---|
| 34 | Refresh + formal review/security/Nyquist/UI gates; T-34-SC supply-chain is an owner decision (never re-pinned) | gaps_found/human_needed expected for T-34-SC; code-level may pass |
| 35 | HOLD until 34 resolves (Wave 1 first unit) | call-memory + CALL-07 live recall stays human |
| 36 | Wave 6 gap closure; owner option A (six-digit + MessageSid dedupe) already implemented eaa11d4 — the gap work is re-planning to re-verify at HEAD; SECURITY threats_open stays 2 until verifier records it | may pass |
| 37 | deferred human (live voice consent) — no unit | — |
| 39-42 | Wave 7 code-only gap analysis; any code gaps planned, live steps deferred | human_needed expected (owner live) |
| 59-63 | Complete code, missing VERIFICATION only; no discuss/plan | verifier decides; 61/63 owner sign-off ≥ human_needed candidate |
