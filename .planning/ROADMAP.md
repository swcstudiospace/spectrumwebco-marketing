# Roadmap: Ming Chen Solutions-Architect PAL (formerly Aimee Kim)

## Milestones

- ✅ **v2.0 All-in Embedded Room** — Phases 1-15, 30-33 (shipped 2026-10-13, override closeout)
- ✅ **v2.1 Immersive Call Experience** — Phases 22-29 (shipped 2026-10-12, override closeout)
- ✅ **v2.2 Live Launch** — Phases 34-63 (shipped 2026-11-28; archived in two closeouts: phases 34-57 on 2026-11-12 and phases 58-63 on 2026-11-28)
- ✅ **v2.3 Code Quality SOTA** — Phases 64-70 (shipped 2026-12-20; Linear SPE-52315)

> v2.3 is complete; its requirements are archived at `.planning/milestones/v2.3-REQUIREMENTS.md`. Active `.planning/REQUIREMENTS.md` retains the full v2.2 requirement set and 127-row traceability (29 unchecked items; archive also at `.planning/milestones/v2.2-REQUIREMENTS.md` and `v2.2-MILESTONE-AUDIT.md`). Archived phase directories resolve through GSD's `find-phase` (verified: `find-phase 3` -> `.planning/milestones/v2.0-phases/03-pal-provisioning`; `find-phase 23` -> `.planning/milestones/v2.1-phases/23-reactive-genui-whiteboard-and-branded-call-stage`), so `/gsd-verify-work N` resolves archived phases.

## Phases

<details>
<summary>✅ v2.3 Code Quality SOTA (Phases 64-70) — SHIPPED 2026-12-20</summary>

**Milestone Goal:** Raise spectrumwebco-marketing code quality and patterns to production-grade, enterprise-ready, measured against `swcstudiospace/.github` docs/enterprise-quality-baseline.md. Baseline at origin/main db3eb75: rslint 20 warnings, `tsc` and Convex `tsc` clean, 0 `any`, 0 ts-suppressions, 0 non-null assertions in production code.

- [x] **Phase 64: Lint and typecheck gate integrity** (1/1 plan) — completed 2026-12-19 (PR #296, `bcbe6af`)
- [x] **Phase 65: Repo health and supply-chain baseline** (1/1 plan) — completed 2026-12-19 (PR #297 `f08086a`; audit-gate helper PR #309 `6c2f614`)
- [x] **Phase 66: Test infrastructure** (1/1 plan) — completed 2026-12-19 (PR #298, `7e9648d`)
- [x] **Phase 67: API boundary hardening** (1/1 plan) — completed 2026-12-19 (PR #299, `5b3dd82`)
- [x] **Phase 68: Web security headers and content sanitisation** (1/1 plan) — completed 2026-12-19 (PR #300, `1dd657d`)
- [x] **Phase 69: Structure and React patterns** (1/1 plan) — completed 2026-12-19 (PRs #301 `6b71066`, #302 `7776afa`)
- [x] **Phase 70: Rsbuild parity build wired** (1/1 plan) — completed 2026-12-19 (PR #303, `0dd451d`)

Archives: [ROADMAP](milestones/v2.3-ROADMAP.md) · [REQUIREMENTS](milestones/v2.3-REQUIREMENTS.md) · [AUDIT](milestones/v2.3-MILESTONE-AUDIT.md). Phase execution was PR-first, so no phase artifact directories were created for v2.3.
Review/security follow-up: issue #308 (five-bot review hardening and branch protection); PR #305 was an explicit owner exception at review 4/5. Legacy `Vercel – spectrum-web-co` check is out of scope per the owner HITL answer.

**Deliberately left (evidence in PR bodies):** typechecking `convex/**/*.test.ts`; retiring the `vitest` package; `rspress build` in CI (did not exit within 150 s); honeypot, `useNarrow` and `MingRoom.tsx` extraction (needs a browser check); `noUncheckedIndexedAccess` (unmeasured); `lib/` restructure and `convex/lib` to `shared/` extraction (about 72 importers).

</details>

<details>
<summary>✅ v2.2 Live Launch (Phases 34-63) — SHIPPED 2026-11-28</summary>

- [x] Phases 34-57: shipped 2026-11-12; archive [v2.2-ROADMAP](milestones/v2.2-ROADMAP.md), [v2.2-REQUIREMENTS](milestones/v2.2-REQUIREMENTS.md), [v2.2-MILESTONE-AUDIT](milestones/v2.2-MILESTONE-AUDIT.md), phase dirs in `milestones/v2.2-phases/`.
- [x] Phases 58-63: shipped 2026-11-28 (content engine reading rhythm/listings, USSR Stack rename, card redesign, cinematic stages, visual audit, content rig redesign); phase dirs archived in `milestones/v2.2-phases/`.
- Live/operator deferrals remain recorded in `STATE.md` Deferred Verification and the v2.2 audit; they are owner/operator follow-up, not open code work.

</details>

<details>
<summary>✅ v2.1 Immersive Call Experience (Phases 22-29) — SHIPPED 2026-10-12, override closeout</summary>

- [x] Phases 22-29 completed; archive [v2.1-ROADMAP](milestones/v2.1-ROADMAP.md), [v2.1-REQUIREMENTS](milestones/v2.1-REQUIREMENTS.md), [v2.1-MILESTONE-AUDIT](milestones/v2.1-MILESTONE-AUDIT.md); phase dirs archived in `milestones/v2.1-phases/`.
- Known verification overrides: live, human-only checks recorded in `STATE.md` Deferred Verification and Deferred Items.

</details>

<details>
<summary>✅ v2.0 All-in Embedded Room (Phases 1-15, 30-33) — SHIPPED 2026-10-13, override closeout</summary>

- [x] Phases 1-15 and 30-33 completed (embedded-room phases 16-21 recorded without phase dirs); archive [v2.0-ROADMAP](milestones/v2.0-ROADMAP.md), [v2.0-REQUIREMENTS](milestones/v2.0-REQUIREMENTS.md), [v2.0-MILESTONE-AUDIT](milestones/v2.0-MILESTONE-AUDIT.md); phase dirs archived in `milestones/v2.0-phases/`.
- Known verification overrides: nine acknowledged human_needed verifications; phase 15 has no verification report and stays deferred.

</details>
