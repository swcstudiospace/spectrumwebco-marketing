---
phase: aimee-48-case-study-engine-stage
reviewed: 2026-10-26T00:00:00Z
depth: deep
files_reviewed: 6
files_reviewed_list:
  - lib/rigs/casestudy.ts
  - lib/rigs/states/casestudy.ts
  - lib/rigs/choreography.ts
  - lib/case-study-stage.ts
  - lib/rigs/kit.ts
  - lib/motion/spine.ts
findings:
  critical: 0
  medium: 1
  low: 1
  info: 2
  total: 4
status: resolved
---

# Phase 48: Code Review Report

**Reviewed:** 2026-10-26
**Depth:** deep
**Files Reviewed:** 6 (the phase's source files, plus `lib/motion/spine.ts` for the idle start and cleanup path)
**Status:** resolved

## Summary

Two read-only reviewers covered the whole branch against HEAD `1338ff1`: a correctness and maintainability review (7 findings, each proved by `tsx` probes or `curl` against the production build) and a security review (3 low, 6 info). This report keeps only what touches phase 48's files, mapped by path. The security review has no finding on any phase 48 file; its note on `lib/motion/spine.ts` is that the diff is one constant (`SCRUB_IDLE`, phase 52) with no new listeners.

Two findings concern the case study rig's lifecycle: endless idle animations that survive navigation (medium) and instance buffers that are never freed (low). Both were fixed by the hardening wave in the shared kit. Everything else the reviewer probed on the choreography and the scene contract was sound (listed under "Verified clean").

## Medium

### CR-03: Case study idle animations are never cancelled on unmount

**File:** `lib/rigs/casestudy.ts:85-89` (idle starters), started at `lib/motion/spine.ts:562`, cleanup at `lib/motion/spine.ts:355-366`
**Evidence:** `k.idle` held `() => animate(..., { loop: true })` starters and the returned `Animation` handles were discarded. `cleanup()` disposed `live`, `scanner`, `rig` and `vp` but nothing stopped the loops. The reviewer verified that `cancel` exists on animejs 4.5.0 and that the codebase cancels elsewhere (`lib/motion/faq.ts:66-67,99`). Each visit leaked the crystal spin, three rotor boosts, ten pylon pumps and four bay LEDs, ticking on the global frame loop against a detached scene graph. The reduced-motion path is exempt: it returns before the idle starters run.
**Impact:** CPU wake and retained closures per navigation, compounding on a site whose core journey hops between study pages.
**Resolution: fixed.** `lib/rigs/kit.ts` gains an additive `k.loop(animation)` that records a loop handle; `dispose()` cancels every recorded loop first and clears the list. `lib/rigs/casestudy.ts` wraps all four starters in `k.loop` (lines 86-89). `k.ripple`'s own loops go through it too. `lib/motion/spine.ts` needed no change: `cleanup()` already calls `rig.dispose()` (line 364). The reviewer proposed changing `Kit.idle` to return disposers; the chosen form leaves the `idle` type and every older rig untouched, at the cost that older rigs keep discarding their handles until they adopt `k.loop` (a follow-up). `lib/rigs/kit-dispose.test.ts` starts every idle loop of the `casestudy` and `realm` rigs, calls `dispose()` and asserts that none stays uncancelled and that all are paused.

## Low

### CR-04: `kit.dispose()` never freed the InstancedMesh buffers

**File:** `lib/rigs/kit.ts:261-272`
**Evidence:** `createKit().units()` allocates one `InstancedMesh` of 27 cubes. `dispose()` freed geometries and materials but never called `swarm.dispose()`, so the `instanceMatrix` and `instanceColor` GL buffers were left. One small leak per rig mount, the same navigation-churn story as CR-03 at lower magnitude.
**Resolution: fixed.** `dispose()` now calls `swarm?.dispose()` before it traverses the graph (`lib/rigs/kit.ts:274`). `lib/rigs/kit-dispose.test.ts` listens for the `dispose` event on `rig.swarm` and asserts it fires exactly once, and that a second `dispose()` does not throw.

## Info

### IN-01: No dead scenes or exports in the stage contract

**Files:** `lib/case-study-stage.ts`, `lib/rigs/states/casestudy.ts`, `lib/rigs/choreography.ts`
**Evidence:** every state (`back`, `faq`, `sources`, `related`, `download`, `s0` to `s47`), `FIXED_SCENES`, `CASESTUDY_SCENES`, `bayLabels`, `beatScene` and `litModules` is referenced by the page or the rig; every export the reviewer grepped has a non-test consumer. The longest study flow is about 33 beats, under the cap of 48; `beatScene` clamps and the overflow case repeats `s47` by design.
**Resolution: accepted.** No change demanded.

### IN-02: Duplicated URL helper between `lib/schema.ts` and `lib/feed.ts`

**Evidence:** the reviewer notes `abs` and `absUrl` are byte-identical. Neither file is a phase 48 file; recorded here only because the report lists it among duplication items.
**Resolution: accepted.** Low value, zero risk either way; owned by phase 50.

## Verified clean (no finding)

- **Choreography:** deterministic per `(motif, key)`; an unknown motif falls back to `orbit`; all 810 sampled unit values finite; radii in [0.6, 2.9], inside the field of 3; `y` clamped to `FIELD_CEIL`, lower values at least 1.0 against a floor of 0.9; formations are precomputed at build time and the per-frame path reuses its `out` buffers, so there is no hot-loop allocation.
- **Motif sequences:** each of the five holds 7 distinct presets; the stride in {1,2,3} on the prime-7 ring keeps neighbours distinct.
- **Comments:** the reviewer checked each against the code (the 7 distinct presets, the stride, "past the cap reuses the last beat" against `beatIndex` clamping) and found them true rather than restatements.
- **Rig lifecycle variants:** `variant` undefined (accent, motif and key default), malformed variant JSON (`readVariant` returns `undefined`), reduced motion (one still draw, no scanner or idle loops) and resize all behave.
- **Tests pin behaviour, not wording:** the bound and derivation assertions are contracts, not copies of constants.
- **Security:** no finding on these files. The two planned threats hold: `beatIndex` clamps to 0..47 with NaN to 0 (T-48-01), and the presets are pure and bounded with the runtime's DPR cap, off-screen pause and dispose unchanged (T-48-02).

## Resolution

Resolved 2026-10-26. Counts above are unchanged.

- **CR-03:** fixed with `k.loop` and cancel-on-dispose in `lib/rigs/kit.ts`; casestudy starters wrapped; covered by `lib/rigs/kit-dispose.test.ts`.
- **CR-04:** fixed with `swarm?.dispose()` in the kit's `dispose()`; covered by `lib/rigs/kit-dispose.test.ts`.
- **IN-01:** accepted, no change.
- **IN-02:** accepted, not a phase 48 file.

After the hardening wave the orchestrator re-ran `tsc` (exit 0) and lint (0 errors). Final gate totals are recorded in aimee-48-VERIFICATION.md.

---

_Reviewed: 2026-10-26_
_Reviewers: read-only correctness and security reviewers over the whole branch_
_Depth: deep_
