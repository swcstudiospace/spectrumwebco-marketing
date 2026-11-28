---
phase: aimee-52-mobile-legibility-and-fit
status: SECURED
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-11-26
---

# Phase 52 Security Audit: Mobile Legibility and Fit

**Verdict:** SECURED
**ASVS level:** 1. **block_on:** high. **threats_open:** 0
**Closed:** 2/2 registered threats. 1 mitigated, 1 accepted, 0 transferred. Unregistered flags: none.
**Scope:** T-52-01 and T-52-02 from `aimee-52-01-PLAN.md` `<threat_model>`, plus the undeclared-risk sweep. Verified at HEAD `9214d5d` on 2026-11-26 (verification-refresh; first SECURITY.md for this phase — `aimee-52-VERIFICATION.md` records "Security: no `aimee-52-SECURITY.md` in this phase directory. Not created."). Files re-checked at HEAD: `app/globals.css`, `app/cyber.css`, `app/members.css`, `app/news/news.css`, `lib/motion/nav.ts`, `lib/motion/spine.ts`, `lib/contrast-tokens.test.ts`, `e2e/mobile-fit.spec.ts`, `scripts/audit/run-audit.mjs`, `package.json`. The audit made no product edits and ran no browser, device, build, test or e2e runs. Read-only greps of the phase files only.

## Audit History

| Date | Pass | Result |
|------|------|--------|
| 2026-11-26 | Initial audit (verification-refresh at HEAD `9214d5d`) | SECURED, `threats_open: 0`. Both threats verified present in code at HEAD. |

## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Visitor viewport and text-size settings → layout | Presentation only; no data crosses |

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-52-01 | Denial of service | low | mitigate | CLOSED | The fit guard covers 320–1920px with rect-based spill checks: viewports 320, 360, 390, 414, 768, 1024, 1920 (`e2e/mobile-fit.spec.ts:29-35`), 15 audited pages (`e2e/mobile-fit.spec.ts` PAGES list), plus the 1024×768 header check. The 200% text-size half of the mitigation is the in-repo harness `scripts/audit/run-audit.mjs` (`reducedMotion200Text` check, `html { font-size: 200% !important; }` at `scripts/audit/run-audit.mjs:193`, wired as `npm run audit:mobile` at `package.json:17`), keeping owner decision 52-3 (harness in the repo). Token guard present at `lib/contrast-tokens.test.ts` (AA ≥ 4.5:1 assertions over `--ink`/`--muted`/`--violet-600`/`--violet-700` on light surfaces, `--moon`/`--violet-300`/`--neon-300` on `--night`). Supporting HEAD state: `--muted: #675c88` (`app/globals.css:18`), hamburger breakpoint `@media (max-width: 1099px)` (`app/globals.css:2529`), `.scrub { opacity: 0.9 }` (`app/globals.css:777`) matched by `SCRUB_IDLE = 0.9` (`lib/motion/spine.ts:26`) — a stronger floor than the plan's 0.72. |
| T-52-02 | Tampering | low | accept | CLOSED | Accepted risk, recorded below. Verified at HEAD: the only `getComputedStyle` read is `if (getComputedStyle(toggle).display === "none") setOpen(false);` (`lib/motion/nav.ts:38`), reading the page's own toggle element; no user input, URL, storage or network data crosses the boundary. All listeners added in `setupNav` are removed in the returned cleanup (`lib/motion/nav.ts` same file, removeEventListener block). Corroborated by `aimee-52-REVIEW.md` ("Plan threat T-52-02 ... holds"). |

## Unregistered Flags

None. `aimee-52-01-SUMMARY.md` contains no `## Threat Flags` section (grep-confirmed: 0 matches), so there are no unregistered flags. `aimee-52-VERIFICATION.md` records no new attack surface either.

Undeclared-risk sweep (clean): a grep over the phase files (`lib/motion/nav.ts`, `lib/motion/spine.ts`, `lib/contrast-tokens.test.ts`, `e2e/mobile-fit.spec.ts`, `scripts/audit/run-audit.mjs`) for `innerHTML|outerHTML|insertAdjacentHTML|dangerouslySetInnerHTML|document.write|eval(|new Function|fetch(|XMLHttpRequest|localStorage|sessionStorage` returns no matches. No inline `<style>`, `style=` or `@import`/external `url()` was added by the CSS diffs (per `aimee-52-REVIEW.md`, security check 9).

## Accepted Risks

| ID | Severity | Risk | Why accepted |
|----|----------|------|--------------|
| T-52-02 | low | `getComputedStyle` read in `lib/motion/nav.ts` (`onResize` keys off the toggle's computed display so the CSS 1099px breakpoint stays the single source). | Reads a style of the page's own element; no input crosses the boundary. Accepted per the plan register; re-confirmed at HEAD `9214d5d`. |

## Notes

- **ASVS level / block_on:** neither a `<config>` block nor `asvs_level`/`block_on` values are declared in `aimee-52-01-PLAN.md`; the defaults `asvs_level: 1` and `block_on: high` are used, matching the neighbouring milestone audits (`aimee-48-SECURITY.md`, `aimee-49-SECURITY.md`). At ASVS L1 the verdict verifies that each declared mitigation is present in the cited file, which both threats satisfy.
- **Severity accounting:** both threats are `low` in the plan register, below the `block_on: high` threshold; both are closed, so `threats_open` is 0 under either reading. Critical > high > medium > low; `block_on: none` would also give 0.
- **External owner decisions (recorded, never pursued):** P5 (animated motion counts as at-rest), decision 2 (decorative `.final__floor` is a defect, fixed in 2a5261f), decision 3 (harness lives in the repo — `scripts/audit/run-audit.mjs`), decision 4 (1920px + 200% evidence sufficient), P6 (inline text-link targets under 44px, fixed in b858ede). These are owner interpretation/scope decisions recorded in `aimee-52-UAT.md` tests 1–5 and `aimee-52-VERIFICATION.md`; this audit records them without running any browser or device checks to re-prove them.
- **Verification-refresh:** per the batch instruction, this audit re-assesses at HEAD `9214d5d` rather than relying on the historical digests in VERIFICATION.md. The phase CSS/TS sources are present and match the plan's described shapes; the recent fix commits named in the batch instruction (b373426/122628a/0f36a6a/bb36f64/430f29a/ebd9a9a/9214d5d) land in adjacent areas and do not remove the mitigations above (HEAD `git log` on the eight phase files' latest change is the v2.2 closeout `a5ea4cf`; the guards, the 1099px breakpoint, the token fix and the `SCRUB_IDLE`/`.scrub` match are all present at HEAD). This file does not restore or supersede the `human_needed` behavioural items in `aimee-52-VERIFICATION.md` (owner visual sign-off on UAT 11 defects 1 and 4) — those remain human/owner checks and are not security gaps.
- **Single-writer contract (#2119):** this is the only file written by the audit. No implementation files were modified.

**threats_open:** 0
