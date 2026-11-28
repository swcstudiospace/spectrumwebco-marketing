---
phase: aimee-48-case-study-engine-stage
status: SECURED
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-11-26
---

# Phase 48 Security Audit: Case Study Engine Stage

**Verdict:** SECURED
**ASVS level:** 1. **block_on:** high. **threats_open:** 0
**Closed:** 2/2 registered threats. Unregistered flags: none.
**Scope:** T-48-01 and T-48-02 from `aimee-48-01-PLAN.md` `<threat_model>`, plus the undeclared-risk sweep. Re-verified against HEAD `448276c` on 2026-11-26 (verification-refresh; this is the first SECURITY.md for this phase — `aimee-48-VERIFICATION.md` records "Security: no `aimee-48-SECURITY.md` in this phase directory. Not created."). Files re-checked at HEAD: `lib/case-study-stage.ts`, `lib/rigs/choreography.ts`, `lib/rigs/casestudy.ts`, `lib/rigs/kit.ts`, `lib/rigs/states/casestudy.ts`, `lib/engine/viewport.ts`, `lib/case-study-engine.ts`. The audit made no product edits and ran no builds, tests or e2e. Read-only greps of the phase files only.

## Audit History

| Date | Pass | Result |
|------|------|--------|
| 2026-11-26 | Initial audit (verification-refresh at HEAD `448276c`) | SECURED, `threats_open: 0`. Both mitigations verified present in code at HEAD. |

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-48-01 | Tampering | low | mitigate | CLOSED | `beatIndex` clamps: `Number.isNaN(n) ? 0 : Math.min(CASESTUDY_MAX_BEATS - 1, Math.max(0, Math.floor(n)))` (`lib/case-study-stage.ts:29-31`); `beatScene` returns `` `s${beatIndex(n)}` `` (`lib/case-study-stage.ts:33-35`), so only `s0`..`s47` reach `stateFor`/`casestudyStates` (`lib/rigs/states/casestudy.ts:262`, `:325`). `litModules` also routes through `beatIndex` (`lib/case-study-stage.ts:38-40`). Pinned by tests: `beatScene(NaN/-1/-50/-Infinity) === "s0"`, `beatScene(MAX/MAX+500/MAX_SAFE_INTEGER/+Infinity) === "s47"`, fractional truncation (`lib/rigs/casestudy-stage-contract.test.ts:42-50`). |
| T-48-02 | Denial of service | low | mitigate | CLOSED | Presets are pure deterministic functions of `(n, phase)` with no I/O or unbounded allocation; cube positions are bounded by `FIELD_RADIUS = 3`, `FIELD_FLOOR = 0.9`, `FIELD_CEIL = 5.7` (`lib/rigs/choreography.ts:15-17`), `y` is clamped with `Math.min(FIELD_CEIL, ...)` in `transit` (`lib/rigs/choreography.ts:196`), and finiteness/bounds are pinned for every preset and every keyframe (`lib/rigs/choreography.test.ts:52-60`, `:115-123`). The DPR cap `renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))` is present on init and on every resize (`lib/engine/viewport.ts:50`, `:109`). Off-screen/hidden pause: `IntersectionObserver` tracks `inView` (`lib/engine/viewport.ts:120-124`), `render()` returns without drawing when `!inView || document.hidden` (`lib/engine/viewport.ts:164-167`), and `visibilitychange` flushes the pending redraw only when visible (`lib/engine/viewport.ts:101`, `:128`). No behavioural or runtime change was declared for these guards (D-02: "apply unchanged"), and all three are present at HEAD. Idle-loop disposal (the CR-03/CR-04 asymmetry noted in `aimee-48-REVIEW.md`) is now closed in the shared kit: `k.loop` records each handle (`lib/rigs/kit.ts:249-252`), `dispose()` cancels all recorded loops and calls `swarm?.dispose()` before freeing geometries/materials (`lib/rigs/kit.ts:277-291`), and every `loop: true` starter in this rig is wrapped in `k.loop` (`lib/rigs/casestudy.ts:447-454`). |

## Unregistered Flags

None. `aimee-48-01-SUMMARY.md` contains no `## Threat Flags` section (grep-confirmed), so there are no unregistered flags.

Undeclared-risk sweep (clean): a grep over the phase files (`lib/case-study-stage.ts`, `lib/rigs/choreography.ts`, `lib/rigs/casestudy.ts`, `lib/rigs/kit.ts`, `lib/rigs/states/casestudy.ts`, `e2e/case-study-stage.spec.ts`) for `innerHTML|outerHTML|insertAdjacentHTML|dangerouslySetInnerHTML|document.write|eval(|new Function|fetch(|XMLHttpRequest|localStorage|sessionStorage|postMessage` returns no matches. The trust-boundary notes in the plan also hold at HEAD: study labels and accents come from the code-owned `CASE_STUDY_VARIANTS` table via `caseStudyVariant(slug)` (`lib/case-study-engine.ts:4`, `:24-25`), the rig falls back to `DEFAULT_MOTIF` (`"orbit"`) for unknown motifs (`lib/rigs/choreography.ts:161`), `variant.beats` is capped with `Math.min(variant?.beats ?? CASESTUDY_MAX_BEATS, CASESTUDY_MAX_BEATS)` (`lib/rigs/casestudy.ts:434`), and `bayLabels` drops labels past four bays (`lib/case-study-stage.ts:44-46`).

## Notes

- **ASVS level / block_on:** neither a `<config>` block nor `asvs_level`/`block_on` values are declared in `aimee-48-01-PLAN.md`; the defaults `asvs_level: 1` and `block_on: high` are used, matching the neighbouring milestone audits (`aimee-47-SECURITY.md`, `aimee-51-SECURITY.md`). At ASVS L1 the verdict verifies that each declared mitigation is present in the cited file, which both threats satisfy.
- **Severity accounting:** both threats are `low` in the plan register, below the `block_on: high` threshold; both are closed, so `threats_open` is 0 under either reading.
- **Verification-refresh:** per the batch instruction, this audit re-assesses at HEAD `448276c` rather than relying on the historical digests in VERIFICATION.md. The phase sources (`lib/case-study-stage.ts`, `lib/rigs/choreography.ts`, `lib/rigs/casestudy.ts`, `lib/rigs/kit.ts`) are present and match the plan's described shapes. This file does not restore or supersede the `human_needed` behavioural items in `aimee-48-VERIFICATION.md` (on-screen engine size; DPR cap and off-screen pause exercised on a real device/emulator) — those remain human/owner checks and are not security gaps.

**threats_open:** 0
