---
phase: aimee-52-mobile-legibility-and-fit
verified: 2026-10-31T00:00:00Z
status: human_needed
score: 2/4 MOB requirements verified (MOB-02, MOB-03); MOB-01 open; MOB-04 open
previous_status: gaps_found (refresh at 2e4e988; MOB-03 open at that time)
covered_files:
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-PLAN.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-SUMMARY.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-CONTEXT.md
  - .planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-REVIEW.md
  - app/contact/page.tsx
  - app/cyber.css
  - app/globals.css
  - app/members.css
  - e2e/mobile-fit.spec.ts
  - lib/contrast-tokens.test.ts
  - /tmp/swc-audit/responsive-audit.mjs (external, not in repo, not run)
  - /tmp/swc-audit/results-int/summary.md (external, unsettled run)
covered_digest: "not recomputed in this refresh; the previous digest v3:sha256:33b7d6… predates HEAD 6fa66c2"
behavior_unverified: 2
overrides_applied: 0
security_gate: "No SECURITY.md exists for this phase. Gap recorded; not created by this verification."
---

# Phase 52: Mobile Legibility and Fit Verification Report

**Phase Goal:** Card text is readable on white, bubbles stay inside their cards, and every page fits every screen size
**Verified:** 2026-10-31
**Status:** human_needed (MOB-01 and MOB-04 open)
**Re-verification:** Yes. HEAD is 6fa66c2 on `feat/autonomous-quality-closeout`. The phase's CSS commits 2e4e988, 826fb39 and d297ee2 are ancestors of HEAD. The later commits ede0145 (case-study ping removed) and 6d5fd98 (copy) do not change phase 52 CSS or the contact markup.

## Method and evidence rules

- Code was read from the working tree at HEAD 6fa66c2. Line numbers below are from that read.
- **Harness (external, not in repo, per D-08):** `/tmp/swc-audit/results-int/summary.md` and `results.json` are a 312-run output dated 2026-10-26. The harness `/tmp/swc-audit/responsive-audit.mjs` was modified on 2026-10-31, after that output was written. That output therefore came from an earlier script version. It used fixed sleeps and did not wait for transitions. It is **not settled evidence**.
- **Patched harness, not run:** `/tmp/swc-audit/responsive-audit.mjs` has a `settle()` routine (lines 547-562, which waits for fonts and running animations and scrolls the page) and a visible-clip escape metric (`viewportEscapeVisible`, lines 299-300). It has not been run on the final build. The owner has not authorised a run.
- **E2E:** `/tmp/swc-orch/e2e-copy-rig-after.log`: 114 passed, 1 flaky, exit 0. The flaky test was `e2e/stage.spec.ts:145` ("news cards link stories and share the pointer spotlight"), which failed once and passed on retry. No `e2e/mobile-fit.spec.ts` line is marked failed. The mobile-fit lines are `✓` lines for 320x640, 360x740 and the other widths.
- **Gates (cited, not re-run):** `/tmp/swc-orch/vitest-after-swarm15.log`: 196 files and 4031 tests passed (lines 5-6, read directly). `/tmp/swc-orch/preflight-ede0145.log`: preflight exit 0, lint 0 errors and 1 warning in a file this phase did not touch, Convex typecheck ok, keyless build ok. This preflight log was not read by this verifier; its summary is carried from the assignment brief.
- **Measured radio sizes:** production build of ede0145, `/contact`, Chromium, as reported in the assignment brief. The measurement output file was not located, so these figures are cited as reported.
- Not run, per the assignment: vitest, playwright, next build, tsc, eslint, preflight, the harness. No browser was launched.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Text tokens meet WCAG AA on white and lilac card surfaces | ✓ VERIFIED (token level only) | `--muted: #675c88` at `app/globals.css:18`. Guard test `lib/contrast-tokens.test.ts:14` reads tokens from both stylesheets. The `describe` block at `:39` covers the light surfaces in `:36`. vitest passes (vitest log lines 5-6). Token passing is not rendered-card evidence; see MOB-01. |
| 2 | Card text is bound to its card on mobile | ◐ CODE PRESENT, NOT SETTLED | `.chapter__inner` sets its own `color: var(--ink)` and a white surface at `app/globals.css:2485-2491`. Rendered result is not settled; see MOB-01. |
| 3 | No chip, tag, badge or bubble leaves its card | ✓ VERIFIED | `e2e/mobile-fit.spec.ts` asserts containment at 320 to 768px and passed in the e2e log. The 312-run harness recorded `cardEsc` 0, but that run is unsettled and is not relied on for this truth. |
| 4 | No page scrolls sideways at 320 to 1920 or at 200% | ✓ VERIFIED (e2e and code) | `overflow-x: clip` on `html` and `body` at `app/globals.css:41` and `:52`. `mobile-fit.spec.ts` passed. The decorative floor rect is analysed under MOB-02. The 1920 and 200% sweeps rest on the unsettled run; see Not Verified. |
| 5 | Interactive targets are at least 44px at 768px and below | ✓ VERIFIED (code, owner decision q2) | `.contact-pref__option { min-height: 44px }` at `app/globals.css:2668-2670` inside `@media (max-width: 899px)` (opens `:2410`, closes `:2681`). Groups A and B closed by 14px padding (`:2648-2656`), by arithmetic only. See MOB-03. |
| 6 | Zero contrast, overflow and card-escape defects in the audit harness on the final build | ✗ OPEN | The patched harness has not been run on the final build. See MOB-04. |
| 7 | A Playwright spec guards overflow and passes | ✓ VERIFIED | `e2e/mobile-fit.spec.ts` guards overflow and containment (file header lines 3-5). It passed in `/tmp/swc-orch/e2e-copy-rig-after.log`. It has no touch-size assertion and no 200% text assertion. |
| 8 | tsc, lint, vitest and keyless build pass | ◐ PARTIAL | vitest 196 files and 4031 tests passed (vitest log). Preflight at ede0145 exit 0, cited from the brief. tsc and eslint evidence is cited from the brief, not read here. |

**Score:** MOB-02 and MOB-03 verified. MOB-01 open. MOB-04 open.

### MOB decisions

| Req | Decision | Basis |
|-----|----------|-------|
| MOB-01 | ✗ OPEN | No settled rendered measurement exists. The token guard passes, but it covers tokens and not rendered card text at 320 to 1920 and 200%. The 312-run output that recorded the rendered card-text failures is unsettled. See MOB-01 below. |
| MOB-02 | ✓ SATISFIED | Floor analysis below, e2e `mobile-fit.spec.ts` passed, and `overflow-x: clip` on `html` and `body`. The 200% and 1920 coverage rests on the unsettled run; see Not Verified. |
| MOB-03 | ✓ SATISFIED (owner decision q2: label counts) | Label min-height 44px at `app/globals.css:2670`. Native label wraps the radio (`app/contact/page.tsx:64-67`). Measured label sizes as reported. See MOB-03 below. |
| MOB-04 | ✗ OPEN | Harness not re-run on the final build. The patched harness is not run. See MOB-04 below. |

### MOB-01: open

- **Token level (passes):** `--muted: #675c88` at `app/globals.css:18`. `lib/contrast-tokens.test.ts` asserts AA for the listed text tokens against the white and lilac surfaces (`:36-40`, `:42-48`). vitest passes.
- **Rendered level (not settled):** The only rendered card-text evidence is the 312-run output in `/tmp/swc-audit/results-int/summary.md` (135 contrast fails at ≤768px, 29 at 200%). That output predates the current harness, used fixed sleeps, and did not wait for transitions. The earlier record attributed the failures to FAQ rows and stage labels sampled mid-reveal, and to the header logo mid-flip. That attribution is not a settled measurement.
- **Why open:** MOB-01 asks for every card text to meet AA on the audited pages at 320 to 1920px. No settled measurement of rendered card text exists. The header logo is outside card text and is excluded by D-06 (`aimee-52-CONTEXT.md:56`).
- **Close by:** run the patched harness after `settle()` on the final build, with the owner's authorisation, and record card-text contrast at rest.

### MOB-02: satisfied

- **Decorative floor analysis.** The element is `div.final__floor > span` on `/` (the harness selector). Its box is `left: -30%; right: -30%` (`app/cyber.css:740-745`). That is a width of 100% + 30% + 30% = 160%, which is 1.6 times the width of its containing block. `overflow: hidden` on `.final__floor` (`app/cyber.css:746`) clips its spans. The span inset is `inset: -48px 0 0` (`:755-757`). `pointer-events: none` (`:747`) stops it from taking input.
- **Section clipping.** `.final` has `overflow: hidden` (`app/cyber.css:736-738`). `html` and `body` clip horizontal overflow (`app/globals.css:41`, `:52`). Together these mean nothing visible scrolls sideways or spills out of the section.
- **Caveat on the containing block.** No `position: relative` rule on `.final` appears in `app/cyber.css`. The containing block for the floor is therefore the nearest positioned ancestor, which this read did not confirm. If that ancestor is not `.final`, `.final`'s own clip does not apply to the floor. The `html` and `body` clips still prevent any sideways scroll.
- **Harness count:** the 13 `viewport-escape` rects in the 312-run output are all this floor. They are counted by the old rect metric and not by the visible-clip metric. The patched harness adds `viewportEscapeVisible`, which is the metric that should be used.
- **E2E:** `mobile-fit.spec.ts` passed in the e2e log (see Method).

### MOB-03: satisfied (owner decision q2)

**Label counts.** Under owner decision q2, the label is the 44px target.

- **CSS:** `.contact-pref__option { min-height: 44px }` at `app/globals.css:2668-2670`, inside `@media (max-width: 899px)` (`:2410` to `:2681`). The 899px query covers the 768px requirement.
- **Box model:** `.contact-pref__option` is `inline-flex` with `padding: 10px 16px` and `border: 1px` (`app/members.css:259-272`).
- **Markup:** each radio is wrapped by its own label: `<label className="contact-pref__option"><input type="radio" …/><span>…</span></label>` (`app/contact/page.tsx:64-67`).
- **Measured (as reported in the brief, production build of ede0145, Chromium):** at 320x640, 390x844 and 768x1024 each label measures 123 to 135 by 46 CSS px. Each radio measures 22 by 22. At 1440x900 the labels measure 114 to 126 by 46, and the radios 13 by 13.
- **Native activation:** a native `<label>` activates its control on any press inside it, so the touch target is the label, not the 22px glyph.

**Keyboard and focus (confirmed, not changed).**
- The radio is a native `<input type="radio" name="preferred">` (`app/contact/page.tsx:65`). It is not disabled, hidden, or given `display:none`, `visibility:hidden` or `opacity: 0` anywhere in the phase CSS. The only radio rules set `accent-color` (`app/members.css:280-282`) and size (`app/globals.css:2673-2679`).
- The one `appearance: none` in `app/globals.css` at `:1837` is on `.field__select`, not on the radio.
- The global focus ring `:focus-visible { outline: 2px solid var(--violet-500) }` (`app/globals.css:85-89`) applies to the focused radio. `.field__input:focus { outline: none }` (`:1830-1831`) targets text fields only.
- Arrow-key movement between options comes from the shared `name="preferred"` group, which is native. Focus lands on the input, not the label. This concerns focus visibility, which is outside MOB-03. No focus style was changed.

**Groups A and B (arithmetic only, not re-measured).** The 14px inline padding on `p.body-copy > a.text-link` (`app/globals.css:2648-2650`) and on `.prose li > a` (`:2654-2656`) gives 17 + 28 = 45px from the 17px recorded baseline. The line box does not change. These are not re-measured. The re-measurement belongs to the MOB-04 harness run.

### MOB-04: open

1. **Harness not re-run on the final build.** The 312-run output predates the current harness and HEAD. "Zero defects on the final build" has no measurement.
2. **Patched harness not run.** `/tmp/swc-audit/responsive-audit.mjs` (modified 2026-10-31) has a settle wait (`:547-562`) and a visible-clip metric (`:299-300`). It has not been run.
3. **Harness outside repo.** D-08 (`aimee-52-CONTEXT.md:62`) keeps the harness outside the repository. If the owner decides the harness must be in the repository, that becomes a gap.
4. **Decorative floor.** The rect-based count includes `div.final__floor > span`. The visible-clip metric should exclude this clipped decoration. This is settled by analysis under MOB-02, but the count itself has not been re-run.

## Anti-Patterns

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `app/globals.css` | 2648-2656 | Padding-only hit-area growth on inline links | ℹ️ Info | Intended. Hit areas overlap adjacent line boxes by about 14px. Hit-test overlap is not measured. |
| `app/cyber.css` | 740-747 | Decorative floor wider than its section, clipped | ℹ️ Info | Intended. Clipped and not interactive. |
| — | — | `TODO/FIXME/XXX/TBD/PLACEHOLDER` in phase files | None | Not found in the files read. |

## Gaps (open)

No FAILED truth, MISSING or STUB artifact, or NOT_WIRED link was found on current evidence. The open items are evidence that has not been produced. They are not demonstrated defects.

Open items, named:
- **MOB-04 (open):** the patched harness has not been run on the final build (see MOB-04 items 1-4).
- **MOB-01 (open):** no settled rendered measurement of card text at 320 to 1920px and 200%.

## Status routing (GSD definitions)

1. Rule 1 (gaps_found): not fired. No truth is FAILED on current evidence. No artifact is MISSING or STUB. The harness is outside the repository by decision D-08, not as a missing artifact.
2. Rule 2 (human_needed): fired. MOB-01 and MOB-04 are behaviour-unverified (⚠️ PRESENT_BEHAVIOR_UNVERIFIED). They appear in `behavior_unverified: 2` and in the Human Verification section.
3. Rule 3 (passed): not available, since human items exist.

Result: **human_needed**. If the owner rules that the harness must live in the repository (D-08), or that the 135 contrast samples are real defects, the status moves to gaps_found.

## Notes Carried

- **REQUIREMENTS.md:** MOB-01 and MOB-04 should be unticked until the open items close. MOB-02 and MOB-03 can stay ticked on the basis above. The lines to check are the phase 52 block near `:137-140`, and the Complete table near `:427-428`. This verifier did not edit them.
- **ROADMAP.md:** Phase 52 is ticked at `:105`. Reopen it while MOB-01 or MOB-04 is open. This verifier did not edit it.
- **PRD-02 and other phases:** out of scope for this record.
- **Security gate:** No `*-SECURITY.md` for phase 52. Gap recorded; no file created.
- **Digest:** not recomputed in this refresh.
- **Uncommitted tree:** other phases' VERIFICATION.md files may be modified or untracked. Not touched here.

## Human Verification

### 1. Run the patched harness on the final build

**Test:** With owner authorisation, run `/tmp/swc-audit/responsive-audit.mjs` against the production build at HEAD 6fa66c2. Report card-text contrast at rest after `settle()`, card escape and visible-clip escape, at 320, 360, 390, 414, 768, 1024, 1280, 1536 and 1920px and at 200% text.
**Expected:** Card-text contrast ≥4.5:1 (or 3:1 for large text). Visible-clip escape count 0. The `div.final__floor` rects appear only in the rect metric.
**Why human:** The run has not been authorised. Measuring a real build requires a browser and the owner's go-ahead.

### 2. Decide whether the decorative floor counts as a defect

**Test:** Confirm that the visible-clip metric, not the rect metric, is the acceptance measure for MOB-04.
**Expected:** Owner records the decision in REQUIREMENTS.md, or accepts the floor under D-06.
**Why human:** This is a requirement-interpretation decision.

### 3. Decide whether the harness must live in the repository

**Test:** Owner states whether D-08 stands.
**Expected:** If yes, the harness is committed under `scripts/` and MOB-04 can close on its output. If no, MOB-04 closes on the output of the external run.
**Why human:** Scope decision.

## Not Verified

- The patched harness was not run. Nothing in this record is a settled measurement from it.
- MOB-01 rendered card-text contrast at rest has no settled measurement.
- The 200% and 1920px sweeps for MOB-02 rest on the unsettled 312-run output. The mobile-fit e2e spec covers 320 to 768px only, with no 200% text.
- Groups A and B of MOB-03 are arithmetic on the 17px baseline, not re-measured.
- Hit-test overlap of padded inline links with neighbouring lines was not measured.
- The containing block of `.final__floor` was not confirmed in code (see MOB-02 caveat).
- The radio measurements are cited as reported in the brief. The output file was not located.
- tsc and eslint results are cited from the brief, not re-read.
- Keyless build and preflight for the final tree are cited from the brief (`/tmp/swc-orch/preflight-ede0145.log`) and were not read here.

## Files Written

- `.planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-VERIFICATION.md` (this file).
- No code, copy, test, config, REQUIREMENTS.md, ROADMAP.md or STATE.md was edited.

---

_Verified: 2026-10-31_
_Verifier: gsd-verifier (refresh at HEAD 6fa66c2)_
