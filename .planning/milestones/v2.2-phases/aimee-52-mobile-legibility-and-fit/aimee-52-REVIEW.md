---
phase: aimee-52-mobile-legibility-and-fit
reviewed: 2026-10-26T00:00:00Z
depth: deep
files_reviewed: 8
files_reviewed_list:
  - app/globals.css
  - app/cyber.css
  - app/members.css
  - app/news/news.css
  - lib/motion/nav.ts
  - lib/motion/spine.ts
  - lib/contrast-tokens.test.ts
  - e2e/mobile-fit.spec.ts
findings:
  critical: 0
  warning: 0
  info: 0
  total: 0
status: resolved
---

# Phase 52: Code Review Report

**Reviewed:** 2026-10-26
**Depth:** deep
**Files Reviewed:** 8
**Status:** clean

## Summary

Two read-only reviewers covered the whole branch `feat/case-study-3d-redesign` (base HEAD `1338ff1`, all work uncommitted): a correctness and maintainability review (7 findings: 0 critical, 0 high, 2 medium, 3 low, 2 info) and a security review (0 critical, high or medium; 3 low, 6 info). Mapped by file path, none of the 16 findings is a defect in a file this phase changes. Neither review ran build, lint or tests; they used `tsx` probes and read-only `curl` against a production build.

Both reviews examined two of this phase's files and found them sound (below). One correctness finding names a second phase 52 file only as the site of existing code that the phase did not touch; it was fixed in phase 48 without editing that file.

## Findings that touch phase 52 files

### F-01 (correctness review, finding 3, medium): case-study idle animations are never cancelled on unmount

**File:** `lib/motion/spine.ts` (cleanup at 355-366, idle start at 562), root cause in `lib/rigs/casestudy.ts:85-89`
**Evidence:** `k.idle` stored starters whose `Animation` handles were discarded, and `cleanup()` never cancelled the anime loops, so each case-study visit left looping animations ticking against a detached scene graph.
**Relation to phase 52:** the only `spine.ts` change in this phase is the `SCRUB_IDLE = 0.72` constant and its two uses in the idle step scrub tween. The leak sits in lines this phase does not edit.
**Resolution: fixed in phase 48 (hardening wave H2), not in `spine.ts`.** The kit gained an additive `k.loop(animation)` that records loop animations, the rig `dispose()` cancels them first (`lib/rigs/kit.ts:241-243`, `272-273`), and the case-study rig and `k.ripple` loops go through it. `spine.ts` is untouched by the fix, so this phase's diff is unchanged. Covered by `lib/rigs/kit-dispose.test.ts`.

## Verified clean (no finding)

- **`lib/motion/nav.ts` close logic (correctness review):** `onResize` keys off `getComputedStyle(toggle).display`, so the CSS breakpoint stays the single source; `closeNav()` runs on every `initPage`, which closes the one real stuck-open path (menu open, then client-side navigation). Re-read here: the diff is one predicate (`getComputedStyle(toggle).display === "none"`) plus one comment.
- **`lib/motion/nav.ts` listeners (security review, check 10):** all five listeners added in `setupNav` (toggle click, list click, keydown, scroll, resize) are removed in the returned cleanup; the diff only changes the resize predicate. Plan threat T-52-02 (accept: a `getComputedStyle` read of the page's own element, no input crosses the boundary) holds.
- **`lib/motion/spine.ts` constant (both reviews):** the security review notes the diff is one constant with no listener change. The correctness review checks the comment against the code: `SCRUB_IDLE = 0.72` matches `.scrub { opacity: 0.72 }` in `app/globals.css` (plan key link; re-read at `app/globals.css:764`).
- **CSS edits (security review, check 9):** no inline `<style>`, `style=`, `@import` or external `url()` in the new CSS; the diffs to `app/globals.css`, `app/cyber.css`, `app/members.css` and `app/news/news.css` add none. No CSP exists in the repository, so none was affected.
- **Plan threat T-52-01 (layout breakage hides content or controls):** mitigated by `e2e/mobile-fit.spec.ts` and the external audit; no reviewer finding contradicts it.

## Not applicable to this phase's files

The other 15 findings concern files owned by phases 48-51 (`lib/seo-text.ts`, `lib/feed.ts`, `lib/entities.ts`, `lib/product-case-studies.ts`, `lib/repos.ts`, `app/docs/page.tsx`, `app/news-sitemap.xml/route.ts`, `app/md/[collection]/[slug]/route.ts`, `lib/case-study-reading.ts`, `scripts/sync-case-study-seo.ts`, `lib/schema.ts`, `kit.dispose()`) and are resolved or accepted in those phases' REVIEW and SECURITY files. One security info (untracked `.claude/` and `.vitest/json/output.json` not covered by `.gitignore`) is a repository-hygiene note for the commit step, not a defect of this phase.

## Resolution

Resolved 2026-10-26. Counts above are unchanged: no finding was raised against a file changed by this phase.

- **F-01:** fixed in phase 48 by the H2 hardening (`k.loop`, dispose cancels loops); `lib/motion/spine.ts` itself needed no change from it.
- **Hardening wave side effects on this phase:** none. H1-H4 touched `lib/seo-text.ts`, `lib/news.ts`, `lib/blog.ts`, `lib/rigs/*`, `lib/product-case-studies.ts`, the feed and sitemap routes, the md twin route and `lib/repos.ts`; none of the eight files reviewed here. After the wave: tsc 0, eslint 0 errors (orchestrator re-run). Final vitest and Playwright totals are recorded in aimee-52-VERIFICATION.md.
- **Left alone by decision, not by review (D-06):** desktop R1 (bare text over the stage reaches about 1:1 at the midpoint for a few scroll positions), the header logo during its 0.3s flip, the decorative `.final__floor`, the desktop stage-label ellipsis on one long blog title. The orchestrator's final audit shows only these and tween transients remaining (13 viewport-escape elements, all `div.final__floor > span` on `/`; 135 mobile contrast rows, all fade or tween transients).

---

_Reviewed: 2026-10-26_
_Reviewers: read-only correctness and security reviewers over the whole branch_
_Depth: deep_
