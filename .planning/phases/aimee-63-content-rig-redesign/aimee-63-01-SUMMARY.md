---
phase: 63
plan: aimee-63-01
status: complete (owner visual sign-off pending)
completed: 2026-11-17
linear: [SPE-33569, SPE-33570]
graph: ut-c3bcb88c39-101bd6df
---

# aimee-63-01 Summary: Content rig redesign and shared content card

Owner brief, 2026-11-16: a complete overhaul of the six content 3D objects, which are "not as good as our other pages". The owner approved the six directions and the shared card the same day.

## Rigs

Each rig was rebuilt from scratch on the kit. All keep:
- their scene keys and label anchors;
- the 27-unit swarm at landing size;
- per-state camera, glow and light;
- idle loops registered for dispose.

| Page | Before (phase 61) | Now |
|---|---|---|
| /blog | tower with shelf drums | Typewriter Engine: 4 key banks, 9 striking type bars, ribbon spools, carriage that creeps and returns, paper that feeds with progress |
| /news | lattice broadcast tower | Newswire Ground Station: three desk dishes that slew and lock, uplink mast, radar sweep, split-flap ticker ring |
| /case-studies | archive tower | Archive Jukebox: 7 study modules on an arc rack, picker arm that pulls one module per window onto the reader |
| /blog/[slug] | book on a column | Pop-up Book: 8 leaves turning with progress, a different pop-up (tower, arch, skyline, bridge, wheel, stage) standing in every chapter, ribbon bookmark |
| /news/[slug] | printing tower | Rotary Press: 3 roller pairs, paper web, cutter and folder dropping editions onto a growing stack |
| /case-studies/[slug] | glass core tower | Assembly Gantry: bridge crane and hoist building the product block by block, 4 robot arms, dispatch turntable |

Stage readouts and specs follow the new machines (`lib/rigs/meta.ts`).

## Cards
`components/ContentCard.tsx` is now the one compact listing card for blog, news, guides and case studies, replacing four copies. Each card is:
- a single link;
- a 16:9 media slot, or a seeded generative cover when there is no photo;
- a meta row with tag, date and reading time;
- a clamped title and excerpt;
- tag chips;
- a CTA pinned to the bottom.

The featured lead card and the window breathers are unchanged.

## Fixes found on the way
- `applyPose` now restores visibility. The anime three adapter hides an object it scales to 0, and the page's first pose goes through that adapter, so a part folded away in the first state stayed invisible for the whole page. This hid the book pop-ups, the gantry blocks and the jukebox beacon. Regression test: `lib/rigs/kit-pose.test.ts`.
- New gate: content stages stay inside the frame the landing engine keeps, at 1280, 1440, 1920 and 2560. The frame is:
  - sides at least 24px inside the canvas;
  - clear of the 92px top-right readout band;
  - bottom no lower than the landing's worst scene.

  `fitOnDesktop` tunes desktop look height and distance. The jukebox ran up to 81px past the right edge before this.
- Chapter titles: split-word clip boxes get 0.18em of room below the line. Headings exit on the same mapping as their eyebrow, which fixes the 320px title/eyebrow overlap.
- Touch tablets: the 44px hit areas now apply under `(pointer: coarse)` as well as phone widths.

## Gates
- tsc and eslint are clean.
- `lib/rigs` passes: 573 tests plus the new frame and pose tests.
- Footprint share stays at 1.0 against the landing engine; the case-study camera family was widened only by the desktop rise.
- `scripts/build.test.ts` fails locally only because local Node is 24.18 and the engines floor is ^24.22.1.

## Known follow-ups recorded, not deferred work
- The `lib/blog.ts:171` dynamic `fs.existsSync` triggers a whole-project trace warning in `next build`. It predates this phase.
- Next.js 16.4.3 reports a security advisory (`next upgrade --agent=security`). It needs an owner decision.

## Owner feedback round (2026-11-17)
- **Paragraph squares:** see phase 62. No desktop card boxes; text carries its own glyph halo.
- **News:**
  - one page with search, desk and tag filters (`/news/feed.json`, `components/news/NewsFeed.tsx`, `lib/news-filter.ts`);
  - canonical tags merge case and spacing variants;
  - the numbered pager remains only for crawlers and no-JS readers.
- **Cubes:** `scripts/rig-motion-probe.ts` measures travel, rewind, hold liveliness, clumping, machine crossing and silhouette against the landing engine.
  - The content stages opt in to curved transits and a playing hero hold. Landing and Tools tracks are byte-identical.
  - library: hold 2.7 -> 8.6, overlap 33% -> 2%
  - wire: travel 0.73 -> 4.0
  - catalogue: rewind 37% -> 2%
  - book: overlap 27% -> 0%, worst rewind 48% -> 15%
  - paper: overlap 7% -> 0%, cross 5.2 -> 0.3
  - casestudy: overlap 25% -> 0%
  - Hero orbits stay on landing timing by decision. That caps hero hold liveliness at about 3.7 per cube.
