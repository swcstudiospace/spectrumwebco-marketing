# Phase 28 Plan 01: Room Visual QA Sweep Summary

Real `LiveCompanionDraft`/`MingRoom` proven in headless Chrome across ten
states and four viewports, with every screenshot looked at and geometry checks
per cell. One defect class found (sub-44px touch targets on narrow viewports),
fixed in owned files, re-proven to zero. No blocker, no clipping, no scroll,
no overlay cover, no contrast failure anywhere.

## Verdict table

Rows are states, columns are viewports. PASS = screenshot looked at and all
programmatic checks green on first sweep. FIXED = defect found, fixed,
re-proven with before/after evidence named below.

| State | 390x844 | 360x740 | 768x1024 | 1440x900 |
|---|---|---|---|---|
| early | PASS | PASS | PASS | PASS |
| open | PASS | PASS | PASS | PASS |
| joining | PASS | PASS | PASS | PASS |
| live-empty | FIXED (touch-size orbit toggles, service links) | FIXED (touch-size orbit toggles, service links) | PASS | PASS |
| live-plan | FIXED (touch-size orbit toggles, service links, Show-chapter) | FIXED (touch-size orbit toggles, service links, Show-chapter) | PASS | PASS |
| chapter open | FIXED (touch-size orbit toggles, service links) | FIXED (touch-size orbit toggles, service links) | PASS | PASS |
| screen sharing | FIXED (touch-size orbit toggles, service links) | FIXED (touch-size orbit toggles, service links) | PASS | PASS |
| over | FIXED (touch-size notice link) | FIXED (touch-size notice link) | PASS | PASS |
| unsupported | FIXED (touch-size notice link) | FIXED (touch-size notice link) | PASS | PASS |
| join failed | PASS | PASS | PASS | PASS |

OPEN count: 0. The sub-44px flags on 768x1024 are out-of-scope observations,
not verdicts: the 44px rule applies to the 390/360 narrow viewports and 768
renders the intended desktop layout (noted, unchanged).

## What changed

- `components/draft/OrbitPanels.tsx`: `toggle` is now a narrow-aware function
  (44px min-height, 13px font on <=640px via a local matchMedia hook mirroring
  MingRoom); BrandPanel service links become 44px rows on narrow with the
  booking status stacked on its own line; PlanPanel "Show this chapter" uses
  the same touch toggle. Desktop styles byte-identical.
- `components/draft/MingRoom.tsx`: over/unsupported notice links become
  44px inline-block touch rows on narrow only.
- `qa-harness/`: rerunnable sources (build, entry, fixtures, stubs, checks,
  runner) plus README. No screenshots committed.

## Evidence (all viewed)

Full sweep (fixed harness, pre-fix code):
`results/early-{390x844,360x740,768x1024,1440x900}.png`,
`results/open-{...}.png`, `results/joining-{...}.png`,
`results/live-empty-{...}.png`, `results/live-plan-{...}.png`,
`results/chapter-{...}.png`, `results/sharing-{...}.png`,
`results/over-{...}.png`, `results/unsupported-{...}.png`,
`results/join-failed-{...}.png` (40 files), plus first-viewport crops
`results/crops/<same-40>.png`, montages `results/crops/mont-m1.png` ..
`mont-m7.png`, and `results/results.json` (zero runner errors, zero page
errors; genui remote scene rendered in all live cells; 1 video element live,
2 when sharing; chapter iframe `Chapter deck: How we build` present).

Before/after for the fix: `results/before-live-plan-390x844.png` (6 small
targets: Hide x2, 3 service links, Show this chapter) against
`results/after-live-plan-390x844.png` and the final re-runs
(`results/final-*.json`, 9 cells, zero small targets, no clipping, no
h-scroll); `results/crops/before-after-orbit3.png` shows the taller Hide
button and 44px service rows.

Programmatic proofs: no `scrollWidth > innerWidth` in any cell; zero clipped
text nodes; zero absolute overlays on the face rect (PiP and wide floating
deck excluded by design); zero normal-flow blocks covering video; keyboard
focus outline `auto 1px` with `:focus-visible` on all join/leave/mute/camera/
chapter controls; muted-text contrast 4.49-16.78 (all body pairs >= 4.5;
violet300 only decorative/disabled); `prefers-reduced-motion` pass finds zero
CSS animations (nothing to disable).

## Deviations from plan

- Harness alias scope follows the plan-checker corrections, not the plan's
  "exactly three families": `define` for both `process.env` keys (F1),
  `next/link` passthrough + `next/navigation` stub (F2), `@` root alias (F3),
  plus a ConvexProvider ready stub (the entry drives the ready path; the real
  provider stays unready with an empty CONVEX_URL). Documented in the README.
- Fetch stub uses `card.planId ?? null` so live-empty renders the empty-card
  remote scene (`Ask next`, 1/2) rather than a plan scene.
- Two harness fidelity fixes during bring-up (fake now emits
  joined-meeting/participant/track-started; stand-in canvas animates because
  captureStream emits no frames for a static bitmap). Evidence sweep ran after.
- No regression tests added: the fix is layout classes, which the plan
  forbids unit-testing via source assertion; the harness re-run is the proof.
- Rule 4 architectural changes: none. Bugs in unrelated files: none observed.

## Human-deferred list

Real Tavus video and Daily audio; iOS Safari and Android Chrome engines
(emulation is not those engines); live email and SMS delivery; chapter PDF
pixel rendering in a real browser (headless paints the iframe black; `src`,
title and presence asserted); PiP/cover-crop feel on real handsets. Suggested
one-call script for Ove is unchanged from the plan: join from a phone and a
laptop, open a chapter, share a screen, confirm the deck, agenda, whiteboard
and call bar never cover the speaker.

## Gates

`npm test` 65 files / 844 tests pass; `npm run lint` 0 errors (4 pre-existing
convex/_generated warnings untouched); `npx tsc --noEmit --incremental false`
clean; `package.json` diff empty; no Tavus/Daily/booking/email/SMS/provider
side effects; screenshots and bundle output only under /tmp (never committed).
