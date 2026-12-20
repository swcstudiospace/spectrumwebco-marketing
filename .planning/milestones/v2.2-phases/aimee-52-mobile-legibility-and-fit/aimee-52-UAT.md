---
status: partial
phase: 52-mobile-legibility-and-fit
source: [aimee-52-01-SUMMARY.md, aimee-52-VERIFICATION.md]
started: 2026-11-13T00:00:00Z
updated: 2026-11-18T13:00:00Z
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  gap_snapshot: "partial::scenarios=0"
---

## Current Test

number: 11
name: Visual review, phone and desktop
expected: |
  Hero stack, scroll cue, reading mask and spacing have no layout regression.
awaiting: owner visual sign-off on defects 1 and 4 of test 11, through the 'Phone layout' row of docs/OWNER-ACTIONS-v2.2.md section 4b (defects 2, 3, 5 and 6 are closed in code; re-verified 2026-11-18 at HEAD bb70a9a)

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
note: "2026-11-18 at HEAD ea6cda0: scripts/audit/run-audit.mjs was deleted in 54d1d8c ('scripts/visual-audit covers it'). The repo harness is now scripts/visual-audit (overflow, tap targets, overlap) plus scripts/responsive-rest-contrast.mjs (card contrast, with a 200% zoom mode). No in-repo check covers overflow or card escape at 200% text any more. The decision stands; the artifact it named is gone. See aimee-52-VERIFICATION.md, Re-verification 2026-11-18."
update_2026_11_18: "HEAD bb70a9a: restored in 20d3425 under this decision, as npm run audit:mobile (package.json), with declared imports (@playwright/test; axe-core resolved through Node). It is again the only 200% text check."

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
rerun_2026_11_18: "HEAD bb70a9a (eb8e9a7 CSS), production build, restored harness: 6 pages (/tools, /news, /blog at 320x700 and 390x844), 0 overflowing elements, 0 clipped, documentScrollWidth equal to the viewport on every page. 12 exempt (6 skip links, 6 honeypot fields). eb8e9a7 fixed 24 card tag chips clipped at 320 and 390 before this run (its commit message: chips fit their 24px row). Saved in aimee-52-audit-result-2026-11-18.json."

### 7. Normal motion, 1536 and 1920 wide: zero contrast failures

expected: Zero contrast violations.
result: pass
evidence: 0 violations on 16 pages after 2a5261f (home chapter index now violet-700). Was 8 nodes before. Not verified: 1246 nodes axe reported as incomplete in the final-run artifact (background could not be determined, for example gradients and pseudo-elements). They are not passes.
rerun_2026_11_18: "HEAD bb70a9a: 0 violation rules, 0 violating nodes on 16 pages (8 routes at 1536x864 and 1920x1080). 1656 incomplete nodes, not verified. Saved in aimee-52-audit-result-2026-11-18.json."

### 8. Desktop contrast, 900 and 1440 wide, blog, news and case studies

expected: Zero contrast violations.
result: pass
evidence: 0 violations on 6 page and viewport combinations. Not verified: 451 nodes reported as incomplete in the final-run artifact.
rerun_2026_11_18: "HEAD bb70a9a: 0 violations on /blog, /news and /case-studies at 900x800 and 1440x900. 564 incomplete nodes, not verified. eb8e9a7 fixed the desktop chapter link index, step numbers, step line, pressed news chips and badges in surface-less dark chapters before this run."

### 9. Touch targets at 768 and below, including the news figure caption links

expected: At least 44px.
result: pass
evidence: Superseded by test 10. This was the pre-pager-fix run (44 targets, 16 page and viewport combinations). The final run covers 54 targets on 18 combinations, 0 under 44px.
rerun_2026_11_18: "HEAD bb70a9a: 0 of 54 targets under 44px on 18 page and viewport combinations (768x1024 and 390x844)."

### 10. Full audit harness run on the final build, output saved

expected: Harness output saved.
result: pass
evidence: scripts/audit/run-audit.mjs ran clean on the production build of the final head. Output saved in aimee-52-audit-result.json: 0 overflowing elements at 200% text. Exempt and reported separately: 6 skip links (off-canvas until focus) and 6 aria-hidden spam honeypot fields (off-screen by design). Contrast: 0 violations on 16 normal-motion pages (1246 incomplete nodes unverified). Touch: 0 of 54 targets under 44px, including /blog/bots-vs-agents.
rerun_2026_11_18: "HEAD bb70a9a: the restored harness (20d3425) ran on a production build with the eb8e9a7 CSS. Output saved in aimee-52-audit-result-2026-11-18.json (2026-11-18T12:12:04Z to 12:15:18Z, axe 4.13.0): 0 overflowing elements at 200% text, 0 contrast violations normal motion and desktop, 0 undersized targets of 54, 0 errors. Not covered by this harness: card-text contrast below 900 px (see aimee-52-VERIFICATION.md, Re-verification 2026-11-18 (HEAD bb70a9a))."

### 11. Visual review, phone and desktop

expected: No layout regression.
result: issue
reported: Defects from the visual review of production builds. Each one needs an owner decision before it is fixed.
severity: major
defects:
  - "1. OPEN. Home (/), 390 wide: the hero text panel covers the lower part of the 3D engine. The tower is about a third of desktop height and clipped. Landing object is not Landing-sized on phone."
  - "2. CLOSED. Home (/), 390 wide: the fixed HUD bar covers list items and eyebrows while scrolling, and sits under the 'See services' button."
  - "3. CLOSED. /tools, /services, /products, 390 wide: the fixed timeline bar covers the last line of intro copy. These are reference pages; no baseline was checked."
  - "4. OPEN. /case-studies/autonogrammer, 390 wide: the lower half of the hero object reads pale behind the headline; visible share about 40% clearly."
  - "5. CLOSED. /guides, 390 wide: the fixed HUD covers the 'Sign up / Log in' button on first paint."
  - "6. CLOSED. /news and /blog, 390 wide: the fixed HUD covers card body copy while scrolling."

reverified_2026_11_18:
  head: ea6cda0
  closed:
    - "Defects 2, 3, 5 and 6. The 'timeline bar' is the HUD pill (components/Hud.tsx: index, label, ruler, pct), the only fixed bottom bar in the CSS. It is display:none below 900px since 07a2c3d (2026-11-14, owner decision): app/globals.css:2716-2719 inside @media (max-width: 899px) at :2558, comment at :2573. No later rule shows it again (app/cyber.css:981 only restyles it; components/auth/auth.css:72 also hides it). The phase-62 baseline audit of production 0e1fefd (.planning/phases/aimee-62-full-site-visual-audit-and-fixes/aimee-62-BASELINE-DEFECTS.md) found 432 hud-over-text findings, all at 1280 px and wider; none at 320, 390 or 768."
  partly_addressed:
    - "Defect 1 (home hero at 390). Phase 62 removed the desktop chapter card boxes that cut the engine, at 900-1279 px (aimee-62-01-SUMMARY.md). Phase 58 removed the phone reading-window mask (aimee-58-01-SUMMARY.md). No phone-specific fix to the home hero panel or tower size is recorded. The visual-audit README says its automated checks miss 'the 3D object over copy'. So this needs an owner look at a phone."
    - "Defect 4 (autonogrammer hero at 390). Phases 61 and 63 rebuilt the case-study rig; both summaries say 'owner visual sign-off pending'. lib/rigs/casestudy-stage-geometry.test.ts holds the hero phone fill at or above the landing's (passed, 47/47 with lib/contrast-tokens.test.ts, run 2026-11-18). Fill is not paleness behind the headline, so this needs an owner look at a phone."
  orchestrator_evidence: "Phase-62 visual audit, 15 viewports, Chromium and WebKit, production build: no paragraph boxes, tap targets fixed. The final2 run is not in the repo: the summary says 'recorded below', but nothing is recorded, and /tmp/visual-audit is gone."
  remaining: "Owner looks at / and /case-studies/autonogrammer on a phone at about 390 wide (iPhone Safari, Android Chrome) and answers 'ok' or describes the defect."
reverified_2026_11_18_bb70a9a:
  head: bb70a9a
  open: "Defects 1 and 4 stay owner visual checks. They are now in docs/OWNER-ACTIONS-v2.2.md section 4b, 'Phone layout' row (:184): 'the text panel does not hide the 3D tower' (defect 1) and 'the 3D object reads clearly behind the headline, not washed out' (defect 4), refs MOB-01 and UAT 52-11 items 1 and 4. No code change since ea6cda0 touches the home hero panel, tower size or the autonogrammer hero (eb8e9a7 changes chips, chapter link index, step numbers, news chips and badges only)."
  automated_evidence: "e2e/mobile-fit.spec.ts 107/107 and the restored harness run (aimee-52-audit-result-2026-11-18.json) pass at this head. Neither checks the 3D object over copy or its paleness."
  closes_when: "The owner sends back the section 4b table with the 'Phone layout' row filled in (pass, or a description of the defect) for each phone."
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
