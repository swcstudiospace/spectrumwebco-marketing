---
phase: aimee-41-real-device-and-glass-sign-off
plan: aimee-41-03
type: execute
wave: 3
depends_on:
  - aimee-41-02
files_modified:
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-CONTEXT.md
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-03-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-41-real-device-and-glass-sign-off/aimee-41-RESULTS.md
  - e2e/room-hermetic.spec.ts
autonomous: false
requirements:
  - DEV-01
  - DEV-02
  - DEV-04
must_haves:
  truths:
    - The hermetic leg pins the 0.70 glass tint, both blur prefixes, the narrow 44px control floor, the pure stage geometry across 320-1920px, and the offline meeting shells, all under the fake harness with Convex offline.
    - The hermetic leg does not claim the joined room, real-device joins, the owner 0.70 sign-off, DPR-3 sharpness or the screen-reader announcement; all stay owner-blocked with the RUNBOOK resume.
    - The SUMMARY records hermetic results with command, exit and counts, names the blocked remainder with its resume command, and states the phase is not complete.
  artifacts:
    - e2e/room-hermetic.spec.ts carries the glass, geometry and offline-shell hermetic asserts.
    - aimee-41-SUMMARY.md records the hermetic results and the blocked list.
  key_links:
    - Hermetic asserts to the glass/stage constants they pin, so a value change fails the spec, not a silent drift.
    - SUMMARY blocked list to the RUNBOOK checks that remain owner-run.
---

# Phase 41 Unit 3C: hermetic leg plan (Wave 3)

Issues: SPE-34650 (phase 41) and SPE-35597 (Unit 3C). Mocked integrations only (n4 q3);
no provider writes; no hosting-restoration claim.

## Objective

Harden the locally observable legs of phase 41 with hermetic asserts against the
fake harness (`e2e/support/fake-supabase.mjs`): stage/call-bar layout, the ≥44px
touch-target floor, and glass-tint readability. Real iPhone/Android devices, the
owner glass sign-off, DPR-3 sharpness and the screen-reader check stay blocked.

## Tasks

### Task 1 (auto): Hermetic spec

- **Files:** `e2e/room-hermetic.spec.ts` (new).
- **Asserts:**
  1. **Glass tint (DEV-04 hermetic vector):** `GLASS_TINT` stays
     `rgba(15,10,31,0.70)` (owner 2026-10-12 value, pinned not changed),
     `GLASS_BLUR` `blur(16px) saturate(140%)`, and `glassSurface`
     background/`backdropFilter`/`WebkitBackdropFilter` all equal those
     constants. Contrast computed from the tint composited over a worst-case
     pure-white frame (blur of white is white; text-shadow never counted):
     `GLASS_TEXT` and the binding `GLASS_TEXT_SECONDARY` (lilac) both ≥4.5:1
     (WCAG AA). Disabled text is exempt and not asserted.
  2. **≥44px floor (DEV-01/02 hermetic vector):** `GLASS_CONTROL_H_NARROW`,
     `GLASS_TOPBAR_H_NARROW`, `glassControl(true).minHeight` and
     `stageDensity(true).c/.top` are all exactly 44; wide density stays 32.
  3. **Stage/call-bar geometry (DEV-01/02/03 hermetic vectors):** pure
     `stageLayout` across widths 320/360/390/414/768/1024/1280/1440/1920 ×
     heights 432/640/844 × presenting both: non-null, every zone inside the
     stage, call bar inside and below the face-safe line at density `c`,
     columns clear of the middle face band (left right edge ≤ 0.30W−12,
     right left edge ≥ 0.70W+12, no band intersection), caption at or below
     the face-safe line, no frame/sheet ever intersecting the PiP, alert
     plate ≤96px inside the stage.
  4. **Offline meeting shells (EC-40 boundary):** under the fake harness
     (Convex offline) `/meeting/<malformed>` and `/meeting/<32-hex>`
     render the draft shell with visible fallback copy, no blank viewport,
     no sideways scroll, no page errors at 390×844 and 1440×900. The joined
     `MingRoom` stage can never mount offline (no Convex meeting, no Daily
     session), so the joined DOM, the unsupported-browser fallback DOM and
     every live observation stay blocked — recorded as such, never asserted.
  5. **Harness liveness:** `GET /health` on the fake returns `ok`.

### Task 2 (auto): Verification runs (hermetic only)

- `npm run test:e2e` (full suite; includes the new spec).
- `npm run audit:mobile` against a local production server (`next start` on
  :3120), hermetic only — never against a deployment. Audit findings on
  marketing pages belong to phase 52 scope and are recorded, not fixed here.
- No build/lint/unit gates in this plan; the wave-end orchestrator run owns
  verify order 1–6. Record command, exit and counts in the SUMMARY.

### Task 3 (checkpoint:human-verify, BLOCKED): Owner device pass

Owner runs the RUNBOOK inside phase 40's live session and records DEV-01..
DEV-07 in RESULTS: iPhone/iOS Safari and Android/Chrome joins (email + text
links), laptop columns, glass over real video, 0.70 sign-off or change
request, DPR-3 sharpness, VoiceOver/TalkBack. Executor performs no device,
call, email or text action. Until this lands, every DEV row stays pending
and the phase stays not complete.

## Hard boundaries

- No route, `app/api/**`, audit-gate or Convex change; the spec is the only
  product-adjacent file and it only reads.
- No tint value change; a change request is filed, never implemented here.
- No secret, email, phone or transcript text in any phase file.
