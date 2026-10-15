---
phase: aimee-46-floating-generative-build-plan-board
plan: 02
subsystem: ui
tags: [meeting, genui, board]
requires:
  - phase: aimee-46-01
    provides: board projection and layout solver
provides:
  - Floating build-plan board on the joined stage
affects: [phase-46]
actuals:
  tokens: 0
  tasks: 2
  commits: 0
tech-stack:
  added: []
  patterns: [glass PanelShell, existing genui emphasis path]
key-files:
  created:
    - components/draft/BuildPlanBoard.tsx
    - lib/build-plan-board-ui.test.ts
  modified:
    - components/draft/MingRoom.tsx
key-decisions:
  - The board is in the existing columns, or a dock when those columns are not available
  - Side, hide, pin, dismiss and restore stay in component state
  - Vitest only includes lib and app tests, so the UI behaviour test lives in lib/
duration: 1h
completed: 2026-10-15
---

# Phase 46 Plan 02 Summary

The joined room shows the board on Ming's right by default. Left, both, and hide are local. Hide does not touch mute, camera, or leave. A narrow stage, a share, or a missing Ming tile docks the board and says so. The existing `/api/meetings/genui` path still supplies emphasis, and a cross-plan reply is still rejected.

## Verification

`npx vitest run lib/build-plan-board-ui.test.ts` passed. Headless Chrome against the phase 28 room harness, with the transcript stub, confirmed right, left, both, hide, the narrow dock, and the shared-stage dock. A real Tavus call was not run.
