---
phase: 58
plan: aimee-58-01
status: complete
completed: 2026-11-16
requirements: [CRR-01, CRR-02, CRR-03, CRR-04, CRR-05, CRR-06]
linear: [SPE-32307, SPE-32308, SPE-32309, SPE-32310, SPE-32311, SPE-32312, SPE-32313]
---

# aimee-58-01 Summary: Content engine reading rhythm, landing-size stages and listing windows

## What changed

**Spine engine (lib/motion)**
- `chapters.ts` (new) `collapseByOffset`: scene elements that share a top fold into one beat. A desktop grid row turns the stage once; a phone card turns it once. Reference pages never share offsets, so they build exactly as before.
- `spine.ts`:
  - **Rebuildable timeline.** The scroll timeline is built by one `build()`. A debounced ResizeObserver on the spine rebuilds it when the page height changes (infinite scroll, late layout). Every target is first reset to the first beat's values, the old timeline is reverted, and the new one seeks to the old time. The rig, WebGL, render loop and intro are never rebuilt.
  - **Phone mask removed.** The phone reading-window mask code (`masked`, `visibleHeight`) is gone.
  - **Scroll-observer leak fixed.** On `scope.refresh` the old scroll observer used to stay alive; the timeline is now reverted on cleanup.
- `reveal.ts` `createReveals(reduce)` with `add(roots)`: reveals are bound once per element (closure-owned WeakSet). `index.ts` runs a MutationObserver on `.spine__chapters`, so appended cards get the same reveal.ts fade.

**Beat views and landing-size stages (lib/rigs)**
- **Beat views.** `listing-windows.ts`:
  - `beatViewScene(base, beat)` returns `base` for beat 0 and `base~1..8` after it, cycling at 45° per view. `addBeatViews` keeps each view's labels and tone while turning the camera and cycling the rig's body formations. Every non-hero key of book, paper and astrolabe has views.
  - Listing windows cycle (`LISTING_MAX_WINDOWS = 61`), so consecutive keys never repeat.
  - `nearerOnDesktop` brings desktop cameras closer while phones keep their framing.
- **Landing-size cubes and objects.**
  - Library, book, lighthouse and astrolabe body formations draw cubes at scale 1.
  - Desktop chapter-mean footprint against the landing engine at 1440x900: library 1.14, book 1.04, wire 1.12, paper 1.07, catalogue 1.04, lighthouse 1.24, astrolabe 1.09. A new ≥ 1.0 gate covers these seven rigs.
  - The case-study article stays at 0.854. Getting closer intrudes into the 560px text column at 1280x800, and the intrusion gate wins (orchestrator decision).
- **Catalogue windows.** The catalogue uses `addListingWindows`, and `catalogueWindowScene` is removed.

**Articles**
- `components/ArticleBeats.tsx` (new) holds `ArticleBeats` and `IntroBeats`, shared by the blog, news and guides `[slug]` pages. It uses the same one-block-per-beat chunking, and each beat's scene is `beatViewScene(section scene, beat)`.
- Intros are chunked into beats too.
- The news draft chapter no longer shares `post`.

**Listings**
- **Windows.** `ListingGrid` renders inside the spine: an intro panel, then window sections (`chapter chapter--wide chapter--listing`, no `data-scene`) holding `li[data-scene]` cards keyed `(p-1)*10 + j`, then a foot panel (skeletons, sentinel, live region, Retry, end, pager, outro).
- **Infinite scroll** appends a breather (`(p-1)*10 - 1`) plus a window. Dedupe, abort, retry focus and client navigation are unchanged.
- **Single fade.** The feed's own IntersectionObserver fade (`is-armed`) is removed, so reveal.ts is the only fade.
- **CSS** (`app/listing.css`): window inners are transparent and the cards keep their surfaces; 3 columns from 900px. On a phone every card is a 110svh chapter-rhythm step with the card at its foot.

**One phone rhythm (CSS)**
- **Reading window removed.** The phone "reading window" (stage masked to 66%, cards under it) is removed from `globals.css` and `news.css`. Every spine page now uses the Tools phone rhythm.
- **Case studies.** Case-study cards get 110vh phone chapters (`--case-card`). `catalogue.css` is folded into the shared listing-breather rule.
- **Wire desktop width.** `--listing-width` caps the whole wire listing at 70vw.

## Decisions (from CONTEXT)
- Guides are included in the 3D upgrade.
- The latest/featured card stays above the grid.
- Fades are reversible through the reference reveal.
- Blog, news and guides keep one block per beat. Case studies keep `planReading`.
- Not requested and not built: `?page=` URL sync, sessionStorage scroll restore and automatic retry backoff.

## Verification
See aimee-58-VERIFICATION.md.

## Known limits
- **Case-study size.** Case-study article chapters measure 0.854 of the landing footprint. The hero stays at dist 32 because 28.8 intruded at 1280x800 for some studies.
- **Paper on phones.** Some paper beat views (camera × formation pairs) reach 0.54–0.598 phone fill, below the 0.6 floor that paper chapters keep. They are held to the landing engine's thinnest object, as the case-study hero exemption is.
- **Lens.** Lens (news photo chapter) measures 0.936 and is not in the size gate.
- **Desktop clearance margin.** Desktop distances sit within 0.01 of the text-clearance limit.
- **Case-study PDF link.** The PDF link under each listing card has its own reveal (`PdfDownloadLink reveal`). It is a sibling of the card's revealed link, so no reveal is nested.
- **Narrow case-study cards.** Desktop case-study listing cards are narrow (about 210px titles wrap mid-word, e.g. "Autonogramme r"). This was already the case before the phase and is unchanged; card design is out of scope.
