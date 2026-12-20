---
phase: 63
linear: [SPE-33569, SPE-33570]
graph: ut-c3bcb88c39-101bd6df
---

# Phase 63 Context: Content Rig Redesign

## Owner brief (2026-11-16)
The six content 3D objects need a complete overhaul and redesign: "they're just not as good as our other pages." Phase 61 made them taller and gave the cubes more travel. It was not merged before this brief and did not change their form.

## Evidence (local dev, 1440x900, phase 61 head)
- The library (/blog), wire (/news) and catalogue (/case-studies) rigs all read as the same object: a tall octagonal tower with a ring.
- The landing engine (layered machine, rotors, pistons, bays) and the Tools bench (a wide bench with five distinct stations) each have their own silhouette and moving parts.
- The wire tower's spire runs into the stage readout band at the top right. At 1440x900 its uplink sits behind "NEWSWIRE TOWER / MODE".

## Decisions (owner-approved 2026-11-16)
- D-01: Each rig gets a distinct machine silhouette tied to its page:
  - library: typewriter engine
  - wire: ground station
  - catalogue: archive jukebox
  - book: pop-up book
  - paper: rotary press
  - casestudy: assembly gantry
- D-02: The rig contract is kept: `build<Name>Rig()` on `createKit()`, scene keys and labels, anchors used by the label layer, the 27-unit swarm, idle loops registered for dispose, and the per-state cam/glow/light.
- D-03: The existing gates stay green and are not loosened:
  - footprint share 1.0 against the landing engine
  - phone fill 0.6 or more
  - no text intrusion at 1280 and wider
  - landing cube size and shared orbit/body timings
  - units resting on their decks
  - kit dispose
  - casestudy contract and seam tests
- D-04: Every rig stays inside the stage frame: nothing crosses the top readout band or the bottom ticker.
- D-05: Cards: one shared `ContentCard` replaces the compact markup duplicated across PostCard, NewsCard, GuideCard and CaseStudyCard. Cards without a photo get a designed cover panel; tags and reading time are added. The featured lead and the window breathers stay.

## Out of scope
Landing, Tools, Services and Products rigs; the spine and choreography engine; new pages.
