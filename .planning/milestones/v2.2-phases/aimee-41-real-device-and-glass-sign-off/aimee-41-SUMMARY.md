# Phase 41 Summary — Real-Device and Glass Sign-off (Wave 3 Unit 3C)

**Issues:** SPE-34650 (phase 41) · SPE-35597 (Unit 3C)
**Date:** 2026-11-21
**Status:** hermetic leg done; device/glass sign-off **blocked** — phase **not complete**.
**Sync key (n5 §5.2):** `SPE-34645|SPE-34650|blocked|41`

## What changed

- **New spec `e2e/room-hermetic.spec.ts` (26 tests, hermetic only):**
  glass tint pinned at the owner 0.70 value with blur on both engines and
  WCAG AA contrast over a worst-case white frame; narrow 44px control floor;
  pure `stageLayout` geometry across 320–1920px (zones in stage, columns
  clear of the face band, call bar in the bottom strip, PiP never
  intersected, alert plate ≤96px); offline meeting shells at 390×844 and
  1440×900 (visible fallback copy, no blank, no sideways scroll, no page
  errors); fake-harness `/health`.
- **Plan `aimee-41-03-PLAN.md`** (Unit 3C hermetic plan), **CONTEXT**
  append marking the hermetic scope and blocked remainder, and a hermetic
  appendix in `aimee-41-RESULTS.md` (the seven owner verdict rows stay
  `pending`, untouched).
- No route, `app/api/**`, audit-gate or product-code change. The 0.70 tint
  was pinned, not changed. Mocked integrations only; no provider writes;
  no hosting-restoration claim.

## Hermetic results (verification-matrix format)

| Command | Exit | Result |
|---|---|---|
| `npx playwright test e2e/room-hermetic.spec.ts` (targeted new spec) | exit 0 (53s) | 26/26 pass |
| `npm run test:e2e` (full suite) | did not complete: tool timeout at 3600s (exit non-zero) | Suite was progressing (Chromium active) but the host shared CPU with other workloads (parallel tsc/.NET) and 1-worker SwiftShader rendering needs >60 min. No failure was observed in the new spec; the full run is re-run by the wave-end gate. Not claimed green. |
| `npm run audit:mobile -- http://127.0.0.1:3120` (hermetic, local prod server on :3120) | exit 0 (496s) | reduced-motion 200% text: 6 pages, 0 overflowing (12 sr-only exempt); axe color-contrast: 0 violation rules, 0 violating nodes on 16 normal-motion + 6 desktop pages (1675/524 incomplete = needs-manual, not violations); touch targets: 18 pages, 54 checked, 0 undersized (<44px); errors 0 |

## What is blocked and the resume command

The owner runs `aimee-41-RUNBOOK.md` inside phase 40's live session after
the phase 39 confirmed number exists, and records DEV-01..DEV-07 in
`aimee-41-RESULTS.md`:

- Real iPhone (iOS Safari) and Android (Android Chrome) joins from the
  emailed and text links: stage pin, call-bar reachability, sideways
  scroll, 44px targets, Agenda sheet over lower video.
- Laptop: columns clear of the face band, caption in the bottom strip.
- Glass over real Tavus video (busy frames, backdrop-filter), then the
  owner 0.70 sign-off or change request.
- Real devicePixelRatio 3 sharpness through zoom and screen moves.
- VoiceOver/TalkBack: "Chapter deck: How we build, page 6" on a cue past
  the end of the overview deck.

The joined room cannot mount hermetically (Convex offline, no Daily
session), so the joined DOM and the EC-40 unsupported-browser fallback DOM
stay unreachable offline and are not asserted anywhere. Until the owner
fills the seven RESULTS rows, this phase syncs only as `blocked` with this
resume command, and every DEV row stays `pending`.
