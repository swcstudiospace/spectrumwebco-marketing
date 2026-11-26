---
phase: aimee-52-mobile-legibility-and-fit
reviewed: 2026-11-26
head: 9214d5d
---

# Phase 52: Review Disposition

Disposition beside `aimee-52-REVIEW.md` (HEAD refresh, HEAD `9214d5d`). One row per finding ID, by severity. Statuses: `open` (must be fixed in a follow-up), `accepted` (deliberately left, with reason), `closed` (needs no action). No source files were edited by this review.

| ID | Severity | Title | Disposition | Evidence / owner |
|----|----------|-------|-------------|------------------|
| WR-01 | Warning | `SCRUB_IDLE`/`.scrub` 0.72 in records, 0.9 at HEAD, equality unenforced | **open** — add an equality (and `>= 0.72`) assertion to `lib/contrast-tokens.test.ts` parsing `SCRUB_IDLE` from `lib/motion/spine.ts` and `.scrub` opacity from `app/globals.css`; update `aimee-52-01-PLAN.md` / `aimee-52-01-SUMMARY.md` key-links from 0.72 to 0.9 (owner decision 2026-11-01, `lib/motion/spine.ts:25`) | `app/globals.css:772-778` opacity 0.9; `lib/motion/spine.ts:26` `SCRUB_IDLE = 0.9` — values agree, behavior is safe today; risk is silent one-sided drift |
| WR-02 | Warning | In-repo fit guard lacks 200% text size (MOB-02 truth) and 1440px | **open** — add a 200% root-font context (at least `/tools`, `/news`, `/blog`) and a 1440px viewport to `e2e/mobile-fit.spec.ts` `VIEWPORTS` (`:29-38`) | Today 200% coverage exists only in the external `/tmp/swc-audit` harness (D-08) and in `aimee-52-VERIFICATION.md` results; the repo guard is the reproducible artifact and is narrower than the requirement |
| WR-03 | Warning | `contained()` blind spot: clipped chip passes card-escape | **open** — in the card-escape loop use direct rect comparison (exempting only genuine `SCROLLERS` ancestors); keep `contained()` for the viewport check only | `e2e/mobile-fit.spec.ts:109-119`, `:140-145`; CSS patterns make clipping unlikely today, but the guard would stay green through that regression class |
| WR-04 | Warning | Contrast guard list narrower than tokens used as text (violet-400 `.step__num`, `--muted` over dark stage) | **open** — delete the dead `.step__num` violet-400 base (`app/globals.css:987`) if cyber's neon-200 override is the only live path, or guard violet-400 on its live surfaces; add an explicit documented assertion/exemption for `.hud__index` `--muted` over `--night` | `lib/contrast-tokens.test.ts:35-53`; HUD over dark stage ≈3.1:1 sits inside the D-06 desktop acceptance — make the acceptance machine-visible rather than implicit |
| IN-01 | Info | Previous REVIEW.md stale at HEAD | **closed** — superseded by the 2026-11-26 HEAD refresh (`aimee-52-REVIEW.md`), no action | Previous revision claimed `status: resolved` pre-`35dd8bc` |
| IN-02 | Info | "Below 900px" comment inside a `min-width: 900px` block | **accepted** — comment-only; reword to "In this range…" when the file is next touched | `app/globals.css:1316-1318`; rule placement and rationale verified correct by brace-depth (block opens 1249, closes 1322) |
| IN-03 | Info | Non-null assertions in mobile-fit spec (`scrollingElement!`) | **accepted** — safe in practice (`open()` asserts the stage first); optional `??` fallback with named error | `e2e/mobile-fit.spec.ts:64, 170` |

## Critical

None. No BLOCKER/CRITICAL defect was found in the eight files at HEAD. Verified clean and recorded in `aimee-52-REVIEW.md`: nav close logic and cleanup, violet-500 non-text-only usage, stage-label two-line mobile rule, token contrast figures (white/violet-600 6.11:1, white/`#7a45ee` 5.37:1, moon/violet-800 10.2:1), overflow pattern and `overflow-x: clip`, 44px touch-target block, `lib/contrast-tokens.test.ts` 18/18 green.

## D-06 accepted (not findings)

Desktop R1, `.final__floor` viewport escape, header-logo flip transient, fade/tween transients — owner-accepted per CONTEXT/VERIFICATION, reaffirmed at HEAD, excluded from the table above.

---

_Reviewed: 2026-11-26_
_Reviewer: gsd-code-reviewer (HEAD refresh, HEAD `9214d5d`)_
_Depth: deep_
