# Visual audit

A Playwright sweep of a deployed site: every route is scrolled top to bottom at every audited viewport, automated
layout checks run at each scroll step, and viewport screenshots are kept for review. It never starts a server and
writes nothing into the repository; all output goes to `/tmp/visual-audit/<AUDIT_RUN>/`.

## Run it

```sh
# Final run: every route on every project.
AUDIT_RUN=final AUDIT_MATRIX=full AUDIT_BASE_URL=<preview or production url> npm run audit:visual

# The phase 62 baseline (production at 0e1fefd): the six primary projects on every route, plus 320x568 and
# 768x1024 on the core routes, run on a machine shared with other agents.
AUDIT_RUN=baseline AUDIT_BASE_URL=https://www.spectrumweb.co AUDIT_ROUTES_REF=0e1fefd AUDIT_WORKERS=6 \
  AUDIT_PROJECTS=chromium-390x844@3x,chromium-1280x800@1x,chromium-1440x900@1x,chromium-1920x1080@1x,webkit-390x844@3x,webkit-1440x900@1x,chromium-320x568@3x,chromium-768x1024@2x \
  npx playwright test -c playwright.audit.config.ts
```

Under software WebGL a page takes one to three minutes (each screenshot waits for a rendered frame), so budget about
20 page runs per worker per hour; the full matrix is 935 page runs.

| Variable | Meaning |
| --- | --- |
| `AUDIT_BASE_URL` | Required. The deployment to audit (production or a Vercel preview). |
| `AUDIT_RUN` | Run name and output folder, default `local`. A rerun with the same name replaces it. |
| `AUDIT_ROUTES_REF` | Read slugs from this git ref instead of the working tree. Use the commit the deployment serves when the working tree has renamed or added pages it does not have yet. |
| `AUDIT_MATRIX` | `tiered` (default): every route on the primary projects (Chromium 390x844, 1280x800, 1440x900, 1920x1080 and WebKit 390x844, 768x1024, 1440x900, 1920x1080), the core routes (`core` in `routes.ts`, one page of each template) on the rest. `full`: every route everywhere. |
| `AUDIT_PROJECTS` | Comma list of project names to run, for example `chromium-390x844@3x,webkit-1440x900@1x`. |
| `AUDIT_WORKERS` | Parallel workers, default 4. Each worker runs software WebGL, so more than the core count only slows things down. |
| `AUDIT_RESUME` | `1` keeps an interrupted run's results: pages whose fragment has all 4 screenshots are skipped and the rest rerun. |

A single route: add `-g " /blog$"` (the title is the route; the leading space anchors it).

WebKit needs `npx playwright install webkit` once, plus its host libraries (`npx playwright install-deps webkit`).

## Projects

Chromium: 320x568, 375x812, 390x844, 414x896 and 844x390 at 3x; 768x1024 and 1024x768 at 2x; 1280x800, 1366x768,
1440x900, 1920x1080 and 2560x1440 at 1x, and 1440x900 at 2x. WebKit: 390x844 at 3x, 768x1024 at 2x, and 1440x900 and 1920x1080 at 1x. Viewports up to
1024 wide are touch devices. Chromium runs SwiftShader so the three.js stage boots rather than the CSS fallback.

`init` clears the run folder first; `report` runs last as its teardown, checks every collected internal link once and
writes `defects.json` and `summary.json`.

## What a page goes through

1. Load, wait for web fonts and for `.stage.is-engine` or `.stage.is-fallback` (up to 8 s).
2. Scroll in 0.8-viewport steps, pausing 250 ms per step so reveals and the infinite listing run. An infinite listing
   is cut off after two appended windows.
3. At each step, run the checks below. Anything found is checked again 600 ms later and kept only if it is still there,
   so a tween caught mid-flight is not reported. A step with new findings is screenshotted with the offending boxes
   outlined in magenta (`<route>__step-NNN.png`, at most 8 per page).
4. Take viewport screenshots at 4 evenly spaced scroll positions (`<route>__pos-K.png`). They are not full-page shots:
   the sticky 3D stage would make a full-page capture misleading.
5. Check that same-page anchors land below the fixed header, scan for leftover product names and collect internal links.

## Checks

| Check | Severity | What it flags |
| --- | --- | --- |
| `horizontal-overflow` | high | `scrollWidth` wider than the viewport; the detail names the outermost elements sticking out. |
| `text-overlap` | high | Line boxes of two unrelated text elements crossing by more than 4 px each way, both painted (no opaque layer hides either). |
| `interactive-under-header` | high | A link or control under the fixed header (`[data-header]`) at page load. |
| `text-under-header` | high | Copy (outside the stage and HUD) starting under the fixed header at page load. |
| `text-squeezed` | high | A text column squeezed to a word or letter wide: four or more lines in a containing block narrower than 3 em. |
| `anchor-under-header` | high | A same-page anchor target that scrolls in under the header. |
| `console-error`, `page-error` | high | Console errors (resource failures excepted, see below) and uncaught exceptions. |
| `failed-request` | high | Same-origin responses of 400 or more, and same-origin requests that fail outright. |
| `broken-link` | high | Internal link answering 400 or more (HEAD, then GET), checked once per run. `/auth/start/*` sign-in endpoints are not requested. |
| `http-status`, `page-load` | high | The route itself fails. |
| `text-clipped` | medium | Text in the reading band (15-75% of the viewport height) cut by its own box or an ancestor with overflow hidden or clip; scrollers, ellipsis and line clamp are intended and exempt. Copy entering or leaving at the edges is mid-reveal and not counted. |
| `stage-label-over-text` | medium | A `.stage-label` drawn above chapter copy, or showing through it. |
| `tap-target` | medium | Touch projects: links and controls under 44x44 px. A control inside a `<label>` is measured by the label; inline links inside running text or a label's sentence are exempt. |
| `leftover-name` | medium | `/agent[ _-]?(substrate|swarm)/i` in visible text, hrefs, title, meta, JSON-LD or image alt text. |
| `third-party-request` | low | Cross-origin responses of 400 or more or failed cross-origin requests. |
| `hud-over-text` | low | Page copy crossing the fixed HUD readouts while scrolling. |

Findings are deduplicated per route, viewport, check and element across scroll steps.

Contrast is not checked here: `scripts/responsive-rest-contrast.mjs` is the dedicated card-text contrast audit.

## Output

```
/tmp/visual-audit/<run>/
  defects.json      [{ id, run, route, viewport, check, element, detail, severity, screenshot }]
  summary.json      run totals and, per page and viewport: status, stage state, steps, height, duration
  screenshots/<project>/<route>__pos-K.png and __step-NNN.png
  fragments/        one JSON per page and viewport, merged by the report project
```

Automated checks miss subjective problems (a misaligned grid, a stretched image, the 3D object over copy), so look
through the `pos-K` screenshots too; `/tmp/shots/sheet.py`-style contact sheets help.
