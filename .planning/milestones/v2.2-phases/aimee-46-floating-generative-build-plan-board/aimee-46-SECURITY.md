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
**Scope:** T-46-01 through T-46-15 plus T-46-SC (16 distinct IDs; T-46-SC declared in both plans 03 and 04 as one ID) across plans 01–04 for BOARD-01..04. Verified against HEAD `220ce92` on 2026-11-26. This refresh supersedes the 2026-10-15 audit, which covered only T-46-01..10; T-46-11..T-46-15 and T-46-SC come from plans 03/04 gap closures (commit `4e37fde`). Files re-checked at HEAD: `lib/build-plan-board.ts`, `lib/board-layout.ts`, `components/draft/BuildPlanBoard.tsx`, `components/draft/MingRoom.tsx`, plus the qa-harness seams. No product edits; this file only.

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-46-01 | Spoofing | high | mitigate | CLOSED | `lib/build-plan-board.ts:117-120` deletes focus node ids not in `scene.nodes` (`knownNodes`); rows are built only from `scene.nodes` (`lib/build-plan-board.ts:146+`). |
| T-46-02 | Tampering | high | mitigate | CLOSED | `lib/build-plan-board.ts:1` imports `BANNED` from `@/convex/lib/draft`; `allowed()` (`lib/build-plan-board.ts:71-76`, check at line 74) drops a line when `BANNED.test` or `SECRET` matches; `block()` returns null on disallowed text (line ~95). |
| T-46-03 | Tampering | medium | mitigate | CLOSED | Pins/dismissals are `useState` in `components/draft/BuildPlanBoard.tsx:305-306`, reset only on `sessionKey` change (`:333-342`), never on focus change. `projectBoard` only filters by those ids (`lib/build-plan-board.ts` `dismissed`/`visible` block). |
| T-46-04 | Denial of service | medium | mitigate | CLOSED | `solveBoardLayout` (`lib/board-layout.ts:108+`) reuses `stageLayout` column/dock rects only. Dock/sheet is clipped to caption/alert/`callBar.y` (`lib/board-layout.ts:46-55`); `rectClearsCallBar` rejects call-bar overlap and the face band (`lib/board-layout.ts:144-150`). MingRoom passes the existing `stageLayout` result. |
| T-46-05 | Information disclosure | medium | mitigate | CLOSED | No `console` calls in `lib/build-plan-board.ts`, `lib/board-layout.ts`, or `components/draft/BuildPlanBoard.tsx` (grep clean). Transcript/beat text stays in projection state. |
| T-46-06 | Spoofing | high | mitigate | CLOSED | `components/draft/MingRoom.tsx:1212` requires `acceptGenuiScene(activePlanId, next.planId)` before `setRemote` (`:1218`); a failed check sets the error notice and keeps the last scene (`:1214-1216`). The board reads that scene (`:1341` wiring). |
| T-46-07 | Tampering | medium | mitigate | CLOSED | Hide is `setShown(false)` (`components/draft/BuildPlanBoard.tsx:457`, `onHide`); mute/camera/leave stay on the Daily controller — hide touches only local visibility state (`shown`/`preference`). |
| T-46-08 | Tampering | low | mitigate | CLOSED | `boardKeyAction` returns `collapse` only for Escape while focus is inside (`components/draft/BuildPlanBoard.tsx:14-15`). Board `onKeyDown` calls `onHide` and stops propagation (`:170-175`). |
| T-46-09 | Tampering | high | mitigate | CLOSED | Board modules import existing scene/layout/draft/room types only; no `getUserMedia`, `fetch`, Convex mutation, or `scripts/tavus-pal.mjs` edit in those files. The genui `fetch` is the pre-existing emphasis path (`components/draft/MingRoom.tsx:1192`). Uplink remains Daily tracks (`:1258-1260`). |
| T-46-10 | Information disclosure | medium | mitigate | CLOSED | Video/audio attach Daily `video`, `screenVideo`, `audio` tracks (`components/draft/MingRoom.tsx:1258-1260`, via `palTrack` `:592`). No transcript/beat text is logged from the board files or `MingRoom.tsx` (grep clean). |
| T-46-11 | Information disclosure | high | mitigate | CLOSED | Frozen snapshot is session-scoped: `snapshotStore.capture/finish` keyed by `sessionKey` (`components/draft/BuildPlanBoard.tsx:310-330`), rendered only when `frozen.key === input.sessionKey` (`:430`), and viewer state resets on `ownerKey !== input.sessionKey` (`:333-342`). MingRoom increments `boardSessionKey` on `opening` (`components/draft/MingRoom.tsx:1057`) and clears `setRemote(null)` (`:1059`). |
| T-46-12 | Tampering | high | mitigate | CLOSED | Genui effect creates `AbortController`, bumps `sceneReq` (`components/draft/MingRoom.tsx:1185-1186`), aborts + invalidates on cleanup (`:1225`), and drops late replies when `abort.signal.aborted` or `mine !== sceneReq.current` (`:1200-1201`). Closing invalidates and clears the scene (`:1077-1078`). |
| T-46-13 | Tampering | high | mitigate | CLOSED | Same boundary as T-46-12 plus full shape/safety validation before `setRemote`: `validSceneFocus` (`:1207`), `slidesValid` (`:1208-1211`), `acceptGenuiScene` (`:1212`), `same(whiteboard)` (`:1213`), `same(sceneModel)` (`:1214`), gated `setRemote` (`:1218`). The offline `QA_BOARD_INTERACTIONS` harness drives rejected/unsafe/out-of-order replies through the real `MingRoom`. |
| T-46-14 | Denial of service | medium | mitigate | CLOSED | Board rects reuse `stageLayout` and clear face/call-bar (`lib/board-layout.ts:46-55`, `:144-150`; `solveBoardLayout`). Overlay containers are `pointerEvents:"none"` with `pointerEvents:"auto"` only on interactive children (`components/draft/MingRoom.tsx:1696-1697`), so the transparent stage does not swallow hits. The offline `QA_BOARD_LAYOUT` harness asserts clipped geometry, pointer hits, and keyboard access across fallback modes. |
| T-46-15 | Information disclosure | high | mitigate | CLOSED | Harness `entry.tsx` stubs `/api/meetings/genui` via `window.fetch` (`:95-132`) and throws on `Unexpected harness fetch` (`:130`); `run.mjs` request interception allows only the local `127.0.0.1` base and aborts every unexpected request (`:1818-1827`, `:2075-2079`). Fake Daily/Convex stubs supply the rest; no provider traffic. |
| T-46-SC | Tampering | low | accept | CLOSED | Accepted risk — see Accepted Risks. Phase commits (`4e37fde`, 14 files) touch no `package.json`/`package-lock.json`; board/harness import only existing dependencies. No install is authorized. |

## Accepted Risks

| Threat ID | Risk | Why accepted |
|-----------|------|--------------|
| T-46-SC | Package installs / dependency change | No install is authorized or performed. Verified: no `package.json`/`package-lock.json` change in the phase-46 implementation commits; board modules import only existing scene/layout/draft/room modules. Any future dependency requires a new threat assessment. |

## Unregistered Flags

None. None of the four plan SUMMARIES contains a `## Threat Flags` section (grep-confirmed), so there are no unregistered flags.

## Verification note

`node gsd-tools.cjs query verification.status` for this phase returns `stale` because covered dependencies (`app/api/meetings/genui/route.ts`, `convex/lib/draft.ts`, `lib/call-scene.ts`, `lib/ming-build-plan-scene.ts`, `lib/room-events.test.ts`, `app/api/meetings/genui/route.test.ts`) changed after the 2026-11-12 human-needed verification. This security refresh re-checked the BOARD mitigations above against current HEAD `220ce92` and does not claim to restore the stale verification. Human visual acceptance, live Tavus/device acceptance, and the phase 34/35 holds remain as recorded in VERIFICATION.md.

**threats_open:** 0
