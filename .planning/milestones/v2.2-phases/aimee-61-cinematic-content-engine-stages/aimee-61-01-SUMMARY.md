---
phase: 61
plan: aimee-61-01
status: complete (owner sign-off pending)
completed: 2026-11-16
linear: [SPE-32671]
---

# aimee-61-01 Summary: Cinematic content engine stages

Owner brief (2026-11-16): a complete overhaul of the six content 3D objects. They are "not as tall as the other 3D objects and the cube movement is non-existent in comparison to other pages". Direction: bold, cinematic.

## Benchmark
The landing engine: crown at 5.32, which is 4.70 above its chassis. Its mean cube travel between consecutive chapters is 4.89, and its mean hold path is 7.88.

## Results

| Rig (page) | New form | Height above deck | Beat travel (landing 4.89) | Hold path (landing 7.88) | Desktop footprint vs landing |
|---|---|---|---|---|---|
| library (/blog) | Two counter-turning shelf drums, glass lantern, spire, card and bookmark rings | 5.84 | 5.20 | 12-13 | gate passes |
| wire (/news) | Lattice broadcast tower, gallery, dishes, desk consoles, uplink and spire | top 9.66 | 4.90 | 10.9-11.5 | 1.12 |
| catalogue (/case-studies) | Archive tower with 7 study modules in a spiral, beacon crown | 5.8 | 15.5 per beat incl. hold | 10.96 | gate passes |
| book (/blog/[slug]) | Book on a fluted column, tall lamp, spiralling leaves, gears | 6.84 | 5.22 (chapter boundary worst 2.65) | 9.62 | 1.074 |
| paper (/news/[slug]) | Printing tower: fanned editions, roller column, masthead | top 7.13 | 5.10 | 8.9 | 1.107 |
| casestudy (/case-studies/[slug]) | Tall glass core tower, travelling rotors, telescoping pylons | 7.46 | 5.09-5.64 per study | — | 1.078 (was 0.854) |

## Common to all six rigs
- Cubes run at full scale with a lively idle.
- Every beat or window moves to a different formation with large travel.
- Holds keep moving.
- Camera, glow and light change per state.
- Idle loops are registered with the kit, so dispose stops them.
- Scene keys, labels and contracts are unchanged.

## Gates
- `FOOTPRINT_SHARE` was raised from 0.85 to 1.0 for the casestudy, wire and paper rigs.
- New book chapter-boundary test.
- Desktop text intrusion stays zero, and phone fill stays at or above 0.6.
- `lib/rigs` is green.

## Follow-ups noted
- The wire-vs-library 1024 intrusion comparison effectively pins the library's minimum intrusion; it should be revisited.
- The motion-playbook recipe still shows the old title-reveal timing (see phase 62).
