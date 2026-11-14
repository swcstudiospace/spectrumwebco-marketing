---
status: partial
phase: 52-mobile-legibility-and-fit
source: [aimee-52-01-SUMMARY.md, aimee-52-VERIFICATION.md]
started: 2026-11-13T00:00:00Z
updated: 2026-11-13T00:00:00Z
---

## Current Test

number: 11
name: Visual review, phone and desktop
expected: |
  Hero stack, scroll cue, reading mask and spacing have no layout regression.
awaiting: owner decision on the open defects below

## Tests

### 1. Animated motion counts as at rest for MOB-01, MOB-02 and MOB-04
expected: Owner decision recorded.
result: pass
reported: "yes" (owner, 52-1)

### 2. Decorative div.final__floor > span is a MOB-04 defect
expected: Owner decision recorded.
result: pass
reported: "defect" (owner, 52-2). Fixed in 2a5261f: hidden below 900px.

### 3. Audit harness lives in the repo (D-08)
expected: Owner decision recorded.
result: pass
reported: "repo" (owner, 52-3). Committed at scripts/audit/run-audit.mjs.

### 4. 1920px and 200% evidence sufficient for MOB-01 and MOB-02
expected: Owner decision recorded.
result: pass
reported: "sufficient" (owner, 52-4)

### 5. Inline text-link targets fall under the 44px rule (MOB-03)
expected: Owner decision recorded.
result: pass
reported: "yes" (owner, 52-5). Fixed in b858ede. Measured on /blog/bots-vs-agents: 99 prose links, none under 44px at 390 and 768 wide.

### 6. Reduced motion, 200% text, 320 and 390 wide: card text stays in the viewport
expected: No card escape or clipped text.
result: pass
evidence: Re-run on the final head with the corrected clip probe, which counts text clipped by an overflow-hidden ancestor (the earlier probe did not, so this row's earlier pass did not cover clipping). It found the footer copyright, email and coordinates clipped at 200% text on 320 and 390 wide. Fixed by letting footer text wrap (app/globals.css) and removing paint containment from .site-footer (app/cyber.css, content-visibility). Re-run: 0 overflowing elements. Exempt and reported separately: 6 skip links (off-canvas until focus) and 6 visually-hidden elements.

### 7. Normal motion, 1536 and 1920 wide: zero contrast failures
expected: Zero contrast violations.
result: pass
evidence: 0 violations on 16 pages after 2a5261f (home chapter index now violet-700). Was 8 nodes before. Not verified: 1246 nodes axe reported as incomplete in the final-run artifact (background could not be determined, for example gradients and pseudo-elements). They are not passes.

### 8. Desktop contrast, 900 and 1440 wide, blog, news and case studies
expected: Zero contrast violations.
result: pass
evidence: 0 violations on 6 page and viewport combinations. Not verified: 451 nodes reported as incomplete in the final-run artifact.

### 9. Touch targets at 768 and below, including the news figure caption links
expected: At least 44px.
result: pass
evidence: Superseded by test 10. This was the pre-pager-fix run (44 targets, 16 page and viewport combinations). The final run covers 54 targets on 18 combinations, 0 under 44px.

### 10. Full audit harness run on the final build, output saved
expected: Harness output saved.
result: pass
evidence: scripts/audit/run-audit.mjs ran clean on the production build of the final head. Output saved in aimee-52-audit-result.json: 0 overflowing elements at 200% text. Exempt and reported separately: 6 skip links (off-canvas until focus) and 6 aria-hidden spam honeypot fields (off-screen by design). Contrast: 0 violations on 16 normal-motion pages (1246 incomplete nodes unverified). Touch: 0 of 54 targets under 44px, including /blog/bots-vs-agents.

### 11. Visual review, phone and desktop
expected: No layout regression.
result: issue
reported: Defects from the visual review of production builds. Each one needs an owner decision before it is fixed.
severity: major
defects:
  - "Home (/), 390 wide: the hero text panel covers the lower part of the 3D engine. The tower is about a third of desktop height and clipped. Landing object is not Landing-sized on phone."
  - "Home (/), 390 wide: the fixed HUD bar covers list items and eyebrows while scrolling, and sits under the 'See services' button."
  - "/tools, /services, /products, 390 wide: the fixed timeline bar covers the last line of intro copy. These are reference pages; no baseline was checked."
  - "/case-studies/autonogrammer, 390 wide: the lower half of the hero object reads pale behind the headline; visible share about 40% clearly."
  - "/guides, 390 wide: the fixed HUD covers the 'Sign up / Log in' button on first paint."
  - "/news and /blog, 390 wide: the fixed HUD covers card body copy while scrolling."
fixed_in_this_round:
  - "/news and /blog archive grids on desktop were 560px wide with 3 columns of 161px; fixed in c3610a1, grid now 1200px with 3 columns."
  - "/guides archive grid had the same squeeze; fixed in c3610a1."
  - "Bots vs agents comparison table clipped its third column on phone; prose tables now scroll sideways in c3610a1."
  - "Eyebrows read 'Top story' and 'More stories' (news) and 'Latest post' and 'All posts' (blog); changed to Latest and Archive in c3610a1."

## Summary

total: 11
passed: 10
issues: 1
pending: 0
skipped: 0
blocked: 0
