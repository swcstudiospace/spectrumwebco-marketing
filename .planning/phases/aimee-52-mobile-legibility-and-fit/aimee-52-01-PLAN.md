---
phase: aimee-52-mobile-legibility-and-fit
plan: aimee-52-01
type: execute
wave: 3
depends_on:
  - aimee-48-01
  - aimee-49-01
  - aimee-51-01
files_modified:
  - app/globals.css
  - app/cyber.css
  - app/members.css
  - app/news/news.css
  - lib/motion/nav.ts
  - lib/motion/spine.ts
  - lib/contrast-tokens.test.ts
  - e2e/mobile-fit.spec.ts
autonomous: true
requirements:
  - MOB-01
  - MOB-02
  - MOB-03
  - MOB-04
must_haves:
  truths:
    - Every audited text on a card meets WCAG AA (4.5:1, or 3:1 for large text) at 320 to 1920px, fixed in tokens and shared components, with card text bound to the card on mobile, per D-01 and D-02.
    - No chip, tag, badge or bubble extends outside its card, and no page scrolls sideways at any width from 320px to 1920px or at 200% text size, per D-03 and D-04.
    - Interactive targets are at least 44px by 44px at 768px and below, per D-05.
    - A vitest token guard and a Playwright fit guard are in the repository, the external audit harness reports zero contrast, overflow and card-escape defects on the final build apart from the transients listed in D-06, and tsc, lint, vitest and the keyless build pass, per D-07 and D-08.
  artifacts:
    - app/globals.css holds the corrected tokens, the card and dark-chapter overrides, the overflow pattern and the 1099px header breakpoint.
    - lib/motion/spine.ts exports no new API; it defines SCRUB_IDLE = 0.72 in step with .scrub.
    - lib/motion/nav.ts closes the menu from the toggle's computed display rather than a hard-coded width.
    - lib/contrast-tokens.test.ts and e2e/mobile-fit.spec.ts are the two repository guards.
  key_links:
    - app/globals.css .scrub opacity and SCRUB_IDLE in lib/motion/spine.ts must stay equal.
    - The header toggle's display at the 1099px breakpoint in app/globals.css drives lib/motion/nav.ts.
    - lib/contrast-tokens.test.ts reads the :root tokens of app/globals.css.
    - e2e/mobile-fit.spec.ts runs under npm run test:e2e with the settings of playwright.config.ts.
---

<objective>
Make card text legible on every background and keep every chip, badge, bubble and page inside its box from 320px to 1920px, with the fixes in tokens and shared components and two guards that hold them. Purpose: close MOB-01 through MOB-04. Status: the code is done; the final verification evidence is recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-CONTEXT.md
@app/globals.css
@app/cyber.css
@app/members.css
@app/news/news.css
@lib/motion/spine.ts
@lib/motion/nav.ts
@e2e/case-study-layout.spec.ts
@playwright.config.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Contrast tokens and card text on mobile</name>
  <files>app/globals.css, lib/motion/spine.ts</files>
  <action>Change `--muted` to `#675c88`, stop using violet-500 as text (violet-600), raise the opacity floor to `.72` with the matching `SCRUB_IDLE` constant in spine.ts, darken the `btn--primary` gradient top stop and the locked nav link (violet-700), and bind card text to the card on mobile: `.chapter__inner` ink, moon in dark chapters, with `product-card`, `live-link`, founder and badge overrides inside dark chapters. Leave the tone threshold alone, per D-01 and D-02.</action>
  <verify>
    <automated>npx vitest run lib/contrast-tokens.test.ts</automated>
  </verify>
  <done>No audited card text falls below AA on mobile apart from fade and tween transients.</done>
</task>

<task type="auto">
  <name>Task 2: Overflow pattern in shared and per-area CSS</name>
  <files>app/globals.css, app/cyber.css, app/members.css, app/news/news.css</files>
  <action>Apply the one pattern: `minmax(0, 1fr)` grids, `min-width: 0` on grid and flex children, wrapping chip rows, `overflow-wrap: anywhere` for URLs and paths, badges that wrap with `min-height`, a `max-width` on the HUD, stage labels of at least 11px on two lines on mobile, and 44px touch targets for footer, list and back links at 768px and below. Remove the dead `.case-study-breadcrumb` rules, per D-03 and D-05.</action>
  <verify>
    <automated>npm run test:e2e -- e2e/mobile-fit.spec.ts</automated>
  </verify>
  <done>No chip, tag, badge or bubble leaves its card and no element leaves the viewport at 320 to 768px.</done>
</task>

<task type="auto">
  <name>Task 3: Header breakpoint with a single source</name>
  <files>app/globals.css, lib/motion/nav.ts</files>
  <action>Move the hamburger breakpoint from 899 to 1099px, compress the desktop nav below 1280px and 1120px, and make nav.ts close the menu when the toggle's computed `display` is `none` instead of comparing `window.innerWidth` with 900, per D-04.</action>
  <verify>
    <automated>npx tsc --noEmit</automated>
  </verify>
  <done>The header fits at 1024px and the menu cannot stay open past the breakpoint.</done>
</task>

<task type="auto">
  <name>Task 4: Token contrast guard</name>
  <files>lib/contrast-tokens.test.ts</files>
  <action>Read the text tokens in the `:root` block of app/globals.css and assert WCAG AA contrast against white and the lilac card backgrounds, so a future token change below AA fails, per D-07 and MOB-01.</action>
  <verify>
    <automated>npx vitest run lib/contrast-tokens.test.ts</automated>
  </verify>
  <done>The test passes on the corrected tokens and fails if a text token drops below AA on those backgrounds.</done>
</task>

<task type="auto">
  <name>Task 5: Playwright fit guard</name>
  <files>e2e/mobile-fit.spec.ts</files>
  <action>On the key pages at 320, 360, 390, 414 and 768px, assert that chips, badges, product cards, live links, the HUD, social links and stage labels stay inside their card and inside the viewport (comparing element rects, as the case study layout spec does), and that the header fits at 1024px, per D-07 and MOB-02.</action>
  <verify>
    <automated>npm run test:e2e -- e2e/mobile-fit.spec.ts</automated>
  </verify>
  <done>The spec passes and fails when a chip or badge is widened past its card.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Visitor viewport and text-size settings → layout | Presentation only; no data crosses |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-52-01 | Denial of service | Layout breakage that hides content or controls on small screens or large text | low | mitigate | The fit guard and the external audit cover 320 to 1920px and 200% text size |
| T-52-02 | Tampering | `getComputedStyle` read in nav.ts | low | accept | Reads a style of the page's own element; no input crosses the boundary |

</threat_model>

<verification>
Run once after all tasks land and after phases 48, 49 and 51:
- `npx tsc --noEmit`
- `npm run lint`
- `npx vitest run`
- `npm run test:e2e`
- keyless `npm run build`

External verification tool (not in the repository): the responsive audit harness under `/tmp/swc-audit` runs the viewport-escape, card-escape, contrast and touch-target sweeps over the pages at 320 to 1920px, at 200% root font size and under reduced motion, and the scroll-position contrast sweep. Its results on the final build, compared with the baseline in the CONTEXT, are recorded in the phase SUMMARY and VERIFICATION written later by the orchestrator. Expected remainder: the decorative `div.final__floor > span` on `/` and the fade and tween transients named in D-06.
</verification>

<success_criteria>
MOB-01 through MOB-04 are met. Card text meets AA, nothing leaves its card or the viewport from 320px to 1920px or at 200% text size, targets are at least 44px at 768px and below, and the two guards in the repository plus the external audit hold it.
</success_criteria>

<output>
Create `.planning/phases/aimee-52-mobile-legibility-and-fit/aimee-52-01-SUMMARY.md` when done
</output>
