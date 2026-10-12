# Phase 28 Plan 01: Room Visual QA Sweep Summary

> Round 1 (unfaithful shell: no site CSS/chrome) is void and retained below
> only as method history. The verdict that counts is Round 2, run on the
> production-faithful shell (real prerendered chrome, CSS, header, footer,
> Hud, meetings-page wrapper).

## Round 2 verdict table (faithful shell)

Rows are states, columns are viewports. PASS = screenshot looked at and all
programmatic checks green. FIXED = defect found, fixed in owned files,
re-proven with before/after evidence named below. 24 PASS, 16 FIXED, 0 OPEN.

| State | 390x844 | 360x740 | 768x1024 | 1440x900 |
|---|---|---|---|---|
| early | PASS | PASS | PASS | PASS |
| open | PASS | PASS | PASS | PASS |
| joining | PASS | PASS | PASS | PASS |
| live-empty | FIXED (B2 pinned stage + compact agenda; B1 deck/brand flow) | FIXED (B2 pinned stage + compact agenda; B1 deck/brand flow) | FIXED (B1 deck/brand flow) | FIXED (B1 deck/brand flow) |
| live-plan | FIXED (B2 + B1; round-1 touch rows) | FIXED (B2 + B1; round-1 touch rows) | FIXED (B1 deck covered face) | FIXED (B1 deck flow) |
| chapter open | FIXED (B2 + B1) | FIXED (B2 + B1) | FIXED (B1) | FIXED (B1) |
| screen sharing | FIXED (B2 + B1) | FIXED (B2 + B1) | FIXED (B1) | FIXED (B1) |
| over | PASS | PASS | PASS | PASS |
| unsupported | PASS | PASS | PASS | PASS |
| join failed | PASS | PASS | PASS | PASS |

The 768x1024 sub-44px flags are out-of-scope observations, not verdicts: the
44px rule applies to the 390/360 narrow viewports and 768 renders the
intended desktop control sizes (unchanged).

## Round 2 defects and fixes

**B1 — floating deck covered Ming (major).** At stage widths the layout
actually produces (296/266/399/590px), the `min(220px, 42%)` floating deck
sat over the video's central band; at 768 the deck clipped the face
stand-in ("face sta"). Fix: `lib/stage-float.ts`
(`floatingDeckWidth`/`brandFrameFits`, unit-tested boundaries) decides from
the measured stage width (ResizeObserver in `MingRoom`, never the viewport);
overlays float only while fully clear of the protected central-40% band
(deck needs stage ≥ 774px, brand ≥ 600px — unreachable inside the
max-1040px layout, so both render in flow: deck below the video exactly as
narrow always did, brand as a block above the canvas). Desktop keeps no
overlay; nothing regressed. Before
(`/tmp/ming-qa/results/crops/live-plan-768x1024.png`, viewed) vs after
(`/tmp/ming-qa/results/live-plan-768x1024.png` and
`/tmp/ming-qa/results/crops2/before-after-deck768.png`, both viewed);
geometry `bandHits` is empty in all 40 cells.

**B2 — phone lost Ming on scroll (major).** The stage started ~343px down
and everything lived below it. Fix: while joined on narrow (≤640px) the
video (36vh capped, cover), call bar and a new `CallAgenda compact`
one-liner (`Discovery · 5 of 8 · About 60 minutes left`: phase, N of 8,
whole minutes, count-only live region, no seconds) pin sticky directly
under the real header (`--header-h`, measured 60px; z 40 under header 60),
everything else scrolls beneath; the aside hides its full agenda while
pinned (no double live announcement); on join (narrow only) the room
scrolls into view once (smooth unless reduced motion, `scroll-margin-top`
72px). Wide layouts never pin. Before
(`/tmp/ming-qa/results/before-live-plan-390x844.png`, viewed) vs after
(`/tmp/ming-qa/results/live-plan-390x844-s1200.png` and
`/tmp/ming-qa/results/crops2/mont-s1.png`, `mont-s2.png`, viewed):
video+controls pinned at y≈114 under the 60px header at scroll 600 and
1200, geometry identical; `scrollAtCapture` 135/174 proves the join scroll;
unjoined cells have no sticky/compact/deck (verified in data).

**Round-1 touch rows (major, carried).** Orbit Hide/Show-chapter buttons,
BrandPanel service links (status stacked below on narrow), over/unsupported
notice links are 44px rows on narrow; desktop unchanged. Before
(`/tmp/ming-qa/results/before-live-plan-390x844.png`, 6 small targets)
vs after (`/tmp/ming-qa/results/crops/before-after-orbit3.png`, viewed):
zero in-scope small targets on 390/360 in the faithful run.

## Measurements per viewport

Header 60/60/60/64px; content 390/360/768/1040px; stage (live-plan) 296,
266, 399, 590px. No horizontal scroll, no clipped text (the only flags
were `.visually-hidden` spans, excluded by the checker), no band/overlay
intrusion, zero page errors in 40 cells + 16 scroll captures. Focus outline
`auto 1px` with `:focus-visible` on all room controls; muted-text contrast
4.49–16.78 (all body pairs ≥ 4.5; violet300 decorative/disabled only);
`prefers-reduced-motion` finds zero CSS animations (nothing to disable).

## Evidence viewed (faithful run)

40 full pages `/tmp/ming-qa/results/<state>-<viewport>.png`, first-viewport
crops `/tmp/ming-qa/results/crops2/<same-40>.png`, montages
`crops2/mont-f1.png` … `mont-f10.png`, 16 scroll captures
`<state>-<vp>-s600/s1200.png` with montages `mont-s1.png` … `mont-s3.png`,
plus `results/results.json` (zero runner/page errors; genui remote scene in
every live cell; 1 video live, 2 when sharing; chapter iframe
`Chapter deck: How we build` present; compact agenda text recorded).

- Site header/footer links under 44px on narrow (e.g. nav toggle 34x36,
  footer links 12–20px) — layout-owned chrome, out of this plan's files.
- Chapter PDF iframe paints black headless (viewer limit); `src`, title,
  presence asserted — pixels stay human-deferred.
- Full-page captures ghosted the off-screen fixed skip link across tiles
  when captured mid-scroll; captures now reset to top first (probe proved
  the link hidden at top:-60 with focus correctly on Leave).
- Top-of-page content is fully visible under the fixed header everywhere;
  no z-index collision with the sticky stage (40 < header 60).
- Agenda "Next:" wording is the sibling executor's active work
  (`lib/discovery-checklist.ts` untouched); agenda tests reference
  `DISCOVERY_CHECKLIST[i].question`, never literals.

## Deviations and method notes

- Harness alias scope follows the plan-checker corrections F1–F3 plus a
  ConvexProvider ready stub (entry drives the ready path); documented in
  the README. Fetch stub uses `card.planId ?? null` so live-empty stays
  empty. The Daily fake emits join/track events and animates the stand-in
  (static canvases emit no frames). No regression tests for layout classes
  (plan forbids source-text assertions); the harness re-runs are the proof.
- `floatingDeckWidth` keeps the `min(220px, 42%)` sizing and a strict band
  rule, so production stages always flow; shrink-to-fit was rejected as
  fragile (5px clearance). Floating remains for wider embeds, unit-tested.
- No architectural changes; no bugs found in unrelated files.

## Human-deferred list

Real Tavus video and Daily audio; iOS Safari and Android Chrome engines;
live email and SMS delivery; chapter PDF pixels in a real browser; feel of
the pinned stage, PiP and cover-crop on real handsets.

## Gates

`npm test` 66 files / 856 tests pass; `npm run lint` 0 errors (4
pre-existing convex/_generated warnings untouched); `npx tsc --noEmit
--incremental false` clean; `package.json` diff empty; no Tavus/Daily/
booking/email/SMS/provider side effects; screenshots and bundle output only
under /tmp (never committed).

## Round 1 (void method history)

Unfaithful shell (no site CSS, chrome, or page wrapper) gave 28 PASS /
12 FIXED / 0 OPEN for the narrow touch-target class only. The table is void
because every width, wrap and overlap measurement was off from production
(stage ~1037px at 1440 vs ~590 real). The touch-row fixes survive into
Round 2 and re-proved clean on the faithful shell.
