---
phase: aimee-52-mobile-legibility-and-fit
verified: 2026-11-01T00:00:00Z
status: human_needed
score: 2/4 MOB requirements verified (MOB-02, MOB-03); MOB-01 open; MOB-04 open
previous_status: human_needed (refresh at 6fa66c2; MOB-01 and MOB-04 open)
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
covered_digest: "v3:sha256:a3853701ca8c7086c54b0a0673ab5adcb2a35f99df46c749af11e8d7921a0926"
behavior_unverified: 2
overrides_applied: 0
security_gate: "No SECURITY.md exists for this phase. Gap recorded; not created by this verification."
---

# Phase 52: Mobile Legibility and Fit Verification Report

**Phase Goal:** Card text is readable on white, bubbles stay inside their cards, and every page fits every screen size
**Verified:** 2026-11-01
**Status:** human_needed (MOB-01 and MOB-04 open; MOB-03 satisfied under owner decision q2)
**Re-verification:** Yes. HEAD is 3cfd21a on `feat/autonomous-quality-closeout`. `git diff 6fa66c2..HEAD -- app/contact/page.tsx app/cyber.css app/globals.css app/members.css e2e/mobile-fit.spec.ts lib/contrast-tokens.test.ts` is empty, so the phase code is byte-identical to the 6fa66c2 read. The commits since then (7cf99ec, 7a0f71c, 31f2e20, d8e96b3, 3c3ffd4, 366ffeb, 3cfd21a) are copy and docs only.

## Method and evidence rules

- Code was read from the working tree at HEAD 3cfd21a. Line numbers below come from that read.
- **Digest:** regenerated with `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` over the phase PLAN, SUMMARY, CONTEXT, REVIEW and the six implementation files. The value is copied verbatim from the command output. The external harness is outside the repository and is not in the digest.
- **Harness (external, not in repo, per D-08):** `/tmp/swc-audit/results-int/`, `results-d1-final/`, `results-d1b/`, `results-d1d/` and `results-d1-mobile/` are all dated 2026-10-26, before the phase 52 commits (2e4e988, 826fb39 and d297ee2, all 2026-10-31 12:48 to 13:19). Their run JSON has no settle step and no `viewportEscapeVisible` field. They are **not settled evidence** for HEAD.
- **Patched harness, not run:** `/tmp/swc-audit/responsive-audit.mjs` has `settle()` at line 547 (called at 583 and 723) and the visible-clip metric at lines 299-300. It has not been run on the final build. The owner has not authorised a run.
- **E2E:** `/tmp/swc-orch/e2e-copy-rig-after.log` (mtime 2026-10-31 15:36, after the phase commits): 114 passed, 1 flaky, the flaky test being `e2e/stage.spec.ts:145`. Its mobile-fit lines are `✓` (`e2e/mobile-fit.spec.ts:157`, 320x640 and 360x740 read directly). `/tmp/swc-orch/e2e-30-working.log` (mtime 2026-11-01 01:02): 115 passed, and its mobile-fit lines read `✓`.
- **Vitest:** `/tmp/swc-orch/vitest-after-swarm15.log` read directly: `Test Files 196 passed (196)`, `Tests 4031 passed (4031)`.
- **Preflight:** `/tmp/swc-orch/preflight-3c3ffd4.log` read directly: lint `0 errors, 1 warning` (line 13), `Test Files 196 passed`, `Tests 4032 passed` (lines 29-30), `ok build`. The brief cites exit 0; the exit status itself is not in the portion read.
- **CI parity:** `/tmp/swc-orch/ci-parity-7cf99ec.log` read directly: `lint rc=0`, `tsc rc=0`, `test rc=0`, `build rc=0`, `CI PARITY OK`. 7cf99ec is a descendant of 6fa66c2 and the phase files are unchanged since, so this covers the phase code.
- **tsc log:** `/tmp/swc-orch/tsc-30.log` is 0 bytes. It cannot support a tsc claim. The tsc result rests on the CI parity log above.
- **Radio measurement (owner decision q2):** the owner supplied the figures: at 320, 390 and 768 px each label measures 123 to 135 by 46 CSS px. The script `/tmp/swc-orch/radio-measure.mjs` (mtime 2026-10-31 15:39) produces these figures. No output file was found in `/tmp/swc-orch`. The script was not re-run.
- Not run, per the assignment: vitest, playwright, next build, tsc, eslint, preflight, the harness, and the radio script. No browser was launched.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Text tokens meet WCAG AA on white and lilac card surfaces | ✓ VERIFIED (token level only) | `--muted: #675c88` at `app/globals.css:18`. `lib/contrast-tokens.test.ts:36` defines `LIGHT_SURFACES`, `:40` the text tokens, `:42-48` the assertion over each pair. vitest passes. Token passing is not rendered-card evidence; see MOB-01. |
| 2 | Card text is bound to its card on mobile | ◐ CODE PRESENT, NOT SETTLED | `.chapter__inner` sets `color: var(--ink)` and a white surface at `app/globals.css:2485-2491`. Rendered result is not settled; see MOB-01. |
| 3 | No chip, tag, badge or bubble leaves its card | ✓ VERIFIED (320 to 768px) | `e2e/mobile-fit.spec.ts:157` runs containment for 320, 360, 390, 414 and 768px (`:27-33`) over 16 pages (`:9-25`). Passed in both e2e logs. The 1920px and 200% containment has no settled measurement. |
| 4 | No page scrolls sideways | ✓ VERIFIED (code, all widths; e2e 320 to 768px) | `overflow-x: clip` on `html` and `body` at `app/globals.css:41` and `:52`. The spec passed at 320 to 768px. The 1920px and 200% sweeps rest on code analysis; see MOB-02. |
| 5 | Interactive targets are at least 44px at 768px and below | ✓ VERIFIED (code, owner decision q2) | `.contact-pref__option { min-height: 44px }` at `app/globals.css:2670`, inside `@media (max-width: 899px)` (opens `:2410`, closes `:2681`). Groups A and B closed by 14px padding at `:2648-2656`, by arithmetic only. See MOB-03. |
| 6 | Zero contrast, overflow and card-escape defects in the audit harness on the final build | ✗ OPEN | The patched harness has not been run on the final build. See MOB-04. |
| 7 | A Playwright spec guards overflow and passes | ✓ VERIFIED | `e2e/mobile-fit.spec.ts:1-5` (header) and `:157` (test). It passed in `/tmp/swc-orch/e2e-copy-rig-after.log` and `/tmp/swc-orch/e2e-30-working.log`. It has no touch-size assertion and no 200% text assertion. |
| 8 | tsc, lint, vitest and keyless build pass | ✓ VERIFIED at 7cf99ec (CI parity log) | `/tmp/swc-orch/ci-parity-7cf99ec.log`: `lint rc=0`, `tsc rc=0`, `test rc=0`, `build rc=0`. vitest 196 files and 4031 tests. Preflight at 3c3ffd4: 196 files and 4032 tests. `tsc-30.log` is empty and is not relied on. |

**Score:** MOB-02 and MOB-03 verified. MOB-01 open. MOB-04 open.

### MOB decisions

| Req | Decision | Basis |
|-----|----------|-------|
| MOB-01 | ✗ OPEN | No settled rendered measurement of card text exists. The token guard passes, but it covers tokens, not rendered card text at 320 to 1920px and 200%. See MOB-01. |
| MOB-02 | ✓ SATISFIED, with a scope caveat | Floor analysis below; `overflow-x: clip` on `html` and `body`; e2e containment at 320 to 768px passed. The 1920px and 200% containment has no settled measurement. The verdict is kept for the overflow rule and the 320 to 768px containment. The 1920px and 200% containment part is flagged for owner decision. |
| MOB-03 | ✓ SATISFIED (owner decision q2: the label is the 44px target) | Label `min-height: 44px` at `app/globals.css:2670`. Native label wraps the radio (`app/contact/page.tsx:64-67`). Owner-supplied measurement: label 123 to 135 by 46 CSS px at 320, 390 and 768px. See MOB-03. |
| MOB-04 | ✗ OPEN | The harness has not been re-run on the final build, and the owner has not authorised the run. The patched harness has not been run. See MOB-04. |

### MOB-01: open

- **Token level (passes):** `--muted: #675c88` at `app/globals.css:18`. `lib/contrast-tokens.test.ts:36-48` asserts AA for the listed text tokens against the white and lilac surfaces. vitest passes.
- **Rendered level (no settled measurement):** The only rendered card-text evidence is in the 2026-10-26 runs. `results-d1-final/summary.md` records 142 contrast failures in the mobile `<=768` set. `results-int` (312 runs) recorded 135 at `<=768px` and 29 at 200%, as the prior record states. Those runs predate the phase 52 commits, use fixed sleeps, and have no settle step. They are not settled.
- **Why open:** MOB-01 requires every card text to meet AA on the audited pages at 320 to 1920px. No settled measurement of rendered card text exists for HEAD. The header logo is outside card text and is excluded by D-06 (`aimee-52-CONTEXT.md:56`).
- **Close by:** run the patched harness after `settle()` on the final build, with the owner's authorisation, and record card-text contrast at rest.

### MOB-02: satisfied, scope caveat

- **Decorative floor analysis.** The element is `div.final__floor > span` on `/`. Its box is `left: -30%; right: -30%` (`app/cyber.css:742-743`). That is a width of 100% + 30% + 30% = 160%, 1.6 times its containing block. `overflow: hidden` on `.final__floor` (`app/cyber.css:746`) clips its spans. The span inset is `inset: -48px 0 0` (`:755-757`). `pointer-events: none` (`:747`) stops it from taking input.
- **Section clipping.** `.final` has `overflow: hidden` (`app/cyber.css:736-738`). `html` and `body` clip horizontal overflow (`app/globals.css:41`, `:52`). Together these mean nothing visible scrolls sideways or spills out of the section.
- **Caveat on the containing block.** No `position: relative` rule on `.final` appears in `app/cyber.css`. The containing block for the floor is the nearest positioned ancestor, which this read did not confirm. The `html` and `body` clips still prevent any sideways scroll.
- **Harness count:** the 13 `viewport-escape` rects in the 2026-10-26 output are this floor. They are counted by the old rect metric. The patched harness adds `viewportEscapeVisible` (`/tmp/swc-audit/responsive-audit.mjs:299-300`), which is the metric to use.
- **Scope:** `e2e/mobile-fit.spec.ts` covers 320, 360, 390, 414 and 768px. It has no 1280 to 1920px sweep and no 200% text case. Card containment at 1920px and 200% therefore has no settled measurement.

### MOB-03: satisfied (owner decision q2)

**Label counts.** Under owner decision q2, the label is the 44px target.

- **CSS:** `.contact-pref__option { min-height: 44px }` at `app/globals.css:2668-2670`, inside `@media (max-width: 899px)` (`:2410` to `:2681`). The 899px query covers 768px and below.
- **Box model:** `.contact-pref__option` is `inline-flex` with `padding: 10px 16px` and `border: 1px` (`app/members.css:259-272`). A 15px font at a 1.6 line box gives 24px, so 24 + 20 + 2 = 46px height, matching the owner's measurement [INFERENCE on the line-height inheritance; the selector was not re-read].
- **Radio:** `.contact-pref__option input { width: 22px; height: 22px }` at `app/globals.css:2673-2679`.
- **Markup:** each radio sits in its own label: `<label className="contact-pref__option"><input type="radio" …/><span>…</span></label>` (`app/contact/page.tsx:64-67`).
- **Measured (owner-supplied, q2):** at 320, 390 and 768px each label measures 123 to 135 by 46 CSS px. The output file was not located, and the script was not re-run.
- **Native activation:** a native `<label>` activates its control on any press inside it, so the touch target is the label, not the 22px glyph.

**Keyboard and focus (confirmed, not changed).**
- The radio is a native `<input type="radio" name="preferred">` (`app/contact/page.tsx:65`). It is not disabled, hidden, or given `display:none`, `visibility:hidden` or `opacity: 0` in the phase CSS.
- The global focus ring `:focus-visible { outline: 2px solid var(--violet-500) }` (`app/globals.css:85-89`) applies to the focused radio.
- Arrow-key movement comes from the shared `name="preferred"` group. This concerns focus visibility, which is outside MOB-03.

**Groups A and B (arithmetic only, not re-measured).** The 14px inline padding on `p.body-copy > a.text-link` (`app/globals.css:2648-2650`) and `.prose li > a` (`:2654-2656`) gives 17 + 28 = 45px from the 17px baseline. These are not re-measured.

### MOB-04: open

1. **Harness not re-run on the final build.** Every run on disk predates the phase 52 commits. "Zero defects on the final build" has no measurement.
2. **Patched harness not run.** `/tmp/swc-audit/responsive-audit.mjs` (settle at `:547`, visible-clip metric at `:299-300`) has not been run. The owner has not authorised a run.
3. **Harness outside repo.** D-08 (`aimee-52-CONTEXT.md:62`) keeps the harness outside the repository. If the owner decides the harness must be in the repository, that becomes a gap.
4. **Decorative floor.** The rect-based count includes `div.final__floor > span`. The visible-clip metric should exclude this clipped decoration. This is settled by analysis under MOB-02, but the count has not been re-run.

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
- **MOB-02 (flagged, not reopened):** the 1920px and 200% containment sweep has no settled measurement. Owner decision requested (see Human Verification 4).

## Status routing (GSD definitions)

1. Rule 1 (gaps_found): not fired. No truth is FAILED on current evidence. No artifact is MISSING or STUB.
2. Rule 2 (human_needed): fired. MOB-01 and MOB-04 are behaviour-unverified (⚠️ PRESENT_BEHAVIOR_UNVERIFIED). They appear in `behavior_unverified: 2` and in the Human Verification section.
3. Rule 3 (passed): not available, since human items exist.

Result: **human_needed**.

## Notes Carried

- **REQUIREMENTS.md:** `MOB-01` (`:137`) and `MOB-04` (`:140`) are still ticked `[x]`, and the Complete table lists all four as Complete (`:425-428`). Both should be unticked while their items are open. MOB-02 and MOB-03 can stay ticked on the basis above. This verifier did not edit the file.
- **ROADMAP.md:** Phase 52 is ticked at `:105`. Reopen it while MOB-01 or MOB-04 is open. This verifier did not edit it.
- **PRD-02 and other phases:** out of scope for this record.
- **Security gate:** no `*-SECURITY.md` for phase 52. Gap recorded; no file created.
- **Digest:** regenerated at HEAD 3cfd21a with the command above. The value is `v3:sha256:a3853701…`.

## Human Verification

### 1. Run the patched harness on the final build (MOB-01 and MOB-04)

**Test:** With owner authorisation, run `/tmp/swc-audit/responsive-audit.mjs` against the production build at HEAD 3cfd21a. Report card-text contrast at rest after `settle()`, card escape and visible-clip escape, at 320, 360, 390, 414, 768, 1024, 1280, 1536 and 1920px and at 200% text.
**Expected:** Card-text contrast at least 4.5:1 (or 3:1 for large text). Visible-clip escape count 0. The `div.final__floor` rects appear only in the rect metric.
**Why human:** The run has not been authorised. Measuring a real build requires a browser and the owner's go-ahead.

### 2. Decide whether the decorative floor counts as a defect (MOB-04)

**Test:** Confirm that the visible-clip metric, not the rect metric, is the acceptance measure for MOB-04.
**Expected:** Owner records the decision in REQUIREMENTS.md, or accepts the floor under D-06.
**Why human:** Requirement-interpretation decision.

### 3. Decide whether the harness must live in the repository (MOB-04)

**Test:** Owner states whether D-08 stands.
**Expected:** If yes, the harness is committed under `scripts/` and MOB-04 can close on its output. If no, MOB-04 closes on the output of the external run.
**Why human:** Scope decision.

### 4. Decide whether MOB-02 holds at 1920px and 200% without a settled sweep

**Test:** Owner states whether the code analysis (`overflow-x: clip` at `app/globals.css:41` and `:52`, the floor clip at `app/cyber.css:736-747`) is enough for the 1920px and 200% part of MOB-02, or whether the run in item 1 must cover it before MOB-02 is kept satisfied.
**Expected:** A recorded owner decision. Until then MOB-02 stays verified on the scope described above.
**Why human:** Evidence-sufficiency decision.

## Not Verified

- The patched harness was not run. Nothing in this record is a settled measurement from it.
- MOB-01 rendered card-text contrast at rest has no settled measurement.
- MOB-02 card containment at 1920px and 200% has no settled measurement. The e2e spec covers 320 to 768px only, with no 200% text.
- Groups A and B of MOB-03 are arithmetic on the 17px baseline, not re-measured.
- Hit-test overlap of padded inline links with neighbouring lines was not measured.
- The containing block of `.final__floor` was not confirmed in code (see MOB-02 caveat).
- The radio measurements (123 to 135 by 46 at 320, 390 and 768px) are owner-supplied under decision q2. No output file was found, and `/tmp/swc-orch/radio-measure.mjs` was not re-run.
- `/tmp/swc-orch/tsc-30.log` is empty. The tsc claim rests on the 7cf99ec CI parity log.
- The exit status of `/tmp/swc-orch/preflight-3c3ffd4.log` was not read.

## Files Written

- `.planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-VERIFICATION.md` (this file).
- No code, copy, test, config, REQUIREMENTS.md, ROADMAP.md or STATE.md was edited.

---

_Verified: 2026-11-01_
_Verifier: gsd-verifier (refresh at HEAD 3cfd21a)_
