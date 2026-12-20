---
phase: 62
plan: aimee-62-01
status: complete
completed: 2026-11-18
linear: [SPE-32673, SPE-33572]
graph: ut-c3bcb88c39-101bd6df
---

# aimee-62-01 Summary: Full-site visual audit and fixes

## Harness
`scripts/visual-audit` (`npm run audit:visual`) runs every route in the sitemap on Chromium and WebKit. The 6 primary viewports run all routes, and the other 9 run one page of each template. It covers 320x568 up to 2560x1440 at 1x, 1.5x, 2x and 3x DPR.

Each page is scrolled end to end with checks at every step. False positives were removed at the source:
- reveal words still rising inside their mask;
- third-party product names, such as Moonshot's Kimi "Agent Swarm";
- clip boxes outside the nearest scroller (tables);
- local-only `/_vercel` analytics scripts, which are ignored when reading results.

## Defects found and fixed at the root
| Defect | Where | Root cause | Fix |
|---|---|---|---|
| Hard white card cutting the 3D engine | home and intro heroes at 900-1279 (also on production) | desktop chapter card sized to the 700px h1 while the stage starts at 34% | no card boxes on desktop; text carries a glyph halo |
| Squares behind paragraphs while scrolling (owner, XPS 15) | every desktop chapter | 0.92-white / 0.9-night card surfaces blanked the stage dot grid and slid over the fixed stage | same as above; contrast measured equal or higher |
| Chapter titles shaving descenders, and a title sliding over its eyebrow | every split heading | word clip box exactly 1em at line-height 1; heading exit used a different mapping from the eyebrow | 0.18em clip room; headings exit on the block mapping |
| Touch targets under 44px on touch tablets | footer, breadcrumbs, post meta, signup, social, sign-in terms at 1024 touch | 44px rules lived in the phone-only block | `(max-width: 899px), (pointer: coarse)` |
| Stage intro frozen mid-air (Tools bench hovering about 130px above its floor on phones) | any rig whose shaders compile after the 6s idle sleep | idle sleep paused the engine before the intro ran | `idle.wake()` holds sleep until the intro completes |
| Parts folded away in a page's first state stayed invisible | book pop-ups, gantry blocks, jukebox beacon | anime three adapter hides scale-0 objects and `applyPose` never restored them | `applyPose` sets `visible = scale > 0` |
| Rigs past the stage frame (jukebox up to 81px past the right edge) | content rigs | no frame gate | content stage frame gate anchored to the landing engine |
| /news pager after two windows | /news | paged infinite scroll fetched whole page documents | one-page feed with search and filters (phase 63) |

## Re-verification
See the `final2` run (`/tmp/visual-audit/final2/`) recorded below.
