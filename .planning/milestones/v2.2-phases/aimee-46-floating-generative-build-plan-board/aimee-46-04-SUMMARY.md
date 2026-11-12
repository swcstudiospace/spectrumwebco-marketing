---
phase: aimee-46-floating-generative-build-plan-board
plan: aimee-46-04
subsystem: ui
status: complete
tags: [react, genui, scene-validation, offline-qa]
requires:
  - phase: aimee-46-floating-generative-build-plan-board
    provides: Plan 03 frozen-board lifecycle and fake-room regression.
provides:
  - Authoritative scene-response acceptance at the room boundary.
  - Offline joined-room interaction, asynchronous-response, layout and throttle regressions.
affects: [human-visual-acceptance, phase-34-security, live-acceptance]
tech-stack:
  added: []
  patterns: [catalogue-derived scene content, controlled offline response queue, clipped-geometry assertions]
key-files:
  modified:
    - components/draft/MingRoom.tsx
    - app/api/meetings/genui/route.test.ts
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/entry.tsx
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
requirements-addressed: [BOARD-01, BOARD-02, BOARD-03, BOARD-04]
requirements-completed: []
completed: 2026-11-10
---

# Phase 46 Plan 04: Room Interaction and Scene Safety Summary

**The room accepts only authoritative scene content and validated focus selections, with offline room probes for rejected replies, viewer edits, debounce and responsive fallbacks.**

## Accomplishments

- Validate remote scene shape, plan, focus and authoritative local catalogue/card content before replacing the accepted scene. Invalid current replies surface a recoverable notice; session and cancellation guards remain in place.
- Extend the fake-Daily harness with controlled GenUI responses, request history, cancellation observation, partial utterances and missing-Ming state. The interaction probe exercises rejected responses, persistent edits, stale response handling and a controlled 899/900 ms debounce with final-only request lines.
- Exercise desktop and narrow layout modes with share, missing Ming, chapter presentation, reduced motion, clipped geometry, pointer hit checks and keyboard controls. The probe checks caption content where rendered and the transcript when presenting layout omits the caption.
- Add a fake-clock route regression at 4999 and 5000 ms. The existing plan 03 lifecycle harness remains included in integrated verification.

## Verification

Parent-reported results on the final integrated tree:

- `env -u CONVEX_DEPLOY_KEY npx --yes --package=node@24.22.2 node scripts/build.mjs` — passed; Next generated 298 pages and did not deploy Convex. The build reported two pre-existing `lib/blog.ts:149` overtrace warnings.
- `npx vitest run lib/build-plan-board.test.ts app/api/meetings/genui/route.test.ts` — passed, 57/57 tests across the two files.
- After regenerating the production shell and building the harness bundle, the following each exited 0 with JSON errors 0:
  - `QA_BOARD_ENDED=1 node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs`
  - `QA_BOARD_INTERACTIONS=1 node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs`
  - `QA_BOARD_LAYOUT=1 node .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs` — eight layout cases passed.
- Focused ESLint passed; the parent did not provide the exact invocation. The parent also reports review found no actionable issues; this is not a formal phase 34 security review.

These results are reported by the parent; this summary author did not rerun them. No task commit hashes or measured per-plan diff metrics were supplied, so none are asserted here.

## Deviations and Evidence Boundaries

The offline harness uses Chromium's built-in PDF viewer for locally served chapter PDFs; browser-internal PDF assets are distinguished from unexpected non-loopback requests. Geometry checks intersect board content with its actual clipping ancestors and retain separate call-control hit checks. Presenting layouts may omit the caption when space is insufficient, so the probe checks transcript access in that state rather than asserting a nonexistent caption.

No human visual observation is recorded. Human visual/usability assessment, real-device and live Tavus/provider acceptance, phase 34 security and runtime holds, and the phase 35 hold remain open. This summary does not declare phase 46 passed.
