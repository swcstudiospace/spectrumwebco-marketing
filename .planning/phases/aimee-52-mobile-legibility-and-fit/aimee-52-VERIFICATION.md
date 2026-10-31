---
phase: aimee-52-mobile-legibility-and-fit
verified: 2026-10-31T00:00:00Z
status: gaps_found
score: 3/4 MOB criteria verified (MOB-01, MOB-02, MOB-03); MOB-04 open
previous_status: gaps_found (refresh at e16d1e4; MOB-03 open)
covered_files:
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-PLAN.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-SUMMARY.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-CONTEXT.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-REVIEW.md
  - app/cyber.css
  - app/globals.css
  - app/members.css
  - app/news/news.css
  - e2e/mobile-fit.spec.ts
  - lib/contrast-tokens.test.ts
  - lib/motion/nav.ts
  - lib/motion/spine.ts
  - package.json
  - playwright.config.ts
covered_digest: "v3:sha256:33b7d612085f6576442c63a2790d13db83a6df5ade11b3093a6c2ec6082deea1"
behavior_unverified: 1
overrides_applied: 0
security_gate: "No SECURITY.md exists for this phase. Gap recorded; not created by this verification."
---

# Phase 52: Mobile Legibility and Fit Verification Report

**Phase Goal:** Card text is readable on white, bubbles stay inside their cards, and every page fits every screen size
**Verified:** 2026-10-31
**Status:** gaps_found (MOB-04 open)
**Re-verification:** Yes. Refreshed at HEAD 2e4e988 after d297ee2 (14px inline padding, `.prose li > a`). `app/globals.css` in the working tree equals HEAD. The stored digest 64352a… is stale; the current digest is 33b7d6….

## Method and evidence rules

- Code evidence is read from the working tree at 2e4e988. Commits touching the phase's CSS since the previous record: 826fb39 (13px inline padding on `p.body-copy > a.text-link`) and d297ee2 (14px on that rule; new `.prose li > a` rule with 14px). 2e4e988 changes only README text.
- **Harness (external, not in repo, not re-run):** `/tmp/swc-audit/results-int/results.json` and `summary.md` (312 runs, recorded before 826fb39). Its heights are `getBoundingClientRect` values of the pre-padding inline links (17px), so the post-fix heights below are arithmetic on that baseline, not a new measurement.
- **E2E:** `local://ut-mvvqwxsa-84f89805-e2e-auth-fix-evidence.json` run-D (98 passed after 826fb39) and `/tmp/swc-auth/mobile-after-14px.log` (98 passed, rc=0, on the 14px CSS; log tail read, `e2e/mobile-fit.spec.ts`, `hero-clearance.spec.ts`, `case-study-layout.spec.ts`). The `mobile-fit` spec asserts overflow and containment only; it has no touch-size assertion.
- **Gates:** `local://ut-mvvqwxsa-84f89805-final-head-evidence.json`: vitest 196 files / 4032 tests passed on a tree containing 5b1d1a5 and d297ee2; `tsc --noEmit` rc=0 (run before a string-only SEO edit); eslint 0 errors on the listed files. The keyless build is not in that evidence for the final tree (`local://…post-review-preflight.log` build line predates 2dfb953, 3dcb439, 5b1d1a5, d297ee2).
- Not run, per the assignment: vitest, playwright, next build, tsc, eslint, npm install, preflight, the harness. No browser was launched.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Text tokens meet WCAG AA on light and dark surfaces | ✓ VERIFIED | `--muted: #675c88` at `app/globals.css:18`; `lib/contrast-tokens.test.ts` 19 cases pass in the stored preflight log (line 1433). Token unchanged since the previous record. |
| 2 | Card text is bound to the card on mobile | ✓ VERIFIED | `app/globals.css:2480-2486` (`.chapter__inner` sets its own colour). |
| 3 | No chip, tag, badge or bubble leaves its card | ✓ VERIFIED | Harness `cardEscapeCount` 0 in all 312 runs; `mobile-fit.spec.ts` passed after 826fb39 and after d297ee2. |
| 4 | No page scrolls sideways at 320–1920 or at 200% | ✓ VERIFIED (with note) | `overflow-x: clip` on `html` and `body` (`app/globals.css:41, 52`). Harness `hOverflowByScrollWidth` false in all runs. The rect-based `hOverflow` hits are the decorative `div.final__floor > span` on `/`; see MOB-04. |
| 5 | Interactive targets are at least 44px by 44px at 768px and below | ✓ VERIFIED by code and arithmetic; not re-measured | Groups A and B reach 45px (`app/globals.css:2648-2650`, `:2654-2656`). Group C is settled by its label (`:2668-2670`); see MOB-03. |
| 6 | Zero contrast, overflow and card-escape defects in the audit harness on the final build | ✗ OPEN | Harness not re-run on the final build; 13 viewport-escape rects and 135/29 contrast samples are recorded. See MOB-04. |
| 7 | A Playwright spec guards overflow and passes | ✓ VERIFIED | `e2e/mobile-fit.spec.ts` in run-D and in `/tmp/swc-auth/mobile-after-14px.log` (98 passed, rc=0). No touch-size assertion. |
| 8 | tsc, lint, vitest and keyless build pass | ◐ PARTIAL | vitest 4032 passed and eslint 0 errors on the d297ee2-era tree; tsc rc=0 before a string-only edit. Keyless build not run on the final tree. |

**Score:** MOB-01, MOB-02 and MOB-03 verified; MOB-04 open.

### MOB decisions

| Req | Decision | Basis |
|-----|----------|-------|
| MOB-01 | ✓ SATISFIED (warning) | Token guard passes. Harness card-text failures at mobile are FAQ rows and stage labels sampled mid-reveal at opacity below 1, and the header logo during its 0.3s flip. No commit since 2dfb953 changes tokens or card text. The header logo at rest after the flip is still not recorded. |
| MOB-02 | ✓ SATISFIED | 0 card escapes at 320–1920 and 200% (312 runs). No sideways scroll (`overflow-x: clip`; `hOverflowByScrollWidth` false everywhere). Unchanged by d297ee2. |
| MOB-03 | ✓ SATISFIED by code and computed size (not re-measured) | Groups A and B are closed by d297ee2. Group C is closed by its label, judged from repo code (below). The harness re-run that would measure this is part of MOB-04. |
| MOB-04 | ✗ OPEN | The zero-defect claim is not reproducible from the repo, the harness was not re-run on the final build, and the build gate is not evidenced on the final tree. The e2e overflow guard passes. |

### MOB-03: item-by-item decision

The harness recorded 44 standalone hits under 44px at ≤768px (192 runs). Harness `summary.md` "Touch targets" table: `li > a` (4 hits, h 17), `p.body-copy > a.text-link` (24 hits, h 17), `label.contact-pref__option > input` (16 hits, 22×22).

**A. `p.body-copy > a.text-link` — 24 hits, `/docs` "All services", "All products", "All tools" — CLOSED by code.**
- Rule: `app/globals.css:2647-2650`, inside `@media (max-width: 899px)` (block opens at `:2410`), `padding-block: 14px; background-origin: content-box`.
- Inline boxes: the rect height is the content area (font metrics, independent of `line-height`) plus vertical padding. Pre-padding height 17px (harness) → 17 + 14 + 14 = **45px**. The line box does not change, so layout is unchanged.
- The 13px rule at `:2643` applies only to `.back-link .text-link`, `nav li > .text-link`, `.founder > .text-link` and `.case-study-entry__pdf`. It does not reach `p.body-copy`, so the 14px rule is the one in force.
- Not measured after the fix. Basis: arithmetic on the recorded baseline.

**B. `li > a` in `.prose` lists — 4 hits, 3 links, `content/blog/bots-vs-agents.md:184` (414px and 768px) and `content/blog/what-is-a-dapp.md:200, :202` (768px) — CLOSED by code.**
- Rule: `app/globals.css:2653-2656`, inside the same ≤899px block, `.prose li > a { padding-block: 14px }`.
- Markup is a direct child: `- GitHub: [Copilot CLI …](…)`, `- [INFO 225 …](…)`, `- [Register as a … service provider](…)`, matching the harness `li > a` selector. Height 17 + 28 = **45px**.
- The `.prose a` rule (`:2113`) has no background underline, so the padding does not shift a drawn underline.
- Not measured after the fix.

**C. `label.contact-pref__option > input` — 16 hits, 2 radios on `/contact` — CLOSED by repo evidence (owner decision settled here).**
- Markup: each radio is wrapped by its own label (`app/contact/page.tsx:64-66`, `<label className="contact-pref__option"><input type="radio" …/><span>…</span></label>`).
- Size of the activation area: `.contact-pref__option { min-height: 44px }` inside `@media (max-width: 899px)` (`app/globals.css:2668-2670`). `app/members.css:259-272` sets it `inline-flex`, `padding: 10px 16px`, `border: 1px`, `gap: 10px`, with a 22px radio (`globals.css:2673-2676`) and a 15px text span. Height ≥ 44px by the min-height rule. Width = 1 + 16 + 22 + 10 + text + 16 + 1 ≥ 66px. The label is therefore at least 66 × 44px.
- The radio is inside the label. A native `<label>` activates its control on any press inside it, so the operable area for touch is the label, not the 22px glyph. The input's own box is contained within the label's 44px box.
- The harness measured the input (22×22) because its selector does not match the label's nesting. That is a measurement artifact; the label is the target.
- Judgment: settled by repo evidence. It needs no owner approval for the code to pass MOB-03. If the owner wants the bare 22px input box itself to be 44px, that is a design change and a new requirement, not a gap in this criterion.
- Keyboard focus lands on the input, not the label. That concerns focus visibility, not touch target size, and is outside MOB-03.

**Commits:** 826fb39 alone left the 44 hits open (group A at 43px). d297ee2 closes groups A and B by arithmetic (45px). Group C was already closed by code before both commits.

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `app/globals.css` | ✓ VERIFIED | Tokens (`:18`), card binding (`:2480`), overflow (`:41, :52`), 44px rules (`:2613-2631`), inline body-link padding (`:2648-2650`), `.prose li > a` (`:2654-2656`), contact label (`:2668-2670`), radio size (`:2673-2676`). |
| `app/contact/page.tsx` | ✓ VERIFIED | Radio nested inside label (`:64-66`). |
| `app/members.css` | ✓ VERIFIED | `.contact-pref__option` box model (`:259-272`). |
| `app/cyber.css` | ✓ VERIFIED | `.final__floor` has `overflow: hidden` (`:740-751`). |
| `content/blog/*.md` | ✓ VERIFIED | Source of the four `li > a` hits. |
| `lib/contrast-tokens.test.ts` | ✓ VERIFIED for the stored log | 19 cases passed (preflight log line 1433). |
| `e2e/mobile-fit.spec.ts` | ✓ VERIFIED | Overflow and containment guard; passed after 826fb39 and d297ee2. No touch-size assertion. |

### Key Link / Wiring

- Touch hit area → layout: inline padding on `a` does not change the line box. The padded boxes (45px) overlap the neighbouring line's box by about 14px. This is hit-test overlap, not visual overlap. The harness overlap check was not re-run, so it is unverified.
- Harness → repo: the harness is outside the repo (D-08). The zero-defect claim cannot be reproduced from the repository.

## Anti-Patterns

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `app/globals.css` | 2648-2656 | Padding-only hit-area growth on inline links | ℹ️ Info | Intended; hit areas overlap adjacent line boxes by ~14px. |
| — | — | `TODO/FIXME/XXX/TBD/PLACEHOLDER` in phase files | None | Not found. |

## Gaps (open)

### MOB-04 (open): audit harness not re-run on the final build; repo does not reproduce it

Open items, each named:
1. **Harness not re-run.** The 312-run harness predates 826fb39 and d297ee2. "Zero defects on the final build" has no measurement on 2e4e988.
2. **Viewport-escape count 13, all `div.final__floor > span` on `/`.** The `.final__floor` box has `overflow: hidden` (`app/cyber.css:740-751`), `pointer-events: none` and `aria-hidden`, and `html`/`body` clip horizontal overflow. Nothing visible scrolls sideways. The harness still counts the rects. The residual is recorded as an accepted decorative element under D-06, an orchestrator decision. Zero-count needs either a harness change that excludes `aria-hidden` decoration, or an owner acceptance written into REQUIREMENTS.md.
3. **Contrast fails 135 at ≤768px and 29 at 200%.** Samples are the header logo mid-flip (78), FAQ rows and stage labels mid-reveal. None is recorded at rest after the flip. The header logo at rest must be measured before this criterion can close.
4. **Build gate on the final tree.** The keyless build is not evidenced after 5b1d1a5, d297ee2 or 2e4e988. tsc is evidenced only before a string edit.
5. **Harness not in repo** (D-08). Either commit it under `scripts/` or have the owner re-scope MOB-04 wording in REQUIREMENTS.md and ROADMAP.md.

## Notes Carried

- **REQUIREMENTS.md:** MOB-03 and MOB-04 are ticked `[x]` and "Complete" (`:139-140`, `:427-428`). MOB-04 must be reopened until items 1–5 above close. MOB-03 can stay ticked on the basis above, subject to the harness re-run.
- **ROADMAP.md:** Phase 52 is ticked (`:105`). Reopen it with MOB-04.
- **Security gate:** No `*-SECURITY.md` for phase 52. Gap recorded; no file created.
- **Digest:** `covered_digest` recomputed with `gsd-tools query verification.fingerprint` over the same covered list (`v3:sha256:33b7d6…`).
- **Uncommitted tree:** other phases' VERIFICATION.md files are modified or untracked in the working tree. Not touched here.

## Human Verification

None required by this verdict. Owner-feel and device checks were not used as acceptance criteria.

## Not Verified

- The harness was not re-run. Group A and B results (45px) are arithmetic on the recorded 17px baseline, not a fresh measurement.
- Group C is judged from code (label box ≥ 66×44px, native label activation), not measured.
- Hit-test overlap of padded inline links with neighbouring lines was not measured.
- Individual pass lines for `e2e/mobile-fit.spec.ts` in run-D are not in the stored log; the 14px run log was read.
- Keyless build on the final tree was not evidenced.

## Files Written

- `.planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-VERIFICATION.md` (this file).

---

_Verified: 2026-10-31_
_Verifier: gsd-verifier (refresh at 2e4e988)_
