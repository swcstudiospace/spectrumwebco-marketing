---
phase: aimee-46-floating-generative-build-plan-board
status: SECURED
threats_open: 0
asvs_level: 2
block_on: high
---

# Phase 46 Security Audit: Floating generative build-plan board

**Verdict:** SECURED
**ASVS level:** 2 (not given in the plans; assumed). **block_on:** high (default). **threats_open:** 0
**Scope:** T-46-01 through T-46-10 against `lib/build-plan-board.ts`, `lib/board-layout.ts`, `components/draft/BuildPlanBoard.tsx`, and board wiring in `components/draft/MingRoom.tsx`. No product edits, tests, or provider calls.

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-46-01 | Spoofing | high | mitigate | CLOSED | `lib/build-plan-board.ts:116-120` deletes focus node ids that are not in `scene.nodes`. Rows use catalogue node ids only (`lib/build-plan-board.ts:147-160`). |
| T-46-02 | Tampering | high | mitigate | CLOSED | `lib/build-plan-board.ts:71-75` drops a line when `BANNED.test` (imported from `@/convex/lib/draft` at line 1) or the secret pattern matches. `block` returns null (`lib/build-plan-board.ts:95`). |
| T-46-03 | Tampering | medium | mitigate | CLOSED | Pins and dismissals are `useState` in `components/draft/BuildPlanBoard.tsx:280-281` and are not reset when focus changes. `projectBoard` only filters by those ids (`lib/build-plan-board.ts:238-241`). |
| T-46-04 | Denial of service | medium | mitigate | CLOSED | `solveBoardLayout` places the board on `stageLayout` column and dock rects (`lib/board-layout.ts:108-139`). Dock is clipped to `faceSafeY` and `callBar.y` (`lib/board-layout.ts:46-55`). `rectClearsCallBar` rejects call-bar overlap and the face band (`lib/board-layout.ts:144-150`). MingRoom passes the existing `stageLayout` result (`components/draft/MingRoom.tsx:705`, `1308`). |
| T-46-05 | Information disclosure | medium | mitigate | CLOSED | No `console` calls in `lib/build-plan-board.ts`, `lib/board-layout.ts`, or `components/draft/BuildPlanBoard.tsx`. Transcript and beat text stay in projection state. |
| T-46-06 | Spoofing | high | mitigate | CLOSED | `components/draft/MingRoom.tsx:1172` requires `acceptGenuiScene(activePlanId, next.planId)` before `setRemote`. A failed check sets the error notice and leaves the previous scene (`1172-1176`). The board reads that scene (`1281-1299`). |
| T-46-07 | Tampering | medium | mitigate | CLOSED | Hide is `setShown(false)` (`components/draft/BuildPlanBoard.tsx:394`, `423-427`). Mute, camera, and leave stay on the Daily controller (`components/draft/MingRoom.tsx:1221`, `1317-1321`). |
| T-46-08 | Tampering | low | mitigate | CLOSED | `boardKeyAction` returns `collapse` only for Escape while focus is inside (`components/draft/BuildPlanBoard.tsx:14-15`). The board `onKeyDown` calls `onHide` and stops propagation (`170-175`). |
| T-46-09 | Tampering | high | mitigate | CLOSED | Board modules import existing scene, layout, draft, and room types only. No `getUserMedia`, `fetch`, Convex mutation, or `scripts/tavus-pal.mjs` edit in those files. The genui `fetch` is the pre-existing emphasis path (`components/draft/MingRoom.tsx:1162`). Uplink remains Daily tracks (`1196-1218`). |
| T-46-10 | Information disclosure | medium | mitigate | CLOSED | Video and audio attach Daily `video`, `screenVideo`, and `audio` tracks (`components/draft/MingRoom.tsx:1216-1218`). No transcript or beat text is logged from the board files or `MingRoom.tsx`. |

## Unregistered Flags

None. Neither plan SUMMARY contains a `## Threat Flags` section.

**threats_open:** 0
