---
phase: aimee-46-floating-generative-build-plan-board
plan: 01
subsystem: ui
tags: [meeting, genui, board]
requires:
  - phase: "22"
    provides: catalogue build-plan scene
provides:
  - Pure board projection from catalogue text, final transcript lines, pins and dismissals
  - Layout solver on stageLayout rects
affects: [phase-46]
actuals:
  tokens: 0
  tasks: 2
  commits: 0
tech-stack:
  added: []
  patterns: [catalogue-text-only board, stageLayout reuse]
key-files:
  created:
    - lib/build-plan-board.ts
    - lib/build-plan-board.test.ts
    - lib/board-layout.ts
    - lib/board-layout.test.ts
  modified: []
key-decisions:
  - Displayed strings come only from the catalogue scene, draft beats, or fixed chrome
  - Single-side placement uses one column rect; both sides split structure and live
duration: 1h
completed: 2026-10-15
---

# Phase 46 Plan 01 Summary

The board model and the layout solver are pure functions. Unknown ids, banned lines, and secret-shaped beats produce no row. Pins and dismissals survive the next focus. The solver defaults to Ming's right, and docks with a text status when the stage is narrow, shared, or Ming is missing.

## Verification

`npx vitest run lib/build-plan-board.test.ts lib/board-layout.test.ts` passed.
