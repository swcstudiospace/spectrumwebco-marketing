# Phase 52: Mobile Legibility and Fit - Context

**Gathered:** 2026-10-26
**Status:** Code done; final verification evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss) and curated by the orchestrator from the owner's request and a measured responsive audit. Tags: [owner] the request, [assumption] a non-blocking default for an open question, [orchestrator] locked from the code that already ships.

<domain>
## Phase Boundary

Owner request (2026-10-26): "Some of the writing in the cards are too light against white. Also on mobile some of the longer bubbles stretch outside of the cards." The same request asks to "review our mobile view for these pages."

Baseline (HEAD 1338ff1; audit of 23 pages at 9 viewports plus 200% root font size plus reduced motion, 299 runs):
- viewport-escape elements 447, card-escape elements 394;
- contrast failures 6659 (2853 theme mismatch including jump artifacts, 2152 token or opacity);
- standalone touch targets under 44px: 8514.

Root causes:

| Id | Cause |
|----|-------|
| R1 | Card text colour is tweened with scroll while the card background is static; on mobile moon text lands on a white card, down to 1.07:1 |
| R2 | Palette tokens used as text sit below 4.5:1 |
| R3 | Chips, badges, HUD and live links are wider than their card (121px escape at 320px) |
| R4 | The desktop header overflows at 1024px |
| R5 | Stage labels ellipsise |
| R6 | Touch targets are small |
| R7 | Decorative elements |

Close MOB-01 through MOB-04.

In scope: the shared tokens and components in CSS, the header breakpoint and its script, the scrub idle opacity, the case study, news and member page overflow fixes, a Playwright fit guard and a vitest contrast guard. Planning records for this phase.

Out of scope: desktop R1 (D-06); the header logo during its 0.3s flip; the decorative `.final__floor`; stage-label ellipsis on one long blog title at desktop; the tone threshold that picks light or dark chapters; any change of look beyond legibility and fit; any Tavus, PAL, Convex or env write.

</domain>

<decisions>
## Implementation Decisions

### Contrast

- **D-01 [orchestrator]:** R1 is fixed by binding card text to the card on mobile with CSS: `.chapter__inner` takes the ink colour, dark chapters take moon, and `product-card`, `live-link`, founder and badge overrides apply inside dark chapters. The tone threshold in the runtime is not changed.

- **D-02 [orchestrator]:** Token fixes live in the shared tokens and components, not per page. `--muted` goes from `#776c93` to `#675c88`; violet-500 is never used as text (violet-600 instead); the opacity floor is `.72`, matched by `SCRUB_IDLE` in `lib/motion/spine.ts` (idle step scrubs dim to 0.72 instead of 0.38, the same value as `.scrub` in `app/globals.css`); `btn--primary` gets a darker gradient top stop; the locked nav link uses violet-700; the stage label is at least 11px and takes two lines on mobile.

### Fit

- **D-03 [orchestrator]:** One overflow pattern everywhere: grids use `minmax(0, 1fr)`, grid and flex children get `min-width: 0`, chip rows wrap with `flex-wrap`, URLs and paths use `overflow-wrap: anywhere`, badges wrap with `min-height` instead of a fixed height, and the HUD gets a `max-width`. The news grids moved to `minmax(0, 1fr)` in `app/news/news.css`; members and cyber pages got the same fixes in `app/members.css` and `app/cyber.css`. The dead `.case-study-breadcrumb` rules were removed.

- **D-04 [orchestrator]:** The header hamburger breakpoint moves from 899 to 1099px, with nav compression below 1280px and 1120px, which fixes R4. `lib/motion/nav.ts` follows the CSS (it closes the menu when the toggle's computed `display` is `none`) instead of a hard-coded 900, so the breakpoint has one source.

- **D-05 [orchestrator]:** Touch targets are at least 44px by 44px at 768px and below for footer, list and back links.

### Left alone, with reason

- **D-06 [orchestrator]:** Not changed: desktop R1 (bare text tweening over the stage reaches about 1:1 at the midpoint for a few scroll positions; a halo would change the look), the header logo during its 0.3s flip, the decorative `.final__floor`, and the desktop stage-label ellipsis on one long blog title.

### Guards

- **D-07 [orchestrator]:** Two guards enter the repository. `lib/contrast-tokens.test.ts` (vitest) reads the text tokens in `app/globals.css` `:root` and asserts WCAG AA against white and the lilac card backgrounds. `e2e/mobile-fit.spec.ts` (Playwright) asserts that chips, badges, product cards, live links, the HUD, social links and stage labels stay inside their card and the viewport at 320, 360, 390, 414 and 768px on the key pages, and that the header fits at 1024px. The audit harness itself stays outside the repository (see D-08).

- **D-08 [assumption]:** The full responsive audit (card-escape, viewport-escape, contrast and touch-target sweeps across every page, width, 200% text size and reduced motion, plus the scroll-position contrast sweep) is a measurement tool, not a product file. Its scripts live under `/tmp/swc-audit` and are listed as an external verification tool in the phase VERIFICATION. The repository keeps the two cheaper guards in D-07.

### Claude's Discretion

Exact values of the darker tokens inside AA, breakpoint-by-breakpoint spacing, and which overrides sit under dark chapters.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `app/globals.css`: the tokens (`--muted`, ink, violet scale) and the shared card, chip, badge, HUD, header and stage-label rules.
- `lib/motion/spine.ts`: the scroll timeline that tweens step text colour and the idle scrub opacity (`SCRUB_IDLE`).
- `lib/motion/nav.ts`: the header toggle behaviour.
- `app/cyber.css`, `app/members.css`, `app/news/news.css`: per-area styles with their own grids and chips.
- `e2e/case-study-layout.spec.ts`: an existing viewport-escape check to follow (it compares element rects against `window.innerWidth` because html and body clip horizontal overflow, so `scrollWidth` is always the viewport width).
- `playwright.config.ts`: system Chrome with SwiftShader WebGL.

### Integration Points
- The case study chapter CSS (phase 49) and the breadcrumb placement (phase 50) are inside the audited pages; this phase depends on phases 48, 49 and 51 for the final audit, while the token and component fixes are independent.
- Phase 51 adds `/tools/realm`, which is in the audited set.

### Measured results (integrated snapshot, 312 runs including /tools/realm)
- viewport-escape elements 447 to 13 (all the decorative `div.final__floor > span` on `/`).
- card-escape elements 394 to 0.
- mobile contrast failures 3498 to 135; the remaining rows are fade or tween transients (FAQ-list rows mid-reveal, stage label mid-fade, header logo during its flip).
- standalone touch targets at 768px and below 4434 to 44 (plus 10 at 200% text size).
- Scroll-position sweep on mobile: share of positions with card text below 4.5:1 is 0% on `/`, `/about`, `/services`, `/docs`, `/tools` and `/products` (baseline `/about` 16%, `/services` 13.4%, `/` 3.8%, `/docs` 2%).

</code_context>

<specifics>
## Specific Ideas

- Hamburger at 1099px and below; nav compression below 1280px and 1120px.
- Tokens: `--muted: #675c88`; opacity floor `0.72`; stage label `min` 11px.
- Widths checked: 320, 360, 390, 414, 768 and 1024 (header), plus 200% root font in the external audit.

</specifics>

<deferred>
## Deferred Ideas

- Desktop R1: a text halo or scrim for bare text over the stage (D-06).
- The remaining touch targets (44 at 768px and below, 10 at 200% text) if the external audit is kept as a gate.
- Turning the external audit harness into a committed script if it is wanted as a CI gate.

</deferred>

---

*Phase: 52-mobile-legibility-and-fit*
*Context gathered: 2026-10-26*
